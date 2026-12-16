/* node tools/test-special-island-life.cjs */
"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),path=require("node:path");
const read=n=>fs.readFileSync(path.join(__dirname,"..",n),"utf8");
const src=read("special-islands.js"),ix=read("index.html"),route={};
new Function("window",read("island-routes.js"))(route);
const catalog=[...ix.matchAll(/\{\s*sea:\s*"([^"]+)",\s*country:\s*"([^"]+)",\s*name:\s*"([^"]+)"[^}]*\}/g)].map(m=>({sea:m[1],country:m[2],name:m[3],travelOnly:m[0].includes("travelOnly: true")}));
const names=["리버스 마운틴","위스키 피크","리틀 가든","에니에스 로비","마린포드","발라티에","스릴러 바크","아마존 릴리","펑크 해저드","쿠라이가나 섬","웨더리아","카라이 바리 섬","에그헤드"];
const h=new Function("window","places","src",`let p,scenes=[],sceneIndex=0,base=[];
let fitScene=s=>!s.callbackValid||s.callbackValid()?s:null,buildYearScenes=()=>{scenes=base.slice()},arrive=d=>{if(p.health>0){p.place=d;p.sea=d.sea}},rand=a=>a[0],sceneKey=s=>s.key,birthAllowed=x=>!!x&&!x.travelOnly&&!["웨더리아","쿠라이가나 섬"].includes(x.name),travelPlaces=()=>places,log=()=>{},ro=w=>((w.charCodeAt(w.length-1)-44032)%28===0?"로":"으로"),eul=w=>((w.charCodeAt(w.length-1)-44032)%28===0?"를":"을"),CrewPolicy={longRouteLock:()=>null},annualCandidate=()=>true,weatheriaEvents=()=>[],sk=()=>{},oddsText=()=>"",battle=()=>{},annualChoice=(title,desc,run)=>({title,desc,run}),annualActivity=(key,title,body,choices,callbackValid,minCooldown)=>({key,title,body,choices,callbackValid,minCooldown});eval(src);
return {setup(name,settings={}){const place=places.find(x=>x.name===name);p={place,sea:place.sea,age:25,job:"학자",status:"민간인",health:100,knowledge:10,happiness:10,relationship:10,money:0,flags:{},worldMap:{},...settings};scenes=[];base=[];window.WorldMap={isSettled:()=>!!p.worldMap.settlementLocked,preferred:()=>null};return p;},fit:s=>fitScene(s),build(rows=[]){base=rows;buildYearScenes();return scenes;},move:to=>{arrive(places.find(x=>x.name===to));return scenes;},restore:d=>window.SpecialIslands.restore(d),recover:rows=>window.SpecialIslands.recoverHub(rows),supplements:()=>window.SpecialIslands.supplements()};
`)(route,catalog,src);
let count=0;const check=(v,msg)=>{assert(v,msg);count++};
for(const name of names){const p=h.setup(name);
 for(const key of ["npc_death_parent","npc_death_spouse","world_flood","flood_survive","job_navy_warship_1","job_bigop","dream_trial_wealth","dream_sword_training_1","fam_child_1","dialogue_hancock_family","island_governance","fr_awaken","hk_train","annual_extra_study"])check(h.fit({key}),name+" blocked "+key);
 check(!h.fit({key:"special_other_visit",specialPlace:"다른 섬"}),name+" foreign event");check(!h.fit({key:"pl_other",callbackValid:()=>false}),name+" foreign local");check(!h.fit({key:"pl_other"}),name+" unguarded local");
 const rows=h.build();check(rows.some(s=>s.key.endsWith("_visit")),name+" visit");check(rows.some(s=>s.key.endsWith("_leave")),name+" leave");
 check(h.build([{key:"world_flood",essential:true}]).length===1,name+" fatal exclusivity");p.worldMap.settlementLocked=true;check(h.build().some(s=>s.key.endsWith("_leave"))===(name==="리버스 마운틴"),name+" locked leave");check(h.supplements().length===10,name+" fallback");
}
let p=h.setup("발라티에",{health:60,money:0});let row=h.build().find(s=>s.key==="special_baratie_visit");row.choices[0].run();check(p.health===60&&p.money===0,"free meal");p.money=10000;row.choices[0].run();check(p.money===0&&p.health===62,"paid meal");
p=h.setup("카라이 바리 섬");row=h.build().find(s=>/^special_karai_\d+$/.test(s.key));const d={key:row.key,specialPlace:p.place.name,choices:row.choices.map(c=>c.title)};check(h.restore(d)?.key===row.key,"restore extra");row.choices[0].run();check(!row.callbackValid(),"cooldown");p.age+=2;check(row.callbackValid(),"repeat");
for(const [name,to] of [["웨더리아","롱 링 롱 랜드"],["쿠라이가나 섬","워터 세븐"]]){p=h.setup(name);const dest=route.IslandRoutes.choices(p,catalog).map(x=>x.dest.name);check(dest.length===1&&dest[0]===to,name+" return "+dest);check(!route.IslandRoutes.passages(p,catalog).length,name+" passage bypass");}
p=h.setup("웨더리아");check(h.build().find(s=>s.key==="special_weatheria_leave").title==="웨더리아를 떠날 기회","grammar");
p=h.setup("리틀 가든",{age:25});row=h.build().find(s=>s.key==="special_little_0");row.choices[0].run();p.age+=4;check(h.build().some(s=>s.key==="special_little_0"),"repeat after four years");
p=h.setup("카라이 바리 섬",{job:"노예"});check(!h.build().length,"no tourist scenes for captive");
console.log("PASS: "+count+" checks on 13 special islands, location filters, flood, costs, routes, settlement, cooldowns and restore");

const hub="리버스 마운틴",old={key:"saga_arr_port_"+hub,title:hub+" — 부두의 아침"};
p=h.setup(hub);check(!h.fit(old),"obsolete generic hub port event rejected");
let rows=h.build([old,{key:"dream_pick"},{key:"annual_extra_study"}]);check(!rows.some(s=>s.key===old.key),"no generic port in year");check(rows.some(s=>s.key==="dream_pick")&&rows.some(s=>s.key==="annual_extra_study"),"life progression preserved");
let leave=rows.find(s=>s.key==="special_reverse_leave");check(leave.choices.length===6,"four blues, Grand Line and stay");
check(["로그타운","꽃의 나라","루브닐 왕국","브리스 왕국","위스키 피크"].every(n=>leave.choices.some(c=>c.title.startsWith(n))),"all five exits");
let v=rows.find(s=>s.key==="special_reverse_visit");v.choices[0].run();const k=p.knowledge;v.choices[0].run();check(p.knowledge===k,"visit reward once per year");
leave.choices.at(-1).run();check(!leave.callbackValid(),"stay consumes current exit");check(!h.recover([old]).length,"stay does not requeue departure");p.age++;check(h.recover([old]).some(s=>s.key==="special_reverse_leave"),"exit next year");
p=h.setup(hub,{worldMap:{settlementLocked:true}});rows=h.recover([old,{key:"dream_pick"}]);check(!p.worldMap.settlementLocked,"old settlement repaired");check(rows.length===2&&rows.some(s=>s.key==="special_reverse_leave")&&rows.some(s=>s.key==="dream_pick"),"legacy queue recovered with ordinary event");check(h.recover(rows).length===rows.length,"recovery idempotent");
for(const n of ["로그타운","꽃의 나라","루브닐 왕국","브리스 왕국","위스키 피크"]){p=h.setup(hub);h.build().find(s=>s.key==="special_reverse_leave").choices.find(c=>c.title.startsWith(n)).run();check(p.place.name===n,"exit "+n);}
p=h.setup(hub);let localKeys=new Set();for(let a=25;a<29;a++){p.age=a;let extra=h.build().find(s=>/^special_reverse_\d+$/.test(s.key));check(extra,"varied local event");localKeys.add(extra.key);extra.choices[0].run();}check(localKeys.size===4,"all local variants rotate");
p=h.setup("로그타운");rows=h.move(hub);const initial=rows.length;h.move(hub);check(rows.length===initial,"same-place arrival does not inject special events");check(rows.some(s=>s.key==="special_reverse_leave"),"arrival injects exit");
p=h.setup(hub,{health:0});check(!h.recover([old]).some(s=>s.key==="special_reverse_leave"),"dead player not recovered");
p=h.setup(hub);check(h.recover([{key:"world_flood"}]).length===1,"flood recovery exclusive");
console.log("PASS: Reverse Mountain legacy arrival, five exits, cooldown, four local variants and recovery; "+count+" total checks");
