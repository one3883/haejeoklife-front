/* node tools/test-noble-renunciation.cjs */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
const start=html.indexOf("      function renounceNoble()"),end=html.indexOf("      // 천룡인 전용 진급:",start);
assert(start>=0&&end>start);
const place={name:"후샤 마을",sea:"이스트 블루"};
const player=happiness=>({status:"천룡인",job:"천룡인",age:25,happiness,money:1000000,assets:{house:1},flags:{curiousWorld:2}});
const ctx={p:player(45),setCareer:(job,status)=>Object.assign(ctx.p,{job,status}),rand:arr=>arr[0],travelPlaces:()=>[place],markSea(){},achieve(){},addNews(){},log(){},clamp:n=>Math.max(0,Math.min(100,n))};
vm.createContext(ctx);vm.runInContext(html.slice(start,end),ctx);
const scene=ctx.celestialMajorScene();
assert(scene.choices[0].desc.includes("행복 +10"));
scene.choices[0].run();
assert.equal(ctx.p.happiness,55);
assert.equal(ctx.p.status,"민간인");
assert.equal(ctx.p.money,100000);
assert.equal(Object.keys(ctx.p.assets).length,0);
assert.equal(ctx.p.place,place);
scene.choices[0].run();assert.equal(ctx.p.happiness,55);assert.equal(ctx.p.money,100000);
ctx.p=player(97);ctx.celestialMajorScene().choices[0].run();assert.equal(ctx.p.happiness,100);
ctx.p=player(45);ctx.celestialMajorScene().choices[1].run();assert.equal(ctx.p.happiness,45);assert.equal(ctx.p.status,"천룡인");
ctx.p=player(45);ctx.renounceNoble();assert.equal(ctx.p.happiness,45); // forced exile
console.log("PASS: voluntary renunciation +10 happiness, cap, existing losses, no double reward or exile bonus");
