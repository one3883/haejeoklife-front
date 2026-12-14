/* node tools/test-faction-board.cjs */
"use strict";
const C=require("../faction-board-core.js");

const assert=(x,msg)=>{if(!x)throw Error(msg)};
const eq=(a,b,msg)=>assert(a===b,msg+": "+a+" !== "+b);
const t1={id:"pirate:A",name:"A 해적단",kind:"pirate",power:45},t2={id:"pirate:B",name:"B 해적단",kind:"pirate",power:70},t3={id:"navy:N",name:"해군 본부",kind:"navy",power:145};
function fixture(){
 let P={age:30,name:"테스트",health:100,combat:70,job:"해적",status:"해적",rankTitle:"선장",rankLevel:5,careerStartAge:18,reputation:60,money:30000000,crew:"테스트 해적단",vessel:{crew:25,cap:30},flags:{ownCrew:true},place:{name:"로그타운"},world:{control:{"시롭 마을":"테스트 해적단"}},territory:"시롭 마을"};
 let roll=.5,targets=[t1,t2,t3],logs=[],news=[],changes=[];
 const E=C.create({player:()=>P,targets:()=>targets,random:()=>roll,merit:()=>80,sword:()=>60,nationOK:()=>false,foundNation:()=>false,log:x=>logs.push(x),news:x=>news.push(x),achieve:()=>{},gain:()=>{},shift:(k,n)=>changes.push([k,n]),control:(n,f)=>P.world.control[n]=f,removeMod:()=>{},swordGrowth:()=>{}});
 return {P,E,logs,news,changes,roll:n=>roll=n,setTargets:t=>targets=t,next(){P.age++;return E.annual()}};
}
{
 const f=fixture(),{P,E}=f;
 eq(C.owner(P).kind,"pirate","owner");
 assert(E.diplomacy(t1.id,"gift"),"gift");
 eq(C.relation(P,t1).score,65,"relation");
 assert(!E.diplomacy(t1.id,"gift"),"same target same year");
 assert(E.diplomacy(t2.id,"gift"),"second order");
 assert(!E.diplomacy(t3.id,"war"),"annual order limit");
 f.next();assert(E.diplomacy(t1.id,"gift"),"second gift");
 f.next();assert(E.diplomacy(t1.id,"pact"),"pact");
 assert(E.diplomacy(t2.id,"war"),"declare war");
 eq(C.activeWars(C.ledger(P)).length,1,"one war");
 eq(C.support(P,"B 해적단"),.04,"allied support");
 eq(C.support(P,"무관한 적"),0,"no unrelated support");
 assert(E.strategy(t2.id,"offense"),"strategy");
 f.roll(.03);f.next(); // 3% avoids the 1.5% betrayal, wins battle
 const w=C.ledger(P).wars[t2.id];eq(w.score,34,"offense score");
 const money=P.money;eq(E.annual(),0,"annual idempotent");eq(P.money,money,"no double payment");
 f.next();f.next();eq(w.state,"victory","campaign victory");
 assert(C.relation(P,t2).truceUntil>P.age,"truce");
 assert(!E.diplomacy(t2.id,"war"),"truce blocks war");
 assert(f.news.some(x=>x.includes("전쟁 승리")),"victory news");
 const saved=JSON.parse(JSON.stringify(P));eq(C.ledger(saved).wars[t2.id].state,"victory","save persistence");
}
{
 const f=fixture(),{P,E}=f;assert(E.diplomacy(t3.id,"war"),"war on navy");
 E.strategy(t3.id,"offense");f.roll(.99);f.next();f.next();f.next();
 eq(C.ledger(P).wars[t3.id].state,"defeat","defeat");eq(P.world.control["시롭 마을"],"세계정부","territory loss");eq(P.territory,null,"old territory cleared");
}
{
 const f=fixture(),{P,E}=f;assert(E.diplomacy(t2.id,"war"),"war");
 f.next();assert(E.diplomacy(t2.id,"peace"),"peace");eq(C.ledger(P).wars[t2.id].state,"peace","peace result");
}
{
 const f=fixture(),{P,E}=f;assert(E.diplomacy(t2.id,"war"),"war");
 f.setTargets([t1,t3]);f.next();eq(C.ledger(P).wars[t2.id].state,"withdrawn","era transition");
}
{
 const f=fixture(),{P,E}=f;assert(E.diplomacy(t2.id,"war"),"war");P.status="민간인";P.job="어부";f.next();
 eq(P.flags.factionBoard.owners["crew:테스트 해적단"].wars[t2.id].state,"withdrawn","career change");
}
for(const type of ["hunter","trade","dojo","revolution","mercenary"]){
 const f=fixture(),{P,E}=f;P.status="민간인";P.job="상인";P.crew=null;const before=P.money;
 assert(E.founder(type),"found "+type);eq(P.money,before-C.TYPES[type].price,"founding cost");
 eq(P.job,"상인","existing career");const o=P.flags.factionBoard.organization;
 assert(E.orgAction("recruit"),"recruit");eq(o.members,13,"members");assert(!E.orgAction("train"),"org orders");
 f.next();assert(E.orgAction("project"),"project");f.roll(.1);f.next();eq(o.completed,1,"project result");
 P.job="은퇴자";P.flags.retired=true;assert(C.compatible(P,o),"retired management");assert(C.owner(P),"retired owner");
 P.status="해군";assert(!C.compatible(P,o),"career suspension");eq(C.projected(P),0,"suspended income");
}
{
 const f=fixture(),{P,E}=f;P.job="왕";P.status="민간인";P.flags.nation="테스트 왕국";E.syncNation(P);
 eq(P.flags.factionBoard.organization.type,"nation","native nation integration");assert(!E.orgAction("dissolve"),"no king dissolution");
}
{
 const f=fixture(),{P,E}=f;P.flags.alliance=t1.name;eq(C.relation(P,t1).pact,"alliance","legacy alliance");assert(E.diplomacy(t1.id,"break"),"break legacy");eq(P.flags.alliance,false,"legacy cleanup");
}
{
 const f=fixture(),{P,E}=f;P.flags.impelDown=true;assert(!C.eligible(P),"prison restriction");assert(!E.diplomacy(t1.id,"war"),"no prison war");
}
console.log("PASS: faction permissions, alliances, annual order limits, war strategy and outcomes, territory transfer, truces, era changes, organization types, retirement, save persistence");
