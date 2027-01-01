import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {fixture} from './clinical-fixture.mjs';
const {api,props}=fixture(),read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
vm.runInContext(read('src/master-trackers-model.js')+'\nconst masterColumnMap_='+read('src/master-columns.json')+';\n'+read('src/MasterTrackers.gs'),api);
const allowed=new Set(['owner@example.org','admin@example.org']),owner={getEmail:()=> 'owner@example.org'};
const dirs=new Map(),files=new Map(),books=new Map();
const iter=arr=>{let i=0;return {hasNext:()=>i<arr.length,next:()=>arr[i++]};};
let serial=0,foldersCreated=0,filesCreated=0;
function folder(name,parent,access='private'){
 const id='folder-'+(++serial),self={id,name,parent,getId:()=>id,getName:()=>self.name,isTrashed:()=>false,getSharingAccess:()=>access,getOwner:()=>owner,getEditors:()=>[],getViewers:()=>[],getParents:()=>iter(parent?[parent]:[]),
  getFoldersByName:n=>iter([...dirs.values()].filter(d=>d.parent===self&&d.name===n)),getFilesByName:n=>iter([...files.values()].filter(f=>f.parent===self&&f.getName()===n)),
  createFolder(n){foldersCreated++;return folder(n,self)}};
 dirs.set(id,self);return self;
}
const root=folder('approved root',null),historical=folder('2026',root),current=folder('2027',root);
api.masterFolder_=cache=>({folder:root,id:root.id,approved:allowed});
api.DriveApp={Access:{PRIVATE:'private'},getFolderById:id=>{assert(dirs.has(id));return dirs.get(id);},getFileById:id=>{assert(files.has(id));return files.get(id);}};
api.MimeType={GOOGLE_SHEETS:'application/vnd.google-apps.spreadsheet'};
assert.equal(api.masterYearFolder_('2026',new Map()).id,historical.id);
assert.equal(api.masterYearFolder_('2027',new Map()).id,current.id);
const next=api.masterYearFolder_('2028',new Map()),again=api.masterYearFolder_('2028',new Map());
assert.equal(next.id,again.id);assert.equal(foldersCreated,1);
const later=api.masterYearFolder_('2029',new Map());assert.notEqual(later.id,next.id);assert.equal(foldersCreated,2);
assert.equal(api.masterYearFolder_('Unallocated',new Map()).folder.getName(),'Unallocated');
assert.throws(()=>api.masterYearFolder_('../2027',new Map()),/Invalid/);
const unsafe=folder('2030',root,'anyone');assert.throws(()=>api.masterYearFolder_('2030',new Map()),/restricted/);
folder('2031',root);folder('2031',root);assert.throws(()=>api.masterYearFolder_('2031',new Map()),/Duplicate/);
const wrong=folder('2032',historical);props.set('MASTER_YEAR_FOLDER_ID_2032',wrong.id);assert.throws(()=>api.masterYearFolder_('2032',new Map()),/outside/);
function file(name,parent){
 const id='file-'+(++serial),self={id,parent,getName:()=>name,getId:()=>id,isTrashed:()=>false,getSharingAccess:()=> 'private',getOwner:()=>owner,getEditors:()=>[],getViewers:()=>[],getMimeType:()=>api.MimeType.GOOGLE_SHEETS,getParents:()=>iter(self.parent?[self.parent]:[]),moveTo(p){self.parent=p;return self;}};
 files.set(id,self);books.set(id,{getId:()=>id,getSheets:()=>[{getLastRow:()=>0}]});return self;
}
api.masterPartList_=(target,cache)=>{const key='@list:'+target;if(!cache.has(key))cache.set(key,[]);return cache.get(key);};
api.masterHeaderSheet_=(book,target)=>({book,sheet:{},layout:api.masterLayout_(target)});
api.SpreadsheetApp={create(name){filesCreated++;return books.get(file(name,null).id);},openById:id=>books.get(id)};
// Newly created files land in the correct child folder before any write.
const p=api.masterPart_('T1','2028',1,new Map(),true);
assert.equal(files.get(p.id).parent.id,next.id);assert.equal(filesCreated,1);
// Overflow stays in the same year's physical folder.
const p2=api.masterPart_('T1','2028',2,new Map(),true);assert.equal(files.get(p2.id).parent.id,next.id);assert.equal(filesCreated,2);
// Registered old-root file can be relocated once without copying or changing ID.
const legacy=file(api.masterPartTitle_('ALL','2026',1),root);
props.set(api.masterPartKey_('ALL','2026',1),legacy.id);
const relocated=api.masterPart_('ALL','2026',1,new Map(),false);assert.equal(relocated.id,legacy.id);assert.equal(legacy.parent,historical);
// Existing header-only file in the new year is adopted by ID.
const prepared=file(api.masterPartTitle_('T2','2027',1),current);
assert.equal(api.masterPart_('T2','2027',1,new Map(),true).id,prepared.id);
assert.equal(filesCreated,2);
// Never auto-create a second file when an unregistered old-root name exists.
file(api.masterPartTitle_('T3','2027',1),root);assert.throws(()=>api.masterPart_('T3','2027',1,new Map(),true),/Unregistered/);
// Reject incorrect registered parent.
const wrongFile=file(api.masterPartTitle_('T4','2027',1),historical);
props.set(api.masterPartKey_('T4','2027',1),wrongFile.id);assert.throws(()=>api.masterPart_('T4','2027',1,new Map(),false),/outside/);
console.log('PASS 2026/2027 folder adoption, 2028/2029 automatic creation and duplicate prevention, Unallocated, restricted sharing/parent, correct folder for P001/P002, stable ID relocation and old-root collision quarantine.');
// A completely quiet new-year hourly trigger creates the folder even without
// a pending record or source sweep; repeated wakes are idempotent.
api.masterConfigured_=()=>true;
api.Utilities.formatDate=()=> '2033';
const before=foldersCreated;const result=api.runMasterTrackerMaintenance_();assert.equal(result.pending,false);
assert.equal(foldersCreated,before+1);api.runMasterTrackerMaintenance_();assert.equal(foldersCreated,before+1);
console.log('PASS current-year folder created at maintenance wake even when there are no new records.');
