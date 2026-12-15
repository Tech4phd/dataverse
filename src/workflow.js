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
    const result = await callBackend('lookupPatient', session.token, register.tab, method, query);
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
        linkedPatient = true;
        byId('patientId').readOnly = true;
        if (match.data.dob) dobMode = 'reported';
        refresh();
        persistDraft(readForm());
        results.replaceChildren();
        status.textContent = 'Patient linked. Review the details and enter information for this visit.';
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
let editsCursor = null;
let editListGeneration = 0;

function showEditRequests(review) {
  if (!operator || saving) return;
  reviewMode = review;
  const requestForm = byId('edit-request-form');
  requestForm.hidden = review;
  requestForm.reset();
  const select = byId('edit-register');
  select.replaceChildren();
  optionList(select, schema.registers.filter(register => operator.permissions[register.tab]?.write)
    .map(register => ({ value: register.tab, label: register.title })), false);
  if (active && operator.permissions[active.tab]?.write) select.value = active.tab;
  if (!review && lastSubmission) {
    select.value = lastSubmission.tab;
    byId('edit-receipt').value = lastSubmission.receipt;
  }
  byId('edit-title').textContent = review ? 'Review edit requests' : 'My edit requests';
  byId('edit-action-status').textContent = '';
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
    const page = await callBackend('listEditRequests', session.token, reviewMode, editsCursor);
    if (session !== operator || !editsDialog.open || generation !== editListGeneration) return;
    for (const request of page.requests) {
      const card = node('article', '', 'panel edit-request');
      card.append(node('strong', request.tab + ' · ' + request.status),
        node('p', 'Receipt ' + request.receipt),
        node('p', (reviewMode ? request.user + ' · ' : '') + request.reason));
      if (reviewMode && request.status === 'Pending' && request.user !== operator.userId) {
        const controls = node('div', '', 'actions');
        for (const decision of ['Approved', 'Rejected']) {
          const button = node('button', decision === 'Approved' ? 'Approve' : 'Reject', 'button');
          button.type = 'button';
          button.addEventListener('click', () => changeEditRequest(button, request, decision));
          controls.append(button);
        }
        card.append(controls);
      }
      if (!reviewMode && request.status === 'Approved') {
        const button = node('button', request.kind === 'Admin' ? 'Resume admin edit' : 'Edit approved record', 'button primary');
        button.type = 'button';
        button.addEventListener('click', () => changeEditRequest(button, request));
        card.append(button);
      }
      byId('edit-requests-list').append(card);
    }
    editsCursor = page.next;
    status.textContent = page.requests.length ? '' : 'No requests on this page.';
    more.hidden = page.next === null;
  } catch (error) {
    if (session === operator && generation === editListGeneration && !handleExpired(error)) status.textContent = 'Edit requests could not be loaded.';
  } finally {
    if (generation === editListGeneration) more.disabled = false;
  }
}

async function changeEditRequest(button, request, decision) {
  const session = operator;
  button.disabled = true;
  try {
    if (decision) {
      const result = await callBackend('reviewRecordEdit', session.token, request.id, decision);
      if (session !== operator || !editsDialog.open) return;
      byId('edit-action-status').textContent = 'Request ' + result.status.toLowerCase() + '.';
      refreshEditRequests();
      return;
    }

    const record = await callBackend('openApprovedEdit', session.token, request.id);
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

byId('my-edits').addEventListener('click', () => showEditRequests(false));
byId('review-edits').addEventListener('click', () => showEditRequests(true));
byId('edit-more').addEventListener('click', loadEditRequests);
byId('edit-refresh').addEventListener('click', refreshEditRequests);
editsDialog.addEventListener('close', () => {
  editListGeneration++;
  byId('edit-requests-list').replaceChildren();
  byId('edit-request-form').reset();
});
byId('edit-request-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!operator) return;
  const session = operator;
  const button = byId('edit-request-submit');
  const status = byId('edit-action-status');
  button.disabled = true;
  try {
    const result = await callBackend('requestRecordEdit', session.token, byId('edit-register').value,
      byId('edit-receipt').value.trim(), byId('edit-reason').value.trim());
    if (session !== operator || !editsDialog.open) return;
    status.textContent = result.error || 'Request is ' + result.status.toLowerCase() + '.';
    if (!result.error) {
      byId('edit-reason').value = '';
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
    const response = await callBackend('openAdminEdit', session.token, record.tab, record.receipt);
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
