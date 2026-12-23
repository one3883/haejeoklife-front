/* node tools/test-admiral-events.cjs
 * 해군 대장·원수(admiral-events.js): 전용 사건의 글·선택·조건·복원, 어울리지 않는 사건 막기, 낮은 계급에는 그대로인지, 직접 고친 사건의 글. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("console",m=>{if(m.type()==="warning"&&/Admiral/.test(m.text()))errs.push(m.text());});
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  const o={text:[],err:[],offered:{},restored:[],leak:[],low:{},once:[]},A=AdmiralEvents,KEY=s=>String(sceneKey(s));
  const life=(rank,age=55)=>{do{begin();try{setAutoPlay(false);setTacOn(false);}catch{}stopClock?.();}while(["고대 거인족","루나리아족"].includes(p.race)||p.status==="천룡인");
   p.status="해군";p.job="해군";p.careerTrack=null;const L=careerLadder();p.rankTitle=rank;p.rankLevel=L.indexOf(rank);p.age=age;p.careerStartAge=17;p.combat=95;p.health=95;p.happiness=70;p.reputation=70;p.relationship=60;p.knowledge=60;p.flags.imuDefeated=false;p.flags.pendingDeath=null;p.flags.deathCause=null;};
  // 1) 글과 선택: 모든 사건의 모든 선택을 고르고 저장 복원까지 본다
  const real=seenCanon;
  const prep=e=>{life("원수");const st=p.flags.admiralEvents={done:{}};if(e.id==="survivor"){st.done.buster=48;st.burned=48;}if(e.id==="appointed"){st.done.appoint=48;st.young=48;}
   if(e.id==="flag")p.flags.imuDefeated=true;if(e.id==="warlord"){seenCanon=id=>id==="roger"?true:id==="reverie"?false:real(id);}};
  for(const e of A.EV){
   prep(e);const bodies=e.id==="appointed"?["stern","kind","young"].map(k=>{p.flags.admiralEvents={done:{appoint:48},[k]:48};return e.body(p);}):[e.body];
   for(const t of bodies)if(t.length<100||t.length>200||!/니다\.$/.test(t))o.text.push(e.id+" 본문 "+t.length);
   if(/상관/.test(bodies.join()))o.text.push(e.id+" 상관");
   for(const [t,d,f] of e.choices){if(t.length<4||t.length>16||!/다$/.test(t))o.text.push(t);if(d.length>25||/\d/.test(d))o.text.push(d);if(!f.log&&!f.fn)o.text.push("기록 "+t);}
   for(let i=0;i<e.choices.length;i++){seenCanon=real;prep(e);if(!A.ok(e,p)){o.err.push(e.id+i+" 조건 "+JSON.stringify([p.age,p.health,p.status,p.rankTitle,!!p.story,p.job,Object.keys(p.flags)]));break;}
    const s=fitScene(A.scene(e));if(!s){o.err.push(e.id+" 걸러짐");break;}
    const back=A.restore("adm_"+e.id);if(back?.title===s.title&&back.choices.length===s.choices.length)o.restored.push(e.id);
    try{s.choices[i].run();}catch(x){o.err.push(e.id+i+" "+x.message);}
    if(A.ok(e,p)||A.restore("adm_"+e.id))o.once.push(e.id);}
   seenCanon=real;
  }
  // 2) 실제 한 해 만들기: 대장·원수에게만 나오고 막은 사건은 나오지 않는다
  for(const [rank,start] of [["대장",38],["원수",51],["중장",38]])for(let n=0;n<14;n++){life(rank,start);
   for(let y=0;y<16;y++){p.age=start+y;p.status="해군";p.job="해군";p.rankTitle=rank;p.rankLevel=careerLadder().indexOf(rank);p.health=95;p.flags.pendingDeath=null;
    if(y%2)try{travelToRandom();}catch{}try{buildYearScenes();}catch(x){o.err.push("year "+x.message);continue;}
    for(const s of scenes.slice()){const k=KEY(s);if(rank!=="중장"&&A.blocked(k))o.leak.push(k);if(k.startsWith("adm_")){(o.offered[rank]??={})[k]=1;s.choices[y%s.choices.length].run();}}}}
  // 3) 섬 사건: 같은 섬에서 중장에게는 있고 대장에게는 없다
  for(const rank of ["중장","대장"]){life(rank,40);let n=0;for(const f of Object.values(PLACE_EVENTS)){try{for(const s of f()||[])if(s&&A.blocked(KEY(s)))n++;}catch{}}o.low[rank]=n;}
  // 4) 직접 고친 사건
  const txt=s=>s&&[s.title,s.body,...s.choices.map(c=>c.title+c.desc)].join("|");
  life("대장",45);o.top=[navyTrainingScene(),bigOpScene(),factionScene()].map(txt);life("중장",45);o.mid=[navyTrainingScene(),bigOpScene(),factionScene()].map(txt);
  o.enemy=enemyScene({id:1,name:"가나",power:10,rel:-50,npcId:1,alive:true,job:"해적",age:30}).title;
  // 5) 열매 루트의 해군 임관 제안
  o.route=[];for(const [id,stages] of Object.entries(S_ROUTES))for(let i=0;i<stages.length;i++){life("대장",45);p.fruit=id;p.sRoute={id,stage:i,next:0};let has;try{has=stages[i]().choices?.some(c=>c.navyOffer);}catch{continue;}if(!has)continue;
   p.fruitMastery=100;const s=sRouteScene();o.route.push([id,i,s===null,p.sRoute.stage===i+1]);life("소령",30);p.fruit=id;p.fruitMastery=100;p.sRoute={id,stage:i,next:0};o.route.at(-1).push(!!sRouteScene());}
  // 6) 마린포드
  life("대장",45);p.place={name:"마린포드",sea:"그랜드 라인 전반부",country:""};const M=new Set();for(let i=0;i<12;i++){p.age=40+i;const s=Marineford.offer();if(s){M.add(s.title+s.body);s.choices.at(-1).run();}}o.mf=[...M].join("|");
  return o;
 });
 console.log(JSON.stringify({offered:r.offered,low:r.low,route:r.route,enemy:r.enemy},null,1));
 assert.deepEqual(r.text,[]);assert.deepEqual(r.err,[]);assert.deepEqual(r.once,[]);assert.equal(r.restored.length,33);
 assert.deepEqual([...new Set(r.leak)],[]);assert(!r.offered["중장"]);assert(!r.offered["대장"].adm_appoint&&r.offered["원수"].adm_appoint);assert(Object.keys(r.offered["대장"]).length>=5);
 assert.equal(r.low["대장"],0);assert(r.low["중장"]>50);
 for(const t of r.top)assert(!/교관이 지부|맡겨질지도|승진|끌어들이려/.test(t),t);
 assert(/교관이 지부/.test(r.mid[0])&&/맡겨질지도/.test(r.mid[1])&&/승진/.test(r.mid[2]));assert(/^숙적/.test(r.enemy));
 assert(r.route.length>=3);for(const q of r.route)assert(q[2]&&q[3]&&q[4],q.join());
 assert(r.mf.length>200&&!/보조할 사람|평가하는 인사관|지도합니다/.test(r.mf),r.mf);
 assert.deepEqual(errs,[]);await b.close();console.log("PASS admiral events");
})().catch(e=>{console.error(e);process.exit(1);});
