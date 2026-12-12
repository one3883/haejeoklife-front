"use strict";
const create=require("../cipher-pol.js");
function run(create,assert){
 let rng=0,win=true,opts=null;
 const q={status:"사이퍼 폴",job:"사이퍼 폴",rankLevel:5,age:40,health:100,combat:95,knowledge:85,money:0,place:{name:"마리조아"},flags:{cpLoyalty:100,cpFailures:12,cpMissionWins:20}};
 const api={player:()=>q,freed:()=>false,random:()=>rng,merit:()=>100,gainMerit:()=>{},log:()=>{},achieve:()=>{},skill:()=>{},moves:()=>[],learnable:()=>[],seen:()=>true,settled:()=>true,canonMentor:()=>null,battle:o=>{opts=o;return win;},defect:()=>{q.job=q.status="민간인";}};
 const c=create(api),find=k=>c.next().find(x=>x.key===k),mission=()=>c.next().find(x=>x.key.startsWith("cp_mission_"));
 assert(!find("cp_trust_recovery")&&!find("cp_exit"),"old lifetime failures cannot cause warning");
 assert(mission().key==="cp_mission_guard","trusted CP0 gets priority mission");
 mission().choices[0].run();assert(q.flags.cpFailureStreak===0&&opts.extra>0,"rank bonus and streak reset");
 q.flags.cpLoyalty=60;q.flags.cpFailureStreak=0;rng=.99;win=false;
 // Choose a combat mission by excluding the noncombat row cooldowns.
 for(const id of ["contact","intel","document","research","classified","mentor"])q.flags["cpMission_"+id]=100;
 for(let i=0;i<3;i++){q.age+=4;mission().choices[0].run();}
 assert(q.flags.cpFailureStreak===3&&q.flags.cpFailures===15&&q.flags.cpLoyalty===36,"three consecutive failures tracked");
 assert(!!find("cp_trust_recovery"),"low trust plus streak triggers recovery");
 rng=0;find("cp_trust_recovery").choices[0].run();
 assert(q.flags.cpFailureStreak===0&&q.flags.cpLoyalty===56,"special mission restores +20");
 assert(!find("cp_trust_recovery"),"no immediate repeat");
 q.age+=6;assert(!find("cp_trust_recovery"),"no repeat from lifetime count");
 q.flags.cpFailureStreak=2;q.flags.cpLoyalty=65;win=true;mission().choices[0].run();assert(q.flags.cpFailureStreak===0,"normal success clears streak");
 q.age+=6;q.flags.cpLoyalty=25;q.flags.cpFailureStreak=0;let review=find("cp_trust_recovery");assert(review&&!review.body.includes("연이은 임무 실패"),"low loyalty without failures has separate wording");
 review.choices[1].run();assert(q.flags.cpLoyalty===35&&q.flags.cpFailureStreak===0,"training recovery");assert(!find("cp_trust_recovery"),"training resolves crisis");
 q.age+=6;q.flags.cpLoyalty=25;rng=.99;review=find("cp_trust_recovery");review.choices[0].run();assert(q.flags.cpLoyalty===17&&q.flags.cpFailureStreak===1,"failed recovery retains consequences");assert(!find("cp_trust_recovery"),"cooldown");
 q.age+=5;assert(!!find("cp_trust_recovery"),"unresolved crisis can retry later");
}
run(create,(ok,msg)=>{if(!ok)throw Error(msg);});
console.log("PASS: CP trust migration, streak, recovery, cooldown and senior priority");
