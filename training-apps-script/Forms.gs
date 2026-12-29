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
    return {sheet, ids};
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

function customFormDashboard_(id) {
  return locked_(() => {
    const {row} = customFormEntry_(id);
    const definition = JSON.parse(row[1]);
    const {sheet,ids} = customResponseSheet_(row, definition);
    const rows = Math.max(0,sheet.getLastRow()-1);
    const validIds = rows ? sheet.getRange(2,1,rows,1).getDisplayValues() : [];
    const responseRows = validIds.flatMap(([value], index) => /^FR-/i.test(value) ? [index+2] : []);
    const count = responseRows.length;
    const start = responseRows[Math.max(0,count-5000)];
    const responses = start ? sheet.getRange(start,1,rows-start+2,ids.length+2).getDisplayValues()
      .filter(values => /^FR-/i.test(values[0])) : [];
    const days = new Map();
    for (const values of responses) {
      const date = Date.parse(values[1]);
      if (!Number.isFinite(date)) continue;
      const day = Utilities.formatDate(new Date(date),'Asia/Dhaka','yyyy-MM-dd');
      days.set(day,(days.get(day)||0)+1);
    }
    const questions = definition.fields.filter(field => field.type !== 'section').map(field => {
      const index = ids.indexOf(field.id)+2;
      const values = responses.map(response => response[index]).filter(value => value && (field.type !== 'multiple' || value !== '[]'));
      const result = {label:field.label, answered:values.length};
      if (field.options?.length || field.type === 'checkbox') {
        const options = field.type === 'checkbox' ? ['Yes','No'] : field.options;
        const counts = new Map(options.map(option => [option,0]));
        let previousChoices = 0;
        for (const value of values) {
          let answers = [value];
          if (field.type === 'multiple') {
            try { const parsed = JSON.parse(value); if (Array.isArray(parsed)) answers = parsed; } catch {}
          }
          for (const option of new Set(answers)) {
            if (counts.has(option)) counts.set(option,counts.get(option)+1);
            else previousChoices++;
          }
        }
        result.counts = [...counts];
        if (previousChoices) result.counts.push(['Previous choices',previousChoices]);
      } else if (field.type === 'number') {
        const numbers = values.map(Number).filter(Number.isFinite);
        if (numbers.length) result.numeric = {min:Math.min(...numbers), max:Math.max(...numbers),
          mean:numbers.reduce((sum,value)=>sum+value,0)/numbers.length};
      }
      return result;
    });
    return {title:definition.title, total:count, analyzed:responses.length, limited:count>responses.length,
      days:[...days].sort(([a],[b])=>a.localeCompare(b)), questions};
  });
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
