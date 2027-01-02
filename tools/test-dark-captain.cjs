/* node tools/test-dark-captain.cjs
 * 어둠어둠 열매 선장 루트(dark-captain.js): 저절로 해적이 되지 않음, 글과 대가, 신분별 선택지, 조건, 네 갈래 끝, 돌아온 배, 이미 선장, 저장 복원, 예전 저장. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP");process.exit(0);}
(async()=>{const b=await chromium.launch(),g=await(await b.newContext({viewport:{width:390,height:844}})).newPage(),errs=[];
 g.on("dialog",d=>d.accept().catch(()=>{}));g.on("pageerror",e=>errs.push(e.message));g.on("console",m=>{if(m.type()==="warning"&&/Dark captain/.test(m.text()))errs.push(m.text());});
 await g.addInitScript(()=>{window.life=(o={},place="로그타운")=>{do{begin();try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();}while(p.status==="천룡인"||/노예/.test(p.job||"")||["고대 거인족","루나리아족"].includes(p.race)||p.story||p.flags.pendingDeath||/족$/.test(p.family||""));
   Object.assign(p,{age:25,health:95,happiness:60,relationship:40,reputation:30,knowledge:40,combat:70,money:5e6,race:"인간",status:"민간인",job:"모험가",fruit:"어둠어둠 열매",fruitGrade:"S",fruitCount:1,fruitMastery:20},o);
   const d=travelPlaces().find(x=>x.name===place)||MARIJOA;p.place=d;p.sea=d.sea;p.seenScenes={};p.recentChoices=[];p.flags.darkdarkSagaStage=0;};
  window.JOB={해적:"해적",해군:"해군",혁명군:"혁명군",민간인:"모험가",천룡인:"천룡인","사이퍼 폴":"사이퍼 폴"};});
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));await g.waitForFunction(()=>window.DarkCaptain);
 const t=await g.evaluate(()=>{const bad=[],N=["h","hp","k","rel","r","c","m","g"];let keep=0,n=0;
  const check=(s)=>{if(s.title.length<4||s.title.length>14||/[.!?]/.test(s.title))bad.push("제목 "+s.title);if(s.body.length<100||s.body.length>210||!/니다\.$/.test(s.body))bad.push(s.key+" 본문 "+s.body.length);};
  const val=(e,r)=>{const q=e.fight?e.fight.win:{},w=e.fight?.55:1;return [...N.map(k=>(e[k]||0)+(q[k]||0)*w-(e.fight&&k==="h"?7:0)+(r?r.chance*(r.e[k]||0):0))];};
  for(const st of Object.keys(JOB))for(const crew of [0,3])for(const ship of ["raise","rest"])for(const waited of [false,true]){life({status:st,job:JOB[st]},st==="천룡인"?"성지 마리조아":"로그타운");p.flags.darkPath={step:0,crew,ship,waited};
   DarkCaptain.EV.forEach((e,i)=>{p.flags.darkPath.step=i;const s=DarkCaptain.scene(i);check(s);const base=typeof e.choices==="function"?e.choices(p):e.choices,ch=e.by?[...base,e.by[DarkCaptain.group(p)]]:base;
    if(s.choices.length<2||s.choices.length>3)bad.push("선택지 수 "+s.key);
    const v=ch.map(([tt,d,f,r])=>{n++;const w=f.fight?.win||{};if(f.set||f.mem||f.sail||w.set)keep++;if(tt.length<4||tt.length>16||!/다$/.test(tt))bad.push(tt);if(d.length>25||/\d/.test(d))bad.push(d);
     for(const l of [f.log,w.log,f.fight?.lose.log,r?.e.log].filter(Boolean))if(l.length>40||/다$/.test(l))bad.push(l);if((f.mem||"").length>20)bad.push(f.mem);const x=val(f,r);if(!r&&!f.fight&&!x.some(q=>q<0))bad.push("대가 없음 "+tt);return x;});
    if(e.id!=="sail")v.forEach((x,a)=>v.forEach((y,c)=>{if(a!==c&&x.every((q,z)=>q>=y[z]))bad.push("우위 "+ch[a][0]+" > "+ch[c][0]);}));});}
  life();p.flags.darkPath={step:4,end:"stay",back:20};check(DarkCaptain.back());life({status:"해적",job:"해적",crew:"검수 해적단"});p.flags.ownCrew=true;check(DarkCaptain.flag());
  return {bad:[...new Set(bad)],keep:keep/n};});
 console.log(JSON.stringify(t));assert.deepEqual(t.bad,[]);assert.ok(t.keep>=.4);
 // 조건
 const c=await g.evaluate(()=>{const f=(o,w)=>{life(o,w);return DarkCaptain.offer()?.key||null;},o={};o.age=[15,16].map(age=>f({age}));o.fruit=f({fruit:"이글이글 열매"});o.who=[f({status:"천룡인 소유 노예",job:"노예"}),f({job:"은퇴자"})];
  life();p.flags.impelDown={};o.jail=DarkCaptain.offer();life();p.flags.darkdarkSagaStage=3;o.later=DarkCaptain.offer();
  life({status:"해적",job:"해적",crew:"검수 해적단"});p.flags.ownCrew=true;o.cap=DarkCaptain.offer()?.key;return o;});
 assert.deepEqual(c,{age:[null,"dkp_night"],fruit:null,who:[null,null],jail:null,later:null,cap:"dkp_flag"});
 // 신분마다 모든 길: 마지막 선택 전에는 신분이 그대로, 선장·남기·미룸
 const r=await g.evaluate(()=>{const o={err:[],ends:{}};
  for(const st of Object.keys(JOB))for(const end of ["sail","stay","wait"])for(let pick=0;pick<3;pick++){life({age:20},st==="천룡인"?"성지 마리조아":"로그타운");if(st!=="천룡인"){if(st!=="민간인")setCareer(JOB[st],st);if(st==="해적"){p.flags.ownCrew=false;p.rankTitle="선원";}}else Object.assign(p,{status:"천룡인",job:"천룡인"});
   const tag=st+"/"+end+"/"+pick,was=p.status,run=(title)=>{const s=DarkCaptain.offer(),q=s&&DarkCaptain.restore(s.key);if(!s)return null;if(!fitScene(s))o.err.push("걸러짐 "+tag+s.key);if(q?.body!==s.body||q.choices.length!==s.choices.length)o.err.push("복원 "+tag+s.key);
     const ch=title?s.choices.find(c=>c.title===title):s.choices[pick%s.choices.length];scenes=[s];sceneIndex=0;ch.run();ch.run();normalize();return s.key;};
   const seq=[];let y=0;for(;y<14&&(p.flags.darkPath?.step||0)<3;y++){p.age=20+y;Object.assign(p,{health:95,money:5e7,combat:80});delete p.flags.pendingDeath;const k=run();if(k)seq.push(k);if(p.status!==was)o.err.push("신분이 먼저 바뀜 "+tag+k);}
   if(seq.join()!=="dkp_night,dkp_three,dkp_wreck")o.err.push(tag+seq);
   const crew=p.flags.darkPath.crew,ship=p.flags.darkPath.ship;p.age=40;const npcs=p.npcs.length;
   if(end==="wait"){run("조금만 더 기다려 달라 한다");if(p.status!==was||DarkCaptain.offer())o.err.push("미룸 "+tag);p.age+=2;if(DarkCaptain.offer()?.choices.length!==2)o.err.push("두 번 미룸 "+tag);}
   run(end==="stay"?"돛에서 어둠을 거둔다":"빈 뱃머리에 올라선다");
   if(end==="stay"){if(p.status!==was||p.flags.darkdarkSagaStage!==0)o.err.push("남았는데 바뀜 "+tag);if(DarkCaptain.offer())o.err.push("바로 또 물음 "+tag);p.age+=9;const k=DarkCaptain.offer()?.key;if(k!=="dkp_return")o.err.push("돌아온 배 "+tag+k);
     Object.assign(p,{health:95,money:5e7});run(["이번에는 뱃머리에 선다","배를 고쳐 다시 보낸다","그들의 항해를 글로 남긴다"][pick]);if((p.status==="해적"&&p.flags.ownCrew)!==(pick===0))o.err.push("돌아온 배 결과 "+tag);if(pick&&(p.age+=30,DarkCaptain.offer()))o.err.push("끝났는데 또 "+tag);}
   else{if(p.status!=="해적"||!p.flags.ownCrew||p.rankTitle!=="선장"||p.flags.darkdarkSagaStage!==1)o.err.push("선장 아님 "+tag+p.status+p.rankTitle+p.flags.darkdarkSagaStage);if(!p.vessel||p.place===MARIJOA)o.err.push("배 "+tag);
     if(ship==="raise"&&was!=="해적"&&p.vessel.type!=="캐러벨")o.err.push("검은 배 "+tag+p.vessel?.type);if((p.npcs.length>npcs)!==(crew>0))o.err.push("항해사 "+tag+crew);if(st==="사이퍼 폴"&&!p.flags.cpFormer)o.err.push("탈퇴 "+tag);if(DarkCaptain.offer())o.err.push("끝났는데 또 "+tag);}
   o.ends[end]=(o.ends[end]||0)+1;}
  // 이미 선장: 두 선택
  for(const i of [0,1]){life({status:"해적",job:"해적",crew:"검수 해적단",age:30});p.flags.ownCrew=true;const s=DarkCaptain.offer();s.choices[i].run();if(p.crew!=="검수 해적단"||p.flags.darkdarkSagaStage!==(i?0:1)||DarkCaptain.offer())o.err.push("깃발 "+i);
   setCareer("모험가","민간인");p.age+=20;if(DarkCaptain.offer())o.err.push("깃발 뒤에 돌아온 배 "+i);
   life({age:30});p.flags.darkPath={step:3,end:"stay",back:20,returned:25};becomeCaptain("검수 ");DarkCaptain.offer().choices[1].run();setCareer("모험가","민간인");p.age+=20;if(DarkCaptain.offer())o.err.push("두 번 돌아옴 "+i);}
  // 실제 한 해: 16세가 되어도 강제 결성 없음 / 예전 해(tune 15)는 예전 사건
  const year=(tune)=>{life({age:18});yearTune=tune;buildYearScenes();yearTune=YEAR_TUNE;return scenes.map(s=>String(sceneKey(s)));};
  o.now=0;for(let i=0;i<20;i++){const k=year(YEAR_TUNE);if(k.includes("darkdark_crew"))o.err.push("강제 결성");if(k.includes("dkp_night"))o.now++;}
  const k=year(15);o.old=[k.includes("darkdark_crew"),k.some(x=>/^dkp_/.test(x))];
  life();eatFirstFruit("어둠어둠 열매");o.eat=[p.status,scenes.some(s=>/해적단/.test(s?.title||""))];return o;});
 console.log(JSON.stringify(r));assert.deepEqual(r.err,[]);assert.ok(r.now>=17,"루트가 해에 잡힘 "+r.now);assert.deepEqual(r.old,[true,false]);assert.deepEqual(r.eat,["민간인",false]);
 // 선장이 된 뒤의 이야기: 해적이면 원래 글, 아니면 신분별 글. 중간에 신분이 바뀌어도 맞는 글
 const sg=await g.evaluate(()=>{const bad=[],keys=["luffy_meet","ace_battle","impel_down","whitebeard_battle","law_battle","luffy_battle"].map(k=>"darkdark_"+k);
  const at=(st,i,tune)=>{life({status:st,job:JOB[st]},st==="천룡인"?"성지 마리조아":"로그타운");if(st==="해적"){p.flags.ownCrew=true;p.crew="검수 해적단";}p.flags.darkdarkSagaStage=i+1;p.flags.sagaNextAge=0;if(tune)yearTune=tune;buildYearScenes();yearTune=YEAR_TUNE;return scenes.find(s=>s?.key===keys[i]);};
  for(let i=0;i<6;i++){const q=at("해적",i),base={title:q.title,body:q.body},seen=new Set([base.body]);if(/어둠/.test(base.title)||i===2&&base.title!=="임펠 다운 습격")bad.push("해적 글 "+keys[i]);
   for(const st of ["해군","혁명군","천룡인","민간인"]){const s=at(st,i);if(!s){bad.push("없음 "+st+keys[i]);continue;}seen.add(s.body);const got={title:s.title,body:s.body};
    if(s.body.length<100||s.body.length>200||!/니다\.$/.test(s.body)||s.title!==base.title&&(s.title.length<4||s.title.length>14))bad.push("글 "+st+keys[i]+s.body.length);if(/해적단|상관/.test(s.title+s.body+(s.summary||"")))bad.push("해적 말 "+st+keys[i]);
    if(s.effect){const news=(p.news||[]).length,c=p.combat;s.effect();if(p.flags.darkdarkSagaStage!==i+2||i===2&&(p.flags.impelDownRaid||p.combat<=c))bad.push("효과 "+st+keys[i]);}
    const old=at(st,i,16);if(old?.body!==base.body)bad.push("예전 해 "+st+keys[i]);
    const m=at("해적",i);Object.assign(p,{status:st,job:JOB[st]});if(m.body!==got.body||m.title!==got.title)bad.push("중간에 바뀐 신분 "+st+keys[i]);}
   if(seen.size!==5)bad.push("같은 글 "+keys[i]);}
  return bad;});assert.deepEqual(sg,[]);
 for(const st of ["해군","민간인"]){const a=await g.evaluate(st=>{for(let i=0;i<30;i++){life({status:st,job:JOB[st]});p.flags.darkdarkSagaStage=3;p.flags.sagaNextAge=0;buildResumableYear();const n=scenes.findIndex(s=>s?.key==="darkdark_impel_down");if(n<0)continue;sceneIndex=n;saveGame(false);return {title:scenes[n].title,body:scenes[n].body};}return null;},st);
  assert.ok(a);await g.reload();await g.waitForFunction(()=>window.DarkCaptain);const z=await g.evaluate(()=>{loadGame();stopClock?.();const s=scenes[sceneIndex];return {title:s?.title,body:s?.body};});assert.deepEqual(z,a);console.log("복원",st,a.title);}
 // 저장 복원
 for(const step of [0,1,2,3,"return","flag"]){
  const a=await g.evaluate(step=>{for(let i=0;i<30;i++){life();if(typeof step==="number")p.flags.darkPath={step,lean:1,crew:3,ship:"raise"};else if(step==="return")p.flags.darkPath={step:3,end:"stay",back:25};else{becomeCaptain("검수 ");CrewPolicy&&(p.flags.crewPolicyFounding=false);}
    buildResumableYear();const n=scenes.findIndex(s=>/^dkp_/.test(s?.key||""));if(n<0)continue;sceneIndex=n;showScene();if(!/^dkp_/.test(scenes[sceneIndex]?.key||""))continue;saveGame(false);return {key:scenes[sceneIndex].key,body:scenes[sceneIndex].body};}return null;},step);
  assert.ok(a,"장면 없음 "+step);await g.reload();await g.waitForFunction(()=>window.DarkCaptain);
  const z=await g.evaluate(()=>{loadGame();stopClock?.();return {key:scenes[sceneIndex]?.key,body:scenes[sceneIndex]?.body};});assert.deepEqual(z,a);console.log("복원",a.key);}
 // 업데이트 전에 저장한 해: 불러와도 강제로 해적이 되지 않고, 고르는 이야기로 이어진다
 for(const st of ["민간인","해군"]){const a=await g.evaluate(st=>{for(let i=0;i<60;i++){life({status:st,job:JOB[st]});yearTune=15;buildResumableYear();yearTune=YEAR_TUNE;lifeYearReplay.tune=15;
    if(!scenes.some(s=>s?.key==="darkdark_crew"))continue;sceneIndex=0;saveGame(false);return true;}return false;},st);assert.ok(a,"예전 해 없음 "+st);
  for(let again=0;again<2;again++){await g.reload();await g.waitForFunction(()=>window.DarkCaptain);const z=await g.evaluate(()=>{loadGame();stopClock?.();const o=[p.status,p.flags.darkdarkSagaStage,scenes.filter(s=>/^dkp_|^darkdark_/.test(s?.key||"")).map(s=>s.key),!!lifeResumeUnresolved];saveGame(false);return o;});assert.deepEqual(z,[st,0,["dkp_night"],false]);}console.log("예전 해",st);}
 // 거절한 사람은 어린 시절 약속을 지켜도 몰래 해적이 되지 않는다. 거절하지 않은 사람은 그대로다
 const pr=await g.evaluate(()=>[true,false].map(no=>{let n=0;for(let i=0;i<40;i++){life();if(no)p.flags.darkPath={step:3,end:"stay",back:99};const f=makeNpc({role:"친구",age:25,aff:"해적",job:"해적 (검수단)",power:30,rel:60});f.promise="함께 바다로";p.npcs.push(f);scenes=[];DELAYED.promise_reunion({id:f.id}).choices[0].run();if(p.status==="해적")n++;}return n;}));
 assert.equal(pr[0],0);assert.ok(pr[1]>5,"약속 "+pr);
 assert.deepEqual(errs,[]);await b.close();console.log("PASS dark captain");})().catch(e=>{console.error(e);process.exit(1);});
