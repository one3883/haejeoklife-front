/* node tools/test-holy-knights.cjs
 * 신의 기사단 원작 인물(갈링·샴록·군코·소머즈·킬링엄)과 이무 본인의 인생: 글 길이, 직급, 이정표, 이무 전용 사건·결말, 이무가 남으로 나오지 않음, 저장 복원. SHOT=폴더 */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:process.env.SHOT?2:1}),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());const url="file://"+path.resolve(__dirname,"../index.html");await g.goto(url);
 const r=await g.evaluate(()=>{
  const M=CanonMilestones,H=HolyKnights,o={text:[],life:{}},ids=["garling","shamrock","gunko","sommers","killingham","imu"];
  const start=id=>{clearSave();CanonLife.setPending(id);begin();setAutoPlay(false);stopClock();};
  const okTitle=(t,w)=>{if(t.length<4||t.length>14)o.text.push([w,"제목",t.length,t]);};
  const okC=(t,d)=>{if(!/다$/.test(t)||t.length<4||t.length>16)o.text.push(["선택지",t.length,t]);if(d.length>25||/\d/.test(d))o.text.push(["설명",d.length,d]);};
  for(const id of ids)for(const x of M.MS[id]){okTitle(x.title,id);if(x.body.length<100||x.body.length>200)o.text.push([id,"본문",x.body.length,x.title]);for(const c of [x.canon,x.alt])okC(c[0],c[1]);}
  for(const d of H.DUTY){okTitle(d[0],"이무");if(d[1].length<100||d[1].length>200)o.text.push(["이무","본문",d[1].length,d[0]]);for(const c of [d[2],d[3]])okC(c.title,c.desc);}
  const live=(id,pick)=>{start(id);const got=[],ranks=[];
   for(let a=1;a<50;a++){p.age=a;p.health=95;p.flags.pendingDeath=null;p.flags.deathCause=null;if(a===16&&p.status==="천룡인")setCareer("천룡인","천룡인");
    const s=M.due(p);if(!s)continue;const i=+s.key.split("_").pop();got.push(i);if(M.restore(s.key)?.title!==s.title)o.text.push(["복원",s.key]);const before=p.rankLevel||0;s.choices[pick].run();if((p.rankLevel||0)>before)ranks.push(p.rankTitle);}
   return {got,ranks,status:p.status,level:p.rankLevel,end:M.ending(p).split("\n").pop(),high:isHighNoble(),die:deathRisk()};};
  for(const id of ids)o.life[id]=[M.grade(id),live(id,0),live(id,1)];
  // 이무의 왕좌: 신임·심사·빈 왕좌 소환이 자기 자신에게 오지 않는다
  const reign=a=>{start("imu");p.age=16;setCareer("천룡인","천룡인");M.build(p,2).choices[0].run();p.age=a;p.health=100;p.canonSeen.egghead=25;};
  reign(30);render();o.job=$("job").textContent;o.trust=[ImuTrust.active(p),imuPurgeScene(),nobleExamScene(),celestialJobScene.length];o.flood=canonFloodDeadline()===Infinity;p.flags.cl_imuFlood=true;o.flood2=canonFloodDeadline()<200;p.flags.cl_imuFlood=false;
  const seen=[];for(let a=30;a<52;a++){p.age=a;p.flags.cl_imuReign=1;const s=celestialDutyScene();if(!s)continue;seen.push(s.key);(p.seenScenes||={})[s.key]=a;if(H.restore(s.key)?.title!==s.title)o.text.push(["복원",s.key]);s.choices[a%2].run();}o.seen=seen;
  o.years=[];for(let a=52;a<72;a++){p.age=a;p.health=100;buildYearScenes();for(const s of scenes.filter(Boolean)){const t=[s.title,s.body,...(s.choices||[]).map(c=>c.title+c.desc)].join(" ");if(/이무/.test(t)||/^(imu_|cel_)/.test(s.key||""))o.years.push([a,s.key,s.title]);}}
  // 마지막 손님
  const last=()=>{reign(46);const s=celestialDutyScene();return s;};
  const B=battle;let s=last();o.final=[s.key,s.choices.map(c=>c.title),s.choices[0].desc];
  battle=x=>{o.foe=x.foe;o.fatal=x.fatalOnLoss;return true;};s.choices[0].run();o.win=[p.flags.cl_imuReign,H.finalScene(p),worldFreed()];battle=B;
  s=last();p.fruit="이글이글 열매";o.off=[currentSceneEligibility(fruitCrewScene()),currentSceneEligibility(s)];p.canonSeen={return:44};o.late=[!!H.finalScene(p),(p.age=60,!!H.finalScene(p))];
  s=last();s.choices[1].run();o.wait=[H.finalScene(p),(p.age+=5,!!H.finalScene(p))];
  s=last();s.choices[2].run();o.free=[worldFreed(),p.status,p.job,isHighNoble(),canonFloodDeadline()===Infinity,endingTitle({type:"노환"}),H.duty(p)];
  s=last();{const R=Math.random;Math.random=()=>.999;try{s.choices[0].run();}finally{Math.random=R;}}o.lose=[p.health,p.flags.deathCause?.type,!!forcedDeathCause()];
  // 왕좌를 비우고 떠난 이무에게도 남의 이무는 오지 않는다
  start("imu");p.age=16;M.build(p,2).choices[1].run();Object.assign(p,{age:60,status:"혁명군",job:"혁명군"});p.canonSeen.egghead=25;{const R=Math.random;Math.random=()=>0;o.left=[p.flags.cl_imuThrone,imuScene(),canonFloodDeadline()===Infinity];Math.random=R;}
  start("imu");p.flags.canonLife.ms={5:"if"};o.news=canonNewsText(CANON_EVENTS.find(e=>e.id==="reverie")).body.includes("오로성이 몰래");
  // 일반 천룡인은 그대로
  clearSave();CanonLife.setPending("garling");begin();setAutoPlay(false);stopClock();p.age=16;setCareer("천룡인","천룡인");HolyKnights.promote(p,5);p.age=50;o.other=[celestialDutyScene()?.key,ImuTrust.active(p),p.flags.gorousei];
  // 저장 복원용
  reign(32);p.flags.canonLife.ms=Object.fromEntries(M.MS.imu.map((_,i)=>[i,"canon"]));return o;
 });
 const keys=await g.evaluate(()=>{for(let i=0;i<9;i++){buildResumableYear();if(scenes.some(s=>/^hkn_/.test(s?.key)))break;}scenes=scenes.filter(s=>/^hkn_/.test(s?.key));sceneIndex=0;render();saveGame();return scenes.map(s=>s.key);});
 if(process.env.SHOT)await g.evaluate(()=>{CanonLife.openPicker();document.querySelector('[data-id="garling"]').scrollIntoView({block:"start"});});
 if(process.env.SHOT){await g.screenshot({path:path.join(process.env.SHOT,"hk-pick.png")});await g.evaluate(()=>{const d=document.createElement("div");d.style.cssText="position:fixed;inset:0;z-index:99999;background:#cfe3ea;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px";
  for(const id of ["garling","shamrock","gunko","sommers","killingham","imu"])for(const v of ["kid",""]){const c=CanonSD.copy(id,v);c.style.cssText="width:86px;image-rendering:pixelated";d.append(c);}document.body.append(d);});await g.screenshot({path:path.join(process.env.SHOT,"hk-sd.png")});}
 await g.reload();const back=await g.evaluate(()=>{loadGame();stopClock();return scenes.map(s=>s?.key);});
 await b.close();if(process.env.DUMP)console.log(JSON.stringify(r,null,1));
 assert.deepEqual(errs,[]);assert.deepEqual(r.text,[]);
 const L=r.life,all=n=>[...Array(n).keys()];
 assert.deepEqual(Object.values(L).map(x=>x[0]),["A","A","B","B","B","A"]);
 for(const id in L){assert.equal(L[id][1].got.length,{garling:8,shamrock:9,gunko:5,sommers:3,killingham:3,imu:9}[id],id);assert.equal(L[id][1].status,"천룡인");assert.equal(L[id][1].high,true);assert.equal(L[id][1].die,0);}
 assert.deepEqual(L.garling[1].ranks,["신의 기사단 견습","신의 기사단","신의 기사단장","오로성"]);assert.deepEqual(L.shamrock[1].ranks,["신의 기사단 견습","신의 기사단","신의 기사단장"]);assert.deepEqual(L.gunko[1].ranks,["신의 기사단"]);assert.deepEqual(L.imu[1].ranks,["빈 왕좌의 주인"]);
 assert.match(L.garling[1].end,/동족마저 벤 성지의 검/);assert.match(L.shamrock[2].end,/형제의 손을 잡은 기사/);assert.match(L.imu[1].end,/아무도 모르게 세계를 쥔/);
 assert.equal(L.gunko[2].status,"민간인");assert.equal(L.imu[2].status,"민간인");assert.deepEqual(L.imu[2].got,[0,1,2]);
 assert.match(r.job,/빈 왕좌의 주인/);assert.doesNotMatch(r.job,/신임/);assert.equal(r.trust[0],false);assert.equal(r.trust[1],null);assert.equal(r.trust[2],null);assert.ok(r.flood&&r.flood2);
 assert.equal(new Set(r.seen.slice(0,10)).size,10);assert.deepEqual(r.years,[]);
 assert.equal(r.final[0],"hkn_imu_final");assert.equal(r.fatal,true);assert.deepEqual(r.win,[46,null,false]);assert.deepEqual(r.wait,[null,true]);assert.deepEqual(r.off,[false,true]);assert.deepEqual(r.late,[false,true]);
 assert.deepEqual(r.free,[true,"민간인","은퇴자",false,true,"세계를 풀어 준 왕좌의 주인",null]);assert.deepEqual(r.lose,[0,"왕좌 앞의 결전",true]);
 assert.ok(!r.left[0]);assert.equal(r.left[1],null);assert.equal(r.left[2],true);assert.equal(r.news,true);assert.deepEqual(r.other,["cel_imu",true,true]);
 assert.ok(keys.length);assert.deepEqual(back,keys);console.log("holy knights OK");
})().catch(e=>{console.error(e);process.exit(1);});
