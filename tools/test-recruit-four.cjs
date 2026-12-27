/* node tools/test-recruit-four.cjs
 * 인재를 모으는 해적단의 새 후보(세뇨르 핑크·봉쿠레·징베·우솝): 수소문 → 제안 → 합류, 화면, 명단 추가 전 저장의 쪽지 유지. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  window.confirm=()=>true;console.warn=()=>{};const o={},M=NamedRecruit.model,NEW=["senorpink","bonclay","jinbe","usopp"];
  const setup=(year=1520,seen=["tiger","luffy_departure"])=>{localStorage.clear();do{begin();}while(p.status==="천룡인"||/노예/.test(p.job||""));setAutoPlay(false);stopClock?.();for(const k of ["pendingDeath","deathCause","impelDown"])delete p.flags[k];
   Object.assign(p,{age:30,health:95,race:"인간",fruit:null,status:"해적",job:"해적",crew:p.name+" 해적단",money:5e8,combat:80,reputation:20,vessel:makeVessel("캐러벨","새벽호"),npcs:[]});p.flags.ownCrew=true;p.place=places.find(d=>d.name==="워터 세븐");p.sea=p.place.sea;
   p.rankLevel=careerLadders["해적"].indexOf("선장");p.rankTitle="선장";p.canonSeen=Object.fromEntries(seen.map(x=>[x,1]));canonYear=()=>year;delete p.flags.namedRecruit;delete p.flags.canonComeback;
   p.flags.crewPolicy={v:1,id:"recruit",crew:p.crew,chosenAt:25,repDone:true,crisisDone:true,rescued:[],departed:[],familyIds:[],base:null,route:null,heatUntil:0,record:"",scoutAt:30,scoutUntil:31};};
  const real=canonYear;
  // 1) 수소문에서 네 사람이 모두 나온다
  const got={};setup();for(let i=0;i<600;i++){p.name="선장"+i;p.crew=p.name+" 해적단";p.flags.crewPolicy.crew=p.crew;const s=NamedRecruit.scoutScene(p);const c=M.ROSTER.find(c=>s.body.includes(" "+c.name));got[c?.id]=(got[c?.id]||0)+1;}
  o.scout=NEW.map(id=>got[id]||0);
  // 2) 제안하고 합류한다
  o.join=NEW.map(id=>{setup();const c=M.BYID.get(id),s=NamedRecruit.candScene(c.crew,id),open=!s.choices[0]._lock();scenes=[s];sceneIndex=0;const f=Math.random;Math.random=()=>0;s.choices[0].run();Math.random=f;const n=p.npcs.find(x=>x.namedRecruit===id);
   try{render();}catch(e){o.err=e.message;}return [s.body,open,n?.name,n?.race,n?.age,n?.canonId||null,n?.isCrewCompanion===true,!!NamedRecruit.candScene(c.crew,id).choices[0]._lock()];});
  setup(1532,["tiger","luffy_departure","wano"]);o.moved=NamedRecruit.candScene("sun","jinbe").body;
  // 3) 바로크 워크스와의 조우에 선택지가 붙는다
  setup();o.baroque=NamedRecruit.decorate({key:"t_b",title:"조우",body:"b",choices:[{title:"맞선다",run(){}}],randomFoe:"바로크 워크스의 미스터 1"}).choices.length;
  setup(1523,["tiger","luffy_departure","crocodile"]);o.baroqueGone=NamedRecruit.decorate({key:"t_b",title:"조우",body:"b",choices:[{title:"맞선다",run(){}}],randomFoe:"바로크 워크스의 미스터 1"}).choices.length;
  // 4) 명단이 늘기 전에 저장한 해: 쪽지의 인물이 그대로다
  o.old={n:0,bad:0,fresh:0};for(let i=0;i<60;i++){setup();p.name="옛선장"+i;p.crew=p.name+" 해적단";p.flags.crewPolicy.crew=p.crew;
   yearTune=7;const s=NamedRecruit.scoutScene(p);yearTune=YEAR_TUNE;const who=M.ROSTER.find(c=>s.body.includes(" "+c.name)).id;if(NEW.includes(who))o.old.bad++;
   const x=NamedRecruit.restore({key:s.key,title:s.title,body:s.body});if(!x.body.includes(M.BYID.get(who).name))o.old.bad++;scenes=[x];sceneIndex=0;x.choices[0].run();if(!scenes[1]?.key.endsWith("_"+who))o.old.bad++;
   if(!NamedRecruit.scoutScene(p).body.includes(M.BYID.get(who).name))o.old.fresh++;o.old.n++;}
  canonYear=real;return o;
 });
 await b.close();
 assert(r.scout.every(n=>n>0),"수소문 "+r.scout);
 for(const [i,x] of r.join.entries()){assert(x[1]&&x[2]&&x[6]&&x[7],JSON.stringify(x));assert(!/의 의|undefined/.test(x[0]),i+x[0]);}
 assert.equal(r.join[2][3],"어인");assert.equal(r.join[2][5],"jinbe");assert.equal(r.join[3][5],"usopp");assert.equal(r.join[3][4],17);assert.equal(r.err,undefined);
 assert.match(r.join[1][0],/바로크 워크스/);assert.match(r.join[2][0],/태양 해적단/);assert.match(r.moved,/밀짚모자 해적단/);
 assert.equal(r.baroque,2);assert.equal(r.baroqueGone,1);
 assert.equal(r.old.bad,0);assert(r.old.fresh>0,"옛 규칙이 없으면 인물이 바뀌었을 저장이 있어야 함");
 assert.deepEqual(errs,[]);
 console.log("PASS: 새 영입 후보 네 명 — 수소문 600번 중 "+r.scout.join("·")+", 옛 저장 쪽지 "+r.old.n+"개 유지");
 for(const x of r.join)console.log("  "+x[0].split("\n")[0]);
})().catch(e=>{console.error(e);process.exit(1);});
