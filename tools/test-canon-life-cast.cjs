/* node tools/test-canon-life-cast.cjs
 * 원작 인물로 살기 3단계: 40명 모두 그 인물로 태어나 민간인으로 시작하고, 1세 첫해와 1~17세 대부분의 해에 사건이 만들어진다(가끔 빈 해는 게임의 안전망이 채움)(출생지 필터에 막히지 않음).
 * 선택 화면에는 등급(A·B·C) 표시가 붙는다. CanonSD에 없는 인물도 이름으로 '나 자신'을 알아본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const out={bad:[]};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   for(const c of CanonLife.CAST){
    CanonLife.setPending(c.id);begin();try{setAutoPlay(false);}catch{}stopClock?.();
    const got=[p.name,p.birthPlace?.name,p.race,p.status];
    if(got.join()!==[c.name,c.place,c.race,c.family==="천룡인 가문"?"천룡인":"민간인"].join())out.bad.push(c.id+" birth "+got.join());
    if(!CanonLife.isSelf(p,c.name))out.bad.push(c.id+" isSelf");
    let empty=0;for(let a=1;a<=17;a++){p.age=a;p.job=a<6?"어린이":a<16?"학생":"선원";buildYearScenes();if(!scenes.filter(Boolean).length){empty++;if(a===1)out.bad.push(c.id+" empty first year @"+p.place?.name);}}if(empty>4)out.bad.push(c.id+" empty years "+empty);
   }
   out.count=CanonLife.CAST.length;
   out.grades=CanonLife.CAST.reduce((m,c)=>(m[CanonLife.grade(c.id)]=(m[CanonLife.grade(c.id)]||0)+1,m),{});
  }catch(e){out.err=e.stack;}
  return out;
 });
 if(R.err)throw new Error(R.err);
 await page.evaluate(()=>{window.confirm=()=>true;try{clearSave();}catch{}});
 await page.reload();await page.waitForTimeout(800);
 await page.click("#canonLifeLink");
 const badges=await page.locator(".canon-life-pick .canon-life-grade").allInnerTexts();
 const link=await page.locator("#canonLifeLink").innerText();
 await browser.close();
 assert.deepEqual(errors,[]);
 assert.deepEqual(R.bad,[]);
 assert.equal(R.count,52);assert.deepEqual(R.grades,{A:16,B:17,C:19});
 assert.equal(badges.length,52);assert.equal(badges.filter(x=>x==="A").length,16);
 assert.match(link,/52명/);
 console.log("PASS: 원작 인물 52명 — 출생·민간인 시작·해마다 사건·등급 표시",JSON.stringify(R.grades));
})().catch(e=>{console.error(e);process.exit(1);});
