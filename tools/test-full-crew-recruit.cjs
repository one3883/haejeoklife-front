/* node tools/test-full-crew-recruit.cjs
 * 선박 정원(승선 인원)이나 동행 정원(동료 관리)이 가득 차면 '선원 모집'(job_recruit)이 나오지 않는다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};begin();
  const setup=(crew,fillCompanions)=>{Object.assign(p,{age:30,status:"해적",job:"해적",health:100,money:5e7});p.rankTitle="선장";p.crew=p.name+" 해적단";p.flags.ownCrew=true;
   p.npcs=[];p.vessel=makeVessel("캐러벨","테스트호");p.ship="테스트호";p.vessel.crew=crew(p.vessel.cap);
   if(fillCompanions)for(let k=0;k<30&&window.CompanionManagement.canNameExisting();k++)registerCompanionNpc(makeNpc({role:"동료",age:25,aff:"해적",job:"해적",power:30,rel:60}),"t",false);};
  const count=(crew,fill)=>{let hits=0;for(let i=0;i<120;i++){setup(crew,fill);scenes=[];sceneIndex=0;buildExtraScenes();if(scenes.some(x=>x?.key==="job_recruit"))hits++;}return [hits,canHireSailors(),!!recruitScene()];};
  return {shipFull:count(c=>c,false),companionFull:count(c=>Math.floor(c/2),true),open:count(c=>Math.floor(c/2),false)};});
 await browser.close();
 assert.deepEqual(R.shipFull,[0,false,false],"선박 정원 가득 "+JSON.stringify(R.shipFull));
 assert.deepEqual(R.companionFull,[0,false,false],"동행 정원 가득 "+JSON.stringify(R.companionFull));
 assert.ok(R.open[0]>0&&R.open[1]&&R.open[2],"자리가 있으면 나옴 "+JSON.stringify(R.open));
 console.log("PASS: 정원이 차면 선원 모집 없음 — 자리 있을 때 "+R.open[0]+"/120");
})().catch(e=>{console.error(e);process.exit(1);});
