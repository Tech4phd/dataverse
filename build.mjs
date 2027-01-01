import { buildMhpssOffline } from './scripts/mhpss-offline.mjs';
import { clinicalTemplates } from './scripts/clinical-templates.mjs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { readFileSync, writeFileSync } from 'node:fs';
import { addIycfRegisters } from './src/iycf-schema.mjs';
import { addEmergencyRegisters } from './src/emergency-schema.mjs';
import { addCvdInputs } from './src/cvd-schema.mjs';
import { addIpdRegisters } from './src/ipd-schema.mjs';
import { addLabRegisters } from './src/lab-schema.mjs';
import { addEpiRegister } from './src/epi-schema.mjs';
import { addSrhRegisters } from './src/srh-schema.mjs';
import { addScanuRegisters } from './src/scanu-schema.mjs';
import { addChwRegisters } from './src/chw-schema.mjs';
import { addRehabRegisters } from './src/rehab-schema.mjs';
import { addLabExtraRegisters } from './src/lab-extra-schema.mjs';
import { addDonorCoverage } from './src/donor-coverage-schema.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const write = (path, content) => writeFileSync(new URL(path, import.meta.url), content);
const registerSchema = JSON.parse(read('src/schema.json'));
addIycfRegisters(registerSchema);
addEmergencyRegisters(registerSchema);
addIpdRegisters(registerSchema);
addSrhRegisters(registerSchema);
addEpiRegister(registerSchema);
addLabRegisters(registerSchema);
addScanuRegisters(registerSchema);
addRehabRegisters(registerSchema);
addChwRegisters(registerSchema);
addLabExtraRegisters(registerSchema);
addCvdInputs(registerSchema);
addDonorCoverage(registerSchema);
// Canonical service facility (separate from patient residence/referral sites).
registerSchema.options.serviceFacilities=['Camp 21','Camp 4','Camp 5','Camp 12'].map(value=>({value,label:value}));
for (const register of registerSchema.registers) {
  for(const field of register.groups.flatMap(g=>g.fields)) if(field.fixed==='MCH'&&field.label==='Clinical site'){
    delete field.fixed;field.type='calculated';field.calculation='serviceFacilityMirror';field.derivedFrom=['serviceFacility'];
    field.displayLabel='Clinical site (from service facility)';
  }
  register.groups.push({title:'Service facility',facilityExtension:true,fields:[{id:'serviceFacility',label:'Service facility',type:'select',options:'serviceFacilities',required:true,facilityExtension:true,hint:'Select where this service was actually delivered. This is not the patient residence, referring facility or referral destination.'}]});
}
for (const register of registerSchema.registers) {
  const fields = register.groups.flatMap(group=>group.fields);
  register.serviceDateField ??= fields.find(f=>f.type==='date' && f.required).id;
  for (const f of fields) {
    if (f.label === 'Temp') f.displayLabel = 'Temperature (°C)';
    if (['RR','Respiratory Rate'].includes(f.label)) f.displayLabel = 'Respiratory rate (breaths/min)';
    if (['PR','Pulse Rate'].includes(f.label)) f.displayLabel = 'Pulse rate (beats/min)';
    if (f.label === 'BP' || f.displayLabel === 'BP') f.displayLabel = 'Blood pressure (mmHg)';
  }
}
// Add human-readable labels only; preserve exact storage fields and prior
// spreadsheet entry headers during the terminology-only upgrade.
const abbreviations = read('src/abbreviations.js');
const expand = runInNewContext(abbreviations + '\nexpandDataverseAbbreviations');
const formNumbers=runInNewContext(abbreviations+'\ndataverseFormNumbers');
const codes=Object.values(formNumbers);
if(new Set(codes).size!==codes.length||codes.some(c=>!/^CR-\d{3}$/.test(c))||!formNumbers.MHPSS)throw Error('Invalid clinical register numbering');
if(registerSchema.registers.some(r=>!formNumbers[r.tab]))throw Error('Assign permanent unique CR number for every new clinical register before building.');

for(const register of registerSchema.registers){
  register.formNumber=formNumbers[register.tab];
  register.displayTab=expand(register.tab);
  register.displayTitle=expand(register.title);
  register.displayDescription=expand(register.description);
  for(const group of register.groups){
    group.displayTitle=expand(group.title);
    for(const field of group.fields){
      field.entryLabel??=field.displayLabel||field.label;
      field.displayLabel=expand(field.entryLabel);
      if(field.hint)field.hint=expand(field.hint);
      if(field.fixed&&expand(field.fixed)!==field.fixed&&!field.hint?.includes(expand(field.fixed)))field.hint=[field.hint,expand(field.fixed)].filter(Boolean).join(' · ');
    }
  }
}
const optionOverrides={
  'New consultation (NC)':'NC (New Consultation)','Follow-up consultation (FC)':'FC (Follow-up Consultation)',
  'Rohingya community (RC)':'RC (Rohingya Community)','Host community (HC)':'HC (Host Community)',
  'Diabetes (DM)':'DM (Diabetes Mellitus)','Hypertension (HTN)':'HTN (Hypertension)',
  'National ID (NID)':'NID (National Identity)','Severe Acute Malnutrition (SAM)':'SAM (Severe Acute Malnutrition)',
  'Moderate Acute Malnutrition (MAM)':'MAM (Moderate Acute Malnutrition)'
};
for(const options of Object.values(registerSchema.options))for(const option of options){
  option.legacyLabel??=option.label;
  option.label=optionOverrides[option.legacyLabel]||expand(option.legacyLabel);
}
const validation = abbreviations + '\n' + read('src/who-cvd-south-asia.js') + '\n' + read('src/ipd-validation.js') + '\n' + read('src/srh-validation.js') + '\n' + read('src/epi-validation.js') + '\n' + read('src/lab-validation.js') + '\n' + read('src/scanu-validation.js') + '\n' + read('src/rehab-validation.js') + '\n' + read('src/lab-extra-validation.js') + '\n' + read('src/chw-validation.js') + '\n' + read('src/donor-coverage-validation.js') + '\n' + read('src/validation.js') + '\n' + read('src/clinical-entry.js');
clinicalTemplates(registerSchema, validation);
buildMhpssOffline(formNumbers.MHPSS);
const schema = 'const schema = ' + JSON.stringify(registerSchema).replaceAll('<', '\\u003c') + ';\n';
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
const formControls = read('media/form-controls.css');
const whz = 'const whoWhzReference = ' + read('src/who-whz.json').trim() + ';';
const mhpssShared=read('src/mhpss-catalog.js')+'\n'+read('src/mhpss-model.js');
const dashboardModel=read('src/register-dashboard-model.js');
const dashboardHostAreas='const registerDashboardHostAreas_ = '+JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(read('src/host-locations.json'))).map(([upazila,unions])=>[upazila,unions.map(([name,aliases])=>[name,aliases])]))).replaceAll('<','\\u003c')+';';
const dashboardMap='const registerDashboardMapData = '+JSON.stringify(JSON.parse(read('staff/camp-boundaries.geojson'))).replaceAll('<','\\u003c')+';';
const masterShared=read('src/master-trackers-model.js');
const masterMap='const masterColumnMap_ = '+read('src/master-columns.json').trim()+';';
const client = [masterShared,mhpssShared,photoApi, medications, camps, whz, read('src/child-whz.js'), read('src/client.js'), read('src/workflow.js'), read('src/sheet-connector.js'), read('src/vendor/qrcode.js'), read('src/account-creator.js'), read('src/account-dashboard.js'), read('src/live-audit.js'), read('src/bulk-entry.js'), read('src/clinical-quality.js'),read('src/mhpss-client.js'),read('src/mhpss-bulk.js'),read('src/mhpss-admin.js'),read('src/chw-report-client.js'),read('src/donor-coverage-client.js'),dashboardModel,dashboardMap,read('src/master-dashboard-model.js'),read('src/register-dashboard.js'),read('src/workflow-stages-client.js'),'function dvInstallZip_(){\n'+read('media/vendor/fflate.js')+'\n}\ndvInstallZip_();',read('media/simple-workbook.js'),read('src/master-architecture.js'),read('src/dashboard-binary.js'),read('src/dashboard-advanced.js'),read('src/dashboard-locale.js'),read('src/dashboard-export.js'),read('src/dashboard-tools.js'),read('src/master-records-client.js'),read('src/master-dashboard.js')].join('\n');
const views = ['landing', 'administration', 'live-audit', 'workflow-stages', 'clinical-workspace', 'edit-requests', 'coding-guide', 'master-architecture', 'master-dashboard'];
const template = read('src/Index.html');
const themeCss=read('media/theme.css'),themeJs=read('media/theme.js');
const stylesheet = read('src/dataverse.css').replace('/* WRITING STYLES */', writingStyles)+'\n'+read('src/live-audit.css')+'\n'+read('src/mhpss.css')+'\n'+read('src/register-dashboard.css')+'\n'+read('src/workflow-stages.css')+'\n'+formControls+'\n'+themeCss+'\n'+read('src/clinical-compact.css')+'\n'+read('src/master-architecture.css')+'\n'+read('src/master-dashboard.css')+'\n'+read('src/control-layout.css');
const application = (url, mediaPath) => [schema, validation,
  'const deploymentUrl = ' + JSON.stringify(url) + ';',
  'const iycfDeploymentUrl = ' + JSON.stringify(iycfDeploymentUrl) + ';',
  writingAssist.replace('/* ENGLISH DICTIONARY URL */', mediaPath + 'english-words-v1.txt'), client].join('\n');
const logoData = file => 'data:image/png;base64,' + readFileSync(new URL(file, import.meta.url)).toString('base64');
const renderView = (view, mediaPath, clinicalLogo, staffLogo) => read('src/views/' + view + '.html')
  .replaceAll('/* HERO MEDIA */', mediaPath)
  .replace('/* TRAINING PREVIEW VISIBILITY */', trainingDeploymentUrl ? 'hidden' : '')
  .replace('/* CLINICAL REGISTERS LOGO */', clinicalLogo)
  .replace('/* STAFF DATABASE LOGO */', staffLogo);
const versioned = (path, content) => path + '?v=' + createHash('sha256').update(content).digest('hex').slice(0, 16);
function writePagesAsset(path, content) {
  write(path, content);
  return versioned(path, content);
}

const styleUrl = writePagesAsset('dataverse/app.css', stylesheet);
const applicationUrl = writePagesAsset('dataverse/app.js', application(deploymentUrl, 'media/'));
let pages = template.replaceAll('/* HERO MEDIA */', 'media/')
  .replace('<!-- DATAVERSE THEME -->', '<script src="'+versioned('media/theme.js',themeJs)+'"></script>')
  .replace('<!-- DATAVERSE STYLES -->', '<link rel="stylesheet" href="' + styleUrl + '"><link rel="preload" as="script" href="' + applicationUrl + '">');
for (const view of views) {
  const markup = renderView(view, 'media/', 'src/clinical-registers-logo.png', 'src/staff-database-logo.png');
  const url = writePagesAsset('dataverse/' + view + '.html', markup);
  pages = pages.replace('<!-- DATAVERSE VIEW: ' + view + ' -->', '<template data-view="' + url + '"></template>');
}
const bootstrapUrl = versioned('dataverse/bootstrap.js', read('dataverse/bootstrap.js'));
pages = pages.replace('<!-- DATAVERSE APPLICATION -->',
  '<script defer src="' + bootstrapUrl + '" data-application="' + applicationUrl + '"></script>')
  .replace('<div class="shell">', '<p id="dataverse-loading" class="shell" role="status">Loading Dataverse…</p>\n' +
    '<noscript>Enable JavaScript to use Dataverse.</noscript>\n<div class="shell" id="dataverse-shell" inert>');
write('index.html', pages);

const appsMedia = 'https://tech4phd.github.io/dataverse/media/';
let appsScriptPage = template.replaceAll('/* HERO MEDIA */', appsMedia)
  .replace('<!-- DATAVERSE THEME -->', () => '<script>\n'+themeJs+'\n</script>')
  .replace('<!-- DATAVERSE STYLES -->', () => '<style>\n' + stylesheet + '</style>')
  .replace('<!-- DATAVERSE APPLICATION -->', () => '<script>\n' + application('', appsMedia) + '\n</script>');
for (const view of views) {
  appsScriptPage = appsScriptPage.replace('<!-- DATAVERSE VIEW: ' + view + ' -->', () =>
    renderView(view, appsMedia, logoData('src/clinical-registers-logo.png'), logoData('src/staff-database-logo.png')).trimEnd());
}
write('apps-script/Index.html', appsScriptPage);
// Embed the page so a deployment requires only Code.gs and the manifest.
const pageSource = 'const dataverseHtml = [\n' +
  appsScriptPage.split('\n').map(line => '  ' + JSON.stringify(line)).join(',\n') +
  '\n].join("\\n");\n';
// Apps Script lacks timers. The server uses bcrypt's synchronous API only.
const bcryptServer = read('src/vendor/bcrypt.cjs')
  .replace(': setTimeout;', ': function () { throw new Error("Async bcrypt is unavailable in Apps Script."); };')
  .replace(/[ \t]+$/gm, '');
write('apps-script/Code.gs', [bcryptServer, schema, campUpazilas, validation, read('src/Auth.gs'), pageSource, 'const trainingGatewayUrl = ' + JSON.stringify(trainingDeploymentUrl || '') + ';', 'const mchSheetGatewayUrl = ' + JSON.stringify(mchSheetGatewayUrl) + ';', read('src/SheetConnector.gs'), read('src/ClinicalConnector.gs'), read('forms/form-schema.js'), read('src/FormsUtilities.gs'), read('src/CustomForms.gs'), read('staff/pivot-model.js'), read('src/StaffDirectory.gs'), read('src/Server.gs'), read('src/Workflows.gs'), whz, read('src/child-whz.js'), read('src/ClinicalIndex.gs'), read('src/ClinicalQuality.gs'), read('src/LiveAudit.gs'),mhpssShared,read('src/Mhpss.gs'),read('src/ChwReport.gs'),read('src/DonorCoverage.gs'),dashboardHostAreas,dashboardModel,read('src/RegisterDashboard.gs'),read('src/OperationalWorkflow.gs'),masterShared,masterMap,read('src/MasterTrackers.gs'),read('src/master-dashboard-model.js'),read('src/MasterDashboard.gs'),read('src/MasterRecords.gs'),read('src/DashboardRecords.gs'),read('src/DashboardPolicy.gs')].join('\n'));

// The staff contact form uses a separate Apps Script project and spreadsheet.
write('mch-staff-apps-script/Code.gs', [read('mch-staff/validation.js'), read('src/SheetConnector.gs'),
  read('mch-staff-apps-script/Server.gs')].join('\n'));

// Serve the photo workspace from Pages; the Apps Script template still supports older deployments.
const photoPage = read('photo-apps-script/Index.html')
  .replace('/* WRITING STYLES */', writingStyles+'\n'+formControls)
  .replace('/* WRITING ASSIST */', () => writingAssist.replace('/* ENGLISH DICTIONARY URL */', '../media/english-words-v1.txt') + '\n' +
    "attachWritingFields(document.querySelector('#upload'),{\"textarea[name=caption]\":'caption',\"textarea[name=story]\":'story',\"input[name=title]\":'photo',\"input[name=activity]\":'photo',\"input[name=designation]\":'designation',\"input[name=department]\":'department'});")
  .replace('/* PHOTO API */', () => photoApi + '\n' + camps)
  .replace(/const api = \(method, \.\.\.args\)[\s\S]*?\[method\]\(\.\.\.args\)\);/, 'const api = callPhotoApi;')
  .replace(/<\?!= JSON\.stringify\(initialSession\).*?\?>/, 'consumePhotoSession()')
  .replaceAll('https://tech4phd.github.io/dataverse/media/dataverse-', '../media/dataverse-')
  .replaceAll('https://tech4phd.github.io/dataverse/media/theme.', '../media/theme.')
  .replace('https://tech4phd.github.io/dataverse/media/photo-export/archive.js', '../media/photo-export/archive.js')
  .replaceAll('<?= signInUrl ?>', 'https://tech4phd.github.io/dataverse/')
  .replace('</body>', '<script src="../src/live-presence-bridge.js?v=1"></script></body>');
if (photoPage.includes('<?') || photoPage.includes('google.script.run')) {
  throw new Error('The Pages photo workspace must not depend on Apps Script HTML templating.');
}
write('photo-archive/index.html', photoPage);

write('training-apps-script/Code.gs', ['src/FormsUtilities.gs','src/SheetConnector.gs','training-apps-script/Server.gs','training-apps-script/Forms.gs'].map(read).join('\n'));
