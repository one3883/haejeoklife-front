/* node tools/test-canon-life-sd.cjs
 * 원작 인물로 살기 52명이 16세부터 자기 전용 도트로 보이는지(서로 다른 그림·눈 깜박임·숨쉬기·화면 밖으로 잘림 없음), 4~15세는 어린 시절 도트, 0~3세는 보통 아기인지 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  window.confirm=()=>true;window.alert=()=>{};const px=c=>c.toDataURL();
  return CanonLife.CAST.map(c=>{
   CanonLife.setPending(c.id);begin();try{setAutoPlay(false);}catch{}stopClock?.();
   const own=CanonSD.copy(c.id),shot=a=>{p.age=a;p.job=a<16?"학생":"무직";p.status="민간인";return px(drawBattleSD(p.name,true));};
   if(!own)return {id:c.id,own:false};
   const data=own.getContext("2d").getImageData(0,0,own.width,own.height).data;let edge=0;
   for(let y=0;y<own.height;y++)for(let x=0;x<own.width;x++)if((!x||!y||x===own.width-1||y===own.height-1)&&data[(y*own.width+x)*4+3]>200)edge++;
   const k=CanonSD.kidForm(c.id),kc=k&&CanonSD.copy(k.id,k.variant),kpx=kc&&px(kc);let kidEdge=0;
   if(kc){const q=kc.getContext("2d").getImageData(0,0,kc.width,kc.height).data;for(let y=0;y<kc.height;y++)for(let x=0;x<kc.width;x++)if((!x||!y||x===kc.width-1||y===kc.height-1)&&q[(y*kc.width+x)*4+3]>200)kidEdge++;}
   const kidFrames=k?new Set([[0,0],[1,0],[0,1],[1,1]].map(([b,h])=>px(CanonSD.render(k.id,!!b,!!h,k.variant).c))).size:0;
   const frames=[[0,0],[1,0],[0,1],[1,1]].map(([b,h])=>px(CanonSD.render(c.id,!!b,!!h).c));
   return {id:c.id,own:true,art:px(own),name:CanonSD.resolve(c.name),kidArt:kpx,kidEdge,kidFrames,baby:[px(own),kpx].includes(shot(3)),kid4:shot(4)===kpx,kid15:shot(15)===kpx,adult:shot(16)===px(own),old:shot(40)===px(own),edge,frames:new Set(frames).size,npc:CanonSD.npcId({name:c.name,canonId:c.id,age:30})};
  });
 });
 await browser.close();
 assert.deepEqual(errors,[]);assert.equal(R.length,52);
 for(const r of R){assert(r.own,r.id+" 전용 도트 없음");assert.equal(r.name,r.id);assert(r.kidArt,r.id+" 어린 시절 도트 없음");assert(r.adult&&r.old&&r.kid4&&r.kid15&&!r.baby,r.id+" "+JSON.stringify([r.baby,r.kid4,r.kid15,r.adult,r.old]));assert.equal(r.kidEdge,0,r.id+" 어린이 잘림");assert(r.kidFrames>=2,r.id+" 어린이 움직임");assert.equal(r.edge,0,r.id+" 잘림");assert(r.frames>=2,r.id+" 움직임");assert(r.npc,r.id);}
 assert.equal(new Set(R.flatMap(r=>[r.art,r.kidArt])).size,104);
 console.log("PASS: 원작 인물 52명 — 4~15세 어린 시절 도트, 16세부터 어른 도트, 서로 다른 그림, 눈 깜박임·숨쉬기, 잘림 없음");
})().catch(e=>{console.error(e);process.exit(1);});
