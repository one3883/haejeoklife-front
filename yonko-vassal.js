/* 사황의 산하 해적단(일반 모드). 산하 여부는 p.flags.yonkoUnder·yonkoLord(사황 이름)에 있고, 여기서 한곳에 모아 판정한다.
 * - 모시는 해적단과 그 간부는 우연한 적·동맹 제안·영입 후보로 나오지 않는다(hostile → CanonSD.canEncounter).
 * - 스스로 고른 싸움(해적왕 루트, 원작 개입 등)은 남기고, 산하를 떠나게 된다고 선택지에 미리 적는다(warn). 싸우면 떠난다(betray).
 * - 통행세 사건에서 정말 빅맘의 산하가 된다(join·joinLock).
 * - 사황이 쓰러진 소식 뒤에는 "깃발을 잃은 산하"(yv_fallen_<세력>)가 한 번 나온다. 기다리면 p.flags.yonkoWait에 나이가 남고
 *   보호가 멈췄다가, 그 세력의 재기 소식(canon-comeback.js) 뒤에 다시 이어진다(sync).
 * 난수를 쓰지 않는다. 옛 저장의 올해(yearTune 12 미만)를 다시 만들 때는 예전 규칙을 따른다. */
(function(root){
"use strict";
const LORDS={
 카이도:{crew:"백수 해적단",names:/카이도|백수 ?해적단|가뭄|'화재'|'역병'|^(?:잭|킹|퀸)$|페이지원|울티|후즈 ?후|사사키|블랙 ?마리아/,news:"wano",back:"beasts"},
 빅맘:{crew:"빅맘 해적단",names:/빅 ?맘|샬롯|링링|카타쿠리|크래커|스무디|페로스페로/,news:"wano",back:"bigmom"},
 흰수염:{crew:"흰수염 해적단",names:/흰 ?수염|뉴게이트|마르코|죠즈|비스타|포트거스|^에이스$/,news:"marineford",back:"whitebeard"},
 샹크스:{crew:"빨간 머리 해적단",names:/샹크스|(?:빨간|붉은) 머리 해적단|벤 베크맨|야솝|럭키 루/},
 검은수염:{crew:"검은수염 해적단",names:/검은 ?수염|티치|바제스|라피트|반 오거|시류|독Q|바스코 샷|데본|피사로|산 ?후안 울프/},
 버기:{crew:"크로스 길드",names:/버기|크로스 길드/},
 루피:{crew:"밀짚모자 해적단",names:/루피|밀짚모자 해적단/},
};
const OTHER=/노린|노리는|습격한/; // "흰수염의 영역을 습격한 해적"처럼 이름만 빌린 다른 무리
const P=()=>typeof p!=="undefined"?p:null;
const tuned=()=>typeof yearTune==="undefined"||yearTune>=12;
const seen=id=>typeof seenCanon==="function"&&seenCanon(id);
const under=x=>!!x&&!!x.flags?.yonkoUnder&&!!x.flags.yonkoLord;
const lordOf=x=>under(x)?x.flags.yonkoLord:null;
const crewOf=lord=>LORDS[lord]?.crew||lord;
function isLord(x,name){
 const lord=lordOf(x),n=String(name||"").trim();
 if(!lord||!n||OTHER.test(n))return false;
 return LORDS[lord]?LORDS[lord].names.test(n):n.includes(lord);
}
const hostile=(x,name)=>tuned()&&!x?.story&&isLord(x,name);
const waiting=x=>under(x)&&x.flags.yonkoWait!==undefined;
const sheltered=x=>!!x?.flags?.yonkoUnder&&x.flags.yonkoWait===undefined;
const fallen=lord=>!!LORDS[lord]?.news&&seen(LORDS[lord].news);
// 쓰러진 사황 대신 해적단 이름으로 부른다
const name=lord=>fallen(lord)?crewOf(lord):lord;
const label=x=>x.flags.yonkoLord?name(x.flags.yonkoLord)+(waiting(x)?" 산하(재기 대기)":" 산하"):"사황(미상) 산하";
const shelter=lord=>addMod({id:"yonko",label:name(lord)+" 산하 — 상납과 보호",until:lifeCalendarYear()+60,mult:1.2,statuses:["해적"]});
function leave(x,text){
 x.flags.yonkoUnder=false;delete x.flags.yonkoLord;delete x.flags.yonkoWait;removeMod("yonko");if(text)log(text);
}
/* battle()이 부른다: 모시는 해적단과 싸우면 산하를 떠난다 */
function betray(x,foe){
 if(x?.story&&!/흰수염|뉴게이트/.test(String(foe)))return; // 이야기 모드는 예전 규칙 그대로
 if(isLord(x,foe))leave(x,name(lordOf(x))+"의 산하에서 이탈함");
}

/* ── 산하에 들어가기 ── */
function joinLock(lord,x=P()){
 if(!x)return "";
 if(fallen(lord))return name(lord)+"에 산하를 받아 줄 사황이 없음";
 if(x.flags.yonkoUnder)return "이미 "+label(x)+"에 있음";
 if(x.flags.emperor||x.flags.pirateKingAchieved||x.flags.warlord)return "지금의 지위로는 누구의 산하에도 들어가지 않음";
 if(x.status!=="해적"||x.rankTitle!=="선장"||!x.flags.ownCrew||!x.crew)return "자신의 해적단을 이끄는 선장이어야 함";
 return "";
}
function join(lord,x=P()){
 if(joinLock(lord,x))return false;
 Object.assign(x.flags,{yonkoOffer:true,yonkoUnder:true,yonkoLord:lord});delete x.flags.yonkoWait;shelter(lord);return true;
}

/* ── 깃발을 잃은 산하 ── */
const BODY={
 카이도:"와노쿠니에서 카이도가 쓰러졌다는 소식에 배 안이 술렁입니다. 당신을 지켜 주던 백수 해적단의 깃발을 이제 아무도 두려워하지 않습니다. 살아남은 간부들은 다시 일어설 날까지 의리를 지켜 달라는 전갈을 보냈습니다.",
 빅맘:"와노쿠니에서 빅맘이 쓰러졌다는 소식에 배 안이 술렁입니다. 선장을 잃은 토트랜드는 제 바다를 지키기도 벅차 보입니다. 샬롯 가문의 형제들은 함대를 다시 세울 때까지 의리를 지켜 달라는 전갈을 보냈습니다.",
 흰수염:"마린포드에서 흰수염이 숨을 거두었다는 소식에 배 안이 술렁입니다. 그의 이름이 지켜 주던 바다에는 벌써 낯선 해적들이 몰려듭니다. 흩어진 대장들은 다시 모일 날까지 의리를 지켜 달라는 전갈을 보냈습니다.",
};
const free=x=>!!x&&x.health>0&&x.age>=16&&x.status==="해적"&&!x.story&&!/노예|수감/.test(x.job||"")&&
 !["storyFinale","tokiFuture","impelDown","pendingDeath","retired","storyMode"].some(k=>x.flags?.[k]&&(k!=="storyFinale"||x.flags[k].completed));
const lost=x=>{
 const lord=lordOf(x);
 return free(x)&&sheltered(x)&&fallen(lord)&&!root.CanonComeback?.back(x,LORDS[lord].back)?lord:null;
};
function scene(lord){
 const crew=crewOf(lord),ok=()=>lost(P())===lord;
 return {key:"yv_fallen_"+LORDS[lord].back,title:"깃발을 잃은 산하",essential:true,major:true,cooldown:99,minAge:16,callbackValid:ok,body:BODY[lord],choices:[
  {title:"깃발을 내리고 독립한다",desc:"자유를 얻지만 의리를 저버린다",_pe:{traits:["야심"]},run:()=>{
   const p=P();if(!ok())return;
   leave(p,"쓰러진 "+crew+"의 깃발을 내리고 독립함");gainStanding(6);p.relationship-=5;p.flags.f_yonko_free=true;}},
  {title:"남은 이들을 기다린다",desc:"의리를 지키지만 살림이 줄어든다",_pe:{traits:["선량"]},run:()=>{
   const p=P();if(!ok())return;
   p.flags.yonkoWait=p.age;removeMod("yonko");p.money-=Math.min(p.money,Math.round(annualSalary()*.2));p.relationship+=6;p.flags.f_yonko_loyal=true;
   log(crew+"이 다시 일어서기를 기다리기로 함");}}]};
}
function offer(){const lord=lost(P());return tuned()&&lord?scene(lord):null;}
function restore(key){const lord=lost(P());return lord&&key==="yv_fallen_"+LORDS[lord].back?scene(lord):null;}
/* 재기 소식이 나오면 보호가 다시 이어진다 */
function sync(x=P()){
 const lord=waiting(x)&&lordOf(x);
 if(!lord||!root.CanonComeback?.back(x,LORDS[lord]?.back))return;
 delete x.flags.yonkoWait;shelter(lord);log("다시 일어선 "+crewOf(lord)+"의 깃발 아래로 돌아감");
}

/* ── 장면 꾸미기 ── */
// 모시는 쪽이 먼저 덤비는 사건은 산하에게 나오지 않는다
const BLOCK={빅맘:/^pe_p33_d$/,검은수염:/^검은수염 해적단의 표적$/};
const blocked=(x,s)=>{const lord=lordOf(x);return tuned()&&!s.applied&&!!BLOCK[lord]&&(BLOCK[lord].test(String(sceneKey(s)))||BLOCK[lord].test(String(s.title)));};
// 고르면 모시는 해적단과 싸우는 선택지의 상대. 새 고정 전투를 만들면 여기에 더한다.
const KING={jack:"잭",bigmom:"빅맘",kaido:"카이도",teach:"검은수염",shanks:"샹크스",luffy:"루피"};
function foeOf(key,title){
 const k=/^pirate_king_(\w+)_battle$/.exec(key);
 if(k)return title==="후퇴한다"?null:KING[k[1]];
 if(key.startsWith("intervention_")&&/협력한다|함께 싸운다|저지한다|지원한다/.test(title))return title.split(" — ")[1];
 if(key==="srace_t2_tea"&&title==="병정들을 뚫고 달아난다")return "빅맘";
 return /^(?:루피와 결판을 낸다|시비를 걸고 싸움을 건다)$/.test(title)?"루피":null;
}
function warn(x,s){
 for(const c of s.choices||[]){
  const hit=!s.applied&&isLord(x,foeOf(String(sceneKey(s)),String(c.title)));
  if(!hit&&c._yvDesc===undefined)continue;
  if(c._yvDesc===undefined)c._yvDesc=c.desc||"";
  c.desc=c._yvDesc+(hit?" · "+name(lordOf(x))+"의 산하를 떠나게 된다":"");
 }
 return s;
}
if(typeof fitScene==="function"){
 const old=fitScene;
 fitScene=function(s){
  const story=!!P()?.story;
  if(s&&!story&&blocked(P(),s))return null;
  const r=old.apply(this,arguments);return r&&!story?warn(P(),r):r;
 };
}
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){if(tuned())sync();const r=old.apply(this,arguments);const s=offer();if(s&&!scenes.some(q=>q?.key===s.key))scenes.push(s);return r;};
}
root.YonkoVassal={LORDS,isLord,hostile,sheltered,waiting,label,betray,join,joinLock,leave,scene,offer,restore,sync};
})(globalThis);
