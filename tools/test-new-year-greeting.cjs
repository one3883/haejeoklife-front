"use strict";
// 새해 인사: 한국 시간 1월 1일 하루만 첫 화면에 보이고, 플레이 중에는 보이지도 움직이지도 않는다.
const assert=require("node:assert/strict"),path=require("node:path");let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP");process.exit(0);}
(async()=>{const b=await chromium.launch(),errs=[];
 const open=async(t,o={})=>{const g=await(await b.newContext({viewport:{width:o.w||390,height:844},reducedMotion:o.still?"reduce":"no-preference"})).newPage();g.on("pageerror",e=>errs.push(e.message));
  await g.clock.install({time:new Date(t)});await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));await g.waitForFunction(()=>window.NewYear);await g.clock.runFor(1500);return g;};
 const n=g=>g.locator("#nyGreeting").count(),lit=g=>g.evaluate(()=>{const c=document.querySelector("#nyGreeting canvas"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let k=0,s=0;for(let i=3;i<d.length;i+=4)if(d[i]){k++;s=(s*31+i)%1e9;}return [k,s];});
 await Promise.all([
  (async()=>{const g=await open("2026-12-31T23:59:50+09:00");assert.equal(await n(g),0);await g.clock.runFor(12000);assert.equal(await n(g),1,"자정에 나타남");})(),
  (async()=>{const g=await open("2027-01-01T23:59:50+09:00");assert.equal(await n(g),1);await g.clock.runFor(12000);assert.equal(await n(g),0,"하루가 지나면 사라짐");})(),
  (async()=>{const g=await open("2027-01-02T00:00:05+09:00");assert.equal(await n(g),0);})(),
  (async()=>{const g=await open("2027-01-01T12:00:00+09:00",{still:true});const a=await lit(g);await g.clock.runFor(2000);assert.ok(a[0]>0);assert.deepEqual(await lit(g),a,"움직임 줄이기에서는 멈춘 그림");})(),
  ...[320,390,1440].map(async w=>{const g=await open("2027-01-01T12:00:00+09:00",{w});await g.clock.runFor(1500);
   const r=await g.evaluate(()=>{const x=document.getElementById("nyGreeting"),q=x.getBoundingClientRect();return {over:document.documentElement.scrollWidth-innerWidth,h:q.height,inside:q.left>=0&&q.right<=innerWidth,text:x.textContent};});
   assert.ok(r.inside&&r.over<=0&&r.h<170,JSON.stringify(r));assert.match(r.text,/새해 복 많이 받으세요/);
   let a=await lit(g);await g.clock.runFor(500);let c=await lit(g);assert.ok(a[0]+c[0]>0&&a[1]!==c[1],"불꽃이 움직임");
   if(process.env.SHOT)await g.screenshot({path:process.env.SHOT+"-"+w+".png"});
   await g.evaluate(()=>{begin();try{setAutoPlay(false);}catch{}stopClock?.();});await g.clock.runFor(300);assert.equal(await g.locator("#nyGreeting").isVisible(),false,"플레이 중에는 숨김");a=await lit(g);await g.clock.runFor(1500);assert.deepEqual(await lit(g),a,"플레이 중에는 멈춤");})]);
 assert.deepEqual(errs,[]);await b.close();console.log("PASS new year greeting");})().catch(e=>{console.error(e);process.exit(1);});
