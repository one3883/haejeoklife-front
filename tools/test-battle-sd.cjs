/* node tools/test-battle-sd.cjs — 전략 전투 그림: 폭이 창에 꽉 차는지, 두 캐릭터가 늘 보이는지(외형·전용 도트가 깨져도). */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 await Promise.all([[1920,950],[1366,768],[1024,900],[390,844]].map(async([width,height])=>{
  const g=await b.newPage({viewport:{width,height}}),errs=[];g.on("pageerror",e=>errs.push(e.message));await g.route(/^https?:/,r=>r.abort());
  await g.goto("file://"+path.resolve(__dirname,"../index.html"));
  const r=await g.evaluate(()=>{
   const out=[];begin();setAutoPlay(false);stopClock?.();setTacOn(true);p.age=30;p.health=90;p.combat=55;p.flags.pendingDeath=null;
   const see=tag=>{const d=document.getElementById("tacArt"),q=[...d.querySelectorAll(".battle-player canvas,.battle-enemy canvas")];
    const drawn=q.filter(c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v)).length;
    out.push([tag,drawn,Math.round(d.getBoundingClientRect().width/d.parentElement.getBoundingClientRect().width*100)]);};
   const fight=(foe,tag)=>{tacOpenFight({foe,base:.5,loseHp:[5,9]},()=>{});see(tag);tacCur=null;};
   for(const f of ["정글의 맹수","산적","해왕류","스모커 준장"])fight(f,f);
   // 짐승·해일은 전용 도트로, 사람은 그대로
   for(const f of ["콜보산의 맹수","섬의 거대 생물","휴먼드릴 무리","거대한 해일"])fight(f,f);
   const kinds=["정글의 맹수","섬의 거대 생물","거대한 해일"],plain=drawBattleSD("산적",false).toDataURL();
   if(new Set(kinds.map(n=>drawBattleSD(n,false).toDataURL())).size!==3||["콜보산의 맹수","휴먼드릴 무리"].some(n=>drawBattleSD(n,false).toDataURL()===plain)||kinds.some(n=>drawBattleSD(n,false).width!==60))out.push(["짐승 도트",0,0]);
   for(const n of ["산적","유적을 지키는 원주민 전사","거대 사자","해왕류","백수 해적단","곰 해적단의 선장"])if(BeastSD.kind(n)&&!CanonSD.resolve(n))out.push(["사람을 짐승으로 "+n,0,0]);
   const look=p.look;
   Object.defineProperty(p,"look",{configurable:true,get(){throw new Error("깨진 외형");}});fight("정글의 맹수","깨진 외형");
   Object.defineProperty(p,"look",{configurable:true,writable:true,enumerable:true,value:look});
   return out;});
  console.log(width,JSON.stringify(r));for(const [t,n,w] of r){assert.equal(n,2,width+" "+t);assert(w>=95,width+" "+t+" 폭 "+w);}assert.deepEqual(errs,[]);
  await g.evaluate(w=>{tacOpenFight({foe:w===390?"거대한 해일":w===1366?"섬의 거대 생물":"정글의 맹수",base:.5,loseHp:[5,9]},()=>{});},width);if(process.argv[2])await g.waitForTimeout(700);if(process.argv[2])await g.screenshot({path:process.argv[2]+width+".png"});
 }));
 await b.close();console.log("PASS battle sd");
})().catch(e=>{console.error(e);process.exit(1);});
