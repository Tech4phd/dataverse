import { readFileSync, writeFileSync } from 'node:fs';
import { addIycfRegisters } from './src/iycf-schema.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const write = (path, content) => writeFileSync(new URL(path, import.meta.url), content);
const registerSchema = JSON.parse(read('src/schema.json'));
addIycfRegisters(registerSchema);
const schema = 'const schema = ' + JSON.stringify(registerSchema).replaceAll('<', '\\u003c') + ';\n';
const validation = read('src/validation.js');
const deployment = JSON.parse(read('deployment.json'));
const mchSheetGatewayUrl = JSON.parse(read('mch-staff/deployment.json')).appsScriptUrl;
const deploymentUrl = process.env.PHD_DEPLOYMENT_URL || deployment.appsScriptUrl;
const iycfDeploymentUrl = deployment.iycfAppsScriptUrl;
const trainingDeploymentUrl = deployment.trainingAppsScriptUrl;
const deploymentPattern = /^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/;
if (deploymentUrl && !deploymentPattern.test(deploymentUrl)) {
  throw new Error('PHD_DEPLOYMENT_URL must be a Google Apps Script web app URL.');
}
if (!deploymentPattern.test(iycfDeploymentUrl || '')) {
  throw new Error('iycfAppsScriptUrl must be a Google Apps Script web app URL.');
}
if (trainingDeploymentUrl && !deploymentPattern.test(trainingDeploymentUrl)) {
  throw new Error('trainingAppsScriptUrl must be a Google Apps Script web app URL.');
}
const photoApi = read('src/photo-api.js');
const medications = 'const medicationNames = ' + JSON.stringify(JSON.parse(read('src/medications.json'))).replaceAll('<', '\\u003c') + ';';
const campUpazilas = read('photo-apps-script/Server.gs').match(/^const CAMP_UPAZILAS = .+;$/m)?.[0];
if (!campUpazilas) throw new Error('The Map Studio camp-to-upazila list is missing.');
const camps = campUpazilas + '\n' + 'const campLocations = ' + JSON.stringify(JSON.parse(read('src/camp-locations.json'))).replaceAll('<', '\\u003c') + ';\n' +
  'const hostLocations = ' + JSON.stringify(JSON.parse(read('src/host-locations.json'))).replaceAll('<', '\\u003c') + ';\n' + read('src/camp-picker.js');
const writingAssist = read('src/writing-grammar.js') + '\n' + read('src/writing-assist.js') + '\n' + read('src/writing-spelling.js');
const writingStyles = read('src/writing-assist.css');
const whz = 'const whoWhzReference = ' + read('src/who-whz.json').trim() + ';';
const client = [photoApi, medications, camps, whz, read('src/child-whz.js'), read('src/client.js'), read('src/workflow.js'), read('src/sheet-connector.js'), read('src/account-creator.js')].join('\n');
const clinicalLogo = 'data:image/png;base64,' + readFileSync(new URL('src/clinical-registers-logo.png', import.meta.url)).toString('base64');
const staffLogo = 'data:image/png;base64,' + readFileSync(new URL('src/staff-database-logo.png', import.meta.url)).toString('base64');
const template = read('src/Index.html')
  .replace('/* TRAINING PREVIEW VISIBILITY */', trainingDeploymentUrl ? 'hidden' : '')
  .replace('/* CLINICAL REGISTERS LOGO */', clinicalLogo).replace('/* STAFF DATABASE LOGO */', staffLogo).replace('/* WRITING STYLES */', writingStyles);
const renderPage = (url, mediaPath) => template.replaceAll('/* HERO MEDIA */', mediaPath)
  .replace('/* APPLICATION */', () => [schema, validation,
    'const deploymentUrl = ' + JSON.stringify(url) + ';',
    'const iycfDeploymentUrl = ' + JSON.stringify(iycfDeploymentUrl) + ';',
    writingAssist.replace('/* ENGLISH DICTIONARY URL */', mediaPath + 'english-words-v1.txt'), client].join('\n'));
write('index.html', renderPage(deploymentUrl, 'media/'));

const appsScriptPage = renderPage('', 'https://tech4phd.github.io/dataverse/media/');
write('apps-script/Index.html', appsScriptPage);
// Embed the page so a deployment requires only Code.gs and the manifest.
const pageSource = 'const dataverseHtml = [\n' +
  appsScriptPage.split('\n').map(line => '  ' + JSON.stringify(line)).join(',\n') +
  '\n].join("\\n");\n';
// Apps Script lacks timers. The server uses bcrypt's synchronous API only.
const bcryptServer = read('src/vendor/bcrypt.cjs')
  .replace(': setTimeout;', ': function () { throw new Error("Async bcrypt is unavailable in Apps Script."); };')
  .replace(/[ \t]+$/gm, '');
write('apps-script/Code.gs', [bcryptServer, schema, campUpazilas, validation, read('src/Auth.gs'), pageSource, 'const trainingGatewayUrl = ' + JSON.stringify(trainingDeploymentUrl || '') + ';', 'const mchSheetGatewayUrl = ' + JSON.stringify(mchSheetGatewayUrl) + ';', read('src/SheetConnector.gs'), read('src/ClinicalConnector.gs'), read('forms/form-schema.js'), read('src/FormsUtilities.gs'), read('src/CustomForms.gs'), read('staff/pivot-model.js'), read('src/StaffDirectory.gs'), read('src/Server.gs'), read('src/Workflows.gs')].join('\n'));

// The staff contact form uses a separate Apps Script project and spreadsheet.
write('mch-staff-apps-script/Code.gs', [read('mch-staff/validation.js'), read('src/SheetConnector.gs'),
  read('mch-staff-apps-script/Server.gs')].join('\n'));

// Serve the photo workspace from Pages; the Apps Script template still supports older deployments.
const photoPage = read('photo-apps-script/Index.html')
  .replace('/* WRITING STYLES */', writingStyles)
  .replace('/* WRITING ASSIST */', () => writingAssist.replace('/* ENGLISH DICTIONARY URL */', '../media/english-words-v1.txt') + '\n' +
    "for (const name of ['caption', 'story']) {\n" +
    "  const control = document.querySelector('#upload textarea[name=' + name + ']');\n" +
    "  addWritingAssist(control, name, control.closest('label'), 'afterend');\n}")
  .replace('/* PHOTO API */', () => photoApi + '\n' + camps)
  .replace(/const api = \(method, \.\.\.args\)[\s\S]*?\[method\]\(\.\.\.args\)\);/, 'const api = callPhotoApi;')
  .replace(/<\?!= JSON\.stringify\(initialSession\).*?\?>/, 'consumePhotoSession()')
  .replaceAll('https://tech4phd.github.io/dataverse/media/dataverse-', '../media/dataverse-')
  .replace('https://tech4phd.github.io/dataverse/media/photo-export/archive.js', '../media/photo-export/archive.js')
  .replaceAll('<?= signInUrl ?>', 'https://tech4phd.github.io/dataverse/');
if (photoPage.includes('<?') || photoPage.includes('google.script.run')) {
  throw new Error('The Pages photo workspace must not depend on Apps Script HTML templating.');
}
write('photo-archive/index.html', photoPage);

write('training-apps-script/Code.gs', ['src/FormsUtilities.gs','src/SheetConnector.gs','training-apps-script/Server.gs','training-apps-script/Forms.gs'].map(read).join('\n'));
