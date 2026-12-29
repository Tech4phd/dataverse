const CUSTOM_FORMS_SHEET = 'Custom Forms';
const CUSTOM_FORMS_HEADERS = ['id','definition','spreadsheetId','sheetId','tokenDigest','expiresAt','createdBy'];
const formDestinationError = 'Use a different editable Google spreadsheet and a new response tab name.';
const formExpiredError = 'This form link has expired or been replaced. Ask the organizer for a new link.';
const formStorageError = 'The response sheet is unavailable or its headers have changed. Contact the organizer.';

function customFormsSheet_() {
  return SpreadsheetApp.openById(BOOK).getSheetByName(CUSTOM_FORMS_SHEET);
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

function publishCustomForm_(input,userId) {
  const definition = normalizeFormDefinition(input);
  const serialized = JSON.stringify(definition);
  if (serialized.length > 45000) throw new Error(formSetupError);
  const spreadsheetId = input.spreadsheetId;
  const tab = typeof input.tab === 'string' ? input.tab.trim() : '';
  if (typeof spreadsheetId !== 'string' || !/^[\w-]{20,100}$/.test(spreadsheetId) ||
      spreadsheetId === BOOK || !tab || tab.length>100 || /[:\\/?*\[\]]/.test(tab)) throw new Error(formDestinationError);
  return locked_(()=>{
    const invite = customFormLink_(input.amount,input.unit);
    let book;
    try { book=SpreadsheetApp.openById(spreadsheetId); } catch { throw new Error(formDestinationError); }
    if (book.getSheetByName(tab)) throw new Error(formDestinationError);
    const catalog = customFormsSheet_() || SpreadsheetApp.openById(BOOK).insertSheet(CUSTOM_FORMS_SHEET);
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

function renewCustomForm_(id,amount,unit) {
  return locked_(()=>{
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

function submitCustomForm_(token,requestId,input) {
  if (typeof requestId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(requestId)) throw new Error('Invalid request.');
  return locked_(()=>{
    const row=invitedCustomForm_(token);
    const definition=JSON.parse(row[1]);
    const answers=validateFormAnswers(definition,input);
    const {sheet, ids} = customResponseSheet_(row, definition);
    const id='FR-'+requestId.toUpperCase();
    const lastRow=sheet.getLastRow();
    if (lastRow>1 && sheet.getRange(2,1,lastRow-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return {id};
    const values=ids.map(fieldId=>{
      const value=answers[fieldId];
      return Array.isArray(value) ? (value.length ? JSON.stringify(value) : '') : value || '';
    });
    if(lastRow>=sheet.getMaxRows())sheet.insertRowsAfter(lastRow,1);
    writeRow_(sheet,lastRow+1,[id,new Date().toISOString(),...values]);
    return {id};
  });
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

function getCustomFormEditor_(id) {
  const {row} = customFormEntry_(id);
  const definition = JSON.parse(row[1]);
  const {ids} = customResponseSheet_(row, definition);
  return {definition, reservedIds: ids, revision: invitationDigest_(row[1])};
}

function updateCustomForm_(id, revision, input) {
  const definition = normalizeFormDefinition(input);
  const serialized = JSON.stringify(definition);
  if (serialized.length > 45000) throw new Error(formSetupError);
  return locked_(() => {
    const {catalog,index,row} = customFormEntry_(id);
    if (revision !== invitationDigest_(row[1])) throw new Error(formEditConflictError);
    const previous = JSON.parse(row[1]);
    const {sheet,ids} = customResponseSheet_(row,previous);
    const activeIds = new Set(previous.fields.filter(field => field.type !== 'section').map(field => field.id));
    const questions = definition.fields.filter(field => field.type !== 'section');
    if (questions.some(field => ids.includes(field.id) && !activeIds.has(field.id))) throw new Error(formQuestionIdError);
    const additions = questions.filter(field => !ids.includes(field.id)).map(field => field.id + ' · ' + field.label);
    if (additions.length) {
      const column = ids.length + 3;
      const required = column + additions.length - 1;
      if (required > sheet.getMaxColumns()) sheet.insertColumnsAfter(sheet.getMaxColumns(), required - sheet.getMaxColumns());
      sheet.getRange(1,column,1,additions.length).setNumberFormat('@').setValues([additions]);
    }
    catalog.getRange(index+1,2).setNumberFormat('@').setValue(serialized);
    SpreadsheetApp.flush();
    return {id, revision: invitationDigest_(serialized)};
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

function customFormDashboard_(id, query = {}) {
  const {row} = customFormEntry_(id);
  const definition = JSON.parse(row[1]);
  const {sheet,ids,headers} = customResponseSheet_(row,definition);
  const current = new Map(definition.fields.filter(field => field.type !== 'section').map(field => [field.id,field]));
  const fields = ids.map((fieldId,index) => {
    const field = current.get(fieldId);
    return {id:fieldId, label:field?.label ?? headers[index].slice(fieldId.length+3),
      archived:!field, type:field?.type || 'text', options:field?.type === 'checkbox' ? ['Yes','No'] : field?.options || []};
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
      label:field.label, archived:field.archived, value:values[index+2]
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
  const selectedFields = fields.slice(0,3);
  const summaries = fields.map(field=>({field,answered:0, counts:new Map(),sum:0,n:0,min:Infinity,max:-Infinity}));
  let total=0, matched=0;
  const days=new Map(), records=[], lastPage=[];
  const shown = value => value.length>120 ? value.slice(0,117)+'…' : value;
  for(let end=last;end>=2;){
    const first=Math.max(2,end-399);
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
      matched++;
      if(Number.isFinite(date)){
        const day=new Date(date+21600000).toISOString().slice(0,10);
        days.set(day,(days.get(day)||0)+1);
      }
      if((matched-1)%pageSize===0)lastPage.length=0;
      const preview={id:record[0],submittedAt:record[1],values:selectedFields.map((_,index)=>shown(record[index+2]))};
      lastPage.push(preview);
      if(Math.ceil(matched/pageSize)===page)records.push(preview);
      for(const [index,summary] of summaries.entries()){
        const value=record[index+2], {field}=summary;
        if(!value||value==='[]')continue;
        summary.answered++;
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
  const pages=Math.max(1,Math.ceil(matched/pageSize));
  const questions=summaries.filter(({field})=>!field.archived).map(({field,answered,counts,sum,n,min,max})=>({
    id:field.id,label:field.label,answered,counts:[...counts].sort((a,b)=>b[1]-a[1]),numeric:n?{min,max,mean:sum/n}:null
  }));
  return {title:definition.title,total,matched,analyzed:matched,page:Math.min(page,pages),pageSize,pages,fields,previewFields:selectedFields,
    records:page>pages?lastPage:records,days:[...days].sort(([a],[b])=>a.localeCompare(b)),questions};
}

function trainingResponseWorkbookId_() {
  return PropertiesService.getScriptProperties().getProperty('TRAINING_RESPONSE_SPREADSHEET_ID')||BOOK;
}

function trainingSheetConnector_(value) {
  return locked_(()=>{
    const active=trainingResponseWorkbookId_();
    if(value===undefined||value===null)return {spreadsheetId:active};
    const id=connectorSpreadsheetId_(value);
    if(id===active)return {spreadsheetId:id};
    const name='Training Register';
    const source=sheet_(name);
    connectorCopy_(source,connectorOpen_(id),name,sheet=>ensureHeaders_(sheet,HEADERS[name]));
    PropertiesService.getScriptProperties().setProperty('TRAINING_RESPONSE_SPREADSHEET_ID',id);
    return {spreadsheetId:id};
  });
}

function suggestCustomStaff_(token,fieldId,query) {
  const row=invitedCustomForm_(token);
  const field=JSON.parse(row[1]).fields.find(item=>item.id===fieldId);
  if (!['staffName','staffDesignation'].includes(field?.type)) return [];
  if (field.type==='staffDesignation') return directoryMatches_('Staff','role',query);
  return directoryMatches_('Staff','name',query).map(({name,role,posting})=>({name,role,posting}));
}
