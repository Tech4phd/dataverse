import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const context=vm.createContext({});
vm.runInContext(['src/writing-grammar.js','src/writing-assist.js','src/writing-spelling.js'].map(read).join('\n'),context);
const run=src=>vm.runInContext(src,context);
for(const [topic,prefix,expected] of [
 ['mhpssClinical','psychoeduc','psychoeducation'],['mhpssFollowup','home vis','home visit'],
 ['mhpssMedication','medication hist','medication history'],['mhpssStaff','community awareness','community awareness'],
 ['mhpssCorrection','transcription e','transcription error']
]){
 const match=run('writingSuggestions('+JSON.stringify(prefix)+','+prefix.length+','+JSON.stringify(topic)+').map(s=>s.text.toLowerCase())');
 if(prefix!==expected)assert.ok(match.some(x=>x.includes(expected)),topic+': '+match);
}
assert.ok(run("writingSuggestions('',0,'mhpssClinical').some(s=>s.text==='The participant reported ')"));
assert.ok(run("spellingCandidates('psychosocil','mhpssClinical').includes('psychosocial')"));
assert.equal(run("spellingCache.size"),0,'MHPSS typed terms must not remain in global cache');
assert.equal(run("writingSuggestions('depre',5,'mhpssClinical').some(s=>/depression/i.test(s.text))"),false,'No diagnostic completion');
assert.equal(run("writingSuggestions('diazep',6,'mhpssMedication').some(s=>/diazepam/i.test(s.text))"),false,'No medication-name prescribing suggestions');
assert.equal(run("reviewWritingSentence('The participant are present').corrected"),'The participant is present');
const protectedFields=['chwHouseholdRef','chwMajhi','chwStaffId','chwPatientName','chwContact'];
for(const id of protectedFields)assert.equal(run('clinicalWritingTopic('+JSON.stringify({id,type:'text',label:id})+',{tab:"CHW Outreach"})'),'');
for(const [id,topic] of Object.entries({chwOtherNcd:'diagnosis:ncd',chwOtherDisease:'diagnosis:chw',chwNeedOther:'notes:chw',chwReferralReason:'referral:chw',chwReferralDestination:'facility',chwFollowupNotes:'followup:chw',chwRemarks:'notes:chw'}))
 assert.equal(run('clinicalWritingTopic('+JSON.stringify({id,type:'text',label:id})+',{tab:"CHW Outreach"})'),topic);
console.log('PASS MHPSS contextual completions, local spelling/grammar, no diagnosis/medicine names, no shared sensitive cache; CHW topic/protected fields');
