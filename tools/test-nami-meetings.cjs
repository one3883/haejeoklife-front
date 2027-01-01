"use strict";
// 나미 루트: 전용 사건이 만남보다 먼저, 나미가 있는 섬에 닿은 해에 바로 만남, 쫓는 동안 배편은 해마다.
const assert=require("node:assert/strict"),path=require("node:path");let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP");process.exit(0);}
(async()=>{const b=await chromium.launch(),g=await(await b.newContext({viewport:{width:390,height:844}})).newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const setup=()=>g.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};
  window.go=name=>{const d=travelPlaces().find(x=>x.name===name);p.place=d;p.sea=d.sea;};
  window.life=(over={})=>{do{begin();try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();}while(p.flags.pendingDeath||p.status==="천룡인"||/노예/.test(p.job||"")||["고대 거인족","루나리아족"].includes(p.race)||p.story);
   Object.assign(p,{age:25,status:"민간인",job:"어부",health:90,money:9e6,spouseId:null,sideDream:null,dream:{id:"romance",status:"진행"}});p.saga&&(p.saga.loverId=null);
   Object.assign(p.flags,{romanceInterest:"nami",romanceTravelPending:false,romanceIntroPending:false,canonNewsPending:{}});
   let past=true;for(const e of CANON_EVENTS){if(past)p.canonSeen[e.id]??=20;else delete p.canonSeen[e.id];if(e.id==="crocodile")past=false;}Object.assign(p,over);};
  window.meet=(x={})=>{const s=NpcDialogue.encounterFor("nami");if(!NamiRoute.npc()){const n=NpcDialogue&&{id:"npc_nami",name:"나미",canonId:"nami",dialogueProfile:"nami",dialogueCanonical:true,alive:true,role:"지인",gender:"여성",race:"인간",age:20,rel:60,home:p.place.name,log:[],story:[],dialogue:{}};p.npcs.push(n);}Object.assign(NamiRoute.npc().dialogue,{visits:3,trust:70,lastVisitAge:p.age-1},x);return s;};
  window.nami=()=>scenes.map(s=>s&&String(sceneKey(s))).filter(k=>/^dialogue_nami_/.test(k));});
 await setup();
 const r=await g.evaluate(()=>{const o={};
  // 1) 전용 사건 먼저, 다음 해는 만남. 한 해에 하나만 잡힌다
  life();go("로그타운");meet();o.seq=[];for(let i=0;i<8;i++){p.health=90;go("로그타운");scenes=[];sceneIndex=0;const e=NpcDialogue.encounter();const par=NpcDialogue.parallelEncounters().filter(s=>/nami/.test(s.key)).length;o.seq.push([e?.key,par]);e.choices.at(-1).run();if(/meeting/.test(e.key))NamiRoute.npc().dialogue.lastVisitAge=p.age;p.age++;}
  // 2) 같은 상태면 같은 사건(난수 없음)
  life();go("로그타운");meet();o.same=new Set(Array.from({length:12},()=>NpcDialogue.encounterFor("nami").key)).size;
  // 3) 곁꿈: 사건 뒤에는 만남이 먼저다
  life({dream:{id:"pirate_king",status:"진행"},sideDream:{id:"romance",since:10,status:"진행"}});go("로그타운");meet({lastVisitAge:18,namiLastEvent:19,namiEvents:{storm:19}});p.flags.romanceInterest="nami";o.side=NpcDialogue.encounterFor("nami")?.key;
  // 4) 도착한 해에 바로 만남. 다른 상대를 쫓거나 나미가 없는 섬이면 끼어들지 않는다
  const land=(to,f)=>{life();go("고사 마을");f?.();scenes=[{key:"x",title:"x",choices:[]}];sceneIndex=0;arrive(travelPlaces().find(x=>x.name===to));return nami();};
  o.arrive=land("로그타운");o.arriveKnown=land("로그타운",()=>meet());o.other=land("로그타운",()=>p.flags.romanceInterest="zoro");o.empty=land("쉘즈 타운");
  // 5) 배편: 나미를 쫓는 동안만 해마다
  const cd=()=>progressionCooldown({key:"island_move_offer"});life();go("고사 마을");o.cd=[cd()];p.flags.romanceInterest="zoro";o.cd.push(cd());p.flags.romanceInterest="nami";go("로그타운");o.cd.push(cd());
  go("고사 마을");yearTune=14;o.cd.push(cd());life();go("로그타운");meet();scenes=[];o.old=[NpcDialogue.encounterFor("nami")?.key,NpcDialogue.parallelEncounters().filter(s=>/nami/.test(s.key)).length];yearTune=YEAR_TUNE;
  o.years=0;for(let i=0;i<12;i++){life();go("고사 마을");p.seenScenes={island_move_offer:24};p.flags.islandOfferAge=24;buildResumableYear();if(scenes.some(s=>s?.key==="island_move_offer"))o.years++;}
  return o;});
 console.log(JSON.stringify(r));
 r.seq.forEach(([k,par],i)=>{assert.equal(par,0);assert.equal(/meeting/.test(k),i%2===1,"사건과 만남이 번갈아 "+k);});
 assert.equal(new Set(r.seq.filter((_,i)=>i%2===0).map(x=>x[0])).size,4,"처음 보는 사건부터");
 assert.equal(r.same,1);assert.equal(r.side,"dialogue_nami_meeting");
 assert.deepEqual(r.arrive,["dialogue_nami_meeting"]);assert.equal(r.arriveKnown.length,1);assert.ok(!/meeting/.test(r.arriveKnown[0]));assert.deepEqual([r.other,r.empty],[[],[]]);
 assert.deepEqual(r.cd,[1,2,2,2]);assert.deepEqual(r.old,["dialogue_nami_meeting",1],"예전에 저장된 해는 예전 규칙");assert.equal(r.years,12,"지난해에 배편이 나왔어도 올해 또 나옴");
 // 6) 저장 복원: 해 처음에 잡힌 사건, 도착해서 끼어든 만남
 for(const kind of ["event","arrival"]){
  const a=await g.evaluate(kind=>{for(let i=0;i<30;i++){life();if(kind==="event"){go("로그타운");meet();buildResumableYear();}
    else{go("고사 마을");buildResumableYear();sceneIndex=scenes.findIndex(s=>s?.key==="island_move_offer");if(sceneIndex<0)continue;showScene();const t=[...document.querySelectorAll("#choices button")].find(x=>/으로 떠난다/.test(x.textContent)&&!x.disabled);t.click();}
    const n=scenes.findIndex((s,j)=>/^dialogue_nami_/.test(s?.key||"")&&j>=sceneIndex);if(n<0)continue;sceneIndex=n;showScene();if(scenes[sceneIndex]?.key!==undefined&&/^dialogue_nami_/.test(scenes[sceneIndex].key)){saveGame(false);return {key:scenes[sceneIndex].key,title:scenes[sceneIndex].title,place:p.place.name,n:nami().length};}}return null;},kind);
  assert.ok(a,kind+" 장면을 만들지 못함");await g.reload();await setup();
  const z=await g.evaluate(()=>{loadGame();stopClock?.();return {key:scenes[sceneIndex]?.key,title:scenes[sceneIndex]?.title,place:p.place.name,n:nami().length};});assert.deepEqual(z,a,kind);console.log("복원",kind,a.key);}
 assert.deepEqual(errs,[]);await b.close();console.log("PASS nami meetings");})().catch(e=>{console.error(e);process.exit(1);});
