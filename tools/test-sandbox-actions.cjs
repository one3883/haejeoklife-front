/* node tools/test-sandbox-actions.cjs */
"use strict";
const source=require("node:fs").readFileSync(require("node:path").join(__dirname,"../sandbox-actions.js"),"utf8");

const check=(v,m)=>{if(!v)throw Error(m);};
const fixture = new Function("source", `
let p=null,scenes=[],sceneIndex=0,finished=false,lifeResumeUnresolved=null,lifeYearReplay=null;
let merit=50,won=true,logs=[],news=[],saved=0,shows=0,replaced=0;
const window={},document={getElementById:()=>null},TAC={active:false};
const worldFreed=()=>false,standing=()=>merit,scenesPending=()=>scenes.length>sceneIndex;
const log=x=>logs.push(x),money=x=>String(x),removeMod=()=>{},achieve=()=>{},shiftWorld=()=>{};
const saveGame=()=>saved++,render=()=>{},stopClock=()=>{},showScene=()=>shows++;
const lifeSaveClone=x=>JSON.parse(JSON.stringify(x)),sceneKey=x=>x.key;
const annualSceneCategory=()=>"daily",annualScenePriority=()=>0;
const voyagePlanEligible=()=>true,travelPlaces=()=>[p.place,{name:"로그타운",sea:"이스트 블루"}];
const CrewPolicy={longRouteLock:()=>null},oddsText=()=>"",battle=()=>won;
const gainStanding=n=>merit+=n,addNews=x=>news.push(x),ri=(a,b)=>a,schedule=()=>{};
const canHireSailors=()=>p.vessel.crew<p.vessel.cap,makeNpc=()=>({}),registerCompanionNpc=()=>{};
const setControl=(name,faction)=>{p.world.control[name]=faction;window.SandboxActions.controlChanged(p,name,faction);};
const voyage=(dest,opt)=>{p.lastVoyage={dest:dest.name,opt};};
const hazardScene=(dest,dg)=>({key:"hz_"+Math.random(),title:"폭풍",body:"폭풍",choices:[{title:"통과",run:()=>{p.health-=2;}}]});
const desertIslandScene=()=>({key:"isle_"+Math.random(),title:"무인도",choices:[]});
const arrivalScene=dest=>({key:"arrive_"+Math.random(),title:dest.name+" 도착",choices:[{title:"상륙",run:()=>{p.place=dest;}}]});
window.IslandRoutes={applies:()=>true,king:()=>false,choices:()=>[{dest:{name:"로그타운"}}],passages:()=>[],allowed:()=>true,passageAllowed:()=>false};
`+source+`
return {A:window.SandboxActions,
  init(P){p=JSON.parse(JSON.stringify(P));scenes=[];sceneIndex=0;merit=50;won=true;logs=[];news=[];saved=shows=0;lifeYearReplay=null;},
  get p(){return p},get scenes(){return scenes},get replay(){return lifeYearReplay},get logs(){return logs},get news(){return news},
  setQueue(q){scenes=q;sceneIndex=0;},setWin(v){won=v;},run(i=0,j=0){scenes[i].choices[j].run();},
  control:setControl,
  restore(d){return window.SandboxActions.restore(d);}
};`)(source);
const A=fixture.A;
const P={age:30,health:90,money:3000000,combat:65,name:"테스트",status:"해적",rankTitle:"선장",rankLevel:5,job:"해적",crew:"테스트 해적단",place:{name:"코코야시 마을",sea:"이스트 블루"},vessel:{crew:5,cap:10},flags:{ownCrew:true},world:{control:{}}};
check(A.captain(P),"captain");
check(A.canOccupy(P,40)&&!A.canOccupy(P,39),"occupation rank");
check(!A.canOccupy({...P,place:{name:"리버스 마운틴"}},100),"protected island");
check(!A.canOccupy({...P,flags:{ownCrew:true,yonkoUnder:true}},100),"subordinate blocked");
check(!A.permitted({...P,vessel:{crew:10,cap:10}},"recruit")&&A.permitted(P,"recruit"),"crew cap");
check(!A.permitted({...P,status:"해군",rankLevel:7},"fleet")&&A.permitted({...P,status:"해군",rankLevel:8},"fleet"),"navy colonel");
check(!A.permitted({...P,status:"해군",rankLevel:9},"navyPolicy")&&A.permitted({...P,status:"해군",rankLevel:10},"navyPolicy"),"admiral");
check(A.permitted({...P,status:"사이퍼 폴",rankLevel:4},"cpOperation")&&!A.permitted({...P,status:"사이퍼 폴",rankLevel:3},"cpOperation"),"CP9");
check(!A.permitted({...P,status:"천룡인",rankLevel:5},"government",{free:true}),"fallen government");
check(!A.eligible({...P,age:15})&&!A.eligible({...P,story:true})&&!A.eligible({...P,flags:{impelDown:true}}),"eligibility");
check(A.limit(P)===3&&A.limit({...P,flags:{emperor:true}})===6&&A.limit({...P,flags:{pirateKingAchieved:true}})===10,"territory limit");
fixture.init(P);
check(A.queue("occupy"),"queue occupation");check(fixture.replay.actionOnly,"year-end replay");
check(!A.queue("train"),"annual limit");
const d=JSON.parse(JSON.stringify(fixture.scenes[0]));
const restored=fixture.restore(d);
check(restored.key===d.key&&restored.choices[0].title===d.choices[0].title,"restore action");
fixture.run();
check(fixture.p.world.control[P.place.name]===P.crew&&A.territories(fixture.p).length===1,"conquest");
check(fixture.scenes.some(A.isNews)&&fixture.p.flags.sandbox.bulletins.length===1,"player news");
const news=fixture.scenes.find(A.isNews);
check(A.isNews(fixture.restore(JSON.parse(JSON.stringify(news)))),"news restore");
fixture.p.age++;fixture.setQueue([]);
fixture.p.place={name:"시롭 마을",sea:"이스트 블루"};
check(A.queue("occupy"),"second island");fixture.run();
check(A.territories(fixture.p).length===2,"multi-island");
check(A.income(fixture.p)>0,"territory income");
const t=A.territories(fixture.p)[0];check(A.territoryNet({...t,policy:"tribute"})>A.territoryNet(t),"tribute tradeoff");
fixture.control(P.place.name,"세계정부");check(A.territories(fixture.p).length===1&&fixture.p.territory==="시롭 마을","ownership loss");
A.leaveCrew(fixture.p);check(A.territories(fixture.p).length===0&&fixture.p.territory===null,"crew resignation");
fixture.init(P);fixture.setWin(false);A.queue("occupy");fixture.run();check(!A.territories(fixture.p).length&&!fixture.scenes.some(A.isNews),"defeat does not capture");
fixture.init(P);fixture.setQueue([{key:"current",choices:[]},{key:"essential",essential:true},{key:"ordinary",_annualQueued:true}]);A.queue("train");
check(fixture.scenes.map(x=>x.key).join(",")==="current,sandbox_action_train,essential","preserve essential scene");
fixture.p.place={name:"다른 섬"};A.cancelQueued(fixture.scenes[1]);check(fixture.p.flags.sandbox.usedAge===null,"refund cancelled action");
fixture.init(P);A.queue("sail");fixture.run();check(fixture.p.lastVoyage.dest==="로그타운"&&fixture.p.lastVoyage.opt.sandbox,"existing voyage entry");
const dest={name:"로그타운",sea:"이스트 블루"};
const part=A.captureVoyage("hazard",dest,2,()=>({key:"hz_"+Math.random(),title:"폭풍",body:"폭풍",choices:[{title:"통과",run:()=>{}}]}));
const h=fixture.restore(JSON.parse(JSON.stringify(part)));check(h&&h.key===part.key&&h.choices[0].title==="통과","voyage RNG restoration");
console.log("PASS: sandbox permissions, annual budget, queue/restore, occupation success/failure, multiple territories, control loss, news, voyage");
