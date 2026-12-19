/* node tools/test-hometown-map-return.cjs */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
require("../world-map.js");require("../island-routes.js");
const M=globalThis.WorldMapModel,R=globalThis.IslandRoutes;
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const html=read("index.html"),map=read("world-map.js");
const all=Array.from(html.slice(html.indexOf("const places = ["),html.indexOf("];",html.indexOf("const places = ["))).matchAll(/sea:\s*"([^"]+)",\s*country:\s*"[^"]+",\s*name:\s*"([^"]+)"/g),m=>({sea:m[1],name:m[2]})).filter(x=>!["오하라","플레반스"].includes(x.name));
const place=n=>all.find(x=>x.name===n);
const player=(from,birth)=>({place:place(from),birthPlace:place(birth),sea:place(from).sea,age:25,health:100,status:"해적",job:"해적",flags:{},npcs:[],visitedPlaces:[birth,from],worldMap:{v:1,lastPlace:from,route:[],preferred:null}});
for(const [from,birth] of [["로그타운","후샤 마을"],["드럼섬","후샤 마을"],["엘바프","꽃의 나라"],["토리노 왕국","루브닐 왕국"],["쿠라이가나 섬","후샤 마을"],["워터 세븐","엔젤 아일랜드"]]){
 const p=player(from,birth);
 const route=M.hometownRoute(p,all);
 assert(route.length>=1,from+" -> "+birth);
 assert.equal(route.at(-1).name,birth);
 const visited=JSON.stringify(p.visitedPlaces);
 const before=JSON.stringify(p.worldMap.route);
 // Merely planning a return must never record unvisited islands or travel.
 assert.equal(JSON.stringify(p.visitedPlaces),visited);assert.equal(JSON.stringify(p.worldMap.route),before);
 p.worldMap.preferred=birth;
 assert.equal(M.hometownNext(p,all).name,route[0].name);
 if(route.length>1)assert(!M.eligibleMapDestinations(p,all).some(x=>x.name===birth));
 assert.equal(M.preferredDestination(p,all).name,route[0].name);
 for(const dest of route){
  assert(R.allowed(p,all,dest),p.place.name+" => "+dest.name);
  if(dest.name!==birth)assert.equal(M.hometownNext(p,all).name,dest.name);
  // Simulate reaching the next actual island and saving/reloading.
  p.place=dest;p.sea=dest.sea;M.sync(p);p.worldMap=JSON.parse(JSON.stringify(p.worldMap));
  assert.equal(p.worldMap.preferred,dest.name===birth?null:birth);
 }
 assert.equal(M.hometownNext(p,all),null);
 assert.equal(p.place.name,birth);
 if(place(from).sea!==place(birth).sea&&["이스트 블루","웨스트 블루","노스 블루","사우스 블루"].includes(place(birth).sea))assert(route.some(x=>x.name==="리버스 마운틴"));
}
const p=player("드럼섬","후샤 마을");p.worldMap.preferred=p.birthPlace.name;
const original=M.hometownNext(p,all);
for(const change of [{age:15},{health:0},{story:{}},{status:"천룡인"},{status:"수감자"},{job:"노예"},{job:"수감자"},{flags:{pendingDeath:true}},{flags:{impelDown:{level:1}}},{worldMap:{...p.worldMap,settlementLocked:true}},{worldMap:{...p.worldMap,voyage:{from:p.place.name,to:original.name}}}]){
 assert.equal(M.hometownRoute({...p,...change},all).length,0,JSON.stringify(change));
}
assert.equal(M.hometownRoute(p,all,{finished:true}).length,0);
assert.equal(M.hometownRoute(p,all.filter(x=>x.name!==p.birthPlace.name)).length,0);
assert.equal(M.hometownRoute({...p,birthPlace:{name:"성지 마리조아"}},[...all,{name:"성지 마리조아",sea:"신세계"}]).length,0);
p.worldMap.preferred=original.name;assert.equal(M.hometownNext(p,all),null);assert.equal(M.preferredDestination(p,all).name,original.name);
p.worldMap.preferred=p.birthPlace.name;
M.setSettlement(p,true);assert.equal(p.worldMap.preferred,null);assert.equal(M.hometownRoute(p,all).length,0);M.setSettlement(p,false);
// Actual scene decorator: mark/reorder an existing adjacent choice; never add the distant birthplace.
p.worldMap.preferred=p.birthPlace.name;p.money=1000000;
const next=M.hometownNext(p,all);let arrived=null;
const code=map.slice(map.indexOf("function decorateMove("),map.indexOf("const oldBegin="));
const scope={current:()=>p,nameOf:x=>x?.name,eligibleDestinations:()=>M.eligibleMapDestinations(p,all),preferredMapDestination:()=>M.preferredDestination(p,all),
 CrewPolicy:{longRouteLock:()=>null},window:{IslandRoutes:R},arrive:d=>{arrived=d.name;},log:()=>{}};
const decorate=vm.runInNewContext(code+"\ndecorateMove",scope);
const adjacent={title:next.name+"으로 떠난다",run:()=>{arrived=next.name;}};
const sc={key:"island_move_offer",body:"기존 본문",choices:[{title:"현재 섬에 남는다"},adjacent]};
decorate(sc);assert.equal(sc.choices[0],adjacent);assert(adjacent._mapPreferred);assert(sc.body.includes("귀향 목적지: 후샤 마을"));assert(!sc.choices.some(c=>c.title.startsWith("후샤 마을")));decorate(sc);assert.equal(sc.choices.length,2);assert.equal(sc.body.match(/귀향 목적지/g).length,1);
adjacent.run();assert.equal(arrived,next.name);
const fallback={key:"island_move_offer",body:"기존 본문",choices:[{title:"현재 섬에 남는다"}]};decorate(fallback);assert(fallback.choices[0]._mapInjected);assert(fallback.choices[0].title.startsWith(next.name));
p.knowledge=0;fallback.choices[0].run();assert.equal(arrived,next.name);assert.equal(p.money,950000);
const restricted={key:"special_reverse_leave",body:"기존 본문",choices:[{title:"이곳에 더 머문다"}]};decorate(restricted);assert.equal(restricted.choices.length,1);
p.worldMap.preferred=null;decorate(fallback);assert.equal(fallback.choices.length,1);assert.equal(fallback.body,"기존 본문");
// The chosen return route raises travel availability without lifting cooldowns or altering other lives.
const travel=player("드럼섬","후샤 마을");
travel.money=1000000;travel.flags.lastVoyagePlan=travel.age-2;
travel.vessel={name:"테스트선",type:"소형 범선",food:100,hull:100,maxHull:100,crew:2};
const random=Object.create(Math);random.random=()=>.99;
const events=[];
const config={p:travel,age:travel.age,Math:random,scenes:events,
 window:{CompanionDream:{member:()=>false},IslandRoutes:R,WorldMap:{isSettled:()=>M.isSettled(travel),homeNext:()=>M.hometownNext(travel,all),preferred:ds=>{const d=M.preferredDestination(travel,all);return ds.find(x=>x.name===d?.name)||null;}},RomanceRoute:{destination:()=>null}},
 CrewPolicy:{longRouteLock:()=>null,heat:()=>0,routeChoices:()=>{}},travelPlaces:()=>all,birthAllowed:()=>true,
 nextIslands:()=>R.choices(travel,all).map(r=>r.dest),seaDanger:()=>1,rand:xs=>xs[0]
};
const moveStart=html.indexOf('        const romanceDest=window.WorldMap?.isSettled()?null:window.RomanceRoute?.destination();');
const moveEnd=html.indexOf('        {\n          const cb = callbackScene();',moveStart);
assert(moveStart>=0&&moveEnd>moveStart);
const land=vm.runInNewContext("(function(){"+html.slice(moveStart,moveEnd)+"})",config);
const voyageStart=html.indexOf("      function voyagePlanEligible()"),voyageEnd=html.indexOf("      // opt.safer:",voyageStart);
const voyage=vm.runInNewContext(html.slice(voyageStart,voyageEnd)+"\nvoyageScene",config);
land();assert.equal(events.length,0);assert.equal(voyage(),null);
travel.worldMap.preferred=travel.birthPlace.name;land();assert.equal(events.length,1);
const nextLeg=M.hometownNext(travel,all);
assert(events[0].choices.some(c=>c.title.startsWith(nextLeg.name)&&!c._lock()));
const plan=voyage();assert(plan&&plan.major&&plan.minCooldown===1);
assert(plan.choices.some(c=>c.title.startsWith(nextLeg.name)&&!c._lock()));
travel.flags.lastVoyagePlan=travel.age;assert.equal(voyage(),null);
travel.flags.islandOfferAge=travel.age;land();assert.equal(events.length,1);
console.log("PASS: hometown button for distant/other-sea birthplaces, legal legs and Reverse Mountain, saved destination until arrival, no fake visits, movement restrictions and travel scene preference");
