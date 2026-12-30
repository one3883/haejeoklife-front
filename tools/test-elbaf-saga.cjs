/* node tools/test-elbaf-saga.cjs
 * 엘바프 연속 이야기(elbaf-saga.js): 글과 선택의 대가, 신분별 선택지·결과, 나이·장소·신분 조건, 단계 순서, 결말, 다시 데리러 오는 배, 편지, 저장 복원, 예전 저장. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const errs=[],g=await b.newPage();g.on("dialog",d=>d.accept().catch(()=>{}));g.on("pageerror",e=>errs.push(e.message));g.on("console",m=>{if(m.type()==="warning"&&/Elbaf/.test(m.text()))errs.push(m.text());});
 await g.addInitScript(()=>{window.life=(over={},place="엘바프")=>{do{begin();try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();}while(p.status==="천룡인"||/노예/.test(p.job||"")||["고대 거인족","루나리아족"].includes(p.race)||p.story||p.flags.pendingDeath||p.family==="왕족");
   Object.assign(p,{age:25,health:90,happiness:60,relationship:40,reputation:30,knowledge:40,combat:60,money:5e6,race:"인간",status:"민간인",job:"모험가"},over);p.place={...places.find(x=>x.name===place)};if(p.worldMap)p.worldMap.voyage=null;p.seenScenes={};p.recentChoices=[];};
  window.keysNow=()=>scenes.map(s=>String(sceneKey(s)));window.JOB={해적:"해적",해군:"해군",혁명군:"혁명군",민간인:"모험가"};});
 await g.route(/^https?:/,r=>r.abort());const URL="file://"+path.resolve(__dirname,"../index.html");await g.goto(URL);await g.waitForFunction(()=>window.ElbafSaga);
 // 1) 글·대가·우위 선택지
 const t=await g.evaluate(()=>{
  const bad=[],E=ElbafSaga,NUM=["h","hp","k","rel","r","c","m","g"];let keep=0,n=0;
  const body=(id,s)=>{if(s.length<100||s.length>200||!/니다\.$/.test(s))bad.push(id+" 본문 "+s.length);if(/[가-힣]\((?:를|가|와|는|으)\)/.test(s))bad.push(id+" 조사");};
  const title=s=>{if(s.length<4||s.length>14||/[.!?]/.test(s))bad.push("제목 "+s);};
  const val=(e,G,risk)=>{const y=e.by?.[G]||{},q=e.fight?e.fight.win:{};const w=e.fight?.55:1;return [...NUM.map(k=>(e[k]||0)+(y[k]||0)+(q[k]||0)*w-(e.fight&&k==="h"?8:0)+(risk?risk.chance*(risk.e[k]||0):0)),...["요리","제작","항해술","장사"].map(k=>e.s?.[k]||0)];};
  for(const e of E.EV){title(e.title);
   for(const race of ["인간","거인족"])for(const fate of ["free","guard","trial"])for(const night of ["win","lose","hide"])for(const heard of [true,false]){life({race});p.flags.elbafSaga={step:1,fate,night,heard};body(e.id,e.body(p));}
   for(const G of ["해적","해군","혁명군","민간"]){const ch=e.by?[...e.choices,e.by[G]]:e.choices,v=ch.map(([tt,d,f,risk])=>{n++;const w=f.fight?.win||{};if(f.f||f.mem||f.set)keep++;
     if(tt.length<4||tt.length>16||!/다$/.test(tt))bad.push(tt);if(d.length>25||/\d/.test(d))bad.push(d);
     for(const l of [f.log||w.log,risk?.e.log].filter(Boolean))if(l.length>40||/다$/.test(l))bad.push(l);if(!f.log&&!w.log)bad.push("기록 "+tt);if((f.mem||"").length>20)bad.push(f.mem);
     const x=val(f,G,risk);if(!risk&&!f.fight&&!x.some(q=>q<0))bad.push("대가 없음 "+G+tt);return x;});
    v.forEach((x,i)=>v.forEach((y,j)=>{if(i!==j&&x.every((q,z)=>q>=y[z]))bad.push(e.id+G+" 우위 "+ch[i][0]+" > "+ch[j][0]);}));}}
  for(const [a,c] of E.CALL){title(a);body("call",c);}
  for(const kids of Object.keys(E.KIDS))for(const fate of Object.keys(E.LOKI)){life();p.flags.elbafSaga={step:7,kids,fate,end:{age:10,due:16}};const s=E.letter();title(s.title);body("letter",s.body);}
  return {bad:[...new Set(bad)],keep:keep/n};});
 assert.deepEqual(t.bad,[]);assert.ok(t.keep>=.4,"지속 효과 "+t.keep);
 // 2) 조건
 const c=await g.evaluate(()=>{const f=(o,w)=>{life(o,w);return ElbafSaga.offer()?.key||null;},o={};
  o.age=[15,16].map(age=>f({age}));o.port=f({},"엘바프 항구");o.other=f({},"로그타운");o.who=[f({status:"천룡인"}),f({status:"천룡인 소유 노예",job:"노예"}),f({status:"사이퍼 폴"}),f({race:"고대 거인족"}),f({race:"거인족",family:"왕족"})];o.giant=f({race:"거인족"});
  life();p.flags.canonLife={v:1,id:"loki"};o.loki=ElbafSaga.offer();p.flags.canonLife={v:1,id:"dorry"};o.dorry=ElbafSaga.offer()?.key;
  life();p.flags.impelDown={};o.jail=ElbafSaga.offer();life();p.flags.tokiFuture={x:1};o.future=ElbafSaga.offer();return o;});
 assert.deepEqual(c.age,[null,"elb_friend"]);assert.equal(c.port,"elb_friend");assert.equal(c.other,null);assert.deepEqual(c.who,[null,null,null,null,null]);assert.equal(c.giant,"elb_friend");assert.deepEqual([c.loki,c.dorry,c.jail,c.future],[null,"elb_friend",null,null]);
 // 3) 신분 × 선택 조합으로 끝까지: 순서, 한 해 한 번, 신분별 세 번째 선택지, 저장 필드
 const r=await g.evaluate(()=>{const o={err:[],third:{},order:new Set(),fates:new Set(),nights:new Set(),effect:{},letters:0};
  for(const st of ["해적","해군","혁명군","민간인"])for(let pick=0;pick<9;pick++){life({status:st,job:JOB[st],age:20});const seq=[];
   for(let y=0;y<7;y++){p.age=20+y;Object.assign(p,{health:95,money:5e6,combat:70});p.flags.pendingDeath=null;delete p.flags.deathCause;const s=ElbafSaga.offer();if(!s){o.err.push(st+pick+" 빈 해 "+y);break;}
    const k=s.key,fit=fitScene(s);if(!fit){o.err.push("걸러짐 "+st+k);break;}const back=ElbafSaga.restore(k);if(back.title!==s.title||back.body!==s.body||back.choices.map(c=>c.title).join()!==s.choices.map(c=>c.title).join())o.err.push("복원 "+k);
    seq.push(k);if(s.choices.length!==3)o.err.push("선택지 수 "+k);if(k!=="elb_key")(o.third[k]||={})[st]=s.choices[2].title;
    const i=[pick%3,(pick+y)%3,(pick*2+y)%3][Math.floor(pick/3)];const g0=p.standing?.[st]||0;try{fit.choices[i].run();fit.choices[i].run();}catch(x){o.err.push(k+x.message);}
    if(k==="elb_key"&&i===0)(o.effect[st]||=[]).push((p.standing?.[st]||0)-g0);if(p.flags.elbafSaga.step!==y+1)o.err.push("단계 "+k+p.flags.elbafSaga.step);if(ElbafSaga.offer())o.err.push("같은 해 또 "+k);if(!(p.money>=0)||!Number.isFinite(p.health))o.err.push("값 "+k);}
   o.order.add(seq.join());const e=p.flags.elbafSaga;o.fates.add(e.fate);o.nights.add(e.night);if(!e.end||!e.verdict||!e.kids)o.err.push("끝 "+JSON.stringify(e));
   // 편지: 6~10년 뒤 어디서나 한 번
   p.place={...places.find(x=>x.name==="로그타운")};for(let y=1;y<=12;y++){p.age=e.end.age+y;p.health=90;p.flags.pendingDeath=null;const s=ElbafSaga.offer();if(s){if(s.key!=="elb_letter"||y<6||y>10||s.choices.length!==3)o.err.push("편지 "+y+s.key);else o.letters++;s.choices[pick%3].run();if(ElbafSaga.offer())o.err.push("편지 두 번");break;}}}
  return {...o,order:[...o.order],fates:[...o.fates].sort(),nights:[...o.nights].sort()};});
 assert.deepEqual(r.err,[]);assert.deepEqual(r.order,["elb_friend,elb_school,elb_dam,elb_chain,elb_key,elb_night,elb_end"]);assert.deepEqual(r.fates,["free","guard","trial"]);assert.ok(r.nights.includes("hide")&&r.nights.includes("win"));assert.equal(r.letters,36);
 for(const [k,v] of Object.entries(r.third))assert.equal(new Set(Object.values(v)).size,4,k);assert.ok(Math.max(...r.effect["해군"])<=0&&Math.max(...r.effect["해적"])>0,JSON.stringify(r.effect));
 // 4) 섬을 떠났을 때의 배
 const s=await g.evaluate(()=>{const o={},f=(st,step,last,calls)=>{life({status:st,job:JOB[st],age:30},"로그타운");p.flags.elbafSaga={step,last,calls};return ElbafSaga.offer()?.key||null;};
  o.k=[f("민간인",1,27),f("민간인",1,28),f("민간인",5,27),f("민간인",1,27,[1]),f("해군",2,20),f("민간인",0,undefined),f("민간인",7,20)];
  f("민간인",2,27);const c=ElbafSaga.restore("elb_call_1");c.choices[0].run();o.place=p.place.name;o.next=ElbafSaga.offer()?.key;f("민간인",2,27);ElbafSaga.offer().choices[1].run();o.stay=[p.place.name,ElbafSaga.offer()];return o;});
 assert.deepEqual(s.k,["elb_call_1",null,"elb_call_2",null,null,null,null]);assert.deepEqual([s.place,s.next,s.stay],["엘바프","elb_dam",["로그타운",null]]);
 // 5) 실제 한 해를 만들고 저장한 뒤 새로고침
 const start={elb_friend:{step:0},elb_school:{step:1,last:20},elb_dam:{step:2,last:20,kids:"map"},elb_chain:{step:3,last:20},elb_key:{step:4,last:20,heard:true},elb_night:{step:5,last:20,fate:"trial"},elb_end:{step:6,last:20,fate:"free",night:"hide"},elb_letter:{step:7,last:15,kids:"law",fate:"guard",end:{age:15,due:22}},elb_call_1:{step:2,last:20},elb_call_2:{step:5,last:20,fate:"free",calls:[1]}};
 let i=0;for(const [k,v] of Object.entries(start)){const st=/call/.test(k)?"민간인":["해적","해군","혁명군","민간인"][i++%4];
  const a=await g.evaluate(([k,v,st])=>{for(let n=0;n<80;n++){life({status:st,job:JOB[st]},/letter|call/.test(k)?"로그타운":"엘바프 항구");if(v.step)p.flags.elbafSaga=structuredClone(v);buildResumableYear();const j=keysNow().indexOf(k);if(j<0)continue;sceneIndex=j;showScene();saveGame(false);const s=scenes[j];return [s.title,s.body,s.choices.map(c=>c.title)];}return null;},[k,v,st]);
  assert.ok(a,k+" 안 나옴");await g.reload();await g.waitForFunction(()=>window.ElbafSaga);
  const z=await g.evaluate(()=>{loadGame();stopClock?.();const s=scenes[sceneIndex];return [[s?.title,s?.body,s?.choices?.map(c=>c.title)],!!lifeResumeUnresolved];});assert.deepEqual(z,[a,false],k);}
 // 6) 기록이 없는 예전 저장: 다른 섬의 해는 그대로 열리고 아무것도 만들지 않는다
 const old=await g.evaluate(()=>{life({},"로그타운");buildResumableYear();sceneIndex=0;showScene();saveGame(false);const a=keysNow().join();loadGame();stopClock?.();return [a===keysNow().join(),p.flags.elbafSaga===undefined,!!lifeResumeUnresolved];});assert.deepEqual(old,[true,true,false]);
 // 엘바프에서 저장한 예전 버전의 해(YEAR_TUNE 10): 사건을 더하지 않고 그대로 복구하고, 다음 해부터 나온다
 const past=await g.evaluate(()=>{const o=[];for(let n=0;n<12;n++){life({},"엘바프");yearTune=10;buildResumableYear();lifeYearReplay.tune=10;yearTune=YEAR_TUNE;const a=keysNow().join();if(!scenes.length)continue;sceneIndex=0;showScene();saveGame(false);loadGame();stopClock?.();if(a!==keysNow().join()||/elb_/.test(a)||lifeResumeUnresolved)o.push([a,keysNow().join()]);}p.age++;return [o,ElbafSaga.offer()?.key];});assert.deepEqual(past,[[],"elb_friend"]);
 assert.deepEqual(errs,[]);await b.close();console.log("PASS elbaf saga");
})().catch(e=>{console.error(e);process.exit(1);});
