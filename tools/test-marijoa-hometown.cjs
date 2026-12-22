/* node tools/test-marijoa-hometown.cjs
 * '고향을 발전시키기': 마리조아 출신 노예는 고를 수 없고, 마리조아 출신 천룡인은 성지 전용 사업을 받는다. 다른 고향은 그대로다. */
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
   begin();try{setAutoPlay(false);}catch{}
   const MJ=MARIJOA,FS=places.find(x=>x.name==="후샤 마을");
   const setup=(family,status,job,home)=>{
    Object.assign(p,{age:30,health:100,money:20000000,family,status,job,story:false,birthPlace:home,place:home,sea:home.sea,dream:null});
    p.flags.hometownDev=0;p.flags.hometownProjects={};delete p.flags.hometownProjectNextAge;delete p.seenScenes?.dream_hometown_project;
    if(p.worldMap)p.worldMap.voyage=null;scenes=[];sceneIndex=0;
   };
   const pick=()=>dreamPickScene().choices.map(c=>c.title);
   // 1) 마리조아 출신 노예
   setup("평범한 가정","천룡인 소유 노예","시종",MJ);
   out.slave=[pick().includes("고향을 발전시키기"),DREAMS.hometown.eligible()];
   p.dream={id:"hometown",since:20,status:"진행"};out.slaveScene=hometownProjectScene()===null;
   // 2) 마리조아 출신 천룡인
   setup("천룡인 가문","천룡인","천룡인",MJ);
   const pc=dreamPickScene().choices.find(c=>c.title==="고향을 발전시키기");
   out.noblePick=[!!pc,pc?.desc];
   setDream("hometown");
   const s=hometownProjectScene();
   out.noble=[s?.title,s?.body,s?.choices.map(c=>c.title),DREAMS.hometown.ending];
   const c=s.choices.find(x=>x.title==="시종 숙소 개선에 투자한다");scenes=[s];sceneIndex=0;c.run();
   out.nobleRun=[p.flags.hometownDev,!!p.flags.hometownProjects.mj_servants];
   // 3) 다른 고향은 그대로
   setup("평범한 가정","민간인","어부",FS);setDream("hometown");
   const n=hometownProjectScene();
   out.normal=[n?.title,n?.choices.map(c=>c.title),DREAMS.hometown.ending,pick().includes("고향을 발전시키기")];
  }catch(e){out.err=e.stack;}
  return out;
 });
 await browser.close();
 if(R.err)throw new Error(R.err);
 assert.deepEqual(errors,[]);
 assert.deepEqual(R.slave,[false,false],"노예는 꿈 목록에 없음");
 assert.equal(R.slaveScene,true,"노예는 사업 장면 없음");
 assert.equal(R.noblePick[0],true);assert.match(R.noblePick[1],/성지/);
 assert.equal(R.noble[0],"성지 발전 — 가문의 사업");
 assert.match(R.noble[1],/판게아 성/);assert.doesNotMatch(R.noble[1],/주민|마을/);
 assert.deepEqual(R.noble[2].slice(0,6),["공중 정원 손질","성지 가도 포장","귀족 학당 설립","성지 의원 확충","본드라 승강로 정비","시종 숙소 개선"].map(x=>x+"에 투자한다"));
 assert.equal(R.noble[3],"성지를 빛낸 천룡인");
 assert.deepEqual(R.nobleRun,[5,true]);
 assert.equal(R.normal[0],"고향 발전 — 새로운 사업");assert.equal(R.normal[1][0],"마을 시설 보수에 투자한다");
 assert.equal(R.normal[2],"고향의 은인");assert.equal(R.normal[3],true);
 console.log("PASS: 마리조아 고향 발전 — 노예 제외, 천룡인 성지 사업, 다른 고향 그대로");
})().catch(e=>{console.error(e);process.exit(1);});
