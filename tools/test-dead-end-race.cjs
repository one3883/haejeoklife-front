/* node tools/test-dead-end-race.cjs */
"use strict";
const assert=require("node:assert/strict");
const R=require("../dead-end-race.js");
for(let seed=0;seed<40;seed++){
 for(const assist of [false,true]){
  const s=R.create(seed,assist);assert.deepEqual(R.create(seed,assist),s);
  for(const row of s.rows){assert(row.hazards.length>=1&&row.hazards.length<=2);assert(!row.hazards.some(h=>h.lane===row.coin));assert(row.coin>=0&&row.coin<=2);}
  let ticks=0;
  while(!s.done&&ticks++<1000){const row=s.rows.find(r=>!r.done);if(row){while(s.lane!==row.coin)R.steer(s,Math.sign(row.coin-s.lane));}R.step(s,.1);}
  assert(s.done&&s.won);assert.equal(s.hull,3);assert.equal(s.coins,s.rows.length);assert.equal(R.result(s).won,true);assert.equal(s.distance,R.LENGTH);
  const before=JSON.stringify(s);R.step(s,.1);R.steer(s,1);assert.equal(JSON.stringify(s),before);
 }
}
const s=R.create(22);for(let i=0;i<10;i++)R.steer(s,-1);assert.equal(s.lane,0);for(let i=0;i<10;i++)R.steer(s,1);assert.equal(s.lane,2);
let ticks=0;while(!s.done&&ticks++<1000){const row=s.rows.find(r=>!r.done);if(row){while(s.lane!==row.hazards[0].lane)R.steer(s,Math.sign(row.hazards[0].lane-s.lane));}R.step(s,.1);}
assert(s.done&&!s.won);assert.equal(s.hull,0);assert.equal(R.result(s).won,false);
assert.equal(R.result(R.create(0)),null);
console.log("PASS: 80 seeded courses, always-open lane, finish, coins, collision loss, steering boundaries and immutable result");
