// Source labels are preserved. The data contains only sub-blocks with verified parent IDs.
const campLevels = ['camp', 'block', 'subblock'];
const campLabels = {camp:'Camp', block:'Block', subblock:'Sub-block'};
const campFormats = {
  camp:'Format: Camp 21 or Camp 4 Extension. Use the official name.',
  block:'Format: C21_A (camp code, underscore, block label).',
  subblock:'Format: C21_A01 (camp code, underscore, block label and sub-block number). Preserve official punctuation, for example C20X-D01.'
};
const campKey = value => value.trim().toLowerCase().replace(/[\s_-]+/g, '');
const campUpazilaFor = value => Object.keys(CAMP_UPAZILAS).find(area =>
  CAMP_UPAZILAS[area].some(camp => campKey(camp) === campKey(value))) || '';

function mountCampPicker(fields, enabled, notify, shared = false) {
  function choices(level) {
    const upazila = fields.upazila?.value;
    if (level === 'camp') return fields.upazila ? (CAMP_UPAZILAS[upazila] || []) : campLocations.map(([name]) => name);
    if (fields.upazila) {
      const known = campUpazilaFor(fields.camp.value);
      if (!upazila || (known && known !== upazila)) return [];
    }
    const blocks = campLocations.find(([name]) => campKey(name) === campKey(fields.camp.value))?.[1] || [];
    return level === 'block' ? blocks.map(([name]) => name) :
      blocks.find(([name]) => campKey(name) === campKey(fields.block.value))?.[1] || [];
  }
  return mountLocationPicker(fields, enabled, notify, {
    levels: campLevels, labels: campLabels, formats: campFormats, choices, shared,
    inferUpazila: () => campUpazilaFor(fields.camp.value)
  });
}

const hostLevels = ['union', 'ward', 'village'];
const hostLabels = {union:'Union / Municipality', ward:'Ward', village:'Village / Para'};
const hostFormats = {
  union:'Enter the official union or municipality name, e.g. Palangkhali or Teknaf Pourasabha.',
  ward:'Enter the official ward label, e.g. Ward 1 or Ward No. 01.',
  village:'Enter the exact village or para name as recorded by the local authority.'
};

function hostWardAliases(name) {
  const number = Number(name.match(/\d+$/)?.[0]);
  const padded = String(number).padStart(2, '0');
  return ['Ward ' + number, 'Ward ' + padded, 'Ward No. ' + padded];
}

function mountHostLocationPicker(fields, enabled, notify, shared = false) {
  function entries(level) {
    const area = campKey(fields.upazila.value);
    const unions = hostLocations[area === 'ukhia' || area === 'ukhiya' ? 'Ukhiya' : area === 'teknaf' ? 'Teknaf' : ''] || [];
    if (level === 'union') return unions;
    const union = unions.find(([name, aliases]) => [name, ...aliases].some(label => campKey(label) === campKey(fields.union.value)));
    const wards = union?.[2] || [];
    if (level === 'ward') return wards.map(([name]) => [name, hostWardAliases(name)]);
    return (wards.find(([name]) => [name, ...hostWardAliases(name)]
      .some(label => campKey(label) === campKey(fields.ward.value)))?.[1] || [])
      .map(([name, bangla]) => [name, [bangla]]);
  }
  return mountLocationPicker(fields, enabled, notify, {
    levels: hostLevels, labels: hostLabels, formats: hostFormats, shared,
    choices: level => entries(level).map(([name]) => name),
    matchLabels: level => new Map(entries(level).map(([name, aliases]) => [name, [name, ...aliases]]))
  });
}

function mountLocationPicker(fields, enabled, notify, {levels, labels, formats, choices, matchLabels, inferUpazila, shared}) {
  const controls = {};
  const upazila = fields.upazila;
  const inputs = Object.fromEntries(levels.map(level => [level, fields[level]]));
  if (levels.some(level => !inputs[level])) return () => {};
  const create = tag => document.createElement(tag);
  const other = '__other__';
  let snapshot = '';

  function fill(level, selection) {
    const {select, search, matches, status} = controls[level];
    const terms = search.value.normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
    const values = choices(level);
    const aliases = matchLabels?.(level);
    const filtered = values.filter(item => {
      const text = (aliases?.get(item) || [item]).map(label => campKey(label.normalize('NFKC')));
      return terms.every(term => text.some(label => label.includes(term)));
    });
    const options = values.filter(item => item === selection || filtered.includes(item));
    select.replaceChildren(new Option('Select ' + labels[level].toLowerCase(), ''),
      ...options.map(item => new Option(item, item)), new Option('Other', other));
    select.value = selection;
    matches.replaceChildren();
    matches.hidden = !terms.length;
    status.textContent = terms.length ? (filtered.length
      ? filtered.length + (filtered.length === 1 ? ' match' : ' matches')
      : 'No matches. Choose Other to enter the exact name.') : '';
    if (!terms.length) return;
    for (const item of filtered.length ? filtered : [other]) {
      const row = create('li');
      const choice = create('button');
      choice.type = 'button';
      choice.textContent = item === other ? 'Other' : item;
      choice.addEventListener('click', () => {
        select.value = item;
        select.dispatchEvent(new Event('change'));
        if (item !== other) search.focus();
      });
      row.append(choice);
      matches.append(row);
    }
  }

  function sync(force = false) {
    const active = enabled();
    if (active && upazila && !upazila.value && inferUpazila) upazila.value = inferUpazila();
    const state = JSON.stringify([active, upazila?.value, ...levels.map(level => inputs[level].value)]);
    if (!force && snapshot === state) return;
    snapshot = state;
    for (const [index, level] of levels.entries()) {
      const input = inputs[level], ui = controls[level];
      ui.group.hidden = !active;
      if (!active) { ui.manual = false; ui.search.value = ''; }
      const ready = (!upazila || Boolean(upazila.value)) &&
        (index === 0 || Boolean(inputs[levels[index - 1]].value.trim()));
      const aliases = matchLabels?.(level);
      const known = choices(level).find(item => (aliases?.get(item) || [item])
        .some(label => campKey(label) === campKey(input.value)));
      const selection = ui.manual ? other : known || (input.value ? other : '');
      fill(level, selection);
      ui.select.disabled = !active || !ready;
      ui.search.disabled = !active || !ready;
      if (active || !shared) {
        input.hidden = active && (selection !== other || !ready);
        input.required = ui.required && (!active || (ready && selection === other));
      }
      ui.select.required = ui.required && active && ready;
      ui.hint.hidden = !active || !ready || selection !== other;
    }
  }

  for (const [index, level] of levels.entries()) {
    const input = inputs[level];
    const group = create('div'), search = create('input'), select = create('select'), hint = create('small');
    const matches = create('ul'), status = create('small');
    group.className = 'camp-picker';
    matches.className = 'camp-matches';
    matches.id = 'camp-matches-' + level;
    matches.setAttribute('aria-label', 'Matching ' + labels[level].toLowerCase() + ' choices');
    status.className = 'option-search-status';
    status.setAttribute('role', 'status');
    search.setAttribute('aria-controls', matches.id);
    search.type = 'search';
    input.setAttribute('aria-label', input.getAttribute('aria-label') || 'Exact ' + labels[level].toLowerCase());
    search.autocomplete = 'off';
    search.placeholder = 'Search ' + labels[level].toLowerCase();
    search.setAttribute('aria-label', search.placeholder);
    select.setAttribute('aria-label', labels[level] + ' options');
    hint.textContent = formats[level];
    hint.className = 'option-search-status';
    hint.id = 'camp-format-' + level;
    input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'),hint.id].filter(Boolean).join(' '));
    group.append(search, status, matches, select, hint);
    input.before(group);
    controls[level] = {group,search,select,hint,matches,status,required:input.required,manual:false};
    search.addEventListener('input', () => fill(level, select.value));
    group.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape' && !matches.hidden) {
        event.preventDefault();
        event.stopPropagation();
        search.value = '';
        fill(level, select.value);
        search.focus();
      } else if (event.target === search && ['Enter', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        const first = matches.querySelector('button');
        if (first) first.focus();
        else select.focus();
      } else if (event.target.matches('button') && ['ArrowDown','ArrowUp'].includes(event.key)) {
        event.preventDefault();
        const row = event.target.parentElement;
        const next = event.key === 'ArrowDown' ? row.nextElementSibling : row.previousElementSibling;
        (next?.firstElementChild || (event.key === 'ArrowDown' ? select : search)).focus();
      }
    });
    select.addEventListener('change', () => {
      controls[level].manual = select.value === other;
      input.value = controls[level].manual ? '' : select.value;
      search.value = '';
      for (const child of levels.slice(index + 1)) {
        inputs[child].value = '';
        controls[child].search.value = '';
        controls[child].manual = false;
      }
      sync(true);
      notify(input);
      if (controls[level].manual) input.focus();
    });
    input.addEventListener('input', () => {
      if (enabled()) {
        for (const child of levels.slice(index + 1)) {
          inputs[child].value = '';
          controls[child].manual = false;
          controls[child].search.value = '';
        }
      }
      sync(true);
    });
  }
  if (upazila) upazila.addEventListener('input', () => {
    for (const level of levels) {
      inputs[level].value = '';
      controls[level].search.value = '';
      controls[level].manual = false;
    }
    sync(true);
  });
  sync();
  return sync;
}
