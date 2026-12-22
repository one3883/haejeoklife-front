/* node tools/test-canon-milestones.cjs
* 원작 인물로 살기 2단계(canon-milestones.js): 20명의 원작 이정표가 그 나이의 연간 사건에 나오고,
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
   const start=id=>{for(let t=0;t<5;t++){if(id)CanonLife.setPending(id);begin();try{setAutoPlay(false);}catch{}stopClock?.();if(!p.flags.deathCause&&!finished)break;}};
   const yearAt=a=>{p.age=a;p.job=a<16?(a<6?"어린이":"학생"):"선원";buildYearScenes();return scenes.filter(s=>s&&/^cl_/.test(s.key));};
   out.cast={};
   for(const id of Object.keys(CanonMilestones.MS)){
    const L=CanonMilestones.MS[id],r=[];
    start(id);
    for(let i=0;i<L.length;i++){
     const before=yearAt(L[i].age-1).length;
     const at=yearAt(L[i].age);
     const s=at[0];if(!s){out.err="missing "+id+i+" "+JSON.stringify([p.status,p.job,p.health,p.flags.pendingDeath,p.flags.impelDown,p.story,before]);return out;}
     const rest=s&&CanonMilestones.restore(s.key);
     r.push({before,n:at.length,key:s?.key,title:s?.title,kid:!!s?.kid,choices:s?.choices?.length,restore:rest?.title===s?.title});
     const before2=[p.status,p.job];const want=L[i].canon[4];
     r[i].desc=s.choices[0].desc;s.choices[0].run();
     r[i].saved=p.flags.canonLife.ms?.[i];r[i].to=want||null;r[i].after=[p.status,p.job];r[i].before2=before2;r[i].again=yearAt(L[i].age+1).length;r[i].restoreAfter=CanonMilestones.restore(s.key);
    }
    out.cast[id]={r,summary:CanonMilestones.summary(p),log:(p.history||p.log||[]).length};
   }
   // 다른 길: 코비가 해적선에 남으면 해적이 된다. 어릴 때 이정표는 신분을 바꾸지 않는다. 이미 해적이면 바뀌지 않는다.
   start("koby");p.flags.canonLife.ms={0:"canon"};let s=yearAt(16)[0];s.choices[1].run();out.kobyAlt=p.status;
   start("usopp");p.flags.canonLife.ms={0:"canon"};setCareer("해적","해적");s=yearAt(17)[0];out.usoppHint=s.choices[0].desc;
   start("sabo");s=yearAt(10)[0];s.choices[0].run();out.saboKid=p.status;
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
   if(x.to){const st={pirate:"해적",captain:"해적",navy:"해군",revo:"혁명군"}[x.to],jb={hunter:"현상금 사냥꾼",shipwright:"조선공"}[x.to];
    if(st)assert.equal(x.after[0],st,id+i+" 신분");if(jb)assert.equal(x.after[1],jb,id+i+" 직업");assert.match(x.desc,/ — /,id+" 힌트");}
   else assert.equal(x.after[0],x.before2[0],id+i+" 신분 그대로");
   assert.equal(x.before,0,id+i+" 이전 해");assert.equal(x.n,1,id+i+" 그 해 "+JSON.stringify(x));
   assert.equal(x.key,"cl_"+id+"_"+i);assert.equal(x.choices,2);assert.equal(x.restore,true,id+" restore");
   assert.equal(x.saved,"canon");assert.equal(x.again,0,id+" 다시 안 나옴");assert.equal(x.restoreAfter,null);
  });
  assert.match(c.summary,/원작 이정표 2\/2 \(원작대로 2 · 다른 길 0\)/);
 }
 assert.equal(R.cast.zoro.r[0].kid,true);assert.equal(R.cast.zoro.r[1].kid,false);
 assert.equal(Object.keys(R.cast).length,20);assert.equal(R.kobyAlt,"해적");assert.doesNotMatch(R.usoppHint,/ — /);assert.equal(R.saboKid,"민간인");assert.equal(R.normal,0);assert.equal(R.late,0);
 assert.equal(R.panel,true,"꿈과 평판 표시");
 console.log("OK canon milestones",Object.keys(R.cast).length,"cast");
})().catch(e=>{console.error(e);process.exit(1);});
