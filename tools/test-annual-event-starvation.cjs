/* node tools/test-annual-event-starvation.cjs */
"use strict";
const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const part=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i,a);return html.slice(i,j)};
const code=part("      function sceneKey(s)","      function progressionPriority(s)")+
 part("      function annualMinimum(player)","      function annualSceneRange(player")+
 part("        const RECUR_ESS =","        {\n          appendLifeSagaScenes = function")+
 part("      function pickMajorFirst(pool, cd)","      // ── 지식·명성")+
 part("      function randomScene(age)","      function schoolYearChoice()")+
 part("      const BANNED_TITLES =","      // 현상 유지 선택지는");
const run=new Function("assert",`
let p,scenes=[],placePool=[],jobPool=[];
const MIN_AGE={},rand=a=>a[0],chance=x=>x>.2,fitScene=s=>s.valid===false||(s.callbackValid&&!s.callbackValid())?null:s,
 S=()=>p.saga,epilogueActive=()=>false,isMinor=()=>false,seenCanon=()=>false,
 sk=(key,n)=>{p.skills[key]=(p.skills[key]||0)+n;},isCanonNewsScene=s=>!!s.news;
const placeScene=()=>pickEligibleAnnual(placePool,5),jobScene=()=>pickMajorFirst(jobPool,4);
`+code+`
const setup=()=>{p={age:25,job:"어부",status:"민간인",place:{name:"웨더리아"},sea:"그랜드 라인 전반부",flags:{},seenScenes:{},saga:{cnt:{}},worldEventsSeen:[],skills:{},health:100,knowledge:30,relationship:30,combat:30,happiness:30,reputation:0};scenes=[];placePool=[];jobPool=[];};
const event=(key,extra={})=>({key,title:key,choices:[{title:"choose"}],...extra});
setup();
const used=event("unique_story"),fresh=event("unused_story"),invalid=event("invalid",{valid:false});
p.seenScenes.unique_story=20;p.saga.cnt.unique_story=1;
assert.equal(pickEligibleAnnual([used,invalid,fresh],5).key,"unused_story");
assert.equal(pickEligibleAnnual([used,invalid],5),null);
assert.equal(pickMajorFirst([used,invalid,fresh],4).key,"unused_story");
assert(!annualCandidate(used));p.age=49;assert(!annualCandidate(used));p.age=50;assert(annualCandidate(used));
const recurring=event("job_navytrain");p.seenScenes.job_navytrain=45;p.saga.cnt.job_navytrain=7;assert(annualCandidate(recurring));p.age=49;assert(!annualCandidate(recurring));
setup();const local=weatheriaEvents();assert.equal(local.length,5);assert(local.every(s=>annualCandidate(s)));
const knowledge=p.knowledge;local[0].choices[0].run();assert.equal(p.knowledge,knowledge+3);
p.place={name:"후샤 마을"};assert(!annualCandidate(local[0]));assert(!annualSupplementPool().some(s=>s.key.startsWith("pl_weatheria_")));
const oldWork=annualSupplementPool().find(s=>s.key==="annual_extra_work");p.job="은퇴자";assert(!annualCandidate(oldWork));assert(!annualSupplementPool().some(s=>s.key==="annual_extra_work"));
setup();placePool=[event("region_a")];jobPool=[event("career_a")];refillAnnualCandidates();assert(scenes.some(s=>s.key==="region_a"));assert(scenes.some(s=>s.key==="career_a"));assert(scenes.every(s=>s._annualQueued));assert.equal(new Set(scenes.map(sceneKey)).size,scenes.length);
setup();for(let age=25;age<=27;age++){p.age=age;scenes=[];for(let j=0;j<3;j++){const s=nextAnnualSupplement();assert(s&&s.choices.length>=2);assert(!p.seenScenes[s.key]||age-p.seenScenes[s.key]>=annualRepeatCooldown(s));scenes.push(s);p.seenScenes[s.key]=age;}assert.equal(nextAnnualSupplement(),null);assert.equal(annualMinimumScene(0),null);}
p.flags.impelDown=true;assert.equal(annualSupplementPool().length,0);assert(annualMinimumScene(0));p.flags.impelDown=false;p.story={};assert.equal(annualSupplementPool().length,0);delete p.story;
setup();const first=randomScene(p.age);assert(first);p.seenScenes[first.id]=p.age;p.saga.cnt[first.id]=1;const second=randomScene(p.age);assert(second&&second.id!==first.id);scenes.push(second);assert(randomScene(p.age).id!==second.id);
setup();const sc=nextAnnualSupplement();const restored=annualSupplementPool().find(x=>x.key===sc.key);assert.equal(restored.title,sc.title);assert.deepEqual(restored.choices.map(c=>c.title),sc.choices.map(c=>c.title));
`);run(assert);
assert(html.includes("annualSupplementPool().find(s=>s.key===d.key)"));
console.log("PASS: prefilter, repeat cooldowns, old story limits, normal refill, Weatheria, context change, 3-year shortage, restore recipe and no adult filler");
