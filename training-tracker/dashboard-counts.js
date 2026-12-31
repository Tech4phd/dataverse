'use strict';
// Aggregate once, rather than rescanning attendance for every batch and month.
function trainingDashboardCounts(events,rows,present){
 const batch=new Map(),presentMonth=new Map(),batchesMonth=new Map(),status=new Map(),type=new Map(),programme=new Map();
 const add=(m,k,n=1)=>m.set(k,(m.get(k)||0)+n);
 for(const row of rows)add(status,row.attendance);
 for(const row of present){add(batch,row.trainingId);add(presentMonth,String(row.start||'').slice(0,7));add(type,row.type);}
 for(const event of events){
  add(batchesMonth,String(event.start||'').slice(0,7));
  add(programme,event.project||'Programme not recorded',batch.get(event.id)||0);
 }
 return {batch,presentMonth,batchesMonth,status,type,programme};
}
