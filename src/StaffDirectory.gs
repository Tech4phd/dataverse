const staffDirectoryFieldNames=['name','designation','joining','location','award','mobile','email','status','resignation'];
const staffDirectoryHeaders = ['Staff ID','Name','Designation','Joining Date','Posting Location','Award Name','Mobile No','Email','Staff Status','Resignation Date'];
const staffDirectoryErrors = [
  'Connect the Staff Records Google Sheet in the Staff Database workspace.',
  'The Staff Records tab must use the cleaned directory headers.',
  'Only HR and Dataverse administrators can edit staff records.',
  'This staff record changed. Reload it and try again.',
  'Enter the staff name, designation and posting location.',
  'Enter a valid joining date, mobile number and email.',
  'That mobile number or email already belongs to another staff record.',
  'Google Sheets export needs a verified export email configured by an administrator.',
  'Google Sheets export could not be created or shared.',
  'The staff record could not be saved to Google Sheets. Check the deployment account’s edit access and sheet protections.',
  'Choose Current or Passed. If provided, the resignation date must be valid, on or after the joining date, and for Passed staff only.',
  'Only HR and Admin can remove staff records.',
  'The staff record could not be removed from Google Sheets. Check edit access and sheet protections.'
];

function staffDirectorySheet_(id) {
  if (!id) throw new Error(staffDirectoryErrors[0]);
  const sheet=connectorOpen_(id).getSheetByName('Staff Records');
  const headers=sheet?.getRange(1,1,1,Math.min(sheet.getMaxColumns(),staffDirectoryHeaders.length)).getDisplayValues()[0];
  if(!headers || !staffDirectoryHeaders.every((header,index)=>headers[index]===header||index>=8&&!headers[index])) {
    throw new Error(staffDirectoryErrors[1]);
  }
  return sheet;
}

function staffDirectoryRows_(sheet) {
  const count=sheet.getLastRow()-1;
  if(count<=0)return [];
  const width=Math.min(sheet.getMaxColumns(),staffDirectoryHeaders.length);
  return sheet.getRange(2,1,count,width).getDisplayValues()
    .map(row=>staffDirectoryHeaders.map((_,index)=>row[index]??''));
}

function ensureStaffEmploymentColumns_(sheet){
  const width=staffDirectoryHeaders.length,existing=sheet.getMaxColumns();
  if(existing<width)sheet.insertColumnsAfter(existing,width-existing);
  const headers=sheet.getRange(1,9,1,2);
  if(headers.getDisplayValues()[0].some(value=>!value))headers.setValues([staffDirectoryHeaders.slice(8)]);
}

function staffDirectoryVisible_(row, privateAccess) {
  return {id:row[0],name:row[1],designation:row[2],location:row[4],award:row[5],status:row[8]||'Current',
    ...(privateAccess?{joining:row[3],mobile:row[6],email:row[7],resignation:row[9],revision:digest_(JSON.stringify(row))}:{})};
}

function validateStaffDirectory_(input,previous) {
  const fields=staffDirectoryFieldNames.map((key,index)=>{
    if(previous&&!Object.prototype.hasOwnProperty.call(input,key))return previous[index+1];
    return String(input[key]??'').trim().replace(/\s+/g,' ');
  });
  if(!previous)fields[7]=fields[7]||'Current';
  const changed=fields.map((value,index)=>previous?.[index+1]!==value);
  if(!fields[0]||!fields[1]||!fields[3]||fields.some((value,index)=>changed[index]&&value.length>300))
    throw new Error(staffDirectoryErrors[4]);
  const [,,date,,,mobile,email]=fields;
  if((changed[2]&&date&&!validDate(date))||
     (changed[5]&&mobile.split(';').some(value=>value.trim()&&!/^\+?[0-9 ()-]{7,25}$/.test(value.trim())))||
     (changed[6]&&email.split(';').some(value=>value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))))
    throw new Error(staffDirectoryErrors[5]);
  const [, ,joining,,,,,status,resignation]=fields;
  if((changed[7]||changed[8]||changed[2])&&(!['Current','Passed'].includes(status||'Current')||
     (resignation&&(!validDate(resignation)||status!=='Passed'||(validDate(joining)&&resignation<joining)))))
    throw new Error(staffDirectoryErrors[10]);
  return {fields,changed};
}

function writeStaffDirectoryChanges_(sheet,line,fields,changed){
  const first=changed.indexOf(true),last=changed.lastIndexOf(true);
  if(first<0)return;
  const range=sheet.getRange(line,first+2,1,last-first+1);
  const values=range.getValues()[0],formulas=range.getFormulas()[0],formats=range.getNumberFormats()[0];
  const output=values.map((value,i)=>{
    const index=first+i;
    if(!changed[index])return formulas[i]||value;
    formats[i]='@';
    return /^[=+\-@]/.test(fields[index])?"'"+fields[index]:fields[index];
  });
  range.setNumberFormats([formats]).setValues([output]);
  SpreadsheetApp.flush();
}

function staffDirectory(token,action,input) {
  const user=operator_(token,'','staff-directory');
  const edit=user.admin||user.role==='hr'||user.tools?.includes('staffEdit');
  const canRemove=['admin','hr'].includes(user.role);
  const settings=PropertiesService.getScriptProperties();
  const key='STAFF_DIRECTORY_SPREADSHEET_ID';
  if(action==='connect'){
    if(!user.admin)throw new Error(staffDirectoryErrors[2]);
    const id=connectorSpreadsheetId_(input);
    staffDirectorySheet_(id);
    settings.setProperty(key,id);
    return {connected:true};
  }
  if(action==='remove'){
    if(!canRemove)throw new Error(staffDirectoryErrors[11]);
    if(typeof input?.id!=='string'||!input.id||typeof input.revision!=='string')throw new Error('Invalid request.');
    return locked_(()=>{
      const current=operator_(token,'','staff-directory');
      if(!['admin','hr'].includes(current.role))throw new Error(staffDirectoryErrors[11]);
      const active=staffDirectorySheet_(settings.getProperty(key));
      const rows=staffDirectoryRows_(active);
      const index=rows.findIndex(row=>row[0]===input.id);
      if(index<0||digest_(JSON.stringify(rows[index]))!==input.revision)throw new Error(staffDirectoryErrors[3]);
      try{active.deleteRow(index+2);SpreadsheetApp.flush();}
      catch{throw new Error(staffDirectoryErrors[12]);}
      return {id:input.id};
    });
  }
  const sheet=staffDirectorySheet_(settings.getProperty(key));
  if(action==='save'){
    if(!edit)throw new Error(staffDirectoryErrors[2]);
    if(!input||typeof input!=='object')throw new Error('Invalid request.');
    return locked_(()=>{
      const current=operator_(token,'','staff-directory');
      if(!(current.admin||current.role==='hr'||current.tools?.includes('staffEdit')))throw new Error(staffDirectoryErrors[2]);
      const active=staffDirectorySheet_(settings.getProperty(key));
      const rows=staffDirectoryRows_(active);
      const index=input.id?rows.findIndex(row=>row[0]===input.id):-1;
      if(input.id&&(index<0||digest_(JSON.stringify(rows[index]))!==input.revision))throw new Error(staffDirectoryErrors[3]);
      const previous=index<0?null:rows[index];
      const changes=previous&&input.changes&&typeof input.changes==='object'&&!Array.isArray(input.changes)?input.changes:input;
      const {fields,changed}=validateStaffDirectory_(changes,previous);
      const contacts=value=>value.toLowerCase().split(';').map(item=>item.trim()).filter(Boolean);
      const phones=fields[5]!==rows[index]?.[6]?contacts(fields[5]).map(value=>value.replace(/[^\d]/g,'').replace(/^880/,'0')):[];
      const emails=fields[6]!==rows[index]?.[7]?contacts(fields[6]):[];
      if(rows.some((row,i)=>i!==index&&(contacts(row[6]).some(value=>phones.includes(value.replace(/[^\d]/g,'').replace(/^880/,'0')))||
          contacts(row[7]).some(value=>emails.includes(value)))))throw new Error(staffDirectoryErrors[6]);
      const id=input.id||'PHD-S-'+Utilities.getUuid();
      const line=index<0?active.getLastRow()+1:index+2;
      try{
        ensureStaffEmploymentColumns_(active);
        if(line>active.getMaxRows())active.insertRowsAfter(active.getMaxRows(),1);
        if(previous)writeStaffDirectoryChanges_(active,line,fields,changed);
        else writeRow_(active,line,[id,...fields]);
        const saved=active.getRange(line,1,1,staffDirectoryHeaders.length).getDisplayValues()[0];
        if(saved[0]!==id||fields.some((value,i)=>changed[i]&&saved[i+1]!==value))throw new Error('Readback mismatch');
        return {id,record:staffDirectoryVisible_(saved,true)};
      }catch(error){
        console.error('Staff directory save failed: '+(error.name||'Error'));
        throw new Error(staffDirectoryErrors[9]);
      }
    });
  }
  const rows=staffDirectoryRows_(sheet).filter(row=>row[0]&&row[1]).map(row=>staffDirectoryVisible_(row,edit));
  if(action==='list')return {rows,canEdit:edit,canConnect:user.admin,employmentFields:true,canRemove};
  if(action==='exportSheet'){
    const email=String(settings.getProperty('STAFF_EXPORT_EMAIL.'+user.userId)||'').trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error(staffDirectoryErrors[7]);
    const pivot=!Array.isArray(input);
    const ids=pivot?input?.ids:input;
    if(!Array.isArray(ids)||ids.length>rows.length)throw new Error('Invalid request.');
    const filter=new Set(ids);
    const visible=rows.filter(row=>filter.has(row.id)).sort(compareStaffRecords);
    if(!visible.length)throw new Error('Invalid request.');
    if(pivot)return createStaffExportSheet_(email,staffDirectoryPivot_(visible,input,edit),'PHD Staff Database - Pivot');
    const headings=['Staff ID','Name','Designation','Posting Location','Award Name','Staff Status',...(edit?['Joining Date','Mobile No','Email','Resignation Date']:[])];
    const values=visible.map(row=>[row.id,row.name,row.designation,row.location,row.award,row.status,...(edit?[row.joining,row.mobile,row.email,row.resignation]:[])]);
    return createStaffExportSheet_(email,[headings,...values]);
  }
  throw new Error('Invalid request.');
}

function staffDirectoryPivot_(rows,input,edit) {
  const fields={id:'Staff ID',name:'Name',designation:'Designation',location:'Posting location',award:'Award / programme',status:'Staff Status',
    ...(edit?{joining:'Joining date',mobile:'Mobile',email:'Email',resignation:'Resignation date'}:{})};
  const settings=input.settings??{rows:[input.row],columns:input.column?[input.column]:[],measure:'id',
    aggregate:'records',display:'count',sort:'az',limit:0};
  const allowed=key=>typeof key==='string'&&Object.prototype.hasOwnProperty.call(fields,key);
  const validAxis=axis=>Array.isArray(axis)&&axis.length<=Object.keys(fields).length&&new Set(axis).size===axis.length&&axis.every(allowed);
  if(!validAxis(settings.rows)||!validAxis(settings.columns)||!allowed(settings.measure)||
     !['records','filled','distinct','blank'].includes(settings.aggregate)||!['count','row','column','grand'].includes(settings.display)||
     !['az','za','high','low'].includes(settings.sort)||![0,5,10,20].includes(settings.limit)||
     (settings.valueFilter!=null&&(!['gte','lte','eq'].includes(settings.valueFilter.operator)||
       !Number.isInteger(settings.valueFilter.value)||settings.valueFilter.value<0)))throw new Error('Invalid request.');
  const normalize=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const aliases=['coxsbazar','coxbazar','coxsbazartown','coxsbazarcity','ককসবজর'];
  const value=(row,key)=>{
    const text=String(row[key]??'').trim();
    return key==='location'&&aliases.includes(normalize(text))?"Cox's Bazar":text;
  };
  const model=buildStaffPivot(rows,settings,fields,value);
  return [model.headers,...model.rows];
}

function createStaffExportSheet_(email,rows,name='PHD Staff Database - Filtered') {
  const base='https://www.googleapis.com/drive/v3/files';
  const headers={Authorization:'Bearer '+ScriptApp.getOAuthToken()};
  const request=(url,body)=>UrlFetchApp.fetch(url,{method:'post',headers,contentType:'application/json',
    muteHttpExceptions:true,payload:JSON.stringify(body)});
  const created=request(base+'?fields=id',{name,mimeType:'application/vnd.google-apps.spreadsheet'});
  if(created.getResponseCode()>=300)throw new Error(staffDirectoryErrors[8]);
  const {id}=JSON.parse(created.getContentText());
  try{
    const sheet=SpreadsheetApp.openById(id).getSheets()[0];
    if(rows.length>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),rows.length-sheet.getMaxRows());
    if(rows[0].length>sheet.getMaxColumns())sheet.insertColumnsAfter(sheet.getMaxColumns(),rows[0].length-sheet.getMaxColumns());
    sheet.getRange(1,1,rows.length,rows[0].length).setNumberFormat('@').setValues(rows.map(row=>row.map(value=>
      typeof value==='string'&&/^[=+\-@]/.test(value)?"'"+value:value)));
    sheet.setFrozenRows(1);
    SpreadsheetApp.flush();
    const shared=request(base+'/'+encodeURIComponent(id)+'/permissions?sendNotificationEmail=false',{type:'user',role:'writer',emailAddress:email});
    if(shared.getResponseCode()>=300)throw new Error(staffDirectoryErrors[8]);
    return {url:'https://docs.google.com/spreadsheets/d/'+id+'/edit'};
  }catch{
    try{UrlFetchApp.fetch(base+'/'+encodeURIComponent(id),{method:'delete',headers,muteHttpExceptions:true});}catch{}
    throw new Error(staffDirectoryErrors[8]);
  }
}
