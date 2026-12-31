// Private deployment injects the approved source-derived coverage catalogue.
// Public GitHub artifacts contain no private workbook IDs, donor targets/actuals,
// individual records or donor-specific operational data.
const donorCoverageCatalog_ = [];

function donorCoverageList(token,tab='') {
  const op=operator_(token,null,'search');
  if(op.iycfBridge||typeof tab!=='string')throw Error('Access denied for this register.');
  if(tab){
    if(!schema.registers.some(r=>r.tab===tab)||!['all','own'].includes(op.permissions[tab]?.read))
      throw Error('Access denied for this register.');
  }else if(!op.admin)throw Error('Access denied for this register.');
  const entries=donorCoverageCatalog_.filter(row=>!tab||row.forms.includes(tab)).map(row=>{
    const forms=op.admin?row.forms:row.forms.filter(f=>['all','own'].includes(op.permissions[f]?.read));
    return {...row,forms};
  });
  return {configured:donorCoverageCatalog_.length>0,entries,actualStatus:'Coverage only. Grant-specific results require approved definitions, counting units, service eligibility, site and period.'};
}
