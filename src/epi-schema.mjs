// Active EPI register; source's two beneficiary sections are mutually exclusive.
// Source lookup sheets and hidden historical formats are not separate live registers.
export function addEpiRegister(schema){
 const opd=schema.registers.find(r=>r.tab==='OPD'), master=new Map(opd.groups.flatMap(g=>g.fields).map(f=>[f.id,f]));
 const copy=(id,extra={})=>({...master.get(id),...extra}), pick=(...ids)=>ids.map(id=>copy(id));
 const f=(id,label,type,extra={})=>({id,label,type,...extra}), group=(title,fields)=>({title,fields});
 const sel=(id,label,options,extra={})=>f(id,label,'select',{options,...extra});
 const calc=(id,label,calculation,derivedFrom)=>f(id,label,'calculated',{calculation,derivedFrom});
 const opt=(id,values)=>schema.options[id]=values.map(v=>typeof v==='string'?{value:v,label:v}:v);
 opt('epiBeneficiary',['Child Immunization','Adolescents PLW 15–49 Years']);
 opt('epiScope',['Current service only','Verified cumulative vaccination history']);
 opt('epiMode',['Mark received doses only (unselected = not received)','Record each documented status (blank = unknown)']);
 opt('epiCode',[{value:'1',label:'1 — Received'},{value:'0',label:'0 — Not received'},{value:'N/A',label:'N/A — Not applicable'}]);
 opt('epiScreen',[{value:'1',label:'1 — Performed'},{value:'0',label:'0 — Not performed'},{value:'N/A',label:'N/A — Not applicable'}]);
 opt('epiBirthReg',['Yes','No','Unknown']);
 opt('epiNonVaccination',['No vaccination given','Partially vaccinated / some doses not given','Other / not documented']);
 const child='Child Immunization', adult='Adolescents PLW 15–49 Years';
 const when=(value)=>({when:'epiBeneficiary',whenValue:value});
 const dose=(id,label,category)=>sel(id,label,'epiCode',when(category));
 const childDoses=[['epiBcg','BCG'],['epiPenta1','Pentavalent 1'],['epiPenta2','Pentavalent 2'],['epiPenta3','Pentavalent 3'],['epiPcv1','PCV 1'],['epiPcv2','PCV 2'],['epiPcv3','PCV 3'],['epiOpv0','OPV 0 (birth dose, as documented)'],['epiOpv1','OPV 1'],['epiOpv2','OPV 2'],['epiOpv3','OPV 3'],['epiIpv1','fIPV 1'],['epiIpv2','fIPV 2'],['epiMr1','MR 1'],['epiMr2','MR 2']];
 const td=[1,2,3,4,5].map(n=>['epiTd'+n,'TT/Td '+n]);
 schema.registers.push({tab:'EPI Immunization',title:'EPI Immunization Register',department:'epi',description:'Child and adolescent/women immunization, documented dose status and screening; automatic age, month and reporting checks.',ageField:'c4',serviceDateField:'c2',clinicalLocation:{...opd.clinicalLocation},clinicalIdentity:{...opd.clinicalIdentity},groups:[
 group('Registration and service',[copy('c1'),copy('patientId'),f('epiRegistration','EPI unique registration number','text',{required:true,hint:'Use the same EPI registration number for subsequent visits.'}),f('epiRegistrationDate','Registration date','date',{required:true,past:true}),copy('c8',{required:true,displayLabel:'Service type'}),copy('c2',{displayLabel:'Vaccination / service date'}),calc('reportingMonth','Service month','serviceMonth',['c2']),f('epiCenter','Vaccination centre','text',{fixed:'PHD-SCI-PHCC'}),f('epiDistrict','District','text',{fixed:"Cox’s Bazar"})]),
 group('Beneficiary identification',[sel('epiBeneficiary','Beneficiary type','epiBeneficiary',{required:true}),...pick('c3','dob','c4','c5'),calc('epiChildAge','Child age in months and days (reported DOB)','epiChildAge',['epiBeneficiary','c2','c4']),calc('epiAdultAge','Age in completed years (adolescents / women)','epiAdultAge',['epiBeneficiary','c2','c4']),f('epiCaregiver','Parents / caregiver names, telephone and address (as documented)','textarea')]),
 group('Community and geographic information',[copy('c9',{required:true}),...pick('c6','c7','refugeeUpazila','c12','campBlock','campSubBlock','c11','hostWard','c10','hostIdType','hostNid','hostBirthRegistration','hostHolding')]),
 group('Vaccination documentation',[sel('epiScope','What does this record describe?','epiScope',{required:true,hint:'Current service counts only doses received at this visit. Cumulative history must come from verified vaccination documentation.'}),sel('epiMode','Dose entry method','epiMode',{required:true,hint:'Quick mode explicitly treats unselected applicable doses as not received. Use individual status mode if history is incomplete.'})]),
 group('Child immunization (under five)',childDoses.map(([id,label])=>dose(id,label,child))),
 group('Child reporting and birth registration',[calc('epiChildChecklist','12–13 month source checklist (excluding MR2; verified cumulative history only)','epiChildChecklist',['epiBeneficiary','epiScope','c2','c4']),sel('epiBirthRegistration','Birth registration','epiBirthReg',when(child))]),
 group('Adolescent and women immunization (15–49 years)',td.map(([id,label])=>dose(id,label,adult))),
 group('Recorded screening (adolescent / women)',[sel('epiVia','Cervical screening (source column AS; verify test name)','epiScreen',when(adult)),sel('epiCbe','Clinical breast examination (CBE)','epiScreen',when(adult))]),
 group('Automatically calculated indicators and remarks',[calc('epiReceived','Number of documented received vaccine doses in this record','epiReceived',['epiBeneficiary','epiScope','epiMode']),calc('epiNotReceived','Number of documented not-received vaccine doses','epiNotReceived',['epiBeneficiary','epiScope','epiMode']),calc('epiUnknown','Number of vaccine doses without a documented status','epiUnknown',['epiBeneficiary','epiScope','epiMode']),sel('epiNonVaccination','Non-vaccination reason category (if applicable)','epiNonVaccination'),f('epiReason','Reason for non-vaccination / comments (as documented)','textarea'),f('epiOutsider','Outsider / catchment remarks (if documented)','text'),f('epiRemarks','Remarks','textarea'),copy('c34')])
 ]});
}
