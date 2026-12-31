/* 네임드 조우 동료 영입 — 후보 리스트 · "내 동료가 돼라" · 데비백파이트 · 승선 후 결혼 · 꿈 이탈 상태머신.
 * 순수 규칙(NamedRecruitModel)은 Node에서 테스트하고, 장면 연결은 브라우저에서만 설치한다.
 * 기존 연애 루트(romance-*.js, npc-dialogue*.js)는 읽기만 하며 수정하지 않는다.
 * 저장: P.flags.namedRecruit(전역 기록)와 n.nrBond(영입한 동료별 관계)만 추가한다. 둘 다 없어도 동작한다. */
(function(){
"use strict";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const num=x=>Number.isFinite(Number(x))?Number(x):0;
const fame=P=>clamp(Math.round(num(P?.reputation))+50,0,100);

/* ── 세력 ─────────────────────────────────────────────
 * tier: 세력 격(1 약 ~ 4 최강). minBounty: 데비백파이트를 받아 주는 최소 현상금.
 * groups: 조우 장면의 "○○의 △△" 앞부분과 대조하는 이름. after/until: 세계 소식 기준 등장 시기. */
const CREWS={
 whitebeard:{name:"흰수염 해적단",aff:"해적",tier:4,minBounty:300000000,groups:["흰수염 해적단"],until:"marineford"},
 blackbeard:{name:"검은수염 해적단",aff:"해적",tier:4,minBounty:300000000,groups:["검은수염 해적단"]},
 bigmom:{name:"빅맘 해적단",aff:"해적",tier:4,minBounty:300000000,groups:["빅맘 해적단"]},
 beasts:{name:"백수 해적단",aff:"해적",tier:4,minBounty:300000000,groups:["백수 해적단"],after:"oden",until:"wano"},
 redhair:{name:"붉은 머리 해적단",aff:"해적",tier:4,minBounty:300000000,groups:["붉은 머리 해적단"]},
 donquixote:{name:"돈키호테 패밀리",aff:"해적",tier:3,minBounty:50000000,groups:["돈키호테 패밀리"],until:"dressrosa"},
 kid:{name:"키드 해적단",aff:"해적",tier:3,minBounty:50000000,groups:["키드 해적단"]},
 baroque:{name:"바로크 워크스",aff:"해적",tier:2,minBounty:10000000,groups:["바로크 워크스"],until:"crocodile"},
 sun:{name:"태양 해적단",aff:"해적",tier:3,minBounty:50000000,groups:["태양 해적단"],after:"tiger"},
 strawhat:{name:"밀짚모자 해적단",aff:"해적",tier:3,minBounty:50000000,groups:["밀짚모자 해적단"],after:"luffy_departure"},
 navy:{name:"해군",aff:"해군",tier:3,minBounty:0,groups:["해군 본부","G-5 지부","SWORD","로그타운 해군"],pattern:/^해군 \d+지부$/},
 cp:{name:"사이퍼 폴",aff:"CP",tier:3,minBounty:0,groups:["CP9","CP0"]}
};
const SIDE={해적:"해적",해군:"해군",CP:"사이퍼 폴"};

/* ── 후보 ─────────────────────────────────────────────
 * lock: captain(선장급) · story(스토리 핵심) · romance(전용 연애 루트가 있는 인물) — 영입도 데비백파이트도 불가.
 * born/from: 태어난 해(합류할 때 나이를 그해에 맞춤)와 만날 수 있는 첫해. moved: 이 소식 뒤에는 옮겨 간 해적단 이름으로 부른다.
 * tune: 명단에 들어온 YEAR_TUNE. 그 전에 저장된 해의 수소문을 복구할 때는 빼고 골라 같은 인물이 나온다.
 * marry:false는 결혼 해금에서 뺀다. 나이는 게임에서 쓰는 성인 기준 값이다. */
const R=(id,name,crew,gender,age,job,power,personality,extra={})=>({id,name,crew,gender,age,job,power,personality,tier:CREWS[crew].tier,aff:CREWS[crew].aff,...extra});
const ROSTER=[
 R("whitebeard","에드워드 뉴게이트","whitebeard","남성",72,"해적단 선장",99,"반골 기질의",{lock:"captain"}),
 R("marco","마르코","whitebeard","남성",45,"1번대 대장",88,"성실한",{lock:"story"}),
 R("vista","비스타","whitebeard","남성",44,"5번대 대장",84,"정의감이 강한"),
 R("jozu","죠즈","whitebeard","남성",47,"3번대 대장",85,"성실한"),
 R("ace","에이스","whitebeard","남성",20,"2번대 대장",86,"모험심이 강한",{lock:"romance"}),
 R("teach","마샬 D. 티치","blackbeard","남성",40,"해적단 선장",95,"야심가인",{lock:"captain"}),
 R("burgess","지저스 바제스","blackbeard","남성",37,"전투원",78,"야심가인"),
 R("lafitte","라피트","blackbeard","남성",38,"항해사 · 정찰",66,"교활한"),
 R("vanauger","반 오거","blackbeard","남성",36,"저격수",74,"교활한"),
 R("shiryu","시류","blackbeard","남성",42,"전투원 · 검사",86,"야심가인",{lock:"story"}),
 R("bigmom","샬롯 링링","bigmom","여성",68,"해적단 선장",99,"야심가인",{lock:"captain"}),
 R("katakuri","샬롯 카타쿠리","bigmom","남성",48,"스위트 3장군",92,"성실한",{lock:"story"}),
 R("cracker","샬롯 크래커","bigmom","남성",46,"스위트 3장군",84,"교활한"),
 R("kaido","카이도","beasts","남성",59,"해적단 선장",100,"반골 기질의",{lock:"captain"}),
 R("king","킹","beasts","남성",39,"재앙 · 대간부",92,"성실한"),
 R("queen","퀸","beasts","남성",56,"재앙 · 대간부",88,"교활한"),
 R("ulti","울티","beasts","여성",24,"비주얼 대간부",68,"반골 기질의"),
 R("blackmaria","블랙마리아","beasts","여성",33,"비주얼 대간부",64,"다정한"),
 R("shanks","샹크스","redhair","남성",39,"해적단 선장",97,"다정한",{lock:"captain"}),
 R("beckman","벤 베크맨","redhair","남성",42,"부선장",90,"성실한",{lock:"story"}),
 R("yasopp","야솝","redhair","남성",43,"저격수",78,"다정한"),
 R("roux","럭키 루","redhair","남성",41,"요리사 · 전투원",76,"모험심이 강한"),
 R("doflamingo","돈키호테 도플라밍고","donquixote","남성",41,"패밀리 두목",94,"야심가인",{lock:"captain"}),
 R("diamante","디아만테","donquixote","남성",50,"간부 · 검사",76,"교활한"),
 R("trebol","트레볼","donquixote","남성",52,"간부",72,"교활한"),
 R("sugar","슈거","donquixote","여성",22,"간부 · 능력자",48,"교활한",{marry:false}),
 R("senorpink","세뇨르 핑크","donquixote","남성",46,"간부 · 격투가",68,"다정한",{born:1478,from:1500,tune:8}),
 R("bonclay","봉쿠레","baroque","남성",32,"오피서 에이전트 · 발레 권법가",62,"다정한",{born:1492,from:1513,tune:8}),
 R("aladdin","알라딘","sun","남성",52,"선장 대리",66,"성실한",{lock:"captain"}),
 R("jinbe","징베","sun","남성",46,"어인 가라테의 달인",88,"정의감이 강한",{race:"어인",born:1478,tune:8,moved:{news:"wano",name:"밀짚모자 해적단"}}),
 R("luffy","몽키 D. 루피","strawhat","남성",19,"해적단 선장",95,"모험심이 강한",{lock:"captain"}),
 R("usopp","우솝","strawhat","남성",19,"저격수",52,"겁이 많은",{born:1505,tune:8}),
 R("kid","유스타스 키드","kid","남성",23,"해적단 선장",90,"반골 기질의",{lock:"captain"}),
 R("killer","킬러","kid","남성",27,"전투원 · 쌍검",86,"성실한"),
 R("sengoku","센고쿠","navy","남성",60,"해군 원수",97,"정의감이 강한",{lock:"story"}),
 R("smoker","스모커","navy","남성",36,"해군 지휘관",80,"정의감이 강한"),
 R("tashigi","타시기","navy","여성",28,"해군 검사",58,"정의감이 강한"),
 R("hina","히나","navy","여성",32,"해군 지휘관",62,"성실한"),
 R("sentomaru","센토마루","navy","남성",41,"해군 부대장",70,"성실한"),
 R("koby","코비","navy","남성",20,"해군 간부",64,"정의감이 강한",{lock:"story"}),
 R("kaku","카쿠","cp","남성",30,"CP 요원 · 검사",80,"성실한"),
 R("blueno","블루노","cp","남성",36,"CP 요원",76,"성실한")
];
const BYID=new Map(ROSTER.map(c=>[c.id,c]));
/* 그 인물을 부를 때 쓰는 해적단 이름(배를 옮긴 인물은 새 해적단) */
const crewNameOf=(P,c)=>c.moved&&P?.canonSeen?.[c.moved.news]!==undefined?c.moved.name:CREWS[c.crew].name;
const ageOf=(c,year)=>c.born&&Number.isFinite(year)?Math.max(17,year-c.born):c.age;
const memberOf=crew=>ROSTER.filter(c=>c.crew===crew);

/* 조우 장면의 이름표("흰수염 해적단의 비스타")에서 세력을 찾는다. */
function crewOfLabel(label){
 const s=String(label||"").trim();if(!s)return null;
 const m=s.match(/^(.+?)의\s+/);
 const group=m?m[1]:"";
 for(const [key,c] of Object.entries(CREWS))if(c.groups.includes(group)||c.pattern?.test(group))return key;
 const hit=ROSTER.find(c=>s.includes(c.name));
 return hit?hit.crew:null;
}

/* ── 저장 상태 ───────────────────────────────────────── */
const read=P=>P?.flags?.namedRecruit&&typeof P.flags.namedRecruit==="object"?P.flags.namedRecruit:null;
function state(P){
 const f=P.flags||(P.flags={});
 const s=read(P)||(f.namedRecruit={});
 s.v=1;s.fails&&typeof s.fails==="object"||(s.fails={});s.until&&typeof s.until==="object"||(s.until={});
 s.crewLock&&typeof s.crewLock==="object"||(s.crewLock={});
 s.attempts&&typeof s.attempts==="object"||(s.attempts={age:-1,count:0});
 s.dbf&&typeof s.dbf==="object"||(s.dbf={last:-99,wins:0,losses:0});
 return s;
}
/* 말을 거두고 물러난 인물: 이듬해부터 다음 권유 한 번에 +3%p. 그해에 바로 다시 권하면 붙지 않고, 여러 번 물러나도 쌓이지 않는다. */
const COURT_BONUS=.03;
const courtBonus=(P,c)=>{const a=read(P)?.courted?.[c.id];return a!==undefined&&num(a)<P.age?COURT_BONUS:0;};
function withdraw(P,c){const s=state(P);s.courted&&typeof s.courted==="object"||(s.courted={});s.courted[c.id]??=P.age;P.reputation=clamp(num(P.reputation)-1,-50,50);}
const attemptsThisYear=P=>{const a=read(P)?.attempts;return a?.age===P.age?num(a.count):0;};
const MAX_ATTEMPTS=2,FAIL_COOLDOWN=2,MAX_PITY=.24,PITY_STEP=.08,CREW_LOCK_WIN=5,CREW_LOCK_LOSS=6,DBF_GAP=2;
const MIN_FAME={1:0,2:30,3:50,4:70};

/* 네임드 영입은 '인재를 모으는 해적단' 방침(crew-policy.js)의 선장만 할 수 있다. */
const POLICY_NAME="인재를 모으는 해적단";
const recruitPolicy=P=>P?.status==="해적"&&P.flags?.crewPolicy?.id==="recruit"&&(!P.crew||P.flags.crewPolicy.crew===P.crew);
/* 방침의 수소문(올해)과 정보상 연줄이 영입 가능성을 조금 올린다. */
const policyBonus=P=>{const c=P?.flags?.crewPolicy;if(!recruitPolicy(P))return 0;return (num(c.scoutUntil)>P.age?.05:0)+(c.contacts?.05:0);};

/* 영입했거나 다른 길(원작 일당·가족 등)로 이미 아는 그 인물 */
const known=(P,c,f=()=>true)=>(P?.npcs||[]).some(n=>(n.namedRecruit===c.id||n.canonId===c.id)&&f(n));

/* ── 환경: 게임 쪽 판정을 주입한다(테스트에서는 가짜로 바꾼다) ── */
function defaults(P){
 const FE=typeof globalThis!=="undefined"?globalThis.FactionEnemies:null;
 return {
  gov:s=>FE?FE.governmentSide(s):["해군","사이퍼 폴","천룡인","신의 기사단","오로성"].includes(s),
  opposed:(a,b)=>FE?FE.opposed(a,b):false,
  news:id=>P?.canonSeen?.[id]!==undefined,
  year:()=>typeof canonYear==="function"?canonYear():null,
  has:c=>known(P,c),
  gone:c=>known(P,c,n=>n.alive===false),
  toy:c=>P?.flags?.fruitFinisher?.marks?.[c.id]?.kind==="toy",
  capacity:()=>true,
  policy:()=>recruitPolicy(P),
  rivalCrew:()=>false,
  stats:()=>({knowledge:num(P?.knowledge),combat:num(P?.combat),nav:num(P?.skills?.["항해술"])}),
  crewSize:()=>0,
  stakeable:()=>[],
  blocks:()=>null
 };
}
const envOf=(P,e)=>({...defaults(P),...(e||{})});

/* 영입을 시도하는 쪽(플레이어)의 공통 조건. 통과하면 null, 아니면 이유. */
function playerGate(P,e){
 const env=envOf(P,e);
 if(!P||P.story||P.flags?.storyMode)return "일반 모드에서만 가능함";
 if(P.age<16||!(P.health>0)||P.alive===false||P.flags?.pendingDeath)return "지금은 사람을 모을 상황이 아님";
 if(P.flags?.impelDown||/노예|수감/.test(P.job||"")||P.status==="천룡인 소유 노예")return "자유로운 몸이어야 함";
 if(!env.policy())return "'"+POLICY_NAME+"' 방침의 선장만 가능함";
 if(P.worldMap?.voyage)return "항해 중에는 불가능함";
 if(env.rivalCrew())return "다른 선장의 해적단에 속해 있음";
 if(!env.capacity())return "동료 정원이 가득 참";
 return null;
}
function affinityOk(P,c,env){
 if(c.aff==="민간인")return true;
 const side=SIDE[c.aff]||c.aff;
 if(env.opposed(P.status,side)||env.opposed(P.status,c.aff))return false;
 return env.gov(P.status)===env.gov(side);
}
function eraReason(P,c,env){
 const cr=CREWS[c.crew];
 const year=env.year?.();
 if(c.from&&Number.isFinite(year)&&year<c.from)return "아직 만날 수 없는 시기임";
 if(cr.after&&!env.news(cr.after))return "아직 만날 수 없는 시기임";
 if(cr.until&&env.news(cr.until)&&!globalThis.CanonComeback?.back(P,c.crew))return "이 세력은 이미 흩어졌음";
 return null;
}
/* 한 번 인연을 맺은 인물은 살아 있든 세상을 떠났든 새로 만들지 않는다. */
const knownLock=(c,env)=>env.toy?.(c)?"열매 능력으로 장난감이 된 인물임":env.has(c)?(env.gone(c)?"세상을 떠난 인물임":"이미 인연이 맺어진 인물임"):null;
const baseLock=c=>c.lock==="captain"?"선장급 인물이라 데려올 수 없음":c.lock==="story"?"스토리 핵심 인물이라 데려올 수 없음":c.lock==="romance"?"전용 연애 루트가 있는 인물이라 데려올 수 없음":null;

function lockReason(P,c,e){
 if(globalThis.CanonLife?.isSelf?.(P,c.id))return "바로 당신 자신임";
 if(globalThis.CharlotteFamily?.is?.(P)&&/샬롯/.test(c.name))return "당신의 가족이라 영입할 수 없음";
 const env=envOf(P,e);
 const b=baseLock(c);if(b)return b;
 const k=knownLock(c,env);if(k)return k;
 if(globalThis.YonkoVassal?.hostile?.(P,CREWS[c.crew].name))return "모시는 해적단의 사람이라 데려올 수 없음";
 const era=eraReason(P,c,env);if(era)return era;
 if(!affinityOk(P,c,env))return "소속이 적대적이라 권유할 수 없음";
 const s=read(P);
 if(num(s?.until?.[c.id])>P.age)return (num(s.until[c.id])-P.age)+"년 뒤에 다시 권유할 수 있음";
 if(attemptsThisYear(P)>=MAX_ATTEMPTS)return "올해는 더 권유할 수 없음";
 if(fame(P)<MIN_FAME[c.tier])return "명성이 부족함 ("+MIN_FAME[c.tier]+" 필요)";
 return null;
}

/* ── 영입 확률 ─────────────────────────────────────────
 * 명성 기반 + 격차(전투력) + 성향·성격 보정 + 이미 알던 인연의 호감도 + 실패 보정 스택. 3%~85%. */
const AFFINITY={"모험심이 강한":"용기","반골 기질의":"용기","정의감이 강한":"선량","다정한":"선량","성실한":"신중","겁이 많은":"신중","야심가인":"야심","교활한":"야심"};
function chanceParts(P,c,known){
 const t=P?.traits||{};
 const key=AFFINITY[c.personality];
 const trait=key?Math.min(.10,.02*Math.min(5,num(t[key]))):0;
 const fameBase=.14+.55*(fame(P)/100);
 const tierCost=.055*(c.tier-1);
 const gap=clamp((num(P?.combat)-c.power)/400,-.10,.10);
 const rel=known?clamp((num(known.rel)-50)/250,-.10,.12):0;
 const fails=num(read(P)?.fails?.[c.id]);
 const pity=Math.min(MAX_PITY,PITY_STEP*fails);
 const scout=policyBonus(P),court=courtBonus(P,c);
 const sum=fameBase-tierCost+gap+trait+rel+pity+scout+court;
 return {fame:fameBase,tier:-tierCost,gap,trait,rel,pity,scout,court,chance:clamp(sum,.03,.85)};
}
const recruitChance=(P,c,known)=>chanceParts(P,c,known).chance;
const chanceWord=x=>x>=.6?"높음":x>=.35?"보통":x>=.15?"낮음":"매우 낮음";

function attempt(P,c,e,rng=Math.random){
 const reason=lockReason(P,c,e)||playerGate(P,e);
 if(reason)return {ok:false,blocked:true,reason};
 const s=state(P),known=(P.npcs||[]).find(n=>n.namedRecruit===c.id);
 const chance=recruitChance(P,c,known);
 if(s.courted)delete s.courted[c.id];
 s.attempts=s.attempts.age===P.age?{age:P.age,count:num(s.attempts.count)+1}:{age:P.age,count:1};
 if(rng()<chance){delete s.fails[c.id];delete s.until[c.id];return {ok:true,chance};}
 s.fails[c.id]=num(s.fails[c.id])+1;s.until[c.id]=P.age+FAIL_COOLDOWN;
 return {ok:false,chance,fails:s.fails[c.id]};
}

/* ── 데비백파이트 ───────────────────────────────────── */
const isCaptain=P=>P?.status==="해적"&&!!(P.flags?.ownCrew||P.rankTitle==="선장");
function dbfLock(P,c,e){
 const env=envOf(P,e);
 const b=baseLock(c);if(b)return b;
 const cr=CREWS[c.crew];
 if(cr.aff!=="해적")return "정부 소속은 데비백파이트를 받지 않음";
 if(!isCaptain(P))return "자기 해적단을 가진 선장만 신청할 수 있음";
 if(!P.vessel)return "배가 있어야 신청할 수 있음";
 const k=knownLock(c,env);if(k)return k;
 if(globalThis.YonkoVassal?.hostile?.(P,CREWS[c.crew].name))return "모시는 해적단의 사람이라 데려올 수 없음";
 const era=eraReason(P,c,env);if(era)return era;
 if(num(P.bounty)<cr.minBounty)return "현상금이 부족함 ("+cr.minBounty.toLocaleString("ko-KR")+" 베리 필요)";
 const s=read(P);
 if(num(s?.crewLock?.[c.crew])>P.age)return "같은 세력과는 "+(num(s.crewLock[c.crew])-P.age)+"년 뒤에 다시 겨룰 수 있음";
 if(P.age-num(s?.dbf?.last??-99)<DBF_GAP)return "최근에 이미 승부를 치렀음";
 return null;
}
function dbfRounds(P,c,e){
 const env=envOf(P,e),st=env.stats();
 const crew=Math.min(10,2*env.crewSize());
 const foe=c.power+3*c.tier;
 const mk=(name,mine,theirs)=>({name,chance:clamp(.5+(mine+crew-theirs)/160,.15,.85)});
 return [
  mk("사이코로 파이트",num(st.knowledge),Math.round(foe*.6+10)),
  mk("도넛 레이스",num(st.nav),Math.round(foe*.7)),
  mk("주먹 승부",num(st.combat),foe)
 ];
}
function dbfPlay(P,c,e,rng=Math.random){
 return dbfApply(P,c,dbfRounds(P,c,e).map(r=>({...r,win:rng()<r.chance})));
}
/* 판 결과(미니게임 또는 굴림)를 기록한다. 3판 2선승. */
function dbfApply(P,c,rounds){
 const wins=rounds.filter(r=>r.win).length,won=wins>=2;
 const s=state(P);
 s.dbf.last=P.age;s.dbf[won?"wins":"losses"]=num(s.dbf[won?"wins":"losses"])+1;
 s.crewLock[c.crew]=P.age+(won?CREW_LOCK_WIN:CREW_LOCK_LOSS);
 if(won){delete s.fails[c.id];delete s.until[c.id];}
 return {won,wins,rounds};
}
/* 패배 패널티 계획. 동료를 걸었으면 그 동료를, 아니면 깃발(재산·현상금)을 잃는다. */
function dbfPenalty(P,c,stake){
 const t=c.tier;
 const base={reputation:-(4+2*t),bounty:-Math.floor(num(P.bounty)*.04*t),recoverLock:CREW_LOCK_LOSS};
 if(stake&&stake!=="flag")return {...base,kind:"companion",companionId:stake};
 const money=Math.min(Math.max(0,num(P.money)),Math.max(10000,Math.floor(num(P.money)*.12*t)));
 return {...base,kind:"flag",money:-money};
}

/* ── 승선 후 관계: 결혼 해금 · 꿈 궤도 · 이탈과 복구 ──── */
const DRIFT_WARN=2,DRIFT_LEAVE=5,GRACE_YEARS=2,STALL_LIMIT=4,MAX_DEPARTURES=2;
function ensureBond(n,P){
 if(!n.nrBond||typeof n.nrBond!=="object")n.nrBond={};
 const b=n.nrBond;
 b.v=1;b.state||=("aboard");b.joinedAge??=P.age;b.shared=num(b.shared);b.trust=clamp(num(b.trust??40),0,100);
 b.drift=num(b.drift);b.okStreak=num(b.okStreak);b.stall=num(b.stall);b.warn=num(b.warn);b.departures=num(b.departures);
 return b;
}
/* 꿈이 궤도에 있는지 읽을 신호. progress는 0~1 또는 null(알 수 없음). */
function signalsOf(P,sources){
 const d=P?.dream,src=sources||{};
 if(!d||!d.id)return {abandoned:true,done:false,progress:null,companionOff:false};
 const done=d.status==="달성"||!!src.done;
 const abandoned=d.status==="포기";
 const companionOff=d.id==="someone_else"&&d.status==="진행"&&src.member===false;
 const progress=Number.isFinite(src.progress)?clamp(src.progress,0,1):null;
 return {abandoned,done,progress,companionOff};
}
function orbitTick(b,sig,age){
 if(b.lastTick===age)return b.orbit;
 b.lastTick=age;
 if(b.state==="closed")return b.orbit="closed";
 let ok;
 const grace=(b.state==="aboard")&&(age-b.joinedAge<GRACE_YEARS||age<(b.graceUntil??-1));
 if(sig.done){ok=true;b.stall=0;}
 else if(sig.abandoned||sig.companionOff)ok=false;
 else if(sig.progress==null)ok=true;
 else{
  if(b.lastProgress==null)b.lastProgress=sig.progress;
  if(sig.progress>=b.lastProgress+.005){b.lastProgress=sig.progress;b.stall=0;ok=true;}
  else{b.stall=num(b.stall)+1;ok=grace||b.stall<STALL_LIMIT;}
 }
 if(b.state==="aboard"){
  if(ok){b.drift=Math.max(0,b.drift-1);b.okStreak+=1;}
  else{b.drift+=sig.abandoned?2:1;b.okStreak=0;}
  if(b.drift===0&&b.warn===1&&ok&&b.okStreak>=2)b.warn=0;
  if(b.drift===0&&ok)b.trust=clamp(b.trust+3,0,100);else if(b.drift>0)b.trust=clamp(b.trust-2,0,100);
 }else if(b.state==="departed"){b.okStreak=ok?b.okStreak+1:0;}
 return b.orbit=ok?"ok":"off";
}
/* 게임의 marry()와 같은 규칙: 배우자는 플레이어와 다른 성별이다. */
const spouseGender=P=>P?.gender==="남성"?"여성":"남성";
const adult=(n,P)=>num(n.age)/(num(n.scale)||1)>=18;
function marriageGate(P,n,e){
 const env=envOf(P,e),b=n?.nrBond,c=BYID.get(n?.namedRecruit);
 if(!b||!c)return "영입한 동료가 아님";
 if(n.gender!==spouseGender(P))return "해당하지 않음";
 if(c.marry===false)return "해당하지 않음";
 if(!n.alive)return "세상을 떠남";
 if(n.role==="배우자")return "이미 결혼함";
 if(b.state!=="aboard")return "지금은 함께 승선하고 있지 않음";
 if(P.age<18||!adult(n,P))return "아직 어림";
 if(P.age-b.joinedAge<3)return "함께한 시간이 부족함";
 if(b.shared<2)return "함께한 사건이 부족함";
 if(b.trust<70)return "신뢰가 부족함";
 if(num(n.rel)<75)return "호감이 부족함";
 if(b.drift>0||b.warn>0)return "꿈의 궤도에서 멀어지고 있음";
 if(num(b.proposalLock)>P.age)return "얼마 전 청혼을 미뤘음";
 const blocked=env.blocks(P,n);if(blocked)return blocked;
 return null;
}
function reunionGate(P,n,sig){
 const b=n?.nrBond;
 if(!b||b.state!=="departed"||!n.alive)return "해당하지 않음";
 if(b.departures>=MAX_DEPARTURES)return "인연이 정리됨";
 if(P.age-num(b.departedAge)<3)return "아직 시간이 필요함";
 if(!(sig?.done||b.okStreak>=2))return "꿈의 궤도로 돌아와야 함";
 return null;
}
const wantsDeparture=b=>b.state==="aboard"&&b.warn===1&&(b.drift>=DRIFT_LEAVE||b.promiseBroken===true);
/* 경고 때 "다시 꿈을 향해" 약속한 뒤 또 경고할 만큼 멀어지면 약속을 어긴 것이다.
 * roll(0~1)이 0.5 미만이면 바로 떠날 결심을 하고(leave), 아니면 한 번 더 경고한다(warn). 약속은 한 번 판정하면 끝난다. */
const BROKEN_LEAVE=.5;
function promiseCheck(b,roll){
 if(b?.state!=="aboard"||b.promiseAge==null||b.warn!==0||b.drift<DRIFT_WARN)return null;
 delete b.promiseAge;b.brokenPromises=num(b.brokenPromises)+1;
 if(roll<BROKEN_LEAVE){b.warn=1;b.promiseBroken=true;b.trust=clamp(b.trust-6,0,100);return "leave";}
 return "warn";
}
const wantsWarning=b=>b.state==="aboard"&&b.drift>=DRIFT_WARN&&b.warn===0;
function leaveChance(b,n){return clamp(.15+.004*b.trust+.003*num(n.rel),.1,.6);}

/* 결정론적 선택(연간 장면을 만들 때는 Math.random을 쓰지 않는다 — 저장 복원이 같은 장면을 다시 만들어야 한다). */
function pickYear(seed){let h=2166136261;for(const ch of String(seed)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return (h>>>0)/4294967296;}

const model={crewNameOf,ageOf,withdraw,dbfApply,POLICY_NAME,recruitPolicy,policyBonus,CREWS,ROSTER,BYID,memberOf,crewOfLabel,fame,state,read,attemptsThisYear,playerGate,lockReason,dbfLock,chanceParts,recruitChance,chanceWord,attempt,
 dbfRounds,dbfPlay,dbfPenalty,isCaptain,ensureBond,signalsOf,orbitTick,marriageGate,reunionGate,wantsDeparture,wantsWarning,promiseCheck,spouseGender,leaveChance,pickYear,
 CONST:{MAX_ATTEMPTS,FAIL_COOLDOWN,MAX_PITY,PITY_STEP,CREW_LOCK_WIN,CREW_LOCK_LOSS,DBF_GAP,MIN_FAME,DRIFT_WARN,DRIFT_LEAVE,GRACE_YEARS,STALL_LIMIT,MAX_DEPARTURES,BROKEN_LEAVE}};
if(typeof document==="undefined"){globalThis.NamedRecruitModel=model;if(typeof module!=="undefined")module.exports=model;return;}
/* ── 브라우저 연결 ─────────────────────────────────────── */
const cur=()=>typeof p==="undefined"?null:p;
const CM=()=>window.CompanionManagement;
const LIST_TITLE="원작 인물 영입을 시도한다";
const OLD_LIST_TITLES=["이 세력의 동료 후보를 살펴본다"]; // 예전 저장의 선택지 제목
const sideAff=P=>["해적","해군","혁명군","사이퍼 폴"].includes(P.status)?P.status:"민간인";
const rep=(P,d)=>{P.reputation=clamp(num(P.reputation)+d,-50,50);};
const stakeList=P=>(P.npcs||[]).filter(n=>n.alive!==false&&CM()?.model.active(P,n)&&!CM().model.fixed(n)&&!n.bloodRelative&&n.role==="동료"&&P.spouseId!==n.id&&P.saga?.loverId!==n.id);
function marriageBlock(P,n){
 const exclusive=window.NpcDialogue?.exclusiveLover?.();
 if(exclusive&&exclusive.id!==n.id)return "연인과의 관계가 이어지는 동안은 불가능함";
 const spouse=(P.npcs||[]).find(x=>x.id===P.spouseId);
 if(spouse?.alive)return "이미 배우자가 있음";
 const lover=(P.npcs||[]).find(x=>x.id===P.saga?.loverId);
 if(lover?.alive&&lover.id!==n.id)return "연인이 있는 동안은 불가능함";
 if(P.dream?.id==="romance"&&P.dream.status==="진행"&&P.flags?.romanceInterest)return "연모하는 대상이 있는 동안은 보류됨";
 if(window.FamilyRoute?.priority?.())return "가족 루트의 우선 대상이 있는 동안은 보류됨";
 return null;
}
function env(P){
 const FE=globalThis.FactionEnemies;
 return {
  gov:s=>FE.governmentSide(s),opposed:(a,b)=>FE.opposed(a,b),
  news:id=>P.canonSeen?.[id]!==undefined,
  year:()=>typeof canonYear==="function"?canonYear():null,
  has:c=>known(P,c),
  gone:c=>known(P,c,n=>n.alive===false),
  capacity:()=>!!P.story||(CM()?CM().canRecruit():true),
  policy:()=>typeof CrewPolicy!=="undefined"?!!CrewPolicy.recruiting():model.recruitPolicy(P),
  rivalCrew:()=>!!window.CompanionDream?.member?.(P),
  stats:()=>({knowledge:P.knowledge,combat:P.combat,nav:typeof skv==="function"?skv("항해술"):0}),
  crewSize:()=>(P.npcs||[]).filter(n=>CM()?.model.active(P,n)).length,
  stakeable:()=>stakeList(P),
  blocks:marriageBlock
 };
}
const queue=s=>{if(!s||typeof scenes==="undefined")return;if(scenes.slice(sceneIndex+1).some(x=>x?.key===s.key))return;scenes.splice(Math.min(sceneIndex+1,scenes.length),0,s);};
let seq=0;
const result=(title,body)=>({key:"nr_result_"+cur().age+"_"+(++seq),essential:true,title,body,choices:null,effect:()=>{},summary:null});
const note=(n,line)=>{try{npcStory(n,line);}catch{}log(n.name+" · "+line);};
const hash=s=>model.pickYear(s);

/* ── 원래 조우로 돌아가기 ──
 * 후보를 살펴보는 동안 원래 조우 장면의 복제본이 바로 뒤에 기다린다. 물러나거나 거절당하면 그 조우를 그대로 치르고,
 * 영입에 성공하거나 데비백파이트를 치르면 조우가 대화로 끝난 것이므로 복제본을 뺀다.
 * 복제본은 원래 장면과 키·제목이 같아 저장 복원 때 연간 장면 목록에서 그대로 다시 찾는다. */
const backOf=P=>{const b=read(P)?.back;return b&&b.age===P.age?b:null;};
function settle(){
 const P=cur(),b=backOf(P);if(!b||typeof scenes==="undefined")return;
 for(let i=scenes.length-1;i>sceneIndex;i--)if(String(sceneKey(scenes[i]||{}))===b.key&&scenes[i]?.title===b.title){scenes.splice(i,1);break;}
 delete model.state(P).back;
}
function returnTo(s){
 const P=cur();
 const back={...s,choices:s.choices.filter(c=>c.title!==LIST_TITLE)};
 model.state(P).back={age:P.age,key:String(sceneKey(s)),title:s.title};
 queue(back);
}

/* 영입 성공: 새 동료를 만든다(이미 인연이 있던 인물은 만들지 않는다). */
function join(c){
 const P=cur();
 if(!P.story&&CM()&&!CM().canRecruit())return null;
 const n=makeNpc({role:"동료",name:c.name,gender:c.gender,...(c.race?{race:c.race}:{}),age:model.ageOf(c,env(P).year()),personality:c.personality,aff:sideAff(P),job:c.job,power:c.power,rel:ri(60,72),beautySkip:true});
 n.name=c.name;n.namedRecruit=c.id;n.companionFocus=c.job;
 if(globalThis.CanonSD?.list?.some(x=>x.id===c.id))n.canonId=c.id;
 const joined=registerCompanionNpc(n,"네임드 조우",true);
 if(!joined){const i=P.npcs.indexOf(n);if(i>=0)P.npcs.splice(i,1);return null;}
 const b=model.ensureBond(n,P);b.joinedAge=P.age;b.lastProgress=null;
 window.WorldMap?.setFollowing?.(n,true);
 addNews(`${P.name}, ${model.crewNameOf(P,c)}의 ${c.name}${eul(c.name)} 동료로 영입`);
 log(`${c.name}${ga(c.name)} 동료로 합류함`);
 return n;
}

/* 전용 도트가 있는 인물이면 영입 장면에 그 모습을 보여 준다 */
const sdOf=c=>globalThis.CanonSD?.list?.some(x=>x.id===c.id)?{sdId:c.id}:{};

/* ── 장면: 후보 리스트 → 후보 → (영입 | 데비백파이트) ── */
function listScene(crewKey){
 const P=cur(),crew=CREWS[crewKey];if(!P||!crew)return null;
 const turn=P.age,place=P.place?.name,E=env(P);
 const valid=()=>p===P&&P.age===turn&&P.place?.name===place&&!P.story;
 const members=model.memberOf(crewKey);
 const gate=model.playerGate(P,E);
 const row=c=>{const r=model.lockReason(P,c,E),d=model.dbfLock(P,c,E);if(r&&d)return {c,lock:r};return {c,lock:null,word:model.chanceWord(model.recruitChance(P,c))};};
 const rows=members.map(row);
 const lines=rows.map(({c,lock,word})=>"· "+c.name+" — "+c.job+(lock?" (불가: "+lock+")":" (영입 가능성 "+word+")")).join("\n");
 return {key:"nr_list_"+crewKey,essential:true,major:false,minAge:16,title:crew.name+" 후보",
  body:crew.name+"의 이름난 인물들이 눈에 들어옵니다. 싸우기 전에 말을 걸어 볼 만한 사람이 있는지 살펴봅니다.\n\n"+lines+(gate?"\n\n지금은 "+gate+".":""),
  callbackValid:valid,
  choices:[
   ...rows.map(({c,lock})=>({title:c.name+"에게 말을 건다",desc:lock?"지금은 다가갈 수 없다":"설득하거나 승부를 청한다",_lock:()=>lock?model.lockReason(P,c,E)||model.dbfLock(P,c,E)||null:null,run:()=>{if(valid())queue(candScene(crewKey,c.id));}})),
   {title:"살펴보기를 마친다",desc:"아무에게도 말을 걸지 않는다",run:()=>{if(valid())log(crew.name+"의 인물들을 지켜만 봄");}}
  ]};
}
function candScene(crewKey,id){
 const P=cur(),c=model.BYID.get(id),crew=CREWS[crewKey];if(!P||!c||!crew||c.crew!==crewKey)return null;
 const turn=P.age,place=P.place?.name,E=env(P);
 const valid=()=>p===P&&P.age===turn&&P.place?.name===place&&!P.story;
 const parts=model.chanceParts(P,c),pct=Math.round(parts.chance*100);
 const talkLock=()=>model.lockReason(P,c,E)||model.playerGate(P,E);
 const dbfL=()=>model.dbfLock(P,c,E)||model.playerGate(P,E);
 const fails=num(model.read(P)?.fails?.[c.id]);
 return {key:"nr_cand_"+crewKey+"_"+id,essential:true,minAge:16,title:c.name+" 영입 제안",...sdOf(c),
  body:c.name+eun(c.name)+" "+(c.job.startsWith(crew.name)?"":model.crewNameOf(P,c)+"의 ")+c.job.replace(/^CP /,"")+"입니다. 설득이 통할 가능성은 "+model.chanceWord(parts.chance)+"(약 "+pct+"%)입니다."+(fails?" 지난 거절 덕분에 마음이 조금 열려 있습니다.":"")+(parts.court?" 지난번에 말을 아끼고 물러난 당신을 기억하는 눈치입니다.":"")+"\n\n정면으로 권해 볼지, 승부로 데려올지 정해야 합니다.",
  callbackValid:valid,
  choices:[
   {title:"내 동료가 돼라고 말한다",desc:"명성과 인연에 따라 결과가 갈린다",_lock:talkLock,run:()=>{if(valid())recruit(c);}},
   {title:"데비백파이트를 신청한다",desc:"이기면 데려오고 지면 대가를 치른다",_lock:dbfL,run:()=>{if(valid()&&!dbfL())queue(stakeScene(crewKey,id));}},
   {title:"말을 거두고 물러난다",desc:"망설인 소문이 나지만 나를 기억한다",run:()=>{if(valid()){model.withdraw(P,c);log(c.name+"에게 눈인사만 건네고 물러남");}}}
  ]};
}
function recruit(c){
 const P=cur(),res=model.attempt(P,c,env(P));
 if(res.blocked){queue(result("영입 불가",c.name+"에게 다가갔지만 지금은 어렵습니다. "+res.reason+"."));return;}
 if(res.ok){
  const n=join(c);
  if(n){
   settle();
   P.happiness=clamp(num(P.happiness)+3,0,100);rep(P,2);
   note(n,"내 동료가 되어 달라는 청을 받아들임");
   queue(result("새 동료 영입",c.name+eun(c.name)+" 잠시 당신을 바라보다가 고개를 끄덕입니다. \"좋아, 네 배에 올라타지.\" 가진 이름값이 사람을 움직였습니다."));
  }else queue(result("영입 보류","승낙을 받았지만 배에 빈자리가 없어 합류를 미뤘습니다. 동료 정원을 정리한 뒤 다시 찾아야 합니다."));
  return;
 }
 P.happiness=clamp(num(P.happiness)-1,0,100);rep(P,-1);
 log(c.name+"에게 동료 제안을 거절당함");
 queue(result("거절당한 제안",c.name+eun(c.name)+" 고개를 젓습니다. \"아직은 네 이름만 보고 따라갈 수 없어.\" 한동안 다시 권해도 소용이 없지만, 다음에는 마음이 조금 더 열릴 것입니다."));
}
/* 데비백파이트 미니게임(davy-back-fight.js)을 열고, 끝나면 결과를 반영한 뒤 다음 장면으로 넘어간다.
 * 화면을 열 수 없으면(테스트·미니게임 파일 없음) 예전처럼 능력치 굴림으로 치른다. */
function match(crewKey,c,stake,valid){
 const P=cur(),done=()=>{if(typeof finishScene==="function")finishScene();};
 if(!valid()){done();return;}
 const rounds=model.dbfRounds(P,c,env(P));
 const opened=window.DavyBackFight?.open({rounds,foe:c.name,crew:CREWS[crewKey].name,active:()=>cur()===P&&!P.story,
  onFinish:r=>{if(cur()===P&&valid()&&window.DavyBackFight.validResult(r))play(crewKey,c,stake,r.rounds);done();}});
 if(!opened){play(crewKey,c,stake);done();}
}
function stakeScene(crewKey,id){
 const P=cur(),c=model.BYID.get(id),crew=CREWS[crewKey];if(!P||!c||!crew)return null;
 const turn=P.age,place=P.place?.name,E=env(P);
 const valid=()=>p===P&&P.age===turn&&P.place?.name===place&&!model.dbfLock(P,c,E);
 const mates=stakeList(P);
 return {key:"nr_stake_"+crewKey+"_"+id,essential:true,minAge:16,title:"데비백파이트 신청",
  body:"데비백파이트는 두 해적단이 깃발을 걸고 세 판을 겨루는 승부입니다. 이기면 "+c.name+eul(c.name)+" 데려오고, 지면 건 것을 잃습니다. 무엇을 걸지 정해야 합니다.",
  callbackValid:valid,
  choices:[
   ...mates.map(n=>({title:n.name+eul(n.name)+" 걸고 겨룬다",desc:"지면 그 동료를 잃는다 · 전용 화면에서 직접 겨룸",run:()=>{},after:()=>match(crewKey,c,n.id,valid)})),
   {title:"해적단의 깃발을 걸고 겨룬다",desc:"지면 재산과 이름값을 잃는다 · 전용 화면에서 직접 겨룸",run:()=>{},after:()=>match(crewKey,c,"flag",valid)},
   {title:"신청을 거둔다",desc:"승부는 열리지 않는다",run:()=>{log("데비백파이트 신청을 거둠");}}
  ]};
}
function play(crewKey,c,stake,rounds){
 const P=cur(),E=env(P),crew=CREWS[crewKey];
 if(model.dbfLock(P,c,E))return;
 const out=rounds?model.dbfApply(P,c,rounds):model.dbfPlay(P,c,E);
 settle();
 const text=out.rounds.map(r=>"· "+r.name+": "+(r.played===false?"치르지 않음":r.win?"승리":"패배")).join("\n");
 if(out.won){
  const n=join(c);
  rep(P,2+c.tier);P.happiness=clamp(num(P.happiness)+5,0,100);
  log(crew.name+wa(crew.name)+"의 데비백파이트에서 승리함");
  queue(result("데비백파이트 승리",text+"\n\n"+(n?c.name+eun(c.name)+" 약속대로 당신의 깃발 아래로 옮겨 왔습니다.":"승부는 이겼지만 배에 빈자리가 없어 "+c.name+"의 합류는 미뤄졌습니다.")+" "+crew.name+wa(crew.name)+"는 한동안 다시 겨룰 수 없습니다."));
  return;
 }
 const plan=model.dbfPenalty(P,c,stake);
 rep(P,plan.reputation);P.happiness=clamp(num(P.happiness)-5,0,100);
 P.bounty=Math.max(0,num(P.bounty)+plan.bounty);
 let lost;
 if(plan.kind==="companion"){
  const n=(P.npcs||[]).find(x=>x.id===plan.companionId);
  if(n){CM()?.model.detach(P,n,"former");n.rel=Math.max(0,num(n.rel)-10);n.lostToCrew=crew.name;if(n.nrBond)n.nrBond.state="closed";note(n,crew.name+"에게 데비백파이트 내기로 넘어감");lost=n.name+eul(n.name)+" 잃었습니다";}
  else lost="걸었던 동료를 잃었습니다";
 }else{
  P.money=Math.max(0,num(P.money)+plan.money);
  lost="깃발과 함께 "+Math.abs(plan.money).toLocaleString("ko-KR")+" 베리어치 물자를 빼앗겼습니다";
 }
 log(crew.name+wa(crew.name)+"의 데비백파이트에서 패배함");
 queue(result("데비백파이트 패배",text+"\n\n"+lost+". 해적단의 이름값도 떨어졌습니다. "+crew.name+wa(crew.name)+"는 한동안 다시 겨룰 수 없습니다."));
}

/* ── 조우 장면에 후보 선택지 붙이기 ── */
/* 말을 걸 수 있는 후보가 한 명이라도 있어야 선택지를 붙인다(적대 세력·흩어진 세력과의 조우에서 공짜로 빠지는 길을 막음). */
function approachable(P,crewKey){
 const E=env(P);
 if(model.playerGate(P,E))return false;
 return model.memberOf(crewKey).some(c=>!model.lockReason(P,c,E)||!model.dbfLock(P,c,E));
}
const SKIP_KEY=/^(?:nr_|intervention_|saga_|companion_dream_|dialogue_|dream_|cm_)/;
function decorate(s,force,label){
 const P=cur();
 if(!s||s._nrDec||!Array.isArray(s.choices)||!P)return s;
 if(!force&&(P.story||P.age<16||s.essential||SKIP_KEY.test(String(s.key||""))))return s;
 const crewKey=model.crewOfLabel(label||s.randomFoe||s.sdFoeName);
 if(!crewKey&&!force)return s;
 const back=backOf(P);
 if(!force&&back&&back.key===String(sceneKey(s))&&back.title===s.title)return s;
 if(!force&&!approachable(P,crewKey))return s;
 s._nrDec=true;
 if(s.choices.some(c=>c.title===LIST_TITLE))return s;
 s.choices=[...s.choices,{title:LIST_TITLE,desc:(crewKey?CREWS[crewKey].name+"의 ":"")+"원작 인물에게 동료를 권한다 · 안 되면 조우는 그대로",run:()=>{if(crewKey&&cur()===P&&!P.story){returnTo(s);queue(listScene(crewKey));}else log("이 조우에서는 말을 걸 만한 인물이 없음");}}];
 return s;
}
const oldFit=fitScene;
fitScene=function(s){const x=oldFit.apply(this,arguments);return x?decorate(x):x;};
const oldResume=resumeSceneFromDescriptor;
resumeSceneFromDescriptor=function(x,d){
 if(x&&d&&Array.isArray(d.choices)&&[LIST_TITLE,...OLD_LIST_TITLES].some(t=>d.choices.includes(t)))decorate(x,true,x.randomFoe||x.sdFoeName||d.randomFoe);
 return oldResume.apply(this,arguments);
};

/* ── 승선 후 관계: 연간 한 장면(이탈 > 경고 > 재회 > 청혼 > 동행) ── */
function dreamSignals(P){
 let progress=null,done=false,member;
 try{
  const D=P.dream&&typeof DREAMS!=="undefined"?DREAMS[P.dream.id]:null;
  const v=D?.progress?.();if(Number.isFinite(v))progress=v;
  done=!!D?.done?.();
  if(P.dream?.id==="someone_else"){member=!!window.CompanionDream?.member(P);if(Number.isFinite(window.CompanionDream?.progress?.(P)))progress=window.CompanionDream.progress(P);}
 }catch{}
 return model.signalsOf(P,{progress,done,member});
}
const bonded=P=>(P.npcs||[]).filter(n=>n.nrBond&&n.alive!==false).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
const here=(P,n)=>CM()?.model.active(P,n);
const ok=(P,turn,place)=>p===P&&P.age===turn&&P.place?.name===place;
function depart(P,n){
 const b=n.nrBond,wasMarried=n.role==="배우자"&&P.spouseId===n.id;
 if(wasMarried){P.spouseId=null;P.partner=null;n.title=null;b.wasMarried=true;P.happiness=clamp(num(P.happiness)-10,0,100);failRecord("이혼");}
 n.role="동료";
 CM()?.model.detach(P,n,"former");
 n.mapFollow=false;n.rel=Math.max(0,num(n.rel)-8);
 b.state="departed";b.departedAge=P.age;b.departures+=1;b.okStreak=0;b.drift=0;b.warn=0;b.promiseBroken=false;delete b.promiseAge;
 note(n,wasMarried?"꿈의 길이 달라 결별하고 배에서 내림":"꿈의 길이 달라 배에서 내림");
}
function voyageScene(P,n){
 const turn=P.age,place=P.place?.name,b=n.nrBond,v=()=>ok(P,turn,place)&&here(P,n)&&b.state==="aboard";
 const mark=(trust)=>{b.shared+=1;b.trust=clamp(b.trust+trust,0,100);b.lastVoyage=P.age;n.rel=Math.min(100,num(n.rel)+2);};
 return {key:"nr_voyage_"+n.id+"_"+turn,essential:true,minAge:16,title:n.name+wa(n.name)+"의 항해",
  body:"바람이 잠잠한 밤, "+n.name+ga(n.name)+" 당신 곁으로 와 앉습니다. 이 배에서 함께한 시간이 꽤 쌓였다며 앞으로의 항로를 묻습니다.",callbackValid:v,
  choices:[
   {title:"해도를 펼쳐 꿈의 항로를 의논한다",desc:"배움은 크지만 밤을 새운다",run:()=>{if(!v())return;mark(6);P.knowledge=clamp(num(P.knowledge)+2,0,100);P.happiness=clamp(num(P.happiness)-1,0,100);note(n,"밤새 꿈의 항로를 함께 의논함");}},
   {title:"갑판에서 함께 별을 본다",desc:"마음은 편하지만 배움은 없다",run:()=>{if(!v())return;mark(3);P.happiness=clamp(num(P.happiness)+4,0,100);note(n,"갑판에서 별을 함께 바라봄");}},
   {title:"위험한 해역을 일부러 지나 본다",desc:"실력이 붙지만 다칠 수 있다",run:()=>{if(!v())return;mark(4);P.combat=clamp(num(P.combat)+2,0,100);if(Math.random()<.3){P.health=clamp(num(P.health)-6,0,100);b.trust=clamp(b.trust-2,0,100);log("거친 해역에서 부상을 입음");}note(n,"위험한 해역을 함께 돌파함");}}
  ]};
}
function proposalScene(P,n){
 const turn=P.age,place=P.place?.name,b=n.nrBond,v=()=>ok(P,turn,place)&&here(P,n)&&!model.marriageGate(P,n,env(P));
 return {key:"nr_proposal_"+n.id+"_"+turn,essential:true,major:true,minAge:18,title:n.name+"에게 청혼",
  body:n.name+wa(n.name)+" 함께한 항해가 어느새 해를 넘겨 쌓였습니다. 위험한 순간마다 곁을 지켜 준 사람입니다. 이 마음을 말로 꺼낼 때가 온 것 같습니다.",callbackValid:v,
  choices:[
   {title:"청혼한다",desc:"배 위에서 평생을 약속한다",run:()=>{
     if(!v())return;
     marry(n,{preserveIdentity:true});
     if(P.spouseId!==n.id){log(n.name+wa(n.name)+"의 결혼이 성사되지 못함");return;}
     b.marriedAge=P.age;P.happiness=clamp(num(P.happiness)+8,0,100);P.relationship=clamp(num(P.relationship)+3,0,100);note(n,"승선 후 결혼함");}},
   {title:"아직 때가 아니라고 말한다",desc:"신뢰는 조금 흔들린다",run:()=>{if(!ok(P,turn,place))return;b.proposalLock=P.age+2;b.trust=clamp(b.trust-3,0,100);note(n,"청혼을 미룸");}}
  ]};
}
function warnScene(P,n){
 const turn=P.age,place=P.place?.name,b=n.nrBond,v=()=>ok(P,turn,place)&&b.state==="aboard"&&model.wantsWarning(b);
 return {key:"nr_warn_"+n.id+"_"+turn,essential:true,major:true,minAge:16,title:"멀어지는 꿈",
  body:n.name+ga(n.name)+" 조용히 말을 꺼냅니다. 요즘 당신이 처음 품었던 꿈에서 조금씩 멀어지고 있는 것 같다고 합니다. 같은 배를 타는 이유가 그 꿈이었다고도 덧붙입니다.",callbackValid:v,
  choices:[
   {title:"다시 꿈을 향해 나아가겠다고 약속한다",desc:"약속은 지켜야 의미가 있다",run:()=>{if(!v())return;b.drift=Math.max(0,b.drift-2);b.warn=0;b.trust=clamp(b.trust+2,0,100);b.promiseAge=P.age;b.graceUntil=P.age+GRACE_YEARS;b.stall=0;P.happiness=clamp(num(P.happiness)-2,0,100);note(n,"꿈을 향해 다시 나아가겠다고 약속함");}},
   {title:"지금의 길도 내가 고른 길이라고 말한다",desc:"솔직하지만 마음이 멀어진다",run:()=>{if(!v())return;b.drift+=1;b.warn=1;b.warnedAge=P.age;b.trust=clamp(b.trust-6,0,100);n.rel=Math.max(0,num(n.rel)-4);note(n,"지금의 길도 선택이라고 답함");}}
  ]};
}
function leaveScene(P,n){
 const turn=P.age,place=P.place?.name,b=n.nrBond,v=()=>ok(P,turn,place)&&model.wantsDeparture(b)&&here(P,n);
 const married=n.role==="배우자"&&P.spouseId===n.id;
 return {key:"nr_leave_"+n.id+"_"+turn,essential:true,major:true,minAge:16,title:married?"갈라서는 길":"떠나겠다는 말",
  body:n.name+ga(n.name)+" 짐을 꾸려 갑판에 서 있습니다. "+(b.promiseBroken?"꿈을 향해 다시 나아가겠다던 약속이 지켜지지 않았다고 합니다.":"경고를 했을 때 이미 마음을 정했다고 합니다.")+" 이 배는 더 이상 자신의 꿈이 닿는 곳이 아니라고 말합니다.",callbackValid:v,
  choices:[
   {title:"끝까지 붙잡는다",desc:"마음을 돌릴 수도, 상처만 남길 수도 있다",run:()=>{
     if(!v())return;
     if(Math.random()<model.leaveChance(b,n)){b.drift=3;b.promiseBroken=false;b.trust=clamp(b.trust-8,0,100);note(n,"붙잡는 말에 한 번 더 남기로 함");queue(result("마음을 돌리다",n.name+eun(n.name)+" 오래 침묵하다가 짐을 내려놓습니다. 이번이 마지막 기회라고 못을 박습니다."));}
     else{depart(P,n);queue(result("끝내 떠난 사람",n.name+eun(n.name)+" 붙잡는 손을 조용히 풀고 뭍으로 내려갑니다. 당신의 꿈이 제자리를 찾으면 다시 만날 날이 올지도 모릅니다."));}
   }},
   {title:"웃으며 보내 준다",desc:"서운하지만 재회의 길은 남는다",run:()=>{if(!v())return;depart(P,n);P.happiness=clamp(num(P.happiness)-4,0,100);queue(result("배웅",n.name+eul(n.name)+" 부두까지 배웅합니다. 꿈의 궤도로 돌아오면 다시 만나자는 약속이 남았습니다."));}}
  ]};
}
function reunionScene(P,n,sig){
 const turn=P.age,place=P.place?.name,b=n.nrBond,v=()=>ok(P,turn,place)&&!model.reunionGate(P,n,dreamSignals(P))&&!!CM();
 const canRemarry=b.wasMarried&&!marriageBlock(P,n)&&n.gender===model.spouseGender(P)&&BYID_MARRY(n);
 return {key:"nr_reunion_"+n.id+"_"+turn,essential:true,major:true,minAge:16,title:n.name+wa(n.name)+"의 재회",
  body:"당신이 다시 꿈의 궤도로 돌아왔다는 소문을 들은 "+n.name+ga(n.name)+" 직접 찾아왔습니다. 처음 배를 떠날 때보다 표정이 한결 부드럽습니다.",callbackValid:v,
  choices:[
   {title:"다시 동료로 맞이한다",desc:"예전처럼 한 배를 탄다",run:()=>{if(v())returnAboard(P,n,false);}},
   ...(canRemarry?[{title:"결혼 서약을 다시 맺는다",desc:"한 번 갈라섰던 약속을 잇는다",run:()=>{if(v())returnAboard(P,n,true);}}]:[]),
   {title:"각자의 길을 응원한다",desc:"인연을 여기서 정리한다",run:()=>{if(!ok(P,turn,place))return;b.state="closed";note(n,"서로의 길을 응원하며 인연을 정리함");}}
  ]};
}
const BYID_MARRY=n=>model.BYID.get(n.namedRecruit)?.marry!==false;
function returnAboard(P,n,remarry){
 const b=n.nrBond;
 n.home=P.place?.name;n.mapFollow=true;
 let back=!!CM()?.model.rejoin(P,n);
 if(!back&&CM()?.canRecruit()){n.role="동료";back=!!registerCompanionNpc(n,"재회",true);}
 if(!back){log(n.name+"의 합류를 미룸(정원 부족)");queue(result("재회 보류","다시 함께하고 싶어 하지만 배에 빈자리가 없습니다. 정원을 정리한 뒤 다시 찾아와 달라고 합니다."));return;}
 b.state="aboard";b.drift=0;b.warn=0;b.promiseBroken=false;delete b.promiseAge;b.stall=0;b.okStreak=0;b.trust=Math.max(b.trust,50);b.graceUntil=P.age+GRACE_YEARS;n.rel=Math.max(num(n.rel),60);b.restored=num(b.restored)+1;
 if(remarry){marry(n,{preserveIdentity:true});if(P.spouseId===n.id){b.marriedAge=P.age;P.happiness=clamp(num(P.happiness)+8,0,100);}}
 P.happiness=clamp(num(P.happiness)+4,0,100);
 note(n,remarry?"다시 결혼하며 승선함":"다시 배에 올라 함께하게 됨");
 queue(result(remarry?"다시 맺은 서약":"돌아온 동료",n.name+eun(n.name)+" 이번에는 꿈의 끝까지 함께하겠다고 말합니다."));
}
function annual(){
 const P=cur();
 if(!P||P.story||P.flags?.storyMode||P.age<16||!(P.health>0)||P.flags?.impelDown||/노예|수감/.test(P.job||"")||P.worldMap?.voyage)return null;
 const list=bonded(P);if(!list.length)return null;
 const sig=dreamSignals(P);
 for(const n of list)model.orbitTick(n.nrBond,sig,P.age);
 let pick=null;
 const present=list.filter(n=>n.nrBond.state==="aboard"&&here(P,n));
 for(const n of present)model.promiseCheck(n.nrBond,hash(n.id+":promise:"+P.age));
 pick=present.find(n=>model.wantsDeparture(n.nrBond))&&{k:"leave",n:present.find(n=>model.wantsDeparture(n.nrBond))};
 pick=pick||(present.find(n=>model.wantsWarning(n.nrBond))&&{k:"warn",n:present.find(n=>model.wantsWarning(n.nrBond))});
 pick=pick||(list.find(n=>!model.reunionGate(P,n,sig))&&{k:"reunion",n:list.find(n=>!model.reunionGate(P,n,sig))});
 pick=pick||(present.find(n=>!model.marriageGate(P,n,env(P)))&&{k:"proposal",n:present.find(n=>!model.marriageGate(P,n,env(P)))});
 if(!pick){
  const n=present.find(x=>P.age-num(x.nrBond.lastVoyage??-99)>=2&&hash(x.id+":"+P.age)<.6&&x.nrBond.drift===0);
  if(n)pick={k:"voyage",n};
 }
 if(!pick)return null;
 return {leave:leaveScene,warn:warnScene,reunion:reunionScene,proposal:proposalScene,voyage:voyageScene}[pick.k](P,pick.n,sig);
}
/* ── 이름난 인물 수소문: 정보비를 낸 해에 원작 인물 한 명의 행방을 알려 준다 ── */
const scoutYear=P=>{const c=P?.flags?.crewPolicy;return recruitPolicy(P)&&num(c?.scoutAt)===P.age&&c.scoutAt!==undefined;};
function scoutPick(P,prefer){
 // 말을 걸 수 있는 후보가 있는 세력 중에서 해시로 하나 고른다(연도 큐 복원 때 같은 결과).
 const E=env(P),open=[];
 for(const key of Object.keys(CREWS))for(const c of model.memberOf(key))if(!(c.tune&&typeof yearTune!=="undefined"&&yearTune<c.tune)&&!model.lockReason(P,c,E))open.push(c);
 const keep=prefer&&model.BYID.get(prefer);if(keep&&!model.lockReason(P,keep,E))return keep; // 이미 소문으로 들은 인물
 if(!open.length)return null;
 return open[Math.floor(hash(P.name+":scout:"+P.age)*open.length)%open.length];
}
/* 방침 대표 사건(crew-policy.js '소문 속의 실력자')에서 바로 찾아갈 원작 인물. 지금 말을 걸 수 없으면 null. */
function scoutTarget(P,prefer){
 if(!P||P.story||model.playerGate(P,env(P)))return null;
 const c=scoutPick(P,prefer);if(!c)return null;
 return {id:c.id,crewKey:c.crew,name:c.name,job:c.job,crew:model.crewNameOf(P,c)};
}
const queueCandidate=t=>{if(t)queue(candScene(t.crewKey,t.id));};
/* 방침을 고르면 원작 인물을 모으는 길을 한 번 알려 준다. */
function guideScene(){
 const P=cur();if(!P)return null;
 return {key:"nr_guide",essential:true,minAge:16,title:"원작 인물을 모으는 길",
  body:"이제 당신의 깃발은 흰수염·빅맘·붉은 머리·키드 해적단 같은 원작 해적단의 이름난 인물을 동료로 끌어들이는 깃발입니다. 해군과 사이퍼 폴은 해적을 적으로 여겨 권해도 따라오지 않습니다.\n\n· 그런 해적단과 마주치면 조우 장면에 '"+LIST_TITLE+"'가 붙습니다. 말로 설득하거나 데비백파이트로 데려올 수 있습니다.\n· 올해의 초점 '"+(typeof CrewPolicy!=="undefined"?CrewPolicy.policies.recruit.focus:"이름난 인물 수소문")+"'을 고르면 그해에 원작 인물 한 명의 행방을 알아 와 바로 찾아갈 수 있습니다.\n· 명성이 높을수록 설득이 쉬워집니다. 거절당해도 "+FAIL_COOLDOWN+"년 뒤에 다시 권할 수 있고, 그때는 마음이 조금 더 열려 있습니다.",
  choices:null,effect:()=>{},summary:"원작 인물을 모으는 길을 알게 됨"};
}
const queueGuide=()=>{const s=guideScene();if(s)queue(s);};
function scoutScene(P,prefer){
 if(!P||P.story||!scoutYear(P))return null;
 const turn=P.age,place=P.place?.name,c=scoutPick(P,prefer);
 const valid=()=>p===P&&P.age===turn&&P.place?.name===place&&!P.story;
 if(!c)return {key:"nr_scout_"+turn,minAge:16,title:"헛걸음한 수소문",
  body:"정보상들이 한 해 동안 이름난 인물들의 소문을 모아 왔습니다. 그러나 지금 당신에게 말을 붙여 볼 만한 사람은 없다고 합니다. 명성이 더 오르거나 세상이 바뀌면 다시 길이 열릴 것입니다.",
  choices:null,effect:()=>{},summary:"수소문했지만 말을 걸 만한 인물을 찾지 못함"};
 const pct=Math.round(model.recruitChance(P,c)*100);
 return {key:"nr_scout_"+turn,minAge:16,title:"소문 속 인물의 행방",...sdOf(c),callbackValid:valid,
  body:"정보상이 쪽지 한 장을 건넵니다. "+model.crewNameOf(P,c)+"의 "+c.job+" "+c.name+ga(c.name)+" 근처 바다에 머물고 있다는 소식입니다. 지금 찾아가면 직접 말을 붙여 볼 수 있습니다. 설득이 통할 가능성은 "+model.chanceWord(model.recruitChance(P,c))+"(약 "+pct+"%)입니다.",
  choices:[
   {title:"쪽지대로 찾아간다",desc:"직접 만나 동료로 권한다",run:()=>{if(valid()){log("수소문 끝에 "+c.name+eul(c.name)+" 찾아감");queue(candScene(c.crew,c.id));}}},
   {title:"쪽지를 간직해 둔다",desc:"올해 조우에서 영입 가능성이 오른다",run:()=>{if(valid())log(c.name+"의 행방을 적어 두고 때를 기다림");}}
  ]};
}
const oldExtra=buildExtraScenes;
buildExtraScenes=function(){const r=oldExtra.apply(this,arguments);const P=cur();const sc=scoutScene(P);if(sc)scenes.push(sc);const s=annual();if(s)scenes.push(s);return r;};

function restore(d){
 const P=cur(),key=String(d?.key||d||"");let m;
 if(!P)return null;
 if(key==="nr_guide")return guideScene();
 if(key.startsWith("nr_result_"))return {key,title:d.title,body:d.body,choices:null,essential:true,effect:()=>{},summary:null};
 if((m=key.match(/^nr_scout_(\d+)$/)))return P.age===Number(m[1])?scoutScene(P,model.ROSTER.find(c=>!c.lock&&String(d?.body||"").includes(" "+c.name+(c.name&&ga(c.name))))?.id):null;
 if((m=key.match(/^nr_list_([a-z]+)$/)))return listScene(m[1]);
 if((m=key.match(/^nr_cand_([a-z]+)_([a-z0-9]+)$/)))return candScene(m[1],m[2]);
 if((m=key.match(/^nr_stake_([a-z]+)_([a-z0-9]+)$/)))return stakeScene(m[1],m[2]);
 if((m=key.match(/^nr_(voyage|proposal|warn|leave|reunion)_([a-z0-9]+)_(\d+)$/))){
  const n=(P.npcs||[]).find(x=>x.id===m[2]&&x.nrBond);if(!n||P.age!==Number(m[3]))return null;
  const f={voyage:voyageScene,proposal:proposalScene,warn:warnScene,leave:leaveScene,reunion:reunionScene}[m[1]];
  return f(P,n,dreamSignals(P));
 }
 return null;
}
window.NamedRecruit={model,restore,annual,decorate,listScene,candScene,scoutScene,scoutTarget,queueCandidate,guideScene,queueGuide,join,env,settle,LIST_TITLE};

})();
