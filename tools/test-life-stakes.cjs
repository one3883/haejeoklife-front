/* 인생의 고비·꿈 막대·임펠다운 3년·가지 않은 길. 실행: node tools/test-life-stakes.cjs */
const path=require("path"),{chromium}=require("playwright");let n=0;const ok=(v,m)=>{if(!v)throw Error("실패: "+m);n++;};
(async()=>{
 const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.route(/^https?:/,r=>r.abort());const url="file://"+path.resolve(__dirname,"../index.html");
 await page.goto(url);await page.waitForTimeout(1200);
 const prep=()=>page.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};begin();setAutoPlay(false);
  window.__set=(o={})=>{Object.assign(p,{age:29,status:"해적",job:"해적",health:90,happiness:50,combat:20,knowledge:10,relationship:20,reputation:10,money:100000,bounty:50000000,bountyIssued:true,npcs:[],vessel:makeVessel("캐러벨","새벽호"),crew:"새벽 해적단",dream:null,traits:{용기:0,신중:0,선량:0,야심:0},eventArchive:[]},o);
   for(const k of ["impelDown","crisis","fellow","epithet","road","pendingDeath","deathCause","tokiFuture"])delete p.flags[k];p.race="인간";p.fruit=null;p.place=places.find(d=>d.name==="로그타운");p.sea=p.place.sea;scenes=[{key:"t0",title:"t",body:"t",choices:null}];sceneIndex=0;finished=false;};});
 await prep();
 /* 1. 고비 */
 const c=await page.evaluate(()=>{const L=LifeStakes,o={},shape=s=>({t:s.title.length,b:s.body.length,ch:s.choices.map(c=>[c.title.length,c.desc.length]),bad:/undefined|null|NaN/.test(s.body+s.choices.map(c=>c.desc))});
  __set();const weak=L.CRISES[0],s=L.crisisScene(p);o.weak=L.odds(p,weak,"front");o.text=[shape(s)];o.same=L.crisisScene(p).body===s.body;o.re=L.restore("lst_crisis_29")?.body===s.body;
  __set({combat:70,knowledge:60,money:9e6,relationship:60,eventArchive:[{age:24,t:"24세 — 검은 배의 습격",pick:"맞서 싸운다"}]});for(let i=0;i<3;i++)makeNpc({role:"동료",rel:80});o.strong=L.odds(p,weak,"front");o.bonds=L.odds(p,weak,"bonds");const g=L.crisisScene(p);o.text.push(shape(g));o.mem=/24세의 '검은 배의 습격'에서 '맞서 싸운다'를/.test(g.body);o.ally=g.body.includes(p.npcs[0].name);
  const foe=makeNpc({role:"원수",name:"가르단",rel:5});o.grudge=L.odds(p,weak,"front")<o.strong;const e=L.crisisScene(p);o.foe=e.body.includes(foe.name);L.settle(p,weak,"bonds",{name:foe.name,id:foe.id},true);o.role=foe.role;o.once=L.crisisScene(p)===null;o.res=scenes[1]?.key;o.resRe=L.restore(scenes[1].key)?.body===scenes[1].body;
  // 지면 살아남고, 상대가 원수로 남아 다음 고비에 돌아온다
  __set({health:12});L.settle(p,weak,"front",{name:"정부의 추적대",id:null},false);const en=p.npcs.find(k=>k.role==="원수");o.lose=[p.health>=10,!!en];p.age=39;const two=L.crisisScene(p);o.back=two.title+two.body.includes("지난 고비에서 당신을 꺾었던 "+en.name);
  __set({money:1000000});L.crisisScene(p).choices[2].run();o.pay=[p.money,p.health,p.flags.crisis.done[29].won];
  // 못 나오는 때: 나이 전·수감·노예·천룡인·늦은 나이
  __set({age:28});o.no=[L.crisisScene(p)];__set();p.flags.impelDown={level:1,age:28};o.no.push(L.crisisScene(p));__set({job:"노예"});o.no.push(L.crisisScene(p));__set({status:"천룡인"});o.no.push(L.crisisScene(p));__set({age:34});o.no.push(L.crisisScene(p));__set({age:32});o.late=!!L.crisisScene(p);
  for(const st of ["해군","혁명군","사이퍼 폴","민간인"]){__set({status:st,job:st==="민간인"?"상인":st});o.text.push(shape(L.crisisScene(p)));}
  __set({age:49});for(const a of [29,39])(p.flags.crisis||={done:{}}).done[a]={won:true};L.settle(p,L.CRISES[2],"front",{name:"해적 잔당",id:null},true);render();o.title=document.getElementById("job").textContent;
  __set();buildYearScenes();o.built=scenes.filter(s=>s.key==="lst_crisis_29").length;return o;});
 ok(c.strong>=c.weak+.4&&c.bonds>.6&&c.weak<.35&&c.grudge,"준비한 만큼 승산이 오름 "+JSON.stringify([c.weak,c.strong,c.bonds]));
 ok(c.same&&c.re&&c.mem&&c.ally&&c.foe&&c.role==="친구"&&c.once&&c.res==="lst_crisis_result_29"&&c.resRe,"과거·동료·원수가 돌아옴 "+JSON.stringify(c));
 ok(c.lose.every(Boolean)&&c.back==="서른의 끝, 두 번째 고비true","지면 다음 고비로 이어짐 "+c.back);ok(c.pay.join()==="650000,90,false","값을 치르고 넘김 "+c.pay);
 ok(c.no.every(x=>x===null)&&c.late&&c.built===1,"나오는 때 "+JSON.stringify(c.no)+c.built);ok(/세 고비를 넘은 자/.test(c.title),"별명 표시 "+c.title);
 for(const t of c.text)ok(t.t<=16&&t.b<=420&&!t.bad&&t.ch.every(x=>x[0]<=16&&x[1]<=36),"고비 문장 "+JSON.stringify(t));
 /* 2. 임펠다운 */
 const j=await page.evaluate(()=>{const o={end:{},years:[]};
  // 준비 없이 버텨도 3년째에 반드시 끝을 고른다
  for(let t=0;t<12;t++){__set({age:25,health:12});ImpelDownCapture("해군 본부");p.flags.impelDown.level=6;let y=0;
   while(p.flags.impelDown&&y<6){y++;p.age++;annualDrift();normalize();if(p.health<=0||deathRisk()>0){o.dead=true;break;}buildYearScenes();const f=scenes.find(s=>s.key==="impel_final");if(f){f.choices[t%3].run();break;}}
   o.years.push(y);const k=p.health<=0?"처형":p.flags.impelDown?"남음":p.npcs.some(n=>n.role==="원수")?"거래":"탈옥";o.end[k]=(o.end[k]||0)+1;if(k==="처형")o.cause=deathDetails().type;}
  __set({age:30});ImpelDownCapture("해군");p.age=31;buildYearScenes();o.chance=[scenes.length===2&&scenes.some(s=>s.key==="impel_plan")];p.age=32;buildYearScenes();o.chance.push(scenes.length===2&&scenes.some(s=>/impel_(rescue|group|solo)/.test(s.key)));
  __set({age:30});ImpelDownCapture("해군");p.age=45;buildYearScenes();o.old=scenes.map(s=>s.key);const f=scenes[0];o.shape=[f.title.length,f.body.length,f.choices.map(c=>[c.title.length,c.desc.length])];o.re=ImpelDown.restore({key:"impel_final",choices:[]})?.title;
  // 탈옥 → 동료 또는 별명
  const esc=()=>{const r=Math.random;Math.random=()=>0;scenes=[{key:"x"}];sceneIndex=0;try{attemptSignalEscape();}finally{Math.random=r;}return scenes.find(s=>s.key==="lst_fellow");};
  const a=esc();o.fc=a.choices.length;o.fre=LifeStakes.restore("lst_fellow")?.body===a.body;const v=p.vessel.crew;a.choices[0].run();const m=p.npcs.find(n=>n.role==="동료");o.fellow=[!!m,m?.isCrewCompanion,p.vessel.crew===v+1,!p.flags.epithet,LifeStakes.fellowScene(p)===null,p.status];
  __set();ImpelDownCapture("해군");p.vessel=null;const b=esc();b.choices.at(-1).run();o.nick=p.flags.epithet;
  __set({status:"해군",job:"해군"});ImpelDownCapture("해군");o.full=esc().choices.length;
  __set({money:1000000,bounty:80000000});const mate=makeNpc({role:"동료",rel:60});ImpelDownCapture("해군");p.age+=3;buildYearScenes();scenes.at(-1).choices[1].run();o.deal=[p.money,p.bounty,mate.rel,p.status,p.job,scenes[sceneIndex+1]?.key];return o;});
 ok(!j.dead&&j.years.every(y=>y<=3)&&!j.end.남음&&j.end.거래>=4&&j.end.처형>=4&&/임펠다운/.test(j.cause),"3년 안에 끝남 "+JSON.stringify(j));
 ok(j.chance.every(Boolean),"1년째 준비·2년째 탈옥 기회 "+j.chance);
 ok(j.old.join()==="impel_final"&&j.re==="처형대 앞의 세 갈래"&&j.shape[0]<=14&&j.shape[1]<=260&&j.shape[2].every(x=>x[0]<=16&&x[1]<=32),"오래 갇힌 옛 저장 "+JSON.stringify([j.old,j.shape]));
 ok(j.fc===2&&j.fre&&j.fellow.slice(0,5).every(Boolean)&&j.fellow[5]==="해적"&&j.nick==="지옥을 걸어 나온 자"&&j.full===1,"탈옥 뒤 동료·별명 "+JSON.stringify(j));
 ok(j.deal.join()==="500000,40000000,48,해적,해적,impel_dealt","거래의 대가 "+j.deal);
 /* 3. 꿈 막대·표시 */
 const d=await page.evaluate(()=>{const o={};__set({age:25});p.dream={id:"swordsman",since:18,status:"진행"};render();o.bar=document.querySelector("#dreamPin summary").innerText;
  const show=(cs)=>{scenes=[{key:"t1",title:"t",body:"t",choices:cs}];sceneIndex=0;setEvent("t","t",cs,"올해의 사건");return [...document.querySelectorAll("#choices .choice")].map(b=>!!b.querySelector(".dream-tag"));};
  o.tag=show([{title:"검을 휘두른다",desc:"",run:()=>{sk("검술",3);}},{title:"낮잠을 잔다",desc:"",run:()=>{p.health+=3;}}]);
  o.all={};for(const id of Object.keys(DREAMS)){p.dream={id,since:18,status:"진행"};render();o.all[id]=document.querySelector("#dreamPin summary").innerText.replace(/\n/g," | ");}
  p.dream=null;render();o.none=document.querySelector("#dreamPin summary").innerText;o.noneTag=LifeStakes.helpsDream({title:"a",run:()=>{p.combat+=1}});return o;});
 if(process.env.SHOW)console.log(d.all);
 ok(/세계 최고의 검사 \d+%/.test(d.bar)&&/다음: 다즈 보네스와 결투/.test(d.bar)&&/준비 \d\/5/.test(d.bar),"꿈 막대 "+d.bar);
 ok(d.tag.join()==="true,false"&&!d.noneTag&&/정하지 않음/.test(d.none),"꿈 표시 "+JSON.stringify(d.tag));
 for(const [k,v] of Object.entries(d.all))ok(/%/.test(v)&&!/undefined|null|NaN/.test(v),"막대 "+k+" "+v);
 for(const w of [320,360,1280]){await page.setViewportSize({width:w,height:740});const f=await page.evaluate(()=>{p.dream={id:"fairy_vearth",since:18,status:"진행"};render();const e=document.getElementById("dreamPin");document.getElementById("log").scrollIntoView();const r=e.getBoundingClientRect();return {top:r.top,right:r.right,h:r.height,side:document.documentElement.scrollWidth>innerWidth,y:scrollY};});ok(f.y>100&&Math.abs(f.top)<=1&&f.right<=w&&f.h<=78&&!f.side,"맨 위 고정 "+w+" "+JSON.stringify(f));}
 await page.setViewportSize({width:360,height:740});
 /* 4. 가지 않은 길 */
 const r=await page.evaluate(()=>{const o={};__set({age:40});p.flags.roadsMissed={};const cs=[{title:"해군에 지원한다"},{title:"고향에 남는다"}];LifeStakes.chose(p,cs[1],cs,"18세 — 진로 선택");o.miss=p.flags.roadsMissed.navy;
  LifeStakes.chose(p,cs[0],cs,"x");p.health=0;p.flags.deathCause={type:"전투 중 사망",detail:"싸움 끝에 쓰러졌습니다."};die();const bs=[...document.querySelectorAll("#untakenRoads button")];o.n=bs.length;o.first=bs[0].innerText;o.ids=bs.map(b=>b.dataset.road);o.pin=!!document.getElementById("dreamPin");
  bs[1].click();bs[0].click();o.pick=localStorage.getItem(LifeStakes.KEY);o.on=bs.map(b=>b.getAttribute("aria-pressed")).join();return o;});
 ok(r.miss?.pick==="해군에 지원한다"&&r.n===3&&/정의의 제복/.test(r.first)&&/'해군에 지원한다'를 고르지/.test(r.first)&&r.pick==="navy"&&r.on==="true,false,false"&&!r.pin,"가지 않은 길 "+JSON.stringify(r));
 await page.reload();await page.waitForTimeout(1200);
 const b=await page.evaluate(()=>{window.confirm=()=>true;const o={note:document.getElementById("nextRoad")?.innerText};window.__rankingChallengePending=true;begin();o.rank=[!!p.flags.road,localStorage.getItem(LifeStakes.KEY)];clearSave();begin();setAutoPlay(false);
  o.road=p.flags.road?.id;o.sk=p.kid.skills.무투술;o.left=localStorage.getItem(LifeStakes.KEY);p.age=12;const s=LifeStakes.roadScene(p);o.shape=[s.title.length,s.body.length];o.re=LifeStakes.restore("lst_road")?.body===s.body;s.choices[0].run();o.follow=p.flags.road.follow&&LifeStakes.roadScene(p)===null;p.age=18;p.race="인간";p.status="민간인";p.kid.dream=null;o.dream=adultDreamIds()[0];clearSave();begin();o.next=!!p.flags.road;return o;});
 ok(/정의의 제복/.test(b.note)&&!b.rank[0]&&b.rank[1]==="navy"&&b.road==="navy"&&b.sk>=10&&b.left===null&&b.shape[0]<=14&&b.re&&b.follow&&!b.next,"다음 인생의 시작 조건 "+JSON.stringify(b));
 ok(b.dream==="navy_hero"||b.dream===undefined,"따라간 길의 꿈이 먼저 "+b.dream);
 /* 5. 저장했다가 이어하기 */
 await prep();
 for(const kind of ["crisis","prison","fellow"]){
  const before=await page.evaluate(kind=>{const age=kind==="crisis"?28:30;Object.assign(p,{age,status:"해적",job:"해적",crew:"새벽 해적단",health:90,combat:50,money:1000000,vessel:makeVessel("캐러벨","새벽호")});p.place=places.find(d=>d.name==="로그타운");p.sea=p.place.sea;p.fruit=null;p.race="인간";
   if(kind==="prison"){ImpelDownCapture("해군");p.age=32;}normalize();
   p.age++;buildResumableYear();if(kind==="fellow"){p.flags.fellow={age:p.age,level:3,cap:true};scenes.splice(1,0,LifeStakes.fellowScene(p));}
   const i=scenes.findIndex(s=>s.key===({crisis:"lst_crisis_29",prison:"impel_final",fellow:"lst_fellow"})[kind]);const s=scenes[i];sceneIndex=i;showScene();saveGame(false);return {i,title:s?.title,body:s?.body};},kind);
  ok(before.i>=0,kind+" 장면이 나옴");
  await page.reload();await page.waitForTimeout(1200);
  const after=await page.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};loadGame();return {t:document.getElementById("eventTitle").textContent,b:document.getElementById("scene").textContent,n:document.querySelectorAll("#choices .choice").length};});
  ok(after.t.includes(before.title)&&after.b===before.body&&after.n>=2,"이어하기 "+kind+" "+JSON.stringify([before.title,after]));
  await page.evaluate(()=>clearSave());await prep();
 }
 const bad=errors.filter(e=>!/kakao|gtag|fetch|NetworkError/i.test(e));ok(!bad.length,"페이지 오류 "+bad.join(" | "));
 await browser.close();console.log("PASS: 인생의 고비·임펠다운·꿈 막대·가지 않은 길 "+n+"개");
})().catch(e=>{console.error(e);process.exit(1);});
