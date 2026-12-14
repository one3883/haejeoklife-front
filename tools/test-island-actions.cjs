"use strict";
const C=require("../island-action-core.js");

const assert=(v,m)=>{if(!v)throw Error(m)};
function fixture(){
 const P={age:30,name:"테스트",health:80,happiness:50,knowledge:40,combat:85,status:"해적",job:"해적",rankTitle:"선장",rankLevel:5,crew:"테스트 해적단",money:20000000,flags:{ownCrew:true},place:{name:"시롭 마을"},sea:"이스트 블루",vessel:{name:"테스트호",type:"캐러벨",hull:70,maxHull:70,speed:3,crew:10,food:70},world:{control:{"시롭 마을":"악당 해적단"}}};
 const news=[],shifts=[];let roll=.1,blocked=false;
 const E=C.create({player:()=>P,merit:()=>75,danger:()=>1,random:()=>roll,canonicalBlocked:()=>blocked,control:(n,f)=>P.world.control[n]=f,log:()=>{},news:n=>news.push(n),gain:()=>{},shift:(k,n)=>shifts.push([k,n]),achieve:()=>{},territory:()=>{}});
 return {P,E,news,shifts,roll:v=>roll=v,blocked:v=>blocked=v,next(){P.age++;E.annual();}};
}
{
 const {P,E,news,shifts}=fixture();const a=E.startRaid("coast");assert(a&&P.vessel.food===62,"raid startup");
 assert(!E.startRaid("merchant"),"double start");const g=C.game(a);
 const dt=1/60;
 for(let k=0;k<2500&&g.status==="play";k++){
  const q=g.player,e=g.enemy,desired=Math.atan2(e.y-q.y,e.x-q.x)-Math.PI/2;
  const alt=desired+Math.PI;
  const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
  const a1=angle(desired-q.a),a2=angle(alt-q.a),delta=Math.abs(a1)<Math.abs(a2)?a1:a2;
  C.step(g,{left:delta<-.035,right:delta>.035,fire:Math.abs(delta)<.22,brake:true},dt);
 }
 assert(g.status==="won","naval combat skilled controller can win: "+g.status+" enemy hp "+g.enemy.hp);
 assert(E.finishRaid(a.id,{won:true,damage:g.damage}),"raid result");assert(!E.finishRaid(a.id,{won:true,damage:0}),"duplicate reward");
 const i=C.island(P);assert(i.prosperity===33&&i.security===38&&i.approval===28,"island raid effects");assert(P.bountyIssued&&P.money>20000000&&news.length===1&&shifts.length===3,"loot bounty news");
 assert(C.left(P)===0,"yearly limit");assert(JSON.parse(JSON.stringify(P)).flags.islandActions.islands["시롭 마을"].raids===1,"save");
}
{
 const f=fixture(),{P,E}=f;const a=E.startRaid("merchant");const g=C.game(a);
 for(let k=0;k<2600&&g.status==="play";k++)C.step(g,{},1/60);
 assert(g.status==="lost","no-input raid fails");assert(E.abandonRaid(),"interrupted");assert(P.vessel.hull<70&&P.money===20000000,"no reward");
}
{
 const f=fixture(),{P,E}=f;assert(E.fate("liberate"),"liberate");assert(P.world.control["시롭 마을"]==="주민 자치","changed control");assert(C.frozen(P,"시롭 마을"),"protect transition");assert(!E.develop("port"),"one action");f.next();assert(E.develop("port"),"build");P.place={name:"다른 섬"};f.next();f.next();assert(C.island(P,"시롭 마을").buildings.port,"remote project finishes");P.place={name:"시롭 마을"};P.status="민간인";assert(C.incomeFactor(P)>1,"local income");assert(!E.develop("port"),"no duplicate building");
}
{
 const f=fixture(),{P,E}=f;assert(E.fate("occupy"),"occupy");assert(P.territory==="시롭 마을"&&P.world.control["시롭 마을"]===P.crew,"territory integration");f.next();assert(!E.fate("occupy"),"no double occupation");
}
{
 const f=fixture(),{P,E}=f;f.blocked(true);assert(!E.fate("liberate"),"canonical conflict");f.blocked(false);f.roll(.99);assert(E.fate("liberate"),"failed attempt consumed");assert(P.world.control["시롭 마을"]==="악당 해적단"&&P.health===72,"failure effects");
}
{
 const f=fixture(),{P,E}=f;P.status="민간인";assert(E.develop("hospital"),"hospital");f.next();f.next();assert(P.health>80,"hospital effect");P.place={name:"마린포드"};assert(!C.localAllowed(P),"special place");P.story={};assert(!C.allowed(P),"story exclusion");
}
console.log("PASS: naval combat win/loss, raid settlement and saving, fate changes, annual action limit, remote construction, income, health, canon protections");
