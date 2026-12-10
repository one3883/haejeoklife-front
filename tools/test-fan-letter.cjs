/* node tools/test-fan-letter.cjs */
"use strict";
const assert=require("node:assert/strict"),create=require("../fan-letter.js");
let p={age:16,health:100,flags:{},job:"학생"},news=new Set(),achievements=[],logs=[],saves=0;
const route=create({player:()=>p,news:id=>news.has(id),save:()=>saves++,achieve:x=>achievements.push(x),log:x=>logs.push(x)}),t=route._test;
assert(!route.offer());news.add("return");assert(route.offer());
for(const [age,expected] of [[9,false],[10,true],[13,true],[20,true],[21,false],[40,false]]){p.age=age;assert.equal(!!route.offer(),expected,"age "+age);}
p.age=21;p.flags={fanLetter:{status:"open",attempts:1,target:"zoro",inFlight:false}};assert(route.offer(),"existing attempt remains recoverable");p.flags={};p.age=16;
p.story={};assert(!route.offer());delete p.story;
route.offer().effect();const s=p.flags.fanLetter;s.target="nami";
assert(t.begin(s));assert(t.end(s,false));assert.equal(s.status,"open");assert.equal(s.attempts,1);
assert(t.begin(s));assert(t.end(s,true));assert.equal(s.status,"result");assert.equal(s.outcome,"delivered");
assert(t.commit(s));assert(!route.offer());assert.equal(achievements.length,1);assert(!t.begin(s));
p.flags={fanLetter:{status:"open",attempts:1,target:"zoro",inFlight:true}};
t.recover(p.flags.fanLetter);assert(t.begin(p.flags.fanLetter));assert(t.end(p.flags.fanLetter,false));assert.equal(p.flags.fanLetter.status,"result");assert(!t.begin(p.flags.fanLetter));assert(t.commit(p.flags.fanLetter));assert(!route.offer());
p.flags={fanLetter:{status:"open",attempts:2,target:"zoro",inFlight:true}};t.recover(p.flags.fanLetter);assert.equal(p.flags.fanLetter.outcome,"missed");
p.flags={};route.offer().effect();route.offer().choices[1].run();assert(!route.offer());
const fail=t.createRun(()=>.5);while(fail.ended===null)t.step(fail,.016);assert.equal(fail.ended,false);assert.equal(fail.lives,0);
for(let k=0;k<30;k++){let seed=k+1;const r=t.createRun(()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;});while(r.ended===null){const o=r.objects.find(o=>o.x+o.w>=62&&!o.hit);if(o&&o.x<117&&o.x>72&&r.y===0)t.jump(r);t.step(r,.016);}assert.equal(r.ended,true);}
console.log("PASS: one-time opportunity, two attempts, reload recovery, decline, story exclusion, three hits, 30 runner seeds");
