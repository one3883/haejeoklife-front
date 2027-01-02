/* 동료가 대신 싸우는 잡졸 습격(일반 모드 전용).
 * - 16세 이상이고 곁에 싸울 수 있는 동료(role '동료', window.canBattleSupport)가 있으면 2~4년에 한 번, 신분·배에 맞는 습격이 온다. 습격 종류마다 한 인생에 한 번.
 * - 선택: 동료 둘 중 하나에게 맡긴다 / 직접 싸운다(기존 battle) / 물러난다.
 * - 승률 = 50% + (동료 전투력 - 적 전투력)/110 + 자리 궁합 10%p + 깊은 신뢰 5%p - 지난번에도 맡긴 동료 12%p + 난이도, 10~95%. foePower()와 같은 기준이다.
 * - 이기면 관계·신뢰·전투력(재능 상한까지), 지면 부상(n.injuredUntil: 회복할 때까지 지원·대신 싸움 불가)과 '쓰러진 동료' 장면. 동료는 죽지 않는다.
 * 상태: p.flags.crewStandIn = {last, lastId, done:{종류:나이}, shot:{age,id,kind,win,great,text}, fall:{age,id,kind}}.
 * 장면을 만들 때는 난수를 쓰지 않는다(저장 복원 때 같은 장면). 키 접두사 csi_ 로 복원한다. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const jong=w=>{const c=String(w).slice(-1).charCodeAt(0)-0xac00;return c>=0&&c<11172?c%28:0;};
const eun_=w=>w+(jong(w)?"은":"는"),ga_=w=>w+(jong(w)?"이":"가"),eul_=w=>w+(jong(w)?"을":"를"),wa_=w=>w+(jong(w)?"과":"와");
function hash01(s){let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619);}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return (h>>>0)/4294967296;}
const read=x=>x?.flags?.crewStandIn||null;
const state=x=>{x.flags||={};const s=x.flags.crewStandIn||={last:-99,done:{}};s.done||={};return s;};
const outlaw=x=>["해적","혁명군"].includes(x.status);
const ship=x=>x.status==="해적"&&!!x.vessel;

/* ── 습격 ── spot: 맡기는 자리, good: 유리한 싸움 방식 */
const KINDS=[
 {k:"pier",ok:()=>true,title:"부두를 메운 졸개들",foe:"항구 해적 무리",spot:"부두",good:"fist",direct:"부두로 직접 내려간다",
  body:"이른 아침, 해적 졸개 수십 명이 부두를 가득 메우고 자릿세를 내라며 소리칩니다. 솜씨는 보잘것없지만 머릿수가 많아 발 디딜 틈이 없습니다. 상인들은 가게 문을 걸어 잠그고 당신 쪽만 바라봅니다.",
  away:["자릿세를 던져 주고 떠난다","수법을 익히지만 얕보인다"]},
 {k:"alley",ok:outlaw,title:"골목을 막은 사냥꾼들",foe:"현상금 사냥꾼 무리",spot:"골목",good:"sword",direct:"골목 앞으로 나선다",
  body:"장을 보고 돌아오는 좁은 골목 양쪽을 현상금 사냥꾼들이 막아섭니다. 손에는 구겨진 수배서가 들려 있습니다. 이름난 사냥꾼은 없지만, 길이 좁아 한꺼번에 덤비면 물러설 곳이 없습니다.",
  away:["담을 넘어 달아난다","샛길을 익히지만 소문이 난다"]},
 {k:"deck",ok:ship,title:"뱃전에 걸린 갈고리",foe:"떠돌이 해적 무리",spot:"갑판",good:"gun",direct:"갑판에서 앞장선다",
  body:"안개가 걷히자마자 뱃전에 갈고리가 날아와 박힙니다. 떠돌이 해적들이 밧줄을 타고 건너오려 합니다. 깃발도 제각각인 오합지졸이지만, 갑판을 내주면 창고까지 순식간에 털립니다.",
  away:["짐을 버리고 속력을 낸다","물길을 익히지만 빈손이 된다"]},
 {k:"patrol",ok:outlaw,title:"안개 속의 해군 순찰대",foe:"해군 순찰대",spot:"길목",good:"gun",direct:"순찰대 앞을 막아선다",
  body:"안개 낀 언덕길에서 해군 순찰대의 등불이 줄지어 올라옵니다. 이름난 장교는 보이지 않고 앳된 병사들뿐입니다. 하지만 호각 소리가 한 번 울리면 항구의 군함까지 움직일 것입니다.",
  away:["짐을 두고 숲으로 숨는다","순찰 길을 익히지만 체면이 깎인다"]},
 {k:"store",ok:x=>x.status!=="해적",title:"창고를 노린 산적 떼",foe:"산적 무리",spot:"창고",good:"fist",direct:"창고 문 앞을 지킨다",
  body:"겨울 식량을 쌓아 둔 마을 창고로 산적 떼가 몰려옵니다. 쇠스랑과 몽둥이를 든 어설픈 무리지만 며칠을 굶은 듯 눈빛이 사납습니다. 마을 사람들은 싸울 줄 아는 사람을 찾아 당신에게 달려왔습니다.",
  away:["창고 문을 열어 주자고 한다","사정을 알게 되지만 원망을 듣는다"]},
 {k:"revenge",ok:x=>x.status==="해군",title:"기지 앞의 보복 패거리",foe:"흩어진 해적 무리",spot:"정문",good:"sword",direct:"정문에서 직접 맞선다",
  body:"지난달에 붙잡힌 해적의 부하들이 기지 정문으로 몰려왔습니다. 두목을 내놓으라며 횃불을 흔듭니다. 훈련받은 자는 없지만 물러날 생각도 없어 보입니다. 본대는 순찰을 나가 자리에 없습니다.",
  away:["문을 잠그고 본대를 기다린다","적을 살피지만 겁쟁이 소리를 듣는다"]},
 {k:"bridge",ok:()=>true,title:"다리를 끊으려는 무리",foe:"도적단",spot:"다리",good:"sword",direct:"다리 한가운데에 선다",
  body:"섬을 잇는 하나뿐인 나무다리에 도적들이 도끼를 들이댑니다. 통행세를 내지 않으면 다리를 끊겠다고 합니다. 한 번에 두 명밖에 지나갈 수 없는 다리라, 누가 앞에 서느냐가 싸움을 가를 것입니다.",
  away:["통행세를 모아서 낸다","속셈을 알지만 버릇을 들인다"]},
 {k:"tavern",ok:x=>x.status!=="해군",title:"술집을 에워싼 패거리",foe:"건달 무리",spot:"술집 문",good:"fist",direct:"잔을 내려놓고 일어선다",
  body:"저녁을 먹던 술집을 건달들이 에워쌌습니다. 어젯밤 노름판에서 진 돈을 당신 일행에게 물어내라고 우깁니다. 말이 통할 상대는 아니고, 주인은 새로 들인 의자만이라도 지켜 달라며 울상입니다.",
  away:["뒷문으로 조용히 빠져나간다","골목을 익히지만 웃음거리가 된다"]},
 {k:"convoy",ok:x=>x.status!=="해적",title:"짐수레를 쫓는 도적들",foe:"말 탄 도적단",spot:"언덕길",good:"gun",direct:"수레 뒤로 뛰어내린다",
  body:"약과 곡식을 실은 짐수레를 호위하던 길, 언덕 너머에서 도적들이 먼지를 일으키며 쫓아옵니다. 수레는 무겁고 말은 지쳤습니다. 누군가 언덕길에 남아 막아 주면 수레는 마을까지 갈 수 있습니다.",
  away:["짐을 절반 버리고 달린다","지름길을 알지만 짐을 잃는다"]},
 {k:"anchor",ok:ship,title:"한밤의 닻줄 도둑",foe:"항구의 배 도둑 무리",spot:"뱃머리",good:"sword",direct:"잠옷 바람으로 뛰어나간다",
  body:"한밤중에 배가 기우뚱하며 잠이 깹니다. 배 도둑들이 닻줄을 끊고 있습니다. 어둠 속이라 몇 명인지 알 수 없고, 등불을 켜면 이쪽 위치도 드러납니다. 물결은 벌써 배를 바다 쪽으로 밀고 있습니다.",
  away:["돛을 올려 그대로 떠난다","밤물결을 익히지만 항구를 잃는다"]},
 {k:"reef",ok:x=>x.status==="해군"||ship(x),title:"여울목의 매복",foe:"매복한 해적 무리",spot:"여울목",good:"gun",direct:"작은 배로 치고 나간다",
  body:"물길이 좁아지는 여울목에서 바위 뒤에 숨어 있던 작은 배들이 쏟아져 나옵니다. 낡은 총과 작살뿐인 무리지만 물길만은 훤히 압니다. 이대로 밀리면 배 밑바닥이 암초에 걸리고 맙니다.",
  away:["뱃머리를 돌려 멀리 돌아간다","물길을 배우지만 비웃음을 산다"]},
 {k:"hideout",ok:x=>x.status==="혁명군",title:"은신처 앞의 추격자",foe:"정부 추격대",spot:"뒷문",good:"sword",direct:"뒷문에서 직접 막는다",
  body:"은신처 앞 골목에 정부 추격대가 나타났습니다. 아직 어느 집인지는 모르는 눈치지만 문을 하나씩 두드리고 있습니다. 안에는 옮기지 못한 문서와 다친 사람들이 있어 시간을 벌어야 합니다.",
  away:["문서를 태우고 흩어진다","추격 수법을 알지만 거점을 잃는다"]},
];
const BYK=new Map(KINDS.map(e=>[e.k,e]));

/* ── 동료 ── */
function style(n){
 const j=[n?.job,n?.title,n?.rank,...(Array.isArray(n?.abilities)?n.abilities:[])].join(" ");
 return /검|칼/.test(j)?"sword":/저격|사격|포수|총/.test(j)?"gun":/격투|무투|권사|주먹|전투원|돌격|대장|간부|장군/.test(j)?"fist":null;
}
const WORD={sword:"좁은 자리에 강하다",gun:"먼 곳의 적에 강하다",fist:"머릿수 싸움에 강하다"};
const powerOf=n=>clampN(num(n?.power),0,100);
const trusted=n=>num(n?.nrBond?.trust)>=70||num(n?.rel)>=80;
const ready=n=>{try{return !!n&&n.alive!==false&&n.role==="동료"&&!!root.canBattleSupport?.(n);}catch{return false;}};
const crew=x=>(x?.npcs||[]).filter(ready);
function foePowerOf(x,kind){
 const b=num(x.bounty),tier=clampN(Math.max(b>=15e8?3:b>=5e8?2:b>=1e8?1:0,Math.floor(num(x.reputation)/15)),0,3);
 return Math.round(30+hash01(x.name+":csi-foe:"+kind+":"+x.age)*22+tier*9);
}
function odds(x,n,e,f){
 let c=.5+(powerOf(n)-f)/110;
 if(style(n)===e.good)c+=.1;
 if(trusted(n))c+=.05;
 if(read(x)?.lastId===n.id)c-=.12;
 try{if(typeof diff==="function")c+=num(diff().odds);}catch{}
 return clampN(c,.1,.95);
}
const oddsWord=c=>c>=.75?"승산 높음":c>=.5?"해볼 만함":c>=.3?"승산 낮음":"무리한 부탁";
const strong=n=>powerOf(n)>=60;
/* 가장 이길 만한 동료 하나와, 전투력이 10 이상 다른 동료 가운데 해시로 고른 한 명.
 * 전투력이 비슷한 둘은 결과가 같은 선택이 되므로 함께 권하지 않는다. */
function picks(x,e,f){
 const all=crew(x).map(n=>({n,c:odds(x,n,e,f)})).sort((a,b)=>b.c-a.c||String(a.n.id).localeCompare(String(b.n.id)));
 if(!all.length)return all;
 const rest=all.slice(1).filter(q=>Math.abs(powerOf(q.n)-powerOf(all[0].n))>=10);
 if(!rest.length)return [all[0]];
 return [all[0],rest[Math.floor(hash01(x.name+":csi-pick:"+x.age)*rest.length)%rest.length]];
}
function free(x){
 return !!x&&!x.story&&!x.flags?.storyMode&&x.age>=16&&x.health>0&&!x.flags?.pendingDeath&&!x.flags?.impelDown&&!x.flags?.retired&&
  !/노예|수감|은퇴자/.test(x.job||"")&&!/천룡인/.test(x.status||"")&&!root.CompanionDream?.member?.(x);
}
const add=(x,k,v)=>{x[k]=num(x[k])+v;};
const rep=(x,v)=>{x.reputation=clampN(num(x.reputation)+v,-50,50);};
const L=t=>{try{log(t);}catch{}};
const story=(n,t)=>{try{npcStory(n,t);}catch{}};
const queue=s=>{if(s&&typeof scenes!=="undefined"&&!scenes.slice(sceneIndex+1).some(q=>q?.key===s.key))scenes.splice(Math.min(sceneIndex+1,scenes.length),0,s);};
function bond(n,rel,trust,shared){
 n.rel=clampN(num(n.rel,50)+rel,0,100);
 if(n.nrBond){n.nrBond.trust=clampN(num(n.nrBond.trust,40)+trust,0,100);if(shared)n.nrBond.shared=num(n.nrBond.shared)+1;}
}
function grow(x,n,v){
 let cap=100;try{cap=num(CompanionGrowth.init(x,n)?.cap,100);}catch{}
 const old=powerOf(n);n.power=Math.max(old,Math.min(100,cap,old+v));return n.power-old;
}
function finish(x,kind,id){const s=state(x);s.last=x.age;s.done[kind]=x.age;s.lastId=id||null;}

/* ── 맡긴 결과 ── */
// 열매 능력자인 동료는 그 힘을 썼다고 한 줄 덧붙인다.
const fruitLine=n=>{const f=window.NpcFruits?.of(n);return f?.type?" 승부를 가른 것은 "+(f.fruit?f.fruit+"의":"열매의")+" 힘이었습니다.":"";};
const WIN={
 sword:n=>ga_(n)+" 칼을 뽑자 앞줄의 무기가 한꺼번에 날아갑니다. 뒤에 섰던 자들은 덤빌지 달아날지 서로 눈치만 봅니다.",
 gun:n=>ga_(n)+" 높은 곳에 자리를 잡고 우두머리의 모자를 먼저 떨어뜨립니다. 어디서 쏘는지도 모르는 무리는 바닥에 납작 엎드립니다.",
 fist:n=>ga_(n)+" 맨 앞의 덩치를 번쩍 들어 무리 한가운데로 던집니다. 넘어진 자들이 뒤엉켜 좀처럼 일어나지 못합니다.",
 other:n=>eun_(n)+" 무리를 좁은 곳으로 끌어들여 한 명씩 상대합니다. 화려하지는 않아도 한 걸음도 물러서지 않습니다.",
};
const GREAT="마지막 한 명이 달아날 때까지 옷깃 하나 흐트러지지 않았습니다. 구경하던 사람들이 이름을 묻습니다.";
const CLOSE="마지막에는 숨이 턱까지 찼지만 끝내 자리를 지켰습니다. 돌아온 얼굴에 흙먼지와 웃음이 함께 묻어 있습니다.";
function send(x,e,id,f){
 const n=(x.npcs||[]).find(q=>q.id===id);
 if(!free(x)||!ready(n)||state(x).done[e.k]!==undefined)return;
 const c=odds(x,n,e,f),roll=Math.random(),win=roll<c,great=win&&roll<c*.3,s=state(x);
 rep(x,-Math.round(powerOf(n)/3)/10);add(x,"happiness",-1); // 이름은 동료가 얻고, 기다리는 나는 마음을 졸인다
 finish(x,e.k,n.id);
 s.shot={age:x.age,id:n.id,kind:e.k,win,great};
 if(win){
  // 강한 동료일수록 전리품을 많이 가져오지만 이름도 가져간다. 약한 동료(60 미만)는 이기면 크게 자란다.
  const big=strong(n),loot=Math.round(f*(great?2000:1500)*powerOf(n)/75),up=grow(x,n,(great?2:1)+(big?0:1));
  bond(n,great?6:4,great?6:4,true);add(x,"money",loot);add(x,"relationship",2);
  story(n,e.spot+"에서 "+eul_(e.foe)+" 대신 물리침");
  if(great)try{mem(n.name+"의 뒷모습이 지킨 "+e.spot);}catch{}
  L(ga_(n.name)+" "+e.spot+"에서 "+eul_(e.foe)+(great?" 가볍게 물리침":" 물리침"));
  s.shot.text=WIN[style(n)||"other"](n.name)+" "+(great?GREAT:CLOSE)+fruitLine(n)+(big?" 전리품은 두둑하지만 사람들은 당신보다 그 이름을 먼저 부릅니다.":" 뒤에 있던 당신보다 그 이름이 먼저 불리지만, 한 뼘 자란 뒷모습이 든든합니다.")+(up>0?"\n\n"+n.name+" · 전투력 +"+up:"");
  queue(winScene(x,s.shot));
 }else{
  n.injuredUntil=Math.max(num(n.injuredUntil),x.age+1);
  bond(n,-2,-3,false);add(x,"happiness",-3);
  story(n,e.spot+"에서 "+e.foe+"에게 져 크게 다침");
  L(ga_(n.name)+" "+e.spot+"에서 "+e.foe+"에게 밀려 다침");
  s.fall={age:x.age,id:n.id,kind:e.k,f};
  queue(fallScene(x,s.fall));
 }
}
function winScene(x,s){
 const e=BYK.get(s?.kind),n=(x.npcs||[]).find(q=>q.id===s?.id);if(!e||!n||!s.win)return null;
 return {key:"csi_result_"+s.age,essential:true,minAge:16,npc:n,standIn:{id:n.id,foe:e.foe,win:true},
  title:(s.great?"압도한 ":"자리를 지킨 ")+n.name,body:s.text,choices:null,effect:()=>{},summary:null};
}
/* ── 진 동료 ── */
function fallScene(x,s){
 const e=BYK.get(s?.kind),n=(x.npcs||[]).find(q=>q.id===s?.id);if(!e||!n)return null;
 const age=s.age,f=num(s.f,45),cost=f*4000,open=()=>P()===x&&x.age===age&&read(x)?.fall?.id===n.id&&n.alive!==false&&free(x);
 const close=()=>{delete state(x).fall;};
 return {key:"csi_fall_"+age,essential:true,minAge:16,npc:n,standIn:{id:n.id,foe:e.foe,win:false},title:"쓰러진 "+n.name,callbackValid:open,
  body:ga_(n.name)+" 끝내 무릎을 꿇었습니다. 처음에는 잘 버텼지만 머릿수를 당해 내지 못했습니다. 무리는 쓰러진 동료를 붙잡아 두고, 데려가려면 직접 오라며 당신을 부릅니다. "+eun_(n.name)+" 오지 말라고 고개를 젓습니다.",
  choices:[
   {title:"뛰어들어 데려온다",desc:"믿음이 깊어지지만 나도 다친다",run:()=>{
     if(!open())return;
     // 동료가 이미 여럿을 쓰러뜨려 처음보다 약해져 있다
     const won=battle({foe:e.foe,base:(60-Math.max(20,f-12))/110,loseHp:[8,18],nonFatal:true,win:()=>{}});
     close();bond(n,won?10:6,won?12:8,true);
     if(won)x.health=Math.max(1,x.health-6); // 동료를 감싸느라 이겨도 다친다
     else n.injuredUntil=Math.max(num(n.injuredUntil),x.age+2);
     story(n,won?"붙잡혔다가 당신에게 구출됨":"당신과 함께 다친 채 빠져나옴");
     L(won?eul_(n.name)+" 무리 속에서 구해 냄":wa_(n.name)+" 함께 다친 채 간신히 빠져나옴");}},
   {title:"몸값을 치르고 데려온다",desc:"바로 풀려나지만 돈이 나간다",req:{money:cost},run:()=>{
     if(!open()||x.money<cost)return;
     close();x.money-=cost;rep(x,-2);bond(n,2,2,false);story(n,"몸값을 치르고 풀려남");L(n.name+"의 몸값을 치르고 데려옴");}},
   {title:"스스로 돌아오길 기다린다",desc:"나는 무사하지만 서운함이 남는다",run:()=>{
     if(!open())return;
     close();n.injuredUntil=Math.max(num(n.injuredUntil),x.age+2);bond(n,-12,-15,false);add(x,"happiness",-3);
     story(n,"붙잡힌 곳에서 홀로 빠져나옴");L(ga_(n.name)+" 상처투성이로 홀로 돌아옴");}}
  ]};
}
/* ── 습격 장면 ── */
function raid(x,kind){
 const e=BYK.get(kind);if(!e||!free(x)||!e.ok(x)||read(x)?.done?.[kind]!==undefined)return null;
 const age=x.age,f=foePowerOf(x,kind),list=picks(x,e,f);if(!list.length)return null;
 const valid=()=>P()===x&&x.age===age&&free(x)&&e.ok(x)&&state(x).done[kind]===undefined&&crew(x).length>0;
 const base=(60-f)/110;let o="";try{o=oddsText(base,{foe:e.foe});}catch{}
 return {key:"csi_raid_"+kind+"_"+age,essential:true,minAge:16,title:e.title,body:e.body,sdFoeName:e.foe,callbackValid:valid,
  choices:[
   ...list.map(({n,c})=>({title:n.name+"에게 "+eul_(e.spot)+" 맡긴다",
    desc:oddsWord(c)+(style(n)===e.good?" · "+WORD[e.good]:"")+(strong(n)?" · 이름값도 가져간다":" · 이기면 크게 자란다")+(read(x)?.lastId===n.id?" · 지난번 피로가 남았다":"")+" (전투력 "+Math.round(powerOf(n))+" · 예상 승률 "+Math.round(c*100)+"%)",
    _lock:()=>ready(n)?null:"지금은 싸울 수 없음",run:()=>{if(valid())send(x,e,n.id,f);}})),
   {title:e.direct,desc:"이름은 얻지만 몸이 상할 수 있다"+o,run:()=>{
     if(!valid())return;
     const won=battle({foe:e.foe,base,loseHp:[8,20],crewCombat:true,
      win:()=>{rep(x,4);add(x,"money",f*3000);if(outlaw(x)&&x.bountyIssued)add(x,"bounty",3000000);},
      death:{type:wa_(e.foe)+"의 싸움",detail:e.spot+"에서 "+e.foe+"에게 둘러싸여 싸우다가 치명상을 입었습니다."}});
     finish(x,kind,null);
     if(won)x.health=Math.max(1,x.health-2);else rep(x,-1);}}, // 머릿수가 많아 이겨도 잔상처가 남는다
   {title:e.away[0],desc:e.away[1],run:()=>{
     if(!valid())return;
     finish(x,kind,null);rep(x,-3);add(x,"knowledge",2);x.money-=Math.min(Math.max(0,num(x.money)),f*600);
     L(wa_(e.foe)+" 싸우지 않고 물러남");}}
  ]};
}
function offer(){
 const x=P();if(!free(x))return null;
 const s=read(x),gap=x.age-num(s?.last,-99);
 if(gap<2||gap<4&&hash01(x.name+":csi:"+x.age)>=.5)return null;
 if(!crew(x).length)return null;
 const open=KINDS.filter(e=>e.ok(x)&&s?.done?.[e.k]===undefined);
 return open.length?raid(x,open[Math.floor(hash01(x.name+":csi-kind:"+x.age)*open.length)%open.length].k):null;
}
function restore(key){
 const x=P();let m;if(!x)return null;key=String(key);const s=read(x);
 if((m=key.match(/^csi_raid_([a-z]+)_(\d+)$/)))return x.age===+m[2]?raid(x,m[1]):null;
 if((m=key.match(/^csi_fall_(\d+)$/)))return s?.fall?.age===+m[1]?fallScene(x,s.fall):null;
 if((m=key.match(/^csi_result_(\d+)$/)))return s?.shot?.age===+m[1]?winScene(x,s.shot):null;
 return null;
}
const injuredText=n=>{const x=P();return x&&n?.alive!==false&&num(n?.injuredUntil,-1)>=x.age?" · 🩹 부상 치료 중 (약 "+(n.injuredUntil-x.age+1)+"년)":"";};

/* ── 연출: 결과 장면의 그림 위에서 동료와 졸개가 싸운다(보여 주기만 하고 결과에는 관여하지 않는다) ── */
function stage(info){
 const box=document.getElementById("sceneArt");if(!box)return;
 box.querySelector(".csi-stage")?.remove();box.classList.remove("csi-on");
 const x=P(),n=info&&(x?.npcs||[]).find(q=>q.id===info.id);if(!n||!root.drawCompanionSD||!root.drawBattleSD)return;
 const el=document.createElement("div");el.className="csi-stage "+(info.win?"csi-win":"csi-lose");el.setAttribute("aria-hidden","true");
 const put=(c,cls,name)=>{if(!c)return;const d=document.createElement("div");d.className="csi-actor "+cls;d.append(c);if(name){const t=document.createElement("span");t.textContent=name;d.append(t);}el.append(d);};
 put(root.drawCompanionSD(n),"csi-hero",n.name);
 for(let i=1;i<=3;i++)put(root.drawBattleSD(info.foe+" "+i,false),"csi-foe csi-f"+i,i===2?info.foe:"");
 box.append(el);box.classList.add("csi-on");
 const id=root.CanonSD?.npcId?.(n),fx=root.CanonSD?.list?.find(d=>d.id===id)?.effect||{sword:"slash",gun:"laser"}[style(n)]||"shock";
 setTimeout(()=>{if(el.isConnected)root.CanonSD?.playEffect?.(el,fx,1);},450);
}
if(typeof document!=="undefined"&&typeof showArtFor==="function"){
 const css=document.createElement("style");css.textContent=`
#sceneArt.csi-on canvas.pxav{visibility:hidden}
.csi-stage{position:absolute;inset:0;z-index:5;pointer-events:none;overflow:hidden}
.csi-actor{position:absolute;bottom:4%;height:78%;width:19%;display:flex;align-items:flex-end;justify-content:center}
.csi-actor canvas{height:100%;max-width:100%;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 3px 2px #0007)}
.csi-stage .canon-sd-fx{image-rendering:pixelated}
.csi-actor span{position:absolute;bottom:0;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:11px;color:#fff;background:#0009;border-radius:4px;padding:1px 5px}
.csi-hero{left:15%;height:88%;z-index:2;animation:csi-dash .7s ease-in-out .15s both}
.csi-hero canvas{filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 5px #ffd76a)}
.csi-foe canvas{transform:scaleX(-1);filter:brightness(.6) saturate(.6) drop-shadow(0 3px 2px #0007)}
.csi-f1{left:52%}.csi-f2{left:66%;height:72%}.csi-f3{left:80%}
.csi-win .csi-foe{animation:csi-down .45s ease-in .6s both}
.csi-win .csi-f2{animation-delay:.75s}.csi-win .csi-f3{animation-delay:.9s}
.csi-lose .csi-hero{animation:csi-fall .6s ease-in .55s both}
.csi-lose .csi-foe{animation:csi-rush .5s ease-in-out .15s both}
@keyframes csi-dash{0%,100%{transform:none}50%{transform:translateX(150%)}}
@keyframes csi-down{to{transform:translateY(14%) rotate(24deg);opacity:.5}}
@keyframes csi-fall{to{transform:translateY(12%) rotate(-24deg);opacity:.65}}
@keyframes csi-rush{0%,100%{transform:none}50%{transform:translateX(-90%)}}
@media(prefers-reduced-motion:reduce){.csi-actor{animation-duration:1ms!important;animation-delay:0s!important}}`;document.head.append(css);
 const old=showArtFor;
 showArtFor=function(s){const r=old.apply(this,arguments);try{stage(s?.standIn||null);}catch(e){console.warn("Stand-in art",e);}return r;};
}
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{const s=offer();if(s&&typeof scenes!=="undefined"&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){console.warn("Stand-in",e);}return r;};
}
const api={KINDS,WIN,offer,raid,restore,odds,style,foePowerOf,picks,crew,injuredText,stage};
root.CrewStandIn=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
