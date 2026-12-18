"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),create=require("../cipher-pol.js");
const tiers=[
 [0.25,["워터 세븐","샤본디 제도","고아 왕국 중심가","로그타운"]],
 [0.12,["쉘즈 타운","이르시아 왕국","꽃의 나라","루브닐 왕국","소르베 왕국","브리스 왕국","알바나","나노하나","드레스로자 왕도","프로덴스 왕국"]],
 [0.05,["그레이 터미널","모크 타운","스파이더 마일즈","그란 테소로"]]
];
const allowed=new Set(tiers.flatMap(([,names])=>names));assert.equal(allowed.size,18);
function fixture(name,roll=0,status="민간인",age=20){
 let rng=roll,joined=0;
 const p={status,job:status==="해군"?"해군":"학생",age,place:{name},flags:{},health:100,combat:50,knowledge:65,money:0};
 const api={player:()=>p,freed:()=>false,random:()=>rng,merit:()=>0,log:()=>{},achieve:()=>{},join:()=>{joined++;p.status=p.job="사이퍼 폴";return {restored:false};},seen:()=>false};
 const cp=create(api);
 return {p,cp,roll:n=>rng=n,joined:()=>joined,find:k=>cp.next().find(s=>s.key===k)};
}
for(const [chance,names] of tiers)for(const name of names){
 const x=fixture(name,chance-0.000001);
 assert.ok(x.find("cp_witness"),name+" below threshold");
 x.roll(chance);assert.equal(x.find("cp_witness"),undefined,name+" at threshold");
 x.roll(0);assert.equal(x.find("cp_witness").specialPlace,name);
}
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const places=html.slice(html.indexOf("const places = ["),html.indexOf("const places = [")+35000);
for(const name of allowed)assert.ok(places.includes('name: "'+name+'"'),name+" real island");
const allNames=[...new Set([...places.matchAll(/name:\s*"([^"]+)"/g)].map(m=>m[1]))];
let excluded=0;
for(const name of allNames.filter(name=>!allowed.has(name))){assert.equal(fixture(name).find("cp_witness"),undefined,name+" excluded");excluded++;}
for(const name of ["후샤 마을","시롭 마을","엘바프","마리조아","에레지아","콜보산","임펠다운","라프텔","미지의 섬",""])assert.equal(fixture(name).find("cp_witness"),undefined,name+" blocked");
for(const age of [7,56])assert.equal(fixture("워터 세븐",0,"민간인",age).find("cp_witness"),undefined);
for(const age of [8,55])assert.ok(fixture("워터 세븐",0,"민간인",age).find("cp_witness"));
for(const status of ["해적","혁명군","천룡인"])assert.equal(fixture("워터 세븐",0,status).find("cp_witness"),undefined);
for(const status of ["민간인","해군"]){
 const x=fixture("로그타운",0,status);x.find("cp_witness").choices[0].run();assert.equal(x.p.flags.cpInterest,true);assert.equal(x.p.flags.cpWitnessAge,20);
 assert.equal(x.find("cp_witness"),undefined);assert.equal(x.find("cp_scout"),undefined);
 x.p.place={name:"후샤 마을"};x.p.age++;const offer=x.find("cp_scout");assert.ok(offer,"scout remains global");offer.choices[0].run();assert.equal(x.joined(),1);
}
{
 const x=fixture("워터 세븐");const sc=x.find("cp_witness");
 x.p.place={name:"후샤 마을"};assert.equal(sc.callbackValid(),false);sc.choices[0].run();assert.equal(x.p.flags.cpInterest,undefined);
 assert.equal(x.cp.restoreWitness(sc),null);x.p.place={name:"로그타운"};assert.equal(sc.callbackValid(),false);assert.equal(x.cp.restoreWitness(sc),null);
 x.p.place={name:"워터 세븐"};x.roll(1);const restored=x.cp.restoreWitness(sc);assert.ok(restored,"valid saved scene should not reroll");restored.choices[1].run();assert.equal(x.p.flags.cpInterest,false);
 assert.equal(x.cp.restoreWitness(sc),null);x.p.age+=3;assert.equal(x.find("cp_scout"),undefined);
}
assert.ok(html.includes('d.key==="cp_witness"')&&html.includes("restoreWitness(d)"));
console.log("PASS: 18 whitelisted islands, all remaining indexed locations excluded ("+excluded+"), exact chance gates, age/status, one-shot interest, global scout, queued and saved scene eligibility");
