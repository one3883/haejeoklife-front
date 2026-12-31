/* node tools/test-yonko-vassal.cjs
 * 사황의 산하 해적단(yonko-vassal.js): 모시는 해적단과의 우연한 싸움, 미리 알리는 배신, 통행세 사건의 산하 가입, 사황이 쓰러진 뒤의 사건과 재기, 저장 복원, 예전 저장. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const errs=[],g=await b.newPage();g.on("dialog",d=>d.accept().catch(()=>{}));g.on("pageerror",e=>errs.push(e.message));
 await g.addInitScript(()=>{
  window.life=(lord,until="newera",over={},place="드레스로자 왕도")=>{do{begin();try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();}while(p.status==="천룡인"||/노예/.test(p.job||"")||["고대 거인족","루나리아족","삼안족"].includes(p.race)||p.story||p.flags.pendingDeath||["왕족","귀족 가문","샬롯 패밀리"].includes(p.family));
   Object.assign(p,{age:30,health:90,happiness:60,relationship:40,reputation:30,knowledge:40,combat:70,money:5e6,race:"인간",fruit:null,status:"해적",job:"해적",rankTitle:"선장",crew:"시험 해적단",bounty:4e8,bountyIssued:true,sea:"신세계",mods:[],npcs:[]},over);
   p.vessel=makeVessel("브리간틴","시험호");p.place={...places.find(x=>x.name===place)};p.sea=p.place.sea;if(p.worldMap)p.worldMap.voyage=null;
   p.canonSeen={};for(const e of CANON_EVENTS){p.canonSeen[e.id]=25;if(e.id===until)break;}p.flags.canonTimelineVersion=1;p.flags.canonComeback={};p.flags.namedEnemyDefeats={};
   for(const k of ["yonkoUnder","yonkoLord","yonkoWait","yonkoOffer","emperor","warlord","pirateKingAchieved"])delete p.flags[k];p.flags.ownCrew=true;
   if(lord){p.flags.yonkoUnder=true;p.flags.yonkoOffer=true;p.flags.yonkoLord=lord;addMod({id:"yonko",label:lord+" 산하 — 상납과 보호",until:lifeCalendarYear()+60,mult:1.2,statuses:["해적"]});}
   p.seenScenes={};p.recentChoices=[];scenes=[];sceneIndex=0;normalize();};
  window.mod=()=>p.mods.some(m=>m.id==="yonko");window.keysNow=()=>scenes.map(s=>String(sceneKey(s)));});
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));await g.waitForFunction(()=>window.YonkoVassal);

 // 1) 우연한 싸움: 산하면 0번, 산하가 아니거나 옛 저장의 해를 다시 만들 때는 나온다
 const f=await g.evaluate(()=>{const o={};const CREW={카이도:/백수/,빅맘:/빅맘/,흰수염:/흰수염/,검은수염:/검은수염/};
  for(const [lord,re] of Object.entries(CREW)){const until=lord==="흰수염"?"sabaody":"return";
   const n=()=>{let c=0;for(let i=0;i<500;i++)for(const s of [crewWarScene(),allianceScene(),hazardScene(p.place,3)])if(s&&re.test(s.title+s.body))c++;for(let i=0;i<500;i++)if(re.test(canonFoe("pirate",3,4).label))c++;return c;};
   life(null,until);const free=n();life(lord,until);const under=n();yearTune=11;const old=n();yearTune=YEAR_TUNE;o[lord]=[free>0,under,old>0];}
  // 이름만 나오는 간부, 다른 무리, 다른 세력
  life("카이도");o.names=["킹","'화재' 킹","'가뭄' 잭","페이지원","백수 해적단 대간판 가뭄의 잭"].map(n=>CanonSD.canEncounter(p,n));o.other=["샬롯 크래커","블랙잭 상인","유스타스 키드"].map(n=>CanonSD.canEncounter(p,n));
  life("흰수염","sabaody");o.guard=YonkoVassal.isLord(p,"흰수염의 영역을 습격한 해적");
  // 영입·데비백파이트
  const M=NamedRecruit.model||NamedRecruit;life("빅맘");o.model=typeof M.lockReason;if(o.model==="function"){const c=M.BYID instanceof Map?M.BYID.get("cracker"):M.BYID.cracker,k=M.BYID instanceof Map?M.BYID.get("killer"):M.BYID.killer;o.recruit=[M.lockReason(p,c),M.dbfLock(p,c),M.lockReason(p,k)];}
  return o;});
 for(const l of ["카이도","빅맘","흰수염","검은수염"])assert.deepEqual(f[l],[true,0,true],l+JSON.stringify(f[l]));
 assert.deepEqual(f.names,[false,false,false,false,false]);assert.deepEqual(f.other,[true,true,true]);assert.equal(f.guard,false);
 assert.equal(f.model,"function");assert.match(f.recruit[0],/모시는/);assert.match(f.recruit[1],/모시는/);assert.doesNotMatch(String(f.recruit[2]),/모시는/);

 // 2) 배신: 미리 알리고, 싸우면 떠난다
 const w=await g.evaluate(()=>{const o={},tell=s=>s.choices.map(c=>/산하를 떠나게 된다/.test(c.desc));
  for(const [stage,lord,not] of [[1,"카이도","빅맘"],[2,"빅맘","카이도"],[3,"카이도","빅맘"]]){for(const l of [lord,not]){life(l,"return",{dream:{id:"pirate_king",status:"진행"}});p.flags.pirateKingSagaStage=stage;const s=pirateKingSagaScene();const x=warned(s);o[stage+l]=tell(x);}
   life(lord,"return",{dream:{id:"pirate_king",status:"진행"}});p.flags.pirateKingSagaStage=stage;scenes=[fitScene(pirateKingSagaScene())];const r=Math.random;Math.random=()=>.001;try{scenes[0].choices[0].run();}finally{Math.random=r;}o["run"+stage]=[!!p.flags.yonkoUnder,mod(),p.history.some(h=>/산하에서 이탈함/.test(h))];}
  function warned(s){fitScene(s);return fitScene(s);}
  for(const [id,lord,place,until] of [["cake","빅맘","홀케이크 아일랜드","dressrosa"],["wano","카이도","꽃의 도읍","reverie"]]){life(lord,until,{},place);const s=fitScene(CanonIntervention.restoreScene("intervention_"+id));o[id]=s.choices.map(c=>[c.title.split(" — ")[0],/떠나게/.test(c.desc)]);
   s.choices[0].run();o[id+"After"]=!!p.flags.yonkoUnder;}
  // 산하를 떠난 뒤에는 안내가 사라진다
  life("카이도","return",{dream:{id:"pirate_king",status:"진행"}});p.flags.pirateKingSagaStage=3;const s=fitScene(pirateKingSagaScene());YonkoVassal.leave(p);o.gone=tell(fitScene(s));
  // 우연이 아닌 다른 상대와 싸우면 산하는 그대로
  life("카이도");battle({foe:"키드 해적단의 킬러",base:.5,loseHp:[1,2],nonFatal:true});o.stay=!!p.flags.yonkoUnder&&mod();return o;});
 for(const k of ["1카이도","2빅맘","3카이도"])assert.deepEqual(w[k],[true,true,true,false],k);for(const k of ["1빅맘","2카이도","3빅맘"])assert.deepEqual(w[k],[false,false,false,false],k);
 for(const k of [1,2,3])assert.deepEqual(w["run"+k],[false,false,true],"싸움 "+k);
 for(const id of ["cake","wano"]){assert.equal(w[id][0][1],true,JSON.stringify(w[id]));for(const [t,on] of w[id])if(/관여하지|피신|지킨다|확보한다|저지한다/.test(t))assert.equal(on,false,t);assert.equal(w[id+"After"],false);}
 assert.deepEqual(w.gone,[false,false,false,false]);assert.equal(w.stay,true);

 // 3) 통행세 사건
 const t=await g.evaluate(()=>{const o={},T="산하 해적단이 되겠다고 한다";
  const get=()=>{for(let i=0;i<400;i++){const s=(PLACE_EVENTS["홀케이크 아일랜드"]()||[]).find(s=>s.key==="pe_p33_d");if(s)return s;}return null;};
  const lock=(l,u,over,fl)=>{life(l,u,over,"홀케이크 아일랜드");Object.assign(p.flags,fl||{});const s=get();return s?lockReason(s.choices.find(c=>c.title===T))||null:"없음";};
  o.open=lock(null,"return");o.wano=lock(null,"wano");o.kaido=lock("카이도","return");o.crew=lock(null,"return",{rankTitle:"선원"},{ownCrew:false});o.emperor=lock(null,"return",{},{emperor:true});
  life(null,"return",{},"홀케이크 아일랜드");const s=get(),c=s.choices.find(c=>c.title===T),r=Math.random;Math.random=()=>.9;c.run();Math.random=r;o.join=[p.flags.yonkoUnder,p.flags.yonkoLord,p.flags.yonkoOffer,mod(),p.history.some(h=>/빅맘의 산하 해적단이 됨/.test(h))];o.label=YonkoVassal.label(p);
  o.again=fitScene(get());return o;});
 assert.equal(t.open,null);for(const k of ["wano","kaido","crew","emperor"])assert.ok(t[k]&&t[k]!=="없음",k+t[k]);assert.deepEqual(t.join,[true,"빅맘",true,true,true]);assert.equal(t.label,"빅맘 산하");assert.equal(t.again,null);

 // 4) 깃발을 잃은 산하
 const e=await g.evaluate(()=>{const o={bad:[]};
  for(const [lord,news,back] of [["카이도","wano","beasts"],["빅맘","wano","bigmom"],["흰수염","marineford","whitebeard"]]){
   life(lord,lord==="흰수염"?"ace_exec":"reverie");if(YonkoVassal.offer())o.bad.push("소식 전 "+lord);
   life(lord,news);const s=YonkoVassal.offer(),n=s?.body.length;if(s?.key!=="yv_fallen_"+back)o.bad.push(lord+s?.key);if(n<100||n>200)o.bad.push("본문 "+n);for(const c of s.choices)if(c.desc.length>25)o.bad.push(c.desc);
   if(!fitScene(s))o.bad.push("막힘 "+lord);
   // 독립
   s.choices[0].run();s.choices[1].run();if(p.flags.yonkoUnder||mod()||p.flags.yonkoWait!==undefined||YonkoVassal.offer())o.bad.push("독립 "+lord);
   // 기다림 → 재기
   life(lord,news);const b=comboBonus(),m=p.money;YonkoVassal.offer().choices[1].run();if(!p.flags.yonkoUnder||mod()||YonkoVassal.offer()||comboBonus()>=b||p.money>=m)o.bad.push("기다림 "+lord);
   (o.labels||=[]).push(YonkoVassal.label(p));YonkoVassal.sync();if(mod())o.bad.push("이른 재기 "+lord);
   p.flags.canonComeback[back]=33;p.age=34;YonkoVassal.sync();if(!mod()||p.flags.yonkoWait!==undefined||YonkoVassal.offer())o.bad.push("재기 "+lord);o.labels.push(YonkoVassal.label(p));
   const crew=YonkoVassal.LORDS[lord].crew;if(!CANON_FOES.some(x=>x.g===crew&&canonFoeActive(x)))o.bad.push("재기한 적 없음 "+lord);for(let i=0;i<400;i++)if(canonFoe("pirate",3,4).group===crew){o.bad.push("재기 뒤 적 "+lord);break;}
  }
  life("샹크스","wano");o.shanks=YonkoVassal.offer();life(null,"wano");o.none=YonkoVassal.offer();life("카이도","wano");p.flags.impelDown={};o.jail=YonkoVassal.offer();return o;});
 assert.deepEqual(e.bad,[]);assert.deepEqual([e.shanks,e.none,e.jail],[null,null,null]);
 assert.deepEqual(e.labels,["백수 해적단 산하(재기 대기)","백수 해적단 산하","빅맘 해적단 산하(재기 대기)","빅맘 해적단 산하","흰수염 해적단 산하(재기 대기)","흰수염 해적단 산하"]);

 // 5) 실제 한 해: 저장하고 새로고침해도 같은 사건, 예전 저장의 해는 그대로
 for(const lord of ["카이도","빅맘"]){
  const a=await g.evaluate(lord=>{for(let n=0;n<60;n++){life(lord,"wano");buildResumableYear();const i=scenes.findIndex(s=>s.key?.startsWith("yv_"));if(i<0)continue;sceneIndex=i;showScene();if(!scenes[sceneIndex]?.key?.startsWith("yv_"))continue;saveGame(false);const s=scenes[sceneIndex];return [s.title,s.body,s.choices.map(c=>c.title)];}return null;},lord);
  assert.ok(a,lord+" 사건이 한 해에 안 나옴");await g.reload();await g.waitForFunction(()=>window.YonkoVassal);
  const z=await g.evaluate(()=>{loadGame();stopClock?.();const s=scenes[sceneIndex];return [[s?.title,s?.body,s?.choices?.map(c=>c.title)],!!lifeResumeUnresolved];});assert.deepEqual(z,[a,false],lord);}
 const old=await g.evaluate(()=>{const bad=[];for(let n=0;n<25;n++){life(n%2?"카이도":"빅맘","return");yearTune=11;buildResumableYear();lifeYearReplay.tune=11;yearTune=YEAR_TUNE;if(!scenes.length)continue;const a=keysNow().join();sceneIndex=0;
   const k=String(sceneKey(scenes[0]));showScene();if(String(sceneKey(scenes[0]))!==k)continue;saveGame(false);const q=keysNow().join();loadGame();stopClock?.();if(lifeResumeUnresolved||keysNow().join()!==q)bad.push([q,keysNow().join()]);}return bad;});
 assert.deepEqual(old,[]);
 assert.deepEqual(errs,[]);await b.close();console.log("PASS: 산하 해적단 — 우연한 싸움·배신 안내·통행세·쓰러진 사황·저장 복원");
})().catch(e=>{console.error(e);process.exit(1);});
