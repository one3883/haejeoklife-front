/* node tools/test-nami-romance.cjs */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../npc-dialogue-nami.js"),"utf8");
const P={age:24,health:90,happiness:70,knowledge:20,money:200000,flags:{romanceInterest:"nami"},dream:{id:"romance",status:"진행"},place:{name:"코코야시 마을"},npcs:[]};
const news=new Set(),w={};let profile;
new Function("window","NpcDialogue","p","canonNewsApplied","canonYear","isBloodRelative","npcStory","log",source)(w,{register:x=>profile=x},P,id=>news.has(id),()=>news.has("return")?1524:1522,()=>false,()=>{},()=>{});
assert(!profile.encounter({p:P}));news.add("crocodile");assert(profile.encounter({p:P}));
P.age=17;assert(!profile.encounter({p:P}));P.age=24;
news.add("sabaody");assert(!profile.encounter({p:P}));P.place.name="웨더리아";assert(profile.encounter({p:P}));
const n={...profile.npc(),alive:true,id:"nami",dialogueProfile:"nami",rel:60,dialogue:{visits:3,trust:70}};P.npcs=[n];
let e=w.NamiRoute.restore("dialogue_nami_map_deal");assert(e);e.choices[1].run();assert.equal(n.dialogue.trust,78);assert.equal(P.money,200000);assert(!w.NamiRoute.restore(e.key));
P.age+=2;news.add("return");assert(!profile.encounter({p:P,n}));P.place.name="샤본디 제도";assert(profile.encounter({p:P,n}));assert.equal(profile.age(),20);
P.saga={loverId:n.id};n.role="연인";assert(w.NamiRoute.restore("dialogue_nami_shopping"));P.spouseId=n.id;n.role="배우자";assert(w.NamiRoute.spouseNearby(n));assert(w.NamiRoute.restore("dialogue_nami_home"));
console.log("PASS: Nami route era, adult gate, free trust, cooldown, dating, marriage proximity");
