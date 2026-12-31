// Numeric risk values transcribed from WHO South Asia 2019 risk charts, pages 1–2.
// https://www.who.int/docs/default-source/cardiovascular-diseases/south-asia.pdf
// Age groups 70–74 down to 40–44; SBP high→low; four sex/smoking groups.
const WHO_SOUTH_ASIA_2019 = {"labNoDm":[[22,24,27,30,33,28,31,34,37,41,18,19,20,21,22,25,26,28,29,30],[18,20,23,25,28,23,26,28,31,35,15,16,17,18,19,21,22,24,25,26],[15,17,19,21,23,19,21,24,27,29,13,14,14,15,16,18,19,20,21,22],[13,14,16,17,19,16,18,20,22,25,11,12,12,13,13,15,16,17,18,19],[10,12,13,14,16,13,15,17,18,21,9,10,10,11,11,13,14,14,15,16],[17,19,21,24,27,23,26,29,32,36,14,15,16,17,18,21,22,23,25,27],[14,16,18,20,22,19,21,24,27,30,12,12,13,14,15,17,19,20,21,22],[11,13,14,16,18,16,17,20,22,25,10,10,11,12,12,15,16,17,18,19],[9,10,12,13,15,13,14,16,18,20,8,8,9,10,10,12,13,14,15,16],[8,8,9,11,12,10,12,13,15,17,7,7,7,8,8,10,11,11,12,13],[13,15,17,19,22,19,22,24,28,32,11,11,12,13,14,17,19,20,21,23],[11,12,14,15,18,15,17,20,23,26,9,9,10,11,12,14,15,16,18,19],[9,10,11,12,14,12,14,16,18,21,7,8,8,9,9,12,13,14,15,16],[7,8,9,10,11,10,11,13,15,17,6,6,7,7,8,10,10,11,12,13],[5,6,7,8,9,8,9,10,12,14,5,5,5,6,6,8,8,9,10,11],[10,12,13,15,18,16,18,21,24,27,8,9,9,10,11,14,16,17,18,20],[8,9,11,12,14,12,14,16,19,22,7,7,8,8,9,12,13,14,15,16],[6,7,8,9,11,10,11,13,15,18,5,6,6,7,7,9,10,11,12,13],[5,6,6,7,9,8,9,10,12,14,4,4,5,5,6,7,8,9,10,11],[4,4,5,6,7,6,7,8,9,11,3,4,4,4,5,6,6,7,8,9],[8,9,11,12,14,13,15,17,20,24,6,7,7,8,9,12,13,14,16,17],[6,7,8,9,11,10,12,14,16,19,5,5,6,6,7,9,10,11,13,14],[5,5,6,7,9,8,9,10,12,15,4,4,5,5,5,7,8,9,10,11],[4,4,5,6,7,6,7,8,9,11,3,3,4,4,4,6,6,7,8,9],[3,3,4,4,5,5,5,6,7,9,2,3,3,3,3,5,5,6,6,7],[6,7,8,10,11,11,13,15,17,21,5,5,6,6,7,10,11,12,13,15],[5,5,6,7,9,8,9,11,13,16,4,4,4,5,5,8,8,9,10,12],[4,4,5,6,7,6,7,8,10,12,3,3,3,4,4,6,7,7,8,9],[3,3,4,4,5,5,5,6,8,9,2,2,3,3,3,5,5,6,6,7],[2,2,3,3,4,3,4,5,6,7,2,2,2,2,2,3,4,4,5,6],[5,6,7,8,9,9,10,12,15,18,4,4,4,5,6,8,9,10,11,13],[4,4,5,6,7,7,8,9,11,13,3,3,3,4,4,6,7,8,9,10],[3,3,4,4,5,5,6,7,8,10,2,2,3,3,3,5,5,6,7,8],[2,2,3,3,4,4,4,5,6,8,2,2,2,2,2,3,4,4,5,6],[1,2,2,2,3,3,3,4,5,6,1,1,1,2,2,3,3,3,4,5]],"labDm":[[30,33,36,40,44,37,41,45,50,54,27,28,29,31,33,36,38,40,42,44],[25,28,31,34,38,32,35,39,43,47,23,24,25,27,28,31,33,35,36,38],[21,23,26,29,32,27,30,33,36,40,20,21,22,23,24,27,28,30,31,33],[18,19,22,24,27,22,25,28,31,34,17,17,18,19,20,23,24,26,27,28],[15,16,18,20,23,19,21,23,26,29,14,15,16,16,17,20,21,22,23,24],[25,28,31,35,39,33,37,41,45,51,22,23,25,26,28,32,34,36,39,41],[20,23,26,29,32,27,31,34,38,43,18,20,21,22,24,28,29,31,33,35],[17,19,21,24,27,23,25,29,32,36,15,16,17,19,20,23,25,26,28,30],[14,15,17,20,22,19,21,24,27,30,13,14,15,16,17,20,21,22,24,25],[11,12,14,16,18,15,17,19,22,25,11,11,12,13,14,16,17,19,20,21],[20,23,26,30,34,29,33,37,42,47,18,19,21,22,24,29,31,33,36,38],[16,19,21,24,28,24,27,30,35,39,15,16,17,18,20,24,26,28,30,32],[13,15,17,20,22,19,22,25,28,32,12,13,14,15,16,20,21,23,25,27],[11,12,14,16,18,15,18,20,23,27,10,11,12,12,13,16,18,19,21,23],[8,10,11,13,15,12,14,16,19,22,8,9,9,10,11,14,15,16,17,19],[17,19,22,25,29,25,29,33,38,44,15,16,17,19,20,26,28,30,33,36],[13,15,17,20,23,20,23,27,31,36,12,13,14,15,17,21,23,25,27,30],[10,12,14,16,19,16,19,21,25,29,10,10,11,12,13,17,19,20,22,25],[8,9,11,13,15,13,15,17,20,23,8,8,9,10,11,14,15,17,18,20],[6,7,8,10,12,10,12,13,16,19,6,7,7,8,9,11,12,13,15,16],[14,16,18,21,25,22,26,30,35,40,12,13,14,16,17,23,25,27,30,33],[11,12,14,17,20,18,20,24,28,32,10,10,11,13,14,18,20,22,25,27],[8,10,11,13,15,14,16,18,22,26,7,8,9,10,11,15,16,18,20,22],[6,7,9,10,12,11,12,14,17,20,6,6,7,8,9,12,13,14,16,18],[5,6,7,8,9,8,9,11,13,16,5,5,6,6,7,9,10,11,13,14],[12,13,15,18,21,20,23,27,31,37,10,11,12,13,15,20,22,25,28,31],[9,10,12,14,16,15,18,21,25,29,8,8,9,10,12,16,18,20,22,25],[7,8,9,11,13,12,13,16,19,23,6,6,7,8,9,12,14,16,18,20],[5,6,7,8,10,9,10,12,15,18,4,5,6,6,7,10,11,12,14,16],[4,4,5,6,7,7,8,9,11,14,3,4,4,5,5,8,8,10,11,12],[10,11,13,15,18,17,20,24,28,34,8,9,10,11,13,18,20,23,25,29],[7,8,10,11,14,13,15,18,22,27,6,7,8,9,10,14,16,18,20,23],[5,6,7,9,10,10,11,14,17,20,5,5,6,7,7,11,12,14,16,18],[4,5,5,6,8,7,9,10,12,15,3,4,4,5,6,8,9,11,12,14],[3,3,4,5,6,5,6,8,9,12,3,3,3,4,4,6,7,8,9,11]],"nonLab":[[24,26,28,30,32,31,33,35,37,40,21,21,22,23,24,29,30,31,32,33],[20,22,23,25,27,26,28,30,32,34,17,18,19,19,20,25,26,26,27,28],[17,18,19,21,22,22,23,25,27,28,15,15,16,16,17,21,22,22,23,24],[14,15,16,17,18,18,19,21,22,24,12,13,13,14,14,18,18,19,20,20],[11,12,13,14,15,15,16,17,18,20,10,11,11,12,12,15,15,16,17,17],[19,20,22,24,26,26,28,30,33,36,16,17,18,18,19,25,26,27,28,29],[15,17,18,20,22,21,23,25,27,30,13,14,14,15,16,21,21,22,23,24],[12,14,15,16,18,17,19,21,22,25,11,11,12,12,13,17,18,19,19,20],[10,11,12,13,14,14,15,17,18,20,9,9,10,10,11,14,15,15,16,17],[8,9,10,11,12,11,12,14,15,16,7,8,8,8,9,12,12,13,13,14],[15,16,18,20,22,21,24,26,29,32,13,13,14,14,15,21,22,23,24,26],[12,13,14,16,18,17,19,21,24,26,10,11,11,12,12,17,18,19,20,21],[9,10,11,13,14,14,15,17,19,21,8,9,9,9,10,14,15,15,16,17],[7,8,9,10,11,11,12,14,15,17,7,7,7,8,8,11,12,12,13,14],[6,6,7,8,9,9,10,11,12,13,5,5,6,6,6,9,9,10,11,11],[11,13,14,16,18,18,20,23,26,29,10,10,11,11,12,18,19,20,21,22],[9,10,11,13,14,14,16,18,20,23,8,8,9,9,10,14,15,16,17,18],[7,8,9,10,11,11,12,14,16,18,6,6,7,7,7,11,12,13,13,14],[5,6,7,8,9,9,10,11,12,14,5,5,5,6,6,9,9,10,11,11],[4,5,5,6,7,7,7,8,10,11,4,4,4,4,5,7,7,8,8,9],[9,10,11,13,15,15,17,20,22,26,8,8,9,9,10,15,16,17,18,19],[7,8,9,10,11,11,13,15,17,20,6,6,7,7,7,12,13,13,14,15],[5,6,7,8,9,9,10,12,13,15,5,5,5,5,6,9,10,10,11,12],[4,4,5,6,7,7,8,9,10,12,3,4,4,4,4,7,7,8,9,9],[3,3,4,4,5,5,6,7,8,9,3,3,3,3,3,5,6,6,7,7],[7,8,9,11,12,12,14,17,20,23,6,6,7,7,8,13,14,15,16,17],[5,6,7,8,9,9,11,13,15,17,5,5,5,5,6,10,10,11,12,13],[4,4,5,6,7,7,8,9,11,13,3,4,4,4,4,7,8,8,9,10],[3,3,4,4,5,5,6,7,8,10,2,3,3,3,3,6,6,6,7,7],[2,2,3,3,4,4,4,5,6,7,2,2,2,2,2,4,4,5,5,6],[5,6,7,9,10,10,12,14,17,20,5,5,5,6,6,11,12,13,14,15],[4,5,5,6,7,8,9,11,13,15,3,4,4,4,4,8,9,9,10,11],[3,3,4,5,5,5,6,8,9,11,2,3,3,3,3,6,6,7,7,8],[2,2,3,3,4,4,5,6,7,8,2,2,2,2,2,4,5,5,6,6],[2,2,2,2,3,3,3,4,5,6,1,1,1,2,2,3,3,4,4,4]]};

// WHO numeric chart lookup; no interpolation/extrapolation, no treatment decision.
function whoCvdRisk2019({method,age,sex,smoking,sbp,bmi,diabetes,cholesterol,established}) {
  if(!Number.isInteger(age)||age<40||age>74||!['Male','Female'].includes(sex)||
      !['Yes','No'].includes(smoking)||established!=='No'||!Number.isFinite(sbp)||sbp<60||sbp>300)return null;
  let chart,column;
  if(method==='lab'){
    if(!['Yes','No'].includes(diabetes)||!Number.isFinite(cholesterol)||cholesterol<=0||cholesterol>30)return null;
    chart=diabetes==='Yes'?WHO_SOUTH_ASIA_2019.labDm:WHO_SOUTH_ASIA_2019.labNoDm;
    column=cholesterol<4?0:cholesterol<5?1:cholesterol<6?2:cholesterol<7?3:4;
  }else if(method==='nonlab'){
    if(!Number.isFinite(bmi)||bmi<=0||bmi>100)return null;
    chart=WHO_SOUTH_ASIA_2019.nonLab;column=bmi<20?0:bmi<25?1:bmi<30?2:bmi<35?3:4;
  }else return null;
  const band=14-Math.floor(age/5), row=sbp>=180?0:sbp>=160?1:sbp>=140?2:sbp>=120?3:4;
  const group=(sex==='Female'?2:0)+(smoking==='Yes'?1:0);
  return chart[band*5+row][group*5+column];
}
function whoRiskFields(register){
  return register.tab==='OPD'?{nonlab:'c29',bp:'c15'}:
    register.tab==='NCD'?{lab:'c27',nonlab:'c28',bp:'c15'}:
    register.tab==='Hep-C'?{single:'c20',bp:'c13'}:
    register.department==='emergency'?{single:'emergencyCvdRisk',bp:'c15'}:register.srhKind==='observation'?{single:'srhRecordedCvd',bp:'c15'}:null;
}
function whoRiskMode(mode){return ['WHO South Asia 2019 non-lab','WHO South Asia 2019 lab','WHO South Asia 2019 both'].includes(mode);}
function whoRiskAssessment(register,values,errors={}){
  const ids=whoRiskFields(register);if(!ids)return null;
  const mode=values.cvdMethod; if(!whoRiskMode(mode))return null;
  const wantLab=mode.endsWith(' lab')||mode.endsWith(' both'), wantNonlab=mode.endsWith(' non-lab')||mode.endsWith(' both');
  const outputs=[ids.lab,ids.nonlab,ids.single].filter(Boolean), scores={}, issues={};
  const issue=(id,message)=>{issues[id]=message;};
  const a=/^(\d+) (years|months)$/.exec(String(values[register.ageField]||''));
  const age=a?(a[2]==='years'?Number(a[1]):Math.floor(Number(a[1])/12)):NaN;
  const bp=/^(\d{1,3})\s*\/\s*(\d{1,3})$/.exec(String(values[ids.bp]||''));
  const sbp=bp&&Number(bp[1])>Number(bp[2])?Number(bp[1]):NaN;
  const weight=register.tab==='NCD'?Number(values.c43):Number(values.cvdWeightKg);
  const height=register.tab==='NCD'?Number(values.c44):Number(values.cvdHeightCm);
  const bmi=weight>0&&height>0?weight/(height/100)**2:NaN;
  if(!Number.isInteger(age)||age<40||age>74||errors[register.ageField]||errors.dob)issue('cvdMethod','WHO chart applies to confirmed age 40–74 years. Choose Not assessed if ineligible.');
  if(!['Male','Female'].includes(values.c5)||errors.c5)issue('c5','WHO chart requires recorded male or female sex.');
  if(register.srhKind==='observation'&&values.srhCvdEligible!=='Yes')issue('srhCvdEligible','Confirm clinically appropriate adult WHO risk assessment outside pregnancy. Otherwise select Not assessed.');
  if(values.cvdEstablished!=='No')issue('cvdEstablished','WHO primary prevention chart requires confirmed absence of established CVD. Choose Not assessed if ineligible.');
  if(!['Yes','No'].includes(values.cvdSmoking))issue('cvdSmoking','Record current cigarette/tobacco smoking status.');
  if(!Number.isFinite(sbp)||sbp<60||sbp>300||errors[ids.bp])issue(ids.bp,'Enter verified systolic/diastolic BP in mmHg for the WHO chart.');
  if(wantNonlab){
    if(!Number.isFinite(bmi)||bmi<=0||bmi>100||
      (register.tab==='NCD'?(errors.c43||errors.c44):(errors.cvdWeightKg||errors.cvdHeightCm)))
      issue('cvdMethod','Enter verified weight and height for the WHO non-lab calculation.');
    if(!ids.nonlab&&!ids.single)issue('cvdMethod','This register does not support non-lab risk.');
  }
  if(wantLab){
    if(!['Yes','No'].includes(values.cvdDiabetes))issue('cvdDiabetes','Record diagnosed diabetes status.');
    if(!(Number(values.cvdCholesterol)>0)||Number(values.cvdCholesterol)>30||errors.cvdCholesterol)issue('cvdCholesterol','Enter measured total cholesterol in mmol/L.');
    if(!ids.lab&&!ids.single)issue('cvdMethod','This register does not have a lab-based risk field.');
  }
  if(mode.endsWith(' both')&&!(ids.lab&&ids.nonlab))issue('cvdMethod','Select a single chart for this register.');
  if(!Object.keys(issues).length){
    const p={age,sex:values.c5,smoking:values.cvdSmoking,sbp,bmi,diabetes:values.cvdDiabetes,cholesterol:Number(values.cvdCholesterol),established:values.cvdEstablished};
    if(wantLab)scores[ids.lab||ids.single]=whoCvdRisk2019({...p,method:'lab'});
    if(wantNonlab)scores[ids.nonlab||ids.single]=whoCvdRisk2019({...p,method:'nonlab'});
    if(Object.values(scores).some(x=>x===null))issue('cvdMethod','Required WHO measurements are incomplete or outside the supported range.');
  }
  return {outputs,scores,issues,bmi:Number.isFinite(bmi)?bmi:null,nonlab:wantNonlab,lab:wantLab};
}
