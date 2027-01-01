/* node tools/test-canon-grade-a.cjs
 * A등급으로 올린 로·사보·야마토·사카즈키·핸콕: 글 길이, 원작대로·다른 길로 끝까지 산 인생의 이정표와 엔딩, 자기 소식 문장, 저장 복원. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  const M=CanonMilestones,o={len:[],life:{},news:{}},start=id=>{clearSave();CanonLife.setPending(id);begin();setAutoPlay(false);stopClock();};
  const live=(id,pick)=>{start(id);const got=[];
   for(let a=1;a<45;a++){p.age=a;p.health=95;p.flags.pendingDeath=null;p.flags.deathCause=null;const tell=id==="hancock"&&{10:"tiger",22:"sabaody",24:"marineford",32:"reverie"}[a];if(tell)p.canonSeen[tell]=a;if(a===16&&p.job==="학생")p.job="무직";
    const s=M.due(p);if(!s)continue;const i=+s.key.split("_").pop();got.push(i);if(M.restore(s.key)?.title!==s.title)o.len.push(["복원",s.key]);s.choices[pick].run();}
   return {got,status:p.status,end:M.ending(p)};};
  for(const id of ["law","sabo","yamato","akainu","hancock"]){
   for(const x of M.MS[id].slice(id==="hancock"?0:2)){if(x.body.length<100||x.body.length>200||x.title.length<4||x.title.length>14)o.len.push(x.title);
    for(const c of [x.canon,x.alt])if(c[0].length>16||c[1].length>25||/\d/.test(c[1]))o.len.push(c[0]);}
   o.life[id]=[M.grade(id),live(id,0),live(id,1)];
  }
  const ev=id=>CANON_EVENTS.find(e=>e.id===id);
  start("sabo");o.news.sabo=canonNewsText(ev("reverie")).body;p.status="혁명군";o.news.saboRevo=canonNewsText(ev("reverie")).body;
  start("akainu");o.news.akainu=canonNewsText(ev("newera")).body;start("zoro");o.news.zoro=canonNewsText(ev("newera")).body+canonNewsText(ev("reverie")).body;
  clearSave();return o;
 });
 await b.close();assert.deepEqual(errs,[]);assert.deepEqual(r.len,[]);
 for(const [id,[gr,c,a]] of Object.entries(r.life))console.log(id,gr,JSON.stringify(c.got),c.status,"|",JSON.stringify(a.got),a.status,"|",a.end.split("\n").pop());
 const E={law:["은인의 이름을 짊어진 죽음의 외과의","원작과 다른 생명을 살린 의사"],sabo:["형제의 불꽃을 이은 혁명군의 참모총장","원작과 다른 자유를 찾은 귀족의 아들"],yamato:["약속의 날을 지켜 낸 귀신섬의 무사","원작과 다른 바다를 고른 귀신의 아이"],hancock:["두려움을 딛고 섬을 지킨 해적 여제","원작과 다른 바다에서 마음을 연 쿠자의 전사"],akainu:["철저한 정의를 끝까지 관철한 붉은 개","원작과 다른 정의를 고른 해군"]};
 for(const id in E){const [gr,c,a]=r.life[id];assert.equal(gr,"A");assert.equal(c.got.length,id==="yamato"?10:id==="hancock"?12:9,id);assert.ok(c.end.includes(E[id][0]),id);assert.ok(a.end.includes(E[id][1]),id+a.end);}
 assert.equal(r.life.law[1].status,"해적");assert.equal(r.life.sabo[1].status,"혁명군");assert.equal(r.life.akainu[1].status,"해군");
 assert.equal(r.life.hancock[1].status,"해적");assert.deepEqual(r.life.hancock[2].got,[0,4,5]);
 assert.deepEqual(r.life.law[2].got,[0,2,3,1,4,7]);for(const i of [3,4,6,7,8])assert.ok(!r.life.sabo[2].got.includes(i));for(const i of [7,8,9])assert.ok(!r.life.yamato[2].got.includes(i));
 assert.ok(!r.life.akainu[2].got.some(i=>[1,3,4,5,6,7,8].includes(i)));
 assert.doesNotMatch(r.news.sabo,/사보/);assert.match(r.news.saboRevo,/혁명군인 당신을 범인으로/);assert.doesNotMatch(r.news.akainu,/사카즈키/);assert.match(r.news.zoro,/사카즈키[\s\S]*사보/);
 console.log("canon grade A OK");
})().catch(e=>{console.error(e);process.exit(1);});
