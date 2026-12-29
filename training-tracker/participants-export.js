'use strict';

function downloadParticipants(rows, events) {
 const trainingById = new Map(events.map(event => [event.id, event]));
 const headers = [
  'Serial', 'Name', 'Designation', 'Gender', 'Training Title', 'Attended Date',
  'Type of Training', 'Training Start Date', 'Training End Date', 'Project / Programme',
  'Training Mode', 'Venue / Platform', 'Participant Type', 'Camp', 'Posting Location',
  'Email', 'Phone Number', 'Major Training Topics', 'Training Organised by',
  'Verification', 'Attendance', 'Training Materials'
 ];
 const data = rows.map((row, index) => {
  const event = trainingById.get(row.trainingId) || {};
  let materials = [];
  try {
   const files = JSON.parse(row.materials || '[]');
   if (Array.isArray(files)) materials = files.map(file => file?.name).filter(Boolean);
  } catch {
   // Older rows may have a plain-text attachment entry rather than a file list.
  }
  const dates = [...new Set([row.start, row.end].filter(Boolean))].join(' – ');
  return [
   index + 1, row.name, row.role, row.gender, row.topic, attended(row) ? dates : '',
   event.type, row.start, row.end, row.project || event.project, event.mode, event.venue,
   row.type, row.camp, row.posting, row.email, row.phone, row.majorTopics,
   row.hostOrganization, row.verification, row.attendance, materials.join(', ')
  ];
 });
 downloadSimpleWorkbook(headers,data,'Participants','Training Participants.xlsx');
}

function downloadSimpleWorkbook(headers,data,tab,fileName) {
 if(data.length >= 1048576 || headers.length > 16384) throw Error('The export exceeds Excel worksheet limits. Narrow the filters and try again.');
 let column='';
 for(let count=headers.length;count>0;count=Math.floor((count-1)/26)){
  column=String.fromCharCode(65+(count-1)%26)+column;
 }
 const xml = value => String(value ?? '').replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
 const sheetRows = [headers, ...data].map((row, index) => {
  const cells = row.map(value => typeof value === 'number'
   ? '<c><v>' + value + '</v></c>'
   : '<c t="inlineStr"><is><t xml:space="preserve">' + xml(value) + '</t></is></c>');
  return '<row r="' + (index + 1) + '">' + cells.join('') + '</row>';
 }).join('');
 const files = {
  '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
  '_rels/.rels': '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  'xl/workbook.xml': '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + tab + '" sheetId="1" r:id="rId1"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels': '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/worksheets/sheet1.xml': '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="' + headers.length + '" width="25" customWidth="1"/></cols><sheetData>' + sheetRows + '</sheetData><autoFilter ref="A1:' + column + (data.length + 1) + '"/></worksheet>'
 };
 const bytes = fflate.zipSync(Object.fromEntries(Object.entries(files).map(([path, content]) =>
  [path, fflate.strToU8(content)])));
 const url = URL.createObjectURL(new Blob([bytes], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
 const link = document.createElement('a');
 link.href = url;
 link.download = fileName;
 link.click();
 setTimeout(() => URL.revokeObjectURL(url), 30000);
}
