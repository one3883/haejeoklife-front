/* node tools/test-royal-houses.cjs
 * 원작 왕가로 태어나기(royal-houses.js): 출생지별 성·가족·출생 연도, 글 규칙, 실제 연도 진행으로 전용 사건과 복원,
 * 세계의 소식에 따른 가족의 처지, 나라를 되찾기 전·후의 계승 문장과 즉위, 예전 저장·원작 인물·직접 지은 이름을 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("console",m=>{if(m.type()==="warning"&&/Royal houses/.test(m.text()))errs.push(m.text());});
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));await g.waitForFunction(()=>window.RoyalHouses&&window.CanonLife);
 const R=await g.evaluate(()=>{
  const o={text:[],log:[]},el=id=>document.getElementById(id);window.confirm=()=>true;window.alert=()=>{};
  const SEAT={nefertari:"알바나",riku:"드레스로자 왕도",kozuki:"꽃의 도읍"};
  const start=(seat,fam="왕족",name="")=>{el("sea").value="random";el("race").value="인간";el("family").value=fam;updatePlaceOptions();const q=[...el("birthplace").options].find(q=>q.textContent.startsWith(seat+" "));el("birthplace").value=q.value;el("charName").value=name;
   for(let i=0;i<20;i++){el("birthplace").value=q.value;begin();setAutoPlay(false);stopClock();if(!p.flags.deathCause)break;}p.health=90;return q.textContent;};
  try{
   // 1) 출생
   o.birth={};for(const k in SEAT){const label=start(SEAT[k]);const body=el("scene").textContent;
    const ys=[],ns=[];for(let i=0;i<25;i++){start(SEAT[k]);ys.push(p.birthYear);ns.push(p.name);}
    o.birth[k]=[p.flags.royalHouse,label.includes(RoyalHouses.HOUSES[k].label),body.includes(RoyalHouses.HOUSES[k].born),!/와 함께와/.test(body),ns.every(n=>n.startsWith(RoyalHouses.HOUSES[k].sur+" ")),Math.min(...ys)>=RoyalHouses.HOUSES[k].years[0]&&Math.max(...ys)<=RoyalHouses.HOUSES[k].years[1],NobleRoyal.summary(p),p.npcs.filter(n=>n.royalKin).map(n=>n.royalKin+n.age+"/"+(lifeCalendarYear()-n.royalBorn)).join()];}
   start(SEAT.riku,"왕족","루시");o.own=[p.name,p.flags.royalHouse];
   o.none=[];start(SEAT.riku,"귀족 가문");o.none.push(p.flags.royalHouse);start("시롭 마을");o.none.push(p.flags.royalHouse);
   for(const id of ["vivi","rebecca","momonosuke"]){CanonLife.setPending(id);begin();stopClock();o.none.push(p.flags.royalHouse,p.npcs.some(n=>n.royalKin)||undefined);}
   // 2) 글 규칙
   const mems=new Set();for(const e of RoyalHouses.EV){const bad=m=>o.text.push(e.key+": "+m);
    if(e.title.length<4||e.title.length>16)bad("제목");const body=typeof e.body==="function"?e.body(p):e.body;if(body.length<100||body.length>200)bad("본문 "+body.length);
    for(const [t,d] of e.choices){if(t.length<4||t.length>16||!/다$/.test(t))bad(t);if(d.length>25||/\d/.test(d))bad(d);}}
   // 3) 연도 진행: 세 선택지를 돌아가며 한 해씩
   o.life={};
   for(const k in SEAT)for(let c=0;c<3;c++){start(SEAT[k]);const home=p.place,got=[];let kin={};
    for(let a=1;a<=48;a++){p.age=a;p.health=95;p.happiness=60;p.money=Math.max(p.money,3e6);if(p.job!=="왕"){p.status="민간인";p.job=a<16?"아이":"무직";}p.place=home;p.sea=home.sea;delete p.worldMap?.voyage;
     try{}catch{}
     scenes=[];buildYearScenes();
     for(const e of CANON_EVENTS)if(p.canonSeen[e.id]===undefined&&(CHILDHOOD_CANON_AGE[e.id]??99)<=a)p.canonSeen[e.id]=a;
     if(a>=17){const e=nextCanonMilestone();if(e)p.canonSeen[e.id]=a;}
     RoyalHouses.sync();const more=[];const s0=RoyalHouses.offer();if(s0&&!scenes.some(s=>s.key===s0.key))more.push(s0);
     const n0=NobleRoyal.offer();if(n0&&!scenes.some(s=>s.key===n0.key))more.push(n0);
     for(const s of [...scenes,...more])if(/^nobr_/.test(s?.key||"")&&(!s.callbackValid||s.callbackValid())){
      if(!/envoy/.test(s.key)&&NobleRoyal.restore(s.key)?.body!==s.body)o.log.push("복원 "+s.key);
      if(s.body.length<95||s.body.length>210)o.text.push(s.key+" "+s.title+" "+s.body.length);
      got.push(a+":"+s.title);p.seenScenes[s.key]=a;s.choices[/^nobr_h_/.test(s.key)?c:0].run();
      if(/^nobr_h_/.test(s.key)&&RoyalHouses.restore(s.key))o.log.push("되풀이 "+s.key);}
     RoyalHouses.sync();
    }
    for(const n of p.npcs)if(n.royalKin)kin[n.royalKin]=(n.alive?"":"사망 ")+n.job;
    o.life[k+c]=[got,p.job,NobleRoyal.summary(p),kin];}
   // 소식이 실제로 적용되면 바로 다음 장면에 붙는다
   start(SEAT.riku);p.age=15;scenes=[{key:"x"},{key:"y"}];sceneIndex=0;(p.flags.canonNewsPending||={}).dressrosa_rule={age:15,completed:[]};applyCanonMilestone(CANON_EVENTS.find(e=>e.id==="dressrosa_rule"));o.news=scenes.map(s=>s.key);const near=RoyalHouses.offer().key;p.place=places.find(x=>x.name==="로그타운");o.news.push(near,RoyalHouses.offer().key);RoyalHouses.offer().choices[2].run();p.place=places.find(x=>x.name==="드레스로자 왕도");o.news.push(RoyalHouses.offer());
   // 4) 저장 왕복과 표시 없는 예전 저장
   start(SEAT.nefertari);p=JSON.parse(JSON.stringify(p));p.age=8;p.place=places.find(x=>x.name==="알바나");o.save=[RoyalHouses.offer()?.key];delete p.flags.royalHouse;o.save.push(RoyalHouses.offer(),NobleRoyal.summary(p),NobleRoyal.palaceChild(p));
   start(SEAT.riku);p.age=5;o.palace=[NobleRoyal.palaceChild(p),familyEarly()?.title];p.canonSeen.dressrosa_rule=9;o.palace.push(NobleRoyal.palaceChild(p));start(SEAT.kozuki);p.age=3;o.palace.push(NobleRoyal.palaceChild(p),familyEarly()?.title);
  }catch(e){o.err=e.stack;}
  return o;});
 await b.close();
 if(process.env.SHOW)console.log(JSON.stringify(R,null,1));
 if(R.err)throw Error(R.err);
 assert.deepEqual(errs,[]);assert.deepEqual(R.text,[]);assert.deepEqual(R.log,[]);
 for(const [k,l] of [["nefertari","네펠타리 왕가"],["riku","리쿠 왕가"],["kozuki","코즈키 가문"]]){assert.deepEqual(R.birth[k].slice(0,7),[k,true,true,true,true,true,l]);for(const q of R.birth[k][7].split(","))assert.match(q,/^[a-z]+(\d+)\/\1$/);}
 assert.deepEqual(R.own,["루시","riku"]);assert(R.none.every(x=>x==null),JSON.stringify(R.none));
 const want={nefertari:["왕궁 담 너머의 아이들","비를 훔친 왕이라는 소문","돌아오지 않은 아버지","선왕의 병상"],riku:["왕궁을 빼앗긴 밤","숨겨 온 이름","저녁이면 돌아가는 장난감","다시 걸린 왕가의 깃발","아버지가 벗은 왕관"],kozuki:["말하면 안 되는 이름","숨겨 온 이름","거꾸로 뜬 초승달","세월을 건너온 형제","모모노스케의 부탁"]};
 for(const k in want)for(let c=0;c<3;c++){const [got,job,sum]=R.life[k+c],t=got.map(x=>x.replace(/^\d+:/,""));for(const w of want[k])assert.equal(t.filter(x=>x===w).length,1,k+c+" "+w+" "+got);assert.equal(job,"왕");assert.match(sum,/의 (왕|쇼군)$/);}
 assert.match(R.life.nefertari0[3].cobra,/^사망/);assert.equal(R.life.nefertari0[3].vivi,"행방을 알 수 없음");
 assert.equal(R.life.riku0[3].dold,"드레스로자의 선왕");assert.equal(R.life.kozuki0[3].momonosuke,"코즈키 가문의 무사");
 assert.deepEqual(R.news,["x","nobr_h_night","y","nobr_h_night","nobr_h_far",null]);
 assert.deepEqual(R.save,["nobr_h_wall",null,"",true]);assert.deepEqual(R.palace,[true,"왕궁 발코니의 인사",false,false,"이불 속의 문장"]);
 console.log("PASS: 원작 왕가 — 네펠타리·리쿠·코즈키 출생과 가족, 전용 사건 10개, 계승·즉위, 예전 저장");
})().catch(e=>{console.error(e);process.exit(1);});
