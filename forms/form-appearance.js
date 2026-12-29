'use strict';
const customMotionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const customMobileMotion=matchMedia('(max-width:600px)');
const customVideo=el('customBackgroundVideo');
const customMotionButton=el('customMotion');
let customMotionPaused=false;
let responseAppearance=false;
let entranceHeading,entranceDescription,descriptionAnimation;

const participantEntrance=formEntrance(el('participantEntrance'),el('enterParticipantForm'),reduced=>{
 entranceHeading?.focus({preventScroll:true});
 if(entranceDescription&&!entranceDescription.hidden&&!reduced.matches){
  const description=entranceDescription;
  descriptionAnimation=new AbortController();
  description.style.minHeight=description.offsetHeight+'px';
  typeFormDescription([description],reduced,descriptionAnimation.signal).finally(()=>{
   description.style.minHeight='';
  });
 }
 if(entranceDescription)entranceDescription.style.visibility='';
});

function showParticipantEntrance(title,heading,description) {
 entranceHeading=heading;
 entranceDescription=description;
 if(description&&!description.hidden&&!customMotionPreference.matches)description.style.visibility='hidden';
 participantEntrance.show(title);
}

function syncCustomMotion() {
 if(!responseAppearance||customMotionPreference.matches){
  customVideo.pause();
  if(customMotionButton)customMotionButton.hidden=true;
  return;
 }
 if(!customVideo.children.length){
  const suffix=customMobileMotion.matches?'-mobile':'';
  for(const format of ['webm','mp4']){
   const source=document.createElement('source');
   source.src='../media/clinic-at-golden-hour'+suffix+'.'+format;
   source.type='video/'+format;
   customVideo.append(source);
  }
 }
 if(customMotionButton)customMotionButton.hidden=false;
 if(customMotionButton)customMotionButton.textContent='Play background';
 if(!customMotionPaused)customVideo.play().catch(()=>{});
}

function updateFormAppearance(active) {
 participantEntrance.dismiss();
 descriptionAnimation?.abort();
 if(entranceDescription)entranceDescription.style.visibility='';
 responseAppearance=active;
 document.body.classList.toggle('custom-form-active',active);
 el('customScenery').hidden=!active;
 syncCustomMotion();
}

customVideo.addEventListener('playing',()=>{
 if(!responseAppearance||customMotionPreference.matches)return;
 customVideo.classList.add('playing');
 if(customMotionButton)customMotionButton.textContent='Pause background';
});
if(customMotionButton)customMotionButton.onclick=()=>{
 customMotionPaused=!customVideo.paused;
 if(customMotionPaused){
  customVideo.pause();
  if(customMotionButton)customMotionButton.textContent='Play background';
 }else syncCustomMotion();
};
customMotionPreference.addEventListener('change',syncCustomMotion);
customMobileMotion.addEventListener('change',()=>{
 if(!customVideo.children.length)return;
 customVideo.classList.remove('playing');
 customVideo.replaceChildren();
 customVideo.load();
 syncCustomMotion();
});
