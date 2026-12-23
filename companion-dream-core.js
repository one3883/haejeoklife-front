/* 다른 누군가의 꿈 — 해적단 공통 엔진. 캐릭터/원작 항로/전용 사건은 프로필에 둔다. */
(function(root,factory){const value=factory();if(typeof module!=="undefined"&&module.exports)module.exports=value;else root.CompanionDreamCore=value;})(globalThis,function(){
"use strict";
const ID="someone_else",rawState=P=>P?.flags?.companionDream||null;
const news=(P,id)=>P.canonSeen?.[id]!==undefined;
// 받침에 맞는 조사(ㄹ 받침은 "로")
const tail=w=>{const c=String(w).slice(-1).charCodeAt(0)-0xac00;return c>=0&&c<11172?c%28:0;};
const ro=w=>w+(tail(w)&&tail(w)!==8?"으로":"로"),wa=w=>w+(tail(w)?"과":"와"),eul=w=>w+(tail(w)?"을":"를"),eun=w=>w+(tail(w)?"은":"는"),iga=w=>w+(tail(w)?"이":"가");
const clip=n=>Math.max(0,Math.min(100,n));
const active=P=>!P?.story&&!P?.flags?.storyMode&&P?.dream?.id===ID&&P.dream.status==="진행";
const baseEligible=P=>!!P&&!P.story&&!P.flags?.storyMode&&!P.flags?.tokiFuture&&!P.flags?.storyFinale?.completed;
const baseLiving=P=>baseEligible(P)&&P.alive!==false&&P.health>0&&P.age>=16&&!P.flags?.pendingDeath&&!P.flags?.impelDown&&!/노예|수감/.test(P.job||"")&&!["천룡인","천룡인 소유 노예","사이퍼 폴","해군","혁명군"].includes(P.status);
// Guide text describes existing gates only; selecting the dream does not change eligibility.
const commonWarnings=[
 "합류 불가: 독립 선장·사황·칠무해·사황 산하·해군·혁명군·사이퍼 폴·천룡인.",
 "합류 조건: 인간 기준 16세 이상, 자유 신분(노예·수감 아님), 항해 종료, 정착 해제.",
 "미래 이동 금지. 탈퇴·은퇴 시 재가입 전까지 진행 중단."
];
const independent=P=>!!(P.flags?.ownCrew||P.flags?.emperor||P.flags?.warlord||P.flags?.yonkoUnder||P.rankTitle==="선장");
const settled=P=>P.place?.name!=="리버스 마운틴"&&!!P.worldMap?.settlementLocked;
function commonMissing(P,joining){
 const missing=[];
 if(P.story||P.flags?.storyMode||P.flags?.storyFinale?.completed)missing.push("일반 모드에서 진행");
 if(P.flags?.tokiFuture)missing.push("원래 시대에서 진행 (미래에서는 진행 불가)");
 if(P.alive===false||!(P.health>0)||P.flags?.pendingDeath)missing.push("생존 및 건강 회복");
 if(P.age<16)missing.push("인간 기준 16세 이상");
 if(P.flags?.impelDown||/노예|수감/.test(P.job||"")||P.status==="천룡인 소유 노예")missing.push("노예·수감 상태에서 벗어나기");
 if(["천룡인","사이퍼 폴","해군","혁명군"].includes(P.status))missing.push(P.status+" 신분을 벗어나기");
 if(P.worldMap?.voyage)missing.push("현재 항해를 마치기");
 if(joining){
  if(independent(P))missing.push("독립 선장·사황·칠무해·사황 산하 신분 정리");
  if(settled(P))missing.push("세계지도에서 섬 정착 해제");
 }
 return missing;
}
const commonBlocked=/^(?:darkdark_|nidhogg_|battle_nidhogg_|sroute_|pika_mission$|fruit_crew$|직업을 바꿀 기회$|ship_offer$|ship_upgrade_|ship_job_|voyage$|island_move_offer$|job_(?:formcrew|recruit|raid|treasure|crewwar|alliance|occupy|yonko)$|occupy_ret$|alliance_betray$|island_opportunity_raid$|warlord_offer$|warlord_law_battle$|expo_(?:invite|meet|act)$|revo_recruit$|world_control_|child_adult_crew_|companion_offer_|hz_|arrive_|isle_)/;
function define(profileId,build,{legacy=false}={}){
 const state=P=>{const s=rawState(P);return s&&(s.routeId===profileId||legacy&&!s.routeId)?s:null;};
 const member=P=>!!(state(P)?.joined&&P.status==="해적"&&P.crew===C.crew&&!P.flags.ownCrew);
 const done=P=>state(P)?.completed===true;
 const living=P=>baseLiving(P)&&(C.living?.(P)??true);
 const eligible=P=>baseEligible(P)&&(C.eligible?.(P)??true);
 const separated=P=>member(P)&&!!C.separated?.(P);
 const supportReady=P=>member(P)&&living(P)&&!separated(P);
 const C=build({state,news,clip,member,done,living,eligible,separated,supportReady});
 const readyWorld=P=>C.readyWorld(P),port=P=>C.port(P),ship=P=>C.ship(P);
 const progress=P=>done(P)?1:Math.min(.95,Math.max(0,Number(state(P)?.step)||0)/C.totalSteps);
 function routeMissing(P){
  const missing=C.livingIssues?.(P)||((C.living?.(P)??true)?[]:[C.livingHint||"선장 생존 및 전용 합류 조건"]);
  return readyWorld(P)?[...missing]:[...missing,C.worldHint?.(P)||"해적단의 출항 소식"];
 }
 function routeGuide(P,showStatus=false){
  return {crew:C.crew,warnings:C.warnings||[],requirements:C.requirements||[],...(showStatus?{missing:routeMissing(P)}:{})};
 }
 function guidance(P){
  const s=state(P),step=Number(s?.step)||0,joined=member(P);
  const missing=[...commonMissing(P,!joined),...routeMissing(P)];
  const info={warnings:commonWarnings,routeGuides:[routeGuide(P)]};
  if(separated(P))missing.push(C.separationHint||"흩어진 일당의 수련 및 재집결");
  if(P.age<(s?.nextAge||0))missing.push("다음 사건까지 "+(s.nextAge-P.age)+"년");
  if(!joined){
   const blocked=missing.length>0;
   missing.push(C.crew+" 직접 가입");
   return {...info,missing,next:blocked?"합류 조건을 먼저 충족하세요.":C.joinHint?.(P)||port(P)+"에서 "+C.crew+"의 동료가 되세요. 전용 합류 사건에서 항해할 수 있습니다."};
  }
  if(C.gates[step]&&!news(P,C.gates[step]))missing.push((C.newsNames?.[C.gates[step]]||C.gates[step])+" 세계의 소식");
  missing.push(...(C.stepMissing?.(P,s,step)||[]));
  return {...info,missing,next:(C.names[step]||"꿈 달성")+" · "+(C.guidanceStatus?.(s)||"선장의 신뢰 "+s.trust+"/100")};
 }
 function roster(P){
  if(!member(P))return [];
  const apart=separated(P);
  return C.crewDefs.filter(([id,name,job,age,power,gate])=>(!gate||news(P,gate)||C.rosterGate?.(P,id))&&P.flags?.canonLife?.id!==id&&!P.flags?.[id+"Dead"]&&!(P.npcs||[]).some(n=>n.alive===false&&(n.canonId===id||n.dialogueProfile===id||n.name===name))).map(([id,name,job,age,power])=>({id:profileId+"_crew_"+id,canonId:id,canonCrewFixed:true,name,job,role:"동료",aff:"해적",partyName:C.crew,age:age-(C.ageOffset?.(P)||0),power,rel:state(P)?.trust||25,alive:true,mapFollow:!apart,storyAway:apart,home:apart?null:P.place?.name}));
 }
 function sceneAllowed(P,key){return !member(P)||!(commonBlocked.test(String(key))||C.blockedScenes?.test(String(key)));}
 function isCrewFoe(P,foe){return member(P)&&!!C.isCrewFoe(P,foe);}
 function createAdapter(A){
  const P=()=>A.player();
  const selected=p=>!rawState(p)||!!state(p);
  const canJoin=p=>selected(p)&&living(p)&&active(p)&&readyWorld(p)&&!done(p)&&!member(p)&&!independent(p)&&!p.worldMap?.voyage&&!A.blockedTravel?.()&&p.age>=(state(p)?.nextAge||0);
  const ready=p=>living(p)&&active(p)&&member(p)&&readyWorld(p)&&!done(p)&&p.age>=(state(p).nextAge||0)&&!p.worldMap?.voyage;
  const canStep=(p,step)=>ready(p)&&state(p).step===step&&(!C.gates[step]||news(p,C.gates[step]));
  const guarded=(valid,fn)=>()=>{const p=P();if(valid(p))return fn(p);};
  const ensure=p=>{const s=state(p)||{routeId:profileId,step:0,trust:0,stones:[]};p.flags.companionDream=s;s.routeId=profileId;return s;};
  const delay=p=>{ensure(p).nextAge=p.age+1;};
  const reward=(p,trust,combat=0,knowledge=0)=>{const s=state(p);s.trust=clip(s.trust+trust);p.combat=clip((p.combat||0)+combat);p.knowledge=clip((p.knowledge||0)+knowledge);p.happiness=clip((p.happiness||0)+3);};
  const advance=(p,step,trust,stone)=>{const s=state(p);if(s.step!==step)return false;if(stone&&!s.stones.includes(stone))s.stones.push(stone);reward(p,trust);s.step=step+1;s.nextAge=p.age+1;A.log(C.names[step]+" 완료");if(s.trust>=(C.officerTrust??65)){p.rankTitle="간부";p.rankLevel=Math.max(p.rankLevel||0,Math.min(3,A.captainRank()-1));}return true;};
  const complete=(p,title=C.ending)=>{const s=state(p);if(!s||s.completed)return false;s.completed=true;A.achievement(title);return true;};
  const choice=(title,desc,run)=>({title,desc,run});
  function joinScene(p){
   const dest=port(p),valid=q=>canJoin(q)&&port(q)===dest;
   if(!valid(p))return null;
   const at=p.place?.name===dest,j=C.joinScene(p,dest,at);
   return {key:"companion_dream_join",essential:true,tags:j.tags,sdId:j.sdId,title:j.title,body:j.body+(C.selectionHint?"\n\n합류 전 확인: "+C.selectionHint:""),callbackValid:()=>valid(P()),choices:[
    choice(j.accept,j.desc||"현재 소속에서 떠나 "+C.crew+"의 선원이 된다. 개인 선장으로 승진하지 않는다.",guarded(valid,q=>{
     if(q.place?.name!==dest&&!A.arrive(dest))return;
     if(!A.join(ship(q),C.crew,profileId))return;
     const s=ensure(q);s.joined=true;s.step=Math.max(1,s.step||0);s.trust=Math.max(C.initialTrust??25,s.trust||0);s.stones=Array.isArray(s.stones)?s.stones:[];s.nextAge=q.age+1;
     s.routePort=dest;s.routePhase=C.phase(q);s.nextTravelAge=q.age+1;s.separated=false;A.ensureShip?.(ship(q));C.onJoin?.(q,A);A.log(j.log||C.crew+"의 동료가 됨");A.achievement(j.achievement||C.crew+"의 동료");
    })),choice(j.decline||"이번에는 떠나지 않는다","다음 해에 다시 기회를 찾는다",guarded(valid,delay))]};
  }
  function syncWorld({annual=false}={}){
   const p=P();
   // 엔딩에서 라프텔에 닿은 일당은 해가 바뀌면 배를 돌려 나온다(선원은 혼자 섬을 떠날 수 없다).
   if(annual&&member(p)&&living(p)&&done(p)&&p.place?.name==="라프텔"&&!p.worldMap?.voyage){
    const home=port(p);if(!A.arrive(home))return false;
    state(p).routePort=home;A.ensureShip?.(ship(p));A.log(wa(C.crew)+" 라프텔을 떠나 "+ro(home)+" 돌아옴");return true;
   }
   if(!member(p)||!living(p)||done(p))return false;
   const s=ensure(p),joinedNow=C.onYear?.(p);
   if(joinedNow)A.log(joinedNow);
   if(separated(p)){
    if(!s.separated){
     const candidates=C.trainingPlaces||[],available=candidates.filter(n=>!A.hasPlace||A.hasPlace(n));
     const dest=available.length?available[Math.abs(Math.floor(p.age))%available.length]:C.trainingFallback;
     if(!dest||!A.arrive(dest))return false;
     A.suspendShip?.();s.separated=true;s.trainingTurns=0;s.trainingLastAge=-1;s.routePort=dest;
     A.log(C.separationLog?.(dest)||wa(C.crew)+" 흩어짐 — "+dest+"에서 재집결을 준비한다");
    }
    A.suspendShip?.();return true;
   }
   const era=C.phase(p),route=C.legs[era]||[],oldPhase=s.routePhase;
   let dest=s.routePort;
   if(s.separated||oldPhase!==era||!route.includes(dest)){
    dest=port(p);if(p.place?.name!==dest&&!A.arrive(dest))return false;
    if(s.separated){A.log(C.reunionLog||wa(C.crew)+" 다시 합류");s.separated=false;}
    else if(s.routePort!==dest)A.log(C.travelLog?.(dest,false)||wa(C.crew)+" "+ro(dest)+" 항해함");
    s.routePort=dest;s.routePhase=era;s.nextTravelAge=p.age+1;
   }else if(annual&&p.age>=(s.nextTravelAge??p.age+1)){
    const next=route.slice(route.indexOf(dest)+1).find(n=>!A.hasPlace||A.hasPlace(n));
    if(next&&A.arrive(next)){s.routePort=next;s.nextTravelAge=p.age+1;A.log(C.travelLog?.(next,true)||wa(C.crew)+" "+next+"에 기항함");}
   }
   A.ensureShip?.(ship(p));return true;
  }
  function training(){
   const p=P(),s=state(p),valid=q=>living(q)&&separated(q)&&state(q)?.separated&&state(q).trainingLastAge!==q.age&&(state(q).trainingTurns||0)<(C.trainingLimit??2);
   if(!s||!valid(p))return null;
   const train=(q,c,k)=>{const x=state(q);x.trainingLastAge=q.age;x.trainingTurns=(x.trainingTurns||0)+1;const part=x.trainingTurns>2?.5:1;reward(q,0,c*part,k*part);if(c)q.health=Math.max(1,(q.health||0)-4);else q.happiness=clip((q.happiness||0)-6);A.log("일당의 재집결을 기다리며 수련함 ("+x.trainingTurns+"번째)");};
   const t=(typeof C.trainingScene==="function"?C.trainingScene(p,s):C.trainingScene)||{title:"흩어진 일당 — 재집결을 위한 수련",body:"동료들과 떨어졌다. 다시 만날 날까지 자신을 단련한다."};
   return {key:"companion_dream_training",essential:true,...t,callbackValid:()=>valid(P()),choices:[
    choice("전투 기술을 단련한다","강해지지만 몸을 혹사한다",guarded(valid,q=>train(q,6,0))),
    choice("항해와 생존 지식을 익힌다","배움이 크지만 외로움이 깊다",guarded(valid,q=>train(q,0,6)))]};
  }
  function scene(){
   const p=P();if(member(p)&&separated(p))return training();
   if(!active(p)||!living(p)||done(p))return null;
   if(!member(p))return joinScene(p);
   // extraScene: 단계와 상관없이 원작 소식에 맞춰 한 번 나오는 장면의 id (없으면 null)
   const s=state(p),step=s.step,extra=ready(p)&&C.extraScene?.(p)||null;
   const valid=extra?q=>ready(q)&&C.extraScene(q)===extra:q=>canStep(q,step);
   if(!valid(p))return null;
   const make=(title,body,id,choices,artTags=[id])=>({key:"companion_dream_"+(extra?"tale_"+extra:step),essential:true,tags:artTags,sdId:id,title,body:body+"\n\n"+(C.statusText?.(s)||"선장의 신뢰 "+s.trust+"/100"),choices,callbackValid:()=>valid(P())});
   const later=choice("다음 기회까지 수련한다","힘은 붙지만 한 해가 늦어진다",guarded(valid,q=>{reward(q,0,2,2);delay(q);}));
   const task=(title,desc,fn)=>choice(title,desc,guarded(valid,fn));
   return C.stepScene({p,s,step,extra,make,later,task,reward,advance,delay,complete,A});
  }
  function daily(){
   const p=P(),s=state(p),valid=q=>living(q)&&member(q)&&readyWorld(q)&&!q.worldMap?.voyage&&q.age>=(state(q).lastDutyAge??-99)+(C.dutyCooldown??3);
   if(!s||!valid(p))return null;
   const finish=(q,trust,c,k)=>{state(q).lastDutyAge=q.age;reward(q,trust,c,k);};
   const d=C.dailyScene(p);
   return {key:"companion_dream_daily",title:d.title,body:d.body,tags:d.tags,sdId:d.sdId,callbackValid:()=>valid(P()),choices:[
    ...C.duties({p,finish,choice,guarded,valid,A}),
    {...choice("일당과 작별하고 내 길을 걷는다","해적단에서 탈퇴한다. 미완료 목표는 다시 가입하기 전까지 중단된다.",guarded(valid,q=>{state(q).lastDutyAge=q.age;A.leave?.();delay(q);A.log(C.crew+"에서 떠남");})),_routePriority:true}]};
  }
  return {scene,daily,syncWorld,training,canJoin,restore:key=>{const x=key==="companion_dream_daily"?daily():key==="companion_dream_training"?training():scene();return x?.key===key?x:null;}};
 }
 return Object.freeze({id:profileId,crew:C.crew,ending:C.ending,legacy,eligible,active,member,done,progress,guidance,routeGuide,selectionHint:C.selectionHint,ship,separated,roster,supportReady,isCrewFoe,sceneAllowed,createAdapter});
}
function createRegistry(routes){
 if(!routes.length||new Set(routes.map(r=>r.id)).size!==routes.length)throw Error("Invalid crew profiles");
 const legacy=routes.find(r=>r.legacy)||routes[0];
 const selected=P=>{const s=rawState(P);return s?(s.routeId?routes.find(r=>r.id===s.routeId):legacy):null;};
 const current=P=>selected(P)||(!rawState(P)&&routes.length===1?routes[0]:null);
 const dispatch=(name,fallback)=>(P,...args)=>current(P)?.[name](P,...args)??fallback;
 const eligible=P=>rawState(P)?!!selected(P)?.eligible(P):routes.some(r=>r.eligible(P));
 const crewName=P=>current(P)?.crew||"";
 const routeId=P=>current(P)?.id||null;
 const endingTitle=P=>current(P)?.ending||"선장의 동료";
 function guidance(P){
  const r=current(P);if(r)return r.guidance(P);
  const missing=commonMissing(P,true),routeGuides=routes.map(r=>r.routeGuide(P,true));
  const available=!missing.length&&routeGuides.some(r=>!r.missing.length);
  return {missing:[...missing,"함께할 해적단 선택"],
   next:available?"전용 사건에서 해적단을 선택하세요.":"공통 조건과 해적단별 제한을 확인하세요.",
   warnings:commonWarnings,routeGuides};
 }
 function createAdapter(A){
  const adapters=new Map(routes.map(r=>[r.id,r.createAdapter(A)])),P=()=>A.player(),adapter=()=>adapters.get(current(P())?.id);
  const available=p=>!rawState(p)&&active(p)?routes.filter(r=>adapters.get(r.id).canJoin(p)):[];
  function selection(){
   const p=P(),list=available(p);
   if(!list.length)return null;
   const valid=()=>!rawState(P())&&available(P()).length>0;
   return {key:"companion_dream_select",essential:true,title:"다른 누군가의 꿈 — 함께할 선장",body:"함께할 선장을 고르세요. 독립 선장·미래 이동 금지. 전용 임무를 진행하세요.",callbackValid:valid,choices:list.map(r=>({title:r.crew,desc:r.selectionHint||r.ending,run:()=>{const q=P();if(!valid()||!available(q).includes(r))return;q.flags.companionDream={routeId:r.id,step:0,trust:0,stones:[]};}}))};
  }
  const scene=()=>adapter()?.scene()||(!current(P())?selection():null);
  return {scene,daily:()=>adapter()?.daily()||null,training:()=>adapter()?.training()||null,syncWorld:opts=>adapter()?.syncWorld(opts)||false,restore:key=>key==="companion_dream_select"?selection():adapter()?.restore(key)||null};
 }
 return Object.freeze({ID,CREW:legacy.crew,routeId,crewName,endingTitle,eligible,active,member:dispatch("member",false),done:dispatch("done",false),progress:dispatch("progress",0),guidance,ship:dispatch("ship",null),separated:dispatch("separated",false),roster:dispatch("roster",[]),supportReady:dispatch("supportReady",false),isCrewFoe:dispatch("isCrewFoe",false),sceneAllowed:dispatch("sceneAllowed",true),createAdapter});
}
return Object.freeze({define,createRegistry,news,ro,wa,eul,eun,iga});
});
