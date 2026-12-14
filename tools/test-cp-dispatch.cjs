const assert=require("node:assert/strict");
const create=require("../cipher-pol.js");
function fixture(rank=1){
 const places=[{name:"후샤 마을",sea:"이스트 블루",country:"고아 왕국"},{name:"로그타운",sea:"이스트 블루",country:"로그타운"},{name:"워터 세븐",sea:"그랜드 라인 전반부",country:"워터 세븐"},{name:"드레스로자 왕도",sea:"신세계",country:"드레스로자"},{name:"꽃의 나라",sea:"웨스트 블루",country:"꽃의 나라"},{name:"라프텔",sea:"신세계"}];
 const p={age:30,job:"사이퍼 폴",status:"사이퍼 폴",rankLevel:rank,careerStartAge:20,flags:{cpLoyalty:80,cpMissionWins:3,doubleAgentOffered:true},health:100,combat:80,knowledge:90,money:100000,place:places[0],sea:places[0].sea};
 let locked=false,merit=0;const inserted=[];
 const cp=create({player:()=>p,freed:()=>false,random:()=>0,merit:()=>merit,gainMerit:n=>merit+=n,log:()=>{},achieve:()=>{},moves:()=>[],learnable:()=>[],settled:()=>locked,seen:()=>true,canonMentor:()=>null,places:()=>places,insert:s=>inserted.push(s),travel:name=>{const d=places.find(x=>x.name===name);if(locked||!d)return false;p.place=d;p.sea=d.sea;return true;},battle:()=>true});
 return {p,cp,inserted,merit:()=>merit,lock:()=>locked=true,offer:()=>cp.next().find(s=>s.key==="cp_dispatch_offer")};
}
{
 const x=fixture();
 assert.deepEqual(x.cp.dispatchDestinations().map(z=>z.name),["로그타운"]);
 x.offer().choices[0].run();assert.equal(x.p.place.name,"로그타운");assert.equal(x.p.money,100000);
 x.cp.restoreDispatch("cp_dispatch_mission").choices[0].run();assert.equal(x.p.flags.cpMissionWins,4);assert.equal(x.merit(),5);
 x.cp.restoreDispatch("cp_dispatch_return").choices[0].run();assert.equal(x.p.place.name,"후샤 마을");assert(!x.p.flags.cpDispatch);assert(!x.offer());
}
{
 const x=fixture(3);assert(x.cp.dispatchDestinations().some(z=>z.name==="워터 세븐"));assert(!x.cp.dispatchDestinations().some(z=>z.name==="드레스로자 왕도"));assert.equal(x.offer().choices.length,3);
 const y=fixture(5);assert.equal(y.cp.dispatchDestinations().length,4);assert.equal(y.offer().choices.length,4);
}
{
 const x=fixture();x.offer().choices[0].run();x.cp.restoreDispatch("cp_dispatch_mission").choices[1].run();x.cp.restoreDispatch("cp_dispatch_return").choices[1].run();assert.equal(x.p.place.name,"로그타운");assert.equal(x.p.flags.cpMissionWins,3);assert.equal(x.merit(),2);
}
{
 const x=fixture();x.lock();assert(!x.offer());const y=fixture();y.p.flags.cpInfiltration={stage:1};assert(!y.offer());
}
{
 const x=fixture();x.offer().choices[0].run();x.p.status="민간인";x.p.job="상점 점원";assert(!x.cp.restoreDispatch("cp_dispatch_mission"));x.cp.next();assert(!x.p.flags.cpDispatch);
}
console.log("CP dispatch tests passed");
