// In-memory Apps Script services for regression tests. No network or real records.
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {randomUUID, createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
export const schema=JSON.parse(read('dataverse/app.js').split('\n')[0].slice('const schema = '.length,-1));

export function fixture() {
  const ops={reads:0,writes:0,flushes:0,bookOpens:0};
  class Sheet {
    constructor(name) {this.name=name;this.rows=[];this.cols=26;this.capacity=1000;}
    getLastRow(){return this.rows.length;}
    getLastColumn(){return this.rows[0]?.length||0;}
    getMaxColumns(){return this.cols;}
    getMaxRows(){return this.capacity;}
    insertRowsAfter(n,m){this.capacity+=m;}
    insertColumnsAfter(n,m){this.cols+=m;}
    appendRow(row){this.rows.push(row);}
    setFrozenRows(){}
    hideSheet(){}
    getRange(r,c,h=1,w=1) {
      const values=()=>{
        if(r>1)ops.reads++;
        return Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>this.rows[r-1+i]?.[c-1+j]??''));
      };
      const range={getValues:values,getDisplayValues:()=>values().map(a=>a.map(String)),getValue:()=>values()[0][0],createTextFinder:q=>{const finder={matchCase:()=>finder,matchEntireCell:()=>finder,findAll:()=>values().flatMap((line,i)=>String(line[0]).toLowerCase()===String(q).toLowerCase()?[{getRow:()=>r+i}]:[])};return finder;},
        setValue:v=>range.setValues([[v]]),setFontWeight:()=>range,setNumberFormat:()=>range,
        setValues:rows=>{
          if (r>1 && !this.name.startsWith('_')) ops.writes++;
          if (rows.length!==h||rows.some(line=>line.length!==w)) throw Error('Unexpected dimensions');
          rows.forEach((line,i)=>{
            const row=this.rows[r-1+i]||=[];
            line.forEach((v,j)=>row[c-1+j]=typeof v==='string'?v.replace(/^'/,''):v);
          });
          return range;
        }};
      return range;
    }
  }
  const sheets=new Map(), sheetOwners=new Map(), cache=new Map(), props=new Map([['IPD_SPREADSHEET_ID','ipd_test_workbook_0123456789'],['SRH_SPREADSHEET_ID','srh_test_workbook_0123456789'],['EPI_SPREADSHEET_ID','epi_test_workbook_0123456789'],['LAB_SPREADSHEET_ID','lab_test_workbook_0123456789'],['SCANU_SPREADSHEET_ID','scanu_test_workbook_0123456789'],['REHAB_SPREADSHEET_ID','rehab_test_workbook_0123456789'],['CHW_SPREADSHEET_ID','chw_test_workbook_0123456789']]);
  const permissions=Object.fromEntries(schema.registers.map(r=>[r.tab,{write:true,read:'all'}]));
  const accounts={admin:{userId:'demo',admin:true,permissions},writer:{userId:'writer',permissions:{OPD:{write:true,read:'own'}}},
    reader:{userId:'reader',permissions:{OPD:{write:false,read:'all'}}}};
  const context=vm.createContext({schema,Date,console:{info(){}},clinicalConnectionsTab_:'Dataverse Sheet Connections',centralClinicalEnabled_:()=>props.get('CLINICAL_CENTRALIZED')==='true',
    operator_:(token,tab,action)=>{
      const user=accounts[token];
      if (!user || action==='clinical-write' && !user.permissions[tab]?.write) throw Error('Access denied');
      return {...user,spreadsheetId:'general'};
    },
    SpreadsheetApp:{openById:id=>(ops.bookOpens++,{getId:()=>id,getSheets:()=>[...sheets.entries()].filter(([name])=>sheetOwners.get(name)===id).map(([,sheet])=>sheet),getSheetByName:name=>sheetOwners.get(name)===id?sheets.get(name):undefined,insertSheet:name=>{
      if (sheets.has(name)) throw Error('Attempt to create an existing tab in another workbook');
      const s=new Sheet(name);sheets.set(name,s);sheetOwners.set(name,id);return s;
    }}),flush:()=>{ops.flushes++;}},
    CacheService:{getScriptCache:()=>({get:key=>cache.get(key),put:(k,v)=>cache.set(k,v),
      getAll:keys=>Object.fromEntries(keys.map(k=>[k,cache.get(k)])),removeAll:keys=>keys.forEach(k=>cache.delete(k)),putAll:map=>Object.entries(map).forEach(([k,v])=>cache.set(k,v))})},
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},
    LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
    Utilities:{getUuid:randomUUID,formatDate:(d,t,f)=>d.toISOString().slice(0,10),
      newBlob:data=>({getBytes:()=>Buffer.from(data)}),base64Encode:b=>Buffer.from(b).toString('base64'),
      base64Decode:b=>Buffer.from(b,'base64'),gzip:b=>({getBytes:()=>gzipSync(b.getBytes())}),
      ungzip:b=>({getDataAsString:()=>gunzipSync(b.getBytes()).toString()})},
    digest_:s=>createHash('sha256').update(s).digest('hex'),
    whoWhzReference:JSON.parse(read('src/who-whz.json'))
  });
  for(const file of ['abbreviations.js','who-cvd-south-asia.js','ipd-validation.js','srh-validation.js','epi-validation.js','lab-validation.js','scanu-validation.js','rehab-validation.js','lab-extra-validation.js','chw-validation.js','donor-coverage-validation.js','validation.js','child-whz.js','clinical-entry.js','Server.gs','Workflows.gs','ClinicalIndex.gs','ClinicalQuality.gs'])
    vm.runInContext(read('src/'+file),context,{filename:file});
  return {api:context,permissions,sheets,sheetOwners,ops,cache,props};
}

export function sample(register,n=1) {
  const data={};
  for (const field of register.groups.flatMap(g=>g.fields)) {
    if (!field.required || field.when) continue;
    if(field.multiChoices) data[field.id]=field.multiChoices[0];
    else if (field.type==='date') data[field.id]='2025-05-01';
    else if (field.type==='time') data[field.id]='09:30';
    else if (field.type==='number') data[field.id]=String(Math.max(field.min??0,1));
    else if (field.type==='age') {
      data[field.id]=field.ageUnit==='days'?'1':field.ageUnit==='months'?String(field.min||1):'30';
      if (!field.ageUnit) data[field.id+'unit']='years';
    } else if (field.options==='sex') data[field.id]=register.tab.startsWith('IYCF - ') && !register.tab.endsWith('Out')?'Girl':'Female';
    else if (field.type==='select') data[field.id]=schema.options[field.options][0].value;
    else data[field.id]='Demo '+n;
  }
  if(register.tab==='Lab Blood Transfusion Issue'){data.labBagNo='BAG-SYNTH-'+n;data.labFacilityReg='ADMIT-SYNTH-'+n;data.labIssuedBy='Synthetic issuer';data.labReceivedBy='Synthetic receiver';data.labCompatibility='Yes';data.labBagGroup='A+ (A positive)';data.labPatientGroup='A+ (A positive)';}
  if(register.labExtraKind==='general'){data.labReportDelivery='Not Done';data.labRegistrationId='LAB-SYNTH-'+n;}
  if(register.labExtraKind==='hep-pre'||register.labExtraKind==='hep-post'||register.labExtraKind==='cholera')data.labSampleId='SAMPLE-SYNTH-'+n;
  if(register.labExtraKind==='amr')data.labCaseId='CASE-SYNTH-'+n;
  if(register.scanuKind==='admission'){data.scanuAdmissionNo='NEWBORN-SYNTH-'+n;data.scanuAdmissionReason='Jaundice';data.c4='1';data.c5='Boy';}
  if(register.scanuKind==='referral-out'){data.scanuReferralCategory='IPD';data.scanuReferralNumber='REF-SYNTH-'+n;data.c5='Boy';}
  if(register.department==='rehab'){data.rehabConsent='Yes';data.rehabRegistration='REHAB-SYNTH-'+n;}
  if(register.department==='epi'){data.epiRegistration='EPI-SYNTH-'+n;data.c4='12';data.c4unit='months';data.c5='Girl';data.epiBcg='1';}
  if(register.ipdKind==='referral-in'||register.ipdKind==='referral-out')data.ipdMissingFormReason='Synthetic case: form unavailable';
  if(register.ipdKind==='ecg')data.ipdEcgDepartment='OPD';
  if(register.department==='chw'){Object.assign(data,{chwPermission:'Documented consent',chwAction:'Household / individual outreach',chwContactMode:'Household visit',chwMaternal:'Neither / not applicable',chwPwd:'No',chwNcd:'No',chwCardAvailable:'Yes',chwCardNeed:'No',chwSpecificNeed:'No',chwReferralIssued:'No',chwFacility:'Camp 21',chwWorker:'Synthetic worker'});}
  if(register.sensitive){data.c3='GBV-SYNTH-'+n;return data;}
  if(register.srhKind==='referral-in'||register.srhKind==='referral-out')data.srhReferralMissing='Synthetic case: no form';
  if(register.srhKind==='delivery')data.srhDeliveryDate='2025-05-01';
  if(register.srhKind==='asrh'){data.c4='15';data.c4unit='years';data.c5='Girl';}
  if(register.clinicalLocation)data[register.clinicalLocation.community]='RC';
  if(register.clinicalIdentity.progress)data[register.clinicalIdentity.progress]='DEMO-'+String(n).padStart(7,'0');
  return data;
}
