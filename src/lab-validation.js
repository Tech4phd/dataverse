// DQA and traceability only. Compatibility is recorded from the laboratory;
// blood group alone cannot establish transfusion suitability.
function labUnitKey(v){return String(v||'').trim().replace(/\s+/g,' ').toUpperCase();}
function labIdentifierValid(v){
 return typeof v==='string'&&/^[\p{L}\p{N}][\p{L}\p{N} ._:/+()\-]{0,119}$/u.test(v)&&
 !/^(?:0+|na|n\/a|unknown|none|not mentioned|not documented|null)$/i.test(v)&&
 !/^[+-]?\d+(\.\d+)?e[+-]?\d+$/i.test(v);
}
function labRowValidation(register,input,values,errors,warnings,dobValid,serviceDate,today){
 if(register.tab!=='Lab Blood Transfusion Issue')return;
 if(values.labBagNo&&!labIdentifierValid(values.labBagNo))errors.labBagNo='Enter the full unique unit identifier exactly as printed on the label; no placeholders or scientific notation.';
 if(values.labFacilityReg&&!labIdentifierValid(values.labFacilityReg))errors.labFacilityReg='Enter the recorded hospital admission or temporary registration identifier.';
 if(values.ipdAdmissionRef&&!/^[1-9]\d{0,14}$/.test(values.ipdAdmissionRef))errors.ipdAdmissionRef='Enter the saved IPD admission serial (positive whole number).';
 if(values.labBagNo&&values.labFacilityReg&&labUnitKey(values.labBagNo)===labUnitKey(values.labFacilityReg))errors.labFacilityReg='Bag number and patient admission registration number are separate identifiers. Verify both.';
 if(validDate(values.c2)&&values.c2===today&&values.labIssueTime&&/^\d{2}:\d{2}$/.test(values.labIssueTime)&&Date.parse(values.c2+'T'+values.labIssueTime+':00+06:00')>Date.now()+60000)
   errors.labIssueTime='Recorded issue time cannot be in the future (Bangladesh time).';
 const known=v=>v&&v!=='Not mentioned';
 const mismatch=known(values.labBagGroup)&&known(values.labPatientGroup)&&values.labBagGroup!==values.labPatientGroup;
 if(values.labCompatibility==='No'||values.labCompatibility==='Not documented'){
   if(!values.labRemarks)errors.labRemarks='Record the documented discrepancy, missing result or authorised review details; do not invent compatibility.';
   warnings.push('Compatibility is negative or undocumented. This historical register does not authorize issuing or administering blood. Escalate the documented discrepancy under the facility SOP.');
 }
 if(mismatch)warnings.push('Bag and patient blood groups differ. Verify the component, labels and actual laboratory compatibility record. Group difference alone does not determine compatibility.');
 if((values.labBagGroup==='Not mentioned'||values.labPatientGroup==='Not mentioned')&&values.labCompatibility==='Yes'){
   if(!values.labRemarks)errors.labRemarks='Explain the missing blood group documentation or correct the entry.';
   warnings.push('Compatibility is recorded as Yes but a blood group is not documented. Recheck the source, not a calculated result.');
 }
 if(values.labComponent==='Not documented'||values.labWard==='Not documented'){
   if(!values.labRemarks)errors.labRemarks='Document the missing component or ward information.';
   warnings.push('Component or ward is not documented. Verify the issue source for traceability.');
 }
}
