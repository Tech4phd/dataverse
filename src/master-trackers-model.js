// A selected service is always derived from the permanent register code, never
// from a user-supplied cell. Existing register schemas/permissions are unchanged.
const masterTrackerNames = Object.freeze({
 T1:'General Clinical, Emergency & Inpatient Care',
 T2:'Sexual, Reproductive, Maternal & Newborn Health',
 T3:'Nutrition, Immunization & Community Health',
 T4:'Laboratory & Blood Services',
 T5:'Confidential Service Reporting',
 ALL:'Grand Master Tracker'
});
function masterTrackerFor(code){
 const n=Number(String(code).replace(/^CR-/, ''));
 if(!/^CR-\d{3}$/.test(String(code)))throw Error('Unknown master tracker service.');
 if(n===16||n===40)return 'T5';
 if(n>=1&&n<=7||n>=23&&n<=30)return 'T1';
 if(n>=8&&n<=15||n>=31&&n<=39)return 'T2';
 if(n>=17&&n<=22||n===41)return 'T3';
 if(n>=42&&n<=48)return 'T4';
 throw Error('Unknown master tracker service.');
}
function masterServiceContext(register){
 const id=register.formNumber,tracker=masterTrackerFor(id);
 return {id,tracker,category:masterTrackerNames[tracker],service:register.tab};
}
