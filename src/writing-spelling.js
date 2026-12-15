const spellingAlphabet = 'abcdefghijklmnopqrstuvwxyz';
const spellingVocabulary = new Set(writingWords);
const spellingCache = new Map();

function spellingCandidates(word) {
  const knownTypo = writingTypos.get(word);
  if (knownTypo) return [knownTypo];
  if (!englishDictionary || !/^[a-z]{3,30}$/.test(word) || spellingVocabulary.has(word)) return null;

  const words = englishDictionary.alphabetical;
  const contains = candidate => {
    let low = 0;
    let high = words.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (words[middle] < candidate) low = middle + 1;
      else high = middle;
    }
    return words[low] === candidate;
  };
  if (contains(word)) return null;
  if (spellingCache.has(word)) return spellingCache.get(word);

  const matches = new Set();
  const add = candidate => {
    if (candidate !== word && (spellingVocabulary.has(candidate) || contains(candidate))) matches.add(candidate);
  };
  for (let index = 0; index <= word.length; index++) {
    const prefix = word.slice(0, index);
    const suffix = word.slice(index);
    if (suffix) add(prefix + suffix.slice(1));
    if (suffix.length >= 2) add(prefix + suffix[1] + suffix[0] + suffix.slice(2));
    for (const letter of spellingAlphabet) {
      add(prefix + letter + suffix);
      if (suffix) add(prefix + letter + suffix.slice(1));
    }
  }
  const rank = candidate => englishDictionary.rank.get(candidate) ?? Number.MAX_SAFE_INTEGER;
  const candidates = [...matches].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)).slice(0, 3);
  if (spellingCache.size >= 400) spellingCache.clear();
  spellingCache.set(word, candidates);
  return candidates;
}

function reviewWritingSpelling(value, activePosition = -1) {
  const issues = [];
  const medicationWords = typeof medicationNames === 'undefined' ? null : clinicalSpellingWords();
  const tokens = /https?:\/\/\S+|www\.\S+|[\p{L}\p{M}\p{N}_@]+(?:[.'’@/-][\p{L}\p{M}\p{N}_@]+)*/gu;
  for (const match of value.matchAll(tokens)) {
    const original = match[0];
    const start = match.index;
    const end = start + original.length;
    if (activePosition > start && activePosition <= end) continue;
    const key = original.toLowerCase().normalize('NFC');
    const knownTypo = writingTypos.has(key);
    if (!knownTypo && (/[A-Z]/.test(original) || medicationWords?.has(key))) continue;
    const corrections = spellingCandidates(key);
    if (!corrections) continue;
    issues.push({original, start, end, corrections: corrections.map(text =>
      /^[A-Z]/.test(original) ? text[0].toUpperCase() + text.slice(1) : text)});
  }
  return issues;
}

let clinicalSpellingVocabulary;
function clinicalSpellingWords() {
  clinicalSpellingVocabulary ??= new Set(medicationNames.join(' ').toLowerCase().match(/[a-z]+/g));
  return clinicalSpellingVocabulary;
}

function makeSpellingOverlay(control) {
  const frame = document.createElement('div');
  frame.className = 'writing-spelling-frame';
  control.before(frame);
  const overlay = document.createElement('div');
  overlay.className = 'writing-spelling-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  frame.append(control, overlay);
  const sync = () => {
    if (overlay.hidden || !control.isConnected) return;
    const style = getComputedStyle(control);
    for (const property of ['font', 'lineHeight', 'letterSpacing', 'wordSpacing', 'textAlign', 'direction',
      'padding', 'tabSize', 'textIndent', 'textTransform', 'fontKerning', 'fontFeatureSettings']) {
      overlay.style[property] = style[property];
    }
    overlay.style.insetInlineStart = control.clientLeft + 'px';
    overlay.style.top = control.clientTop + 'px';
    overlay.style.width = control.clientWidth + 'px';
    overlay.style.height = control.clientHeight + 'px';
    overlay.scrollTop = control.scrollTop;
    overlay.scrollLeft = control.scrollLeft;
  };
  control.addEventListener('scroll', sync);
  const observer = new ResizeObserver(sync);
  control.addEventListener('focus', () => observer.observe(control));
  control.addEventListener('blur', () => observer.unobserve(control));
  overlay.hidden = true;
  return (value, issues) => {
    overlay.replaceChildren();
    overlay.hidden = !issues.length;
    if (overlay.hidden) return;
    let offset = 0;
    for (const issue of issues) {
      const mark = document.createElement('mark');
      mark.textContent = issue.original;
      overlay.append(value.slice(offset, issue.start), mark);
      offset = issue.end;
    }
    overlay.append(value.slice(offset) + '\u200b');
    sync();
  };
}
