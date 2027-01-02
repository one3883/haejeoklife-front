/* Named companions: roster, admission, departures and local reunions. */
(function(){
"use strict";
const LIMITS={"소형 범선":5,"캐러벨":8,"브리간틴":12,"갤리온":16};
const fixed=n=>!!(n?.canonCrewFixed||n?.storyCrew||n?.storyFormerCrew||n?.dialogueCanonical);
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
/* 배 인원(vessel.crew)에는 이름 없는 고용 선원과 배에 탄 동료가 함께 들어 있다. */
const aboard=P=>(P.npcs||[]).filter(n=>n.alive&&attached(P,n)&&n.companionShipCounted!==false).length;
const sailors=P=>P.vessel?Math.max(0,(Number(P.vessel.crew)||0)-aboard(P)):0;
function freeBerth(P){if(P.vessel)P.vessel.crew=Math.max(aboard(P),(Number(P.vessel.crew)||0)-1);}
/* 숨지거나 다른 사건으로 떠난 동료가 차지하던 자리를 한 번만 비운다. */
function settle(P){
 if(!P||P.story)return;
 for(const n of P.npcs||[])if(n.companionShipCounted===true&&(!n.alive||!attached(P,n))){n.companionShipCounted=false;freeBerth(P);}
}
const canDismissSailor=P=>available(P)&&sailors(P)>0&&!globalThis.CompanionDream?.member?.(P);
function dismissSailor(P){if(!canDismissSailor(P))return false;P.vessel.crew-=1;return true;}
function detach(P,n,kind){
 if(kind!=="former"||!n?.alive||fixed(n)||mode(n)||!member(P,n))return false;
 const wasActive=active(P,n),crew=attached(P,n),full=shipFull(P);
 n.companionManagement={mode:kind,role:n.role,crew,party:n.partyName||null,age:P.age,shipCounted:n.companionShipCounted??crew};
 n.mapEverCompanion=true;n.mapFollow=false;
 if(wasActive)n.home=P.place?.name;
 n.isCrewCompanion=false;n.adultCrewJoined=false;
 P.flags.crewCompanions=(P.flags.crewCompanions||[]).filter(id=>id!==n.id);
 n.companionShipCounted=false;
 // 배 인원으로 세지 않은 동료라도 가득 찬 배에서 내리면 그 자리는 비어야 한다.
 if(n.companionManagement.shipCounted||wasActive&&full)freeBerth(P);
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
// Flavor dialogue is entirely read-only; repeat clicks never change relationship or time.
const chatGeneric=["오늘은 어떤 모험이 기다리고 있을까?","필요한 일이 있으면 말해 줘.","잠깐 쉬어 가는 것도 좋겠어.","함께 다니니 지루할 틈이 없네."];
const chatPersonality={
 "모험심이 강한":["다음에는 처음 보는 섬에 가 보고 싶어!","저 바다 너머에는 뭐가 있을까?"],
 "정의감이 강한":["곤란한 사람을 보면 그냥 지나칠 수 없지.","우리 힘은 올바른 곳에 쓰자."],
 "반골 기질의":["남들이 정해 놓은 길만 걸을 필요는 없잖아.","우리 방식대로 가 보자고."],
 "성실한":["오늘 할 일은 미리 끝내 두었어.","장비는 잘 챙겼지?"],
 "야심가인":["언젠가는 우리 이름을 모두가 알게 될 거야.","아직 만족하기엔 이르지."],
 "다정한":["밥은 잘 챙겨 먹고 있어?","무리하지 말고 힘들면 이야기해."],
 "겁이 많은":["이번에는 위험한 일 없이 지나가면 좋겠어.","비상식량은 충분한 거지?"],
 "교활한":["좋은 기회가 보이면 놓치지 말자.","정면 돌파만이 답은 아니야."]
};
const chatCanon={
 luffy:["배고프다! 뭐 먹을 거 없어?","다음 섬에는 뭐가 있을까!"],
 zoro:["수련할 시간이나 좀 내 줘.","길은 내가 찾을 테니까 걱정 마."],
 nami:["항해 비용부터 제대로 계산해야지.","날씨가 바뀌기 전에 출발 준비하자."],
 usopp:["이래 봬도 나한텐 기막힌 작전이 있다고!","장비 점검은 해 뒀어. 아마도."],
 sanji:["배고프면 말해. 뭐라도 만들어 줄 테니까.","오늘은 재료가 꽤 괜찮군."],
 chopper:["다친 데 없는지 꼭 확인해!","약이랑 붕대는 충분히 챙겼어."],
 robin:["이 섬에도 흥미로운 역사가 있을 것 같네.","조용히 책을 읽기 좋은 날이야."],
 franky:["장비 점검은 끝났어!","오늘도 멋진 모험을 해 보자고!"],
 brook:["음악 한 곡 어떠신가요?","항해에는 즐거운 노래가 필요하지요."],
 jinbe:["바다의 흐름을 잘 살피게.","서두르지 말고 차분히 생각하세."],
 ace:["오늘은 든든히 먹고 출발하자!","등은 내가 맡을게."],
 vivi:["이곳 사람들은 잘 지내고 있을까?","다들 무사했으면 좋겠어."],
 hancock:["무리해서 다치지 않도록 해라.","그대의 이야기를 들려다오."],
 law:["작전부터 제대로 세워.","다치면 바로 말해."],
 crocodile:["계획 없이 움직이는 건 어리석은 짓이다.","쓸 만한 정보가 있는지 살펴보지."]
};
function chatLines(P,n){
 const id=n?.dialogueProfile||n?.canonId;
 if(id&&Object.hasOwn(chatCanon,id))return chatCanon[id];
 if(category(P,n)==="former")return ["오랜만이야. 잘 지내고 있었어?","함께 모험하던 때가 생각나네.","네 소식은 가끔 듣고 있어."];
 const job=[n?.job,n?.companionType].join(" "),lines=[...(chatPersonality[n?.personality]||[])];
 if(/의사|의술/.test(job))lines.push("다친 데가 있으면 바로 이야기해.");
 if(/요리/.test(job))lines.push("다음 식사는 내가 준비할게.");
 if(/항해/.test(job))lines.push("바람과 해류를 확인해 두었어.");
 if(/검사|검술|격투/.test(job))lines.push("틈날 때 몸을 풀어 두는 게 좋겠어.");
 if(/상인|장사/.test(job))lines.push("이 섬의 물건값을 좀 알아봤어.");
 if(n?.rel>=80)lines.push("네 곁에서 함께한 시간이 참 소중해.");
 else if(n?.rel<40)lines.push("아직은 서로 더 알아갈 시간이 필요하겠지.");
 return [...new Set([...lines,...chatGeneric])];
}
function nextChat(P,n,previous,rng=Math.random){
 const lines=chatLines(P,n),choices=lines.filter(x=>x!==previous);
 const pool=choices.length?choices:lines;
 return pool[Math.min(pool.length-1,Math.max(0,Math.floor(rng()*pool.length)))];
}
function canTalk(P,n){
 return !!P&&P.health>0&&!P.flags?.pendingDeath&&!P.flags?.impelDown&&!/노예|수감/.test(P.job||"")&&!!n?.alive&&!n.storyAway&&!n.dispatched&&!n.mission&&n.job!=="임펠 다운 수감자"&&(active(P,n)||local(P,n)||(P.story&&n.storyCrew&&!n.storyFormerCrew));
}
// Small annual stipends for private, accompanying named recruits only.
function annualWage(P,n){
 if(!P||P.age<16||P.health<=0||P.alive===false||P.story||P.flags?.impelDown||P.flags?.pendingDeath||P.flags?.tokiFuture||/노예|수감|은퇴/.test(P.job||"")||/해군|혁명군|사이퍼 폴|신의 기사단|신기단|오로성/.test((P.status||"")+" "+(P.job||"")))return 0;
 if(!active(P,n)||fixed(n)||n.bloodRelative||n.dispatched||n.mission||n.age/(n.scale||1)<16||n.job==="임펠 다운 수감자"||["해군","혁명군","사이퍼 폴"].includes(n.aff)||["부모","형제","자녀","손주","조부모","친족","배우자","전 배우자","연인"].includes(n.role))return 0;
 if(n.role!=="동료"&&!attached(P,n))return 0;
 if(n.partyName&&n.partyName!==group(P))return 0;
 if(["해적","천룡인"].includes(n.aff)&&n.aff!==P.status)return 0;
 const power=Number(n.power)||0;
 return power>=85?60000:power>=65?40000:power>=40?20000:10000;
}
function annualWages(P){return (P?.npcs||[]).reduce((sum,n)=>sum+annualWage(P,n),0);}
function payWages(P){
 const due=annualWages(P),paid=Math.min(due,Math.max(0,Math.floor(Number(P?.money)||0)));
 if(paid)P.money-=paid;
 return {due,paid};
}
const model={limit,counts,shipFull,namedCapacity,capacity,factor,known,active,category,available,detach,canReturn,rejoin,fixed,migrate,chatLines,nextChat,canTalk,annualWage,annualWages,payWages,sailors,settle,canDismissSailor,dismissSailor};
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
buildExtraScenes=function(){settle(current());const result=oldExtra.apply(this,arguments);const s=departure();if(s)scenes.push(s);return result;};
const restore=key=>departureFor((p.npcs||[]).find(n=>"cm_departure_"+n.id===key));
let overlay=null,backup=null,tab="active",focusReturn=null,relationsChanged=false;
const labels={active:"현재 동료",former:"옛 동료",dead:"사망"};
const dom=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x;};
const button=(text,fn,disabled=false)=>{const x=dom("button",text,"btn secondary");x.type="button";x.disabled=disabled;x.addEventListener("click",fn);return x;};
const roster=P=>{const fixedCrew=globalThis.CompanionDream?.roster(P)||[];const ids=new Set(fixedCrew.map(n=>n.canonId));return [...fixedCrew,...(P.npcs||[]).filter(n=>known(P,n)&&!ids.has(n.canonId||n.dialogueProfile))];};
function updateBox(){
 const P=current(),box=document.getElementById("companionManagementBox");if(!box)return;
 if(!P||P.age<16&&!roster(P).length){box.hidden=true;return;}
 box.hidden=false;box.replaceChildren();
 const a=roster(P).filter(n=>active(P,n)),f=a.filter(fixed).length,c=counts(P);
 box.append(dom("b","동료 관리"),dom("div","동행 중 "+c+" / "+limit(P)+"명"+(f?" · 원작 고정 "+f+"명":"")+(c>limit(P)?" · 정원 초과(신규 영입 제한)":""),"small"));
 if(P.vessel)box.append(dom("div","승선 인원 "+(P.vessel.crew||0)+" / "+P.vessel.cap+"명"+(shipFull(P)?" · 가득 참 (동료 관리에서 선원을 내려보내면 자리가 납니다)":""),"small"));
 if(a.length)box.append(dom("div",a.slice(0,4).map(n=>n.name).join(" · ")+(a.length>4?" 외 "+(a.length-4)+"명":""),"small"));
 // '인재를 모으는 해적단' 방침이면 원작 인물 영입 방법을 늘 보여 준다.
 if(globalThis.CrewPolicy?.recruiting?.()){const won=(P.npcs||[]).filter(n=>n.namedRecruit&&n.alive!==false&&active(P,n)).length;box.append(dom("div","원작 인물 영입 · 조우 장면의 '"+(globalThis.NamedRecruit?.LIST_TITLE||"원작 인물 영입을 시도한다")+"' 또는 올해의 초점 '"+CrewPolicy.policies.recruit.focus+"' · 영입한 원작 동료 "+won+"명","small"));}
 box.append(button("동료 목록 및 관리",open));
}
function refresh(){
 if(!overlay)return;const P=current(),body=overlay.querySelector(".cm-body");if(!P||!body)return;
 if(!labels[tab])tab="active";
 const scroll=body.scrollTop;body.replaceChildren();const list=roster(P),nav=dom("div",null,"cm-tabs");
 for(const k of Object.keys(labels)){const b=button(labels[k]+" "+list.filter(n=>category(P,n)===k).length,()=>{tab=k;refresh();});b.setAttribute("aria-pressed",String(tab===k));nav.append(b);}
 body.append(dom("div","동행 정원 "+counts(P)+" / "+limit(P)+"명 · 원작 고정 동료 제외","small"));
 const wages=annualWages(P);if(wages)body.append(dom("div","연간 동료 급료: "+money(wages),"small"));
 if(P.vessel&&!P.story){
  const row=dom("div",null,"cm-sailors cm-actions");
  row.append(dom("span","승선 인원 "+(P.vessel.crew||0)+" / "+P.vessel.cap+"명 · 고용 선원 "+sailors(P)+"명"+(shipFull(P)?" · 배가 가득 차 새 동료를 태울 수 없음":""),"small"),
   button("선원 한 명 내려보내기",()=>{if(current()===P&&!finished&&dismissSailor(P)){log("고용 선원 한 명을 배에서 내려보냄");changed();}},!!finished||!canDismissSailor(P)));
  body.append(row);
 }
 body.append(nav);
 const people=list.filter(n=>category(P,n)===tab);
 if(!people.length)body.append(dom("p","해당하는 동료가 없습니다.","small"));
 for(const n of people){
  const card=dom("article",null,"cm-card"),row=dom("div",null,"cm-person"),pic=dom("div",n.name?.slice(0,1)||"?","cm-pic");
  try{const art=window.drawCompanionSD?.(n);if(art)pic.replaceChildren(art);}catch{}
  const info=dom("div",null,"cm-info");info.append(dom("strong",n.name),dom("div",n.age+"세 · "+(n.companionType||n.job||n.role)+" · 전투력 "+Math.round(n.power||0)+" · 호감도 "+Math.round(n.rel||0),"small"),dom("div",(fixed(n)?"원작 고정 · ":"")+(n.alive?(active(P,n)?P.place?.name:(tab==="active"?"일시 동행 불가 · ":"")+(n.home||"위치 미상")):"사망 · "+(n.deathCause||"사인 미상")),"small"));
  const wage=annualWage(P,n);if(wage)info.append(dom("div","연간 급료 "+money(wage),"small"));
  const bubble=dom("div",null,"cm-speech");bubble.hidden=true;bubble.setAttribute("role","status");bubble.setAttribute("aria-live","polite");info.append(bubble);
  row.append(pic,info);card.append(row);const actions=dom("div",null,"cm-actions"),editable=available(P)&&!finished&&!fixed(n);
  if(canTalk(P,n))actions.append(button("대화하기",()=>{
   if(current()!==P||finished||!canTalk(P,n))return;
   const line=nextChat(P,n,bubble.textContent);bubble.hidden=false;bubble.textContent=line;
  },!!finished));
  if(tab==="active"&&!fixed(n)){
   actions.append(button("동료 관계 해제",()=>GameDialog.ask(n.name+wa(n.name)+" 맺은 동료 관계를 정리할까요? 인연 기록은 남습니다.",()=>{if(current()===P&&!finished&&leave(n,"former"))changed();},"정리한다"),!editable));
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
.cm-card{border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0}.cm-person{display:flex;align-items:center;gap:10px;overflow-wrap:anywhere}.cm-info{min-width:0;flex:1}.cm-speech{position:relative;margin:8px 0 2px;padding:8px 10px;background:var(--panel2);color:var(--text,inherit);border:1px solid var(--line);border-radius:10px;line-height:1.45;font-size:13px;overflow-wrap:anywhere}.cm-speech[hidden]{display:none}.cm-speech::before{content:"";position:absolute;left:-5px;top:12px;width:8px;height:8px;transform:rotate(45deg);border-left:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--panel2)}.cm-pic{flex:none;width:48px;height:56px;display:grid;place-items:center;background:var(--panel2);border-radius:6px;overflow:hidden}.cm-pic canvas{width:46px;height:54px;object-fit:contain;image-rendering:pixelated}
`;document.head.append(style);
window.CompanionManagement={model,canRecruit,canNameExisting,recruitFactor,rollRecruit,canMapJoin,noteChildJoin,restore,open,close,updateBox};
})();
