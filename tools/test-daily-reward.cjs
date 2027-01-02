/* node tools/test-daily-reward.cjs
 * 출석 보상(daily-reward.js): 하루 한 번·이어 받기·7일 끝, 복장 획득권, 쵸파 모자, 루나리아족·우타 잠금, 건강 팩·로또, 랭킹 제한, 저장, 화면. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
const URL="file://"+path.resolve(__dirname,"../index.html"),KEY="haejeoklife_daily_v1";
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const errs=[];
 const open=async(size,human,url=URL)=>{const c=await b.newContext({viewport:size}),g=await c.newPage();g.on("pageerror",e=>errs.push(e.message));
  if(human)await g.addInitScript(()=>Object.defineProperty(Navigator.prototype,"webdriver",{get:()=>false}));
  await g.route(/^https?:/,r=>r.abort());await g.goto(url);await g.waitForFunction(()=>window.DailyReward);return g;};
 // 1) 첫 접속에 저절로 뜨고, 휴대폰·PC에서 넘치지 않고, 단추로 받는다. 다시 들어오면 뜨지 않는다
 for(const size of [{width:360,height:640},{width:1600,height:900}]){
  const g=await open(size,true);
  const box=await g.locator("#dailyRewardOverlay .dr-box").boundingBox();
  assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=size.width&&box.y+box.height<=size.height,JSON.stringify(box));
  assert.ok(await g.evaluate(()=>{const x=document.querySelector(".dr-box");return x.scrollWidth<=x.clientWidth;}));
  await g.click(".dr-claim");assert.match(await g.textContent(".dr-msg"),/획득권을 받았습니다/);
  assert.ok(await g.locator(".dr-claim").isDisabled());
  g.on("dialog",d=>d.accept());await g.selectOption(".dr-item select","shanks");await g.click("text=이 복장으로 정하기");await g.locator("#gameDialogOverlay button").last().click();
  assert.match(await g.textContent(".dr-box"),/영구 복장: 샹크스의 검은 망토/);
  if(process.env.SHOT)await g.screenshot({path:process.env.SHOT+size.width+".png"});
  await g.keyboard.press("Escape");assert.equal(await g.locator("#dailyRewardOverlay").count(),0);
  await g.reload();await g.waitForFunction(()=>window.DailyReward);assert.equal(await g.locator("#dailyRewardOverlay").count(),0);
  assert.deepEqual(await g.evaluate(()=>DailyReward.load().picked),["shanks"]);await g.context().close();
 }
 // 2) 모델: 날짜, 순서, 잠금, 사용
 const g=await open({width:1000,height:800},false);g.on("dialog",d=>d.accept());
 const r=await g.evaluate(KEY=>{
  const o={},D=DailyReward,next=()=>{const d=D.load();d.last="2000-01-01";localStorage.setItem(KEY,JSON.stringify(d));};
  const race=()=>{const x=[...document.getElementById("race").options].find(x=>x.value==="루나리아족");return [x.disabled,x.textContent];};
  const life=()=>{do{begin();}while(p.status==="천룡인"||/노예/.test(p.job||""));try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();Object.assign(p,{age:25,health:40,money:1000,status:"민간인",job:"학자"});delete p.flags.pendingDeath;};
  const uta=()=>{const c=lockReason({title:"x",_lock:()=>"잠김"});return [c,UtaRoute.open()];};
  o.auto=!!document.getElementById("dailyRewardOverlay");o.race0=race();o.none=[D.use("pack"),D.pick("luffy")];
  life();o.uta0=uta();o.look0=CharacterAppearance.ownsLoot(p,"chopper");o.fight=CharacterAppearance.awardLoot(p,"토니토니 쵸파");
  o.got=[];for(let i=0;i<9;i++){const a=D.claim(),again=D.claim();o.got.push([a?.name||null,again]);if(i===1)o.chop=[CharacterAppearance.ownsLoot(p,"chopper"),race()[0]];if(i===2)o.race3=race();if(i===5)o.uta6=uta()[1];next();}
  o.uta7=uta();o.end=[D.claimable(),D.load().days,D.load().ticket];
  o.noHat=[D.choices().some(x=>x.id==="chopper"),D.pick("chopper"),D.pick("nope")];
  o.pick=[D.pick("luffy"),D.pick("luffy"),D.pick("zoro"),D.pick("sanji")];
  // 건강 팩: 한 번, 랭킹·전투·사망 제한
  p.flags.rankingChallenge=true;o.rank=[D.use("pack"),D.use("lotto"),D.load().pack,D.load().lotto];p.flags.rankingChallenge=false;
  p.health=100;o.full=D.use("pack");p.health=30;p.flags.pendingDeath={type:"x"};o.dead=D.use("pack");delete p.flags.pendingDeath;
  o.pack=[D.use("pack"),p.health,D.use("pack"),p.health];
  p.age=15;o.young=D.use("lotto");p.age=25;const m=p.money,rnd=Math.random;let calls=0;Math.random=()=>{calls++;return rnd();};const ids=D.blocked("lotto");Math.random=rnd;o.lotto=[ids,D.use("lotto",true),p.money-m,D.use("lotto",true)];
  const wins=[true,false].map(w=>{const d=D.load();d.lotto=1;localStorage.setItem(KEY,JSON.stringify(d));const x=p.money;D.use("lotto",w);return p.money-x;});o.wins=wins;
  let hit=0;for(let i=0;i<2000;i++){const d=D.load();d.lotto=1;localStorage.setItem(KEY,JSON.stringify(d));const x=p.money;const a=new Uint32Array(1);D.use("lotto");if(p.money-x===50000000)hit++;p.money=0;p.lifeLog=[];if(i>200)break;}o.hit=hit;
  // 복장은 새 인생과 불러온 인생에도 있다
  life();o.fresh=["chopper","luffy","zoro","sanji"].map(x=>CharacterAppearance.ownsLoot(p,x));CharacterAppearance.equipLoot(p,"chopper");saveGame();
  const s=JSON.parse(localStorage.getItem("opl_save_v1"));s.p.look.lootCostumes=[];localStorage.setItem("opl_save_v1",JSON.stringify(s));loadGame();stopClock?.();o.loaded=CharacterAppearance.ownsLoot(p,"luffy");
  // 루나리아족: 받기 전에는 직접 못 고르지만 무작위로는 태어난다, 이미 우타를 만난 인생은 이어진다
  localStorage.setItem(KEY,"{}");document.getElementById("race").value="루나리아족";D.syncRace();o.reset=document.getElementById("race").value;
  life();o.lock=UtaRoute.open();p.flags.romanceInterest="uta";o.keep=UtaRoute.open();delete p.flags.romanceInterest;
  const old=Math.random;let luna=false;for(let i=0;i<4000&&!luna;i++)luna=randomBirthRace("random",null)==="루나리아족";o.luna=luna;
   return o;
 },KEY);
 assert.equal(r.auto,false);assert.deepEqual(r.race0,[true,"루나리아족 🔒 출석 3일차"]);assert.deepEqual(r.none,[null,false]);
 assert.deepEqual([r.look0,r.fight],[false,null]);assert.equal(r.uta0[1],false);
 assert.equal(r.got.filter(x=>x[0]).length,7);assert.ok(r.got.every(x=>x[1]===null));
 assert.deepEqual(r.chop,[true,true]);assert.deepEqual(r.race3,[false,"루나리아족"]);assert.equal(r.uta6,false);assert.deepEqual(r.uta7,["잠김",true]);
 assert.deepEqual(r.end,[false,7,2]);assert.deepEqual(r.noHat,[false,false,false]);assert.deepEqual(r.pick,[true,false,true,false]);
 assert.deepEqual(r.rank,[null,null,1,1]);assert.equal(r.full,null);assert.equal(r.dead,null);assert.deepEqual(r.pack.slice(1),[80,null,80]);
 assert.equal(r.young,null);assert.equal(r.lotto[2],50000000);assert.equal(r.lotto[3],null);assert.deepEqual(r.wins,[50000000,1000000]);assert.ok(r.hit>60&&r.hit<142,"로또 "+r.hit);
 assert.deepEqual(r.fresh,[true,true,true,false]);assert.equal(r.loaded,true);assert.equal(r.reset,"random");assert.deepEqual([r.lock,r.keep],[false,true]);assert.equal(r.luna,true);
 await g.evaluate(KEY=>{clearSave();localStorage.setItem(KEY,"깨진 기록");},KEY);await g.reload();await g.waitForFunction(()=>window.DailyReward);assert.deepEqual(await g.evaluate(()=>[DailyReward.load().days,DailyReward.claimable()]),[0,true]);
 // 3) 연애 대상 화면: 잠긴 우타가 까닭과 함께 보이고 눌리지 않는다. 받으면 고를 수 있다
 for(const days of [0,7]){
  const x=await g.evaluate(([KEY,days])=>{localStorage.setItem(KEY,JSON.stringify({days}));do{begin();}while(p.status==="천룡인"||/노예/.test(p.job||""));setAutoPlay(false);stopClock?.();
   Object.assign(p,{age:22,health:90,status:"민간인",job:"학자",gender:"남성",dream:{id:"romance",status:"진행"},spouseId:null,place:places.find(x=>x.name==="로그타운")||p.place});p.flags.pendingDeath=null;p.flags.romanceIntroPending=true;const s=RomanceRoute.introScene();if(!s)return null;
   scenes=[s];sceneIndex=0;showScene();const b=[...document.querySelectorAll("button")].find(b=>b.textContent.includes("우타를 연모하기"));b?.click();return [b?.disabled,b?.textContent,p.flags.romanceInterest||null,(p.dream={id:"family",status:"진행"},delete p.flags.romanceInterest,(FamilyRoute.next()?.choices||[]).filter(c=>/인연을 이어/.test(c.title)).map(c=>c.title))];},[KEY,days]);
  assert.ok(x,"연애 대상 장면 없음");assert.ok(x[3].length>2,"가족 꿈 장면 "+x[3]);assert.equal(x[3].some(t=>t.includes("우타")),!!days);if(days)assert.equal(x[2],"uta");else{assert.match(x[1],/출석 보상 7일차/);assert.equal(x[2],null);}
 }
 // 4) 스토리 모드 화면에는 단추가 없다
 const st=await open({width:1000,height:800},true,URL+"?mode=story");assert.equal(await st.locator("text=🎁 출석 보상").count(),0);
 assert.deepEqual(errs,[]);await b.close();console.log("daily reward OK");
})().catch(e=>{console.error(e);process.exit(1);});
