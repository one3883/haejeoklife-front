/* Run: node tools/test-companion-dream.cjs */
"use strict";
const assert=require("node:assert/strict"),D=require("../companion-dream.js");
function fixture(overrides={}){
 let p={name:"테스트",age:18,alive:true,health:80,combat:75,knowledge:75,happiness:60,status:"민간인",job:"어부",flags:{},dream:{id:D.ID,status:"진행"},canonSeen:{luffy_departure:18},place:{name:"로그타운"},npcs:[],...overrides},won=true,fights=0,awards=[],news=[],moves=[];
 const route=D.createAdapter({player:()=>p,blockedTravel:()=>false,captainRank:()=>5,arrive:name=>{moves.push(name);p.place={name};return true;},join:ship=>{p.crew=D.CREW;p.status="해적";p.rankTitle="선원";p.rankLevel=1;p.ship=ship;return true;},leave:()=>{p.status="민간인";p.crew=null;},battle:()=>{fights++;return won;},standing:()=>{},log:()=>{},achievement:x=>awards.push(x),news:x=>news.push(x)});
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
for(let step=3;step<=5;step++){const x=f.route.scene();assert.equal(x.key,"companion_dream_"+step);x.choices[0].run();x.choices[0].run();f.year();}
assert.equal(p.flags.companionDream.stones.length,3);
assert.equal(D.ship(p),"사우전드 써니호");
p=f.save();assert.equal(f.route.restore("companion_dream_6").key,"companion_dream_6");
f.loss();f.route.scene().choices[0].run();assert.equal(p.flags.companionDream.step,6);assert.equal(p.flags.companionDream.stones.length,3);
f.year();f.win();f.route.scene().choices[0].run();assert.equal(p.flags.companionDream.stones.length,4);assert.equal(p.rankTitle,"간부");assert.equal(p.rankLevel,3);
f.year();p.combat=40;p.knowledge=40;assert.equal(f.route.scene().title,"꿈을 앞둔 마지막 준비");f.route.scene().choices[0].run();assert.equal(p.flags.companionDream.step,7);
f.year();p.combat=80;f.loss();f.route.scene().choices[0].run();assert(!D.done(p));assert(!f.moves.includes("라프텔"));
f.year();f.win();f.route.scene().choices[0].run();assert(D.done(p));assert.equal(D.progress(p),1);assert.equal(p.place.name,"라프텔");assert.equal(f.news.length,1);assert(!p.flags.pirateKingAchieved);assert(!p.flags.raftel);assert(!p.flags.emperor);assert.equal(f.route.scene(),null);
for(const overrides of [{story:{}},{age:15},{flags:{luffyDead:true}},{flags:{tokiFuture:{}}},{flags:{ownCrew:true}},{flags:{emperor:true}},{status:"해군"},{fruit:"고무고무 열매"},{canonSeen:{}},{canonSeen:{luffy_departure:18,sabaody:19}},{dream:{id:"pirate_king",status:"진행"}}])assert.equal(fixture(overrides).route.scene(),null,JSON.stringify(overrides));
const late=fixture({canonSeen:allNews,place:{name:"다른 섬"}});late.route.scene().choices[0].run();assert.equal(late.p.place.name,"엘바프");assert.equal(late.p.ship,"사우전드 써니호");
console.log("PASS: join, refusal gates, role, battle losses, news gates, four clues, save restore, final preparation, finale and personal-title safeguards");

const daily=fixture();daily.route.scene().choices[0].run();const d=daily.route.daily();d.choices[0].run();assert.equal(daily.p.combat,78);assert.equal(daily.route.daily(),null);d.choices[0].run();assert.equal(daily.p.combat,78);daily.year();daily.year();daily.year();daily.route.daily().choices[3].run();assert(!D.member(daily.p));assert.equal(daily.route.scene(),null);daily.year();assert.equal(daily.route.scene().key,"companion_dream_join");console.log("PASS: ordinary crew life cooldown, departure and rejoining");
