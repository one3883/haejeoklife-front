const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm");
const E=require("../elder-legacy.js");
const make=(extra={})=>({age:60,health:90,happiness:50,reputation:40,relationship:45,money:5000000,status:"민간인",job:"은퇴자",flags:{},dream:{status:"달성"},place:{name:"항구 A",sea:"이스트 블루"},visitedPlaces:["항구 A","항구 B","항구 C"],npcs:[],...extra});
function harness(initial){
 let P=initial, follow, random=0, won=true, count=0, battleThrows=false;
 const history=[],news=[],achievements=[],travel=[];
 const A={current:()=>P,random:()=>random,log:t=>history.push(t),news:t=>news.push(t),achievement:t=>achievements.push(t),followUp:s=>follow=s,makePupil:()=>{const n={id:"p"+(++count),name:"제자"+count,alive:true,age:16,power:22,rel:65};P.npcs.push(n);return n;},battle:()=>{if(battleThrows)throw new Error("tactical suspend");return won;},canTravel:n=>n==="항구 B",travel:n=>{travel.push(n);return true;},transferCrew:(p,n,x)=>{p.status="민간인";p.job="은퇴자";p.flags.ownCrew=false;p.crew=null;p.vessel=null;n.isCrewCompanion=false;n.title="선장";}};
 const adapter=E.createAdapter(A);
 function choose(s,match){assert.ok(s,"scene missing");const c=s.choices.find(c=>c.title.includes(match));assert.ok(c,match+" absent: "+s.choices.map(c=>c.title));return c.run();}
 return {get P(){return P},scene:()=>adapter.scene(P),tick:()=>adapter.tick(P),choose,follow:()=>follow,go:()=>{P.age=P.flags.elderLegacy.nextAge;return adapter.scene(P)},state:()=>P.flags.elderLegacy,history,news,achievements,travel,rng:n=>random=n,win:n=>won=n,suspend:n=>battleThrows=n,reload:()=>{P=JSON.parse(JSON.stringify(P));return adapter.scene(P)}};
}
assert.equal(E.eligible(make({age:59})),false);
assert.equal(E.eligible(make({story:true})),false);
assert.equal(E.eligible(make({dream:{status:"진행"}})),false);
assert.equal(E.eligible(make({flags:{storyFinale:{completed:true}}})),false);
assert.equal(E.eligible(make()),true);
{
 const h=harness(make());let sc=h.scene();assert.equal(h.choose(sc,"해적왕을 키운다"),true);assert.equal(h.choose(sc,"해적왕을 키운다"),false);
 sc=h.follow();assert.ok(h.choose(sc,"받아들인다"));assert.equal(h.P.npcs.length,1);
 h.choose(h.go(),"검술의 기초");h.choose(h.go(),"패기를 가르친다");
 const money=h.P.money;h.choose(h.go(),"선박을 마련");assert.equal(h.P.money,money-300000);
 h.choose(h.go(),"출항을 허락");assert.equal(h.state().pupil.rank,0);
 h.rng(1);h.choose(h.go(),"스스로의 도전");h.choose(h.go(),"스스로의 도전");
 sc=h.go();assert.match(sc.title,/위기/);h.suspend(true);
 assert.throws(()=>h.choose(sc,"직접 출항"),/tactical suspend/);assert.equal(h.state().pupil.losses,2);assert.equal(h.state().pupil.rank,0);
 h.suspend(false);h.choose(sc,"직접 출항");assert.equal(h.state().pupil.rank,1);
 h.rng(0);for(let i=0;i<3;i++)h.choose(h.go(),"전략을 조언");
 assert.equal(h.state().pupil.rank,4);assert.equal(h.P.npcs[0].rank,"해적왕");assert.ok(h.achievements.includes("해적왕의 스승"));
 sc=h.go();h.reload();assert.equal(h.choose(sc,"마지막 대련"),false);h.choose(h.scene(),"마지막 대련");assert.equal(h.state().pupil.final,true);
}
{
 const h=harness(make({flags:{bestSword:true}}));h.choose(h.scene(),"신세대를 만난다");h.win(false);h.choose(h.follow(),"칭호를 걸고");assert.equal(h.P.flags.bestSword,false);assert.equal(E.badge(h.P),"전 세계 최강의 검사");assert.equal(h.P.dream.status,"달성");
 h.choose(h.go(),"신세대를 만난다");h.win(true);h.choose(h.follow(),"탈환전");assert.equal(h.P.flags.bestSword,true);assert.equal(E.badge(h.P),"세계 최강의 검사");
 const k=harness(make({flags:{raftel:true,pirateKingAchieved:true}}));k.choose(k.scene(),"신세대를 만난다");k.win(false);k.choose(k.follow(),"칭호를 걸고");assert.equal(k.P.flags.raftel,true);assert.equal(E.badge(k.P),"전 해적왕");
}
for(const name of ["검술 도장","술집","조선소","고아원","학교"]){
 const h=harness(make());h.choose(h.scene(),"사업을 시작");const sc=h.follow(),cash=h.P.money;h.choose(sc,name);assert.ok(h.P.money<cash);assert.equal(h.state().business.name,name);assert.equal(h.choose(sc,name),false);
 const after=h.P.money;h.choose(h.go(),"직접 운영");assert.equal(h.P.money>after,!["고아원","학교"].includes(name));
 h.choose(h.go(),"시설을 개선");assert.equal(h.state().business.level,2);
 h.go();h.P.place.name="다른 항구";const remote=h.scene();assert.ok(!remote.choices.some(c=>c.title==="직접 운영한다"));h.choose(remote,"직원에게");
}
{
 const h=harness(make({money:1}));h.choose(h.scene(),"사업을 시작");assert.equal(h.choose(h.follow(),"조선소"),false);assert.equal(h.P.money,1);assert.equal(h.state().business,null);
 h.P.money=2000000;h.P.status="해적";h.P.job="해적";assert.equal(h.choose(h.follow(),"조선소"),false);assert.equal(h.P.money,2000000);
}
{
 const n={id:"c1",name:"동료",age:30,alive:true,role:"동료",power:65,rel:85,isCrewCompanion:true};
 const h=harness(make({status:"해적",job:"해적",rankTitle:"선장",crew:"항해단",vessel:{name:"범선",crew:8},flags:{ownCrew:true},npcs:[n]}));
 h.choose(h.scene(),"다음 선장을 정한다");h.choose(h.follow(),"선장직을 넘긴다");
 assert.equal(h.P.status,"민간인");assert.equal(h.P.vessel,null);assert.equal(h.state().crew.captain,n.id);assert.equal(h.state().crew.crewCount,8);
 h.win(false);h.choose(h.go(),"전투를 돕는다");assert.equal(h.state().crew.losses,1);
 h.choose(h.go(),"다른 활동");h.P.age=h.state().crew.nextReport;h.tick();assert.equal(h.state().crew.victories,1);h.tick();assert.equal(h.state().crew.victories,1);
 n.alive=false;h.tick();assert.equal(h.state().crew.closed,true);
}
{
 const n={id:"f1",name:"친구",alive:true,home:"항구 B",rel:65};
 const h=harness(make({npcs:[n]}));h.choose(h.scene(),"인연을 돌아본다");h.choose(h.follow(),"항구 B");let sc=h.follow();h.choose(sc,"다시 항해한다");assert.deepEqual(h.travel,["항구 B"]);assert.equal(h.P.place.name,"항구 A");h.P.place.name="항구 B";
 h.choose(h.go(),"옛 인연과 마을");assert.equal(n.rel,72);assert.deepEqual(h.P.visitedPlaces,["항구 A","항구 B","항구 C"]);assert.deepEqual(h.state().visited,["항구 B"]);
 h.choose(h.go(),"인연을 돌아본다");h.choose(h.follow(),"항구 C");h.choose(h.follow(),"편지로");assert.deepEqual(h.travel,["항구 B"]);assert.equal(h.P.place.name,"항구 B");
}
const html=fs.readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
assert.ok(html.includes('elder-legacy.js?v=1'));assert.ok(html.includes('elderLegacyAdapter.scene(p)'));assert.ok(html.includes('elderLegacyAdapter.tick(p)'));
assert.ok(!html.includes('discipleScenes(pool)'));assert.ok(!html.includes('heirScene(pool)'));assert.ok(!html.includes('heir: (title) =>'));assert.ok(html.includes('D.saga_disciple_indep = () => null'));
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(m[2].trim()&&!m[1].includes("ld+json"))new vm.Script(m[2]);
console.log("Elder legacy: pupil, title loss/recovery, five businesses, crew succession/background reports, genuine revisit, save/reload and integration passed.");
