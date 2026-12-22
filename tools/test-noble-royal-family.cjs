/* node tools/test-noble-royal-family.cjs
 * 가정환경 '귀족 가문'·'왕족': 직접 고를 수 있고, 무작위일 때는 아주 드물게(왕족 0.3%, 귀족 1%) 나온다.
 * 왕족은 왕궁이 있는 곳(ROYAL_SEATS)에서만 태어나고, 시작 재산·부모 신분·어린 시절 가족 사건이 따로 있다. */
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
   const start=fam=>{document.getElementById("family").value=fam;for(let t=0;t<5;t++){begin();try{setAutoPlay(false);}catch{}stopClock?.();if(!p.flags.deathCause)break;}};
   out.royal=[];for(let i=0;i<20;i++){start("왕족");out.royal.push([ROYAL_RACE[p.place.name]?ROYAL_RACE[p.place.name].includes(p.race):p.race==="인간",p.family,ROYAL_SEATS.includes(p.place.name),p.money,p.parentProfile.rank,p.status]);}
   document.getElementById("race").value="밍크족";start("왕족");out.mink=[p.place.name,p.family];document.getElementById("race").value="random";
   start("귀족 가문");out.noble=[p.family,p.money,p.parentProfile.rank,p.status];
   // 직접 고른 곳이 왕궁이 아니면 왕족 대신 귀족으로 태어난다
   const sel=document.getElementById("birthplace");const opt=[...sel.options].find(o=>o.textContent.includes("시롭 마을"));
   if(opt){sel.value=opt.value;document.getElementById("family").value="왕족";begin();try{setAutoPlay(false);}catch{}stopClock?.();out.explicit=[p.place.name,p.family];sel.value="random";}
   // 가족 사건
   p.family="왕족";p.age=3;out.earlyRoyal=familyEarly()?.key;p.family="귀족 가문";out.earlyNoble=familyEarly()?.key;
   // 무작위: 드물게 나온다
   const c={};const N=1500;for(let i=0;i<N;i++){start("random");c[p.family]=(c[p.family]||0)+1;if(p.family==="왕족"&&!ROYAL_SEATS.includes(p.place.name))out.badRoyal=p.place.name;}
   out.rand=c;out.N=N;
  }catch(e){out.err=e.stack;}
  return out;
 });
 await browser.close();
 if(R.err)throw new Error(R.err);
 assert.deepEqual(errors,[]);
 for(const r of R.royal)assert(r[1]!=="왕족"||JSON.stringify(r)===JSON.stringify([true,"왕족",true,25000,"왕족","민간인"]),JSON.stringify(r));
 assert(R.royal.filter(r=>r[1]==="왕족").length>=15,"왕족으로 태어남 "+JSON.stringify(R.royal));
 assert.deepEqual(R.mink,["조우","왕족"]);
 assert.deepEqual(R.noble,["귀족 가문",12000,"귀족","민간인"]);
 if(R.explicit)assert.deepEqual(R.explicit,["시롭 마을","귀족 가문"]);
 assert.equal(R.earlyRoyal,"kid_e_royal");assert.equal(R.earlyNoble,"kid_e_noble");
 assert.equal(R.badRoyal,undefined);
 const royal=R.rand["왕족"]||0,noble=R.rand["귀족 가문"]||0;
 assert(royal<=R.N*0.012,"왕족이 너무 많음 "+royal);assert(noble>=1&&noble<=R.N*0.03,"귀족 빈도 "+noble);
 console.log("PASS: 귀족 가문·왕족 — 직접 선택, 왕궁 출생, 재산·부모 신분, 가족 사건, 무작위 빈도",JSON.stringify({royal,noble,N:R.N}));
})().catch(e=>{console.error(e);process.exit(1);});
