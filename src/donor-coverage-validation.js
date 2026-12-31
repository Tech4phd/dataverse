// Shared online/offline/bulk/server validation for optional documented facts.
// Pass unsanitized input as values (or additionally call with raw input) so
// contradictory hidden values fail closed instead of being silently accepted.
function donorCoverageCheck(register,values,errors,today){
 const fields=(register.groups||[]).flatMap(group=>group.fields||[]).filter(f=>f.donorExtension);
 if(!fields.length)return;
 const has=id=>fields.some(f=>f.id===id);
 const v=id=>String(values[id]??'').trim();
 const present=id=>v(id)!=='';
 const bad=(id,text)=>{if(!errors[id])errors[id]=text;};
 const iso=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
 const day=v(register.serviceDateField||'c2');
 const todayIso=String(today||'').slice(0,10);
 const dateCheck=(id,min,max)=>{if(!has(id)||!present(id))return;const x=v(id);if(!iso(x))bad(id,'Enter a valid documented date.');else if(iso(min)&&x<min)bad(id,'Date cannot precede the original service date.');else if(iso(max)&&x>max)bad(id,'Date cannot be later than today.');};
 for(const field of fields){
  const id=field.id;if(field.when&&present(id)&&v(field.when)!==String(field.whenValue||'Yes'))bad(id,'Clear this value or correct its documented parent selection.');
  if(field.required&&field.when&&v(field.when)===String(field.whenValue||'Yes')&&!present(id))bad(id,'Enter the documented verification detail.');
 }
 if(has('donorSamOutcomeDate')){
  dateCheck('donorSamOutcomeDate',day,todayIso);
  if(present('donorSamOutcomeDate')&&!present('donorSamEpisodeOutcome'))bad('donorSamEpisodeOutcome','Record the documented treatment status or remove its date.');
  if(v('donorSamEpisodeOutcome')&&v('donorSamEpisodeOutcome')!=='Ongoing treatment'&&v('donorSamEpisodeOutcome')!=='Unknown / not documented'&&v('ipdExitDate')&&v('donorSamOutcomeDate')&&iso(v('ipdExitDate'))&&v('donorSamOutcomeDate')>v('ipdExitDate'))bad('donorSamOutcomeDate','Verify outcome date: cannot be after the recorded inpatient exit.');
 }
 if(has('donorOtpLinkDate'))dateCheck('donorOtpLinkDate',day,todayIso);
 if(has('donorCaregiverCode')&&present('donorCaregiverCode')){
  const code=v('donorCaregiverCode');
  if(!/^[A-Za-z][A-Za-z0-9._/-]{2,39}$/.test(code)||/^PHD-/i.test(code)||/\d{10,}/.test(code)||code.toUpperCase()===v('patientId').toUpperCase())bad('donorCaregiverCode','Use only an approved pseudonymous program code, not names, national ID, phone or ordinary Patient ID.');
 }
 if(has('srhAncRef')&&present('srhAncRef')&&!/^\d+$/.test(v('srhAncRef')))bad('srhAncRef','Use the saved numeric ANC register serial.');
 if(has('donorOtpEvidence')&&present('donorOtpEvidence')&&/(?:https?:\/\/|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|\d{10,})/i.test(v('donorOtpEvidence')))bad('donorOtpEvidence','Use a non-identifying verification reference, not contact details or links.');
}
