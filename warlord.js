/* 왕하칠무해: 기존 해적 직업 위에 얹는 특수 자격. 세계 뉴스 완료 플래그가 기준이다. */
(() => {
"use strict";
const OFFER="warlord_offer", MORIA="warlord_moria_battle", LAW="warlord_law_battle";
const WARLORD_NAMES=Object.freeze({moria:"겟코 모리아",law:"트라팔가 로",mihawk:"쥬라큘 미호크",hancock:"보아 핸콕",doflamingo:"돈키호테 도플라밍고",crocodile:"크로커다일",kuma:"바솔로뮤 쿠마"});
const knownWarlord=id=>Object.hasOwn(WARLORD_NAMES,id);
const pursuitScene=scene=>scene?.title==="칠무해급 인물의 개입";
const news=id=>canonNewsApplied(id);
const abolished=()=>news("reverie");
const pirate=()=>!window.CompanionDream?.member(p)&&p.status==="해적"&&p.job==="해적"&&!p.flags.impelDown&&!p.flags.retired;
const supreme=()=>!!(p.flags.emperor||p.flags.pirateKingAchieved||["사황","해적왕"].includes(p.rankTitle));
const record=()=>p.flags.warlordRecord ||= {};
const canOffer=()=>p&&p.age>=16&&pirate()&&!supreme()&&!abolished()&&!worldFreed()&&!p.flags.warlord&&!record().offerResolved&&!record().pending;
const active=()=>!!(p?.flags?.warlord&&pirate()&&!supreme()&&!abolished()&&!worldFreed());
const moriaActive=()=>news("dressrosa_rule")&&!news("marineford")&&!abolished();
const moriaAtThriller=()=>moriaActive()&&!news("sabaody");
const lawActive=()=>news("return")&&!news("dressrosa")&&!abolished();
const foeId=foe=>{
 const id=window.CanonSD?.encounterId?.(foe);
 if(knownWarlord(id))return id;
 const s=String(foe||"").trim();
 if(/^(?:겟코 모리아|겟코모리아|모리아)$/.test(s))return "moria";
 if(/^(?:쥬라큘 미호크|미호크)$/.test(s))return "mihawk";
 if(/^(?:보아 핸콕|핸콕)$/.test(s))return "hancock";
 if(/^(?:돈키호테 도플라밍고|도플라밍고)$/.test(s))return "doflamingo";
 if(/^(?:크로커다일|사 크로커다일)$/.test(s))return "crocodile";
 if(/^(?:바솔로뮤 쿠마|쿠마)$/.test(s))return "kuma";
 if(/^(?:트라팔가 로|수술수술 열매 능력자 트라팔가 로|하트 해적단의 ['‘]죽음의 외과의['’] 트라팔가 로)$/.test(s))return "law";
 return null;
};
const serving=id=>!abolished()&&(id==="moria"?moriaActive():id==="law"?lawActive():
 id==="doflamingo"?!news("dressrosa"):id==="crocodile"?!news("crocodile"):id==="kuma"?!news("marineford"):
 id==="mihawk"||id==="hancock");
// 재직 여부와 제안을 받을 자격은 다르다. 로가 아직/더 이상 칠무해가 아니어도
// 제도 폐지 전 실제로 강력한 해적인 로를 격파하면 정부가 새로운 칠무해 후보로 주목한다.
// 정부의 칠무해급 추격 사건에서 실제 지정 인물을 격파하면 모두 제안 대상이다.
const eligibleVictory=(id,pursuit=false)=>pursuit?knownWarlord(id)&&!abolished():id==="moria"?moriaActive():id==="law"&&!abolished();
const approved=(id,scene)=>pursuitScene(scene)?knownWarlord(id):id==="moria"?scene?.key===MORIA:
 id==="law"?(scene?.key===LAW||scene?.key==="dialogue_law_casual"||scene?.key==="darkdark_law_battle"||scene?.key==="job_crewwar"||/^hz_pirate/.test(String(scene?.key||""))):false;
const freeze=()=>{
 const r=record();
 r.activityBounty=Math.max(0,Number(r.activityBounty)||0)+Math.max(0,Number(p.bounty)||0);
 r.peakStanding=Math.max(Number(r.peakStanding)||0,Number(p.standing?.해적)||0);
 r.peakReputation=Math.max(Number(r.peakReputation)||0,Number(p.reputation)||0);
 p.bounty=0;p.bountyIssued=false;p._bountyRef=0;
};
function migrate(){
 const r=record();
 if(!Number.isFinite(r.started)){
   r.started=p.age;r.preBounty=Math.max(0,Number(p.bounty)||0);
   r.preIssued=!!p.bountyIssued;r.activityBounty=0;
   r.startStanding=Number(p.standing?.해적)||0;r.peakStanding=r.startStanding;
   r.startReputation=Number(p.reputation)||0;r.peakReputation=r.startReputation;
   r.offerResolved=true;r.source="legacy";
   p.bounty=0;p.bountyIssued=false;p._bountyRef=0;
 }
 return r;
}
function end(reason,{restore=true}={}){
 if(!p?.flags?.warlord)return false;
 const r=migrate();
 const standingGain=Math.max(0,Number(r.peakStanding||0)-Number(r.startStanding||0),Number(p.standing?.해적||0)-Number(r.startStanding||0));
 const repGain=Math.max(0,Number(r.peakReputation||0)-Number(r.startReputation||0),Number(p.reputation||0)-Number(r.startReputation||0));
 const years=Math.max(0,p.age-r.started);
 const additional=Math.max(0,Number(r.activityBounty)||0)+years*5000000+standingGain*3000000+repGain*1000000;
 const raw=Math.max(30000000,Number(r.preBounty||0)+additional);
 // 기존 50억 초과분 감쇠 규칙을 복구 시에도 적용한다.
 const base=Math.max(5000000000,Number(r.preBounty)||0);
 const reassessed=Math.round(raw>base?base+(raw-base)*.15:raw);
 const current=Math.max(0,Number(p.bounty)||0);
 p.flags.warlord=false;r.ended=p.age;r.endReason=reason;r.reassessedBounty=Math.max(reassessed,current);delete r.pending;
 removeMod("warlord");
 if(restore){p.bounty=r.reassessedBounty;p.bountyIssued=true;p._bountyRef=p.bounty;}
 else {p.bounty=0;p.bountyIssued=false;p._bountyRef=0;}
 log("왕하칠무해 자격 "+(reason==="자진 탈퇴"?"반납":"상실")+" — "+reason+(restore?" · 현상금 "+p.bounty.toLocaleString("ko-KR")+" 베리로 재책정":""));
 return true;
}
function sync(){
 if(!p?.flags)return;
 const r=p.flags.warlordRecord;
 if(r?.pending&&(abolished()||!pirate()||supreme()||worldFreed())){r.offerResolved=true;delete r.pending;}
 if(!p.flags.warlord)return;
 migrate();
 if(abolished())end("칠무해 제도 폐지",{restore:p.status==="해적"});
 else if(supreme())end("사황 또는 해적왕 등극");
 else if(!pirate())end("해적 생활 종료",{restore:false});
 else if(worldFreed())end("세계정부 붕괴");
 else freeze();
}
// 폐지 때문에 실제로 자격을 박탈당한 사람만 세라핌 추격전 대상이 된다.
// 종료 사유를 기준으로 재구성할 수 있어 기존 저장과도 호환된다.
const SERAPHIM="warlord_seraphim_wani";
function seraphimScene(){
 const r=p?.flags?.warlordRecord;
 const valid=()=>!!(r&&r.endReason==="칠무해 제도 폐지"&&!r.seraphimResolved&&
   abolished()&&!p.flags.warlord&&!p.flags.impelDown&&!p.flags.pendingDeath&&!worldFreed());
 if(!valid())return null;
 return {key:SERAPHIM,essential:true,major:true,minAge:16,callbackValid:valid,tags:["battle"],
  title:"세라핌의 습격 — S-와니",
  body:"왕하칠무해 제도가 폐지된 뒤, 세계정부는 당신을 체포하기 위해 새로운 인간병기를 보냈습니다. 크로커다일을 본뜬 세라핌 S-와니입니다. 검은 날개와 등에 타오르는 불꽃, 루나리아족의 강인한 몸을 지닌 그가 독룡을 만들어 당신의 앞을 가로막습니다.",
  choices:[{title:"S-와니와 싸운다",desc:"루나리아족의 방어력과 독독 열매의 맹독에 맞선다."+oddsText(-.32),run:()=>{
   if(!valid())return;
   const won=battle({foe:"S-와니 (세라핌 크로커다일)",base:-.32,loseHp:[25,45],
    death:{type:"해군·정부의 세라핌에게 패배",detail:"세계정부가 보낸 세라핌 S-와니의 맹독과 압도적인 힘에 쓰러졌습니다."},
    win:()=>{p.reputation+=8;gainStanding(6);achieve("세라핌 S-와니를 쓰러뜨림");log("칠무해 폐지 후 자신을 추격한 S-와니를 격파함");},
    lose:()=>log("세라핌 S-와니와의 전투에서 패배함")});
   r.seraphimResolved=true;r.seraphimResult=won?"승리":"패배";r.seraphimAge=p.age;
  }}]};
}
function queueSeraphim(nextYear=false){
 const sc=seraphimScene();
 if(!sc||!Array.isArray(scenes)||scenes.some(x=>x?.key===SERAPHIM))return false;
 if(nextYear)scenes.unshift(sc);
 else scenes.splice(Math.min(sceneIndex+1,scenes.length),0,sc);
 return true;
}
function appoint(source){
 if(!p||!pirate()||supreme()||abolished()||worldFreed()||p.flags.warlord)return false;
 const r=record();
 r.preBounty=Math.max(0,Number(p.bounty)||0);r.preIssued=!!p.bountyIssued;
 r.started=p.age;r.activityBounty=0;r.startStanding=Number(p.standing?.해적)||0;r.peakStanding=r.startStanding;
 r.startReputation=Number(p.reputation)||0;r.peakReputation=r.startReputation;
 r.source=source;r.offerResolved=true;delete r.pending;delete r.ended;delete r.endReason;
 p.flags.warlord=true;removeMod("warlord");p.bounty=0;p.bountyIssued=false;p._bountyRef=0;freeze();
 achieve("왕하칠무해");addNews("새 왕하칠무해 '"+p.name+"' 임명");log("왕하칠무해에 취임함");
 return true;
}
function offerScene(){
 const r=p.flags.warlordRecord, pending=r?.pending;
 if(!pending)return null;
 const valid=()=>!!(r.pending===pending&&pending&&!r.offerResolved&&pirate()&&!supreme()&&!abolished()&&!worldFreed()&&!p.flags.warlord);
 if(!valid())return null;
 return {key:OFFER,essential:true,major:true,minAge:16,title:"세계정부의 제안",
  body:(pending.servingAtVictory===false?(pending.id==="law"?"하트 해적단의 선장 ":"칠무해급 강자 "):"왕하칠무해 ")+pending.name+"를 쓰러뜨린 당신의 실력에 세계정부가 주목하기 시작했습니다. 세계정부는 당신에게 공인된 해적이 될 것을 제안합니다.",
  callbackValid:valid,
  choices:[{title:"왕하칠무해가 된다",desc:"현상금 동결 · 정부의 보호 · 해적 활동 수익 1.5배",run:()=>{if(valid())appoint(pending.id);}},
   {title:"제안을 거절한다",desc:"기존 해적 생활을 이어간다.",run:()=>{if(!valid())return;r.offerResolved=true;delete r.pending;log("세계정부의 왕하칠무해 제안을 거절함");}}]};
}
function reserveOffer(id,servingAtVictory=serving(id),pursuit=false){
 if(!canOffer()||!eligibleVictory(id,pursuit))return false;
 const r=record();r.pending={id,name:WARLORD_NAMES[id],age:p.age,servingAtVictory};
 return true;
}
function queueOffer(id,servingAtVictory=serving(id),pursuit=false){
 if(!reserveOffer(id,servingAtVictory,pursuit))return false;
 const sc=offerScene();
 if(sc&&Array.isArray(scenes)&&!scenes.some(x=>x?.key===OFFER))scenes.splice(Math.min(sceneIndex+2,scenes.length),0,sc);
 return true;
}
function challenge(id){
 const here=p.place?.name;
 const moria=id==="moria";
 const key=moria?MORIA:LAW;
 const name=moria?"겟코 모리아":"트라팔가 로";
 const timeOk=()=>moria?moriaAtThriller():lawActive();
 const placeOk=()=>moria?here==="스릴러 바크":["펑크 해저드","드레스로자 왕도","그린 비트"].includes(here);
 const valid=()=>p.age>=16&&!p.flags.impelDown&&!p.flags.pendingDeath&&p.job!=="노예"&&p.status!=="천룡인"&&p.place?.name===here&&timeOk()&&placeOk()&&!record().defeated?.[id]&&p.age-(p.flags[key+"Age"]??-Infinity)>=4&&(moria||canOffer())&&
  (moria||(!window.NpcDialogue?.relationship("law")&&!scenes.some((s,i)=>i>=sceneIndex&&s?.key==="dialogue_law_casual")));
 if(!valid())return null;
 return {key,specialPlace:here,major:true,keep:true,cooldown:4,maxPerLife:4,minAge:16,callbackValid:valid,
  tags:moria?["Moria"]:["Law"],title:moria?"스릴러 바크의 지배자, 겟코 모리아":"왕하칠무해 트라팔가 로",
  body:moria?"스릴러 바크에서 겟코 모리아와 마주쳤습니다. 그는 당신의 그림자를 빼앗아 자신의 좀비 군단에 이용하려 합니다.":"하트 해적단의 선장 트라팔가 로가 앞을 가로막습니다. 칠무해의 자리에 오르고 싶다면 그와 정면으로 겨뤄야 합니다.",
  choices:[{title:name+"와 싸운다",desc:"강적과의 실전"+oddsText(moria?-.19:-.26),run:()=>{
   if(!valid())return;
   const won=battle({foe:name,base:moria?-.19:-.26,loseHp:[18,35],nonFatal:true,
    win:()=>{p.reputation+=6;gainStanding(5);log(name+" 격파");}});
   p.flags[key+"Age"]=p.age;if(won)(record().defeated ||= {})[id]=true;
  }},{title:name+"에게서 도망친다",desc:"싸움을 피하지만 체력과 체면을 잃는다.",run:()=>{if(!valid())return;p.flags[key+"Age"]=p.age;p.health-=4;p.happiness-=2;log(name+"와의 교전을 피함");}}]};
}
const duties=[
 ["summon","세계정부의 소집 명령","세계정부의 사자가 칠무해 소집장을 전달합니다. 정부는 당신의 참석을 요구합니다.",6,
  ()=>[{title:"소집에 응한다",desc:"정부에 협조하지만 항해 시간이 줄어든다.",run:()=>{p.health-=5;p.relationship+=3;log("칠무해 소집 명령에 응함");}},
   {title:"소집 명령을 무시한다",desc:"자유를 지키지만 정부와의 관계가 악화된다.",run:()=>{p.happiness+=3;p.relationship-=4;log("칠무해 소집 명령을 무시함");}}]],
 ["rookie","칠무해를 노리는 신인 해적","신인 해적이 당신을 쓰러뜨려 이름을 알리겠다며 도전해 왔습니다.",5,
  ()=>[{title:"신인 해적과 싸운다",desc:"승리하면 악명이 오른다."+oddsText(.05),run:()=>battle({foe:"칠무해에 도전하는 신인 해적",base:.05,loseHp:[8,20],win:()=>{gainStanding(4);p.reputation+=4;log("칠무해에 도전한 신인 해적을 물리침");}})},
   {title:"도전을 무시한다",desc:"부상 위험을 피하지만 악명이 줄어든다.",run:()=>{gainStanding(-3);p.happiness+=2;log("신인 해적의 도전을 무시함");}}]],
 ["commission","세계정부의 의뢰","세계정부가 근해를 위협하는 해적단의 토벌을 요청했습니다. 보수는 토벌을 마친 뒤 지급됩니다.",6,
  ()=>{const f=canonFoe("pirate",2,3);return [{title:f.group+" 토벌을 맡는다",desc:"승리 보수 · 부상 위험"+oddsText(f.base),run:()=>battle({foe:f.label,base:f.base,loseHp:[10,24],win:()=>{p.money+=Math.round(annualSalary()*.5);gainStanding(4);log("세계정부의 해적 토벌 의뢰를 완수함");}})},
   {title:"의뢰를 거절한다",desc:"항해에 집중하지만 정부의 기대를 저버린다.",run:()=>{p.relationship-=3;p.happiness+=2;log("세계정부의 토벌 의뢰를 거절함");}}];}],
 ["privilege","칠무해의 특권","해군 순찰선이 정선 명령을 보냈지만 당신의 칠무해 증서를 확인하자 길을 열어 줍니다.",5,
  ()=>[{title:"칠무해 증서를 내보인다",desc:"검문을 통과하고 항해를 계속한다.",run:()=>{p.happiness+=3;log("칠무해 자격으로 해군 검문을 통과함");}},
   {title:"해군에게 항로 정보를 묻는다",desc:"정보를 얻지만 시간이 걸린다.",run:()=>{p.knowledge+=3;p.health-=2;log("칠무해 특권으로 해군에게 항로 정보를 얻음");}}]],
 ["resign","칠무해의 자리를 내려놓다","정부의 명령과 해적의 자유 사이에서 고민합니다. 이제 정부 공인 해적의 자리를 스스로 내려놓을 수도 있습니다.",9,
  ()=>[{title:"칠무해에서 탈퇴한다",desc:"정부의 보호를 잃고 현상금이 재책정된다.",run:()=>end("자진 탈퇴")},
   {title:"칠무해 자리를 유지한다",desc:"특권을 유지하되 정부의 간섭을 받아들인다.",run:()=>{p.happiness-=2;log("왕하칠무해 자리를 유지하기로 함");}}]]
];
function dutyScene(){
 if(!active()||Math.random()>=.32)return null;
 const r=record(), seen=r.dutySeen ||= {};
 if(p.age-(r.lastDutyAge??r.started)<2)return null;
 const available=duties.filter(d=>p.age-(seen[d[0]]??-Infinity)>=d[3]);
 if(!available.length)return null;
 const d=rand(available),key="warlord_duty_"+d[0];
 return {key,title:d[1],body:d[2],minAge:16,major:true,keep:true,cooldown:d[3],maxPerLife:8,
  callbackValid:()=>active()&&p.age-(r.lastDutyAge??r.started)>=2&&p.age-(seen[d[0]]??-Infinity)>=d[3],
  choices:d[4]().map(c=>({...c,run:()=>{if(!active()||p.age-(r.lastDutyAge??r.started)<2)return;r.lastDutyAge=p.age;seen[d[0]]=p.age;c.run();}}))};
}
function protectedScene(s){
 if(!s||!active())return false;
 const k=String(sceneKey(s)),t=String(s.title||""),body=String(s.body||"");
 if(/^warlord_|^canon_|^intervention_|^battle_/.test(k))return false;
 return /^(fight_navy_ship|hz_navy(?:_|$)|callback_pursuit_help|impact_patrol)/.test(k)||
  /^(첫 현상금 수배서|현상금이 올라가다|대장급 추격|최고 전력의 해군 추격|해군 정예 부대의 추격|칠무해급 인물의 개입|해군의 추격|해군과의 조우)/.test(t)||
  (/^strong_foe$/.test(k)&&/해군 본부가 거물|현상금과 악명/.test(body))||
  (/현상금 사냥꾼|수배서/.test(body)&&/당신의 현상금|당신의 수배서|당신을 노리|당신을 쫓/.test(body)&&/사냥꾼|해군/.test(body))||
  (/현상금 사냥꾼/.test(t+" "+body)&&/당신(?:을|의 현상금|의 행적)|당신에게/.test(body)&&/추격|노리|쫓|붙잡/.test(body));
}
const oldBattle=battle;
battle=function(o){
 // 전술전투 재실행 때 실제로 겨룬 적을 기준으로 삼는다.
 const actual=typeof tacBattlePeek==="function"?tacBattlePeek(o?.foe,o?.base)?.foe||o?.foe:o?.foe;
 const scene=scenes[sceneIndex],id=foeId(actual),pursuit=pursuitScene(scene);
 const wasServing=serving(id);
 const qualify=!!(id&&eligibleVictory(id,pursuit)&&approved(id,scene)&&canOffer()&&!p.story&&!o?.sparring&&!o?.swordDuel);
 const won=oldBattle.apply(this,arguments);
 if(won&&qualify){(record().defeated ||= {})[id]=true;queueOffer(id,wasServing,pursuit);}
 sync();return won;
};
// 이전 버전에서 샤본디 등 일반 조우로 로를 이겼지만 제안이 누락된 최근 저장 복구.
// 일반 조우 전용 승리 기록과 실제 전투 승리 기록이 같은 나이에 모두 존재할 때만 복구한다.
function recoverMissedLawOffer(){
 if(!canOffer()||p.story||p.flags.storyFinale?.completed||p.flags.pendingDeath||p.health<=0)return false;
 const scale=p.race==="거인족"||p.race==="고대 거인족"?3:p.race==="소인족"?1.5:1;
 const ages=new Set([Math.floor(p.age*scale),Math.floor((p.age-1)*scale)]);
 const history=(p.history||[]).map(String);
 const won=history.some(line=>{
  const m=line.match(/^(\d+)세 · 트라팔가 로와의 승부에서 이김$/);
  return !!m&&ages.has(Number(m[1]))&&history.some(v=>v.startsWith(m[1]+"세 · 트라팔가 로와 싸워 승리함 (승률 ")&&/\d+%\)$/.test(v));
 });
 if(!won)return false;
 (record().defeated ||= {}).law=true;
 return reserveOffer("law",false);
}
const oldFit=fitScene;
fitScene=function(s){if(protectedScene(s))return null;return oldFit.apply(this,arguments);};
// 이미 일반 제안을 처리했거나 대기 중이면 흔들흔들 루트의 중복 칠무해 제안은 생략한다.
const oldSRoute=sRouteScene;
sRouteScene=function(){
 const sc=oldSRoute.apply(this,arguments);
 if(!abolished()&&sc?.title==="세계정부의 제안"&&p.sRoute?.id==="흔들흔들 열매"&&
   (p.flags.warlord||supreme()||record().offerResolved||record().pending))return null;
 return sc;
};
const oldBounty=bountyScene;
bountyScene=function(){return active()?null:oldBounty.apply(this,arguments);};
const oldPursuit=bountyPursuitScene;
bountyPursuitScene=function(){return active()?null:oldPursuit.apply(this,arguments);};
const oldCombat=combatEncounterScene;
combatEncounterScene=function(){return active()?null:oldCombat.apply(this,arguments);};
const oldStrong=strongFoeScene;
strongFoeScene=function(){const s=oldStrong.apply(this,arguments);return protectedScene(s)?null:s;};
const oldDreamBounty=dreamBountyCheck;
dreamBountyCheck=function(){if(active()){
 const d=p.dream;if(d?.status==="진행"&&DREAMS[d.id])p.flags.lastDreamProg=Math.max(p.flags.lastDreamProg??0,Number(DREAMS[d.id].progress())||0);
 return;
 }return oldDreamBounty.apply(this,arguments);};
const oldCareer=setCareer;
setCareer=function(job,status="민간인"){
 if(p?.flags?.warlord&&(job!=="해적"||status!=="해적"))end("해적 생활 종료",{restore:false});
 const r=oldCareer.apply(this,arguments);sync();return r;
};
const oldNormalize=normalize;
normalize=function(){sync();const r=oldNormalize.apply(this,arguments);sync();return r;};
const oldCanon=applyCanonMilestone;
applyCanonMilestone=function(ev){const r=oldCanon.apply(this,arguments);sync();if(ev?.id==="reverie")queueSeraphim();return r;};
const oldMods=activeMods;
activeMods=function(){const list=oldMods.apply(this,arguments).filter(m=>m.id!=="warlord");
 if(active())list.push({id:"warlord",label:"왕하칠무해 — 정부 공인 해적",until:null,mult:1.5,statuses:["해적"]});return list;};
const oldTitle=jobTitle;
jobTitle=function(){return oldTitle.apply(this,arguments)+(active()?" · 왕하칠무해":"");};
const oldChoice=tacRunChoice;
tacRunChoice=function(c){
 const was=active(),money=p.money,k=String(sceneKey(scenes[sceneIndex]||{}));
 const r=oldChoice.apply(this,arguments);
 if(was&&active()&&p.money>money&&/^(job_(raid|treasure|crewwar|occupy|alliance)|hz_pirate|sea_battle|ship_job_)/.test(k))
   p.money+=Math.round((p.money-money)*.5);
 sync();return r;
};
// 일반 후보 풀에 추가해 연간 사건 제한·중복 방지를 그대로 적용한다.
const oldExtra=buildExtraScenes;
buildExtraScenes=function(){sync();const r=oldExtra.apply(this,arguments);
 const sc=challenge("moria")||challenge("law");
 if(sc&&Math.random()<.65)scenes.push(sc);
 const duty=dutyScene();if(duty)scenes.push(duty);
 return r;
};
const oldBuild=buildYearScenes;
buildYearScenes=function(){sync();const r=oldBuild.apply(this,arguments);
 recoverMissedLawOffer();
 const offer=offerScene();if(offer&&!scenes.some(s=>s?.key===OFFER))scenes.unshift(offer);
 queueSeraphim(true);
 return r;
};
const oldArrive=arrive;
arrive=function(dest){const r=oldArrive.apply(this,arguments);
 const sc=challenge("moria")||challenge("law");
 if(sc&&!scenes.slice(sceneIndex+1).some(x=>x?.key===sc.key))scenes.splice(sceneIndex+1,0,sc);
 return r;
};
// 흔들흔들 열매의 전용 제안은 기존 진행 및 민간인→선장 전환을 유지한다.
function fruitOffer(){
 if(p.flags.warlord||supreme()||record().offerResolved||record().pending||abolished()||worldFreed())return false;
 if(p.status!=="해적")becomeCaptain("");
 return appoint("quake");
}
window.Warlord=Object.freeze({active,appoint,fruitOffer,sync,end,challenge,offerScene,queueOffer,recoverMissedLawOffer,serving,protectedScene,dutyScene,seraphimScene});
})();
