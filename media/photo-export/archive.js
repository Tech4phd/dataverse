'use strict';

(() => {
  const directory = new URL('.', document.currentScript.src);
  let libraries;

  function loadLibrary(name) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(name, directory);
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error('Could not load ZIP tools. Please try again.'));
      };
      document.head.append(script);
    });
  }

  function timestamp(date) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
      timeZone:'Asia/Dhaka', year:'numeric', month:'2-digit', day:'2-digit',
      hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'
    }).formatToParts(date).map(({type, value}) => [type, value]));
    return [parts.year, parts.month, parts.day].join('-') + '_' +
      [parts.hour, parts.minute, parts.second].join('-');
  }

  function folderSegment(value, fallback) {
    const clean = String(value ?? '').normalize('NFC')
      .replace(/[<>:"/\\|?*\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').replace(/^[. ]+|[. ]+$/g, '');
    const encoder = new TextEncoder();
    let segment = '';
    for (const character of clean) {
      if (encoder.encode(segment + character).length > 85) break;
      segment += character;
    }
    return segment.replace(/[. ]+$/g, '') || fallback;
  }

  function escapeXml(value) {
    return String(value ?? '').replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function label(key) {
    return key === 'id' ? 'Submission ID' : key.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase());
  }

  const sheetNamespace = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const relationshipNamespace = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const relationshipRoot = '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
  const relation = (id, type, target) => '<Relationship Id="' + id + '" Type="' +
    relationshipNamespace + '/' + type + '" Target="' + target + '"/>';
  const contentType = (part, type) => '<Override PartName="/xl/' + part +
    '" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.' + type + '+xml"/>';

  function column(index) {
    let name = '';
    for (let number = index + 1; number > 0; number = Math.floor((number - 1) / 26)) {
      name = String.fromCharCode(65 + (number - 1) % 26) + name;
    }
    return name;
  }

  function worksheet(rows, widths) {
    const cols = widths.map((width, index) =>
      '<col min="' + (index + 1) + '" max="' + (index + 1) + '" width="' + width + '" customWidth="1"/>').join('');
    const body = rows.map((row, index) => '<row r="' + (index + 1) + '">' +
      row.map((value, position) => '<c r="' + column(position) + (index + 1) +
        '" t="inlineStr"><is><t xml:space="preserve">' + escapeXml(value) + '</t></is></c>').join('') + '</row>').join('');
    return '<worksheet xmlns="' + sheetNamespace + '"><cols>' + cols +
      '</cols><sheetData>' + body + '</sheetData></worksheet>';
  }

  function photoWorkbook(photo, people) {
    const workbook = new JSZip();
    workbook.file('[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' + contentType('workbook.xml', 'sheet.main') +
      contentType('worksheets/sheet1.xml', 'worksheet') + contentType('worksheets/sheet2.xml', 'worksheet') + '</Types>');
    workbook.file('_rels/.rels', relationshipRoot + relation('rId1', 'officeDocument', 'xl/workbook.xml') + '</Relationships>');
    workbook.file('xl/workbook.xml', '<workbook xmlns="' + sheetNamespace + '" xmlns:r="' + relationshipNamespace +
      '"><sheets><sheet name="Photo details" sheetId="1" r:id="rId1"/>' +
      '<sheet name="Participants" sheetId="2" r:id="rId2"/></sheets></workbook>');
    workbook.file('xl/_rels/workbook.xml.rels', relationshipRoot +
      relation('rId1', 'worksheet', 'worksheets/sheet1.xml') +
      relation('rId2', 'worksheet', 'worksheets/sheet2.xml') + '</Relationships>');
    workbook.file('xl/worksheets/sheet1.xml', worksheet([['Field', 'Value'],
      ...Object.entries(photo).map(([key, value]) => [label(key), value])], [26, 90]));
    const keys = [...new Set(people.flatMap(person => Object.keys(person)))];
    workbook.file('xl/worksheets/sheet2.xml', worksheet([['No.', ...keys.map(label)],
      ...people.map((person, index) => [index + 1, ...keys.map(key => person[key])])], [8, ...keys.map(() => 30)]));
    return workbook.generateAsync({type:'uint8array', compression:'DEFLATE'});
  }

  async function consentPdf(scans, title) {
    if (scans.length === 1) return scans[0];
    try {
      const combined = await PDFLib.PDFDocument.create();
      for (const scan of scans) {
        const pdf = await PDFLib.PDFDocument.load(scan, {updateMetadata:false});
        for (const page of await combined.copyPages(pdf, pdf.getPageIndices())) combined.addPage(page);
      }
      return await combined.save();
    } catch {
      throw new Error('Could not combine the consent PDFs for “' + title + '”. Check that the PDFs are readable and unlocked.');
    }
  }

  window.buildPhotoArchiveZip = async function (api, token, ids, startedAt) {
    if (!ids.length || ids.length > 12 || new Set(ids).size !== ids.length) throw new Error('Select 1–12 records.');
    const records = [];
    const limit = 18 * 1024 * 1024;
    let total = 0;
    for (const id of ids) {
      const record = await api('getPhoto', token, id);
      const image = record.attachments.find(file => file.kind === 'image');
      const consent = record.attachments.filter(file => file.kind === 'consent');
      if (!image || !consent.length) throw new Error('Missing original photo or consent scan for “' + record.photo.title + '”.');
      total += [image, ...consent].reduce((sum, file) => sum + Number(file.bytes || 0), 0);
      if (total > limit) throw new Error('Select fewer records. ZIP exports support up to 18 MB.');
      records.push({...record, id, image, consent});
    }
    libraries ??= Promise.all([
      window.JSZip || loadLibrary('jszip.min.js'),
      window.PDFLib || loadLibrary('pdf-lib.min.js')
    ]).catch(error => { libraries = null; throw error; });
    await libraries;

    const name = 'PHD-PhotoArchive_' + timestamp(startedAt);
    const zip = new JSZip();
    const root = zip.folder(name);
    const used = new Set();
    let downloaded = 0;
    async function getFile(id, filename) {
      const file = await api('photoFile', token, id, filename);
      const bytes = Uint8Array.from(atob(file.data), character => character.charCodeAt(0));
      downloaded += bytes.length;
      if (downloaded > limit) throw new Error('Select fewer records. ZIP exports support up to 18 MB.');
      return {mime:file.mime, bytes};
    }

    for (const {id, photo, people, image, consent} of records) {
      const label = folderSegment(photo.title, 'Untitled photo') + ' - ' + folderSegment(photo.activity, 'No activity');
      let folderName = label;
      for (let suffix = 2; used.has(folderName.toLowerCase()); suffix++) folderName = label + ' (' + suffix + ')';
      used.add(folderName.toLowerCase());
      const folder = root.folder(folderName);
      const original = await getFile(id, image.name);
      const extension = {'image/jpeg':'jpg', 'image/png':'png', 'image/webp':'webp'}[original.mime] ||
        image.name.match(/\.(jpe?g|png|webp)$/i)?.[1].toLowerCase();
      if (!extension) throw new Error('Unknown original photo format for “' + photo.title + '”.');
      folder.file('Photo.' + extension, original.bytes);
      const scans = [];
      for (const scan of consent) scans.push((await getFile(id, scan.name)).bytes);
      folder.file('Consent.pdf', await consentPdf(scans, photo.title));
      folder.file('Photo Details.xlsx', await photoWorkbook(photo, people));
    }
    return {name:name + '.zip', mime:'application/zip', data:await zip.generateAsync({type:'base64'})};
  };
})();
