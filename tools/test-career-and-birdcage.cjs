/* node tools/test-career-and-birdcage.cjs */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8"),canon=fs.readFileSync(path.join(__dirname,"../canon-intervention.js"),"utf8");
const start=html.indexOf("      function initialCareerPending("),end=html.indexOf("      function buildYearScenes()",start);
const p={age:20,job:"구직 준비생",status:"민간인",flags:{formerSlave:true},place:{name:"그린 비트",country:"그린 비트"}};
const {initialCareerPending,currentSceneEligibility,sceneNeedsCurrentEligibility}=Function("p","sceneKey",html.slice(start,end)+";return {initialCareerPending,currentSceneEligibility,sceneNeedsCurrentEligibility};")(p,s=>s.key||s.id||s.title);
const first={title:"자유를 되찾은 뒤"},newJob={title:"첫 직업을 정하다"};
assert.ok(initialCareerPending());assert.ok(currentSceneEligibility(first));assert.ok(currentSceneEligibility(newJob));
p.job="해적";p.status="해적";p.flags.ownCrew=true;p.crew="로제 해적단";assert.equal(initialCareerPending(),false);assert.equal(currentSceneEligibility(first),false);assert.equal(currentSceneEligibility(newJob),false);
p.job="구직 준비생";assert.equal(initialCareerPending(),false);p.status="민간인";delete p.flags.ownCrew;assert.ok(initialCareerPending());
p.flags.impelDown=true;assert.equal(initialCareerPending(),false);delete p.flags.impelDown;p.age=15;assert.equal(initialCareerPending(),false);p.age=20;
for(const s of [{key:"intervention_dress"},{title:"드레스로자를 덮은 '새장'"}]){
 assert.ok(sceneNeedsCurrentEligibility(s));assert.equal(currentSceneEligibility(s),false);p.place={name:"드레스로자 왕도",country:"드레스로자"};assert.ok(currentSceneEligibility(s));p.place={name:"그린 비트",country:"드레스로자"};assert.equal(currentSceneEligibility(s),false);
}
const arcs=canon.slice(canon.indexOf("const arcs="),canon.indexOf("const state="));
const hereLine=canon.split("\n").find(l=>l.startsWith("const here="));
const {here,dress,fish}=Function("p",arcs+hereLine+";return {here,dress:arcs.find(a=>a[0]==='dress'),fish:arcs.find(a=>a[0]==='fish')};")(p);
assert.equal(here(dress),false);p.place={name:"드레스로자 왕도",country:"드레스로자"};assert.ok(here(dress));p.place={name:"어인섬",country:"어인섬"};assert.ok(here(fish));assert.equal(here(dress),false);
assert.ok(html.includes('atPlace("드레스로자 왕도"),\n              {...autoScene('));assert.ok(html.includes('callbackValid:()=>atPlace("드레스로자 왕도")'));
assert.ok(html.includes("!currentSceneEligibility(s) || !statusFits(s)"));
assert.ok(html.includes("x.choices && sceneNeedsCurrentEligibility(x)"));
console.log("PASS: queued initial career, post-slavery captain, saved pending choice, Birdcage location and other intervention location");
