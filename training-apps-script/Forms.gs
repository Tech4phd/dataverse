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
