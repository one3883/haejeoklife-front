/* 보아 핸콕으로 살기(canon-life.js의 hancock): 아마존 릴리에서 자라는 어린 시절과 두 동생, 성지에 붙잡힌 기간을 맡는다.
 * 이정표는 canon-milestones.js, 아마존 릴리에서 자라는 아이의 사건은 place-events.js에 있다. 난수를 쓰지 않는다. */
(function(root){
"use strict";
const HOME="아마존 릴리",ID="hancock";
const cur=()=>typeof p!=="undefined"?p:root.p;
const is=P=>!!P&&!P.story&&root.CanonLife?.current?.(P)?.id===ID;
const held=P=>is(P)&&!!P.flags?.cl_hancockHeld;
const child=P=>is(P)&&P.age<16&&P.place?.name===HOME;
// 동생 둘. [id, 이름, 나이 차, 성격]
const SISTERS=[["sandersonia","보아 썬더소니아",1,"쾌활한"],["marigold","보아 마리골드",3,"신중한"]];
// 여인섬에는 아버지가 없다. 원작에 부모 이야기가 없어 섬의 전사를 보호자로 둔다.
function cast(P){
 P.parents="보호자와 함께";P.parentProfile={occupation:"쿠자 전사",rank:"섬의 전사",wealth:"보통"};
 const n=makeNpc({role:"부모",title:"보호자",gender:"여성",age:32,job:"쿠자 전사",rel:75,power:35});n.bloodRelative=false;
}
function sync(P=cur()){
 if(!is(P))return;
 for(const [id,name,gap,personality] of SISTERS){
  if(P.age<gap)continue;
  let n=(P.npcs||[]).find(n=>n.canonId===id);
  if(!n){n=makeNpc({name,role:"형제",title:"여동생",gender:"여성",race:"인간",age:P.age-gap,personality,rel:85,power:8});
   n.canonId=id;n.dialogueCanonical=true;n.scale=1;if(P.age===gap)log("여동생 "+name+"가 태어남");}
  n.age=P.age-gap;
  if(P.age>=16)n.job=P.flags?.ownCrew&&P.status==="해적"?"쿠자 해적단 간부":"쿠자 전사";
  n.power=Math.max(n.power||0,Math.min(72,8+Math.max(0,n.age-6)*3));
 }
 // 돌아오는 이정표를 놓쳐도 계속 붙잡혀 있지 않는다.
 if(held(P)&&P.age>=13)home(P);
}
// 성지로 끌려간다. 실제 노예 신분(makeSlave)은 이정표를 막고 어른의 글이 나오므로 쓰지 않는다.
function capture(P){
 if(typeof MARIJOA==="undefined")return;
 P.place=MARIJOA;P.sea=MARIJOA.sea;P.flags.cl_hancockHeld=true;P.flags.slaveMark=true;P.flags.capturedByNobles=true;
}
function home(P){
 const pl=places.find(x=>x.name===HOME);if(pl){P.place=pl;P.sea=pl.sea;}
 delete P.flags.cl_hancockHeld;P.flags.cl_hancockReturned=true;
}
// 여자들만 사는 섬이라 남자가 나오는 일반 어린 시절 사건은 어울리지 않는다.
const MEN=/소년|할아버지|아저씨|아버지|아빠|오빠|삼촌|남자|사내|청년|신부님|형님|형이|형과|형제|해군|상인|선원|손님|여행자|노인|어부|항구|뱃사람|촌장|이장|시장|골목|술집|왕국|수레|마차|기사/;
// 여인섬에 없는 것: 등대·도시의 탈것, 섬 밖에서 온 사람, 또래의 첫사랑.
const OFF=/^(?:kid_t_(?:love|hunter|fistwanderer)|saga_teen_firstlove|saga_promise|kid_c_lighthouse|callback_seed_(?:lighthouse|healed_pirate|runaway_slave|smith_apprentice|hungry_child)|martial_master)/;
const textOf=s=>[s.title,s.body,...(s.choices||[]).flatMap(c=>[c.title,c.desc])].join(" ");
function allowed(P,s){
 if(!s||!is(P))return true;
 const k=String(sceneKey(s));
 if(/^(?:cl_|battle_|year_minimum_event$|world_flood$|npc_death_)/.test(k)||isCanonNewsScene(s))return true;
 if(held(P))return false;
 if(P.place?.name===HOME&&/^impact_/.test(k))return false; // 해군 지부·세금이 있는 보통 섬의 사건
 if(child(P)&&(OFF.test(k)||/^(?:천룡인의 사냥감|노예 수송선)/.test(s.title||"")))return false; // 붙잡히는 일은 이정표가 맡는다
 if(P.age<10&&/^악마의 열매를 발견하다/.test(s.title||""))return false; // 첫 열매는 9세 이정표에서 정한다
 if(child(P)&&/^(?:kid_|pk_|seed_|callback_seed_|fam_|arc_|saga_|sea_|npc_)/.test(k)&&!/^(?:kid_dream|kid_train|pk_lily_)/.test(k)&&MEN.test(textOf(s)))return false;
 return true;
}
if(typeof fitScene==="function"){const old=fitScene;fitScene=function(s){return allowed(cur(),s)?old.apply(this,arguments):null;};}
// 성지로 끌려간 해에 먼저 만들어 둔 사건도 뺀다.
if(typeof currentSceneEligibility==="function"){const old=currentSceneEligibility;currentSceneEligibility=function(s){return allowed(cur(),s)&&old.apply(this,arguments);};}
// 섬에서 사귀는 친구와 라이벌은 모두 여자아이다.
if(typeof makeNpc==="function"){const old=makeNpc;makeNpc=function(o){return old.call(this,o&&!o.gender&&!o.name&&(child(cur())||held(cur()))?{...o,gender:"여성"}:o);};}
if(typeof buildExtraScenes==="function"){const old=buildExtraScenes;buildExtraScenes=function(){try{sync();}catch(e){console.warn("Hancock life",e);}return old.apply(this,arguments);};}
root.HancockLife={is,held,child,cast,sync,capture,home,allowed};
})(globalThis);
