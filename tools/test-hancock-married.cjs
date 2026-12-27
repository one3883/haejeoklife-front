/* node tools/test-hancock-married.cjs
 * 핸콕과 결혼한 뒤에는 대화·선택지·기억·장면에서 루피 이야기가 나오지 않는다(결혼 전에는 그대로, 예전 저장도 정리). */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  window.confirm=()=>true;Math.random=()=>.99;
  const real=seenCanon;seenCanon=id=>["sabaody","luffy_departure","shanks_foosha"].includes(id)||real(id);canonNewsApplied=id=>id==="sabaody";luffyBondWorld=()=>true;canonYear=()=>1524;
  const LUFFY=/루피|밀짚/,OLD="루피를 향한 핸콕의 마음을 존중하며 스스로 결정할 시간을 줌";
  // 한 관계에서 열리는 모든 대화 메뉴를 한 단계씩 눌러 보며 나온 글을 모은다.
  const visit=(role,trust)=>{
   const text=[];
   const setup=()=>{do{begin();}while(p.status==="천룡인"||/노예/.test(p.job||""));setAutoPlay(false);stopClock?.();
    const isle=travelPlaces().find(x=>x.name==="아마존 릴리");Object.assign(p,{age:35,gender:"남성",health:90,money:5e7,status:"해적",job:"해적",place:isle,sea:isle.sea});p.npcs=[];p.spouseId=null;p.partner=null;delete p.flags.pendingDeath;
    const n=makeNpc({name:"보아 핸콕",gender:"여성",role:"지인",age:31,aff:"해적",rel:95,beautySkip:true});n.dialogueProfile="hancock";n.dialogueCanonical=true;n.home="아마존 릴리";
    n.dialogue={visits:5,trust,stages:["border","escort","confidence","respect"],usedAt:{},history:[],conflicts:0,datingAge:25,travel:"stay",lastVisitAge:30,firstVisitAge:24};
    n.mem=[{a:28,t:OLD,tag:"dialogue:hancock_respect",w:3}];n.story=["28세 무렵 · "+OLD];
    n.role=role;if(role==="배우자"){p.spouseId=n.id;p.partner=n.name;p.flags.marriedAge=25;}if(role==="연인")(p.saga||={}).loverId=n.id;
    if(role==="지인"){p.dream={id:"romance",status:"진행"};p.flags.romanceInterest="hancock";} // 결혼 전 만남은 확률이라 연모 중으로 두어 꼭 열리게 한다
    normalize();render();
    return n;};
   const start=()=>{const n=setup(),s=NpcDialogue.encounterFor("hancock");if(!s)return null;scenes=[s];sceneIndex=0;showScene();
    const c=NpcDialogue.offer(s,()=>{}).find(c=>/대화한다/.test(c.title));if(!c?.dialogue)return null;c.dialogue();return n;};
   const buttons=()=>[...document.querySelectorAll("#choices button")].filter(x=>!x.disabled);
   const grab=()=>text.push(...document.getElementById("scene").innerText.split("\n"),...buttons().map(x=>x.textContent));
   let n=start();if(!n)return {fail:true};grab();const first=buttons().length;let clicks=0;
   for(let i=0;i<first;i++){n=start();let b=buttons()[i];if(!b||/작별/.test(b.textContent))continue;b.click();clicks++;grab();const sub=buttons().length;
    for(let j=0;j<sub;j++){n=start();buttons()[i]?.click();b=buttons()[j];if(!b||/작별/.test(b.textContent))continue;b.click();clicks++;grab();}}
   n=setup();text.push(...n.mem.map(m=>m.t),...n.story);
   return {hits:[...new Set(text.filter(t=>LUFFY.test(t)))],clicks,mem:n.mem[0].t};
  };
  const o={wife:visit("배우자",95),wifeLow:visit("배우자",50),guest:visit("지인",60)};
  return o;
 });
 await b.close();
 for(const k of ["wife","wifeLow"]){assert(!r[k].fail,k+" 대화가 열리지 않음");assert(r[k].clicks>=10,k+" 누른 선택지 "+r[k].clicks);assert.deepEqual(r[k].hits,[],k);assert.match(r[k].mem,/기다려 줌/);}
 assert(!r.guest.fail);assert(r.guest.hits.some(t=>/밀짚모자를 향한 마음을 존중한다/.test(t)),"결혼 전 이야기는 그대로");assert.match(r.guest.mem,/루피/);
 assert.deepEqual(errs,[]);
 console.log("PASS: 핸콕과 결혼한 뒤 루피 이야기 없음 — 누른 선택지 "+(r.wife.clicks+r.wifeLow.clicks)+"개");
})().catch(e=>{console.error(e);process.exit(1);});
