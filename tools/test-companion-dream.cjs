/* Run: node tools/test-companion-dream.cjs */
"use strict";
const assert=require("node:assert/strict"),D=require("../companion-dream-core.js").createRegistry([require("../companion-dream-strawhat.js")]);
function fixture(overrides={}){
 let p={name:"테스트",age:18,alive:true,health:80,combat:75,knowledge:75,happiness:60,status:"민간인",job:"어부",flags:{},dream:{id:D.ID,status:"진행"},canonSeen:{luffy_departure:18},place:{name:"로그타운"},npcs:[],...overrides},won=true,fights=0,awards=[],news=[],moves=[];
 const route=D.createAdapter({player:()=>p,blockedTravel:()=>false,captainRank:()=>5,hasPlace:()=>true,ensureShip:name=>{p.ship=name;},suspendShip:()=>{p.ship=null;},arrive:name=>{moves.push(name);p.place={name};return true;},join:ship=>{p.crew=D.CREW;p.status="해적";p.rankTitle="선원";p.rankLevel=1;p.ship=ship;return true;},leave:()=>{p.status="민간인";p.crew=null;},battle:()=>{fights++;return won;},standing:()=>{},log:()=>{},achievement:x=>awards.push(x),news:x=>news.push(x)});
 return {p,route,awards,news,moves,get fights(){return fights;},loss:()=>won=false,win:()=>won=true,year:()=>p.age++,save:()=>{p=JSON.parse(JSON.stringify(p));return p;}};
}
const allNews={luffy_departure:18,sabaody:19,return:20,dressrosa:20,totland:21,wano:22,egghead:23};
const f=fixture();let p=f.p;
assert.equal(D.progress(p),0);
const first=f.route.scene();assert.equal(first.key,"companion_dream_join");
first.choices[0].run();assert(D.member(p));assert.equal(p.ship,"고잉 메리호");assert.equal(D.progress(p),1/8);
first.choices[0].run();assert.equal(f.awards.length,1);assert.equal(f.route.scene(),null);
f.year();let role=f.route.scene();assert.equal(role.key,"companion_dream_1");role.choices[0].run();assert.equal(p.flags.companionDream.role,"전투원");
f.year();const task=f.route.scene();f.loss();task.choices[0].run();assert.equal(p.flags.companionDream.step,2);assert.equal(p.flags.companionDream.stones.length,0);assert.equal(f.route.scene(),null);
f.year();f.win();f.route.scene().choices[0].run();assert.equal(p.flags.companionDream.step,3);
f.year();assert.equal(f.route.scene(),null);assert(D.guidance(p).missing.includes("드레스로자 세계의 소식"));
Object.assign(p.canonSeen,allNews);
{const x=f.route.scene();assert.equal(x.key,"companion_dream_3");x.choices[0].run();x.choices[0].run();f.year();assert.equal(p.flags.companionDream.step,6);}
assert.equal(p.flags.companionDream.stones.length,3);
assert.equal(D.ship(p),"사우전드 써니호");
p=f.save();assert.equal(f.route.restore("companion_dream_6").key,"companion_dream_6");
f.loss();f.route.scene().choices[0].run();assert.equal(p.flags.companionDream.step,6);assert.equal(p.flags.companionDream.stones.length,3);
f.year();f.win();f.route.scene().choices[0].run();assert.equal(p.flags.companionDream.stones.length,4);assert.equal(p.rankTitle,"간부");assert.equal(p.rankLevel,3);
f.year();p.combat=40;p.knowledge=40;assert.equal(f.route.scene().title,"꿈을 앞둔 마지막 준비");f.route.scene().choices[0].run();assert.equal(p.flags.companionDream.step,7);
f.year();p.combat=80;f.loss();f.route.scene().choices[0].run();assert(!D.done(p));assert(!f.moves.includes("라프텔"));
f.year();f.win();f.route.scene().choices[0].run();assert(D.done(p));assert.equal(D.progress(p),1);assert.equal(p.place.name,"라프텔");assert.equal(f.news.length,1);assert(!p.flags.pirateKingAchieved);assert(!p.flags.raftel);assert(!p.flags.emperor);assert.equal(f.route.scene(),null);
f.route.syncWorld();assert.equal(p.place.name,"라프텔");f.year();f.route.syncWorld({annual:true});assert.equal(p.place.name,"엘바프");
for(const overrides of [{story:{}},{age:15},{flags:{luffyDead:true}},{flags:{tokiFuture:{}}},{flags:{ownCrew:true}},{flags:{emperor:true}},{status:"해군"},{fruit:"고무고무 열매"},{canonSeen:{}},{canonSeen:{luffy_departure:18,sabaody:19}},{dream:{id:"pirate_king",status:"진행"}}])assert.equal(fixture(overrides).route.scene(),null,JSON.stringify(overrides));
const late=fixture({canonSeen:allNews,place:{name:"다른 섬"}});late.route.scene().choices[0].run();assert.equal(late.p.place.name,"엘바프");assert.equal(late.p.ship,"사우전드 써니호");
console.log("PASS: join, refusal gates, role, battle losses, news gates, four clues, save restore, final preparation, finale and personal-title safeguards");

const daily=fixture();daily.route.scene().choices[0].run();const d=daily.route.daily();d.choices[0].run();assert.equal(daily.p.combat,78);assert.equal(daily.route.daily(),null);d.choices[0].run();assert.equal(daily.p.combat,78);daily.year();daily.year();daily.year();daily.route.daily().choices.find(c=>c.title==="일당과 작별하고 내 길을 걷는다").run();assert(!D.member(daily.p));assert.equal(daily.route.scene(),null);daily.year();assert.equal(daily.route.scene().key,"companion_dream_join");console.log("PASS: ordinary crew life cooldown, departure and rejoining");

const journey=fixture();journey.route.scene().choices[0].run();
assert.equal(D.roster(journey.p).length,5);
assert(D.supportReady(journey.p));assert(D.isCrewFoe(journey.p,"삼도류 검사 롤로노아 조로"));assert(D.isCrewFoe(journey.p,"'검은다리' 상디"));assert(!D.isCrewFoe(journey.p,"밀짚모자 해적단을 습격한 해적"));
for(const key of ["voyage","island_move_offer","ship_offer","job_yonko","warlord_offer","warlord_law_battle","childhood_luffy_reunion","sanji_meet","fan_letter_sabaody","darkdark_crew","nidhogg_luffy","sroute_청룡_1","island_opportunity_raid","blade_zoro","expo_act","직업을 바꿀 기회"])assert(!D.sceneAllowed(journey.p,key),key);
for(const key of ["canon_sabaody","companion_dream_2","companion_dream_training","companion_dream_sanji_training","intervention_dress","fam_child_birth","job_navytrain"])assert(D.sceneAllowed(journey.p,key),key);
assert(D.sceneAllowed(fixture().p,"voyage"));assert(!D.isCrewFoe(fixture().p,"루피"));
journey.year();assert(journey.route.syncWorld({annual:true}));assert.equal(journey.p.place.name,"리버스 마운틴");
journey.route.syncWorld({annual:true});assert.equal(journey.p.place.name,"리버스 마운틴");
journey.p.canonSeen.crocodile=journey.p.age;journey.route.syncWorld();assert.equal(journey.p.place.name,"알바나");assert.equal(D.roster(journey.p).length,7);journey.p.flags.companionDream.tales={crocodile:"won"};journey.route.syncWorld();assert.equal(journey.p.place.name,"모크 타운");
journey.p.canonSeen.enies=journey.p.age;journey.route.syncWorld();assert.equal(journey.p.place.name,"에니에스 로비");assert.equal(journey.p.ship,"고잉 메리호");journey.p.flags.companionDream.tales.enies="won";journey.route.syncWorld();assert.equal(journey.p.place.name,"워터 세븐");assert.equal(journey.p.ship,"사우전드 써니호");assert.equal(D.roster(journey.p).length,8);
journey.p.canonSeen.sabaody=journey.p.age;journey.route.syncWorld();assert(D.separated(journey.p));assert(!D.supportReady(journey.p));assert.equal(journey.p.ship,null);assert(D.roster(journey.p).every(n=>n.storyAway&&!n.mapFollow));
const train=journey.route.training();assert.equal(train.key,"companion_dream_training");train.choices[0].run();train.choices[0].run();assert.equal(journey.p.flags.companionDream.trainingTurns,1);assert.equal(journey.route.training(),null);
journey.year();journey.route.training().choices[1].run();assert.equal(journey.p.flags.companionDream.trainingTurns,2);journey.year();assert(journey.route.training());for(let i=2;i<8;i++){journey.p.health=80;journey.route.training().choices[0].run();journey.year();}assert.equal(journey.route.training(),null);
journey.p.canonSeen.return=journey.p.age;journey.route.syncWorld();assert.equal(journey.p.place.name,"샤본디 제도");assert(D.supportReady(journey.p));assert.equal(journey.p.ship,"사우전드 써니호");
journey.p.canonSeen.dressrosa=journey.p.age;journey.route.syncWorld();assert.equal(journey.p.place.name,"드레스로자 왕도");journey.p.flags.companionDream.tales.dressrosa="won";journey.route.syncWorld();assert.equal(journey.p.place.name,"조우");
journey.p.canonSeen.totland=journey.p.age;journey.route.syncWorld();assert.equal(journey.p.place.name,"홀케이크 아일랜드");journey.p.flags.companionDream.step=5;journey.route.syncWorld();assert.equal(journey.p.place.name,"꽃의 도읍");
journey.p.canonSeen.wano=journey.p.age;journey.route.syncWorld();assert.equal(journey.p.place.name,"꽃의 도읍");journey.p.flags.companionDream.step=6;journey.route.syncWorld();assert.equal(journey.p.place.name,"에그헤드");assert.equal(D.roster(journey.p).length,10);
journey.p.canonSeen.egghead=journey.p.age;journey.route.syncWorld();assert.equal(journey.p.place.name,"엘바프");
const moved=journey.moves.length;journey.route.syncWorld();assert.equal(journey.moves.length,moved);
console.log("PASS: crew-only guards, fixed roster, stopovers, ship transition, two training turns, reunion and news-linked routes");

/* Test-only second profile; not included in the live game. */
const Core=require("../companion-dream-core.js"),Strawhat=require("../companion-dream-strawhat.js");
const other=Core.define("test_crew",({news})=>({
 crew:"시험 해적단",ending:"시험 선장의 동료",totalSteps:2,
 readyWorld:p=>news(p,"test_departure"),port:()=>"시험 항구",ship:()=>"시험 선박",
 phase:()=>"test",legs:{test:["시험 항구","시험 섬"]},
 crewDefs:[["test_captain","시험 선장","선장",30,80,null]],gates:{},names:["합류","선장의 꿈"],
 worldHint:()=>"시험 출항 소식",isCrewFoe:(p,foe)=>foe==="시험 선장"||foe==="시험 해적단",
 joinScene:()=>({title:"시험 합류",body:"시험 합류 사건",tags:["Test"],sdId:"test_captain",accept:"시험 해적단에 합류"}),
 stepScene:({step,make,task,advance,complete})=>step===1?make("시험 목표","선장의 꿈을 이룬다.","test_captain",[task("완료","",q=>{if(advance(q,step,10,"test_clue"))complete(q);})]):null,
 dailyScene:()=>({title:"시험 일상",body:"시험 선원과 함께",tags:["Test"],sdId:"test_captain"}),
 duties:({choice,guarded,valid,finish})=>[choice("시험 선원과 수련","",guarded(valid,q=>finish(q,2,3,0)))]
}));
const multi=Core.createRegistry([Strawhat,other]);
let q={age:20,name:"다중 루트",alive:true,health:80,status:"민간인",job:"어부",flags:{},dream:{id:multi.ID,status:"진행"},canonSeen:{luffy_departure:20,test_departure:20},place:{name:"시험 항구"},npcs:[],combat:50,knowledge:50,happiness:50};
const multiAwards=[];
const m=multi.createAdapter({player:()=>q,hasPlace:()=>true,arrive:name=>{q.place={name};return true;},join:(ship,crew,id)=>{assert.equal(id,"test_crew");q.status="해적";q.crew=crew;q.ship=ship;return true;},leave:()=>{q.status="민간인";q.crew=null;},ensureShip:name=>{q.ship=name;},captainRank:()=>5,achievement:x=>multiAwards.push(x),log:()=>{}});
assert.equal(multi.routeId(q),null);assert.equal(multi.progress(q),0);assert.equal(multi.member(q),false);
const choose=m.scene();assert.equal(choose.key,"companion_dream_select");assert.equal(choose.choices.length,2);
assert.equal(m.restore(choose.key).key,choose.key);choose.choices[1].run();choose.choices[0].run();
assert.equal(multi.routeId(q),"test_crew");assert.equal(m.scene().title,"시험 합류");
const j=m.scene();j.choices[0].run();j.choices[0].run();assert(multi.member(q));assert.equal(q.crew,"시험 해적단");assert.equal(multi.crewName(q),"시험 해적단");assert.equal(q.ship,"시험 선박");assert.equal(multi.progress(q),.5);
assert.equal(multi.roster(q).length,1);assert.equal(multi.roster(q)[0].canonId,"test_captain");assert.equal(multi.roster(q)[0].id,"test_crew_crew_test_captain");
assert(multi.isCrewFoe(q,"시험 선장"));assert(!multi.isCrewFoe(q,"루피"));assert(!multi.sceneAllowed(q,"job_recruit"));assert(multi.sceneAllowed(q,"childhood_luffy_reunion"));assert(!q.flags.knewLuffy);
assert.equal(m.daily().title,"시험 일상");m.daily().choices[0].run();assert.equal(q.combat,53);assert.equal(m.daily(),null);
q.age++;assert(m.syncWorld({annual:true}));assert.equal(q.place.name,"시험 섬");
q=JSON.parse(JSON.stringify(q));assert.equal(multi.routeId(q),"test_crew");assert.equal(m.restore("companion_dream_1").title,"시험 목표");
m.scene().choices[0].run();assert(multi.done(q));assert.equal(multi.endingTitle(q),"시험 선장의 동료");assert.equal(multi.progress(q),1);assert.equal(multiAwards.length,2);
const legacy=fixture();legacy.route.scene().choices[0].run();delete legacy.p.flags.companionDream.routeId;
assert.equal(multi.routeId(legacy.p),"strawhat");assert(multi.member(legacy.p));assert.equal(multi.roster(legacy.p)[0].id,"strawhat_crew_luffy");assert.equal(multi.endingTitle(legacy.p),"해적왕의 동료");
console.log("PASS: profile selection, stale choice guard, isolated crew membership/roster/foes/duties, dynamic title, multi-profile save and legacy save");

/* Live registry: both choices, Kid's IF and actual finale, route isolation. */
const Live=require("../companion-dream.js"),Kid=require("../companion-dream-kid.js");
function kidFixture(overrides={}){
 let p={name:"테스트",age:19,alive:true,health:80,combat:75,knowledge:75,happiness:60,status:"민간인",job:"어부",flags:{},dream:{id:Live.ID,status:"진행"},canonSeen:{luffy_departure:19},place:{name:"모크 타운"},npcs:[],...overrides},won=true,awards=[],news=[],moves=[],fights=[];
 const route=Live.createAdapter({player:()=>p,blockedTravel:()=>false,captainRank:()=>5,hasPlace:()=>true,ensureShip:name=>{p.ship=name;},arrive:name=>{moves.push(name);p.place={name};return true;},join:(ship,crew,id)=>{p.crew=crew;p.status="해적";p.rankTitle="선원";p.rankLevel=1;p.ship=ship;return true;},leave:()=>{p.status="민간인";p.crew=null;},battle:(foe,base)=>{fights.push(foe);return won;},standing:()=>{},log:()=>{},achievement:x=>awards.push(x),news:x=>news.push(x)});
 return {get p(){return p;},route,awards,news,moves,fights,loss:()=>won=false,win:()=>won=true,year:()=>{p.age++;route.syncWorld({annual:true});},save:()=>{p=JSON.parse(JSON.stringify(p));return p;},select:()=>route.scene().choices.find(c=>c.title==="키드 해적단").run()};
}
const k=kidFixture();assert.equal(k.route.scene().choices.length,3);k.select();assert.equal(Live.routeId(k.p),"kid");assert.equal(k.route.scene().sdId,"kid");assert.equal(k.route.scene().tags[0],"Kid");
k.route.scene().choices[0].run();assert(Live.member(k.p));assert.equal(k.p.crew,"키드 해적단");assert.equal(k.p.ship,"빅토리아 펑크호");assert.equal(Live.roster(k.p).length,4);
assert(Live.roster(k.p).every(n=>n.partyName==="키드 해적단"));assert(Live.isCrewFoe(k.p,"'캡틴' 유스타스 키드"));assert(Live.isCrewFoe(k.p,"킬러"));assert(!Live.isCrewFoe(k.p,"루피"));assert(!k.p.flags.knewLuffy);assert(!Live.sceneAllowed(k.p,"intervention_dress"));
k.route.daily().choices[0].run();assert.equal(k.p.combat,78);assert.equal(k.route.daily(),null);
k.year();k.route.scene().choices[0].run();k.year();k.loss();k.route.scene().choices[0].run();assert.equal(k.p.flags.companionDream.step,2);k.year();k.win();k.route.scene().choices[0].run();k.year();assert.equal(k.route.scene(),null);
k.p.canonSeen.sabaody=k.p.age;k.route.syncWorld();assert.equal(k.p.place.name,"샤본디 제도");k.route.scene().choices[0].run();k.year();assert.equal(k.route.scene(),null);
k.p.canonSeen.return=k.p.age;k.route.syncWorld();k.route.scene().choices[0].run();assert.equal(k.p.flags.companionDream.stones.length,1);k.year();
k.p.canonSeen.wano=k.p.age;k.route.syncWorld();assert.equal(k.p.place.name,"꽃의 도읍");const war=k.route.scene();assert(/빅맘/.test(war.title));war.choices[0].run();assert.equal(k.p.flags.companionDream.step,5);k.year();k.route.scene().choices[0].run();assert.equal(k.p.flags.companionDream.stones.length,2);k.year();assert.equal(k.route.scene(),null);
k.p.canonSeen.egghead=k.p.age;k.route.syncWorld();assert.equal(k.p.place.name,"엘바프 항구");
const fight=k.route.scene();assert(fight.title.includes("엘바프"));assert.deepEqual(fight.tags,["Kid vs Shanks","kid"]);assert.equal(fight.sdId,"kid");k.loss();fight.choices[0].run();assert.equal(k.fights.at(-1),"샹크스와 빨간 머리 해적단");assert.equal(k.p.flags.companionDream.step,6);assert(!k.p.flags.companionDream.elbafOutcome);assert.equal(k.route.scene(),null);
k.year();k.win();k.route.scene().choices[0].run();assert.equal(k.p.flags.companionDream.elbafOutcome,"victory");k.year();assert.equal(k.p.place.name,"조우");k.save();assert.equal(k.route.restore("companion_dream_7").key,"companion_dream_7");k.route.scene().choices[0].run();k.year();assert.equal(k.p.flags.companionDream.stones.length,3);
k.route.scene().choices[0].run();assert.equal(k.p.flags.companionDream.stones.length,4);k.year();k.p.combat=40;k.p.knowledge=40;assert(k.route.scene().title.includes("마지막 준비"));k.route.scene().choices[0].run();k.year();k.p.combat=90;assert.deepEqual(k.route.scene().tags,["Pirate King Kid","kid"]);assert.equal(k.route.scene().sdId,"kid");k.loss();k.route.scene().choices[0].run();assert(!Live.done(k.p));assert(!k.moves.includes("라프텔"));k.year();k.win();k.route.scene().choices[0].run();assert(Live.done(k.p));assert.equal(k.p.place.name,"라프텔");assert.equal(Live.endingTitle(k.p),"해적왕 키드의 동료");assert.equal(k.news.length,2);k.year();assert.equal(k.p.place.name,"프로덴스 왕국");assert(!k.p.flags.pirateKingAchieved);assert(!k.p.flags.emperor);assert(!k.p.flags.raftel);
const retreat=kidFixture({canonSeen:{luffy_departure:19,sabaody:19,return:19,wano:19},combat:55,knowledge:80});retreat.select();retreat.route.scene().choices[0].run();retreat.p.flags.companionDream.step=6;retreat.p.flags.companionDream.trust=55;retreat.p.flags.companionDream.stones=["totland","wano"];retreat.p.canonSeen.egghead=20;retreat.year();
assert(!retreat.route.scene().choices.some(c=>c.title==="키드와 함께 샹크스에게 맞선다"));retreat.route.scene().choices.find(c=>c.title.includes("철수")).run();assert.equal(retreat.p.flags.companionDream.elbafOutcome,"retreat");assert.equal(retreat.fights.length,0);assert.equal(retreat.p.flags.companionDream.step,7);
const lateKid=kidFixture({canonSeen:{luffy_departure:19,egghead:19}});assert(!lateKid.route.scene().choices.some(c=>c.title==="키드 해적단"));
const oldKid=kidFixture({flags:{kidDead:true}});assert(!oldKid.route.scene().choices.some(c=>c.title==="키드 해적단"));
const stale=kidFixture();stale.select();stale.route.scene().choices[0].run();stale.route.daily().choices.find(c=>c.title.includes("작별")).run();assert(!Live.member(stale.p));stale.year();assert.equal(stale.route.scene().title,"다른 누군가의 꿈 — 캡틴 키드");
assert.equal(Live.routeId(legacy.p),"strawhat");assert(Live.member(legacy.p));assert.equal(Live.endingTitle(legacy.p),"해적왕의 동료");
console.log("PASS: live Kid selection, crew and support roster, chronological gates, Shanks victory and retreat IF, losses, four clues, final threshold, save restore, rejoin and legacy isolation");

/* Guidance starts before a crew is chosen, stays specific to a selected route,
 * and explains the same gates the real scene uses without modifying saves. */
const guide=kidFixture();
let g=Live.guidance(guide.p);
assert.equal(g.routeGuides.length,3);
assert(g.warnings.some(x=>x.includes("독립 선장")));
assert(g.warnings.some(x=>x.includes("미래")));
assert(g.warnings.some(x=>x.includes("해군")));
assert(g.warnings.some(x=>x.includes("탈퇴")));
assert(g.routeGuides.find(r=>r.crew==="밀짚모자 해적단").requirements.some(t=>t.includes("70 이상")));
assert(g.routeGuides.find(r=>r.crew==="키드 해적단").requirements.some(t=>t.includes("80 이상")));
const before=JSON.stringify(guide.p);
const chooseGuide=guide.route.scene();
assert(chooseGuide.body.includes("미래"));
assert(chooseGuide.choices.find(c=>c.title==="밀짚모자 해적단").desc.includes("고무고무"));
assert(chooseGuide.choices.find(c=>c.title==="키드 해적단").desc.includes("에그헤드"));
assert.equal(JSON.stringify(guide.p),before);

for(const [overrides,expected] of [
 [{age:15},"16세"],
 [{status:"해군"},"해군 신분"],
 [{flags:{tokiFuture:{}}},"미래"],
 [{flags:{ownCrew:true}},"독립 선장"],
 [{rankTitle:"선장"},"독립 선장"],
 [{flags:{impelDown:true}},"수감"],
 [{worldMap:{voyage:{}}},"항해"],
 [{worldMap:{settlementLocked:true}},"섬 정착 해제"]
]){
 const fixture=kidFixture(overrides);
 assert(Live.guidance(fixture.p).missing.some(t=>t.includes(expected)),expected);
}
const river=kidFixture({place:{name:"리버스 마운틴"},worldMap:{settlementLocked:true}});
assert(!Live.guidance(river.p).missing.some(t=>t.includes("섬 정착 해제")));
const restricted=kidFixture({extraFruits:["고무고무 열매"],abilities:["자기자기 열매"]});
g=Live.guidance(restricted.p);
assert(g.routeGuides[0].missing.includes("고무고무 열매 능력 미보유"));
assert(g.routeGuides[1].missing.includes("자기자기 열매 능력 미보유"));
assert.deepEqual(restricted.route.scene().choices.map(c=>c.title),["검은수염 해적단"]);
const deadGuide=kidFixture({flags:{luffyDead:true,kidDead:true}});
assert(Live.guidance(deadGuide.p).routeGuides.slice(0,2).every(r=>r.missing.some(t=>t.includes("사망"))));
const lateGuide=kidFixture({canonSeen:{luffy_departure:19,egghead:19}});
assert(Live.guidance(lateGuide.p).routeGuides[1].missing.some(t=>t.includes("신규 선택 불가")));
assert(!lateGuide.route.scene().choices.some(c=>c.title==="키드 해적단"));
const earlyGuide=kidFixture({canonSeen:{}});
assert(Live.guidance(earlyGuide.p).routeGuides.every(r=>r.missing.some(t=>t.includes("출항"))));

guide.select();
assert(guide.route.scene().body.includes("자기자기 열매 금지"));
assert.equal(Live.guidance(guide.p).routeGuides.length,1);
assert.equal(Live.guidance(guide.p).routeGuides[0].crew,"키드 해적단");
guide.route.scene().choices[0].run();
guide.p.canonSeen.egghead=guide.p.age;
assert(!Live.guidance(guide.p).missing.some(t=>t.includes("신규 선택 불가")));
guide.p.flags.companionDream.step=9;
guide.p.flags.companionDream.trust=60;
guide.p.flags.companionDream.stones=["totland","wano"];
guide.p.combat=guide.p.knowledge=50;
g=Live.guidance(guide.p);
assert(g.missing.includes("전투력 또는 지식 80 이상"));
assert(g.missing.includes("선장의 신뢰 60/75"));
assert(g.missing.includes("로드 포네그리프 2/4"));
guide.p.abilities=["자기자기 열매"];
assert(Live.guidance(guide.p).missing.includes("자기자기 열매 능력 미보유"));
assert.equal(guide.route.scene(),null);
const strawGuide=fixture();
strawGuide.route.scene().choices[0].run();
strawGuide.p.flags.companionDream.step=7;
Object.assign(strawGuide.p.canonSeen,allNews);
g=D.guidance(strawGuide.p);
assert.equal(g.routeGuides.length,1);
assert(g.missing.includes("로드 포네그리프 0/4"));
assert(g.missing.includes("선장의 신뢰 25/65"));
assert(g.routeGuides[0].warnings.some(t=>t.includes("고무고무")));
console.log("PASS: common and profile-specific dream guidance, actual blockers, cutoff, selected profile, final missing clues and safe read-only guidance");

/* 지명·해적단 이름 뒤의 조사 */
{const C=require("../companion-dream-core.js");
assert.deepEqual(["모크 타운","워터 세븐","어인섬","조우","엘바프"].map(C.ro),["모크 타운으로","워터 세븐으로","어인섬으로","조우로","엘바프로"]);
assert.equal(C.wa("키드 해적단"),"키드 해적단과");
console.log("PASS: particles after place and crew names");}
