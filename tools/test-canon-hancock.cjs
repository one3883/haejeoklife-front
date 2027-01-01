/* node tools/test-canon-hancock.cjs
 * 보아 핸콕으로 살기: 아마존 릴리 출생·두 여동생, 성지에 붙잡힌 기간과 귀환, 섬에 어울리지 않는 사건·자기 자신의 등장 막기, 해적단 이름, 저장·불러오기. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));await g.waitForFunction(()=>window.HancockLife&&window.CanonMilestones);
 const start=()=>g.evaluate(()=>{clearSave();CanonLife.setPending("hancock");begin();setAutoPlay(false);stopClock();});
 // 실제 진행 단추로 until까지 산다. 이정표는 pick번째를 고르고, 이정표 화면마다 저장이 그대로 돌아오는지 본다.
 const live=async(pick,until)=>{
  const out={ms:[],held:[],men:[],restored:[]};
  for(;;){
   const r=await g.evaluate(([pick,until])=>{
    const o={held:[],men:[]};deathRisk=()=>0; // 어릴 때 병으로 죽는 드문 경우는 빼고 본다
    for(let i=0;i<400;i++){
     if(finished||p.age>=until)return {...o,done:true,age:p.age,dead:finished};
     document.querySelector(".setupWarnOv button")?.click();
     p.health=Math.max(p.health,80);
     const s=scenes[sceneIndex],k=s?String(sceneKey(s)):"";
     if(s&&p.flags.cl_hancockHeld&&!/^(cl_|canon_|year_minimum_event)/.test(k))o.held.push(k);
     if(s&&HancockLife.child(p)&&p.age>5&&/소년|할아버지|오빠|아버지/.test(s.body||"")&&!/^canon_|^world_|^cl_/.test(k)&&/^kid_|^pk_|^callback_/.test(k))o.men.push(k);
     if(awaiting&&k.startsWith("cl_")&&window.__k!==k){window.__k=k;saveGame();return {...o,key:k,title:s.title};}
     const bs=[...document.querySelectorAll("#choices button")].filter(x=>!x.disabled);
     if(awaiting&&bs.length)bs[k.startsWith("cl_")?pick:i%bs.length].click();else continueLife();
    }
    return {...o,stuck:String(scenes[sceneIndex]?.title)+p.age};
   },[pick,until]);
   out.held.push(...r.held);out.men.push(...r.men);assert.ok(!r.stuck,"멈춤 "+r.stuck);if(r.done){out.age=r.age;assert.ok(!r.dead);break;}
   out.ms.push(r.key);
   await g.reload();await g.waitForFunction(()=>window.HancockLife&&window.CanonMilestones);
   const back=await g.evaluate(k=>{loadGame();stopClock();setAutoPlay(false);window.__k=k;const s=scenes[sceneIndex];return [s?.key,s?.title,HancockLife.is(p)];},r.key);
   assert.deepEqual(back,[r.key,r.title,true]);
  }
  return out;
 };
 await start();
 const birth=await g.evaluate(()=>[p.name,p.place.name,p.birthPlace.name,p.gender,p.parents,p.npcs.map(n=>n.title+n.gender).join()]);
 assert.deepEqual(birth,["보아 핸콕","아마존 릴리","아마존 릴리","여성","보호자와 함께","보호자여성"]);
 const canon=await live(0,13); // 14세부터는 섬을 떠날 수도 있다
 assert.deepEqual(canon.ms,[0,1,2,3].map(i=>"cl_hancock_"+i));assert.deepEqual(canon.held,[]);assert.deepEqual(canon.men,[]);
 const st=await g.evaluate(()=>({place:p.place.name,fruit:p.fruit,held:!!p.flags.cl_hancockHeld,mark:p.flags.slaveMark,sis:p.npcs.filter(n=>n.canonId).map(n=>[n.name,p.age-n.age]),
  peers:p.npcs.filter(n=>/친구|라이벌/.test(n.role)).every(n=>n.gender==="여성")}));
 assert.deepEqual(st,{place:"아마존 릴리",fruit:"매료매료 열매",held:false,mark:true,sis:[["보아 썬더소니아",1],["보아 마리골드",3]],peers:true});
 assert.deepEqual((await live(0,15)).ms,["cl_hancock_4"]);
 const adult=await g.evaluate(()=>{
  const o={};p.age=18;p.job="무직";p.status="민간인";const s=CanonMilestones.build(p,5);s.choices[0].run();
  o.crew=[p.crew,p.status,p.rankTitle];p.age=30;
  o.self=[CanonSD.canEncounter(p,"보아 핸콕"),RomanceRoute.introScene?.()?.choices?.some(c=>/핸콕/.test(c.title))||false];
  o.expo=JSON.stringify(expoMeetScene().choices.map(c=>c.title+c.desc)).includes("핸콕");
  p.place=places.find(x=>x.name==="아마존 릴리");for(let i=0;i<4;i++){p.age=30+i;buildYearScenes();o.home=(o.home||"")+scenes.map(x=>x?.key).join()+",";}
  p.canonSeen.ace_exec=30;delete p.canonSeen.marineford;o.war=JSON.stringify(scenes.map(x=>x?.key)).includes("intervention_amazon");
  return o;});
 assert.deepEqual(adult.crew,["쿠자 해적단","해적","선장"]);assert.deepEqual(adult.self,[false,false]);assert.equal(adult.expo,false);
 assert.match(adult.home,/amazon_self/);assert.doesNotMatch(adult.home,/amazon_(lover|spouse)|impact_|dialogue_hancock/);assert.equal(adult.war,false);
 const news=await g.evaluate(()=>{const ev=CANON_EVENTS.find(e=>e.id==="tiger"),a=canonNewsText(ev).body;p.flags.cl_hancockHeld=true;const b=canonNewsText(ev).body;delete p.flags.cl_hancockHeld;return [/두 동생의 사슬/.test(a),/두 동생의 사슬/.test(b)];});
 assert.deepEqual(news,[false,true]);
 // 다른 길: 붙잡히지 않는다
 await start();const alt=await live(1,13);assert.deepEqual(alt.ms,["cl_hancock_0"]);assert.deepEqual(alt.men,[]);
 assert.deepEqual(await g.evaluate(()=>[p.place.name,!!p.flags.slaveMark]),["아마존 릴리",false]);
 // 어린 시절에는 일반 사건으로 먼저 열매를 먹거나 붙잡히지 않는다
 assert.deepEqual(await g.evaluate(()=>{p.age=8;const f=t=>HancockLife.allowed(p,{title:t,body:""}),a=[f("악마의 열매를 발견하다"),f("노예 수송선에서 벌어진 소동"),f("천룡인의 사냥감이 되다")];p.age=20;return [...a,f("악마의 열매를 발견하다"),f("노예 수송선에서 벌어진 소동")];}),[false,false,false,true,true]);
 // 다른 인생은 그대로
 const other=await g.evaluate(()=>{clearSave();CanonLife.setPending("zoro");begin();setAutoPlay(false);stopClock();return [HancockLife.is(p),HancockLife.allowed(p,{key:"kid_t_love",title:"",body:"소년"}),expoMeetScene().choices.length];});
 assert.deepEqual(other.slice(0,2),[false,true]);
 await b.close();assert.deepEqual(errs,[]);console.log("PASS: 보아 핸콕으로 살기 — 출생·동생·붙잡힌 기간·귀환·여제·저장 복원·자기 자신 제외");
})().catch(e=>{console.error(e);process.exit(1);});
