/* node tools/test-coming-of-age.cjs
 * "어른이 되기 전"(coming-of-age.js): 선택지가 3~4개로 줄고, 잠긴 길이 없고, 어린 시절·수치에 따라 달라지는지,
 * 꿈과 가업이 빠지지 않는지, 고른 직업이 맞는지, 예전 저장의 선택지가 복원되는지 실제 index.html에서 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const o={show:{},bad:[]};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   const el=id=>document.getElementById(id);
   const start=(fam="가난한 가정",race="인간")=>{el("race").value=race;el("family").value=fam;updatePlaceOptions();for(let i=0;i<40;i++){begin();stopClock?.();if(!p.flags.deathCause&&p.status==="민간인"&&p.family===fam)break;}
    p.age=15;p.health=80;p.knowledge=20;p.combat=10;p.money=3000;K_().dream=null;K_().gang=null;K_().rep=0;for(const k of Object.keys(K_().skills))K_().skills[k]=0;for(const k of ["contactNavy","hunterContact","pirateContact","navyPraise","navyBlood","seaDream","familyTrade"])delete p.flags[k];};
   const see=(name,fam,set)=>{start(fam);set?.();const s=comingOfAge();o.show[name]=s.choices.map(c=>c.title);
    if(s.choices.some(c=>lockReason(c)))o.bad.push(name+" 잠김");return s;};
   see("아무것도 없음");
   see("요리",null||"가난한 가정",()=>{K_().skills.요리=40;});
   const cook=comingOfAge().choices.find(c=>c._path==="job");o.cookDesc=cook.desc;cook.run();o.cook=p.job;
   see("힘센 아이","가난한 가정",()=>{p.combat=40;K_().skills.무투술=30;});
   see("꼬마 해적단","가난한 가정",()=>{K_().gang="꼬마 해적단";});
   see("항해","가난한 가정",()=>{K_().skills.항해술=40;});
   see("똑똑한 부잣집","넉넉한 가정",()=>{p.knowledge=70;p.parentProfile={occupation:"의사",rank:"",wealth:"넉넉"};});
   see("해군의 꿈","가난한 가정",()=>{K_().dream="해군";p.combat=30;});
   const short=see("모자란 꿈","농가",()=>{K_().dream="검사";});o.short=/솜씨가 모자랍니다/.test(short.body);
   see("다 되는 아이","상인 가문",()=>{p.knowledge=80;p.combat=60;p.money=1e6;K_().dream="요리사";for(const k of Object.keys(K_().skills))K_().skills[k]=60;K_().gang="꼬마 해적단";Object.assign(p.flags,{contactNavy:true,hunterContact:true,seaDream:true});});
   see("인연","가난한 가정",()=>{Object.assign(p.flags,{contactNavy:true,hunterContact:true});p.combat=40;});
   // 예전 저장: 전체 목록의 제목으로도 복원된다
   start("농가");const x=comingOfAge(),titles=x._allChoices.map(c=>c.title);const r=resumeSceneFromDescriptor(x,{title:x.title,body:x.body,choices:titles});o.old=[titles.length>4,r?.choices.length===titles.length];
   // 무작위 수치 300명: 개수·잠김·중복
   const count={};let first=0;
   for(let i=0;i<300;i++){
    if(i%15===0)start(["농가","평범한 가정","넉넉한 가정","고아원","해군 가족","해적 가족"][i/15%6]);
    p.health=30+Math.random()*70;p.knowledge=Math.random()*80;p.combat=Math.random()*50;K_().dream=[null,...Object.keys(KID_DREAMS)][i%11];K_().gang=[null,"꼬마 해적단","꼬마 해군대","꼬마 탐험대"][i%4];
    for(const k of Object.keys(K_().skills))K_().skills[k]=Math.random()<.6?0:Math.random()*60;p.flags.contactNavy=Math.random()<.2;p.flags.hunterContact=Math.random()<.2;p.flags.seaDream=Math.random()<.2;
    const s=comingOfAge(),c=s.choices,n=c.length;count[n]=(count[n]||0)+1;
    if(c.some(q=>lockReason(q))||new Set(c.map(q=>q.title)).size!==n)o.bad.push("무작위 "+i);
    for(const q of s._allChoices)if((q._trade||/어릴 적 꿈을 따르는 길/.test(q.desc))&&!lockReason(q)&&!c.some(w=>w.title===q.title))o.bad.push("빠짐 "+q.title);
    if(JSON.stringify(comingOfAge().choices.map(q=>q.title))!==JSON.stringify(c.map(q=>q.title)))o.bad.push("흔들림 "+i);
   }
   o.count=count;
   start("가난한 가정");p.health=20;p.knowledge=5;o.weak=comingOfAge().choices.length;
  }catch(e){o.fatal=e.stack;}
  return o;
 }).catch(e=>({fatal:String(e)}));
 await browser.close();
 if(process.argv.includes("--dump"))console.log(JSON.stringify(R,null,1));
 assert.ok(!R.fatal,R.fatal);assert.deepEqual(errors,[]);assert.deepEqual(R.bad,[]);
 for(const [k,v] of Object.entries(R.show))assert.ok(v.length>=3&&v.length<=4,k+" "+v.length);
 const S=R.show;
 assert.equal(S["요리"][0],"기술을 배우며 취업을 준비한다");assert.equal(R.cook,"요리사");assert.match(R.cookDesc,/요리사.*요리 솜씨/);
 assert.equal(S["힘센 아이"][0],"해군 학교에 지원한다");assert.equal(S["꼬마 해적단"][0],"해적단에 들어간다");assert.equal(S["항해"][0],"배를 타고 바다로 나간다");
 assert.ok(S["똑똑한 부잣집"].includes("집안의 진료소를 잇는다")&&S["똑똑한 부잣집"].includes("먼 나라로 유학을 떠난다"));
 assert.equal(S["해군의 꿈"][0],"어릴 적 꿈대로 해군 학교에 간다");assert.ok(!S["해군의 꿈"].includes("해군 학교에 지원한다"));
 assert.equal(R.short,true);assert.deepEqual(S["다 되는 아이"].slice(0,3),["식당의 주방에 들어간다","가문의 장사를 잇는다","추천서를 들고 해군에 입대한다"]);
 assert.deepEqual(R.old,[true,true]);assert.ok(Object.keys(R.count).every(n=>n>=2&&n<=4),JSON.stringify(R.count));assert.ok(R.weak>=2);
 console.log("PASS coming of age",JSON.stringify(R.count));
})().catch(e=>{console.error(e.message||e);process.exit(1);});
