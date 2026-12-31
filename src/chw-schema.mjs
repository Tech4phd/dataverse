// Source: CHW_Referral data in Nov-2026.xlsx, November-26-Referral A:AK;
// Guide provides the documented referral service vocabulary. No patient rows
// are embedded or imported. One encounter may contain multiple service targets.
export function addChwRegisters(schema){
 const opd=schema.registers.find(r=>r.tab==='OPD'),master=new Map(opd.groups.flatMap(g=>g.fields).map(f=>[f.id,f]));
 const copy=(id,o={})=>({...master.get(id),...o}),pick=(...ids)=>ids.map(id=>copy(id));
 const f=(id,label,type,o={})=>({id,label,type,...o}),g=(title,fields)=>({title,fields});
 const opt=(key,values)=>schema.options[key]=values.map(value=>typeof value==='string'?{value,label:value}:value);
 const sel=(id,label,options,o={})=>f(id,label,'select',{options,...o}),text=(id,label,o={})=>f(id,label,'text',o),area=(id,label,o={})=>f(id,label,'textarea',o),calc=(id,label,calculation,derivedFrom,o={})=>f(id,label,'calculated',{calculation,derivedFrom,...o});
 const date=(id,label,o={})=>f(id,label,'date',{past:true,...o});
 const multi=(id,label,multiChoices,o={})=>f(id,label,'textarea',{multiChoices,...o});
 opt('chwAction',['Household / individual outreach','Referral follow-up']);
 opt('chwPermission',['Documented consent','Program-authorized record','Not documented','Declined']);
 opt('chwKnown',['Yes','No','Not assessed / unknown','Declined to answer']);
 opt('chwHouseholdType',['Household ID','FCN (Family Counting Number)','MRC (as recorded)','Other / not documented']);
 opt('chwMaternal',['ANC (Antenatal care)','PNC / Lactating (Postnatal care)','Neither / not applicable','Not assessed / unknown']);
 opt('chwReferralDecision',['Yes','No','Not assessed']);
 opt('chwReferralStatus',['Issued','Accepted / linked','Completed (verified)','Declined','Unable to reach','Pending / unknown']);
 opt('chwContactMode',['Household visit','Community contact','Facility outreach contact','Telephone follow-up','Other documented contact']);
 const domains=['Visual','Hearing','Mobility','Cognitive','Self-care','Communication','Not documented'];
 const services=['MHPSS (Mental Health and Psychosocial Support)','IYCF (Infant and Young Child Feeding)','OPD consultation','IPD admission','Rehabilitation','RH (Reproductive Health)','Delivery','EPI (Expanded Programme on Immunization)','Emergency','Hepatitis C screening','Hepatitis C treatment','Circumcision','Other approved service'];
 const needs=['Functional difficulty / disability-related need','Health card / service access barrier','Maternal or newborn care need','Chronic disease follow-up need','Other documented health need','Other specific vulnerability'];
 const ncd=['Diabetes (DM)','Hypertension (HTN)','Other documented NCD','Type not documented'];
 schema.registers.push({
  tab:'CHW Outreach and Referral',title:'CHW (Community Health Worker) Outreach and Referral Register',department:'chw',chwKind:'outreach',
  description:'Household participant assessment, documented specific needs, community-to-facility referrals and linked follow-up. One row per actual contact; referral services are counted separately from people and issued referral events.',
  serviceDateField:'c2',ageField:'c4',duplicateKeyFields:['chwAction','chwReferralIssued','chwServices','chwPreviousReferral'],
  clinicalLocation:{...opd.clinicalLocation,refugee:{...opd.clinicalLocation.refugee},host:{...opd.clinicalLocation.host}},clinicalIdentity:{...opd.clinicalIdentity},
  groups:[
   g('Contact and participant',[copy('c1'),copy('patientId'),copy('c2',{displayLabel:'Actual contact date'}),calc('reportingMonth','Reporting month','serviceMonth',['c2']),copy('c8',{displayLabel:'New / returning participant',required:true}),sel('chwAction','Contact purpose','chwAction',{required:true}),sel('chwContactMode','Contact method','chwContactMode',{required:true}),
    sel('chwPermission','Recorded permission / authorized collection','chwPermission',{required:true,hint:'Document the actual consent or approved program basis. Do not invent consent.'}),copy('c3',{displayLabel:'Participant name'}),copy('dob'),copy('c4',{ageUnits:['years','months','days']}),copy('c5',{displayLabel:'Sex / gender (as documented)'}),calc('chwAgeBand','Donor age band (0–17 / 18+)','chwAgeBand',['c4','c2']),calc('chwUnder18','Under 18 (automatic)','chwUnder18',['c4','c2']),calc('chwAdult','18 years or older (automatic)','chwAdult',['c4','c2']),calc('chwAdolescent','Adolescent 10–19 (automatic)','chwAdolescent',['c4','c2']),calc('chwGDP','Gender diverse (automatic from recorded category)','chwGDP',['c5'])]),
   g('Household identification and address',[copy('c9',{required:true}),...pick('c6','c7','refugeeUpazila','c12','campBlock','campSubBlock','c11','hostWard','c10','hostIdType','hostNid','hostBirthRegistration','hostHolding'),
    sel('chwHouseholdType','Other household ID type (if recorded)','chwHouseholdType'),text('chwHouseholdReference','HHID / MRC / other household reference (if different)',{hint:'Household reference is not proof of individual identity. Do not repeat the FCN or individual NID.'}),text('chwHouseholdNo','Household number (if not captured in address)',{when:'c9',whenValue:'HC'}),text('chwMajhi','Majhi (if documented)')]),
   g('Health and specific needs',[multi('chwMaternal','Maternal / lactating status (as documented)',['ANC (Antenatal care)','PNC / Lactating (Postnatal care)','Neither / not applicable','Not assessed / unknown'],{required:true}),calc('chwANC','ANC status (automatic)','chwANC',['chwMaternal']),calc('chwPNC','PNC / lactating status (automatic)','chwPNC',['chwMaternal']),sel('chwPwd','Person with disability (documented status)','chwKnown',{required:true}),
    multi('chwPwdDomains','Recorded disability domain(s)',domains,{when:'chwPwd',whenValue:'Yes',required:true,hint:'Select documented domains only; choose Not documented if unavailable. Not a clinical diagnosis.'}),
    sel('chwNcd','Known noncommunicable disease (documented)','chwKnown',{required:true}),multi('chwNcdTypes','Documented NCD type(s)',ncd,{when:'chwNcd',whenValue:'Yes',required:true}),area('chwOtherNcd','Other documented NCD',{when:'chwNcdTypes',whenContains:'Other documented NCD',required:true}),
    area('chwOtherDisease','Other documented disease / health concern'),sel('chwCardAvailable','Health card available','chwKnown',{required:true}),sel('chwCardNeed','Health card / replacement needed','chwKnown',{required:true}),
    sel('chwSpecificNeed','Specific vulnerability / health need identified through outreach','chwKnown',{required:true,hint:'Use the worker’s actual assessment. Age, pregnancy, gender or disability alone does not establish an eligible donor need.'}),
    multi('chwNeedTypes','Specific need category (documented)',needs,{when:'chwSpecificNeed',whenValue:'Yes',required:true}),area('chwNeedOther','Other documented specific need',{when:'chwNeedTypes',whenContains:'Other specific vulnerability',required:true})]),
   g('Community-to-facility referral',[sel('chwReferralIssued','New referral issued during this contact','chwReferralDecision',{required:true}),
    multi('chwServices','Referral service(s) actually requested',services,{when:'chwReferralIssued',whenValue:'Yes',required:true,hint:'Source Guide options; a service target is not proof that the service was received.'}),
    text('chwOtherService','Other approved service',{when:'chwServices',whenContains:'Other approved service',required:true}),
    text('chwReferralDestination','Receiving facility or service provider',{when:'chwReferralIssued',whenValue:'Yes',required:true}),
    text('chwReferralSlip','Paper referral slip / reference (if available)',{when:'chwReferralIssued',whenValue:'Yes'}),
    area('chwReferralReason','Documented reason for referral',{when:'chwReferralIssued',whenValue:'Yes',required:true}),
    calc('chwServiceCount','Number of distinct referral service targets (automatic)','chwServiceCount',['chwServices'],{hint:'This is not a count of people, completed consultations or separate referral events.'}),
    text('chwPreviousReferral','Original CHW referral receipt (from saved record)',{when:'chwAction',whenValue:'Referral follow-up',required:true,hint:'Paste the receipt from the earlier documented CHW referral.'}),
    sel('chwFollowupStatus','Referral follow-up status','chwReferralStatus',{when:'chwAction',whenValue:'Referral follow-up',required:true}),
    date('chwReceivedDate','Date service receipt / completion was verified',{when:'chwFollowupStatus',whenValue:'Completed (verified)',required:true}),area('chwFollowupNotes','Follow-up outcome / evidence',{when:'chwAction',whenValue:'Referral follow-up',required:true})]),
   g('Service context and staff',[text('chwFacility','Facility / project site (actual outreach location)',{required:true,hint:'Use the agreed facility label, e.g. Camp 21.'}),text('chwWorker','Community health / nutrition worker name or approved staff ID',{required:true}),area('chwRemarks','Remarks / documented outreach action')])
  ]
 });
}
