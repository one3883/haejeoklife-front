/* node tools/test-ace-repeat-meeting.cjs
 * 에이스 첫 만남("포트거스 D. 에이스와의 만남") 뒤에 같은 소개문의 만남("화권 에이스와의 만남")이
 * 연달아 나오지 않는지 확인한다. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const vn=require("../romance-conversations.js");
const setup=`
let p,finished=false,scenes=[],sceneIndex=0,year=1523,newsSet=new Set(["luffy_departure"]),seq=0,last;
const window={RomanceConversations,RomanceRoute:{priorityProfile:()=>p.flags.romanceInterest},FamilyRoute:{supports:()=>false,priority:()=>null}};
const sceneKey=s=>s.key,wa=()=>"와",realAge=a=>a??p.age,log=()=>{},npcStory=()=>{},render=()=>{},sk=()=>{},skv=()=>40,myAff=()=>p.status,opposed=()=>false,isBloodRelative=()=>false,npcById=id=>p.npcs.find(n=>n.id===id),canonYear=()=>year,canonNewsApplied=id=>newsSet.has(id),showArtFor=()=>{},failRecord=()=>{},achieve=()=>{},clamp=x=>Math.max(0,Math.min(100,x)),battle=()=>true;
const setEvent=(title,body,choices)=>{last={title,body,choices}};
const makeNpc=o=>{const n={...o,id:"n"+(++seq),alive:true,scale:1};p.npcs.push(n);return n;};
const choose=t=>{const c=last.choices.find(x=>x.title===t);assert(c,"missing "+t);(c.dialogue||c.run)();};
const start=romance=>{scenes=[];sceneIndex=0;year=1523;p={name:"테스트",age:25,health:100,money:1000000,happiness:50,reputation:0,status:"해적",job:"해적",place:{name:"드럼섬"},flags:{},npcs:[],saga:{},seenScenes:{}};if(romance){p.dream={id:"romance",status:"진행"};p.flags.romanceInterest="ace";}};
const nextYear=()=>{p.age++;year++;};
const talk=sc=>{scenes=[sc];sceneIndex=scenes.length-1;const rnd0=Math.random;Math.random=()=>0.99;try{NpcDialogue.offer(sc,()=>{}).find(c=>c.dialogue).dialogue();}finally{Math.random=rnd0;}choose("작별 인사하기");};
`;
const checks=`
const FIRST="포트거스 D. 에이스와의 만남",OLD_REPEAT="화권 에이스와의 만남",INTRO="말을 겁니다";

// 일반 플레이어: 만난 뒤 4년 안에는 다시 나오지 않고, 4년 뒤에는 소개가 아닌 재회로 나온다.
start(false);
let sc=NpcDialogue.encounter();assert.equal(sc.title,FIRST);assert(sc.body.includes(INTRO));
talk(sc);
assert.equal(NpcDialogue.encounter(),null,"same year must not repeat");
for(let i=1;i<=3;i++){nextYear();assert.equal(NpcDialogue.encounter(),null,"casual meeting repeated after "+i+" year(s)");}
nextYear();sc=NpcDialogue.encounter();assert(sc,"casual meeting never returns");
assert.equal(sc.key,"dialogue_ace_meeting");assert.notEqual(sc.title,OLD_REPEAT);assert.notEqual(sc.title,FIRST);
assert(!sc.body.includes(INTRO),"returning meeting repeats the introduction");

// 연애를 추구하는 플레이어: 같은 해 두 번째 방문은 그대로, 다음 해부터는 소개를 반복하지 않는다.
start(true);
sc=NpcDialogue.encounter();assert.equal(sc.title,FIRST);
talk(sc);
assert.equal(scenes[1].key,"dialogue_ace_meeting_again");assert.equal(scenes[1].title,"에이스와 다시 만난 항구");
talk(scenes[1]);
assert.equal(NpcDialogue.encounter(),null,"third visit in one year");
for(let i=1;i<=3;i++){
 nextYear();sc=NpcDialogue.encounter();
 assert(sc,"romance meeting missing in year +"+i);
 assert.equal(sc.key,"dialogue_ace_meeting");
 assert.notEqual(sc.title,OLD_REPEAT,"year +"+i);assert.notEqual(sc.title,FIRST,"year +"+i);
 assert(!sc.body.includes(INTRO),"year +"+i+" repeats the introduction");
 talk(sc);
}

// 저장 후 복원: 이미 소화한 첫 만남은 간격 규칙과 상관없이 같은 장면으로 복원된다.
start(false);
sc=NpcDialogue.encounter();talk(sc);
const restored=NpcDialogue.restoreMeeting({key:sc.key,title:sc.title,body:sc.body,tags:sc.tags,specialPlace:sc.specialPlace,choices:sc.choices.map(c=>c.title),counted:true});
assert(restored&&restored.key==="dialogue_ace_meeting"&&restored.title===FIRST,"restore of consumed first meeting");

// 연애 꿈이어도 같은 해 두 번째 만남은 낮은 확률로만 나온다. 추첨이 빗나가면 그 해에는 한 번뿐이다.
Math.random=()=>0.99;
start(true);
sc=NpcDialogue.encounter();assert.equal(sc.title,FIRST);
talk(sc);
assert(!scenes.slice(1).some(x=>x?.key==="dialogue_ace_meeting_again"),"second same-year meeting queued despite a failed roll");
assert.equal(NpcDialogue.encounter(),null,"second same-year meeting appeared despite a failed roll");
nextYear();assert(NpcDialogue.encounter(),"next year meeting missing after a failed roll");

// 여러 해를 돌려도 한 해 만남(접견+에이스 사건)은 2번을 넘지 않고, 두 번째 만남 비율은 확 줄어든다.
{
 let seed=12345;const rnd=()=>(seed=(seed*1664525+1013904223)%4294967296)/4294967296;
 Math.random=rnd;
 for(const romance of [true,false]){
  start(romance);
  let years=0,withMeeting=0,second=0,most=0;const dist={};
  for(let i=0;i<600;i++){
   p.age=25+i;year=1523;years++;
   const n0=()=>p.npcs.find(x=>x.dialogueProfile==="ace");
   const eventsFirst=rnd()<0.5;
   const doEvents=()=>{for(const s of NpcDialogue.parallelEncounters()){if(s.callbackValid?.()===false)continue;s.choices[0].run();}};
   const doMeetings=()=>{
    for(let k=0;k<4;k++){
     const m=NpcDialogue.encounter();if(!m)break;
     if(m.callbackValid&&!m.callbackValid())break;
     talk(m);
     if(scenes[1]&&scenes[1].key==="dialogue_ace_meeting_again"&&(!scenes[1].callbackValid||scenes[1].callbackValid()))talk(scenes[1]);
    }
   };
   if(eventsFirst){doEvents();doMeetings();doEvents();}else{doMeetings();doEvents();doMeetings();}
   const n=n0();if(!n)continue;
   const d=n.dialogue||{};
   const total=(d.lastVisitAge===p.age?(d.visitsThisAge??1):0)+(d.aceLastEvent===p.age?1:0);
   dist[total]=(dist[total]||0)+1;most=Math.max(most,total);
   assert(total<=2,"Ace met "+total+" times in one year (romance="+romance+", age "+p.age+")");
   if(total>=1)withMeeting++;if(total>=2)second++;
  }
  assert(withMeeting>30,"too few Ace meetings to measure ("+withMeeting+")");
  const rate=second/withMeeting;
  console.log("romance="+romance+" years="+years+" met="+withMeeting+" twice="+second+" ("+(rate*100).toFixed(1)+"%) dist="+JSON.stringify(dist));
  assert(rate<0.25,"second same-year meeting still too common: "+rate);
 }
}
`;
const math=Object.create(Math);math.random=()=>0;
Function("RomanceConversations","assert","Math",setup+read("npc-dialogue.js")+"\nconst NpcDialogue=window.NpcDialogue;\n"+read("npc-dialogue-ace.js")+"\n"+checks)(vn,assert,math);
console.log("PASS: Ace first meeting is not followed by a repeated introduction (casual gap, romance wording, same-year second visit is rare and never 3+, restore)");
