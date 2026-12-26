const sheetConnectorErrors = [
  'Enter a valid Google Sheets URL or spreadsheet ID.',
  'The deployment account cannot access or edit that Google Sheet.',
  'The destination already contains this tab. Choose a spreadsheet without that tab.',
  'The connected Google Sheet or its response tab is unavailable.'
];

function connectorSpreadsheetId_(value) {
  const input=typeof value==='string'?value.trim():'';
  const id=input.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?:[/?#]|$)/)?.[1]||input;
  if(!/^[\w-]{20,100}$/.test(id))throw new Error(sheetConnectorErrors[0]);
  return id;
}

function connectorOpen_(id) {
  try { return SpreadsheetApp.openById(id); }
  catch { throw new Error(sheetConnectorErrors[1]); }
}

function connectorCopy_(source,destination,name,initialize) {
  if(source?.getParent().getId()===destination.getId()){
    return source;
  }
  if(destination.getSheetByName(name))throw new Error(sheetConnectorErrors[2]);
  let target;
  try {
    target=source?source.copyTo(destination):destination.insertSheet(name);
    if(source)target.setName(name);
    initialize(target);
    SpreadsheetApp.flush();
    return target;
  } catch(error) {
    // This tab was created by this operation and is not yet an active destination.
    if(target)try {destination.deleteSheet(target);} catch {}
    throw new Error(sheetConnectorErrors[1]);
  }
}
