const writingStarters = {
  general: [],
  complaint: ['Patient reports ', 'The symptoms began ', 'রোগী জানান যে '],
  history: ['Relevant medical history includes ', 'Family history includes ', 'পূর্বের চিকিৎসার ইতিহাসে '],
  followup: ['At follow-up, the patient reported ', 'The next review is scheduled for ', 'ফলো-আপে রোগী জানান যে '],
  findings: ['On examination, ', 'Investigation results showed ', 'পরীক্ষায় দেখা গেছে যে '],
  provisionalDiagnosis: ['Suspected ', 'Provisional diagnosis: '],
  additionalDiagnosis: ['Additional diagnosis: ', 'Associated condition: '],
  differentialDiagnosis: ['Consider ', 'Differential diagnoses include '],
  emergencyManagement: ['Emergency care provided: ', 'Wound care included ', 'On reassessment, ', 'জরুরি বিভাগে দেওয়া সেবা: '],
  referral: ['The patient was referred for ', 'Services provided included ', 'রোগীকে রেফার করা হয়েছে '],
  notes: ['Additional observations include ', 'অতিরিক্ত পর্যবেক্ষণ '],
  caption: ['The photo shows ', 'ছবিতে দেখা যাচ্ছে '],
  story: ['The team conducted ', 'The photo was taken during ', 'এই ছবির পেছনের গল্প হলো ']
};

const diagnosisTopics = new Set(['provisionalDiagnosis','additionalDiagnosis','differentialDiagnosis']);
const diagnosisTerms = [
  'Acute abdominal pain','Acute bloody diarrhoea','Acute gastroenteritis','Acute watery diarrhoea',
  'Allergic reaction','Anaemia','Asthma exacerbation','Burn injury','Cellulitis','Chest pain',
  'Community-acquired pneumonia','Dehydration','Dengue fever','Epistaxis','Febrile illness',
  'Fracture','Gastroenteritis','Head injury','Hypertension','Hypoglycaemia','Laceration',
  'Lower respiratory tract infection','Musculoskeletal pain','Otitis media','Pneumonia',
  'Skin abscess','Soft tissue injury','Upper respiratory tract infection','Urinary tract infection',
  'Viral upper respiratory tract infection','Wound infection'
];

const emergencyManagementTerms = [
  'Aseptic dressing','Burn wound dressing','Capillary blood glucose measurement','Direct pressure applied',
  'Dressing change','Emergency referral arranged','Haemostasis achieved','Immobilisation',
  'Incision and drainage','Local anaesthesia administered','Medication administered',
  'Neurovascular status reassessed','Non-adherent dressing applied','Oxygen saturation monitored',
  'Patient observed','Referral handover completed','Sterile dressing applied','Sutures placed',
  'Vital signs reassessed','Wound cleaned','Wound dressing','Wound irrigation','Wound reassessed'
];

const writingWords = [...new Set([
  ...[...diagnosisTerms,...emergencyManagementTerms].join(' ').toLowerCase().match(/[a-z]+/g),
  ...Object.values(writingStarters).flat().join(' ').match(/[\p{L}\p{M}]+/gu).map(word => word.toLowerCase()),
  ...('assessment examination consultation diagnosis diarrhoea diarrheal dizziness headache vomiting nausea fever cough abdominal follow-up symptoms medication prescribed treatment referral referred respiratory hypertension diabetes blood pressure outreach community participant consent photograph photography education vaccination immunization nutrition antenatal postnatal counselling clinic facility caregiver maternal neonatal pediatric paediatric hospital temperature breathing fatigue swelling bleeding improved appointment attendance received provided completed discharge monitoring screening pain history pregnancy service rehabilitation coordination distribution activity children families household awareness followup observation observations').split(' '),
  ...('স্বাস্থ্য হাসপাতাল চিকিৎসা চিকিৎসক স্বাস্থ্যকর্মী রোগীর পরামর্শ উপসর্গ লক্ষণ পরীক্ষা পর্যবেক্ষণ ডায়রিয়া মাথাব্যথা কাশি জ্বর বমি পেটব্যথা রক্তচাপ ওষুধ টিকাদান পুষ্টি সেবা কার্যক্রম অংশগ্রহণকারী সম্মতি পরিবার শিশু গর্ভকালীন মাতৃস্বাস্থ্য কমিউনিটি কর্মী সচেতনতা যোগাযোগ পরবর্তী অবস্থান ছবিটি তোলা অনুষ্ঠিত হয়েছে').split(' ')
])];

const writingTypos = new Map(Object.entries({
  pateint: 'patient', patinet: 'patient', symtoms: 'symptoms', symtom: 'symptom',
  feaver: 'fever', diarhoea: 'diarrhoea', diarhea: 'diarrhea', nausia: 'nausea',
  vomitting: 'vomiting', referal: 'referral', refered: 'referred', treatement: 'treatment',
  assesment: 'assessment', examinaton: 'examination', recieved: 'received',
  temparature: 'temperature', comunity: 'community', participent: 'participant',
  vaccinatoin: 'vaccination', activty: 'activity', neccessary: 'necessary',
  সাস্থ্য়: 'স্বাস্থ্য', স্বাস্থ: 'স্বাস্থ্য', পরিক্ষা: 'পরীক্ষা', চিকিত্সা: 'চিকিৎসা',
  সন্মতি: 'সম্মতি', জ়্বর: 'জ্বর', পুস্টি: 'পুষ্টি', সচেতনা: 'সচেতনতা'
}));

let englishDictionary;
let englishDictionaryRequest;

function loadEnglishDictionary() {
  if (!englishDictionaryRequest) {
    // The request is identical for every field and never contains any typed text.
    englishDictionaryRequest = fetch(typeof dataverseEnglishDictionaryUrl === 'string' ? dataverseEnglishDictionaryUrl : '/* ENGLISH DICTIONARY URL */', {credentials: 'omit'})
      .then(response => {
        if (!response.ok) throw new Error('English dictionary unavailable');
        return response.text();
      })
      .then(data => {
        const [frequent, alphabetical] = data.trim().split(/\r?\n\r?\n/);
        if (!alphabetical) throw new Error('English dictionary has an invalid format');
        const byFirstLetter = new Map();
        const rank = new Map();
        for (const word of frequent.split(/\r?\n/)) {
          rank.set(word, rank.size);
          if (!byFirstLetter.has(word[0])) byFirstLetter.set(word[0], []);
          byFirstLetter.get(word[0]).push(word);
        }
        englishDictionary = {rank, byFirstLetter, alphabetical: alphabetical.split(/\r?\n/)};
        return true;
      })
      .catch(() => {
        englishDictionaryRequest = null;
        return false;
      });
  }
  return englishDictionaryRequest;
}

function completeWritingWord(prefix, limit) {
  const matches = new Set();
  const collect = words => {
    for (const word of words) {
      if (matches.size >= limit) break;
      if (word !== prefix && word.startsWith(prefix)) matches.add(word);
    }
  };
  const frequent = englishDictionary?.byFirstLetter.get(prefix[0]) ?? [];
  if (prefix.length === 1) collect(frequent);
  collect(writingWords);
  if (prefix.length > 1) collect(frequent);

  const words = englishDictionary?.alphabetical;
  if (words && matches.size < limit) {
    let start = 0;
    let end = words.length;
    while (start < end) {
      const middle = Math.floor((start + end) / 2);
      if (words[middle] < prefix) start = middle + 1;
      else end = middle;
    }
    for (let index = start; words[index]?.startsWith(prefix) && matches.size < limit; index++) {
      if (words[index] !== prefix) matches.add(words[index]);
    }
  }
  return matches;
}

function clinicalWritingTopic(field) {
  if (field.type !== 'textarea' || field.medicationPicker) return '';
  const label = field.displayLabel || field.label;
  if (/complaint/i.test(label)) return 'complaint';
  if (/history/i.test(label)) return 'history';
  if (/follow[ -]?up|f\/u outcome/i.test(label)) return 'followup';
  if (/investigation|findings/i.test(label)) return 'findings';
  if (/service received|referral/i.test(label)) return 'referral';
  return /remarks/i.test(label) ? 'notes' : '';
}

function writingSuggestions(value, caret, topic) {
  if (!value.trim()) {
    return writingStarters[topic].map(text => ({label: text.trim() + '…', text, start: 0, end: value.length}));
  }

  const before = value.slice(0, caret);
  const after = value.slice(caret);
  const word = before.match(/[\p{L}\p{M}]+$/u)?.[0];
  const previous = before.match(/([\p{L}\p{M}]+)([ \t.,!?।]+)$/u);
  const token = word || previous?.[1];
  const items = [];
  const add = (label, text, start, end) => items.push({label, text, start, end});
  const typed = before.toLowerCase().normalize('NFC');
  if (!after && typed.length >= 4) {
    for (const starter of writingStarters[topic]) {
      if (starter.toLowerCase().startsWith(typed) && starter.length > before.length) {
        add(starter.trim() + '…', starter, 0, caret);
      }
    }
  }
  const clinicalTerms = topic === 'emergencyManagement' ? emergencyManagementTerms :
    diagnosisTopics.has(topic) ? diagnosisTerms : null;
  if (clinicalTerms && !after) {
    const lastPhrase = before.match(/(?:^|[:;,\n]|\b(?:suspected|consider|include|included)\s+)\s*([a-z][a-z -]*)$/i)?.[1];
    if (lastPhrase) {
      const termPrefix = lastPhrase.toLowerCase().trimEnd();
      for (const term of clinicalTerms.filter(term=>term.toLowerCase().startsWith(termPrefix)&&term.toLowerCase()!==termPrefix).slice(0,5)) {
        add(term,term,caret-lastPhrase.length,caret);
      }
    }
  }
  const repeated = before.match(/(?:^|[^\p{L}\p{M}])(the|and|of|to|in|with|এবং|এর)( +)(\1)( *[.,!?।]?)$/iu);
  if (repeated && !/^[\p{L}\p{M}]/u.test(after)) {
    const [, , spacing, duplicate, tail] = repeated;
    const start = caret - spacing.length - duplicate.length - tail.length;
    add('Remove repeated “' + duplicate + '”', '', start, caret - tail.length);
  }
  const punctuation = before.match(/ {2,}$| +[!?।]$/u);
  if (punctuation) {
    const text = /[!?।]/u.test(punctuation[0]) ? punctuation[0].trim() : ' ';
    add('Fix spacing', text, punctuation.index, caret);
  }
  if (token && !/^[\p{L}\p{M}\d@_-]/u.test(after)) {
    const key = token.toLowerCase().normalize('NFC');
    const end = word ? caret : caret - previous[2].length;
    const start = end - token.length;
    const preceding = value.slice(0, start);
    if (/[\p{L}\p{M}\d@_/'’.-]$/u.test(preceding)) return items;
    const originalCase = text => /^[A-Z]/.test(token) ? text[0].toUpperCase() + text.slice(1) : text;
    const correction = writingTypos.get(key);
    if (correction) add('Spelling: ' + originalCase(correction), originalCase(correction), start, end);
    if (!correction && word && (/^[a-z]+$/.test(key) || Array.from(key).length >= 2)) {
      for (const match of completeWritingWord(key, 5 - items.length)) {
        add(originalCase(match), originalCase(match), start, end);
      }
    }
  }
  return items;
}

function addWritingAssist(control, topic, anchor, position = 'beforeend') {
  const panel = document.createElement('div');
  panel.className = 'writing-assist';
  panel.hidden = true;
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'Writing suggestions');
  anchor.insertAdjacentElement(position, panel);

  // Spellcheck runs through this local assistant, including on browsers with enhanced online spellcheck.
  const markSpelling = makeSpellingOverlay(control);
  control.spellcheck = false;
  control.setAttribute('autocorrect', 'off');
  let composing = false;
  let dismissed = false;
  let reviewedValue;
  let grammarEdits = [];
  let spellingTimer;

  const hide = () => {
    panel.hidden = true;
    panel.replaceChildren();
  };
  const refresh = (includeActiveWord = false) => {
    if (document.activeElement !== control) return;
    hide();
    if (composing || control.disabled || control.readOnly || control.selectionStart !== control.selectionEnd) return;
    const value = control.value;
    const suggestions = writingSuggestions(value, control.selectionStart, topic);
    if (value !== reviewedValue) {
      reviewedValue = value;
      grammarEdits = reviewWritingGrammar(value);
    }
    const spellingIssues = reviewWritingSpelling(value, includeActiveWord ? -1 : control.selectionStart);
    markSpelling(value, spellingIssues);
    if (!suggestions.length && !grammarEdits.length && !spellingIssues.length) return;
    const title = document.createElement('small');
    title.textContent = value.trim() ? 'Writing suggestions' : 'Sentence starters';
    if (suggestions.length) panel.append(title);
    const grammar = document.createElement('div');
    grammar.className = 'writing-grammar';
    grammar.setAttribute('role', 'group');
    grammar.setAttribute('aria-label', 'English grammar review');
    const makeChoice = ({label, text, start, end}, keepOpen = false) => {
      if (control.maxLength >= 0 && value.length - (end - start) + text.length > control.maxLength) return null;
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.textContent = label;
      choice.addEventListener('pointerdown', event => event.preventDefault());
      choice.addEventListener('click', () => {
        if (control.disabled || control.readOnly || control.value !== value || !control.getClientRects().length) {
          hide();
          return;
        }
        control.setRangeText(text, start, end, 'end');
        control.focus();
        control.dispatchEvent(new Event('input', {bubbles: true}));
        if (keepOpen) refresh(true);
        else hide();
      });
      return choice;
    };
    const spelling = document.createElement('div');
    if (spellingIssues.length) {
      spelling.className = 'writing-grammar writing-spelling';
      spelling.setAttribute('role', 'group');
      spelling.setAttribute('aria-label', 'Spelling review');
      const heading = document.createElement('strong');
      heading.textContent = 'Spelling review';
      spelling.append(heading);
      for (const issue of spellingIssues) {
        const row = document.createElement('div');
        row.className = 'writing-spelling-row';
        const original = document.createElement('span');
        original.textContent = issue.original;
        original.className = 'writing-spelling-word';
        row.append(original);
        for (const text of issue.corrections) {
          const choice = makeChoice({...issue, text, label: text}, true);
          if (!choice) continue;
          choice.setAttribute('aria-label', 'Replace ' + issue.original + ' with ' + text);
          row.append(choice);
        }
        if (row.childElementCount === 1) {
          const note = document.createElement('small');
          note.textContent = 'No close match';
          row.append(note);
        }
        spelling.append(row);
      }
    }
    for (const suggestion of [...suggestions, ...grammarEdits]) {
      const choice = makeChoice(suggestion);
      if (!choice) continue;
      const {text} = suggestion;
      if (!suggestion.reasons) {
        panel.append(choice);
        continue;
      }
      const review = document.createElement('div');
      review.className = 'writing-grammar-item';
      const reason = document.createElement('small');
      reason.textContent = suggestion.reasons.join(' ');
      const original = document.createElement('p');
      original.textContent = 'Original: ' + suggestion.original;
      const preview = document.createElement('p');
      preview.textContent = 'Suggested: ' + text;
      review.append(reason, original, preview, choice);
      grammar.append(review);
    }
    if (grammar.childElementCount) {
      const heading = document.createElement('strong');
      heading.textContent = 'English grammar review';
      grammar.prepend(heading);
      panel.append(grammar);
    }
    if (spellingIssues.length) panel.append(spelling);
    panel.hidden = !spellingIssues.length && !panel.querySelector('button');
  };

  control.addEventListener('focus', () => {
    if (englishDictionary) return;
    loadEnglishDictionary().then(loaded => {
      if (loaded && !dismissed && document.activeElement === control) refresh();
    });
  });
  for (const event of ['focus', 'input', 'click', 'select', 'keyup']) {
    control.addEventListener(event, e => {
      if (event !== 'keyup' || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
        dismissed = false;
        refresh();
        clearTimeout(spellingTimer);
        spellingTimer = setTimeout(() => { if (!dismissed) refresh(true); }, 500);
      }
    });
  }
  control.addEventListener('compositionstart', () => { composing = true; hide(); markSpelling('', []); });
  control.addEventListener('compositionend', () => { composing = false; refresh(true); });
  control.addEventListener('blur', event => {
    if (!panel.contains(event.relatedTarget)) {
      hide();
      markSpelling(control.value, reviewWritingSpelling(control.value));
    }
  });
  panel.addEventListener('focusout', event => {
    if (event.relatedTarget !== control && !panel.contains(event.relatedTarget)) hide();
  });
  const dismiss = event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      control.focus();
      dismissed = true;
      hide();
    }
  };
  control.addEventListener('keydown', dismiss);
  panel.addEventListener('keydown', dismiss);
  control.form?.addEventListener('reset', () => { hide(); markSpelling('', []); });
}
