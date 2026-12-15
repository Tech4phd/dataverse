// Rules operate on prose locally. Keep replacements narrow so that clinical facts,
// names, units, abbreviations and quoted text are not rewritten by inference.
const grammarRules = [
  [/\b(I) (is|are)\b/gi, '$1 am', 'Use “am” with “I”.'],
  [/^(he|she|it|(?:the|this) (?:patient|child|participant|clinician|photo)) (are|were|have|do)\b/gi,
    (_, subject, verb) => subject + ' ' + ({are:'is', were:'was', have:'has', do:'does'})[verb.toLowerCase()],
    'Use a singular verb for this subject.'],
  [/^(we|they|you|the (?:patients|children|participants|photos)) (is|was|has|does)\b/gi,
    (_, subject, verb) => subject + ' ' + ({is:'are', was:'were', has:'have', does:'do'})[verb.toLowerCase()],
    'Use the verb form that agrees with this subject.'],
  [/^(he|she|it|(?:the|this) (?:patient|child|participant|clinician|photo)) (report|show|need|receive|require)\b/gi,
    '$1 $2s', 'Add “s” to the present-tense verb for this singular subject.'],
  [/\b(I|we|they|you) (?:goes|reports|shows|needs|receives)\b/gi,
    match => match.slice(0, -1).replace(/goe$/i, 'go'), 'Use the base verb with this subject.'],
  [/\b(does|did) (has|goes|went)\b/gi, (_, auxiliary, verb) =>
    auxiliary + ' ' + (verb.toLowerCase() === 'has' ? 'have' : 'go'), 'Use the base verb after “does” or “did”.'],
  [/\b(this|that) (patients|children|participants|photos)\b/gi, (_, word, noun) =>
    (word.toLowerCase() === 'this' ? 'these' : 'those') + ' ' + noun, 'Use “these” or “those” before a plural noun.'],
  [/\b(a) (appointment|assessment|example|event|injury|interview|observation|operation|outreach)\b/gi, '$1n $2',
    'Use “an” before this vowel sound.'],
  [/\ban (child|clinic|facility|hospital|patient|photo|referral|service|visit)\b/gi, 'a $1',
    'Use “a” before this consonant sound.'],
  [/\b(could|might|must|should|would) of\b/gi, '$1 have', 'Use “have” after this modal verb.'],
  [/\b(the|and|of|to|with) +\1\b/gi, '$1', 'Remove the repeated word.'],
  [/ +([,!?;])/g, '$1', 'Remove the space before punctuation.'],
  [/([,;!?])(?=[a-zA-Z])/g, '$1 ', 'Add a space after punctuation.'],
  [/(?<=\p{L}) {2,}(?=\p{L})/gu, ' ', 'Use one space between words.']
];

function reviewWritingSentence(sentence) {
  const reasons = [];
  // Skip protected spans when applying language rules, while keeping the exact text.
  const protectedSpan = /("(?:[^"\n])*"|“[^”\n]*”|\b(?:https?:\/\/|www\.)\S+|\S+@\S+|\b\w*[\d_]\w*(?:[./:-]\w+)*)/gu;
  const parts = sentence.split(protectedSpan);
  for (let index = 0; index < parts.length; index += 2) {
    let text = parts[index];
    for (const [pattern, replacement, reason] of grammarRules) {
      const revised = text.replace(pattern, replacement);
      if (revised !== text && !reasons.includes(reason)) reasons.push(reason);
      text = revised;
    }
    parts[index] = text;
  }

  let corrected = parts.join('');
  if (/^[a-z]{2,}\s+[a-z]{2,}\s+[a-z]{2,}/.test(corrected)) {
    corrected = corrected[0].toUpperCase() + corrected.slice(1);
    reasons.push('Start the sentence with a capital letter.');
  }
  return {corrected, reasons};
}

function reviewWritingGrammar(value) {
  const suggestions = [];
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('en', {granularity:'sentence'}) : null;
  for (const paragraph of value.matchAll(/[^\r\n]+/g)) {
    const segments = segmenter ? segmenter.segment(paragraph[0]) : [{index:0, segment:paragraph[0]}];
    const sentenceEdits = [];
    for (const {index, segment} of segments) {
      const original = segment.trim();
      if (!original || !/[a-z]/i.test(original)) continue;
      const {corrected, reasons} = reviewWritingSentence(original);
      if (original === corrected) continue;
      const start = paragraph.index + index + segment.indexOf(original);
      sentenceEdits.push({label:'Use corrected sentence', original, text:corrected, reasons, start, end:start + original.length});
    }
    suggestions.push(...sentenceEdits);
    if (sentenceEdits.length > 1) {
      const start = paragraph.index;
      let text = paragraph[0];
      for (const edit of [...sentenceEdits].reverse()) {
        text = text.slice(0, edit.start - start) + edit.text + text.slice(edit.end - start);
      }
      suggestions.push({label:'Use corrected paragraph', original:paragraph[0], text,
        reasons:[...new Set(sentenceEdits.flatMap(edit => edit.reasons))], start, end:start + paragraph[0].length});
    }
  }
  return suggestions;
}
