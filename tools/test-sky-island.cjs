"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const D=require("../island-development-grid.js"),C=require("../island-action-core.js"),G=require("../sky-island-flight.js");
const sky=C.SKY_NAME;
let P={age:28,name:"테스트",health:90,happiness:55,knowledge:25,combat:70,status:"민간인",job:"상인",money:20000000,fruit:"둥실둥실 열매",fruitMastery:35,flags:{},place:{name:"시롭 마을"},world:{control:{"시롭 마을":"주민 자치"}},sea:"이스트 블루"};
const logs=[],E=C.create({player:()=>P,log:s=>logs.push(s),news:()=>{},shift:()=>{},gain:()=>{},random:()=>.99,control:()=>{throw Error("sky cannot alter world control");}});
assert(!C.canFoundSky(P));assert(!E.foundSky());
P.flags.awakened=true;assert(C.canFoundSky(P));assert(E.postponeSky());assert(!E.foundSky());
P.age+=3;assert(E.foundSky());assert(!E.foundSky());assert.equal(C.skyLand(P),sky);assert(C.canSkyManage(P));assert(!C.canDevelop(P));assert(C.canDevelop(P,sky));assert(!P.territory);assert.equal(C.taxIncome(P,sky),0);
assert.equal(C.current(P,sky),P.name);assert.equal(P.place.name,"시롭 마을");assert.deepEqual(P.world.control,{"시롭 마을":"주민 자치"});
const t=D.terrain(sky),coast=t.findIndex((v,i)=>D.fits(t,i,"port")),land=t.flatMap((v,i)=>v==="land"&&i!==coast?[i]:[]);
const cmds=[{i:coast,k:"port"},{i:land[0],k:"house"},{i:land[1],k:"farm"},{i:land[2],k:"market"},{i:land[3],k:"guard"},null];
assert(!E.developGrid(cmds,"시롭 마을",P.age));assert(E.developGrid(cmds,sky,P.age));assert.equal(C.left(P),0);assert.equal(C.tier(C.island(P,sky)),2);assert.equal(C.island(P,sky).grid.tiles.length,36);
assert.equal(D.levelName(C.island(P,sky),true),"번영하는 하늘 마을");assert.equal(D.facilityName("port",true),"공중 선착장");assert(!E.developGrid(cmds,sky,P.age));
assert(C.canSkyFly(P),"construction does not consume flight");const first=E.startSkyFlight();assert(first);assert(!E.startSkyFlight());
const before=C.island(P,sky).prosperity;assert(E.finishSkyFlight(first.id,{won:true,passed:10}));assert.equal(C.island(P,sky).prosperity,before+4);assert.equal(C.skyFlight(P).wins,1);assert(!E.finishSkyFlight(first.id,{won:true,passed:10}));assert(!C.canSkyFly(P));
P=JSON.parse(JSON.stringify(P));assert.equal(C.skyLand(P),sky);assert.equal(C.island(P,sky).grid.tiles.length,36);assert.equal(C.skyFlight(P).best,10);
P.place={name:"마린포드"};P.age++;const tax=C.taxIncome(P,sky);let money=P.money;assert(tax>0);E.annual();assert.equal(P.money,money+tax);E.annual();assert.equal(P.money,money+tax);
const second=E.startSkyFlight();assert(second);P=JSON.parse(JSON.stringify(P));assert(!C.canSkyFly(P));assert(E.abandonSkyFlight());assert(!E.abandonSkyFlight());assert.equal(C.skyFlight(P).wins,1);assert(!C.canSkyFly(P));
P.age++;P.story={};assert(!C.canSkyManage(P));assert(!E.startSkyFlight());assert.equal(C.taxIncome(P,sky),0);delete P.story;P.flags.awakened=false;assert(!C.canSkyManage(P));P.flags.awakened=true;
P.status="해적";P.job="해적";P.crew="테스트 해적단";P.rankTitle="선장";P.flags.ownCrew=true;P.territory="시롭 마을";P.world.control["시롭 마을"]=P.crew;P.place={name:P.territory};
assert(E.beginOccupation(P.territory));assert(E.choosePolicy("develop"));assert(C.canDevelop(P)&&C.canDevelop(P,sky));assert.equal(C.skyLand(P),sky);assert.equal(C.managedPlace(P),P.territory);
P.age++;money=P.money;const total=C.taxIncome(P)+C.taxIncome(P,sky);E.annual();assert.equal(P.money,money+total);
assert(!C.pirateNation(P));P.flags.impelDown=true;assert(!C.canSkyManage(P));assert(!C.canSkyFly(P));assert(!E.developGrid(cmds,sky,P.age));delete P.flags.impelDown;
assert.equal(C.SKY_GOAL,G.GOAL);
const noInput=G.create(4,40);G.flap(noInput);for(let i=0;i<500&&noInput.status==="play";i++)G.step(noInput,1/60);
assert.equal(noInput.status,"lost");assert.equal(noInput.passed,0);
const bird=G.create(3,40);G.flap(bird);bird.birds=[{x:G.X,y:bird.y,phase:0}];G.step(bird,.01);assert.equal(bird.cause,"새와 부딪힘");
const mountain=G.create(4,40);G.flap(mountain);mountain.gates[0].x=G.X-15;mountain.y=35;G.step(mountain,.01);assert.equal(mountain.cause,"절벽에 부딪힘");
let victories=0;
for(let seed=0;seed<100;seed++){
 const g=G.create(seed,35);G.flap(g);
 for(let k=0;k<6000&&g.status==="play";k++){
  const next=g.gates.find(a=>a.x+G.ROCK-g.distance>G.X-G.R),target=next?.center||150;
  if(g.y+Math.max(g.vy,0)*.11>target+12&&g.vy>0)G.flap(g);
  G.step(g,1/120);
 }
 assert.notEqual(g.status,"play");if(g.status==="won"){assert.equal(g.passed,10);victories++;}
}
assert(victories>=85,"controller should have wide passages");
assert(G.create(1,40).gates[0].gap>G.create(1,0).gates[0].gap);
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8"),map=fs.readFileSync(path.join(__dirname,"../world-map.js"),"utf8");
assert(html.includes('const sky=window.IslandActions?.skyScene()'));assert(html.includes('sky-island-flight.js?v='));
assert(map.includes('window.IslandActions?.open("sky")'));
const win={IslandActionCore:C,IslandDevelopment:D};
const ctx={window:win,p:{...P,flags:{awakened:true},territory:null},standing:()=>0,Math,finished:false,lifeResumeUnresolved:null,lifeResumeRestoring:false,TAC:{active:false},document:{getElementById:()=>null},log:()=>{},addNews:()=>{},shiftWorld:()=>{},gainStanding:()=>{},achieve:()=>{}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,"../island-actions.js"),"utf8"),ctx);
const offer=win.IslandActions.skyScene();assert.equal(offer.key,"island_opportunity_sky_found");assert.equal(offer.title,"나만의 하늘섬 만들기");assert.equal(win.IslandActions.restore(offer.key).title,offer.title);assert(offer.callbackValid());
offer.choices[0].run();assert.equal(win.IslandActions.skyLand(ctx.p),sky);assert(!offer.callbackValid());assert(!win.IslandActions.restore(offer.key));assert(win.IslandActions.entries(ctx.p).some(a=>a.id==="sky"));
console.log("PASS: sky unlock/postpone, independent territory, shared construction, separate flight, taxes, save migration, interruptions, UI restore and "+victories+"/100 controller wins");
// Exercise the actual canvas UI and cleanup with a minimal browser surface.
{
 const listeners=new Map(),frames=new Map();let seq=0,results=[];
 const noop=()=>{},context=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
 function element(tag,doc){
  const events=new Map();return {tag,ownerDocument:doc,style:{},children:[],events,appendChild(x){this.children.push(x);return x;},setAttribute:noop,focus:noop,remove:noop,getContext:()=>context,addEventListener:(k,v)=>events.set(k,v),removeEventListener:k=>events.delete(k)};
 }
 const document={hidden:false,createElement:t=>element(t,document),addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:k=>listeners.delete(k)};
 const window={requestAnimationFrame:fn=>{frames.set(++seq,fn);return seq;},cancelAnimationFrame:id=>frames.delete(id),confirm:()=>true};
 const browser={window,document,Date,Math};vm.createContext(browser);
 vm.runInContext(fs.readFileSync(path.join(__dirname,"../sky-island-flight.js"),"utf8"),browser);
 const parent=element("div",document);assert(window.SkyIslandFlight.mount(parent,{seed:1,mastery:40,onFinish:r=>results.push(r)}));
 const canvas=parent.children.find(e=>e.tag==="canvas");assert(canvas);assert(listeners.has("keydown"));
 canvas.events.get("pointerdown")({isPrimary:true,preventDefault:noop});
 for(let t=0;t<9000&&!results.length;t+=16){for(const [id,f] of [...frames]){frames.delete(id);f(t);}}
 assert.equal(results.length,1);assert.equal(results[0].won,false);assert(!listeners.has("keydown"));assert(!canvas.events.has("pointerdown"));assert.equal(frames.size,0);
 const again=element("div",document);assert(window.SkyIslandFlight.mount(again,{seed:2,mastery:40,onFinish:r=>results.push(r)}));again.children.find(e=>e.textContent==="탐험 중단").onclick();assert.equal(results.length,2);assert.equal(frames.size,0);assert.equal(listeners.size,0);
 console.log("PASS: canvas draw, touch input, result delivery, quit, animation and listener cleanup");
}
