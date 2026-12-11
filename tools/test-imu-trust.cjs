/* node tools/test-imu-trust.cjs */
"use strict";
const assert=require("node:assert/strict");
const I=require("../imu-trust.js");
const make=(rank=3,age=30)=>({name:"테스트",status:"천룡인",rankLevel:rank,age,health:100,combat:80,knowledge:60,flags:{},reputation:0});
let P,roll=0,won=true,freed=false,rebels=0,exiles=0;
const api={current:()=>P,freed:()=>freed,random:()=>roll,log:()=>{},news:()=>{},rankTitle:n=>"rank"+n,odds:()=>"",battle:()=>won,exile:()=>{exiles++;P.status="민간인";P.rankLevel=0;},revolution:()=>P.status="혁명군",revenge:()=>P.dream={id:"overthrow"},rebel:(_,d)=>{rebels++;d.stage="rebellion";}};
function pick(fragment){const x=I.scene(P,api);assert(x);const c=x.choices.find(c=>c.title.includes(fragment));assert(c,fragment);c.run();return c;}
function year(){P.age++;I.annual(P);}
function judgment(){I.state(P).value=10;pick("굽히지");assert.equal(I.scene(P,api),null);year();pick("의문");year();pick("거부한다");year();assert.equal(I.state(P).stage,"judgment");}
for(const rank of [3,4,5]){
 P=make(rank,250);assert.equal(I.state(P).value,70);assert.equal(I.scene(P,api),null);
 I.annual(P);I.annual(P);assert.equal(I.state(P).value,70);
 year();const v=rank===5?68:69;assert.equal(I.state(P).value,v);I.annual(P);assert.equal(I.state(P).value,v);
 P.flags.nobleDissent=2;I.sync(P);assert.equal(I.state(P).value,v-(rank===5?16:12));I.sync(P);assert.equal(I.state(P).value,v-(rank===5?16:12));
 P=make(rank);I.state(P).value=35;const c=pick("받아들이고");assert.equal(I.state(P).stage,"normal");assert.equal(I.state(P).value,43);c.run();assert.equal(I.state(P).value,43);
 P=make(rank);judgment();P=JSON.parse(JSON.stringify(P));assert(I.scene(P,api).title.includes("심판"));
 roll=0;pick("용서를");assert.equal(P.rankLevel,rank-1);assert.equal(I.state(P).value,45);assert.equal(P.health,100);if(rank===3)assert(P.flags.imuPowerLost);
 P=make(rank);judgment();pick("마지막 충성");assert(I.state(P).lastChanceUsed);year();won=false;pick("직접 임무");year();assert(!I.scene(P,api).choices.some(c=>c.title.includes("마지막 충성")));pick("운명");assert.equal(P.health,0);assert(P.flags.deathCause.unavoidable);
 P=make(rank);judgment();pick("마지막 충성");year();won=true;pick("직접 임무");assert.equal(I.state(P).stage,"normal");assert(I.state(P).value>=55);
 P=make(rank);judgment();roll=.99;pick("용서를");assert.equal(P.health,0);
 P=make(rank);judgment();roll=0;pick("탈출한다");assert.equal(P.status,"민간인");assert(P.flags.imuPowerLost&&P.flags.wgHunt);assert.equal(I.scene(P,api),null);assert.equal(I.exileScene(P,api),null);year();const x=I.exileScene(P,api);assert(x);x.choices.find(c=>c.title.includes("혁명군")).run();assert.equal(P.status,"혁명군");assert.equal(I.exileScene(P,api),null);
 P=make(rank,105);judgment();roll=0;pick("탈출한다");assert.equal(P.health,0);assert.equal(P.flags.deathCause.type,"불사의 권능 상실");
 P=make(rank);judgment();const before=rebels;pick("반기를");assert.equal(rebels,before+1);assert.equal(I.scene(P,api),null);
 P=make(rank);I.state(P).value=1;freed=true;assert.equal(I.scene(P,api),null);freed=false;
}
P=make(3);P.flags.nobleExam={cel_exam_pass_entry:true};judgment();roll=0;pick("용서를");assert(!P.flags.nobleExam.cel_exam_pass_entry);P.rankLevel=3;I.promoted(P,3);assert(!P.flags.imuPowerLost);assert(I.state(P).value>=60);
P=make(3);P.status="민간인";assert.equal(I.scene(P,api),null);assert.equal(I.adjust(P,10,"test"),0);
console.log("PASS: rank-specific trust, annual idempotence, warnings, mercy, one-time last chance, missions, exile, lifespan, rebellion and saved-state reload");
