export function addCvdInputs(schema){
 const labels=['WHO South Asia 2019 non-lab','WHO South Asia 2019 lab','WHO South Asia 2019 both','Recorded clinical assessment','Not assessed'];
 const choices=values=>values.map(value=>({value,label:value}));
 schema.options.cvdNonlabMethod=choices([labels[0],labels[3],labels[4]]);
 schema.options.cvdSingleMethod=choices([labels[0],labels[1],labels[3],labels[4]]);
 schema.options.cvdBothMethod=choices(labels);
 for(const r of schema.registers){
  const opd=r.tab==='OPD',ncd=r.tab==='NCD',hep=r.tab==='Hep-C',emergency=r.department==='emergency',maternity=r.srhKind==='observation';
  if(!(opd||ncd||hep||emergency||maternity))continue;
  const fields=[
   {id:'cvdMethod',label:'CVD assessment method',type:'select',options:opd?'cvdNonlabMethod':ncd?'cvdBothMethod':'cvdSingleMethod',hint:'WHO 2019 South Asia, 10-year first-event risk; age 40–74. Enter verified measurements, not guesses.'},
   ...(maternity?[{id:'srhCvdEligible',label:'Clinician confirms adult WHO chart appropriate (not pregnant)',type:'select',options:'yesno'}]:[]),
   {id:'cvdEstablished',label:'Established cardiovascular disease',type:'select',options:'yesno'},
   {id:'cvdSmoking',label:'Current smoking (WHO chart)',type:'select',options:'yesno'},
   ...(!ncd?[{id:'cvdWeightKg',label:'Measured adult weight for CVD (kg)',type:'number',min:0,max:350},{id:'cvdHeightCm',label:'Measured adult height for CVD (cm)',type:'number',min:0,max:300}]:[]),
   ...(!opd?[{id:'cvdDiabetes',label:'Diagnosed diabetes (WHO chart)',type:'select',options:'yesno'},{id:'cvdCholesterol',label:'Measured total cholesterol (mmol/L)',type:'number',min:0,max:30}]:[])
  ].map(f=>({...f,cvdExtension:true}));
  r.groups.push({title:'WHO South Asia 2019 CVD assessment',fields});
  for(const f of r.groups.flatMap(g=>g.fields)){
    if(f.id==='c29'&&opd||f.id==='c27'&&ncd||f.id==='c28'&&ncd||f.id==='c20'&&hep||f.id==='emergencyCvdRisk'&&emergency||f.id==='srhRecordedCvd'&&maternity){
      f.cvdOutput=true;
      f.hint='Calculated using WHO South Asia 2019 when selected below. Enter a clinician-recorded result only for a recorded clinical assessment.';
    }
  }
 }
}
