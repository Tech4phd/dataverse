// Shared canonical source decoding for live analytics and the record grid.
function rdStoredValues_(fields,row){
 const values={};
 for(let i=0;i<fields.length;i++){
  const f=fields[i],v=row[i+5];
  values[f.id]=v instanceof Date?Utilities.formatDate(v,'Asia/Dhaka',f.type==='time'?'HH:mm':'yyyy-MM-dd'):String(v??'');
 }
 return values;
}
// Generator streams 1,000-row slices; only chosen register and read scope.
// Use stored service date and existing headers/receipt decoding exactly.
function* rdRows_(sheet,register,actor){
 if(!sheet||sheet.getLastRow()<2)return;
 const excluded=typeof dvJournal_==='function'?dvJournal_(sheet,register):new Set();
 const heads=headers_(register);verifyHeaders_(sheet,heads,register);
 const end=sheet.getLastRow(),started=Date.now(),width=Math.min(heads.length,sheet.getLastColumn()),fields=sheetFields_(register);
 for(let first=2;first<=end;first+=1000){
  if(first>200001||Date.now()-started>180000)throw Error(registerDashboardErrors_[3]);
  const batch=sheet.getRange(first,1,Math.min(1000,end-first+1),width).getValues();
  for(const r of batch){
   if(!r[0]||(actor.readScope!=='all'&&String(r[2])!==actor.userId))continue;
   // Use the same field ordering as recordFromRow_ without rebuilding it for each row.
   yield {excluded:excluded.has(String(r[0])),submitted:r[1] instanceof Date?Utilities.formatDate(r[1],'Asia/Dhaka','yyyy-MM-dd'):String(r[1]||'').slice(0,10),receipt:String(r[0]),flags:r[3],values:rdStoredValues_(fields,r)};
  }
 }
}
function registerDashboard(token,tab,input){
 const actor=operator_(token,tab,'read'),register=schema.registers.find(r=>r.tab===tab);
 if(!register)throw Error('Invalid register.');
 const geo=rdLocationOptions_(),dimensions=register.sensitive?new Map():registerDashboardDimensions_(register,geo);
 const query=rdQuery_(register,input,dimensions);
 const sheet=requiredRegisterBook_(clinicalBooks_(actor,register),register).getSheetByName(tab);
 const data=registerDashboardAggregation_(register,rdRows_(sheet,register,actor),query,dimensions);
 // A revoked account cannot obtain a completed response after authorization
 // was lost mid-scan.
 const current=operator_(token,tab,'read');
 if(current.userId!==actor.userId||current.readScope!==actor.readScope)throw Error('Access denied for this register.');
 if(!register.sensitive&&typeof dvConfigFor_==='function')data.settings=dvConfigFor_(register.formNumber,actor,query,actor.readScope==='all');
 return {...data,indicators:typeof dvIndicators_==='function'?dvIndicators_(register,query,actor,data):[],register:tab,unitLabel:rdUnits_[tab]||'Saved register rows',from:query.from,to:query.to,scope:actor.readScope};
}

