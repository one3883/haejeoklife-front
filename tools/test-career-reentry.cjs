const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const start=html.indexOf("      const trackKey = (j) =>");
const end=html.indexOf("      // 멸망한 도시는",start);
assert(start>=0&&end>start);
const block=html.slice(start,end);
const run=new Function("assert",`
let p;
const LifeScore={observe(){}},NATION_FOUNDING_TOKEN=Symbol(),log=()=>{};
const careerLadder=()=>Array.from({length:12},(_,i)=>"rank"+i);
function setCareer(job,status){Object.assign(p,{job,status,careerTrack:job,rankLevel:0,rankTitle:"rank0",careerStartAge:p.age});p.flags.rankPromotionAge=p.age;}
`+block+`
function init(job,status=job){p={job,status,careerTrack:job,rankLevel:4,age:35,careerStartAge:25,flags:{rankPromotionAge:30},standing:{}};}
init("사이퍼 폴");Object.assign(p.flags,{cpMissionWins:12,cpLoyalty:84});p.standing["사이퍼 폴"]=65;
setCareer("상점 점원","민간인");p.age=40;
assert(setCareer("사이퍼 폴","사이퍼 폴").restored);assert.equal(p.rankLevel,4);assert.equal(p.flags.cpMissionWins,12);assert.equal(p.standing["사이퍼 폴"],65);assert.equal(p.flags.rankPromotionAge,35);
for(const job of ["해군","해적","선원"]){init(job);setCareer("상점 점원","민간인");setCareer(job,job);minimumCareerRank(1);assert.equal(p.rankLevel,4);}
init("현상금 사냥꾼","민간인");Object.assign(p,{huntRank:"유명 사냥꾼",huntContractsCompleted:18,huntFailedContracts:2,huntReputation:70});setCareer("해적","해적");setCareer("현상금 사냥꾼","민간인");assert.equal(p.huntContractsCompleted,18);assert.equal(p.huntFailedContracts,2);assert.equal(p.huntReputation,70);assert.equal(p.huntRank,"유명 사냥꾼");
init("혁명군");p.careerMemory={"사이퍼 폴":{rankLevel:4,years:10}};assert(!setCareer("사이퍼 폴","사이퍼 폴",undefined,{fresh:true}).restored);assert.equal(p.rankLevel,0);p.flags.doubleAgent={cover:"사이퍼 폴"};p.rankLevel=2;setCareer("혁명군","혁명군",undefined,{fresh:true});assert.equal(p.careerMemory["사이퍼 폴"].rankLevel,4);
`);
run(assert);
console.log("career reentry tests passed");
