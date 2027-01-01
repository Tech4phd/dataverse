// Presentation only. Values, field IDs, sheet headers and register keys are never
// expanded in storage. Context-specific labels are based on source coding guides.
const dataverseAbbreviations = Object.freeze({
 'CIMAMI':'Community Management of At-risk Mothers and Infants under six months of age',
 'CMAMI':'Community Management of At-risk Mothers and Infants under six months of age',
 'C-MAMI':'Community Management of At-risk Mothers and Infants under six months of age',
 'IYCF-E':'Infant and Young Child Feeding in Emergencies','IYCF':'Infant and Young Child Feeding',
 'IPTp-SP':'Intermittent Preventive Treatment in Pregnancy with Sulfadoxine-Pyrimethamine',
 'IPTp':'Intermittent Preventive Treatment in Pregnancy',
 'IPTp1':'Intermittent Preventive Treatment in Pregnancy, dose 1','IPTp2':'Intermittent Preventive Treatment in Pregnancy, dose 2',
 'IPTp3':'Intermittent Preventive Treatment in Pregnancy, dose 3','IPTp4':'Intermittent Preventive Treatment in Pregnancy, dose 4','IPTp5':'Intermittent Preventive Treatment in Pregnancy, dose 5',
 'TT/Td':'Tetanus Toxoid / Tetanus and Diphtheria Vaccine','TT':'Tetanus Toxoid','Td':'Tetanus and Diphtheria Vaccine',
 'TT1':'Tetanus Toxoid, dose 1','TT2':'Tetanus Toxoid, dose 2','TT3':'Tetanus Toxoid, dose 3','TT4':'Tetanus Toxoid, dose 4','TT5':'Tetanus Toxoid, dose 5',
 'MR2':'Measles–Rubella Vaccine, dose 2','MR1':'Measles–Rubella Vaccine, dose 1',
 'MR':'Measles–Rubella Vaccine','BCG':'Bacillus Calmette–Guérin Vaccine','PCV':'Pneumococcal Conjugate Vaccine',
 'OPV':'Oral Poliovirus Vaccine','fIPV':'Fractional-dose Inactivated Poliovirus Vaccine','IPV-F':'Fractional-dose Inactivated Poliovirus Vaccine','EPI':'Expanded Programme on Immunization',
 'CBE':'Clinical Breast Examination','VIA':'Visual Inspection with Acetic Acid','PLW':'Pregnant and Lactating Women',
 'ANC':'Antenatal Care','PNC':'Postnatal Care','FP':'Family Planning','PAC':'Post-abortion Care','ASRH':'Adolescent Sexual and Reproductive Health',
 'SRH':'Sexual and Reproductive Health','SRHR':'Sexual and Reproductive Health and Rights','GBV':'Gender-Based Violence',
 'SVD':'Spontaneous Vaginal Delivery','AVD':'Assisted Vaginal Delivery','NVD':'Normal Vaginal Delivery',
 'PMTCT':'Prevention of Mother-to-Child Transmission','HBsAg':'Hepatitis B Surface Antigen','HBV':'Hepatitis B Virus','HCV':'Hepatitis C Virus',
 'HIV':'Human Immunodeficiency Virus','PEP':'Post-exposure Prophylaxis','STI':'Sexually Transmitted Infection','STIs':'Sexually Transmitted Infections',
 'ITN':'Insecticide-Treated Net','CDK':'Clean Delivery Kit','LMP':'Last Menstrual Period','EDD':'Estimated Date of Delivery',
 'IUD':'Intrauterine Device','MVA':'Manual Vacuum Aspiration','D&C':'Dilatation and Curettage',
 'PP10':'Postplacental insertion within 10 minutes of placental delivery',
 'PPCS':'Postplacental insertion during Caesarean Section',
 'PP48':'Insertion after the postplacental period but within 48 hours of delivery',
 'Hep-C':'Hepatitis C','Lab':'Laboratory','OPD':'Outpatient Department','IPD':'Inpatient Department','ER':'Emergency Room','ECG':'Electrocardiography','OT':'Operation Theatre',
 'SCANU':'Special Care Newborn Unit','USG':'Ultrasonography','CHW':'Community Health Worker','MHPSS':'Mental Health and Psychosocial Support',
 'NCD':'Noncommunicable Disease','NCDs':'Noncommunicable Diseases','CVD':'Cardiovascular Disease','COPD':'Chronic Obstructive Pulmonary Disease','DM':'Diabetes Mellitus','HTN':'Hypertension',
 'BP':'Blood Pressure','RR':'Respiratory Rate','PR':'Pulse Rate','RBS':'Random Blood Sugar','Hb':'Haemoglobin','BMI':'Body Mass Index','MUAC':'Mid-Upper Arm Circumference','WHZ':'Weight-for-Height Z-score',
 'RDT':'Rapid Diagnostic Test','URTI':'Upper Respiratory Tract Infection','LRTI':'Lower Respiratory Tract Infection','PUD':'Peptic Ulcer Disease',
 'SAM':'Severe Acute Malnutrition','MAM':'Moderate Acute Malnutrition','AIDS':'Acquired Immunodeficiency Syndrome','COVID-19':'Coronavirus Disease 2019',
 'RHU':'Refugee Health Unit','INF':'Integrated Nutrition Facility','PWD':'Persons with Disabilities','GDP':'Gender Diverse Population',
 'FCN':'Family Count Number','NID':'National Identity','MOHA':'Ministry of Home Affairs','MoHA':'Ministry of Home Affairs',
 'ProGres ID':'Profile Global Registration System identifier','Progress ID':'Profile Global Registration System identifier','proGres ID':'Profile Global Registration System identifier','ProGres':'Profile Global Registration System','proGres':'Profile Global Registration System',
 'DOB':'Date of Birth','ID':'Identification','NC':'New Consultation','FC':'Follow-up Consultation','RC':'Rohingya Community','HC':'Host Community','NM':'Not Mentioned','N/A':'Not Applicable','F/U':'Follow-up',
 'EWRS':'Early Warning, Alert and Response System (standard acronym EWARS)','EWARS':'Early Warning, Alert and Response System',
 'WHO':'World Health Organization','PHD':'Partners in Health and Development','SCI':'Save the Children International','PHCC':'Primary Health Care Centre','MCH':'Mother and Child Hospital',
 'Admin':'Administration','Log':'Logistics','Sr.':'Senior','HR':'Human Resources','MIS':'Management Information System','MEAL':'Monitoring, Evaluation, Accountability and Learning','IPC':'Infection Prevention and Control',
 'DQA':'Data Quality Assurance','QR':'Quick Response','CSV':'Comma-Separated Values','TSV':'Tab-Separated Values','PDF':'Portable Document Format','PNG':'Portable Network Graphics','URL':'Uniform Resource Locator','JPEG':'Joint Photographic Experts Group','DOCX':'Office Open XML Word document','PPTX':'Office Open XML PowerPoint presentation','XLSX':'Office Open XML spreadsheet',
 'IV':'Intravenous','IU':'International Units','ORS':'Oral Rehydration Salts','ESR':'Erythrocyte Sedimentation Rate','CRP':'C-Reactive Protein','TSH':'Thyroid-Stimulating Hormone','HDL':'High-Density Lipoprotein',
 'SGOT':'Serum Glutamic-Oxaloacetic Transaminase','SGPT':'Serum Glutamic-Pyruvic Transaminase','PPE':'Personal Protective Equipment','EDTA':'Ethylenediaminetetraacetic Acid','CPR':'Cardiopulmonary Resuscitation',
 'COC':'Combined Oral Contraceptive','POP':'Progestin-Only Pill','RBC':'Red Blood Cells','ATV':'Atazanavir','LPV':'Lopinavir','PGA':'Polyglycolic Acid','CPDA-1':'Citrate Phosphate Dextrose Adenine-1','UOM':'Unit of Measure',
 'mmHg':'millimetres of mercury','mmol/L':'millimoles per litre','mg/dL':'milligrams per decilitre','g/dL':'grams per decilitre','g/L':'grams per litre','kg/m²':'kilograms per square metre'
});
const dataverseAbbreviationPattern = new RegExp('(^|[^\\p{L}\\p{N}])('+Object.keys(dataverseAbbreviations).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')).join('|')+')(?=$|[^\\p{L}\\p{N}])','gu');
function expandDataverseAbbreviations(value){
 const text=String(value??'');
 return text.replace(dataverseAbbreviationPattern,(whole,prefix,code,offset)=>{
   const full=dataverseAbbreviations[code];
   // Already expanded labels (either order) are not duplicated. Do not expand
   // an abbreviation embedded in a product/model code.
   if(text.toLocaleLowerCase().includes(full.toLocaleLowerCase()))return whole;
   const shown=['CMAMI','CIMAMI'].includes(code)?'C-MAMI':code==='EWRS'?'EWARS':code==='Progress ID'?'proGres ID':code;
   const expansion=code==='EWRS'?'Early Warning, Alert and Response System; source label EWRS':full;
   return prefix+shown+' ('+expansion+')';
 }).replace(/\(([^()]+) \(([^()]+)\)\)/g,'$1 ($2)').replace(/\(([^()]*)\(([^()]*)\)([^()]+)\)/g,'— $1($2)$3');
}
// Permanent clinical register numbers. Never reassign, renumber or reuse an
// existing code when adding/removing registers or filters. Tab and API keys
// remain unchanged; these are display identifiers only.
const dataverseFormNumbers=Object.freeze({
  "OPD": "CR-001",
  "NCD": "CR-002",
  "Referred In": "CR-003",
  "Referred Out": "CR-004",
  "PWD": "CR-005",
  "Circumcision": "CR-006",
  "Hep-C": "CR-007",
  "SRH ANC": "CR-008",
  "SRH PNC": "CR-009",
  "SRH FP": "CR-010",
  "SRH Referral In": "CR-011",
  "SRH Referral Out": "CR-012",
  "SRH Ultrasound": "CR-013",
  "SRH PAC": "CR-014",
  "SRH ASRH Session": "CR-015",
  "SRH GBV Confidential": "CR-016",
  "EPI Immunization": "CR-017",
  "IYCF - Pregnant Women": "CR-018",
  "IYCF - CIMAMI 0-6 Months": "CR-019",
  "IYCF - Growth Monitoring 24-59": "CR-020",
  "IYCF - Child 6-23 Months": "CR-021",
  "IYCF - Referral Out": "CR-022",
  "Rehabilitation Consultation": "CR-023",
  "IPD Register": "CR-024",
  "IPD Referral In": "CR-025",
  "IPD Referral Out": "CR-026",
  "IPD Observation": "CR-027",
  "ECG": "CR-028",
  "Emergency Day Shift": "CR-029",
  "Emergency Night Shift": "CR-030",
  "SCANU Admission": "CR-031",
  "SCANU Referral Out": "CR-032",
  "SRH OT": "CR-033",
  "SRH Pre-Operative": "CR-034",
  "SRH Post-Operative": "CR-035",
  "SRH Maternity Admission": "CR-036",
  "SRH Normal Delivery": "CR-037",
  "SRH High Risk": "CR-038",
  "SRH Maternity Observation": "CR-039",
  "MHPSS": "CR-040",
  "CHW Outreach and Referral": "CR-041",
  "Lab Blood Transfusion Issue": "CR-042",
  "Lab General Tests": "CR-043",
  "Lab HepC Pre Assessment": "CR-044",
  "Lab HepC Post Assessment": "CR-045",
  "Lab Cholera RDT Positive": "CR-046",
  "Lab AMR Sample": "CR-047",
  "Lab Measles Sample": "CR-048"
});
function dataverseFormNumber(tab){return Object.prototype.hasOwnProperty.call(dataverseFormNumbers,tab)?dataverseFormNumbers[tab]:'';}
function dataverseNumberedLabel(tab,label=tab){
 const code=dataverseFormNumber(tab),text=String(label??'');
 return code&&!text.startsWith(code+' · ')?code+' · '+text:text;
}
function dataverseRegisterTitle(register){return register?dataverseNumberedLabel(register.tab,register.displayTitle||register.title||register.tab):'';}
function dataverseRegisterTab(register){return register?dataverseNumberedLabel(register.tab,register.displayTab||register.tab):'';}
function dataverseRegisterDisplay(tab,fallback=tab){
 const r=typeof schema!=='undefined'?schema.registers.find(r=>r.tab===tab):null;
 return r?dataverseRegisterTitle(r):dataverseNumberedLabel(tab,fallback);
}
function dataverseRegisterOrder(a,b){return (dataverseFormNumber(a)||'ZZZ').localeCompare(dataverseFormNumber(b)||'ZZZ');}
function dataverseNumberFromTitle(title){
 if(!title)return '';
 if(/^CR-\d{3} · /.test(title))return title;
 if(typeof schema!=='undefined'){
  const r=schema.registers.find(r=>[r.tab,r.title,r.displayTitle,r.displayTab].includes(title));
  if(r)return dataverseNumberedLabel(r.tab,title);
 }
 return dataverseNumberedLabel(title,title);
}
function dataverseOptionLabel(option){return option?.label||option?.value||'';}

// Apply only to static form chrome, before any user records or user-defined
// questions are rendered. Explicit option values survive display changes.
function expandStaticDataverseLabels(root){
 if(!root||typeof document==='undefined')return;
 for(const option of root.querySelectorAll('option')){
   const old=option.textContent,expanded=expandDataverseAbbreviations(old);
   if(old!==expanded){const value=option.value;option.value=value;option.textContent=expanded;}
 }
 const seen=new Set();
 for(const element of root.querySelectorAll('label,legend,h1,h2,h3,h4,button,summary,th,.optional')){
   const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
   while(walker.nextNode()){
     const node=walker.currentNode;
     if(seen.has(node)||node.parentElement.closest('option,textarea,script,style,[contenteditable]'))continue;
     seen.add(node);node.nodeValue=expandDataverseAbbreviations(node.nodeValue);
   }
 }
 for(const element of root.querySelectorAll('[placeholder],[aria-label],[title]')){
   for(const name of ['placeholder','aria-label','title'])if(element.hasAttribute(name))element.setAttribute(name,expandDataverseAbbreviations(element.getAttribute(name)));
 }
}
