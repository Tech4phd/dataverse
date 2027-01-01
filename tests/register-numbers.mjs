import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {schema} from './clinical-fixture.mjs';
const source=readFileSync(new URL('../src/abbreviations.js',import.meta.url),'utf8');
const {formNumbers,title}=runInNewContext(source+'\n({formNumbers:dataverseFormNumbers,title:dataverseRegisterTitle})');
assert.equal(Object.keys(formNumbers).length,48);
assert.equal(new Set(Object.values(formNumbers)).size,48);
assert.equal(formNumbers.OPD,'CR-001');
assert.equal(formNumbers.MHPSS,'CR-040');
assert.equal(formNumbers['Lab Measles Sample'],'CR-048');
for(const r of schema.registers){
 assert.equal(r.formNumber,formNumbers[r.tab],r.tab);
 assert.ok(title(r).startsWith(r.formNumber+' · '),r.tab);
 const offline=readFileSync(new URL('../'+r.offlineTemplate,import.meta.url),'utf8');
 assert.ok(offline.includes('"formNumber":"'+r.formNumber+'"'));
}
console.log('PASS 48 stable unique register numbers including confidential MHPSS; 47 numbered offline schemas.');
