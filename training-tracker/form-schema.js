const formFieldTypes = {
  text:'Short text', paragraph:'Long text', email:'Email', phone:'Phone', number:'Number / scale',
  date:'Date', time:'Time', staffName:'Staff name (directory search)',
  staffDesignation:'Staff designation (directory search)', select:'Searchable dropdown', radio:'Single choice',
  multiple:'Multiple choices', checkbox:'Checkbox / consent', section:'Section heading'
};
const formChoiceTypes = ['select','radio','multiple'];
const formSetupError = 'Check the form title, questions, options and rules.';
const formAnswerError = 'Check the required answers and their formats.';

function normalizeFormDefinition(input) {
  const text = (value, limit, required = false) => {
    const result = typeof value === 'string' ? value.trim() : '';
    if (result.length > limit || (required && !result)) throw new Error(formSetupError);
    return result;
  };
  if (!Array.isArray(input?.fields) || input.fields.length < 1 || input.fields.length > 40) throw new Error(formSetupError);
  const seen = new Map();
  const fields = input.fields.map(raw => {
    const id = text(raw?.id, 40, true), type = raw?.type;
    if (!/^q[0-9]+$/.test(id) || seen.has(id) || !Object.prototype.hasOwnProperty.call(formFieldTypes,type)) throw new Error(formSetupError);
    const field = {id,type,label:text(raw.label,120,true),help:text(raw.help,500),required:raw.required===true};
    if (formChoiceTypes.includes(type)) {
      if (!Array.isArray(raw.options) || !raw.options.length || raw.options.length > 100) throw new Error(formSetupError);
      field.options = raw.options.map(option=>text(option,120,true));
      if (new Set(field.options).size !== field.options.length) throw new Error(formSetupError);
    }
    if (type === 'number') {
      for (const key of ['min','max']) {
        if (raw[key] === '' || raw[key] == null) continue;
        const bound = Number(raw[key]);
        if (!Number.isFinite(bound)) throw new Error(formSetupError);
        field[key] = bound;
      }
      if (field.min > field.max) throw new Error(formSetupError);
    }
    if (['text','paragraph'].includes(type)) field.writing = raw.writing === true;
    if (raw.rule?.source) {
      const source = seen.get(raw.rule.source), value = text(raw.rule.value,120,true);
      if (!source || !(source.type === 'checkbox' ? ['Yes','No'] : source.options)?.includes(value)) throw new Error(formSetupError);
      field.rule = {source:source.id,value,operator:raw.rule.operator==='isNot'?'isNot':'is'};
    }
    seen.set(id,field);
    return field;
  });
  if (!fields.some(field=>field.type!=='section')) throw new Error(formSetupError);
  return {title:text(input.title,120,true),description:text(input.description,1000),fields};
}

function formFieldVisible(field, answers) {
  if (!field.rule) return true;
  if (!Object.prototype.hasOwnProperty.call(answers,field.rule.source)) return false;
  const answer = answers[field.rule.source];
  if (answer === '' || (Array.isArray(answer) && !answer.length)) return false;
  const matches = Array.isArray(answer) ? answer.includes(field.rule.value) : answer === field.rule.value;
  return field.rule.operator === 'isNot' ? !matches : matches;
}

function validateFormAnswers(definition, input) {
  const answers = Object.create(null);
  for (const field of definition.fields) {
    if (field.type === 'section' || !formFieldVisible(field,answers)) continue;
    let value = Object.prototype.hasOwnProperty.call(input || {},field.id) ? input[field.id] : '';
    if (field.type === 'multiple') {
      if (value === '') value = [];
      if (!Array.isArray(value) || value.some(option=>!field.options.includes(option))) throw new Error(formAnswerError);
      value = [...new Set(value)];
      if (field.required && !value.length) throw new Error(formAnswerError);
    } else {
      if (typeof value !== 'string') throw new Error(formAnswerError);
      value = value.trim();
      const limit = field.type === 'paragraph' ? 4000 : field.type === 'text' ? 500 : 254;
      if (value.length > limit || (field.required && (!value || (field.type === 'checkbox' && value !== 'Yes')))) throw new Error(formAnswerError);
      if (value && (
        (field.options && !field.options.includes(value)) ||
        (field.type === 'checkbox' && !['Yes','No'].includes(value)) ||
        (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
        (field.type === 'phone' && !/^\+?[\d() .-]{6,30}$/.test(value)) ||
        (field.type === 'number' && (!Number.isFinite(Number(value)) || Number(value)<field.min || Number(value)>field.max)) ||
        (field.type === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10)!==value)) ||
        (field.type === 'time' && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value))
      )) throw new Error(formAnswerError);
    }
    answers[field.id] = value;
  }
  return answers;
}
