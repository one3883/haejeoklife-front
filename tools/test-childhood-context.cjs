/* Run: node tools/test-childhood-context.cjs — 어린 시절 사건이 종족·사는 곳·해·가정에 맞는지, 부상이 -8을 넘지 않는지. */
"use strict";
const assert=require("node:assert/strict"),path=require("path"),{chromium}=require("playwright");
(async()=>{
 const b=await chromium.launch(),g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));await g.route(/^https?:/,r=>r.abort());
 await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  begin();try{setAutoPlay(false);}catch{}
  const sea={"어인섬":["그랜드 라인 전반부","어인섬"],"엔젤 아일랜드":["그랜드 라인 전반부","스카이피아"],"엘바프":["신세계","엘바프"]};
  const at=(name,race,year,age,family="평범한 가정")=>{const s=sea[name]||["이스트 블루",""];p.place={name,sea:s[0],country:s[1]};p.sea=s[0];p.race=race;p.birthYear=year;p.age=age;p.family=family;p.fruit=null;p.school=false;p.canonSeen={};p.health=90;p.money=500;};
  const place=k=>kidPlacePool().find(e=>e.key==="kid_"+k),out={};
  at("엘바프","거인족",1503,8);out.giant=place("p_elbaph").body;at("엘바프","인간",1503,8);out.small=place("p_elbaph").body;
  at("어인섬","인어",1503,8);out.fish=place("s_gl").body;at("엔젤 아일랜드","스카이피안",1503,8);out.sky=place("s_gl").body;at("알바나","인간",1503,8);p.sea="그랜드 라인 전반부";out.gl=place("s_gl").body;
  const has=(n,k,y,a)=>{at(n,"인간",y,a);return !!place(k);};
  out.years=[has("시모츠키 마을","p_dojo",1500,6),has("시모츠키 마을","p_dojo",1503,7),has("코코야시 마을","p_bellemere",1500,6),has("코코야시 마을","p_bellemere",1503,7),has("시롭 마을","p_usopp",1500,6),has("시롭 마을","p_usopp",1504,10),has("알바나","p_sandgang",1500,7),has("알바나","p_sandgang",1504,8),has("알바나","p_sandgang",1506,14)];
  at("시롭 마을","인간",1504,10);out.alone=place("p_usopp").body;p.age=13;out.crew=place("p_usopp").body;
  at("유바","인간",1504,8);out.yuba=place("p_sandgang").body;
  at("후샤 마을","인간",1503,11);out.home=kidDreamScene().body;p.school=true;out.school=kidDreamScene().body;
  // 모든 선택을 여러 번 골라 부상 상한과 글을 본다
  const random=Math.random;out.worst={};out.swim=[];out.errors=[];
  for(const race of ["인간","인어"])for(const roll of [0.001,0.24,0.29,0.999])for(const family of ["어부 가정","상인 가문","고아원"]){
   at("후샤 마을",race,1503,11,family);const pools=[...kidCorePool(),...kidFamilyPool(),...kidTeenPool()];
   for(const e of pools)for(const c of e.choices||[]){at("후샤 마을",race,1503,11,family);const n=(p.logs||p.log||[]).length;Math.random=()=>roll;try{c.run();}catch(x){out.errors.push(e.key+":"+x.message);}Math.random=random;const d=p.health-90;if(d<-8)out.worst[e.key]=d;}
  }
  at("후샤 마을","인간",1503,3,"고아원");Math.random=random;const early=new Set();for(let i=0;i<300;i++){p.seenScenes={};for(const e of kidEarlyYear(3))early.add(e.body);}out.orphan=[...early].filter(x=>/가족의 (품|손)/.test(x));
  at("후샤 마을","인간",1503,8,"상인 가문");const t=kidFamilyPool().find(e=>e.key==="kid_f_trade");p.money=10;t.choices[1].run();out.trade=p.money;
  return out;
 });
 assert(!/작은 당신/.test(r.giant)&&/작은 당신/.test(r.small));assert(/해류/.test(r.fish)&&/구름바다/.test(r.sky)&&/땡볕/.test(r.gl));
 assert.deepEqual(r.years,[false,true,false,true,false,true,false,true,false]);
 assert(/혼자/.test(r.alone)&&/꼬마 셋/.test(r.crew)&&!/수도의 골목/.test(r.yuba));assert(!/학교/.test(r.home)&&/학교/.test(r.school));
 assert.deepEqual(r.worst,{});assert.deepEqual(r.errors,[]);assert.deepEqual(r.orphan,[]);assert.equal(r.trade,0);assert.deepEqual(errs,[]);
 await b.close();console.log("PASS childhood context");
})().catch(e=>{console.error(e);process.exit(1);});
