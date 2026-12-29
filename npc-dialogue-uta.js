/* 우타 미연시 — 에레지아에서의 만남, 신시대 공연의 결말, 그 뒤의 삶. 공용 대화/고백/결혼 엔진을 쓴다. */
(()=>{
"use strict";
const name="우타",home="에레지아",meeting="dialogue_uta_meeting";
const LIVE={call:"dialogue_uta_live_call",live:"dialogue_uta_live",tot:"dialogue_uta_tot",medicine:"dialogue_uta_medicine"};
const tour=["드레스로자 왕도","샤본디 제도","워터 세븐"];
const news=id=>canonNewsApplied(id);
const age=()=>Math.max(0,canonYear()-1503);
const npc=()=>(p.npcs||[]).find(n=>n.dialogueProfile==="uta"||n.canonId==="uta"||n.name===name&&n.dialogueCanonical);
const outcome=()=>p.flags?.utaOutcome||null;
const saved=()=>outcome()==="saved";
const alive=()=>!p.flags?.utaDead&&npc()?.alive!==false;
// 출석 7일차 보상으로 열린다. 이미 우타를 만났거나 고른 인생은 그대로 이어 간다.
const open=()=>!window.DailyReward||window.DailyReward.has("uta")||!!npc()?.dialogue?.visits||p.flags?.romanceInterest==="uta"||p.flags?.familyInterest==="uta";
const famous=()=>news("newera");
const bonded=(n,P=p)=>!!n?.alive&&(n.role==="연인"&&P.saga?.loverId===n.id||n.role==="배우자"&&P.spouseId===n.id);
const married=(n,P=p)=>bonded(n,P)&&n.role==="배우자";
// 공연 전에는 폐허의 섬을 떠나지 않는다. 살아남은 뒤에는 순회공연을 다니고, 함께 살 곳을 정할 수 있다.
function routePlaces(){
 if(!alive()||age()<18)return [];
 const list=[home],n=npc();
 if(saved()){if(married(n)&&n.dialogue?.utaHome)list.unshift(n.dialogue.utaHome);list.push(...tour);}
 return [...new Set(list)];
}
const free=P=>!!P&&!P.story&&P.age>=18&&age()>=18&&P.health>0&&P.status!=="천룡인"&&!/노예|수감/.test(P.job||"")&&!P.flags?.impelDown&&!P.flags?.pendingDeath&&!P.flags?.tokiFuture&&!P.flags?.storyFinale?.completed;
const present=({p:P,n})=>free(P)&&alive()&&open()&&n?.alive!==false&&!P.worldMap?.voyage&&routePlaces().includes(P.place?.name);
// 샹크스 본인이나 그 가족은 우타와도 가족이라 연애 대상이 될 수 없다.
const kin=P=>P.flags?.canonLife?.id==="shanks"||(P.npcs||[]).some(x=>(x.canonId==="shanks"||/^(?:붉은 머리 |빨간 머리 )?샹크스$/.test(x.name||""))&&/아버지|부모|배우자|연인|형제|친척|가족/.test(x.role||""));
const eligible=({p:P,n})=>present({p:P,n})&&!kin(P)&&(!n||!isBloodRelative(n)&&(!n.spouse||n.spouse===P.name));
const job=()=>saved()?"돌아온 가희":famous()?"세계의 가희":"폐허의 섬에 사는 가수";
const priority=()=>(p.dream?.id==="romance"&&p.dream.status==="진행"||window.SideDream?.on("romance"))&&p.flags.romanceInterest==="uta"||window.FamilyRoute?.priority()==="uta"||bonded(npc());
const lines=(a,b,c)=>({n})=>n.role==="배우자"?c:n.role==="연인"?b:a;
const clamp=v=>Math.max(0,Math.min(100,v));
const gain=(n,r,t)=>{n.rel=clamp((n.rel||0)+r);n.dialogue.trust=clamp((n.dialogue.trust||0)+t);};
const record=(n,t)=>{npcStory(n,t);log(t);};
const choice=(title,desc,run,req)=>({title,desc,run,...(req?{req}:{})});

function encounter({p:P,n}){
 if(!present({p:P,n}))return null;
 const place=P.place.name,turn=P.age,met=!!n?.dialogue?.visits;
 const ready=()=>p===P&&P.age===turn&&P.place.name===place&&present({p:P,n:npc()||n});
 const body=place!==home
  ?(married(n)?"저녁 무렵 집 안에서 콧노래가 들려옵니다. 우타가 새 악보를 창가에 늘어놓고 당신을 기다리고 있습니다. 오늘은 공연도 연습도 없는 날이라며 옆자리를 두드리고, 하루가 어땠는지부터 묻습니다.":"순회공연을 마친 우타가 모자를 눌러쓰고 항구를 걷고 있습니다. 알아보는 사람들에게 손을 흔들던 그는 당신을 발견하자 걸음을 재촉해 다가오더니, 배가 떠나기 전까지는 시간이 있다고 속삭입니다.")
  :saved()?"다시 세운 공연장에서 아이들이 소리 내어 음계를 따라 부릅니다. 수업을 마친 우타가 악보를 옆구리에 끼고 나와, 멀리서 온 당신에게 크게 손을 흔듭니다. 오늘은 무슨 이야기를 가져왔느냐고 묻는 얼굴이 환합니다."
  :famous()?"무너진 공연장 한가운데에 전보벌레가 놓여 있습니다. 온 세계에 노래를 보내던 우타가 방송을 끄고 돌아봅니다. 화면 밖의 표정은 노랫소리보다 조금 지쳐 보이지만, 당신을 알아보자 금세 웃어 보입니다."
  :met?"폐허가 된 거리에서 익숙한 노랫소리가 들립니다. 무너진 계단에 앉아 있던 우타가 당신을 알아보고 노래를 멈춥니다. 이 섬에 다시 찾아온 사람은 드물다며, 기쁜 마음을 감추지 못하고 옆에 앉으라고 손짓합니다."
  :"아무도 살지 않는다던 폐허에서 노랫소리가 들려옵니다. 소리를 따라가자 붉은색과 흰색 머리를 반씩 물들인 듯한 가수가 무너진 무대 위에 서 있습니다. 그는 낯선 당신을 보고 눈을 동그랗게 뜹니다.";
 return {key:meeting,title:!met?"폐허에서 들려온 노래":married(n)?"집에서 기다리는 노래":bonded(n)?"우타와의 재회":saved()?"돌아온 가희":"우타와 다시 만난 날",body,tags:["Uta"],specialPlace:place,minAge:18,essential:true,callbackValid:ready,
  choices:[choice("인사를 나누고 헤어진다","각자의 하루로 돌아간다",()=>{if(ready())log("우타와 인사를 나눔");})]};
}

function events(ctx){
 const {p:P,n}=ctx,d=n?.dialogue;if(!d?.visits||!present(ctx)||p.flags.utaLive)return [];
 const turn=P.age,place=P.place.name,couple=()=>bonded(n,P);
 const c=(title,desc,mem,r,t,fx=()=>{},req)=>choice(title,desc,()=>{gain(n,r,t);fx();record(n,mem);},req);
 const E=(id,title,body,options,condition=()=>true,cd=Infinity)=>{
  const ready=()=>p===P&&P.age===turn&&P.place.name===place&&present(ctx)&&condition()&&P.age-(d.utaEvents?.[id]??-Infinity)>=cd&&P.age-(d.utaLastEvent??-Infinity)>=2;
  if(!ready())return null;
  return {key:"dialogue_uta_"+id,title,body,tags:["Uta"],specialPlace:place,minAge:18,essential:true,callbackValid:ready,
   choices:options.map(o=>({...o,run:()=>{if(!ready()||(o.req?.money||0)>P.money)return;(d.utaEvents||={})[id]=P.age;d.utaLastEvent=P.age;o.run();}}))};
 };
 return [
 E("snail","바다에서 온 전보벌레","파도에 밀려온 낡은 전보벌레를 우타가 두 손으로 들어 올립니다. 이것만 있으면 섬 밖의 사람들에게도 노래를 들려줄 수 있습니다. 하지만 낯선 이들이 어떻게 들을지 몰라 망설이고 있습니다.",[
  c("첫 방송을 함께 준비한다","노래가 퍼지지만 밤을 새운다","우타의 첫 방송을 밤새 함께 준비함",6,5,()=>{P.health-=3;P.reputation+=2;}),
  c("아직은 둘이서만 듣자고 한다","가까워지지만 우타는 아쉽다","우타의 노래를 혼자 들어 주기로 함",7,2,()=>{P.happiness+=3;})],()=>!famous()&&!saved()),
 E("gordon","고든의 늦은 저녁","이 섬에서 우타를 키운 고든이 저녁을 차렸습니다. 우타가 자리를 비우자 그는 숟가락을 내려놓고, 그 아이가 웃으면서도 밤마다 잠들지 못한다고 털어놓습니다. 당신에게 무언가 부탁하고 싶은 눈치입니다.",[
  c("우타에게 직접 물어본다","마음을 열지만 어색해진다","우타에게 잠들지 못하는 까닭을 물어봄",-1,10),
  c("밤새 곁에서 말동무를 한다","힘이 되지만 몸이 지친다","잠들지 못하는 우타의 말동무가 되어 줌",6,6,()=>{P.health-=5;}),
  c("고든의 부탁만 조용히 듣는다","비밀을 지키지만 숨기게 된다","고든에게 우타의 이야기를 조용히 들음",0,-2,()=>{P.knowledge+=4;P.relationship+=3;})],()=>place===home&&!saved()&&d.trust>=45),
 E("redhair","붉은 머리의 소문","항구에 들른 상인이 빨간 머리 해적단의 소식을 떠들고 갑니다. 우타는 관심 없다는 듯 콧노래를 부르지만 같은 소절에서 자꾸 음을 놓칩니다. 어릴 때 그 배에서 노래했던 이야기를 당신은 이미 들어 알고 있습니다.",[
  c("그리운지 조심스레 묻는다","마음에 닿지만 울리게 된다","우타에게 그리운 사람이 있는지 물어봄",1,10),
  c("상인을 쫓아가 더 듣는다","소식을 얻지만 우타를 두고 간다","빨간 머리 해적단의 소식을 우타에게 전함",-1,7,()=>{P.knowledge+=3;}),
  c("다른 노래를 청한다","웃게 하지만 말을 돌린 셈이다","우타에게 다른 노래를 청해 웃게 함",6,1)],()=>place===home&&!saved()&&d.trust>=55),
 E("record","폐허에 남은 목소리","무너진 벽 틈에서 낡은 기록용 전보벌레가 나왔습니다. 그날 섬을 무너뜨린 것은 해적단이 아니라, 아무것도 모르고 봉인된 악보를 부른 어린 우타였습니다. 우타는 이미 들었다며 손을 떱니다.",[
  c("네 잘못이 아니라고 말한다","짐을 나누어 진다","에레지아의 진실을 우타와 함께 짊어짐",5,12,()=>{P.flags.utaTruth=true;P.happiness-=4;}),
  c("세상에 진실을 알리자고 한다","바른 길이지만 상처가 깊다","우타에게 진실을 알리자고 권함",-6,8,()=>{P.flags.utaTruth=true;P.knowledge+=3;}),
  c("전보벌레를 다시 묻는다","오늘은 넘기지만 속은 곪는다","폐허에서 찾은 기록을 다시 묻어 둠",4,-5,()=>{P.happiness+=1;})],()=>place===home&&!saved()&&d.trust>=60),
 E("newera","우타가 꿈꾸는 신시대","우타가 전보벌레로 받은 편지를 바닥 가득 펼쳐 놓았습니다. 괴로운 세상에서 도망치고 싶다는 글이 대부분입니다. 그는 노래 속에서라면 모두가 영영 행복할 수 있다고, 웃지 않는 눈으로 말합니다.",[
  c("그건 도망이라고 말한다","옳은 말이지만 다투게 된다","우타가 꿈꾸는 신시대를 두고 다툼",-5,9),
  c("편지에 함께 답장을 쓴다","현실을 보지만 손이 부르튼다","우타와 함께 편지에 하나하나 답장함",5,6,()=>{P.health-=3;P.relationship+=2;}),
  c("멋진 꿈이라고 맞장구친다","기뻐하지만 더 깊이 빠진다","우타의 신시대를 응원함",8,-4)],()=>famous()&&!saved()&&d.trust>=50),
 E("lyric","마지막 줄이 빈 가사","우타가 새 노래의 가사를 내밉니다. 모두가 행복해지는 세상을 노래한 글인데, 마지막 줄만 비어 있습니다. 몇 번을 써 봐도 거짓말 같아서 지웠다며 당신이라면 무엇을 쓸지 묻습니다.",[
  c("외로웠던 날을 적어 준다","솔직하지만 마음이 가라앉는다","우타의 노래에 외로웠던 날의 이야기를 보탬",3,9,()=>{P.happiness-=2;}),
  c("신나는 후렴을 함께 만든다","즐겁지만 깊은 말은 못 한다","우타와 신나는 후렴을 만들어 부름",7,3,()=>{P.happiness+=4;})]),
 E("pirate","해적을 미워하는 가수","우타가 당신의 깃발을 한참 바라봅니다. 방송을 듣는 사람들은 해적에게 가족과 마을을 잃었다는 편지를 보내옵니다. 당신도 다르지 않으냐고 묻는 목소리가 평소보다 낮습니다. 대답을 기다리는 눈은 피하지 않습니다.",[
  c("약탈한 짐을 돌려보낸다","믿음을 얻지만 손해가 크다","우타 앞에서 약속하고 약탈한 짐을 돌려보냄",4,12,()=>{P.money-=100000;},{money:100000}),
  c("해적으로 사는 까닭을 말한다","솔직하지만 서운해한다","우타에게 해적으로 사는 까닭을 털어놓음",-2,7),
  c("깃발을 접고 노래만 듣는다","편안하지만 앙금이 남는다","우타와 해적 이야기를 덮어 둠",4,-3)],()=>P.status==="해적"),
 E("duet","관객 없는 이중창","우타가 텅 빈 객석을 가리키며 오늘은 둘만의 공연이라고 말합니다. 당신이 음을 틀리자 그는 배를 잡고 웃다가 손을 내밀어 박자를 짚어 줍니다. 맞닿은 손을 어느 쪽도 먼저 놓지 않습니다.",married(n,P)?[
  c("눈을 감고 노래를 들으며 푹 쉰다","건강 +10 · 편안한 휴식","우타의 노래를 들으며 몸을 회복함",4,6,()=>{P.health=clamp(P.health+10);P.happiness=clamp(P.happiness+3);}),
  c("틀려도 끝까지 함께 부른다","건강 +5 · 행복 +5","우타와 함께 노래하며 기운을 되찾음",7,4,()=>{P.health=clamp(P.health+5);P.happiness=clamp(P.happiness+5);})]:[
  c("틀려도 끝까지 부른다","부끄럽지만 오래 기억된다","우타와 텅 빈 객석 앞에서 이중창을 부름",7,4,()=>{P.happiness+=5;P.reputation-=1;}),
  c("눈을 감고 노래를 듣는다","편안하지만 함께하진 못한다","둘만의 공연에서 우타의 노래를 들음",4,6,()=>{P.health=clamp(P.health+2);})],couple,7),
 E("dawn","잠들지 않는 새벽","새벽까지 악보를 고치던 우타가 당신의 어깨에 머리를 기댑니다. 잠들면 노래의 마법이 풀려 혼자 남는 것이 싫다고 합니다. 창밖은 아직 캄캄하고, 해가 뜨기까지는 한참이 남아 있습니다.",[
  c("해가 뜰 때까지 깨어 있는다","든든하지만 몸이 축난다","우타와 해가 뜰 때까지 이야기를 나눔",7,5,()=>{P.health-=4;}),
  c("깨어나도 곁에 있겠다고 한다","푹 자지만 약속이 무거워진다","잠든 우타의 곁을 지키겠다고 약속함",3,9,()=>{P.happiness-=1;})],couple,8),
 E("shanks","항구에 온 붉은 머리","낯익은 돛을 단 배가 먼바다에 멈춰 섰습니다. 빨간 머리의 선장이 딸을 보러 왔다는 전갈을 보냈습니다. 우타는 신발도 제대로 신지 못한 채 문 앞에 서서, 가야 할지 당신에게 묻습니다.",[
  c("손을 잡고 함께 나간다","힘이 되지만 눈총을 받는다","우타와 함께 샹크스를 만나러 나감",7,6,()=>{P.reputation-=2;P.happiness+=5;}),
  c("혼자 다녀오라고 등을 민다","둘만의 시간을 주고 물러난다","우타와 샹크스가 둘이서 이야기하게 함",2,10),
  c("오늘은 만나지 말자고 한다","곁에 남지만 후회가 남는다","우타와 샹크스의 재회를 다음으로 미룸",4,-6)],()=>saved()&&!shanksGone(P)),
 E("tour","두 사람의 순회공연","우타가 작은 배에 악기를 싣고 섬들을 돌자고 합니다. 이번에는 꿈속이 아니라 진짜 바다를 건너, 듣는 사람의 얼굴을 보며 부르고 싶다고 합니다. 짐을 나르고 표를 팔 사람이 필요합니다.",[
  c("배를 빌려 먼 섬까지 간다","이름나지만 돈과 힘이 든다","우타의 순회공연을 도와 먼 섬까지 다님",6,5,()=>{P.money-=150000;P.health-=4;P.reputation+=9;},{money:150000}),
  c("가까운 섬에서 표를 판다","벌이는 되지만 우타는 아쉽다","우타의 공연 표를 팔아 돈을 벎",-2,2,()=>{P.money+=200000;sk("장사",3);})],saved,9),
 E("home","노래가 돌아갈 집","우타가 지도 위에 작은 동그라미 두 개를 그립니다. 하나는 지금 있는 이곳, 하나는 음악 학교를 다시 세우고 싶은 에레지아입니다. 결혼한 뒤에도 떠돌기만 했으니 이제 돌아올 곳을 정하자고 합니다.",[
  c("이곳에 함께 살 집을 구한다","늘 곁에 있지만 학교는 미룬다","우타와 함께 살 집을 마련함",8,5,()=>{d.utaHome=place;d.utaHomeSet=true;n.home=place;P.happiness+=6;}),
  c("에레지아에 학교를 세운다","꿈을 잇지만 큰돈이 든다","우타와 에레지아에 음악 학교를 다시 세움",5,9,()=>{d.utaHome=home;d.utaHomeSet=true;n.home=home;P.money-=500000;P.reputation+=10;P.relationship+=4;},{money:500000})],()=>married(n,P)&&saved()&&!d.utaHomeSet)
 ].filter(Boolean);
}
const shanksGone=P=>!!P.flags?.shanksDead||(P.npcs||[]).some(x=>(x.canonId==="shanks"||/샹크스$/.test(x.name||""))&&x.alive===false);
// 장면을 고를 때는 난수를 쓰지 않는다: 가장 오래 못 본 사건부터, 같으면 앞의 것.
// 만남(대화)과 한 해씩 번갈아 나오도록 접견보다 먼저 낸다(사건 사이는 2년 이상).
function extraEncounter(ctx){
 const seen=ctx.n?.dialogue?.utaEvents||{},pool=events(ctx);
 return pool.sort((a,b)=>(seen[a.key.slice(13)]??-1)-(seen[b.key.slice(13)]??-1))[0]||null;
}

/* ── 신시대 공연: 와노쿠니 소식 뒤, 두 번 이상 만난 우타가 마지막 공연을 연다 ── */
const liveDue=(P,n)=>free(P)&&alive()&&!!n?.alive&&!outcome()&&news("wano")&&((n.dialogue?.visits||0)>=2||bonded(n,P));
const step=()=>p.flags.utaLive?.step||null;
const queue=sc=>{if(sc&&!scenes.slice(sceneIndex+1).some(x=>x?.key===sc.key))scenes.splice(sceneIndex+1,0,sc);};
function settle(result,t){
 const n=npc();p.flags.utaOutcome=result;delete p.flags.utaLive;record(n,t);
 if(result==="saved"){n.job=job();achieve("우타의 목숨을 구함");return;}
 p.flags.utaDead=true;p.happiness-=bonded(n)?15:6;
 if(p.saga?.loverId===n.id)p.saga.loverId=null;
 if(p.flags.romanceInterest==="uta")p.flags.romanceTravelPending=false;
 npcDie(n,"신시대 공연",false);
 if(p.spouseId===n.id){p.spouseId=null;p.partner=null;}
}
function liveScene(which=step()||"call"){
 const P=p,n=npc(),turn=P.age;if(!liveDue(P,n))return null;
 const here=P.place?.name===home;
 if(which==="call"){if(here||P.worldMap?.voyage||window.CompanionDream?.member?.(P))return null;}
 else if(!here||which!==(step()||"live"))return null;
 const d=n.dialogue,ready=()=>p===P&&P.age===turn&&liveDue(P,n)&&(which==="call"?P.place.name!==home:P.place.name===home&&(step()||"live")===which);
 const go=(next,t)=>{P.flags.utaLive={...(P.flags.utaLive||{}),step:next};record(n,t);queue(liveScene(next));};
 const make=(title,body,tags,choices)=>({key:LIVE[which],title,body,tags,minAge:18,essential:true,major:true,...(which==="call"?{}:{specialPlace:home}),callbackValid:ready,choices:choices.map(o=>({...o,run:()=>{if(ready())o.run();}}))});
 if(which==="call")return make("신시대 공연의 초대장","온 세계의 전보벌레가 같은 노래를 틀기 시작했습니다. 우타가 에레지아에서 처음으로 관객 앞에 선다는 소식입니다. 당신에게 따로 온 초대장에는 \"끝까지 봐 줘\"라는 한 줄뿐이고, 고든이 보낸 배가 항구에서 기다립니다.",["Uta"],[
  choice("고든의 배를 타고 간다","이곳을 떠나 에레지아로 향한다",()=>{
   const dest=travelPlaces().find(x=>x.name===home);if(!dest)return;
   P.flags.utaLive={step:"live"};arrive(dest);record(n,"우타의 초대를 받고 에레지아로 향함");queue(liveScene("live"));}),
  choice("가지 않고 방송으로 듣는다","우타를 영영 잃을 수 있다",()=>settle("lost","전보벌레 너머로 우타의 마지막 노래를 들음"))]);
 if(which==="live")return make("신시대의 막이 오르다","노래가 시작되자 객석을 메운 사람들이 하나둘 잠에 빠집니다. 모두의 마음을 꿈속에 데려가 영영 행복하게 하려는 것입니다. 무대 뒤에는 잠을 쫓는 독버섯이 비어 있고, 우타의 입술은 이미 파랗습니다.",["Film Red","Uta"],[
  choice("노래를 멈춰 달라고 한다","깊이 믿는 사이여야 통한다",()=>{
   if(d.trust>=80||P.flags.utaTruth&&d.trust>=65){gain(n,3,4);go("medicine","우타를 설득해 노래를 멈추게 함");}
   else{gain(n,-2,-4);go("tot","우타를 말렸지만 노래가 멈추지 않음");}}),
  choice("잠든 관객부터 옮긴다","많은 이를 구하지만 늦어진다",()=>{P.health-=8;P.reputation+=8;P.relationship+=4;go("tot","공연장에서 잠든 관객들을 옮김");}),
  choice("꿈속에 남아 곁을 지킨다","마음에 닿지만 몸이 상한다",()=>{P.health-=14;gain(n,4,8);go("tot","우타의 꿈속에 남아 곁을 지킴");})]);
 if(which==="tot")return make("깨어난 마왕의 악보","지친 우타가 봉인된 악보를 펼치자 토트 무지카가 하늘을 가립니다. 어린 날 이 섬을 무너뜨린 마왕이 꿈과 현실 양쪽에서 팔을 휘두릅니다. "+(shanksGone(P)?"우타의 목소리는 이제 그의 것이 아닌 듯합니다.":"소식을 듣고 온 샹크스가 바깥에서 검을 뽑았고, 꿈속에는 당신이 남았습니다."),["Tot Musica","Film Red"],[
  choice("마왕과 정면으로 싸운다","강해야 버틸 수 있는 싸움",()=>{
   const won=battle({foe:"토트 무지카",base:.1,minChance:.15,nonFatal:true,loseHp:[15,28]});
   if(won){P.reputation+=8;achieve("마왕 토트 무지카 격파");gain(n,2,4);}
   go("medicine",won?"토트 무지카를 쓰러뜨림":"토트 무지카에게 밀렸지만 날이 밝아 마왕이 흩어짐");}),
  choice("우타의 노래를 따라 부른다","크게 다치지만 마음에 닿는다",()=>{P.health-=Math.min(18,Math.max(0,P.health-1));gain(n,4,8);go("medicine","노래로 우타를 불러 마왕을 잠재움");})]);
 return make("해가 뜨기 전의 약","마왕은 사라졌지만 버섯의 독이 우타의 몸을 갉아먹고 있습니다. 손에 쥔 약병 하나면 살 수 있습니다. 우타는 꿈에 갇힌 사람들을 먼저 깨워야 한다며 약을 밀어내고, 마지막 노래를 부르려 합니다.",["Film Red","Uta"],[
  ...(d.trust>=70||P.flags.utaTruth||bonded(n,P)?[choice("노래와 약을 함께 권한다","밤새 지키느라 몸이 지친다",()=>{P.health-=Math.min(6,Math.max(0,P.health-1));gain(n,8,10);settle("saved","우타가 관객을 깨우고 스스로 약을 마심");})]:[]),
  choice("억지로라도 약을 먹인다","목숨은 구하지만 원망을 산다",()=>{gain(n,-8,-15);settle("saved","우타의 뜻을 꺾고 약을 먹여 살려 냄");}),
  choice("마지막 노래를 들어 준다","뜻을 지키고 우타를 떠나보낸다",()=>{gain(n,10,10);settle("lost","우타의 마지막 노래를 끝까지 들음");})]);
}
function restore(key){
 const n=npc(),which=Object.keys(LIVE).find(k=>LIVE[k]===key);
 if(which)return liveScene(which);
 if(key===meeting)return encounter({p,n});
 return events({p,n}).find(s=>s.key===key)||null;
}

NpcDialogue.register({id:"uta",name,scenes:[meeting],exclusiveRomance:true,age,present,initialTrust:28,rewardCooldown:1,encounterChance:.25,
 annualInvitation:({n})=>priority()||!!n?.dialogue?.visits,
 pendingScene:({p:P,n})=>liveDue(P,n)?liveScene(P.place?.name===home?step()||"live":"call"):null,
 relationship:{eligible,ineligibleReason:({p:P})=>kin(P)?"샹크스와 가족이라 우타와도 가족입니다.":"",allowExistingWithoutDream:true,directMilestones:true,allowEarlyConfession:true,confessLabel:"우타에게 고백한다",proposeLabel:"우타에게 청혼한다",thresholds:()=>({rel:75,trust:78,marryRel:90,marryTrust:88,minYears:2}),
  lines:{reject:"고마워. 근데 지금 대답하면 노래처럼 예쁘게 꾸며서 말할 것 같아. 조금만 기다려 줘.",accept:"뭐야, 내가 먼저 노래로 말하려고 했는데! …나도 좋아해. 이건 가사 아니야.",wait:"영원히 함께라는 말, 난 쉽게 못 하겠어. 조금만 더 같이 있어 보자.",marry:"응! 대신 약속해. 내가 잠들어도 깨어날 때까지 옆에 있어 주기.",repair:"말해 줘서 다행이다. 나도 혼자 삼키는 버릇은 고쳐 볼게.",jealous:"내 노래는 모두의 것이지만, 내 마음까지 의심하면 슬퍼.",separate:"…알겠어. 마지막까지 웃는 얼굴로 기억해 줘."},
  onMarry:({p:P,n,data})=>{data.travel="stay";data.utaHome=saved()?P.place.name:home;n.home=data.utaHome;window.WorldMap?.setFollowing(n,false);},
  onSeparate:({n,data})=>{data.travel="stay";delete data.utaHome;delete data.utaHomeSet;n.home=home;window.WorldMap?.setFollowing(n,false);}},
 npc:()=>({name,canonId:"uta",gender:"여성",race:"인간",role:"지인",personality:"명랑한",age:age(),aff:"민간인",job:job(),power:35,rel:26}),
 artTags:()=>["Uta"],
 opening:({p:P,n})=>bonded(n)?"왔구나! 오늘 첫 관객은 너로 정했어.":P.status==="해적"?"해적이야? …난 해적이 싫어. 그래도 노래를 들으러 왔다면 쫓아내진 않을게.":"사람이다! 진짜 사람! 잠깐, 가지 마. 노래 한 곡만 듣고 가.",
 recall:lines("또 와 줬네. 지난번 이야기, 혼자 몇 번이나 떠올렸어.","오늘은 방송 안 할래. 너랑 있을 거야.","어서 와. 새 노래, 네가 제일 먼저 들어 줘야 해."),
 onDialogueUpdate:({n,data})=>{n.home=n.role==="배우자"&&data.utaHome||home;n.canonId="uta";n.dialogueCanonical=true;n.age=age();n.scale=1;n.aff="민간인";n.job=job();},
 actions:{
  talk:{rel:4,trust:4,reply:lines("섬 밖은 그런 곳이구나. 더 얘기해 줘!","네 이야기는 다 노래로 만들고 싶어져.","오늘 있었던 일, 처음부터 끝까지 다 말해 줘.")},
  ask:{options:[
   {label:"노래를 부르는 이유를 묻는다",rel:4,trust:5,reply:"내 노래를 듣고 웃는 얼굴이 좋아. 그거면 충분했는데, 요즘은 욕심이 자꾸 커져."},
   {label:"섬에서의 생활을 묻는다",rel:3,trust:5,reply:"고든이 잘해 줘. 다만 섬이 너무 조용해서, 내가 안 부르면 아무 소리도 안 나."},
   {label:"어린 시절 이야기를 묻는다",when:({data})=>data.trust>=50,rel:2,trust:8,reply:"배에서 살았어. 다들 음치였는데 내 노래만 나오면 조용해졌지. …그 얘긴 여기까지."}]},
  train:{label:"함께 노래 연습하기",when:({p:P})=>P.health>=25,rel:3,trust:5,skill:null,reply:"음정은 틀렸는데 마음에 들어. 한 번 더!"},
  meal:{label:"함께 팬케이크를 먹는다",cost:5000,when:({p:P})=>P.money>=5000,rel:5,trust:3,reply:"크림 더 올려도 돼? 안 된다고 해도 올릴 거지만!"},
  gift:{label:"작은 선물을 건넨다",cost:15000,when:({p:P})=>P.money>=15000,rel:6,trust:1,reply:"나 주는 거야? 공연 때 꼭 달고 나갈게!"},
  dream:{when:({n})=>n.rel>=40,rel:4,trust:7,reply:"꿈 이야기 할 때 네 목소리, 꼭 노래 같아. 나도 응원할게."},
  date:{label:"우타와 밤바다를 걷는다",when:({n})=>bonded(n),rel:5,trust:4,reply:"파도 소리에 맞춰 걸어 봐. 봐, 우리 박자가 맞잖아."},
  affection:{label:"우타와 애정 표현을 나눈다",when:({n})=>bonded(n),options:[{label:"손을 잡는다",rel:3,trust:2,reply:"따뜻하다. 이건 꿈이 아니네."},{label:"포옹한다",rel:4,trust:2,reply:"조금만 더. 심장 소리가 박자 같아서 좋아."},{label:"입맞춘다",rel:4,trust:2,reply:"…방금 그건 방송에 안 나가서 다행이다."}]}},
 encounter,extraEncounter
});
window.UtaRoute={npc,age,alive,open,saved,outcome,routePlaces,present,bonded,restore,liveScene,spouseNearby:n=>married(n)&&present({p,n})};
})();
