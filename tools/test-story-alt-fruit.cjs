/* node tools/test-story-alt-fruit.cjs — deterministic native-adapter regressions */
"use strict";
const assert=require("node:assert/strict");
const {LuffyStory,createAdapter,storyBattleRules}=require("../story-mode.js");
const {gradeOf}=require("../devil-fruits.js");
const fruits=["매료매료 열매","둥실둥실 열매","폭폭 열매","눈눈 열매","무기무기 열매","가시가시 열매","킬로킬로 열매","개개 열매 모델 닥스훈트","개개 열매 모델 자칼","뱀뱀 열매 모델 아나콘다","뱀뱀 열매 모델 킹코브라","용용 열매 모델 스피노사우루스","용용 열매 모델 파키케팔로사우루스","벌레벌레 열매 모델 장수풍뎅이","벌레벌레 열매 모델 말벌","거미거미 열매 모델 로사미갈레"];
let count=0,completed=0;
const check=(v,m)=>{assert.ok(v,m);count++};
for(const expected of [...fruits,null]){
 let seed=76543+completed,fruitCalls=0,battleCalls=0,offer=null;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const P={flags:{},npcs:[],kid:{skills:{}}};
 const A={deathRoll:()=>0,pick:xs=>xs.every(x=>["SS","S","A","B","C","D"].includes(x))?(gradeOf[expected]||"D"):xs.includes(expected)?expected:xs[Math.floor(rng()*xs.length)],place:(p,name)=>p.place={name},career:p=>{p.status="해적";},fruit:(p,fruit="고무고무 열매")=>{fruitCalls++;p.fruit=fruit;p.fruitCount++;p.abilities.push(fruit);},ship:(p,name)=>{p.ship=name;p.vessel={cap:10,crew:1}},join:(p,name,m)=>p.npcs.push({name,canonId:({"비비":"vivi","징베":"jinbe"})[name]||name,alive:true,storyCrew:true,rel:65,...m}),away:()=>{},returning:()=>{},train:(p,n)=>p.kid.skills.무투술=(p.kid.skills.무투술||0)+n,log:()=>{},odds:()=>"",battle:(p,b)=>{battleCalls++;return rng()<.55;},news:()=>{},awaken:p=>{p.flags.awakened=true;p.abilities.push(p.fruit+" 각성");},arrival:(p,name)=>({key:"arrive_"+name,title:name+" 도착",choices:null,autoRun:()=>{p.place={name}}}),settlements:()=>[{name:"후샤 마을",sea:"이스트 블루"}]};
 const ad=createAdapter(LuffyStory,A),canonical=expected===null;ad.initialize(P,true);
 let steps=0;
 while(P.health>0&&ad.current(P)&&steps++<800){
  const node=ad.current(P);
  if(canonical&&node.id==="eb_imu_descends"){check(!node.gameOver,"canon Elbaph unchanged");break;}
  const x=ad.scene(P);check(!!x,"scene "+node.id);
  if(x.storyArrival){x.autoRun();continue;}
  let i=0;
  if(node.id==="if_sword_path"||(node.id.startsWith("film_")&&node.id.endsWith("_offer")))i=1;
  if(node.id==="child_fruit")i=canonical?0:1;
  if(node.id==="child_rubber_10"&&!canonical){
   offer=node.fruitAvatar;check(offer===expected,"expected catalog fruit");
   P.story=JSON.parse(JSON.stringify(P.story));check(ad.current(P).fruitAvatar===offer,"saved offer");check(!P.fruit,"no fruit before eating");
  }
  if(!canonical&&node.id!=="child_fruit"){
   check(!x.sdPlayerId||!/^luffy_(gear|boundman|snakeman)/.test(x.sdPlayerId),"no gear SD "+node.id);
   check(!node.ability||!/^기어/.test(node.ability),"no gear ability");
  }
  if(node.id==="child_ace_depart")check(x.choices.length===(canonical?2:1),"exclusive early Ace ending");
  if(node.id==="merry")check(x.choices.length===(canonical?2:1),"exclusive Sugar ending");
  if(node.id==="gl_golden_bell")check(storyBattleRules(node.battle,P).storyChanceBonus===(canonical?.25:0),"Enel bonus");
  if(node.id==="eb_imu_descends"&&!canonical)check(!node.battle&&node.gameOver?.unavoidable,"scripted final death");
  if(node.rest)i=Math.floor(rng()*x.choices.length);
  const before=battleCalls;
  check(x.choices?x.choices[i].run():x.autoRun(),"advance "+node.id);
  P.story=JSON.parse(JSON.stringify(P.story));check(ad.valid(P),"valid save "+node.id);
  if(node.id==="child_fruit"){check(canonical?P.fruit==="고무고무 열매":!P.fruit,"fruit choice");if(!canonical)check(!ad.fatalDefeat(P,"테스트"),"no random early death");}
  if(node.id==="child_rubber_10"&&!canonical)check(P.fruit===offer&&P.fruitCount===1,"fruit granted once");
  if(node.id==="nw_nika"){check(canonical?P.flags.awakened&&P.abilities.includes("기어 5"):P.story.worldState.events.nikaAwakened===false&&!P.abilities.some(a=>/^기어/.test(a)),"awakening branch");if(!canonical)check(P.flags.awakened,"fruit type");}
  if(node.id==="eb_imu_descends"&&!canonical)check(before===battleCalls,"no retryable final battle");
 }
 if(!canonical){
  check(P.health===0&&P.flags.deathCause.type==="이무에게 패배","death");check(P.story.worldState.events.altFruitElbafDeath&&P.story.worldState.characters.luffy.alive===false,"world record");
  check(!P.flags.pirateKingAchieved&&!P.flags.imuDefeated,"no final rewards");check(!ad.advance(P,0),"no resurrection");check(fruitCalls===1&&P.fruit===offer,"single fruit");
  check(ad.ifSummary(P).includes(expected)&&ad.ifSummary(P).includes("이무에게 패배"),"IF summary");
 }else check(P.health>0&&P.fruit==="고무고무 열매"&&P.flags.awakened,"canon alive");
 completed++;
}
console.log("Alternate fruit routes: "+completed+"; assertions: "+count);
