/* node tools/test-canon-milestones.cjs
 * 원작 인물로 살기 2단계(canon-milestones.js): 밀짚모자 일당 6명의 원작 이정표가 그 나이의 연간 사건에 나오고,
 * 고른 길이 저장되며 다시 나오지 않는다. 일반 인생·다른 인물에게는 나오지 않는다. 저장 복원(cl_)도 같은 장면이다. */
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
   const start=id=>{if(id)CanonLife.setPending(id);begin();try{setAutoPlay(false);}catch{}stopClock?.();};
   const yearAt=a=>{p.age=a;p.job=a<16?(a<6?"어린이":"학생"):"선원";buildYearScenes();return scenes.filter(s=>s&&/^cl_/.test(s.key));};
   out.cast={};
   for(const id of Object.keys(CanonMilestones.MS)){
    const L=CanonMilestones.MS[id],r=[];
    start(id);
    for(let i=0;i<L.length;i++){
     const before=yearAt(L[i].age-1).length;
     const at=yearAt(L[i].age);
     const s=at[0];
     const rest=s&&CanonMilestones.restore(s.key);
     r.push({before,n:at.length,key:s?.key,title:s?.title,kid:!!s?.kid,choices:s?.choices?.length,restore:rest?.title===s?.title});
     const h0=p.health;s.choices[i%2].run();
     r[i].saved=p.flags.canonLife.ms?.[i];r[i].again=yearAt(L[i].age+1).length;r[i].restoreAfter=CanonMilestones.restore(s.key);
    }
    out.cast[id]={r,summary:CanonMilestones.summary(p),log:(p.history||p.log||[]).length};
   }
   // 다른 원작 인물·일반 인생에는 없다
   start("sabo");out.sabo=[9,10,12,17,18,19,20,22,24].map(a=>yearAt(a).length).reduce((a,b)=>a+b,0);out.saboSummary=CanonMilestones.summary(p);
   start(null);out.normal=[9,10,12,17,19,22].map(a=>yearAt(a).length).reduce((a,b)=>a+b,0);
   // 2년 창이 지나면 나오지 않는다
   start("zoro");out.late=yearAt(12).length;
   // 꿈과 평판 상자에 진행이 보인다
   start("nami");try{render?.();}catch{}out.panel=document.body.innerText.includes("원작 이정표 0/2");
  }catch(e){out.err=e.stack;}
  return out;
 });
 await browser.close();
 if(R.err)throw new Error(R.err);
 assert.deepEqual(errors,[]);
 for(const [id,c] of Object.entries(R.cast)){
  c.r.forEach((x,i)=>{
   assert.equal(x.before,0,id+i+" 이전 해");assert.equal(x.n,1,id+i+" 그 해 "+JSON.stringify(x));
   assert.equal(x.key,"cl_"+id+"_"+i);assert.equal(x.choices,2);assert.equal(x.restore,true,id+" restore");
   assert.equal(x.saved,i%2?"if":"canon");assert.equal(x.again,0,id+" 다시 안 나옴");assert.equal(x.restoreAfter,null);
  });
  assert.match(c.summary,/원작 이정표 2\/2 \(원작대로 1 · 다른 길 1\)/);
 }
 assert.equal(R.cast.zoro.r[0].kid,true);assert.equal(R.cast.zoro.r[1].kid,false);
 assert.equal(R.sabo,0);assert.equal(R.saboSummary,"");assert.equal(R.normal,0);assert.equal(R.late,0);
 assert.equal(R.panel,true,"꿈과 평판 표시");
 console.log("OK canon milestones",Object.keys(R.cast).length,"cast");
})().catch(e=>{console.error(e);process.exit(1);});
