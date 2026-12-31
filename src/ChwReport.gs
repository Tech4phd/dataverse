// CHW source workbook does not contain occurrence dates, approved donor
// attribution, or distinct referral slip IDs. The new form documents actual
// contacts and keeps person, issued referral event and service target units apart.
const chwRuleHeaders_=['Donor','Indicator ID','Facility','Start date','End date','Counting unit','Approved by','Approved on'];
const chwDonorMap_=[
 {donor:'DFAT AHP V',id:'OP1.7a',label:'Vulnerable individuals with specific needs identified through community outreach',target:2075,unit:'Unique needs identified',status:'Direct CHW indicator. Use approved project/facility/date rules; one verified person per reporting period.'},
 {donor:'DFAT AHP V',id:'OP1.7b',label:'Community-to-facility referrals made through outreach',target:48026,unit:'Referral events or approved service targets',status:'Direct CHW indicator. MEAL must confirm counting unit and eligible grant scope; source service count is not automatically a separate referral count. Only documented household/community contacts qualify; other contact methods need additional approval.'},
 {donor:'CONRAD',id:'IN00081957',label:'Health and nutrition volunteers trained',target:40,unit:'Unique trainees',status:'Not measured by referral register. Requires approved Training module attendance/completion records.'},
 {donor:'UNOCHA',id:'1.1.1 / HEA/C-CA1/H.8',label:'Primary healthcare consultations provided',unit:'Actual facility consultations',status:'No direct CHW referral line in supplied IPTT. A referral is not a completed facility consultation; use linked clinical service records only when eligible.'},
 {donor:'SCNZ Legacy',id:'3.1-C',label:'Emergency referrals conducted through established protocol',target:90,unit:'Consultations / unique people as specified',status:'CXB Child Hospital pediatric/emergency scope. Source CHW community referrals are not automatically eligible.'},
 {donor:'Total Reach',id:'Facility health-service reach',label:'Number of participants receiving essential health services through supported facilities',unit:'Distinct eligible people',status:'No CHW row in supplied Total Reach template. Link actual eligible facility service via authorized Patient ID; never count a referral alone.'}
];
function chwReportAggregation_(records,rules,from,to,facility,serviceFacility=""){
 const result={contacts:0,knownUniquePeople:0,uniqueNeedsIdentified:0,referralEvents:0,communityReferralEvents:0,referralServiceTargets:0,communityReferralServiceTargets:0,uniqueReferredPeople:0,verifiedFollowupReferrals:0,unlinkedPeople:0};
 const byId=new Map(),needs=new Map(),referred=new Map(),completed=new Set(),buckets={contacts:{},needs:{},referrals:{},serviceTargets:{},uniquePeople:{},verifiedFollowups:{}},services={};
 const donorMap=chwDonorMap_.filter(r=>r.donor==='DFAT AHP V').map(d=>({...d,total:null,breakdown:{},state:'Awaiting approved counting definition',ids:new Set(),receiptKeys:new Set()}));
 const permitted=rules.filter(r=>Array.isArray(r)&&r[0]==='DFAT AHP V'&&['OP1.7a','OP1.7b'].includes(r[1])&&r[2]&&validDate(r[3])&&validDate(r[4])&&r[3]<=r[4]&&r[7]&&validDate(r[7])&&r[6]&&((r[1]==='OP1.7a'&&r[5]==='Unique needs identified')||(r[1]==='OP1.7b'&&['Referral events','Service targets'].includes(r[5])))&&r[3]<=to&&r[4]>=from&&(!facility||r[2]==='All'||r[2]===facility));
 for(const d of donorMap){const units=[...new Set(permitted.filter(r=>r[1]===d.id).map(r=>r[5]))];if(units.length===1){d.total=0;d.unit=units[0];d.state='Approved rules present — review coverage';}else if(units.length>1)d.state='Conflicting approved units — review rules';}
 const plus=(bucket,key,n=1)=>bucket[key]=(bucket[key]||0)+n;
 const demographic=(v,date)=>{const years=chwAgeYears(v,v.dobSource==='Reported',date),gender=v.c5==='Boy'||v.c5==='Male'?'Male':v.c5==='Girl'||v.c5==='Female'?'Female':v.c5==='GDP'?'Gender diverse':'Unknown';return [v.c9==='RC'?'Rohingya':v.c9==='HC'?'Host':'Unknown',years===null?'Unknown':years<18?'0–17':'18+',gender,v.chwPwd==='Yes'?'With disability':v.chwPwd==='No'?'Without disability':'Unknown / not assessed'].join(' | ');};
 const selected=records.filter(r=>validDate(r.values.c2)&&r.values.c2>=from&&r.values.c2<=to&&(!facility||r.values.chwFacility===facility)&&(!serviceFacility||(serviceFacility==='@unallocated'?!r.values.serviceFacility:r.values.serviceFacility===serviceFacility))).sort((a,b)=>a.values.c2.localeCompare(b.values.c2)||String(a.submitted).localeCompare(String(b.submitted)));
 for(const row of selected){const v=row.values,id=patientIdValid(v.patientId)?v.patientId:'',key=demographic(v,v.c2);result.contacts++;plus(buckets.contacts,key);
  if(id&&!byId.has(id)){byId.set(id,key);plus(buckets.uniquePeople,key);}if(!id)result.unlinkedPeople++;
  if(v.chwAction==='Household / individual outreach'&&['Household visit','Community contact'].includes(v.chwContactMode)&&v.chwSpecificNeed==='Yes'&&id&&!needs.has(id)){needs.set(id,key);plus(buckets.needs,key);}
  const communityContact=['Household visit','Community contact'].includes(v.chwContactMode);
  const issued=v.chwReferralIssued==='Yes',targets=[...new Set(chwCodes(v.chwServices))];
  if(issued){result.referralEvents++;plus(buckets.referrals,key);result.referralServiceTargets+=targets.length;if(communityContact){result.communityReferralEvents++;result.communityReferralServiceTargets+=targets.length;}plus(buckets.serviceTargets,key,targets.length);for(const t of targets)plus(services,t);if(id)referred.set(id,key);}
  if(v.chwAction==='Referral follow-up'&&v.chwFollowupStatus==='Completed (verified)'&&v.chwPreviousReferral&&!completed.has(v.chwPreviousReferral)){completed.add(v.chwPreviousReferral);plus(buckets.verifiedFollowups,key);}
  for(const d of donorMap){if(d.total===null)continue;const matches=permitted.some(rule=>rule[1]===d.id&&rule[5]===d.unit&&(rule[2]==='All'||rule[2]===v.chwFacility)&&rule[3]<=v.c2&&v.c2<=rule[4]);if(!matches)continue;
   if(d.id==='OP1.7a'&&communityContact&&id&&v.chwAction==='Household / individual outreach'&&v.chwSpecificNeed==='Yes'&&!d.ids.has(id)){d.ids.add(id);d.total++;plus(d.breakdown,key);}
   if(d.id==='OP1.7b'&&communityContact&&issued&&row.receipt&&!d.receiptKeys.has(row.receipt)){d.receiptKeys.add(row.receipt);const n=d.unit==='Service targets'?targets.length:1;d.total+=n;plus(d.breakdown,key,n);}
  }
 }
 result.knownUniquePeople=byId.size;result.uniqueNeedsIdentified=needs.size;result.uniqueReferredPeople=referred.size;result.verifiedFollowupReferrals=completed.size;
 return {totals:result,buckets,services,donors:[...donorMap.map(({ids,receiptKeys,...d})=>d),...chwDonorMap_.filter(r=>r.donor!=='DFAT AHP V').map(d=>({...d,total:null,state:'Separate source / not a direct CHW actual',breakdown:{}}))]};
}
function chwReport(token,filters){
 const tab='CHW Outreach and Referral',operator=operator_(token,tab,'read'),register=schema.registers.find(r=>r.tab===tab);
 if(operator.iycfBridge||!register)throw Error('Invalid request.');
 const {from,to,facility='',serviceFacility=''}=filters||{};if(serviceFacility&&!['Camp 21','Camp 4','Camp 5','Camp 12','@unallocated'].includes(serviceFacility))throw Error('Invalid request.');if(!validDate(from)||!validDate(to)||from>to||typeof facility!=='string'||facility.length>120)throw Error('Invalid request.');
 const book=requiredRegisterBook_(clinicalBooks_(operator,register),register),sheet=book.getSheetByName(tab);
 const rows=[];
 if(sheet&&sheet.getLastRow()>1){const heads=headers_(register);verifyHeaders_(sheet,heads,register);
  for(let first=2;first<=sheet.getLastRow();first+=1000){const batch=sheet.getRange(first,1,Math.min(1000,sheet.getLastRow()-first+1),heads.length).getDisplayValues();for(const r of batch){if(r[0]&&(operator.readScope==='all'||operator.readScope==='own'&&r[2]===operator.userId))rows.push(recordFromRow_(register,r));}}}
 const ruleSheet=book.getSheetByName('CHW Indicator Rules'),rules=[];
 if(ruleSheet&&ruleSheet.getLastRow()>0){if(JSON.stringify(ruleSheet.getRange(1,1,1,chwRuleHeaders_.length).getDisplayValues()[0])!==JSON.stringify(chwRuleHeaders_))throw Error('Invalid request.');if(ruleSheet.getLastRow()>1)rules.push(...ruleSheet.getRange(2,1,ruleSheet.getLastRow()-1,chwRuleHeaders_.length).getDisplayValues());}
 // Read-only aggregate output — no personal identifiers or client names.
 return {...chwReportAggregation_(rows,rules,from,to,facility,serviceFacility),facilities:[...new Set(rows.map(r=>r.values.chwFacility).filter(Boolean))].sort(),scope:operator.readScope};
}
