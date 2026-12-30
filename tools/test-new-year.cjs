/* node tools/test-new-year.cjs
 * 2027 새해 한정 이벤트(new-year.js): 날짜 경계(한국 시간), 나이·장소 조건, 글과 선택의 대가, 회수, 한 인생 한 번,
 * 기간이 지난 뒤의 저장 복원, 예전 저장, 새해 복장과 출석 기록 분리, 화면. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
const URL="file://"+path.resolve(__dirname,"../index.html");
const IN="2027-01-02T12:00:00+09:00",BEFORE="2026-12-30T12:00:00+09:00",AFTER="2027-03-01T12:00:00+09:00";
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const errs=[],ctx=await b.newContext({viewport:{width:390,height:844}});
 const g=await ctx.newPage();g.on("dialog",d=>d.accept().catch(()=>{}));g.on("pageerror",e=>errs.push(e.message));g.on("console",m=>{if(m.type()==="warning"&&/New year/.test(m.text()))errs.push(m.text());});
 await g.route(/^https?:/,r=>r.abort());await g.clock.setFixedTime(new Date(IN));await g.goto(URL);await g.waitForFunction(()=>window.NewYear);
 await g.evaluate(()=>{
  window.life=(over={},place)=>{do{begin();try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();}while(p.status==="천룡인"||/노예/.test(p.job||"")||["고대 거인족","루나리아족"].includes(p.race)||p.story||p.flags.pendingDeath||p.health<=0);
   Object.assign(p,{age:25,health:80,happiness:60,relationship:40,money:5e6,status:"민간인",job:"상점 점원"},over);p.flags.newYear=undefined;delete p.flags.newYear;
   const w=places.find(x=>x.name===(place||"로그타운"));p.place={...w};if(p.worldMap)p.worldMap.voyage=null;p.seenScenes={};};
  window.keysNow=()=>scenes.map(s=>String(sceneKey(s)));
 });
 // 1) 날짜 경계: 한국 시간 12월 31일 0시부터 1월 10일 밤까지
 const edge=await g.evaluate(()=>["2026-12-30T23:59:59+09:00","2026-12-31T00:00:00+09:00","2027-01-10T23:59:59+09:00","2027-01-11T00:00:00+09:00","2025-12-31T12:00:00+09:00","2028-01-01T12:00:00+09:00"].map(d=>{
  life();NewYear.mark(p,Date.parse(d));return [NewYear.inSeason(Date.parse(d)),NewYear.offer().some(s=>s.key==="nyr_sunrise")];}));
 assert.deepEqual(edge,[[false,false],[true,true],[true,true],[false,false],[false,false],[false,false]]);
 // 2) 글·대가·우위 선택지
 const text=await g.evaluate(()=>{
  const bad=[],all=[],N=NewYear;const add=(id,title,body,ch)=>all.push([id,title,body,ch]);
  add("sunrise",N.SUNRISE.title,N.SUNRISE.body,N.SUNRISE.choices);
  for(const st of ["해적","해군","혁명군","민간인"]){life({status:st});for(const k of Object.keys(N.BACK)){const id=k.split("_")[0];p.flags.newYear={wish:{id,age:10,due:16}};const s=N.restore("nyr_back_"+k);add(k+st,s.title,s.body,N.BACK[k][2]);}}
  for(const [k,f] of Object.entries(N.FEAST))for(const r of f.rows)add(k,r[0],r[1],r[2]);
  const NUM=["h","hp","k","rel","r","c","m","g"];let keep=0,n=0;
  for(const [id,title,body,ch] of all){
   if(title.length<4||title.length>14||/[.!?]/.test(title))bad.push(id+" 제목 "+title);
   if(body.length<100||body.length>200||!/니다\.$/.test(body))bad.push(id+" 본문 "+body.length);
   if(/[가-힣]\((?:를|가|와|는|으)\)/.test(body))bad.push(id+" 조사");
   const v=ch.map(([t,d,e,risk])=>{n++;if(e.f||e.mem||e.wish)keep++;
    if(t.length<4||t.length>16||!/다$/.test(t))bad.push(t);if(d.length>25||/\d/.test(d))bad.push(d);
    for(const l of [e.log,risk?.e.log].filter(Boolean))if(l.length>40||/다$/.test(l))bad.push(l);if(!e.log)bad.push("기록 "+t);if(e.mem?.length>20)bad.push(e.mem);
    if(!risk&&!NUM.some(q=>e[q]<0))bad.push("대가 없음 "+t);
    return [...NUM.map(q=>(e[q]||0)+(risk?risk.chance*(risk.e[q]||0):0)),...["요리","의술","제작","장사"].map(s=>e.s?.[s]||0)];});
   v.forEach((x,i)=>v.forEach((y,j)=>{if(i!==j&&x.every((q,z)=>q>=y[z]))bad.push(id+" 우위 "+ch[i][0]+" > "+ch[j][0]);}));
  }
  return {bad:[...new Set(bad)],keep:keep/n};
 });
 assert.deepEqual(text.bad,[]);assert.ok(text.keep>=.4,"지속 효과 "+text.keep);
 // 3) 나이·신분·장소 조건
 const cond=await g.evaluate(()=>{
  const o={},has=(k,over,place)=>{life(over,place);NewYear.mark();return NewYear.offer().some(s=>s.key===k);};
  o.kid=[8,12].map(age=>has("nyr_sunrise",{age}));o.teen=has("nyr_sunrise",{age:18});o.old=[65,66].map(age=>has("nyr_sunrise",{age}));
  o.slave=has("nyr_sunrise",{status:"천룡인 소유 노예",job:"노예"});o.noble=has("nyr_sunrise",{status:"천룡인"});o.sea=has("nyr_sunrise",{},"어인섬");
  life();p.flags.impelDown={};NewYear.mark();o.prison=NewYear.offer().length;
  o.feast=[["wano","꽃의 도읍"],["wano","쿠리"],["fish","어인섬"],["elbaf","엘바프"],["elbaf","엘바프 항구"]].map(([k,w])=>has("nyr_feast_"+k,{},w));
  o.feastKid=has("nyr_feast_elbaf",{age:12},"엘바프");o.feastElse=has("nyr_feast_elbaf",{},"로그타운");
  const real=seenCanon;life({},"쿠리");NewYear.mark();seenCanon=()=>false;const a=NewYear.restore("nyr_feast_wano").title;seenCanon=()=>true;const c=NewYear.restore("nyr_feast_wano").title;seenCanon=real;
  life({race:"인간"},"어인섬");NewYear.mark();const e=NewYear.restore("nyr_feast_fish").title;p.race="어인";const f=NewYear.restore("nyr_feast_fish").title;o.alt=[a!==c,e!==f];
  // 소원 회수는 6년이 지나야, 한 번만
  o.gap=[];for(let i=0;i<40;i++){life({age:15+i%20});NewYear.mark();const s=NewYear.offer().find(s=>s.key==="nyr_sunrise");if(!s)continue;s.choices[i%4].run();const w=p.flags.newYear.wish;
   if(NewYear.offer().some(s=>s.key==="nyr_sunrise"))o.gap.push("두 번");
   const from=p.age;for(let y=1;y<=12;y++){p.age=from+y;p.health=80;const q=NewYear.offer().find(s=>/^nyr_back_/.test(s.key));if(q){if(y<6||y>10||!q.key.includes(w.id))o.gap.push([y,q.key]);q.choices[i%3].run();if(NewYear.offer().length)o.gap.push("다시");break;}if(y===12)o.gap.push("안 옴");}}
  // 처지에 따라 갈린다
  o.out={};for(const id of ["health","money","mates","dream"])o.out[id]=[1,0].map(ok=>{life({health:ok?90:30,money:ok?1e9:0,relationship:ok?90:10});p.npcs=[];p.completedDreams=ok?[{id:"x"}]:[];p.dream=null;p.standing={};p.flags.newYear={wish:{id,age:10,due:16}};return NewYear.offer().map(s=>s.key).join();});
  // 모든 선택이 오류 없이 돌고 돈은 0 밑으로 내려가지 않는다
  o.err=[];for(const st of ["해적","해군","혁명군","민간인"])for(const k of Object.keys(NewYear.BACK))for(let i=0;i<3;i++){life({status:st,money:10});const id=k.split("_")[0];p.flags.newYear={wish:{id,age:10,due:16}};const s=fitScene(NewYear.restore("nyr_back_"+k));try{s.choices[i].run();}catch(x){o.err.push(k+x.message);}if(!(p.money>=0)||!Number.isFinite(p.health)||!p.flags.newYear.back)o.err.push(k+i);}
  life({money:0});NewYear.mark();o.lock=lockReason(NewYear.restore("nyr_sunrise").choices[1]);
  return o;
 });
 assert.deepEqual([cond.kid,cond.teen,cond.old],[[false,false],true,[true,false]]);assert.deepEqual([cond.slave,cond.noble,cond.sea,cond.prison],[false,false,false,0]);
 assert.deepEqual(cond.feast,[true,true,true,true,true]);assert.deepEqual([cond.feastKid,cond.feastElse],[false,false]);assert.deepEqual(cond.alt,[true,true]);
 assert.deepEqual(cond.gap,[]);assert.deepEqual(cond.err,[]);assert.match(cond.lock,/돈이 모자/);
 for(const id of ["health","money","mates","dream"])assert.deepEqual(cond.out[id],[`nyr_back_${id}_good`,`nyr_back_${id}_bad`]);
 // 4) 실제 한 해를 만들고 저장 → 기간이 지난 뒤 새로고침해도 같은 사건
 const save=(key,setup)=>g.evaluate(([key,setup])=>{let i=0;for(;i<60;i++){life(...setup);buildResumableYear();const n=keysNow().indexOf(key);if(n>=0){sceneIndex=n;break;}}if(i===60)return null;showScene();saveGame(false);return {title:scenes[sceneIndex].title,choices:scenes[sceneIndex].choices.map(c=>c.title)};},[key,setup]);
 const load=async t=>{await g.clock.setFixedTime(new Date(t));await g.reload();await g.waitForFunction(()=>window.NewYear);return g.evaluate(()=>{loadGame();stopClock?.();const s=scenes[sceneIndex];return {title:s?.title,choices:s?.choices?.map(c=>c.title),season:NewYear.inSeason(),wrong:!!lifeResumeUnresolved};});};
 const again=()=>g.evaluate(()=>{window.life=(over={},place)=>{do{begin();try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();}while(p.status==="천룡인"||/노예/.test(p.job||"")||["고대 거인족","루나리아족"].includes(p.race)||p.story||p.flags.pendingDeath||p.health<=0);Object.assign(p,{age:25,health:80,happiness:60,relationship:40,money:5e6,status:"민간인",job:"상점 점원"},over);delete p.flags.newYear;const w=places.find(x=>x.name===(place||"로그타운"));p.place={...w};if(p.worldMap)p.worldMap.voyage=null;p.seenScenes={};};window.keysNow=()=>scenes.map(s=>String(sceneKey(s)));});
 for(const [key,setup] of [["nyr_sunrise",[{}]],["nyr_feast_wano",[{},"쿠리"]],["nyr_feast_fish",[{},"어인섬"]],["nyr_feast_elbaf",[{},"엘바프 항구"]]]){
  await g.clock.setFixedTime(new Date(IN));await again();const a=await save(key,setup);assert.ok(a,key+" 안 나옴");const z=await load(AFTER);assert.deepEqual([z.title,z.choices,z.season,z.wrong],[a.title,a.choices,false,false],key);
 }
 // 기간에 빈 소원은 기간 뒤에도 돌아오고, 그 장면도 복원된다
 await again();const late=await g.evaluate(()=>{for(let i=0;i<40;i++){life({age:40});p.flags.newYear={open:30,done:{sunrise:30},wish:{id:"mates",age:30,due:37}};buildResumableYear();const n=keysNow().findIndex(k=>/^nyr_/.test(k));if(n>=0){sceneIndex=n;showScene();saveGame(false);return {title:scenes[n].title,choices:scenes[n].choices.map(c=>c.title),keys:keysNow().filter(k=>/^nyr_/.test(k))};}}return null;});
 assert.ok(late&&late.keys.length===1&&/^nyr_back_mates_/.test(late.keys[0]),JSON.stringify(late));const z=await load(AFTER);assert.deepEqual([z.title,z.choices],[late.title,late.choices]);
 // 5) 기간 밖: 새 사건도 기록도 생기지 않는다. 기간 전에 저장한 해는 기간에 열어도 그대로다
 for(const t of [BEFORE,AFTER]){await load(t);await again();const n=await g.evaluate(()=>{let n=0;for(let i=0;i<30;i++){life({age:13+i},["로그타운","쿠리","어인섬","엘바프"][i%4]);buildResumableYear();n+=keysNow().filter(k=>/^nyr_/.test(k)).length+(p.flags.newYear?1:0);}return [n,NewYear.claim(),[...document.querySelectorAll("button")].filter(b=>/새해 선물/.test(b.textContent)&&!b.hidden).length];});assert.deepEqual(n,[0,false,0],t);}
 await load(BEFORE);await again();const old=await g.evaluate(()=>{life();buildResumableYear();sceneIndex=0;showScene();saveGame(false);return keysNow().join();});
 await g.clock.setFixedTime(new Date(IN));await g.reload();await g.waitForFunction(()=>window.NewYear);const now=await g.evaluate(()=>{loadGame();stopClock?.();return [scenes.map(s=>String(sceneKey(s))).join(),!!lifeResumeUnresolved,p.flags.newYear===undefined];});assert.deepEqual(now,[old,false,true]);
 // 6) 복장: 출석 기록은 그대로, 기간이 지나도 남는다
 const D="haejeoklife_daily_v1";
 await g.evaluate(D=>{localStorage.setItem(D,JSON.stringify({days:3,last:"2027-01-01",picked:[],ticket:1,pack:0,lotto:0}));},D);
 await g.reload();await g.waitForFunction(()=>window.NewYear);await again();
 const before=await g.evaluate(D=>localStorage.getItem(D),D);
 const btn=g.locator("button:visible",{hasText:"새해 선물"}).first();await btn.scrollIntoViewIfNeeded();if(process.env.SHOT)await g.screenshot({path:process.env.SHOT+"-start.png"});await btn.click();
 const box=await g.locator(".ny-box").boundingBox();assert.ok(box.x>=0&&box.x+box.width<=390&&box.y>=0&&box.y+box.height<=844,JSON.stringify(box));
 await g.click("text=새해 하오리 받기");assert.match(await g.textContent(".ny-box"),/하오리를 받았습니다/);if(process.env.SHOT)await g.screenshot({path:process.env.SHOT+".png"});
 await g.keyboard.press("Escape");assert.equal(await g.locator("#newYearOverlay").count(),0);
 const gift=await g.evaluate(D=>{life();return [CharacterAppearance.ownsLoot(p,"newyear"),NewYear.claim(),localStorage.getItem(D),DailyReward.choices().some(x=>x.id==="newyear"),DailyReward.pick("newyear"),CharacterAppearance.awardLoot(p,"newyear")];},D);
 assert.deepEqual(gift,[true,false,before,false,false,null]);
 await g.evaluate(()=>{CharacterAppearance.equipLoot(p,"newyear");buildResumableYear();showScene();saveGame(false);});await load(AFTER);
 assert.deepEqual(await g.evaluate(()=>[CharacterAppearance.ownsLoot(p,"newyear"),p.look.lootEquipped,NewYear.owned()]),[true,"newyear",true]);
 await again();assert.equal(await g.evaluate(()=>{life();return CharacterAppearance.ownsLoot(p,"newyear");}),true);
 assert.deepEqual(errs,[]);await b.close();console.log("PASS new year");
})().catch(e=>{console.error(e);process.exit(1);});
