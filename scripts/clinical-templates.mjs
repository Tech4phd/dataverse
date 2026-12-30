import { mkdirSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import fflate from '../media/vendor/fflate.js';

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
    return '<xf numFmtId="'+(i===5?164:fmt)+'" fontId="'+Number(head)+'" fillId="'+(head?i+1:0)+'" borderId="0" xfId="0" applyNumberFormat="1" applyFill="1" applyFont="1" applyAlignment="1"><alignment vertical="center" wrapText="'+Number(head||i===8)+'"/></xf>';
  }).join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'+
  '<dxfs count="1"><dxf><fill><patternFill patternType="solid"><bgColor rgb="FFFFDBD5"/></patternFill></fill></dxf></dxfs></styleSheet>';
const columns = widths=>'<cols>'+widths.map(([w,s],i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" style="'+s+'" customWidth="1"/>').join('')+'</cols>';
const freeze = '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>';
const sheet = content=>'<worksheet xmlns="'+ns+'">'+content+'</worksheet>';
function workbook(register,fields) {
  const validations=[], defined=[], formats=[], lists=[];
  const last=col(fields.length-1);
  const instructions=[
    ['Register', register.tab+' · One row per visit. Copy Entry from A1 through the last column of the last completed row, including the header.'],
    ['Paste', 'Open Bulk Entry for this register, paste with Ctrl+V, then validate. Use up to 500 visits per paste. Only confirmed receipts count as saved.'],
    ['Legend', 'Green * required. Amber † conditional. Red highlights missing answers. Use the original columns in order. No formulas.'],
    ['Identity','Keep IDs as text, including any leading zeros. Leave Existing Patient ID blank for a new patient. Family numbers cannot identify a patient.'],
    ['Age','Enter reported date of birth OR completed age. Select age unit if present. The system calculates age on the service date.'],
    ['Privacy','Use only an approved secure device. Follow the clinical data retention policy for local copies.'],
    ['Automatic','Serial, new Patient ID, receipt, submission time, submitter, fixed and calculated fields are assigned by the system.'],
    ['Follow-up','Link an earlier visit by its Patient ID or a verified individual identifier. Review possible duplicates and mismatches.']
  ];
  const widths=fields.map((f,i)=>{
    const c=col(i), range=c+'2:'+c+'501';
    const list = f.options?.map(o=>o.value);
    let hint = list ? 'Choose a value from the dropdown.' : f.type==='date' ? 'Use YYYY-MM-DD.' :
      f.type==='time' ? 'Use HH:MM (24-hour time).' : f.type==='age' ? 'Whole number or leave empty with a birth date.' :
      f.type==='number' ? 'Use numbers in the indicated unit.' : 'Enter as text.';
    let type, formula, operator='';
    if (list) {
      const ref=col(lists.length);
      lists.push(list);
      type='list'; formula='DV_'+i;
      defined.push('<definedName name="'+formula+'">Options!$'+ref+'$1:$'+ref+'$'+list.length+'</definedName>');
    } else if (f.type==='number'||f.type==='age'||f.type==='date'||f.type==='time') {
      type=f.type==='number' ? (f.integer?'whole':'decimal') : f.type==='age'?'whole':f.type;
      const max=f.type==='date' ? (f.past?'TODAY()':'2958465') : f.type==='time' ? '0.99999999' :
        f.type==='age'&&!f.ageUnit ? '1500' : f.max ?? 1000000;
      operator=' operator="between"';
      formula=(f.min??0)+'</formula1><formula2>'+max;
    }
    if (type) validations.push('<dataValidation type="'+type+'"'+operator+' allowBlank="1" showErrorMessage="1" errorTitle="Check this entry" error="'+xml(hint)+'" sqref="'+range+'"><formula1>'+formula+'</formula'+(operator?'2':'1')+'></dataValidation>');
    const parent=fields.findIndex(p=>p.id===f.when);
    let rule = f.required?'TRUE':'';
    if (parent>=0) {
      rule='$'+col(parent)+'2="'+(f.whenValue||'Yes')+'"';
      hint='When '+fields[parent].label+' = '+(f.whenValue||'Yes')+'. '+hint;
      if (f.whenValue && !f.required) rule='';
    }
    if (f.type==='age') rule='ISBLANK($'+col(fields.findIndex(p=>p.id==='dob'))+'2)';
    if (rule) formats.push('<conditionalFormatting sqref="'+range+'"><cfRule type="expression" dxfId="0" priority="'+(i+1)+'"><formula>'+xml('AND(COUNTA($A2:$'+last+'2)>0,'+rule+',ISBLANK('+c+'2))')+'</formula></cfRule></conditionalFormatting>');
    instructions.push([c+' · '+f.label,hint]);
    return [i===0?36:Math.min(38,Math.max(19,Math.ceil(f.header.length*0.62))),f.type==='date'?5:f.type==='time'?6:['age','number'].includes(f.type)?7:4];
  });
  const entry = sheet(freeze+columns(widths)+'<sheetData>'+row(1,fields.map(f=>cell(f.header,f.when?3:f.required?2:1)).join(''),58)+
    '</sheetData><autoFilter ref="A1:'+last+'501"/>'+formats.join('')+'<dataValidations count="'+validations.length+'">'+validations.join('')+'</dataValidations>');
  const help = sheet(freeze+columns([[38,8],[95,8]])+'<sheetData>'+instructions.map(([k,v],i)=>row(i+1,cell(k,i===0?2:1)+cell(v,8),42)).join('')+'</sheetData>');
  const choices = sheet('<sheetData>'+Array.from({length:Math.max(...lists.map(a=>a.length))},(_,i)=>row(i+1,lists.map(a=>cell(a[i]??'')).join(''))).join('')+'</sheetData>');
  const parts=['workbook','worksheets/sheet1','worksheets/sheet2','worksheets/sheet3','styles'];
  const files={
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+parts.map((p,i)=>'<Override PartName="/xl/'+p+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+(i===0?'sheet.main':i===4?'styles':'worksheet')+'+xml"/>').join('')+'</Types>',
    '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Entry" sheetId="1" r:id="rId1"/><sheet name="Instructions" sheetId="2" r:id="rId2"/><sheet name="Options" sheetId="3" state="hidden" r:id="rId3"/></sheets><definedNames>'+defined.join('')+'</definedNames></workbook>',
    'xl/_rels/workbook.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+parts.slice(1).map((p,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+(i===3?'styles':'worksheet')+'" Target="'+p+'.xml"/>').join('')+'</Relationships>',
    'xl/styles.xml':styles.replace('<fonts','<numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/></numFmts><fonts'),
    'xl/worksheets/sheet1.xml':entry, 'xl/worksheets/sheet2.xml':help, 'xl/worksheets/sheet3.xml':choices
  };
  return fflate.zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,fflate.strToU8(v)])),{mtime:new Date(2021,0,1)});
}

export function clinicalTemplates(schema,validation) {
  const getColumns=runInNewContext(validation+'\nentryColumns',{schema});
  const dir=new URL('../dataverse/templates/',import.meta.url);
  mkdirSync(dir,{recursive:true});
  const archive={};
  for (const register of schema.registers) {
    const path=register.tab.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.xlsx';
    register.template='dataverse/templates/'+path;
    archive[path]=workbook(register,getColumns(register));
    writeFileSync(new URL(path,dir),archive[path]);
  }
  writeFileSync(new URL('clinical-templates.zip',dir),fflate.zipSync(archive,{level:0,mtime:new Date(2021,0,1)}));
}
