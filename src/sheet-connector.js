const sheetConnectorDialog=byId('sheet-connector');
const sheetConnectorForm=byId('sheet-connector-form');
const sheetConnectorSelect=byId('sheet-connector-form-name');
const sheetConnectorUrl=byId('sheet-connector-url');
const sheetConnectorStatus=byId('sheet-connector-status');
let sheetConnectorRevision=0;

async function runSheetConnector(value) {
  const session=operator;
  const selected=sheetConnectorSelect.value;
  if(!session?.canManageRecords||!selected)return;
  const revision=++sheetConnectorRevision;
  const button=sheetConnectorForm.querySelector('button[type=submit]');
  button.disabled=true;
  sheetConnectorStatus.textContent=value===undefined?'Checking the current connection…':'Copying the response tab and saving the connection…';
  try {
    let result;
    if(selected==='staff')result=await callBackend('staffSheetConnector',session.token,value??null);
    else if(selected==='training')result=await callBackend('trainingGateway',session.token,'trainingSheetConnector',value===undefined?[]:[value]);
    else result=await callRegisterBackend(selected.slice(9),'clinicalConnector',session,selected.slice(9),value??null);
    if(revision!==sheetConnectorRevision||session!==operator||!sheetConnectorDialog.open)return;
    if(result?.ok===false)throw new Error(result.error||'The connection could not be saved.');
    const id=(result?.data||result)?.spreadsheetId;
    if(!id)throw new Error('The current deployment did not return a spreadsheet.');
    const link=document.createElement('a');
    link.href='https://docs.google.com/spreadsheets/d/'+encodeURIComponent(id)+'/edit';
    link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open connected Google Sheet';
    sheetConnectorStatus.replaceChildren(document.createTextNode(value===undefined?'Current destination. ':'Connection saved. '),link);
    if(value!==undefined)sheetConnectorUrl.value='';
  } catch(error) {
    if(revision===sheetConnectorRevision&&session===operator&&sheetConnectorDialog.open)sheetConnectorStatus.textContent=error.message;
  } finally {
    if(revision===sheetConnectorRevision)button.disabled=false;
  }
}

byId('open-sheet-connector').addEventListener('click',()=>{
  if(!operator?.canManageRecords)return;
  const clinical=document.createElement('optgroup');
  clinical.label='Clinical Registers';
  for(const register of [...schema.registers].sort((a,b)=>dataverseRegisterOrder(a.tab,b.tab)))clinical.append(new Option(dataverseRegisterTitle(register)||register.tab,'register:'+register.tab));
  sheetConnectorSelect.replaceChildren(new Option('Choose a form',''),clinical,
    new Option('Staff Contact','staff'),new Option('Training Attendance','training'));
  sheetConnectorForm.reset();
  sheetConnectorStatus.textContent='';
  sheetConnectorDialog.showModal();
});
sheetConnectorSelect.addEventListener('change',()=>{
  sheetConnectorUrl.value='';
  if(sheetConnectorSelect.value)runSheetConnector();
  else {
    ++sheetConnectorRevision;
    sheetConnectorForm.querySelector('button[type=submit]').disabled=false;
    sheetConnectorStatus.textContent='';
  }
});
sheetConnectorForm.addEventListener('submit',event=>{
  event.preventDefault();
  runSheetConnector(sheetConnectorUrl.value.trim());
});
sheetConnectorDialog.addEventListener('close',()=>{
  ++sheetConnectorRevision;
  sheetConnectorForm.querySelector('button[type=submit]').disabled=false;
});
