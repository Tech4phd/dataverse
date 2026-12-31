// Generator streams 1,000-row slices; only chosen register and read scope.
// Use stored service date and existing headers/receipt decoding exactly.
function* rdRows_(sheet,register,actor){
 if(!sheet||sheet.getLastRow()<2)return;
 const heads=headers_(register);verifyHeaders_(sheet,heads,register);
 const end=sheet.getLastRow(),width=Math.min(heads.length,sheet.getLastColumn()),fields=sheetFields_(register);
 for(let first=2;first<=end;first+=1000){
  const batch=sheet.getRange(first,1,Math.min(1000,end-first+1),width).getDisplayValues();
  for(const r of batch){
   if(!r[0]||(actor.readScope!=='all'&&r[2]!==actor.userId))continue;
   // Use the same field ordering as recordFromRow_ without rebuilding it for each row.
   yield {receipt:r[0],flags:r[3],values:Object.fromEntries(fields.map((field,i)=>[field.id,r[i+5]??'']))};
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
 return {...data,register:tab,unitLabel:rdUnits_[tab]||'Saved register rows',from:query.from,to:query.to,scope:actor.readScope};
}
