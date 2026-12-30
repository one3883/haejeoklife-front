(function worldMapModule(){
"use strict";
const FAMILY=new Set(["부모","형제","자녀","손주","조부모","친족","배우자","전 배우자","연인"]);
const CREW=new Set(["동료","단짝"]);
const SPECIAL={"리버스 마운틴":"해역 환승 관문","웨더리아":"하늘섬","엔젤 아일랜드":"하늘섬","어인섬":"해저","성지 마리조아":"레드라인","임펠다운":"수감 시설","임펠 다운":"수감 시설","라프텔":"미지의 섬"};
const regions=[
 {sea:"웨스트 블루",x:3,y:3,w:45,h:28},
 {sea:"노스 블루",x:52,y:3,w:45,h:28},
 {sea:"그랜드 라인 전반부",x:3,y:34,w:45,h:30},
 {sea:"신세계",x:52,y:34,w:45,h:30},
 {sea:"사우스 블루",x:3,y:67,w:45,h:25},
 {sea:"이스트 블루",x:52,y:67,w:45,h:25},
 {sea:"특수 장소",x:4,y:93,w:92,h:7}
];
// Game-only route topology. Not canonical geographic distances.
const NEAR_LIMIT=6;
const anchors={
 "후샤 마을":[17,23],"그레이 터미널":[23,18],"콜보산":[29,27],"고아 왕국 중심가":[13,34],
 "시모츠키 마을":[43,22],"쉘즈 타운":[54,38],"오렌지 마을":[65,25],"시롭 마을":[75,46],
 "발라티에":[56,58],"코코야시 마을":[82,68],"고사 마을":[89,61],"코코야시 마을 외곽":[91,77],"로그타운":[87,89],
 "리버스 마운틴":[6,68],"위스키 피크":[12,60],"리틀 가든":[19,57],"에니에스 로비":[68,59],"마린포드":[87,65],"루스카이나":[94,84],
 "나노하나":[23,36],"알바나":[30,27],"유바":[16,24],"드럼섬":[9,48],"모크 타운":[44,31],
 "롱 링 롱 랜드":[52,52],"워터 세븐":[62,42],"G-8 나바론":[42,65],"쿠라이가나 섬":[67,18],
 "스릴러 바크":[76,50],"샤본디 제도":[89,36],"아마존 릴리":[85,81],"엔젤 아일랜드":[47,22],"어인섬":[94,45],
 "펑크 해저드":[12,37],"드레스로자 왕도":[28,43],"그린 비트":[30,28],"프로덴스 왕국":[44,22],
 "조우":[49,43],"홀케이크 아일랜드":[61,32],"꽃의 도읍":[71,58],"에비스 마을":[76,65],"쿠리":[63,69],
 "에그헤드":[84,47],"엘바프":[86,23],"엘바프 항구":[93,31]
};
function hashName(name){let h=2166136261;for(const c of String(name)){h=Math.imul(h^c.charCodeAt(0),16777619);}return h>>>0;}
function regionOf(x){return SPECIAL[x?.name]?"특수 장소":regions.some(r=>r.sea===x?.sea)?x.sea:"특수 장소";}
function regionalPoints(list,bySea=false){
 const out=new Map();
 for(const reg of regions){
  const group=list.filter(x=>(bySea?x.sea:regionOf(x))===reg.sea).sort((a,b)=>a.name.localeCompare(b.name,"ko"));
  for(const p of group){if(anchors[p.name]&&reg.sea!=="특수 장소"){const [x,y]=anchors[p.name];out.set(p.name,{x,y});}}
  // Best-candidate scatter; deterministic, irregular and avoids crowding authored anchors.
  for(const p of group){
   if(out.has(p.name))continue;
   const occupied=group.map(x=>out.get(x.name)).filter(Boolean);
   let best=null,score=-1;
   for(let i=0;i<96;i++){
    const h=hashName(p.name+"#"+i),x=8+(h%8400)/100,y=9+((h>>>14)%8200)/100;
    const d=occupied.length?Math.min(...occupied.map(q=>Math.hypot(q.x-x,q.y-y))):100;
    if(d>score){score=d;best={x,y};}
   }
   out.set(p.name,best);
  }
 }
 return out;
}
function nearbyPlaces(origin,candidates,all= candidates){
 if(!origin?.name||!Array.isArray(candidates))return [];
 const pool=candidates.filter(x=>x.name!==origin.name&&x.sea===origin.sea);
 const real=all.filter(x=>x.sea===origin.sea);
 if(!real.some(x=>x.name===origin.name))real.push(origin);
 const points=regionalPoints(real,true),a=points.get(origin.name);
 // Special markers use their sea, not distance to a decorative inset.
 const distance=x=>{const b=points.get(x.name);return a&&b?Math.hypot(a.x-b.x,a.y-b.y):Infinity;};
 return pool.slice().sort((x,y)=>distance(x)-distance(y)||x.name.localeCompare(y.name,"ko")).slice(0,NEAR_LIMIT);
}
const nameOf=v=>typeof v==="string"?v:v?.name||null;
const isAlive=n=>!!n&&n.alive!==false;
const tracked=n=>!!n&&(FAMILY.has(n.role)||CREW.has(n.role)||n.isCrewCompanion||n.mapEverCompanion);
const inPrison=P=>!!P?.flags?.impelDown||P?.status==="수감자";
const restricted=n=>n?.aff==="해군"||n?.job==="임펠 다운 수감자"||n?.dispatched||n?.mission;
const crewMember=(P,n)=>!!n.isCrewCompanion||(P.flags?.crewCompanions||[]).includes(n.id);
const regularCompanion=(P,n)=>!!n&&n.isCrewCompanion!==false&&!n.companionManagement?.mode&&!n.dialogueCanonical&&!n.storyCrew&&!n.storyFormerCrew&&!n.storyAway&&(crewMember(P,n)||CREW.has(n.role))&&(!n.partyName||n.partyName===(P.status==="해적"?P.crew||"해적단":"모험 파티"));
const affiliation=n=>[n.aff,n.partyName,n.job,n.rank].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(" · ")||"소속 미상";
function signature(P,n){
 return {role:n.role||"",member:crewMember(P,n),aff:n.aff||"",party:n.partyName||"",indep:!!(n.indep||n.independent),travel:n.dialogue?.travel||"",restricted:!!restricted(n)};
}
function canFollow(P,n){
 if(n?.companionManagement?.mode==="ashore"||n?.companionManagement?.mode==="former")return false;
 if(P.story&&n?.storyCrew&&n.storyAway)return false;
 if(!isAlive(n)||inPrison(P)||P.job==="노예"||n.role==="전 배우자"||n.dispatched||n.mission||n.job==="임펠 다운 수감자"||(n.aff==="해군"&&!(regularCompanion(P,n)&&P.status==="해군")))return false;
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
function separatedHancock(P,n){
 return !!P&&isAlive(n)&&n.id===P.spouseId&&n.role==="배우자"&&
  (n.dialogueProfile==="hancock"||n.name==="보아 핸콕")&&n.dialogue?.travel==="together"&&
  !follows(P,n);
}
function hancockReunionHint(P,n){
 if(!separatedHancock(P,n))return "";
 const home=location(P,n);
 if(!home)return "핸콕과 헤어진 위치가 기록되어 있지 않습니다.";
 if(inPrison(P))return `핸콕은 ${home}에서 기다리고 있습니다. 탈옥 후 재합류할 수 있습니다.`;
 return home===nameOf(P.place)
  ? `핸콕은 ${home}에 있습니다. 돌아온 인연 사건에서 다시 동행할 수 있습니다.`
  : `핸콕은 ${home}에 남아 있습니다. 이 섬으로 돌아가면 다시 동행할 수 있습니다.`;
}
function uniqueNames(a){return [...new Set(a.filter(v=>typeof v==="string"&&v))];}
function init(P){
 if(!P)return null;
 if(P.worldMap?.v===1)return P.worldMap;
 const here=nameOf(P.place),birth=nameOf(P.birthPlace),fresh=P.age===0;
 const known=uniqueNames([birth,...(Array.isArray(P.visitedPlaces)?P.visitedPlaces:[]),...(P.saga?.trips||[]),here]);
 P.visitedPlaces=known;
 globalThis.VisitHistory?.record(P,P.birthPlace);globalThis.VisitHistory?.record(P,P.place);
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
 if(w.preferred&&globalThis.Marineford?.canEnter(P,w.preferred)===false)w.preferred=null;
 if(w.voyage&&globalThis.Marineford?.canEnter(P,w.voyage.to)===false){w.interruptedVoyage=w.voyage;w.voyage=null;}
 if(globalThis.Marineford?.canEnter(P,P.place)===false)w.settlementLocked=false;
 const moved=!!before&&here!==before;
 (globalThis.CompanionManagement?.model||globalThis.CompanionManagementModel)?.migrate(P);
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
  if(regularCompanion(P,n)&&canFollow(P,n))n.mapFollow=true;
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
 if(here==="리버스 마운틴")w.settlementLocked=false; // migrate invalid legacy settlement locks
 if(!w.lastPlace)w.lastPlace=here;
 if(settle&&here!=="리버스 마운틴"&&!inPrison(P)&&P.job!=="노예"){
  if(w.residence!==here||w.settledAt==null){w.residence=here;w.settledAt=P.age;}
 }
 w.lastCrew=P.crew||null;w.lastStatus=P.status||null;
 if(inPrison(P)){w.voyage=null;w.drift=null;w.reunionAt=null;}
 if(globalThis.VisitHistory)globalThis.VisitHistory.record(P,P.place);
 else {if(!Array.isArray(P.visitedPlaces))P.visitedPlaces=[];if(here&&!P.visitedPlaces.includes(here))P.visitedPlaces.push(here);}
 return w;
}
// Explicit settlement is independent from historical residence, so old saves never start locked.
function isSettled(P){return nameOf(P?.place)!=="리버스 마운틴"&&!!P?.worldMap?.settlementLocked;}
function canSettle(P,finished=false){return !globalThis.CompanionDream?.member(P)&&!!P?.place?.name&&P.place.name!=="리버스 마운틴"&&globalThis.Marineford?.canEnter(P,P.place)!==false&&!finished&&!P.story&&P.health>0&&!P.flags?.pendingDeath&&!inPrison(P)&&P.job!=="노예"&&!P.worldMap?.voyage;}
function setSettlement(P,enabled,finished=false){
 if(!P||enabled&&!canSettle(P,finished))return false;
 const w=init(P);w.settlementLocked=!!enabled;
 if(enabled){sync(P,{settle:true});w.preferred=null;}
 return true;
}
function movementChoice(c){
 const t=String(c?.title||""),src=String(c?.run||"");
 // Emergency escape, evacuation, and compulsory story transitions retain their choices.
 if(/도망|도주|피신|대피|철수|달아나|몸을 피|몸을 숨|탈출|좌천|빠져나/.test(t))return false;
 return /\b(?:travelToRandom|voyage|arrive|storyHancockTravel)\s*\(/.test(src)||
   /\bp\.place\s*=(?!=)/.test(src)||
   /(?:다른|새로운|미지의|먼)\s*(?:섬|나라|바다).*(?:떠|방문|여행|이주|이동|찾아|항해)|(?:섬|나라).*이주한다|(?:섬|항구).*출항한다|유학을 떠난다|수련 여행을 떠난다|전출을 신청한다|푸른 별로 귀환한다|핸콕을 만나러 간다|해적단에 합류한다/.test(t);
}
function settlementScene(P,s){
 if(!s||!isSettled(P)||P.story||/^(?:toki_future_)?special_marine_evict$/.test(s.key||""))return s;
 const k=String(s.key||s.id||"");
 if(/^(?:voyage|island_move_offer|pirate_king_route_ship|poststory_first_voyage|poststory_voyage|poststory_hancock_return|goro_sky_trip|goro_return_sky_\d+|goro_launch)$/.test(k)||/^special_.*_leave$/.test(k)||/^(?:arrive_|hz_|isle_)/.test(k))return null;
 if(!Array.isArray(s.choices))return s;
 const choices=s.choices.filter(c=>!movementChoice(c));
 return choices.length===s.choices.length?s:choices.length?{...s,choices}:null;
}
function startVoyage(P,dest){
 if((isSettled(P)&&!P.story)||globalThis.Marineford?.canEnter(P,dest)===false)return;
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
 if(here==="리버스 마운틴")return {label:"환승 중",detail:"리버스 마운틴 · 4대 바다와 그랜드 라인 연결"};
 if(w.residence===here)return {label:"정착 중",detail:`${here} · ${w.settledAt==null?"기간 미상":Math.max(0,P.age-w.settledAt)+"년"}`};
 return {label:"방문 중",detail:`${here||"현재 위치 미상"} · 거주지 ${w.residence||"기록 없음"}`};
}
function requested(P,candidates){if(isSettled(P))return null;const n=P?.worldMap?.preferred;return n&&Array.isArray(candidates)?candidates.find(x=>x.name===n)||null:null;}
function mapTravelAllowed(P,finished=false){
 return !!P&&!globalThis.CompanionDream?.member(P)&&!isSettled(P)&&!P.story&&!finished&&P.health>0&&!P.flags?.pendingDeath&&P.age>=16&&P.job!=="노예"&&!/수감/.test(P.job||"")&&P.status!=="천룡인"&&!inPrison(P)&&!P.worldMap?.voyage;
}
function sequentialMap(P){
 const routes=globalThis.IslandRoutes;
 return !!(routes?.applies(P)&&(!routes.king(P)||routes.isExpanded(P.place)||routes.isSide?.(P.place)));
}
function eligibleMapDestinations(P,all,{special=false,finished=false,birthAllowed=()=>true}={}){
 if(!mapTravelAllowed(P,finished))return [];
 const here=nameOf(P.place);
 const routes=globalThis.IslandRoutes;
 const safe=all.filter(x=>x.name!==here&&!/임펠|마리조아|라프텔/.test(x.name)&&globalThis.Marineford?.canEnter(P,x)!==false);
 if(sequentialMap(P))return routes.choices(P,safe.concat(P.place)).map(r=>r.dest);
 const valid=safe.filter(x=>!special||birthAllowed(x));
 const near=nearbyPlaces(P.place,valid.filter(x=>x.sea===P.sea),all);
 const home=valid.find(x=>x.name===nameOf(P.birthPlace));
 return home&&!near.some(x=>x.name===home.name)?[...near,home]:near;
}
// A distant hometown is a persistent final destination, not a new direct route.
// Resolve only the first legal leg; each arrival recalculates from the actual port.
function hometownRoute(P,all,opts={}){
 if(!mapTravelAllowed(P,opts.finished))return [];
 const here=nameOf(P.place),birth=nameOf(P.birthPlace);
 const safe=all.filter(x=>x?.name&&!/임펠|마리조아|라프텔/.test(x.name)&&globalThis.Marineford?.canEnter(P,x)!==false);
 const home=safe.find(x=>x.name===birth);
 if(!home||birth===here)return [];
 const eligible=eligibleMapDestinations(P,all,opts);
 if(eligible.some(x=>x.name===birth))return [home];
 if(!sequentialMap(P))return [];
 const routes=globalThis.IslandRoutes, catalog=[...new Map([...safe,P.place].map(x=>[x.name,x])).values()];
 const queue=[{place:P.place,path:[]}], seen=new Set([here]);
 for(let i=0;i<queue.length;i++){
  const {place,path}=queue[i];
  const at={...P,place,sea:place.sea};
  for(const {dest} of routes.choices(at,catalog)){
   if(seen.has(dest.name))continue;
   seen.add(dest.name);
   const next=[...path,dest];
   if(dest.name===birth)return next;
   queue.push({place:dest,path:next});
  }
 }
 return [];
}
function hometownNext(P,all,opts={}){
 if(!P?.worldMap?.preferred||P.worldMap.preferred!==nameOf(P.birthPlace))return null;
 return hometownRoute(P,all,opts)[0]||null;
}
function preferredDestination(P,all,opts={}){
 if(P?.worldMap?.preferred===nameOf(P?.birthPlace)&&P?.worldMap?.preferred)return hometownNext(P,all,opts);
 return requested(P,eligibleMapDestinations(P,all,opts));
}
function layout(list){
 const out=new Map(),points=regionalPoints(list);
 for(const p of list){
  const r=regions.find(x=>x.sea===regionOf(p)),q=points.get(p.name);
  out.set(p.name,{x:r.x+q.x*r.w/100,y:r.y+Math.min(94,Math.max(20,q.y))*r.h/100,special:!!SPECIAL[p.name]});
 }
 return out;
}
// Labels are arranged in generous, staggered lanes in regional view. The
// world topology and proximity rules remain independent of viewport size.
function detailLayout(list,width,points){
 const cols=Math.max(1,Math.min(4,Math.floor(width/146)));
 const sorted=list.slice().sort((a,b)=>points.get(a.name).y-points.get(b.name).y||points.get(a.name).x-points.get(b.name).x);
 const rows=Math.max(1,Math.ceil(sorted.length/cols)),height=Math.max(130,rows*78+20);
 const out=new Map();
 sorted.forEach((p,i)=>{
  const col=i%cols,row=Math.floor(i/cols),q=points.get(p.name),j=(hashName(p.name)%13)-6;
  const x=(col+.5)*width/cols+j,y=29+row*78+(q.y%12)-6;
  out.set(p.name,{x:100*x/width,y:100*y/height,special:!!SPECIAL[p.name]});
 });
 return {points:out,height,cols};
}
// The navigation graph is not a travel log. Only recorded arrivals are drawn.
function displayRoutes(P){
 const known=new Set((P.visitedPlaces||[]).map(n=>n==="임펠 다운"?"임펠다운":n));
 const normalize=n=>n==="임펠 다운"?"임펠다운":n;
 const confirmedKinds=new Set(["이동","항해","수감","표류 후 도착","여행","귀환"]);
 const seen=new Set(),out=[];
 for(const e of P.worldMap?.route||[]){
  if(!e||!confirmedKinds.has(e.kind))continue;
  const from=normalize(e.from),to=normalize(e.to);
  if(!from||!to||from===to||!known.has(from)||!known.has(to))continue;
  const key=JSON.stringify([from,to].sort());
  if(seen.has(key))continue;
  seen.add(key);out.push({from,to,active:false});
 }
 const v=P.worldMap?.voyage,from=normalize(v?.from),to=normalize(v?.to);
 if(from&&to&&from!==to&&from===normalize(nameOf(P.place))&&known.has(from)&&!P.worldMap?.drift)out.push({from,to,active:true});
 return out;
}
function selfTest(){
 const result=[],ok=(name,v)=>{if(!v)throw new Error(name);result.push(name);};
 const A={name:"A",sea:"이스트 블루"},B={name:"B",sea:"이스트 블루"},C={name:"C",sea:"신세계"};
 const spouse={id:"wife",role:"배우자",aff:"해군",alive:true,home:"A"},crew={id:"crew",role:"동료",aff:"해적",isCrewCompanion:true,alive:true,home:"A"},family={id:"mother",role:"부모",alive:true,home:"A"},same={id:"friend",role:"동료",aff:"해적",isCrewCompanion:true,mapFollow:false,alive:true,home:"A"};
 let P={age:0,place:A,birthPlace:A,sea:A.sea,status:"해적",crew:"테스트단",flags:{crewCompanions:["crew","friend"]},spouseId:"wife",npcs:[spouse,crew,family,same],vessel:{name:"테스트호"}};
 sync(P);ok("출생·정착",state(P).label==="정착 중"&&P.visitedPlaces.length===1);
 ok("일반 동료 자동 동행·배우자 거처 유지",!follows(P,spouse)&&follows(P,crew)&&follows(P,same)&&present(P,same));
 P.age=20;startVoyage(P,B);ok("확정 목적지 항해",state(P).label==="항해 중"&&P.worldMap.voyage.to==="B");
 P.place=B;sync(P);ok("방문·거주지 보존",state(P).label==="방문 중"&&P.worldMap.residence==="A"&&location(P,crew)==="B"&&location(P,same)==="B"&&location(P,spouse)==="A");
 P.place=A;sync(P);ok("재방문 중복 방지",P.visitedPlaces.length===2&&P.worldMap.route.length===3&&P.worldMap.reunionAt==="A");
 crew.isCrewCompanion=false;P.flags.crewCompanions=["friend"];sync(P);ok("동료 탈퇴",!follows(P,crew));
 spouse.alive=false;sync(P);ok("사망 NPC 동행 해제",!follows(P,spouse));
 P.npcs.push({id:"han",role:"배우자",alive:true,dialogueCanonical:true,dialogue:{travel:"stay"},home:"A"});P.spouseId="han";sync(P);
 const han=P.npcs.at(-1);ok("핸콕 잔류",!follows(P,han));han.dialogue.travel="together";sync(P);ok("핸콕 동행",follows(P,han));
 P.flags.impelDown={level:3};P.place={name:"임펠다운"};sync(P);ok("수감·동행 분리",state(P).label==="수감 중"&&!follows(P,han)&&han.home==="A");
 delete P.flags.impelDown;P.place=B;sync(P,{settle:true});ok("정착 갱신",P.worldMap.residence==="B");
 han.dialogueProfile="hancock";ok("핸콕 탈옥 후 위치 안내",!follows(P,han)&&location(P,han)==="A"&&hancockReunionHint(P,han).includes("A"));
 P.place=A;sync(P);ok("핸콕 실제 재회 위치",present(P,han)&&!follows(P,han)&&hancockReunionHint(P,han).includes("돌아온 인연"));
 han.mapFollow=true;sync(P);ok("핸콕 재합류",follows(P,han)&&!hancockReunionHint(P,han));
 P.place=B;sync(P);
 startDrift(P);P.place=C;sync(P);ok("난파",state(P).label==="표류 후 도착");
 P.worldMap.preferred="B";ok("선택지 조건 검증",!requested(P,[C])&&requested(P,[B])===B);
 const saved=JSON.parse(JSON.stringify(P));ok("저장 상태 보존",saved.worldMap.route.length===P.worldMap.route.length&&saved.visitedPlaces.length===P.visitedPlaces.length);
 const old={age:40,place:C,birthPlace:A,visitedPlaces:["A","B"],flags:{},npcs:[{id:"unknown",role:"배우자",alive:true}]};sync(old);
 ok("구버전 미확인 위치·경로 미생성",old.worldMap.residence===null&&location(old,old.npcs[0])===null&&old.worldMap.route.every(e=>e.from===null)&&old.visitedPlaces.length===3);
 ok("좌표 범위",Array.from(layout([A,B,C]).values()).every(x=>x.x>=0&&x.x<=100&&x.y>=0&&x.y<=100));
 const local=Array.from({length:12},(_,i)=>({name:"섬 "+i,sea:A.sea}));const graph=[A,...local,C];const near=nearbyPlaces(A,[...local,C],graph);
 ok("근접 목적지 최대 6곳·같은 해역",near.length===NEAR_LIMIT&&near.every(x=>x.sea===A.sea));
 ok("근접 항로는 화면 크기·후보 순서와 독립",JSON.stringify(near.map(x=>x.name))===JSON.stringify(nearbyPlaces(A,[...local].reverse(),graph).map(x=>x.name)));
 const traveler={age:20,health:90,place:A,birthPlace:C,sea:A.sea,status:"민간인",flags:{},worldMap:{preferred:C.name}};
 const candidates=eligibleMapDestinations(traveler,graph);
 ok("다른 해역 고향 추가·근접 6곳 유지",candidates.length===NEAR_LIMIT+1&&requested(traveler,candidates)===C);
 ok("이동 금지 장소 제외 유지",!eligibleMapDestinations(traveler,graph.filter(x=>x!==C)).some(x=>x===C));
 traveler.flags.impelDown={level:1};ok("수감 중 목적지 지정 제한",eligibleMapDestinations(traveler,graph).length===0);
 const mapFixture={place:C,visitedPlaces:["A","B","C"],worldMap:{route:[{from:null,to:"A",kind:"출생"},{from:"A",to:"B",kind:"이동"},{from:"B",to:"A",kind:"귀환"},{from:"B",to:"C",kind:"항해"},{from:"C",to:"X",kind:"예정"},{from:"C",to:"X",kind:"이동"},{from:"A",to:"C",kind:"출항"}],preferred:"Y"}};
 ok("세 섬 방문 시 실제 이동선 두 개만 표시",JSON.stringify(displayRoutes(mapFixture))===JSON.stringify([{from:"A",to:"B",active:false},{from:"B",to:"C",active:false}]));
 mapFixture.worldMap.voyage={from:"C",to:"X"};
 ok("항해 중에만 미방문 목적지 연결",displayRoutes(mapFixture).length===3&&displayRoutes(mapFixture).at(-1).active&&displayRoutes(mapFixture).at(-1).to==="X");
 mapFixture.worldMap.voyage={from:"B",to:"X"};
 ok("현재 위치와 불일치하는 항해 기록 제외",displayRoutes(mapFixture).length===2);
 ok("방문 목록만으로 경로 추정 금지",displayRoutes({place:C,visitedPlaces:["A","B","C"],worldMap:{route:[]}}).length===0);
 const d=detailLayout(local,300,regionalPoints(graph));ok("모바일 상세 지도 여유 간격",d.cols===2&&d.height>=6*78&&d.points.size===12);
 ok("해역·특수 장소 분리",regionOf({name:"어인섬",sea:A.sea})==="특수 장소"&&regionOf(A)===A.sea);
 return result;
}
const model={isSettled,canSettle,setSettlement,movementChoice,settlementScene,init,sync,initializeNpc,follows,location,present,canFollow,separatedHancock,hancockReunionHint,state,startVoyage,startDrift,requested,layout,regionalPoints,nearbyPlaces,eligibleMapDestinations,hometownRoute,hometownNext,preferredDestination,detailLayout,regionOf,displayRoutes,selfTest,tracked};
if(typeof document==="undefined"){globalThis.WorldMapModel=model;return;}
let labelEntries=[],resizeMap=null,lastLabelZoom=null;
let initializing=false,overlay=null,clockBackup=null,selected=null,routeVisible=true,peopleVisible=true,observer=null,viewport=null,stage=null,pan={x:0,y:0,z:1},activePointers=new Map(),dragged=false,focusReturn=null;
const current=()=>typeof p==="undefined"?null:p;
const api={model,isSettled:()=>isSettled(current()),hancockReunionHint:n=>hancockReunionHint(current(),n),setFollowing:(n,follow)=>{const P=current();if(!P||!n)return;initializeNpc(P,n);n.mapEverCompanion=true;n.mapFollow=!!follow&&canFollow(P,n);if(n.mapFollow)n.home=nameOf(P.place);n.mapLink=signature(P,n);},restore:P=>{if(typeof syncVisitedPlaces==="function"&&!P.worldMap)syncVisitedPlaces();return sync(P);},recordTrip:dest=>{const P=current();if(!P||!dest?.name)return;const w=update(),here=nameOf(P.place);if(!w||!here||here===dest.name)return;w.route.push({from:here,to:dest.name,age:P.age,kind:"여행"},{from:dest.name,to:here,age:P.age,kind:"귀환"});if(globalThis.VisitHistory)globalThis.VisitHistory.record(P,dest);else if(!P.visitedPlaces.includes(dest.name))P.visitedPlaces.push(dest.name);},homeNext:()=>{const P=current();return P?hometownNext(P,travelPlaces(),mapOptions(P)):null;},preferred:candidates=>{const dest=preferredMapDestination();return dest&&Array.isArray(candidates)&&candidates.some(c=>c.name===dest.name)?dest:null;},present:n=>{const P=current();return !!P&&present(P,n);},follows:n=>{const P=current();return !!P&&follows(P,n);},location:n=>{const P=current();return P?location(P,n):null;},settle:()=>sync(current(),{settle:true}),open:openMap};
window.WorldMap=api;
// Reconstructing a saved annual queue must use the same map hooks as live generation.
api.rebuildYear=build=>{const before=initializing;initializing=false;try{return build();}finally{initializing=before;}};
// 저장된 해를 복구할 때 지도에서 끼운 사건과 선택지를 같은 방식으로 다시 만든다.
api.queueReunion=queueReunion;api.decorate=decorateMove;
function update(opts){if(initializing)return null;const P=current();if(P&&typeof syncVisitedPlaces==="function")syncVisitedPlaces();return sync(P,opts);}
function catalog(P){
 const list=[...places];
 if(typeof MARIJOA!=="undefined")list.push(MARIJOA);
 if(typeof RAFTEL!=="undefined")list.push(RAFTEL);
 list.push({name:"임펠다운",sea:"그랜드 라인 전반부"});
 if(P.story&&typeof STORY_ONLY_PLACES!=="undefined")list.push(...Object.values(STORY_ONLY_PLACES));
 for(const x of [P.birthPlace,P.place])if(x?.name)list.push(x);
 for(const name of [...(P.visitedPlaces||[]),P.worldMap?.residence])
  if(name&&!/^(먼 바다|위치 미상|미상)$/.test(name)&&!list.some(x=>x.name===name))list.push({name,sea:"특수 장소"});
 return [...new Map(list.filter(x=>x?.name).map(x=>[x.name,x])).values()];
}
function mapOptions(P){return {special:!birthAllowed(P.place),finished,birthAllowed};}
function eligibleDestinations(){
 const P=current();if(!P)return [];
 return eligibleMapDestinations(P,travelPlaces(),mapOptions(P));
}
function preferredMapDestination(){
 const P=current();return P?preferredDestination(P,travelPlaces(),mapOptions(P)):null;
}
function queueReunion(){
 const P=current(),w=P?.worldMap;
 if(!P||P.story||!w||inPrison(P)||P.job==="노예"||finished||w.voyage||P.flags?.pendingDeath||P.health<=0)return;
 const here=nameOf(P.place);
 // A loaded save or an earlier declined reunion can still recover the spouse at her actual location.
 const han=(P.npcs||[]).find(n=>separatedHancock(P,n)&&location(P,n)===here);
 const hancockRetry=han&&w.hancockReunionAge!==P.age;
 if(w.reunionAt!==here&&!hancockRetry){w.reunionAt=null;return;}
 w.reunionAt=null;
 if(han&&w.hancockReunionAge===P.age&&scenes?.some(s=>s.key?.startsWith("map_reunion_")&&!s.applied&&s.specialPlace===here))return;
 if(han)w.hancockReunionAge=P.age;
 const list=(P.npcs||[]).filter(n=>tracked(n)&&isAlive(n)&&!n.companionManagement?.mode&&!follows(P,n)&&location(P,n)===here&&(!n.dialogueCanonical||n.dialogue?.travel==="together"));
 if(!list.length)return;
 const valid=n=>isAlive(n)&&!follows(P,n)&&location(P,n)===here&&tracked(n);
 const canJoin=n=>valid(n)&&canFollow(P,n)&&n.role!=="전 배우자"&&(window.CompanionManagement?.canMapJoin(n)??true);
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
 const P=current();if(!sc||!Array.isArray(sc.choices))return;
 const key=String(sc.key||"");
 if(key!=="voyage"&&key!=="island_move_offer"&&!/^special_.*_leave$/.test(key))return;
 sc.choices=sc.choices.filter(c=>!c._mapInjected);
 if(sc._mapOriginalBody!==undefined)sc.body=sc._mapOriginalBody;
 for(const c of sc.choices)delete c._mapPreferred;
 const dest=preferredMapDestination();if(!dest)return;
 const hometown=P.worldMap?.preferred===nameOf(P.birthPlace);
 if(hometown){
  sc._mapOriginalBody??=sc.body;
  sc.body=sc._mapOriginalBody+"\n\n귀향 목적지: "+nameOf(P.birthPlace)+(dest.name===nameOf(P.birthPlace)?" · 이번 이동으로 도착":" · 다음 항로: "+dest.name);
 }
 const existing=sc.choices.find(c=>String(c.title||"").startsWith(dest.name)&&/출항|떠난다/.test(c.title));
 if(existing){
  existing._mapPreferred=true;
  if(hometown){sc.choices.splice(sc.choices.indexOf(existing),1);sc.choices.unshift(existing);}
  return;
 }
 // Special-island departures must retain their own validation and transfer choices.
 if(hometown&&/^special_.*_leave$/.test(key))return;
 const origin=nameOf(P.place),valid=()=>nameOf(P.place)===origin&&eligibleDestinations().some(x=>x.name===dest.name)&&(!hometown||preferredMapDestination()?.name===dest.name)&&!CrewPolicy.longRouteLock(dest,!!window.IslandRoutes?.king(P));
 let c;
 if(key==="voyage"){
  if(!P.vessel)return;
  c={title:`${dest.name}(으)로 출항한다`,desc:hometown?"세계지도 지정 · 귀향 항로":"세계지도에서 지정한 가까운 목적지",_mapPreferred:true,run:()=>{if(valid()&&P.vessel&&!CrewPolicy.longRouteLock(dest,!!window.IslandRoutes?.king(P)))voyage(dest);}};
 }else if(key==="island_move_offer"){
  c={title:`${dest.name}으로 떠난다`,desc:"지도 지정 · 이동 비용 5만 베리",_mapPreferred:true,req:{money:50000},run:()=>{if(!valid()||P.money<50000)return;P.flags.islandOfferAge=P.age;P.money-=50000;arrive(dest);P.knowledge+=2;log(`${dest.name}으로 이동함`);}};
 }else{
  c={title:`${dest.name}으로 떠난다`,desc:"지도 지정 · 기존 배편 이용",_mapPreferred:true,run:()=>{if(valid())arrive(dest);}};
 }
 c._mapInjected=true;
 sc.choices.unshift(c);
 // No cached destination text: choice list always reflects the current reservation.
}
const oldBegin=begin;
begin=function(){initializing=true;try{return oldBegin.apply(this,arguments);}finally{initializing=false;update();}};
const oldLoad=loadGame;
loadGame=function(){initializing=true;try{return oldLoad.apply(this,arguments);}finally{initializing=false;const w=update();const resumed=typeof lifeYearReplay!=="undefined"&&lifeYearReplay?.owner===current()&&scenesPending();if(!resumed&&w?.voyage){w.interruptedVoyage=w.voyage;w.voyage=null;}if(w&&!resumed)w.reunionAt=null;}};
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
voyage=function(dest){if((isSettled(current())&&!current()?.story)||globalThis.Marineford?.canEnter(current(),dest)===false)return;if(current()?.vessel)startVoyage(current(),dest);return oldVoyage.apply(this,arguments);};
const oldWreck=shipwreck;
shipwreck=function(){const P=current();if(!P?.vessel)return;startDrift(P);const r=oldWreck.apply(this,arguments);if(P.health<=0&&P.worldMap)P.worldMap.drift=null;update();return r;};
const oldArrive=arrive;
arrive=function(dest){
 if(globalThis.Marineford?.canEnter(current(),dest)===false)return;
 const isMove=String(scenes?.[sceneIndex]?.key)==="island_move_offer";
 const r=oldArrive.apply(this,arguments);
 const w=update({settle:isMove});
 if(w){w.voyage=null;if(w.preferred===nameOf(dest))w.preferred=null;}
 return r;
};
const oldYear=newYear;
newYear=function(){if(overlay)return;const w=update();if(w){w.drift=null;if(w.voyage){w.interruptedVoyage=w.voyage;w.voyage=null;}}return oldYear.apply(this,arguments);};
const oldFocus=focusOptions;
focusOptions=function(){const options=oldFocus.apply(this,arguments);if(!isSettled(current())||current()?.story)return options;const result={...options};delete result["여행 떠나기"];delete result["새로운 섬·경험 탐색"];return result;};
const oldFit=fitScene;
fitScene=function(s){const v=oldFit.apply(this,arguments);return settlementScene(current(),v);};
const oldBuild=buildYearScenes;
buildYearScenes=function(){const v=oldBuild.apply(this,arguments);update();queueReunion();return v;};
const oldShow=showScene;
showScene=function(){update();decorateMove(scenes?.[sceneIndex]);return oldShow.apply(this,arguments);};
const oldFinish=finishScene;
finishScene=function(){if(overlay)return;update();if(current()?.worldMap?.reunionAt||current()?.npcs?.some(n=>separatedHancock(current(),n)))recordYearStep("call",null,{name:"reunion"},queueReunion);return oldFinish.apply(this,arguments);};
const oldSave=saveGame;
saveGame=function(){update();return oldSave.apply(this,arguments);};
const oldContinue=continueLife;
continueLife=function(){if(overlay)return;return oldContinue.apply(this,arguments);};
const oldSpouseNearby=spouseNearby;
spouseNearby=function(n){if(!current()||!n||!Object.prototype.hasOwnProperty.call(n,"mapFollow"))return oldSpouseNearby.apply(this,arguments);return present(current(),n);};
const oldTrim=trimRepeatedChoices;
trimRepeatedChoices=function(choices){const r=oldTrim.apply(this,arguments);if(!r||!choices)return r;for(const c of choices)if((c._mapPreferred||c._romancePriority||c._routePriority)&&!r.some(x=>x.title===c.title))r.unshift(c);return r;};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e;}
function button(text,fn,cls="btn secondary"){const b=el("button",cls,text);b.type="button";b.addEventListener("click",fn);return b;}
function makeSvg(tag,attrs){const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs||{}))e.setAttribute(k,String(v));return e;}
// At 1x, long regional charts use the browser's native vertical scrolling.
function nativeRegionalScroll(){return !!viewport?.classList.contains("regional")&&pan.z===1;}
function clampPan(){
 if(!viewport||!stage)return;
 const native=nativeRegionalScroll(),wasNative=viewport.classList.contains("native-scroll");
 const target=wasNative?viewport.scrollTop:Math.max(0,-pan.y);
 viewport.classList.toggle("native-scroll",native);
 if(native){
  pan.x=0;pan.y=0;
  stage.style.transform="none";
  viewport.scrollTop=target;
 }else{
  if(wasNative)viewport.scrollTop=0;
  const w=viewport.clientWidth,h=viewport.clientHeight,sw=stage.offsetWidth*pan.z,sh=stage.offsetHeight*pan.z;
  pan.x=sw<=w?(w-sw)/2:Math.min(0,Math.max(w-sw,pan.x));
  pan.y=sh<=h?(h-sh)/2:Math.min(0,Math.max(h-sh,pan.y));
  stage.style.transform=`translate(${pan.x}px,${pan.y}px) scale(${pan.z})`;
 }
 stage.style.setProperty("--wm-inverse",String(1/pan.z));
 if(lastLabelZoom!==pan.z){lastLabelZoom=pan.z;positionLabels();}
}
function resetMapView(){
 pan={x:0,y:0,z:1};dragged=false;
 if(viewport)viewport.scrollTop=0;
 clampPan();
}
// Labels use screen-space sizes (inverse zoom), with collision-aware callouts.
// Regional cells have enough room at 1x; world labels are prioritized by occupancy.
function positionLabels(){
 if(!stage||!labelEntries.length)return;
 const W=stage.offsetWidth*pan.z,H=stage.offsetHeight*pan.z;
 if(!W||!H)return;
 const boxes=[],collides=(a,b)=>a.l<b.r+3&&a.r>b.l-3&&a.t<b.b+3&&a.b>b.t-3;
 for(const e of labelEntries){if(e.marker){const x=e.c.x*W/100,y=e.c.y*H/100;boxes.push({l:x-13,r:x+13,t:y-13,b:y+13});}}
 for(const e of labelEntries.filter(x=>x.label).sort((a,b)=>b.priority-a.priority)){
  const lab=e.label,x=e.c.x*W/100,y=e.c.y*H/100,lw=lab.offsetWidth||Math.min(136,e.name.length*12+10),lh=lab.offsetHeight||20;
  const positions=[[0,15], [0,-lh-15],[lw/2+15,-lh/2],[-lw/2-15,-lh/2],[0,35],[0,-lh-35],[lw/2+18,16],[-lw/2-18,16]];
  let pick=null;
  for(const [dx,dy] of positions){
   const l=Math.max(2,Math.min(W-lw-2,x+dx-lw/2)),t=Math.max(2,Math.min(H-lh-2,y+dy));
   const q={l,t,r:l+lw,b:t+lh};if(!boxes.some(b=>collides(q,b))){pick=q;break;}
  }
  // If crowded at overview scale, the region list still shows every occupied place.
  lab.style.visibility=pick?"visible":"hidden";
  if(pick){boxes.push(pick);lab.style.left=100*(pick.l+lw/2)/W+"%";lab.style.top=100*pick.t/H+"%";}
 }
}
function zoom(z,x,y){
 if(!viewport)return;
 const old=pan.z,next=Math.min(5,Math.max(1,z));
 if(next===old)return;
 if(nativeRegionalScroll())pan.y=-viewport.scrollTop;
 pan.z=next;
 pan.x=x-(x-pan.x)*pan.z/old;pan.y=y-(y-pan.y)*pan.z/old;clampPan();
}
function installGestures(v){
 const point=e=>({x:e.clientX-v.getBoundingClientRect().left,y:e.clientY-v.getBoundingClientRect().top});
 v.addEventListener("wheel",e=>{if(nativeRegionalScroll()&&!e.ctrlKey)return;e.preventDefault();const q=point(e);zoom(pan.z*Math.exp(-e.deltaY*.002),q.x,q.y);},{passive:false});
 v.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;if(!activePointers.size)dragged=false;if(nativeRegionalScroll())return;activePointers.set(e.pointerId,point(e));});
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
 document.removeEventListener("keydown",onKey,true);if(resizeMap)window.removeEventListener("resize",resizeMap);resizeMap=null;labelEntries=[];resumeTime();focusReturn?.focus?.();focusReturn=null;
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
 let region=null;
 selected=nameOf(P.place);routeVisible=true;peopleVisible=true;pan={x:0,y:0,z:1};focusReturn=document.activeElement;stopTime();
 overlay=el("div","wm-overlay");overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","세계지도");
 const panel=el("section","panel wm-panel");
 const head=el("div","wm-head"),heading=el("h2",null,"세계지도");head.append(heading,button("닫기",closeMap));panel.append(head);
 const summary=el("div","wm-summary");panel.append(summary);
 const nav=el("nav","wm-region-nav");nav.setAttribute("aria-label","해역 선택");panel.append(nav);
 const tools=el("div","wm-tools");
 tools.append(button("−",()=>zoom(pan.z/1.3,viewport.clientWidth/2,viewport.clientHeight/2)),button("+",()=>zoom(pan.z*1.3,viewport.clientWidth/2,viewport.clientHeight/2)),button("배율 초기화",resetMapView));
 const toggle=(label,checked,fn)=>{const l=el("label","wm-toggle"),i=el("input");i.type="checkbox";i.checked=checked;i.addEventListener("change",()=>fn(i.checked));l.append(i,document.createTextNode(label));return l;};
 tools.append(toggle("이동 경로",true,v=>{routeVisible=v;drawMap();}),toggle("인물 위치",true,v=>{peopleVisible=v;refreshNav();drawMap();}));panel.append(tools);
 const legend=el("div","wm-legend");for(const [c,t] of [["player","현재 위치"],["family","가족"],["crew","동료"],["visited","방문"],["unknown","미방문"]]){const v=el("span");v.append(el("i","wm-dot "+c),document.createTextNode(t));legend.append(v);}legend.append(el("span",null,"⌂ 거주지 · ⚑ 출생지 · ⛵ 항해"));panel.append(legend);
 viewport=el("div","wm-viewport");viewport.setAttribute("aria-label","지도 확대 및 이동 · 상세 지도 세로 스크롤");viewport.tabIndex=0;stage=el("div","wm-stage");viewport.append(stage);panel.append(viewport);installGestures(viewport);
 const hint=el("p","wm-note");panel.append(hint);
 const detail=el("section","wm-detail");panel.append(detail);
 const history=el("details","wm-history");history.append(el("summary",null,"평생 이동 기록"));const historyList=el("ol");history.append(historyList);panel.append(history);
 const peopleTitle=el("h3",null,"가족 및 동료");panel.append(peopleTitle);const people=el("div","wm-people");panel.append(people);
 overlay.append(panel);document.body.append(overlay);overlay.addEventListener("click",e=>{if(e.target===overlay)closeMap();});
 document.addEventListener("keydown",onKey,true);
 const all=catalog(P),byName=new Map(all.map(x=>[x.name,x])),w=P.worldMap;
 // An actual illustration is only used if local asset and calibrated percent points are configured.
 const art=window.WorldMapArtwork,artReady=!!art&&typeof art.src==="string"&&!!art.points&&all.every(x=>{const q=art.points[x.name];return Array.isArray(q)&&q.length===2&&q.every(v=>Number.isFinite(v)&&v>=0&&v<=100);});
 const worldCoords=artReady?new Map(all.map(x=>[x.name,{x:art.points[x.name][0],y:art.points[x.name][1],special:!!SPECIAL[x.name]}])):layout(all);
 const points=regionalPoints(all);
 let coords=worldCoords;
 hint.textContent=artReady?"해역을 선택하면 상세 지도가 열립니다.":"해역을 누르면 상세 지도가 열립니다. 이동선은 실제 이동 기록만 표시합니다.";
 const here=nameOf(P.place),birth=nameOf(P.birthPlace),known=new Set(P.visitedPlaces||[]),npcs=(P.npcs||[]).filter(tracked);
 const counts=new Map();
 for(const n of npcs){if(!isAlive(n)||(w.voyage&&follows(P,n)))continue;const loc=location(P,n);if(!loc)continue;const list=counts.get(loc)||[];list.push(n);counts.set(loc,list);}
 const worldNames=new Set([...places.map(x=>x.name),"성지 마리조아","라프텔","임펠다운"].filter(x=>x!=="임펠 다운"));
 const total=worldNames.size,visited=[...worldNames].filter(x=>known.has(x)||x==="임펠다운"&&known.has("임펠 다운")).length;
 const han=npcs.find(n=>separatedHancock(P,n));
 if(han)summary.append(el("div","small",hancockReunionHint(P,han)));
 const routeApi=window.IslandRoutes;
 if(routeApi?.applies(P)&&(!routeApi.king(P)||routeApi.isExpanded(P.place))){const next=eligibleDestinations();if(next.length)summary.append(el("div","small","인접 항로 · "+next.map(x=>x.name).join(" / ")));}
 const st=state(P);summary.append(el("strong",null,`${finished?"사망 · ":""}${st.label}`),el("div",null,st.detail),el("div","small",`출생지 ${birth||"미상"} · 거주지 ${w.residence||"기록 없음"} · 방문 ${visited}/${total}곳 (${total?Math.round(visited/total*100):0}%)`));
 const skyAction=!finished&&window.IslandActions?.entries(P)?.find(a=>a.id==="sky");
 if(skyAction){
  summary.append(el("div","small",window.IslandActions.skySummary(P)),button(skyAction.label,()=>{closeMap();window.IslandActions?.open("sky");},"btn secondary"));
 }
 const settleInfo=el("div","small",isSettled(P)?"정착 설정 ON · 섬 이동 사건 차단":"정착 설정 OFF · 일반 섬 이동 가능");
 const settleButton=button(isSettled(P)?"섬 정착 해제하기":"섬에 정착하기",()=>{
  const enabled=!isSettled(P);
  if(!setSettlement(P,enabled,finished))return;
  saveGame(false);
  closeMap();
  if(typeof updateFocusUI==="function")updateFocusUI();
  // Revalidate a choice already displayed before opening the map. Do not repeat its effects or archive.
  if(enabled&&awaiting&&!P.story&&scenes?.[sceneIndex]&&document.getElementById("phase")?.textContent==="올해의 사건"){
   const x=scenes[sceneIndex],next=settlementScene(P,x);
   if(!next){awaiting=false;scenes.splice(sceneIndex,1);showScene();}
   else if(next!==x){scenes[sceneIndex]=next;setEvent(document.getElementById("eventTitle").textContent,document.getElementById("scene").textContent,next.choices,"올해의 사건",false,null,next.fruitAvatar||null);showArtFor(next);}
  }
 });
 settleButton.disabled=finished||(!isSettled(P)&&!canSettle(P,finished));
 summary.append(settleInfo,settleButton);
 if(settleButton.disabled&&!finished)summary.append(el("div","small",globalThis.CompanionDream?.member(P)?"밀짚모자 일당과 동행 중에는 개인적으로 정착할 수 없습니다.":here==="리버스 마운틴"?"리버스 마운틴은 환승 지점이라 정착할 수 없습니다.":"항해·수감·스토리 모드 중에는 정착할 수 없습니다."));
 if(w.voyage){summary.append(el("div","small",`동행: ${npcs.filter(n=>follows(P,n)).map(n=>n.name).join(", ")||"없음"}`));}
 const homeControls=el("div","wm-home-controls");summary.append(homeControls);
 function homeRouteNow(){return hometownRoute(P,travelPlaces(),mapOptions(P));}
 function selectDestination(name){
  if(globalThis.Marineford?.canEnter(P,name)===false)return;
  w.preferred=name;saveGame(false);refreshHomeControls();showDetail();drawMap();
 }
 function refreshHomeControls(){
  homeControls.replaceChildren();
  const path=homeRouteNow(),active=!!birth&&w.preferred===birth;
  if(path.length){
   if(active)homeControls.append(el("div","small","귀향 목적지: "+birth+" · 다음 항로: "+path[0].name+(path.length>1?" · 남은 이동 "+path.length+"회":"")));
   homeControls.append(button(active?"고향 가기 취소":"고향 가기 · "+birth,()=>{
    if(active){selectDestination(null);return;}
    const route=homeRouteNow();if(!route.length)return;
    selectDestination(birth);switchRegion(regionOf(route.at(-1)),birth);
   },"btn secondary"));
  }else if(active){
   homeControls.append(el("div","small","현재 귀향 항로를 이용할 수 없습니다."),button("고향 가기 취소",()=>selectDestination(null),"btn secondary"));
  }
 }
 refreshHomeControls();
 if(P.vessel)summary.append(el("div","small",`선박 ${P.vessel.name||P.vessel.type||"미상"} · 선체 ${P.vessel.hull??"?"}/${P.vessel.maxHull??"?"}`));
 if(w.interruptedVoyage&&!w.voyage)summary.append(el("div","small","저장 당시 항해는 기존 저장 방식에 따라 중단되었습니다. 다음 항해 사건에서 다시 출항할 수 있습니다."));
 if(w.partial)historyList.append(el("li",null,"구버전 저장: 확인된 위치만 표시하며 과거 경로는 추정하지 않습니다."));
 for(const e of w.route||[])historyList.append(el("li",null,`${e.age}턴 · ${e.from?e.from+" → ":""}${e.to} · ${e.kind}`));
 function showDetail(){
  detail.replaceChildren();const loc=byName.get(selected);if(!loc)return;
  detail.append(el("h3",null,loc.name),el("div","small",`${loc.sea||"해역 미상"} · ${known.has(loc.name)?"방문 완료":"미방문"}${SPECIAL[loc.name]?" · "+SPECIAL[loc.name]:""}`));
  const islandChange=window.IslandActions?.describe(P,loc.name);if(islandChange)detail.append(el("p","wm-note",islandChange));
  if(loc.name===here&&!finished&&!window.IslandActions?.isOpen()){
   const royal=window.IslandActions?.royalLand(P);
   if(royal)detail.append(el("h4",null,royal),el("p","wm-note",window.IslandActions.royalSummary(P)));
   for(const action of (window.IslandActions?.entries(P)||[]).filter(a=>a.id!=="sky")){
    detail.append(button(action.label,()=>{closeMap();window.IslandActions?.open(action.id);}));
   }
  }
  const group=counts.get(loc.name)||[];
  detail.append(el("p",null,group.length?group.map(n=>`${n.name} (${n.role}, ${follows(P,n)?"동행":"별도 활동"})`).join(" · "):"현재 위치가 확인된 가족·동료 없음"));
  const homePath=loc.name===birth?homeRouteNow():[];
  if(w.preferred===loc.name)detail.append(el("p","wm-note",homePath.length?"귀향 목적지로 지정됨 · 다음 항로: "+homePath[0].name:eligibleDestinations().some(x=>x.name===loc.name)?"다음 이동 사건의 우선 목적지로 지정됨":"기존 지정이 현재 이동 가능한 항로 범위를 벗어났습니다."));
  if(!region)detail.append(button("이 해역 자세히 보기",()=>switchRegion(regionOf(loc),loc.name)));
  if(homePath.length||eligibleDestinations().some(x=>x.name===loc.name)){
   detail.append(button(w.preferred===loc.name?"목적지 지정 취소":homePath.length?"고향 가기":"다음 섬 이동 목적지로 지정",()=>selectDestination(w.preferred===loc.name?null:loc.name)));
  }else if(loc.name!==here&&!finished)detail.append(el("div","small",isSettled(P)?"정착을 해제하면 목적지를 지정할 수 있습니다.":"현재 연결된 항로의 목적지를 지정할 수 있습니다."));
 }
 function switchRegion(next,place=null){
  region=next;pan={x:0,y:0,z:1};dragged=false;activePointers.clear();viewport.scrollTop=0;
  if(place)selected=place;
  else if(region&&regionOf(byName.get(selected))!==region){selected=all.find(x=>regionOf(x)===region&&x.name===here)?.name||all.find(x=>regionOf(x)===region)?.name||null;}
  heading.textContent=region||"세계지도";
  refreshNav();drawMap();showDetail();
  if(place&&nativeRegionalScroll()){const c=coords.get(place);if(c)viewport.scrollTop=Math.max(0,c.y*stage.offsetHeight/100-viewport.clientHeight/2);}
 }
 function refreshNav(){
  nav.replaceChildren();
  const back=button(region?"← 세계지도":"세계지도",()=>switchRegion(null),"wm-region-tab");back.setAttribute("aria-pressed",String(!region));nav.append(back);
  for(const reg of regions){
   const locations=all.filter(x=>regionOf(x)===reg.sea);if(!locations.length)continue;
   const occupied=locations.filter(x=>x.name===here||peopleVisible&&counts.has(x.name));
   const b=button(reg.sea+(occupied.length?" · "+occupied.length:""),()=>switchRegion(reg.sea),"wm-region-tab");
   b.setAttribute("aria-pressed",String(region===reg.sea));nav.append(b);
  }
 }
 const occupiedList=el("div","wm-occupied");panel.insertBefore(occupiedList,detail);
 function drawMap(){
  const previousScroll=viewport.classList.contains("native-scroll")?viewport.scrollTop:0;
   stage.replaceChildren();labelEntries=[];lastLabelZoom=null;
  const shown=region?all.filter(x=>regionOf(x)===region):all;
  const width=Math.max(160,viewport.clientWidth||320);
  viewport.classList.toggle("regional",!!region);stage.classList.toggle("regional",!!region);
  if(region){
   const d=detailLayout(shown,width,points);coords=d.points;
   // A detailed map fills the available screen; native scroll exposes all rows at 1x.
   const h=d.height;
   stage.style.height=h+"px";
   viewport.style.height=Math.min(h,Math.max(260,Math.min(540,window.innerHeight*.62||420)))+"px";
  }else{
   coords=worldCoords;viewport.style.height="";stage.style.height="100%";
  }
  if(artReady&&!region){const img=el("img","wm-art");img.src=art.src;img.alt="세계지도";img.draggable=false;stage.append(img);}
  else if(!region){
   for(const reg of regions){
    if(!all.some(x=>regionOf(x)===reg.sea))continue;
    const b=button(reg.sea,()=>{if(!dragged)switchRegion(reg.sea);},"wm-region");
    b.style.left=reg.x+"%";b.style.top=reg.y+"%";b.style.width=reg.w+"%";b.style.height=reg.h+"%";stage.append(b);
   }
   const red=el("div","wm-redline","RED LINE");stage.append(red);
  }else{
   const compass=el("span","wm-compass","✧ N");stage.append(compass);
  }
  const svg=makeSvg("svg",{viewBox:"0 0 100 100",preserveAspectRatio:"none","aria-hidden":"true",class:"wm-lines"});
  if(routeVisible)for(const e of displayRoutes(P)){
   const x=coords.get(e.from),y=coords.get(e.to);if(!x||!y)continue;
   svg.append(makeSvg("line",{x1:x.x,y1:x.y,x2:y.x,y2:y.y,class:e.active?"wm-active-route":"wm-past-route","vector-effect":"non-scaling-stroke"}));
  }
  stage.append(svg);
  const near=new Set(eligibleDestinations().map(x=>x.name));
  const occupied=shown.filter(x=>x.name===here||peopleVisible&&counts.has(x.name));
  for(const loc of shown){
   const c=coords.get(loc.name);if(!c)continue;
   const group=peopleVisible?counts.get(loc.name)||[]:[],family=group.some(n=>FAMILY.has(n.role)),crew=group.some(n=>!FAMILY.has(n.role)||n.isCrewCompanion);
   const isHere=loc.name===here,emphasis=isHere||group.length>0;
   const flags=(loc.name===w.residence?"⌂":"")+(loc.name===birth?"⚑":"");
   const pin=el("div","wm-island-anchor");pin.style.left=c.x+"%";pin.style.top=c.y+"%";stage.append(pin);
   const island=el("span","wm-island "+(known.has(loc.name)?"visited":"unknown"));const h=hashName(loc.name);
   island.style.setProperty("--shape",["43% 57% 66% 34% / 59% 38% 62% 41%","63% 37% 46% 54% / 43% 69% 31% 57%","36% 64% 55% 45% / 61% 44% 56% 39%","51% 49% 31% 69% / 38% 62% 38% 62%"][h%4]);
   island.style.setProperty("--tilt",((h%51)-25)+"deg");pin.append(island);
   if(!region&&!emphasis&&!known.has(loc.name)){pin.classList.add("quiet");if(flags){const small=el("span","wm-quiet-flag",flags);pin.append(small);}continue;}
   const m=button(emphasis?((flags||"")+(group.length?String(group.length):"")||"●"):(flags||""),
     ()=>{if(dragged)return;selected=loc.name;showDetail();drawMap();},
     emphasis?"wm-marker":"wm-island-hit");
   m.dataset.place=loc.name;m.title=loc.name+(group.length?" · "+group.length+"명":"");m.setAttribute("aria-label",m.title);m.setAttribute("aria-pressed",String(loc.name===selected));
   if(emphasis){m.classList.add(isHere?"player":family?"family":"crew");if(family&&crew&&!isHere)m.classList.add("mixed");}
   if(c.special)m.classList.add("special");if(loc.name===selected)m.classList.add("selected");if(w.preferred===loc.name)m.classList.add("preferred");if(region&&near.has(loc.name))m.classList.add("near");
   pin.append(m);
   const label=button(loc.name,()=>{if(!dragged){selected=loc.name;showDetail();drawMap();}},"wm-marker-label");
   label.dataset.place=loc.name;label.style.left=c.x+"%";label.style.top=c.y+"%";label.tabIndex=-1;label.title=loc.name;
   if(emphasis)label.classList.add("important");
   stage.append(label);labelEntries.push({label,c,name:loc.name,marker:emphasis||!!region||known.has(loc.name),priority:isHere?10:emphasis?5:known.has(loc.name)?2:0});
  }
  if(w.voyage){const a=coords.get(w.voyage.from),b=coords.get(w.voyage.to);if(a||b){const from=a||b,ship=el("span","wm-ship","⛵ "+npcs.filter(n=>follows(P,n)).length+"명");ship.title="항해 중 · 실제 해상 좌표 미기록";ship.style.left=(a&&b?(a.x+b.x)/2:from.x)+"%";ship.style.top=(a&&b?(a.y+b.y)/2:from.y)+"%";stage.append(ship);}}
  occupiedList.replaceChildren();
  // All occupied names stay visible even if overview callouts cannot fit at 1x.
  for(const loc of occupied){
   const g=peopleVisible?counts.get(loc.name)||[]:[],text=(loc.name===here?"● ":"")+loc.name+(g.length?" · "+g.length+"명":"");
   occupiedList.append(button(text,()=>{if(region){selected=loc.name;showDetail();drawMap();}else switchRegion(regionOf(loc),loc.name);},"wm-occupied-chip"));
  }
  if(region&&near.size&&shown.some(x=>near.has(x.name)))hint.textContent="지도 안을 위아래로 스크롤하세요. 실선: 실제 이동 · 금색 점선: 항해 중 · 금색 테두리: 이동 가능 목적지.";
  else hint.textContent=region?"지도 안을 위아래로 스크롤하세요. 섬을 누르면 위치와 인물 정보를 확인할 수 있습니다.":"해역을 눌러 상세 지도로 이동하세요. 실선: 실제 이동 · 금색 점선: 항해 중.";
  clampPan();
  if(nativeRegionalScroll())viewport.scrollTop=previousScroll;
 }
 refreshNav();
 resizeMap=()=>{if(!overlay)return;drawMap();};window.addEventListener("resize",resizeMap);
 observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const n=npcs.find(x=>String(x.id)===e.target.dataset.npc);if(n)paintPortrait(e.target,n);observer?.unobserve(e.target);}}, {root:panel,rootMargin:"100px"}):null;
 for(const n of npcs.slice().sort((a,b)=>Number(isAlive(b))-Number(isAlive(a))||Number(follows(P,b))-Number(follows(P,a)))){
  const row=el("article","wm-person"),pic=el("div","wm-portrait",n.name?.slice(0,1)||"?");pic.dataset.npc=n.id||"";row.append(pic);
  const info=el("div");const loc=location(P,n),alive=isAlive(n),atSea=!!w.voyage&&follows(P,n);
  info.append(el("strong",null,`${n.name||"이름 미상"} · ${n.title||n.role||"관계 미상"}`),el("div","small",`${Number.isFinite(n.age)?n.age+"세":"나이 미상"} · ${affiliation(n)}`),el("div","small",`${alive?(follows(P,n)?"동행 중":loc===here?"같은 장소 · 비동행":"비동행"):"사망"} · ${alive?(atSea?`항해 중 · ${w.voyage.from} → ${w.voyage.to||"목적지 미정"}`:loc||"위치 미상"):(loc?"마지막 확인 위치 "+loc:"마지막 위치 미상")}`));
  if(!atSea&&loc&&byName.has(loc))info.append(button("지도에서 보기",()=>{switchRegion(regionOf(byName.get(loc)),loc);viewport.scrollIntoView({block:"nearest"});},"wm-link"));
  row.append(info);people.append(row);if(observer)observer.observe(pic);else paintPortrait(pic,n);
 }
 if(!npcs.length)people.append(el("p","small","기록된 가족 및 동료가 없습니다."));
 drawMap();showDetail();head.querySelector("button").focus();
}
})();
