/* node tools/test-romance-encounter-frequency.cjs */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
let roll=.1,calls=0;
const p={age:24,job:"무직",status:"민간인",health:80,flags:{romanceInterest:"nami"},dream:{id:"romance",status:"진행"},place:{name:"웨더리아"},npcs:[],seenScenes:{}};
const w={};const math=Object.create(Math);math.random=()=>{calls++;return roll;};
const ctx={window:w,p,finished:false,Math:math,sceneKey:s=>s.key};
vm.createContext(ctx);vm.runInContext(read("npc-dialogue.js"),ctx);
for(const id of ["hancock","zoro","law","ace","nami"])w.NpcDialogue.register({id,name:id,scenes:["dialogue_"+id],relationship:{},encounterChance:["ace","nami"].includes(id)?.25:.10,present:()=>true,encounter:()=>({key:"dialogue_"+id}),parallelEncounter:()=>({key:"parallel_"+id}),reunion:()=>({key:"reunion_"+id})});
assert(w.NpcDialogue.encounterFor("nami"));assert.equal(calls,0);
assert(!w.NpcDialogue.encounterFor("ace"));assert.equal(calls,1);
roll=.01;assert(!w.NpcDialogue.encounterFor("ace"));assert.equal(calls,1);
p.age++;assert(w.NpcDialogue.encounterFor("ace"));
p.flags.romanceInterest=null;roll=.24;assert(w.NpcDialogue.encounterFor("nami"));assert(!w.NpcDialogue.encounterFor("zoro"));
p.flags.romanceInterest="zoro";assert(w.NpcDialogue.encounterFor("zoro"));assert(!w.NpcDialogue.encounterFor("nami"));
p.npcs=[{id:"nami",name:"nami",dialogueProfile:"nami",alive:true,role:"배우자"}];p.spouseId="nami";assert(w.NpcDialogue.encounterFor("nami"));
// Other dreams: profile-local odds fall by 60%; failed draws remain stable after reload.
p.npcs=[];delete p.spouseId;p.dream={id:"pirate_king",status:"진행"};p.age++;p.flags={romanceInterest:"nami"};
roll=.12;assert(!w.NpcDialogue.encounterFor("nami"));assert(!w.NpcDialogue.encounterFor("ace"));
roll=.01;const before=calls;assert(!w.NpcDialogue.encounterFor("nami"));assert.equal(calls,before);
p.flags=JSON.parse(JSON.stringify(p.flags));assert(!w.NpcDialogue.encounterFor("nami"));
p.age++;roll=.09;assert(w.NpcDialogue.encounterFor("nami"));assert(!w.NpcDialogue.encounterFor("zoro"));
p.age++;roll=.039;assert(w.NpcDialogue.encounterFor("zoro"));
p.age++;roll=.10;assert(!w.NpcDialogue.encounterFor("nami"));
p.dream=null;p.age++;roll=.10;assert(!w.NpcDialogue.encounterFor("nami"));
p.dream={id:"romance",status:"포기"};p.age++;assert(!w.NpcDialogue.encounterFor("nami"));
p.dream={id:"romance",status:"진행"};p.flags.romanceInterest=null;p.age++;roll=.24;assert(w.NpcDialogue.encounterFor("nami"));
p.dream={id:"family",status:"진행"};p.flags.familyInterest="nami";w.FamilyRoute={supports:()=>true,priority:()=>p.flags.familyInterest};
p.age++;roll=.99;assert(w.NpcDialogue.encounterFor("nami"),"deliberate family target");
p.flags.familyInterest="general";assert(!w.NpcDialogue.encounterFor("nami"),"incidental family meeting");
p.npcs=[{id:"nami",name:"nami",dialogueProfile:"nami",alive:true,role:"배우자"}];p.spouseId="nami";assert(w.NpcDialogue.encounterFor("nami"),"spouse outside romance dream");
delete w.FamilyRoute;
// The same reduced yearly draw is shared by first meetings, reunions, parallel scenes and dialogue offers.
p.dream={id:"wealth",status:"진행"};delete p.spouseId;p.age++;
p.flags={};p.npcs=[{id:"nami",name:"nami",dialogueProfile:"nami",alive:true,role:"지인",lastSeen:p.age-8,dialogue:{visits:1}}];
roll=.99;
assert(!w.NpcDialogue.encounter());assert(!w.NpcDialogue.reunion());assert.equal(w.NpcDialogue.parallelEncounters().length,0);
roll=.01;assert(!w.NpcDialogue.encounterFor("nami"));assert(!w.NpcDialogue.reunion());assert.equal(w.NpcDialogue.parallelEncounters().length,0);
p.age++;assert(w.NpcDialogue.encounter());assert(w.NpcDialogue.reunion());assert.equal(w.NpcDialogue.parallelEncounters().length,1);
p.saga={loverId:"nami"};p.npcs[0].role="연인";p.age++;roll=.99;assert(w.NpcDialogue.encounterFor("nami"));assert.equal(w.NpcDialogue.parallelEncounters().length,1);
w.NpcDialogue.register({id:"mentor",name:"mentor",scenes:["mentor"],present:()=>true,encounter:()=>({key:"mentor"})});
assert(w.NpcDialogue.encounterFor("mentor"),"non-romance NPC unaffected");
console.log("PASS: romance dream vs other dreams, yearly draw reuse, target and partner protection, reunion/parallel encounters, non-romance NPC");

