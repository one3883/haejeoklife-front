/* 크로커다일 미연시: 뉴스 진행, 공용 관계 엔진, 저장 가능한 전용 사건. */
(()=>{
"use strict";
const id="crocodile",name="크로커다일",prefix="dialogue_crocodile_",meeting=prefix+"meeting",base="카라이 바리 섬";
const news=k=>canonNewsApplied(k), age=()=>Math.max(0,Math.max(canonYear(),news("wano")&&Number.isFinite(p.canonSeen?.wano)?1524+Math.max(0,p.age-p.canonSeen.wano):0)-1478);
const npc=()=>(p.npcs||[]).find(n=>n.dialogueProfile===id||n.name===name);
const alive=()=>!p.flags?.crocodileDead&&npc()?.alive!==false;
const jailed=()=>news("crocodile")&&!news("marineford");
const free=P=>!!P&&!P.story&&!P.flags?.storyFinale?.completed&&!P.flags?.tokiFuture&&P.age>=18&&age()>=18&&P.health>0&&P.status!=="천룡인"&&!/노예|수감/.test(P.job||"")&&!P.flags?.impelDown&&!P.flags?.pendingDeath;
const bonded=(n,P=p)=>!!n?.alive&&(n.role==="연인"&&P.saga?.loverId===n.id||n.role==="배우자"&&P.spouseId===n.id);
const priority=()=>(p.dream?.id==="romance"&&p.dream.status==="진행"||window.SideDream?.on("romance"))&&p.flags.romanceInterest===id||window.FamilyRoute?.priority()===id||bonded(npc());
const married=(n,P=p)=>bonded(n,P)&&n.role==="배우자";
const canonPorts=()=>news("wano")?[base]:news("marineford")?["샤본디 제도"]:["나노하나","알바나","유바"];
function routePlaces(){
 if(!alive()||jailed()||age()<18||p.flags?.tokiFuture)return [];
 const n=npc(),ports=canonPorts();
 if(married(n)){if(n.dialogue?.crocodileHome)ports.push(n.dialogue.crocodileHome);if(n.dialogue?.crocodileTravel==="together"&&free(p))ports.unshift(p.place?.name);}
 return [...new Set(ports.filter(Boolean))];
}
function syncTravel(n=npc()){
 if(!married(n))return;
 const follow=free(p)&&alive()&&!jailed()&&n.dialogue?.crocodileTravel==="together";
 n.dialogue.travel=follow?"together":"stay";
 if(follow)n.home=p.place.name;
 else if(!jailed())n.home=n.dialogue?.crocodileHome||canonPorts()[0];
 window.WorldMap?.setFollowing(n,follow);
}
const children=(P,n)=>(P.npcs||[]).filter(x=>x.alive&&x.role==="자녀"&&(x.parentLookId===n.id||x.birthOtherParent?.id===n.id));
const canAdopt=(P,n)=>married(n,P)&&!children(P,n).length&&(P.npcs||[]).filter(x=>x.role==="자녀").length<4;
function adopt(P,n){
 if(!canAdopt(P,n)||P.money<100000)return;
 P.money-=100000;const child=makeNpc({role:"자녀",age:0,rel:80});
 child.title=child.gender==="남성"?"아들":"딸";child.adopted=true;child.parentLookId=n.id;child.birthOtherParent={...childParentIdentity(n),adopted:true};
 child.bornPlace=recordedRaceBirthPlace(P.place,child.race).name;child.bornYear=lifeCalendarYear();
 P.children=(P.npcs||[]).filter(x=>x.role==="자녀"&&x.alive).length;P.flags.lastChildBirthAge=P.age;P.happiness=clamp(P.happiness+8);
 if(P.flags.familyChildPlan?.spouse===n.id)delete P.flags.familyChildPlan;
 achieve("부모가 됨");record(n,"크로커다일과 아이를 입양해 가족으로 맞이함");
}
function travelScene(ctx){
 const {p:P,n}=ctx,d=n?.dialogue,turn=P.age,place=P.place?.name;
 const ready=()=>p===P&&P.age===turn&&P.place?.name===place&&married(n,P)&&!!d&&!d.crocodileTravel&&present(ctx);
 if(!ready())return null;
 const set=mode=>{if(!ready())return;d.crocodileTravel=mode;if(mode==="stay")d.crocodileHome=place;syncTravel(n);record(n,mode==="together"?"크로커다일과 함께 항해하기로 함":"크로커다일과 각자의 일을 이어가며 돌아올 곳을 정함");};
 return {key:prefix+"travel",title:"결혼 후 첫 항해 — 크로커다일",body:"크로커다일이 항해도를 펼친다. “사업은 계속해야겠지. 하지만 너와 어떤 삶을 보낼지는 함께 정하는 편이 좋겠군.”",tags:tags({n}),specialPlace:place,minAge:18,essential:true,callbackValid:ready,choices:[choice("함께 항해한다","크로커다일이 배우자로 동행",()=>set("together")),choice("각자의 일을 이어가며 정해 둔 거처에서 만난다","현재 섬을 부부의 거처로 기록",()=>set("stay"))]};
}
function fight(P,n,family=false){
 const won=battle({foe:family?"가족을 노린 해적단":"크로커다일을 노린 해적단",base:family?-.12:-.08,extra:.18,nonFatal:true,loseHp:[6,15]});
 gain(n,won?6:2,won?9:4);
 if(family&&won){P.flags.familyProtectionCount=(P.flags.familyProtectionCount||0)+1;for(const child of children(P,n))child.rel=clamp(child.rel+4);}
 const result=scenes[sceneIndex+1];if(result?.key?.startsWith("battle_"))result.body+="\n\n"+(won?"크로커다일이 모래폭풍으로 상대의 퇴로를 끊고 당신에게 고개를 끄덕인다.":"크로커다일이 모래로 시야를 가린 틈에 함께 안전한 곳으로 물러난다.");
 record(n,won?(family?"크로커다일과 함께 가족을 지킴":"크로커다일과 협공해 해적단을 물리침"):(family?"크로커다일과 가족을 데리고 피신함":"크로커다일과 함께 퇴각함"));
}
const present=({p:P,n})=>free(P)&&alive()&&n?.alive!==false&&routePlaces().includes(P.place?.name);
const eligible=ctx=>present(ctx)&&(!ctx.n||!isBloodRelative(ctx.n)&&(!ctx.n.spouse||ctx.n.spouse===ctx.p.name));
const job=()=>news("wano")?"크로스 길드 간부":news("marineford")?"해적":"왕하칠무해";
const tags=({n}={})=>bonded(n)?[n.role==="배우자"?"Crocodile husband":"Crocodile relationship","Crocodile"]:["Crocodile"];
const lines=(a,b,c)=>({n})=>n.role==="배우자"?c:n.role==="연인"?b:a;
const clamp=v=>Math.max(0,Math.min(100,v));
const gain=(n,r,t)=>{n.rel=clamp((n.rel||0)+r);n.dialogue.trust=clamp((n.dialogue.trust||0)+t);};
const record=(n,t)=>{npcStory(n,t);log(t);};
const capable=P=>(P.combat||0)>=60||(P.money||0)>=10000000||/해적|상인|현상금 사냥꾼/.test((P.status||"")+" "+(P.job||""));
const choice=(title,desc,run,req)=>({title,desc,run,...(req?{req}:{})});
function encounter({p:P,n}){
 if(!present({p:P,n}))return null;
 const place=P.place.name,turn=P.age,ready=()=>p===P&&P.age===turn&&P.place.name===place&&present({p:P,n});
 return {key:meeting,title:!n?"모래 위의 거래":bonded(n)?"크로커다일과의 재회":"크로커다일의 제안",
 body:!n?(news("wano")?"크로스 길드의 본거지에서 크로커다일이 서류를 덮고 당신을 살핀다. \"거래할 만한 상대인지 알아보지.\"":"시가 연기 너머로 크로커다일이 당신을 살핀다. \"거래에는 관심 있나?\""):"크로커다일이 시가를 내려놓고 옆자리를 비운다. \"마침 시간이 좀 남았군.\"",
 tags:bonded(n)?tags({n}):[...(news("wano")?["Cross Guild"]:news("marineford")?[]:["Crocodile Alabasta"]),...tags({n})],specialPlace:place,minAge:18,essential:true,callbackValid:ready,
 choices:[choice("오늘은 거래에 관심 없다고 말한다","대화하지 않고 떠난다",()=>{if(ready())log("크로커다일의 제안을 지나침");})]};
}
function milestone(ctx,key){
 const {p:P,n}=ctx,d=n?.dialogue;
 if(!free(P)||!alive()||!d?.visits)return null;
 const localWar=key==="return"&&P.place?.name==="마린포드";
 const checks={capture:()=>jailed(),return:()=>news("marineford")&&!news("wano")&&(!localWar||P.place?.name==="마린포드"),guild:()=>news("wano")&&P.place?.name===base&&!jailed()};
 const ready=()=>p===P&&free(P)&&alive()&&n.alive&&!!d.visits&&!d.crocodileEvents?.[key]&&checks[key]?.();
 // age zero is not an adult; explicit own-property check also supports old saves.
 const valid=()=>ready()&&!Object.hasOwn(d.crocodileEvents||{},key);
 if(!valid())return null;
 const finish=(t,r,tr,fx=()=>{})=>()=>{if(!valid())return;(d.crocodileEvents||={})[key]=P.age;gain(n,r,tr);fx();record(n,t);};
 const data={
 capture:["무너진 야망","신문에는 크로커다일의 체포 소식이 실려 있다. 당분간 그와 만날 방법은 없다.",["Crocodile Alabasta","Crocodile"],[
 choice("다시 만날 날을 기다린다","호감도 · 신뢰도 상승",finish("크로커다일이 돌아올 날을 기다리기로 함",4,12)),
 choice("그의 일과 거리를 두기로 한다","신뢰도 감소",finish("크로커다일의 야망과 거리를 두기로 함",-4,-5))]],
 return:["모래의 귀환",localWar?"정상전쟁이 끝난 마린포드에서 크로커다일과 마주친다. 그는 무너진 건물 너머로 안전한 퇴로를 가리킨다.":"정상전쟁 뒤 크로커다일이 살아서 전장을 떠났다는 소식이 전해졌다. 그에게 편지를 전할 방법을 알아냈다.",["Crocodile Summit War","Summit War","Crocodile"],[
 ...(localWar?[choice("크로커다일과 함께 전장에서 벗어난다","신뢰도 크게 상승",finish("정상전쟁 후 크로커다일과 안전한 곳으로 빠져나옴",8,12))]:[]),
 choice("무사해서 다행이라는 편지를 보낸다","신뢰도 상승",finish("크로커다일에게 안부를 전함",6,9)),
 choice("다음 항구에서 만날 것을 약속한다","호감도 · 신뢰도 상승",finish("크로커다일과 재회를 약속함",5,7))]],
 guild:["새로운 야망","크로스 길드의 새 본부. 크로커다일이 사업 계획서를 내밀며 당신의 의견을 묻는다.",["Cross Guild","Crocodile"],[
 choice("사업 파트너로 힘을 보탠다","신뢰도 상승",finish("크로커다일의 새 사업에 협력하기로 함",5,10,()=>{d.crocodilePartner=true;})),
 choice("각자의 길을 가되 서로를 지지한다","호감도 · 신뢰도 상승",finish("크로커다일과 독립적인 관계를 이어가기로 함",7,8))]]
 }[key];
 return {key:prefix+key,title:data[0],body:data[1],tags:data[2],...(localWar||key==="guild"?{specialPlace:P.place.name}:{}),minAge:18,essential:true,callbackValid:valid,choices:data[3]};
}
function events(ctx){
 const {p:P,n}=ctx,d=n?.dialogue;if(!d?.visits||!present(ctx))return [];
 const turn=P.age,place=P.place.name,role=n.role;
 const warm=(title,desc,mem,r,t,fx=()=>{},req)=>choice(title,desc,()=>{gain(n,r,t);P.happiness=clamp(P.happiness+2);fx();record(n,mem);},req);
 const E=(k,title,body,options,condition=()=>true,cd=Infinity,art=[])=>{
 const ready=()=>p===P&&P.age===turn&&P.place.name===place&&n.role===role&&!(married(n,P)&&["cigar","trust","hook","jealous","priority","special"].includes(k))&&present(ctx)&&condition()&&P.age-(d.crocodileEvents?.[k]??-Infinity)>=cd&&P.age-(d.crocodileLastEvent??-Infinity)>=2;
 if(!ready())return null;
 return {key:prefix+k,title,body,tags:[...art,...tags({n})],specialPlace:place,minAge:18,essential:true,callbackValid:ready,choices:options.map(c=>({...c,run:()=>{if(!ready()||(c.req?.money||0)>P.money)return;(d.crocodileEvents||={})[k]=P.age;d.crocodileLastEvent=P.age;c.run();}}))};
 };
 const couple=()=>bonded(n,P),married=()=>couple()&&n.role==="배우자",atGuild=()=>news("wano")&&P.place.name===base;
 return [
 E("cigar","시가 연기 너머","크로커다일이 잔을 두 개 준비했다. 일에 관한 이야기 말고 당신 자신의 이야기를 듣고 싶어 한다.",[
 warm("내 꿈에 대해 이야기한다","호감도 · 신뢰도 상승","크로커다일에게 자신의 꿈을 들려줌",4,7),
 warm("크로커다일의 취향을 묻는다","호감도 상승","크로커다일과 조용한 시간을 보냄",6,3)]),
 E("deal","위험한 거래","크로커다일이 복잡한 거래 장부를 내민다. 실력을 증명하거나 신중한 의견을 제시할 수 있다.",[
 ...(married()?[warm("공동 거래에 참여한다","50만 베리 투자 · 정산 80만 베리(순이익 30만)","크로커다일과 공동 거래를 성사시킴",3,7,()=>{P.money-=500000;P.money+=800000;sk("장사",2);},{money:500000}),warm("장부와 거래 조건을 분석한다","장사 +4 · 지식 +4","크로커다일과 거래 장부를 분석함",5,8,()=>{sk("장사",4);P.knowledge=clamp(P.knowledge+4);})]:[warm("장부의 문제점을 짚어 준다","신뢰도 상승","크로커다일의 거래를 도와줌",3,capable(P)?11:7,()=>{P.knowledge=clamp(P.knowledge+2);}),warm("조건을 공정하게 다시 정한다","호감도 · 신뢰도 상승","크로커다일과 공정한 조건에 합의함",5,8)])],()=>true,8),
 E("reward","돈으로 살 수 없는 것","거래가 끝난 뒤 크로커다일이 보수를 내민다. 그와 보낼 시간을 택할 수도 있다.",[
 warm("보수 대신 함께 식사하자고 한다","호감도 크게 상승","보수 대신 크로커다일과 시간을 보냄",9,5),
 warm("보수는 받되 다음 만남을 약속한다","5만 베리 · 신뢰도 상승","크로커다일과 다음 거래를 약속함",3,6,()=>{P.money+=50000;})],()=>d.trust>=45),
 E("storm","모래폭풍 속에서","거센 모래바람이 길을 덮는다. 크로커다일이 능력으로 바람을 흩트리며 손을 내민다.",[
 warm("그의 손을 잡고 함께 빠져나간다","신뢰도 크게 상승","크로커다일과 모래폭풍을 피함",6,10),
 warm("안전한 길을 찾아 함께 이동한다","지식 · 신뢰도 상승","크로커다일과 안전한 길을 찾음",4,7,()=>{P.knowledge=clamp(P.knowledge+3);})],()=>!news("crocodile"),8,["Crocodile Alabasta"]),
 E("trust","믿지 않는 남자","크로커다일이 누구도 쉽게 믿지 않는다고 털어놓는다. 그는 더 이상 설명하려 하지 않는다.",[
 warm("말할 준비가 될 때까지 기다리겠다고 한다","신뢰도 크게 상승","크로커다일의 과거를 존중함",5,11),
 warm("나도 믿음을 얻는 데 시간이 필요하다고 답한다","호감도 · 신뢰도 상승","크로커다일과 서로의 생각을 나눔",7,7)],()=>d.trust>=60),
 E("hook","황금 갈고리","크로커다일이 왼손의 갈고리를 손질한다. 당신이 바라보자 잠시 시선을 돌린다.",[
 warm("궁금하지만 묻지 않고 곁에 앉는다","신뢰도 상승","크로커다일의 사생활을 존중함",5,8),
 warm("불편한 부분이 있는지 조심스럽게 묻는다","호감도 상승","크로커다일에게 배려를 보임",7,5)],()=>d.trust>=65),
 E("jealous","예상 밖의 질투","다른 사람과 대화를 마친 당신에게 크로커다일이 묻는다. \"아까 그 상대와 꽤 친해 보이던데.\"",[
 warm("서로를 믿고 싶다고 이야기한다","신뢰도 상승","크로커다일과 불안했던 마음을 나눔",5,9),
 warm("크로커다일이 특별한 사람이라고 말한다","호감도 상승","크로커다일에게 마음을 표현함",8,4)],()=>d.trust>=70),
 E("priority","계획에 없던 사람","바쁜 하루에도 크로커다일이 회의를 미루고 당신의 이야기를 먼저 듣는다.",[
 warm("시간을 내 줘서 고맙다고 한다","호감도 · 신뢰도 상승","크로커다일과 특별한 하루를 보냄",8,9),
 warm("일이 끝나면 함께 쉬자고 제안한다","신뢰도 상승","크로커다일의 일과 꿈을 존중함",5,8),
 ...(couple()?[warm("오늘만큼은 일보다 서로를 먼저 생각하자고 한다","호감도 · 신뢰도 상승","크로커다일과 사업보다 소중한 사람을 선택함",8,7)]:[])],()=>d.trust>=75),
 E("special","사장의 특별 대우","크로스 길드의 직원들이 당신에게만 회의실을 자유롭게 드나들 수 있다고 전한다.",[
 warm("그와 단둘이 차를 마신다","호감도 상승","크로커다일과 본부에서 데이트함",7,5),
 warm("업무에 방해되지 않도록 기다린다","신뢰도 상승","크로커다일의 업무를 존중함",4,8)],()=>couple()&&atGuild(),6,["Cross Guild"]),
 E("buggy","버기의 오해","버기가 당신에게 지나치게 공손하게 인사하자 크로커다일이 한숨을 쉰다. \"쓸데없는 짓 하지 마라.\"",[
 warm("버기에게 평소처럼 행동하라고 한다","호감도 상승","크로커다일과 버기의 소동에 웃음",6,4),
 warm("크로커다일에게 장난스럽게 웃는다","호감도 상승","크로커다일과 버기의 오해를 풀어 줌",7,3)],()=>couple()&&atGuild(),Infinity,["Cross Guild"]),
 E("mihawk","미호크의 한마디","미호크가 잔을 들며 크로커다일이 요즘 전보다 여유로워졌다고 말한다.",[
 warm("좋은 변화라며 웃는다","호감도 상승","미호크에게 크로커다일과의 인연을 이야기함",7,4),
 warm("서로가 서로에게 영향을 주고 있다고 답한다","신뢰도 상승","크로커다일과 함께한 시간을 돌아봄",4,7)],()=>couple()&&atGuild(),Infinity,["Cross Guild"]),
 E("business","둘만의 사업","크로커다일이 작은 공동 사업을 제안한다. 일회성 자금으로 거래를 마치거나 관계만 이어갈 수 있다.",[
 warm("500만 베리를 투자해 공동 사업을 시작한다","500만 투자 · 다음 해부터 연간 순수입 100만","크로커다일과 공동 사업을 시작함",5,8,()=>{P.money-=5000000;d.crocodileJointBusinessAge=P.age;},{money:5000000}),
 warm("사업 계획을 검토하며 장사를 배운다","장사 +4 · 지식 +3 · 8년 뒤 재제안","크로커다일에게 사업 운영을 배움",4,5,()=>{sk("장사",4);P.knowledge=clamp(P.knowledge+3);})],()=>married()&&atGuild()&&!Number.isFinite(d.crocodileJointBusinessAge),8),
 E("vacation","둘만의 휴가","크로커다일이 하루 동안 업무를 미뤄 두었다. 바다가 보이는 조용한 곳에서 둘만의 시간을 보낸다.",[
 warm("손을 잡고 천천히 걷는다","호감도 · 신뢰도 상승","크로커다일과 둘만의 휴가를 보냄",8,6),
 warm("앞으로의 삶에 대해 이야기한다","신뢰도 상승","크로커다일과 미래를 약속함",5,9)],couple,6),
 E("team","모래폭풍과 함께 싸우다","거래를 마치고 나오던 길에 해적단이 두 사람을 둘러싼다. 크로커다일이 갈고리를 들어 올린다. “뒤쪽은 맡기지.”",[
 choice("크로커다일과 협공한다","실제 전투 · 협공 승률 보정 · 패배 시 부상",()=>fight(P,n)),
 warm("주민들을 안전한 곳으로 대피시킨다","신뢰도 상승","크로커다일과 주민의 대피를 도움",3,6)],()=>d.trust>=55&&P.health>=25,8),
 E("training","사막의 실전 수련","크로커다일이 공터에서 모래를 움직이며 실전에서 상대의 빈틈을 읽는 법을 알려 준다.",[
 warm("무투술을 함께 단련한다","무투술 +3 · 신뢰도 상승","크로커다일과 무투술을 수련함",3,5,()=>sk("무투술",3)),
 warm("몸을 단련한다","전투력 +2 · 신뢰도 상승","크로커다일과 체력을 단련함",3,4,()=>{P.combat=clamp(P.combat+2);})],()=>d.trust>=45&&P.health>=25,6),
 E("home","둘만의 저택","크로커다일이 거처를 마련할 생각을 꺼낸다. “사업장과는 별개로 돌아올 곳 하나쯤 있어도 좋겠지.”",[
 warm("지금 있는 섬을 우리 집으로 삼는다","현재 섬에 부부의 거처 기록","크로커다일과 부부의 거처를 정함",5,8,()=>{d.crocodileHome=place;d.crocodileHomeChosen=true;syncTravel(n);}),
 warm("바다를 우리 집으로 삼는다","함께 항해","크로커다일과 바다를 거처로 삼기로 함",6,6,()=>{delete d.crocodileHome;d.crocodileTravel="together";d.crocodileHomeChosen=true;syncTravel(n);})],()=>married()&&!!d.crocodileTravel&&!d.crocodileHomeChosen),
 E("adopt","사장의 아이","항구에서 보호자를 잃은 아이를 만난다. 크로커다일은 잠시 고민하다 당신에게 묻는다. “우리가 맡을 생각이라면 끝까지 책임져야 한다.”",[
 choice("아이를 가족으로 맞이한다","10만 베리 · 실제 자녀 입양",()=>adopt(P,n),{money:100000}),
 warm("지금은 둘만의 시간을 보낸다","8년 뒤 다시 이야기할 수 있음","크로커다일과 가족 계획을 보류함",3,4)],()=>married()&&canAdopt(P,n)&&P.age-(d.marriageAge??P.flags.marriedAge??P.age)>=1,8),
 E("child","아버지가 된 크로커다일","크로커다일이 자녀와 시간을 보낸다. 일에 대해서는 엄격하지만 가족의 이야기를 들을 때는 장부를 덮는다.",[
 warm("함께 아이를 돌본다","자녀 친밀도 +5 · 행복 상승","크로커다일과 아이를 돌봄",5,5,()=>{for(const x of children(P,n))x.rel=clamp(x.rel+5);}),
 warm("아이의 꿈을 함께 들어 준다","자녀 친밀도 +3 · 신뢰도 상승","크로커다일과 아이의 꿈을 응원함",4,7,()=>{for(const x of children(P,n))x.rel=clamp(x.rel+3);})],()=>married()&&children(P,n).length>0,8),
 E("guard","건드려서는 안 될 가족","크로커다일의 옛 원한을 품은 해적들이 가족을 위협한다. 그는 가족부터 대피시키자고 말한다.",[
 choice("크로커다일과 함께 가족의 퇴로를 지킨다","실제 협공 전투 · 승리 시 가족 보호 기록",()=>fight(P,n,true)),
 warm("가족을 데리고 안전한 곳으로 피한다","전투 없이 보호 기록","크로커다일과 가족을 안전하게 대피시킴",4,7,()=>{P.flags.familyProtectionCount=(P.flags.familyProtectionCount||0)+1;})],()=>married()&&children(P,n).length>0&&P.health>=25,12),
 E("evening","크로커다일과 보내는 부부의 저녁","서류를 덮은 크로커다일이 시가를 내려놓고 테라스 문을 엽니다. “오늘은 거래 이야기는 접어 두지. 잠시 쉬어라.”",[warm("조용한 테라스에서 함께 휴식한다","건강 +10 · 행복 +4","크로커다일과 조용히 휴식하며 몸을 회복함",4,4,()=>{P.health=clamp(P.health+10);P.happiness=clamp(P.happiness+2);}),warm("술 한 잔을 나누며 앞날을 이야기한다","건강 +6 · 신뢰도 상승","크로커다일과 술잔을 나누며 심신을 회복함",3,6,()=>{P.health=clamp(P.health+6);})],married,8),
 E("birthday","비밀스러운 생일 선물","크로커다일이 중요한 거래가 있다며 하루를 비워 달라고 했다. 도착한 자리에는 작은 선물과 두 사람 몫의 식사가 놓여 있다.",[
 warm("선물을 받고 함께 웃는다","행복 · 호감도 상승","크로커다일과 생일을 기념함",7,4),
 warm("그에게도 고맙다는 마음을 전한다","신뢰도 상승","크로커다일에게 감사 인사를 전함",4,7)],couple,12),
 E("retire","은퇴를 생각하는 남자","오랜 세월 사업을 이어 온 크로커다일이 장부를 덮는다. “남은 시간까지 전부 일에 쓰고 싶지는 않군.”",[
 warm("100만 베리를 들여 은퇴 후 수익원을 마련한다","100만 투자 · 은퇴 후 다음 해부터 연간 순수입 50만","크로커다일과 노후 사업을 마련함",6,8,()=>{P.money-=1000000;d.crocodileRetirementTalk=true;d.crocodileRetirementBusinessAge=P.age;},{money:1000000}),
 warm("투자 대신 건강을 챙기며 살기로 한다","건강 +15 · 행복 +8 · 노년기 후속 사건 해금","크로커다일과 건강한 노년을 보내기로 함",5,8,()=>{d.crocodileRetirementTalk=true;P.health=clamp(P.health+15);P.happiness=clamp(P.happiness+6);})],()=>married()&&!d.crocodileRetirementTalk&&P.age>=60&&age()>=60&&P.age-(d.marriageAge??P.flags.marriedAge??P.age)>=10),
 E("last_contract","마지막 계약","세상을 손에 넣으려 했던 남자가 이제는 계산할 수 없는 가치를 지닌 한 사람과 새로운 시대를 맞이한다. \"앞으로도 내 곁에 있어라. 거래가 아니라 약속이다.\"",[
 warm("평생 함께하겠다고 약속한다","부부의 추억 · 인생은 계속됨","크로커다일과 평생의 약속을 나눔",8,10,()=>{d.crocodileLifeEnding=true;achieve("마지막 계약 — 크로커다일");}),
 warm("각자의 꿈을 이루며 함께하자고 한다","부부의 추억 · 인생은 계속됨","크로커다일과 서로의 꿈을 약속함",6,10,()=>{d.crocodileLifeEnding=true;achieve("마지막 계약 — 크로커다일");})],()=>married()&&P.age>=65&&age()>=65&&P.age-(d.marriageAge??P.flags.marriedAge??P.age)>=10&&d.crocodileRetirementTalk&&d.trust>=85&&n.rel>=85&&!d.crocodileLifeEnding)
 ].filter(Boolean);
}
function pendingScene(ctx){if(married(ctx.n)&&ctx.n.dialogue?.crocodileTravel==="together"&&ctx.n.dialogue.travel!==(free(ctx.p)&&!jailed()&&alive()?"together":"stay"))syncTravel(ctx.n);return milestone(ctx,"capture")||milestone(ctx,"return")||milestone(ctx,"guild")||travelScene(ctx);}
function parallelEncounter(ctx){
 const pool=events(ctx);
 for(const k of ["last_contract","retire","home","adopt","child"]){const s=pool.find(x=>x.key===prefix+k);if(s&&(k!=="child"||!Object.hasOwn(ctx.n.dialogue.crocodileEvents||{},"child")))return s;}
 const fresh=pool.filter(x=>!Object.hasOwn(ctx.n.dialogue.crocodileEvents||{},x.key.slice(prefix.length)));
 const candidates=fresh.length?fresh:pool;return candidates.length?candidates[Math.floor(Math.random()*candidates.length)]:null;
}
function restore(key){const ctx={p,n:npc()};if(key===meeting)return encounter(ctx);if(key===prefix+"travel")return travelScene(ctx);const k=key.slice(prefix.length);return milestone(ctx,k)||events(ctx).find(s=>s.key===key)||null;}
function onMilestone(key){
 const k={crocodile:"capture",marineford:"return",wano:"guild"}[key];if(!k)return;
 syncTravel();
 const s=milestone({p,n:npc()},k);
 if(s&&!scenes.slice(sceneIndex+1).some(x=>x?.key===s.key))scenes.splice(sceneIndex+1,0,s);
}
NpcDialogue.register({id,name,scenes:[meeting],exclusiveRomance:true,age,present,initialTrust: 20,rewardCooldown:1,encounterChance:({p:P,n})=>n?.dialogue?.visits? .35 : capable(P)? .30 : .18,
 annualInvitation:({n})=>priority()||!!n?.dialogue?.visits,
 relationship:{eligible,allowExistingWithoutDream:true,directMilestones:true,allowEarlyConfession:true,confessLabel:"크로커다일에게 고백한다",proposeLabel:"크로커다일에게 청혼한다",thresholds:()=>({rel:75,trust:85,marryRel:90,marryTrust:95,minYears:2}),
 lines:{reject:"그 마음이 진짜인지 판단하려면 시간이 더 필요하겠군.",accept:"네가 없는 날에는 일이 손에 잡히지 않더군. 내 곁에 남아라. 이번에는 거래가 아니다.",wait:"평생이라는 계약을 쉽게 체결할 생각은 없다. 조금 더 기다려.",marry:"좋다. 이번만큼은 손익 따위 계산하지 않겠다. 평생의 동업자가 되어 주지.",repair:"네 말을 들어 보지. 이번에는 내 판단만 고집하지 않겠다.",jealous:"신뢰 없는 관계는 오래가지 못한다. 서로 믿어야 하지 않겠나?",separate:"…네 선택이라면 존중하겠다."},
 onMarry:ctx=>{const {p:P,n,data}=ctx;delete data.crocodileTravel;delete data.crocodileHomeChosen;delete data.crocodileJointBusinessAge;delete data.crocodileRetirementBusinessAge;delete data.crocodileRetirementTalk;data.travel="stay";n.home=P.place.name;window.WorldMap?.setFollowing(n,false);const s=travelScene(ctx);if(s&&!scenes.slice(sceneIndex+1).some(x=>x.key===s.key))scenes.splice(sceneIndex+1,0,s);},
 onSeparate:({n,data})=>{data.travel="stay";delete data.crocodileTravel;delete data.crocodileHome;delete data.crocodileHomeChosen;window.WorldMap?.setFollowing(n,false);}},
 npc:()=>({name,gender:"남성",race:"인간",role:"지인",personality:"야심가인",age:age(),aff:"해적",job:job(),power:90,rel:20}),
 artTags:tags,opening:lines("거래 조건부터 말해 봐라.","왔나. 네 자리는 비워 뒀다.","돌아왔군. 오늘은 일을 조금 미뤄 두지."),recall:lines("약속을 기억하고 있었군.","기다린 건 아니다. 앉아라.","오늘은 네 이야기부터 듣지."),
 onDialogueUpdate:({p:P,n})=>{if(!married(n,P)||!n.dialogue?.crocodileHome)n.home=P.place.name;n.dialogueCanonical=true;n.age=age();n.scale=1;n.aff="해적";n.job=job();},
 actions:{
 talk:{rel:3,trust:4,reply:lines("흥미로운 이야기군.","네 이야기라면 좀 더 들어 주지.","오늘은 업무보다 네 이야기가 먼저다.")},
 ask:{options:[
 {label:"거래 조건을 자세히 묻는다",rel:3,trust:6,reply:"조건부터 따져 보는 건 좋은 습관이다."},
 {label:"당신과 함께라면 재미있을 것 같다",rel:5,trust:2,reply:"제법 대담한 말을 하는군."},
 {label:"사업 전략에 의견을 보탠다",when:({p:P})=>capable(P),rel:4,trust:8,reply:"네 판단력은 인정하지."},
 {label:"과거를 억지로 캐묻는다",when:({data})=>data.trust<60,rel:-5,trust:-8,reply:"네가 알 필요는 없다."},
 {label:"앞으로의 야망에 대해 묻는다",when:({data})=>data.trust>=60,rel:4,trust:6,reply:"네가 어떤 미래를 원하는지도 듣고 싶군."}]},
 meal:{label:"시가 연기 너머에서 함께 식사한다",cost:5000,when:({p:P,data})=>P.money>=5000&&data.trust>=40,rel:5,trust:4,reply:"나쁘지 않은 식사군."},
 train:{label:"크로커다일과 수련한다",when:({p:P,data})=>P.health>=25&&data.trust>=45,rel:3,trust:5,skill:["무투술",2],reply:"상대가 움직이기 전에 빈틈부터 읽어라."},
 gift:{label:"시가 케이스를 선물한다",cost:15000,when:({p:P})=>P.money>=15000,rel:5,trust:1,reply:"취향까지 기억해 뒀나."},
 dream:{when:({n})=>n.rel>=40,rel:4,trust:7,reply:"네 야망을 남에게 맡기지는 마라. 필요하다면 내가 힘을 보태지."},
 date:{label:"크로커다일과 조용히 산책한다",when:({n})=>bonded(n),rel:6,trust:5,reply:"오늘만큼은 누구도 방해하지 못하게 해 두었다."},
 affection:{label:"크로커다일과 애정행각",when:({n})=>bonded(n),options:[{label:"손을 잡는다",rel:4,trust:2,reply:"놓을 생각은 없다."},{label:"포옹한다",rel:5,trust:2,reply:"…조금 더 있어도 좋다."},{label:"입맞춘다",rel:5,trust:2,reply:"계산에 없는 행동이군. 나쁘지 않아."}]}
 },stages:[
 {id:"deal_terms",label:"거래 약속을 끝까지 지킨다",when:()=>true,rel:5,trust:8,memory:{id:"crocodile_deal_terms",text:"크로커다일과의 첫 거래 약속을 지킴"},reply:"약속을 지키는 사람은 드물지. 기억해 두겠다."},
 {id:"confidence",label:"그의 비밀과 과거를 존중한다",when:({data})=>data.trust>=55,rel:4,trust:9,memory:{id:"crocodile_confidence",text:"크로커다일의 비밀을 지켜 주기로 함"},reply:"굳이 캐묻지 않는군. 그 태도가 마음에 든다."},
 {id:"equal",label:"대등한 파트너가 되겠다고 약속한다",when:({data})=>data.trust>=70,rel:6,trust:7,memory:{id:"crocodile_equal",text:"크로커다일과 서로의 야망을 존중하기로 약속함"},reply:"좋다. 내 뒤가 아니라 내 옆에 서라."}
 ],encounter,pendingScene,parallelEncounter});
const T=(id,rel,trust,role,label,prompt,answers,follow,second)=>({id,rel,trust,role,label,prompt,answers,follow,second});
if(window.RomanceConversations?.profiles)window.RomanceConversations.profiles.crocodile={
 confession:"이해가 안 되는군. 너와 함께 있으면 손익 계산이 제대로 되질 않아. 내 곁에 남아라. 이번에는 거래가 아니야.",
 topics:[
 T("deal",40,40,"any","어떤 거래를 원하는가","돈 이외에 바라는 게 있나?",[["서로 신뢰할 수 있는 관계","쉽지는 않겠지만 흥미롭군.","네가 신뢰를 중요하게 여긴다고 했지."],["각자의 꿈을 지키는 것","현명한 조건이군."]],"약속은 지킬 수 있겠나?",[["당연하다","기억해 두지."],["서로 노력하자","좋다."]]),
 T("private",65,60,"single","시가를 내려놓은 밤","오늘은 일 이야기는 그만하지. 네 앞에서라면 잠시 쉬어도 되겠군.",[["조용히 곁에 앉는다","편하군.","말없이 곁에 있어 준 날을 기억한다."],["마실 것을 건넨다","센스 있군."]],"다음에도 이 시간을 내 줄 수 있나?",[["그러겠다고 한다","약속이다."],["서로 시간을 내자","합리적이군."]]),
 T("flirt",75,68,"single","계약서에 없는 감정","요즘은 네 소식을 기다리는 시간이 늘었군.",[["나도 보고 싶었다","…그 말은 마음에 드는군.","네가 보고 싶었다고 말했던 날을 기억한다."],["일보다 내가 더 중요한가 묻는다","그 답은 이미 알고 있지 않나."]],"내일도 시간을 내겠나?",[["기꺼이","기다리지."],["네가 먼저 찾아오라고 한다","좋다."]]),
 T("date",0,0,"lover","둘만의 약속","오늘 일정은 비워 뒀다. 어디를 가고 싶나?",[["바다가 보이는 곳","안내하지.","함께 바다를 바라봤던 날이 기억난다."],["조용한 식당","자리를 잡아 두지."]],"오늘은 더 있어도 되겠나?",[["물론이다","좋군."],["다음 만남도 약속하자","잊지 않겠다."]]),
 T("anniversary",0,0,"spouse","평생의 동업자","오늘은 우리가 약속했던 날이군. 일은 내일 처리하지.",[["함께 기념한다","그래.","함께 기념했던 날을 기억한다."],["그동안 고마웠다고 한다","나도 마찬가지다."]],"앞으로도 각자의 꿈을 지킬 수 있겠지?",[["함께 지키자","그게 우리의 약속이다."],["서로의 선택을 존중하자","좋다."]])
 ]};
window.CrocodileRoute={npc,age,alive,jailed,routePlaces,present,bonded,restore,onMilestone,onArrival:()=>syncTravel(),spouseNearby:n=>bonded(n)&&n.role==="배우자"&&present({p,n})};
})();
