/* 검은수염 해적단 — 다른 누군가의 꿈 전용 프로필(악역 루트). 에그헤드 이후의 전개는 IF로 구분한다. */
(function(root,factory){if(typeof module!=="undefined"&&module.exports)module.exports=factory(require("./companion-dream-core.js"));else root.CompanionDreamBlackbeard=factory(root.CompanionDreamCore);})(globalThis,function(Core){
"use strict";
const BASE="하치노스",NEED_FRUIT=2,NEED_DEV=3,BRIBE=200000;
// 능력자 사냥감: [열매, 능력자, 전투 상대 이름, 열매를 받을 동료 id, 받을 사람, 전투 기준, 습격에 필요한 지식, 본문]
const PREY={
 clear:["투명투명 열매","모습을 감추는 습격자","투명투명 열매를 쓰는 해적",["shiryu","시류"],.02,45],
 warp:["순간순간 열매","공간을 건너뛰는 도망자","순간순간 열매를 쓰는 해적",["van_auger","반 오거"],-.02,50],
 power:["힘힘 열매","산을 밀어 옮기는 장사","힘힘 열매를 쓰는 장사",["burgess","바제스"],-.12,60],
 isle:["섬섬 열매","땅과 한 몸이 되는 해적","섬섬 열매를 쓰는 해적",["pizarro","피사로"],-.08,55],
 fox:["개개 열매 모델 구미호","얼굴을 바꾸는 사기꾼","구미호로 변하는 능력자",["devon","데본"],-.08,55],
 giant:["병병 열매","마을을 앓게 한 떠돌이","병병 열매를 쓰는 떠돌이",["docq","독Q"],-.1,60]
};
// LEVEL 6에서 고르는 두 사람. 나머지는 하치노스를 얻은 뒤 스스로 찾아온다.
const CELLS={
 blade:[["shiryu","vasco"],"시류와 바스코 샷의 문을 연다","싸움에 강하지만 서로 으르렁댄다","간수장이던 시류와 술고래 바스코 샷을 데려옴"],
 guile:[["devon","pizarro"],"데본과 피사로의 문을 연다","꾀가 많지만 속을 알 수 없다","변장에 능한 데본과 옛 폭군 피사로를 데려옴"],
 hulk:[["wolf"],"산후안 울프의 문을 연다","방벽 같은 거구지만 눈에 띈다","거대한 전함 산후안 울프를 데려옴"]
};
// 지난번에 졌거나 미룬 사건이 다시 나올 때 앞에 붙는 말(state.again===단계)
const AGAIN={
 2:"한 번 미뤄진 일이 다시 당신 앞에 놓입니다.",3:"한 번 돌아섰던 감옥 앞에 다시 섰습니다.",5:"두 번째 힘은 아직 자리를 잡지 못했습니다.",
 6:"지난번 사냥은 빈손으로 끝났습니다.",7:"지난번에는 섬을 얻지 못하고 돌아섰습니다.",9:"지난번 사냥은 빈손으로 끝났습니다.",
 10:"지난번에 놓친 배를 다시 찾아냈습니다.",12:"뒤쫓는 배들을 아직 떨쳐 내지 못했습니다.",13:"한 번 물러났던 왕좌 앞에 다시 섰습니다."
};
const INMATES=["shiryu","vasco","devon","pizarro","wolf"];
// 하치노스 사업: [id, 선택지, 설명, 비용, 결과 기록, 효과]
const WORKS=[
 ["harbor","무너진 부두를 넓힌다","돈이 들지만 배가 모인다",300000,"하치노스의 부두를 넓힘",q=>{q.knowledge+=2;}],
 ["market","암시장의 문을 연다","돈은 벌지만 원망도 산다",0,"하치노스에 암시장을 엶",q=>{q.money=(q.money||0)+400000;q.relationship=Math.max(0,(q.relationship||0)-5);}],
 ["fort","해골 바위에 포대를 쌓는다","몸은 축나도 섬이 단단해진다",0,"해골 바위에 포대를 쌓음",q=>{q.health=Math.max(1,q.health-6);q.combat+=3;}],
 ["law","섬의 규율을 세운다","질서가 서도 미움을 받는다",0,"무법의 섬에 규율을 세움",q=>{q.knowledge+=4;q.happiness-=4;}],
 ["clinic","독Q의 진료소를 연다","돈이 들고 소문도 흉흉하다",200000,"하치노스에 독Q의 진료소를 엶",q=>{q.health=Math.min(100,q.health+8);}]
];
return Core.define("blackbeard",({state,news,clip})=>{
 const CREW="검은수염 해적단",TEACH=/^(?:마샬 D\. 티치|마셜 D\. 티치|티치|검은수염)$/;
 const npc=(P,id,re)=>(P.npcs||[]).filter(n=>n.canonId===id||n.dialogueProfile===id||re.test(n.name||""));
 const captainAlive=P=>!P.flags?.teachDead&&!npc(P,"teach",TEACH).some(n=>n.alive===false);
 const owned=P=>[P.fruit,...(P.extraFruits||[]),...(P.abilities||[])].map(f=>String(f||""));
 // 에이스의 의형제 사보는 새로 합류할 수 없다(이미 합류한 예전 저장은 이어 간다).
 const sabo=P=>P.flags?.canonLife?.id==="sabo"&&!state(P)?.joined;
 const twinFruit=P=>owned(P).some(f=>/^(?:어둠어둠|흔들흔들) 열매/.test(f));
 const aceKin=P=>P.flags?.canonLife?.id==="ace"||npc(P,"ace",/^(?:포트거스 ?[·.]? ?D[.·]? ?에이스|에이스)$/).some(n=>n.alive!==false&&/^(?:배우자|연인|형제)$/.test(n.role||""));
 const livingIssues=P=>[...(!captainAlive(P)?["티치 생존 (사망했다면 진행 불가)"]:[]),...(twinFruit(P)?["어둠어둠·흔들흔들 열매 능력 미보유"]:[]),...(aceKin(P)||sabo(P)?["에이스 본인·형제·연인·배우자가 아닐 것"]:[])];
 const readyWorld=P=>news(P,"luffy_departure");
 const recruits=P=>state(P)?.recruits||[],dev=s=>s?.dev||[],fruits=s=>(s?.stones||[]).filter(x=>PREY[x]);
 // 하트 해적단의 탁본("heart")은 열매로 세지 않는다.
 const rubbing=s=>(s?.stones||[]).includes("heart")?" · 하트 해적단의 탁본 확보":"";
 const holds=(P,id)=>recruits(P).includes(id)&&!P.flags?.[id+"Dead"]&&!(P.npcs||[]).some(n=>n.alive===false&&n.canonId===id);
 const hasBase=P=>(state(P)?.step||0)>=8;
 const phase=P=>hasBase(P)?"base":news(P,"newera")?"newworld":news(P,"ace_exec")?"war":"jaya";
 const legs={jaya:["모크 타운","워터 세븐"],war:["샤본디 제도"],newworld:["어인섬","프로덴스 왕국"],base:[BASE]};
 const port=P=>legs[phase(P)][0];
 const crewDefs=[["teach","마샬 D. 티치","선장 · 어둠과 진동",40,98,null],["burgess","지저스 바제스","전투원 · 격투",29,80,null],["lafitte","라피트","항해사 · 정찰",40,68,null],["van_auger","반 오거","저격수",27,76,null],["docq","독Q","선의",28,66,null],
  ["shiryu","시류","전투원 · 검사",44,88,"teach_recruit"],["vasco","바스코 샷","전투원",38,80,"teach_recruit"],["devon","카타리나 데본","전투원 · 변장",36,79,"teach_recruit"],["pizarro","아발로 피사로","전투원 · 통치",42,80,"teach_recruit"],["wolf","산후안 울프","거인 전투원",99,82,"teach_recruit"],["aokiji","쿠잔","전투원 · 빙결",49,95,"teach_recruit"]];
 const names=["검은수염 해적단 가입","배에서 맡을 자리","바나로 섬의 거래","임펠다운 LEVEL 6 침입","LEVEL 6의 새 동료","흰수염의 마지막 힘","첫 능력자 사냥","하치노스 점령","하치노스 발전","두 번째 능력자 사냥","하트 해적단 습격","하치노스 방어","라프텔의 항로 (IF)","티치를 세계의 왕으로 만들기 (IF)"];
 const gates={2:"crocodile",3:"ace_exec",4:"ace_exec",5:"marineford",6:"marineford",7:"newera",8:"newera",9:"return",10:"wano",11:"egghead",12:"egghead",13:"egghead"};
 const newsNames={crocodile:"크로커다일 체포",ace_exec:"에이스 처형 준비",marineford:"정상전쟁",newera:"신시대의 시작",return:"밀짚모자 해적단의 귀환",wano:"와노쿠니",egghead:"에그헤드"};
 const strength=P=>Math.max(P.combat||0,P.knowledge||0);
 const readyFinal=(P,s)=>strength(P)>=80&&s.trust>=75&&fruits(s).length>=NEED_FRUIT&&dev(s).length>=NEED_DEV;
 // 빼앗은 열매와 섬의 방비는 마지막 싸움들에 힘을 보탠다.
 const edge=s=>Math.min(.1,fruits(s).length*.035);
 const isCrewFoe=(P,foe)=>{
  const x=String(foe||"").trim().replace(/^검은수염 해적단의 /,"").replace(/^['‘](?:철인|비의|음월|챔피언)['’]\s*/,"");
  if(TEACH.test(x)||/^(?:검은수염과 )?검은수염 해적단$/.test(x))return true;
  if(x==="쿠잔")return recruits(P).includes("aokiji");
  return /^(?:지저스 바제스|바제스|라피트|반 오거|독Q|시류|바스코 샷|카타리나 데본|아발로 피사로|산후안 울프)$/.test(x);
 };
 function stepMissing(P,s,step){
  const missing=[];
  if(step===8&&dev(s).length<NEED_DEV)missing.push("하치노스 발전 "+dev(s).length+"/"+NEED_DEV);
  if(step===12&&strength(P)<65)missing.push("전투력 또는 지식 65 이상");
  if(step===13){
   if(strength(P)<80)missing.push("전투력 또는 지식 80 이상");
   if(s.trust<75)missing.push("선장의 신뢰 "+s.trust+"/75");
   if(fruits(s).length<NEED_FRUIT)missing.push("빼앗은 열매 "+fruits(s).length+"/"+NEED_FRUIT);
  }
  return missing;
 }
 const status=s=>"선장의 신뢰 "+s.trust+"/100 · 빼앗은 열매 "+fruits(s).length+" · 하치노스 발전 "+dev(s).length+"/"+WORKS.length+rubbing(s);
 const work=(q,id)=>{
  const w=WORKS.find(x=>x[0]===id),s=state(q);s.dev=dev(s);
  if(s.dev.includes(id)||(q.money||0)<w[3])return null;
  if(w[3])q.money-=w[3];w[5](q);s.dev.push(id);return w[4];
 };
 return {
  crew:CREW,ending:"세계의 왕을 만든 자",totalSteps:names.length,initialTrust:20,officerTrust:65,
  eligible:P=>livingIssues(P).length===0,living:P=>livingIssues(P).length===0,livingIssues,
  readyWorld,port,ship:P=>news(P,"newera")?"세이버 오브 지벡호":"통나무 해적선",phase,legs,crewDefs,
  ageOffset:P=>news(P,"return")?0:2,rosterGate:(P,id)=>recruits(P).includes(id),
  names,gates,newsNames,stepMissing,isCrewFoe,
  blockedScenes:/^(?:childhood_luffy_reunion$|fan_letter(?:_|$)|intervention_|sanji_meet$|marineford_|pirate_king_teach_battle$)/,
  warnings:["악역 루트: 약탈과 배신을 따릅니다.","티치 생존 · 어둠어둠·흔들흔들 열매 금지 · 에이스의 형제·연인·배우자 불가."],
  requirements:["루피 출항 이후 합류. 원작 소식에 맞춰 임펠다운·정상전쟁·하치노스로 이어집니다.","최종: 전투력 또는 지식 80 이상 · 신뢰 75 이상 · 빼앗은 열매 2개 · 하치노스 발전 3 · 최종전 승리."],
  selectionHint:"악역 루트 · 어둠어둠·흔들흔들 열매 금지",
  livingHint:"생존한 티치·겹치지 않는 열매",worldHint:()=>"밀짚모자 루피의 출항 소식",
  joinHint:P=>"전용 합류 사건에서 "+Core.ro(port(P))+" 가세요.",
  statusText:status,guidanceStatus:status,
  joinScene:(p,dest,at)=>({tags:["Teach"],sdId:"teach",title:"다른 누군가의 꿈 — 검은수염",
   body:news(p,"newera")?(at?"해적들로 가득 찬 술집에서 체리파이를 씹던 거구의 사내가 당신에게 손짓합니다. ":dest+"에 사황 검은수염의 배가 들어왔다는 소식을 들었습니다. ")+"마샬 D. 티치는 두 개의 힘으로 흰수염의 바다를 삼킨 사내입니다. 이제는 세계를 통째로 갖겠다며 새 선원을 모읍니다. 이 배에 오르면 떳떳한 이름은 버려야 합니다."
    :(at?"술집 구석에서 체리파이를 씹던 거구의 사내가 당신을 보고 이를 드러내며 웃습니다. ":dest+"에 검은수염이라 불리는 사내가 머문다는 소문을 들었습니다. ")+"마샬 D. 티치는 흰수염의 배를 등지고 나와 세계를 통째로 삼키겠다고 떠듭니다. 허풍 같지만 눈은 웃지 않습니다. 이 배에 오르면 떳떳한 이름은 버려야 합니다.",
   accept:at?"티치의 야망에 건다":Core.ro(dest)+" 가서 티치를 만난다",desc:"지금 소속을 떠나 악명의 길을 걷는다",decline:"이번에는 돌아선다",log:"마샬 D. 티치의 동료가 됨 — 검은수염 해적단"}),
  stepScene({p,s,step,make,later,task,reward,advance,delay,complete,A}){
   const practice=task("바제스와 몸을 단련한다","올해는 힘을 키우며 때를 본다",q=>{reward(q,3,4,3);delay(q);});
   const wise=(title,desc,need,fn)=>({...task(title,desc,q=>{if((q.knowledge||0)<need){reward(q,0,0,4);delay(q);return;}fn(q);}),req:{knowledge:need}});
   // 지거나 미루면 표시해 두고, 다음에는 AGAIN의 말을 앞에 붙인다.
   const hold=q=>{state(q).again=step;delay(q);},again=s.again===step;
   const tell=(title,body,...rest)=>make(title,(again&&AGAIN[step]?AGAIN[step]+" ":"")+body,...rest);
   const wait=task("준비가 더 필요하다고 말한다","힘은 붙지만 한 해가 늦어진다",q=>{reward(q,3,4,3);hold(q);});
   const win=(q,foe,base,trust,token)=>{if(!A.battle(foe,base+edge(state(q)))){hold(q);return false;}if(!advance(q,step,trust,token))return false;A.standing(4);return true;};
   // 사냥: 정면 승부, 지식으로 짠 습격, 그리고 한 번뿐인 자비.
   const hunt=(title,body,ids)=>{
    const can=id=>!(s.stones||[]).includes(id)&&s.freed!==id&&!owned(p).some(f=>f.startsWith(PREY[id][0]))&&(!INMATES.includes(PREY[id][3][0])||recruits(p).includes(PREY[id][3][0]));
    const left=ids.filter(can),open=(left.length?left:Object.keys(PREY).filter(can)).slice(0,2);
    const take=(q,id)=>{q.happiness=clip((q.happiness||0)-5);A.log(PREY[id][0]+"의 힘을 빼앗아 "+PREY[id][3][1]+"에게 넘김");};
    const choices=open.map((id,i)=>{const x=PREY[id];
     return i===0?task(x[0].split(" ")[0]+" 열매를 노린다",x[3][1]+"의 몫 · 정면으로 덮친다",q=>{if(win(q,x[2],x[4],9,id))take(q,id);})
      :wise(x[0].split(" ")[0]+" 열매를 노린다",x[3][1]+"의 몫 · 함정을 판다",x[5],q=>{if(advance(q,step,8,id))take(q,id);});});
    if(!s.mercy&&open.length)choices.push(task("첫 사냥감을 몰래 놓아준다","마음은 편해도 신뢰를 잃는다",q=>{state(q).mercy=true;state(q).freed=open[0];reward(q,-8,0,0);q.relationship=clip((q.relationship||0)+4);A.log("검은수염 몰래 "+Core.eul(PREY[open[0]][1])+" 놓아줌");hold(q);}));
    const x=open.map(id=>PREY[id][1]).join(", ");
    return tell(title,body+(x?" 이번 사냥감은 "+x+"입니다.":""),"teach",[...choices,practice],["Teach","teach"]);
   };
   if(step===1)return make(...(news(p,"newera")?["사황의 배에 난 자리","라피트가 지팡이로 갑판을 두드리며 당신이 맡을 일을 묻습니다. 사황의 깃발 아래로 모여드는 배는 많아도 믿고 일을 맡길 손은 모자랍니다. 티치는 쓸모만 있다면 지난 일은 따지지 않겠다고 합니다. 신입인 당신에게 간부들의 눈길이 쏠립니다."]:["통나무배의 빈자리","라피트가 지팡이로 갑판을 두드리며 당신이 맡을 일을 묻습니다. 이 배에는 선장과 바제스, 반 오거, 독Q뿐이라 놀릴 손이 없습니다. 티치는 쓸모만 있다면 지난 일은 따지지 않겠다고 합니다."]),"lafitte",[
    ...[["전투원","바제스와 앞장서 싸운다","힘이 붙지만 자주 다친다",q=>{reward(q,0,5,0);q.health=Math.max(1,q.health-5);}],["정찰","라피트와 정보를 캔다","눈이 밝아지나 잠이 준다",q=>{reward(q,0,0,5);q.happiness-=4;}],["선의 조수","독Q의 약을 나눠 싣는다","몸은 편해도 하는 일이 적다",q=>{q.health=clip(q.health+8);}]].map(([role,title,desc,fn])=>task(title,desc,q=>{if(advance(q,step,10)){state(q).role=role;fn(q);}}))],["Teach","lafitte"]);
   if(step===2){
    const past=news(p,"ace_exec"),old=news(p,"marineford");
    return tell("바나로 섬의 거래",old?"바나로 섬은 티치가 에이스를 꺾고 이름을 알린 싸움터입니다. 티치는 그때 해군과 맺은 거래의 흔적이 아직 섬에 남아 있다며 당신을 보냅니다. 부서진 마을에는 티치의 약점을 캐서 팔려는 현상금 사냥꾼들이 서성입니다.":past?"티치는 바나로 섬에서 에이스를 꺾어 해군에 넘기고 칠무해의 자리를 얻었습니다. 그에게 그 자리는 해저 감옥의 문을 여는 열쇠일 뿐입니다. 섬에는 티치의 목을 노리는 현상금 사냥꾼들이 남아 있고, 당신은 그 열쇠를 쓸 준비를 돕습니다.":"배신자를 쫓아온 흰수염 해적단의 에이스가 바나로 섬에서 불길을 일으킵니다. 티치는 그를 해군에 넘겨 칠무해의 자리를 얻으려 합니다. 섬에는 에이스를 가로채려는 현상금 사냥꾼들도 숨어 있습니다. 불과 어둠이 부딪치기 전에 당신이 할 일을 골라야 합니다.","teach",[
     task("현상금 사냥꾼들을 쫓아낸다","싸워야 하지만 티치가 반긴다",q=>win(q,"바나로 섬의 현상금 사냥꾼들",.1,11)),
     wise(old?"옛 거래의 흔적을 지운다":"해군과의 거래를 맡는다","피는 안 보지만 양심에 걸린다",40,q=>{if(advance(q,step,9))q.happiness-=5;}),wait],["Banaro Island","Teach"]);
   }
   if(step===3){
    const late=news(p,"marineford");
    return tell("가장 깊은 층의 계단",(late?"정상전쟁으로 경비가 무너진 임펠다운에 검은수염 해적단이 숨어듭니다.":"세상의 눈이 처형대로 쏠린 사이 검은수염 해적단이 임펠다운에 들이닥칩니다.")+" 목표는 지도에서 지워진 LEVEL 6, 세상이 잊으려 한 죄수들의 층입니다. 독 안개와 옥졸들이 계단을 막아섭니다.","teach",[
     task("옥졸들을 밀어내고 내려간다","빠르지만 크게 다칠 수 있다",q=>win(q,"임펠다운의 옥졸 부대",-.02,12)),
     wise("독 안개를 피해 옆길을 찾는다","안전하나 몸에 독이 남는다",50,q=>{if(advance(q,step,10))q.health=Math.max(1,q.health-8);}),wait],["Teach","teach"]);
   }
   if(step===4)return make("살아남은 자만 데려간다","LEVEL 6의 쇠창살 앞에서 티치가 살아남은 죄수만 배에 태우겠다고 말합니다. 비명이 잦아들자 몇 사람이 피 묻은 손을 내밉니다. 배에 자리가 모자라 나머지는 훔친 군함으로 뒤따라오기로 합니다. 누구를 먼저 태울지는 당신에게 맡겨졌습니다.","shiryu",
    Object.entries(CELLS).map(([id,[who,title,desc,log]])=>task(title,desc,q=>{
     if(!advance(q,step,10))return;const x=state(q);x.cell=id;x.recruits=[...new Set([...(x.recruits||[]),...who])];
     if(id==="blade"){q.combat+=4;q.happiness-=5;}if(id==="guile"){q.knowledge+=4;q.relationship=Math.max(0,(q.relationship||0)-4);}if(id==="hulk"){q.combat+=2;q.health=Math.max(1,q.health-5);x.trust=clip(x.trust+4);}
     A.log(log);
    })),["Teach","shiryu"]);
   if(step===5)return news(p,"newera")?tell("두 번째 힘의 수련","티치가 외딴 바위섬에서 흔들흔들 열매의 힘을 다루는 연습을 합니다. 주먹을 뻗을 때마다 바다가 기울고 하늘에 금이 갑니다. 한 사람이 두 열매를 품은 비밀을 알아내려고 낯선 배들이 섬 둘레로 모여듭니다. 당신은 곁에서 할 일을 고릅니다.","teach",[
    task("섬에 오른 염탐꾼들을 막는다","비밀은 지켜도 몸이 상한다",q=>win(q,"두 열매의 비밀을 노리는 해적들",0,13)),
    wise("두 열매의 비밀을 기록한다","배움은 크나 의심을 산다",50,q=>{if(advance(q,step,5))reward(q,0,0,5);}),wait],["Teach","teach"])
    :tell("검은 천막 속의 두 사람","흰수염이 선 채로 숨을 거둔 전장에서 티치가 검은 천을 펼칩니다."+" 한 사람이 두 열매를 품는 일은 누구도 본 적이 없습니다. 힘이 자리 잡을 때까지 곁을 지키거나, 그 비밀을 기록해 둘 수 있습니다.","teach",[
    task("쏟아지는 공격을 막아 선다","천막은 지켜도 몸이 상한다",q=>win(q,"천막으로 몰려드는 흰수염 산하의 해적들",0,13)),
    wise("두 열매의 비밀을 기록한다","배움은 크나 의심을 산다",50,q=>{if(advance(q,step,5))reward(q,0,0,5);}),wait],["Teach","teach"]);
   if(step===6)return hunt("첫 번째 사냥감","티치는 이제 다른 능력자의 힘도 거두어 동료에게 나눠 주겠다고 합니다. 목숨이 다해야 열매가 옮겨 간다는 것을 모두가 알기에 잠시 말이 끊깁니다.",["clear","warp","giant"]);
   if(step===7)return tell("해골 바위의 주인","해적들의 섬 하치노스에는 거대한 해골 바위가 솟아 있습니다. 한때 록스 해적단이 뭉친 이곳을 옛 강자 왕직이 다스립니다. 티치는 이 섬을 새 나라의 첫 땅으로 삼겠다며 배를 댑니다.","teach",[
     task("티치와 정문을 부순다","이기면 이름이 크게 오른다",q=>{if(win(q,"하치노스의 지배자 왕직",-.12,13))settle(q);}),
     {...wise("왕직의 부하들을 돌려세운다","피는 덜 흘려도 뇌물이 든다",55,q=>{if((q.money||0)<BRIBE){hold(q);return;}if(advance(q,step,9)){q.money-=BRIBE;settle(q);}}),req:{knowledge:55,money:BRIBE}},wait],["Hachinosu","teach"]);
   if(step===8){
    const left=WORKS.filter(w=>!dev(s).includes(w[0]));
    const round=["폐허뿐인 새 영토","섬에 모이는 깃발","해적의 나라 하치노스"][Math.min(2,dev(s).length)];
    const body=["차지한 섬에는 무너진 부두와 빈 술통뿐입니다. 티치는 언젠가 이곳을 진짜 나라로 인정받겠다고 큰소리칩니다. 골목마다 옛 주인의 깃발이 찢긴 채 나부낍니다. 살림을 맡은 당신이 무엇부터 할지 정해야 합니다.","소문을 듣고 온 해적들이 해골 바위 아래에 천막을 칩니다. 사람이 늘자 싸움도 빚도 함께 늘어납니다. 바제스는 주먹으로, 라피트는 장부로 해결하자며 맞섭니다. 다음에 손댈 일을 정할 때입니다.","밤마다 불이 켜진 하치노스는 이제 지도에 적힐 만한 섬이 되었습니다. 티치가 해골 바위 꼭대기에서 바다를 굽어봅니다. 아직 비어 있는 곳이 눈에 띕니다. 마지막으로 다질 것을 고릅니다."][Math.min(2,dev(s).length)];
    return make(round,body,"teach",[...left.slice(0,3).map(([id,title,desc,cost])=>({...task(title,desc,q=>{
     const log=work(q,id);if(!log){delay(q);return;}A.log(log);
     if(dev(state(q)).length>=NEED_DEV){if(advance(q,step,8))A.news("해적들의 섬 하치노스, 검은수염의 나라로 불리기 시작하다");}else{reward(q,5,0,0);delay(q);}
    }),...(cost?{req:{money:cost}}:{})})),later],["Hachinosu","teach"]);
   }
   if(step===9)return hunt("신세계의 사냥철","신문마다 능력자가 사라졌다는 기사가 실리고 사람들은 검은수염의 이름을 낮게 부릅니다. 하치노스의 탁자에는 다음 이름을 적은 종이가 놓였습니다.",["power","isle","fox","clear","warp","giant"]);
   if(step===10){
    const law=p.flags?.canonLife?.id==="law"||p.flags?.lawDead||npc(p,"law",/^트라팔가(?:르)? (?:D\. ?워터 ?)?로$/).length>0;
    const foe=law?"신세계의 신예 해적단":"하트 해적단";
    const heart=q=>{A.log(foe+"의 항해 기록과 탁본을 빼앗음");};
    return tell("위너 섬의 습격","위너 섬 앞바다에서 티치의 배가 "+foe+"의 앞길을 막습니다. 노리는 것은 그들이 와노쿠니에서 얻은 붉은 돌의 탁본입니다. 얻은 힘을 시험하려는 동료들이 벌써 뱃머리로 몰려듭니다.","teach",[
     task("동료들과 정면으로 부딪친다","탁본은 얻지만 피를 본다",q=>{if(win(q,foe,-.16,12,"heart")){q.happiness-=5;heart(q);}}),
     {...wise("배의 퇴로를 끊어 탁본만 뺏는다","목숨은 남기고 신뢰는 덜 산다",65,q=>{if(advance(q,step,6,"heart")){state(q).spared=true;heart(q);}})},wait],["Winner Island","Teach"]);
   }
   if(step===11){
    const self=["garp","koby"].includes(p.flags?.canonLife?.id)||p.flags?.garpDead||npc(p,"garp",/^몽키 D\.? 가프$/).length>0;
    const foe=self?"해군 본부의 기습 부대":"가프와 해군 기습 부대";
    const wall=(dev(s).includes("fort")?.08:0)+(s.mercy?.05:0);
    const ice=holds(p,"aokiji"),who=ice?"쿠잔":"시류";
    const hole=self?"군함의 포격에 거리 한쪽이 움푹 꺼지고, ":"하늘에서 떨어진 주먹에 거리 한쪽이 움푹 꺼지고, ";
    return make("불타는 하치노스",(again?(self?"지난번에 포로를 되찾지 못한 해군 부대가":"지난번에 포로를 되찾지 못한 가프의 부대가")+" 배를 모아 다시 하치노스를 덮칩니다. 불탄 거리는 아직 다 고치지 못했습니다. "+hole:(self?"해군의 기습 부대가":"해군의 영웅 가프가 이끄는 부대가")+" 하치노스에 갇힌 포로를 되찾으러 섬을 덮칩니다. "+hole)+(ice?"쿠잔이 얼음을 두르고 앞으로 나섭니다.":"시류가 말없이 칼을 뽑아 앞으로 나섭니다.")+(s.mercy?" 예전에 살려 보낸 이가 미리 귀띔한 덕에 방비할 틈이 있었습니다.":dev(s).includes("fort")?" 당신이 쌓은 포대가 함선들을 막아 냅니다.":" 쌓아 올린 거리가 무너지기 시작합니다."),ice?"aokiji":"shiryu",[
     task(Core.wa(who)+" 광장을 지킨다","이기면 섬의 이름이 오른다",q=>win(q,foe,-.2+wall,13)),
     wise("주민과 창고부터 옮긴다","섬은 남지만 포로를 놓친다",65,q=>{if(advance(q,step,6)){reward(q,0,0,3);q.relationship=clip((q.relationship||0)+4);}}),
     task("해골 바위 안에서 버틴다","몸은 지키지만 싸움이 길어진다",q=>{reward(q,-3,0,2);hold(q);})],["Hachinosu",ice?"aokiji":"shiryu"]);
   }
   if(step===12){
    if(strength(p)<65)return make("IF — 흩어진 마지막 단서","티치가 모아 둔 탁본에 하트 해적단의 것을 더하자 라프텔의 자리가 좁혀집니다. 하지만 마지막 바다로 나서려면 전투력이나 지식을 더 길러야 합니다. 티치는 서두르지 않고 하치노스의 술창고를 열어 동료들을 불러 모읍니다.","teach",[practice,later]);
    return tell("IF — 왕보다 앞선 배","티치가 모아 둔 탁본에 하트 해적단의 것을 더하자 라프텔의 자리가 드러납니다. 티치는 해적왕의 이름보다 그 섬에 남은 진실을 원합니다. 그 비밀을 쥐면 성지의 문도 열 수 있다고 합니다. 같은 곳을 노리는 선단이 뒤를 쫓습니다.","teach",[
     task("뒤쫓는 선단을 바다에 묻는다","길은 열리나 희생이 따른다",q=>{if(win(q,"라프텔을 노리는 해적 연합",-.2,12,"raftel"))q.happiness-=4;}),
     wise("가짜 항로를 흘려 따돌린다","피는 없지만 밤잠을 설친다",75,q=>{if(advance(q,step,9,"raftel"))q.health=Math.max(1,q.health-8);}),wait],["Teach","teach"]);
   }
   if(step===13){
    // 라프텔에 닿은 장면을 먼저 한 번 보여 준다(state.raftel).
    if(!s.raftel){
     const land=(q,how,text)=>{state(q).raftel=how;A.log(text);delay(q);};
     return make("IF — 라프텔에 닿은 배","안개가 걷히고 어느 해도에도 없던 섬 라프텔이 나타납니다. 오래된 돌에는 세계정부가 지운 나라의 이야기와 빈 왕좌에 숨은 주인이 있다는 글이 새겨져 있습니다. 티치는 한참 말이 없다가 배를 잡고 웃습니다. 그는 이 비밀을 어떻게 쓸지 당신에게 묻습니다.","teach",[
      task("돌에 새긴 글을 모두 베낀다","배움은 크지만 밤을 꼬박 새운다",q=>{reward(q,3,0,5);q.health=Math.max(1,q.health-6);land(q,"copy","라프텔에서 세계정부가 숨긴 역사를 베껴 옴");}),
      task("성지로 쳐들어가자고 말한다","선장은 반기지만 마음이 무겁다",q=>{reward(q,6,2,0);q.happiness-=8;land(q,"war","라프텔의 비밀을 쥐고 성지로 가자고 권함");})],["Teach","teach"]);
    }
    if(!readyFinal(p,s))return finalPrep();
    const freed=!!p.flags?.imuDefeated||(p.completedDreams||[]).some(d=>d.id==="overthrow");
    return tell("IF — 세계의 왕, 티치",(freed?"옛 지배자가 사라진 성지 마리조아에는 주인 없는 왕좌만 남았습니다. 그 자리를 막으려는 연합군이 문 앞을 메웁니다.":"어둠과 진동이 붉은 대지를 가르고 검은 깃발이 성지 마리조아에 오릅니다. 아무도 앉아서는 안 된다던 빈 왕좌가 눈앞에 있습니다.")+" 티치가 당신에게 마지막 문을 맡깁니다. 이 문이 열리면 세계는 예전으로 돌아가지 않습니다.","teach",[
     task("티치와 왕좌의 문을 부순다","티치를 세계의 왕으로 만든다",q=>{
      if(!A.battle(freed?"왕좌를 막아선 연합군":"왕좌를 지키는 성지의 군대",-.32+edge(state(q)))){hold(q);return;}
      if(advance(q,step,15)&&complete(q)){q.happiness-=5;A.news("IF — 마샬 D. 티치가 세계의 왕에 올랐다. "+(freed?"옛 정부가 사라진 자리를 그가 차지하자 세계가 다시 숨을 죽였다.":"정부는 무너지지 않은 채 그의 이름 아래 움직이기 시작했다."));A.log("티치를 세계의 왕으로 만들고 하치노스로 돌아옴");}
     }),wait],["Teach","teach"]);
   }
   return null;
   function settle(q){
    const x=state(q),late=INMATES.filter(id=>!(x.recruits||[]).includes(id));
    x.recruits=[...(x.recruits||[]),...late];A.arrive(BASE);A.log("하치노스에서 뒤따라온 LEVEL 6 죄수들과 다시 만남");
   }
   function finalPrep(){
    const list=[practice];
    if(fruits(s).length<NEED_FRUIT){
     const id=Object.keys(PREY).find(k=>!(s.stones||[]).includes(k)&&s.freed!==k&&!owned(p).some(f=>f.startsWith(PREY[k][0])));
     if(id)list.unshift(task("한 번 더 사냥을 나간다","힘은 늘고 마음은 무겁다",q=>{
      if(A.battle(PREY[id][2],PREY[id][4]+edge(state(q)))){state(q).stones.push(id);reward(q,5,0,0);q.happiness-=5;A.log(PREY[id][0]+"의 힘을 빼앗아 "+PREY[id][3][1]+"에게 넘김");}
      delay(q);
     }));
    }
    return make("IF — 왕좌를 앞둔 준비","세계의 왕좌를 노리려면 힘과 신뢰, 동료들에게 나눠 줄 열매가 더 필요합니다. 티치는 서두르다 망한 사내들의 이야기를 안주 삼아 웃습니다. 하치노스의 배들은 조용히 돛을 손봅니다.","teach",[...list,later],["Hachinosu","teach"]);
   }
  },
  // 와노쿠니 소식 뒤에는 쿠잔이 합류한다. 해마다 맞춰 보는 자리(phase)는 상태를 바꾸지 않으므로 여기서만 더한다.
  onYear(q){const x=state(q);if(x&&x.step>=8&&news(q,"wano")&&!npc(q,"aokiji",/^(?:쿠잔|아오키지)$/).length&&!(x.recruits||[]).includes("aokiji")){x.recruits=[...(x.recruits||[]),"aokiji"];return "쿠잔이 검은수염 해적단에 합류함";}},
  dailyScene:P=>{const s=state(P),king=s?.completed;
   return hasBase(P)?{title:king?"왕의 섬에서 보내는 하루":"해골 바위 아래의 하루",body:king?"세계의 왕이 된 티치는 여전히 하치노스에서 체리파이를 먹습니다. 성지에서 온 전령들이 부두에 줄을 섭니다. 누구도 그 앞에서 고개를 들지 못합니다. 오늘 하루는 당신 뜻대로 보낼 수 있습니다.":"하치노스의 술집마다 고함과 웃음이 뒤섞입니다. 해골 바위 위에서는 티치가 다음 사냥 이야기를 늘어놓습니다. 새로 온 해적들은 눈치를 보며 술값을 냅니다. 다음 항해까지 할 일을 고를 수 있습니다.",tags:["Hachinosu"],sdId:"teach"}
    :{title:"검은 돛 아래의 하루",body:"갑판에 빈 술통이 굴러다니고 바제스가 허공에 주먹을 휘두릅니다. 티치는 체리파이를 베어 물며 신문을 넘깁니다. 돛대 위에서는 반 오거가 말없이 총구를 닦습니다. 다음 목적지까지 할 일을 고를 수 있습니다.",tags:["Teach"],sdId:"teach"};},
  duties:({p,finish,choice,guarded,valid,A})=>{
   const s=state(p),next=(s.step>8||s.completed)&&WORKS.find(w=>!dev(s).includes(w[0]));
   return [
    choice("바제스와 주먹을 겨룬다","힘이 붙지만 멍이 든다",guarded(valid,q=>{finish(q,2,3,0);q.health=Math.max(1,q.health-3);})),
    choice("라피트와 정보를 정리한다","배움은 크나 지루하다",guarded(valid,q=>{finish(q,2,0,3);q.happiness-=4;})),
    choice("티치와 밤새 술을 마신다","신뢰를 얻고 속을 버린다",guarded(valid,q=>{finish(q,5,0,0);q.health=Math.max(1,q.health-5);})),
    ...(next?[{...choice(next[1],next[2],guarded(valid,q=>{const log=work(q,next[0]);if(log){finish(q,3,0,0);A.log(log);}})),...(next[3]?{req:{money:next[3]}}:{})}]:[])
   ];}
 };
});
});
