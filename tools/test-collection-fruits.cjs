"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../collection.js"), "utf8");
const DevilFruits = require("../devil-fruits.js");
const store = new Map();
const ctx = {console, window:{DevilFruits}, p:null,
  localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  document:{createElement:()=>({}),head:{appendChild(){}},getElementById:()=>null,querySelectorAll:()=>[]},
  afterDeath(){}, endingTitle:()=>"행복한 일생", DREAMS:{}, places:[]};
store.set("haejeoklife_collection_v1", JSON.stringify({lives:3,items:{"achievement:결혼":{n:1,life:1,ranked:false,seen:true}}}));
vm.createContext(ctx);
vm.runInContext(source,ctx);
const data=()=>ctx.window.__COLLECTION.data();
const death=(p)=>{ctx.p=p;ctx.afterDeath({type:"노환"});};
death({fruit:"어둠어둠 열매",extraFruits:["시간시간 열매","어둠어둠 열매"],flags:{rankingChallenge:true}});
assert.equal(data().lives,4);
assert.equal(data().items["achievement:결혼"].n,1);
assert.equal(data().items["fruit:어둠어둠 열매"].n,1);
assert.equal(data().items["fruit:시간시간 열매"].life,4);
assert.equal(data().items["fruit:시간시간 열매"].ranked,true);
ctx.afterDeath({type:"노환"});
assert.equal(data().lives,4);
death({fruit:"시간시간 열매",flags:{}});
assert.equal(data().items["fruit:시간시간 열매"].n,2);
assert.equal(data().items["fruit:시간시간 열매"].life,4);
death({fruit:null,flags:{smile:true,hiddenFruit:"고무고무 열매"},npcs:[{fruit:"이글이글 열매"}]});
assert.equal(data().items["fruit:스마일 (인조 열매)"].n,1);
assert.equal(data().items["fruit:고무고무 열매"],undefined);
assert.equal(data().items["fruit:이글이글 열매"],undefined);
death({fruit:null,flags:{}});
assert.equal(Object.keys(data().items).filter(k=>k.startsWith("fruit:")).length,3);
assert(source.includes('id: "fruit"') && source.includes('Object.values(grades).flat()'));
death({fruit:"둥실둥실 열매",flags:{}});
assert.equal(data().items["fruit:둥실둥실 열매"].n,1);
console.log("PASS: fruit collection, migration, extra fruit, SMILE, duplicate death, counts and exclusion");
