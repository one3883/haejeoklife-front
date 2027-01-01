/* Ongoing general-mode legacy activities. A single guarded event per visit to
   the hub or per project cycle; state lives in the existing life save. */
(function(root){
"use strict";
const cap=(x,max=100)=>Math.max(0,Math.min(max,Number(x)||0));
const num=x=>Number(x)||0;
const cash=x=>Math.max(0,Math.round(num(x))).toLocaleString("ko-KR")+" 베리";
const gauge=x=>"▰".repeat(Math.round(cap(x)/10))+"▱".repeat(10-Math.round(cap(x)/10))+" "+Math.round(cap(x));
const tiers=["독립 해적","그랜드 라인 해적","신세계 선장","사황","해적왕"];
const bounty=[8000000,90000000,650000000,3200000000,5500000000];
const trials=["해적단을 이끌고 그랜드 라인에 도전","신세계의 거친 바다에서 살아남기","강대한 해적 연합을 꺾어 사황의 자리에 오르기","마지막 섬의 단서를 모아 해적왕에 도전"];
const business={
 dojo:{name:"검술 도장",cost:400000,income:160000,people:"수련생"},
 tavern:{name:"술집",cost:300000,income:120000,people:"단골"},
 shipyard:{name:"조선소",cost:950000,income:280000,people:"고객"},
 orphanage:{name:"고아원",cost:240000,income:0,people:"아이들"},
 school:{name:"학교",cost:350000,income:0,people:"학생"}
};
const titleLabels={king:"해적왕",emperor:"사황",sword:"세계 최강의 검사"};
/* 조사: 마지막 글자의 받침으로 고른다(영문·숫자는 받침 없음으로 본다). */
const batchim=w=>{const c=String(w||"").trim().slice(-1).charCodeAt(0);return c>=0xac00&&c<=0xd7a3?(c-0xac00)%28:0;};
const josa=(w,yes,no)=>batchim(w)?yes:no;
const eul=w=>josa(w,"을","를"),ga=w=>josa(w,"이","가"),eun=w=>josa(w,"은","는"),ro=w=>{const b=batchim(w);return b&&b!==8?"으로":"로";};

/* ── 제자의 길 ──
 * 제자는 스승이 걸어온 길을 따른다. 해적·해군·혁명군 경력이면 그 길로, 아니면 스승의 직업이나 가장 뛰어난 기술로.
 * 예전 저장의 제자(path 없음)는 해적의 길로 이어 간다. */
const ART_JOB={검술:"검사",무투술:"무도가",요리:"요리사",의술:"의사",장사:"상인",제작:"장인",항해술:"항해사",학문:"학자"};
const PATHS={
 pirate:{who:"해적",trainee:"해적 견습",aff:"해적",hub:"다음 세대의 해적왕을 키운다",combat:true,bounty:true,
  tiers,trials,skill:"검술",haki:"패기",
  meet:"열여섯 살의 젊은이가 당신을 찾아와 자신도 해적왕이 되겠다는 꿈을 털어놓습니다.",
  teach:["검술의 기초를 가르친다","패기를 가르친다"],
  gear:{title:"제자에게 작은 선박을 마련해 준다",desc:"출항 시 유리 · 30만 베리",log:n=>n+"에게 출항할 배를 마련해 줌"},
  launch:{title:"제자의 출항을 허락한다",ready:"준비한 배로 출항",bare:"동료와 작은 배를 마련하여 출항",news:n=>n+" 해적단 출항",log:n=>n+ga(n)+" 독립 해적으로 출항함"},
  prep:"스스로 바다를 누빌 수 있도록 준비를 돕습니다.",
  help:{title:"직접 출항해 제자를 돕는다",foe:"제자를 위협하는 신세계의 해적 선장"},
  fail:n=>n+"의 도전이 실패함. 동료들과 물러나 다시 준비 중이다.",
  ach:{3:"사황의 스승",4:"해적왕의 스승"},
  final:{title:"꿈을 이룬 제자의 귀환",body:"해적왕이 된 제자가 스승에게 마지막 대련을 청합니다.",done:"해적왕의 스승",
   win:"해적왕이 된 제자와 대련하여 승리함",lose:"해적왕이 된 제자의 성장을 인정함",cheer:"해적왕이 된 제자와 재회함"}},
 navy:{who:"해군",trainee:"해군 훈련생",aff:"해군",hub:"다음 세대의 해군을 키운다",combat:true,bounty:false,
  tiers:["해군 본부 사관","본부 대령","해군 중장","해군 대장","해군 원수"],
  trials:["지부에서 해적 토벌의 공을 세우기","본부 작전을 지휘해 성공시키기","신세계 해역에서 함대를 이끌기","대장으로서 큰 전쟁을 막아 내기"],
  skill:"무예",haki:"패기",
  meet:"열여섯 살의 젊은이가 당신을 찾아와 바다의 정의를 지키는 해군이 되고 싶다고 털어놓습니다.",
  teach:["무예의 기초를 가르친다","패기를 가르친다"],
  gear:{title:"입대 추천서와 장비를 마련해 준다",desc:"입대 시 유리 · 30만 베리",log:n=>n+"에게 추천서와 장비를 마련해 줌"},
  launch:{title:"제자의 해군 입대를 허락한다",ready:"추천서를 들고 본부로 입대",bare:"지부 신병으로 입대",news:n=>n+", 해군 본부 사관으로 임관",log:n=>n+ga(n)+" 해군에 입대함"},
  prep:"해군 본부에서 버틸 수 있도록 준비를 돕습니다.",
  help:{title:"직접 나서 제자의 작전을 돕는다",foe:"제자의 함대를 노리는 신세계의 해적 선장"},
  fail:n=>n+"의 작전이 실패함. 부대를 추슬러 다시 준비 중이다.",
  ach:{3:"해군 대장의 스승",4:"해군 원수의 스승"},
  final:{title:"원수가 된 제자의 방문",body:"해군 원수가 된 제자가 스승에게 마지막 대련을 청합니다.",done:"해군 원수의 스승",
   win:"해군 원수가 된 제자와 대련하여 승리함",lose:"해군 원수가 된 제자의 성장을 인정함",cheer:"해군 원수가 된 제자와 재회함"}},
 revolution:{who:"혁명군",trainee:"혁명군 견습",aff:"혁명군",hub:"다음 세대의 혁명가를 키운다",combat:true,bounty:false,
  tiers:["혁명군 대원","혁명군 지부 간부","혁명군 군대장","혁명군 참모","혁명군 최고 간부"],
  trials:["압제받는 섬 하나를 해방하기","여러 왕국에 혁명의 불씨를 퍼뜨리기","세계정부의 요충지 작전을 성공시키기","세계를 뒤흔드는 해방 작전을 이끌기"],
  skill:"무예",haki:"정보술",
  meet:"열여섯 살의 젊은이가 당신을 몰래 찾아와 세상을 바꾸는 혁명가가 되고 싶다고 털어놓습니다.",
  teach:["무예의 기초를 가르친다","잠입과 정보술을 가르친다"],
  gear:{title:"은신처와 연락망을 마련해 준다",desc:"합류 시 유리 · 30만 베리",log:n=>n+"에게 은신처와 연락망을 마련해 줌"},
  launch:{title:"제자의 혁명군 합류를 허락한다",ready:"마련한 연락망으로 합류",bare:"홀로 연락책을 찾아 합류",news:null,log:n=>n+ga(n)+" 혁명군에 합류함"},
  prep:"세계정부의 눈을 피해 움직일 수 있도록 준비를 돕습니다.",
  help:{title:"직접 나서 제자를 빼낸다",foe:"제자를 추적하는 사이퍼 폴 요원"},
  fail:n=>n+"의 작전이 실패함. 은신처로 물러나 다시 준비 중이다.",
  ach:{3:"혁명군 참모의 스승",4:"혁명군 최고 간부의 스승"},
  final:{title:"해방을 이끈 제자의 방문",body:"혁명군 최고 간부가 된 제자가 스승에게 마지막 대련을 청합니다.",done:"혁명군 최고 간부의 스승",
   win:"혁명군 최고 간부가 된 제자와 대련하여 승리함",lose:"혁명군 최고 간부가 된 제자의 성장을 인정함",cheer:"혁명군 최고 간부가 된 제자와 재회함"}}
};
function craftPath(art,label){
 const L=label||ART_JOB[art]||"장인",A=art||"솜씨";
 const tiersC=["독립한 "+L,"마을에서 이름난 "+L,"바다 건너 이름난 "+L,"그랜드 라인에 이름난 "+L,"세계 제일의 "+L];
 return {who:L,trainee:L+" 견습",aff:"민간인",hub:"다음 세대의 "+L+eul(L)+" 키운다",combat:false,bounty:false,art:A,label:L,
  tiers:tiersC,trials:["첫 손님들에게 인정받기","이웃 섬까지 이름을 알리기","그랜드 라인의 큰 의뢰를 해내기","세계가 인정하는 걸작을 남기기"],
  skill:A,haki:"안목",
  meet:"열여섯 살의 젊은이가 당신을 찾아와 당신 같은 "+L+ga(L)+" 되고 싶다며 "+A+eul(A)+" 배우게 해 달라고 합니다.",
  teach:[/의 일$/.test(A)?A+eul(A)+" 기초부터 가르친다":A+"의 기초를 가르친다","보는 눈을 길러 준다"],
  gear:{title:"제자에게 쓸 만한 도구를 마련해 준다",desc:"독립 시 유리 · 30만 베리",log:n=>n+"에게 일할 도구를 마련해 줌"},
  launch:{title:"제자의 독립을 허락한다",ready:"마련한 도구로 일터를 엶",bare:"빌린 도구로 일터를 엶",news:n=>n+", 자신의 일터를 열고 독립",log:n=>n+ga(n)+" 독립해 자신의 일터를 엶"},
  prep:"혼자서도 일을 해낼 수 있도록 준비를 돕습니다.",
  help:{title:"직접 찾아가 제자의 일을 돕는다",foe:null},
  fail:n=>n+"의 도전이 실패함. 일터를 추슬러 다시 준비 중이다.",
  ach:{3:"이름난 "+L+"의 스승",4:"세계 제일의 "+L+"의 스승"},
  final:{title:"세계 제일이 된 제자의 방문",body:"세계 제일의 "+L+ga(L)+" 된 제자가 스승에게 마지막으로 솜씨를 겨뤄 보자고 청합니다.",done:"세계 제일의 "+L+"의 스승",
   win:"세계 제일이 된 제자와 솜씨를 겨뤄 이김",lose:"세계 제일이 된 제자의 솜씨를 인정함",cheer:"세계 제일이 된 제자와 재회함"}};
}
/* ── 제자의 첫 가게 ──
 * 민간의 길에서 제자가 독립할 때 스승의 대표 솜씨를 물려줄지, 제자 자신의 것을 밀어줄지 고른다.
 * 고른 방식은 pupil.legacy에 남고, 나중에 가게에 들르면 메뉴판과 손님 반응이 달라진다. */
const SHOP={
 요리:{place:"가게",board:"메뉴판",item:"요리",guest:"손님",look:"맛보고",title:"첫 가게의 메뉴판",
  sig:["해물 스튜","고기 덮밥","생선 조림","바다왕류 꼬치구이"],own:["불꽃 볶음밥","열대 과일 카레","얼음 과일 셔벗","구름 반죽 만두"]},
 의술:{place:"진료소",board:"진료 안내판",item:"처방",guest:"환자",title:"첫 진료소의 안내판",
  sig:["약초 달임 탕약","뼈 붙이는 고약","해열 찜질법"],own:["바닷바람 호흡 치료","끓인 술 소독법","아이도 먹는 단맛 약"]},
 장사:{place:"상점",board:"진열대",item:"상품",guest:"손님",title:"첫 상점의 진열대",
  sig:["정직한 저울의 곡물","오래 쓰는 생활 잡화","믿을 만한 소금"],own:["먼 섬의 진귀한 향신료","날씨 따라 바뀌는 특가 꾸러미","바다 건너 온 찻잎"]},
 제작:{place:"공방",board:"진열장",item:"물건",guest:"의뢰인",title:"첫 공방의 진열장",
  sig:["튼튼한 무쇠 냄비","손에 붙는 연장","물 새지 않는 나무 통"],own:["접는 휴대 공구","조개껍데기 등불","태엽 장난감"]},
 항해술:{place:"해도 공방",board:"해도 진열대",item:"해도",guest:"선장",title:"첫 해도 공방의 진열대",
  sig:["안전한 연안 항로도","조류 시간표"],own:["폭풍을 비켜 가는 새 항로도","별자리로 읽는 야간 항로도"]},
 학문:{place:"서당",board:"강의 시간표",item:"강의",guest:"학생",title:"첫 서당의 시간표",
  sig:["바다의 역사 강의","글과 셈의 기초"],own:["옛 비문 읽기 강의","날씨를 맞히는 학문"]},
 검술:{place:"도장",board:"수련 시간표",item:"수련법",guest:"수련생",title:"첫 도장의 수련 시간표",
  sig:["스승의 기본 자세","천 번 내려치기"],own:["물 위에서 하는 발놀림","눈을 감고 겨루는 수련"]},
 무투술:{place:"도장",board:"수련 시간표",item:"수련법",guest:"수련생",title:"첫 도장의 수련 시간표",
  sig:["스승의 기본 품새","바위 밀기 단련"],own:["파도 타는 몸놀림","맨손 낙법 수련"]}
};
const shopOf=art=>SHOP[art]||{place:"일터",board:"간판",item:"솜씨",guest:"손님",title:"첫 일터의 간판",
 sig:["스승에게 배운 솜씨","손에 익은 옛 방식"],own:["제자가 고안한 새 방식","젊은 감각의 새 솜씨"]};
const pickBy=(arr,seed)=>arr[[...String(seed)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%arr.length];
const q=w=>"'"+w+"'";
/* 고른 방식에 따른 성공률 보정: 물려주면 초반에 유리, 밀어주면 이름이 난 뒤에 유리 */
const legacyBonus=(x)=>!x?.legacy?0:x.legacy.style==="heir"?(x.rank<1?.10:x.rank>=2?-.05:0):(x.rank<1?-.08:x.rank>=2?.08:0);
function shopBoard(x,n){
 const L=x.legacy,V=shopOf(L.art),r=x.rank,lines=[];
 if(L.style==="heir"){
  lines.push("★ "+(r>=4?"원조 ":"")+"스승의 "+L.sig);
  if(r>=2)lines.push("· 오늘의 특선 — "+L.own);
 }else{
  lines.push("★ "+L.own);
  if(r>=3)lines.push("· 스승의 "+L.sig+" (한정)");
 }
 const tier=r>=4?2:r>=2?1:0;
 const react=L.style==="heir"?[
  "옛 단골들이 \"그 사람 솜씨 그대로네\" 하며 반깁니다. 다만 "+n.name+"의 이름을 기억하는 "+V.guest+"은 아직 드뭅니다.",
  "먼 섬에서 온 "+V.guest+"들이 당신의 "+q(L.sig)+eul(L.sig)+" 찾아 줄을 섭니다. 젊은 "+V.guest+" 몇은 늘 같은 "+V.board+"라며 고개를 갸웃합니다.",
  "세계 곳곳에서 온 "+V.guest+"들이 전설의 솜씨를 잇는 집이라며 찾아옵니다. 벽에는 젊은 날의 당신을 그린 그림이 걸려 있습니다."
 ]:[
  "낯선 "+V.item+" 이름 앞에서 망설이는 "+V.guest+"이 많습니다. 그래도 한 번 겪어 본 사람은 다시 찾아옵니다.",
  "젊은 "+V.guest+"들이 "+q(L.own)+" 때문에 바다를 건너옵니다. 이 "+V.place+"에 당신의 솜씨가 배어 있다는 걸 아는 사람은 거의 없습니다.",
  "바다 곳곳에 "+q(L.own)+eul(L.own)+" 흉내 낸 "+V.place+"들이 생겼습니다. "+n.name+eun(n.name)+" 손님들에게 \"처음 저를 믿어 준 분\"이라며 당신을 소개합니다."
 ];
 return {lines,react:react[tier],V};
}
/* 스승(플레이어)의 경력으로 제자의 길을 정한다. 현재 신분 → 은퇴 전 직업 → 가장 오래 걸은 경력 순서로 본다. */
function careerOf(P){
 const st=P?.status,last=P?.flags?.retirementCareer?.job||"";
 if(["해적","해군","혁명군"].includes(st))return st;
 const pick=j=>/혁명/.test(j)?"혁명군":/해군/.test(j)?"해군":/해적/.test(j)?"해적":null;
 const byLast=pick(last);if(byLast)return byLast;
 const mem=Object.entries(P?.careerMemory||{}).sort((a,b)=>num(b[1]?.years)-num(a[1]?.years));
 for(const [k] of mem){const v=pick(k);if(v)return v;}
 return null;
}
const SKILL_ARTS=["요리","의술","장사","제작","항해술","검술","무투술"];
function craftOf(P,skillOf){
 const job=String((P?.job&&P.job!=="은퇴자"?P.job:P?.flags?.retirementCareer?.job)||"").replace(/\s*견습$/,"");
 const fromJob=Object.entries(ART_JOB).find(([,j])=>j===job);
 if(fromJob)return {art:fromJob[0],label:job};
 const lv=a=>num(skillOf?skillOf(a):P?.kid?.skills?.[a]);
 const best=SKILL_ARTS.slice().sort((a,b)=>lv(b)-lv(a))[0];
 if(job&&!/은퇴|민간|무직|천룡인|노예/.test(job)&&lv(best)<40)return {art:job+"의 일",label:job};
 if(lv(best)>=20&&lv(best)>=num(P?.knowledge)/2)return {art:best,label:ART_JOB[best]};
 return {art:"학문",label:"학자"};
}
function pathFor(P,skillOf){
 const c=careerOf(P);
 if(c==="해적")return {kind:"pirate"};if(c==="해군")return {kind:"navy"};if(c==="혁명군")return {kind:"revolution"};
 return {kind:"craft",...craftOf(P,skillOf)};
}
/* 저장된 제자의 길(없으면 예전 제자 = 해적)을 실제 표로 바꾼다. */
const pathOf=x=>!x?.path||x.path.kind==="pirate"?PATHS.pirate:x.path.kind==="craft"?craftPath(x.path.art,x.path.label):PATHS[x.path.kind]||PATHS.pirate;
function eligible(P){
 return !!P&&P.age>=60&&!P.story&&!P.flags?.storyMode&&!P.flags?.storyFinale?.terminal&&!P.flags?.cpInfiltration&&!P.flags?.cpDispatch&&!P.flags?.pendingDeath&&!P.flags?.impelDown&&!/노예|수감/.test(P.job||"")&&P.health>0;
}
function state(P){
 P.flags||={};const s=P.flags.elderLegacy||={v:1,turn:0,nextAge:P.age,focus:null,pupil:null,business:null,crew:null,visited:[],titles:{},defenses:0,record:[]};
 s.visited||=[];s.titles||={};s.record||=[];return s;
}
const alive=(P,id)=>(P.npcs||[]).find(n=>n.id===id&&n.alive!==false);
const currentClaim=(P,key)=>key==="king"?!!(P.flags?.pirateKingAchieved||P.flags?.raftel):key==="emperor"?!!P.flags?.emperor:!!P.flags?.bestSword;
const titleKeys=P=>["king","emperor","sword"].filter(key=>currentClaim(P,key)||P.flags?.elderLegacy?.titles?.[key]?.lost);
function badge(P){
 const t=P.flags?.elderLegacy?.titles;if(!t)return null;
 const active=["king","emperor","sword"].filter(k=>currentClaim(P,k)&&!t[k]?.lost);
 if(active.includes("king"))return "해적왕";
 if(active.length)return active.map(k=>titleLabels[k]).join(" · ");
 const lost=["king","emperor","sword"].find(k=>t[k]?.lost);return lost?"전 "+titleLabels[lost]:null;
}
function setClaim(P,s,key,lost){
 const t=s.titles[key]||={defenses:0};t.lost=lost;
 if(key==="emperor")P.flags.emperor=!lost;
 if(key==="sword")P.flags.bestSword=!lost;
 // Pirate King is a historical achievement (and Raftel discovery); preserve it
 // for the dream/history/score systems. The current public badge is separate.
 if(!lost)t.defenses++;
}
function createAdapter(A={}){
 const rand=()=>A.random?A.random():Math.random();
 const say=(P,s,line,award)=>{
  s.record.push({age:P.age,text:line});if(s.record.length>40)s.record.shift();
  A.log?.(line);A.chron?.(line);if(award)A.achievement?.(award);
 };
 const news=(line)=>A.news?.(line);
 const canLand=P=>!P.worldMap?.voyage&&!/근해|먼 바다|환승/.test(P.place?.name||"")&&P.place?.name!=="리버스 마운틴";
 const canBusiness=P=>canLand(P)&&(P.status==="민간인"||P.job==="은퇴자");
 const candidates=P=>(P.npcs||[]).filter(n=>n.alive!==false&&n.age/(n.scale||1)>=18&&(n.isCrewCompanion===true||(P.flags?.crewCompanions||[]).includes(n.id)||n.role==="동료"&&n.isCrewCompanion!==false)&&(!n.partyName||n.partyName===P.crew)).sort((a,b)=>num(b.rel)-num(a.rel)).slice(0,3);
 const canTransfer=P=>P.status==="해적"&&P.rankTitle==="선장"&&P.flags?.ownCrew&&!!P.crew&&!!P.vessel&&candidates(P).length>0;
 const visitCandidates=(P,s)=>[...new Set(P.visitedPlaces||[])].filter(n=>n&&!(s.visited||[]).includes(n)&&!/근해|먼 바다|리버스 마운틴|미상|임펠다운|라프텔|페어리 바스/.test(n));
 function updatePupil(P,x,n){
  n.elderLegacyPupil=true;n.power=Math.max(num(n.power),cap(x.skill+x.haki*.35));n.rel=cap(n.rel);
  const W=pathOf(x);
  if(x.rank>=0){n.indep=true;n.mapFollow=false;n.isCrewCompanion=false;n.job=W.combat?W.who:W.label;n.aff=W.aff;n.title=W.tiers[x.rank];n.rank=W.tiers[x.rank];if(W.bounty)n.bounty=bounty[x.rank];}
 }
 function crewOutcome(P,s,x,n,bonus=0,result=null){
  const odds=Math.min(.86,.30+x.power*.006);
  if(result===null?rand()<Math.min(.94,odds+bonus):result){
   x.victories++;x.power=cap(x.power+5);x.bounty+=150000000;
   n.bounty=x.bounty;n.title="선장";n.rank=x.victories>=5?"신세계의 강력한 함대":"신세계 선장";
   news(x.name+ga(x.name)+" 세력을 넓힘");say(P,s,x.name+"의 새로운 항해가 성공함");
  }else{x.losses++;x.power=cap(x.power+3);say(P,s,x.name+ga(x.name)+" 해전에서 물러나 선박을 수리함");}
  x.nextReport=P.age+3;
 }
 function tick(P){
  const s=P?.flags?.elderLegacy,x=s?.crew;
  if(!s||!x||x.closed||!eligible(P)||s.focus==="crew")return;
  const n=alive(P,x.captain);
  if(!n){x.closed=true;say(P,s,x.captainName+"의 생이 끝났다는 소식을 들음");return;}
  if(P.age>=(x.nextReport??P.age+3)){crewOutcome(P,s,x,n);}
  else if(x.nextReport==null)x.nextReport=P.age+3;
 }
 function scene(P){
  if(!eligible(P))return null;
  const s=state(P);if(P.age<s.nextAge)return null;
  const age=P.age,turn=s.turn,focus=s.focus;
  const valid=()=>eligible(P)&&(!A.current||A.current()===P)&&P.flags.elderLegacy===s&&P.age===age&&s.turn===turn&&s.focus===focus&&P.age>=s.nextAge;
  const done=(next=focus,wait=2)=>{s.focus=next;s.turn++;s.nextAge=P.age+wait};
  const choice=(title,desc,run,cost=0,allowed=()=>true)=>({title,desc,...(cost?{req:{money:cost}}:{}),run:()=>{
   if(!valid()||!allowed()||(cost>0&&num(P.money)<cost))return false;
   // No mutations before a shared battle call; tactical combat can suspend and
   // replay the choice. Costs are only used by noncombat choices.
   if(cost)P.money-=cost;
   run();return true;
  }});
  const other=(c,...names)=>c&&Object.assign(c,{_rawGain:names}); // 제자에게 가는 수치
  const menu=()=>choice("다른 활동을 살펴본다","진행 중인 기록은 유지한다.",()=>{done(null,1)});
  const ev=(key,title,body,choices,opts={})=>({key:"saga_elder_"+key+"_"+age+"_"+turn,title,body,choices:choices.filter(Boolean),essential:true,major:true,saga:true,minAge:60,valid,callbackValid:valid,...opts});
  const open=key=>{done(key,0);const next=scene(P);if(next&&A.followUp)A.followUp(next);};
  const pupil=s.pupil&&alive(P,s.pupil.npc);
  if(!focus){
   const W0=pupil?pathOf(s.pupil):s.pupilPath?pathOf({path:s.pupilPath}):pathOf({path:pathFor(P,A.skill)});
   const choices=[choice(pupil?"제자 "+pupil.name+"의 성장 돕기":W0.hub,W0.combat?"수련 · 독립 · 성장 소식":"솜씨 · 독립 · 성장 소식",()=>{if(!pupil)s.pupilPath=pathFor(P,A.skill);open("pupil");})];
   if(titleKeys(P).length)choices.push(choice("전설에게 도전하는 신세대를 만난다","칭호 방어 또는 되찾기",()=>open("legend")));
   if(s.business||canBusiness(P))choices.push(choice(s.business?s.business.name+" 운영":"새로운 사업을 시작한다","사업 성장 · 수입 또는 지역 공헌",()=>open("business")));
   if((s.crew&&!s.crew.closed)||(!s.crew&&canTransfer(P)))choices.push(choice(s.crew?s.crew.name+"의 소식을 확인한다":"해적단의 다음 선장을 정한다","실제 선장직을 넘기고 해적단을 관찰",()=>open("crew")));
   if(visitCandidates(P,s).length||s.returnTo||s.revisitTarget)choices.push(choice("지나온 바다와 인연을 돌아본다","실제로 방문했던 섬과 인연의 후일담",()=>open("revisit")));
   choices.push(choice("지금은 쉬고 싶다","건강 +4 · 3년 뒤 다시 선택",()=>{P.health=cap(num(P.health)+4);done(null,3)}));
   const recent=s.record.slice(-2).map(r=>r.text).join("\n");
   return ev("hub","새로운 삶의 장","이제 남은 세월을 무엇에 쓸지 정할 수 있습니다."+(recent?"\n\n최근 소식\n"+recent:""),choices);
  }
  if(focus==="pupil"){
   if(!pupil){
    const old=(P.npcs||[]).find(n=>n.alive!==false&&n.role==="제자"&&!n.elderLegacyPupil);
    const path=s.pupilPath||(s.pupilPath=pathFor(P,A.skill));
    // 예전 제자가 배우던 기예가 있으면 그 기예를 잇는다(민간의 길일 때).
    const oldPath=old&&path.kind==="craft"&&old.discArt&&!/^(무예|검술)$/.test(old.discArt)?{kind:"craft",art:old.discArt,label:(old.discArt.match(/^(.+)의 일$/)||[])[1]||ART_JOB[old.discArt]||path.label}:path;
    const W=pathOf({path}),WO=pathOf({path:oldPath});
    const accept=n=>{
     const use=n?oldPath:path,U=pathOf({path:use});
     if(!n)n=A.makePupil?.({job:U.trainee,aff:U.aff,art:U.skill});if(!n){done(null,2);return;}
     s.pupil={npc:n.id,path:use,skill:Math.max(22,Math.min(45,num(n.power))),haki:5,ship:false,rank:-1,losses:0,attempts:0,successes:0,final:false};
     delete s.pupilPath;
     n.role="제자";n.title="제자";n.rel=Math.max(65,num(n.rel));n.discArt=U.skill;n.elderLegacyPupil=true;n.indep=false;n.pathChosen=true;
     updatePupil(P,s.pupil,n);say(P,s,n.name+eul(n.name)+" 다음 세대의 "+U.who+ro(U.who)+" 지도하기 시작함");done("pupil",1)
    };
    return ev("pupil_meet","다음 세대의 꿈",old?old.name+ga(old.name)+" 스승의 도움을 받아 "+(WO.combat?"자신만의 길을 떠나고":"한 사람의 "+WO.label+ga(WO.label)+" 되고")+" 싶다고 합니다.":W.meet,[
     old&&choice(old.name+"의 꿈을 돕는다","기존 제자 기록 유지",()=>accept(old)),
     choice("젊은이를 제자로 받아들인다","새로운 인연을 실제로 맺는다",()=>accept(null)),menu()]);
   }
   const x=s.pupil,n=pupil,W=pathOf(x);
   const stats=n.name+" · "+(x.rank<0?"독립 전":W.tiers[x.rank])+(x.legacy?" · "+(x.legacy.style==="heir"?"스승의 솜씨를 잇는 ":"자기 솜씨로 선 ")+shopOf(x.legacy.art).place:"")+"\n"+W.skill+" "+gauge(x.skill)+"\n"+W.haki+" "+gauge(x.haki)+(W.bounty?"\n현상금 "+cash(x.rank<0?0:bounty[x.rank]):"")+"\n도전 "+x.successes+"승 "+x.losses+"패";
   const train=(type,gain)=>{const label=type==="haki"?W.haki:W.skill;x[type]=cap(x[type]+gain);n.rel=cap(num(n.rel)+3);updatePupil(P,x,n);say(P,s,n.name+"의 "+label+ga(label)+" 성장함");done("pupil",2)};
   if(x.rank<0&&x.launching&&!W.combat){
    const V=shopOf(W.art),sig=pickBy(V.sig,n.id+"s"),own=pickBy(V.own,n.id+"o");
    const launch=(style)=>{
     delete x.launching;x.rank=0;x.legacy={style,art:W.art,sig,own,age:P.age,seen:-1};
     if(style==="heir"){P.happiness=cap(num(P.happiness)+3);x.haki=cap(x.haki+4);}
     else{n.rel=cap(num(n.rel)+6);x.skill=cap(x.skill+4);P.happiness=cap(num(P.happiness)-2);}
     updatePupil(P,x,n);if(W.launch.news)news(W.launch.news(n.name));
     say(P,s,W.launch.log(n.name)+(style==="heir"?" · 스승의 "+sig+eul(sig)+" 물려줌":" · "+own+eul(own)+" 앞세움"));done("pupil",2);
    };
    return ev("pupil_launch",V.title,n.name+ga(n.name)+" 드디어 자신의 "+V.place+eul(V.place)+" 엽니다. 문을 열기 전날 밤, 빈 "+V.board+" 앞에서 제자가 묻습니다. \"첫 줄에는 무엇을 올릴까요?\" 당신의 대표 "+V.item+"인 "+q(sig)+eul(sig)+" 물려줄 수도, 제자가 몰래 다듬어 온 "+q(own)+eul(own)+" 밀어줄 수도 있습니다.",[
     choice("대표 "+V.item+eul(V.item)+" 물려준다","첫 손님은 쉽게 모이지만 제자의 색은 옅어진다",()=>launch("heir")),
     choice("제자의 "+V.item+eul(V.item)+" 밀어준다","처음엔 고전하지만 제자만의 이름이 생긴다",()=>launch("own"))],{dialogueNpcId:n.id});
   }
   if(x.visiting&&x.legacy&&x.rank>=0){
    const {lines,react,V}=shopBoard(x,n);
    const leave=(line)=>{delete x.visiting;x.legacy.seen=x.rank;say(P,s,line);done("pupil",1)};
    return ev("pupil_shop_visit",n.name+"의 "+V.place,V.board+"\n"+lines.join("\n")+"\n\n"+react,[
     choice("손님처럼 조용히 "+(V.look||"둘러보고")+" 간다","마음이 따뜻해지지만 제자는 몰래 다녀간 걸 서운해한다",()=>{P.happiness=cap(num(P.happiness)+5);n.rel=cap(num(n.rel)-1);leave(n.name+"의 "+V.place+"에 손님처럼 들렀다 감");}),
     x.legacy.style==="heir"
      ?choice("안쪽에 들어가 한 수 거든다","제자는 반기지만 노구가 고되다",()=>{x.skill=cap(x.skill+4);n.rel=cap(num(n.rel)+3);P.health=cap(num(P.health)-3);leave(n.name+"의 "+V.place+"에서 옛 솜씨를 한 수 거듦");})
      :choice("제자의 "+V.item+"에 쓴소리를 남긴다","솜씨는 늘지만 제자가 서운해한다",()=>{x.skill=cap(x.skill+7);n.rel=cap(num(n.rel)-4);leave(n.name+"의 "+V.item+"에 쓴소리를 남김");})],{dialogueNpcId:n.id});
   }
   const visit=x.legacy&&x.rank>=0&&x.legacy.seen!==x.rank&&choice("제자의 "+shopOf(x.legacy.art).place+"에 들른다",shopOf(x.legacy.art).board+"과 "+shopOf(x.legacy.art).guest+"들의 반응을 본다",()=>{x.visiting=true;done("pupil",0);A.followUp?.(scene(P));});
   if(x.rank<0)return ev("pupil_train","제자의 독립 준비",stats+"\n\n"+W.prep,[
    other(choice(W.teach[0],W.skill+" +14",()=>train("skill",14)),W.skill),
    choice(W.teach[1],W.haki+" +12",()=>train("haki",12)),
    !x.ship&&choice(W.gear.title,W.gear.desc,()=>{x.ship=true;say(P,s,W.gear.log(n.name));done("pupil",1)},300000),
    x.skill>=35&&choice(W.launch.title,x.ship?W.launch.ready:W.launch.bare,()=>{if(!W.combat){x.launching=true;done("pupil",0);A.followUp?.(scene(P));return;}x.rank=0;updatePupil(P,x,n);if(W.launch.news)news(W.launch.news(n.name));say(P,s,W.launch.log(n.name));done("pupil",2)}),menu()],{dialogueNpcId:n.id});
   if(x.rank===4){
    const F=W.final;
    if(x.final)return ev("pupil_completed",F.done,stats+"\n\n이제 제자는 자신의 시대를 살아가고 있습니다.",[other(choice("제자의 방문을 반갑게 맞는다","행복 +6 · 관계 +6",()=>{P.happiness=cap(num(P.happiness)+6);n.rel=cap(num(n.rel)+6);done(null,4)}),"관계"),visit,menu()]);
    return ev("pupil_final",F.title,stats+"\n\n"+F.body,[
     W.combat?P.health>=30&&choice("마지막 대련을 받아들인다","비치명적 실전 전투",()=>{const win=A.battle?.(n.name+" (제자)",-.26,true);x.final=true;n.rel=cap(num(n.rel)+6);say(P,s,win?F.win:F.lose,"두 세대의 마지막 승부");done(null,3)})
      :choice("마지막 솜씨 겨루기를 받아들인다","지면 스승의 체면이 깎인다",()=>{const win=rand()<.35;x.final=true;n.rel=cap(num(n.rel)+6);if(!win)P.happiness=cap(num(P.happiness)-3);say(P,s,win?F.win:F.lose,"두 세대의 마지막 승부");done(null,3)}),
     other(choice("꿈을 이룬 제자를 축하한다","행복 +10 · 관계 +10",()=>{x.final=true;P.happiness=cap(num(P.happiness)+10);n.rel=cap(num(n.rel)+10);say(P,s,F.cheer);done(null,3)}),"관계")],{dialogueNpcId:n.id});
   }
   const target=W.trials[x.rank],danger=x.failStreak>=2;
   const chance=Math.max(.05,cap(28+x.skill*.42+x.haki*.25+(x.ship?10:0)-x.rank*13,93)/100+legacyBonus(x));
   const attempt=(bonus=0,result=null)=>{
    const won=result===null?rand()<Math.min(.94,chance+bonus):result;
    x.attempts++;
    if(won){x.successes++;x.failStreak=0;x.rank++;x.skill=cap(x.skill+6);x.haki=cap(x.haki+4);updatePupil(P,x,n);news(n.name+", "+W.tiers[x.rank]+(W.bounty?" 등극 · 현상금 "+cash(n.bounty):"에 오름"));say(P,s,n.name+ga(n.name)+" "+W.tiers[x.rank]+"에 도달함",W.ach[x.rank]||null);}
    else{x.losses++;x.failStreak=num(x.failStreak)+1;x.skill=cap(x.skill+5);x.haki=cap(x.haki+3);updatePupil(P,x,n);say(P,s,W.fail(n.name));}
    done("pupil",2);
   };
   return ev("pupil_voyage",danger?"제자에게 닥친 위기":W.combat?"제자의 항해 소식":"제자의 일터 소식",stats+"\n\n다음 목표: "+target+"\n예상 성공률: "+Math.round(chance*100)+"%"+(danger?"\n연이은 실패로 선원들이 위험에 처했습니다.":""),
    [choice("편지로 전략을 조언한다","도전 성공률 +12%p",()=>attempt(.12)),
     choice("추가 물자와 선원을 지원한다","성공률 +23%p · 20만 베리",()=>attempt(.23),200000),
     danger&&P.health>=30&&(W.help.foe?choice(W.help.title,"실제 비치명적 전투 · 승리 시 위기 극복",()=>attempt(0,!!A.battle?.(W.help.foe,-.18,false)))
      :choice(W.help.title,"성공률 +35%p · 몸이 고되다",()=>{P.health=cap(num(P.health)-6);attempt(.35);})),
     choice("제자의 스스로의 도전을 믿는다","기본 성공률로 도전",()=>attempt()),visit,menu()],{dialogueNpcId:n.id});
  }
  if(focus==="legend"){
   const keys=titleKeys(P),key=s.legendTarget&&keys.includes(s.legendTarget)?s.legendTarget:keys[0];
   if(!key)return ev("legend_none","도전자가 떠난 뒤","현재 지킬 칭호가 없습니다.",[menu()]);
   if(keys.length>1&&!s.legendTarget)return ev("legend_pick","어떤 칭호를 지킬 것인가","세상에는 여러 명예를 노리는 도전자들이 있습니다.",[...keys.map(k=>choice(titleLabels[k],s.titles[k]?.lost?"잃었던 칭호 탈환":"칭호 방어",()=>{s.legendTarget=k;done("legend",0);A.followUp?.(scene(P));})),menu()]);
   const claim=s.titles[key],lost=!!claim?.lost,challenger=key==="sword"?["신예 검사 라울","검호 에단","검사 리안"][s.defenses%3]:["신세대 해적 선장 레온","검은 돛의 선장 카르덴","신세계의 대선단 선장 노아"][s.defenses%3];
   const name=titleLabels[key],finish=win=>{s.defenses++;setClaim(P,s,key,!win);s.legendTarget=null;if(win){P.reputation=cap(num(P.reputation)+4);say(P,s,name+"의 자리를 "+(lost?"되찾음":"지켜냄"),"새 시대의 도전을 막아냄");}else{P.reputation=cap(num(P.reputation)-6);say(P,s,challenger+"에게 패배하여 현역 "+name+" 칭호를 잃음");news(challenger+", "+name+"의 자리를 차지하다");}done(null,4);};
   return ev("legend_duel",lost?"잃어버린 칭호를 되찾을 기회":"전설의 자리를 노리는 자",challenger+ga(challenger)+" "+name+"의 자리를 두고 승부를 청합니다.\n\n방어 성공 "+num(claim?.defenses)+"회 · 현재 "+(lost?"칭호 상실":"칭호 보유"),[
    P.health>=25&&choice(lost?"칭호 탈환전을 치른다":"칭호를 걸고 전투한다","승패에 따라 현재 칭호 변경 · 비치명적",()=>finish(!!A.battle?.(challenger,-.24-Math.min(.15,s.defenses*.025),key==="sword"))),
    choice("승부 대신 이야기를 나눈다","건강을 아끼고 다음에 도전",()=>{P.relationship=cap(num(P.relationship)+3);s.legendTarget=null;done(null,4)}),
    !lost&&choice("이제 칭호를 내려놓는다","달성한 꿈과 과거 업적은 보존",()=>{setClaim(P,s,key,true);s.legendTarget=null;say(P,s,name+"의 현역 칭호를 내려놓음");done(null,4)}),menu()]);
  }
  if(focus==="business"){
   if(!s.business){
    if(!canBusiness(P))return ev("business_unavailable","사업의 터전","민간인이나 은퇴자 신분으로 항구에 있을 때 사업을 시작할 수 있습니다.",[menu()]);
    return ev("business_open","은퇴 후 새로운 일","어떤 사업을 시작하고 싶은지 정합니다.",[...Object.entries(business).map(([id,b])=>choice(b.name+eul(b.name)+" 연다","창업 비용 "+cash(b.cost),()=>{if(!canBusiness(P)){done(null,1);return;}s.business={id,name:b.name,place:P.place.name,level:1,people:4,profit:0,visits:0,graduates:0};say(P,s,P.place.name+"에서 "+b.name+eul(b.name)+" 시작함");done("business",1)},b.cost,()=>canBusiness(P))),menu()]);
   }
   const x=s.business,b=business[x.id],remote=P.place?.name!==x.place;
   const operate=(direct)=>{x.visits++;x.people=Math.min(100,x.people+(direct?4:2)+x.level);if(b.income){const amount=Math.round((b.income*x.level+(x.people*1800))*(direct?1:.55));P.money+=amount;x.profit+=amount;say(P,s,x.name+" 운영 수익 "+cash(amount));}else{P.reputation=cap(num(P.reputation)+(direct?4:2));if(x.people>=10+x.graduates*6){x.graduates++;say(P,s,x.name+"에서 성장한 "+b.people+ga(b.people)+" 독립함",x.graduates===3?"다음 세대의 터전":null);}else say(P,s,x.name+"의 "+b.people+eul(b.people)+" 돌봄");}P.happiness=cap(num(P.happiness)+2);done("business",2)};
   const upgrade=Math.round(b.cost*(.5+x.level*.3));
   return ev("business_manage",x.name+" 운영 보고",x.place+" · 시설 수준 "+x.level+"/5\n"+b.people+" "+x.people+"명 · "+(b.income?"누적 수익 "+cash(x.profit):"독립한 세대 "+x.graduates+"회")+"\n\n"+(remote?"현지 직원으로부터 운영 보고가 왔습니다.":"가게에 찾아오는 사람들과 새로운 하루가 시작됩니다."),[
    !remote&&canLand(P)&&choice("직접 운영한다",b.income?"운영 수익":"사람들의 성장 · 명성 상승",()=>operate(true)),
    choice("직원에게 운영을 맡긴다",b.income?"관리 비용을 뺀 수익":"현지의 아이들을 계속 지원",()=>operate(false)),
    x.level<5&&choice("시설을 개선한다","시설 +1 · "+cash(upgrade),()=>{x.level++;x.people=Math.min(100,x.people+5);say(P,s,x.name+"의 시설을 개선함");done("business",2)},upgrade),menu()]);
  }
  if(focus==="crew"){
   if(!s.crew){
    if(!canTransfer(P))return ev("crew_unavailable","바다의 다음 선장","자신의 해적단과 살아 있는 성인 동료가 있어야 선장직을 넘길 수 있습니다.",[menu()]);
    return ev("crew_transfer","선장의 자리에서 내려오다",P.crew+"의 다음 선장을 고릅니다. 선박과 소속 선원들이 새 선장을 따라 항해하며, 당신은 실제로 은퇴합니다. 과거의 업적은 유지됩니다.",[
     ...candidates(P).map(n=>choice(n.name+"에게 선장직을 넘긴다","은퇴 · 선박과 해적단 인계",()=>{
      if(!canTransfer(P)||!candidates(P).some(v=>v.id===n.id)){done(null,1);return;}
      s.crew={name:P.crew,ship:P.vessel.name||P.ship,crewCount:num(P.vessel.crew),captain:n.id,captainName:n.name,power:Math.max(35,num(n.power)),victories:0,losses:0,bounty:Math.max(10000000,Math.round(num(n.bounty))),port:P.place.name,territory:P.territory||null,nextReport:P.age+3};
      A.transferCrew?.(P,n,s.crew);say(P,s,s.crew.name+"의 선장직을 "+n.name+"에게 인계함","해적단의 다음 시대");news(s.crew.name+"의 새 선장 "+n.name);done("crew",2)
     })),menu()]);
   }
   const x=s.crew,n=alive(P,x.captain);
   if(!n&&!x.closed)return ev("crew_end","떠나간 선장의 소식",x.captainName+"의 생이 끝났다는 소식을 들었습니다. 해적단의 독립 활동 기록은 남아 있습니다.",[choice("옛 동료들의 앞날을 응원한다","활동 종료",()=>{x.closed=true;done(null,4)}),menu()]);
   if(x.closed)return ev("crew_closed","항해의 기억",x.name+"의 독립 시대에 관한 마지막 기록입니다.",[menu()]);
   const resolve=(bonus,result=null)=>{crewOutcome(P,s,x,n,bonus,result);done("crew",3)};
   return ev("crew_report","옛 해적단의 소식",x.name+" · 새 선장 "+n.name+"\n"+x.ship+" · 현상금 "+cash(x.bounty)+"\n독립 이후 "+x.victories+"승 "+x.losses+"패\n\n새 선장이 적대 해적단과의 승부를 준비 중입니다.",[
    choice("옛 선장으로서 조언한다","해적단 성공률 +12%p",()=>resolve(.12)),
    choice("수리비와 항해 자금을 보낸다","성공률 +22%p · 30만 베리",()=>resolve(.22),300000),
    P.health>=35&&choice("옛 동료들의 전투를 돕는다","실제 비치명적 전투",()=>{const win=A.battle?.("옛 해적단을 위협하는 해적",-.16,false);resolve(0,!!win)}),
    choice("이제 새 선장의 판단에 맡긴다","독립 활동 기본 판정",()=>resolve(0)),menu()]);
  }
  if(focus==="revisit"){
   const choices=visitCandidates(P,s);
   if(s.returnTo&&P.place?.name!==s.returnTo){
    const dest=s.returnTo;
    return ev("return_pending","옛 섬으로 향하는 길",dest+eul(dest)+" 향하는 항해가 아직 끝나지 않았습니다.",[choice("항해를 계속 기다린다","정상 항해 진행",()=>done("revisit",2)),choice("멀리서 그 섬의 소식을 듣는다","여행 대신 소식을 확인",()=>{s.returnTo=null;s.revisitTarget=dest;done("revisit",0);A.followUp?.(scene(P));}),menu()]);
   }
   const dest=s.returnTo||s.revisitTarget;
   if(!dest){
    const known=choices.slice().reverse().slice(0,3);
    if(!known.length)return ev("revisit_end","기억 속의 항로","지금까지 방문했던 섬들의 소식을 모두 확인했습니다.",[menu()]);
    return ev("revisit_pick","내가 걸어온 바다","실제 방문 기록에 남은 섬에 다시 연락하거나 기존 항로를 이용해 찾아갑니다.",[...known.map(name=>choice(name+"의 소식을 살펴본다","이전에 방문했던 장소",()=>{s.revisitTarget=name;done("revisit",0);A.followUp?.(scene(P));})),menu()]);
   }
   const locals=(P.npcs||[]).filter(n=>n.alive!==false&&n.home===dest&&num(n.rel)>=35).sort((a,b)=>num(b.rel)-num(a.rel)).slice(0,2);
   const island=P.flags?.islandActions?.islands?.[dest],here=P.place?.name===dest;
   const body=dest+"은(는) 오래전 당신이 방문했던 섬입니다."+(island?"\n현재 기록: 번영 "+Math.round(num(island.prosperity))+" · 치안 "+Math.round(num(island.security)):"")+(locals.length?"\n그곳에서 지냈던 인연: "+locals.map(n=>n.name).join(", "):"\n오래된 항해의 기억이 되살아납니다.");
   const finish=(line,award)=>{if(!s.visited.includes(dest))s.visited.push(dest);s.returnTo=null;s.revisitTarget=null;say(P,s,line,award);done(null,2)};
   return ev("revisit_memory",here?"다시 찾은 섬":"옛 섬에서 온 편지",body,[
    !here&&A.canTravel?.(dest)&&choice(dest+"으로 다시 항해한다","기존 항로 사용 · 실제 도착 후 재회",()=>{if(A.travel?.(dest)){s.returnTo=dest;s.revisitTarget=null;done("revisit",1)}else done("revisit",1)}),
    choice(here?"옛 인연과 마을을 찾아본다":"편지로 옛 인연의 안부를 묻는다","관계와 행복 증가 · 실제 방문 기록은 그대로",()=>{locals.forEach(n=>{n.rel=cap(num(n.rel)+7)});P.happiness=cap(num(P.happiness)+6);finish(dest+"의 옛 인연과 소식을 나눔",s.visited.length>=2?"지난 바다의 기억":null)}),
    choice("마을에 필요한 물자를 보낸다","15만 베리 · 지역 공헌",()=>{P.reputation=cap(num(P.reputation)+4);if(island)island.prosperity=cap(num(island.prosperity)+2);finish(dest+"의 주민을 위해 물자를 보냄")},150000),menu()]);
  }
  return ev("reset","남은 삶","새로운 활동을 고를 수 있습니다.",[menu()]);
 }
 return {scene,tick};
}
const api={eligible,state,badge,createAdapter,pathFor,pathOf,PATHS};root.ElderLegacy=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
