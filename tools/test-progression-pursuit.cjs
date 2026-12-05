// Run: node tools/test-progression-pursuit.cjs
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8"),prison=fs.readFileSync(path.join(__dirname,"../impel-down.js"),"utf8");
let count=0;
const check=(v,m)=>{assert.ok(v,m);count++};
const eq=(a,b,m)=>{assert.equal(a,b,m);count++};
function section(start,end){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,start);return html.slice(a,b);}
const model={status:"민간인",job:"어부",bounty:400000000,bountyIssued:true,flags:{}};
let freed=false,frozen=false;
const {hasIssuedBounty,canBePursued,pursuitRoster}=Function("p","window","worldFreed",section("      function hasIssuedBounty(","      function bountyPursuitScene(")+";return {hasIssuedBounty,canBePursued,pursuitRoster};")(model,{Warlord:{active:()=>frozen}},()=>freed);
eq(canBePursued(),true,"wanted civilian");
model.bountyIssued=false;eq(canBePursued(),false,"not wanted");model.bountyIssued=true;
model.flags.impelDown=true;eq(canBePursued(),false,"prison");delete model.flags.impelDown;
freed=true;eq(canBePursued(),false,"government defeated");freed=false;
frozen=true;eq(canBePursued(),false,"warlord frozen");frozen=false;
const seen=new Set(),roster=b=>pursuitRoster(b,id=>seen.has(id),id=>id==="moria"&&!seen.has("marineford"));
eq(roster(99999999),null,"minimum bounty");
check(!roster(1500000000).foes.some(x=>/후지토라|료쿠규/.test(x)),"no future admirals");
check(roster(500000000).foes.some(x=>/아오키지/.test(x)),"old admiral");
check(roster(100000000).foes.includes("크로커다일"),"active Crocodile");
seen.add("crocodile");check(!roster(100000000).foes.includes("크로커다일"),"arrested Crocodile");
seen.add("marineford");check(!roster(100000000).foes.some(x=>/모리아|쿠마/.test(x)),"former Warlords");
seen.add("newera");check(!roster(500000000).foes.some(x=>/아오키지|센고쿠|아카이누/.test(x)),"former admirals");
check(roster(1500000000).foes.some(x=>/후지토라|료쿠규/.test(x)),"new admirals");
seen.add("dressrosa");check(!roster(100000000).foes.includes("돈키호테 도플라밍고"),"arrested Doflamingo");
seen.add("reverie");check(roster(100000000).foes.every(x=>/해군|사이퍼/.test(x)),"abolished Warlords");
const p={age:60,seenScenes:{job_bigop:56,jobx_civil_cook_1:52},flags:{}},state={cnt:{job_bigop:3,jobx_civil_cook_1:5}};
const cd=section("      function progressionCooldown(","      function progressionPriority("),prune=section("        function pruneRepeats(","\n        {\n          appendLifeSagaScenes");
const {progressionCooldown,pruneRepeats}=Function("p","S","sceneKey","epilogueActive","chance","const RECUR_ESS=/^(revo_recruit|fam_anniv|strong_foe|job_kuma|현상금 의뢰)/;"+cd+prune+";return {progressionCooldown,pruneRepeats};")(p,()=>state,x=>x.key,()=>false,()=>false);
const arr=[{key:"job_bigop"},{key:"jobx_civil_cook_1"}];pruneRepeats(arr);
eq(arr.length,2,"lifetime cap bypassed");eq(progressionCooldown(arr[0]),4,"command cooldown");eq(progressionCooldown(arr[1]),8,"civil cooldown");
eq(progressionCooldown({key:"jobx_civarc_cook_0"}),null,"arc unchanged");eq(progressionCooldown({key:"jobx_civil_fruit_어부"}),null,"fruit unchanged");
const ordinary=[{key:"old_event"}];state.cnt.old_event=2;p.seenScenes.old_event=20;pruneRepeats(ordinary);eq(ordinary.length,0,"ordinary cap preserved");
const rule=prison.split("\n").find(l=>l.includes("const eligible=p&&!active()"));
const arrest=Function("p","active","worldFreed","info","hasIssuedBounty",rule+";return !!eligible;");
for(const [status,issued,captive,liberated,nonFatal,want] of [["민간인",true,false,false,false,true],["민간인",false,false,false,false,false],["해적",false,false,false,false,true],["혁명군",false,false,false,false,true],["민간인",true,true,false,false,false],["민간인",true,false,true,false,false],["민간인",true,false,false,true,false],["해군",false,false,false,false,false]]){
 const person={status,bountyIssued:issued,bounty:issued?400000000:0,flags:{}};eq(arrest(person,()=>captive,()=>liberated,{nonFatal},hasIssuedBounty),want,"arrest "+status);
}
console.log("Progression and pursuit checks passed: "+count);
