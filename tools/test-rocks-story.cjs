/* node tools/test-rocks-story.cjs */
"use strict";
const assert=require("node:assert/strict");
const {nodes,createAdapter}=require("../rocks-story.js");
const D=require("../island-development-grid.js");
assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length);
assert(!JSON.stringify(nodes).includes("데이비"));
function run({won=true,rng=.01,choose=()=>0,grid=false}={}){
 const P={flags:{}};let battles=0,builds=0;const ad=createAdapter({place:(p,name)=>p.place={name,sea:"신세계"},battle:()=>{battles++;return won;},random:()=>rng,join:(p,name,m)=>p.npcs.push({name,...m,alive:true,storyCrew:true,rel:65}),away:()=>{},returning:()=>{},ship:(p,name)=>{p.ship=name;p.vessel={cap:12,crew:1};},rocksCareer:p=>p.status="해적",rocksFamily:(p,id)=>p.npcs.push({canonId:id,age:0,alive:true}),rocksClaim:p=>p.territory="하치노스",pick:xs=>xs[0],fruits:()=>["모래모래 열매"],fruit:(p,f)=>p.fruit=f});
 ad.initialize(P);
 assert.equal(P.name,"록스 D. 지벡");assert.equal(P.birthPlace.name,"갓 밸리");
 assert.equal(P.family,"데비 일족");assert.equal(P.parents,"데비 일족의 보호 아래 성장");
 P.family="데이비 일족";P.parents="데이비 일족의 보호 아래 성장";assert(ad.valid(P));assert.equal(P.family,"데비 일족");assert.equal(P.parents,"데비 일족의 보호 아래 성장");
 let steps=0;
 while(!P.story.ending&&steps++<250){
  assert(ad.valid(P));const node=ad.current(P),x=ad.scene(P);
  assert(x);assert.equal(x.key,"story_"+node.id);assert.equal(P.name,"록스 D. 지벡");
  if(node.grid&&grid){const island={prosperity:50,security:50,approval:50,buildings:{}},terrain=D.layout(island,"하치노스").terrain;const pos=terrain.findIndex(k=>k==="land");const plan=[{i:pos,k:"farm"},null,null,null,null,null];const money=P.money;assert(ad.grid(P,plan,D));assert(P.money<money);assert(!ad.grid(P,plan,D));builds++;}
  const choice=choose(node);const action=x.choices?(x.choices[choice].req?.money>P.money?x.choices.find(c=>!c.req||c.req.money<=P.money).run:x.choices[choice].run):x.autoRun;
  assert(action());assert(!action(),"choice applied twice");
  P.story=JSON.parse(JSON.stringify(P.story));assert(ad.valid(P));
 }
 assert(steps<250);const ending=P.story.ending;
 if(ending==="death"){assert.equal(P.health,0);assert(P.flags.deathCause.unavoidable);assert(!ad.finishStory(P));}
 else {assert(ad.finishStory(P));assert.equal(P.story,undefined);assert(P.flags.storyFinale.rocks);assert.equal(P.flags.storyFinale.ending,ending);assert.equal(P.canonId,"rocks");}
 return {ending,battles,builds,player:P};
}
const survive=n=>n.id==="rocks_reversi"||n.id==="rocks_survive"?1:0;
assert.equal(run().ending,"death");
const king=run({choose:survive,grid:true});assert.equal(king.ending,"king");assert.equal(king.builds,1);
assert.equal(run({won:false,rng:.99,choose:n=>n.id==="rocks_reversi"||n.id==="rocks_last"?1:0}).ending,"death");
assert.equal(run({choose:n=>n.id==="rocks_reversi"?1:0}).ending,"retire");
assert.equal(run({choose:n=>n.id==="rocks_final_choice"?2:survive(n)}).ending,"free");
const fruit=run({choose:n=>n.id==="rocks_fruit"?1:survive(n)});assert.equal(fruit.player.fruit,"모래모래 열매");
console.log("PASS: Rocks original death, IF victory/retirement/free life, failed escape, alternate fruit, building budget, save roundtrip and duplicate choice guard");

// Expansion regression: migration, actual loyalty outcomes, minigame success/failure and guards.
const Challenges=require("../rocks-challenges.js");
for(const kind of ["davy","reversi"]){for(const win of [true,false]){const s=Challenges.create(kind,.6,42);while(!s.done){if(s.phase==="race"){Challenges.lane(s,win?s.safe[s.round]:(s.safe[s.round]+1)%3);Challenges.step(s,Challenges.duration(s));}else if(win){Challenges.step(s,Challenges.duration(s)*.7);Challenges.tap(s);}else Challenges.step(s,Challenges.duration(s));}const r=Challenges.result(s);assert.equal(r.won,win);assert(Challenges.validResult(r,kind));assert(!Challenges.validResult({...r,won:!r.won},kind));}}
const oldIds=["rocks_child","rocks_dream","rocks_departure","rocks_sword","rocks_fruit","rocks_reverie","rocks_harald","rocks_imu_first","rocks_tribute","rocks_davy_intro","rocks_davy_whitebeard","rocks_davy_shiki","rocks_davy_ochoku","rocks_davy_john","rocks_davy_second","rocks_hachinosu","rocks_ship","rocks_development","rocks_harald_offer","rocks_loki_child","rocks_bigmom","rocks_kaido","rocks_quarrel","rocks_training","rocks_shakky","rocks_roger","rocks_fruit_search","rocks_eris","rocks_teach","rocks_harald_duel","rocks_kidnap","rocks_secret","rocks_valley","rocks_knights","rocks_rescue","rocks_garling","rocks_reversi","rocks_demon","rocks_last","rocks_alliance","rocks_imu_valley","rocks_survive","rocks_rebuild","rocks_harald_future","rocks_roger_rival","rocks_roger_era","rocks_ohara","rocks_teach_adult","rocks_loki_adult","rocks_luffy","rocks_final_choice","rocks_final_knights","rocks_final_imu","rocks_ending"];
function fixture(verdict={won:true},rng=.01){let calls=0;const P={flags:{}};const ad=createAdapter({place:(p,name)=>p.place={name,sea:"신세계"},battle:()=>true,random:()=>rng,join:(p,name,m)=>p.npcs.push({name,...m,alive:true,storyCrew:true,rel:65}),away:()=>{},returning:()=>{},ship:(p,name)=>{p.ship=name;p.vessel={cap:12,crew:1};},rocksCareer:p=>p.status="해적",rocksFamily:(p,id)=>p.npcs.push({canonId:id,age:0,alive:true}),rocksClaim:p=>p.territory="하치노스",rocksChallenge:()=>{calls++;return verdict;}});ad.initialize(P);const jump=id=>{P.story.index=nodes.findIndex(n=>n.id==="rocks_"+id);P.story.attempts=0;};const add=id=>{P.npcs.push({canonId:id,name:id,alive:true,storyCrew:true,rel:65});P.story.worldState.companions[id]={present:true,loyalty:65};};return {P,ad,jump,add,calls:()=>calls};}
for(let i=0;i<=oldIds.length;i++){const {P,ad}=fixture();delete P.story.routeRevision;P.story.index=i;assert(ad.valid(P));assert.equal(ad.current(P)?.id,oldIds[i]);assert(ad.valid(P));}
{const {P,ad,jump,add}=fixture({won:false});add("whitebeard");jump("davy_games");assert(ad.scene(P).choices[0].run());assert(P.story.worldState.events.davyLost);assert.equal(P.story.worldState.companions.whitebeard.present,false);assert(P.npcs[0].storyAway);}
{const {P,ad,jump}=fixture(null);jump("reversi");const i=P.story.index;assert.equal(ad.scene(P).choices[1].run(),false);assert.equal(P.story.index,i);assert(!P.story.worldState.events.resisted);}
{const {P,ad,jump,add}=fixture();add("whitebeard");jump("whitebeard_conflict");assert(ad.scene(P).choices[1].run());assert(P.story.worldState.companions.whitebeard.independent);assert(P.flags.rocksWorld.independent.includes("whitebeard"));}
{const {P,ad,jump}=fixture();jump("base_upgrade");P.money=0;const i=P.story.index;assert.equal(ad.scene(P).choices[0].run(),false);assert.equal(P.story.index,i);assert(ad.scene(P).choices[3].run());}
{const {P,ad,jump}=fixture();jump("laugh_tale");P.story.worldState.events.survived=true;P.story.worldState.events.clues=2;P.story.worldState.events.rogerWon=true;P.knowledge=45;assert(ad.scene(P).choices[0].run());assert(P.flags.rocksWorld.laughTale);assert.equal(P.place.name,"라프텔");}
{const {P,ad,jump}=fixture({won:true},.99);jump("rescue");assert(ad.scene(P).choices[0].run());assert(P.story.worldState.events.familyMissing);assert.equal(ad.current(P).id,"rocks_rescue_second");}
// The crew and family art is only used on their matching scenes, never before Teach is born.
for(const [id,tag] of [["reverie","Levely"],["quarrel","Rocks Pirates"],["valley_support","Rocks Pirates"],["teach","Rocks Family"],["teach_promise","Rocks Family"],["rescue","Rocks Family"]]){
 const {P,ad,jump}=fixture();jump(id);assert.equal(ad.scene(P).tags[0],tag,id);
}
{const {P,ad,jump}=fixture();jump("eris");assert(!ad.scene(P).tags.includes("Rocks Family"));}
console.log("PASS: expansion migration, challenge verdicts, loyalty, facility funds, Laugh Tale, rescue failure branch");
