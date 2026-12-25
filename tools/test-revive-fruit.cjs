/* node tools/test-revive-fruit.cjs
 * 부활부활 열매: 되살아나기 전에는 기술이 없고, 되살아난 뒤에는 다른 열매처럼 전투 기술·특수 능력치·열매 사건·각성·초점 도전을 쓴다. 저장 복원, 어둠어둠의 두 번째 열매, 검술 결투 제외. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage({viewport:{width:1366,height:900}}),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());
 await g.addInitScript(()=>{window.Y="부활부활 열매";
  window.start=f=>{clearSave();begin();setAutoPlay(false);stopClock();p.age=30;p.health=80;p.job="목수";p.status="민간인";p.flags.pendingDeath=null;p.combat=40;p.place=places.find(x=>x.name==="후샤 마을");eatFirstFruit(f);scenes=[];awaiting=false;};
  window.kill=()=>{p.health=0;p.flags.deathCause={type:"전투",detail:"전투에서 쓰러졌습니다."};for(let i=0;i<4&&!finished;i++)die();return finished;};
  window.moves=()=>tacBuildActions({ab:tacAbilities(),tier:"boss",boss:true,calibrating:false}).filter(a=>a.group==="fruit").map(a=>a.name);
  window.look=()=>({moves:moves(),power:specialPower(),scene:!!fruitScene(),ready:fruitAwakeningReady(),utility:FruitUtility.challengeScene()?.title||null,note:revivalNote(Y)});});
 await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  const o={};start(Y);p.fruitMastery=0;p.flags.fruitChallengeAt=undefined;o.combat0=p.combat;o.before=look();
  kill();o.hint=$("hint").textContent;o.revived=reviveLife();o.combat1=p.combat;awaiting=false;o.after=look();
  // 실제 전투에서 기술을 쓴다
  const ab=tacAbilities(),st=tacNewState({foe:"해적 간부",base:-.1,ch:.5},ab,.8,()=>.5,true);
  const a=tacActionList(st).find(x=>x.fruit===Y);st.intent={kind:"attack",hits:1,dmg:5,block:0};
  o.used=!!tacPlayerAct(st,a.id,()=>.99);o.dealt=st.lastDealt;o.weaken=a.weakenFoe;
  o.duel=tacBuildActions({ab:tacDuelAbilities(tacAbilities()),tier:"boss"}).some(x=>x.fruit===Y);
  p.fruitMastery=40;p.combat=70;o.ready=fruitAwakeningReady();o.awakenScene=fruitScene()?.key;
  p.flags.awakened=true;o.awakened=moves();p.flags.awakened=false;
  render();saveGame();return o;});
 await g.reload();await g.waitForTimeout(300);
 const again=await g.evaluate(()=>{loadGame();stopClock();return moves();});
 const dark=await g.evaluate(()=>{start("어둠어둠 열매");p.extraFruits=[Y];p.fruitCount=2;const x=moves();kill();const ok=reviveLife();return [x.length,ok,moves()];});
 const other=await g.evaluate(()=>{start("시간시간 열매");p.flags.revivalUsed=true;const t=[moves(),fruitAwakeningReady()];start("이글이글 열매");return [t,moves()];});
 // 드물어서 자동 플레이에 잘 안 나오는 전용 사건: 등장과 두 선택지의 효과·대가
 const errand=await g.evaluate(()=>{const find=()=>{for(let i=0;i<400;i++){p.seenScenes={};const s=fruitScene();if(s?.key==="fr_revive_errand")return s;}return null;};
  return [0,1].map(i=>{start(Y);p.flags.revivalUsed=true;p.fruitMastery=20;p.kid.memories=[];const s=find();if(!s)return null;const h=p.health,r=p.relationship;s.choices[i].run();return [s.body.length,p.health-h,p.relationship-r,p.fruitMastery-20,p.kid.memories.length];});});
 await b.close();
 assert.deepEqual([r.before.moves,r.before.scene,r.before.ready,r.before.utility],[[],false,false,null]);assert.match(r.before.note,/부활 1회 남음/);
 assert.match(r.hint,/기술로 쓸 수 있습니다/);assert.equal(r.revived,true);
 const gain=r.combat1-r.combat0;assert(gain>=9&&gain<=14,"combat gain "+gain);
 assert.deepEqual(r.after.moves,["부활부활 — 황천의 냉기"]);assert(r.after.power>=r.before.power+20);assert.equal(r.after.scene,true);assert.equal(r.after.utility,"상하기 시작한 약품");assert.match(r.after.note,/기술 사용 가능/);
 assert.equal(r.used,true);assert(r.dealt>0);assert.equal(r.weaken,.5);assert.equal(r.duel,false);
 assert.equal(r.ready,true);assert.equal(r.awakenScene,"fr_awaken");assert.deepEqual(r.awakened,["각성 부활부활 — 황천의 행진"]);
 assert.deepEqual(again,["부활부활 — 황천의 냉기"]);
 assert.equal(dark[0],1);assert.equal(dark[1],true);assert.equal(dark[2].length,2);assert(dark[2].includes("부활부활 — 황천의 냉기"));
 assert.deepEqual(other,[[[],false],["화권"]]);assert(errand.every(x=>x&&x[0]>=100&&x[0]<=200),JSON.stringify(errand));assert.deepEqual(errand.map(x=>x.slice(1)),[[-3,2,3,1],[2,0,0,0]]);
 assert.deepEqual(errs,[]);console.log("revive fruit OK");
})().catch(e=>{console.error(e);process.exit(1);});
