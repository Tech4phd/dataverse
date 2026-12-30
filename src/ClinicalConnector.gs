const clinicalConnectionsTab_ = 'Dataverse Sheet Connections';

function clinicalConnectionId_(workbook,tab) {
  const settings=workbook?.getSheetByName(clinicalConnectionsTab_);
  if(!settings || settings.getLastRow()<2)return '';
  const row=settings.getRange(2,1,settings.getLastRow()-1,2).getDisplayValues().find(item=>item[0]===tab);
  return row?.[1]||'';
}

function clinicalConnector(token,tab,value) {
  const operator=operator_(token,tab,'admin-edit');
  const register=schema.registers.find(item=>item.tab===tab);
  if(!register)throw new Error('Invalid register.');
  const lock=LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const books=clinicalBooks_(operator);
    const home=clinicalBaseBook_(books,register);
    const active=requiredRegisterBook_(books,register);
    if(value===undefined || value===null)return {spreadsheetId:active.getId()};
    const id=connectorSpreadsheetId_(value);
    if(id===active.getId())return {spreadsheetId:id};
    if(!home)throw new Error(sheetConnectorErrors[3]);
    const target=connectorOpen_(id);
    const source=active.getSheetByName(tab);
    if(clinicalConnectionId_(home,tab)&&!source)throw new Error(sheetConnectorErrors[3]);
    const config=home.getSheetByName(clinicalConnectionsTab_)||home.insertSheet(clinicalConnectionsTab_);
    if(!config.getLastRow())config.appendRow(['Register','Spreadsheet ID']);
    const headers=config.getRange(1,1,1,2).getDisplayValues()[0];
    if(headers[0]!=='Register'||headers[1]!=='Spreadsheet ID')throw new Error(sheetConnectorErrors[3]);
    const data=config.getDataRange().getDisplayValues();
    const existing=data.findIndex((row,index)=>index>0&&row[0]===tab);
    connectorCopy_(source,target,tab,sheet=>ensureRegisterHeaders_(sheet,register));
    clearEntryIndex_();
    config.getRange(existing>0?existing+1:config.getLastRow()+1,1,1,2).setNumberFormat('@').setValues([[tab,id]]);
    SpreadsheetApp.flush();
    return {spreadsheetId:id};
  } finally {lock.releaseLock();}
}

function staffSheetConnector(token,value) {
  operator_(token,'','admin-edit');
  const secret=PropertiesService.getScriptProperties().getProperty('MCH_SHEET_GATEWAY_SECRET');
  if(!/^[a-f0-9]{64}$/.test(secret||'')) return {ok:false,error:'Staff Contact sheet connection is not configured.'};
  try {
    const response=UrlFetchApp.fetch(mchSheetGatewayUrl,{
      method:'post',contentType:'application/json',muteHttpExceptions:true,
      payload:JSON.stringify({action:'sheetConnector',args:[value],gateway:secret})
    });
    const result=JSON.parse(response.getContentText());
    if(typeof result?.ok==='boolean')return result;
  } catch {}
  return {ok:false,error:'Dataverse could not reach Staff Contact.'};
}
