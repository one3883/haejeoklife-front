/* node tools/test-hunter-rewards.cjs */
"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const s=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
function cut(a,b){const i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return s.slice(i,j);}
const helper=cut("      const HUNTER_REWARDS =","      function bountyHunterScene()");
const bonus=cut("      function eventIncomeBonus(","      // Dream navigation");
const big=cut("      function bigBountyScene()","      function businessScene()");
const trap=cut("      function trapContractScene()","      function bigBountyScene()");
const rStart=s.indexOf("      function bountyHunterScene()"),regular=s.slice(rStart,s.indexOf("\n      function ",rStart+10));
const checks=`
let p={age:30,job:"현상금 사냥꾼",money:0,flags:{},history:[],sea:"신세계",combat:90,abilities:[],haki:[],reputation:0,knowledge:0};
const log=()=>{},money=n=>String(n),eul=()=>"",rand=a=>a[0],ri=(a,b)=>a,clamp=x=>x,gainStanding=()=>{},achieve=()=>{},addNews=()=>{},oddsText=()=>"",enqueueCrewRecruitment=()=>{},specialPower=()=>0;
const CANON_FOES=[{n:"'화재' 킹",g:"백수 해적단",k:"pirate",t:4,s:["신세계"]}];const TIER_BASE={4:-.42};let active=true;const canonFoeActive=()=>active;
let won=true,lastFoe;const battle=x=>{lastFoe=x.foe;return won;};let targetDraws=0;
const canonFoe=()=>{targetDraws++;return {name:"'화재' 킹",label:"백수 해적단의 '화재' 킹",tier:4}};
let b=bigBountyScene();assert(b.body.includes("300,000,000"));
b.choices[0].run();assert.equal(lastFoe,"백수 해적단의 '화재' 킹");assert.equal(p.money,300000000);
assert.equal(eventIncomeBonus(0,"고액 현상금 의뢰",p,0),0);
b=bigBountyScene();assert(b.body.includes("30,000,000"));b.choices[0].run();assert.equal(p.money,330000000);
won=false;b.choices[0].run();assert.equal(p.money,330000000);won=true;
active=false;assert.equal(bigBountyScene(),null);b.choices[0].run();assert.equal(p.money,330000000);active=true;
p.job="해군";b.choices[0].run();assert.equal(p.money,330000000);assert.equal(hunterRewardPay(p,{name:"킹"}),0);p.job="현상금 사냥꾼";
assert(hunterRewardQuote(p,{name:"알베르"}).repeat);
let r=bountyHunterScene();r.choices[1].run();assert.equal(p.money,336300000);
assert.equal(eventIncomeBonus(330000000,"현상금 의뢰",p,330000000),0);
r=bountyHunterScene();r.choices[1].run();assert.equal(p.money,336930000);
p.history=["25세 · 알비다 해적단의 알비다 관련 의뢰 성공 · 보상 1,400,000 베리"];
assert.equal(hunterRewardQuote(p,{name:"알비다"},2100000).amount,210000);
const tr=trapContractScene();assert.equal(targetDraws,1);tr.choices[0].run();assert.equal(targetDraws,1);assert.equal(p.money,366930000);
assert.equal(eventIncomeBonus(p.money-2000,"기타 수입",p,p.flags.hunterPayoutTotal),1000);
`;
Function("assert",helper+bonus+big+trap+regular+checks)(assert);
console.log("PASS: hunter rewards, repeat aliases, losses, era, career, legacy, stable target and income multiplier");
