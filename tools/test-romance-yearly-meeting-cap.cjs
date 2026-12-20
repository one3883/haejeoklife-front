/* node tools/test-romance-yearly-meeting-cap.cjs
 * 모든 연애 루트 대상(나미·조로·로·핸콕·크로커다일 등 공용 엔진 사용)이
 * 한 해에 3번 이상 만나지 않고, 같은 해 두 번째 만남은 12%만 열리는지 확인한다.
 * 에이스는 자체 규칙이라 tools/test-ace-repeat-meeting.cjs에서 확인한다. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const rnd0=Math.random;
let seed=2024;const lcg=()=>(seed=(seed*1664525+1013904223)%4294967296)/4294967296;

// ── A. 공용 엔진 단위 검사: 접견·병렬·예약·재회 장면을 한꺼번에 내보내도 상한이 지켜진다.
{
 let roll=0;const math=Object.create(Math);math.random=()=>roll;
 const p={age:30,job:"무직",status:"해적",health:80,flags:{romanceInterest:"nami"},dream:{id:"romance",status:"진행"},place:{name:"웨더리아"},npcs:[],seenScenes:{}};
 const w={};const ctx={window:w,p,finished:false,Math:math,sceneKey:s=>s.key,wa:()=>"와",log(){},npcStory(){},render(){},setEvent(){}};
 vm.createContext(ctx);vm.runInContext(read("npc-dialogue.js"),ctx);
 const ids=["nami","zoro","law","hancock","crocodile"];
 const npcs={};
 for(const id of ids){
  const n={id,name:id,dialogueProfile:id,alive:true,role:"지인",lastSeen:0,rel:50,dialogue:{visits:1,trust:50,lastVisitAge:0}};npcs[id]=n;p.npcs.push(n);
  const mk=(k,extra={})=>({key:"dialogue_"+id+"_"+k,choices:[{title:"확인",run(){}}],...extra});
  w.NpcDialogue.register({id,name:id,scenes:["dialogue_"+id+"_meeting"],relationship:{},encounterChance:1,present:()=>true,
   encounter:()=>mk("meeting"),parallelEncounter:()=>mk("event"),pendingScene:null,reunion:()=>mk("reunion")});
 }
 const shown=id=>{ // 한 해에 이 대상의 장면을 가능한 한 많이 보여 준다.
  p.flags.romanceInterest=id;
  const seen=[];
  for(let k=0;k<8;k++){
   const cand=[w.NpcDialogue.encounterFor(id),...w.NpcDialogue.parallelEncounters().filter(s=>s.key.startsWith("dialogue_"+id)),w.NpcDialogue.reunion()].filter(s=>s&&s.key.startsWith("dialogue_"+id));
   const s=cand.find(x=>!seen.includes(x.key)&&(!x.callbackValid||x.callbackValid()));
   if(!s)break;seen.push(s.key);s.choices[0].run();
  }
  return seen.length;
 };
 // 추첨 실패(0.99): 같은 해 두 번째는 없다.
 roll=.99;for(const id of ids){p.age++;npcs[id].dialogue.yearMeet=undefined;assert.equal(shown(id),1,id+" second same-year meeting despite failed roll");}
 // 추첨 성공(0): 두 번째까지만, 세 번째는 없다.
 roll=0;for(const id of ids){p.age++;npcs[id].dialogue.yearMeet=undefined;assert.equal(shown(id),2,id+" should allow exactly 2 on a lucky roll");}
 // 여러 해를 무작위로 돌려도 3번 이상 없고, 두 번째 비율은 낮다.
 Object.defineProperty(math,"random",{value:lcg,writable:true});
 for(const id of ids){
  let met=0,two=0;
  for(let i=0;i<500;i++){p.age++;const c=shown(id);assert(c<=2,id+" met "+c+" times in one year");if(c>=1)met++;if(c>=2)two++;}
  assert.equal(met,500);assert(two/met<.2,id+" second meeting rate "+two/met);assert(two>0,id+" second meeting never happens");
 }
 // 같은 해 상태는 저장/재로드(JSON 복사) 후에도 유지된다.
 roll=.99;p.age++;const nm=npcs.nami;nm.dialogue.yearMeet=undefined;assert.equal(shown("nami"),1);
 const copy=JSON.parse(JSON.stringify(nm.dialogue));assert.equal(copy.yearMeet.count,1);
 // 연애 대상이 아닌 일반 NPC(관계 없음)는 영향받지 않는다.
 w.NpcDialogue.register({id:"mentor",name:"mentor",scenes:["mentor"],present:()=>true,encounter:()=>({key:"mentor",choices:[{title:"x",run(){}}]})});
 assert(w.NpcDialogue.encounterFor("mentor"));
}

// ── B. 실제 프로필 파일(나미·조로·로)로 해마다 장면을 쌓아 본다.
{
 const vn=require("../romance-conversations.js");
 const setup=`
let p,finished=false,scenes=[],sceneIndex=0,year=1524,newsSet=new Set(["luffy_departure"]),seq=0,last;
const window={RomanceConversations,RomanceRoute:{priorityProfile:()=>p.flags.romanceInterest},FamilyRoute:{supports:()=>false,priority:()=>null}};
const sceneKey=s=>s.key,wa=()=>"와",realAge=a=>a??p.age,log=()=>{},npcStory=()=>{},render=()=>{},sk=()=>{},skv=()=>40,myAff=()=>p.status,opposed=()=>false,isBloodRelative=()=>false,npcById=id=>p.npcs.find(n=>n.id===id),canonYear=()=>year,canonNewsApplied=id=>newsSet.has(id),showArtFor=()=>{},failRecord=()=>{},achieve=()=>{},clamp=x=>Math.max(0,Math.min(100,x)),battle=()=>true,birthAllowed=()=>true;
const setEvent=(title,body,choices)=>{last={title,body,choices}};
const makeNpc=o=>{const n={...o,id:"n"+(++seq),alive:true,scale:1};p.npcs.push(n);return n;};
`;
 const body=id=>`
const PLACES=["드럼섬","웨더리아","아마존 릴리","쿠라이가나 섬","카라이 바리 섬","로그타운","샤본디 제도","코코야시 마을","레인 디너스","알라바스타","로미엔","밀짚 마을","루브닐 왕국","오하라","드레스로자","와노쿠니","시프 마을","후샤 마을","시모츠키 마을"];
Math.random=rnd;
p={name:"테스트",age:25,health:100,money:1000000,happiness:50,reputation:0,status:"해적",job:"해적",place:{name:"드럼섬"},flags:{romanceInterest:"${id}"},dream:{id:"romance",status:"진행"},npcs:[],saga:{},seenScenes:{}};
let met=0,two=0,most=0;
for(let i=0;i<300;i++){
 p.age=25+i;
 for(const pl of PLACES){p.place={name:pl};if(NpcDialogue.encounter()||NpcDialogue.parallelEncounters().length)break;}
 const seen=[];
 for(let k=0;k<8;k++){
  const cand=[NpcDialogue.encounter(),...NpcDialogue.parallelEncounters(),NpcDialogue.reunion()].filter(Boolean);
  const s=cand.find(x=>!seen.includes(x.key)&&(!x.callbackValid||x.callbackValid()));
  if(!s)break;seen.push(s.key);
  Math.random=()=>0.99;
  try{
   const dl=NpcDialogue.offer(s,()=>{})?.find?.(c=>c.dialogue);scenes=[s];sceneIndex=0;
   if(dl&&k%2===0){dl.dialogue();const f=last.choices.find(x=>x.title==="작별 인사하기");if(f)(f.dialogue||f.run)();}else (s.choices[0].dialogue||s.choices[0].run)();
  }finally{Math.random=rnd;}
 }
 most=Math.max(most,seen.length);if(seen.length)met++;if(seen.length>=2)two++;
}
return {met,two,most};`;
 for(const id of ["nami","zoro","law"]){
  const src=setup+read("npc-dialogue.js")+"\nconst NpcDialogue=window.NpcDialogue;\n"+read("npc-dialogue-"+id+".js")+"\n"+body(id);
  seed=99;
  const r=Function("RomanceConversations","assert","rnd",src)(vn,assert,lcg);
  assert(r.met>=100,id+" produced too few meetings to measure: "+r.met);
  assert(r.most<=2,id+" met "+r.most+" times in one year");
  assert(r.two/r.met<.2,id+" second same-year meeting rate "+(r.two/r.met).toFixed(3));
  console.log(id+": years met="+r.met+" twice="+r.two+" ("+(100*r.two/r.met).toFixed(1)+"%) max/year="+r.most);
 }
}
Math.random=rnd0;
console.log("PASS: every romance target meets at most 2 times a year, and the second same-year meeting is rare");
