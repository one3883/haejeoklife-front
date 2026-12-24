/* node tools/test-orochi-fruit.cjs
 * 뱀뱀 열매 모델 야마타노오로치: A등급, 죽을 때마다 머리 하나로 여덟 번 부활하고 아홉 번째는 끝난다. 머리마다 전투력 5·최대 건강 7이 깎인다. 저장·복원, 부활부활과 함께 가질 때, 스토리 제외, 전투 기술. SHOT=폴더 */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage({viewport:{width:1366,height:900}}),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());const url="file://"+path.resolve(__dirname,"../index.html");await g.goto(url);
 await g.evaluate(()=>{window.F="뱀뱀 열매 모델 야마타노오로치";window.start=f=>{clearSave();begin();setAutoPlay(false);stopClock();p.age=30;p.health=80;p.flags.pendingDeath=null;p.combat=10;eatFirstFruit(f);scenes=[];};
  window.kill=type=>{p.health=0;p.flags.deathCause={type:type||"전투",detail:"전투에서 쓰러졌습니다."};for(let i=0;i<4&&!finished;i++)die();return finished;};});
 const r=await g.evaluate(()=>{
  const o={steps:[]};start(F);p.combat=60;o.grade=p.fruitGrade;o.combat=p.combat;o.costs=[];o.type=fruitType(F);o.tac=TAC_FRUIT[F];render();o.panel=document.querySelector("#abilityList .fruit-avatar-owned").textContent;
  for(let i=0;i<8;i++){const dead=kill(i===3?"노환":"전투"),hint=$("hint").textContent,btn=[...document.querySelectorAll("button")].filter(x=>/^부활하기/.test(x.textContent)).map(x=>x.textContent);
   const ok=reviveLife();const now=p.health;p.health=100;render();o.costs.push([p.combat,now,p.health,$("stats").textContent.includes(`건강${100-7*(i+1)}/${100-7*(i+1)}`)]);p.health=now;o.steps.push([dead,hint,btn,ok,p.health,finished,p.flags.orochiHeadsLost,$("hint").textContent]);p.age++;scenes=[];}
  render();o.panel0=document.querySelector("#abilityList .fruit-avatar-owned").textContent;
  o.last=[kill(),canReviveLife(),reviveLife(),!!p.flags.revivalPending,finished];
  // 부활부활과 함께: 모두 아홉 번, 머리부터
  start("어둠어둠 열매");p.extraFruits=[F,"부활부활 열매"];o.both=[revivalCount()];p.flags.orochiHeadsLost=8;o.both.push(revivalsLeft().map(x=>x.id).join());kill();o.both.push(reviveLife(),p.flags.revivalUsed,canReviveLife());
  o.pickable=[...$("charFruit").querySelectorAll("option")].some(x=>x.value===F);start("부활부활 열매");o.yomi=[revivalCount(),p.combat,kill(),reviveLife(),canReviveLife()];
  start("이글이글 열매");o.other=[revivalCount(),kill(),!!p.flags.revivalPending];
  start(F);p.story={};o.story=canReviveLife();delete p.story;
  // 죽은 화면에서 저장하고 다시 연다
  p.flags.orochiHeadsLost=5;kill();return o;
 });
 await g.reload();await g.waitForTimeout(300);
 const again=await g.evaluate(()=>{const q=loadGame();stopClock();return [finished,!!p.flags.revivalPending,revivalCount(),reviveLife(),p.flags.orochiHeadsLost,p.health];});
 if(process.env.SHOT){await g.evaluate(()=>{render();const c=FruitAvatar.copy("뱀뱀 열매 모델 야마타노오로치");c.style.cssText="position:fixed;left:20px;top:20px;width:320px;height:440px;image-rendering:pixelated;z-index:9999;background:#fff";document.body.append(c);});await g.screenshot({path:path.join(process.env.SHOT,"orochi.png")});}
 await b.close();
 assert.equal(r.grade,"A");r.costs.forEach((c,i)=>assert.deepEqual(c,[60-5*(i+1),Math.min(70,100-7*(i+1)),100-7*(i+1),true]));assert.equal(r.type,"동물계");assert.equal(r.tac[1],"multi");assert.match(r.panel,/남은 머리 8개/);assert.match(r.panel0,/남은 머리 없음/);
 r.steps.forEach((s,i)=>{assert.equal(s[0],true);assert.match(s[1],new RegExp("남은 머리 "+(8-i)+"개"));assert.ok(s[2].length&&s[2].every(t=>t===`부활하기 (${8-i}회 남음)`),JSON.stringify(s));assert.deepEqual(s.slice(3,7),[true,Math.min(70,93-7*i),false,i+1]);assert.match(s[7],i<7?new RegExp("남은 머리는 "+(7-i)+"개"):/마지막 머리/);});
 assert.deepEqual(r.last,[true,false,false,false,true]);assert.deepEqual(r.both,[9,"yomi",true,true,false]);assert.deepEqual(r.yomi,[1,10,true,true,false]);assert.deepEqual(r.other,[0,true,false]);assert.equal(r.story,false);assert.equal(r.pickable,true);
 assert.deepEqual(again,[true,true,3,true,6,58]);assert.deepEqual(errs,[]);console.log("orochi fruit OK");
})().catch(e=>{console.error(e);process.exit(1);});
