/* node tools/test-uta-romance.cjs
 * 우타 미연시(npc-dialogue-uta.js): 만남·대화·사건 글과 선택, 신시대 공연의 세 결말, 화면으로 끝까지 누르기, 저장 복원, 연애 제한. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(async()=>{
  localStorage.setItem("haejeoklife_daily_v1",JSON.stringify({days:7})); // 출석 7일차로 우타 루트를 연 상태
  const o={text:[],err:[],seen:[],flow:{}},U=UtaRoute,real=seenCanon,el=travelPlaces().find(x=>x.name==="에레지아");
  const old=new Set(["roger","ohara","oden","flevance","tiger","shanks_foosha","gray","arlong","dressrosa_rule","alabasta_drought","nami_pre_departure","luffy_departure","crocodile","enies","sabaody"]);
  const era=(...more)=>{const all=new Set([...old,...more]);seenCanon=id=>all.has(id);};
  const late=["ace_exec","marineford","newera","return","dressrosa","totland","reverie","wano"];
  canonYear=()=>seenCanon("return")?1524:1522;
  const life=(place=el)=>{do{begin();}while(p.status==="천룡인"||/노예/.test(p.job||""));try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();
   Object.assign(p,{age:24,health:90,happiness:60,relationship:50,reputation:50,knowledge:50,combat:80,money:5e6,status:"민간인",job:"학자",place,sea:place.sea,gender:"남성"});delete p.flags.pendingDeath;p.flags.romanceInterest="uta";p.dream={id:"romance",status:"진행"};scenes=[];sceneIndex=0;};
  const meet=(trust=90,rel=90,role="지인")=>{const n=makeNpc({name:"우타",canonId:"uta",gender:"여성",race:"인간",role,age:U.age(),aff:"민간인",rel,beautySkip:true});n.dialogueProfile="uta";n.dialogueCanonical=true;n.dialogue={trust,visits:3,firstVisitAge:18,usedAt:{},stages:[],history:[],conflicts:0};
   if(role==="연인")(p.saga||={}).loverId=n.id;if(role==="배우자"){p.spouseId=n.id;p.partner=n.name;}return n;};
  const check=s=>{if(s.title.length<4||s.title.length>14)o.text.push("제목 "+s.title);if(s.body.length<100||s.body.length>200||!/니다\.$/.test(s.body))o.text.push(s.key+" 본문 "+s.body.length);
   for(const c of s.choices){if(c.title.length<4||c.title.length>16||!/다$/.test(c.title))o.text.push(c.title);if(c.desc.length>25||/\d/.test(c.desc))o.text.push(c.desc);}};
  // 1) 나이·장소·시대 조건과 만남의 글
  era();life();check(U.restore("dialogue_uta_meeting"));
  p.age=17;o.minor=U.restore("dialogue_uta_meeting");p.age=24;
  const y=canonYear;canonYear=()=>1520;o.young=[U.routePlaces().length,U.restore("dialogue_uta_meeting")];canonYear=y;
  p.place=travelPlaces().find(x=>x.name==="로그타운");o.away=U.restore("dialogue_uta_meeting");
  o.route=[RomanceRoute.recommended("uta")?.name,RomanceRoute.destination()?.name,FamilyRoute.supports("uta")];
  for(const late0 of [[],late]){era(...late0);life();meet();check(U.restore("dialogue_uta_meeting"));}
  p.flags.utaOutcome="saved";check(U.restore("dialogue_uta_meeting"));p.place=travelPlaces().find(x=>x.name==="워터 세븐");check(U.restore("dialogue_uta_meeting"));
  // 2) 모든 사건의 모든 선택: 글, 대가, 한 번 고르면 닫힘
  const S=()=>{const n=U.npc();return {health:p.health,happiness:p.happiness,relationship:p.relationship,reputation:p.reputation,knowledge:p.knowledge,money:p.money,rel:n.rel,trust:n.dialogue.trust,skill:p.skills?.["장사"]||0};};
  const cases=[["snail",[],"지인"],["lyric",[],"지인"],["pirate",[],"지인","해적"],["gordon",[],"지인"],["redhair",[],"지인"],["record",[],"지인"],["newera",late,"지인"],["duet",[],"연인"],["dawn",[],"연인"],["shanks",late,"연인",0,1],["tour",late,"지인",0,1],["home",late,"배우자",0,1]];
  for(const [id,news,role,status,saved] of cases){
   const key="dialogue_uta_"+id,rows=[];let count=1;
   for(let i=0;i<count;i++){era(...news);life();if(status)p.status=status;meet(70,60,role);if(saved)p.flags.utaOutcome="saved";
    const s=U.restore(key);if(!s||!fitScene(s)){o.err.push(id+" 없음");break;}count=s.choices.length;if(!i){check(s);o.seen.push(id);}
    const x=S();try{s.choices[i].run();}catch(e){o.err.push(id+i+" "+e.message);}const z=S();rows.push(Object.fromEntries(Object.keys(x).map(k=>[k,z[k]-x[k]])));
    if(U.restore(key))o.err.push(id+" 다시 나옴");}
   for(const a of rows)for(const c of rows)if(a!==c&&Object.keys(a).every(k=>a[k]>=c[k])&&Object.keys(a).some(k=>a[k]>c[k]))o.err.push(id+" 우위 선택지 "+rows.indexOf(a)+">"+rows.indexOf(c));}
  // 3) 신시대 공연을 화면의 단추로 끝까지 누른다
  const wait=()=>new Promise(f=>setTimeout(f,30));
  const press=async(want)=>{for(let i=0;i<12;i++){const btn=[...document.querySelectorAll("button")].filter(x=>x.offsetParent&&!x.disabled);
    const hit=btn.find(x=>x.textContent.includes(want));if(hit){hit.click();await wait();return true;}
    const other=!/^dialogue_uta_/.test(scenes[sceneIndex]?.key||"")&&scenes.slice(sceneIndex+1).some(x=>/^dialogue_uta_/.test(x?.key||""));
    if(other){sceneIndex=scenes.findIndex((x,j)=>j>sceneIndex&&/^dialogue_uta_/.test(x?.key||""));showScene();await wait();continue;} // 끼어든 다른 사건은 넘긴다
    const next=btn.find(x=>/^(?:계속|다음|확인)/.test(x.textContent.trim()));if(!next)break;next.click();await wait();}
   o.err.push("단추 없음: "+want+" / "+document.getElementById("eventTitle")?.textContent);return false;};
  const play=async(name,opt,steps)=>{era(...late);life(travelPlaces().find(x=>x.name==="로그타운"));const n=meet(opt.trust,opt.rel??80,opt.role||"지인");if(opt.truth)p.flags.utaTruth=true;if(opt.hp)p.health=opt.hp;
   const s=NpcDialogue.encounter();if(s?.key!=="dialogue_uta_live_call"){o.err.push(name+" 초대장 없음 "+s?.key);return;}check(s);
   scenes=[s];sceneIndex=0;showScene();const path=[];
   for(const w of steps){await press(w);const up=scenes.slice(sceneIndex).find(x=>/^dialogue_uta_/.test(x?.key||""));if(up){path.push(up.key.slice(13));const back=U.restore(up.key);if(back&&back.title===up.title)check(back);}}
   o.flow[name]={out:p.flags.utaOutcome,alive:n.alive,place:p.place.name,path,left:!!p.flags.utaLive,spouse:p.spouseId,lover:p.saga?.loverId??null,dead:!!p.flags.utaDead,hp:p.health>0,again:NpcDialogue.encounter()?.key||null,trust:Math.round(n.dialogue.trust)};};
  await play("설득",{trust:90,role:"연인",rel:90},["고든의 배","노래를 멈춰","노래와 약"]);
  await play("진실",{trust:66,truth:true},["고든의 배","노래를 멈춰","노래와 약"]);
  await play("불신",{trust:40,hp:12},["고든의 배","노래를 멈춰","따라 부른다","억지로라도"]);
  await play("전투",{trust:50},["고든의 배","관객부터","정면으로","억지로라도"]);
  await play("이별",{trust:90,role:"배우자",rel:95},["고든의 배","꿈속에","따라 부른다","마지막 노래"]);
  await play("방송",{trust:60,role:"연인"},["방송으로"]);
  // 4) 대화로 고백·청혼
  era();life();const n=meet(95,95);n.dialogue.visits=1;const dlg=async(...ws)=>{const s=U.restore("dialogue_uta_meeting");delete n.dialogue.lastVisitAge;delete n.dialogue.yearMeet;scenes=[s];sceneIndex=0;const rnd=Math.random;Math.random=()=>.99;showScene();for(const w of ws)await press(w);Math.random=rnd;};
  await dlg("우타와 대화한다","우타에게 고백한다");o.love=[n.role,document.getElementById("scene").textContent.includes("연인이 되었습니다")];
  p.age+=3;await dlg("우타와 대화한다","우타에게 청혼한다");o.wed=[n.role,p.spouseId===n.id,spouseNearby(n),n.dialogue.utaHome];
  era();life();{const m=meet(95,95);makeNpc({name:"샹크스",role:"부모",rel:80});const s=U.restore("dialogue_uta_meeting");scenes=[s];sceneIndex=0;const rnd=Math.random;Math.random=()=>.99;showScene();await press("우타와 대화한다");Math.random=rnd;const t=document.getElementById("scene").textContent;o.kin=[m.role,t.includes("우타와도 가족"),t.includes("우타에게 고백한다")];}
  life();p.flags.canonLife={v:1,id:"uta"};o.self=RomanceRoute.priorityProfile();
  return o;
 });
 await b.close();
 console.log(JSON.stringify(r.flow,null,0));
 assert.deepEqual(r.err,[]);assert.deepEqual(r.text,[]);assert.deepEqual(errs,[]);
 assert.equal(r.minor,null);assert.deepEqual(r.young,[0,null]);assert.equal(r.away,null);assert.deepEqual(r.route.slice(0,2),["에레지아","에레지아"]);
 const F=r.flow;for(const k of ["설득","진실","불신","전투"])assert.deepEqual([F[k].out,F[k].alive,F[k].place,F[k].left,F[k].hp],["saved",true,"에레지아",false,true],k);
 for(const k of ["이별","방송"])assert.deepEqual([F[k].out,F[k].alive,F[k].dead,F[k].again],["lost",false,true,null],k);
 assert.equal(F["이별"].spouse,null);assert.equal(F["방송"].lover,null);assert(!F["설득"].path.includes("live_tot")&&!F["설득"].path.includes("tot"));assert(F["불신"].path.includes("tot"));
 assert.deepEqual(r.love,["연인",true]);assert.deepEqual(r.wed,["배우자",true,true,"에레지아"]);assert.equal(r.self,null);assert.deepEqual(r.kin,["지인",true,false]);
 console.log("PASS 우타 미연시: 사건 "+r.seen.length+"개, 공연 결말 "+Object.keys(F).length+"갈래, 고백·결혼");
})().catch(e=>{console.error(e);process.exit(1);});
