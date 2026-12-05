/* node tools/test-poststory-first-voyage.cjs */
"use strict";
const assert=require("node:assert/strict");
const {LuffyStory,createAdapter,firstPostStoryVoyagePlan:plan,completeFirstPostStoryVoyage:complete}=require("../story-mode.js");
const places=[
 {name:"엘바프 항구",country:"엘바프",sea:"신세계",w:2,canon:"본편"},
 {name:"엘바프",country:"엘바프",sea:"신세계",w:2,canon:"본편"},
 {name:"드레스로자 왕도",country:"드레스로자",sea:"신세계",w:4,canon:"본편"},
 {name:"프로덴스 왕국",country:"프로덴스 왕국",sea:"신세계",w:2,canon:"본편"},
 {name:"그린 비트",country:"그린 비트",sea:"신세계",w:2,canon:"본편"},
 {name:"바르티고",country:"바르티고",sea:"신세계",w:1,canon:"본편"},
 {name:"라프텔",country:"라프텔",sea:"신세계",w:1,canon:"본편"},
 {name:"후샤 마을",country:"고아 왕국",sea:"이스트 블루",w:5,canon:"본편"}
];
const visited=["엘바프 항구","드레스로자 왕도"],copy=x=>JSON.parse(JSON.stringify(x));
function make(){return {age:19,place:places[0],sea:"신세계",knowledge:50,happiness:60,relationship:40,flags:{storyFinale:{completed:true,ending:"adventure",firstVoyage:{status:"pending"}}},npcs:[{id:"n",name:"나미",alive:true,storyCrew:true,isCrewCompanion:true,rel:70},{id:"r",name:"로빈",alive:true,storyCrew:true,isCrewCompanion:true,rel:60}]};}
for(const choice of ["investigate","continue"]){
 const p=make(),a=plan(p,places,visited);assert.equal(a.companionName,"나미");assert.equal(a.destination,"프로덴스 왕국");assert(a.newIsland&&a.unexplored);assert.equal(a.usualDestination,"드레스로자 왕도");
 const saved=copy(p);assert.deepEqual(plan(saved,places,visited,x=>x.at(-1)),a);
 let moves=0;const move=x=>{moves++;saved.place=x;};
 assert(complete(saved,choice,places,move));assert.equal(moves,1);assert.equal(saved.age,19);
 assert.equal(saved.place.name,choice==="investigate"?a.destination:a.usualDestination);
 assert.equal(saved.knowledge,choice==="investigate"?54:52);assert.equal(saved.npcs[0].rel,choice==="investigate"?75:70);
 assert.equal(saved.flags.storyFinale.firstVoyage.status,"done");assert.equal(plan(copy(saved),places,visited),null);
 assert.equal(complete(saved,choice,places,move),false);assert.equal(moves,1);
}
{
 const p=make();p.npcs[0].storyAway=true;assert.equal(plan(p,places,visited).companionName,"로빈");
 const q=make();q.npcs[0].alive=false;q.npcs[1].isCrewCompanion=false;assert.equal(plan(q,places,visited),null);assert.equal(q.flags.storyFinale.firstVoyage.status,"skipped");
 const all=make();assert.equal(plan(all,places,places.map(x=>x.name)).unexplored,false);
 const no=make();assert.equal(plan(no,[places[0]],visited),null);assert.equal(no.flags.storyFinale.firstVoyage.status,"skipped");
}
for(const other of [{ending:"love"},{ending:"home"},{ending:"mentor"},{earlyAce:true},{terminal:true},{firstVoyage:undefined}]){
 const p=make();Object.assign(p.flags.storyFinale,other);assert.equal(plan(p,places,visited),null);
}
// Verify the actual canonical ending creates the pending flag, rather than relying on test fixtures.
{
 const p=make();p.flags={imuDefeated:true};p.story={version:2,index:LuffyStory.story.length,ending:"adventure",worldState:{characters:{},companions:{}}};
 const ad=createAdapter(LuffyStory,{place:(p,name)=>{p.place={name,sea:"신세계"};},finish:()=>{}});
 assert(ad.finishStory(p));assert.equal(p.flags.storyFinale.firstVoyage.status,"pending");assert.equal(p.story,undefined);
}
console.log("PASS: first post-story voyage choices, save/reload, companion availability, scope, and ending initialization");
