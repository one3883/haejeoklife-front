/* node tools/test-noble-royal-adult.cjs
 * 귀족·왕족 출신 성인 사건(noble-royal.js)과 왕위 계승 루트: 실제 index.html에서 연도를 돌려
 * 귀족 사건 차례·의절장, 왕족 4단계 → 즉위(직업 '왕', 왕국 일), 포기, 사절 귀국, 저장 복원, 다른 가정 미발생을 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const out={};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   const start=fam=>{document.getElementById("family").value=fam;document.getElementById("race").value="인간";for(let t=0;t<12;t++){begin();try{setAutoPlay(false);}catch{}stopClock?.();if(!p.flags.deathCause&&p.family===fam)break;}document.getElementById("family").value="random";};
   const at=age=>{p.age=age;p.health=90;const s=NobleRoyal.offer();if(s)p.seenScenes[s.key]=age;return s;};
   const pick=(s,i)=>{s.choices[i].run();};
   // 연초 처리(buildExtraScenes)가 실제로 장면을 넣는다
   start("왕족");p.status="민간인";p.job="무직";p.age=16;scenes=[];buildExtraScenes();out.year=scenes.some(q=>q?.key==="nobr_r_1");
   // 왕족: 4단계를 거쳐 즉위
   start("왕족");p.status="민간인";p.job="무직";p.money=2e6;
   const seat=p.flags.nobleRoyal?.royal?.seat||p.birthPlace.name;
   const keys=[];let s;
   s=at(15);keys.push(s?.key||null);
   s=at(16);keys.push(s.key);pick(s,0);
   s=at(17);keys.push(s?.key||null);
   s=at(19);keys.push(s.key);pick(s,1);
   s=at(22);keys.push(s.key);pick(s,0);
   // 저장 복원: 4단계 장면을 키로 다시 만든다
   out.restore=NobleRoyal.restore("nobr_r_4")?.title;
   s=at(25);keys.push(s.key);out.supportText=/백성들이 모여/.test(s.body);
   p.place=places.find(x=>x.name==="로그타운");pick(s,0);
   out.keys=keys;out.king=[p.job,p.status,p.place.name===seat,NobleRoyal.summary(p),p.achievements?.some?.(a=>/의 왕이 됨/.test(a.t||a))];
   // 왕국 일: 즉위 2년 뒤부터 3년 간격
   p.flags.nobleRoyal.last=-99;out.king1=at(26)?.key||null;out.king2=at(27)?.key;out.king3=at(28)?.key||null;out.king4=at(30)?.key;
   p.seenScenes={};out.jobScene=kingJobScene()?.key||null;
   out.found=nationFoundEligible();
   // 포기
   start("왕족");p.status="민간인";p.job="무직";s=at(16);pick(s,1);out.renounce=[NobleRoyal.offer(),NobleRoyal.summary(p)];
   // 해적이 된 왕족 → 사절 → 귀국하면 다시 계승 루트
   start("왕족");p.age=20;joinPirates();out.pirate=p.status;s=at(20);out.envoy=s?.key;pick(s,0);out.back=[p.status,NobleRoyal.offer()?.key||null,at(21)?.key];
   // 귀족
   start("귀족 가문");p.status="민간인";p.job="무직";p.money=2e6;
   const nk=[];for(const a of [16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31]){const q=at(a);if(q){nk.push(q.key+"@"+a);pick(q,0);}}
   out.noble=nk;out.head=p.flags.nobleHead;
   start("귀족 가문");p.age=20;joinPirates();out.disown=at(20)?.key;out.disown2=at(21)?.key||null;
   // 다른 가정
   start("평범한 가정");p.status="민간인";out.plain=at(20);
   // 직업 '왕'은 즉위 말고는 못 얻는다
   start("평범한 가정");p.age=30;out.noKing=setCareer("왕","민간인",NATION_FOUNDING_TOKEN);
  }catch(e){out.err=e.stack;}
  return out;
 });
 await browser.close();
 if(R.err)throw new Error(R.err);
 assert.deepEqual(errors,[]);
 assert.equal(R.year,true);
 assert.deepEqual(R.keys,[null,"nobr_r_1",null,"nobr_r_2","nobr_r_3","nobr_r_4"]);
 assert.equal(R.restore,"선왕의 병상");assert.equal(R.supportText,true);
 assert.deepEqual(R.king.slice(0,3),["왕","민간인",true]);assert.match(R.king[3],/의 왕$/);assert.equal(R.king[4],true);
 assert.equal(R.king1,null);assert.equal(R.king2,"nobr_k_council");assert.equal(R.king3,null);assert.equal(R.king4,"nobr_k_pirates");
 assert.match(R.jobScene||"",/^job_king_/);assert.equal(R.found,false);
 assert.equal(R.renounce[0],null);assert.match(R.renounce[1],/계승 포기$/);
 assert.equal(R.pirate,"해적");assert.equal(R.envoy,"nobr_r_envoy");assert.deepEqual(R.back,["민간인",null,"nobr_r_1"]);
 assert.deepEqual(R.noble,["nobr_n_debut@17","nobr_n_debt@20","nobr_n_petition@23","nobr_n_heir@27","nobr_n_court@31"]);
 assert.equal(R.head,true);assert.equal(R.disown,"nobr_n_disown");assert.equal(R.disown2,null);
 assert.equal(R.plain,null);assert.equal(R.noKing,false);
 console.log("PASS: 귀족·왕족 성인 사건 — 귀족 5개·의절장, 왕위 계승 4단계와 즉위·왕국 일, 포기, 사절 귀국, 복원");
})().catch(e=>{console.error(e);process.exit(1);});
