/* node tools/test-navy-hunts.cjs
 * 원작 강적 토벌 명령과 원수의 토벌 명부(navy-hunts.js): 글, 조건, 이김·짐·다시 만남, 직접 고르기, 단추, 저장 복원. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("console",m=>{if(m.type()==="warning"&&/Navy hunts/.test(m.text()))errs.push(m.text());});
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  const o={text:[],err:[],titles:[],offered:{},odds:{}},H=NavyHunts,real=seenCanon,rb=battle,ok=(v,m)=>{if(!v)o.err.push(m);};
  const era=(...ids)=>{seenCanon=id=>ids.includes(id);};
  const ALL=["roger","oden","luffy_departure","crocodile","enies","sabaody","ace_exec","marineford","newera","return","dressrosa","totland","reverie","wano"];
  const until=id=>era(...ALL.slice(0,ALL.indexOf(id)+1));
  const life=(rank="중장",age=35)=>{do{begin();try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();}while(["고대 거인족","루나리아족"].includes(p.race)||p.status==="천룡인");
   p.status="해군";p.job="해군";p.careerTrack=null;p.rankTitle=rank;p.rankLevel=careerLadder().indexOf(rank);p.age=age;p.careerStartAge=17;p.combat=100;p.health=95;p.happiness=70;p.reputation=40;p.relationship=60;p.knowledge=60;p.haki=["무장색","견문색"];p.hakiLv={무장색:90,견문색:80};p.npcs=[];p.flags.pendingDeath=null;p.flags.namedEnemyDefeats={};p.dream={id:"navy_hero",since:18,status:"진행"};scenes=[];sceneIndex=0;};
  const txt=(id,s)=>{o.titles.push(s.title);if(s.body.length<100||s.body.length>200||!/니다\.$/.test(s.body))o.text.push(id+" 본문 "+s.body.length);if(s.title.length<4||s.title.length>14)o.text.push(id+" 제목 "+s.title);
   for(const c of s.choices){const d=c.desc.replace(/ \(예상.*$/,"");if(c.title.length<4||c.title.length>16||!/다$/.test(c.title))o.text.push(c.title);if(d.length>25||/\d/.test(d))o.text.push(d);}};
  // 1) 토벌 명령: 활동 조건을 열어 두고 모든 글과 선택, 이김·짐·다시 만남
  life();const live=Object.fromEntries(Object.keys(H.FOES).map(k=>[k,H.FOES[k].live]));
  for(const k in H.FOES)H.FOES[k].live=()=>true;
  for(const id in H.HUNTS){
   ok(CanonSD.resolve(H.FOES[id].name),id+" 도트 없음");
   for(const i of [0,1,2]){life();const s=H.huntScene(id);if(!i)txt(id,s);ok(fitScene(s),id+" 걸러짐");battle=()=>true;const st=p.standing.해군||0;s.choices[i].run();ok(!H.open(p,id)&&!H.restore(s.key),id+i+" 안 닫힘");if(!i)ok(p.flags.navyHunts.done[id]===35,id);}
   life();battle=()=>false;H.huntScene(id).choices[0].run();ok(H.open(p,id)&&H.restore("nvh_hunt_"+id+"_again")&&!H.restore("nvh_hunt_"+id),id+" 재대결");
   const a=H.huntScene(id);txt(id+" 재대결",a);a.choices[0].run();ok(!H.open(p,id),id+" 두 번째 패배 뒤에도 남음");
  }
  life();battle=()=>false;p.flags.navyHunts={lost:{jack:33},last:33};ok(!/_again/.test(H.offer().key),"3년 전 재대결");p.age=36;ok(H.offer().key==="nvh_hunt_jack_again","재대결 먼저");
  p.flags.navyHunts.last=35;ok(!H.offer(),"간격");yearTune=12;p.flags.navyHunts={};ok(!H.offer(),"옛 저장");yearTune=YEAR_TUNE;ok(!!H.offer(),"지금");
  p.dream.id="happy";ok(!H.offer(),"다른 꿈");p.dream.id="navy_hero";p.status="해적";ok(!H.offer(),"해적");life("소위",20);p.rankLevel=3;p.combat=5;p.haki=[];p.hakiLv={};p.abilities=[];p.fruit=null;{const s=H.offer();ok(!s||H.odds(s.key.slice(9))>=.3,"승산");}
  for(const role of ["배우자","동료"]){life();p.npcs=[{id:1,name:"샬롯 카타쿠리",canonId:"katakuri",alive:true,role,age:40,rel:80}];ok(!H.open(p,"katakuri"),role);}
  // 2) 명부의 결전: 모든 상대
  for(const id in H.FOES){
   life("원수",56);const s=H.duelScene(id);ok(s&&fitScene(s),id+" 결전 걸러짐");if(!s)continue;
   if(s.body.length<100||s.body.length>210)o.text.push(id+" 결전 "+s.body.length);
   o.odds[id]=[H.odds(id,0,H.floorOf(id,true)),H.odds(id,.15,H.floorOf(id,false))].map(v=>Math.round(v*100)).join("/");
   let seenArg;battle=a=>{seenArg=a;return false;};s.choices[0].run();ok(H.blockReason().startsWith("2년"),id+" 휴식");ok(!H.restore("nvh_duel_"+id),id);
   p.age+=2;const again=H.duelScene(id);ok(/지난 패배/.test(again.body),id+" 설욕");const rep=p.reputation;battle=a=>{seenArg=a;return true;};again.choices[1].run();ok(seenArg.extra===.15&&p.reputation>rep,id);p.age+=2;ok(!H.targets(p).includes(id),id+" 이겨도 남음");
  }
  // 3) 사황 셋: 업적과 별명
  life("원수",56);battle=()=>true;for(const id of ["kaido","shanks","teach"]){H.duelScene(id).choices[0].run();p.age+=2;}ok(p.flags.epithet==="황제 사냥꾼"&&p.achievements.some(a=>/시대를 흔든/.test(a)),"별명 "+p.flags.epithet);ok(/카이도/.test(H.summary()),"요약");
  // 4) 시대
  for(const k in live)H.FOES[k].live=live[k];battle=rb;
  life("원수",56);until("newera");o.newera=H.targets(p);until("wano");o.wano=H.targets(p);
  ok(o.newera.includes("kaido")&&o.newera.includes("bigmom")&&!o.newera.includes("luffy")&&!o.newera.includes("whitebeard"),"신시대 "+o.newera);
  ok(o.wano.includes("luffy")&&!o.wano.includes("kaido")&&!o.wano.includes("bigmom")&&o.wano.includes("mihawk"),"와노쿠니 뒤 "+o.wano);
  seenCanon=real;
  // 5) 실제 한 해 만들기: 꿈이 해군 영웅이면 나오고 2년 이상 띄운다
  for(let n=0;n<10;n++){life("대령",22);let last=-9;for(let a=22;a<50;a++){p.age=a;p.status="해군";p.job="해군";p.health=95;p.combat=Math.min(100,45+(a-22)*3);p.rankLevel=7;p.rankTitle=careerLadder()[7];p.dream={id:"navy_hero",since:18,status:"진행"};p.flags.pendingDeath=null;
   try{buildYearScenes();}catch(e){o.err.push("year "+e.message);continue;}
   const h=scenes.filter(s=>/^nvh_/.test(sceneKey(s)));ok(h.length<2,"한 해 둘");for(const s of h){ok(a-last>=2,"간격 "+a);last=a;o.offered[s.key]=(o.offered[s.key]||0)+1;s.choices[1+a%2].run();}
   for(const e of CANON_EVENTS)if(e.year<=1500+a-5&&p.canonSeen[e.id]===undefined)p.canonSeen[e.id]=a;}}
  return o;
 });
 console.log(JSON.stringify({odds:r.odds,newera:r.newera,wano:r.wano,offered:r.offered},null,1));
 for(const [k,v] of Object.entries(r.odds)){const [a,b]=v.split('/').map(Number);assert(a>=9&&b>a,k+v);}
 assert.deepEqual(r.text,[]);assert.deepEqual(r.err,[]);assert.equal(new Set(r.titles).size,r.titles.length);assert(Object.keys(r.offered).length>=4);
 // 6) 화면: 원수에게만 단추가 보이고, 눌러 고르면 결전까지 이어지며, 새로고침해도 같은 장면이 남는다
 const g2=await b.newPage({viewport:{width:390,height:844}});g2.on("pageerror",e=>errs.push(e.message));await g2.route(/^https?:/,x=>x.abort());await g2.goto("file://"+path.resolve(__dirname,"../index.html"));
 const setup=rank=>g2.evaluate(rank=>{do{begin();setAutoPlay(false);}while(["고대 거인족","루나리아족"].includes(p.race)||p.status==="천룡인");stopClock?.();
  p.status="해군";p.job="해군";p.careerTrack=null;p.rankTitle=rank;p.rankLevel=careerLadder().indexOf(rank);p.age=56;p.careerStartAge=17;p.combat=100;p.health=95;p.haki=["무장색"];p.hakiLv={무장색:90};p.npcs=[];p.flags.pendingDeath=null;p.flags.namedEnemyDefeats={};
  for(const e of CANON_EVENTS){p.canonSeen[e.id]=30;if(e.id==="newera")break;}p.dream={id:"navy_hero",since:18,status:"진행"};buildResumableYear?.();sceneIndex=0;showScene();render();updateFocusUI();return document.getElementById("focusChoices").innerHTML.includes("startNavyHunt()");},rank);
 assert.equal(await setup("대장"),false);assert.equal(await setup("원수"),true);await g2.evaluate(()=>{p.traits={용기:0,신중:0,선량:0,야심:0};});
 const cur=()=>g2.evaluate(()=>({key:sceneKey(scenes[sceneIndex]),title:document.getElementById("eventTitle").textContent,ch:[...document.querySelectorAll("#choices button")].map(x=>x.textContent)}));
 const press=t=>g2.evaluate(t=>{const b=[...document.querySelectorAll("#choices button")].find(x=>x.textContent.includes(t));if(!b)throw Error("없음 "+t+" / "+[...document.querySelectorAll("#choices button")].map(x=>x.textContent));b.click();},t);
 const goTo=async k=>{for(let i=0;i<40&&(await cur()).key!==k;i++)await g2.waitForTimeout(250);const c=await cur();assert.equal(c.key,k,JSON.stringify(c));return c;};
 await g2.evaluate(()=>{awaiting=false;startNavyHunt();});await goTo("nvh_list");await press("사황의 이름");
 await goTo("nvh_tier_emperor");await press("카이도에게 도전");const d=await goTo("nvh_duel_kaido");assert.equal(d.ch.length,3);assert(!/꿈에 도움/.test(d.ch[2]),d.ch[2]);
 assert.equal(await g2.evaluate(()=>p.traits?.용기||0),0);assert(!/몇 년 뒤 다시/.test(await g2.evaluate(()=>document.getElementById("game").innerText)));
 const shot=process.env.SHOT;if(shot)await g2.screenshot({path:shot,fullPage:true});
 await g2.evaluate(()=>saveGame(false));await g2.reload();await g2.evaluate(()=>{loadGame();stopClock?.();});
 const back=await goTo("nvh_duel_kaido");assert.equal(back.title,d.title);assert.deepEqual(back.ch,d.ch);
 assert.deepEqual(errs,[]);await b.close();console.log("PASS navy hunts");
})().catch(e=>{console.error(e);process.exit(1);});
