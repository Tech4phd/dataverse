import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const encode=vm.runInNewContext(fs.readFileSync('src/dashboard-binary.js','utf8')+'\ndvBinary_',{TextEncoder,Blob});
for(const n of [0,5,5000]){
 const cols=Array.from({length:18},(_,i)=>({id:'col'+i}));
 const rows=Array.from({length:n},(_,i)=>cols.map((c,j)=>j===0?'001':j===1?'বাংলা':j===2?null:j===3?'':i%3?String(i):null));
 for(const fmt of ['parquet','rds']){
  const data=Buffer.from(await encode(cols,rows,fmt).arrayBuffer());
  assert.equal(data.subarray(0,2).toString(),fmt==='rds'?'X\n':'PA');
  if(process.argv[2])fs.writeFileSync(process.argv[2]+'/test'+n+'.'+fmt,data);
 }
}
console.log('Binary writers passed smoke checks.');
let workbook;
const ctx=vm.createContext({TextEncoder,TextDecoder,Uint8Array,Blob,URL:{createObjectURL:b=>workbook=b},document:{createElement:()=>({click(){}})},setTimeout(){}});
for(const p of ['media/vendor/fflate.js','media/simple-workbook.js'])vm.runInContext(fs.readFileSync(p,'utf8'),ctx);
ctx.downloadSimpleWorkbook(['Form','Code'],[['CR-001','001'],['CR-002','বাংলা'],['CR-001','=A1']],'Data','test.xlsx',0);
const bytes=new Uint8Array(await workbook.arrayBuffer());
const parts=ctx.fflate.unzipSync(bytes),xml=p=>new TextDecoder().decode(parts['xl/'+p+'.xml']);
assert.ok(xml('workbook').includes('CR-002')&&xml('worksheets/sheet2').includes('বাংলা'));
assert.ok(xml('worksheets/sheet1').includes('=A1')&&!xml('worksheets/sheet1').includes('<f>'));
if(process.argv[2])fs.writeFileSync(process.argv[2]+'/multi.xlsx',bytes);
console.log('PASS multi-register workbook.');
