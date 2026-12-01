(function worldMapModule(){
"use strict";
const FAMILY=new Set(["부모","형제","자녀","손주","조부모","친족","배우자","전 배우자","연인"]);
const CREW=new Set(["동료","단짝"]);
const SPECIAL={"엔젤 아일랜드":"하늘섬","어인섬":"해저","성지 마리조아":"레드라인","임펠다운":"수감 시설","임펠 다운":"수감 시설","라프텔":"미지의 섬"};
const regions=[
 {sea:"웨스트 블루",x:3,y:7,w:43,h:26},
 {sea:"노스 블루",x:54,y:7,w:43,h:26},
 {sea:"그랜드 라인 전반부",x:3,y:36,w:43,h:26},
 {sea:"신세계",x:54,y:36,w:43,h:26},
 {sea:"사우스 블루",x:3,y:65,w:43,h:25},
 {sea:"이스트 블루",x:54,y:65,w:43,h:25}
];
const nameOf=v=>typeof v==="string"?v:v?.name||null;
const isAlive=n=>!!n&&n.alive!==false;
const tracked=n=>!!n&&(FAMILY.has(n.role)||CREW.has(n.role)||n.isCrewCompanion||n.mapEverCompanion);
const inPrison=P=>!!P?.flags?.impelDown||P?.status==="수감자";
const restricted=n=>n?.aff==="해군"||n?.job==="임펠 다운 수감자"||n?.dispatched||n?.mission;
const crewMember=(P,n)=>!!n.isCrewCompanion||(P.flags?.crewCompanions||[]).includes(n.id);
const affiliation=n=>[n.aff,n.partyName,n.job,n.rank].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(" · ")||"소속 미상";
function signature(P,n){
 return {role:n.role||"",member:crewMember(P,n),aff:n.aff||"",party:n.partyName||"",indep:!!(n.indep||n.independent),travel:n.dialogue?.travel||"",restricted:!!restricted(n)};
}
function canFollow(P,n){
 if(!isAlive(n)||inPrison(P)||P.job==="노예"||restricted(n)||n.role==="전 배우자")return false;
 if(n.dialogueCanonical)return n.dialogue?.travel==="together"&&n.role==="배우자"&&n.id===P.spouseId;
 if(["해적","혁명군","천룡인"].includes(n.aff)&&n.aff!==P.status)return false;
 return true;
}
function follows(P,n){return !!n?.mapFollow&&canFollow(P,n);}
function location(P,n){
 if(!n)return null;
 return follows(P,n)?nameOf(P.place):nameOf(n.home);
}
function present(P,n){return isAlive(n)&&location(P,n)===nameOf(P.place)&&(!inPrison(P)||follows(P,n));}
function uniqueNames(a){return [...new Set(a.filter(v=>typeof v==="string"&&v))];}
function init(P){
 if(!P)return null;
 if(P.worldMap?.v===1)return P.worldMap;
 const here=nameOf(P.place),birth=nameOf(P.birthPlace),fresh=P.age===0;
 const known=uniqueNames([birth,...(Array.isArray(P.visitedPlaces)?P.visitedPlaces:[]),...(P.saga?.trips||[]),here]);
 P.visitedPlaces=known;
 // Old saves did not store a residence or a chronological route. Never connect inferred stops.
 P.worldMap={v:1,residence:fresh?(here||birth):null,settledAt:fresh?P.age:null,lastPlace:here,
  route:birth?[{from:null,to:birth,age:0,kind:"출생"}]:[],voyage:null,drift:null,preferred:null,partial:!fresh,reunionAt:null,lastCrew:P.crew||null,lastStatus:P.status||null};
 if(!fresh&&here&&here!==birth)P.worldMap.route.push({from:null,to:here,age:P.age,kind:"불러온 위치"});
 return P.worldMap;
}
function initializeNpc(P,n,created=false){
 if(!n)return;
 if(!Object.prototype.hasOwnProperty.call(n,"mapFollow")){
  const here=nameOf(P.place),explicit=n.dialogue?.travel;
  if(created&&!n.home){
   const spouse=(P.npcs||[]).find(x=>x.id===P.spouseId);
   n.home=n.role==="부모"||n.role==="형제"?nameOf(P.birthPlace)||here:
      n.role==="자녀"&&spouse&&!follows(P,spouse)?location(P,spouse)||here:here;
  }
  // Legacy companion membership is explicit evidence; a spouse title alone is not.
  const dependent=created&&n.role==="자녀"&&!n.indep&&!n.independent&&
    !(P.npcs||[]).some(x=>x.id===P.spouseId&&isAlive(x)&&!follows(P,x));
  n.mapFollow=canFollow(P,n)&&(explicit==="together"||
   (explicit!=="stay"&&(crewMember(P,n)&&(!n.home||n.home===here)||created&&(CREW.has(n.role)||dependent))));
  n.mapLink=signature(P,n);
 }
 if(crewMember(P,n)||CREW.has(n.role))n.mapEverCompanion=true;
}
function sync(P,{settle=false,created=false}={}){
 if(!P||!P.place)return null;
 const w=init(P),here=nameOf(P.place),before=w.lastPlace;
 const moved=!!before&&here!==before;
 for(const n of P.npcs||[]){
  initializeNpc(P,n,created);
  const sig=signature(P,n),prev=n.mapLink||sig;
  if(sig.member||CREW.has(n.role))n.mapEverCompanion=true;
  if(!isAlive(n)){n.mapFollow=false;n.mapLink=sig;continue;}
  if(sig.travel!==prev.travel){
   if(sig.travel==="together"&&canFollow(P,n))n.mapFollow=true;
   if(sig.travel==="stay")n.mapFollow=false;
  }
  if(sig.member&&!prev.member&&canFollow(P,n))n.mapFollow=true;
  if(!sig.member&&prev.member)n.mapFollow=false;
  if(prev.role!==sig.role&&CREW.has(prev.role)&&!CREW.has(sig.role)&&!sig.member)n.mapFollow=false;
  if(prev.role!==sig.role&&CREW.has(sig.role)&&canFollow(P,n)&&!n.dialogueCanonical)n.mapFollow=true;
  if(sig.indep&&!prev.indep&&!sig.member)n.mapFollow=false;
  if(w.lastCrew&&w.lastCrew!==P.crew&&n.partyName===w.lastCrew)n.mapFollow=false;
  if(!canFollow(P,n))n.mapFollow=false;
  // Detach before teleportation to prison or other restricted destinations.
  if(n.mapFollow&&canFollow(P,n))n.home=here;
  n.mapLink=sig;
 }
 if(moved){
  w.route.push({from:before,to:here,age:P.age,kind:inPrison(P)?"수감":w.drift?"표류 후 도착":w.voyage?"항해":"이동"});
  w.lastPlace=here;
  if(w.voyage)w.voyage=null;
  if(!inPrison(P)&&P.job!=="노예")w.reunionAt=here;
  if(w.preferred===here)w.preferred=null;
  w.interruptedVoyage=null;
 }
 if(!w.lastPlace)w.lastPlace=here;
 if(settle&&!inPrison(P)&&P.job!=="노예"){
  if(w.residence!==here||w.settledAt==null){w.residence=here;w.settledAt=P.age;}
 }
 w.lastCrew=P.crew||null;w.lastStatus=P.status||null;
 if(inPrison(P)){w.voyage=null;w.drift=null;w.reunionAt=null;}
 if(!Array.isArray(P.visitedPlaces))P.visitedPlaces=[];
 if(here&&!P.visitedPlaces.includes(here))P.visitedPlaces.push(here);
 return w;
}
function startVoyage(P,dest){
 const w=sync(P);if(!w||!P.vessel||!dest||!nameOf(dest))return;
 w.drift=null;w.interruptedVoyage=null;w.voyage={from:nameOf(P.place),to:nameOf(dest),sea:P.sea||null,ship:P.vessel.name||P.ship||null,age:P.age};
}
function startDrift(P){
 const w=sync(P);if(!w)return;
 w.drift={sea:P.sea||null,ship:P.vessel?.name||P.ship||null,age:P.age};
 w.voyage=null;
}
function state(P){
 const w=init(P),here=nameOf(P.place);
 if(inPrison(P))return {label:"수감 중",detail:`${here||"임펠다운"}${P.flags?.impelDown?.level?" · LEVEL "+P.flags.impelDown.level:""}`};
 if(w.drift)return {label:"표류 후 도착",detail:`${w.drift.sea||"바다 미상"} · ${w.drift.ship||"선박"} 난파 · 현재 ${here||"미상"}`};
 if(w.voyage)return {label:"항해 중",detail:`${w.voyage.from||"출발지 미상"} → ${w.voyage.to||"목적지 미정"} · ${w.voyage.ship||"선박 미상"}`};
 if(w.residence===here)return {label:"정착 중",detail:`${here} · ${w.settledAt==null?"기간 미상":Math.max(0,P.age-w.settledAt)+"년"}`};
 return {label:"방문 중",detail:`${here||"현재 위치 미상"} · 거주지 ${w.residence||"기록 없음"}`};
}
function requested(P,candidates){const n=P?.worldMap?.preferred;return n&&Array.isArray(candidates)?candidates.find(x=>x.name===n)||null:null;}
function layout(list){
 const out=new Map();
 for(const region of regions){
  const group=list.filter(x=>x.sea===region.sea&&!SPECIAL[x.name]).sort((a,b)=>a.name.localeCompare(b.name,"ko"));
  const cols=Math.max(2,Math.ceil(Math.sqrt(group.length*2))),rows=Math.max(1,Math.ceil(group.length/cols));
  group.forEach((p,i)=>out.set(p.name,{x:region.x+3+(i%cols+.5)*(region.w-6)/cols,y:region.y+5+(Math.floor(i/cols)+.5)*(region.h-6)/rows,special:false}));
 }
 const special=list.filter(x=>!out.has(x.name)).sort((a,b)=>a.name.localeCompare(b.name,"ko"));
 special.forEach((p,i)=>out.set(p.name,{x:5+(i+.5)*90/Math.max(1,special.length),y:95,special:true}));
 return out;
}
function selfTest(){
 const result=[],ok=(name,v)=>{if(!v)throw new Error(name);result.push(name);};
 const A={name:"A",sea:"이스트 블루"},B={name:"B",sea:"이스트 블루"},C={name:"C",sea:"신세계"};
 const spouse={id:"wife",role:"배우자",aff:"해군",alive:true,home:"A"},crew={id:"crew",role:"동료",aff:"해적",isCrewCompanion:true,alive:true,home:"A"},family={id:"mother",role:"부모",alive:true,home:"A"},same={id:"friend",role:"동료",aff:"해적",isCrewCompanion:true,mapFollow:false,alive:true,home:"A"};
 let P={age:0,place:A,birthPlace:A,sea:A.sea,status:"해적",crew:"테스트단",flags:{crewCompanions:["crew","friend"]},spouseId:"wife",npcs:[spouse,crew,family,same],vessel:{name:"테스트호"}};
 sync(P);ok("출생·정착",state(P).label==="정착 중"&&P.visitedPlaces.length===1);
 ok("관계·소속·동행 분리",!follows(P,spouse)&&follows(P,crew)&&!follows(P,same)&&present(P,same));
 P.age=20;startVoyage(P,B);ok("확정 목적지 항해",state(P).label==="항해 중"&&P.worldMap.voyage.to==="B");
 P.place=B;sync(P);ok("방문·거주지 보존",state(P).label==="방문 중"&&P.worldMap.residence==="A"&&location(P,crew)==="B"&&location(P,spouse)==="A");
 P.place=A;sync(P);ok("재방문 중복 방지",P.visitedPlaces.length===2&&P.worldMap.route.length===3&&P.worldMap.reunionAt==="A");
 crew.isCrewCompanion=false;P.flags.crewCompanions=["friend"];sync(P);ok("동료 탈퇴",!follows(P,crew));
 spouse.alive=false;sync(P);ok("사망 NPC 동행 해제",!follows(P,spouse));
 P.npcs.push({id:"han",role:"배우자",alive:true,dialogueCanonical:true,dialogue:{travel:"stay"},home:"A"});P.spouseId="han";sync(P);
 const han=P.npcs.at(-1);ok("핸콕 잔류",!follows(P,han));han.dialogue.travel="together";sync(P);ok("핸콕 동행",follows(P,han));
 P.flags.impelDown={level:3};P.place={name:"임펠다운"};sync(P);ok("수감·동행 분리",state(P).label==="수감 중"&&!follows(P,han)&&han.home==="A");
 delete P.flags.impelDown;P.place=B;sync(P,{settle:true});ok("정착 갱신",P.worldMap.residence==="B");
 startDrift(P);P.place=C;sync(P);ok("난파",state(P).label==="표류 후 도착");
 P.worldMap.preferred="B";ok("선택지 조건 검증",!requested(P,[C])&&requested(P,[B])===B);
 const saved=JSON.parse(JSON.stringify(P));ok("저장 상태 보존",saved.worldMap.route.length===P.worldMap.route.length&&saved.visitedPlaces.length===P.visitedPlaces.length);
 const old={age:40,place:C,birthPlace:A,visitedPlaces:["A","B"],flags:{},npcs:[{id:"unknown",role:"배우자",alive:true}]};sync(old);
 ok("구버전 미확인 위치·경로 미생성",old.worldMap.residence===null&&location(old,old.npcs[0])===null&&old.worldMap.route.every(e=>e.from===null)&&old.visitedPlaces.length===3);
 ok("좌표 범위",Array.from(layout([A,B,C]).values()).every(x=>x.x>=0&&x.x<=100&&x.y>=0&&x.y<=100));
 return result;
}
const model={init,sync,initializeNpc,follows,location,present,canFollow,state,startVoyage,startDrift,requested,layout,selfTest,tracked};
if(typeof document==="undefined"){globalThis.WorldMapModel=model;return;}
let initializing=false,overlay=null,clockBackup=null,selected=null,routeVisible=true,peopleVisible=true,observer=null,viewport=null,stage=null,pan={x:0,y:0,z:1},activePointers=new Map(),dragged=false,focusReturn=null;
const current=()=>typeof p==="undefined"?null:p;
const api={model,setFollowing:(n,follow)=>{const P=current();if(!P||!n)return;initializeNpc(P,n);n.mapEverCompanion=true;n.mapFollow=!!follow&&canFollow(P,n);if(n.mapFollow)n.home=nameOf(P.place);n.mapLink=signature(P,n);},restore:P=>{if(typeof syncVisitedPlaces==="function"&&!P.worldMap)syncVisitedPlaces();return sync(P);},recordTrip:dest=>{const P=current();if(!P||!dest?.name)return;const w=update(),here=nameOf(P.place);if(!w||!here||here===dest.name)return;w.route.push({from:here,to:dest.name,age:P.age,kind:"여행"},{from:dest.name,to:here,age:P.age,kind:"귀환"});if(!P.visitedPlaces.includes(dest.name))P.visitedPlaces.push(dest.name);},preferred:candidates=>requested(current(),candidates),present:n=>{const P=current();return !!P&&present(P,n);},follows:n=>{const P=current();return !!P&&follows(P,n);},location:n=>{const P=current();return P?location(P,n):null;},settle:()=>sync(current(),{settle:true}),open:openMap};
window.WorldMap=api;
function update(opts){if(initializing)return null;const P=current();if(P&&!P.worldMap&&typeof syncVisitedPlaces==="function")syncVisitedPlaces();return sync(P,opts);}
function catalog(P){
 const list=[...places];
 if(typeof MARIJOA!=="undefined")list.push(MARIJOA);
 if(typeof RAFTEL!=="undefined")list.push(RAFTEL);
 list.push({name:"임펠다운",sea:"그랜드 라인 전반부"});
 for(const x of [P.birthPlace,P.place])if(x?.name)list.push(x);
 for(const name of [...(P.visitedPlaces||[]),P.worldMap?.residence])
  if(name&&!/^(먼 바다|위치 미상|미상)$/.test(name)&&!list.some(x=>x.name===name))list.push({name,sea:"특수 장소"});
 return [...new Map(list.filter(x=>x?.name).map(x=>[x.name,x])).values()];
}
function eligibleDestinations(){
 const P=current();
 if(!P||finished||P.health<=0||P.flags?.pendingDeath||P.age<16||P.job==="노예"||P.status==="천룡인"||inPrison(P)||P.worldMap?.voyage)return [];
 const special=!birthAllowed(P.place);
 return travelPlaces().filter(x=>x.name!==P.place.name&&x.sea===P.sea&&!/임펠|마리조아/.test(x.name)&&(!special||birthAllowed(x)));
}
function queueReunion(){
 const P=current(),w=P?.worldMap;
 if(!P||!w||!w.reunionAt||inPrison(P)||P.job==="노예"||finished||w.voyage||P.flags?.pendingDeath||P.health<=0)return;
 const here=nameOf(P.place);
 if(w.reunionAt!==here){w.reunionAt=null;return;}
 w.reunionAt=null;
 const list=(P.npcs||[]).filter(n=>tracked(n)&&isAlive(n)&&!follows(P,n)&&location(P,n)===here&&(!n.dialogueCanonical||n.dialogue?.travel==="together"));
 if(!list.length)return;
 const valid=n=>isAlive(n)&&!follows(P,n)&&location(P,n)===here&&tracked(n);
 const canJoin=n=>valid(n)&&canFollow(P,n)&&n.role!=="전 배우자";
 const greet=n=>{if(valid(n)){n.lastSeen=P.age;}};
 const join=n=>{if(canJoin(n)){n.mapFollow=true;n.home=here;n.lastSeen=P.age;log(`${n.name}${wa(n.name)} 다시 동행하기로 함`);}};
 const candidates=list.filter(canJoin);
 const choices=[
  ...(candidates.length?[{title:"함께 갈 수 있는 인연들과 다시 동행한다",desc:"관계와 기존 소속은 그대로 유지한다.",run:()=>{list.forEach(greet);candidates.forEach(join);}}]:[]),
  ...candidates.map(n=>({title:`${n.name}${wa(n.name)} 다시 동행한다`,desc:"다른 인연은 이곳에 남는다.",run:()=>{list.forEach(greet);join(n);}})),
  {title:"안부를 나누고 이곳에 남겨둔다",desc:"각자의 생활을 존중한다.",run:()=>{list.forEach(greet);log(`${here}에서 오래된 인연들과 재회함`);}}
 ];
 const scene={key:"map_reunion_"+P.age+"_"+w.route.length,specialPlace:here,essential:true,aftermath:true,title:"돌아온 인연",body:`${here}에 남아 있던 ${list.map(n=>n.name).join(", ")}${ga(list.at(-1).name)} 당신을 맞이합니다. 서로의 근황을 나누고 앞으로 함께할지 결정할 수 있습니다.`,choices,callbackValid:()=>nameOf(P.place)===here&&list.some(valid)&&!inPrison(P)};
 choices.forEach(c=>c._mapPreferred=true);
 if(Array.isArray(scenes))scenes.splice(Math.min(scenes.length,Math.max(0,sceneIndex+1)),0,scene);
}
function decorateMove(sc){
 const P=current(),dest=requested(P,eligibleDestinations());if(!sc||!dest||!Array.isArray(sc.choices))return;
 const key=String(sc.key||"");
 if(key!=="voyage"&&key!=="island_move_offer"&&!/^special_.*_leave$/.test(key))return;
 let existing=sc.choices.find(c=>String(c.title||"").startsWith(dest.name)&&/출항|떠난다/.test(c.title));
 if(existing){existing._mapPreferred=true;return;}
 const origin=nameOf(P.place),valid=()=>nameOf(P.place)===origin&&eligibleDestinations().some(x=>x.name===dest.name);
 let c;
 if(key==="voyage"){
  if(!P.vessel)return;
  c={title:`${dest.name}(으)로 출항한다`,desc:"세계지도에서 지정한 같은 해역의 목적지",_mapPreferred:true,run:()=>{if(valid()&&P.vessel)voyage(dest);}};
 }else if(key==="island_move_offer"){
  c={title:`${dest.name}으로 떠난다`,desc:"지도 지정 · 이동 비용 5만 베리",_mapPreferred:true,req:{money:50000},run:()=>{if(!valid()||P.money<50000)return;P.flags.islandOfferAge=P.age;P.money-=50000;arrive(dest);P.knowledge+=2;log(`${dest.name}으로 이동함`);}};
 }else{
  c={title:`${dest.name}으로 떠난다`,desc:"지도 지정 · 기존 배편 이용",_mapPreferred:true,run:()=>{if(valid())arrive(dest);}};
 }
 sc.choices.unshift(c);
 if(!String(sc.body).includes("지도에서 지정한"))sc.body+=`\n\n지도에서 지정한 ${dest.name}행 항로도 선택할 수 있습니다.`;
}
const oldBegin=begin;
begin=function(){initializing=true;try{return oldBegin.apply(this,arguments);}finally{initializing=false;update();}};
const oldLoad=loadGame;
loadGame=function(){initializing=true;try{return oldLoad.apply(this,arguments);}finally{initializing=false;const w=update();if(w?.voyage){w.interruptedVoyage=w.voyage;w.voyage=null;}if(w)w.reunionAt=null;}};
const oldNpc=makeNpc;
makeNpc=function(o){const n=oldNpc.apply(this,arguments);if(current()&&n)initializeNpc(current(),n,true);return n;};
const oldRecruit=registerCompanionNpc;
registerCompanionNpc=function(n){const v=oldRecruit.apply(this,arguments),P=current();if(v&&P){initializeNpc(P,v,true);if(canFollow(P,v)){v.mapFollow=true;v.home=nameOf(P.place);}v.mapLink=signature(P,v);}return v;};
const oldLog=log;
log=function(line){
 const P=current();
 if(!initializing&&P&&P.place){
  const w=P.worldMap,settle=typeof line==="string"&&(/(?:처음|다시) 이주함$|가정을 꾸리고 정착함$|(?:세금 인상을 피해|해적과 결탁한 해군을 피해|떠나).*이주함$/.test(line));
  if(!w||w.lastPlace!==nameOf(P.place)||settle)update({settle});
 }
 return oldLog.apply(this,arguments);
};
const oldRender=render;
render=function(){update();const v=oldRender.apply(this,arguments);update();return v;};
const oldVoyage=voyage;
voyage=function(dest){if(current()?.vessel)startVoyage(current(),dest);return oldVoyage.apply(this,arguments);};
const oldWreck=shipwreck;
shipwreck=function(){startDrift(current());const r=oldWreck.apply(this,arguments);update();return r;};
const oldArrive=arrive;
arrive=function(dest){
 const isMove=String(scenes?.[sceneIndex]?.key)==="island_move_offer";
 const r=oldArrive.apply(this,arguments);
 const w=update({settle:isMove});
 if(w){w.voyage=null;if(w.preferred===nameOf(dest))w.preferred=null;}
 return r;
};
const oldYear=newYear;
newYear=function(){if(overlay)return;const w=update();if(w){w.drift=null;if(w.voyage){w.interruptedVoyage=w.voyage;w.voyage=null;}}return oldYear.apply(this,arguments);};
const oldBuild=buildYearScenes;
buildYearScenes=function(){const v=oldBuild.apply(this,arguments);update();queueReunion();return v;};
const oldShow=showScene;
showScene=function(){update();decorateMove(scenes?.[sceneIndex]);return oldShow.apply(this,arguments);};
const oldFinish=finishScene;
finishScene=function(){if(overlay)return;update();queueReunion();return oldFinish.apply(this,arguments);};
const oldSave=saveGame;
saveGame=function(){update();return oldSave.apply(this,arguments);};
const oldContinue=continueLife;
continueLife=function(){if(overlay)return;return oldContinue.apply(this,arguments);};
const oldEnd=endYearEarly;
endYearEarly=function(){if(overlay)return;return oldEnd.apply(this,arguments);};
const oldSpouseNearby=spouseNearby;
spouseNearby=function(n){if(!current()||!n||!Object.prototype.hasOwnProperty.call(n,"mapFollow"))return oldSpouseNearby.apply(this,arguments);return present(current(),n);};
const oldTrim=trimRepeatedChoices;
trimRepeatedChoices=function(choices){const r=oldTrim.apply(this,arguments);if(!r||!choices)return r;for(const c of choices)if(c._mapPreferred&&!r.some(x=>x.title===c.title))r.unshift(c);return r;};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e;}
function button(text,fn,cls="btn secondary"){const b=el("button",cls,text);b.type="button";b.addEventListener("click",fn);return b;}
function makeSvg(tag,attrs){const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs||{}))e.setAttribute(k,String(v));return e;}
function clampPan(){
 if(!viewport||!stage)return;
 const w=viewport.clientWidth,h=viewport.clientHeight,sw=stage.offsetWidth*pan.z,sh=stage.offsetHeight*pan.z;
 pan.x=sw<=w?(w-sw)/2:Math.min(0,Math.max(w-sw,pan.x));
 pan.y=sh<=h?(h-sh)/2:Math.min(0,Math.max(h-sh,pan.y));
 stage.style.transform=`translate(${pan.x}px,${pan.y}px) scale(${pan.z})`;
}
function zoom(z,x,y){
 if(!viewport)return;
 const old=pan.z;pan.z=Math.min(5,Math.max(1,z));
 pan.x=x-(x-pan.x)*pan.z/old;pan.y=y-(y-pan.y)*pan.z/old;clampPan();
}
function installGestures(v){
 const point=e=>({x:e.clientX-v.getBoundingClientRect().left,y:e.clientY-v.getBoundingClientRect().top});
 v.addEventListener("wheel",e=>{e.preventDefault();const q=point(e);zoom(pan.z*Math.exp(-e.deltaY*.002),q.x,q.y);},{passive:false});
 v.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;if(!activePointers.size)dragged=false;activePointers.set(e.pointerId,point(e));});
 v.addEventListener("pointermove",e=>{
  if(!activePointers.has(e.pointerId))return;
  const old=activePointers.get(e.pointerId),q=point(e),others=[...activePointers.entries()].filter(([id])=>id!==e.pointerId);
  if(Math.hypot(q.x-old.x,q.y-old.y)>2)dragged=true;
  if(dragged&&!v.hasPointerCapture(e.pointerId))try{v.setPointerCapture(e.pointerId);}catch{}
  if(others.length){const b=others[0][1],d=Math.hypot(old.x-b.x,old.y-b.y),d2=Math.hypot(q.x-b.x,q.y-b.y);if(d>1){zoom(pan.z*d2/d,(old.x+b.x)/2,(old.y+b.y)/2);pan.x+=(q.x-old.x)/2;pan.y+=(q.y-old.y)/2;dragged=true;}}
  else if(dragged){pan.x+=q.x-old.x;pan.y+=q.y-old.y;}
  activePointers.set(e.pointerId,q);clampPan();
 });
 const up=e=>activePointers.delete(e.pointerId);v.addEventListener("pointerup",up);v.addEventListener("pointercancel",up);v.addEventListener("lostpointercapture",up);
}
function stopTime(){
 clockBackup={paused,userPaused,hadTimer:!!timer};
 paused=true;userPaused=true;stopClock();
 // Existing auto-event timer checks userPaused; it retains its remaining duration.
}
function resumeTime(){
 if(!clockBackup)return;const b=clockBackup;clockBackup=null;paused=b.paused;userPaused=b.userPaused;
 if(b.hadTimer&&!finished&&!awaiting&&clockShouldRun()&&!scenesPending())startClock();
}
function closeMap(){
 if(!overlay)return;observer?.disconnect();observer=null;overlay.remove();overlay=null;viewport=null;stage=null;activePointers.clear();
 document.removeEventListener("keydown",onKey,true);window.removeEventListener("resize",clampPan);resumeTime();focusReturn?.focus?.();focusReturn=null;
}
function onKey(e){
 if(!overlay)return;
 if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();closeMap();}
 if(e.key==="Tab"){const a=[...overlay.querySelectorAll("button:not([disabled]),input:not([disabled]),summary,[tabindex='0']")];if(!a.length)return;if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus();}}
}
function paintPortrait(holder,n){
 try{if(typeof window.drawCompanionSD==="function"){const c=window.drawCompanionSD(n);if(c){holder.replaceChildren(c);return;}}}catch{}
 holder.textContent=n.name?.slice(0,1)||"?";
}
function openMap(){
 const P=current();if(!P||overlay)return;update();
 selected=nameOf(P.place);routeVisible=true;peopleVisible=true;pan={x:0,y:0,z:1};focusReturn=document.activeElement;stopTime();
 overlay=el("div","wm-overlay");overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","세계지도");
 const panel=el("section","panel wm-panel");
 const head=el("div","wm-head");head.append(el("h2",null,"세계지도"),button("닫기",closeMap));panel.append(head);
 const summary=el("div","wm-summary");panel.append(summary);
 const tools=el("div","wm-tools");
 tools.append(button("−",()=>zoom(pan.z/1.3,viewport.clientWidth/2,viewport.clientHeight/2)),button("+",()=>zoom(pan.z*1.3,viewport.clientWidth/2,viewport.clientHeight/2)),button("전체 보기",()=>{pan={x:0,y:0,z:1};clampPan();}));
 const toggle=(label,checked,fn)=>{const l=el("label","wm-toggle"),i=el("input");i.type="checkbox";i.checked=checked;i.addEventListener("change",()=>fn(i.checked));l.append(i,document.createTextNode(label));return l;};
 tools.append(toggle("이동 경로",true,v=>{routeVisible=v;drawMap();}),toggle("인물 위치",true,v=>{peopleVisible=v;drawMap();}));panel.append(tools);
 const legend=el("div","wm-legend");for(const [c,t] of [["player","현재 위치"],["family","가족"],["crew","동료"],["visited","방문"],["unknown","미방문"]]){const v=el("span");v.append(el("i","wm-dot "+c),document.createTextNode(t));legend.append(v);}legend.append(el("span",null,"⌂ 거주지 · ⚑ 출생지 · ⛵ 항해"));panel.append(legend);
 viewport=el("div","wm-viewport");viewport.setAttribute("aria-label","지도 확대 및 이동");stage=el("div","wm-stage");viewport.append(stage);panel.append(viewport);installGestures(viewport);
 const hint=el("p","wm-note");panel.append(hint);
 const detail=el("section","wm-detail");panel.append(detail);
 const history=el("details","wm-history");history.append(el("summary",null,"평생 이동 기록"));const historyList=el("ol");history.append(historyList);panel.append(history);
 const peopleTitle=el("h3",null,"가족 및 동료");panel.append(peopleTitle);const people=el("div","wm-people");panel.append(people);
 overlay.append(panel);document.body.append(overlay);overlay.addEventListener("click",e=>{if(e.target===overlay)closeMap();});
 document.addEventListener("keydown",onKey,true);window.addEventListener("resize",clampPan);
 const all=catalog(P),byName=new Map(all.map(x=>[x.name,x])),w=P.worldMap;
 // An actual illustration is only used if local asset and calibrated percent points are configured.
 const art=window.WorldMapArtwork,artReady=!!art&&typeof art.src==="string"&&!!art.points&&all.every(x=>{const q=art.points[x.name];return Array.isArray(q)&&q.length===2&&q.every(v=>Number.isFinite(v)&&v>=0&&v<=100);});
 const coords=artReady?new Map(all.map(x=>[x.name,{x:art.points[x.name][0],y:art.points[x.name][1],special:!!SPECIAL[x.name]}])):layout(all);
 if(artReady&&art.width>0&&art.height>0)stage.style.aspectRatio=`${art.width}/${art.height}`;
 hint.textContent=artReady?"지도상의 좌표는 이미지 기준입니다.":"임시 도식 지도 · 실제 원본 지도 및 좌표가 등록되면 교체됩니다. 위치는 해역별로 배치한 게임용 표시이며 지리적 거리를 뜻하지 않습니다.";
 const here=nameOf(P.place),birth=nameOf(P.birthPlace),known=new Set(P.visitedPlaces||[]),npcs=(P.npcs||[]).filter(tracked);
 const counts=new Map();
 for(const n of npcs){if(!isAlive(n)||(w.voyage&&follows(P,n)))continue;const loc=location(P,n);if(!loc)continue;const list=counts.get(loc)||[];list.push(n);counts.set(loc,list);}
 const worldNames=new Set([...places.map(x=>x.name),"성지 마리조아","라프텔","임펠다운"].filter(x=>x!=="임펠 다운"));
 const total=worldNames.size,visited=[...worldNames].filter(x=>known.has(x)||x==="임펠다운"&&known.has("임펠 다운")).length;
 const st=state(P);summary.append(el("strong",null,`${finished?"사망 · ":""}${st.label}`),el("div",null,st.detail),el("div","small",`출생지 ${birth||"미상"} · 거주지 ${w.residence||"기록 없음"} · 방문 ${visited}/${total}곳 (${total?Math.round(visited/total*100):0}%)`));
 if(w.voyage){summary.append(el("div","small",`동행: ${npcs.filter(n=>follows(P,n)).map(n=>n.name).join(", ")||"없음"}`));}
 if(P.vessel)summary.append(el("div","small",`선박 ${P.vessel.name||P.vessel.type||"미상"} · 선체 ${P.vessel.hull??"?"}/${P.vessel.maxHull??"?"}`));
 if(w.interruptedVoyage&&!w.voyage)summary.append(el("div","small","저장 당시 항해는 기존 저장 방식에 따라 중단되었습니다. 다음 항해 사건에서 다시 출항할 수 있습니다."));
 if(w.partial)historyList.append(el("li",null,"구버전 저장: 확인된 위치만 표시하며 과거 경로는 추정하지 않습니다."));
 for(const e of w.route||[])historyList.append(el("li",null,`${e.age}턴 · ${e.from?e.from+" → ":""}${e.to} · ${e.kind}`));
 function showDetail(){
  detail.replaceChildren();const loc=byName.get(selected);if(!loc)return;
  detail.append(el("h3",null,loc.name),el("div","small",`${loc.sea||"해역 미상"} · ${known.has(loc.name)?"방문 완료":"미방문"}${SPECIAL[loc.name]?" · "+SPECIAL[loc.name]:""}`));
  const group=counts.get(loc.name)||[];
  detail.append(el("p",null,group.length?group.map(n=>`${n.name} (${n.role}, ${follows(P,n)?"동행":"별도 활동"})`).join(" · "):"현재 위치가 확인된 가족·동료 없음"));
  if(w.preferred===loc.name)detail.append(el("p","wm-note","다음 조건에 맞는 이동 사건의 우선 목적지로 지정됨"));
  if(eligibleDestinations().some(x=>x.name===loc.name)){
   detail.append(button(w.preferred===loc.name?"목적지 지정 취소":"다음 섬 이동 목적지로 지정",()=>{w.preferred=w.preferred===loc.name?null:loc.name;showDetail();drawMap();}));
  }else if(loc.name!==here&&!finished)detail.append(el("div","small","현재 항로 조건에서 직접 지정할 수 없는 장소입니다."));
 }
 function drawMap(){
  stage.replaceChildren();
  if(artReady){const img=el("img","wm-art");img.src=art.src;img.alt="세계지도";img.draggable=false;stage.append(img);}
  else{for(const reg of regions){const b=el("div","wm-region",reg.sea);b.style.left=reg.x+"%";b.style.top=reg.y+"%";b.style.width=reg.w+"%";b.style.height=reg.h+"%";stage.append(b);}const red=el("div","wm-redline","RED LINE");stage.append(red);}
  const svg=makeSvg("svg",{viewBox:"0 0 100 100",preserveAspectRatio:"none","aria-hidden":"true",class:"wm-lines"});
  const edges=new Set();
  const edge=(a,b,active=false)=>{const x=coords.get(a),y=coords.get(b);if(!x||!y||a===b)return;const k=a+"|"+b;if(!active&&edges.has(k))return;edges.add(k);svg.append(makeSvg("line",{x1:x.x,y1:x.y,x2:y.x,y2:y.y,class:active?"wm-active-route":"wm-past-route","vector-effect":"non-scaling-stroke"}));};
  if(routeVisible)for(const e of w.route||[])if(e.from)edge(e.from,e.to);
  if(routeVisible&&w.voyage?.from&&w.voyage?.to)edge(w.voyage.from,w.voyage.to,true);stage.append(svg);
  for(const loc of all){const c=coords.get(loc.name);if(!c)continue;const group=peopleVisible?counts.get(loc.name)||[]:[],family=group.some(n=>FAMILY.has(n.role)),crew=group.some(n=>!FAMILY.has(n.role)||n.isCrewCompanion);
   const flags=(loc.name===w.residence?"⌂":"")+(loc.name===birth?"⚑":"");
   const isHere=loc.name===here;
   const m=button((flags||"")+(group.length?String(group.length):"")||"•",()=>{if(dragged)return;const keyboard=document.activeElement===m;selected=loc.name;showDetail();drawMap();if(keyboard)[...stage.querySelectorAll(".wm-marker")].find(x=>x.dataset.place===selected)?.focus({preventScroll:true});},"wm-marker");
   m.dataset.place=loc.name;m.style.left=c.x+"%";m.style.top=c.y+"%";m.title=loc.name+(group.length?" · "+group.length+"명":"");m.setAttribute("aria-label",m.title);m.setAttribute("aria-pressed",String(loc.name===selected));
   m.classList.add(isHere?"player":family?"family":crew?"crew":known.has(loc.name)?"visited":"unknown");if(family&&crew&&!isHere)m.classList.add("mixed");if(c.special)m.classList.add("special");if(loc.name===selected)m.classList.add("selected");if(w.preferred===loc.name)m.classList.add("preferred");stage.append(m);
   if(isHere||loc.name===selected||flags){const lab=el("span","wm-marker-label",loc.name);lab.style.left=c.x+"%";lab.style.top=c.y+"%";stage.append(lab);}
  }
  if(w.voyage){const a=coords.get(w.voyage.from),b=coords.get(w.voyage.to);if(a){const ship=el("span","wm-ship","⛵ "+npcs.filter(n=>follows(P,n)).length+"명");ship.title="항해 중 · 정확한 해상 위치는 기록되지 않음";ship.style.left=(b?(a.x+b.x)/2:a.x)+"%";ship.style.top=(b?(a.y+b.y)/2:a.y)+"%";stage.append(ship);}}
  clampPan();
 }
 observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const n=npcs.find(x=>String(x.id)===e.target.dataset.npc);if(n)paintPortrait(e.target,n);observer?.unobserve(e.target);}}, {root:panel,rootMargin:"100px"}):null;
 for(const n of npcs.slice().sort((a,b)=>Number(isAlive(b))-Number(isAlive(a))||Number(follows(P,b))-Number(follows(P,a)))){
  const row=el("article","wm-person"),pic=el("div","wm-portrait",n.name?.slice(0,1)||"?");pic.dataset.npc=n.id||"";row.append(pic);
  const info=el("div");const loc=location(P,n),alive=isAlive(n),atSea=!!w.voyage&&follows(P,n);
  info.append(el("strong",null,`${n.name||"이름 미상"} · ${n.title||n.role||"관계 미상"}`),el("div","small",`${Number.isFinite(n.age)?n.age+"세":"나이 미상"} · ${affiliation(n)}`),el("div","small",`${alive?(follows(P,n)?"동행 중":loc===here?"같은 장소 · 비동행":"비동행"):"사망"} · ${alive?(atSea?`항해 중 · ${w.voyage.from} → ${w.voyage.to||"목적지 미정"}`:loc||"위치 미상"):(loc?"마지막 확인 위치 "+loc:"마지막 위치 미상")}`));
  if(!atSea&&loc&&byName.has(loc))info.append(button("지도에서 보기",()=>{selected=loc;showDetail();drawMap();viewport.scrollIntoView({block:"nearest"});},"wm-link"));
  row.append(info);people.append(row);if(observer)observer.observe(pic);else paintPortrait(pic,n);
 }
 if(!npcs.length)people.append(el("p","small","기록된 가족 및 동료가 없습니다."));
 drawMap();showDetail();head.querySelector("button").focus();
}
})();
