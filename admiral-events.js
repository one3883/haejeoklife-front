/* 해군 대장·원수 전용 사건(일반 모드)과, 대장·원수에게 어울리지 않는 사건 막기.
 * - 전용 사건(EV): 한 인생에 한 번씩, 2년 이상 간격. 장면을 고를 때 난수를 쓰지 않는다. 키 접두사 adm_ 로 복원한다.
 * - 막기(blocked): 섬의 품삯 일, 일반 병사용 해군 근무 사건, 명령을 받는 쪽인 동료·부상 사건.
 * 상태: p.flags.admiralEvents={done:{사건:나이},last}. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const top=x=>!!x&&x.status==="해군"&&["대장","원수"].includes(x.rankTitle);
const chief=x=>x.rankTitle==="원수";
const read=x=>x?.flags?.admiralEvents||{};
const state=x=>{x.flags||={};const s=x.flags.admiralEvents||={};s.done||={};return s;};
const seen=id=>{try{return seenCanon(id);}catch{return false;}};
const govt=()=>{try{return !worldFreed();}catch{return true;}}; // 세계정부가 남아 있는 세상
const free=x=>!!x&&x.health>0&&!x.story&&!x.flags?.storyMode&&!x.flags?.storyFinale?.completed&&!x.flags?.impelDown&&!x.flags?.tokiFuture&&!x.flags?.pendingDeath&&!x.flags?.canonLife;
const after=(id,years)=>x=>read(x).done?.[id]!==undefined&&x.age-read(x).done[id]>=years;

function apply(e){
 const x=P();
 if(e.h)x.health+=e.h;if(e.hp)x.happiness+=e.hp;if(e.k)x.knowledge+=e.k;if(e.r)x.reputation+=e.r;if(e.rel)x.relationship+=e.rel;
 if(e.c)x.combat=clamp(x.combat+e.c);if(e.g)gainStanding(e.g);
 for(const [k,n] of Object.entries(e.w||{}))shiftWorld(k,n);
 for(const [n,v] of Object.entries(e.s||{}))sk(n,v);
 if(e.f)state(x)[e.f]=x.age;
 if(e.news)addNews(e.news(x));
 if(e.log)log(e.log);
 if(e.fn)e.fn(x);
}
// 이기면 원수 승진에 필요한 지휘 실적도 '대규모 해적 소탕 작전'처럼 한 해에 한 번 쌓인다
function fleet(foe,base,win){
 const x=P();
 if(battle({foe,base,loseHp:[12,28]})){
  if(x.flags.navyLastCommandVictoryAge!==x.age){x.flags.navyLastCommandVictoryAge=x.age;x.flags.navyCommandVictories=(x.flags.navyCommandVictories||0)+1;}
  apply(win);
 }
}

const EV=[
{id:"buster",title:"버스터 콜의 결재",when:govt,
 body:"본부에서 봉인된 서류가 올라왔습니다. 혁명군이 숨어들었다는 작은 섬에 버스터 콜을 허락해 달라는 요청입니다. 섬에는 아직 주민 수백 명이 남아 있고, 아래 빈칸에는 당신의 서명만 빠져 있습니다.",
 choices:[
  ["서류에 서명한다","정부의 신임을 얻지만 마음이 무겁다",{g:6,hp:-10,r:-4,w:{unrest:1},f:"burned",news:x=>`해군 ${x.rankTitle} ${x.name}, 외딴섬에 버스터 콜 승인`,log:"작은 섬에 버스터 콜을 승인함"}],
  ["주민부터 대피시킨다","사람은 살지만 적을 놓칠 수 있다",{r:5,h:-3,g:1,f:"evacuated",log:"버스터 콜을 미루고 섬 주민을 먼저 대피시킴"}],
  ["요청서를 돌려보낸다","양심을 지키지만 위의 눈 밖에 난다",{hp:4,rel:3,g:-5,f:"refused",log:"버스터 콜 요청서에 서명하지 않음"}]]},
{id:"survivor",title:"불탄 섬에서 온 편지",when:x=>read(x).burned!==undefined&&after("buster",4)(x),
 body:"군사 우편 사이에 그을린 봉투 하나가 섞여 있습니다. 버스터 콜로 사라진 섬에서 살아남은 아이가 보낸 편지입니다. 섬이 왜 불타야 했는지 알려 달라는 한 줄뿐이고, 비서관은 버릴지 묻습니다.",
 choices:[
  ["숨김없이 답장을 쓴다","마음은 가볍지만 명예에 금이 간다",{hp:6,r:-4,rel:3,log:"불탄 섬의 생존자에게 직접 답장을 씀"}],
  ["살 곳과 학교를 마련해 준다","아이를 돕지만 이유는 말하지 못한다",{r:2,hp:1,rel:2,log:"이름을 숨기고 불탄 섬의 생존자를 도움"}],
  ["편지를 서랍에 넣는다","아무 일도 없지만 잠이 줄어든다",{hp:-5,g:1,log:"불탄 섬의 생존자가 보낸 편지에 답하지 않음"}]]},
{id:"elders",title:"오로성의 전화",when:govt,
 body:"한밤중 집무실의 전보벌레가 울립니다. 수화기 너머는 오로성입니다. 천룡인이 저지른 사고로 항구 하나가 불탔으니, 내일 신문에는 해적의 짓으로 내라고 합니다. 현장 보고서는 이미 당신 책상 위에 있습니다.",
 choices:[
  ["시키는 대로 발표한다","신임은 얻지만 거짓을 떠안는다",{g:5,hp:-7,r:-3,log:"오로성의 뜻대로 항구 화재를 해적의 짓으로 발표함"}],
  ["발표를 끝까지 미룬다","거짓은 피하지만 전화가 잦아진다",{k:3,h:-2,g:-1,log:"오로성이 시킨 거짓 발표를 미룸"}],
  ["보고서 그대로 발표한다","사람들은 믿지만 정부가 등을 돌린다",{r:9,rel:3,g:-9,w:{unrest:1},news:x=>`해군 ${x.rankTitle} ${x.name}, 항구 화재의 진상 공개`,log:"항구 화재의 진실을 신문에 알림"}]]},
{id:"warlord",title:"칠무해의 빈 의자",when:()=>govt()&&seen("roger")&&!seen("reverie"),
 body:"왕하칠무해 회의가 열렸지만 의자 하나가 비어 있습니다. 소집을 무시한 그 해적이 지난달 상선까지 털었다는 보고도 올라왔습니다. 정부 관리는 못 본 척하자며 당신의 눈치를 살핍니다.",
 choices:[
  ["자격을 뺏자고 주장한다","군기가 서지만 적이 하나 늘어난다",{r:5,g:2,w:{piratePower:1},log:"칠무해의 자격을 빼앗자고 주장함"}],
  ["직접 찾아가 경고한다","말은 통하지만 몸이 고되다",{c:2,h:-4,g:3,log:"소집을 무시한 칠무해를 찾아가 경고함"}],
  ["이번 한 번은 눈감는다","정부는 편하지만 상인들이 실망한다",{g:3,r:-5,log:"칠무해의 상선 약탈을 눈감아 줌"}]]},
{id:"tribute",title:"천상금 호위 요청",when:govt,
 body:"천상금을 실은 배에 군함 다섯 척을 붙이라는 요청이 왔습니다. 그 군함들은 해적에게 시달리는 섬으로 떠나기 직전입니다. 정부의 관리는 돈이 먼저라 하고, 섬에서는 구조 신호가 끊이지 않습니다.",
 choices:[
  ["군함을 천상금에 붙인다","정부는 기뻐하지만 섬이 원망한다",{g:5,r:-6,hp:-4,log:"구조 함대를 천상금 호위로 돌림"}],
  ["함대를 둘로 나눈다","둘 다 살피지만 어느 쪽도 빠듯하다",{k:3,h:-3,r:1,g:1,log:"함대를 나누어 천상금 호위와 섬 구조를 함께 맡김"}],
  ["예정대로 섬으로 보낸다","섬은 살지만 관리의 미움을 산다",{r:7,rel:2,g:-5,log:"천상금 호위를 거절하고 섬에 구조 함대를 보냄"}]]},
{id:"appoint",title:"새 대장의 이름",when:chief,
 body:"대장 자리 하나가 비었습니다. 책상에는 중장 세 사람의 서류가 놓여 있습니다. 해적에게 자비가 없는 사람, 주민을 먼저 살피는 사람, 그리고 실력은 뛰어나지만 아직 젊은 사람입니다.",
 choices:[
  ["자비 없는 중장을 고른다","해적은 떨지만 주민도 두려워한다",{g:4,r:-3,w:{piratePower:-1},f:"stern",log:"해적에게 자비 없는 중장을 새 대장으로 임명함"}],
  ["주민을 살피는 중장을 고른다","민심은 얻지만 강경파가 반발한다",{r:5,g:-2,f:"kind",log:"주민을 먼저 살피는 중장을 새 대장으로 임명함"}],
  ["젊은 중장을 고른다","앞날은 밝지만 당분간 손이 간다",{rel:4,k:2,h:-3,f:"young",log:"젊은 중장을 새 대장으로 임명함"}]]},
{id:"appointed",title:"당신이 고른 대장",when:x=>chief(x)&&after("appoint",3)(x),
 body:x=>{const s=read(x);
  return s.stern!==undefined?"당신이 뽑은 대장이 해적단 하나를 뿌리 뽑고 돌아왔습니다. 그런데 해적이 숨어 있던 마을까지 함께 부서졌습니다. 대장은 잘못이 없다며 꼿꼿이 서 있고, 복도에는 마을 촌장이 기다리고 있습니다."
  :s.kind!==undefined?"당신이 뽑은 대장이 주민을 피난시키느라 해적 선장을 놓쳤습니다. 강경파 장교들은 책임을 물으라며 집무실로 몰려왔습니다. 대장은 아무 변명 없이 모자를 벗어 당신의 책상에 내려놓습니다."
  :"당신이 뽑은 젊은 대장이 첫 큰 싸움에서 군함 한 척을 잃었습니다. 병사들은 모두 살아 돌아왔지만, 대장은 며칠째 방에서 나오지 않습니다. 오늘 아침 책상에 그의 사직서가 올라왔습니다.";},
 choices:[
  ["대장의 편에 선다","부하의 마음을 얻지만 책임을 나눈다",{rel:6,r:-3,g:1,log:"자신이 임명한 대장의 책임을 함께 짐"}],
  ["엄하게 책임을 묻는다","군기는 서지만 사이가 멀어진다",{g:4,rel:-5,log:"자신이 임명한 대장에게 책임을 물음"}],
  ["함께 현장으로 찾아간다","사람들이 고마워하지만 몸이 고되다",{r:5,rel:2,h:-4,log:"자신이 임명한 대장과 함께 현장을 찾아감"}]]},
{id:"convoy",title:"불타는 항로",when:x=>x.health>=40,
 body:"해적 연합 함대가 큰 항로를 막고 지나가는 배를 불태우고 있습니다. 먼저 나간 중장의 함대는 반쯤 부서져 돌아왔습니다. 회의실에 모인 장성들이 말을 멈추고 당신의 결정을 기다립니다.",
 choices:[
  ["기함을 타고 직접 나선다","이기면 지휘 실적을 얻지만 위험하다",{fn:()=>fleet("항로를 막은 해적 연합 함대",-.05,{g:8,r:6,w:{piratePower:-1},news:x=>`해군 ${x.rankTitle} ${x.name}, 막힌 항로를 다시 열다`,log:"해적 연합 함대를 몰아내고 항로를 다시 엶"})}],
  ["보급로를 끊어 말려 죽인다","피해는 적지만 상인들이 오래 묶인다",{k:4,g:3,r:-3,log:"해적 연합 함대의 보급로를 끊어 물러나게 함"}],
  ["상선을 다른 길로 돌린다","사람은 안전하지만 바다를 내준다",{r:1,g:-3,w:{piratePower:1},log:"막힌 항로를 포기하고 상선을 다른 길로 돌림"}]]},
{id:"letters",title:"전사자 명단",when:x=>x.age>=35,
 body:"지난 작전에서 돌아오지 못한 병사들의 명단이 올라왔습니다. 가족에게 보낼 편지는 이미 똑같은 글로 인쇄되어 있고, 비서관은 서명만 하면 된다고 합니다. 명단 중간에 당신이 뽑아 온 병사의 이름이 보입니다.",
 choices:[
  ["편지를 한 장씩 직접 쓴다","가족에게 닿지만 며칠 밤을 새운다",{r:3,rel:5,h:-3,log:"전사한 병사들의 가족에게 직접 편지를 씀"}],
  ["그 병사의 집만 찾아간다","마음을 전하지만 슬픔도 함께 진다",{rel:4,hp:-3,log:"자신이 뽑아 온 전사자의 집을 찾아감"}],
  ["서명하고 다음 작전을 본다","일은 밀리지 않지만 마음이 굳는다",{g:3,k:2,hp:-4,log:"전사자 명단에 서명하고 다음 작전을 준비함"}]]},
{id:"branches",title:"문을 닫을 지부",when:()=>true,
 body:"예산이 모자라 지부 하나의 문을 닫아야 합니다. 후보는 가난한 섬의 작은 지부와, 부유한 항구의 큰 지부입니다. 항구의 상인들은 벌써 선물을 보내왔고, 작은 섬에서는 아이들이 쓴 편지가 도착했습니다.",
 choices:[
  ["작은 섬의 지부를 닫는다","살림은 펴지만 섬이 위험해진다",{g:4,r:-5,w:{piratePower:1},log:"예산 때문에 작은 섬의 해군 지부를 닫음"}],
  ["부유한 항구의 지부를 닫는다","섬은 지키지만 상인들이 돌아선다",{r:5,g:-3,log:"부유한 항구의 해군 지부를 닫음"}],
  ["본부의 살림을 줄인다","둘 다 지키지만 부하들이 투덜댄다",{r:3,rel:-4,hp:-1,log:"본부의 살림을 줄여 두 지부를 모두 지킴"}]]},
{id:"flag",title:"새로 그리는 깃발",when:()=>!govt(),
 body:"세계정부가 무너진 뒤 해군은 누구의 명령도 받지 않게 되었습니다. 낡은 깃발을 내린 광장에 병사들이 모여, 앞으로 무엇을 위해 싸워야 하는지 묻습니다. 사람들의 눈이 모두 당신에게 쏠립니다.",
 choices:[
  ["약한 섬을 지키자고 말한다","민심을 얻지만 할 일이 끝없이 는다",{r:7,h:-3,w:{unrest:-1},log:"새 해군은 약한 섬을 지키겠다고 약속함"}],
  ["바다의 법부터 세우자고 한다","질서는 서지만 답답해하는 이도 있다",{k:4,g:4,rel:-2,log:"새 해군이 지킬 바다의 법을 만들기로 함"}],
  ["병사들에게 직접 묻는다","부하의 마음을 얻지만 오래 걸린다",{rel:7,g:-1,log:"새 해군의 길을 병사들과 함께 정함"}]]},
];
const BY=Object.fromEntries(EV.map(e=>[e.id,e]));

function ok(e,x){
 if(!free(x)||!top(x)||read(x).done?.[e.id]!==undefined)return false;
 try{return !!e.when(x);}catch{return false;}
}
function scene(e){
 return {key:"adm_"+e.id,title:e.title,body:typeof e.body==="function"?e.body(P()):e.body,major:true,essential:true,cooldown:99,minAge:0,callbackValid:()=>ok(e,P()),
  choices:e.choices.map(([title,desc,f])=>({title,desc,run:()=>{const x=P();if(!ok(e,x))return;const s=state(x);s.done[e.id]=x.age;s.last=x.age;apply(f);}}))};
}
// 뒷이야기(survivor·appointed)를 먼저, 나머지는 태어난 해에 따라 순서를 달리한다
const LATE=["survivor","appointed","appoint","flag"];
function offer(x=P()){
 if(!free(x)||!top(x)||x.age-(read(x).last??-9)<2)return null;
 const list=EV.filter(e=>ok(e,x));if(!list.length)return null;
 const first=LATE.map(id=>list.find(e=>e.id===id)).find(Boolean);
 return scene(first||list[(x.birthYear+x.age)%list.length]);
}
function restore(key){const e=BY[String(key).replace(/^adm_/,"")];return e&&ok(e,P())?scene(e):null;}

/* ── 막기 ── */
// 섬 사건: 품팔이·장사·모집처럼 장성이 할 일이 아니거나, 해군에게 조사받는 사건
const PLACE=new Set(("01_c 02_a 02_b 02_c 03_b 04_a 04_b 04_c 05_b 06_f 07_a 07_b 08_a 10_a 11_a 11_b 11_c 13_a 13_b 14_b 15_a 15_b 17_a 19_a 19_b 22_a 23_a 23_b 24_a 24_b "
 +"26_a 26_f 28_a 30_a 30_b 31_a 34_b 35_a 36_a 37_a 39_b 40_a 40_b 41_a 41_b 43_b 44_a 45_a 45_b 45_f 46_b 47_a 48_a 48_b 49_a 49_b 50_a 50_b 50_c 50_f 51_a 52_b 55_a 55_f "
 +"56_a 58_a 58_b 60_b 61_a 61_b 62_a 62_b 64_f 65_a 65_f 66_a 66_b 66_c 66_f 67_b").split(" ").map(k=>"pe_p"+k)
 .concat(["pl_tangerine","pl_caravan","pl_sb_coating","pl_shimo_dojo","pl_w7_galley","pl_gt_junk","elegia_pre_instrument","cp_scout"]));
// 일반 병사의 눈으로 쓴 해군 근무 사건(place-events.js의 status:["해군"])
const DUTY=/^pe_p(?:05|08|10|15|23|40|43|45|51|60|64|65)_d$/;
// 의무실·명령 불복종·진급 심사처럼 윗사람이 있는 해군판 동료·부상 사건
const SOLDIER=/^cmp_(?:a_(?:back_alley|crossroads|festival_alone|fever_room|follower|lone_feat|long_recovery|no_rest|self_stitch|silent_days|storm_alone|stranger_door)|w_\w+)$/;
const blocked=k=>PLACE.has(k)||DUTY.test(k)||SOLDIER.test(k);
const barred=s=>!!s&&top(P())&&!P().story&&blocked(String(typeof sceneKey==="function"?sceneKey(s):s.key));

/* ── 연결 ── */
if(typeof PLACE_EVENTS==="object")for(const [name,old] of Object.entries(PLACE_EVENTS))if(typeof old==="function")
 PLACE_EVENTS[name]=function(){const r=old.apply(this,arguments);return Array.isArray(r)?r.filter(s=>!barred(s)):r;};
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{const s=offer();if(s&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){console.warn("Admiral events",e);}return r;};
}
if(typeof fitScene==="function"){
 const old=fitScene;
 fitScene=function(s){return barred(s)?null:old.apply(this,arguments);};
}
root.AdmiralEvents={EV,BY,PLACE,blocked,ok,scene,offer,restore,top};
})(globalThis);
