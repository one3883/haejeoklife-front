const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm");
const E=require("../elder-legacy.js");
const make=(extra={})=>({age:60,health:90,happiness:50,reputation:40,relationship:45,money:5000000,status:"민간인",job:"은퇴자",flags:{},dream:{status:"달성"},place:{name:"항구 A",sea:"이스트 블루"},visitedPlaces:["항구 A","항구 B","항구 C"],npcs:[],...extra});
function harness(initial){
 let P=initial, follow, random=0, won=true, count=0, battleThrows=false;
 const history=[],news=[],achievements=[],travel=[];
 const A={current:()=>P,random:()=>random,log:t=>history.push(t),news:t=>news.push(t),achievement:t=>achievements.push(t),followUp:s=>follow=s,makePupil:(spec={})=>{const n={id:"p"+(++count),name:"제자"+count,alive:true,age:16,power:22,rel:65,job:spec.job,aff:spec.aff};P.npcs.push(n);return n;},battles:[],battle:foe=>{A.battles.push(foe);if(battleThrows)throw new Error("tactical suspend");return won;},canTravel:n=>n==="항구 B",travel:n=>{travel.push(n);return true;},transferCrew:(p,n,x)=>{p.status="민간인";p.job="은퇴자";p.flags.ownCrew=false;p.crew=null;p.vessel=null;n.isCrewCompanion=false;n.title="선장";}};
 const adapter=E.createAdapter(A);
 function choose(s,match){assert.ok(s,"scene missing");const c=s.choices.find(c=>c.title.includes(match));assert.ok(c,match+" absent: "+s.choices.map(c=>c.title));return c.run();}
 return {battles:A.battles,get P(){return P},scene:()=>adapter.scene(P),tick:()=>adapter.tick(P),choose,follow:()=>follow,go:()=>{P.age=P.flags.elderLegacy.nextAge;return adapter.scene(P)},state:()=>P.flags.elderLegacy,history,news,achievements,travel,rng:n=>random=n,win:n=>won=n,suspend:n=>battleThrows=n,reload:()=>{P=JSON.parse(JSON.stringify(P));return adapter.scene(P)}};
}
assert.equal(E.eligible(make({age:59})),false);
assert.equal(E.eligible(make({story:true})),false);
assert.equal(E.eligible(make({dream:{status:"진행"}})),false);
assert.equal(E.eligible(make({flags:{storyFinale:{completed:true}}})),false);
assert.equal(E.eligible(make()),true);
{
 const h=harness(make({flags:{retirementCareer:{job:"해적"}}}));let sc=h.scene();assert.equal(h.choose(sc,"해적왕을 키운다"),true);assert.equal(h.choose(sc,"해적왕을 키운다"),false);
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
// 제자의 길은 스승의 경력을 따른다
{
 const texts=sc=>[sc.title,sc.body,...sc.choices.map(c=>c.title+" "+c.desc)].join(" ");
 // 해군 출신: 해군 원수의 길, 현상금 없음
 const h=harness(make({flags:{retirementCareer:{job:"해군"}}}));let sc=h.scene();
 assert.ok(!texts(sc).includes("해적왕"),texts(sc));h.choose(sc,"해군을 키운다");sc=h.follow();
 assert.match(sc.body,/해군이 되고 싶다/);h.choose(sc,"받아들인다");
 const n=h.P.npcs[0];assert.equal(n.job,"해군 훈련생");assert.equal(n.aff,"해군");
 sc=h.go();assert.ok(!/해적|출항/.test(texts(sc)),texts(sc));h.choose(sc,"무예의 기초");
 h.choose(h.go(),"추천서");h.choose(h.go(),"입대를 허락");assert.equal(n.job,"해군");assert.equal(n.title,"해군 본부 사관");assert.equal(n.bounty,undefined);
 assert.ok(h.news.some(x=>/임관/.test(x)));
 h.rng(0);for(let i=0;i<4;i++)h.choose(h.go(),"전략을 조언");
 assert.equal(n.rank,"해군 원수");assert.ok(h.achievements.includes("해군 원수의 스승"));assert.ok(!h.achievements.some(a=>/해적왕|사황/.test(a)));
 sc=h.go();assert.match(sc.title,/원수/);h.choose(sc,"마지막 대련");assert.equal(h.state().pupil.final,true);
 assert.ok(!h.history.some(t=>/해적|\(를\)|\(가\)/.test(t)),h.history.join(" / "));
}
{
 // 의사 출신 민간인: 의사의 길, 전투 없음
 const h=harness(make({flags:{retirementCareer:{job:"의사"}}}));let sc=h.scene();
 h.choose(sc,"의사를 키운다");sc=h.follow();assert.match(sc.body,/의술을 배우게/);h.choose(sc,"받아들인다");
 const n=h.P.npcs[0];assert.equal(n.job,"의사 견습");assert.equal(n.aff,"민간인");assert.equal(n.discArt,"의술");
 sc=h.go();assert.match(sc.body,/의술 /);assert.match(sc.body,/안목 /);h.choose(sc,"의술의 기초");
 h.choose(h.go(),"도구를 마련");h.choose(h.go(),"독립을 허락");
 sc=h.follow();assert.equal(sc.title,"첫 진료소의 안내판");assert.equal(h.state().pupil.rank,-1);h.choose(sc,"처방을 물려준다");
 assert.equal(h.state().pupil.legacy.style,"heir");assert.equal(n.job,"의사");assert.equal(n.aff,"민간인");assert.equal(n.title,"독립한 의사");
 h.rng(1);h.choose(h.go(),"스스로의 도전");h.choose(h.go(),"스스로의 도전");
 sc=h.go();assert.match(sc.title,/위기/);const hp=h.P.health;h.choose(sc,"직접 찾아가");
 assert.equal(h.battles.length,0,"craft path never fights");assert.equal(h.P.health,hp-6);
 h.rng(0);while(h.state().pupil.rank<4)h.choose(h.go(),"전략을 조언");
 assert.equal(n.rank,"세계 제일의 의사");assert.ok(h.achievements.includes("세계 제일의 의사의 스승"));
 sc=h.go();h.choose(sc,"솜씨 겨루기");assert.equal(h.battles.length,0);assert.equal(h.state().pupil.final,true);
 assert.ok(!h.history.concat(h.news).some(t=>/해적|해군|\(를\)|\(가\)/.test(t)),h.history.concat(h.news).join(" / "));
}
{
 // 혁명군: 공개 신문에 합류 소식이 실리지 않음
 const h=harness(make({status:"혁명군",job:"혁명군"}));h.choose(h.scene(),"혁명가를 키운다");h.choose(h.follow(),"받아들인다");
 h.choose(h.go(),"무예의 기초");h.choose(h.go(),"무예의 기초");const before=h.news.length;h.choose(h.go(),"합류를 허락");
 assert.equal(h.news.length,before);assert.equal(h.P.npcs[0].aff,"혁명군");
}
{
 // 기술 위주 은퇴자: 가장 뛰어난 기술의 길 / 예전 저장의 제자: 해적의 길 유지
 const cook=harness(make({kid:{skills:{요리:70,검술:10}},knowledge:20}));assert.ok(cook.scene().choices.some(c=>c.title==="다음 세대의 요리사를 키운다"));
 const old=harness(make({flags:{elderLegacy:{v:1,turn:3,nextAge:60,focus:"pupil",pupil:{npc:"o1",skill:40,haki:5,ship:false,rank:-1,losses:0,attempts:0,successes:0,final:false},business:null,crew:null,visited:[],titles:{},defenses:0,record:[]}},npcs:[{id:"o1",name:"옛제자",alive:true,age:20,power:40,rel:70,role:"제자"}]}));
 const sc=old.scene();assert.ok(sc.choices.some(c=>c.title==="검술의 기초를 가르친다"));assert.ok(sc.choices.some(c=>c.title==="제자의 출항을 허락한다"));
 // 예전 방식의 학문 제자가 있으면 그 기예를 잇는다
 const scholar=harness(make({knowledge:80,npcs:[{id:"s1",name:"학도",alive:true,age:19,power:10,rel:70,role:"제자",discArt:"학문"}]}));
 scholar.choose(scholar.scene(),"학자를 키운다");scholar.choose(scholar.follow(),"학도의 꿈");
 assert.equal(scholar.state().pupil.path.art,"학문");assert.equal(scholar.P.npcs[0].discArt,"학문");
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
assert.ok(html.includes('elder-legacy.js?v=pupilPaths1'));assert.ok(html.includes('makePupil:(spec={})=>'));assert.ok(html.includes('elderLegacyAdapter.scene(p)'));assert.ok(html.includes('elderLegacyAdapter.tick(p)'));
assert.ok(!html.includes('discipleScenes(pool)'));assert.ok(!html.includes('heirScene(pool)'));assert.ok(!html.includes('heir: (title) =>'));assert.ok(html.includes('D.saga_disciple_indep = () => null'));
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(m[2].trim()&&!m[1].includes("ld+json"))new vm.Script(m[2]);
console.log("Elder legacy: pupil, title loss/recovery, five businesses, crew succession/background reports, genuine revisit, save/reload and integration passed.");

// 민간 제자의 첫 가게: 물려줄지 밀어줄지에 따라 메뉴판·손님 반응·성공률이 달라진다
{
 const texts=sc=>[sc.title,sc.body,...sc.choices.map(c=>c.title+" "+c.desc)].join(" ");
 const run=(style)=>{
  const h=harness(make({flags:{retirementCareer:{job:"요리사"}}}));
  h.choose(h.scene(),"요리사를 키운다");h.choose(h.follow(),"받아들인다");const n=h.P.npcs[0];
  h.choose(h.go(),"기초");h.choose(h.go(),"독립을 허락");
  let sc=h.follow();assert.equal(sc.title,"첫 가게의 메뉴판");assert.match(sc.body,/첫 줄에는 무엇을 올릴까요/);
  assert.ok(!/\(를\)|\(을\)|\(가\)/.test(texts(sc)),texts(sc));
  const rel=n.rel;h.choose(sc,style==="heir"?"대표 요리를 물려준다":"제자의 요리를 밀어준다");
  const x=h.state().pupil;assert.equal(x.rank,0);assert.equal(x.legacy.style,style);
  if(style==="own")assert.equal(n.rel,Math.min(100,rel+6));
  // 다음 보고: 가게 방문 선택지가 있고, 성공률이 방식에 따라 다르다
  sc=h.go();assert.match(sc.body,style==="heir"?/스승의 솜씨를 잇는 가게/:/자기 솜씨로 선 가게/);
  const pct=Number(sc.body.match(/예상 성공률: (\d+)%/)[1]);
  assert.ok(sc.choices.some(c=>c.title==="제자의 가게에 들른다"));
  h.choose(sc,"가게에 들른다");const v=h.follow();assert.equal(v.title,n.name+"의 가게");
  assert.match(v.body,/메뉴판/);assert.ok(v.body.includes(style==="heir"?"★ 스승의 "+x.legacy.sig:"★ "+x.legacy.own),v.body);
  assert.match(v.body,style==="heir"?/옛 단골/:/망설이는/);
  h.choose(v,"조용히");assert.equal(x.legacy.seen,0);assert.ok(!x.visiting);
  sc=h.go();assert.ok(!sc.choices.some(c=>c.title==="제자의 가게에 들른다"),"one visit per stage");
  // 이름이 난 뒤의 방문: 메뉴판과 반응이 바뀐다
  h.rng(0);h.choose(sc,"전략을 조언");h.choose(h.go(),"전략을 조언");assert.equal(x.rank,2);
  h.choose(h.go(),"가게에 들른다");const v2=h.follow();
  if(style==="heir"){assert.match(v2.body,/오늘의 특선/);assert.match(v2.body,/줄을 섭니다/);}
  else{assert.ok(!v2.body.includes("스승의 "+x.legacy.sig));assert.match(v2.body,/바다를 건너옵니다/);}
  h.choose(v2,style==="heir"?"한 수 거든다":"쓴소리를");
  while(x.rank<4)h.choose(h.go(),"전략을 조언");
  sc=h.go();h.choose(sc,"축하한다");h.choose(h.go(),"성장 돕기");sc=h.follow();assert.match(sc.title,/요리사의 스승/);
  h.choose(sc,"가게에 들른다");const v4=h.follow();
  assert.match(v4.body,style==="heir"?/원조 스승의/:/흉내 낸 가게들/);
  if(style==="own")assert.ok(v4.body.includes("스승의 "+x.legacy.sig+" (한정)"));
  assert.ok(!h.history.concat(h.news).some(t=>/\(를\)|\(을\)|\(가\)|해적/.test(t)),h.history.join(" / "));
  return pct;
 };
 const heir=run("heir"),own=run("own");assert.ok(heir>own,"heir starts easier "+heir+" vs "+own);
}
console.log("elder legacy shop checks passed");
