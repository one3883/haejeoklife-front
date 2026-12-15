"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../goro-route.js"),"utf8");
const run=new Function("initial",`
let p=initial,DREAMS={},scenes=[],sceneIndex=0,window={},places=[];
function setDream(){} function normalize(){} function buildYearScenes(){scenes=[];sceneIndex=0;}
function dreamWasCompleted(){return false} function log(){}
${source}
return {build:()=>{buildYearScenes();return scenes},restore:key=>window.GoroFunding.restore(key)};
`);
const p={age:35,health:80,fruit:"쿠릉쿠릉 열매",fruitMastery:34,dream:{id:"fairy_vearth",status:"진행"},flags:{goroDreamDecided:true,goroMoonStage:3,goroBlueprint:true},place:{name:"엔젤 아일랜드",country:"스카이피아"},money:10000000};
let engine=run(p),scenes=engine.build(),fund=scenes.find(x=>x.key.startsWith("goro_funding_"));
assert(fund);assert.equal(fund.key,"goro_funding_ark");assert(scenes.some(x=>x.key==="goro_construction"));
assert(engine.restore(fund.key));fund.choices[0].run();assert.equal(p.money,25000000);assert.equal(p.health,73);assert.equal(p.fruitMastery,35);assert.equal(p.flags.goroMoonStage,3);fund.choices[0].run();assert.equal(p.money,25000000);
p.age++;assert(!engine.build().some(x=>x.key.startsWith("goro_funding_")));
p.age++;fund=engine.build().find(x=>x.key.startsWith("goro_funding_"));assert(fund);assert.notEqual(fund.key,"goro_funding_ark");
fund.choices[1].run();assert.equal(p.money,25000000);assert(!engine.restore(fund.key));
p.age+=2;const saved=JSON.parse(JSON.stringify(p));engine=run(saved);fund=engine.build().find(x=>x.key.startsWith("goro_funding_"));assert(fund);saved.flags.goroArkPaid=true;fund.choices[0].run();assert.equal(saved.money,25000000);assert(!engine.restore(fund.key));saved.flags.goroArkPaid=false;
saved.money=300000000;assert(!engine.build().some(x=>x.key.startsWith("goro_funding_")));saved.money=100; saved.place={name:"시롭 마을",country:"게코 제도"};fund=engine.build().find(x=>x.key.startsWith("goro_funding_"));assert(fund);assert(!["goro_funding_ark","goro_funding_cloud","goro_funding_dial"].includes(fund.key));
saved.dream.id="rich";assert(!engine.restore(fund.key));saved.dream.id="fairy_vearth";saved.story=true;assert(!engine.restore(fund.key));saved.story=false;saved.flags.tokiFuture=true;assert(!engine.restore(fund.key));
console.log("PASS: goal-only funding, rewards, cooldown, rotation, replay, stage, location and mode gates");
