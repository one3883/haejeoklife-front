/* node tools/test-romance-meeting-restore.cjs */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const vn=require("../romance-conversations.js");
const ids=["hancock","law","zoro","ace","nami","crocodile"];
const html=read("index.html");
const extract=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const helpers=extract("      function sceneNeedsCurrentEligibility(s)","      function buildYearScenes()")+extract("      function lifeSceneDescriptor(x)","      function lifeYearSave()")+extract("      function resumeSceneFromDescriptor(x,d)","      function restoreYearQueue(");
const setup=`
let p,finished=false,scenes=[],sceneIndex=0,year=1523,newsSet=new Set(["luffy_departure"]),last,seq=0;
const window={RomanceConversations,RomanceRoute:{priorityProfile:()=>p.flags.romanceInterest},FamilyRoute:{supports:()=>false,priority:()=>null}};
const sceneKey=s=>s.key,wa=()=> "와",realAge=a=>a??p.age,log=()=>{},npcStory=()=>{},render=()=>{},sk=()=>{},skv=()=>40,myAff=()=>p.status,opposed=()=>false,isBloodRelative=()=>false,npcById=id=>p.npcs.find(n=>n.id===id),canonYear=()=>year,canonNewsApplied=id=>newsSet.has(id),luffyBondWorld=()=>false,showArtFor=()=>{},failRecord=()=>{},marry=n=>{n.role="배우자";p.spouseId=n.id;return true;};
const statusFits=()=>true,elegiaLocalAllowed=()=>true,tokiIncompatibleScene=()=>false,shipCrewFull=()=>false,FactionEnemies={servingCP:()=>false};
const document={createElement:()=>({setAttribute(){}}),getElementById:()=>({prepend(){}})};
const setEvent=(title,body,choices)=>{last={title,body,choices}};
const makeNpc=o=>{const n={...o,id:"n"+(++seq),alive:true,scale:1};p.npcs.push(n);return n;};
const labels=()=>last.choices.map(x=>x.title);
const choose=t=>{const c=last.choices.find(x=>x.title===t);assert(c,"missing "+t+" / "+labels().join("|"));c.dialogue();};
const cfgs=[["hancock","아마존 릴리"],["law","드럼섬"],["zoro","쉘즈 타운"],["ace","드럼섬"],["nami","코코야시 마을"],["crocodile","나노하나"]];
const start=(id,place)=>{scenes=[];sceneIndex=0;p={name:"테스트",age:25,health:100,money:1000000,status:"해적",job:"해적",place:{name:place},dream:{id:"romance",status:"진행"},flags:{romanceInterest:id},npcs:[],saga:{},seenScenes:{}};};
const allowed=sc=>!sceneNeedsCurrentEligibility(sc)||currentSceneEligibility(sc);
const show=sc=>{assert(sc.callbackValid());if(sc.effect&&!sc.applied){sc.effect();sc.applied=true;}sc._canonGapCounted=true;assert(sc.callbackValid(),"display invalidated "+sc.key);assert(allowed(sc),"button would skip "+sc.key);};
const restore=sc=>{const d=JSON.parse(JSON.stringify(lifeSceneDescriptor(sc)));p=JSON.parse(JSON.stringify(p));const x=NpcDialogue.restoreMeeting(d);assert(x,"missing restore "+d.key);assert(resumeSceneFromDescriptor(x,d),"cannot reconnect "+d.key);assert(x.callbackValid(),"restored callback invalid "+d.key);assert(allowed(x),"restored button skipped "+d.key);return x;};
`;
const checks=`
for(const [id,place] of cfgs){
 start(id,place);
 let sc=NpcDialogue.encounterFor(id);assert(sc,"no encounter "+id);scenes=[sc];show(sc);
 sc=restore(sc);scenes=[sc];let done=0;
 const entry=NpcDialogue.offer(sc,()=>done++).find(c=>c.dialogue);assert(entry,"no dialogue "+id);entry.dialogue();assert(labels().includes("작별 인사하기"));choose("작별 인사하기");assert.equal(done,1);
 assert(sc._dialogueConsumed);assert(sc.callbackValid());assert(allowed(sc));
 const count=p.npcs[0].dialogue.visits;
 sc=restore(sc);assert(!NpcDialogue.offer(sc,()=>{}).some(c=>c.dialogue),"reopened consumed "+id);assert.equal(p.npcs[0].dialogue.visits,count);
 p.place={name:"다른 섬"};assert(!sc.callbackValid(),"stale location "+id);
}
start("ace","드럼섬");let sc=NpcDialogue.encounterFor("ace");scenes=[sc];show(sc);NpcDialogue.offer(sc,()=>{}).find(c=>c.dialogue).dialogue();choose("작별 인사하기");assert.equal(scenes[1].key,"dialogue_ace_meeting_again");sc=scenes[1];show(sc);sc=restore(sc);scenes=[sc];NpcDialogue.offer(sc,()=>{}).find(c=>c.dialogue).dialogue();choose("작별 인사하기");assert.equal(p.npcs[0].dialogue.visitsThisAge,2);assert(sc.callbackValid());assert(!NpcDialogue.encounterFor("ace"));
for(const [id,place] of cfgs){
 start(id,place);if(!RomanceConversations.profiles[id])continue;
 const n=makeNpc({name:id,dialogueProfile:id,dialogueCanonical:true,age:20,role:"지인",rel:95,aff:"해적",home:place,dialogue:{trust:95,visits:1,firstVisitAge:18}});
 sc=NpcDialogue.encounterFor(id);scenes=[sc];show(sc);NpcDialogue.offer(sc,()=>{}).find(c=>c.dialogue).dialogue();
 choose("둘만의 이야기");const label=labels()[0];const topic=RomanceConversations.profiles[id].topics.find(t=>t.label===label);assert(topic);choose(label);choose("다른 이야기를 나누자고 한다");assert(!Object.hasOwn(n.dialogue.vnSeen||{},topic.id));choose("작별 인사하기");p.age++;p.flags.npcDialogueAge=p.age;
 sc=NpcDialogue.encounterFor(id);assert(sc,"next meeting "+id);scenes=[sc];show(sc);NpcDialogue.offer(sc,()=>{}).find(c=>c.dialogue).dialogue();choose("둘만의 이야기");assert(labels().includes(label),"deferred story disappeared "+id);
}
`;
const math=Object.create(Math);math.random=()=>.99;
Function("RomanceConversations","assert","Math",setup+read("npc-dialogue.js")+"\nconst NpcDialogue=window.NpcDialogue;\n"+ids.map(id=>read("npc-dialogue-"+id+".js")).join("\n")+"\n"+helpers+"\n"+checks)(vn,assert,math);
console.log("PASS: six romance routes, displayed click guard, save/load before/after dialogue, stale location, Ace second visit and deferred topics");
