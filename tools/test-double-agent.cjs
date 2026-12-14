const assert=require("node:assert/strict");
const create=require("../cipher-pol.js");
function fixture(status){
 const p={age:25,job:status,status,rankLevel:3,rankTitle:"기존 직급",careerTrack:status,careerStartAge:19,flags:{cpLoyalty:85,cpMissionWins:7},health:100,combat:60,knowledge:65,place:{name:"섬"},bounty:0,bountyIssued:false};
 let merit=0,captured=false;
 const set=s=>Object.assign(p,{status:s,job:s,careerTrack:s,rankLevel:0,rankTitle:"신입",careerStartAge:p.age});
 const api={player:()=>p,freed:()=>false,random:()=>0,log:()=>{},join:()=>set("사이퍼 폴"),joinRevoCover:()=>set("혁명군"),restoreCareer:o=>Object.assign(p,{job:o.job,status:o.status,careerTrack:o.track,rankLevel:o.rank,rankTitle:o.title||"대원",careerStartAge:o.start}),merit:()=>merit,gainMerit:n=>merit+=n,achieve:()=>{},moves:()=>[],learnable:()=>[],seen:()=>true,settled:()=>false,canonMentor:()=>null,skill:()=>{},battle:()=>false,captureSpy:()=>{captured=true},defect:()=>set("혁명군")};
 const cp=create(api);
 return {p,cp,merit:()=>merit,captured:()=>captured,offer:()=>cp.next().find(s=>s.key.startsWith("cp_spy_offer"))};
}
for(const status of ["혁명군","사이퍼 폴"]){
 const x=fixture(status);x.offer().choices[0].run();
 assert(x.cp.spyActive());assert.notEqual(x.p.status,status);
 x.p.age++;x.p.flags.doubleAgent.intel=3;
 x.cp.next().find(s=>s.key==="cp_spy_decision").choices[0].run();
 assert.equal(x.p.status,status);assert.equal(x.p.rankLevel,3);assert.equal(x.merit(),14);
 assert.equal(x.p.flags.doubleAgentResult.outcome,"success");assert(!x.cp.spyActive());
 assert(!x.offer());
}
{
 const x=fixture("혁명군");x.offer().choices[0].run();x.p.age++;
 x.p.flags.doubleAgent.risk=80;
 x.cp.next().find(s=>s.key==="cp_spy_exposed").choices[0].run();
 assert(x.captured());assert.equal(x.p.flags.doubleAgentResult.outcome,"captured");assert(!x.cp.spyActive());
}
{
 const x=fixture("혁명군");x.offer().choices[1].run();assert(!x.offer());assert(!x.cp.spyActive());
}
console.log("double agent tests passed");
