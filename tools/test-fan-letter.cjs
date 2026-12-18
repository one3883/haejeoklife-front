/* node tools/test-fan-letter.cjs */
"use strict";
const assert=require("node:assert/strict"),create=require("../fan-letter.js");
let p={age:16,health:100,flags:{},job:"학생"},news=new Set(),achievements=[],logs=[],saves=0,rollValue=.01,rollCalls=0;
const route=create({player:()=>p,news:id=>news.has(id),save:()=>saves++,random:()=>{rollCalls++;return rollValue;},achieve:x=>achievements.push(x),log:x=>logs.push(x)}),t=route._test;
for(const age of [0,5,9,10,20,21,40,90]){p.age=age;assert(!route.offer(),"before departure age "+age);}
news.add("luffy_departure");
for(const age of [0,5,9,10,20,21,29,30]){p.age=age;assert(route.offer(),"after departure age "+age);assert.equal(route.offer().minAge,0);assert.equal(route.offer().tags.join(","),"fan letter");}
for(const age of [31,40,90]){p.age=age;assert(!route.offer(),"age cap "+age);}
p.age=30;
assert.equal(t.validTargets().map(x=>x[0]).join(","),"luffy,zoro,nami,usopp,sanji,chopper");
assert(!route.offer().body.includes("써니 호"));
news.add("crocodile");assert.equal(t.validTargets().map(x=>x[0]).join(","),"luffy,zoro,nami,usopp,sanji,chopper,robin");
news.add("enies");assert.equal(t.validTargets().map(x=>x[0]).join(","),"luffy,zoro,nami,usopp,sanji,chopper,robin,franky");
news.add("sabaody");assert(route.offer());assert.equal(t.validTargets().map(x=>x[0]).join(","),"luffy,zoro,nami,usopp,sanji,chopper,robin,franky,brook");assert(route.offer().body.includes("흩어진"));
news.add("return");assert(route.offer());assert(route.offer().body.includes("샤본디"));
news.add("dressrosa");assert(route.offer());assert(!route.offer().body.includes("샤본디"));
assert(!t.validTargets().some(x=>x[0]==="jinbe"));news.add("wano");assert.equal(t.validTargets().map(x=>x[0]).join(","),"luffy,zoro,nami,usopp,sanji,chopper,robin,franky,brook,jinbe");
p.age=31;p.flags={fanLetter:{status:"open",attempts:1,target:"zoro",inFlight:false}};assert(route.offer(),"existing attempt remains recoverable");p.flags={};p.age=16;
p.story={};assert(!route.offer());delete p.story;
for(const [status,chance] of [["민간인",.1],["해적",.04],["해군",.03],["혁명군",.04],["사이퍼 폴",0],["천룡인",0],["무직",.1],["학생",.1]]){
 p.status=status;assert.equal(t.careerChance(p),chance);
 for(const value of [0,.0299,.03,.0399,.04,.0999,.1,.2499,.25,.9999]){
  p.flags={};rollValue=value;assert.equal(!!route.offer(),value<chance,status+" "+value);
 }
}
// Civilians must also keep the same failed annual draw, including after reload.
p.status="민간인";p.flags={};rollValue=.11;rollCalls=0;
assert(!route.offer());rollValue=0;
for(let i=0;i<100;i++)assert(!route.offer(),"civilian same-year failure");
assert.equal(rollCalls,1);p.flags=JSON.parse(JSON.stringify(p.flags));assert(!route.offer(),"civilian saved roll");
p.age++;assert(route.offer());assert.equal(rollCalls,2);
p.status="사이퍼 폴";p.job="조선공";assert(!route.offer(),"undercover CP excluded");
p.status="천룡인";p.job="신의 기사단";assert(!route.offer(),"celestial rank excluded");
p.job="오로성";assert(!route.offer(),"elder excluded");
p.status="해군";p.job="해군 대장";p.flags={};rollValue=.035;rollCalls=0;
assert(!route.offer());rollValue=0;
for(let i=0;i<100;i++)assert(!route.offer(),"same-year roll");
assert.equal(rollCalls,1);
p.flags=JSON.parse(JSON.stringify(p.flags));assert(!route.offer(),"saved roll");
p.status="해적";assert(route.offer(),"same draw, pirate threshold");
p.status="해군";p.age++;assert(route.offer(),"new age, new draw");assert.equal(rollCalls,2);
p.flags={fanLetter:{status:"open",attempts:1,target:"zoro",inFlight:false}};
rollValue=.99;assert(route.offer(),"accepted event ignores odds");
p.status="사이퍼 폴";assert(!route.offer());p.status="민간인";assert(route.offer(),"pending event recoverable after leaving CP");
p.flags={};p.age=16;p.job="학생";rollValue=.01;
route.offer().effect();const s=p.flags.fanLetter;s.target="nami";
assert(t.begin(s));assert(t.end(s,false));assert.equal(s.status,"open");assert.equal(s.attempts,1);
assert(t.begin(s));assert(t.end(s,true));assert.equal(s.status,"result");assert.equal(s.outcome,"delivered");
assert(t.commit(s));assert(!route.offer());assert.equal(achievements.length,1);assert(!t.begin(s));
p.flags={fanLetter:{status:"open",attempts:1,target:"zoro",inFlight:true}};
t.recover(p.flags.fanLetter);assert(t.begin(p.flags.fanLetter));assert(t.end(p.flags.fanLetter,false));assert.equal(p.flags.fanLetter.status,"result");assert(!t.begin(p.flags.fanLetter));assert(t.commit(p.flags.fanLetter));assert(!route.offer());
p.flags={fanLetter:{status:"open",attempts:2,target:"zoro",inFlight:true}};t.recover(p.flags.fanLetter);assert.equal(p.flags.fanLetter.outcome,"missed");
p.flags={};p.age=16;rollValue=.01;route.offer().effect();route.offer().choices[1].run();
assert.equal(p.flags.fanLetter.status,"deferred");assert.equal(p.flags.fanLetter.attempts,0);
for(let i=0;i<20;i++)assert(!route.offer(),"no repeat in declined year");
p.flags=JSON.parse(JSON.stringify(p.flags));assert(!route.offer(),"saved deferral");
p.age=17;rollValue=.9;assert(!route.offer(),"next year still uses chance");
p.age=18;rollValue=.01;assert(route.offer());route.offer().effect();assert.equal(p.flags.fanLetter.status,"open");assert.equal(p.flags.fanLetter.attempts,0);
route.offer().choices[1].run();p.age=19;assert(route.offer(),"second postponement");
p.flags={fanLetter:{status:"closed",outcome:"declined",attempts:0},fanLetterRoll:{age:19,value:.01}};p.seenScenes={fan_letter_sabaody:19};
assert(!route.offer(),"legacy decline same year");p.age=20;assert(route.offer(),"legacy decline next year");route.offer().effect();assert.equal(p.flags.fanLetter.status,"open");
p.flags.fanLetter.target="nami";assert(t.begin(p.flags.fanLetter));assert(t.end(p.flags.fanLetter,false));route.offer().choices[1].run();
assert.equal(p.flags.fanLetter.outcome,"missed");p.age=21;assert(!route.offer(),"used attempt cannot be reset");
p.flags={fanLetter:{status:"deferred",deferredAge:30,attempts:0}};p.age=31;assert(!route.offer(),"postponed past age cap");
// Fan titles are derived from a successful saved delivery; career titles take precedence.
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const badgeSource=html.match(/function lifeTitleBadge\(\) \{[\s\S]*?\n      \}/)[0];
const badgeFn=Function("p","window",badgeSource+"\nreturn lifeTitleBadge();");
const badge=(player,window)=>badgeFn(player,{CompanionDream:{done:()=>false},...window});
for(const [id,name] of t.targets){
 p.flags={fanLetter:{status:"result",outcome:"delivered",target:id}};
 assert.equal(route.titleBadge(),name+"의 팬");
 p.flags.fanLetter.status="closed";
 p.flags=JSON.parse(JSON.stringify(p.flags));
 assert.equal(badge(p,{FanLetter:route}),name+"의 팬");
 p.flags.emperor=true;assert.equal(badge(p,{FanLetter:route}),"사황");
 p.flags.pirateKingAchieved=true;assert.equal(badge(p,{FanLetter:route}),"해적왕");
 delete p.flags.pirateKingAchieved;p.flags.raftel=true;assert.equal(badge(p,{FanLetter:route}),"해적왕");
}
for(const state of [{status:"closed",outcome:"missed",target:"nami"},{status:"open",target:"nami"},{status:"deferred"},{status:"closed",outcome:"delivered",target:"unknown"}]){
 p.flags={fanLetter:state};assert.equal(route.titleBadge(),"");assert.equal(badge(p,{FanLetter:route}),"");
}
p.flags={};assert.equal(badge(p,{}),"");p.flags.emperor=true;assert.equal(badge(p,{}),"사황");
const fail=t.createRun(()=>.5);while(fail.ended===null)t.step(fail,.016);assert.equal(fail.ended,false);assert.equal(fail.lives,0);
for(let k=0;k<30;k++){let seed=k+1;const r=t.createRun(()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;});while(r.ended===null){const o=r.objects.find(o=>o.x+o.w>=62&&!o.hit);if(o&&o.x<117&&o.x>72&&r.y===0)t.jump(r);t.step(r,.016);}assert.equal(r.ended,true);}
console.log("PASS: one-time opportunity, two attempts, reload recovery, decline, story exclusion, three hits, 30 runner seeds");
