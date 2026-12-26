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
    const headers=customFormHeaders_(definition);
    let sheet;
    try {
      const book=SpreadsheetApp.openById(row[2]);
      sheet=book.getSheets().find(item=>item.getSheetId()===Number(row[3]));
      const actual=sheet?.getRange(1,1,1,headers.length).getDisplayValues()[0];
      if (!actual || !headers.every((header,i)=>header===actual[i])) throw new Error();
    } catch { throw new Error(formStorageError); }
    const id='FR-'+requestId.toUpperCase();
    const lastRow=sheet.getLastRow();
    if (lastRow>1 && sheet.getRange(2,1,lastRow-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return {id};
    const values=definition.fields.filter(field=>field.type!=='section').map(field=>{
      const value=answers[field.id];
      return Array.isArray(value) ? JSON.stringify(value) : value || '';
    });
    if(lastRow>=sheet.getMaxRows())sheet.insertRowsAfter(lastRow,1);
    writeRow_(sheet,lastRow+1,[id,new Date().toISOString(),...values]);
    return {id};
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
