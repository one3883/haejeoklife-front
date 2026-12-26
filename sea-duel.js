/* 다른 바다에 처음 들어갔을 때의 포격전 사건(일반 모드 전용). 미니게임은 cannon-duel.js.
 * - markSea를 감싸 방문한 바다가 새로 늘어난 순간을 본다. 바다마다 한 인생에 한 번, 첫 방문 때만 나온다(배 없이 처음 갔으면 그 바다에서는 나오지 않는다).
 * - 대상: 16세 이상의 해적·해군·혁명군과 자기 배를 가진 사람. 상대는 늘 이름 없는 배다.
 * - 선택: 직접 포를 잡는다(미니게임, 열 수 없으면 굴림) / 포수에게 맡긴다(굴림, 보상 절반) / 돌아 나간다.
 * 상태: p.flags.seaDuel = {done:{바다:나이}, pending:{sea,age,place}, shot:{sea,age,how,won,text}}.
 * 장면을 만들 때 난수를 쓰지 않는다. 키 접두사 cnd_ 로 복원한다. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const jong=w=>{const c=String(w).slice(-1).charCodeAt(0)-0xac00;return c>=0&&c<11172?c%28:0;};
const eul_=w=>w+(jong(w)?"을":"를"),ga_=w=>w+(jong(w)?"이":"가"),wa_=w=>w+(jong(w)?"과":"와");
const ORDER=["이스트 블루","웨스트 블루","노스 블루","사우스 블루","그랜드 라인 전반부","신세계"];
const DANGER={"이스트 블루":1,"웨스트 블루":1,"노스 블루":1.2,"사우스 블루":1.2,"그랜드 라인 전반부":2,"신세계":3};
/* 상대: [해적·민간인이 만나는 배, 해군이 만나는 배, 혁명군이 만나는 배] */
const FOES={
 "이스트 블루":["풋내기 해적선","풋내기 해적선","해군 순찰선"],
 "웨스트 블루":["패밀리의 밀수선","패밀리의 밀수선","패밀리의 밀수선"],
 "노스 블루":["떠돌이 용병선","떠돌이 용병선","정부의 호송선"],
 "사우스 블루":["무역선을 노리는 해적선","무역선을 노리는 해적선","해군 순찰선"],
 "그랜드 라인 전반부":["신참을 노리는 해적선","신참을 노리는 해적선","해군 군함"],
 "신세계":["영역을 지키는 해적선","영역을 지키는 해적선","해군 군함"],
};
const TITLE={"이스트 블루":"잔잔한 바다의 포성","웨스트 블루":"안개 속의 검은 돛","노스 블루":"빙산 너머의 포문","사우스 블루":"무역풍을 탄 추격자","그랜드 라인 전반부":"뒤집힌 바람 속의 포격","신세계":"벼락 치는 바다의 환영"};
const MEET={
 "이스트 블루":"파도도 낮은 그 바다에서 낯선 배 한 척이 다짜고짜 포문을 엽니다.",
 "웨스트 블루":"안개를 헤치고 나온 배가 통행세를 내라며 포를 겨눕니다.",
 "노스 블루":"빙산 뒤에 숨어 있던 배가 뱃길을 막고 포문을 엽니다.",
 "사우스 블루":"바람을 등진 배 한 척이 빠르게 거리를 좁히며 포를 겨눕니다.",
 "그랜드 라인 전반부":"바람이 뒤집히는 순간, 기다리던 배가 뱃머리를 돌려 포를 겨눕니다.",
 "신세계":"벼락 사이로 나타난 배가 허락 없이 들어온 값을 치르라며 포문을 엽니다.",
};
const read=x=>x?.flags?.seaDuel||null;
const state=x=>{x.flags||={};const s=x.flags.seaDuel||={done:{}};s.done||={};return s;};
const L=t=>{try{log(t);}catch{}};
const skill=x=>{try{return num(skv("항해술"));}catch{return num(x?.kid?.skills?.항해술);}};
function eligible(x){
 return !!x&&!x.story&&!x.flags?.storyMode&&!x.flags?.tokiFuture&&x.age>=16&&x.health>0&&!x.flags?.pendingDeath&&!x.flags?.impelDown&&!x.flags?.retired&&!root.CompanionDream?.member(x)&&
  !/노예|수감|은퇴자/.test(x.job||"")&&!/천룡인/.test(x.status||"")&&(!!x.vessel||["해적","해군","혁명군"].includes(x.status));
}
const foeOf=(x,sea)=>FOES[sea][x.status==="해군"?1:x.status==="혁명군"?2:0];
const shipName=x=>x.vessel?.name?"'"+x.vessel.name+"'":x.status==="해군"?"당신이 탄 군함":"당신이 탄 배";
const mates=x=>(x.npcs||[]).filter(n=>n?.alive!==false&&n.role==="동료");
const jobOf=n=>[n.job,n.title,n.rank].join(" ");
const gunner=x=>mates(x).some(n=>/저격|포수|포격|사격/.test(jobOf(n)));
const helmsman=x=>mates(x).some(n=>/항해사|조타/.test(jobOf(n)));
const refitOf=x=>Object.hasOwn(root.CannonDuel?.REFITS||{},x.vessel?.refit||"")?x.vessel.refit:null;
function hullOf(x){const v=x.vessel;if(!v||!num(v.maxHull))return 100;return Math.round(65+35*clampN(num(v.hull)/v.maxHull,0,1))+(v.upgraded?15:0);}
/* 굴림 승률: 미니게임을 열 수 없을 때와 포수에게 맡길 때 */
function odds(x,sea){return clampN(.5+num(x.combat)/400+skill(x)/400+(gunner(x)?.08:0)+(refitOf(x)?.05:0)-DANGER[sea]*.09,.15,.85);}
const key=(sea,age)=>"cnd_"+ORDER.indexOf(sea)+"_"+age;
const queue=s=>{if(s&&typeof scenes!=="undefined"&&!scenes.slice(sceneIndex+1).some(q=>q?.key===s.key))scenes.splice(Math.min(sceneIndex+1,scenes.length),0,s);};
const lossOf=(x,sea)=>Math.min(Math.max(0,num(x.money)),Math.round(60000*DANGER[sea]));

/* ── 결과 ── how: self(직접)·crew(포수) */
function settle(x,sea,how,won,hull){
 const s=state(x),d=DANGER[sea],half=how==="crew"?.5:1,foe=foeOf(x,sea),gain=[];
 const add=(name,k,v)=>{x[k]=num(x[k])+v;gain.push(name+(v>0?" +":" ")+v.toLocaleString());};
 delete s.pending;s.done[sea]=x.age;
 if(won){
  const loot=Math.round(120000*d*half);x.money=num(x.money)+loot;gain.push("전리품 "+loot.toLocaleString()+"베리");
  add("명성","reputation",Math.round((3+d)*half));
  try{gainStanding(Math.round((3+d)*half));}catch{}
  if(["해적","혁명군"].includes(x.status)&&num(x.bounty)>0){const b=Math.round(x.bounty*.05*d*half);x.bounty+=b;gain.push("현상금 +"+b.toLocaleString());}
  if(how==="self"){try{sk("항해술",3);gain.push("항해술 +3");}catch{}try{mem(sea+"에서 울린 첫 포성");}catch{}}
  else add("관계","relationship",2);
  if(num(hull,100)<50&&x.vessel){dent(x,8);gain.push("배가 조금 상함");}
 }else{
  if(x.vessel){dent(x,18);gain.push("배가 크게 상함");}
  const hurt=Math.min(Math.max(0,num(x.health)-1),Math.round(3+3*d));x.health-=hurt;if(hurt)gain.push("건강 -"+hurt);
  add("행복","happiness",-3);
  if(how==="self")try{sk("항해술",1);gain.push("항해술 +1");}catch{}
 }
 L(sea+"에서 "+eul_(foe)+(won?" 포격으로 물리침":" 상대로 한 포격전에서 밀림"));
 s.shot={sea,age:x.age,how,won,text:(won?"포연이 걷히자 "+ga_(foe)+" 기울어진 채 멀어져 갑니다. "+shipName(x)+"의 갑판에서 함성이 터지고, "+sea+"의 뱃사람들 사이에 당신의 이름이 퍼지기 시작합니다."
  :"돛이 찢기고 뱃전에 구멍이 났습니다. "+wa_(foe)+"의 거리를 겨우 벌린 뒤에야 모두가 숨을 돌립니다. "+sea+"의 바다는 첫인사부터 매서웠습니다.")+"\n\n"+gain.join(" · ")};
 queue(resultScene(s.shot));
}
/* 포격전만으로 배가 가라앉지는 않는다 */
function dent(x,n){const v=x.vessel;if(!v||v.upgraded)return;v.hull=Math.max(Math.min(num(v.hull),5),num(v.hull)-n);}
function resultScene(r){
 if(!r||!ORDER.includes(r.sea))return null;
 return {key:"cnd_result_"+ORDER.indexOf(r.sea)+"_"+r.age,essential:true,minAge:16,title:r.won?"포성이 멎은 바다":"상처 입은 배",body:r.text,choices:null,effect:()=>{},summary:null};
}
/* ── 포격전 장면 ── */
function duelScene(x,q=read(x)?.pending){
 if(!q||!ORDER.includes(q.sea)||!eligible(x))return null;
 const sea=q.sea,foe=foeOf(x,sea),age=q.age,M=root.CannonDuel?.SEAS[sea];
 const valid=()=>P()===x&&eligible(x)&&read(x)?.pending?.sea===sea;
 const next=()=>{if(typeof finishScene==="function")finishScene();};
 const roll=how=>settle(x,sea,how,Math.random()<odds(x,sea),100);
 return {key:key(sea,age),essential:true,major:true,minAge:16,title:TITLE[sea],callbackValid:valid,
  body:ga_(shipName(x))+" 처음으로 "+sea+"에 들어섰습니다. "+(M?.desc||"")+"\n\n"+MEET[sea]+" 상대는 "+foe+"입니다.",
  choices:[
   {title:"직접 포를 잡고 맞선다",desc:"미니게임 · 이기면 이름을 얻고 지면 배가 상한다",run:()=>{},after:()=>{
     if(!valid()){next();return;}
     const opened=root.CannonDuel?.open({sea,foe,ship:x.vessel?.name||(x.status==="해군"?"우리 군함":"우리 배"),nav:skill(x),hull:hullOf(x),refit:refitOf(x),gunner:gunner(x),navigator:helmsman(x),
      look:x.status==="해적"?"pirate":x.status==="해군"?"navy":"plain",foeLook:/해군|정부/.test(foe)?"navy":"enemy",active:()=>P()===x&&!x.story,
      onFinish:r=>{if(valid()&&root.CannonDuel.validResult(r))settle(x,sea,"self",r.won,r.hull);next();}});
     if(!opened){roll("self");next();}}},
   {title:"포수에게 맡긴다",desc:"승률 "+Math.round(odds(x,sea)*100)+"% · 공도 절반이다",run:()=>{if(valid())roll("crew");}},
   {title:"뱃머리를 돌려 빠져나간다",desc:"배는 무사하지만 짐과 체면을 잃는다",run:()=>{
     if(!valid())return;const s=state(x);delete s.pending;s.done[sea]=x.age;
     x.money=num(x.money)-lossOf(x,sea);x.reputation=num(x.reputation)-3;x.knowledge=num(x.knowledge)+2;
     L(sea+"에서 "+eul_(foe)+" 피해 돌아 나감");}},
  ]};
}
function entered(x,sea){
 if(!ORDER.includes(sea)||!eligible(x)||read(x)?.done?.[sea]!==undefined)return false;
 state(x).pending={sea,age:x.age,place:x.place?.name||""};
 queue(duelScene(x));return true;
}
function restore(k){
 const x=P(),s=read(x);if(!s)return null;
 if(/^cnd_result_/.test(k)){const r=resultScene(s.shot);return r?.key===k?r:null;}
 const d=duelScene(x);return d?.key===k?d:null;
}
if(typeof markSea==="function"){
 const old=markSea;
 markSea=function(){
  // 방문 기록이 아직 없는 옛 저장은 지금 있는 바다를 첫 방문으로 치지 않는다
  const x=P(),kept=Array.isArray(x?.visitedSeas),had=new Set(kept?x.visitedSeas:[]),r=old.apply(this,arguments);
  try{const sea=root.VisitHistory?.seaOf(x?.place);if(kept&&sea&&!had.has(sea)&&(x.visitedSeas||[]).includes(sea))entered(x,sea);}catch(e){console.warn("Sea duel",e);}
  return r;
 };
}
if(typeof buildExtraScenes==="function"){
 // 해가 바뀌며 장면 목록이 새로 만들어져도 밀린 포격전은 이듬해까지 이어진다
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{const x=P(),q=read(x)?.pending;if(q){if(x.age-q.age>1||x.sea!==q.sea)delete x.flags.seaDuel.pending;else{const s=duelScene(x,q);if(s&&!scenes.some(z=>z?.key===s.key))scenes.push(s);}}}catch(e){console.warn("Sea duel",e);}return r;};
}
const api={ORDER,FOES,TITLE,MEET,eligible,odds,hullOf,duelScene,resultScene,settle,entered,restore};
root.SeaDuel=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
