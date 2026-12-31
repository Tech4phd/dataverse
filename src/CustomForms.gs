function formsCatalogBook_() {
  const properties=PropertiesService.getScriptProperties();
  const id=properties.getProperty('FORMS_CATALOG_SPREADSHEET_ID') || properties.getProperty('SPREADSHEET_ID');
  if(!id || properties.getProperty('IYCF_BRIDGE_ROLE')==='receiver')throw new Error(formStorageError);
  return connectorOpen_(id);
}

const CUSTOM_FORMS_SHEET = 'Custom Forms';
const CUSTOM_FORMS_HEADERS = ['id','definition','spreadsheetId','sheetId','tokenDigest','expiresAt','createdBy','lastEditRequest'];
const formDestinationError = 'Use an editable Google spreadsheet and an available response tab name.';
const formExpiredError = 'This form link has expired or been replaced. Ask the organizer for a new link.';
const formStorageError = 'The response sheet is unavailable or its headers have changed. Contact the organizer.';

function customFormsSheet_() {
  return formsCatalogBook_().getSheetByName(CUSTOM_FORMS_SHEET);
}

function customForms_() {
  const sheet = customFormsSheet_();
  return sheet ? sheet.getDataRange().getDisplayValues().slice(1).filter(row=>row[0]) : [];
}

function customFormHeaders_(definition) {
  return ['Response ID','Submitted at',...definition.fields.filter(field=>field.type!=='section')
    .map(field=>field.id+' · '+field.label)];
}

function customFormLink_(amount,unit) {
  const expiresAt = invitationExpiry_(amount,unit);
  const token = Utilities.getUuid()+Utilities.getUuid();
  return {token,expiresAt};
}

function publishCustomForm_(input,userId,authorize=()=>{}) {
  const definition = normalizeFormDefinition(input);
  const serialized = JSON.stringify(definition);
  if (serialized.length > 45000) throw new Error(formSetupError);
  const spreadsheetId = input.spreadsheetId;
  const tab = typeof input.tab === 'string' ? input.tab.trim() : '';
  if (typeof spreadsheetId !== 'string' || !/^[\w-]{20,100}$/.test(spreadsheetId) ||
      [CUSTOM_FORMS_SHEET,FORMS_STAFF_DIRECTORY].includes(tab) || !tab || tab.length>100 || /[:\\/?*\[\]]/.test(tab)) throw new Error(formDestinationError);
  return locked_(()=>{
    authorize();
    const invite = customFormLink_(input.amount,input.unit);
    let book;
    try { book=SpreadsheetApp.openById(spreadsheetId); } catch { throw new Error(formDestinationError); }
    if (book.getSheetByName(tab)) throw new Error(formDestinationError);
    const catalog = customFormsSheet_() || formsCatalogBook_().insertSheet(CUSTOM_FORMS_SHEET);
    ensureHeaders_(catalog,CUSTOM_FORMS_HEADERS);
    const headers = customFormHeaders_(definition);
    let sheet;
    try {
      sheet = book.insertSheet(tab);
      if (sheet.getMaxColumns()<headers.length) sheet.insertColumnsAfter(sheet.getMaxColumns(),headers.length-sheet.getMaxColumns());
      writeRow_(sheet,1,headers,false);
      sheet.setFrozenRows(1);
    } catch { throw new Error(formDestinationError); }
    const id=Utilities.getUuid();
    writeRow_(catalog,catalog.getLastRow()+1,[id,serialized,spreadsheetId,sheet.getSheetId(),
      invitationDigest_(invite.token),invite.expiresAt,userId]);
    return {id,...invite};
  });
}

function renewCustomForm_(id,amount,unit,authorize=()=>{}) {
  return locked_(()=>{
    authorize();
    const sheet=customFormsSheet_();
    const index=sheet?.getDataRange().getDisplayValues().findIndex((row,i)=>i>0&&row[0]===id);
    if (!(index>0)) throw new Error(formExpiredError);
    const invite=customFormLink_(amount,unit);
    sheet.getRange(index+1,5,1,2).setNumberFormat('@').setValues([[invitationDigest_(invite.token),invite.expiresAt]]);
    SpreadsheetApp.flush();
    return invite;
  });
}

function invitedCustomForm_(token) {
  if (!validToken_(token)) throw new Error(formExpiredError);
  const digest=invitationDigest_(token);
  const row=customForms_().find(item=>item[4]===digest);
  if (!row || !(Date.parse(row[5])>Date.now())) throw new Error(formExpiredError);
  return row;
}

const formResponsePermissionError = 'The organizer must give the Dataverse deployment account Editor access and allow edits to the response tab.';
const formResponseWriteError = 'Dataverse could not save the response to its Google Sheet. Try again or contact the organizer.';
const formSubmitBusyError = 'The response sheet is busy. Please try submitting again.';

function submitCustomForm_(token,requestId,input) {
  if (typeof requestId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(requestId)) throw new Error('Invalid request.');
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(15000))throw new Error(formSubmitBusyError);
  try{
    const row=invitedCustomForm_(token);
    const definition=JSON.parse(row[1]);
    const {sheet, ids} = customResponseSheet_(row, definition);
    const id='FR-'+requestId.toUpperCase();
    let lastRow;
    try{
      lastRow=sheet.getLastRow();
      if (lastRow>1 && sheet.getRange(2,1,lastRow-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return {id};
    }catch{
      console.warn('Dataverse Forms: could not check the response receipt.');
      throw new Error(formStorageError);
    }
    const answers=validateFormAnswers(definition,input);
    const values=ids.map(fieldId=>{
      const value=Object.prototype.hasOwnProperty.call(answers,fieldId)?answers[fieldId]:'';
      return Array.isArray(value) ? (value.length ? JSON.stringify(value) : '') : value;
    });
    const maxRows=sheet.getMaxRows();
    try{
      const next=sheet.getRange(Math.min(lastRow+1,maxRows),1,1,ids.length+2);
      if(!next.canEdit())throw new Error(formResponsePermissionError);
      if(lastRow>=maxRows)sheet.insertRowsAfter(lastRow,1);
      const destination=lastRow>=maxRows?sheet.getRange(lastRow+1,1,1,ids.length+2):next;
      if(lastRow>=maxRows&&!destination.canEdit())throw new Error(formResponsePermissionError);
      // Write the whole row before returning its receipt; make user values literal.
      destination.setNumberFormat('@').setValues([[id,new Date().toISOString(),...values].map(value=>
        /^[=+\-@]/.test(String(value))?"'"+value:String(value))]);
      SpreadsheetApp.flush();
    }catch(error){
      if(error.message===formResponsePermissionError||
          /permission|protected|access denied|not authorized|cannot edit/i.test(error.message||'')){
        console.warn('Dataverse Forms: response row permission denied.');
        throw new Error(formResponsePermissionError);
      }
      console.warn('Dataverse Forms: response row write failed.');
      throw new Error(formResponseWriteError);
    }
    return {id};
  }finally{lock.releaseLock();}
}

const formEditConflictError = 'This form changed while you were editing. Open it again before saving.';
const formQuestionIdError = 'A retired question ID cannot be reused. Add the question as a new item.';

function customFormEntry_(id) {
  const catalog = customFormsSheet_();
  const rows = catalog?.getDataRange().getDisplayValues() || [];
  const index = rows.findIndex((row, i) => i > 0 && row[0] === id);
  if (index < 1) throw new Error(formExpiredError);
  return { catalog, index, row: rows[index] };
}

function customResponseSheet_(row, definition) {
  try {
    const sheet = SpreadsheetApp.openById(row[2]).getSheets().find(item => item.getSheetId() === Number(row[3]));
    if (!sheet || sheet.getLastColumn() < 2) throw new Error();
    const [idHeader, dateHeader, ...headers] = sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0];
    const ids = headers.map(header => /^([a-z][a-z0-9_-]{0,39}) · /.exec(header)?.[1]);
    if (idHeader !== 'Response ID' || dateHeader !== 'Submitted at' || ids.some(id => !id) ||
        new Set(ids).size !== ids.length || definition.fields.some(field => field.type !== 'section' && !ids.includes(field.id))) {
      throw new Error();
    }
    return {sheet, ids, headers};
  } catch {
    throw new Error(formStorageError);
  }
}

function customFormRevision_(row, tab) {
  return invitationDigest_(JSON.stringify([...row.slice(1,4),row[5],tab]));
}

function getCustomFormEditor_(id) {
  const {row} = customFormEntry_(id);
  const definition = JSON.parse(row[1]);
  const {ids,sheet} = customResponseSheet_(row, definition);
  return {definition,reservedIds:ids,revision:customFormRevision_(row,sheet.getName()),
    spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+row[2]+'/edit', tab:sheet.getName(),expiresAt:row[5]};
}

function updateCustomForm_(id, revision, input,authorize=()=>{}) {
  const definition = normalizeFormDefinition(input);
  const serialized = JSON.stringify(definition);
  if (serialized.length > 45000) throw new Error(formSetupError);
  const requestId=input.requestId;
  if(requestId!==undefined&&(typeof requestId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(requestId))) {
    throw new Error('Invalid request.');
  }
  const fingerprint=requestId?invitationDigest_(JSON.stringify([revision,serialized,input.spreadsheet??null,input.tab??null,
    input.changeExpiry===true,input.amount??null,input.unit??null])):'';
  return locked_(() => {
    authorize();
    const {catalog,index,row} = customFormEntry_(id);
    const previous = JSON.parse(row[1]);
    const {sheet,ids} = customResponseSheet_(row,previous);
    if(requestId && row[7]){
      const [savedId,savedFingerprint,moved,savedRevision]=row[7].split('|');
      if(savedId===requestId){
        const currentRevision=customFormRevision_(row,sheet.getName());
        if(fingerprint!==savedFingerprint || savedRevision!==currentRevision)throw new Error(formEditConflictError);
        return {id,revision:currentRevision,moved:moved==='1',expiresAt:row[5],
          spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+row[2]+'/edit',tab:sheet.getName()};
      }
    }
    if (revision !== customFormRevision_(row,sheet.getName())) throw new Error(formEditConflictError);
    const activeIds = new Set(previous.fields.filter(field => field.type !== 'section').map(field => field.id));
    const questions = definition.fields.filter(field => field.type !== 'section');
    if (questions.some(field => ids.includes(field.id) && !activeIds.has(field.id))) throw new Error(formQuestionIdError);
    const additions = questions.filter(field => !ids.includes(field.id)).map(field => field.id + ' · ' + field.label);
    const destinationId=input.spreadsheet===undefined?row[2]:connectorSpreadsheetId_(input.spreadsheet);
    const tab=typeof input.tab==='string'?input.tab.trim():sheet.getName();
    if([CUSTOM_FORMS_SHEET,FORMS_STAFF_DIRECTORY].includes(tab)||!tab||tab.length>100||/[:\\/?*\[\]]/.test(tab))throw new Error(formDestinationError);
    const appendHeaders=target=>{
      if(!additions.length)return;
      const column=ids.length+3;
      const required=column+additions.length-1;
      if(required>target.getMaxColumns())target.insertColumnsAfter(target.getMaxColumns(),required-target.getMaxColumns());
      target.getRange(1,column,1,additions.length).setNumberFormat('@').setValues([additions]);
    };
    const expiresAt=input.changeExpiry===true?invitationExpiry_(input.amount,input.unit):row[5];
    if(requestId)ensureHeaders_(catalog,CUSTOM_FORMS_HEADERS);
    const moved=destinationId!==row[2];
    let target=sheet;
    if(moved)target=connectorCopy_(sheet,connectorOpen_(destinationId),tab,appendHeaders);
    else {
      if(tab!==sheet.getName()){
        if(sheet.getParent().getSheetByName(tab))throw new Error(sheetConnectorErrors[2]);
        sheet.setName(tab);
      }
      appendHeaders(sheet);
    }
    const sheetId=String(target.getSheetId());
    const savedRevision=customFormRevision_([id,serialized,destinationId,sheetId,'',expiresAt],target.getName());
    const metadata=[serialized,destinationId,sheetId,row[4],expiresAt,row[6]];
    if(requestId)metadata.push([requestId,fingerprint,moved?'1':'0',savedRevision].join('|'));
    else if(row[7])metadata.push('');
    catalog.getRange(index+1,2,1,metadata.length).setNumberFormat('@').setValues([metadata]);
    SpreadsheetApp.flush();
    return {id,revision:savedRevision,moved,expiresAt,
      spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+destinationId+'/edit',tab:target.getName()};
  });
}

function dashboardAnswers_(value) {
  if (!value || value === '[]') return [];
  if (value.startsWith('[')) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed) && parsed.every(item => typeof item === 'string')) return [...new Set(parsed)];
    } catch {}
  }
  return [value];
}

const formResponseConflictError = 'This response was changed. Reload the dashboard before editing it again.';

function updateCustomResponse_(formId, edit,authorize=()=>{}) {
  return locked_(() => {
    authorize();
    const {row}=customFormEntry_(formId);
    const definition=JSON.parse(row[1]);
    const {sheet,ids}=customResponseSheet_(row,definition);
    const index=ids.indexOf(edit.field);
    const last=sheet.getLastRow();
    if(index<0||typeof edit.responseId!=='string'||!/^FR-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(edit.responseId)||last<2)
      throw new Error(formStorageError);
    const match=sheet.getRange(2,1,last-1,1).createTextFinder(edit.responseId).matchEntireCell(true).findNext();
    if(!match)throw new Error(formStorageError);
    const target=sheet.getRange(match.getRow(),index+3);
    if(target.getDisplayValue()!==edit.original)throw new Error(formResponseConflictError);
    const current=definition.fields.find(field=>field.id===edit.field&&field.type!=='section');
    const field=current?{...current,rule:undefined}:{id:edit.field,type:'paragraph',required:false};
    const value=validateFormAnswers({fields:[field]},{[field.id]:edit.value})[field.id];
    const serialized=Array.isArray(value)?(value.length?JSON.stringify(value):''):value;
    target.setNumberFormat('@').setValue(/^[=+\-@]/.test(serialized)?"'"+serialized:serialized);
    SpreadsheetApp.flush();
    return {value:serialized};
  });
}

function customFormDashboard_(id, query = {}, authorize=()=>{}) {
  if(query?.edit&&typeof query.edit==='object')return updateCustomResponse_(id,query.edit,authorize);
  const {row} = customFormEntry_(id);
  const definition = JSON.parse(row[1]);
  const {sheet,ids,headers} = customResponseSheet_(row,definition);
  const current = new Map(definition.fields.filter(field => field.type !== 'section').map(field => [field.id,field]));
  const fields = ids.map((fieldId,index) => {
    const field = current.get(fieldId);
    return {id:fieldId, label:field?.label ?? headers[index].slice(fieldId.length+3),
      archived:!field, type:field?.type || 'paragraph', required:field?.required===true, min:field?.min, max:field?.max, options:field?.type === 'checkbox' ? ['Yes','No'] : field?.options || []};
  });
  const last = sheet.getLastRow();
  if (query?.responseId) {
    if (typeof query.responseId !== 'string' || !/^FR-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(query.responseId) || last < 2) {
      throw new Error(formStorageError);
    }
    const match = sheet.getRange(2,1,last-1,1).createTextFinder(query.responseId).matchEntireCell(true).findNext();
    if (!match) throw new Error(formStorageError);
    const values = sheet.getRange(match.getRow(),1,1,fields.length+2).getDisplayValues()[0];
    return {id:values[0], submittedAt:values[1], fields:fields.map((field,index)=>({
      ...field, value:values[index+2]
    }))};
  }
  const pageSize = [20,50,100].includes(query?.pageSize) ? query.pageSize : 20;
  const page = Number.isSafeInteger(query?.page) && query.page>0 ? query.page : 1;
  const term = typeof query?.search === 'string' ? query.search.trim().toLowerCase().slice(0,200) : '';
  const filterIndex = fields.findIndex(field => field.id === query?.field);
  const answer = typeof query?.answer === 'string' ? query.answer.trim().slice(0,200) : '';
  const from = /^\d{4}-\d{2}-\d{2}$/.test(query?.from || '') ? query.from : '';
  const to = /^\d{4}-\d{2}-\d{2}$/.test(query?.to || '') ? query.to : '';
  if (from && to && from > to) throw new Error('Enter a valid date range.');
  const startTime = from ? Date.parse(from+'T00:00:00+06:00') : -Infinity;
  const endTime = to ? Date.parse(to+'T00:00:00+06:00')+86400000 : Infinity;
  const chartId=fields.some(field=>field.id===query?.chartField)?query.chartField:
    (fields.find(field=>field.type==='staffDesignation')||fields.find(field=>field.options.length)||fields[0])?.id;
  const chartCounts=new Map();
  const columnIndex=new Map([['responseId',0],['submittedAt',1],...fields.map((field,i)=>[field.id,i+2])]);
  const columns=Object.entries(query?.columns||{}).filter(([key,filter])=>columnIndex.has(key)&&
    typeof filter?.value==='string'&&filter.value.length<=4000&&filter.value.trim())
    .map(([key,filter])=>({index:columnIndex.get(key),value:filter.value.trim(),exact:filter.exact===true}));
  const facetIndex=query?.exportResponses===true?undefined:columnIndex.get(query?.facet);
  const facets=new Map();
  const summaries = fields.map(field=>({field,answered:0, counts:new Map(),sum:0,n:0,min:Infinity,max:-Infinity}));
  let total=0, matched=0;
  const days=new Map(), records=[], lastPage=[];
  const exporting=query?.exportResponses===true;
  const exportRows=[];
  const exportStart=exporting&&Number.isSafeInteger(query.beforeRow)?
    Math.max(1,Math.min(last,query.beforeRow)):last;
  const exportFloor=exporting?Math.max(2,exportStart-1999):2;
  let nextRow=null, exportSize=0;
  scan: for(let end=exportStart;end>=exportFloor;){
    const first=Math.max(exportFloor,end-399);
    const chunk=sheet.getRange(first,1,end-first+1,fields.length+2).getDisplayValues();
    for(let i=chunk.length-1;i>=0;i--){
      const record=chunk[i];
      if(!/^FR-/i.test(record[0]))continue;
      total++;
      const date=Date.parse(record[1]);
      if((from||to)&&(!Number.isFinite(date)||date<startTime||date>=endTime))continue;
      if(term&&!record.some(value=>value.toLowerCase().includes(term)))continue;
      if(filterIndex>=0&&answer){
        const answers=dashboardAnswers_(record[filterIndex+2]);
        const exact=fields[filterIndex].options.length>0;
        if(!answers.some(value=>exact?value===answer:value.toLowerCase().includes(answer.toLowerCase())))continue;
      }
      const answersAt=index=>index===1&&Number.isFinite(date)?
        [new Date(date+21600000).toISOString().slice(0,10)]:dashboardAnswers_(record[index]);
      if(columns.some(filter=>filter.index!==facetIndex&&!answersAt(filter.index).some(value=>
        filter.exact?value===filter.value:value.toLowerCase().includes(filter.value.toLowerCase()))))continue;
      if(exporting){
        const values=record.slice(2);
        const size=JSON.stringify(values).length;
        if(exportRows.length&&(exportSize+size>300000||exportRows.length>=250)){
          nextRow=first+i;
          break scan;
        }
        exportRows.push(values);
        exportSize+=size;
        continue;
      }
      if(facetIndex!==undefined){
        for(const value of answersAt(facetIndex))facets.set(value,(facets.get(value)||0)+1);
        continue;
      }
      matched++;
      if(Number.isFinite(date)){
        const day=new Date(date+21600000).toISOString().slice(0,10);
        days.set(day,(days.get(day)||0)+1);
      }
      if((matched-1)%pageSize===0)lastPage.length=0;
      const preview={id:record[0],submittedAt:record[1],values:record.slice(2)};
      lastPage.push(preview);
      if(Math.ceil(matched/pageSize)===page)records.push(preview);
      for(const [index,summary] of summaries.entries()){
        const value=record[index+2], {field}=summary;
        if(!value||value==='[]')continue;
        summary.answered++;
        if(field.id===chartId)for(const item of dashboardAnswers_(value))chartCounts.set(item,(chartCounts.get(item)||0)+1);
        if(field.options.length){
          for(const item of dashboardAnswers_(value)){
            const key=field.options.includes(item)?item:null;
            summary.counts.set(key,(summary.counts.get(key)||0)+1);
          }
        }else if(field.type==='number'){
          const number=Number(value);
          if(Number.isFinite(number)){summary.sum+=number;summary.n++;summary.min=Math.min(summary.min,number);summary.max=Math.max(summary.max,number);}
        }
      }
    }
    end=first-1;
  }
  if(exporting)return {headers:fields.map(field=>field.label),rows:exportRows,
    nextRow:nextRow??(exportFloor>2?exportFloor-1:null)};
  if(facetIndex!==undefined)return {categories:[...facets].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
  const pages=Math.max(1,Math.ceil(matched/pageSize));
  const questions=summaries.map(({field,answered,counts,sum,n,min,max})=>({
    id:field.id,label:field.label+(field.archived?' (archived)':''),answered,counts:[...counts].sort((a,b)=>b[1]-a[1]),numeric:n?{min,max,mean:sum/n}:null
  }));
  return {title:definition.title,total,matched,analyzed:matched,page:Math.min(page,pages),pageSize,pages,fields,previewFields:fields,chartId,chartCounts:[...chartCounts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),
    records:page>pages?lastPage:records,days:[...days].sort(([a],[b])=>a.localeCompare(b)),questions};
}

function suggestCustomStaff_(token,fieldId,query) {
  const row=invitedCustomForm_(token);
  const field=JSON.parse(row[1]).fields.find(item=>item.id===fieldId);
  if (!['staffName','staffDesignation'].includes(field?.type)) return [];
  if (field.type==='staffDesignation') return formsStaffMatches_('role',query);
  return formsStaffMatches_('name',query).map(({name,role,posting})=>({name,role,posting}));
}

const FORMS_STAFF_DIRECTORY = 'Form Staff Directory';
const formImportError = 'The source spreadsheet must contain the original Custom Forms tab.';
const formsErrors = [formSetupError,formAnswerError,formDestinationError,formExpiredError,formStorageError,
  formEditConflictError,formResponseConflictError,formQuestionIdError,formImportError,
  formResponsePermissionError,formResponseWriteError,formSubmitBusyError,INVITATION_DURATION_ERROR,'Enter a valid date range.'];

function formsStaffRows_(book) {
  const sheet=book.getSheetByName(FORMS_STAFF_DIRECTORY)||book.getSheetByName('Staff List')||book.getSheetByName('Directory');
  if(!sheet)return [];
  const [headers,...rows]=sheet.getDataRange().getDisplayValues();
  if(!headers)return [];
  const names=headers.map(header=>header.trim().toLowerCase().replace(/[\s_-]+/g,''));
  const locate=(...labels)=>names.findIndex(name=>labels.includes(name));
  const name=locate('name','staffname','fullname'), role=locate('designation','role'),
    posting=locate('posting','postinglocation','camp'), type=locate('type','participanttype');
  if(name<0||role<0)return [];
  return rows.filter(row=>row[name]?.trim()&&(type<0||row[type].trim().toLowerCase()==='staff'))
    .map(row=>[row[name].trim(),row[role].trim(),posting<0?'':row[posting].trim()]);
}

function formsStaffMatches_(kind,query) {
  if(typeof query!=='string'||query.length>100)return [];
  const normalize=value=>value.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
  const text=normalize(query);
  if(text.length<2)return [];
  const terms=text.split(' ');
  const matches=value=>terms.every(term=>normalize(value).includes(term));
  const settings=PropertiesService.getScriptProperties();
  const directoryId=settings.getProperty('STAFF_DIRECTORY_SPREADSHEET_ID');
  const legacyId=settings.getProperty('FORMS_STAFF_DIRECTORY_SPREADSHEET_ID');
  const rows=directoryId&&legacyId===directoryId
    ? staffDirectoryRows_(staffDirectorySheet_(directoryId)).filter(row=>row[0]&&row[1])
      .map(row=>[row[1].trim(),row[2].trim(),row[4].trim()])
    : formsStaffRows_(legacyId?connectorOpen_(legacyId):formsCatalogBook_());
  if(kind==='role')return [...new Set(rows.map(row=>row[1]).filter(value=>value&&matches(value)))].slice(0,8);
  return rows.filter(row=>matches(row[0])).slice(0,8).map(([name,role,posting])=>({name,role,posting}));
}

function importLegacyForms_(value,authorize=()=>{}) {
  const sourceId=connectorSpreadsheetId_(value);
  return locked_(()=>{
    authorize();
    const target=formsCatalogBook_();
    if(sourceId===target.getId())throw new Error(formImportError);
    const source=connectorOpen_(sourceId);
    const incoming=source.getSheetByName(CUSTOM_FORMS_SHEET);
    if(!incoming)throw new Error(formImportError);
    const [headers,...rows]=incoming.getDataRange().getDisplayValues();
    if(!headers||CUSTOM_FORMS_HEADERS.slice(0,7).some((header,i)=>headers[i]!==header))throw new Error(formImportError);
    const known=customForms_();
    const ids=new Set(known.map(row=>row[0])), digests=new Set(known.map(row=>row[4]));
    const copies=[];
    let skipped=0, unavailable=0;
    for(const row of rows){
      if(!row[0])continue;
      if(ids.has(row[0])||digests.has(row[4])){skipped++;continue;}
      try{
        if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(row[0])||
            !/^[a-z0-9_-]{43}=?$/i.test(row[4])||!Number.isFinite(Date.parse(row[5])))throw new Error(formImportError);
        const definition=normalizeFormDefinition(JSON.parse(row[1]));
        customResponseSheet_(row,definition);
        const record=row.slice(0,7).map(value=>/^[=+\-@]/.test(value)?"'"+value:value);
        // An old request receipt belongs to the previous deployment.
        record.push('');
        copies.push(record);
        ids.add(row[0]);digests.add(row[4]);
      }catch{unavailable++;}
    }
    if(copies.length){
      const catalog=customFormsSheet_()||target.insertSheet(CUSTOM_FORMS_SHEET);
      ensureHeaders_(catalog,CUSTOM_FORMS_HEADERS);
      const start=catalog.getLastRow()+1, required=start+copies.length-1;
      if(required>catalog.getMaxRows())catalog.insertRowsAfter(catalog.getMaxRows(),required-catalog.getMaxRows());
      catalog.getRange(start,1,copies.length,CUSTOM_FORMS_HEADERS.length).setNumberFormat('@').setValues(copies);
    }
    let staffImported=0;
    if(!target.getSheetByName(FORMS_STAFF_DIRECTORY)){
      const staff=formsStaffRows_(source);
      if(staff.length){
        const directory=target.insertSheet(FORMS_STAFF_DIRECTORY);
        ensureHeaders_(directory,['Name','Designation','Posting Location']);
        if(staff.length+1>directory.getMaxRows())directory.insertRowsAfter(directory.getMaxRows(),staff.length+1-directory.getMaxRows());
        const literal=staff.map(row=>row.map(value=>/^[=+\-@]/.test(value)?"'"+value:value));
        directory.getRange(2,1,staff.length,3).setNumberFormat('@').setValues(literal);
        staffImported=staff.length;
      }
    }
    SpreadsheetApp.flush();
    return {imported:copies.length,skipped,unavailable,staffImported};
  });
}

function formsAdmin(token,action,args) {
  const authorize=()=>operator_(token,'',action==='importCustomForms'?'admin-edit':'form-creator');
  const admin=authorize();
  if(!Array.isArray(args))throw new Error('Invalid request.');
  switch(action){
    case 'listCustomForms': return customForms_().map(row=>({id:row[0],title:JSON.parse(row[1]).title,expiresAt:row[5]}));
    case 'publishCustomForm': return publishCustomForm_(args[0],admin.userId,authorize);
    case 'renewCustomForm': return renewCustomForm_(args[0],args[1],args[2],authorize);
    case 'getCustomFormEditor': return getCustomFormEditor_(args[0]);
    case 'updateCustomForm': return updateCustomForm_(args[0],args[1],args[2],authorize);
    case 'customFormDashboard': return customFormDashboard_(args[0],args[1],authorize);
    case 'importCustomForms': return importLegacyForms_(args[0],authorize);
    default: throw new Error('Invalid request.');
  }
}
