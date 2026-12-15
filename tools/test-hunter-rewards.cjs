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
const roster=cut("      const CANON_FOES =","      const TIER_BASE");
const era=cut("      function canonFoeActive(","      function canonFoe(");
const checks=`
let p={age:30,job:"현상금 사냥꾼",money:0,flags:{},history:[],sea:"신세계",combat:100,abilities:["a","b"],haki:["a","b"],reputation:0,knowledge:0};
const log=()=>{},money=String,eul=()=>"",ri=(a,b)=>a,clamp=x=>x,gainStanding=()=>{},achieve=()=>{},addNews=()=>{},oddsText=()=>"",enqueueCrewRecruitment=()=>{},specialPower=()=>80;
let roll=0,year=1524,news=new Set(["oden","return","newera"]),won=true,lastFoe;
const rand=a=>a[Math.min(a.length-1,Math.floor(roll*a.length))],canonYear=()=>year,seenCanon=id=>news.has(id);
const battle=x=>{lastFoe=x.foe;return won;};
function setCount(n){p.huntContractsCompleted=n;p.huntRank=undefined;}
assert.equal(hunterRankLevel(p),1);
assert.equal(bigBountyScene(),null);
for(let j=0;j<3;j++)bountyHunterScene().choices[1].run();
assert.equal(hunterRankLevel(p),2);assert.equal(p.huntRank,"정식 현상금 사냥꾼");
for(const [count,tier] of [[0,1],[3,2],[7,3],[13,4],[22,5]]){
  setCount(count);
  for(let j=0;j<100;j++){
    roll=j/100;const t=hunterPick(p);assert(t.stage<=tier);
    const trap=trapContractScene();assert(trap.callbackValid());
    const big=bigBountyScene();if(tier<3)assert.equal(big,null);
  }
}
setCount(22);p.money=0;p.flags={};p.history=[];
const king=hunterRoster(p).find(t=>t.name==="킹");assert(king);assert(hunterTargetValid(p,king));
let b;for(let j=0;j<1000;j++){roll=j/1000;const x=bigBountyScene();if(x?.body.includes("백수 해적단의 킹")){b=x;break;}}
assert(b);assert(b.body.includes("300,000,000"));
b.choices[0].run();assert.equal(lastFoe,"백수 해적단의 킹");assert.equal(p.money,300000000);assert.equal(p.huntContractsCompleted,23);
assert.equal(eventIncomeBonus(0,"고액 현상금 의뢰",p,0),0);
const repeat=bigBountyScene();assert(repeat.body.includes("30,000,000"));repeat.choices[0].run();assert.equal(p.money,330000000);
won=false;repeat.choices[0].run();assert.equal(p.money,330000000);assert.equal(p.huntFailedContracts,1);won=true;
p.job="해군";repeat.choices[0].run();assert.equal(p.money,330000000);assert.equal(hunterPick(p),null);p.job="현상금 사냥꾼";
assert(hunterRewardQuote(p,{name:"알베르"}).repeat);
let top=0;for(let j=0;j<100;j++){roll=j/100;if(hunterPick(p).stage===5)top++;}assert(top>=65);
news.add("wano");assert(!hunterRoster(p).some(t=>t.name==="킹"));assert(hunterRoster(p).some(t=>t.name==="버기"&&t.stage===5));assert(!repeat.callbackValid());
p.sea="노스 블루";assert(hunterPick(p).generic);
p.huntRank="유명 사냥꾼";p.huntContractsCompleted=0;assert.equal(hunterRankLevel(p),4);hunterComplete(p);assert.equal(p.huntContractsCompleted,14);
p.huntRank=undefined;setCount(0);p.sea="이스트 블루";year=1518;news=new Set();roll=0;p.money=0;p.flags={};p.history=[];
let r=bountyHunterScene();assert(r.body.includes("이스트 블루급"));r.choices[1].run();assert.equal(p.money,6300000);
assert.equal(eventIncomeBonus(0,"현상금 의뢰",p,0),0);
r=bountyHunterScene();r.choices[1].run();assert.equal(p.money,6930000);
p.history=["25세 · 알비다 해적단의 알비다 관련 의뢰 성공 · 보상 1,400,000 베리"];
assert.equal(hunterRewardQuote(p,{name:"알비다"},2100000).amount,210000);
assert.equal(eventIncomeBonus(p.money-2000,"기타 수입",p,p.flags.hunterPayoutTotal),1000);
p.flags.tokiFuture=true;assert.equal(hunterPick(p),null);
`;
Function("assert",helper+bonus+big+trap+regular+roster+era+checks)(assert);
console.log("PASS: hunter ranks, target gates and weights, region/era, promotions, king payouts, repeat, career and income multiplier");
