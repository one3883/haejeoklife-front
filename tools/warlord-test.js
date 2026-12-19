// node tools/warlord-test.js — 실제 모듈 + 모의 게임 상태; 전체 브라우저 자동 플레이와 별개.
function runTests(code, law, html, special, pixel) {
let checks=0;const ok=(v,msg)=>{if(!v)throw Error(msg);checks++;};
function model(options={}){
 const p={age:35,name:"검수",job:"해적",status:"해적",rankTitle:"간부",rankLevel:2,crew:"시험 해적단",npcs:[{id:"crew"}],vessel:{name:"함선"},flags:{},standing:{해적:30},reputation:20,bounty:180000000,bountyIssued:true,money:2000000,health:80,happiness:50,relationship:50,knowledge:30,place:{name:"스릴러 바크"},...options.player};
 const news=new Set(options.news||["dressrosa_rule"]),logs=[],world={NpcDialogue:{relationship:()=>options.relationship||null}},state={won:true,roll:0,idx:0},scenes=[];
 const math=Object.create(Math);math.random=()=>state.roll;
 const ctx={p,window:world,scenes,sceneIndex:0,Math:math,NpcDialogue:{register:d=>state.lawProfile=d},canonYear:()=>options.year??1522,canonNewsApplied:id=>news.has(id),tacBattlePeek:()=>state.actualFoe?{foe:state.actualFoe}:null,worldFreed:()=>false,oddsText:()=>"",log:s=>logs.push(s),achieve:()=>{},addNews:()=>{},removeMod:id=>{p.mods=(p.mods||[]).filter(m=>m.id!==id);},gainStanding:n=>{p.standing.해적+=n;},rand:a=>a[state.idx%a.length],canonFoe:()=>({group:"시험 해적단",label:"시험 해적단 선장",base:0}),annualSalary:()=>1000000,sceneKey:s=>s?.key||s?.title||"",
 battle:o=>{if(state.won)o.win?.();else o.lose?.();scenes.splice(1,0,{key:"battle_result"});return state.won;},fitScene:s=>s,bountyScene:()=>({key:"bounty"}),bountyPursuitScene:()=>({title:"대장급 추격"}),combatEncounterScene:()=>({key:"fight_navy_ship"}),strongFoeScene:()=>({key:"strong_foe",body:"현상금과 악명이 높아진 당신을 잡기 위해 해군 본부가 거물을 보냈습니다."}),sRouteScene:()=>({title:"세계정부의 제안"}),dreamBountyCheck:()=>{p.bounty+=20000000;},DREAMS:{x:{progress:()=>.5}},setCareer:(job,status)=>{p.job=job;p.status=status;},normalize:()=>{},applyCanonMilestone:ev=>news.add(ev.id),activeMods:()=>p.mods||[],jobTitle:()=>p.job+" · "+p.rankTitle,tacRunChoice:c=>c.run(),buildExtraScenes:()=>{},buildYearScenes:()=>{},arrive:dest=>{p.place=dest;},becomeCaptain:()=>{p.job=p.status="해적";p.rankTitle="선장";p.crew="새 해적단";}};
 const out=new Function(...Object.keys(ctx),code+"\n"+law+"\nreturn {api:window.Warlord,battle,fitScene,bountyScene,bountyPursuitScene,combatEncounterScene,strongFoeScene,sRouteScene,dreamBountyCheck,setCareer,normalize,applyCanonMilestone,activeMods,jobTitle,tacRunChoice,buildExtraScenes,buildYearScenes,arrive};")(...Object.values(ctx));
 return {...out,p,news,scenes,logs,state,lawProfile:state.lawProfile};
}
function fight(m,key,foe,title){m.scenes.splice(0,m.scenes.length,{key,title});return m.battle({foe,base:0});}
let m=model(),s=m.api.challenge("moria");
ok(s?.title==="스릴러 바크의 지배자, 겟코 모리아"&&s.choices.length===2,"Moria event");m.scenes.push(s);s.choices[0].run();ok(m.scenes[1].key==="battle_result"&&m.scenes[2].key==="warlord_offer","victory then offer");
const {crew,npcs,vessel}=m.p;m.api.offerScene().choices[0].run();
ok(m.p.flags.warlord&&m.p.rankTitle==="간부"&&m.p.rankLevel===2&&m.p.crew===crew&&m.p.npcs===npcs&&m.p.vessel===vessel&&m.p.job==="해적","pirate identity preserved");
ok(m.p.bounty===0&&!m.p.bountyIssued&&m.p.flags.warlordRecord.preBounty===180000000&&m.p.flags.warlordRecord.activityBounty===0,"initial freeze");
ok(m.activeMods().filter(x=>x.id==="warlord").length===1&&m.activeMods().find(x=>x.id==="warlord").mult===1.5,"salary");
ok(m.jobTitle().includes("왕하칠무해"),"title");ok(!m.bountyScene()&&!m.bountyPursuitScene()&&!m.combatEncounterScene()&&!m.strongFoeScene(),"pursuit generation");
ok(!m.fitScene({key:"hz_navy_1"})&&!!m.fitScene({key:"job_raid"}),"queued protection");
ok(!m.fitScene({title:"현상금 사냥꾼의 추격",body:"현상금 사냥꾼이 당신의 현상금을 노리며 추격합니다."}),"hunter blocked");
m.scenes.splice(0,m.scenes.length,{key:"job_raid"});const cash=m.p.money;m.tacRunChoice({run:()=>{m.p.money+=100000;}});ok(m.p.money===cash+150000,"raid money");
m.p.bounty=50000000;m.p.bountyIssued=true;m.normalize();ok(m.p.bounty===0&&!m.p.bountyIssued&&m.p.flags.warlordRecord.activityBounty===50000000,"bounty accrual");
m.normalize();ok(m.p.flags.warlordRecord.activityBounty===50000000,"no double accrual");m.p.age+=4;m.p.standing.해적+=8;m.applyCanonMilestone({id:"reverie"});ok(!m.p.flags.warlord&&m.p.bounty>=250000000&&m.p.bountyIssued&&m.p.flags.warlordRecord.endReason==="칠무해 제도 폐지","repeal");
ok(!m.activeMods().some(x=>x.id==="warlord")&&!!m.bountyPursuitScene()&&!!m.combatEncounterScene()&&!m.api.dutyScene(),"privileges removed");
fight(m,"dialogue_law_casual","트라팔가 로");ok(!m.api.offerScene(),"no post-repeal invitation");
m=model({news:["return"],player:{place:{name:"펑크 해저드"}}});fight(m,"dialogue_law_casual","트라팔가 로");ok(!!m.api.offerScene(),"Law win");m.api.offerScene().choices[1].run();fight(m,"darkdark_law_battle","수술수술 열매 능력자 트라팔가 로");ok(!m.api.offerScene(),"declined permanently");
// Actual NPC dialogue in Sabaody (before Law became a Warlord).
m=model({news:["sabaody"],year:1522,player:{place:{name:"샤본디 제도"}}});
ok(!m.api.serving("law"),"pre-return Law is not a Warlord yet");
s=m.lawProfile.encounter({p:m.p,n:null});ok(s?.key==="dialogue_law_casual","actual Sabaody Law encounter");
m.scenes.push(s);s.choices[0].run();ok(m.scenes[1].key==="battle_result"&&m.scenes[2].key==="warlord_offer","Sabaody victory then offer");
ok(m.api.offerScene().body.includes("하트 해적단의 선장 트라팔가 로")&&!m.api.offerScene().body.includes("왕하칠무해 트라팔가 로"),"pre-return wording");
m.api.offerScene().choices[0].run();ok(m.api.active(),"Sabaody appointment");
m=model({news:["sabaody"],player:{place:{name:"샤본디 제도"}}});m.state.won=false;s=m.lawProfile.encounter({p:m.p,n:null});m.scenes.push(s);s.choices[0].run();ok(!m.api.offerScene(),"Sabaody defeat no offer");
m=model({news:["return","dressrosa"],player:{place:{name:"드레스로자 왕도"}}});fight(m,"dialogue_law_casual","트라팔가 로");ok(!!m.api.offerScene()&&!m.api.serving("law"),"post-Dressrosa before abolition");
m=model({news:["marineford"],player:{place:{name:"샤본디 제도"}}});fight(m,"dialogue_law_casual","트라팔가 로");ok(!!m.api.offerScene(),"after Marineford before return");
m=model({news:["sabaody"]});m.scenes.push({key:"dialogue_law_casual"});m.battle({foe:"트라팔가 로",base:0,sparring:true});ok(!m.api.offerScene(),"sparring excluded");
m.battle({foe:"트라팔가 로",base:0,swordDuel:true});ok(!m.api.offerScene(),"sword duel excluded");
m.state.actualFoe="트라팔가 로";m.battle({foe:"다른 해적",base:0});ok(!!m.api.offerScene(),"tactical actual foe");
const oldHistory=["34세 · 트라팔가 로와 싸워 승리함 (승률 62%)","34세 · 트라팔가 로와의 승부에서 이김"];
m=model({news:["sabaody"],player:{place:{name:"샤본디 제도"},history:oldHistory}});m.buildYearScenes();ok(m.scenes[0]?.key==="warlord_offer","old missed offer recovered next year");
m.buildYearScenes();ok(m.scenes.filter(x=>x.key==="warlord_offer").length===1,"old offer not duplicated");
m=model({news:["sabaody"],player:{history:["35세 · 트라팔가 로와의 승부에서 이김"]}});m.buildYearScenes();ok(!m.api.offerScene(),"unverified victory excluded");
m=model({news:["reverie"],player:{history:oldHistory}});m.buildYearScenes();ok(!m.api.offerScene(),"recovery after repeal excluded");
m=model({news:["sabaody"],player:{history:oldHistory,flags:{warlordRecord:{offerResolved:true}}}});m.buildYearScenes();ok(!m.api.offerScene(),"declined offer not recovered");
m=model({news:["sabaody"],player:{history:oldHistory,age:37}});m.buildYearScenes();ok(!m.api.offerScene(),"old unrelated records excluded");
m=model({news:["sabaody"],player:{history:["102세 · 트라팔가 로와 싸워 승리함 (승률 62%)","102세 · 트라팔가 로와의 승부에서 이김"],race:"거인족"}});m.buildYearScenes();ok(!!m.api.offerScene(),"race-adjusted recovery");
m=model({news:["return"],player:{place:{name:"드레스로자 왕도"}}});ok(!!m.api.challenge("law"),"Law fallback");m.scenes.push({key:"dialogue_law_casual"});ok(!m.api.challenge("law"),"casual preferred");
m=model({news:["return"],relationship:"연인",player:{place:{name:"펑크 해저드"}}});ok(!m.api.challenge("law"),"lover unaffected");fight(m,"dialogue_law_team_up","트라팔가 로");ok(!m.api.offerScene(),"team-up excluded");
for(const [key,foe,news,player] of [["training","트라팔가 로",["return"],{}],["dialogue_law_casual","트라팔가 로",["return","dressrosa","reverie"],{}],["dialogue_law_casual","트라팔가 로",["sabaody"],{status:"해군",job:"해군"}],["warlord_moria_battle","겟코 모리아",["dressrosa_rule","marineford"],{}],["warlord_moria_battle","겟코 모리아",["dressrosa_rule","reverie"],{}],["warlord_moria_battle","겟코 모리아",["dressrosa_rule"],{status:"해군",job:"해군"}],["warlord_moria_battle","겟코 모리아",["dressrosa_rule"],{flags:{emperor:true}}],["warlord_moria_battle","겟코 모리아",["dressrosa_rule"],{flags:{pirateKingAchieved:true}}],["normal_duel","미호크",["dressrosa_rule"],{}],["job_crewwar","도플라밍고",["return"],{}]]){m=model({news,player});fight(m,key,foe,key);ok(!m.api.offerScene(),"excluded "+key+foe);}
// Exercise the actual pursuit generator and its victory choice, not just a mock title.
const pursuitFn=n=>{const a=html.indexOf("      function "+n+"("),b=html.indexOf("\n      }\n",a);if(a<0||b<a)throw Error("missing "+n);return html.slice(a,b+9);};
const realPursuit=new Function("p","window","seenCanon","canBePursued","rand","oddsText","battle","ri","enqueueCrewRecruitment",pursuitFn("pursuitRoster")+"\n"+pursuitFn("bountyPursuitScene")+"\nreturn bountyPursuitScene();");
const pursuits=[["쥬라큘 미호크","mihawk"],["보아 핸콕","hancock"],["돈키호테 도플라밍고","doflamingo"],["크로커다일","crocodile"],["바솔로뮤 쿠마","kuma"],["겟코 모리아","moria"]];
for(const [foe,id] of pursuits){
 m=model({news:["dressrosa_rule"]});
 const scene=realPursuit(m.p,{Warlord:m.api},n=>m.news.has(n),()=>true,xs=>xs.includes(foe)?foe:xs[0],()=>"",m.battle,(a)=>a,()=>{});
 ok(scene?.title==="칠무해급 인물의 개입"&&scene.randomFoe===foe,"real pursuit "+foe);
 m.scenes.push(scene);scene.choices[0].run();
 ok(m.scenes[1].key==="battle_result"&&m.scenes[2].key==="warlord_offer","victory then offer "+foe);
 ok(m.api.offerScene().body.includes("왕하칠무해 "+foe)&&m.p.flags.warlordRecord.pending.id===id,"named offer "+foe);
 m.api.offerScene().choices[0].run();ok(m.api.active()&&m.p.flags.warlordRecord.source===id,"appointment "+foe);
}
for(const [foe,id] of pursuits){
 m=model();m.state.won=false;fight(m,"pursuit",foe,"칠무해급 인물의 개입");ok(!m.api.offerScene(),"pursuit loss "+foe);
 m=model({news:["reverie"]});fight(m,"pursuit",foe,"칠무해급 인물의 개입");ok(!m.api.offerScene(),"pursuit post-repeal "+foe);
}
m=model();fight(m,"pursuit","해군 본부 정예 추격 부대","칠무해급 인물의 개입");ok(!m.api.offerScene(),"generic opponent excluded");
m=model();fight(m,"job_crewwar","미호크","다른 전투");ok(!m.api.offerScene(),"outside special pursuit excluded");
m=model();fight(m,"pursuit","보아 핸콕","칠무해급 인물의 개입");m.api.offerScene().choices[1].run();fight(m,"pursuit","쥬라큘 미호크","칠무해급 인물의 개입");ok(!m.api.offerScene(),"decline prevents repeat");
m=model({player:{flags:{emperor:true}}});fight(m,"pursuit","쥬라큘 미호크","칠무해급 인물의 개입");ok(!m.api.offerScene(),"emperor pursuit excluded");
m=model({player:{status:"해군",job:"해군"}});fight(m,"pursuit","보아 핸콕","칠무해급 인물의 개입");ok(!m.api.offerScene(),"non-pirate pursuit excluded");
m=model();m.state.won=false;fight(m,"warlord_moria_battle","겟코 모리아");ok(!m.api.offerScene(),"loss");
m=model();fight(m,"warlord_moria_battle","겟코 모리아");s=m.api.offerScene();m.applyCanonMilestone({id:"reverie"});s.choices[0].run();ok(!m.p.flags.warlord&&!m.api.offerScene(),"stale offer");
m=model();fight(m,"warlord_moria_battle","겟코 모리아");m.scenes.length=0;m.buildYearScenes();ok(m.scenes[0]?.key==="warlord_offer","pending survives rebuild");
m=model();ok(m.api.fruitOffer()&&m.p.flags.warlord,"quake pirate");
m=model({player:{job:"어부",status:"민간인"}});ok(m.api.fruitOffer()&&m.p.rankTitle==="선장","quake civilian");
m=model({news:["reverie"]});ok(!m.api.fruitOffer(),"quake after repeal");
m=model({player:{flags:{warlord:true},bounty:0,bountyIssued:false,mods:[{id:"warlord",mult:1.5}]}});m.normalize();ok(m.p.flags.warlordRecord.source==="legacy"&&m.activeMods().filter(x=>x.id==="warlord").length===1,"legacy");m.applyCanonMilestone({id:"reverie"});ok(!m.p.flags.warlord&&m.p.bountyIssued,"legacy repeal");
for(const flag of ["emperor","pirateKingAchieved"]){m=model();m.api.fruitOffer();m.p.flags[flag]=true;m.normalize();ok(!m.p.flags.warlord&&m.p.bounty>=180000000,"loss "+flag);}
m=model();m.api.fruitOffer();m.setCareer("해군","해군");ok(!m.p.flags.warlord&&m.p.bounty===0&&!m.p.bountyIssued,"career");
m=model();m.api.fruitOffer();m.p.job="은퇴자";m.p.status="민간인";m.normalize();ok(!m.p.flags.warlord,"retired");
for(let j=0;j<5;j++){m=model();m.api.fruitOffer();m.p.age+=3;m.state.idx=j;const duty=m.api.dutyScene();ok(!!duty,"duty "+j);duty.choices[j===4?0:1].run();ok(!m.api.dutyScene(),"global cooldown");if(j===4)ok(!m.p.flags.warlord&&m.p.bountyIssued,"resign");else{m.p.age+=2;ok(m.api.dutyScene()?.key!==duty.key,"individual cooldown");}}
ok(html.includes("window.Warlord?.fruitOffer()")&&html.includes('id: "reverie"')&&html.includes("warlord.js?v="),"main integration");const specialStart=special.indexOf("const LIFE_KEYS="),specialEnd=special.indexOf("fitScene=function",specialStart);
const specialAllowed=new Function("p","sceneKey",special.slice(specialStart,specialEnd)+"return allowedSpecialScene;")({place:{name:"스릴러 바크"}},s=>s.key);
ok(specialAllowed({key:"warlord_offer"},["thriller"]),"special island integration");
ok(html.includes('d.key==="warlord_offer"')&&html.includes('window.Warlord?.recoverMissedLawOffer()'),"saved year offer restoration");ok(law.includes('key:casualKey')&&law.includes('foe:"트라팔가 로"')&&law.includes('activeBond'),"Law integration");ok(!pixel.includes("P.flags.ownCrew || P.flags.warlord"),"SD captain");
// S-Wani: automatic one-time pursuit only after actual dismissal at abolition.
m=model();m.api.fruitOffer();m.scenes.splice(0,m.scenes.length,{key:"canon_reverie"});m.applyCanonMilestone({id:"reverie"});
ok(m.scenes[1]?.key==="warlord_seraphim_wani","Seraphim immediately after repeal news");
ok(!m.p.flags.warlord&&m.p.bountyIssued,"status revoked before pursuit");
m.applyCanonMilestone({id:"reverie"});ok(m.scenes.filter(x=>x.key==="warlord_seraphim_wani").length===1,"no duplicate pursuit");
let wani=m.api.seraphimScene();ok(wani?.choices.length===1&&wani.choices[0].title==="S-와니와 싸운다","mandatory combat choice");
m.scenes.length=0;m.buildYearScenes();ok(m.scenes[0]?.key==="warlord_seraphim_wani","pending pursuit survives save/rebuild");
wani.choices[0].run();ok(m.p.flags.warlordRecord.seraphimResult==="승리"&&!m.api.seraphimScene(),"victory resolves pursuit");
m.scenes.length=0;m.buildYearScenes();ok(!m.scenes.some(x=>x.key==="warlord_seraphim_wani"),"no post-victory recurrence");
m=model();m.api.fruitOffer();m.applyCanonMilestone({id:"reverie"});m.state.won=false;m.api.seraphimScene().choices[0].run();ok(m.p.flags.warlordRecord.seraphimResult==="패배"&&!m.api.seraphimScene(),"loss resolves pursuit");
m=model();m.applyCanonMilestone({id:"reverie"});ok(!m.api.seraphimScene(),"never appointed excluded");
m=model();m.api.fruitOffer();m.api.end("자진 탈퇴");m.applyCanonMilestone({id:"reverie"});ok(!m.api.seraphimScene(),"voluntary resignation excluded");
m=model();m.api.fruitOffer();m.p.flags.emperor=true;m.normalize();m.applyCanonMilestone({id:"reverie"});ok(!m.api.seraphimScene(),"emperor transition excluded");
m=model({news:["reverie"],player:{flags:{warlordRecord:{endReason:"칠무해 제도 폐지",ended:34}}}});m.buildYearScenes();ok(m.scenes[0]?.key==="warlord_seraphim_wani","older dismissed save migrates");
m.p.flags.impelDown={};ok(!m.api.seraphimScene(),"prison delays pursuit");delete m.p.flags.impelDown;ok(!!m.api.seraphimScene(),"pursuit resumes");
const section=(from,to)=>{const a=html.indexOf(from),b=html.indexOf(to,a+from.length);if(a<0||b<0)throw Error("missing combat section "+from);return html.slice(a,b);};
const makeIntent=section("function tacNextIntent(","if (k === \"kaido\") {")+"return null;}"; 
const tactics=new Function(section("function tacBossKind(","const TAC_BOSS_TITLE")+section("function tacI(","function tacWeighted(")+section("const TAC_BOSS_KINDS =","const TAC_TIER_LABEL")+makeIntent+section("function tacFoeTakeMult(","function tacHitCount(")+"return {tacBossKind,tacTier,tacNextIntent,tacFoeTakeMult};")();
ok(tactics.tacBossKind("S-와니 (세라핌 크로커다일)")==="wani"&&tactics.tacTier("wani",100)==="boss","distinct Seraphim boss");
const st={kind:"wani",E:20,A0:20,step:0,phase:0,turn:1};
let intent=tactics.tacNextIntent(st,()=>0);ok(intent.name==="독룡 히드라"&&intent.eff.burn[1]===3,"poison duration");
ok(tactics.tacFoeTakeMult(st,{})===.6&&tactics.tacFoeTakeMult(st,{pierce:true})===1,"flame defense and pierce");
st.turn=2;intent=tactics.tacNextIntent(st,()=>0);ok(intent.block===25,"flame block");
st.turn=3;intent=tactics.tacNextIntent(st,()=>0);ok(intent.hits===3&&tactics.tacFoeTakeMult(st,{})===1,"flame-off window");
ok(specialAllowed({key:"warlord_seraphim_wani"},["thriller"]),"special island access");

const specificChecks=checks;
let seed=371,rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),appointments=0,declines=0,expired=0,losses=0,ineligible=0;
for(let i=0;i<1000;i++){
 const id=rng()<.5?"moria":"law",before=rng()<.8,won=rng()<.6,pirate=rng()<.9;
 m=model({news:id==="moria"?(before?["dressrosa_rule"]:["dressrosa_rule","marineford"]):(before?(rng()<.5?["sabaody"]:["return"]):["return","dressrosa","reverie"]),player:pirate?{}:{status:"해군",job:"해군"}});
 m.state.won=won;fight(m,id==="moria"?"warlord_moria_battle":"dialogue_law_casual",id==="moria"?"겟코 모리아":"트라팔가 로");
 const offer=m.api.offerScene();ok(!!offer===(before&&won&&pirate),"trajectory "+i);
 if(!offer){if(!won)losses++;else ineligible++;continue;}
 const decision=rng();if(decision<.2){offer.choices[1].run();declines++;ok(!m.api.offerScene()&&!m.api.active(),"decline");continue;}
 if(decision<.35){m.applyCanonMilestone({id:"reverie"});offer.choices[0].run();expired++;ok(!m.api.active(),"expire");continue;}
 offer.choices[0].run();appointments++;ok(m.api.active()&&m.p.bounty===0&&!m.p.bountyIssued,"appoint");
 for(let y=0;y<3;y++){m.p.age++;m.p.bounty=Math.floor(rng()*10000000);m.p.standing.해적+=2;m.normalize();ok(m.p.bounty===0&&!m.p.bountyIssued,"freeze");}
 if(rng()<.5)m.applyCanonMilestone({id:"reverie"});else{m.p.flags.emperor=true;m.normalize();}
 ok(!m.api.active()&&m.p.bounty>=180000000&&m.p.bountyIssued&&!m.api.dutyScene(),"end");
}
return {specificChecks,totalChecks:checks,trajectories:1000,appointments,declines,expired,losses,ineligible};
}
if(typeof require==="function"){
 const fs=require("node:fs"),path=require("node:path"),read=n=>fs.readFileSync(path.join(__dirname,"..",n),"utf8");
 console.log(JSON.stringify(runTests(read("warlord.js"),read("npc-dialogue-law.js"),read("index.html"),read("special-islands.js"),read("pixel-avatar.js")),null,2));
}
