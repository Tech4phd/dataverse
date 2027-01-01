import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import fflate from '../media/vendor/fflate.js';
import {offlineApp} from './clinical-offline.mjs';

const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const xml = v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function col(i) {
  return (i>=26 ? col(Math.floor(i/26)-1) : '')+String.fromCharCode(65+i%26);
}
const cell = (value,style=0)=>'<c s="'+style+'" t="inlineStr"><is><t xml:space="preserve">'+xml(value)+'</t></is></c>';
const row = (n,content,h)=>'<row r="'+n+'"'+(h?' ht="'+h+'" customHeight="1"':'')+'>'+content+'</row>';
const styles = '<styleSheet xmlns="'+ns+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts>'+
  '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+
  ['13344B','00685E','8C5412'].map(c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>').join('')+
  '</fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
  '<cellXfs count="9">'+[0,0,0,0,49,14,20,0,0].map((fmt,i)=>{
    const head=i>0&&i<4;
    return '<xf numFmtId="'+(i===5?164:i===6?165:fmt)+'" fontId="'+Number(head)+'" fillId="'+(head?i+1:0)+'" borderId="0" xfId="0" applyNumberFormat="1" applyFill="1" applyFont="1" applyAlignment="1"><alignment vertical="center" wrapText="'+Number(head||i===8)+'"/></xf>';
  }).join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'+
  '<dxfs count="1"><dxf><fill><patternFill patternType="solid"><bgColor rgb="FFFFDBD5"/></patternFill></fill></dxf></dxfs></styleSheet>';
const columns = widths=>'<cols>'+widths.map(([w,s],i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" style="'+s+'" customWidth="1"/>').join('')+'</cols>';
const freeze = '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>';
const sheet = content=>'<worksheet xmlns="'+ns+'">'+content+'</worksheet>';
const readJson = path => JSON.parse(readFileSync(new URL('../src/'+path, import.meta.url),'utf8'));
const campLocations = readJson('camp-locations.json');
const hostLocations = readJson('host-locations.json');
const medications = readJson('medications.json');
const campAreas = JSON.parse(readFileSync(new URL('../photo-apps-script/Server.gs',import.meta.url),'utf8').match(/^const CAMP_UPAZILAS = (.+);$/m)[1]);
const MAX_ROW = 1048576;
const unique = values => [...new Set(values.filter(v=>v!==undefined && v!==null).map(String))];
const quote = value => '"'+String(value).replaceAll('"','""')+'"';
function workbook(register,fields) {
  const validations=[], defined=[], formats=[], lists=[], cache=new Map();
  const last=col(fields.length-1);
  const get = id => {const i=fields.findIndex(f=>f.id===id);return i<0?'':'$'+col(i)+'2';};
  const loc=register.clinicalLocation||{community:'',refugee:{},host:{}}, ident=register.clinicalIdentity||{}, age=fields.find(f=>f.id===register.ageField);
  const allowsDays=age.ageUnit==='days'||age.ageUnits?.includes('days');
  const community=get(loc.community), ageCell=get(age.id), dob=get('dob'), service=get(register.serviceDateField), unit=age.ageUnit?quote(age.ageUnit):get(age.id+'unit');
  const allCamp=unique(Object.values(campAreas).flat()), allArea=Object.keys(hostLocations);
  const list=(label,values)=>{
    values=unique(values); const key=JSON.stringify(values); if(cache.has(key))return cache.get(key);
    if(!values.length)values=[''];
    const i=lists.length, ref=col(i), name='DV_'+i;
    lists.push({label,values}); cache.set(key,name);
    defined.push('<definedName name="'+name+'">Options!$'+ref+'$2:$'+ref+'$'+(values.length+1)+'</definedName>');return name;
  };
  const blank=list('Inactive (leave blank)',['']);
  // Named mapping ranges support dependent lists without macros. Exact labels are preserved.
  function dependent(label,groups,key,fallback){
    const fallbackName=list(label+' · all',fallback);
    if(!key||!groups.length)return fallbackName;
    const names=groups.map(([value,entries])=>[value,list(label+' · '+value,entries)]), i=lists.length;
    lists.push({label:label+' · parent',values:names.map(x=>x[0])},{label:label+' · list key',values:names.map(x=>x[1])});
    const map='Map_'+i;
    defined.push('<definedName name="'+map+'">Options!$'+col(i)+'$2:$'+col(i+1)+'$'+(names.length+1)+'</definedName>');
    return 'INDIRECT(IFERROR(VLOOKUP('+key+','+map+',2,FALSE),'+quote(fallbackName)+'))';
  }
  const ref=loc.refugee, host=loc.host;
  const camps=dependent('Camp',Object.entries(campAreas),get(ref.upazila),allCamp);
  const blocks=dependent('Block',campLocations.map(([name,bs])=>[name,bs.map(b=>b[0])]),get(ref.camp),campLocations.flatMap(x=>x[1].map(b=>b[0])));
  const subblocks=dependent('Sub-block',campLocations.flatMap(([,bs])=>bs),get(ref.block),campLocations.flatMap(x=>x[1].flatMap(b=>b[1])));
  const allUnions=Object.values(hostLocations).flat();
  const unions=dependent('Union / municipality',Object.entries(hostLocations).map(([a,us])=>[a,us.map(u=>u[0])]),get(host.upazila),allUnions.map(u=>u[0]));
  const wards=dependent('Ward',allUnions.map(([name,,ws])=>[name,ws.map(w=>w[0])]),get(host.union),allUnions.flatMap(u=>u[2].map(w=>w[0])));
  const villages=dependent('Village / para',allUnions.flatMap(([name,,ws])=>ws.map(([w,vs])=>[name+'|'+w,vs.map(v=>v[0])])),get(host.union)&&get(host.ward)?get(host.union)+'&"|"&'+get(host.ward):'',allUnions.flatMap(u=>u[2].flatMap(w=>w[1].map(v=>v[0]))));
  const locationLists=new Map();
  for(const [id,name] of [[ref.camp,camps],[ref.block,blocks],[ref.subblock,subblocks],[host.upazila,list('Host upazila',allArea)],[host.union,unions],[host.ward,wards],[host.village,villages]]){
    if(!get(id))continue;const existing=locationLists.get(id);locationLists.set(id,existing?'IF('+community+'="HC",'+name+','+existing+')':name);
  }
  const medList=fields.some(f=>f.medicationPicker)?list('Searchable medication catalogue',medications):'';
  const instructions=[
    ['Register',(register.formNumber+' · '+(register.displayTab||register.tab))+' · One record per row. Copy Entry from A1 to the last column of the last completed row, including the entire header. Older unchanged templates are also accepted.'],
    ['Bulk entry','Paste into this register’s Bulk Entry. Validate and correct every flagged row before submit; only confirmed receipts are saved. A workbook permits 1,048,575 data rows, not a 500-row limit.'],
    ['Optional Form Entry','Fill one record vertically using Form Entry. In Copy Row select the entire result row from A2 to the final column; copy and Paste Special → Values into the next blank row of Entry. Clear input cells in column B of Form Entry before starting the next patient. Do not paste formulas. No macro or automatic append is used.'],
    ['Legend','Green * required, amber † conditional. Red cells are missing or conflict with other answers. Blank template rows are not errors. Do not move or rename columns.'],
    ['Data validation','Dropdowns use the exact approved values. Click a cell for help. Some native Excel editions support typing-search in dropdowns; Options sheet offers searchable source lists in all editions (Ctrl+F).'],
    ['Dates / time','Enter real dates as YYYY-MM-DD with 4-digit year; the column displays YYYY-MM-DD regardless of local date display settings. Time is 24-hour HH:MM. Calendar popups vary by spreadsheet application.'],
    ['Medication / locations','Location lists are suggestions: if authorised official Other label is not listed, enter the exact source value. For multiple medicines, copy exact names from Options and separate with semicolon and a space. Native Excel dropdowns select one value at a time.'],
    ['Writing aids','Use built-in spelling check (Excel F7) and available native autocomplete. Options contains controlled terminology and medication names; no macros, add-ins or online lookup required.'],
    ['Identity','Keep identifiers as text to preserve zeros. Leave Existing Patient ID blank for a new patient. Never identify a patient by household / family number alone.'],
    ['Age','Enter reported date of birth OR completed age; choose age unit when present. Date of birth must be on or before service date. The system calculates age on the service date.'],
    ['Privacy','Use an approved secure device; do not share or upload templates containing patient data to unapproved services. Follow clinical retention policy.'],
    ['Automatic','Serial, new Patient ID, receipt, submission time, submitter, fixed and calculated fields are assigned by Dataverse; do not enter formulas.'],
    ['Follow-up','Link earlier visits via the Patient ID or verified individual identifier; review duplicates and mismatches.'],
    ...(fields.some(f=>f.id==='cvdMethod')?[['WHO CVD','Choose WHO South Asia 2019 chart and record the required clinical inputs. Use age 40–74, known sex, verified systolic/diastolic BP, current smoking, no established CVD, and BMI source measurements or diagnosed diabetes and total cholesterol (mmol/L). Leave the risk percentage blank; Dataverse computes it.']]:[]),
    ...(register.department==='ipd'?[['IPD linkage','Enter the actual admission serial from the saved IPD Register receipt for inpatient referral out and ECG. Verify identity; the server checks admission and exit chronology.'],['IPD calculations','Length of stay is calendar-day difference; observation duration is exact minutes from recorded local dates/times. Leave calculated fields to Dataverse. Record measured units explicitly.']]:[]),
    ...(register.srh?[['SRH linkage','Use saved register serial for linked ANC, delivery, admission, OT and pre-operative encounters. Dataverse checks patient identity and chronology.'],['SRH dates & calculations','Record the dating source and measured units; leave system-calculated categories, postpartum days, gestation, duration and elapsed hours to Dataverse. Never infer diagnoses or actual treatment.']]:[]),
    ...(register.sensitive?[['Confidential GBV','Use a non-identifying assigned case code only. Never enter names, telephone numbers, NID, ordinary Patient ID or identifying text. Keep the locally encrypted app and exported workbook in approved secure storage.']]:[]),
    ['Important','Spreadsheet paste can bypass validation rules; Dataverse checks every field, conditional rule and duplicate again before accepting records.']
  ];
  let priority=0;
  const widths=fields.map((f,i)=>{
    const c=col(i), x=c+'2', range=c+'2:'+c+MAX_ROW, fieldList=f.options?.map(o=>o.value);
    const active=[]; const isRC=Object.values(ref).includes(f.id), isHC=Object.values(host).includes(f.id);
    if(isRC&&!isHC)active.push(community+'<>"HC"');
    if(isHC&&!isRC)active.push(community+'<>"RC"');
    if([ident.progress,ident.fcn].includes(f.id))active.push(community+'<>"HC"');
    if([ident.hostType,ident.holding,ident.nid,ident.birthRegistration].includes(f.id))active.push(community+'="HC"');
    if(f.id===ident.nid)active.push(get(ident.hostType)+'="NID"');
    if(f.id===ident.birthRegistration)active.push(get(ident.hostType)+'="Birth registration"');
    const parent=get(f.when); if(parent)active.push(f.whenContains?'ISNUMBER(SEARCH('+quote(';'+f.whenContains+';')+',";"&SUBSTITUTE('+parent+',"; ",";")&";"))':parent+'='+quote(f.whenValue||'Yes'));
    const condition=active.length?active.length===1?active[0]:'AND('+active.join(',')+')':'TRUE';
    let required=f.required||(f.when&&!f.whenValue), hint='', type, f1, f2, style='stop', extra=[];
    const ageMissing=ageCell?ageCell+'=""':'TRUE';
    const months=allowsDays?'IF('+unit+'="days",'+ageCell+'/30.4375,'+ageCell+')':ageCell;
    const ageMonths='IF('+unit+'="years",'+ageCell+'*12,'+months+')';
    const disability=['OPD','NCD'].includes(register.tab)&&f.id==='c14';
    if(disability){required=true;active.push(get('c13')+'="Yes"');}
    if([ident.nid,ident.birthRegistration].includes(f.id))required=true;
    let requiredCondition=active.length?'AND('+active.join(',')+')':'TRUE';
    if(f.type==='age'&&dob)requiredCondition='AND('+requiredCondition+','+dob+'="")';
    if(f.id===age.id+'unit')requiredCondition='TRUE';
    if(fieldList?.length){
      type='list';f1=list(f.label,fieldList);hint='Choose an approved value from the dropdown.';
      if(fieldList.includes('Boy')&&fieldList.includes('Male')&&fieldList.includes('GDP')){
        const child=list('Sex · under 19 years',['Boy','Girl','GDP']),adult=list('Sex · 19 years and older',['Male','Female','GDP']);
        f1='IF('+ageMissing+','+f1+',IF('+ageMonths+'>=228,'+adult+','+child+'))';
        hint='Choose sex appropriate for age. With date of birth only, Dataverse checks the age at validation.';
      }
      if(disability){const applicable=list('Disability · applicable',fieldList.filter(x=>x!=='Not applicable'));const na=list('Disability · not applicable',['Not applicable']);f1='IF('+get('c13')+'="Yes",'+applicable+','+na+')';}
      else if(condition!=='TRUE')f1='IF('+condition+','+f1+','+blank+')';
    }else if(f.multiChoices?.length){type='list';f1=list(f.label,f.multiChoices);style='warning';hint='Choose an approved item or combine exact listed items with semicolon + space.';}else if(f.medicationPicker){type='list';f1=medList;style='warning';hint='Select a listed medication, or copy exact names from Options separated by semicolon + space.';}
    else if(locationLists.has(f.id)){type='list';f1=locationLists.get(f.id);style='warning';hint='Choose an official location. Lists follow known parent selections; enter an exact source label if Other is needed.';}
    else if(f.type==='date'){
      type='date';f1='DATE(1900,1,1)';f2=f.past?'TODAY()':'DATE(9999,12,31)';hint='Enter a valid date in YYYY-MM-DD format.';
      if(f.id==='dob'&&service)f2='IF(ISNUMBER('+service+'),MIN(TODAY(),'+service+'),TODAY())';
      if(register.srh&&['srhLmp','srhDeliveryDate','srhGIncidentDate'].includes(f.id)&&service)f2='IF(ISNUMBER('+service+'),MIN(TODAY(),'+service+'),TODAY())';
      if(register.srh&&['srhFollowupDate','srhNextDate','srhFollowupPlan','srhExitDate'].includes(f.id)&&service)f1='IF(ISNUMBER('+service+'),'+service+',DATE(1900,1,1))';
      if(f.id==='srhOtEndDate'&&get('srhOtStartDate'))f1='IF(ISNUMBER('+get('srhOtStartDate')+'),'+get('srhOtStartDate')+',DATE(1900,1,1))';
      if(register.department==='ipd'&&['ipdExitDate','ipdObservationOutDate'].includes(f.id)&&service)f1='IF(ISNUMBER('+service+'),'+service+',DATE(1900,1,1))';
      if(register.department==='emergency'&&f.id==='emergencyFollowUpDate'&&service)f1='IF(ISNUMBER('+service+'),'+service+',DATE(1900,1,1))';
      if(register.tab==='Hep-C'&&/^c(?:2[5-9]|3[0-2])$/.test(f.id)){const previous=[service,...Array.from({length:Number(f.id.slice(1))-25},(_,j)=>get('c'+(j+25)))].filter(Boolean);if(previous.length)f1='MAX(DATE(1900,1,1),'+previous.join(',')+')';}
      extra.push('AND('+x+'<>"",OR(NOT(ISNUMBER('+x+')),'+x+'<'+f1+','+x+'>'+f2+'))');
    }else if(f.type==='time'){type='time';f1='0';f2='TIME(23,59,59)';hint='Enter 24-hour time, HH:MM.';}
    else if(f.type==='number'||f.type==='age'){
      type=f.type==='age'||f.integer?'whole':'decimal';f1=String(f.min??0);f2=String(f.max??1000000);
      if(f.type==='age'&&!f.ageUnit){
        if(allowsDays)f2='IF('+unit+'="days",45750,'+f2+')';
        f2='IF('+unit+'="months",1500,'+f2+')';
      }
      hint=(type==='whole'?'Enter a whole number. ':'Enter a number. ')+'Minimum '+f1+'; '+(f.type==='age'&&!f.ageUnit?'maximum depends on selected age unit.':'maximum '+f2+'.');
      extra.push('AND('+x+'<>"",OR(NOT(ISNUMBER('+x+')),'+x+'<'+f1+','+x+'>'+f2+'))');
    }else if([ident.nid,ident.birthRegistration].includes(f.id)){
      type='custom';const stripped=Array.from({length:10},(_,n)=>n).reduce((a,n)=>'SUBSTITUTE('+a+',"'+n+'","")',x);f1='AND(ISTEXT('+x+'),LEN('+x+')<=30,LEN('+stripped+')=0)';hint='Enter 1–30 digits as text; preserve leading zeros.';
    }else if(f.type==='patientId'){type='custom';f1='AND(LEFT(UPPER('+x+'),4)="PHD-",OR(LEN('+x+')=14,LEN('+x+')=36))';hint='Existing Dataverse Patient ID: PHD- followed by 10 or 32 characters; blank for new patient.';}
    else{type='textLength';f1='0';f2=String(f.type==='textarea'?2000:f.id===ident.progress?80:250);hint='Enter source text (maximum '+f2+' characters).';if([ident.progress,ident.fcn].includes(f.id))hint+=' Preserve original identifier and leading zeros.';}
    if(parent)hint+=' Active when '+fields.find(p=>p.id===f.when).label+(f.whenContains?' includes '+f.whenContains:' = '+(f.whenValue||'Yes'))+'.';
    if(active.length&&condition!=='TRUE'&&!disability)extra.push('AND('+x+'<>"",NOT('+condition+'))');
    if(required)extra.push('AND('+requiredCondition+','+x+'="")');
    if(disability)extra.push('AND('+get('c13')+'="Yes",'+x+'="Not applicable")');
    if(type&&f1.length<=255&&(!f2||f2.length<=255))validations.push('<dataValidation type="'+type+'"'+(f2?' operator="between"':'')+' allowBlank="1" showInputMessage="1" showErrorMessage="1" errorStyle="'+style+'" promptTitle="'+xml(f.label.slice(0,32))+'" prompt="'+xml(hint.slice(0,255))+'" errorTitle="Check this entry" error="'+xml(hint.slice(0,255))+'"'+(type==='list'?' showDropDown="0"':'')+' sqref="'+range+'"><formula1>'+xml(f1)+'</formula1>'+(f2?'<formula2>'+xml(f2)+'</formula2>':'')+'</dataValidation>');
    if(extra.length){const rule='AND(COUNTA($A2:$'+last+'2)>0,OR('+extra.join(',')+'))';formats.push('<conditionalFormatting sqref="'+range+'"><cfRule type="expression" dxfId="0" priority="'+(++priority)+'"><formula>'+xml(rule)+'</formula></cfRule></conditionalFormatting>');}
    const definitions=(f.options||[]).filter(o=>o.legacyLabel!==o.label || (/^[A-Za-z0-9/.-]{1,12}$/.test(o.value)&&o.label!==o.value)).map(o=>o.label).join('; ');
    instructions.push([c+' · '+f.label, hint+(definitions?' Definitions: '+definitions:'')]);
    return [i===0?Math.min(64,Math.max(36,Math.ceil(f.header.length*.42))):Math.min(54,Math.max(19,Math.ceil(f.header.length*0.62))),f.type==='date'?5:f.type==='time'?6:['age','number'].includes(f.type)?7:4];
  });
  const headerHeight=Math.max(58,Math.min(180,Math.max(...fields.map((f,i)=>Math.ceil(f.header.length/widths[i][0])*16+20))));
  const entry=sheet(freeze+'<sheetFormatPr defaultRowHeight="18"/>'+columns(widths)+'<sheetData>'+row(1,fields.map(f=>cell(f.header,f.when?3:f.required?2:1)).join(''),headerHeight)+'</sheetData>'+formats.join('')+'<dataValidations count="'+validations.length+'">'+validations.join('')+'</dataValidations>');
  const help=sheet(freeze+columns([[38,8],[95,8]])+'<sheetData>'+instructions.map(([k,v],i)=>row(i+1,cell(k,i===0?2:1)+cell(v,8),Math.min(400,Math.max(48,Math.ceil(String(v).length/86)*16+18)))).join('')+'</sheetData>');
  // Reference data uses explicit cell references and only creates actual populated cells (not a rectangular million-row grid).
  const optionRows=new Map();
  lists.forEach(({label,values},i)=>{const ref=col(i);for(const [j,v] of [label,...values].entries()){const n=j+1;let r=optionRows.get(n);if(!r)optionRows.set(n,r=[]);r.push(cell(v,j===0?1:4).replace('<c ','<c r="'+ref+n+'" '));}});
  const choices=sheet(freeze+columns(lists.map(x=>[Math.min(48,Math.max(20,x.label.length*0.7)),4]))+'<sheetData>'+[...optionRows].sort((a,b)=>a[0]-b[0]).map(([n,cells])=>row(n,cells.join(''),n===1?42:undefined)).join('')+'</sheetData>');

  // Optional one-record vertical form. Entry remains the bulk paste grid.
  const formIndex=new Map(), formRows=[], formNotes=new Map(instructions.slice(-fields.length));
  const groupOf=new Map(register.groups.flatMap(g=>g.fields.map(f=>[f.id,g.displayTitle||g.title])));
  let formN=1, group='';
  formRows.push(row(formN,cell((register.formNumber+' · '+(register.displayTab||register.tab))+' · one record',2)+cell('Enter answers below',2)+cell('Copy complete record from Copy Row',2),36));
  fields.forEach((f,i)=>{
    const nextGroup=groupOf.get(f.id)||group||'Identity';
    if(nextGroup!==group){group=nextGroup;formRows.push(row(++formN,cell(group,1),30));}
    const n=++formN;formIndex.set(col(i),n);
    const s=widths[i][1];
    const note=formNotes.get(col(i)+' · '+f.label)||'';
    formRows.push(row(n,cell(f.label+(f.required?' *':f.when?' †':''),f.when?3:f.required?2:1)+'<c r="B'+n+'" s="'+s+'"/>'+cell(note,8),Math.min(400,Math.max(64,Math.ceil(note.length/88)*16+18))));
  });
  const formRef=source=>source.replace(/\$?([A-Z]{1,3})2\b/g,(match,c)=>formIndex.has(c)?'$B$'+formIndex.get(c):match);
  const formRule=rule=>{
    const m=rule.match(/sqref="([A-Z]+)2:[A-Z]+1048576"/);if(!m||!formIndex.has(m[1]))throw Error('Cannot translate form rule: '+rule);
    return rule.replace(m[0],'sqref="B'+formIndex.get(m[1])+'"').replace(/(<formula[12]?>)(.*?)(<\/formula[12]?>)/g,(_,a,v,b)=>a+formRef(v)+b);
  };
  const form=sheet(freeze+columns([[58,8],[46,4],[96,8]])+'<sheetData>'+formRows.join('')+'</sheetData>'+formats.map(formRule).join('')+'<dataValidations count="'+validations.length+'">'+validations.map(formRule).join('')+'</dataValidations>');
  const copyCells=fields.map((f,i)=>{
    const c=col(i),r="'Form Entry'!B"+formIndex.get(c);
    return '<c r="'+c+'2" s="'+widths[i][1]+'"><f>'+xml('IF(ISBLANK('+r+'),"",'+r+')')+'</f><v></v></c>';
  }).join('');
  const copy=sheet(freeze+columns(widths)+'<sheetData>'+row(1,fields.map(f=>cell(f.header,f.when?3:f.required?2:1)).join(''),headerHeight)+row(2,copyCells,30)+'</sheetData>');

  const parts=['workbook','worksheets/sheet1','worksheets/sheet2','worksheets/sheet3','worksheets/sheet4','worksheets/sheet5','styles'];
  const files={
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+parts.map((p,i)=>'<Override PartName="/xl/'+p+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+(p==='workbook'?'sheet.main':p==='styles'?'styles':'worksheet')+'+xml"/>').join('')+'</Types>',
    '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Entry" sheetId="1" r:id="rId1"/><sheet name="Instructions" sheetId="2" r:id="rId2"/><sheet name="Options" sheetId="3" r:id="rId3"/><sheet name="Form Entry" sheetId="4" r:id="rId4"/><sheet name="Copy Row" sheetId="5" r:id="rId5"/></sheets><definedNames>'+defined.join('')+'</definedNames><calcPr calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/></workbook>',
    'xl/_rels/workbook.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+parts.slice(1).map((p,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+(p==='styles'?'styles':'worksheet')+'" Target="'+p+'.xml"/>').join('')+'</Relationships>',
    'xl/styles.xml':styles.replace('<fonts','<numFmts count="2"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/><numFmt numFmtId="165" formatCode="hh:mm"/></numFmts><fonts'),
    'xl/worksheets/sheet1.xml':entry, 'xl/worksheets/sheet2.xml':help, 'xl/worksheets/sheet3.xml':choices,'xl/worksheets/sheet4.xml':form,'xl/worksheets/sheet5.xml':copy
  };
  return fflate.zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,fflate.strToU8(v)])),{mtime:new Date(2021,0,1)});
}

export function clinicalTemplates(schema,validation) {
  const getColumns=runInNewContext(validation+'\nentryColumns',{schema});
  const dir=new URL('../dataverse/templates/',import.meta.url);
  mkdirSync(dir,{recursive:true});
  const archive={};
  const only=process.env.PHD_TEMPLATE_TARGETS?new Set(process.env.PHD_TEMPLATE_TARGETS.split('|')):null;
  for (const register of schema.registers) {
    const path=register.tab.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.xlsx';
    register.template='dataverse/templates/'+path;
    const offlinePath=path.replace(/\.xlsx$/,'-offline.html');
    register.offlineTemplate='dataverse/templates/'+offlinePath;
    const kitPath=offlinePath.replace(/\.html$/,'-app.zip');
    register.offlineZip='dataverse/templates/'+kitPath;
    if(only&&!only.has(register.tab)){archive[path]=readFileSync(new URL(path,dir));continue;}
    archive[path]=workbook(register,getColumns(register));
    writeFileSync(new URL(path,dir),archive[path]);
    const html=offlineApp(schema,register,getColumns(register),validation,archive[path],path);
    writeFileSync(new URL(offlinePath,dir),html);
    writeFileSync(new URL(kitPath,dir),fflate.zipSync({[offlinePath]:fflate.strToU8(html)},{level:6,mtime:new Date(2021,0,1)}));
  }
  writeFileSync(new URL('clinical-templates.zip',dir),fflate.zipSync(archive,{level:0,mtime:new Date(2021,0,1)}));
}
