/* 에이스 미연시: 기존 NPC 대화/고백/결혼 엔진과 세계 뉴스의 분기를 공유한다. */
(()=>{
"use strict";
const name="포트거스 D. 에이스", meeting="dialogue_ace_meeting", secondMeeting="dialogue_ace_meeting_again";
const news=id=>canonNewsApplied(id);
const npc=()=>(p.npcs||[]).find(n=>n.dialogueProfile==="ace"||n.name===name||n.name==="포트거스·D·에이스");
const saved=()=>p.flags.aceRescueOutcome==="saved";
const alive=()=>!p.flags.aceDead&&p.fruit!=="이글이글 열매"&&!p.extraFruits?.includes("이글이글 열매")&&npc()?.alive!==false&&(!news("marineford")||saved());
const free=P=>P&&!P.story&&P.age>=18&&P.health>0&&P.status!=="천룡인"&&!/노예|수감/.test(P.job||"")&&!P.flags.impelDown&&!P.flags.pendingDeath&&!P.flags.storyFinale?.completed;
const age=()=>saved()?20+Math.max(0,p.age-(p.flags.aceRescueAge??p.age)):Math.min(20,canonYear()-1502);
const bonded=n=>!!n?.alive&&((n.role==="연인"&&p.saga?.loverId===n.id)||(n.role==="배우자"&&p.spouseId===n.id));
const pursuing=()=>p.dream?.id==="romance"&&p.dream.status!=="포기"&&p.flags.romanceInterest==="ace";
const priority=()=>pursuing()||bonded(npc())||window.FamilyRoute?.priority()==="ace";
const visitsThisAge=n=>n?.dialogue?.lastVisitAge===p.age?(n.dialogue.visitsThisAge??1):0;
const visitLimit=()=>priority()?2:1;
const early=()=>!news("luffy_departure")&&canonYear()>=1519;
function routePlaces(){
 if(!alive())return [];
 if(news("marineford"))return saved()?["후샤 마을","콜보산","로그타운","드럼섬","나노하나","알바나","유바","모크 타운","워터 세븐","롱 링 롱 랜드"]:[];
 if(news("ace_exec")||news("sabaody"))return [];
 if(!news("luffy_departure"))return early()?["후샤 마을","콜보산","쉘즈 타운","오렌지 마을","시롭 마을","로그타운"]:[];
 if(news("enies"))return ["모크 타운","나노하나","알바나","유바","워터 세븐","롱 링 롱 랜드"];
 if(news("crocodile"))return ["나노하나","알바나","유바","모크 타운","워터 세븐","롱 링 롱 랜드"];
 return ["드럼섬","나노하나","알바나","유바","로그타운","모크 타운"];
}
const present=({p:P,n})=>free(P)&&(age()>=18||early()&&age()>=17)&&alive()&&n?.alive!==false&&routePlaces().includes(P.place?.name);
const eligible=({p:P,n})=>age()>=18&&present({p:P,n})&&(!n||(!isBloodRelative(n)&&(!n.spouse||n.spouse===P.name)));
const tags=({n}={})=>bonded(n)?[n.role==="배우자"?"Ace husband":"Ace relationship","Ace"]:["Ace"];
const line=(a,b,c)=>({n})=>n.role==="배우자"?c:n.role==="연인"?b:a;
const record=(n,t)=>{npcStory(n,t);log(t);};
const gain=(n,r,t)=>{n.rel=Math.min(100,n.rel+r);n.dialogue.trust=Math.min(100,n.dialogue.trust+t);};
const choice=(title,desc,run)=>({title,desc,run});
function event(ctx,id,title,body,options,cd=8,condition=()=>true){
 const {p:P,n}=ctx,d=n?.dialogue,turn=P.age,place=P.place?.name;
 const ready=()=>p===P&&P.age===turn&&P.place?.name===place&&!!d&&present(ctx)&&condition()&&P.age-(d.aceEvents?.[id]??-Infinity)>=cd&&P.age-(d.aceLastEvent??-Infinity)>=2;
 if(!ready())return null;
 return {key:"dialogue_ace_"+id,title,body,tags:tags(ctx),essential:true,minAge:18,callbackValid:ready,choices:options.map(c=>({...c,run:()=>{if(!ready())return;(d.aceEvents||={})[id]=P.age;d.aceLastEvent=P.age;c.run();}}))};
}
function parallel(ctx){
 const {p:P,n}=ctx;if(!n?.dialogue?.visits||age()<18||!present(ctx))return null;
 const warm=(title,desc,mem,r=4,t=5)=>choice(title,desc,()=>{gain(n,r,t);P.happiness+=2;record(n,mem);});
 const pool=[
 event(ctx,"meal","에이스와의 식사","에이스가 식사 도중 꾸벅꾸벅 졸다가 다시 숟가락을 듭니다. 당신의 몫까지 주문해 두었다고 웃습니다.",[warm("함께 밥을 먹는다","호감도 · 신뢰도 상승","에이스와 식사를 함께함"),warm("잠든 에이스를 깨워 준다","신뢰도 상승","에이스가 식사를 마칠 수 있도록 도와줌",2,5)]),
 event(ctx,"family","가족이라는 이름","에이스가 흰수염을 아버지라고 부르는 이유와 루피를 아끼는 마음을 이야기합니다.",[warm("네가 선택한 가족을 존중한다고 말한다","신뢰도 상승","에이스가 선택한 가족을 존중함",4,8),warm("나도 네 편이라고 말한다","호감도 · 신뢰도 상승","에이스에게 곁을 지키겠다고 말함",5,6)],99,()=>n.dialogue.trust>=60),
 event(ctx,"team","불꽃과 함께 싸우다","항구에서 해적들이 주민을 위협합니다. 에이스가 불꽃을 피워 올리며 당신에게 함께 주민을 지키자고 합니다.",[choice("에이스와 협공한다","전투 · 승리 시 신뢰 상승",()=>{const won=battle({foe:"항구를 습격한 해적단",base:-0.08,extra:0.15,nonFatal:true,loseHp:[6,15]});gain(n,won?6:2,won?8:3);record(n,won?"에이스와 함께 주민을 지킴":"에이스와 함께 퇴각함");}),warm("주민의 대피를 돕는다","신뢰도 상승","에이스와 협력해 주민을 대피시킴")],8,()=>n.dialogue.trust>=55),
 ...(bonded(n)?[
 event(ctx,"date",n.role==="배우자"?"에이스와 보내는 부부의 저녁":"에이스와 둘만의 저녁","저녁 바다를 바라보던 에이스가 당신 곁에 앉습니다. 오늘만큼은 출항을 서두르지 않아도 좋겠다고 웃습니다.",[warm("손을 잡는다","호감도 상승","에이스와 손을 잡고 바다를 바라봄"),warm("포옹한다","호감도 · 신뢰도 상승","에이스와 포옹함"),warm("입맞춘다","호감도 상승","에이스와 입맞춤을 나눔")]),
 event(ctx,"promise","돌아오겠다는 약속","에이스가 자신의 다음 항해를 이야기합니다. 가족과 꿈을 지키고 싶다며 당신에게도 무사히 돌아오겠다고 약속합니다.",[warm("서로의 꿈을 응원한다","신뢰도 상승","에이스와 서로의 꿈을 응원함",4,7),warm("다시 만날 곳을 정한다","호감도 · 신뢰도 상승","에이스와 다시 만날 장소를 약속함",5,6)],12),
 ...(saved()?[event(ctx,"reunion","살아 돌아온 불꽃","긴 치료를 마친 에이스가 당신에게 살아 돌아온 날 이후 처음으로 마음을 털어놓습니다. 이제는 자신을 위해서도 살아가겠다고 말합니다.",[warm("살아 있어 줘서 고맙다고 말한다","호감도 · 신뢰도 상승","에이스와 살아갈 미래를 약속함",8,9),warm("함께 새로운 항해를 계획한다","신뢰도 상승","에이스와 전쟁 이후의 삶을 의논함",5,8)],99)]:[])
 ]:[])
 ].filter(Boolean);return pool.length?pool[Math.floor(Math.random()*pool.length)]:null;
}
function rescue(){
 const n=npc();
 if(!free(p)||!alive()||!news("ace_exec")||news("marineford")||p.flags.aceRescueOutcome||!n?.dialogue?.visits||!(bonded(n)||n.rel>=65&&n.dialogue.trust>=65)||p.status==="해군")return null;
 const valid=()=>free(p)&&alive()&&news("ace_exec")&&!news("marineford")&&!p.flags.aceRescueOutcome&&n.alive;
 const resolve=()=>{
  if(!valid())return;
  const won=battle({foe:"해군 대장 아카이누",base:-0.32,extra:0.08,maxChance:0.80,loseHp:[25,45]});
  if(won&&p.health>0&&!p.flags.pendingDeath){p.flags.aceRescueOutcome="saved";p.flags.aceRescueAge=p.age;gain(n,10,10);record(n,"정상전쟁에서 에이스를 구출함");achieve("에이스를 구하다");}
  else {p.flags.aceRescueOutcome="failed";log("정상전쟁에서 에이스 구출에 실패함");}
 };
 return {key:"ace_marineford_rescue",essential:true,minAge:18,tags:["Ace Summit War","Summit War","Ace"],title:"정상전쟁 — 에이스를 살리기 위해",body:"에이스의 공개 처형을 막기 위해 흰수염 해적단의 구출 작전에 합류했습니다. 처형대에서 풀려난 에이스와 루피가 퇴각하려는 순간, 해군 대장 아카이누가 앞을 가로막습니다. 당신은 두 형제의 퇴로를 지킬 것인지 결정해야 합니다.",callbackValid:valid,choices:[choice("아카이누와 맞서 에이스를 구한다","고난도 전투 · 승리 시 에이스 생존 IF · 패배 시 부상 또는 사망",resolve),choice("무리하지 않고 퇴각한다","에이스의 원작 결말 유지",()=>{if(valid()){p.flags.aceRescueOutcome="abandoned";log("에이스 구출 작전에서 퇴각함");}})]};
}
function onMilestone(id){
 const n=npc();if(id==="ace_exec"&&n?.alive&&bonded(n)){p.happiness-=8;record(n,"에이스의 공개 처형 소식을 들음");}
 if(id==="marineford"&&!saved()){
  p.flags.aceDead=true;
  if(n&&bonded(n)){p.happiness-=15;record(n,"정상전쟁에서 에이스를 잃음");}
  if(p.flags.romanceInterest==="ace")p.flags.romanceTravelPending=false;
 }
 if(id==="marineford"&&saved()&&n?.alive){record(n,"정상전쟁에서 살아 돌아온 에이스");if(p.flags.romanceInterest==="ace")p.flags.romanceTravelPending=true;}
 if(["alabasta_drought","luffy_departure","crocodile","enies"].includes(id)&&priority()&&alive()){p.flags.romanceTravelPending=true;queueMeeting();}
}
function queueMeeting(){
 if(!priority()||!present({p,n:npc()})||visitsThisAge(npc())>=visitLimit()||typeof scenes==="undefined"||typeof sceneIndex==="undefined")return;
 const s=window.NpcDialogue?.encounterFor("ace");
 if(s&&!scenes.slice(sceneIndex+1).some(x=>x?.key===s.key&&(!x.callbackValid||x.callbackValid())))scenes.splice(sceneIndex+1,0,s);
}
window.AceRoute={routePlaces,alive,saved,rescue,onMilestone,queueMeeting,priority};
NpcDialogue.register({
 id:"ace",name,scenes:[meeting,secondMeeting],storyScenes:["dialogue_ace_meal","dialogue_ace_team","dialogue_ace_reunion"],exclusiveRomance:true,age,present,annualInvitation:ctx=>present(ctx),encounterChance:0.25,visitLimit,afterDialogue:queueMeeting,initialTrust:40,rewardCooldown:1,
 relationship:{eligible,allowExistingWithoutDream:true,directMilestones:true,allowEarlyConfession:true,confessLabel:"에이스에게 고백한다",proposeLabel:"에이스에게 청혼한다",thresholds:()=>({rel:72,trust:75,marryRel:90,marryTrust:88,minYears:2}),lines:{reject:"마음은 고맙지만, 아직 그런 약속을 할 준비는 안 됐어.",accept:"나 같은 녀석을 좋아해 주는구나. …나도 네가 정말 좋아.",wait:"조금 더 시간을 줘. 꼭 지킬 수 있는 약속을 하고 싶어.",marry:"좋아. 우리 가족이 되자. 앞으로도 꼭 돌아올게.",repair:"미안해. 네 이야기를 제대로 들어 볼게.",jealous:"내 가족과 동료도 소중해. 너를 아끼는 마음도 거짓이 아니야.",separate:"네가 정한 길이라면 존중할게."}},
 npc:()=>({name,gender:"남성",role:"지인",personality:"활발한",age:age(),aff:"해적",job:early()?"스페이드 해적단 선장":"흰수염 해적단 2번대 대장",power:85,rel:38}),
 onDialogueUpdate:({n})=>{if(n.dialogueCanonical)n.job=early()?"스페이드 해적단 선장":saved()&&news("marineford")?"해적":"흰수염 해적단 2번대 대장";},
 artTags:tags,opening:line("여기 맛있는 식당 알아? 난 에이스라고 해.","왔구나! 너랑 밥 먹으려고 기다렸어.","돌아왔어. 오늘은 같이 쉬자."),
 recall:({n})=>n.role==="배우자"?"무사히 돌아왔어. 보고 싶었어.":n.role==="연인"?"보고 싶었어! 오늘은 뭐 할까?":"또 만났네! 잘 지냈어?",
 actions:{
 talk:{rel:4,trust:3,reply:line("바다에는 재밌는 일이 정말 많아.","네 이야기를 듣는 게 좋아.","오늘은 너와 함께 보내고 싶어.")},
 ask:{options:[{label:"루피의 이야기를 듣는다",rel:3,trust:4,reply:"내 동생은 정말 손이 많이 가. 그래도 자랑스러운 녀석이야."},{label:"흰수염과 동료들의 이야기를 듣는다",rel:3,trust:5,reply:"아버지와 동료들은 내 가족이야."},{label:"태어난 이유에 대한 고민을 들어 준다",when:({data})=>data.trust>=62,rel:4,trust:7,reply:"내가 살아도 되는 걸까 생각한 적이 있어. 네 말을 들으니 마음이 좀 편해."},{label:"과거를 억지로 캐묻는다",when:({data})=>data.trust<60,rel:-5,trust:-7,reply:"그 얘기는 지금 하고 싶지 않아."}]},
 meal:{when:({p})=>p.money>=5000,rel:5,trust:4,reply:"역시 같이 먹는 밥이 제일 맛있지!"},
 train:{when:({p})=>p.health>=25,rel:3,trust:5,reply:"불꽃을 조심해! 네 실력도 보여 줘."},
 gift:{when:({p})=>p.money>=15000,rel:4,trust:3,reply:"내 생각을 하면서 골랐어? 고마워."},
 dream:{rel:3,trust:5,reply:"네 꿈도 끝까지 지켜. 나도 응원할게."},
 date:{label:"에이스와 항구를 산책한다",when:({n,data,p})=>age()>=18&&n.rel>=65&&data.trust>=65&&p.money>=5000,cost:5000,rel:5,trust:4,reply:"오늘은 천천히 걷자. 너랑 더 이야기하고 싶어."}},
 stages:[{id:"food",label:"에이스와 선원들의 식사 준비를 돕는다",when:()=>true,rel:6,trust:7,memory:{id:"ace_food",text:"에이스와 흰수염 해적단 선원들의 식사를 도움"},reply:"동료들까지 챙겨 주다니 고마워!"},{id:"family",label:"에이스가 선택한 가족을 존중한다",when:({data})=>data.trust>=52,rel:5,trust:7,memory:{id:"ace_family",text:"에이스가 선택한 가족을 존중함"},reply:"그렇게 말해 주는 사람이 있다는 건 정말 좋네."},{id:"life",label:"태어나 줘서 고맙다고 말한다",when:({data})=>data.trust>=65,rel:6,trust:8,memory:{id:"ace_life",text:"에이스에게 살아갈 이유를 응원함"},reply:"…정말 고마워. 잊지 않을게."}],
 parallelEncounter:parallel,
 encounter:ctx=>{if(!present(ctx))return null;const P=ctx.p,loc=P.place.name,turn=P.age,visits=visitsThisAge(ctx.n),again=visits>0;if(visits>=visitLimit())return null;let consumed=false;return {key:again?secondMeeting:meeting,essential:true,minAge:18,tags:tags(ctx),title:again?"에이스와 다시 만난 항구":!ctx.n?"포트거스 D. 에이스와의 만남":bonded(ctx.n)?"에이스와의 재회":"화권 에이스와의 만남",body:again?"출항 준비를 마친 에이스가 당신을 발견하고 잠시 더 이야기를 나누자고 합니다.":saved()?"정상전쟁에서 살아남은 에이스가 항구에서 당신을 발견하고 손을 흔듭니다.":early()?"스페이드 해적단의 젊은 선장 에이스가 항구에서 당신에게 인사를 건넵니다.":"항구에서 주근깨가 있는 모자를 쓴 해적이 당신에게 말을 겁니다. 흰수염 해적단의 화권 에이스입니다.",callbackValid:()=>!consumed&&p===P&&P.age===turn&&P.place.name===loc&&present({p:P,n:npc()})&&visitsThisAge(npc())===visits,choices:[choice("인사하고 각자의 항해를 이어간다","가벼운 만남",()=>{consumed=true;log("에이스와 인사를 나눔");})]};}
});
})();
