/* Named companions: roster, admission, departures and local reunions. */
(function(){
"use strict";
const LIMITS={"소형 범선":5,"캐러벨":8,"브리간틴":12,"갤리온":16};
const fixed=n=>!!(n?.storyCrew||n?.storyFormerCrew||n?.dialogueCanonical);
const role=n=>["동료","단짝"].includes(n?.role);
const member=(P,n)=>!!n&&n.isCrewCompanion!==false&&(role(n)||n.isCrewCompanion===true||(P.flags?.crewCompanions||[]).includes(n.id));
const mode=n=>n?.companionManagement?.mode;
const known=(P,n)=>!!n&&(member(P,n)||!!mode(n)||!!n.storyCrew||!!n.storyFormerCrew||!!n.mapEverCompanion&&!n.bloodRelative&&!["배우자","연인","전 배우자","자녀","손주","부모","형제"].includes(n.role)&&!n.dialogueCanonical);
const limit=P=>P.vessel?(LIMITS[P.vessel.type]??Math.min(16,Math.max(5,Math.floor((P.vessel.cap||6)/2)))):3;
const active=(P,n)=>!!n?.alive&&!mode(n)&&!n.storyAway&&member(P,n)&&(n.mapFollow===true||(n.mapFollow==null&&(!n.home||n.home===P.place?.name)));
const counts=P=>(P.npcs||[]).filter(n=>active(P,n)&&!fixed(n)).length;
const shipFull=P=>!!P.vessel&&Number.isFinite(Number(P.vessel.cap))&&Number(P.vessel.cap)>0&&(Number(P.vessel.crew)||0)>=Number(P.vessel.cap);
const namedCapacity=P=>counts(P)<limit(P);
const capacity=(P,n)=>fixed(n)||active(P,n)||(!shipFull(P)&&namedCapacity(P));
const factor=P=>{const c=counts(P);return shipFull(P)||c>=limit(P)?0:c<=2?1:c<=4?.65:c<=6?.35:c<=8?.15:.05;};
const category=(P,n)=>!n.alive?"dead":mode(n)==="former"||n.storyFormerCrew||(!member(P,n)&&!n.storyCrew)?"former":"active";
const available=P=>!!P&&P.age>=16&&P.health>0&&!P.story&&!P.flags?.impelDown&&!P.flags?.pendingDeath&&!/노예|수감/.test(P.job||"")&&!P.worldMap?.voyage;
const group=P=>P.status==="해적"?P.crew||"해적단":"모험 파티";
const local=(P,n)=>n?.home===P.place?.name;
const attached=(P,n)=>!!n.isCrewCompanion||(P.flags?.crewCompanions||[]).includes(n.id);
function detach(P,n,kind){
 if(kind!=="former"||!n?.alive||fixed(n)||mode(n)||!member(P,n))return false;
 const wasActive=active(P,n),crew=attached(P,n);
 n.companionManagement={mode:kind,role:n.role,crew,party:n.partyName||null,age:P.age,shipCounted:n.companionShipCounted??crew};
 n.mapEverCompanion=true;n.mapFollow=false;
 if(wasActive)n.home=P.place?.name;
 n.isCrewCompanion=false;n.adultCrewJoined=false;
 P.flags.crewCompanions=(P.flags.crewCompanions||[]).filter(id=>id!==n.id);
 if(wasActive&&n.companionManagement.shipCounted&&P.vessel)P.vessel.crew=Math.max(0,(P.vessel.crew||0)-1);
 n.companionShipCounted=false;
 if(kind==="former"){if(role(n))n.role="친구";n.partyName=null;if(/^해적 \(/.test(n.job||""))n.job="해적";}
 return true;
}
function canReturn(P,n){
 return available(P)&&!!n?.alive&&!fixed(n)&&!active(P,n)&&known(P,n)&&local(P,n)&&capacity(P,n)&&!n.dispatched&&!n.mission&&n.job!=="임펠 다운 수감자"&&
 (!["해적","혁명군","천룡인","해군"].includes(n.aff)||n.aff===P.status)&&n.role!=="전 배우자";
}
function rejoin(P,n){
 if(!canReturn(P,n))return false;
 const m=n.companionManagement,crew=m?.crew??attached(P,n);
 delete n.companionManagement;
 if(m?.role)n.role=m.role;
 if(!crew&&!role(n)&&n.role!=="자녀")n.role="동료";
 if(crew){n.isCrewCompanion=true;n.partyName=group(P);P.flags.crewCompanions=[...new Set([...(P.flags.crewCompanions||[]),n.id])];if(n.role==="자녀")n.adultCrewJoined=true;}
 else delete n.isCrewCompanion;
 n.mapFollow=true;n.home=P.place.name;n.mapEverCompanion=true;n.lastSeen=P.age;
 if(crew&&P.vessel&&m){const before=P.vessel.crew||0;P.vessel.crew=Math.min(P.vessel.cap||99,before+1);n.companionShipCounted=P.vessel.crew>before;}
 return true;
}
// Migrate actual old shore assignments, not recruits previously rejected by capacity.
function migrate(P){
 for(const n of P.npcs||[]){
  const m=n.companionManagement;
  if(m?.mode!=="ashore")continue;
  if(!n.alive){delete n.companionManagement;n.mapFollow=false;continue;}
  if(!Object.hasOwn(m,"party")){
   delete n.companionManagement;n.mapFollow=false;n.isCrewCompanion=false;
   if(role(n))n.role="지인";
   delete n.mapEverCompanion;
   continue;
  }
  if(fixed(n)) {delete n.companionManagement;continue;}
  if((m.party&&m.party!==group(P))||(["해적","혁명군","천룡인","해군"].includes(n.aff)&&n.aff!==P.status)){
   m.mode="former";if(role(n))n.role="친구";n.partyName=null;continue;
  }
  delete n.companionManagement;
  if(m.role)n.role=m.role;
  if(m.crew){
   n.isCrewCompanion=true;n.partyName=group(P);
   (P.flags||={}).crewCompanions=[...new Set([...(P.flags.crewCompanions||[]),n.id])];
   if(n.role==="자녀")n.adultCrewJoined=true;
   if(P.vessel&&m.shipCounted){const before=P.vessel.crew||0;P.vessel.crew=Math.min(P.vessel.cap||99,before+1);n.companionShipCounted=P.vessel.crew>before;}
  }else delete n.isCrewCompanion;
  n.mapFollow=true;n.mapEverCompanion=true;
 }
}
const model={limit,counts,shipFull,namedCapacity,capacity,factor,known,active,category,available,detach,canReturn,rejoin,fixed,migrate};
if(typeof document==="undefined"){globalThis.CompanionManagementModel=model;return;}
const current=()=>typeof p==="undefined"?null:p;
const canRecruit=n=>{const P=current();return !!P&&(P.story||capacity(P,n));};
const canNameExisting=()=>{const P=current();return !!P&&namedCapacity(P);};
const recruitFactor=()=>{const P=current();return P?(P.story?1:factor(P)):0;};
const rollRecruit=()=>{const f=recruitFactor();return f>=1||f>0&&Math.random()<f;};
const canMapJoin=n=>{const P=current();return !P||!member(P,n)||capacity(P,n);};
function noteChildJoin(n){n.companionShipCounted=!!p.vessel&&(p.vessel.crew||0)<(p.vessel.cap||99);}
function record(n,line){npcStory(n,line);log(n.name+" · "+line);}
function leave(n,kind){
 if(!available(p)||!detach(p,n,kind))return false;
 record(n,"각자의 꿈을 위해 동료 관계를 정리함");
 return true;
}
function reunite(n){
 if(!rejoin(p,n))return false;
 if(attached(p,n))CompanionGrowth.init(p,n);
 window.WorldMap?.setFollowing(n,true);record(n,"다시 모험에 합류함");return true;
}
// Existing saves keep all existing companions; only new admissions are limited.
function rejectNew(P,n){
 n.mapFollow=false;n.home=P.place?.name;n.isCrewCompanion=false;
 if(role(n))n.role="지인";
 delete n.mapEverCompanion;
 P.flags.crewCompanions=(P.flags.crewCompanions||[]).filter(id=>id!==n.id);
}
const oldMake=makeNpc;
makeNpc=function(o={}){
 const P=current(),blocked=P&&!P.story&&["동료","단짝"].includes(o.role)&&!capacity(P);
 const n=oldMake.apply(this,arguments);
 if(blocked&&n)rejectNew(P,n);
 return n;
};
const oldRegister=registerCompanionNpc;
registerCompanionNpc=function(n,source,countOnShip=true){
 const P=current();if(!n)return null;
 if(!P.story&&!fixed(n)&&(mode(n)||!capacity(P,n))){
  if(!mode(n))rejectNew(P,n);
  return null;
 }
 const already=attached(P,n),before=P.vessel?.crew||0;
 const v=oldRegister.call(this,n,source,already?false:countOnShip);
 if(v&&P.vessel&&!already)v.companionShipCounted=countOnShip?(P.vessel.crew||0)>before:true;
 return v;
};
const oldMakeCompanion=window.makeCompanion;
if(oldMakeCompanion)window.makeCompanion=function(){return rollRecruit()?oldMakeCompanion.apply(this,arguments):null;};
const oldOffer=crewRecruitmentScene;
crewRecruitmentScene=function(){
 if(!canRecruit())return null;
 const s=oldOffer.apply(this,arguments);if(!s)return s;
 const valid=s.callbackValid;s.callbackValid=()=>canRecruit()&&(!valid||valid());
 if(s.choices?.[0]){const old=s.choices[0].run;s.choices[0].run=function(){if(canRecruit())return old.apply(this,arguments);log("동료 정원이 가득 차 합류를 다음으로 미룸");};}
 return s;
};
const oldEnqueue=enqueueCrewRecruitment;
enqueueCrewRecruitment=function(){if(rollRecruit())return oldEnqueue.apply(this,arguments);};
const oldFit=fitScene;
fitScene=function(s){
 if(s&&/^(?:companion_offer_|poststory_recruit$)/.test(String(sceneKey(s)))&&!canRecruit())return null;
 if(s&&/^child_adult_crew_/.test(String(sceneKey(s)))&&!canRecruit()){
  const choices=(s.choices||[]).filter(c=>!/크루·파티 동료로 받아들인다/.test(c.title));
  if(choices.length)return oldFit.call(this,{...s,choices});
 }
 return oldFit.apply(this,arguments);
};
function departureFor(n){
 const P=current(),here=P.place?.name,turn=P.age;
 const valid=()=>P===p&&available(P)&&P.age===turn&&P.place?.name===here&&active(P,n)&&!fixed(n)&&role(n)&&!n.bloodRelative&&n.age/(n.scale||1)>=18;
 if(!valid())return null;
 const reason=n.age/(n.scale||1)>=60?"긴 모험을 마치고 조용히 살아가고 싶다고 합니다.":n.rel<40?"서로 다른 길을 걷는 편이 좋겠다는 고민을 털어놓습니다.":"자신의 꿈도 직접 이루어 보고 싶다는 이야기를 꺼냅니다.";
 return {key:"cm_departure_"+n.id,title:"동료의 새로운 길",body:n.name+"이(가) "+reason+" "+here+"에 머물며 새 출발을 생각하고 있습니다.",specialPlace:here,minAge:16,cooldown:8,callbackValid:valid,choices:[
 {title:"꿈을 응원하고 보내 준다",desc:"동료는 이 섬에서 독립합니다.",run:()=>{if(valid()){P.flags.cmDepartureAge=P.age;leave(n,"former");n.rel=Math.min(100,n.rel+3);}}},
 {title:"조금 더 함께하자고 한다",desc:"동료는 곁에 남습니다.",run:()=>{if(valid()){P.flags.cmDepartureAge=P.age;n.rel=Math.min(100,n.rel+2);record(n,"조금 더 함께 모험하기로 함");}}}
 ]};
}
function departure(){
 const P=current();if(!available(P)||P.flags?.storyFinale?.completed||P.age-(P.flags.cmDepartureAge??-999)<8||counts(P)<2)return null;
 const pool=(P.npcs||[]).filter(n=>active(P,n)&&!fixed(n)&&role(n)&&!n.bloodRelative&&n.age/(n.scale||1)>=18&&P.age-(n.metAge??P.age)>=8);
 if(!pool.length)return null;
 const n=pool.slice().sort((a,b)=>(a.rel||0)-(b.rel||0))[0];
 const rate=n.rel>=80?.025:n.rel<40?.12:n.age/(n.scale||1)>=60?.1:.06;
 return Math.random()<rate?departureFor(n):null;
}
const oldExtra=buildExtraScenes;
buildExtraScenes=function(){const result=oldExtra.apply(this,arguments);const s=departure();if(s)scenes.push(s);return result;};
const restore=key=>departureFor((p.npcs||[]).find(n=>"cm_departure_"+n.id===key));
let overlay=null,backup=null,tab="active",focusReturn=null,relationsChanged=false;
const labels={active:"현재 동료",former:"옛 동료",dead:"사망"};
const dom=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x;};
const button=(text,fn,disabled=false)=>{const x=dom("button",text,"btn secondary");x.type="button";x.disabled=disabled;x.addEventListener("click",fn);return x;};
const roster=P=>(P.npcs||[]).filter(n=>known(P,n));
function updateBox(){
 const P=current(),box=document.getElementById("companionManagementBox");if(!box)return;
 if(!P||P.age<16&&!roster(P).length){box.hidden=true;return;}
 box.hidden=false;box.replaceChildren();
 const a=roster(P).filter(n=>active(P,n)),f=a.filter(fixed).length,c=counts(P);
 box.append(dom("b","동료 관리"),dom("div","동행 중 "+c+" / "+limit(P)+"명"+(f?" · 원작 고정 "+f+"명":"")+(c>limit(P)?" · 정원 초과(신규 영입 제한)":""),"small"));
 if(P.vessel)box.append(dom("div","승선 인원 "+(P.vessel.crew||0)+" / "+P.vessel.cap+"명"+(shipFull(P)?" · 선박 정원 가득 참":""),"small"));
 if(a.length)box.append(dom("div",a.slice(0,4).map(n=>n.name).join(" · ")+(a.length>4?" 외 "+(a.length-4)+"명":""),"small"));
 box.append(button("동료 목록 및 관리",open));
}
function refresh(){
 if(!overlay)return;const P=current(),body=overlay.querySelector(".cm-body");if(!P||!body)return;
 if(!labels[tab])tab="active";
 const scroll=body.scrollTop;body.replaceChildren();const list=roster(P),nav=dom("div",null,"cm-tabs");
 for(const k of Object.keys(labels)){const b=button(labels[k]+" "+list.filter(n=>category(P,n)===k).length,()=>{tab=k;refresh();});b.setAttribute("aria-pressed",String(tab===k));nav.append(b);}
 body.append(dom("div","동행 정원 "+counts(P)+" / "+limit(P)+"명 · 원작 고정 동료 제외","small"),nav);
 const people=list.filter(n=>category(P,n)===tab);
 if(!people.length)body.append(dom("p","해당하는 동료가 없습니다.","small"));
 for(const n of people){
  const card=dom("article",null,"cm-card"),row=dom("div",null,"cm-person"),pic=dom("div",n.name?.slice(0,1)||"?","cm-pic");
  try{const art=window.drawCompanionSD?.(n);if(art)pic.replaceChildren(art);}catch{}
  const info=dom("div");info.append(dom("strong",n.name),dom("div",n.age+"세 · "+(n.companionType||n.job||n.role)+" · 전투력 "+Math.round(n.power||0)+" · 호감도 "+Math.round(n.rel||0),"small"),dom("div",(fixed(n)?"원작 고정 · ":"")+(n.alive?(active(P,n)?P.place?.name:(tab==="active"?"일시 동행 불가 · ":"")+(n.home||"위치 미상")):"사망 · "+(n.deathCause||"사인 미상")),"small"));
  row.append(pic,info);card.append(row);const actions=dom("div",null,"cm-actions"),editable=available(P)&&!finished&&!fixed(n),nearby=n.alive&&(active(P,n)||local(P,n));
  if(nearby)actions.append(button("안부 나누기",()=>{if(!available(p)||n.cmTalkAge===p.age)return;n.cmTalkAge=p.age;n.rel=Math.min(100,n.rel+2);record(n,"이야기를 나누며 안부를 확인함");changed();},!editable||n.cmTalkAge===P.age));
  if(tab==="active"&&!fixed(n)){
   actions.append(button("동료 관계 해제",()=>{if(confirm(n.name+"와(과) 동료 관계를 정리할까요? 인연 기록은 남습니다.")&&leave(n,"former"))changed();},!editable));
  }else if(tab==="former"&&!fixed(n)&&n.alive){
   actions.append(button(local(P,n)?"다시 합류시키기":(n.home||"현재 위치 미상")+"에서 재합류",()=>{if(reunite(n))changed();},!editable||!canReturn(P,n)));
   if(local(P,n)&&!canRecruit(n))actions.append(dom("span","정원 가득 참","small"));
  }
  if(actions.childNodes.length)card.append(actions);body.append(card);
 }
 body.scrollTop=scroll;
}
function changed(){relationsChanged=true;render();saveGame(false);refresh();}
function onKey(e){if(e.key==="Escape"){e.preventDefault();close();}}
function open(){
 const P=current();if(!P||overlay)return;
 relationsChanged=false;focusReturn=document.activeElement;backup={paused,userPaused,hadTimer:!!timer};paused=true;userPaused=true;stopClock();
 overlay=dom("div",null,"cm-overlay");overlay.id="companionManagementOverlay";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","동료 관리");
 const panel=dom("section",null,"panel cm-panel"),head=dom("div",null,"cm-head"),b=button("닫기",close);
 head.append(dom("h2","동료 관리"),b);panel.append(head,dom("div",null,"cm-body"));overlay.append(panel);document.body.append(overlay);
 overlay.addEventListener("click",e=>{if(e.target===overlay)close();});document.addEventListener("keydown",onKey);tab="active";refresh();b.focus();
}
function close(){
 if(!overlay)return;overlay.remove();overlay=null;document.removeEventListener("keydown",onKey);
 if(backup){const b=backup;backup=null;paused=b.paused;userPaused=b.userPaused;if(b.hadTimer&&!finished&&!awaiting&&clockShouldRun()&&!scenesPending())startClock();}
 const relations=document.getElementById("relationsOverlay");
 if(relationsChanged&&relations){const scroll=relations.querySelector(".panel")?.scrollTop||0;openRelations();const panel=document.querySelector("#relationsOverlay .panel");if(panel)panel.scrollTop=scroll;}
 (focusReturn?.isConnected?focusReturn:document.querySelector("#companionManagementBox button"))?.focus?.();focusReturn=null;relationsChanged=false;
}
const oldRender=render;render=function(){const r=oldRender.apply(this,arguments);updateBox();return r;};
const style=dom("style");style.textContent=`
#companionManagementBox{padding:8px;line-height:1.5}#companionManagementBox[hidden]{display:none}#companionManagementBox button{margin-top:5px;min-height:38px}
.cm-overlay{position:fixed;inset:0;z-index:11020;background:#0009;display:flex;align-items:center;justify-content:center;padding:8px;overscroll-behavior:contain}
.cm-panel{width:min(100%,640px);max-height:94vh;max-height:94dvh;overflow:auto;box-sizing:border-box;padding:12px;overscroll-behavior:contain;touch-action:pan-y}
.cm-head{display:flex;justify-content:space-between;align-items:center;gap:8px;position:sticky;top:0;background:var(--panel);padding:3px 0;z-index:1}.cm-head h2{margin:0}
.cm-tabs,.cm-actions{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0}.cm-tabs button,.cm-actions button{min-height:38px;font-size:12px;padding:6px 8px}.cm-tabs [aria-pressed=true]{border-color:var(--sea);box-shadow:inset 0 -2px var(--sea)}
.cm-card{border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0}.cm-person{display:flex;align-items:center;gap:10px;overflow-wrap:anywhere}.cm-person>div:last-child{min-width:0}.cm-pic{flex:none;width:48px;height:56px;display:grid;place-items:center;background:var(--panel2);border-radius:6px;overflow:hidden}.cm-pic canvas{width:46px;height:54px;object-fit:contain;image-rendering:pixelated}
`;document.head.append(style);
window.CompanionManagement={model,canRecruit,canNameExisting,recruitFactor,rollRecruit,canMapJoin,noteChildJoin,restore,open,close,updateBox};
})();
