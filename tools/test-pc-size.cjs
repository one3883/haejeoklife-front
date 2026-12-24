/* node tools/test-pc-size.cjs
 * 컴퓨터 화면 크기: 창 크기별 배율, 작게·보통·크게 단추와 기억, 가로 넘침, 휴대폰에서는 안 보임. SHOT=폴더를 주면 화면을 저장한다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 await Promise.all([[390,844,0],[1000,800,0],[1280,720,1],[1366,768,1],[1920,1080,1.12],[2560,1440,1.35]].map(async([w,h,base])=>{
  const g=await (await b.newContext({viewport:{width:w,height:h}})).newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
  await g.route(/^https?:/,r=>r.abort());const url="file://"+path.resolve(__dirname,"../index.html");await g.goto(url);
  const look=()=>g.evaluate(()=>({zoom:+getComputedStyle(document.querySelector(".wrap")).zoom,show:!!document.getElementById("pcSize").offsetParent,over:document.documentElement.scrollWidth-innerWidth,on:document.querySelector("#pcSize [aria-pressed=true]")?.textContent}));
  const near=(a,x)=>assert.ok(Math.abs(a-x)<.01,w+": "+a+" != "+x);
  let r=await look();assert.equal(r.show,!!base,w+" 단추");near(r.zoom,base||1);assert.equal(r.on,"보통");assert.ok(r.over<=0,w+" 넘침 "+r.over);
  if(base){
   await g.evaluate(()=>{CanonLife.setPending("law");begin();setAutoPlay(false);stopClock();p.age=22;p.status="해적";p.health=80;scenes=[CanonMilestones.restore("cl_law_4")];sceneIndex=0;showScene();scrollTo(0,0);});
   for(const [n,k] of [["작게",.9],["크게",1.2],["보통",1]]){
    await g.click(`#pcSize button:text-is("${n}")`);r=await look();near(r.zoom,base*k);assert.equal(r.on,n);assert.ok(r.over<=0,w+n+" 넘침 "+r.over);
    if(process.env.SHOT){await g.waitForTimeout(500);await g.screenshot({path:path.join(process.env.SHOT,`size_${w}_${k}.png`)});}
   }
   await g.click('#pcSize button:text-is("크게")');await g.reload();r=await look();near(r.zoom,base*1.2);assert.equal(r.on,"크게");
  }
  assert.deepEqual(errs,[]);
 }));
 await b.close();console.log("pc size OK");
})().catch(e=>{console.error(e);process.exit(1);});
