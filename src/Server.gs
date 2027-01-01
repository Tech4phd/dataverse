function doGet() {
  return HtmlService.createHtmlOutput(dataverseHtml).setTitle('PHD Dataverse');
}

// The Dataverse website calls this endpoint without a Google browser session.
function clinicalRoutingStatus() {
  return { centralClinical: centralClinicalEnabled_() };
}

function doPost(event) {
  let result;
  try {
    const body = event?.postData?.contents;
    if (typeof body !== 'string' || body.length > 128000) throw new Error('Invalid request.');
    const { action, args } = JSON.parse(body);
    if (!Array.isArray(args)) throw new Error('Invalid request.');
    let data;
    switch (action) {
      case 'status': data = { version: 3, dashboardRelease:9, clinicalEntry: true, cvdChart2019: true, donorCoverage: true, multiFacility: true, masterDashboard:true, masterRecords:true, dashboardExport:true, registerRecords:true, masterTrackers:typeof masterConfigured_==='function'&&masterConfigured_(), ...clinicalRoutingStatus(), patientIdLength: 10, patientPrefixSearch: true, patientWorkflow: true, adminWorkflow: true, scopedRecordEdits: true, recordEditHistory: true, campHierarchy: true, separatedClinicalLocations: true, refugeeUpazila: true, communityIdentifiers: true, hostHoldingNumber: true, accessRemoval: true, accountManagement: true, liveAudit: true }; break;
      case 'donorCoverageList': data=donorCoverageList(args[0],args[1]); break;
      case 'chwReport': data=chwReport(args[0],args[1]); break;
      case 'registerDashboard': data=registerDashboard(args[0],args[1],args[2]); break;
      case 'masterTrackerDashboard': data=masterTrackerDashboard(args[0],args[1],args[2]); break;
      case 'masterTrackerRecords': data=masterTrackerRecords(args[0],args[1],args[2]); break;
      case 'registerDashboardRecords': data=registerDashboardRecords(args[0],args[1],args[2]); break;
      case 'dashboardSettings': data=dashboardSettings(args[0],args[1],args[2]); break;
      case 'dashboardCorrect': data=dashboardCorrect(args[0],args[1],args[2]); break;
      case 'dashboardReview': data=dashboardReview(...args); break;
      case 'dashboardExportConfirm': data=dashboardExportConfirm(args[0],args[1]); break;
      case 'dashboardExportRecords': data=dashboardExportRecords(args[0],args[1],args[2],args[3],args[4],args[5]); break;
      case 'workflowStages': data=workflowStages(args[0],args[1],args[2]); break;
      case 'mhpssWorkspace': data=mhpssWorkspace(args[0],args[1],args[2],args[3]); break;
      case 'livePresence': data = livePresence(args[0],args[1]); break;
      case 'livePresenceList': data = livePresenceList(args[0]); break;
      case 'liveAuditEvents': data = liveAuditEvents(args[0],args[1]); break;
      case 'liveAuditRecordDetail': data=liveAuditRecordDetail(args[0],args[1],args[2]); break;
      case 'accountCreatorRoles': data = accountCreatorRoles(args[0], args[1]); break;
      case 'myProfile': data = myProfile(args[0], args[1]); break;
      case 'roleCreator': data = roleCreator(args[0], args[1]); break;
      case 'accountAdminList': data = accountAdminList(args[0]); break;
      case 'adminVerificationOptions': data=adminVerificationOptions(args[0]); break;
      case 'beginAdminTotpSetup': data=beginAdminTotpSetup(args[0],args[1]); break;
      case 'finishAdminTotpSetup': data=finishAdminTotpSetup(args[0],args[1],args[2]); break;
      case 'requestAdminOtp': data = requestAdminOtp(args[0],args[1],args[2],args[3],args[4]??'email'); break;
      case 'accountManagementList': data = accountManagementList(args[0]); break;
      case 'updateManagedAccount': data = updateManagedAccount(args[0], args[1], args[2], args[3]); break;
      case 'resetManagedPassword': data = resetManagedPassword(args[0], args[1], args[2], args[3], args[4]); break;
      case 'removeAccount': data = removeAccount(args[0], args[1], args[2], args[3]); break;
      case 'removeRole': data = removeRole(args[0], args[1]); break;
      case 'createDataverseAccount': data = createDataverseAccount(args[0], args[1], args[2]); break;
      case 'login': data = login(args[0], args[1]); break;
      case 'iycfAccessTicket': data = iycfAccessTicket(args[0]); break;
      case 'exchangeIycfTicket':
        try {
          data = exchangeIycfTicket(args[0]);
        } catch (error) {
          if (iycfTicketErrors.includes(error.message)) throw error;
          console.error('IYCF-E ticket exchange failed unexpectedly.');
          throw new Error('IYCF-E could not start a session. Ask the administrator to check Apps Script Executions.');
        }
        break;
      case 'clinicalConnector': data = clinicalConnector(args[0], args[1], args[2]); break;
      case 'staffSheetConnector': data = staffSheetConnector(args[0], args[1]); break;
      case 'staffDirectory': data=staffDirectory(args[0],args[1],args[2]); break;
      case 'formsAdmin': data = formsAdmin(args[0], args[1], args[2]); break;
      case 'customForm': {
        const row=invitedCustomForm_(args[0]);
        data={definition:JSON.parse(row[1]),expiresAt:row[5]};
        break;
      }
      case 'suggestCustomStaff': data=suggestCustomStaff_(args[0],args[1],args[2]); break;
      case 'submitCustomForm': data=submitCustomForm_(args[0],args[1],args[2]); break;
      case 'trainingGateway': data = trainingGateway(args[0], args[1], args[2]); break;
      case 'photoAdminTicket': data = photoAdminTicket(args[0]); break;
      case 'logout': logout(args[0]); data = null; break;
      case 'saveRecord': data = saveRecord(args[0], args[1], args[2], args[3], args[4]); break;
      case 'clinicalBatch': data = clinicalBatch(args[0], args[1], args[2], args[3]); break;
      case 'clinicalQuality': data = clinicalQuality(args[0], args[1]); break;
      case 'listRecords': data = listRecords(args[0], args[1], args[2], args[3]); break;
      case 'findPatientRecords': data = findPatientRecords(args[0], args[1], args[2], args[3]); break;
      case 'lookupPatient': data = lookupPatient(args[0], args[1], args[2], args[3]); break;
      case 'requestRecordEdit': data = requestRecordEdit(args[0], args[1], args[2], args[3], args[4]); break;
      case 'listEditRequests': data = listEditRequests(args[0], args[1], args[2]); break;
      case 'reviewRecordEdit': data = reviewRecordEdit(args[0], args[1], args[2], args[3]); break;
      case 'openApprovedEdit': data = openApprovedEdit(args[0], args[1]); break;
      case 'openAdminEdit': data = openAdminEdit(args[0], args[1], args[2]); break;
      case 'editRecordHistory': data = editRecordHistory(args[0], args[1], args[2]); break;
      case 'saveApprovedEdit': data = saveApprovedEdit(args[0], args[1], args[2], args[3]); break;
      default: throw new Error('Invalid request.');
    }
    result = { ok: true, data };
  } catch (error) {
    const readable = [...(typeof dashboardExportError_==='undefined'?[]:[dashboardExportError_,dashboardExportUnavailable_,dashboardClosedError_]), ...(typeof masterRecordsError_==='undefined'?[]:[masterRecordsError_,masterRecordsPageError_,masterRecordsResponseError_]), ...(typeof masterDashboardError_==='undefined'?[]:[masterDashboardError_,masterDashboardLimitError_]), ...(typeof owErrors_==='undefined'?[]:owErrors_), ...(typeof registerDashboardErrors_==='undefined'?[]:registerDashboardErrors_), ...(typeof mhpssSafeErrors_==='undefined'?[]:mhpssSafeErrors_), ...entryErrors_, ...staffDirectoryErrors, ...formsErrors, ...accountCreatorErrors, ...Object.values(accessRemovalErrors_), ...Object.values(accountManagementErrors_), ...Object.values(adminOtpErrors_), ...sheetConnectorErrors, scanuConfigurationError_, rehabConfigurationError_, chwConfigurationError_, emergencyWorkbookError, iycfConfigurationError, ipdConfigurationError_, srhConfigurationError_, epiConfigurationError_, labConfigurationError_, 'Invalid request.', 'Invalid register.', 'Staff access has not been configured.', 'Sign in again.', 'IYCF-E access is not configured.',
      'IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.',
      'The IYCF-E access ticket expired. Open the register again.',
      'IYCF-E could not start a session. Ask the administrator to check Apps Script Executions.',
      'The IYCF Google Sheet is unavailable. Ask the Dataverse deployer to check its access.'];
    result = { ok: false, error: readable.includes(error.message) ? error.message : 'Dataverse could not complete the request.' };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function trainingGateway(token, action, args) {
  const admin = operator_(token, '', action==='trainingSheetConnector'?'admin-edit':'training-tool');
  if (!['workspace', 'createInvitation', 'createTraining', 'review', 'trainingSheetConnector'].includes(action) || !Array.isArray(args)) {
    return { ok: false, error: 'Invalid training request.' };
  }
  const secret = PropertiesService.getScriptProperties().getProperty('TRAINING_GATEWAY_SECRET');
  const endpoint = PropertiesService.getScriptProperties().getProperty('TRAINING_GATEWAY_URL') || trainingGatewayUrl;
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint || '') || !/^[a-f0-9]{64}$/.test(secret || '')) {
    return { ok: false, error: 'Training integration is not configured in Dataverse.' };
  }
  let status;
  try {
    let response = UrlFetchApp.fetch(endpoint, {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true, followRedirects: false,
      payload: JSON.stringify({ action: 'dataverseGateway', args: [action, args], gateway: { secret, userId: admin.userId } })
    });
    status = response.getResponseCode();
    if ([301,302,303,307,308].includes(status)) {
      const headers = response.getAllHeaders();
      const header = Object.entries(headers).find(([key]) => key.toLowerCase() === 'location')?.[1];
      const location = Array.isArray(header) ? header[0] : header;
      if (typeof location !== 'string' ||
          !/^https:\/\/script\.googleusercontent\.com\/macros\/echo\?[^#\s]+$/.test(location)) {
        console.warn('Training Tracker unexpected redirect: '+action+' (HTTP '+status+')');
        return {ok:false,error:'Training Tracker redirected away from its response endpoint. Check the deployed web app URL and access settings.'};
      }
      // Apps Script ContentService serves the result of the POST at a separate, one-time GET URL.
      response = UrlFetchApp.fetch(location, { method:'get', muteHttpExceptions:true, followRedirects:false });
      status = response.getResponseCode();
    }
    const body = response.getContentText();
    if (status >= 200 && status < 300 && /^\s*\{/.test(body)) {
      const result = JSON.parse(body);
      if (typeof result?.ok === 'boolean') return result;
    }
    console.warn('Training Tracker response could not be read: '+action+' (HTTP '+status+')');
    if (status === 401 || status === 403) {
      return {ok:false,error:'Training Tracker denied access. Check the web app deployment access settings.'};
    }
    if (status === 404 || status === 410) {
      return {ok:false,error:'Training Tracker web app was not found. Check its deployed URL.'};
    }
  } catch {
    console.warn('Training Tracker request or response failed: '+action);
  }
  return {ok:false, retryable:true,error:'Dataverse could not confirm the Training Tracker response. Try again.'};
}

function photoAdminTicket(token) {
  const admin = operator_(token, '', 'photo-tool');
  const rawSession = CacheService.getScriptCache().get('session:' + digest_(token));
  if (!rawSession) throw new Error('Sign in again.');
  const secret = PropertiesService.getScriptProperties().getProperty('PHOTO_ADMIN_BRIDGE_SECRET');
  if (!/^[a-f0-9]{64}$/.test(secret || '')) throw new Error('Photo administration is not configured.');
  const payload = Utilities.base64EncodeWebSafe(JSON.stringify({
    audience: 'phd-photo-archive', user: admin.userId, nonce: Utilities.getUuid(),
    expires: Date.now() + 45000, parentExpires: JSON.parse(rawSession).expires
  })).replace(/=+$/, '');
  const signature = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, secret)).replace(/=+$/, '');
  return payload + '.' + signature;
}

function iycfAccessTicket(token) {
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty('IYCF_BRIDGE_SECRET');
  if (centralClinicalEnabled_() || settings.getProperty('IYCF_BRIDGE_ROLE') !== 'issuer' || !/^[a-f0-9]{64}$/.test(secret || '')) {
    throw new Error('IYCF-E access is not configured.');
  }
  const operator = operator_(token, null, 'iycf-ticket');
  const permissions = Object.fromEntries(schema.registers.filter(register => register.department === 'iycf' &&
      (operator.permissions[register.tab]?.write || ['own', 'all'].includes(operator.permissions[register.tab]?.read)))
    .map(register => [register.tab, operator.permissions[register.tab]]));
  if (!Object.keys(permissions).length) throw new Error('Access denied for this register.');
  const ticket = { audience:'phd-dataverse-iycf', user:operator.userId, nonce:Utilities.getUuid(),
    expires:Math.min(operator.expires, Date.now() + 45000), parentExpires:operator.expires,
    permissions, admin:operator.admin, reviewer:operator.reviewer && !operator.managedRole };
  const payload = Utilities.base64EncodeWebSafe(JSON.stringify(ticket)).replace(/=+$/, '');
  const signature = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, secret)).replace(/=+$/, '');
  return payload + '.' + signature;
}

const iycfTicketErrors = [
  'IYCF-E access is not configured.',
  'IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.',
  'The IYCF-E access ticket expired. Open the register again.',
  'Invalid IYCF access.',
  'Invalid IYCF permissions.',
  'Sign in again.'
];

function exchangeIycfTicket(ticket) {
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty('IYCF_BRIDGE_SECRET');
  if (settings.getProperty('IYCF_BRIDGE_ROLE') !== 'receiver' || !/^[a-f0-9]{64}$/.test(secret || '')) {
    throw new Error('IYCF-E access is not configured.');
  }
  if (typeof ticket !== 'string' || !/^[\w-]{40,3500}\.[\w-]{43}$/.test(ticket)) throw new Error('Invalid IYCF access.');
  const [payload, signature] = ticket.split('.');
  const expected = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, secret)).replace(/=+$/, '');
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  if (difference) throw new Error('IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.');
  const padding = '='.repeat((4 - payload.length % 4) % 4);
  const claim = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(payload + padding)).getDataAsString());
  const now = Date.now();
  if (claim.audience !== 'phd-dataverse-iycf' || !/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(claim.user) ||
      !isReceipt_(claim.nonce) || !Number.isFinite(claim.expires) ||
      claim.expires > now + 45000 || !Number.isFinite(claim.parentExpires) ||
      claim.parentExpires < claim.expires) throw new Error('Invalid IYCF access.');
  if (claim.expires <= now) throw new Error('The IYCF-E access ticket expired. Open the register again.');
  const permissions = Object.fromEntries(schema.registers.filter(register => register.department === 'iycf')
    .map(register => [register.tab, claim.permissions?.[register.tab]])
    .filter(([, rule]) => rule && typeof rule.write === 'boolean' && ['none','own','all'].includes(rule.read)));
  if (!Object.keys(permissions).length) throw new Error('Invalid IYCF permissions.');
  const expires = Math.min(claim.parentExpires, now + 300000);
  const seconds = Math.floor((expires - now) / 1000);
  if (seconds < 1) throw new Error('Sign in again.');
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache();
    const nonce = 'iycf-ticket:' + claim.nonce;
    if (cache.get(nonce)) throw new Error('Invalid IYCF access.');
    cache.put(nonce, 'used', 60);
    const entropy = Utilities.getUuid() + Utilities.getUuid() + now;
    const token = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(entropy, secret)).replace(/=+$/, '');
    cache.put('session:' + digest_(token), JSON.stringify({ userId:claim.user, expires, permissions,
      admin:claim.admin === true, reviewer:claim.reviewer === true, iycfBridge:digest_(secret) }), seconds);
    return { token, expires };
  } finally {
    lock.releaseLock();
  }
}

const emergencyWorkbookId = '1Pku1dGUDFHpjvXIA_GAdFEsjnPoSO5vZ1YySiIZBiw4';
const emergencyWorkbookError = 'The Emergency Unit Google Sheet is unavailable. Give the Dataverse deployment account Editor access.';

const iycfWorkbookId = '1Clfw_q2xCfT05IhCZxZWgGzU76okS8MuYzx0lUZTZWI';
// The public repository never contains the user's private IPD workbook ID.
const ipdBootstrapId_ = '';
const srhBootstrapId_ = '';
const epiBootstrapId_ = '';
const labBootstrapId_ = '';
const scanuBootstrapId_ = '';
const rehabBootstrapId_ = '';
const chwBootstrapId_ = '';
const chwConfigurationError_ = 'Configure CHW_SPREADSHEET_ID with Editor access to the separate CHW workbook.';
const scanuConfigurationError_ = 'Configure SCANU_SPREADSHEET_ID and give Dataverse Editor access to the separate SCANU workbook.';
const rehabConfigurationError_ = 'Configure REHAB_SPREADSHEET_ID and give Dataverse Editor access to the separate Rehabilitation workbook.';
const labConfigurationError_ = 'Configure LAB_SPREADSHEET_ID and give Dataverse Editor access to the separate Lab workbook.';
const epiConfigurationError_ = 'Configure EPI_SPREADSHEET_ID and give Dataverse Editor access to the separate EPI workbook.';
const srhConfigurationError_ = 'Configure SRH_SPREADSHEET_ID with Editor access to the separate SRH workbook.';
const ipdConfigurationError_ = 'Configure IPD_SPREADSHEET_ID and give the Dataverse deployment account Editor access to the separate IPD Google workbook.';
const iycfConfigurationError = 'Configure IYCF_SPREADSHEET_ID with the new IYCF workbook ID in the main Apps Script project.';

function selectedIycfWorkbookId_(operator) {
  // The legacy receiver stays on the legacy workbook until the verified cutover.
  // The new workbook ID lives only in the main project's private Script Properties.
  if (operator.iycfBridge || (!operator.stagedIycf && !centralClinicalEnabled_())) return iycfWorkbookId;
  const id = PropertiesService.getScriptProperties().getProperty('IYCF_SPREADSHEET_ID');
  if (!id || !/^[A-Za-z0-9_-]{20,}$/.test(id) || [iycfWorkbookId, emergencyWorkbookId, operator.spreadsheetId].includes(id)) {
    throw new Error(iycfConfigurationError);
  }
  return id;
}

function clinicalBooks_(operator,readTarget=null) {
  // Narrow single-register reads only. Entry validation and cross-register
  // searches still open every configured workbook and retain fail-closed DQA.
  const scope=readTarget?(readTarget.srh?'srh':['iycf','emergency','ipd','epi','lab','scanu','rehab','chw'].includes(readTarget.department)?readTarget.department:'general'):null;
  const needs=key=>!scope||scope===key;
  const selectedIycf = selectedIycfWorkbookId_(operator);
  let general = null;
  try {
    if (needs('general') && operator.spreadsheetId && !(operator.iycfBridge && operator.spreadsheetId === selectedIycf)) {
      general = SpreadsheetApp.openById(operator.spreadsheetId);
    }
  } catch (error) {
    if (!operator.iycfBridge) throw error;
  }
  let iycf = null;
  try {
    if(needs('iycf'))iycf = operator.spreadsheetId === selectedIycf && general ? general : SpreadsheetApp.openById(selectedIycf);
  } catch (error) {
    // The general registers remain available if the IYCF workbook has not been shared.
  }
  let emergency = null;
  if (needs('emergency') && !operator.iycfBridge) {
    try { emergency = SpreadsheetApp.openById(emergencyWorkbookId); }
    catch { /* Keep the other clinical registers available. */ }
  }
  const settings=PropertiesService.getScriptProperties();
  const storedIpd=settings.getProperty('IPD_SPREADSHEET_ID');
  const selectedIpd=!operator.iycfBridge?(ipdBootstrapId_||storedIpd||''):'';
  let ipd=null;
  if(needs('ipd')&&selectedIpd&&/^[A-Za-z0-9_-]{20,}$/.test(selectedIpd)&&
      ![operator.spreadsheetId,selectedIycf,iycfWorkbookId,emergencyWorkbookId].includes(selectedIpd)){
    try{
      ipd=SpreadsheetApp.openById(selectedIpd);
      if(ipdBootstrapId_&&storedIpd!==selectedIpd)settings.setProperty('IPD_SPREADSHEET_ID',selectedIpd);
    }catch(e){ipd=null;}
  }
  const storedSrh=settings.getProperty('SRH_SPREADSHEET_ID');
  const selectedSrh=!operator.iycfBridge?(srhBootstrapId_||storedSrh||''):'';
  let srh=null;
  if(needs('srh')&&selectedSrh&&/^[A-Za-z0-9_-]{20,}$/.test(selectedSrh)&&
      ![operator.spreadsheetId,selectedIycf,iycfWorkbookId,emergencyWorkbookId,selectedIpd].includes(selectedSrh)){
    try{srh=SpreadsheetApp.openById(selectedSrh);if(srhBootstrapId_&&storedSrh!==selectedSrh)settings.setProperty('SRH_SPREADSHEET_ID',selectedSrh);}catch(e){srh=null;}
  }
  const storedEpi=settings.getProperty('EPI_SPREADSHEET_ID');
  const selectedEpi=!operator.iycfBridge?(epiBootstrapId_||storedEpi||''):'';
  let epi=null;
  if(needs('epi')&&selectedEpi&&/^[A-Za-z0-9_-]{20,}$/.test(selectedEpi)&&
     ![operator.spreadsheetId,selectedIycf,iycfWorkbookId,emergencyWorkbookId,selectedIpd,selectedSrh].includes(selectedEpi)){
    try{epi=SpreadsheetApp.openById(selectedEpi);if(epiBootstrapId_&&storedEpi!==selectedEpi)settings.setProperty('EPI_SPREADSHEET_ID',selectedEpi);}catch(e){epi=null;}
  }
  const storedLab=settings.getProperty('LAB_SPREADSHEET_ID');
  const selectedLab=!operator.iycfBridge?(labBootstrapId_||storedLab||''):'';
  let lab=null;
  if(needs('lab')&&selectedLab&&/^[A-Za-z0-9_-]{20,}$/.test(selectedLab)&&
     ![operator.spreadsheetId,selectedIycf,iycfWorkbookId,emergencyWorkbookId,selectedIpd,selectedSrh,selectedEpi].includes(selectedLab)){
    try{lab=SpreadsheetApp.openById(selectedLab);if(labBootstrapId_&&storedLab!==selectedLab)settings.setProperty('LAB_SPREADSHEET_ID',selectedLab);}catch(e){lab=null;}
  }
  const storedScanu=settings.getProperty('SCANU_SPREADSHEET_ID');
  const selectedScanu=!operator.iycfBridge?(scanuBootstrapId_||storedScanu||''):'';
  let scanu=null;
  if(needs('scanu')&&selectedScanu&&/^[A-Za-z0-9_-]{20,}$/.test(selectedScanu)&&
     ![operator.spreadsheetId,selectedIycf,iycfWorkbookId,emergencyWorkbookId,selectedIpd,selectedSrh,selectedEpi,selectedLab].includes(selectedScanu)){
    try{scanu=SpreadsheetApp.openById(selectedScanu);if(scanuBootstrapId_&&storedScanu!==selectedScanu)settings.setProperty('SCANU_SPREADSHEET_ID',selectedScanu);}catch(e){scanu=null;}
  }
  const storedRehab=settings.getProperty('REHAB_SPREADSHEET_ID');
  const selectedRehab=!operator.iycfBridge?(rehabBootstrapId_||storedRehab||''):'';
  let rehab=null;
  if(needs('rehab')&&selectedRehab&&/^[A-Za-z0-9_-]{20,}$/.test(selectedRehab)&&
     ![operator.spreadsheetId,selectedIycf,iycfWorkbookId,emergencyWorkbookId,selectedIpd,selectedSrh,selectedEpi,selectedLab,selectedScanu].includes(selectedRehab)){
    try{rehab=SpreadsheetApp.openById(selectedRehab);if(rehabBootstrapId_&&storedRehab!==selectedRehab)settings.setProperty('REHAB_SPREADSHEET_ID',selectedRehab);}catch(e){rehab=null;}
  }
  const storedChw=settings.getProperty('CHW_SPREADSHEET_ID');
  const selectedChw=!operator.iycfBridge?(chwBootstrapId_||storedChw||''):'';
  let chw=null;
  if(needs('chw')&&selectedChw&&/^[A-Za-z0-9_-]{20,}$/.test(selectedChw)&&
     ![operator.spreadsheetId,selectedIycf,iycfWorkbookId,emergencyWorkbookId,selectedIpd,selectedSrh,selectedEpi,selectedLab,selectedScanu,selectedRehab,settings.getProperty('MHPSS_SPREADSHEET_ID')].includes(selectedChw)){
    try{chw=SpreadsheetApp.openById(selectedChw);if(chwBootstrapId_&&storedChw!==selectedChw)settings.setProperty('CHW_SPREADSHEET_ID',selectedChw);}catch(e){chw=null;}
  }
  return { chw,chwConfigured:Boolean(selectedChw),scanu,scanuConfigured:Boolean(selectedScanu),rehab,rehabConfigured:Boolean(selectedRehab),lab, labConfigured:Boolean(selectedLab), epi, epiConfigured:Boolean(selectedEpi), general, iycf, emergency, ipd, ipdConfigured:Boolean(selectedIpd), srh, srhConfigured:Boolean(selectedSrh), editScope:operator.editScope, connected:new Map(), connections:new Map() };
}

function clinicalBaseBook_(books, register) {
  if(register.department==='scanu')return books.scanu;
  if(register.department==='rehab')return books.rehab;
  if(register.department==='chw')return books.chw;
  if(register.department==='lab')return books.lab;
  if(register.department==='epi')return books.epi;
  if(register.srh)return books.srh;
  if (register.department === 'emergency') return books.emergency;
  if (register.department === 'ipd') return books.ipd;
  return register.department === 'iycf' ? books.iycf : books.general;
}

function registerBook_(books, register) {
  const base=clinicalBaseBook_(books,register);
  if(!base)return null;
  const baseId=base.getId();
  if(!books.connections.has(baseId)){
    const settings=base.getSheetByName(clinicalConnectionsTab_);
    const map=new Map(settings?.getDataRange().getDisplayValues().slice(1).filter(row=>row[0]&&row[1])||[]);
    books.connections.set(baseId,map);
  }
  const id=books.connections.get(baseId).get(register.tab);
  if(!id||id===baseId)return base;
  if(!books.connected.has(id))books.connected.set(id,connectorOpen_(id));
  const destination=books.connected.get(id);
  if(!destination.getSheetByName(register.tab))throw new Error(sheetConnectorErrors[3]);
  return destination;
}

function requiredRegisterBook_(books, register) {
  const book = registerBook_(books, register);
  if (!book && register.department === 'emergency') throw new Error(emergencyWorkbookError);
  if (!book && register.department === 'ipd') throw new Error(ipdConfigurationError_);
  if (!book && register.department==='scanu') throw new Error(scanuConfigurationError_);
  if (!book && register.department==='rehab') throw new Error(rehabConfigurationError_);
  if (!book && register.department==='chw') throw new Error(chwConfigurationError_);
  if (!book && register.department==='lab') throw new Error(labConfigurationError_);
  if (!book && register.department==='epi') throw new Error(epiConfigurationError_);
  if (!book && register.srh) throw new Error(srhConfigurationError_);
  if (!book) throw new Error('The IYCF Google Sheet is unavailable. Ask the Dataverse deployer to check its access.');
  return book;
}

function ensureRegisterHeaders_(sheet, register) {
  const fields = sheetFields_(register);
  const headers = headers_(register);
  const isEmpty = !sheet.getLastRow();
  const existingColumns = sheet.getLastColumn();
  if (isEmpty) sheet.setFrozenRows(1);
  else verifyHeaders_(sheet, headers, register);
  const missingColumns = headers.length - sheet.getMaxColumns();
  if (missingColumns > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), missingColumns);
  const bp = fields.findIndex(field => field.sheetLabel === 'BP');
  if (!isEmpty && bp >= 0) {
    const header = sheet.getRange(1, bp + 6);
    if (header.getValue() === fields[bp].label) header.setValue('BP');
  }
  if (existingColumns < headers.length) {
    const newHeaders = headers.slice(existingColumns);
    sheet.getRange(1, existingColumns + 1, 1, newHeaders.length).setValues([newHeaders]).setFontWeight('bold');
  }
}

function sheetFields_(register) {
  const fields = fieldsFor(register);
  const original = fields.filter(field => /^c\d+$/.test(field.id));
  const added = fields.filter(field => !/^c\d+$/.test(field.id) && field.id !== 'muac' && !field.locationExtension && !field.identityExtension && !field.cvdExtension && !field.donorExtension && !field.facilityExtension && !['campBlock', 'campSubBlock'].includes(field.id));
  return [...original, ...added, { id: 'dobSource', label: 'Date of birth source' }, ...fields.filter(field => field.id === 'muac'), { id: 'lastEditRequest', label: 'Last edit request ID' }, ...fields.filter(field => ['campBlock', 'campSubBlock'].includes(field.id)), ...fields.filter(field => field.locationExtension), ...fields.filter(field => field.identityExtension), {id:'entrySignature',label:'Entry fingerprint'}, ...fields.filter(field=>field.cvdExtension), ...fields.filter(field=>field.donorExtension), ...fields.filter(field=>field.facilityExtension)];
}

function headers_(register) {
  return ['Submission ID', 'Submitted at', 'Submitted by', 'DQA flags', 'Serial key', ...sheetFields_(register).map(field => field.sheetLabel || field.label)];
}

function verifyHeaders_(sheet, headers, register) {
  const last = sheet.getLastColumn();
  const actual = sheet.getRange(1, 1, 1, Math.min(last, headers.length)).getValues()[0];
  const originalLength = 5 + fieldsFor(register).filter(field => /^c\d+$/.test(field.id)).length;
  const fields = sheetFields_(register);
  if (actual.length < originalLength || actual.some((header, index) =>
    header !== headers[index] && !(fields[index - 5]?.sheetLabel && header === fields[index - 5].label))) {
    throw new Error('This tab has unexpected headers. Contact your PHD administrator.');
  }
}

function createPatientId_(patients) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  for (let attempt = 0; attempt < 10; attempt++) {
    const bytes = Utilities.getUuid().replace(/-/g, '').match(/../g);
    // Discard UUID version and variant bytes, and use only evenly distributed values.
    const suffix = bytes.filter((_, index) => index !== 6 && index !== 8)
      .map(byte => parseInt(byte, 16)).filter(byte => byte < 252)
      .slice(0, 10).map(byte => alphabet[byte % alphabet.length]).join('');
    if (suffix.length !== 10 || !/[A-Z]/.test(suffix) || !/[0-9]/.test(suffix)) continue;
    const patientId = 'PHD-' + suffix;
    if (!patients.has(patientId)) return patientId;
  }
  throw new Error('Could not assign a unique Patient ID.');
}

function patientRows_(sheet, register, patientId, prefix = false) {
  const column = headers_(register).indexOf('Patient ID') + 1;
  if (sheet.getLastColumn() < column || sheet.getLastRow() < 2) return [];
  if (sheet.getRange(1, column).getValue() !== 'Patient ID') return [];
  return sheet.getRange(2, column, sheet.getLastRow() - 1, 1)
    .createTextFinder(prefix ? '^' + patientId : patientId)
    .matchCase(true).matchEntireCell(!prefix).useRegularExpression(prefix)
    .findAll().map(cell => cell.getRow());
}

function recordFromRow_(register, row) {
  const payload = Object.fromEntries(sheetFields_(register).map((field, index) => [field.id, row[index + 5] ?? '']));
  return { tab: register.tab, receipt: row[0], submitted: row[1], operator: row[2], flags: row[3], values: payload };
}

function serviceFacilityFilter_(facility){
 if(facility!==''&&!['Camp 21','Camp 4','Camp 5','Camp 12','@unallocated'].includes(facility))throw Error('Invalid service facility.');
 return value=>!facility||(facility==='@unallocated'?!['Camp 21','Camp 4','Camp 5','Camp 12'].includes(value):value===facility);
}
function listRecords(token, tab, cursor, facility='') {
 const matchFacility=serviceFacilityFilter_(facility);
  const operator = operator_(token, tab, 'read');
  const register = schema.registers.find(item => item.tab === tab);
  const sheet = requiredRegisterBook_(clinicalBooks_(operator,register), register).getSheetByName(tab);
  if (!sheet || sheet.getLastRow() < 2) return { records: [], next: null };
  const headers = headers_(register);
  verifyHeaders_(sheet, headers, register);
  if (cursor !== null && (!Number.isSafeInteger(cursor) || cursor < 2)) throw new Error('Invalid page.');
  const end = Math.min(cursor ?? sheet.getLastRow(), sheet.getLastRow());
  const begin = Math.max(2, end - 49);
  const records = sheet.getRange(begin, 1, end - begin + 1, Math.min(headers.length, sheet.getLastColumn())).getDisplayValues()
    .reverse().filter(row => row[0] && (operator.readScope === 'all' || row[2] === operator.userId))
    .map(row => recordFromRow_(register, row)).filter(record=>matchFacility(record.values.serviceFacility));
  return { records, next: begin > 2 ? begin - 1 : null };
}

// Search every register the signed-in reviewer may read, without returning other patients' rows.
function findPatientRecords(token, patientId, cursor, facility='') {
  const matchFacility=serviceFacilityFilter_(facility);
  if (typeof patientId !== 'string' || patientSearchPrefix(patientId) !== patientId) throw new Error('Invalid Patient ID.');
  if (cursor !== null && (!Number.isSafeInteger(cursor?.index) || cursor.index < 0 ||
      !Number.isSafeInteger(cursor.row) || cursor.row < 2)) throw new Error('Invalid page.');
  const operator = operator_(token, null, 'search');
  const books = clinicalBooks_(operator);
  const records = [];
  for (let index = cursor?.index ?? 0; index < schema.registers.length; index++) {
    const register = schema.registers[index];
    if(register.sensitive)continue;
    const rule = operator.permissions[register.tab];
    if (!rule || rule.read === 'none') continue;
    const sheet = registerBook_(books, register)?.getSheetByName(register.tab);
    if (!sheet) continue;
    const rows = patientRows_(sheet, register, patientId, true)
      .filter(row => index !== cursor?.index || row <= cursor.row).sort((a, b) => b - a);
    if (!rows.length) continue;
    const headers = headers_(register);
    verifyHeaders_(sheet, headers, register);
    for (const rowNumber of rows) {
      const row = sheet.getRange(rowNumber, 1, 1, Math.min(headers.length, sheet.getLastColumn())).getDisplayValues()[0];
      if (!row[0] || (rule.read === 'own' && row[2] !== operator.userId)) continue;
      const record=recordFromRow_(register,row);if(!matchFacility(record.values.serviceFacility))continue;
      if (records.length === 50) return { records, next: { index, row: rowNumber } };
      records.push(record);
    }
  }
  return { records, next: null };
}

