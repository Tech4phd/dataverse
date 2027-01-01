attachWritingFields(document,{'#edit-reason':'documentation'});
// A Patient ID is not an encounter ID. Offer verified, authorized sources for
// explicit selection; never copy a diagnosis, result, or treatment forward.
function renderLinkedPatientJourney(container, journey, session, register, patientId) {
  const valid=()=>session===operator&&register===active&&!saving&&!submitted&&!activeEdit&&byId('patientId').value===patientId;
  if(!valid())return;
  container.replaceChildren();
  if(!journey){container.append(node('p','Linked journey requires the latest Apps Script deployment.','muted'));return;}
  const summary=node('p',journey.total+' dated, readable linked encounter(s). New visit details must still be entered.');
  container.append(summary);
  const byField=new Map();
  for(const link of journey.links||[]){
    const field=fieldsFor(register).find(f=>f.id===link.field);
    if(!field||!form.elements.namedItem(link.field))continue;
    if(!byField.has(link.field))byField.set(link.field,{field,links:[]});
    byField.get(link.field).links.push(link);
  }
  for(const [id,{field,links}] of byField){
    const details=node('details');details.append(node('summary','Link '+(field.displayLabel||field.label)));
    for(const link of links){
      const action=node('button',[dataverseRegisterTitle(schema.registers.find(r=>r.tab===link.tab)),link.date,link.serial?'#'+link.serial:'Saved referral'].join(' · '),'button');
      action.type='button';
      action.onclick=()=>{
        if(!valid())return;
        const control=form.elements.namedItem(id);
        const message=byId('lookup-status');
        if(!control||control.disabled||control.readOnly||!recordConditionActive(register,field,readForm())){
          message.textContent='Select the applicable encounter or referral type before linking this reference.';return;
        }
        if(control.value&&control.value!==link.value){
          message.textContent='A different reference is entered. Clear it first if you intend to replace it.';return;
        }
        control.value=link.value;refresh();persistDraft(readForm());
        message.textContent='Reference linked. Identity and chronology will be verified by the server on save.';
      };
      const line=node('div','','actions');line.append(action);details.append(line);
    }
    container.append(details);
  }
  const history=node('details');
  history.append(node('summary','Cross-register encounter history (latest '+Math.min(80,journey.total)+')'));
  const list=node('ul');
  for(const event of journey.events||[]){
    const r=schema.registers.find(x=>x.tab===event.tab);
    list.append(node('li',[r?dataverseRegisterTitle(r):dataverseRegisterDisplay(event.tab),event.date,event.serial?'#'+event.serial:''].filter(Boolean).join(' · ')));
  }
  history.append(list);container.append(history);
}

byId('patient-lookup-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!patientWorkflowReady || !operator || !active || saving || submitted || activeEdit) return;
  const session = operator;
  const register = active;
  const method = byId('lookup-method').value;
  const query = byId('lookup-value').value.trim();
  const button = byId('lookup-submit');
  const status = byId('lookup-status');
  const results = byId('lookup-results');
  results.replaceChildren();
  button.disabled = true;
  status.textContent = 'Searching…';
  try {
    const result = await callRegisterBackend(register.tab, 'lookupPatient', session, register.tab, method, query);
    if (session !== operator || register !== active || saving || submitted || activeEdit ||
        query !== byId('lookup-value').value.trim() || method !== byId('lookup-method').value) return;
    if (result.error) {
      status.textContent = result.error;
      return;
    }
    if (!result.matches.length) {
      status.textContent = result.unlinked
        ? 'An older record matches but has no Patient ID. Ask your administrator to link it.'
        : 'No patient found. Check the identifier, or leave Patient ID blank for a new patient.';
      return;
    }
    status.textContent = 'Select the patient to fill common fields.';
    for (const match of result.matches) {
      const row = node('li');
      const use = node('button', [match.name, match.id, match.dob && 'DOB ' + match.dob].filter(Boolean).join(' · '), 'button');
      use.type = 'button';
      use.addEventListener('click', () => {
        if (session !== operator || register !== active || saving || submitted || activeEdit) return;
        const existing = byId('patientId').value.trim().toUpperCase();
        if (existing && existing !== match.id) {
          status.textContent = 'Clear Form before switching to a different patient.';
          return;
        }
        const location = register.clinicalLocation;
        const linkedCommunity = location && match.data[location.community];
        if (linkedCommunity && linkedCommunity !== form.elements.namedItem(location.community)?.value) {
          const addressIds = [...new Set([...Object.values(location.refugee), ...Object.values(location.host), location.address, ...Object.values(register.clinicalIdentity || {})])];
          for (const id of addressIds) {
            const control = id && form.elements.namedItem(id);
            if (control) control.value = '';
          }
        }
        for (const [id, value] of Object.entries(match.data)) {
          const field = form.elements.namedItem(id);
          if (field && !field.readOnly) field.value = value;
        }
        if(register.department==='epi'&&match.data.epiRegistration&&byId('c8'))byId('c8').value='FC';
        linkedPatient = true;
        byId('patientId').readOnly = true;
        if (match.data.dob) dobMode = 'reported';
        refresh();
        persistDraft(readForm());
        results.replaceChildren();
        status.textContent = 'Patient linked. Review the details and enter information for this visit.';
        if(['ipd','lab'].includes(register.department)&&register.ipdKind!=='admission'&&byId('ipdAdmissionRef')){
          if(match.ipdAdmissions?.length){
            status.textContent='Patient linked. Choose the correct admission episode if applicable.';
            for(const episode of match.ipdAdmissions){
              const item=node('li'),select=node('button','IPD #'+episode.serial+' · '+episode.date+' · '+(episode.exit?'Exit '+episode.exit:'No exit recorded'),'button');
              select.type='button';select.onclick=()=>{
                if(session!==operator||active!==register||byId('patientId').value!==match.id)return;
                byId('ipdAdmissionRef').value=episode.serial;refresh();persistDraft(readForm());
                results.replaceChildren();status.textContent='Patient and admission episode linked. Date and identity will be verified at submission.';
              };item.append(select);results.append(item);
            }
          }else status.textContent='Patient linked. Enter the admission serial from the verified receipt if this visit belongs to IPD.';
        }
        // Do not search other identifiers again. Explicitly selected exact ID
        // is the only key used for the cross-register journey.
        const linkedItem=node('li');
        const linkedBox=node('section','','patient-journey');
        linkedItem.append(linkedBox);results.append(linkedItem);
        if(method==='patientId'&&match.journey){
          renderLinkedPatientJourney(linkedBox,match.journey,session,register,match.id);
        }else{
          const historyButton=node('button','Show linked encounters & references','button');historyButton.type='button';
          linkedBox.append(historyButton);
          historyButton.onclick=async()=>{
            if(session!==operator||active!==register||byId('patientId').value!==match.id||saving||submitted||activeEdit)return;
            historyButton.disabled=true;
            try{
              const linked=await callRegisterBackend(register.tab,'lookupPatient',session,register.tab,'patientId',match.id);
              const exact=linked.matches?.find(m=>m.id===match.id);
              if(linkedBox.isConnected)renderLinkedPatientJourney(linkedBox,exact?.journey,session,register,match.id);
            }catch(error){
              if(session===operator&&active===register&&!handleExpired(error))status.textContent='Linked history could not be loaded. Your form data is retained.';
              historyButton.disabled=false;
            }
          };
        }

      });
      row.append(use);
      results.append(row);
    }
  } catch (error) {
    if (session === operator && register === active && !handleExpired(error)) status.textContent = 'Patient lookup could not be completed.';
  } finally {
    button.disabled = false;
  }
});

byId('patient-lookup-form').addEventListener('input', () => {
  byId('lookup-results').replaceChildren();
  byId('lookup-status').textContent = '';
});

const editsDialog = byId('edits-dialog');
let reviewMode = false;
let iycfEdits = false;
let editRequestTabs = null;
let editsCursor = null;
let editListGeneration = 0;

function addFieldChoices(container, tab, ids = null) {
  const register = schema.registers.find(item => item.tab === tab);
  if (!register) return;
  const eligible = new Set(editableRecordFields(register).map(field => field.id));
  fieldsFor(register).forEach((field, index) => {
    if (!eligible.has(field.id) || (ids && !ids.includes(field.id))) return;
    const label = node('label');
    const check = node('input');
    check.type = 'checkbox';
    check.value = field.id;
    check.checked = Boolean(ids);
    check.setAttribute('aria-label', field.displayLabel || field.label);
    label.append(check, (index + 1) + '. ' + (field.displayLabel || field.label));
    container.append(label);
  });
}

function refreshRequestFields() {
  const options = byId('edit-field-options');
  options.replaceChildren();
  addFieldChoices(options, byId('edit-register').value);
}

function checkedEditFields(container) {
  return [...container.querySelectorAll('input[type=checkbox]:checked')].map(control => control.value);
}

function editInfo(card, title, pairs) {
  const section = node('section');
  section.append(node('h3', title));
  for (const [label, value] of pairs) if (value) section.append(node('p', label + ' · ' + value));
  card.append(section);
}

function editFieldNames(request, ids) {
  const register = schema.registers.find(item => item.tab === request.tab);
  return ids?.map(id => {
    const field = register && fieldsFor(register).find(field => field.id === id);
    return field?.displayLabel || field?.label || id;
  }).join(', ');
}

function addReviewControls(card, request) {
  if (!scopedEditsReady) return;
  const controls = node('div', '', 'edit-request-form');
  const name = node('input');
  name.maxLength = 120;
  const email = node('input');
  email.type = 'email';
  email.maxLength = 254;
  for (const [label, input] of [['Reviewer name', name], ['Reviewer email', email]]) {
    const field = node('label', label, 'field');
    field.append(input);
    controls.append(field);
  }
  const choices = node('fieldset', '', 'panel');
  const options = node('div', '', 'edit-field-options');
  choices.append(node('legend', 'Fields to approve'), options);
  addFieldChoices(options, request.tab, request.requestedFields || []);
  if (options.childElementCount) controls.append(choices);
  const actions = node('div', '', 'actions');
  for (const decision of ['Approved', 'Rejected']) {
    if (decision === 'Approved' && !options.childElementCount) continue;
    const button = node('button', decision === 'Approved' ? 'Approve selected fields' : 'Reject', 'button');
    button.type = 'button';
    button.addEventListener('click', () => changeEditRequest(button, request, decision,
      { name: name.value, email: email.value, fields: checkedEditFields(options) }));
    actions.append(button);
  }
  controls.append(actions);
  card.append(controls);
}

function inEditRequestScope(tab) {
  return (centralClinical && !iycfEdits || iycfTabs.has(tab) === iycfEdits) && (!editRequestTabs || editRequestTabs.includes(tab));
}

function showEditRequests(review, iycf = false, tabs = null) {
  if (!operator || saving) return;
  reviewMode = review;
  iycfEdits = iycf;
  editRequestTabs = tabs;
  const requestForm = byId('edit-request-form');
  requestForm.hidden = review || !scopedEditsReady;
  requestForm.reset();
  const select = byId('edit-register');
  select.replaceChildren();
  optionList(select, [...schema.registers].sort((a,b)=>dataverseRegisterOrder(a.tab,b.tab)).filter(register => inEditRequestScope(register.tab) && operator.permissions[register.tab]?.write)
    .map(register => ({ value: register.tab, label: dataverseRegisterTitle(register) })), false);
  if (active && inEditRequestScope(active.tab) && operator.permissions[active.tab]?.write) select.value = active.tab;
  if (!review && lastSubmission && inEditRequestScope(lastSubmission.tab) && operator.permissions[lastSubmission.tab]?.write) {
    select.value = lastSubmission.tab;
    byId('edit-receipt').value = lastSubmission.receipt;
  }
  byId('edit-title').textContent = (iycfEdits ? 'IYCF-E · ' : '') + (review ? 'Review edit requests' : 'My edit requests');
  refreshRequestFields();
  byId('edit-action-status').textContent = scopedEditsReady ? '' : 'Field-specific approvals require the updated Dataverse server.';
  editsDialog.showModal();
  refreshEditRequests();
}

function refreshEditRequests() {
  editsCursor = null;
  byId('edit-requests-list').replaceChildren();
  loadEditRequests();
}

async function loadEditRequests() {
  if (!operator || !editsDialog.open) return;
  const session = operator;
  const generation = ++editListGeneration;
  const status = byId('edit-list-status');
  const more = byId('edit-more');
  more.disabled = true;
  status.textContent = 'Loading…';
  try {
    const tab = iycfEdits ? iycfTabs.values().next().value : null;
    const page = await callRegisterBackend(tab, 'listEditRequests', session, reviewMode, editsCursor);
    if (session !== operator || !editsDialog.open || generation !== editListGeneration) return;
    const requests = page.requests.filter(request => inEditRequestScope(request.tab));
    for (const request of requests) {
      const card = node('article', '', 'panel edit-request');
      card.append(node('strong', dataverseRegisterDisplay(request.tab) + ' · ' + request.status),
        node('p', 'Receipt ' + request.receipt),
        node('p', (reviewMode ? request.user + ' · ' : '') + request.reason));
      editInfo(card, 'Editor', [['Name', request.editorName], ['Email', request.editorEmail],
        ['Contact number', request.editorPhone], ['Requested at', request.requestedAt], ['Edited at', request.appliedAt],
        ['Requested fields', editFieldNames(request, request.requestedFields)]]);
      editInfo(card, 'Admin review', [['Name', request.reviewerName || request.reviewedBy], ['Email', request.reviewerEmail],
        ['Approval status', request.status === 'Applied' ? 'Approved' : request.status], ['Reviewed at', request.reviewedAt],
        ['Approved fields', editFieldNames(request, request.approvedFields)]]);
      if (reviewMode && request.status === 'Pending' && request.user !== operator.userId) addReviewControls(card, request);
      if (!reviewMode && request.status === 'Approved' && request.kind !== 'Admin' && !request.approvedFields?.length) {
        card.append(node('p', 'This legacy approval has no field list. Submit a new request to edit specific fields.'));
      }
      if (!reviewMode && request.status === 'Approved' && (request.kind === 'Admin' || request.approvedFields?.length)) {
        const button = node('button', request.kind === 'Admin' ? 'Resume admin edit' : 'Edit approved record', 'button primary');
        button.type = 'button';
        button.addEventListener('click', () => changeEditRequest(button, request));
        card.append(button);
      }
      byId('edit-requests-list').append(card);
    }
    editsCursor = page.next;
    status.textContent = requests.length ? '' : 'No requests on this page.';
    more.hidden = page.next === null;
  } catch (error) {
    if (session === operator && generation === editListGeneration && !handleExpired(error)) status.textContent = 'Edit requests could not be loaded.';
  } finally {
    if (generation === editListGeneration) more.disabled = false;
  }
}

async function changeEditRequest(button, request, decision, details) {
  const session = operator;
  button.disabled = true;
  try {
    if (decision) {
      const result = await callRegisterBackend(request.tab, 'reviewRecordEdit', session, request.id, decision, details);
      if (session !== operator || !editsDialog.open) return;
      if (result.error) {
        byId('edit-action-status').textContent = result.error;
        return;
      }
      byId('edit-action-status').textContent = 'Request ' + result.status.toLowerCase() + '.';
      refreshEditRequests();
      return;
    }

    const record = await callRegisterBackend(request.tab, 'openApprovedEdit', session, request.id);
    const register = schema.registers.find(item => item.tab === record.tab);
    if (session !== operator || !editsDialog.open || !register || saving || restoringDraft) return;
    editsDialog.close();
    await renderRegister(register, false, { id: request.id, ...record });
  } catch (error) {
    if (session === operator && !handleExpired(error)) byId('edit-action-status').textContent = 'The request could not be updated.';
  } finally {
    button.disabled = false;
  }
}

byId('review-edits').addEventListener('click', () => showEditRequests(true));
byId('edit-more').addEventListener('click', loadEditRequests);
byId('edit-refresh').addEventListener('click', refreshEditRequests);
editsDialog.addEventListener('close', () => {
  editListGeneration++;
  byId('edit-requests-list').replaceChildren();
  byId('edit-request-form').reset();
});
byId('edit-register').addEventListener('change', refreshRequestFields);
byId('edit-request-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!operator || !scopedEditsReady) return;
  const session = operator;
  const button = byId('edit-request-submit');
  const status = byId('edit-action-status');
  button.disabled = true;
  try {
    const tab = byId('edit-register').value;
    const result = await callRegisterBackend(tab, 'requestRecordEdit', session, tab,
      byId('edit-receipt').value.trim(), byId('edit-reason').value.trim(), {
        name: byId('edit-editor-name').value,
        email: byId('edit-editor-email').value,
        phone: byId('edit-editor-phone').value,
        fields: checkedEditFields(byId('edit-field-options'))
      });
    if (session !== operator || !editsDialog.open) return;
    status.textContent = result.error || 'Request is ' + result.status.toLowerCase() + '.';
    if (!result.error) {
      byId('edit-reason').value = '';
      refreshRequestFields();
      refreshEditRequests();
    }
  } catch (error) {
    if (session === operator && !handleExpired(error)) status.textContent = 'Could not request an edit. Check that the receipt belongs to one of your submissions.';
  } finally {
    button.disabled = false;
  }
});

async function startAdminEdit(button, record) {
  const session = operator;
  if (!session?.canManageRecords || saving || restoringDraft) return;
  button.disabled = true;
  try {
    const response = await callRegisterBackend(record.tab, 'openAdminEdit', session, record.tab, record.receipt);
    const register = schema.registers.find(item => item.tab === response.tab);
    if (session !== operator || !register || !byId('record-dialog').open || saving || restoringDraft) return;
    byId('record-dialog').close();
    await renderRegister(register, false, response);
  } catch (error) {
    if (session === operator && !handleExpired(error)) byId('records-status').textContent = 'Could not open this record for editing.';
  } finally {
    button.disabled = false;
  }
}


function recordEditHistoryPanel(record) {
  const panel = node('details', '', 'record-edit-history');
  const content = node('div');
  const status = node('p');
  status.setAttribute('role', 'status');
  panel.append(node('summary', 'Edit history'), status, content);
  let loading = false;
  let loaded = false;
  panel.addEventListener('toggle', async () => {
    if (!panel.open || loading || loaded || !operator?.canManageRecords) return;
    const session = operator;
    loading = true;
    status.textContent = 'Loading edit history…';
    try {
      const history = await callRegisterBackend(record.tab, 'editRecordHistory', session, record.tab, record.receipt);
      if (session !== operator || !panel.isConnected) return;
      loaded = true;
      status.textContent = history.fields.length ? '' : 'No field changes have been recorded for this record.';
      if (history.legacy) content.append(node('p', 'Some earlier edits predate before-and-after tracking.'));
      for (const field of history.fields) {
        const section = node('details');
        section.append(node('summary', field.label + ' · ' + field.count + (field.count === 1 ? ' change' : ' changes')));
        for (const change of field.changes) {
          const time = new Intl.DateTimeFormat('en-GB', {dateStyle:'medium', timeStyle:'medium', timeZone:'Asia/Dhaka'})
            .format(new Date(change.at));
          const entry = node('div', '', 'record-edit-history-entry');
          entry.append(node('p', time + ' (Dhaka) · ' + change.editor));
          const values = node('dl');
          values.append(node('dt', 'Before'), node('dd', change.before === '' ? '(blank)' : change.before),
            node('dt', 'After'), node('dd', change.after === '' ? '(blank)' : change.after));
          entry.append(values);
          section.append(entry);
        }
        content.append(section);
      }
    } catch (error) {
      if (session === operator && panel.isConnected && !handleExpired(error)) {
        status.textContent = 'Edit history could not be loaded. Close and reopen this section to try again.';
      }
    } finally {
      loading = false;
    }
  });
  return panel;
}
