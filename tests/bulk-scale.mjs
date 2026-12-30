import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
import {performance} from 'node:perf_hooks';
const c=fs.readFileSync('src/clinical-entry.js','utf8'), b=fs.readFileSync('src/bulk-entry.js','utf8');
const source=c.slice(c.indexOf('function compatibleEntryHeaders('),c.indexOf('function clinicalKey('))+c.slice(c.indexOf('function differentIdentity('),c.indexOf('function entryCheck('))+b.slice(b.indexOf('function excelSelection('),b.indexOf('const clinicalToday'))+b.slice(b.indexOf('function entryChunks('),b.indexOf('async function runBatch('));
const sandbox={crypto:{randomUUID},clinicalKey:x=>String(x).toLowerCase().trim()};
vm.createContext(sandbox);vm.runInContext(source,sandbox);
const {excelSelection,entryChunks,entryPayload,visitMatchIndex,batchRelationships,sameVisit}=sandbox;
const columns=Array.from({length:24},(_,i)=>({header:'Field '+i,id:'f'+i}));
const rows=50000, header=columns.map(c=>c.header).join('\t');
const t=performance.now();
const data=excelSelection(header+'\n'+Array.from({length:rows},(_,i)=>columns.map((c,j)=>j===0?'TEST-'+String(i).padStart(7,'0'):j===1?'"Synthetic\nrecord"':'value '+j).join('\t')).join('\n'),columns);
assert.equal(data.length,50000);assert.equal(data.at(-1).number,50001);assert.equal(data[0].data.f1,'Synthetic\nrecord');assert.equal(new Set(data.map(x=>x.id)).size,rows);
const chunks=entryChunks(data.map(entryPayload));assert.equal(chunks.reduce((n,c)=>n+c.length,0),rows);assert.ok(chunks.every(c=>c.length<=100&&JSON.stringify(c).length<=122000));
const visits=data.map((_,i)=>({visit:{patient:'P'+i,key:'nid:TEST-'+i,name:'Synthetic',sex:'F',dob:'2000-01-01',date:'2025-01-01',time:'08:00'}}));
let r=batchRelationships(visits);assert.equal(r.conflicts.size,0);assert.equal(r.duplicates.size,0);
const repeated={visit:{...visits[3].visit}};const contradictory={visit:{...visits[900].visit,sex:'M',date:'2025-02-01'}};visits.push(repeated,contradictory);r=batchRelationships(visits);assert.ok(r.duplicates.has(visits[3])&&r.duplicates.has(repeated));assert.ok(r.conflicts.has(visits[900])&&r.conflicts.has(contradictory));
const small=Array.from({length:256},(_,i)=>({patient:i%3?'P'+(i%5):'',key:i%4?'nid:'+(i%7):'',name:i%2?'Test':'Other',sex:i%5?'F':'M',dob:i%3?'2000-01-01':'',date:i%8?'2025-01-01':'2025-02-01',time:i%3?'08:00':''}));
const idx=visitMatchIndex(small);for(const x of small){assert.equal(idx.matches(x,true),small.some(y=>y!==x&&Boolean(sameVisit(x,y))));}
assert.throws(()=>excelSelection(header+'\n'+Array(23).fill('x').join('\t'),columns),/missing columns/);assert.throws(()=>excelSelection(header+'\n"broken',columns),/Incomplete/);
console.log('50,000 synthetic rows, '+chunks.length+' bounded requests, cross-chunk DQA verified in '+Math.round(performance.now()-t)+' ms.');

