/* node tools/test-year-resume.cjs */
"use strict";
const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const part=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i,a);return html.slice(i,j)};
const code=part("      function lifeSaveClone(","      function serializeGame()")+part("      function showScene()","      function finishScene()")+part("      function startClock()","      function endYearEarly()")+part("      function clockShouldRun()","      // ── 지나간 사건 다시 보기 ──");
const factory=new Function("console",`
let p,scenes=[],sceneIndex=0,finished=false,paused=false,awaiting=false,userPaused=false,autoPlay=true,rate=1,yearMs=20000,yearElapsed=0,timer=null,autoAdvanceTimer=null,autoAdvanceRemaining=0,autoAdvanceLastTick=0;
let lifeYearReplay=null,lifeResumeRestoring=false,lifeResumeUnresolved=null;
let shop=false,archiveCount=0,finishCount=0,yearCount=0,saves=0,now=0,tickId=0;
const intervals=new Map(),setInterval=fn=>{intervals.set(++tickId,fn);return tickId},clearInterval=id=>intervals.delete(id),Date={now:()=>now};
const document={getElementById:id=>id==="shopOverlay"&&shop?{}:null},shopTimePaused=()=>!!document.getElementById("shopOverlay");
const placeA={name:"A"},placeB={name:"B"},places=[placeA,placeB],MARIJOA={name:"M"},LifeScore={attach:x=>x},window={WorldMap:{restore:()=>{},rebuildYear:f=>f()}};
const relinkPlaces=()=>{p.place=places.find(x=>x.name===p.place.name)||p.place};
const restoreModYearly=()=>{},sceneKey=s=>s.key||s.title,scenesPending=()=>scenes.length>0&&sceneIndex<scenes.length,seenCanon=id=>p.canonSeen[id]!==undefined;
const CANON_EVENTS=[{id:"news",title:"news",body:"news body"}];
const canonNewsScene=ev=>({key:"canon_"+ev.id,title:ev.title,body:ev.body,_canonReserved:true,_canonMilestone:ev.id,choices:null,effect:()=>{p.canonSeen[ev.id]=p.age;}});
const canonMilestoneInProgress=id=>!!p.flags.canonNewsPending?.[id],expandCanonNews=x=>{x._canonExpanded=true;return [x]};
const shipJobScene=()=>({key:"ship_job",title:"ship job",body:"ship job",choices:[{title:"work",run:()=>{p.job="sailor";}}]});
const el={style:{},innerHTML:""},$=()=>el;
const ageLabel=()=>p.age,fitScene=x=>x,progressionCooldown=()=>null,careerLadder=()=>[],recordAnnualSceneShown=()=>{},eventIncomeBonus=()=>{},recordCanonNewsSpacing=(P,x)=>{x._canonGapCounted=true;},completeCanonLocal=()=>{},log=()=>{},showArtFor=()=>{},chipRow=()=>"",lastArchive=()=>({}),applyAutoEffect=x=>{x.effect();},saveGame=()=>{saves++;},setEvent=(title,body,choices,phase,record)=>{awaiting=!!choices;if(record)archiveCount++;},finishScene=()=>{finishCount++;},newYear=()=>{yearCount++;},die=()=>{};
function buildYearScenes(){
  const captured=p.npcs[0],r=Math.random();
  p.flags.generated=r;
  scenes=[{key:"auto",title:"auto",body:"first",effect:()=>{p.money+=10;},choices:null},
    {key:"choice",title:"choice",body:"second",choices:[{title:"help",run:()=>{captured.rel+=5;p.money-=2;}}]},
    {key:"last",title:"last",body:"third",choices:null,effect:()=>{p.money+=4;}}];
  sceneIndex=0;
}
`+code+`
return {
  init(){p={age:22,health:100,job:"worker",money:100,place:placeA,flags:{},npcs:[{id:"n",rel:10}],canonSeen:{},history:[],mods:[]};scenes=[];sceneIndex=0;lifeYearReplay=null;archiveCount=0;finished=false;awaiting=false;paused=false;userPaused=false;autoPlay=true;},
  build:buildResumableYear,show:showScene,
  save(){return lifeSaveClone({p,queue:lifeYearSave()});},
  load(d,partial=false){p=lifeSaveClone(d.p);relinkPlaces();scenes=[];sceneIndex=0;lifeYearReplay=null;return restoreYearQueue(d.queue,partial);},
  insert(x){scenes.splice(sceneIndex+1,0,x);},
  advance(){sceneIndex++;showScene();},
  click(){scenes[sceneIndex].choices[0].run();},
  move(){p.place=placeB;},
  stat(){return {money:p.money,rel:p.npcs[0].rel,age:p.age,place:p.place.name,job:p.job,keys:scenes.slice(sceneIndex).map(sceneKey),archiveCount,generated:p.flags.generated,saves};},
  pauseShop(v){shop=v;},clock:startClock,arm:armAutoAdvance,setManual(v){userPaused=v;},tick(n=1){for(let i=0;i<n;i++){now+=200;for(const f of [...intervals.values()])f();}},time(){return {yearElapsed,autoAdvanceRemaining,yearCount,finishCount,userPaused};},stop:stopClock
};`);
const t=factory(console);
t.init();t.build();t.show();
let d=t.save();assert.equal(d.p.money,110);assert.equal(d.queue.pending.length,3);
assert(t.load(d));t.show();assert.equal(t.stat().money,110);assert.equal(t.stat().archiveCount,1);
t.advance();t.move();d=t.save();assert.equal(d.queue.pending.length,2);
assert(t.load(d));t.show();assert.deepEqual(t.stat().keys,["choice","last"]);assert.equal(t.stat().place,"B");
t.click();assert.equal(t.stat().money,108);assert.equal(t.stat().rel,15);t.advance();assert.equal(t.stat().money,112);
d=t.save();assert(t.load(d));t.show();assert.equal(t.stat().money,112);
t.init();t.build();t.show();t.insert({key:"unknown_dynamic",title:"unknown",body:"unknown",choices:[{title:"test",run:()=>{}}]});
d=t.save();assert(!t.load(d));assert.equal(t.stat().money,110);assert(t.load(d,true));assert.deepEqual(t.stat().keys,["auto","choice","last"]);
t.init();t.build();t.show();t.insert({key:"ship_job",title:"ship job",body:"ship job",choices:[{title:"work",run:()=>{}}]});
d=t.save();assert(t.load(d));assert.deepEqual(t.stat().keys,["auto","ship_job","choice","last"]);t.advance();t.click();assert.equal(t.stat().job,"sailor");
t.init();t.clock();t.tick(3);let before=t.time();t.pauseShop(true);t.tick(100);assert.equal(t.time().yearElapsed,before.yearElapsed);assert.equal(t.time().yearCount,before.yearCount);t.pauseShop(false);t.tick(2);assert.equal(t.time().yearElapsed,before.yearElapsed+400);t.stop();
t.arm();t.tick(2);before=t.time();t.pauseShop(true);t.tick(100);assert.equal(t.time().autoAdvanceRemaining,before.autoAdvanceRemaining);assert.equal(t.time().finishCount,before.finishCount);t.pauseShop(false);t.tick(1);assert.equal(t.time().autoAdvanceRemaining,before.autoAdvanceRemaining-200);t.setManual(true);t.pauseShop(true);t.pauseShop(false);before=t.time();t.tick(10);assert.equal(t.time().autoAdvanceRemaining,before.autoAdvanceRemaining);assert.equal(t.time().userPaused,true);
console.log("PASS: exact queue/order, no duplicated auto effects or archive, captured NPC references, dynamic ship job, explicit partial fallback, both shop timers, manual pause");
