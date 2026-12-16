/* node tools/test-rocks-story.cjs */
"use strict";
const assert=require("node:assert/strict");
const {nodes,createAdapter}=require("../rocks-story.js");
const D=require("../island-development-grid.js");
assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length);
function run({won=true,rng=.01,choose=()=>0,grid=false}={}){
 const P={flags:{}};let battles=0,builds=0;const ad=createAdapter({place:(p,name)=>p.place={name,sea:"신세계"},battle:()=>{battles++;return won;},random:()=>rng,join:(p,name,m)=>p.npcs.push({name,...m,alive:true,storyCrew:true,rel:65}),away:()=>{},returning:()=>{},ship:(p,name)=>{p.ship=name;p.vessel={cap:12,crew:1};},rocksCareer:p=>p.status="해적",rocksFamily:(p,id)=>p.npcs.push({canonId:id,age:0,alive:true}),rocksClaim:p=>p.territory="하치노스",pick:xs=>xs[0],fruits:()=>["모래모래 열매"],fruit:(p,f)=>p.fruit=f});
 ad.initialize(P);
 assert.equal(P.name,"록스 D. 지벡");assert.equal(P.birthPlace.name,"갓 밸리");
 let steps=0;
 while(!P.story.ending&&steps++<250){
  assert(ad.valid(P));const node=ad.current(P),x=ad.scene(P);
  assert(x);assert.equal(x.key,"story_"+node.id);assert.equal(P.name,"록스 D. 지벡");
  if(node.grid&&grid){const island={prosperity:50,security:50,approval:50,buildings:{}},terrain=D.layout(island,"하치노스").terrain;const pos=terrain.findIndex(k=>k==="land");const plan=[{i:pos,k:"farm"},null,null,null,null,null];const money=P.money;assert(ad.grid(P,plan,D));assert(P.money<money);assert(!ad.grid(P,plan,D));builds++;}
  const action=x.choices?x.choices[choose(node)].run:x.autoRun;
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
