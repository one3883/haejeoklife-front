/* node tools/test-gasparde-battle.cjs */
"use strict";
const assert=require("node:assert/strict");
const M=require("../gasparde-battle.js");
function until(s,p){for(let i=0;i<120&&!p();i++)M.step(s,25);assert(p(),"timed out");}
function strike(s,offset=0){until(s,()=>s.phase==="charge");while(s.clock<s.duration+offset-25)M.step(s,25);assert(M.tap(s,s.x,s.y));}
let s=M.create(0,17);
until(s,()=>s.phase==="charge");assert(!M.tap(s,0,0));assert(M.tap(s,s.x,s.y));assert.equal(s.miss,1);assert.equal(s.hp,75);assert(!M.tap(s,s.x,s.y));assert.equal(M.result(s),null);
s=M.create(0,17);for(let i=0;i<4;i++)strike(s);assert(s.won);assert.equal(s.perfect,4);assert(M.validResult(M.result(s)));
s=M.create(0,17);strike(s,-120);assert.equal(s.great,1);assert.equal(s.boss,85);strike(s,-200);assert.equal(s.good,1);assert.equal(s.boss,80);
s=M.create(0,17);for(let i=0;i<4;i++){until(s,()=>s.phase==="charge");until(s,()=>s.phase!=="charge");}assert(s.done&&!s.won);assert.equal(s.hp,0);assert(M.validResult(M.result(s)));
assert(M.windowFor(M.create(4))[0]>M.windowFor(M.create(0))[0]);assert(M.windowFor(M.create(4,1,true))[0]>M.windowFor(M.create(4))[0]);
assert(!M.validResult({won:true,hp:100,perfect:0,great:0,good:0,miss:0}));
assert(!M.validResult({won:true,hp:100,perfect:4,great:0,good:0,miss:1}));
console.log("PASS: Gasparde counter timing, all grades, damage, timeout, duplicate input, preparation and retry assist");
