const spellingAlphabet = 'abcdefghijklmnopqrstuvwxyz';
const spellingVocabulary = new Set(writingWords);
const spellingCache = new Map();

// Bounded Damerau-Levenshtein distance for longer clinical words. The
// comparison operates only on local vocabulary and never changes the input.
function writingEditDistance(a,b,max) {
  if(Math.abs(a.length-b.length)>max)return max+1;
  let older=null, previous=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const current=[i];
    let minimum=i;
    for(let j=1;j<=b.length;j++){
      current[j]=Math.min(current[j-1]+1,previous[j]+1,previous[j-1]+(a[i-1]!==b[j-1]));
      if(older&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])current[j]=Math.min(current[j],older[j-2]+1);
      minimum=Math.min(minimum,current[j]);
    }
    if(minimum>max)return max+1;
    older=previous;previous=current;
  }
  return previous[b.length];
}
function spellingCandidates(word,topic='general') {
  const knownTypo=writingTypos.get(word);
  if(knownTypo)return [knownTypo];
  if(!/^[a-z]{3,42}$/.test(word)||spellingVocabulary.has(word))return null;
  const confidential=isMhpssWritingTopic(topic);
  const words=confidential?[]:(englishDictionary?.alphabetical||[]);
  const contains=candidate=>{
    let low=0,high=words.length;
    while(low<high){const middle=(low+high)>>>1;if(words[middle]<candidate)low=middle+1;else high=middle;}
    return words[low]===candidate;
  };
  if(contains(word))return null;
  const cacheKey=topic+'\0'+word;
  if(!confidential&&spellingCache.has(cacheKey))return spellingCache.get(cacheKey);
  const local=contextIndex(topic).words;
  const distance=word.length>=7?2:1, candidates=new Map();
  // Only complete words with a small edit distance are correction candidates.
  // The context vocabulary is small enough to scan and is cached by topic.
  if(word.length>=4)for(const candidate of local){
    if(!/^[a-z]+$/.test(candidate)||Math.abs(candidate.length-word.length)>distance||candidate.startsWith(word))continue;
    const score=writingEditDistance(word,candidate,distance);
    if(score<=distance)candidates.set(candidate,{score,context:0});
  }
  // Offline's frequent-word list is incomplete. Avoid flagging every rare
  // clinical word; prefer known typos or close context-specific terms there.
  if(!confidential&&englishDictionary&&!englishDictionary.partial){
    const add=candidate=>{
      if(candidate!==word&&!candidate.startsWith(word)&&(spellingVocabulary.has(candidate)||contains(candidate))&&!candidates.has(candidate))
        candidates.set(candidate,{score:1,context:local.has(candidate)?0:1});
    };
    for(let index=0;index<=word.length;index++){
      const prefix=word.slice(0,index),suffix=word.slice(index);
      if(suffix)add(prefix+suffix.slice(1));
      if(suffix.length>=2)add(prefix+suffix[1]+suffix[0]+suffix.slice(2));
      for(const letter of spellingAlphabet){add(prefix+letter+suffix);if(suffix)add(prefix+letter+suffix.slice(1));}
    }
  }
  const rank=candidate=>englishDictionary?.rank.get(candidate)??Number.MAX_SAFE_INTEGER;
  const results=[...candidates.keys()].sort((a,b)=>candidates.get(a).context-candidates.get(b).context||
    candidates.get(a).score-candidates.get(b).score||rank(a)-rank(b)||a.localeCompare(b)).slice(0,3);
  const result=results.length?results:null;
  if(!confidential){if(spellingCache.size>=600)spellingCache.clear();spellingCache.set(cacheKey,result);}
  return result;
}

function reviewWritingSpelling(value, activePosition = -1, topic = 'general') {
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
    // Preserve acronyms, mixed-case clinical codes and source-recorded names.
    if (!knownTypo && (/[A-Z]/.test(original.slice(1)) || medicationWords?.has(key))) continue;
    if(!knownTypo&&original[0]!==original[0].toLowerCase()&&!contextIndex(topic).terms.some(({normalized})=>normalized.split(/[^a-z]+/).some(term=>term.length>=4&&writingEditDistance(key,term,key.length>=7?2:1)<=(key.length>=7?2:1))))continue;
    const corrections = spellingCandidates(key, topic);
    if (!corrections) continue;
    issues.push({original, start, end, corrections: corrections.map(text =>
      /^[A-Z]/.test(original) ? text[0].toUpperCase() + text.slice(1) : text)});
    if(issues.length>=10)break;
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
  frame.className = 'writing-spelling-frame'+(control.tagName==='INPUT'?' writing-single-line':'');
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
    if(control.tagName==='INPUT')overlay.style.lineHeight=Math.max(0,control.clientHeight-parseFloat(style.paddingTop||0)-parseFloat(style.paddingBottom||0))+'px';
    overlay.style.insetInlineStart = control.clientLeft + 'px';
    overlay.style.top = control.clientTop + 'px';
    overlay.style.width = control.clientWidth + 'px';
    overlay.style.height = control.clientHeight + 'px';
    overlay.scrollTop = control.scrollTop;
    overlay.scrollLeft = control.scrollLeft;
  };
  control.addEventListener('scroll', sync);
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(sync);
    control.addEventListener('focus',()=>observer.observe(control));
    control.addEventListener('blur',()=>observer.unobserve(control));
  }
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
