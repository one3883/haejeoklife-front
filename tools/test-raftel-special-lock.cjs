/* node tools/test-raftel-special-lock.cjs */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
require("../island-routes.js");
require("../world-map.js");
const R=globalThis.IslandRoutes,M=globalThis.WorldMapModel;
const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
const range=(start,end,from=0)=>{const i=html.indexOf(start,from),j=html.indexOf(end,i+start.length);assert(i>=0&&j>i,start);return html.slice(i,j);};
const places=vm.runInNewContext(range("const places = [","];").replace("const places = ","")+"]");
const raftel={name:"라프텔",sea:"신세계",country:"라프텔",w:0},ordinary=places.find(x=>x.name==="드레스로자 왕도");
const player=(place=raftel)=>({place,sea:place.sea,birthPlace:ordinary,age:40,health:90,knowledge:30,relationship:40,happiness:60,status:"해적",job:"해적",flags:{},vessel:{name:"배",food:100,crew:5},money:1000000,visitedPlaces:[place.name],visitedSeas:[place.sea],npcs:[]});
const specialNames=["리버스 마운틴","위스키 피크","리틀 가든","에니에스 로비","마린포드","발라티에","스릴러 바크","아마존 릴리","펑크 해저드","쿠라이가나 섬","웨더리아","카라이 바리 섬","에그헤드","엔젤 아일랜드","어인섬","성지 마리조아","임펠다운","페어리 바스","나만의 하늘섬"];
for(const name of specialNames){
 const dest=places.find(x=>x.name===name)||{name,sea:"신세계"};
 assert(!R.raftelDepartureAllowed(player(),dest),name);
 assert(!R.raftelDepartureAllowed(player(),name),name+" (saved name)");
 assert(R.raftelDepartureAllowed(player(ordinary),dest),name+" (ordinary origin)");
}
for(const dest of [{name:"new travel-only",travelOnly:true},{name:"new special",special:true},{name:"new storyOnly",storyOnly:true},{name:"new sky",country:"스카이피아"},{name:"new special sea",sea:"특수 장소"}])assert(!R.raftelDepartureAllowed(player(),dest));
assert(R.raftelDepartureAllowed(player(),ordinary));
const p=player(),all=[...places,raftel];
M.init(p);
const choices=M.eligibleMapDestinations(p,all);
assert(choices.length>0);assert(choices.every(d=>R.raftelDepartureAllowed(p,d)));
const blocked=places.find(x=>x.name==="에그헤드");
M.startVoyage(p,blocked);assert.equal(p.worldMap.voyage,null);
p.worldMap.preferred=blocked.name;
p.worldMap.voyage={from:raftel.name,to:blocked.name};
p.worldMap.interruptedVoyage={from:raftel.name,to:"펑크 해저드"};
M.sync(p);
for(const key of ["preferred","voyage","interruptedVoyage"])assert.equal(p.worldMap[key],null,key);
assert(!p.visitedPlaces.includes(blocked.name));
M.startVoyage(p,ordinary);assert.equal(p.worldMap.voyage.to,ordinary.name);
const ordinaryPlayer=player(ordinary);M.startVoyage(ordinaryPlayer,blocked);
assert.equal(ordinaryPlayer.worldMap.voyage.to,blocked.name);

// Execute the actual base inline travel/arrival callbacks, with minimal stubs.
// A rejected trip must not spend food, move the player, or grant arrival bonuses.
const src=[
 range("      function raftelDepartureAllowed(dest)", "      // 사황 칭호"),
 range("      function nextIslands()", "      function voyageScene("),
 range("      function voyage(dest, opt = {})", "      function shipwreck()"),
 range("      function arrivalScene(dest)", "      // ── 악마의 열매"),
 range("      function atRaftel()", "      {\n        const _tr")
].join("\n");
const ctx={p:player(),places,window:{IslandRoutes:R,CompanionDream:{member:()=>false}},rand:xs=>xs[0],scenes:[],sceneIndex:0,placeInfo:()=>"",getControl:()=>null,log:()=>{throw Error("blocked trip logged an effect");},exploreIsland:()=>{throw Error("blocked trip explored an island");}};
vm.createContext(ctx);vm.runInContext(src,ctx);
assert(ctx.voyagePlanEligible());assert(ctx.travelPlaces().every(d=>R.raftelDepartureAllowed(ctx.p,d)));
assert(ctx.nextIslands().length>0);assert(ctx.nextIslands().every(d=>R.raftelDepartureAllowed(ctx.p,d)));
const before=JSON.stringify(ctx.p);
ctx.voyage(blocked);
ctx.arrive(blocked);
for(const c of ctx.arrivalScene(blocked).choices)c.run();
assert.equal(JSON.stringify(ctx.p),before);
assert.equal(ctx.scenes.length,0);
ctx.p.flags={laughTaleReached:true,pirateKingSagaStage:7};
assert(!ctx.voyagePlanEligible());
ctx.p.flags.pirateKingEndingShown=true;
assert(ctx.voyagePlanEligible());
ctx.p=player(ordinary);
assert(ctx.travelPlaces().some(d=>d.name===blocked.name));
console.log("PASS: Raftel special-island departures blocked in route, travel pool, map, stale voyage and arrival, normal departures preserved");
