// Source labels are preserved. The data contains only sub-blocks with verified parent IDs.
const campLevels = ['camp', 'block', 'subblock'];
const campLabels = {camp:'Camp', block:'Block', subblock:'Sub-block'};
const campFormats = {
  camp:'Format: Camp 21 or Camp 4 Extension. Use the official name.',
  block:'Format: C21_A (camp code, underscore, block label).',
  subblock:'Format: C21_A01 (camp code, underscore, block label and sub-block number). Preserve official punctuation, for example C20X-D01.'
};
const campKey = value => value.trim().toLowerCase().replace(/[\s_-]+/g, '');

function mountCampPicker(fields, enabled, notify) {
  const controls = {};
  const inputs = Object.fromEntries(campLevels.map(level => [level, fields[level]]));
  if (campLevels.some(level => !inputs[level])) return () => {};
  const create = tag => document.createElement(tag);
  const other = '__other__';
  let snapshot = '';

  function choices(level) {
    if (level === 'camp') return campLocations.map(([name]) => name);
    const blocks = campLocations.find(([name]) => campKey(name) === campKey(inputs.camp.value))?.[1] || [];
    return level === 'block' ? blocks.map(([name]) => name) :
      blocks.find(([name]) => campKey(name) === campKey(inputs.block.value))?.[1] || [];
  }

  function fill(level, selection) {
    const {select, search} = controls[level];
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const values = choices(level).filter(item => item === selection ||
      terms.every(term => item.toLowerCase().includes(term) || campKey(item).includes(campKey(term))));
    select.replaceChildren(new Option('Select ' + campLabels[level].toLowerCase(), ''),
      ...values.map(item => new Option(item, item)), new Option('Other', other));
    select.value = selection;
  }

  function sync(force = false) {
    const active = enabled();
    const state = JSON.stringify([active, ...campLevels.map(level => inputs[level].value)]);
    if (!force && snapshot === state) return;
    snapshot = state;
    for (const [index, level] of campLevels.entries()) {
      const input = inputs[level], ui = controls[level];
      ui.group.hidden = !active;
      const ready = index === 0 || Boolean(inputs[campLevels[index - 1]].value.trim());
      const known = choices(level).find(item => campKey(item) === campKey(input.value));
      const selection = ui.manual ? other : known || (input.value ? other : '');
      fill(level, selection);
      ui.select.disabled = !active || !ready;
      ui.search.disabled = !active || !ready;
      input.hidden = active && selection !== other;
      input.required = ui.required && (!active || selection === other);
      ui.select.required = ui.required && active && ready;
      ui.hint.hidden = !active || selection !== other;
    }
  }

  for (const [index, level] of campLevels.entries()) {
    const input = inputs[level];
    const group = create('div'), search = create('input'), select = create('select'), hint = create('small');
    group.className = 'camp-picker';
    search.type = 'search';
    input.setAttribute('aria-label', input.getAttribute('aria-label') || 'Exact ' + campLabels[level].toLowerCase());
    search.autocomplete = 'off';
    search.placeholder = 'Search ' + campLabels[level].toLowerCase();
    search.setAttribute('aria-label', search.placeholder);
    select.setAttribute('aria-label', campLabels[level] + ' options');
    hint.textContent = campFormats[level];
    hint.className = 'option-search-status';
    hint.id = 'camp-format-' + level;
    input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'),hint.id].filter(Boolean).join(' '));
    group.append(search, select, hint);
    input.before(group);
    controls[level] = {group,search,select,hint,required:input.required,manual:false};
    search.addEventListener('input', () => fill(level, select.value));
    search.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      const options = Array.from(select.options).filter(option => option.value && option.value !== other);
      if (options.length === 1) {
        select.value = options[0].value;
        select.dispatchEvent(new Event('change'));
      } else select.focus();
    });
    select.addEventListener('change', () => {
      controls[level].manual = select.value === other;
      input.value = controls[level].manual ? '' : select.value;
      search.value = '';
      for (const child of campLevels.slice(index + 1)) {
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
        for (const child of campLevels.slice(index + 1)) {
          inputs[child].value = '';
          controls[child].manual = false;
          controls[child].search.value = '';
        }
      }
      sync(true);
    });
  }
  sync();
  return sync;
}
