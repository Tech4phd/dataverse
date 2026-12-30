const staffDirectoryFieldNames=['name','designation','joining','location','award','mobile','email'];
const staffDirectoryHeaders = ['Staff ID','Name','Designation','Joining Date','Posting Location','Award Name','Mobile No','Email'];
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
  'The staff record could not be saved to Google Sheets. Check the deployment account’s edit access and sheet protections.'
];

function staffDirectorySheet_(id) {
  if (!id) throw new Error(staffDirectoryErrors[0]);
  const sheet=connectorOpen_(id).getSheetByName('Staff Records');
  const headers=sheet?.getRange(1,1,1,staffDirectoryHeaders.length).getDisplayValues()[0];
  if(!headers || !staffDirectoryHeaders.every((header,index)=>headers[index]===header)) {
    throw new Error(staffDirectoryErrors[1]);
  }
  return sheet;
}

function staffDirectoryRows_(sheet) {
  const count=sheet.getLastRow()-1;
  return count>0?sheet.getRange(2,1,count,staffDirectoryHeaders.length).getDisplayValues():[];
}

function staffDirectoryVisible_(row, privateAccess) {
  return {id:row[0],name:row[1],designation:row[2],location:row[4],award:row[5],
    ...(privateAccess?{joining:row[3],mobile:row[6],email:row[7],revision:digest_(JSON.stringify(row))}:{})};
}

function validateStaffDirectory_(input,previous) {
  const fields=staffDirectoryFieldNames.map((key,index)=>{
    if(previous&&!Object.prototype.hasOwnProperty.call(input,key))return previous[index+1];
    return String(input[key]??'').trim().replace(/\s+/g,' ');
  });
  const changed=fields.map((value,index)=>previous?.[index+1]!==value);
  if(!fields[0]||!fields[1]||!fields[3]||fields.some((value,index)=>changed[index]&&value.length>300))
    throw new Error(staffDirectoryErrors[4]);
  const [,,date,,,mobile,email]=fields;
  if((changed[2]&&date&&!validDate(date))||
     (changed[5]&&mobile.split(';').some(value=>value.trim()&&!/^\+?[0-9 ()-]{7,25}$/.test(value.trim())))||
     (changed[6]&&email.split(';').some(value=>value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))))
    throw new Error(staffDirectoryErrors[5]);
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
  const edit=user.admin||user.role==='hr';
  const settings=PropertiesService.getScriptProperties();
  const key='STAFF_DIRECTORY_SPREADSHEET_ID';
  if(action==='connect'){
    if(!user.admin)throw new Error(staffDirectoryErrors[2]);
    const id=connectorSpreadsheetId_(input);
    staffDirectorySheet_(id);
    settings.setProperty(key,id);
    return {connected:true};
  }
  const sheet=staffDirectorySheet_(settings.getProperty(key));
  if(action==='save'){
    if(!edit)throw new Error(staffDirectoryErrors[2]);
    if(!input||typeof input!=='object')throw new Error('Invalid request.');
    return locked_(()=>{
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
  if(action==='list')return {rows,canEdit:edit,canConnect:user.admin};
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
    const headings=['Staff ID','Name','Designation','Posting Location','Award Name',...(edit?['Joining Date','Mobile No','Email']:[])];
    const values=visible.map(row=>[row.id,row.name,row.designation,row.location,row.award,...(edit?[row.joining,row.mobile,row.email]:[])]);
    return createStaffExportSheet_(email,[headings,...values]);
  }
  throw new Error('Invalid request.');
}

function staffDirectoryPivot_(rows,input,edit) {
  const fields={id:'Staff ID',name:'Name',designation:'Designation',location:'Posting location',award:'Award / programme',
    ...(edit?{joining:'Joining date',mobile:'Mobile',email:'Email'}:{})};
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
