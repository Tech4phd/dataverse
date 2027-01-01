const byId = id => document.getElementById(id);
const appsScriptFrame = Boolean(window.google?.script?.run);
const registers = new Map(schema.registers.map(register => [register.tab, register]));
const iycfTabs = new Set(schema.registers.filter(register => register.department === 'iycf').map(register => register.tab));
if (!appsScriptFrame && new URLSearchParams(window.location.search).get('workspace') === 'iycf') {
  const url = new URL(window.location.href);
  url.searchParams.delete('workspace');
  history.replaceState(null, '', url);
}
let signInReady = appsScriptFrame;
let masterTrackerReady = null;
let campHierarchyReady = appsScriptFrame;
let separatedLocationsReady = appsScriptFrame;
let refugeeUpazilaReady = appsScriptFrame;
let communityIdentifiersReady = appsScriptFrame;
let holdingNumberReady = appsScriptFrame;
let syncClinicalIdentity = () => {};
let syncClinicalCamp = () => {};
let clinicalEntryReady = appsScriptFrame;
let cvdChartReady = appsScriptFrame;
let donorCoverageReady = appsScriptFrame;
let multiFacilityReady = appsScriptFrame;
let centralClinical = false;
let backendVersion = appsScriptFrame ? 3 : 0;
let backendUrl = deploymentUrl;
let iycfUrl = iycfDeploymentUrl;
let iycfSession = null;
let pendingIycfSession = null;

async function loadBackendUrl() {
  try {
    const config = window.dataverseBootConfig ? await window.dataverseBootConfig :
      await fetch('deployment.json',{cache:'no-store',signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null);
    if(!config)return;
    const { appsScriptUrl, iycfAppsScriptUrl, trainingAppsScriptUrl } = config;
    if (typeof trainingAppsScriptUrl === 'string' &&
        /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(trainingAppsScriptUrl)) {
      byId('training-preview-label').hidden = true;
    }
    if (typeof iycfAppsScriptUrl === 'string' &&
        /^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(iycfAppsScriptUrl)) {
      iycfUrl = iycfAppsScriptUrl;
    }
    if (typeof appsScriptUrl === 'string' &&
        /^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(appsScriptUrl)) {
      backendUrl = appsScriptUrl;
    }
  } catch {
    // Builds that omit deployment.json use their configured deployment URL.
  }
}

async function callBackend(action, ...args) {
  if (appsScriptFrame) {
    return new Promise((resolve, reject) => {
      const run = google.script.run.withSuccessHandler(resolve).withFailureHandler(reject);
      run[action](...args);
    });
  }
  return callDeployment(backendUrl, action, ...args);
}

async function callDeployment(url, action, ...args) {
  // A simple cross-origin request lets Apps Script redirect the response to ContentService.
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ action, args }),
    signal: AbortSignal.timeout((['clinicalBatch','clinicalQuality','chwReport','registerDashboard','masterTrackerDashboard','masterTrackerRecords','registerDashboardRecords','dashboardExportRecords','workflowStages'].includes(action)||action==='mhpssWorkspace'&&args[1]==='bulk') ? (['masterTrackerDashboard','registerDashboard'].includes(action)?210000:90000) : 30000)
  });
  if (!response.ok) throw new Error('Dataverse is unavailable.');
  const result = await response.json();
  if (result.ok !== true) throw new Error(result.error || 'Dataverse is unavailable.');
  return result.data;
}
async function getIycfSession(session) {
  if (session !== operator) throw new Error('Sign in again.');
  if (iycfSession?.expires > Date.now() + 5000) return iycfSession;
  if (pendingIycfSession) return pendingIycfSession;
  const opening = (async () => {
    const ticket = await callBackend('iycfAccessTicket', session.token);
    if (operator !== session) throw new Error('Sign in again.');
    const access = await callDeployment(iycfUrl, 'exchangeIycfTicket', ticket);
    if (!access?.token || access.expires <= Date.now()) throw new Error('IYCF-E access is unavailable.');
    if (operator !== session) {
      callDeployment(iycfUrl, 'logout', access.token).catch(() => {});
      throw new Error('Sign in again.');
    }
    iycfSession = access;
    return access;
  })();
  pendingIycfSession = opening;
  try {
    return await opening;
  } finally {
    if (pendingIycfSession === opening) pendingIycfSession = null;
  }
}

async function callRegisterBackend(tab, action, session, ...args) {
  if (session !== operator) throw new Error('Sign in again.');
  if (centralClinical || !iycfTabs.has(tab)) return callBackend(action, session.token, ...args);
  const access = await getIycfSession(session);
  if (session !== operator) throw new Error('Sign in again.');
  try {
    return await callDeployment(iycfUrl, action, access.token, ...args);
  } catch (error) {
    if (error.message !== 'Sign in again.' || operator !== session) throw error;
    if (iycfSession === access) iycfSession = null;
    const renewed = await getIycfSession(session);
    if (session !== operator) throw new Error('Sign in again.');
    return callDeployment(iycfUrl, action, renewed.token, ...args);
  }
}

const form = byId('record-form');
let operator = null;
let active;
let requestId;
let saving = false;
let submitted = false;
let dobMode = 'age';
let draftKey;
let draftKeyRestore=null;
let draftWrites = Promise.resolve();
let restoringDraft = false;
let patientSearch = '';
let searchTimer;
let patientPrefixEnabled = appsScriptFrame;
let patientWorkflowReady = appsScriptFrame;
let adminWorkflowReady = appsScriptFrame;
let scopedEditsReady = appsScriptFrame;
let editHistoryReady = appsScriptFrame;
let activeEdit = null;
let lastSubmission = null;
let linkedPatient = false;
let expiresTimer;
let recordsCursor;
let recordsRequest;
let currentSection = 'landing';
const touched = new Set();

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

const heroVideo = byId('hero-video');
const motionControl = byId('background-motion');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const mobileBackground = matchMedia('(max-width: 600px)');
let backgroundPaused = Boolean(navigator.connection?.saveData);
let backgroundReady = false;

function syncBackground() {
  if (motionPreference.matches) {
    heroVideo.pause();
    motionControl.hidden = true;
    return;
  }
  if (!backgroundReady || document.hidden || currentSection !== 'landing' || backgroundPaused || byId('training-dialog').open) {
    heroVideo.pause();
    return;
  }
  if (!heroVideo.children.length) {
    const base = mobileBackground.matches ? heroVideo.dataset.portrait : heroVideo.dataset.wide;
    for (const format of ['webm', 'mp4']) {
      const source = node('source');
      source.type = 'video/' + format;
      source.src = base + '.' + format + '?motion=90s';
      heroVideo.append(source);
    }
  }
  heroVideo.play().catch(() => {
    if (!heroVideo.error && !motionPreference.matches && currentSection === 'landing' && !backgroundPaused) {
      motionControl.hidden = false;
      motionControl.textContent = 'Play background';
    }
  });
}

heroVideo.addEventListener('playing', () => {
  heroVideo.setAttribute('data-playing', '');
  motionControl.hidden = false;
  motionControl.textContent = 'Pause background';
});
heroVideo.addEventListener('error', () => {
  heroVideo.removeAttribute('data-playing');
  motionControl.hidden = true;
});
motionControl.addEventListener('click', () => {
  backgroundReady=true;
  backgroundPaused = !heroVideo.paused;
  motionControl.textContent = backgroundPaused ? 'Play background' : 'Pause background';
  syncBackground();
});
motionPreference.addEventListener('change', syncBackground);
mobileBackground.addEventListener('change', () => {
  heroVideo.removeAttribute('data-playing');
  heroVideo.replaceChildren();
  heroVideo.load();
  syncBackground();
});
document.addEventListener('visibilitychange',syncBackground);
function startBackgroundWhenIdle(){
  if(backgroundReady)return;
  const start=()=>{backgroundReady=true;if(backgroundPaused&&!motionPreference.matches){motionControl.hidden=false;motionControl.textContent='Play background';}syncBackground();};
  if(window.requestIdleCallback)requestIdleCallback(start,{timeout:1800});
  else setTimeout(start,1000);
}
syncBackground();

const staffSessionKey = 'phd.dataverse.staff-session';
const navigationKey = 'phd.dataverse.navigation';
let furthestPage = 0;
let applyingHistory = false;
const navigationSessionKey='phd.dataverse.navigation-session';
let navigationSessionId;
let historyReplay=Promise.resolve(),historyReplayVersion=0;
let toolCloseSuppressed=0;
function currentNavigation(){const entry=history.state?.dataverse;return entry?.sessionId===navigationSessionId?entry:null;}
function beginNavigationSession(){
 navigationSessionId=crypto.randomUUID();
 try{sessionStorage.setItem(navigationSessionKey,navigationSessionId);sessionStorage.removeItem(navigationKey);}catch{}
 furthestPage=0;
 history.replaceState({...history.state,dataverse:{page:'landing',position:0,sessionId:navigationSessionId}},'');
}
function landingSnapshot(){
 return {clinical:byId('register-collection').open,staff:byId('staff-database').open,
   sections:Array.from(byId('cards').querySelectorAll('details[open]'),d=>d.dataset.sectionKey).filter(Boolean),scroll:window.scrollY};
}
function saveLandingSnapshot(){
 const entry=currentNavigation();
 if(!operator||applyingHistory||entry?.page!=='landing'||currentSection!=='landing')return;
 history.replaceState({...history.state,dataverse:{...entry,landingView:landingSnapshot()}},'');
}
function restoreLandingSnapshot(view){
 if(!view)return;
 byId('register-collection').open=Boolean(view.clinical)&&!byId('register-collection').hidden;
 byId('staff-database').open=Boolean(view.staff)&&!byId('staff-database').hidden;
 const opened=new Set(view.sections||[]);
 for(const d of byId('cards').querySelectorAll('details'))d.open=opened.has(d.dataset.sectionKey);
 requestAnimationFrame(()=>{if(currentNavigation()?.page==='landing'&&Number.isFinite(view.scroll))window.scrollTo(0,view.scroll);});
}
function externalNavigation(){
 saveLandingSnapshot();
 const entry=currentNavigation();
 if(!operator||!entry)return;
 history.replaceState({...history.state,dataverse:{...entry,externalForward:true}},'');
 updateNavigation();
}

function updateNavigation() {
  const entry=currentNavigation();
  const position = entry?.position ?? 0;
  byId('workspace-navigation').hidden = !operator;
  byId('history-back').disabled = position === 0;
  byId('history-forward').disabled = position >= furthestPage && !entry?.externalForward;
}

function rememberPage(page, tab, start) {
  if (!operator || applyingHistory) return;
  saveLandingSnapshot();
  const previous = currentNavigation();
  if (previous?.page === page && previous.tab === tab) return;
  const position = previous ? previous.position + 1 : 0;
  const entry = { dataverse: { page, tab, position, start, sessionId:navigationSessionId } };
  if (previous) history.pushState(entry, '');
  else history.replaceState(entry, '');
  furthestPage = position;
  try { sessionStorage.setItem(navigationKey, String(position)); } catch {}
  updateNavigation();
}

byId('history-back').addEventListener('click', () => { if (!saving) history.back(); });
byId('history-forward').addEventListener('click', () => { if (!saving) history.forward(); });
byId('staff-database').addEventListener('click', event => {
  if (!event.target.closest('.staff-database-links a') || event.defaultPrevented ||
      event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  externalNavigation();
});


function show(section) {
  if (saving) return;
  rememberPage(section, section === 'workspace' ? active?.tab : section==='master-dashboard'?masterDashboardTarget:undefined);
  if(currentSection==='master-dashboard'&&section!=='master-dashboard'&&typeof clearMasterDashboard==='function')clearMasterDashboard();
  if(currentSection==='mhpss-workspace'&&section!=='mhpss-workspace')clearMhpssWorkspace();
  currentSection=section;
  for (const id of ['landing', 'workspace', 'guide','mhpss-workspace','master-architecture','master-dashboard']) byId(id).hidden = id !== section;
  // The same history buttons move into the register toolbar, without changing
  // navigation state, listeners, focus behavior or access rules.
  const historyNav=byId('workspace-navigation');
  if(section==='workspace')byId('workspace-history-slot').append(historyNav);
  else if(historyNav.parentElement!==document.querySelector('.shell > main'))document.querySelector('.shell > main').prepend(historyNav);
  syncBackground();
  if (section === 'workspace') byId('form-title').focus();
  if (section === 'guide') {renderFormNumberIndex();byId('guide-title').focus();}
  if(section==='mhpss-workspace')byId('mhpss-title').focus();
}

const registerSections = [
  { title: 'OPD', description: 'Outpatient consultations, screening and follow-up care.', sections: [
    { title: 'General OPD', myEditRequests: true, description: 'General consultations, referrals and existing specialty registers.',
      registers: ['OPD', 'NCD', 'Referred In', 'Referred Out', 'PWD', 'Circumcision', 'Hep-C'] },
    { title: 'SRH-OPD', department: 'srh', myEditRequests: true, description: 'Sexual and reproductive health consultations and referrals.' },
    { title: 'EPI', department:'epi', myEditRequests:true, description: 'Routine immunization and vaccination follow-up.' },
    { title: 'IYCF-E', department: 'iycf', description: 'Infant and Young Child Feeding in Emergencies, including feeding counselling and support.' },
    { title: 'Rehabilitation', department:'rehab', myEditRequests:true, description: 'Functional assessment, therapy and rehabilitation follow-up.' }
  ] },
  { title: 'IPD', department: 'ipd', myEditRequests: true, description: 'Inpatient admission, referral, observation, ECG and discharge.' },
  { title: 'Emergency Unit', department: 'emergency', myEditRequests: true, description: 'Triage, urgent treatment and emergency referrals.' },
  { title: 'SCANU', department:'scanu', myEditRequests:true, description: 'Special Care Newborn Unit for newborn monitoring and care.' },
  { title: 'OT', department: 'ot', myEditRequests: true, description: 'Operation theatre procedures and perioperative care.' },
  { title: 'Maternity Department', department: 'maternity', myEditRequests: true, description: 'Antenatal care, labour, delivery and postnatal care.' },
  { title: 'MHPSS', mhpss:true, description: 'Mental health and psychosocial support, including counselling and referrals.' },
  { title: 'CHW', department:'chw', myEditRequests:true, description: 'Community health worker outreach, household visits and referrals.' },
  { title: 'Lab', department:'lab', myEditRequests:true, description: 'Laboratory test requests, specimen collection and results.' }
];

const desktopRegisterTree = matchMedia('(min-width: 900px)');

function connectRegisterTree(collection) {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const edges = document.createElementNS(svgNamespace, 'svg');
  edges.classList.add('register-tree-edges');
  edges.setAttribute('aria-hidden', 'true');
  collection.append(edges);

  const paths = new Map();
  let frame;
  function draw() {
    const origin = collection.getBoundingClientRect();
    const desktop = desktopRegisterTree.matches;
    const visible = new Set();
    function setPath(key, commands, order) {
      let path = paths.get(key);
      if (!path) {
        path = document.createElementNS(svgNamespace, 'path');
        path.setAttribute('pathLength', '1');
        path.style.setProperty('--branch-order', order);
        edges.append(path);
        paths.set(key, path);
      }
      path.setAttribute('d', commands);
      visible.add(key);
    }

    for (const section of [collection, ...collection.querySelectorAll('details[open]')]) {
      const summary = section.querySelector(':scope > summary');
      const children = section.querySelector(':scope > :is(.register-sections, .register-subsections, .cards)');
      if (!section.open || section.parentElement.closest('details:not([open])') || !children?.getClientRects().length) continue;
      const source = summary.getBoundingClientRect();
      const x1 = (desktop ? source.right : source.left + 8) - origin.left;
      const y1 = (desktop ? source.top + source.height / 2 : source.bottom) - origin.top;
      const targets = Array.from(children.children).filter(child => !child.hidden && child.getClientRects().length).map(child => {
        const target = child.matches('details') ? child.querySelector(':scope > summary') : child;
        const rect = target.getBoundingClientRect();
        return { child, x: rect.left - origin.left, y: rect.top + rect.height / 2 - origin.top };
      });
      if (!targets.length) continue;

      // All levels share the same open lane and rounded ribbon geometry.
      // The parent stem divides tangentially into a common upper/lower spine;
      // each child meets that spine with a rounded exit, never a square corner.
      const lane = desktop ? (x1 + Math.min(...targets.map(target => target.x))) / 2 : x1;
      for (const target of targets) {
        const dy = target.y - y1;
        target.direction = Math.abs(dy) < .5 ? 0 : Math.sign(dy);
        target.radius = Math.max(0, Math.min(desktop ? 16 : 11, target.x - lane, Math.abs(dy) / (desktop ? 2 : 1)));
        target.start = target.y - target.direction * target.radius;
      }
      const vertical = targets.filter(target => target.direction);
      const nearest = Math.min(...vertical.map(target => Math.abs(target.start - y1)));
      const bend = desktop && vertical.length ? Math.max(0, Math.min(16, lane - x1, nearest)) : 0;
      const junction = lane - bend;
      let spine = `M ${x1} ${y1} H ${junction}`;
      for (const direction of [-1, 1]) {
        const branches = vertical.filter(target => target.direction === direction);
        if (!branches.length) continue;
        const last = direction < 0 ? Math.min(...branches.map(target => target.start))
          : Math.max(...branches.map(target => target.start));
        spine += ` M ${junction} ${y1}`;
        if (bend) spine += ` Q ${lane} ${y1} ${lane} ${y1 + direction * bend}`;
        spine += ` V ${last}`;
      }
      setPath(summary, spine, 0);
      targets.forEach(({ child, x, y, start, radius, direction }, order) => {
        const commands = direction
          ? `M ${lane} ${start} Q ${lane} ${y} ${lane + radius} ${y} H ${x}`
          : `M ${junction} ${y1} H ${x}`;
        setPath(child, commands, order + 1);
      });
    }
    for (const [child, path] of paths) {
      if (visible.has(child)) continue;
      path.remove();
      paths.delete(child);
    }
  }

  function scheduleDraw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(scheduleDraw).observe(collection);
  // A permission-hidden child may not change the size of the root card.
  new MutationObserver(scheduleDraw).observe(collection,{subtree:true,attributes:true,attributeFilter:['hidden']});
  collection.addEventListener('toggle', scheduleDraw, true);
  desktopRegisterTree.addEventListener('change', scheduleDraw);
}

expandStaticDataverseLabels(document);
connectRegisterTree(byId('register-collection'));
connectRegisterTree(byId('staff-database'));
byId('register-collection').addEventListener('toggle',saveLandingSnapshot,true);
byId('staff-database').addEventListener('toggle',saveLandingSnapshot,true);

function renderRegisterSections(session) {
  function renderSection(section, order) {
    const details = node('details', '', 'register-section');
    details.style.setProperty('--branch-order', order);
    details.dataset.sectionKey=section.title;
    const summary = node('summary');
    summary.append(node('strong',expandDataverseAbbreviations(section.title)));
    if (section.description) summary.append(node('span', expandDataverseAbbreviations(section.description), 'register-section-description'));
    details.append(summary);
    if (section.sections) {
      const children = node('div', '', 'register-subsections');
      children.append(...section.sections.map(renderSection).filter(Boolean));
      if ((session.managedRole || session.role.startsWith('custom-')) && !children.childElementCount) return null;
      details.append(children);
      return details;
    }

    const cards = node('div', '', 'cards');
    if(section.mhpss&&mhpssAvailable(session)){const card=node('button','','card');card.type='button';card.append(node('strong',dataverseNumberedLabel('MHPSS','MHPSS Support Services and Participants Register')),node('span','Confidential participant records, follow-up, group sessions and aggregate reports','muted'));card.onclick=()=>{if(session===operator)openMhpssWorkspace();};cards.append(card);}
    const accessStatus = node('p', '', 'register-section-empty');
    accessStatus.setAttribute('role', 'status');
    accessStatus.hidden = true;
    const tabs = section.department ? schema.registers.filter(register => register.department === section.department)
      .map(register => register.tab) : section.registers || [];
    for (const tab of tabs) {
      const register = registers.get(tab);
      const permission = session.permissions[tab];
      if (!register || !permission || (!permission.write && permission.read === 'none')) continue;
      const card = node('button', '', 'card');
      card.type = 'button';
      const access = [permission.write && 'Entry', permission.read !== 'none' && 'Read'].filter(Boolean).join(' · ');
      card.append(node('span', (register.displayTab||register.tab) + ' · ' + access, 'code'), node('strong', dataverseRegisterTitle(register)),
        node('span', register.displayDescription||register.description, 'muted'));
      card.addEventListener('click', async () => {
        if (session !== operator) return;
        if (!centralClinical && iycfTabs.has(tab)) {
          card.disabled = true;
          accessStatus.hidden = false;
          accessStatus.textContent = 'Opening IYCF-E…';
          try {
            await getIycfSession(session);
            accessStatus.hidden = true;
          } catch (error) {
            if (session === operator && !handleExpired(error)) accessStatus.textContent =
              [
                'IYCF-E access is not configured.',
                'IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.',
                'The IYCF-E access ticket expired. Open the register again.',
                'IYCF-E could not start a session. Ask the administrator to check Apps Script Executions.'
              ].includes(error.message) ? error.message : 'IYCF-E could not connect. Try again.';
            return;
          } finally {
            card.disabled = false;
          }
          if (session !== operator) return;
        }
        if (active !== register || activeEdit) renderRegister(register);
        else {
          show('workspace');
          if (!permission.write) openRecords();
        }
      });
      card.style.setProperty('--branch-order', cards.childElementCount);
      cards.append(card);
    }
    if ((session.managedRole || session.role.startsWith('custom-')) && !cards.childElementCount) return null;
    if (section.myEditRequests && patientWorkflowReady && !(adminWorkflowReady && session.canManageRecords === true) &&
        tabs.some(tab => session.permissions[tab]?.write)) {
      const actions = node('div', '', 'actions register-section-empty');
      const button = node('button', 'My edit requests', 'button');
      button.type = 'button';
      button.addEventListener('click', () => {
        if (session === operator) showEditRequests(false, false, tabs);
      });
      actions.append(button);
      details.append(actions);
    }
    if (section.department === 'iycf' && cards.childElementCount) {
      const actions = node('div', '', 'actions register-section-empty');
      for (const [visible, review, label] of [
        [session.canReviewEdits === true && !(session.managedRole || session.role.startsWith('custom-')), true, 'Review IYCF-E edit requests'],
        [session.canManageRecords !== true && tabs.some(tab => session.permissions[tab]?.write), false, 'My IYCF-E edit requests']
      ]) {
        if (!visible) continue;
        const button = node('button', label, 'button');
        button.type = 'button';
        button.addEventListener('click', () => showEditRequests(review, true));
        actions.append(button);
      }
      if (actions.childElementCount) details.append(actions);
    }
    if(section.department==='chw'&&tabs.some(tab=>session.permissions[tab]?.read!=='none'&&session.permissions[tab]?.read)){const report=node('button','','card');report.type='button';report.append(node('strong','CHW indicator reports'),node('span','Donor reporting: unique people, issued referrals and verified follow-up','muted'));report.style.setProperty('--branch-order',cards.childElementCount);report.onclick=()=>{if(session===operator)openChwReport();};cards.append(report);}
    if (section.department === 'emergency' && cards.childElementCount) {
      const guide = node('button', '', 'card');
      guide.type = 'button';
      guide.append(node('strong', 'Emergency Unit Guideline'), node('span', 'Data entry and referral coding', 'muted'));
      guide.style.setProperty('--branch-order', cards.childElementCount);
      guide.onclick = () => byId('emergency-guide').showModal();
      cards.append(guide);
    }
    if (section.department === 'iycf') details.append(accessStatus);
    if (cards.childElementCount) details.append(cards);
    else summary.append(node('span', tabs.length ? 'No forms available to your account' : 'No forms yet', 'register-empty-label'));
    return details;
  }
  byId('cards').replaceChildren(...registerSections.map(renderSection).filter(Boolean));
  byId('register-collection').open = false;
}

function optionList(select, options, blank = true) {
  if (blank) select.add(new Option('Select…', ''));
  options.forEach(option => select.add(new Option(option.label, option.value)));
}

function searchOptions(field, select, options, addOption, isAvailable = () => true) {
  const section = node('div', '', 'option-search');
  const search = node('input');
  search.type = 'search';
  const searchLabels = {
    clinician:'Search clinicians', registrar:'Search registrars', medications:'Search medications',
    controlledChoices:'Search choices', disease:'Search diseases', ncd:'Search diseases',
    emergencyService:'Search services', labExtraTestNames:'Search tests', upazila:'Search upazila'
  };
  search.placeholder = searchLabels[field.options] || 'Search choices';
  search.setAttribute('aria-label', searchLabels[field.options] || 'Search ' + (field.displayLabel || field.label));
  search.autocomplete = 'off';
  const results = node('ul', '', 'option-results');
  results.id = field.id + '-matches';
  results.hidden = true;
  search.setAttribute('aria-controls', results.id);
  const status = node('small', '', 'option-search-status');
  status.setAttribute('role', 'status');

  function update() {
    const terms = search.value.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = terms.length ? options.filter(option => {
      const text = [option.label, option.value, option.legacyLabel].join(' ').normalize('NFKC').toLowerCase();
      return isAvailable(option.value) && terms.every(term => text.includes(term));
    }) : [];
    results.replaceChildren();
    results.hidden = !terms.length || !matches.length;
    status.textContent = terms.length ? (matches.length ? matches.length + (matches.length === 1 ? ' match' : ' matches') : 'No matches.') : '';
    if (results.hidden) return;
    for (const option of matches) {
      const item = node('li');
      const button = node('button', option.label);
      button.type = 'button';
      button.addEventListener('click', () => {
        if (addOption) {
          addOption(option.value);
          search.value = '';
          update();
          search.focus();
        } else {
          select.value = option.value;
          search.value = '';
          update();
          select.dispatchEvent(new Event('input', { bubbles: true }));
          select.focus();
        }
      });
      item.append(button);
      results.append(item);
    }
  }
  const clearSearch = () => {
    search.value = '';
    update();
  };
  search.addEventListener('input', update);
  select.addEventListener('change', clearSearch);
  section.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && search.value) {
      event.preventDefault();
      event.stopPropagation();
      clearSearch();
      search.focus();
    } else if (event.target === search && ['ArrowDown','Enter'].includes(event.key)) {
      event.preventDefault();
      (results.querySelector('button') || select).focus();
    } else if (event.target.matches('button') && ['ArrowDown','ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const row = event.target.parentElement;
      const next = event.key === 'ArrowDown' ? row.nextElementSibling : row.previousElementSibling;
      (next?.firstElementChild || (event.key === 'ArrowDown' ? select : search)).focus();
    }
  });
  section.append(search, status, results);
  return section;
}

const medicationOptions = medicationNames.map(name => ({ label: expandDataverseAbbreviations(name), value: name }));

function renderMedicationPicker(field, value, label) {
  const picker = node('div', '', 'medication-picker');
  const controlled=Array.isArray(field.multiChoices);
  const choiceOptions=controlled?field.multiChoices.map(value=>({value,label:expandDataverseAbbreviations(value)})):medicationOptions;
  const select = node('select');
  select.id = field.id + '-choices';
  const description = field.id + '-medication-hint error-' + field.id;
  select.setAttribute('aria-describedby', description);
  label.htmlFor = select.id;
  const selected = node('ul', '', 'medication-selected');
  selected.setAttribute('aria-label', controlled?'Selected choices':'Selected medications');
  const hint = node('small', controlled?'Select each documented item. Remove any incorrect choice before saving.':'Select only the items listed on the prescription. Leave blank if none were prescribed.', 'option-search-status');
  hint.id = field.id + '-medication-hint';
  const status = node('small');
  status.setAttribute('role', 'status');
  const selections = () => value.value.split(';').map(item => item.trim()).filter(Boolean);
  const available = item => !selections().some(selectedItem => selectedItem.toLowerCase() === item.toLowerCase());

  function setValue(next) {
    value.value = next;
    status.textContent = '';
    value.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function addMedication(item) {
    if (!item || !available(item)) return;
    const next = [value.value.trim().replace(/(?:;\s*)+$/, ''), item].filter(Boolean).join('; ');
    if (next.length <= value.maxLength) setValue(next);
    else status.textContent = 'This list is too long. Remove an item before adding another.';
  }

  const searchArea = searchOptions({ ...field, options: controlled?'controlledChoices':'medications' }, select, choiceOptions, addMedication, available);
  const search = searchArea.querySelector('input');
  search.setAttribute('aria-describedby', description);
  select.add(new Option(controlled?'Add a choice…':'Add a medication…', ''));
  optionList(select, choiceOptions, false);
  select.addEventListener('change', () => {
    addMedication(select.value);
    select.value = '';
    search.dispatchEvent(new Event('input'));
  });

  picker.append(hint, searchArea, select, selected, status, value);
  value.hidden = true;
  let renderedValue;
  value.updateMedicationPicker = error => {
    for (const control of [select, search]) control.setAttribute('aria-invalid', Boolean(error));
    if (renderedValue === value.value) return;
    renderedValue = value.value;
    const items = selections();
    selected.replaceChildren(...items.map((item, index) => {
      const row = node('li', '', 'medication-item');
      const remove = node('button', '×');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove ' + item);
      remove.addEventListener('click', () => {
        setValue(items.filter((_, itemIndex) => itemIndex !== index).join('; '));
        search.dispatchEvent(new Event('input'));
        search.focus();
      });
      row.append(node('span', item), remove);
      return row;
    }));
  };
  return picker;
}

function renderField(field, number) {
  const fieldBox = node('div', '', 'field' + (field.type === 'textarea' ? ' wide' : ''));
  const wrapper = node('div', '', 'field-body');
  const label = node('label');
  label.append(...(field.facilityExtension?[]:[node('span', String(number).padStart(2, '0') + '.', 'field-number')]),
    ' ' + (field.displayLabel || field.label) + (field.required ? ' *' : ''));
  label.htmlFor = field.id;
  fieldBox.append(label, wrapper);
  const select = field.type === 'select';
  const control = node(select ? 'select' : field.type === 'textarea' ? 'textarea' : 'input');
  control.id = control.name = field.id;
  if(control.tagName==='INPUT'||control.tagName==='TEXTAREA'){control.spellcheck=false;control.autocomplete='off';}
  control.required = Boolean(field.required && !(field.facilityExtension&&activeEdit&&!activeEdit.values?.serviceFacility));
  control.setAttribute('aria-describedby', 'error-' + field.id);
  if (select) {
    const options = schema.options[field.options];
    optionList(control, options);
    if (field.searchable) wrapper.append(searchOptions(field, control, options));
  }
  if (control.tagName === 'INPUT') {
    control.type = ['date', 'time', 'month'].includes(field.type) ? field.type : 'text';
    if (['age', 'number'].includes(field.type)) control.inputMode = 'decimal';
    control.maxLength = field.inputMode === 'numeric' ? 30 : 250;
    if (field.inputMode) control.inputMode = field.inputMode;
    if (field.fixed) {
      control.value = field.fixed;
      control.readOnly = true;
    }
    if (field.id==='reportingMonth') control.readOnly=true;
    if (field.type === 'serial') {
      control.readOnly = true;
      control.placeholder = 'Assigned on submission';
    }
    if (field.type === 'patientId') control.placeholder = active.sensitive?'Previous GBV receipt reference only; never ordinary Patient ID':'Enter an existing ID or leave blank for a new patient';
    if (field.type === 'calculated') {
      control.readOnly = true;
      control.placeholder = {
        labMonthlySerial: 'Assigned on successful server save',
        ageInMonthsAndDays: 'Enter date of birth and date of service',
        ageCategory: 'Calculated from age',
        femaleAgeBand: 'Calculated from age',
        childMuac: 'Calculated from child MUAC',
        maternalMuac: 'Calculated from maternal MUAC'
      }[field.calculation] || (field.id === 'c45' && active.tab === 'NCD' ?
        'Calculated from weight and height' : 'Calculated automatically');
    }
  }
  if (control.tagName === 'TEXTAREA') control.maxLength = 2000;
  if (field.placeholder) control.placeholder = field.placeholder;
  if (field.type === 'age') {
    const pair = node('div', '', 'age');
    const unit = node('select');
    unit.name = field.id + 'unit';
    unit.setAttribute('aria-label', 'Age unit');
    const units=allowedAgeUnits(field).map(value=>({value,label:value[0].toUpperCase()+value.slice(1)}));
    optionList(unit,units,false);
    pair.append(control, unit);
    wrapper.append(pair);
  } else {
    wrapper.append(field.medicationPicker||field.multiChoices ? renderMedicationPicker(field, control, label) : control);
  }
  if (field.id === 'childWhz') {
    const row = node('div', '', 'whz-result');
    const score = node('output', '—', 'whz-score');
    score.id = 'child-whz-score';
    score.setAttribute('aria-label', 'WHZ score');
    const measurement = node('select');
    measurement.id = 'child-whz-measurement';
    measurement.setAttribute('aria-label', 'How the child was measured');
    measurement.add(new Option('Select measurement position…', ''));
    measurement.add(new Option('Lying down (length)', 'length'));
    measurement.add(new Option('Standing (height)', 'height'));
    measurement.addEventListener('change', () => {
      if (saving || submitted || restoringDraft) return;
      refresh();
      persistDraft(readForm());
    });
    const hint = node('small');
    hint.id = 'child-whz-note';
    hint.setAttribute('aria-live', 'polite');
    control.setAttribute('aria-describedby', 'child-whz-note error-childWhz');
    row.append(control, score);
    wrapper.append(row, measurement, hint);
  }
  const writingTopic = field.multiChoices?null:clinicalWritingTopic(field, active);
  if (writingTopic) addWritingAssist(control, writingTopic, wrapper);
  const error = node('small');
  error.id = 'error-' + field.id;
  if (field.id === 'dob') {
    const hint = node('small');
    hint.id = 'dob-hint';
    wrapper.append(hint);
  }
  if(field.id==='cvdMethod'){
    const hint=node('small','Select the assessment method. WHO percentages are calculated, not entered.');
    hint.id='cvd-chart-note';hint.setAttribute('aria-live','polite');wrapper.append(hint);
  }
  if(field.id==='expectedDelivery'){
    const hint=node('small','Enter the clinically recorded EDD. Completed weeks alone can only estimate a due-date range.');
    hint.id='pregnancy-timing-note';hint.setAttribute('aria-live','polite');wrapper.append(hint);
  }
  if (field.calculation === 'ageInMonthsAndDays') {
    const hint = node('small', 'Completed months and remaining days from the actual date of birth to the date of service.');
    hint.id = 'exact-age-hint';
    control.setAttribute('aria-describedby', hint.id);
    wrapper.append(hint);
  }
  if (field.hint) {
    const hint = node('small', field.hint, 'muted');
    hint.id = 'hint-' + field.id;
    control.setAttribute('aria-describedby', [hint.id,control.getAttribute('aria-describedby')].filter(Boolean).join(' '));
    wrapper.append(hint);
  }
  wrapper.append(error);
  return fieldBox;
}

const draftPrefix = 'phd-draft-v1:';
const encoder = new TextEncoder();
const dhakaDateFormatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Dhaka'});
const pendingFormDrafts=new Map();let draftDrainQueued=false;

function bytesToText(bytes) {
  return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
}

function textToBytes(value) {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

// The password-derived key remains non-extractable in the live document.
// For same-tab navigation, seal its bytes using the existing high-entropy
// session token. Only the authenticated, expiring session can unseal it.
// No password or unwrapped key is stored in localStorage/sessionStorage.
const draftUnlockSessionKey='phd.dataverse.draft-unlock-v1';
function sessionWrapBinding(session){return encoder.encode(JSON.stringify(['phd-draft-unlock-v1',session.userId,session.expires]));}
async function sessionWrapKey(session){
  if(!/^[A-Za-z0-9_-]{43}$/.test(session?.token||'')||!(session.expires>Date.now()))throw Error('Invalid draft session');
  const material=await crypto.subtle.digest('SHA-256',encoder.encode('phd-draft-wrap-v1\0'+session.token));
  return crypto.subtle.importKey('raw',material,{name:'AES-GCM'},false,['encrypt','decrypt']);
}
async function restoreSessionDraftKey(session){
  try{
    const sealed=JSON.parse(sessionStorage.getItem(draftUnlockSessionKey)||'null');
    if(!sealed||sealed.userId!==session.userId||sealed.expires!==session.expires||session.expires<=Date.now())return null;
    const raw=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:textToBytes(sealed.iv),additionalData:sessionWrapBinding(session)},await sessionWrapKey(session),textToBytes(sealed.ciphertext)));
    try{return await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);}finally{raw.fill(0);}
  }catch{return null;}
}
async function unlockDrafts(userId,password,session) {
  const storageKey=draftPrefix+'salt:'+userId;
  let salt=localStorage.getItem(storageKey);
  if(!salt){salt=bytesToText(crypto.getRandomValues(new Uint8Array(16)));localStorage.setItem(storageKey,salt);}
  const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
  const raw=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:textToBytes(salt),iterations:600000,hash:'SHA-256'},material,256));
  try{
    const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
    try{
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:sessionWrapBinding(session)},await sessionWrapKey(session),raw);
      sessionStorage.setItem(draftUnlockSessionKey,JSON.stringify({userId,expires:session.expires,iv:bytesToText(iv),ciphertext:bytesToText(new Uint8Array(cipher))}));
    }catch{/* Storage restrictions still permit in-document encrypted drafts. */}
    return key;
  }finally{raw.fill(0);}
}

function draftLocation() {
  return draftPrefix + operator.userId + ':' + active.tab + (activeEdit ? ':edit:' + activeEdit.id : '');
}

function persistDraft(data) {
  if (!draftKey || !operator || submitted || restoringDraft) return;
  const key = draftKey;
  const location = draftLocation();
  const payload = JSON.stringify({ data, requestId, dobMode, linkedPatient, editRevision: activeEdit?.revision ?? '',
    whzMeasurement: byId('child-whz-measurement')?.value });
  // Coalesce superseded keystroke snapshots, not the last draft. Restore and
  // delete still wait for the ordered encryption/write queue.
  pendingFormDrafts.set(location,{key,payload});
  if(draftDrainQueued)return;
  draftDrainQueued=true;
  draftWrites=draftWrites.catch(()=>{}).then(async()=>{
    try{
      while(pendingFormDrafts.size){
        const [target,job]=pendingFormDrafts.entries().next().value;
        pendingFormDrafts.delete(target);
        try{
          const iv=crypto.getRandomValues(new Uint8Array(12));
          const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(target)},job.key,encoder.encode(job.payload));
          localStorage.setItem(target,JSON.stringify({iv:bytesToText(iv),data:bytesToText(new Uint8Array(encrypted))}));
        }catch{if(operator&&active&&draftLocation()===target)byId('draft-status').textContent='Draft could not be saved in this browser.';}
      }
    }finally{draftDrainQueued=false;}
  });
}

function removeDraft(location) {
  draftWrites = draftWrites.then(() => localStorage.removeItem(location)).catch(() => {});
  return draftWrites;
}

async function restoreDraft() {
  if (!draftKey) return;
  const location = draftLocation();
  const session = operator;
  const marker = requestId;
  restoringDraft = true;
  try {
    await draftWrites;
    if (session !== operator || marker !== requestId) return;
    const raw = localStorage.getItem(location);
    if (!raw) return;
    const saved = JSON.parse(raw);
    const bytes = await crypto.subtle.decrypt({
      name: 'AES-GCM', iv: textToBytes(saved.iv), additionalData: encoder.encode(location)
    }, draftKey, textToBytes(saved.data));
    if (session !== operator || marker !== requestId) return;
    const draft = JSON.parse(new TextDecoder().decode(bytes));
    if (activeEdit && (draft.editRevision ?? '') !== (activeEdit.revision ?? '')) {
      byId('draft-status').textContent = 'The record changed since this draft. The latest values are shown.';
      return;
    }
    for (const [name, value] of Object.entries(draft.data)) {
      const control = form.elements.namedItem(name);
      if (!control || control.readOnly || typeof value !== 'string') continue;
      const field = fieldsFor(active).find(item => item.id === name);
      const legacyResponse = { '1 Yes': 'Yes', '0 No': 'No', Smoking: 'Yes', Smokeless: 'Yes' };
      control.value = ['binary', 'tobacco'].includes(field?.options) &&
        Object.hasOwn(legacyResponse, value) ? legacyResponse[value] : value;
    }
    const measurement = byId('child-whz-measurement');
    if (measurement && ['length', 'height'].includes(draft.whzMeasurement)) measurement.value = draft.whzMeasurement;
    requestId = draft.requestId;
    linkedPatient = draft.linkedPatient === true && patientIdValid(byId('patientId').value);
    if (linkedPatient) byId('patientId').readOnly = true;
    dobMode = draft.dobMode === 'reported' ? 'reported' : 'age';
    byId('draft-status').textContent = 'Draft restored from this browser.';
  } catch {
    if (session === operator && marker === requestId) byId('draft-status').textContent = 'This browser draft could not be restored.';
  } finally {
    restoringDraft = false;
  }
}

async function renderRegister(register, restore = true, edit = null) {
  const openingSession=operator;
  if(draftKeyRestore)await draftKeyRestore;
  if(openingSession!==operator)return;
  const permission = operator?.permissions[register.tab];
  if (saving || restoringDraft || !permission || (!permission.write && permission.read === 'none')) return;
  active = register;
  activeEdit = edit;
  renderEntryTools(register,permission,edit);
  linkedPatient = false;
  requestId = crypto.randomUUID();
  submitted = false;
  dobMode = 'age';
  byId('save').hidden = !edit;
  byId('save').disabled = !edit || backendVersion < 3;
  byId('draft-status').textContent = draftKey ? 'Drafts are saved in this browser.' : 'Browser draft storage is unavailable.';
  touched.clear();
  byId('form-title').textContent = dataverseRegisterTitle(register);
  const master=masterServiceContext(register);
  byId('form-description').textContent = (register.displayDescription||register.description)+' · '+master.tracker+' · '+master.category;
  byId('workspace').dataset.masterTracker=master.tracker;
  byId('workspace').dataset.masterService=master.service;
  byId('mode').textContent = (edit?.direct ? 'Administrator edit · ' : edit ? 'Approved edit · ' : 'Staff workspace · ') + (operator.loginId||operator.userId);
  byId('save').textContent = edit?.direct ? 'Save changes' : 'Submit approved edit';
  byId('clear').textContent = edit ? 'Cancel edit' : 'Clear Form';
  byId('patient-lookup').hidden = register.sensitive || !patientWorkflowReady || !permission.write || Boolean(edit);
  byId('patient-lookup-form').reset();
  byId('lookup-results').replaceChildren();
  byId('lookup-status').textContent = '';
  byId('entry-layout').hidden = !permission.write;
  byId('open-records').hidden = permission.read === 'none';
  if(typeof updateRegisterDashboardButton==='function')updateRegisterDashboardButton(register,permission,edit);
  byId('records-list').replaceChildren();
  byId('records-status').textContent = '';
  byId('patient-search').disabled=Boolean(register.sensitive);
  byId('patient-search').value='';
  byId('load-records').disabled = false;
  byId('load-records').textContent = 'Load records';
  recordsCursor = null;
  recordsRequest = null;
  byId('save-status').textContent = backendVersion < 3 ? 'Draft entry is available. The updated server is required to submit.' : '';
  if (!permission.write) {
    byId('form-fields').replaceChildren();
    show('workspace');
    openRecords();
    return;
  }
  let fieldNumber = 0;
  byId('form-fields').replaceChildren(...[...register.groups.filter(g=>g.facilityExtension),...register.groups.filter(g=>!g.facilityExtension)].map(group => {
    const panel = node('fieldset', '', 'panel');
    panel.append(node('legend', group.displayTitle||group.title));
    const grid = node('div', '', 'fields');
    grid.append(...group.fields.map(field => renderField(field, field.facilityExtension?0:++fieldNumber)));
    panel.append(grid);
    return panel;
  }));
  const locationFields = fieldsFor(register).filter(field => field.campLocation);
  syncClinicalCamp = () => {};
  for (const field of fieldsFor(register).filter(field => field.locationExtension)) {
    const available = separatedLocationsReady && (field.id !== 'refugeeUpazila' || refugeeUpazilaReady);
    byId(field.id).disabled = !available;
    byId(field.id).closest('.field').hidden = !available;
  }
  if (register.clinicalLocation && separatedLocationsReady) {
    syncClinicalCamp = mountClinicalLocation(register.clinicalLocation);
  } else if (locationFields.length && locationFields.every(field => !field.locationExtension)) {
    const locations = Object.fromEntries(locationFields.map(field => [field.campLocation, byId(field.id)]));
    const communityId = locationFields.find(field => field.campLocation === 'camp').communityField;
    const useCamp = () => campHierarchyReady && (communityId ? byId(communityId).value === 'RC' : mode.value === 'camp');
    const mode = node('select');
    if (!communityId && campHierarchyReady) {
      mode.setAttribute('aria-label', 'Address type');
      mode.add(new Option('Camp address', 'camp'));
      mode.add(new Option('Village or other address', 'other'));
      locations.camp.closest('.field').prepend(mode);
      mode.addEventListener('change', () => {
        for (const input of Object.values(locations)) input.value = '';
        syncClinicalCamp();
        locations.camp.dispatchEvent(new Event('input', {bubbles:true}));
      });
    }
    const sync = mountCampPicker(locations, useCamp,
      input => input.dispatchEvent(new Event('input', {bubbles:true})));
    syncClinicalCamp = () => {
      sync();
      for (const input of [locations.block, byId('campSubBlock')].filter(Boolean)) {
        input.closest('.field').hidden = !useCamp();
        input.disabled = !useCamp();
      }
    };
    if (communityId) byId(communityId).addEventListener('change', () => {
      for (const input of Object.values(locations)) input.value = '';
      syncClinicalCamp();
      locations.camp.dispatchEvent(new Event('input', {bubbles:true}));
    });
  }
  syncClinicalIdentity = () => {};
  for (const field of fieldsFor(register).filter(field => field.identityExtension)) {
    const available = communityIdentifiersReady && (field.id !== register.clinicalIdentity.holding || holdingNumberReady);
    byId(field.id).disabled = !available;
    byId(field.id).closest('.field').hidden = !available;
  }
  if (communityIdentifiersReady && register.clinicalIdentity && register.clinicalLocation) {
    syncClinicalIdentity = mountClinicalIdentity(register.clinicalIdentity, byId(register.clinicalLocation.community));
  }
  const methods = byId('lookup-method');
  methods.replaceChildren(new Option(expandDataverseAbbreviations('Unique Patient ID'), 'patientId'));
  methods.add(new Option(expandDataverseAbbreviations(communityIdentifiersReady ? 'ProGres ID' : 'Progress ID / NID / Birth Registration Number'),
    communityIdentifiersReady ? 'refugeeProgress' : 'progress'));
  methods.add(new Option(expandDataverseAbbreviations('FCN'), 'fcn'));
  if(register.department==='epi')methods.add(new Option(expandDataverseAbbreviations('EPI registration number'),'epiRegistration'));
  if (communityIdentifiersReady) {
    methods.add(new Option(expandDataverseAbbreviations('NID number'), 'nid'));
    methods.add(new Option('Birth registration number', 'birthRegistration'));
  }
  const session = operator;
  if (edit) {
    for (const field of fieldsFor(register)) {
      const control = byId(field.id);
      const value = edit.values[field.id];
      if (!value || field.fixed || field.type === 'calculated') continue;
      if (field.type === 'age') {
        const match = String(value).match(/^(\d+) (years|months|days)$/);
        if (match) {
          control.value = match[1];
          form.elements.namedItem(field.id + 'unit').value = match[2];
        }
      } else control.value = value;
    }
    byId('patientId').readOnly = true;
    if (edit.values.dobSource === 'Reported' && edit.values.dob) dobMode = 'reported';
  }
  if (edit && !edit.direct) {
    const approved = new Set(edit.approvedFields || []);
    for (const field of fieldsFor(register)) {
      const control = byId(field.id);
      const wrapper = control.closest('.field');
      wrapper.inert = !approved.has(field.id);
      wrapper.classList.toggle('edit-locked', wrapper.inert);
      if (wrapper.inert) {
        control.required = false;
        wrapper.querySelector('label')?.append(' (Locked)');
      }
    }
  }
  if (restore || edit) await restoreDraft();
  if (session !== operator) return;
  refresh();
  show('workspace');
}

function mountClinicalIdentity(identity, community) {
  const inputs = Object.fromEntries(Object.entries(identity).filter(([key]) => key !== 'holding' || holdingNumberReady)
    .map(([key, id]) => [key, byId(id)]));
  const {progress, fcn, holding, hostType, nid, birthRegistration} = inputs;
  const section = node('section', '', 'clinical-location wide');
  const heading = node('h3', 'Patient identification', 'clinical-location-heading');
  const fields = node('div', '', 'fields');
  const previous = node('p', '', 'muted');
  section.append(heading, fields, previous);
  const communityField = community.closest('.field');
  const context = communityField.closest('.clinical-context');
  if (context) context.append(section);
  else communityField.after(section);
  for (const input of Object.values(inputs)) fields.append(input.closest('.field'));
  for (const [control, name] of [[progress, 'ProGres ID'], [fcn, 'FCN']]) {
    control.closest('.field').querySelector('label').lastChild.textContent = ' ' + expandDataverseAbbreviations(name);
  }

  let lastCommunity = community.value;
  hostType.addEventListener('input', () => {
    nid.value = '';
    birthRegistration.value = '';
  });
  community.addEventListener('input', () => {
    if (community.value === lastCommunity) return;
    for (const input of Object.values(inputs)) input.value = '';
    previous.textContent = '';
  });
  return () => {
    lastCommunity = community.value;
    const refugee = lastCommunity === 'RC', host = lastCommunity === 'HC';
    const hostNumber = hostType.value === 'NID' ? nid : hostType.value === 'Birth registration' ? birthRegistration : null;
    const visible = refugee ? [progress, fcn] : host ? [hostType, hostNumber, holding].filter(Boolean) : [];
    for (const input of Object.values(inputs)) {
      input.disabled = !visible.includes(input);
      input.closest('.field').hidden = input.disabled;
    }
    const legacy = !refugee && [progress.value, fcn.value].filter(Boolean).join(' · ');
    previous.textContent = legacy ? 'Previous record identifier (type unconfirmed) · ' + legacy : '';
    previous.hidden = !legacy;
    section.hidden = !visible.length && !legacy;
  };
}

function mountClinicalLocation(location) {
  const community = byId(location.community);
  for (const option of community.options) {
    if (option.value === 'RC') option.text = 'RC (Rohingya Community)';
    if (option.value === 'HC') option.text = 'HC (Host Community)';
  }
  const refugee = {...location.refugee}, host = location.host;
  if (!refugeeUpazilaReady) delete refugee.upazila;
  const addressIds = [...new Set([...Object.values(refugee), ...Object.values(host)])];
  const addressControls = addressIds.map(byId);
  const wrappers = Object.fromEntries(addressIds.map(id => [id, byId(id).closest('.field')]));
  const originalLabels = Object.fromEntries(addressIds.map(id => [id, wrappers[id].querySelector('label').lastChild.textContent]));
  const group = node('section', '', 'clinical-location wide');
  const heading = node('h3', '', 'clinical-location-heading');
  const grid = node('div', '', 'fields');
  const inactive = node('div');
  inactive.hidden = true;
  group.append(heading, grid, inactive);
  const communityField = community.closest('.field');
  const context = node('div', '', 'clinical-context');
  communityField.before(context);
  context.append(communityField, group);
  const rcLabels = {upazila:'Upazila',camp:'Camp',block:'Block',subblock:'Sub-block',household:'Household number'};
  const hcLabels = {upazila:'Upazila',union:'Union / Municipality',ward:'Ward',village:'Village / Para'};
  const notify = input => input.dispatchEvent(new Event('input', {bubbles:true}));
  const syncCamp = mountCampPicker(Object.fromEntries(
    ['upazila','camp','block','subblock'].filter(level => refugee[level]).map(level => [level, byId(refugee[level])])
  ), () => community.value === 'RC', notify, true);

  const upazila = byId(host.upazila);
  const hostMenu = node('div', '', 'camp-picker');
  const hostSelect = node('select');
  hostSelect.setAttribute('aria-label', 'Upazila options');
  hostSelect.add(new Option('Select upazila', ''));
  const options = ['Ukhiya','Teknaf','Other'].map(value => ({label:value,value}));
  optionList(hostSelect, options, false);
  const otherHint = node('small', 'Format: enter the official upazila name, for example Ukhiya.', 'option-search-status');
  hostMenu.append(searchOptions({id:'host-upazila',label:'upazila',options:'upazila'}, hostSelect, options, value => {
    hostSelect.value = value;
    hostSelect.dispatchEvent(new Event('change'));
  }), hostSelect, otherHint);
  upazila.before(hostMenu);
  const syncHost = mountHostLocationPicker(Object.fromEntries(Object.entries(host).map(([key,id]) => [key, byId(id)])),
    () => community.value === 'HC', notify, true);
  let otherUpazila = false;
  let currentCommunity;

  hostSelect.addEventListener('change', () => {
    otherUpazila = hostSelect.value === 'Other';
    upazila.value = otherUpazila ? '' : hostSelect.value;
    notify(upazila);
    if (otherUpazila) upazila.focus();
  });

  community.addEventListener('input', () => {
    if (currentCommunity === community.value) return;
    for (const control of addressControls) control.value = '';
    if (location.address) byId(location.address).value = '';
    otherUpazila = false;
  });

  return () => {
    if (!community.value) {
      const legacy = byId(refugee.camp).value;
      if (campLocations.some(([name]) => campKey(name) === campKey(legacy))) community.value = 'RC';
      else if (['ukhiya','ukhia','teknaf'].includes(campKey(upazila.value))) community.value = 'HC';
    }
    const mode = community.value;
    const legacyCamp = byId(refugee.camp).value;
    if (mode === 'HC' && !upazila.value && ['ukhia','ukhiya','teknaf'].includes(campKey(legacyCamp))) {
      upazila.value = legacyCamp;
    }
    if (mode === 'RC' && location.legacySubBlock && !byId(refugee.subblock).value) {
      byId(refugee.subblock).value = byId(location.legacySubBlock).value;
    }
    if (currentCommunity !== mode) {
      currentCommunity = mode;
      const mapping = mode === 'RC' ? refugee : mode === 'HC' ? host : null;
      const labels = mode === 'RC' ? rcLabels : hcLabels;
      const ordered = mapping ? Object.values(mapping) : addressIds.filter(id => Boolean(byId(id).value));
      const active = new Set(ordered);
      heading.textContent = mode === 'RC' ? 'Refugee camp location' : mode === 'HC' ? 'Host community location' : 'Previous location';
      group.hidden = !ordered.length;
      const fieldLabels = Object.fromEntries(Object.entries(mapping || {}).map(([key,id]) => [id, labels[key]]));
      for (const id of addressIds) {
        byId(id).disabled = !active.has(id);
        byId(id).hidden = false;
        wrappers[id].hidden = !active.has(id);
        wrappers[id].querySelector('label').lastChild.textContent = fieldLabels[id] ? ' ' + fieldLabels[id] : originalLabels[id];
      }
      grid.append(...ordered.map(id => wrappers[id]));
      inactive.append(...addressIds.filter(id => !active.has(id)).map(id => wrappers[id]));
    } else if (!mode) {
      const previous = addressIds.filter(id => Boolean(byId(id).value));
      group.hidden = !previous.length;
      for (const id of previous) { byId(id).disabled = false; wrappers[id].hidden = false; }
      if (previous.some(id => wrappers[id].parentElement !== grid)) grid.append(...previous.map(id => wrappers[id]));
    }
    if (location.address) {
      const address = byId(location.address);
      address.closest('.field').hidden = !address.value;
      if (address.value) address.closest('.field').querySelector('label').lastChild.textContent = ' Previous address';
    }
    syncCamp();
    syncHost();
    const isHost = mode === 'HC';
    hostMenu.hidden = !isHost;
    hostSelect.disabled = !isHost;
    const key = campKey(upazila.value);
    const known = key === 'ukhia' || key === 'ukhiya' ? 'Ukhiya' : key === 'teknaf' ? 'Teknaf' : '';
    hostSelect.value = otherUpazila || (upazila.value && !known) ? 'Other' : known;
    const manual = isHost && hostSelect.value === 'Other';
    otherHint.hidden = !manual;
    if (isHost) upazila.hidden = !manual;
  };
}

function readForm() {
  const data = Object.fromEntries(new FormData(form));
  // Old servers must never receive a WHO result without the supporting new fields.
  if(!cvdChartReady&&!data.cvdMethod)for(const field of fieldsFor(active))if(field.cvdExtension)delete data[field.id];
  delete data.c1;
  delete data.reportingMonth; // Always derived from date of service.
  const whz = byId('childWhz');
  if (whz && clinicalEntryReady && !activeEdit) data.measurementPosition = byId('child-whz-measurement').value;
  if (whz?.dataset.whzAuto === 'true') data.childWhz = whz.value;
  for (const field of fieldsFor(active)) if (field.fixed) delete data[field.id];
  if (dobMode === 'age') delete data.dob;
  return { ...data, dobMode };
}

function displayErrors(errors, all) {
  for (const field of fieldsFor(active)) {
    const error = all || touched.has(field.id) ? errors[field.id] : '';
    byId('error-' + field.id).textContent = error || '';
    const control = byId(field.id);
    control.setAttribute('aria-invalid', Boolean(error));
    control.updateMedicationPicker?.(error);
  }
}

function updateChildWhz(result, data) {
  const control = byId('childWhz');
  if (!control) return false;
  const measurement = byId('child-whz-measurement');
  const scoreOutput = byId('child-whz-score');
  const note = byId('child-whz-note');
  const { values, errors } = result;
  const canEdit = !activeEdit || activeEdit.direct || activeEdit.approvedFields.includes('childWhz');
  let score = null;
  let message = 'Enter age, sex, weight and length or height, then select measurement position and oedema status.';
  if (!canEdit) {
    message = 'WHZ status is locked for this edit.';
  } else if (['+', '++', '+++'].includes(values.oedema)) {
    message = 'Automatic WHZ is unavailable when oedema is recorded.';
  } else if (measurement.value && values.oedema === 'No' &&
      !['c4', 'c5', 'c2', 'dob', 'childWeight', 'childHeight'].some(id => errors[id])) {
    const age = Number(String(values.c4 || '').split(' ')[0] || NaN);
    score = childWhz(values.childWeight, values.childHeight, values.c5, age, measurement.value);
    message = score === null ? 'Check that age, sex and measurements are within the WHO reference range.' :
      Math.abs(score) > 5 ? 'WHO plausibility flag. Check the measurements before selecting a status.' :
      score > 3 ? 'Obesity range. The register records this under Overweight.' : 'Status selected from the WHO Z-score.';
  }
  const auto = score !== null && Math.abs(score) <= 5;
  if (auto) control.value = childWhzStatus(score);
  else if (control.dataset.whzAuto === 'true') control.value = '';
  control.dataset.whzAuto = String(auto);
  control.disabled = auto;
  scoreOutput.value = score === null ? '—' : 'Z ' + score.toFixed(2);
  if (note.textContent !== message) note.textContent = message;
  if (data.childWhz === control.value) return false;
  data.childWhz = control.value;
  return true;
}

function refresh(all = false) {
  syncClinicalCamp();
  syncClinicalIdentity();
  const cvdMethod=byId('cvdMethod'), cvdMode=cvdMethod?.value||'', cvdAuto=whoRiskMode(cvdMode);
  if(cvdMethod){
    const choice=byId('cvdChoice');
    if(choice&&cvdAuto)choice.value=cvdMode.endsWith(' non-lab')||cvdMode.endsWith(' both')?'Yes':'Not Applicable';
    if(choice&&cvdMode==='Not assessed')choice.value='Not Applicable';
    if(choice)choice.disabled=cvdAuto||cvdMode==='Not assessed';
    for(const field of fieldsFor(active).filter(f=>f.cvdExtension&&f.id!=='cvdMethod')){
      const control=byId(field.id);
      const applicable=cvdAuto&&(!['cvdDiabetes','cvdCholesterol'].includes(field.id)||!cvdMode.endsWith(' non-lab'))&&(!['cvdWeightKg','cvdHeightCm'].includes(field.id)||!cvdMode.endsWith(' lab'));
      control.closest('.field').hidden=!applicable;control.disabled=!applicable;
    }
  }
  const today = dhakaDateFormatter.format(new Date());
  for (const field of fieldsFor(active)) {
    if (!field.when) continue;
    const control = byId(field.id);
    const parent=byId(field.when);
    control.disabled = parent.disabled||!matchesConditional(field,parent.value);
    if(control.disabled&&field.whenContains)control.value='';
    control.closest('.field').hidden = control.disabled;
  }
  if (['OPD', 'NCD'].includes(active.tab)) {
    const disability = byId('c14');
    disability.disabled = byId('c13').value !== 'Yes';
    disability.closest('.field').hidden = disability.disabled;
  }
  const gestation=byId('pregnancyWeeks'), edd=byId('expectedDelivery');
  if(gestation?.dataset.eddAuto==='true'&&!edd?.value)gestation.value='';
  if(active.srh){
    const birth=byId('srhBirthOutcome')?.value,method=byId('srhDateMethod')?.value;
    const weeks=byId('srhGestationWeeks');
    if(weeks?.dataset.srhAuto==='true'&&!['Recorded LMP','Recorded clinical EDD'].includes(method))weeks.value='';
    for(const field of fieldsFor(active)){
      if(!/^srhBaby2/.test(field.id)&&field.id!=='srhGestationWeeks')continue;
      const control=byId(field.id);if(!control)continue;
      const visible=srhActiveField(active,field,{srhBirthOutcome:birth,srhDateMethod:method})&&(!field.when||matchesConditional(field,byId(field.when).value));
      control.disabled=!visible;control.closest('.field').hidden=!visible;
    }
  }
  const dateOfService=byId(active.serviceDateField)?.value;
  if(active.department==='epi'){const d=byId('epiRegistrationDate');if(d)d.max=validDate(dateOfService)&&dateOfService<=today?dateOfService:today;}
  if(active.srh){
    for(const id of ['srhLmp','srhDeliveryDate','srhGIncidentDate']){
      const field=byId(id);if(field)field.max=validDate(dateOfService)&&dateOfService<=today?dateOfService:today;
    }
    for(const id of ['srhFollowupDate','srhFollowupPlan','srhNextDate','srhExitDate']){
      const field=byId(id);if(field)field.min=validDate(dateOfService)?dateOfService:'';
    }
    const end=byId('srhOtEndDate'),start=byId('srhOtStartDate')?.value;if(end)end.min=validDate(start)?start:'';
  }
  for(const id of ['ipdExitDate','ipdObservationOutDate']){
    const field=byId(id);if(field)field.min=validDate(dateOfService)?dateOfService:'';
  }
  const data = readForm();
  const evaluate = () => {
    if (activeEdit) return checkRecord(active,data,today);
    const checked = entryCheck(active,data,today,false);
    if (!clinicalEntryReady && checked.visit.kind==='follow' && !checked.values.patientId) {
      checked.errors.patientId='Link the earlier visit using Patient Lookup.';
    }
    return checked;
  };
  let result = evaluate();
  const sexField = fieldsFor(active).find(field => field.options === 'sex');
  const sex = sexField?byId(sexField.id):null;
  const ageValue = result.errors[active.ageField] || result.errors.dob
    ? '' : String(result.values[active.ageField] || '').split(' ')[0];
  const options = sexOptions(ageValue, data[active.ageField + 'unit'],validDate(data[active.serviceDateField])?data[active.serviceDateField]:today);
  if (sex?.tagName === 'SELECT') {
    const available = Array.from(sex.options).slice(1).map(option => option.value).join();
    if (available !== options.map(option => option.value).join()) {
      const selected = sex.value;
      sex.replaceChildren();
      optionList(sex, options);
      if (options.some(option => option.value === selected)) sex.value = selected;
      else if (selected) {
        data[sexField.id] = '';
        result = evaluate();
        touched.add(sexField.id);
      }
    }
    sex.disabled = !options.length;
  }
  if (updateChildWhz(result, data)) result = evaluate();
  if(cvdMethod){
    const risk=whoRiskAssessment(active,result.values,result.errors);
    for(const f of fieldsFor(active).filter(f=>f.cvdOutput)){
      const control=byId(f.id);
      if(cvdAuto||cvdMode==='Not assessed')control.value=result.values[f.id]??'';
      else if(control.dataset.cvdAuto==='true')control.value='';
      control.readOnly=cvdMode!=='Recorded clinical assessment';
      control.dataset.cvdAuto=String(cvdAuto);
    }
    const scoreText=risk&&!Object.keys(risk.issues).length?Object.entries(risk.scores).map(([id,score])=>(id==='c27'||risk.lab&&!risk.nonlab?'Lab':'Non-lab')+': '+score+'%').join(' · '):'';
    byId('cvd-chart-note').textContent=!cvdChartReady?'The updated Apps Script must be deployed before submitting WHO chart inputs.':risk?(scoreText?'WHO South Asia 2019 estimated 10-year risk: '+scoreText+(risk.nonlab&&risk.bmi?' · BMI '+risk.bmi.toFixed(1):''):Object.values(risk.issues).join(' ')):'Select WHO chart for automatic calculation or record an existing clinician assessment.';
  }

  if (gestation && edd) {
    const date=data[active.serviceDateField], validService=validDate(date)&&!result.errors[active.serviceDateField];
    const timing=pregnancyTiming(date,edd.value,gestation.value);
    const canEdit=!activeEdit||activeEdit.direct||activeEdit.approvedFields.includes('pregnancyWeeks');
    const auto=Boolean(validService&&edd.value&&timing&&!timing.invalid&&!result.errors.expectedDelivery);
    if(canEdit){
      if(auto)gestation.value=result.values.pregnancyWeeks;
      else if(gestation.dataset.eddAuto==='true')gestation.value='';
      gestation.readOnly=auto;gestation.dataset.eddAuto=String(auto);
    }
    byId('pregnancy-timing-note').textContent=!validService?'Enter date of service to calculate gestation.':auto?
      'Gestational age from recorded EDD: '+timing.weeks+' weeks '+timing.days+' days.':
      timing?.invalid?'Verify the recorded due date and service date.':
      !edd.value&&timing?'Approximate EDD range from completed weeks: '+timing.earliest+' to '+timing.latest+'. Enter the clinically recorded EDD if available.':
      'Enter the clinically recorded EDD. Completed weeks alone can only estimate a due-date range.';
  }
  if(byId('reportingMonth'))byId('reportingMonth').value=result.values.reportingMonth??'';
  const srhWeeks=byId('srhGestationWeeks');
  if(srhWeeks){const auto=['Recorded LMP','Recorded clinical EDD'].includes(byId('srhDateMethod')?.value);
    if(auto)srhWeeks.value=result.errors.srhDateMethod?'':result.values.srhGestationWeeks??'';
    srhWeeks.readOnly=auto;srhWeeks.dataset.srhAuto=String(auto);
  }

  for (const field of fieldsFor(active).filter(field => field.calculation)) {
    const control = byId(field.id);
    control.value = field.id==='labMonthlySerial'&&activeEdit?activeEdit.values?.labMonthlySerial??'':field.calculation==='serviceFacilityMirror'&&activeEdit&&!result.values.serviceFacility?activeEdit.values?.[field.id]??'':result.values[field.id] ?? '';
    if (field.calculation === 'ageInMonthsAndDays') {
      const serviceDate = data[active.serviceDateField];
      control.placeholder = !validDate(serviceDate) || result.errors[active.serviceDateField] ?
        'Enter a valid date of service' :
        result.errors.dob ? 'Check the date of birth' :
        'Enter the actual date of birth to calculate exact age';
    }
  }
  if (activeEdit && !activeEdit.direct) {
    const approved = new Set(activeEdit.approvedFields);
    for (const field of Object.keys(result.errors)) {
      if (!approved.has(field)) delete result.errors[field];
    }
  }
  if (activeEdit?.direct && !activeEdit.values.patientId) delete result.errors.patientId;
  if(activeEdit?.values.serviceFacility&&!data.serviceFacility&&(!activeEdit.direct&&activeEdit.approvedFields.includes('serviceFacility')||activeEdit.direct))result.errors.serviceFacility='A recorded service facility cannot be cleared.';
  const required=fieldsFor(active).filter(field=>{
    const control=byId(field.id);
    return (field.required||(field.when&&!field.whenValue))&&control&&!control.disabled&&!control.closest('.field').hidden&&
      (!activeEdit||activeEdit.direct||activeEdit.approvedFields.includes(field.id));
  });
  const completed=required.filter(field=>result.values[field.id]!==''&&result.values[field.id]!=null&&!result.errors[field.id]).length;
  const count = Object.keys(result.errors).length;
  byId('progress').textContent = completed + ' of ' + required.length + ' required fields complete';
  byId('quality-status').textContent = count ? count + ' field' + (count === 1 ? ' needs' : 's need') + ' attention.' : 'Required checks passed.';
  byId('warnings').replaceChildren(...result.warnings.map(warning => node('li', warning)));
  const age = byId(active.ageField);
  age.readOnly = dobMode === 'reported';
  if (age.readOnly) age.value = String(result.values[active.ageField] ?? '').split(' ')[0];
  if (byId('dob')&&dobMode === 'age') byId('dob').value = result.values.dob || '';
  if(byId('dob-hint'))byId('dob-hint').textContent = result.values.dobSource === 'Estimated from age' ?
    'Estimated from entered age. Replace it with the actual date if known.' : '';
  if (active.tab === 'NCD') byId('c45').value = result.values.c45 ?? '';
  displayErrors(result.errors, all);
  return result;
}

form.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.defaultPrevented || event.isComposing ||
      event.altKey || event.ctrlKey || event.metaKey) return;

  const field = event.target;
  if (!field.matches('input, select, textarea')) return;
  if (field.tagName === 'SELECT' && CSS.supports('selector(:open)') && field.matches(':open')) return;
  if (event.shiftKey && field.matches('textarea')) return;
  event.preventDefault();
  if (event.shiftKey || event.repeat) return;

  const fields = Array.from(form.querySelectorAll('input, select, textarea'))
    .filter(control => !control.matches(':disabled, [readonly], [type="hidden"]') && control.getClientRects().length);
  const index = fields.indexOf(field);
  if (index >= 0) (fields[index + 1] ?? byId(activeEdit ? 'save' : 'save-next')).focus();
});

form.addEventListener('input', event => {
  if (saving || submitted || restoringDraft) return;
  const name = event.target.name;
  if (!name) return;
  if (name === 'dob') dobMode = event.target.value ? 'reported' : 'age';
  touched.add(name.replace(/unit$/, ''));
  byId('save-status').textContent = backendVersion < 3 ? 'Draft entry is available. The updated server is required to submit.' : '';
  refresh();
  persistDraft(readForm());
});

byId('clear').addEventListener('click', async () => {
  if (saving || restoringDraft || !operator || !active) return;
  if (activeEdit) {
    const location = draftLocation();
    if (!submitted && !window.confirm('Discard changes and close this edit?')) return;
    await removeDraft(location);
    if (operator) {
      active = null;
      activeEdit = null;
      goToRegisters();
    }
    return;
  }
  if (!submitted && Object.entries(readForm()).some(([name, value]) => name !== 'dobMode' && !name.endsWith('unit') && value) &&
      !window.confirm('Clear the current form and its saved draft?')) return;
  const register = active;
  const session = operator;
  await removeDraft(draftLocation());
  if (session === operator && register === active) renderRegister(register, false);
});

function clearClinicalSaveFeedback() {
  for (const id of ['next-receipt','save-error-banner']) {
    byId(id).hidden=true;
    byId(id).replaceChildren();
  }
}

function showClinicalSaveError(message, uncertain=false, nextMessage='Correct the issue and try again. Your form has not been cleared.') {
  clearClinicalSaveFeedback();
  const banner=byId('save-error-banner');
  banner.dataset.uncertain=String(uncertain);
  const heading=uncertain?'⚠ Save not confirmed':'✕ Record not saved';
  banner.hidden=false;
  banner.replaceChildren(
    node('strong',heading,'save-error-heading'),
    node('span',message,'save-error-detail'),
    node('span',nextMessage,'save-error-next')
  );
  banner.scrollIntoView({block:'nearest'});
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (saving || submitted || restoringDraft || backendVersion < 3 || !byId('bulk-panel').hidden) return;
  if(!multiFacilityReady||active.department==='iycf'&&!centralClinical){showClinicalSaveError('Deploy the updated central Apps Script before saving multi-facility records.');return;}
  if(!cvdChartReady&&byId('cvdMethod')?.value){showClinicalSaveError('Deploy the updated Apps Script before submitting WHO chart inputs.');return;}
  if((!donorCoverageReady||active.department==='iycf'&&!centralClinical)&&fieldsFor(active).some(f=>f.donorExtension&&byId(f.id)?.value&&!byId(f.id)?.disabled)){
    showClinicalSaveError('Deploy the updated Apps Script before submitting the new donor-reporting fields.');return;
  }
  const result = refresh(true);
  const firstError = Object.keys(result.errors)[0];
  if (firstError) {
    showClinicalSaveError('Please correct the highlighted required or invalid fields before submitting.');
    (byId(firstError + '-choices') ?? byId(firstError))?.focus({preventScroll:true});
    return;
  }
  if (!operator?.permissions[active.tab]?.write) {
    showClinicalSaveError('You do not have permission to save to this register.',false,'Contact your administrator. Your form has not been cleared.');
    return;
  }
  const session = operator;
  const data = readForm();
  // All new entries now use the single Save & Next flow, including keyboard submit.
  const next = !activeEdit;
  if (!activeEdit && result.warnings.length && !confirm(result.warnings.join('\n')+'\nHave you checked these values against the original record?')) return;
  const location = draftLocation();
  // Never show the previous patient's confirmation while another save is pending.
  clearClinicalSaveFeedback();
  persistDraft(data);
  saving = true;
  form.querySelectorAll('fieldset, button').forEach(control => control.disabled = true);
  byId('save-status').textContent = 'Saving…';
  const complete = () => {
    saving = false;
    form.querySelectorAll('fieldset, button').forEach(control => control.disabled = false);
    byId('save').disabled = !activeEdit || backendVersion < 3;
    byId('save-next').disabled = Boolean(activeEdit) || backendVersion < 3;
  };
  const editing = activeEdit;
  const scope = new Set(editing?.approvedFields || []);
  if (scope.has(active.ageField)) scope.add(active.ageField + 'unit');
  if (scope.has('dob')) {
    scope.add('dobMode');
    if (!Object.hasOwn(data, 'dob')) data.dob = '';
  }
  const patch = editing && !editing.direct ? Object.fromEntries(Object.entries(data).filter(([key]) => scope.has(key))) : data;
  let start=performance.now();
  const send = (distinct=false) => {
    start=performance.now();
    return callBackend('saveRecord',session.token,active.tab,data,requestId,{confirm:!!result.warnings.length,distinct});
  };
  const save = editing ? callRegisterBackend(active.tab, 'saveApprovedEdit', session, editing.id, patch, editing.revision ?? '') :
    !clinicalEntryReady ? callRegisterBackend(active.tab, 'saveRecord', session, active.tab, data, requestId) :
      send().then(response=>{
        if (session===operator && response.state==='duplicate' &&
            confirm('Possible duplicate for this patient and date. Confirm that this is a separate visit?')) return send(true);
        return response;
      });
  save.then(async response => {
    if (operator !== session) return;
    complete();
    if (response.errors) {
      displayErrors(response.errors, true);
      const message=[...Object.values(response.errors),...(response.warnings || [])].join(' ') || 'The server rejected this entry.';
      byId('save-status').textContent = message;
      showClinicalSaveError(message);
      byId(Object.keys(response.errors)[0])?.focus({preventScroll:true});
      return;
    }
    if (response.error) {
      byId('save-status').textContent = response.error;
      showClinicalSaveError(response.error);
      return;
    }
    if (response.ok !== true || (!editing && !response.patientId) || !response.serial) throw new Error('Unconfirmed submission.');
    submitted = true;
    if (!editing) recordSaveTime(performance.now()-start);
    removeDraft(location);
    byId('c1').value = response.serial;
    byId('patientId').value = response.patientId;
    form.querySelectorAll('fieldset').forEach(fieldset => fieldset.disabled = true);
    byId('save-next').disabled = byId('save').disabled = true;
    lastSubmission = { tab: active.tab, receipt: response.id };
    if (next) {
      const elapsed=((performance.now()-start)/1000).toFixed(1);
      const register=active;
      await renderRegister(register,false);
      if (operator!==session || register!==active) return;
      // Only carry shift-level details. Never copy a patient's address, ID, or clinical answers.
      for (const f of fieldsFor(register)) {
        if ((f.options==='registrar' || f.id==='serviceFacility') && !f.fixed && data[f.id]) byId(f.id).value=data[f.id];
      }
      refresh();
      const receipt=byId('next-receipt');
      receipt.hidden=false;
      receipt.replaceChildren(
        node('strong','✓ Record saved successfully','saved-heading'),
        node('span','Previous patient record confirmed by the server. You can enter the next patient.','saved-next-note'),
        node('span','Patient ID: '+response.patientId+' · Serial: '+response.serial+(response.monthlySerial?' · Monthly serial: '+response.monthlySerial:'')+' · Saved in '+elapsed+' s','saved-detail'),
        node('span','Receipt ID: '+response.id,'saved-detail'),
        ...(response.masterSync==='pending'||response.masterSync==='not-configured'?[node('span','Source saved. Master tracker sync pending; administrator can reconcile.','saved-detail')]:[])
      );
      byId(register.serviceDateField)?.focus({preventScroll:true});
      receipt.scrollIntoView({block:'nearest'});
      return;
    }
    byId('save-status').textContent = 'Changes saved.';
    byId('clear').textContent = 'Close edit';
    byId('submission-title').textContent = 'Changes saved';
    byId('submission-next').textContent = response.masterSync==='pending'||response.masterSync==='not-configured'?'Source changes saved. Master tracker synchronization pending.':'Close the edit to return to the registers.';
    byId('submission-id').textContent = response.patientId || 'Unassigned';
    byId('submission-serial').textContent = response.serial;
    byId('submission-receipt').textContent = response.id;
    byId('submission-dialog').showModal();
  }).catch(error => {
    if (operator !== session) return;
    complete();
    if (!handleExpired(error)) {
      byId('save-status').textContent = error.message+' Saving could not be confirmed. Retry with this form to keep the same receipt.';
      showClinicalSaveError('The server did not confirm this save.',true,'Do not create a new entry or clear the form. Retry this same form to check the receipt and avoid a duplicate.');
    }
  });
});

function openLanding(event) {
  event?.preventDefault();
  show('landing');
}

let beforeGuide = 'landing';
function openGuide(event) {
  event.preventDefault();
  if (saving || operator?.role === 'hr') return;
  beforeGuide = currentSection;
  show('guide');
}

byId('home').addEventListener('click', openLanding);
function goToRegisters(event) {
  openLanding(event);
  byId('registers').scrollIntoView();
}
byId('register-link').addEventListener('click', goToRegisters);
byId('guide-link').addEventListener('click', openGuide);
function backToPrevious(fallback) {
  if (saving) return;
  if (operator && history.state?.dataverse?.position > 0) history.back();
  else fallback();
}
byId('guide-back').addEventListener('click', () => backToPrevious(() => show(beforeGuide)));
byId('back').addEventListener('click', () => backToPrevious(goToRegisters));

function handleExpired(error) {
  if (!String(error?.message).includes('Sign in again.')) return false;
  endSession('Your session ended. Sign in again.');
  return true;
}

const trainingDialog = byId('training-dialog');
let trainingFrame = byId('training-frame');
const trainingLink = byId('training-database-link');
const trainingOrigin = new URL(trainingLink.href).origin;

let trainingActions = [];

const trainingScreens = ['home', 'dashboard', 'invitations', 'setup'];

function sendTrainingNavigation() {
  const entry = history.state?.dataverse;
  if (!trainingDialog.open || entry?.page !== 'training') return;
  if (entry.tab !== 'dashboard') delete trainingDialog.dataset.dashboardToolbar;
  trainingFrame.contentWindow.postMessage({
    channel: 'phd-training-navigation',
    screen: entry.tab || 'home',
    compactToolbar: true,
    canBack: entry.position > 0,
    canForward: entry.position < furthestPage
  }, trainingOrigin);
}

function staffToolAvailable(session, tool) {
  if (Array.isArray(session?.tools)) return session.tools.includes(tool);
  return Boolean(session && (session.canManageRecords || tool==='staff' ||
    (session.role==='hr' && ['staffEdit','forms'].includes(tool))));
}

function canOpenStaffWorkspace(formCreator) {
  return staffToolAvailable(operator, formCreator?'forms':'training');
}

function openTrainingWorkspace(formCreator) {
  if (!canOpenStaffWorkspace(formCreator)) return;
  const url = formCreator
    ? new URL('https://tech4phd.github.io/dataverse/forms/?workspace=admin')
    : new URL(trainingLink.href);
  if (!formCreator) {
    url.searchParams.set('gateway', '1');
    url.searchParams.set('navigation', '2');
    url.searchParams.set('toolbar', '1');
  }
  if (formCreator && !operator.canManageRecords) url.searchParams.set('legacyImport', '0');
  trainingActions = formCreator
    ? ['listCustomForms', 'publishCustomForm', 'renewCustomForm', 'getCustomFormEditor', 'updateCustomForm', 'customFormDashboard', 'importCustomForms']
    : ['workspace', 'createInvitation', 'createTraining', 'review'];
  if (formCreator && !operator.canManageRecords) trainingActions = trainingActions.filter(action => action !== 'importCustomForms');
  delete trainingDialog.dataset.dashboardToolbar;
  const title = formCreator ? 'Form Creator' : 'PHD Training Database';
  byId('training-dialog-title').textContent = title;
  trainingFrame.title = title;
  rememberPage(formCreator?'forms':'training',formCreator?undefined:'home',(currentNavigation()?.position??0)+1);
  if (trainingFrame.getAttribute('src') !== url.href) {
    const nextFrame = trainingFrame.cloneNode(false);
    nextFrame.src = url.href;
    trainingFrame.replaceWith(nextFrame);
    trainingFrame = nextFrame;
  }
  if (!trainingDialog.open) trainingDialog.showModal();
  syncBackground();sendTrainingNavigation();
}

trainingLink.addEventListener('click', event => {
  if (!canOpenStaffWorkspace(false)) return;
  event.preventDefault();
  openTrainingWorkspace(false);
});
byId('open-form-creator').addEventListener('click', () => openTrainingWorkspace(true));

trainingDialog.addEventListener('close', () => {
  syncBackground();
  if(toolCloseSuppressed){toolCloseSuppressed--;return;}
  if (!operator || trainingDialog.open) return;
  const entry = history.state?.dataverse;
  if (entry?.page === 'training' || entry?.page === 'forms') {
    if (entry.position > 0) history.go((entry.start ?? entry.position) - entry.position - 1);
    else goToRegisters();
  }
});

async function restorePage(entry) {
  const revision=++historyReplayVersion,session=operator;
  const run=async()=>{
    if(!session||session!==operator||revision!==historyReplayVersion)return;
    applyingHistory=true;
    try{
      while((saving||restoringDraft)&&session===operator&&revision===historyReplayVersion)await new Promise(resolve=>setTimeout(resolve,40));
      if(session!==operator||revision!==historyReplayVersion)return;
      if(!entry||entry.sessionId!==navigationSessionId){
        entry={page:'landing',position:0,sessionId:navigationSessionId};
        history.replaceState({...history.state,dataverse:entry},'');
      }
      if(entry.page==='training'||entry.page==='forms'){
        if(!canOpenStaffWorkspace(entry.page==='forms')){goToRegisters();return;}
        openTrainingWorkspace(entry.page==='forms');return;
      }
      if(trainingDialog.open){toolCloseSuppressed++;trainingDialog.close();}
      if(entry.page==='mhpss-workspace'){if(mhpssAvailable(operator))await openMhpssWorkspace();else goToRegisters();}else if(entry.page==='workspace'){
        const register=registers.get(entry.tab),permission=operator.permissions[entry.tab];
        if(!register||!permission||(!permission.write&&permission.read==='none')){goToRegisters();return;}
        if(!centralClinical&&iycfTabs.has(register.tab))await getIycfSession(operator);
        if(session!==operator||revision!==historyReplayVersion)return;
        if(active!==register||activeEdit)await renderRegister(register);
        else show('workspace');
      }else if(entry.page==='master-architecture'&&canOpenMasterArchitecture(operator))openMasterArchitecture();
      else if(entry.page==='master-dashboard'&&canOpenMasterDashboard(entry.tab,operator))openMasterDashboard(entry.tab);
      else if(entry.page==='guide'&&operator.role!=='hr')show('guide');
      else{show('landing');restoreLandingSnapshot(entry.landingView);}
    }catch(error){if(session===operator&&revision===historyReplayVersion&&!handleExpired(error))goToRegisters();}
    finally{applyingHistory=false;updateNavigation();}
  };
  historyReplay=historyReplay.catch(()=>{}).then(run);
  return historyReplay;
}

window.addEventListener('popstate', event => {
  if(typeof closeChwReport==='function')closeChwReport();
  if(typeof closeRegisterDashboard==='function')closeRegisterDashboard();
  if(typeof closeDataWorkflow==='function')closeDataWorkflow();
  if (!operator) return;
  for (const id of ['record-dialog', 'submission-dialog', 'emergency-guide', 'edits-dialog', 'account-creator', 'account-dashboard', 'live-audit-dialog', 'role-creator', 'my-profile', 'sheet-connector']) byId(id).close();
  restorePage(event.state?.dataverse);
});
window.addEventListener('message', async event => {
  const request = event.data;
  const forms = history.state?.dataverse?.page === 'forms';
  if (event.origin !== trainingOrigin || event.source !== trainingFrame.contentWindow || !trainingDialog.open ||
      !canOpenStaffWorkspace(forms)) return;
  if (request?.channel === 'phd-training-navigation') {
    const entry = history.state?.dataverse;
    if (entry?.page !== 'training') return;
    if (entry.tab === 'dashboard' && request.close === true) {
      trainingDialog.close();
      return;
    }
    if (entry.tab === 'dashboard' && request.toolbarReady === true) {
      trainingDialog.dataset.dashboardToolbar = 'ready';
      return;
    }
    if (trainingScreens.includes(request.screen)) rememberPage('training', request.screen, entry.start);
    else if (request.direction === -1 && entry.position > 0) history.back();
    else if (request.direction === 1 && entry.position < furthestPage) history.forward();
    sendTrainingNavigation();
    return;
  }
  const channel = forms ? 'phd-forms' : 'phd-training';
  if (request?.channel !== channel+'-request' || typeof request.id !== 'string' ||
      !trainingActions.includes(request.action) || !Array.isArray(request.args)) return;
  const session = operator;
  let result;
  try {
    const data = await callBackend(forms?'formsAdmin':'trainingGateway',session.token,request.action,request.args);
    result = forms ? {ok:true,data} : data;
  } catch (error) {
    if (session === operator && handleExpired(error)) return;
    result = {ok:false,retryable:!forms||error.message==='Dataverse is unavailable.'||error.name==='TimeoutError',
      error:forms?error.message:'Dataverse could not confirm the workspace response. Try again.'};
  }
  if (session === operator && trainingDialog.open && event.source === trainingFrame.contentWindow) {
    event.source.postMessage({ channel: channel+'-response', id: request.id, result }, trainingOrigin);
  }
});

function endSession(message) {
  if(typeof clearMasterDashboard==='function')clearMasterDashboard();
  if(typeof masterDashboardPreferences!=='undefined')masterDashboardPreferences.clear();
  if(typeof clearMasterArchitecture==='function')clearMasterArchitecture();
  byId('master-tracker-architecture').hidden=true;
  if(typeof closeChwReport==='function')closeChwReport();
  if(typeof closeRegisterDashboard==='function')closeRegisterDashboard();
  if(typeof closeDataWorkflow==='function')closeDataWorkflow();
  if(typeof cancelAdminVerification==='function')cancelAdminVerification();
  const token = operator?.token;
  const iycfToken = iycfSession?.token;
  operator = null;
  clearMhpssWorkspace();
  try {
    sessionStorage.removeItem(staffSessionKey);
    sessionStorage.removeItem(navigationKey);
    sessionStorage.removeItem(navigationSessionKey);
    sessionStorage.removeItem(draftUnlockSessionKey);
    sessionStorage.removeItem('phd.dataverse.staff-navigation');
    sessionStorage.removeItem(photoSessionKey);
    sessionStorage.removeItem('phd.photo-active-session');
  } catch {}
  history.replaceState(null, '');
  navigationSessionId=undefined;historyReplayVersion++;
  furthestPage = 0;
  updateNavigation();
  iycfSession = null;
  pendingIycfSession = null;
  if (iycfToken) callDeployment(iycfUrl, 'logout', iycfToken).catch(() => {});
  draftKey = null;draftKeyRestore=null;
  active = null;
  activeEdit = null;
  lastSubmission = null;
  clearBatchView();
  clearClinicalQuality();
  if(typeof donorCoverageDialog!=='undefined'&&donorCoverageDialog?.open)donorCoverageDialog.close();
  saveSamples.length=0;
  lastBatchTiming='';
  byId('entry-timing-summary').textContent='';
  byId('entry-timing').hidden=true;
  clearClinicalSaveFeedback();
  byId('edits-dialog').close();
  byId('edit-requests-list').replaceChildren();
  byId('edit-request-form').reset();
  byId('patient-lookup-form').reset();
  byId('lookup-results').replaceChildren();
  byId('lookup-status').textContent = '';
  byId('register-collection').open = false;
  byId('review-edits').hidden = true;
  byId('photo-admin').hidden = true;
  trainingDialog.close();
  const blankFrame = trainingFrame.cloneNode(false);
  blankFrame.removeAttribute('src');
  trainingFrame.replaceWith(blankFrame);
  trainingFrame = blankFrame;
  trainingActions = [];
  byId('open-sheet-connector').hidden = true;
  byId('open-account-creator').hidden = true;
  byId('open-account-dashboard').hidden = true;
  byId('account-dashboard').close();
  byId('open-live-audit').hidden=true;
  byId('live-audit-dialog').close();
  byId('account-creator').close();
  byId('role-creator').close();
  byId('open-role-creator').hidden=true;
  clearMyProfile();
  byId('sheet-connector').close();
  byId('staff-tree').hidden = true;
  byId('staff-database').hidden = true;
  byId('register-collection').hidden = false;
  byId('guide-link').hidden = false;
  byId('staff-enrol-link').hidden = true;
  trainingLink.hidden = true;
  byId('form-creator-launcher').hidden = true;
  byId('staff-database').open = false;
  byId('photo-admin-status').hidden = true;
  saving = false;
  clearTimeout(expiresTimer);
  byId('record-dialog').close();
  byId('submission-dialog').close();
  for (const id of ['submission-id', 'submission-serial', 'submission-receipt']) byId(id).textContent = '';
  byId('form-fields').replaceChildren();
  byId('records-list').replaceChildren();
  byId('cards').replaceChildren();
  byId('registers').hidden = true;
  byId('register-link').hidden = true;
  byId('logout').hidden = true;
  byId('login-form').hidden = false;
  byId('login-status').textContent = message;
  show('landing');
  byId('user-id').focus();
  if (token) callBackend('logout', token).catch(() => {});
}

byId('logout').addEventListener('click', () => endSession('You are signed out.'));
if (signInReady) {
  // The embedded Apps Script UI must discover the same cutover flag as Pages.
  signInReady = false;
  callBackend('clinicalRoutingStatus').then(status => {
    centralClinical = status?.centralClinical === true;
    signInReady = true;
    if(!restoreStaffSession())byId('login-form').hidden=false;
    startBackgroundWhenIdle();
  }).catch(() => {
    byId('login-status').textContent = 'Clinical sign-in is unavailable. Reload to retry.';
  });
}
else {
  byId('login-status').textContent = byId('landing').hasAttribute('data-restoring')?'Restoring your workspace…':'Connecting to staff sign-in…';
  loadBackendUrl().then(() => {
    if (!backendUrl) throw new Error('Backend URL required.');
    return Promise.resolve(window.dataverseBootStatus).then(result=>{if(result?.url===backendUrl){if(result.error)throw Error(result.error);return result.data;}return callBackend('status');});
  }).then(status => {
    if (![2, 3].includes(status?.version)) throw new Error('Backend update required.');
    backendVersion = status.version;
    masterTrackerReady = typeof status.masterTrackers === 'boolean' ? status.masterTrackers : null;
    clinicalEntryReady = status.clinicalEntry === true;
    cvdChartReady = status.cvdChart2019 === true;
    donorCoverageReady = status.donorCoverage === true;
    multiFacilityReady = status.multiFacility === true;
    centralClinical = status.centralClinical === true;
    campHierarchyReady = status.campHierarchy === true;
    separatedLocationsReady = status.separatedClinicalLocations === true;
    refugeeUpazilaReady = status.refugeeUpazila === true;
    communityIdentifiersReady = status.communityIdentifiers === true;
    holdingNumberReady = status.hostHoldingNumber === true;
    patientPrefixEnabled = status.patientPrefixSearch === true;
    patientWorkflowReady = status.patientWorkflow === true;
    adminWorkflowReady = status.adminWorkflow === true;
    scopedEditsReady = status.scopedRecordEdits === true;
    editHistoryReady = status.recordEditHistory === true;
    signInReady = true;
    if(!restoreStaffSession()){byId('landing').removeAttribute('data-restoring');byId('login-form').hidden=false;byId('login-status').textContent='';}
    startBackgroundWhenIdle();
  }).catch(() => {
    byId('login-status').textContent = backendUrl
      ? 'Clinical sign-in is unavailable. You can open the clinical staff portal.'
      : 'Clinical sign-in will open after the PHD administrator connects Apps Script.';
    byId('login-redirect').hidden = !backendUrl;
    if(!byId('landing').hasAttribute('data-restoring'))byId('login-form').hidden=false;
    startBackgroundWhenIdle();
  });
}
byId('login-redirect').addEventListener('click', () => window.location.assign(backendUrl));

function enterPhotoWorkspace(session, sessionExpires = Date.now() + 1800000) {
  if (!session?.token) throw new Error('Photo access was not confirmed.');
  sessionStorage.setItem(photoSessionKey, JSON.stringify({ session, expires: Date.now() + 60000, sessionExpires }));
  externalNavigation();
  window.location.assign(photoArchiveUrl);
}

byId('photo-admin').addEventListener('click', async () => {
  if (!staffToolAvailable(operator,'photo')) return;
  const active = operator, button = byId('photo-admin'), status = byId('photo-admin-status');
  status.hidden = false;
  status.textContent = 'Opening photo administration…';
  if (appsScriptFrame) {
    status.textContent = 'Open the Dataverse website to use photo administration.';
    const link = node('a', 'Open Dataverse');
    link.href = new URL('../', photoArchiveUrl).href;
    link.target = '_top';
    status.append(' ', link);
    return;
  }
  button.disabled = true;
  try {
    const ticket = await callBackend('photoAdminTicket', active.token);
    const photoSession = await callPhotoApi('exchangeAdminTicket', ticket);
    if (operator !== active) {
      await callPhotoApi('signOut', photoSession?.token).catch(() => {});
      return;
    }
    if (photoSession?.role !== 'admin') throw new Error('Photo admin access was not confirmed.');
    enterPhotoWorkspace(photoSession, Math.min(active.expires, Date.now() + 900000));
  } catch {
    if (operator === active) status.textContent = 'Photo administration is unavailable. Check the Photo Archive deployment and admin connection.';
  } finally {
    button.disabled = false;
  }
});

async function openPhotoWorkspace(userId, password) {
  byId('login').disabled = true;
  byId('login-status').textContent = 'Signing in…';
  try {
    const status = await callPhotoApi('status');
    if (status?.service !== 'phd-photo-archive' || status.version !== 1) throw new Error('Photo service update required.');
  } catch {
    // Existing deployments keep accepting the original form POST until updated.
    staffLoginForm.method = 'post';
    staffLoginForm.action = photoApiUrl;
    staffLoginForm.target = '_top';
    HTMLFormElement.prototype.submit.call(staffLoginForm);
    return;
  }
  byId('password').value = '';
  try {
    if (appsScriptFrame) {
      byId('login-status').textContent = 'Open the Dataverse website to sign in to Photo Archive.';
      const link = node('a', 'Open Dataverse');
      link.href = new URL('../', photoArchiveUrl).href;
      link.target = '_top';
      byId('login-status').append(' ', link);
      return;
    }
    const session = await callPhotoApi('signIn', userId, password);
    if (!session?.token) {
      byId('login-status').textContent = 'Sign-in failed. Check your User ID and password or try again later.';
      byId('password').focus();
      return;
    }
    enterPhotoWorkspace(session);
  } catch {
    byId('login-status').textContent = 'Photo sign-in is unavailable. Try again in a moment.';
    byId('password').focus();
  } finally {
    byId('login').disabled = false;
  }
}

function activateStaffSession(session) {
  operator = session;
  byId('master-tracker-architecture').hidden=!canOpenMasterArchitecture(session);
  byId('master-setup-notice').hidden=!(session.canManageRecords === true && masterTrackerReady === false);
  clearTimeout(expiresTimer);
  byId('landing').removeAttribute('data-restoring');
  expiresTimer = setTimeout(() => endSession('Your session ended. Sign in again.'), Math.max(0, session.expires - Date.now()));
  byId('login-form').hidden = true;
  byId('login-status').textContent = 'Signed in as ' + (session.loginId||session.userId) + ' · ' + session.role;
  byId('logout').hidden = false;
  byId('registers').hidden = false;
  byId('register-link').hidden = false;
  const hr = session.role === 'hr';
  const admin = adminWorkflowReady && session.canManageRecords === true;
  byId('photo-admin').hidden = !adminWorkflowReady || !staffToolAvailable(session,'photo');
  byId('staff-tree').hidden = !staffToolAvailable(session,'staff');
  byId('staff-database').hidden = byId('staff-tree').hidden;
  byId('staff-enrol-link').hidden = !staffToolAvailable(session,'staffEdit');
  trainingLink.hidden = !staffToolAvailable(session,'training');
  byId('form-creator-launcher').hidden = !canOpenStaffWorkspace(true);
  const custom=(session.managedRole || session.role.startsWith('custom-'));
  byId('register-collection').hidden = hr || (custom && !mhpssAvailable(session) && !Object.values(session.permissions).some(rule=>rule.write||rule.read!=='none'));
  byId('guide-link').hidden = hr;
  byId('open-sheet-connector').hidden = session.canManageRecords !== true;
  byId('open-account-creator').hidden = session.canManageRecords !== true;
  byId('open-account-dashboard').hidden = session.canManageRecords !== true;
  byId('open-live-audit').hidden = session.canManageRecords !== true;
  byId('open-role-creator').hidden = session.canManageRecords !== true;
  loadMyProfile(session);
  byId('register-heading').textContent = hr ? 'HR workspace' : admin ? 'Administration' : 'Clinical registers';
  byId('register-description').textContent = hr ? 'Staff Database and Form Creator' : admin ? 'Enter, view, or edit records in these registers.' :
    'Select a register to open its form.';
  byId('review-edits').hidden = hr || !patientWorkflowReady || session.canReviewEdits !== true;
  byId('open-quality').hidden = hr || !Object.values(session.permissions).some(rule=>['own','all'].includes(rule.read));
  renderRegisterSections(session);
  updateNavigation();
}

function restoreStaffSession() {
  if(operator)return true;
  let session;
  try{
    session=JSON.parse(sessionStorage.getItem(staffSessionKey));
    furthestPage=Number(sessionStorage.getItem(navigationKey))||0;
    navigationSessionId=sessionStorage.getItem(navigationSessionKey);
  }catch{return false;}
  if(!session?.token||!session.permissions||!(session.expires>Date.now()))return false;
  let entry=history.state?.dataverse;
  if(!navigationSessionId){
    navigationSessionId=crypto.randomUUID();
    try{sessionStorage.setItem(navigationSessionKey,navigationSessionId);}catch{}
    if(entry&&!entry.sessionId)entry={...entry,sessionId:navigationSessionId};
  }
  if(!entry||entry.sessionId!==navigationSessionId)entry={page:'landing',position:0,sessionId:navigationSessionId};
  history.replaceState({...history.state,dataverse:entry},'');
  activateStaffSession(session);
  const pending=restoreSessionDraftKey(session).then(key=>{if(operator===session)draftKey=key;}).finally(()=>{if(draftKeyRestore===pending)draftKeyRestore=null;});
  draftKeyRestore=pending;
  restorePage(entry);
  return true;
}

const staffLoginForm = byId('login-form');
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  if (operator) {
    let cached;
    try{cached=JSON.parse(sessionStorage.getItem(staffSessionKey));}catch{}
    if(cached?.token!==operator.token){
      // Do not clear or revoke a newer session from an older cached document.
      byId('dataverse-shell')?.setAttribute('inert','');location.reload();return;
    }
    if(operator.expires<=Date.now())endSession('Your session ended. Sign in again.');
    else{updateNavigation();syncBackground();}
    return;
  }
  if (signInReady) restoreStaffSession();
  if (operator) return;
  byId('login').disabled = false;
  byId('password').value = '';
  if (signInReady) byId('login-status').textContent = '';
});
staffLoginForm.addEventListener('submit', event => {
  event.preventDefault();
  if (operator || byId('login').disabled) return;
  const userId = byId('user-id').value.trim();
  const password = byId('password').value;
  // Photo credentials are verified only by the photo deployment.
  if (/^(?:chw-|photo-admin-)/i.test(userId)) {
    openPhotoWorkspace(userId, password);
    return;
  }
  if (!signInReady) return;
  byId('password').value = '';
  byId('login').disabled = true;
  byId('login-status').textContent = 'Signing in…';
  callBackend('login', userId, password).then(async session => {
    if (!session) {
      byId('login').disabled = false;
      byId('login-status').textContent = 'Sign-in failed. Check your User ID and password or try again later.';
      byId('password').focus();
      return;
    }
    try { draftKey = await unlockDrafts(session.userId,password,session); }
    catch { draftKey = null; }
    byId('login').disabled = false;
    try {
      sessionStorage.setItem(staffSessionKey, JSON.stringify(session));
      sessionStorage.removeItem(navigationKey);
    } catch {}
    beginNavigationSession();
    activateStaffSession(session);
    goToRegisters();
    byId(session.role === 'hr' ? 'staff-database' : 'register-collection').querySelector('summary').focus({ preventScroll: true });
  }).catch(() => {
    byId('login').disabled = false;
    byId('login-status').textContent = 'Sign-in is unavailable. Try again or contact your PHD administrator.';
  });
});

function openRecords() {
  if (!active || !operator || operator.permissions[active.tab]?.read === 'none') return;
  const dialog = byId('record-dialog');
  if (dialog.open) return;
  byId('records-title').textContent = dataverseRegisterTitle(active) + ' records';
  byId('patient-search').value = '';
  byId('records-facility').value='';byId('records-facility').disabled=!multiFacilityReady;
  patientSearch = '';
  dialog.showModal();
  byId('load-records').click();
}

byId('open-records').addEventListener('click', openRecords);
byId('record-dialog').addEventListener('close', () => {
  if (byId('record-dialog').open) return;
  clearTimeout(searchTimer);
  recordsRequest = null;
  recordsCursor = null;
  byId('records-list').replaceChildren();
  byId('records-status').textContent = '';
  byId('load-records').disabled = false;
  byId('load-records').textContent = 'Load records';
});

function updatePatientSearch(immediate = false) {
  clearTimeout(searchTimer);
  recordsRequest = null;
  recordsCursor = null;
  byId('records-list').replaceChildren();
  const button = byId('load-records');
  button.disabled = true;
  const text = byId('patient-search').value.trim().toUpperCase();
  const prefix = patientSearchPrefix(text);
  const query = patientPrefixEnabled ? prefix : patientIdValid(prefix) ? prefix : '';
  if (text && !query) {
    byId('records-status').textContent = patientPrefixEnabled
      ? 'Enter at least three letters or digits of the Patient ID.'
      : 'Enter a complete Patient ID.';
    return;
  }

  patientSearch = query;
  const load = () => {
    if (!byId('record-dialog').open) return;
    button.disabled = false;
    button.click();
  };
  if (immediate || !text) load();
  else {
    byId('records-status').textContent = 'Searching…';
    searchTimer = setTimeout(load, 250);
  }
}

byId('patient-search').addEventListener('input', () => updatePatientSearch());
byId('records-facility').addEventListener('change',()=>updatePatientSearch(true));
byId('patient-search-form').addEventListener('submit', event => {
  event.preventDefault();
  updatePatientSearch(true);
});

byId('load-records').addEventListener('click', () => {
  const session = operator;
  const register = active;
  const button = byId('load-records');
  if (!session || !register || !byId('record-dialog').open || session.permissions[register.tab].read === 'none') return;
  const request = Symbol();
  recordsRequest = request;
  button.disabled = true;
  byId('records-status').textContent = 'Loading…';
  const query = patientSearch
    ? callRegisterBackend(register.tab, 'findPatientRecords', session, patientSearch, recordsCursor, byId('records-facility').value)
    : callRegisterBackend(register.tab, 'listRecords', session, register.tab, recordsCursor, byId('records-facility').value);
  query.then(page => {
    if (operator !== session || request !== recordsRequest) return;
    for (const record of page.records) {
      const source = schema.registers.find(item => item.tab === record.tab) || register;
      if (!centralClinical && iycfTabs.has(source.tab) !== iycfTabs.has(register.tab)) continue;
      const fields = fieldsFor(source);
      const details = node('details');
      const patient = patientSearch && record.values.patientId ? record.values.patientId + ' · ' : '';
      details.append(node('summary', patient + source.tab + ' · '+(record.values.serviceFacility||'Facility not recorded')+' · Register serial ' + record.values.c1 + ' · ' + record.submitted));
      const list = node('dl');
      list.append(node('dt', 'Submitted by'), node('dd', record.operator));
      if (record.flags) list.append(node('dt', 'DQA flags'), node('dd', record.flags));
      fields.forEach(field => {
        if (record.values[field.id]) list.append(node('dt', field.displayLabel || field.label), node('dd', record.values[field.id]));
      });
      if (record.values.dobSource) list.append(node('dt', 'Date of birth source'), node('dd', record.values.dobSource));
      details.append(list);
      if (adminWorkflowReady && session.canManageRecords === true && record.receipt) {
        const edit = node('button', 'Edit record', 'button');
        edit.type = 'button';
        edit.addEventListener('click', () => startAdminEdit(edit, record));
        details.append(edit);
        if (editHistoryReady) details.append(recordEditHistoryPanel(record));
      }
      byId('records-list').append(details);
    }
    recordsCursor = page.next;
    button.disabled = page.next === null;
    button.textContent = page.next === null ? 'No more records' : 'Load older records';
    byId('records-status').textContent = page.records.length ? '' : page.next === null ? 'No matching records.' : 'No matching records on this page.';
  }).catch(error => {
    if (operator !== session || request !== recordsRequest || handleExpired(error)) return;
    button.disabled = false;
    byId('records-status').textContent = 'Records could not be loaded.';
  });
});

function renderFormNumberIndex(){
 const list=byId('form-number-list');if(!list)return;
 const rows=schema.registers.filter(r=>{const p=operator?.permissions?.[r.tab];return p&&(p.write||p.read!=='none');}).map(r=>[r.tab,dataverseRegisterTitle(r)]);
 if(mhpssAvailable(operator))rows.push(['MHPSS',dataverseNumberedLabel('MHPSS','Mental Health and Psychosocial Support (MHPSS)')]);
 rows.sort((a,b)=>dataverseRegisterOrder(a[0],b[0]));list.replaceChildren(...rows.map(([,label])=>node('li',label)));
}
const guideSections = {
  status:'Patient status', consultation:'Consultation', community:'Community', sex:'Sex',
  disability:'Disability types', disease:'General disease codes', ncd:'NCD disease codes',
  tobacco:'Tobacco use', referral:'Referral reason', binary:'NCD responses'
};
for (const [key, title] of Object.entries(guideSections)) {
  const detail = node('details', '', 'panel');
  const list = node('ul');
  list.append(...schema.options[key].map(option => node('li', option.label)));
  detail.append(node('summary', expandDataverseAbbreviations(title)), list);
  byId('guide-data').append(detail);
}

// Existing Guide also contains one searchable/collapsible terminology reference.
const glossary = node('details','','panel');
glossary.append(node('summary','Abbreviations and full forms'));
const glossaryList=node('ul');
for(const [short,full] of Object.entries(dataverseAbbreviations).sort(([a],[b])=>a.localeCompare(b))){
  glossaryList.append(node('li',short+' ('+full+')'));
}
glossary.append(glossaryList);byId('guide-data').append(glossary);
