/* node tools/test-child-danger.cjs — 자녀 납치 사건: 이름난 사람의 아이는 덜 노려지고, 옛 저장의 올해는 예전 규칙을 따른다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));await g.route(/^https?:/,r=>r.abort());
 await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  window.confirm=()=>true;window.alert=()=>{};
  const setup=o=>{do{begin();}while(p.race!=="인간"||p.status==="천룡인"||p.job==="노예");setAutoPlay(false);stopClock?.();
   Object.assign(p,{age:40,health:95,combat:70,status:"해적",job:"해적",crew:"새벽 해적단",bounty:0,bountyIssued:true,npcs:[],spouseId:null,seenScenes:{}},o);delete p.flags.pendingDeath; // 거인족 아이는 10살이어도 사람 나이로 3살이라 대상이 아니다
   for(let i=0;i<4;i++)makeNpcKid(i);return p;};
  const makeNpcKid=i=>{const n=makeNpc({name:["하루","미오","단","세라"][i],role:"자녀",age:10,rel:60});if(!p.npcs.includes(n))p.npcs.push(n);n.alive=true;};
  const open=(o,tune=YEAR_TUNE)=>{setup(o);yearTune=tune;let n=0;for(let i=0;i<2000;i++)if(childDangerOpen())n++;yearTune=YEAR_TUNE;return n/2000;};
  const out={rate:{},gap:{},text:{}};
  out.rate.none=open({});out.rate.mid=open({bounty:5e8});out.rate.big=open({bounty:2e9});out.rate.old=open({bounty:2e9},8);
  out.rate.hidden=open({bounty:2e9,bountyIssued:false});out.rate.admiral=open({status:"해군",job:"해군",rankTitle:"대장"});out.rate.revo=open({status:"혁명군",job:"혁명군",bounty:2e9});
  const seen={fam_danger_x:36};out.gap.low=open({seenScenes:seen});out.gap.low5=open({age:41,seenScenes:seen});out.gap.big=open({age:47,bounty:2e9,seenScenes:seen});out.gap.big12=open({age:48,bounty:2e9,seenScenes:seen});
  const scene=(o,tune=YEAR_TUNE)=>{setup(o);yearTune=tune;const s=childDangerScene(p.npcs.find(n=>n.role==="자녀"));yearTune=YEAR_TUNE;return s;};
  out.text.none=scene({}).body;out.text.mid=scene({bounty:5e8}).body;out.text.old=scene({bounty:2e9},8).body;
  const s=scene({bounty:2e9});out.text.big=s.title+"|"+s.body;out.text.adm=scene({status:"해군",job:"해군",rankTitle:"대장"}).body;
  out.runs=[0,1,2].map(i=>{const x=scene({bounty:2e9}),kid=p.npcs.find(n=>n.role==="자녀"),rel=kid.rel;setTacOn?.(false);x.choices[i].run();return kid.alive&&kid.rel>rel&&!p.flags.pendingDeath;});
  // 저장했다가 다시 열어도 같은 장면
  setup({bounty:2e9});const kid=p.npcs.find(n=>n.role==="자녀");let hit=null;
  for(let i=0;i<800&&!hit;i++){p.seenScenes={};buildResumableYear();const k=scenes.findIndex(x=>x?.key?.startsWith("fam_danger_"));if(k>=0)hit=scenes[k].title;}
  out.hit=hit;return out;});
 console.log(JSON.stringify(r,null,1));
 assert.equal(r.rate.none,1);assert(Math.abs(r.rate.mid-.5)<.06);assert(Math.abs(r.rate.big-.2)<.05);assert.equal(r.rate.old,1);
 assert.equal(r.rate.hidden,1);assert(r.rate.admiral<.3);assert.equal(r.rate.revo,1);
 assert.equal(r.gap.low,0);assert.equal(r.gap.low5,1);assert.equal(r.gap.big,0);assert(r.gap.big12>.1);
 assert.match(r.text.none,/원한을 품은 해적단이/);assert.match(r.text.mid,/정면으로는 이길 수 없는/);assert.match(r.text.old,/원한을 품은 해적단이/);
 assert.match(r.text.big,/돌려주러 온/);assert.match(r.text.big,/20억/);assert.match(r.text.adm,/해군 대장/);assert.deepEqual(r.runs,[true,true,true]);
 assert(r.hit&&/돌려주러 온/.test(r.hit),"한 해 안에 나오지 않음");assert.deepEqual(errs,[]);
 await b.close();console.log("PASS child danger");
})().catch(e=>{console.error(e);process.exit(1);});
