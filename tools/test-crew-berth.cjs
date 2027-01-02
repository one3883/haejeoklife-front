/* node tools/test-crew-berth.cjs
 * 배가 가득 찼을 때 동료를 내보내면 자리가 비고 새 동료를 영입할 수 있다. 고용 선원 내려보내기, 숨진 동료의 자리, 두 번 빼지 않기. SHOT=폴더 */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage({viewport:{width:390,height:844}}),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  const o={},CM=CompanionManagement;
  const start=()=>{clearSave();do{begin();}while(p.status==="천룡인"||/노예/.test(p.job||""));setAutoPlay(false);stopClock();Object.assign(p,{age:30,status:"해적",job:"해적",health:100,money:5e7,npcs:[],rankTitle:"선장"});p.flags.pendingDeath=null;p.flags.crewCompanions=[];p.crew=p.name+" 해적단";p.flags.ownCrew=true;p.dream=null;p.vessel=makeVessel("캐러벨","테스트호");p.ship="테스트호";p.vessel.crew=5;};
  const mate=()=>makeNpc({role:"동료",age:25,aff:"해적",job:"해적",power:30,rel:60});
  const press=(name,text)=>{CM.open();const c=[...document.querySelectorAll(".cm-card,.cm-sailors")].find(x=>x.textContent.includes(name));const x=[...(c?.querySelectorAll("button")||[])].find(x=>x.textContent.includes(text));const hit=!!x&&!x.disabled;if(hit){x.click();document.querySelector("#gameDialogOverlay button:last-of-type")?.click();}CM.close();return hit;};
  const crew=()=>[p.vessel.crew,CM.canRecruit(),canHireSailors()];
  // 배에 따로 세지 않은 동료 + 선원으로 꽉 찬 배
  start();let n=mate();p.vessel.crew=p.vessel.cap;o.cap=p.vessel.cap;o.full=crew();o.pressed=press(n.name,"동료 관계 해제");o.after=crew();const m=mate();registerCompanionNpc(m,"t");o.joined=[p.flags.crewCompanions.includes(m.id),p.vessel.crew];
  // 센 동료 · 떨어져 있던 동료 · 다시 태우면 그대로
  start();n=mate();registerCompanionNpc(n,"t");p.vessel.crew=p.vessel.cap;press(n.name,"동료 관계 해제");o.counted=crew();
  start();n=mate();registerCompanionNpc(n,"t");n.mapFollow=false;n.home="먼 섬";p.vessel.crew=p.vessel.cap;press(n.name,"동료 관계 해제");o.away=crew();
  // 자리가 남은 배에서는 세지 않은 동료가 나가도 선원이 줄지 않는다
  start();n=mate();press(n.name,"동료 관계 해제");o.room=p.vessel.crew;
  // 숨진 동료의 자리는 한 번만 빈다
  start();n=mate();registerCompanionNpc(n,"t");p.vessel.crew=p.vessel.cap;npcDie(n,"병",false);buildExtraScenes();buildExtraScenes();o.dead=p.vessel.crew;
  // 고용 선원 내려보내기
  start();p.vessel.crew=p.vessel.cap;openRelations();render();o.box=document.getElementById("companionManagementBox").textContent;document.getElementById("relationsOverlay").remove();o.sail=press("고용 선원","내려보내기");o.sailed=crew();p.vessel.crew=0;o.none=press("고용 선원","내려보내기");
  start();for(let i=0;i<2;i++)registerCompanionNpc(mate(),"t");p.vessel.crew=2;o.onlyMates=press("고용 선원","내려보내기");
  start();p.vessel.crew=p.vessel.cap;mate();render();CM.open();return o;
 });
 if(process.env.SHOT)await g.screenshot({path:path.join(process.env.SHOT,"crew-berth.png")});
 await b.close();if(process.env.DUMP)console.log(JSON.stringify(r));const C=r.cap;
 assert.deepEqual(r.full,[C,false,false]);assert.equal(r.pressed,true);assert.deepEqual(r.after,[C-1,true,true],"내보내면 자리가 남");assert.deepEqual(r.joined,[true,C]);
 assert.deepEqual(r.counted,[C-1,true,true]);assert.deepEqual(r.away,[C-1,true,true]);assert.equal(r.room,5);assert.equal(r.dead,C-1);
 assert.match(r.box,/선원을 내려보내/);assert.equal(r.sail,true);assert.deepEqual(r.sailed,[C-1,true,true]);assert.equal(r.none,false);assert.equal(r.onlyMates,false);
 assert.deepEqual(errs,[]);console.log("crew berth OK");
})().catch(e=>{console.error(e);process.exit(1);});
