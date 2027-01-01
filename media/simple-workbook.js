'use strict';

function dvWorkbook_(headers,data,tab,groupIndex=-1) {
 if(data.length >= 1048576 || headers.length > 16384) throw Error('The export exceeds Excel worksheet limits. Narrow the filters and try again.');
 let column='';
 for(let count=headers.length;count>0;count=Math.floor((count-1)/26)){
  column=String.fromCharCode(65+(count-1)%26)+column;
 }
 const xml = value => String(value ?? '').replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
 const groups=new Map();
 if(groupIndex>=0&&data.length){
  for(const row of data){
   const id=row[groupIndex];
   if(!/^CR-\d{3}$/.test(id))throw Error('Unrecognized form ID.');
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push(row);
  }
 }else groups.set(tab,data);
 const names=[...groups.keys()],parts=fn=>names.map((name,i)=>fn(i+1,xml(name).replaceAll('"','&quot;'))).join('');
 function worksheet(data){
 const sheetRows = [headers, ...data].map((row, index) => {
  const cells = row.map(value => typeof value === 'number'
   ? '<c><v>' + value + '</v></c>'
   : '<c t="inlineStr"><is><t xml:space="preserve">' + xml(value) + '</t></is></c>');
  return '<row r="' + (index + 1) + '">' + cells.join('') + '</row>';
 }).join('');
 return '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="' + headers.length + '" width="25" customWidth="1"/></cols><sheetData>' + sheetRows + '</sheetData><autoFilter ref="A1:' + column + (data.length + 1) + '"/></worksheet>';
 }
 const files = {
  '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+parts((n,name)=>'<Override PartName="/xl/worksheets/sheet'+n+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>')+'</Types>',
  '_rels/.rels': '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  'xl/workbook.xml': '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+parts((n,name)=>'<sheet name="' + name + '" sheetId="'+n+'"  r:id="rId'+n+'"/>')+'</sheets></workbook>',
  'xl/_rels/workbook.xml.rels': '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+parts((n,name)=>'<Relationship Id="rId'+n+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+n+'.xml"/>')+'</Relationships>',
 };
 names.forEach((name,i)=>files['xl/worksheets/sheet'+(i+1)+'.xml']=worksheet(groups.get(name)));
 const bytes = fflate.zipSync(Object.fromEntries(Object.entries(files).map(([path, content]) =>
  [path, fflate.strToU8(content)])));
 return new Blob([bytes], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function downloadSimpleWorkbook(headers,data,tab,fileName,groupIndex=-1){
 const url=URL.createObjectURL(dvWorkbook_(headers,data,tab,groupIndex));
 const link = document.createElement('a');
 link.href = url;
 link.download = fileName;
 link.click();
 setTimeout(() => URL.revokeObjectURL(url), 30000);
}
