"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=name=>fs.readFileSync(path.join(__dirname,"..",name),"utf8");
const run=new Function("initial","locations",`
let p=initial,scenes=[],sceneIndex=0;
const window={WorldMap:{isSettled:()=>!!p.worldMap?.settlementLocked,preferred:()=>null}},CrewPolicy={longRouteLock:()=>false};
const rand=a=>a[0],sceneKey=s=>s.key,travelPlaces=()=>locations,birthAllowed=x=>!!x&&!x.travelOnly;
const ro=()=> "으로",eul=()=>"을",log=()=>{},sk=()=>{},oddsText=()=>"",battle=()=>{},weatheriaEvents=()=>[],annualCandidate=()=>true;
function fitScene(s){return !s.callbackValid||s.callbackValid()?s:null}
function buildYearScenes(){scenes=[{key:"ordinary",title:"일반 사건"}];sceneIndex=0;}
function arrive(dest){p.place=dest;p.sea=dest.sea}
${read("island-routes.js")}
${read("special-islands.js")}
return {build:()=>{buildYearScenes();return scenes},arrive,fit:s=>fitScene(s),future:()=>window.FutureSpecialIslands()};
`);
const sea="신세계";
const dress={name:"드레스로자 왕도",sea},pro={name:"프로덴스 왕국",sea},karai={name:"카라이 바리 섬",sea,travelOnly:true},unknown={name:"신규 특수 섬",sea,travelOnly:true};
const all=[dress,pro,karai,unknown],p={age:30,health:80,status:"해적",job:"해적",place:karai,sea,flags:{},money:0,happiness:50,knowledge:20,combat:30};
let engine=run(p,all),scenes=engine.build();
assert(!scenes.some(x=>x.key==="ordinary"));
assert(scenes.some(x=>x.key==="special_karai_visit"));
let extras=scenes.filter(x=>/^special_karai_\d+$/.test(x.key));assert.equal(extras.length,2);
const first=extras.map(x=>x.key);extras.forEach(x=>x.choices[0].run());
p.age++;scenes=engine.build();extras=scenes.filter(x=>/^special_karai_\d+$/.test(x.key));assert.equal(extras.length,2);assert(extras.every(x=>!first.includes(x.key)));
let leave=scenes.find(x=>x.key==="special_karai_leave");assert(leave);assert(leave.choices.some(x=>x.title.includes(pro.name)));assert(leave.choices.some(x=>x.title.includes(dress.name)));
assert(engine.future().some(x=>x.key==="special_karai_visit"));
leave.choices.find(x=>x.title.includes(pro.name)).run();assert.equal(p.place.name,pro.name);assert(!engine.fit(leave));assert(engine.fit({key:"ordinary"}));
engine.arrive(karai);assert(engine.build().some(x=>x.key==="special_karai_leave"));
p.worldMap={settlementLocked:true};scenes=engine.build();assert(scenes.some(x=>x.key==="special_karai_visit"));assert(!engine.fit(scenes.find(x=>x.key==="special_karai_leave")));
delete p.worldMap;p.place=unknown;scenes=engine.build();assert(scenes.some(x=>x.key==="special_unmapped_visit"));assert(scenes.some(x=>x.key==="special_unmapped_leave"));assert(!scenes.some(x=>x.key==="ordinary"));
p.place={name:"카라이 바리 섬",sea};assert(engine.build().some(x=>x.key==="special_karai_visit"));
console.log("PASS: Karai Bari visit, rotating activities, two-way departure, settlement, arrival, legacy and unmapped travel-only island fallback");
