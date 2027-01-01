/* 곁꿈: 큰 꿈(p.dream)은 그대로 두고 p.sideDream={id,since,status} 하나만 더 품는다.
 * 20세 이후 한 번 제안 · 전용 사건은 5년에 최대 한 번, 큰 꿈의 중요한 사건이 있는 해에는 쉼 · 능력치 보너스 없이 결말의 합친 칭호만. */
(()=>{
"use strict";
const GAP=5,OFFER_AGE=20;
const SHORT={doctor:"의사",rich:"부자",world_tour:"세계일주",family:"가족",romance:"사랑",hometown:"고향 발전",happy:"평범한 행복"};
const HINT={doctor:"의사로 일하며 의술과 지식을 쌓는다",rich:"돈을 모으고 사업에 투자해 거부가 된다",world_tour:"여섯 바다와 여러 섬을 두루 밟는다",
 family:"배우자와 자녀를 끝까지 돌본다",romance:"마음에 둔 원작 인물과 결혼한다",hometown:"고향에 돌아가 재산을 들여 가꾼다",happy:"늙도록 건강하고 행복하게 산다"};
const BIG=["pirate_king","swordsman","navy_hero","cipher_pol","revenge","overthrow","someone_else","blades","fairy_vearth"];
/* 함께 고를 수 없는 조합. 의사는 직업이 의사여야 이루므로 직업이 정해지는 꿈과 겹치지 않는다. */
const CLASH={
 pirate_king:["happy","doctor"],navy_hero:["doctor"],cipher_pol:["happy","doctor","romance"],
 revenge:["happy"],overthrow:["happy"],someone_else:["happy","doctor","family","hometown"],fairy_vearth:["happy"]
};
/* 큰 꿈의 중요한 사건. 수련·일상 사건은 넣지 않는다. */
const MAJOR={
 pirate_king:/^(?:pirate_king_|dream_trial_pirate_king$)/,swordsman:/^(?:dream_duel$|dream_trial_swordsman$|sword_)/,
 navy_hero:/^(?:dream_trial_navy_hero$|job_navy_warship_|admiral_|nvh_)/,cipher_pol:/^cp_(?:final|promotion|infiltration)/,
 revenge:/^dream_(?:revenge_|trial_revenge$)/,overthrow:/imu/,someone_else:/^companion_dream_(?!daily|training|sanji_training)/,
 blades:/^(?:blade_(?!choose|train|passage)|sword_)/,fairy_vearth:/^goro_/
};
const COMMON=/^dream_(?:done|duel|cross|pick|repick|retire|after_completion)$/;
const OWN={
 family:/^fam_route_/,rich:/^dream_(?:wealth_|trial_rich$)/,hometown:/^dream_hometown_project$/,
 doctor:/^side_dream_doctor_/,world_tour:/^side_dream_world_tour_/,happy:/^side_dream_happy_/
};
const cur=()=>typeof p==="undefined"?null:p;
const keyOf=s=>s?String(s.key||(typeof sceneKey==="function"?sceneKey(s):"")):"";
const get=(P=cur())=>P&&SHORT[P.sideDream?.id]?P.sideDream:null;
const on=(id,P=cur())=>{const d=get(P);return !!d&&d.id===id&&d.status==="진행";};
const has=(id,P=cur())=>{const d=get(P);return !!d&&d.id===id&&d.status!=="포기";};
const clashes=(big,side)=>!!CLASH[big]?.includes(side);
const plain=P=>!!P&&!P.story&&!P.flags?.storyMode&&!P.flags?.storyFinale?.completed&&!P.flags?.tokiFuture&&P.health>0&&!P.flags?.pendingDeath;
const free=P=>plain(P)&&!P.flags?.impelDown&&!/노예|수감/.test(P.job||"")&&P.status!=="천룡인 소유 노예";
const major=(s,P)=>{const k=keyOf(s);return COMMON.test(k)||(P.dream?.status==="진행"&&!!MAJOR[P.dream.id]?.test(k));};
/* 큰 꿈이 바뀌면 같은 꿈은 큰 꿈으로 옮기고, 어긋나는 곁꿈은 내려놓는다. */
function sync(P=cur()){
 const d=get(P),m=P?.dream;if(!d||d.status!=="진행"||m?.status!=="진행")return;
 if(m.id===d.id){P.sideDream=null;return;}
 if(clashes(m.id,d.id)){d.status="포기";log("큰 꿈과 어긋나는 곁꿈 '"+SHORT[d.id]+"'을(를) 내려놓음");}
}
function lastEvent(P=cur()){
 const d=get(P),r=OWN[d?.id];if(!d)return null;let last=null;
 const put=a=>{if(Number.isFinite(a)&&a>d.since&&(last===null||a>last))last=a;};
 if(r)for(const [k,a] of Object.entries(P.seenScenes||{}))if(r.test(k))put(a);
 if(d.id==="family")put(P.flags?.familyGeneralOfferAge);
 if(d.id==="romance"){const t=(P.npcs||[]).find(n=>n.dialogueProfile&&n.dialogueProfile===P.flags?.romanceInterest)?.dialogue;put(t?.lastVisitAge);if(typeof yearTune==="undefined"||yearTune>=15)put(t?.namiLastEvent);}
 return last;
}
/* 곁꿈으로 품은 꿈의 전용 사건을 올해 낼 수 있는가 */
function due(id,P=cur()){
 if(!on(id,P)||!free(P)||P.age<=P.sideDream.since)return false;
 const last=lastEvent(P);return last===null||last===P.age||P.age-last>=GAP;
}
/* 큰 꿈으로 품었으면 언제나, 곁꿈이면 차례가 왔을 때만 */
const mayRun=(id,P=cur())=>!on(id,P)||due(id,P);

/* ── 제안 ── */
function options(P=cur()){
 if(!P?.dream)return [];
 return Object.keys(SHORT).filter(id=>id!==P.dream.id&&!clashes(P.dream.id,id)&&!dreamWasCompleted(id)&&!DREAMS[id].done()&&
  !(id==="hometown"&&!DREAMS.hometown.eligible())&&!(P.status==="천룡인"&&["romance","family","doctor"].includes(id)));
}
const canOffer=P=>free(P)&&P.age>=OFFER_AGE&&!P.sideDream&&!P.flags.sideDreamAsked&&P.dream?.status==="진행"&&BIG.includes(P.dream.id);
function offer(){
 const P=cur();if(!canOffer(P))return null;const ids=options(P);if(!ids.length)return null;
 const main=P.dream.id,ready=()=>cur()===P&&canOffer(P)&&P.dream.id===main;
 return {key:"side_dream_offer",essential:true,major:true,minAge:OFFER_AGE,callbackValid:ready,title:"마음 한편의 꿈",
  body:"'"+DREAMS[main].name+"'. 그 꿈 하나만 보고 달려온 날들이었습니다. 그런데 요즘은 잠들기 전, 다른 바람 하나가 조용히 고개를 듭니다. 큰 꿈을 놓지 않고도 곁에 품을 수 있을 만한 바람입니다. 이 마음에 이름을 붙여 볼까요?",
  choices:[...ids.map(id=>({title:SHORT[id]+"의 꿈을 곁에 둔다",desc:HINT[id],_sideDream:id,run:()=>{
    if(!ready()||!options(P).includes(id))return;
    P.flags.sideDreamAsked=true;P.sideDream={id,since:P.age,status:"진행"};log("곁꿈을 품음: "+DREAMS[id].name);
    if(id==="romance")window.RomanceRoute?.queueIntro();
   }})),
   {title:"큰 꿈에만 집중한다",desc:"곁꿈 없이 한길만 걷는다",run:()=>{if(ready()){P.flags.sideDreamAsked=true;log("곁꿈 없이 큰 꿈에 집중하기로 함");}}}]};
}

/* ── 달성: 능력치·평판은 그대로 두고 기록만 남긴다 ── */
function complete(P=cur()){
 const d=get(P);if(!d||d.status!=="진행"||!DREAMS[d.id].done())return false;
 d.status="달성";d.doneAge=P.age;achieve("곁꿈을 이룸: "+DREAMS[d.id].name);return true;
}
function doneScene(){
 const P=cur(),d=get(P);if(!plain(P)||d?.status!=="진행"||!DREAMS[d.id].done())return null;
 return {key:"side_dream_done",essential:true,major:true,title:"곁꿈을 이루다",callbackValid:()=>cur()===P&&get(P)===d&&d.status==="진행",
  body:"큰 꿈을 좇는 동안에도 마음 한편에 늘 두었던 바람, '"+DREAMS[d.id].name+"'. 돌아보니 그 바람이 어느새 이루어져 있었습니다. 떠들썩한 축하는 없었지만, 당신은 한동안 그 자리에 서서 조용히 웃었습니다.",
  choices:null,effect:()=>complete(P),summary:"곁꿈 '"+SHORT[d.id]+"'을(를) 이룸"};
}

/* ── 전용 사건이 따로 없던 꿈의 작은 사건 ── */
const up=(k,n)=>{const P=cur();P[k]=clamp((Number(P[k])||0)+n);};
const pay=n=>{const P=cur();P.money=Math.max(0,P.money-n);};
const EVENTS={
 doctor:[
  ["book","늦은 밤의 의학서","헌책방 구석에서 낡은 의학서 한 권을 찾았습니다. 여백마다 누군가 환자를 떠올리며 적은 글씨가 빼곡합니다. 큰 꿈을 좇느라 미뤄 둔 공부가 떠올라, 당신은 책을 덮지 못하고 한참을 서 있었습니다.",[
   ["밤을 새워 읽는다","의술이 늘지만 몸이 축난다",()=>{sk("의술",4);up("health",-3);},"낡은 의학서를 밤새워 읽음"],
   ["아는 의사에게 물어본다","지식을 얻지만 사례비가 든다",()=>{up("knowledge",3);pay(80000);},"의학서의 어려운 대목을 의사에게 배움"]]],
  ["fever","골목의 열병","좁은 골목에 열병이 돌아 집집마다 앓는 소리가 새어 나옵니다. 하나뿐인 의원은 이미 환자로 가득합니다. 한 아이가 당신의 소매를 붙잡고 어머니를 봐 달라고 매달립니다. 배운 것을 써야 할 때입니다.",[
   ["직접 환자를 돌본다","의술이 늘지만 병이 옮을 수 있다",()=>{sk("의술",5);up("relationship",3);up("health",-5);},"열병이 도는 골목에서 환자를 돌봄"],
   ["약값을 대신 내준다","고마움을 사지만 돈이 나간다",()=>{up("relationship",4);pay(150000);},"열병 환자들의 약값을 내줌"]]],
  ["bag","노의사의 왕진 가방","평생 섬을 돌며 환자를 본 노의사가 일을 접는다고 합니다. 그는 닳아 빠진 왕진 가방을 매만지다가, 마지막 왕진길에 함께 가 보겠느냐고 물었습니다. 가방 안에서 약병들이 작게 부딪혔습니다.",[
   ["마지막 왕진을 따라간다","의술을 배우지만 길이 고되다",()=>{sk("의술",4);up("knowledge",2);up("health",-3);},"노의사의 마지막 왕진을 따라감"],
   ["가방을 물려받는다","마음은 든든하나 값을 치른다",()=>{sk("의술",2);up("happiness",3);pay(120000);},"노의사의 왕진 가방을 물려받음"]]]],
 world_tour:[
  ["journal","낡은 여행기","시장에서 이름 모를 여행자의 일기를 샀습니다. 여섯 바다를 돌던 이야기가 이어지다가 마지막 장에서 뚝 끊겨 있습니다. 빈 종이 위에는 다음에 갈 섬의 이름만 적혀 있었습니다. 뒷이야기를 쓸 사람을 기다린 듯합니다.",[
   ["뒷장을 이어 쓴다","마음이 설레지만 잠이 준다",()=>{up("happiness",4);up("health",-2);},"낡은 여행기의 뒷장을 이어 쓰기 시작함"],
   ["적힌 항로를 연구한다","항해술이 늘지만 머리가 아프다",()=>{sk("항해술",4);up("happiness",-2);},"여행기에 적힌 항로를 연구함"]]],
  ["chart","빈칸이 남은 해도","벽에 걸어 둔 해도에 지금까지 들른 섬을 하나씩 표시해 보았습니다. 제법 많은 점이 찍혔지만 아직 비어 있는 바다가 더 넓습니다. 지나가던 늙은 뱃사람이 그 빈칸을 보며 제가 아는 항로가 있다고 말을 걸었습니다.",[
   ["항로 이야기를 산다","항해술이 늘지만 돈이 든다",()=>{sk("항해술",4);pay(100000);},"늙은 뱃사람에게 낯선 항로를 배움"],
   ["술을 나누며 듣는다","정이 들지만 속이 쓰리다",()=>{up("relationship",3);up("knowledge",2);up("health",-2);},"늙은 뱃사람과 여행 이야기를 나눔"]]],
  ["friend","길 위의 여행자","당신처럼 온 바다를 돌아보려는 여행자를 만났습니다. 닳은 신발과 배낭에 달린 조개껍데기가 그가 지나온 섬들을 말해 줍니다. 그는 서로 가 본 섬 이야기를 하나씩 맞바꾸자며 모닥불 옆자리를 내주었습니다.",[
   ["밤새 이야기를 나눈다","식견이 넓어지지만 피곤하다",()=>{up("knowledge",3);up("relationship",2);up("health",-2);},"여행자와 섬 이야기를 나눔"],
   ["여비를 보태 준다","마음이 따뜻하나 돈이 준다",()=>{up("happiness",4);pay(80000);},"같은 꿈을 좇는 여행자의 여비를 보탬"]]]],
 happy:[
  ["pot","창가의 작은 화분","시장 끝에서 시든 화분 하나를 거저 얻었습니다. 창가에 두고 잊고 지냈는데, 어느 아침 연둣빛 새잎이 돋아 있었습니다. 큰일을 이룬 것도 아닌데 괜히 웃음이 나서 당신은 한동안 창가를 떠나지 못했습니다.",[
   ["날마다 물을 준다","마음이 편하지만 짬을 내야 한다",()=>{up("happiness",4);up("knowledge",-1);},"창가의 화분을 정성껏 키움"],
   ["이웃에게 나누어 준다","정이 쌓이지만 조금 허전하다",()=>{up("relationship",4);up("happiness",-1);},"키운 화분을 이웃에게 나눔"]]],
  ["idle","아무 일 없는 하루","웬일로 해야 할 일이 하나도 없는 날입니다. 바람은 선선하고 멀리서 아이들 웃음소리가 들립니다. 수련도 일도 잠시 내려놓을 수 있는 하루입니다. 이런 날이 앞으로 얼마나 더 있을지 문득 궁금해졌습니다.",[
   ["낮잠을 잔다","몸이 가볍지만 실력이 무뎌진다",()=>{up("health",4);up("combat",-1);},"아무 일 없는 날 낮잠을 잠"],
   ["동네를 천천히 걷는다","마음이 놓이지만 주전부리 값이 든다",()=>{up("happiness",4);pay(20000);},"아무 일 없는 날 동네를 걸음"]]],
  ["table","소박한 저녁상","가까운 이들을 불러 저녁을 차리기로 했습니다. 값비싼 고기도 이름난 술도 없지만, 김이 오르는 냄비를 가운데 두고 둘러앉으니 집 안이 금세 떠들썩해졌습니다. 누군가 다음에는 언제 모이느냐고 물었습니다.",[
   ["다달이 모이자고 한다","정이 깊어지지만 돈이 든다",()=>{up("relationship",4);up("happiness",2);pay(60000);},"가까운 이들과 다달이 모이기로 함"],
   ["오늘을 마음껏 즐긴다","즐겁지만 다음 날 몸이 무겁다",()=>{up("happiness",5);up("health",-2);},"가까운 이들과 저녁을 즐김"]]]]
};
function eventScene(id,name){
 const P=cur(),e=EVENTS[id]?.find(x=>x[0]===name);if(!e||!free(P)||!on(id,P))return null;
 const ready=()=>cur()===P&&free(P)&&on(id,P);
 return {key:"side_dream_"+id+"_"+name,essential:true,major:true,minAge:OFFER_AGE,callbackValid:ready,title:e[1],body:e[2],
  choices:e[3].map(([title,desc,run,note])=>({title,desc,run:()=>{if(ready()){run();log(note);}}}))};
}
function event(){
 const P=cur(),d=get(P);if(!d||!EVENTS[d.id]||P.status==="천룡인"||P.worldMap?.voyage||!due(d.id,P))return null;
 const e=EVENTS[d.id].find(x=>P.seenScenes?.["side_dream_"+d.id+"_"+x[0]]===undefined);
 return e?eventScene(d.id,e[0]):null;
}
const next=()=>offer()||doneScene()||(on("rich")&&due("rich")&&!dreamTrialDone("rich",cur())?dreamTrialScene("rich"):null)||event();
function restore(key){
 if(key==="side_dream_offer")return offer();if(key==="side_dream_done")return doneScene();
 const m=/^side_dream_(doctor|world_tour|happy)_(\w+)$/.exec(key);return m?eventScene(m[1],m[2]):null;
}

/* ── 한 해 정리: 큰 꿈이 먼저, 곁꿈 사건은 하나만 ── */
function arrange(list,P=cur()){
 const d=get(P),own=OWN[d?.id];
 const mine=s=>/^side_dream_/.test(keyOf(s))||(d?.status==="진행"&&!!own?.test(keyOf(s)));
 if(!list.some(mine))return list;
 if(list.some(s=>s&&major(s,P)))return list.filter(s=>!mine(s));
 let kept=false;return list.filter(s=>{if(!mine(s))return true;if(kept)return false;return kept=true;});
}

/* ── 화면과 결말 ── */
const pct=id=>Math.max(0,Math.min(99,Math.round(DREAMS[id].progress()*100)));
function line(P=cur()){const d=get(P);if(!d||d.status==="포기")return "";return "곁꿈: "+SHORT[d.id]+" "+(d.status==="달성"?"달성":pct(d.id)+"%");}
const achieved=(P=cur())=>{const d=get(P);return !!d&&(d.status==="달성"||d.status==="진행"&&DREAMS[d.id].done())?d:null;};
const TITLE={pirate_king:"해적왕"};
/* 큰 꿈과 곁꿈을 모두 이루면 "바다의 명의이자 세계 최강의 검사"처럼 잇는다. */
function title(base,P=cur()){
 const d=achieved(P);if(!d||!base)return base;
 const m=[P.dream,...(P.completedDreams||[])].find(x=>x?.status==="달성"&&x.id!==d.id&&DREAMS[x.id]?.ending===base);
 return m?DREAMS[d.id].ending+"이자 "+(TITLE[m.id]||base):base;
}
const ownTitle=(P=cur())=>{const d=achieved(P);return d?DREAMS[d.id].ending:null;};
const record=(P=cur())=>{const d=get(P);return !d?"":"\n곁꿈: "+DREAMS[d.id].name+" — "+(achieved(P)?"달성":d.status==="진행"?"이루지 못함":"내려놓음");};
function leave(P=cur()){const d=get(P);if(d?.status==="진행")d.status="포기";}

if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);sync();const s=next();if(s&&!scenes.some(x=>keyOf(x)===s.key))scenes.push(s);return r;};
}
if(typeof buildYearScenes==="function"){
 const old=buildYearScenes;
 buildYearScenes=function(){const r=old.apply(this,arguments);if(get()||cur()?.dream)scenes=arrange(scenes);return r;};
}
window.SideDream={GAP,SHORT,BIG,CLASH,EVENTS,clashes,get,on,has,due,mayRun,sync,options,offer,event,eventScene,doneScene,complete,restore,arrange,line,achieved,title,ownTitle,record,leave,lastEvent};
})();
