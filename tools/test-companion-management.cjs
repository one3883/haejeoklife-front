"use strict";
const assert=require("node:assert/strict");
require("../companion-management.js");require("../world-map.js");
const M=globalThis.CompanionManagementModel,W=globalThis.WorldMapModel;
const P={age:30,health:80,job:"해적",status:"해적",crew:"테스트단",place:{name:"A"},flags:{crewCompanions:[]},npcs:[]};
const npc=(id,extra={})=>({id,name:id,alive:true,role:"동료",aff:"해적",home:"A",mapFollow:true,rel:70,age:25,...extra});
assert.equal(M.limit(P),3);
for(const [type,cap] of Object.entries({"소형 범선":5,"캐러벨":8,"브리간틴":12,"갤리온":16})){P.vessel={type};assert.equal(M.limit(P),cap);}
delete P.vessel;
P.npcs=[npc("a"),npc("b"),npc("c"),npc("story",{storyCrew:true})];
assert.equal(M.counts(P),3);assert.equal(M.factor(P),0);assert(!M.capacity(P));assert(!M.detach(P,P.npcs[3],"former"));
assert(M.detach(P,P.npcs[0],"ashore"));assert.equal(M.counts(P),2);assert.equal(M.category(P,P.npcs[0]),"away");assert(!W.canFollow(P,P.npcs[0]));
P.place={name:"B"};assert(!M.canReturn(P,P.npcs[0]));P.place={name:"A"};assert(M.rejoin(P,P.npcs[0]));assert.equal(M.counts(P),3);assert(W.canFollow(P,P.npcs[0]));
assert(M.detach(P,P.npcs[1],"former"));assert.equal(M.category(P,P.npcs[1]),"former");assert(M.rejoin(P,P.npcs[1]));assert.equal(P.npcs[1].role,"동료");
P.vessel={type:"캐러벨",crew:6,cap:15};P.npcs[2].isCrewCompanion=true;P.flags.crewCompanions=["c"];assert(M.detach(P,P.npcs[2],"ashore"));assert.equal(P.vessel.crew,5);assert.deepEqual(P.flags.crewCompanions,[]);assert(M.rejoin(P,P.npcs[2]));assert.equal(P.vessel.crew,6);assert.deepEqual(P.flags.crewCompanions,["c"]);
P.npcs[2].alive=false;assert.equal(M.category(P,P.npcs[2]),"dead");assert.equal(M.counts(P),2);assert.equal(M.factor(P),1);P.npcs.push(npc("d"));assert.equal(M.factor(P),.65);
P.flags.impelDown=true;assert(!M.canReturn(P,P.npcs[2]));
console.log("PASS: named companion capacity, fixed story crew, departure, map follow, local return, history, ship counts, death and probability");
