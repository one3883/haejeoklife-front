/* node tools/test-canon-races.cjs
 * 원작 인물로 살기의 종족: 푸딩·로키·코니스, 종족에 맞는 타고난 전투력, 전용 어린 시절, 예전 저장 맞추기, 저장 복원. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  const o={combat:[],kids:{},house:{}},start=id=>{clearSave();CanonLife.setPending(id);begin();setAutoPlay(false);stopClock();};
  const range={"고대 거인족":[24,34],거인족:[18,28],어인:[12,22],밍크족:[12,22]};
  for(const c of CanonLife.CAST)for(let i=0;i<8;i++){start(c.id);const [lo,hi]=range[c.race]||[1,10],v=p.combat-(c.combat||0);if(p.race!==c.race||v<lo||v>hi)o.combat.push([c.id,p.race,v]);}
  for(const id of ["pudding","loki","conis"]){
   start(id);o.house[id]=[p.race,p.family,p.birthPlace.name,({"샬롯 패밀리":9000,왕족:25000}[p.family]??p.money)===p.money,!!drawBattleSD(p.name,true)];
   const keys=[],bad=[];
   for(let age=1;age<16;age++){p.age=age;p.health=90;p.flags.pendingDeath=null;scenes=[];buildYearScenes();for(const s of scenes){keys.push(sceneKey(s));if(/undefined|NaN/.test(s.title+s.body))bad.push(s.title);const c=s.choices?.[0];if(c&&/^srace_|^cl_/.test(sceneKey(s)))c.run();}}
   o.kids[id]=[keys.filter(k=>/^srace_/.test(k)).length,keys.filter(k=>/^cl_/.test(k)).length,keys.includes("srace_t_sweet"),keys.length,bad];
   p.age=30;o.kids[id].push(SpecialRaces.offer());
  }
  // 예전 저장(인간 푸딩)
  start("pudding");p.race="인간";p.age=20;scenes=[];buildYearScenes();o.old=p.race;
  saveGame();loadGame();stopClock();o.load=[p.race,p.flags.canonLife.id];
  clearSave();document.getElementById("race").value="인간";begin();stopClock();o.normal=[p.race,p.combat<=10,!!p.flags.canonLife];
  return o;
 });
 assert.deepEqual(r.combat,[]);
 assert.deepEqual(r.house,{pudding:["삼안족","샬롯 패밀리","홀케이크 아일랜드",true,true],loki:["고대 거인족","왕족","엘바프",true,true],conis:["스카이피안","평범한 가정","엔젤 아일랜드",true,true]});
 console.log(JSON.stringify(r.kids));
 assert.ok(r.kids.pudding[0]>=8);assert.equal(r.kids.pudding[2],false);assert.equal(r.kids.loki[0],0);assert.ok(r.kids.loki[1]>=2);assert.equal(r.kids.conis[0],0);
 for(const k of Object.values(r.kids)){assert.deepEqual(k[4],[]);assert.equal(k[5],null);assert.ok(k[3]>=15);}
 assert.equal(r.old,"삼안족");assert.deepEqual(r.load,["삼안족","pudding"]);assert.deepEqual(r.normal,["인간",true,false]);
 assert.deepEqual(errs,[]);await b.close();console.log("canon races OK");
})().catch(e=>{console.error(e);process.exit(1);});
