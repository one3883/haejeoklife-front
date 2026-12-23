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
   const look=p.look;
   Object.defineProperty(p,"look",{configurable:true,get(){throw new Error("깨진 외형");}});fight("정글의 맹수","깨진 외형");
   Object.defineProperty(p,"look",{configurable:true,writable:true,enumerable:true,value:look});
   return out;});
  console.log(width,JSON.stringify(r));for(const [t,n,w] of r){assert.equal(n,2,width+" "+t);assert(w>=95,width+" "+t+" 폭 "+w);}assert.deepEqual(errs,[]);
  await g.evaluate(()=>{tacOpenFight({foe:"정글의 맹수",base:.5,loseHp:[5,9]},()=>{});});if(process.argv[2])await g.screenshot({path:process.argv[2]+width+".png"});
 }));
 await b.close();console.log("PASS battle sd");
})().catch(e=>{console.error(e);process.exit(1);});
