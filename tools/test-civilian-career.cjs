// Run: node tools/test-civilian-career.cjs
const assert = require("node:assert/strict");
const {create,jobs,arcs} = require("../civilian-career-events.js");
let checks=0;
const check=(v,msg)=>{assert.ok(v,msg);checks++;};
const eq=(a,b,msg)=>{assert.equal(a,b,msg);checks++;};
function fixture(job){
  const p={alive:true,age:32,job,status:"민간인",rankLevel:4,money:1e7,health:80,happiness:50,knowledge:90,relationship:50,reputation:0,flags:{},seenScenes:{}};
  const model={p,skill:90,random:0,freed:false,awards:[],fruits:0,mods:[]};
  model.events=create({
    player:()=>p,skill:()=>model.skill,grow:(n,v)=>{model.skill=Math.min(100,model.skill+v);},
    salary:()=>1e6,year:()=>1500+p.age,random:()=>model.random,
    standing:()=>{},mod:m=>model.mods.push(m),freed:()=>model.freed,
    fruit:()=>model.fruits++,log:()=>{},achieve:x=>model.awards.push(x)
  });
  return model;
}
eq(Object.keys(jobs).length,8,"eight careers");
eq(Object.values(jobs).reduce((n,j)=>n+j.events.length,0),40,"40 ordinary events");
eq(Object.values(arcs).reduce((n,j)=>n+j.stages.length,0),25,"25 arc stages");
const keys=new Set();
for(const job of Object.keys(jobs)){
  const m=fixture(job),{p,events}=m;
  const scenes=events.candidates(job);
  eq(scenes.length,5,job);
  for(const s of scenes){
    check(!keys.has(s.key),"duplicate key");keys.add(s.key);
    check(s.choices.length>=2,s.key);
    check(s.callbackValid(),"current job");
    for(const ch of s.choices){
      const f=fixture(job);
      const x=f.events.candidates(job).find(a=>a.key===s.key);
      x.choices.find(a=>a.title===ch.title).run();
      check(f.p.money>=0,"no negative balance");
      const locked=fixture(job);locked.p.money=0;
      const y=locked.events.candidates(job).find(a=>a.key===s.key);
      const choice=y.choices.find(a=>a.title===ch.title);
      if(choice.req?.money>0){choice.run();eq(locked.p.money,0,"insufficient funds");}
    }
    p.seenScenes[s.key]=p.age;
    check(!events.candidates(job).some(x=>x.key===s.key),"eight-year cooldown");
    p.age+=8;
    check(events.candidates(job).some(x=>x.key===s.key),"after cooldown");
    delete p.seenScenes[s.key];
  }
  p.job="선원";check(scenes.every(s=>!s.callbackValid()),"stale job guard");
  p.job=job;p.status="해적";eq(events.candidates(job).length,0,"civilian only");
  p.status="민간인";p.flags.retired=true;eq(events.candidates(job).length,0,"retired");
  p.flags.retired=false;p.story=true;eq(events.candidates(job).length,0,"story exclusion");
  p.story=false;p.age=17;eq(events.candidates(job).length,0,"adult only");
}
for(const job of Object.keys(arcs)){
  const m=fixture(job),{p,events}=m;
  check(events.hint().includes("0/5"),"initial hint");
  check(/ [1-9]\d* 이상 · /.test(events.hint())&&!/undefined/.test(events.hint()),"hint shows real skill and rank requirements: "+events.hint());
  for(let n=0;n<5;n++){
    const s=events.arc(job);check(s,"missing stage "+job+" "+n);
    check(!keys.has(s.key),"duplicate arc key");keys.add(s.key);
    if(n===0){
      s.choices[2].run();eq(p.flags.civilianCareerArcs[job].stage,0,"postpone");
      eq(events.arc(job),null,"postpone cooldown");p.age+=4;
    }
    const current=events.arc(job);
    const money=p.money;
    p.job="선원";current.choices[0].run();eq(p.money,money,"stale choice");
    p.job=job;current.choices[0].run();
    eq(p.flags.civilianCareerArcs[job].stage,n+1,"advance");
    current.choices[0].run();eq(p.flags.civilianCareerArcs[job].stage,n+1,"no double advance");
    check(p.money<money,"paid cost");
    eq(events.arc(job),null,"stage gap");
    p.age+=4;
  }
  eq(m.awards.length,1,"single award");
  eq(m.mods.filter(x=>x.id.startsWith("civilian_arc_")).length,1,"single salary modifier");
  eq(events.arc(job),null,"completed route");
  check(events.hint().includes("완결"),"completed hint");
}
{
  const m=fixture("어부");
  const fruit=m.events.candidates("어부").find(s=>s.key==="jobx_civil_fisher_5");
  fruit.choices[0].run();eq(m.fruits,1,"fruit handed to normal fruit system");
  check(!m.events.candidates("어부").some(s=>s.key===fruit.key),"rare find cooldown");
  m.p.age+=10;m.p.flags.hiddenFruit="기존 열매";
  check(!m.events.candidates("어부").some(s=>s.key===fruit.key),"hidden fruit protected");
}
{
  const m=fixture("요리사");m.freed=true;
  check(!m.events.candidates("요리사").some(s=>s.key==="jobx_civil_cook_2"),"government scene after liberation");
  m.skill=0;eq(m.events.arc("요리사"),null,"skill gate");
  m.skill=90;m.p.rankLevel=0;eq(m.events.arc("요리사"),null,"rank gate");
}
{
  const m=fixture("어부"),{p,events}=m;
  for(let i=0;i<3;i++){events.arc("어부").choices[0].run();p.age+=4;}
  m.random=.99;events.arc("어부").choices[0].run();
  eq(p.flags.civilianCareerArcs["어부"].stage,3,"failed fishing attempt remains at same stage");
  p.age+=4;m.random=0;events.arc("어부").choices[0].run();
  eq(p.flags.civilianCareerArcs["어부"].stage,4,"retry succeeds");
}
console.log("Civilian career checks passed: "+checks);
