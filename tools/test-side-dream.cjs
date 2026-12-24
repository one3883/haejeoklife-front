/* node tools/test-side-dream.cjs
 * 곁꿈: 20세 이후 한 번 제안, 충돌 조합 제외, 5년에 한 번·큰 꿈의 사건이 있는 해에는 쉼, 기존 꿈 사건의 인식, 한 줄 표시, 능력치 보너스 없는 달성, 합친 칭호, 저장·복원, 예전 저장. SHOT=폴더 */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage({viewport:{width:390,height:844}}),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 await g.evaluate(()=>{window.start=(id,age=22)=>{clearSave();begin();setAutoPlay(false);stopClock();p.age=age;p.health=80;p.happiness=50;p.status="민간인";p.job="상인";p.careerTrack=null;p.place=places.find(x=>x.name==="로그타운")||p.place;p.flags.pendingDeath=null;p.dream=id?{id,since:16,status:"진행"}:null;p.sideDream=null;scenes=[];sceneIndex=0;};
  window.side=(id,since=20)=>{p.sideDream={id,since,status:"진행"};};window.keys=()=>scenes.map(s=>String(sceneKey(s)));});
 const r=await g.evaluate(()=>{
  const o={},S=SideDream,ids=()=>S.offer()?.choices.map(c=>c._sideDream).filter(Boolean)||null;
  start("swordsman",19);o.young=ids();start(null);o.none=ids();start("doctor");o.small=ids();
  o.offers={};for(const id of S.BIG){start(id);o.offers[id]=ids();}
  start("swordsman");p.job="노예";o.slave=ids();start("swordsman");p.story={};o.story=ids();delete p.story;
  // 제안은 한 번: 거절하면 끝
  start("swordsman");let s=S.offer();s.choices.at(-1).run();o.refuse=[p.sideDream,p.flags.sideDreamAsked,S.offer()];
  start("swordsman");s=S.offer();const stat=()=>[p.health,p.happiness,p.knowledge,p.combat,p.relationship,p.reputation,p.money,JSON.stringify(p.standing)].join();
  let before=stat();s.choices.find(c=>c._sideDream==="rich").run();o.pick=[p.sideDream.id,p.dream.id,before===stat(),S.offer()];
  p.money=126000000;render();o.line=document.querySelector("#dreamBox .side-dream-line")?.textContent;o.bars=document.querySelectorAll("#dreamBox .bar").length;
  // 한 해 정리
  const mk=(...k)=>k.map(key=>({key}));o.arrange=[S.arrange(mk("a","dream_wealth_first","dream_trial_rich","b")).map(x=>x.key),S.arrange(mk("a","dream_wealth_first","dream_duel")).map(x=>x.key),S.arrange(mk("a","fam_route_home")).map(x=>x.key)];
  p.sideDream=null;o.free=S.arrange(mk("dream_wealth_first","dream_duel")).length;
  // 5년에 한 번
  o.gap=[];start("swordsman",21);side("happy",20);for(;p.age<42;p.age++){const e=S.event();if(e){o.gap.push([p.age,e.key]);p.seenScenes[e.key]=p.age;}}
  for(const [id,key] of [["rich","dream_wealth_first"],["hometown","dream_hometown_project"],["family","fam_route_letter"]]){start("swordsman",30);side(id);p.seenScenes[key]=26;const a=S.mayRun(id);p.seenScenes[key]=25;const c=S.mayRun(id);p.seenScenes[key]=30;const d=S.mayRun(id);p.dream={id,since:16,status:"진행"};p.sideDream=null;p.seenScenes[key]=29;(o.may||={})[id]=[a,c,d,S.mayRun(id)];}
  // 기존 사건이 곁꿈을 알아본다
  o.know={};start("swordsman",30);o.know.before=[!!wealthMilestoneScene(),FamilyRoute.active(p),NpcDialogue.relationship?1:0];p.money=6000000;side("rich");o.know.rich=wealthMilestoneScene()?.key;p.money=250000000;o.know.trial=dreamTrialScene("rich")?.key;o.know.nation=dreamActive("rich");
  start("swordsman",30);side("family");o.know.family=[FamilyRoute.active(p),FamilyRoute.next()?.key];p.seenScenes.fam_route_interest=28;o.know.familyHold=FamilyRoute.next();
  start("swordsman",30);side("romance");o.know.ask=!!generalRomanceConfirm({_generalRomance:{kind:"결혼"}});p.flags.romanceIntroPending=true;o.know.intro=RomanceRoute.introScene()?.key;
  start("swordsman",30);p.birthPlace=p.place;p.money=9e6;p.family="평민";o.know.home0=hometownProjectScene();side("hometown");o.know.home=hometownProjectScene()?.key;
  // 고향을 다 가꾸면 곁꿈 달성 장면으로 이어진다
  p.flags.hometownDev=14;scenes=[hometownProjectScene()];sceneIndex=0;scenes[0].choices[0].run();o.homeDone=keys();
  before=stat();scenes[1].effect();o.done=[p.sideDream.status,before===stat(),p.achievements.filter(a=>/꿈/.test(a)),p.dream.status,dreamWasCompleted("hometown"),S.line()];
  // 칭호
  const T=()=>endingTitle({type:"노환"}),end=(id,sd,main)=>{start(id,58);if(sd){side(sd);p.sideDream.status="달성";}if(main){p.dream.status="달성";p.flags.endingTitle=DREAMS[id].ending;}return T();};
  o.titles=[end("swordsman","doctor",true),end("pirate_king","rich",true),end("swordsman",null,true),end("swordsman","world_tour",false),end("swordsman",null,false)];
  end("swordsman","doctor",true);p.completedDreams=[{...p.dream}];p.dream={id:"rich",since:50,status:"진행"};o.moved=T();
  o.longest=Math.max(...S.BIG.filter(x=>x!=="someone_else").flatMap(m=>Object.keys(S.SHORT).filter(x=>!S.clashes(m,x)).map(x=>end(m,x,true).length)));
  end("swordsman","doctor",true);o.record=lifeRecord({type:"노환"}).match(/꿈: .*\n곁꿈: .*/)?.[0];LifeScore.observe();o.score=(p.scoreHistory?.completedDreamIds||[]).slice();
  o.collect=typeof Collection==="undefined"?null:1;
  // 큰 꿈 전환
  start("swordsman",30);side("rich");setDream("rich");o.promote=[p.dream.id,p.sideDream];start("swordsman",30);side("happy");setDream("pirate_king");o.drop=[p.sideDream.status,S.line()];
  start("swordsman",30);side("rich");o.pickDesc=dreamPickScene(true).choices.find(c=>c.title===DREAMS.rich.name).desc;
  // 문구 규칙
  const all=Object.keys(S.EVENTS).flatMap(id=>S.EVENTS[id].map(e=>{start("swordsman",30);side(id);return S.eventScene(id,e[0]);}));start("swordsman",30);all.push(S.offer());
  o.text=all.map(s=>({k:s.key,t:s.title.length,b:s.body.length,c:s.choices.map(c=>[c.title,c.desc])}));
  // 모든 사건을 실제로 골라 본다
  o.ran=0;for(const id of Object.keys(S.EVENTS))for(const e of S.EVENTS[id])for(const i of [0,1]){start("swordsman",30);side(id);const x=stat()+JSON.stringify(p.kid?.skills);S.eventScene(id,e[0]).choices[i].run();if(x!==stat()+JSON.stringify(p.kid?.skills))o.ran++;}
  // 예전 저장
  start("swordsman",30);delete p.sideDream;o.legacy=[S.line(),S.arrange([{key:"a"}]).length,!!S.offer(),T()];
  return o;
 });
 // 실제 한 해 만들기와 저장·복원
 const y=await g.evaluate(()=>{const o={};start("swordsman",24);buildResumableYear();o.keys=keys().filter(k=>/^side_/.test(k));sceneIndex=keys().indexOf("side_dream_offer");render();saveGame();return o;});
 await g.reload();await g.waitForTimeout(300);
 if(process.env.DUMP)console.log(JSON.stringify([r,y],null,1));
 const z=await g.evaluate(()=>{loadGame();stopClock();const s=scenes[sceneIndex],o={key:s?.key,n:s?.choices?.length};s.choices.find(c=>c._sideDream==="world_tour").run();o.id=p.sideDream?.id;p.visitedSeas=["이스트 블루"];saveGame();return o;});
 await g.reload();await g.waitForTimeout(300);
 const w=await g.evaluate(()=>{loadGame();stopClock();render();return [p.sideDream?.id,SideDream.line()];});
 if(process.env.SHOT){await g.evaluate(()=>document.querySelector("#dreamBox").scrollIntoView({block:"center"}));await g.screenshot({path:path.join(process.env.SHOT,"side-dream.png")});}
 await b.close();
 if(process.env.DUMP)console.log(JSON.stringify({r,y,z,w},null,1));
 for(const k of ["young","none","small","slave","story"])assert.equal(r[k],null,k);
 assert.ok(!r.offers.pirate_king.includes("happy")&&r.offers.pirate_king.includes("rich"));assert.ok(r.offers.swordsman.includes("doctor")&&r.offers.swordsman.includes("happy"));assert.ok(!r.offers.someone_else.includes("family"));for(const v of Object.values(r.offers))assert.ok(v.length>=3);
 assert.deepEqual(r.refuse,[null,true,null]);assert.deepEqual(r.pick,["rich","swordsman",true,null]);assert.match(r.line,/^곁꿈: 부자 \d+%$/);assert.equal(r.bars,1);
 assert.deepEqual(r.arrange,[["a","dream_wealth_first","b"],["a","dream_duel"],["a","fam_route_home"]]);assert.equal(r.free,2);
 assert.deepEqual(r.gap.map(x=>x[0]),[21,26,31]);for(const v of Object.values(r.may))assert.deepEqual(v,[false,true,true,true]);
 assert.deepEqual(r.know.before.slice(0,2),[false,false]);assert.match(r.know.rich,/^dream_wealth_/);assert.equal(r.know.trial,"dream_trial_rich");assert.equal(r.know.nation,true);assert.deepEqual(r.know.family,[true,"fam_route_interest"]);assert.equal(r.know.familyHold,null);assert.equal(r.know.ask,true);assert.equal(r.know.intro,"dream_romance_interest");assert.equal(r.know.home0,null);assert.equal(r.know.home,"dream_hometown_project");
 assert.deepEqual(r.homeDone,["dream_hometown_project","side_dream_done"]);assert.deepEqual(r.done,["달성",true,["곁꿈을 이룸: 고향을 발전시키기"],"진행",true,"곁꿈: 고향 발전 달성"]);
 assert.deepEqual(r.titles.slice(0,4),["바다의 명의이자 세계 최강의 검사","바다의 거부이자 해적왕","세계 최강의 검사","여섯 바다를 모두 건넌 여행자"]);assert.equal(r.moved,"바다의 명의이자 세계 최강의 검사");assert.ok(r.longest<=40,String(r.longest));
 assert.match(r.record,/곁꿈: .* — 달성$/);assert.ok(!r.score.includes("doctor"));assert.deepEqual(r.promote,["rich",null]);assert.deepEqual(r.drop,["포기",""]);assert.match(r.pickDesc,/곁꿈을 큰 꿈으로/);
 for(const s of r.text){assert.ok(s.t>=4&&s.t<=14,s.k);assert.ok(s.b>=100&&s.b<=200,s.k+" "+s.b);for(const [t,d] of s.c){assert.ok(t.length>=4&&t.length<=16&&/다$/.test(t),t);assert.ok(d.length<=25&&!/\d/.test(d),d);}}
 assert.equal(r.ran,18);assert.deepEqual(r.legacy.slice(0,3),["",1,true]);
 assert.deepEqual(y.keys,["side_dream_offer"]);assert.equal(z.key,"side_dream_offer");assert.equal(z.id,"world_tour");assert.equal(w[0],"world_tour");assert.match(w[1],/^곁꿈: 세계일주 \d+%$/);
 assert.deepEqual(errs,[]);console.log("side dream OK");
})().catch(e=>{console.error(e);process.exit(1);});
