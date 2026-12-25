/* node tools/test-canon-life.cjs
 * 원작 인물로 살기(canon-life.js) 40명 모두 그 인물의 출생 조건으로 태어나고, 내가 그 인물이면 조우·영입·연애 대상에서 빠진다. 선택 화면도 확인한다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const out={lives:[]};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   const start=id=>{CanonLife.setPending(id);begin();try{setAutoPlay(false);}catch{}stopClock?.();};
   for(const c of CanonLife.CAST){
    start(c.id);
    out.lives.push({id:c.id,want:[c.name,c.gender||p.gender,c.race,c.place,c.family],got:[p.name,p.gender,p.race,p.birthPlace?.name,p.family],
     flag:p.flags.canonLife?.id,status:p.status,year:p.birthYear,body:CanonLife.birthLine(p).includes("원작 인물 '"+c.name+"'"),
     self:CanonSD.canEncounter(p,c.name),other:CanonSD.canEncounter(p,c.id==="zoro"?"트라팔가 로":"롤로노아 조로"),
     recruit:NamedRecruit.model.BYID?.get?.(c.id)?NamedRecruit.model.lockReason(p,NamedRecruit.model.BYID.get(c.id)):"(명단 없음)"});
   }
   // 조로로 살면 연애 꿈의 대상 목록에 조로가 없다
   start("zoro");Object.assign(p,{age:20,gender:"여성",dream:{id:"romance",since:20,status:"진행"}});p.flags.romanceIntroPending=true;
   out.romance=RomanceRoute.introScene()?.choices.map(c=>c.title);
   // 아기 때 죽지 않는다: 영아 사망 굴림이 걸려도 살고, 5세 미만 자연사 확률이 0이다
   {const r0=Math.random;Math.random=()=>0;try{CanonLife.setPending("nami");begin();}finally{Math.random=r0;}try{setAutoPlay(false);}catch{}stopClock?.();
    out.infant=[!!p.flags.deathCause,deathRisk()];p.age=6;out.infant.push(deathRisk()>0);}
   // 일반 인생은 그대로
   begin();try{setAutoPlay(false);}catch{}stopClock?.();
   out.normal=[!!p.flags.canonLife,CanonSD.canEncounter(p,"롤로노아 조로")];
   // 원작에서 살아남은 비극: 로빈은 오하라에서 대부분 살아남고, 다른 사람은 그대로
   const rnd=Math.random;Math.random=()=>.5;
   try{
    start("robin");tragedyResolve(.18,"오하라 버스터 콜","d",()=>{p.flags.t_ok=true;});out.robin=[!!p.flags.t_ok,p.health>0];
    start("zoro");tragedyResolve(.18,"오하라 버스터 콜","d",()=>{p.flags.t_ok=true;});out.zoroT=[!!p.flags.t_ok,p.health>0];
   }finally{Math.random=rnd;}
  }catch(e){out.err=e.stack;}
  return out;
 });
 if(R.err)throw new Error(R.err);
 // 선택 화면: 버튼을 누르면 창이 열리고, 카드를 누르면 그 인물로 태어난다
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 await page.evaluate(()=>{window.confirm=()=>true;try{clearSave();}catch{}});
 await page.reload();await page.waitForTimeout(800);
 await page.evaluate(()=>{window.confirm=()=>true;});
 await page.click("#canonLifeLink");
 const cards=await page.locator(".canon-life-pick").count();
 await page.click('.canon-life-pick[data-id="usopp"]');await page.waitForTimeout(300);
 const ui=await page.evaluate(()=>[p.name,p.birthPlace.name,document.getElementById("canonLifePicker").hidden,document.getElementById("setup").classList.contains("hidden")]);
 await browser.close();
 assert.deepEqual(errors,[]);
 assert.equal(R.lives.length,52);
 for(const L of R.lives){
  assert.deepEqual(L.got,L.want,L.id);
  assert.equal(L.flag,L.id);assert.equal(L.status,L.want[4]==="천룡인 가문"?"천룡인":"민간인",L.id+" status");assert(L.year>=1500&&L.year<=1510,L.id+" year");
  assert.equal(L.body,true,L.id+" birth line");
  assert.equal(L.self,false,L.id+" 자기 자신과 조우");assert.equal(L.other,true,L.id+" 다른 인물 조우");
  assert(L.recruit==="(명단 없음)"||L.recruit==="바로 당신 자신임",L.id+" 영입 "+L.recruit);
 }
 assert(!R.romance.includes("조로를 연모하기")&&R.romance.includes("트라팔가 로를 연모하기"),JSON.stringify(R.romance));
 assert.deepEqual(R.normal,[false,true]);
 assert.deepEqual(R.infant,[false,0,true],"아기 때 사망 없음");
 assert.deepEqual(R.robin,[true,true],"로빈 오하라 생존");assert.deepEqual(R.zoroT,[false,false],"다른 인물은 원래 확률");
 assert.equal(cards,52);
 assert.deepEqual(ui,["우솝","시롭 마을",true,true]);
 console.log("PASS: 원작 인물로 살기 — 52명 출생 조건, 자기 자신 조우·영입·연애 제외, 선택 화면");
})().catch(e=>{console.error(e);process.exit(1);});
