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
const pursuing=()=>(p.dream?.id==="romance"&&p.dream.status!=="포기"||window.SideDream?.has("romance"))&&p.flags.romanceInterest==="ace";
const priority=()=>pursuing()||bonded(npc())||window.FamilyRoute?.priority()==="ace";
const visitsThisAge=n=>n?.dialogue?.lastVisitAge===p.age?(n.dialogue.visitsThisAge??1):0;
const visitLimit=()=>priority()?2:1;
// 한 해 에이스와의 만남(대화 접견 + 에이스 사건)은 최대 2번. 두 번째 만남은 연애 꿈이어도 낮은 확률로만 허락하고,
// 그 추첨은 한 해에 한 번만 해서 저장·재로드·여러 번의 확인에도 같은 결과가 나오게 한다.
const yearCap=2,secondChance=0.12;
const metThisAge=n=>visitsThisAge(n)+(n?.dialogue?.aceLastEvent===p.age?1:0);
const mayMeet=(n,restore)=>{const c=metThisAge(n);if(c<1)return true;if(c>=yearCap)return false;if(restore)return true;const d=n?.dialogue;if(!d)return false;if(d.aceSecondRoll?.age!==p.age)d.aceSecondRoll={age:p.age,ok:Math.random()<secondChance};return d.aceSecondRoll.ok;};
/* 연애·가족 대상이 아닌 일반 만남은 로·핸콕과 같이 4년 이상 간격을 둔다. */
const casualGap=4;
const early=()=>!news("luffy_departure")&&canonYear()>=1519;
function routePlaces(){
 if(!alive())return [];
 if(news("marineford")){
 if(!saved())return [];
 const n=npc(),list=["후샤 마을","콜보산","로그타운","드럼섬","나노하나","알바나","유바","모크 타운","워터 세븐","롱 링 롱 랜드"];
 if(news("return"))list.push("샤본디 제도","어인섬");
 if(news("dressrosa"))list.push("드레스로자 왕도","그린 비트");
 if(bonded(n)&&n.home)list.push(n.home);
 if(bonded(n)&&(n.isCrewCompanion||n.dialogue?.aceTravel==="together"))list.push(p.place.name);
 return [...new Set(list)];
 }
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
const gain=(n,r,t)=>{n.rel=Math.max(0,Math.min(100,n.rel+r));n.dialogue.trust=Math.max(0,Math.min(100,n.dialogue.trust+t));};
const choice=(title,desc,run)=>({title,desc,run});
function event(ctx,id,title,body,options,cd=8,condition=()=>true){
 const {p:P,n}=ctx,d=n?.dialogue,turn=P.age,place=P.place?.name;
 const ready=()=>p===P&&P.age===turn&&P.place?.name===place&&!!d&&!(n.role==="배우자"&&P.spouseId===n.id&&["meal","promise","jealous"].includes(id))&&present(ctx)&&condition()&&P.age-(d.aceEvents?.[id]??-Infinity)>=cd&&P.age-(d.aceLastEvent??-Infinity)>=2&&mayMeet(n);
 if(!ready())return null;
 return {key:"dialogue_ace_"+id,title,body,tags:tags(ctx),essential:true,minAge:18,callbackValid:ready,choices:options.map(c=>({...c,run:()=>{if(!ready())return;(d.aceEvents||={})[id]=P.age;d.aceLastEvent=P.age;c.run();}}))};
}
function parallel(ctx){
 const {p:P,n}=ctx;if(!n?.dialogue?.visits||age()<18||!present(ctx))return null;
 const warm=(title,desc,mem,r=4,t=5)=>choice(title,desc,()=>{gain(n,r,t);P.happiness+=2;record(n,mem);});
 const needsReunion=saved()&&news("marineford")&&bonded(n)&&n.dialogue.aceEvents?.reunion===undefined;
 const special=needsReunion?null:extra(ctx);if(special)return special;
 const pool=[
 event(ctx,"meal","에이스와의 식사","에이스가 식사 도중 꾸벅꾸벅 졸다가 다시 숟가락을 듭니다. 당신의 몫까지 주문해 두었다고 웃습니다.",[warm("함께 밥을 먹는다","호감도 · 신뢰도 상승","에이스와 식사를 함께함"),warm("잠든 에이스를 깨워 준다","신뢰도 상승","에이스가 식사를 마칠 수 있도록 도와줌",2,5)]),
 event(ctx,"family","가족이라는 이름","에이스가 흰수염을 아버지라고 부르는 이유와 루피를 아끼는 마음을 이야기합니다.",[warm("네가 선택한 가족을 존중한다고 말한다","신뢰도 상승","에이스가 선택한 가족을 존중함",4,8),warm("나도 네 편이라고 말한다","호감도 · 신뢰도 상승","에이스에게 곁을 지키겠다고 말함",5,6)],99,()=>n.dialogue.trust>=60),
 event(ctx,"team","불꽃과 함께 싸우다","항구에서 해적들이 주민을 위협합니다. 에이스가 불꽃을 피워 올리며 당신에게 함께 주민을 지키자고 합니다.",[choice("에이스와 협공한다","전투 · 승리 시 신뢰 상승",()=>{const won=battle({foe:"항구를 습격한 해적단",base:-0.08,extra:0.15,nonFatal:true,loseHp:[6,15]});gain(n,won?6:2,won?8:3);record(n,won?"에이스와 함께 주민을 지킴":"에이스와 함께 퇴각함");}),warm("주민의 대피를 돕는다","신뢰도 상승","에이스와 협력해 주민을 대피시킴")],8,()=>n.dialogue.trust>=55),
 ...(bonded(n)?[
 event(ctx,"date",n.role==="배우자"?"에이스와 보내는 부부의 저녁":"에이스와 둘만의 저녁","저녁 바다를 바라보던 에이스가 당신 곁에 앉습니다. 오늘만큼은 출항을 서두르지 않아도 좋겠다고 웃습니다.",n.role==="배우자"?[choice("에이스와 나란히 앉아 푹 쉰다","건강 +12 · 행복 +4",()=>{P.health=Math.min(100,(P.health||0)+12);P.happiness=Math.min(100,(P.happiness||0)+4);gain(n,3,3);record(n,"에이스와 저녁 바다를 보며 몸을 회복함");}),choice("에이스를 끌어안고 지난 이야기를 나눈다","건강 +8 · 호감도 · 신뢰도 상승",()=>{P.health=Math.min(100,(P.health||0)+8);P.happiness=Math.min(100,(P.happiness||0)+3);gain(n,4,4);record(n,"에이스와 포옹하며 심신을 회복함");})]:[warm("손을 잡는다","호감도 상승","에이스와 손을 잡고 바다를 바라봄"),warm("포옹한다","호감도 · 신뢰도 상승","에이스와 포옹함"),warm("입맞춘다","호감도 상승","에이스와 입맞춤을 나눔")]),
 event(ctx,"promise","돌아오겠다는 약속","에이스가 자신의 다음 항해를 이야기합니다. 가족과 꿈을 지키고 싶다며 당신에게도 무사히 돌아오겠다고 약속합니다.",[warm("서로의 꿈을 응원한다","신뢰도 상승","에이스와 서로의 꿈을 응원함",4,7),warm("다시 만날 곳을 정한다","호감도 · 신뢰도 상승","에이스와 다시 만날 장소를 약속함",5,6)],12),
 ...(saved()?[event(ctx,"reunion","살아 돌아온 불꽃","긴 치료를 마친 에이스가 당신에게 살아 돌아온 날 이후 처음으로 마음을 털어놓습니다. 이제는 자신을 위해서도 살아가겠다고 말합니다.",[warm("살아 있어 줘서 고맙다고 말한다","호감도 · 신뢰도 상승","에이스와 살아갈 미래를 약속함",8,9),warm("함께 새로운 항해를 계획한다","신뢰도 상승","에이스와 전쟁 이후의 삶을 의논함",5,8)],99)]:[])
 ]:[])
 ].filter(Boolean);return pool.find(s=>s.key==="dialogue_ace_reunion")||(pool.length?pool[Math.floor(Math.random()*pool.length)]:null);
}
function extra(ctx){
 const {p:P,n}=ctx,d=n.dialogue;
 const married=()=>bonded(n)&&n.role==="배우자";
 const together=()=>bonded(n);
 const after=()=>saved()&&news("marineford");
 const before=()=>!news("sabaody")&&!news("ace_exec")&&!news("marineford");
 const children=()=> (P.npcs||[]).filter(x=>x.alive&&x.role==="자녀"&&x.parentLookId===n.id);
 const once=(id,title,body,options,condition)=>event(ctx,id,title,body,options,Infinity,condition);
 const warm=(title,desc,mem,r=4,t=5,fx=()=>{})=>choice(title,desc,()=>{gain(n,r,t);P.happiness+=2;fx();record(n,mem);});
 const memoryPort=(()=>{
  if(!after()||!married()||P.age<60||age()<55||d.aceEvents?.last_voyage!==undefined||typeof travelPlaces!=="function"||!window.VisitHistory?.driftCandidates)return null;
  const routes=window.IslandRoutes,poolPlaces=travelPlaces();
  const nearby=window.VisitHistory.driftCandidates(P.place,poolPlaces,window.WorldMap?.model?.nearbyPlaces);
  const allowed=routes?.applies(P)&&!routes.king(P)?routes.choices(P,poolPlaces,{sameSea:true}).map(r=>r.dest).filter(x=>nearby.some(y=>y.name===x.name)):nearby;
  return allowed.find(x=>(P.visitedPlaces||[]).includes(x.name))||allowed[0]||null;
 })();
 const canTrip=()=>!!memoryPort&&!window.WorldMap?.isSettled()&&!(typeof CrewPolicy!=="undefined"&&CrewPolicy.longRouteLock(memoryPort,!!window.IslandRoutes?.king(P)))&&P.money>=100000;
 const pool=[
 once("dine_dash","식당에서 생긴 소동","식사를 끝낸 에이스가 무심코 가게를 나서려 합니다. 주인이 뒤에서 계산서를 흔들며 소리칩니다.",[
 choice("대신 계산한다","5,000 베리 · 호감도 +4 · 신뢰도 +5",()=>{if(P.money<5000){gain(n,1,3);record(n,"에이스에게 직접 계산하라고 함");return;}P.money-=5000;gain(n,4,5);record(n,"에이스의 식사비를 대신 지불함");}),
 warm("에이스를 붙잡아 계산하게 한다","신뢰도 상승","에이스와 함께 식당의 계산을 마침",3,5),
 choice("같이 도망친다","행복 +2 · 평판 -2",()=>{P.happiness+=2;P.reputation-=2;record(n,"에이스와 식당에서 달아남");})],()=>!together()),
 once("whitebeard_intro","흰수염에게 소개받다","에이스가 모비 딕 호로 초대합니다. 마르코가 반갑게 인사를 하고, 흰수염은 에이스가 데려온 당신을 바라보며 크게 웃습니다.",[
 warm("흰수염에게 예의를 갖춰 인사한다","신뢰도 상승","흰수염 해적단에 정식으로 소개받음",5,8),
 warm("동료들과 연회에 참여한다","호감도 상승","에이스와 흰수염 해적단의 연회에 함께함",7,4)],()=>before()&&!early()&&d.trust>=55),
 once("roger_secret","아버지의 이름","한참 망설이던 에이스가 자신이 해적왕 골 D. 로저의 아들이라고 털어놓습니다. 그 이름으로 판단받아 온 삶을 이야기하며 당신의 대답을 기다립니다.",[
 warm("너는 너일 뿐이라고 말한다","호감도 · 신뢰도 크게 상승","에이스를 혈통이 아닌 한 사람으로 받아들임",7,10),
 warm("말해 줘서 고맙다고 한다","신뢰도 상승","에이스의 비밀을 지켜 주기로 함",4,8),
 choice("해적왕의 아들이라서 놀랍다고 한다","신뢰도 감소",()=>{gain(n,0,-4);record(n,"에이스의 출생에 놀라움을 표함");})],()=>before()&&d.trust>=65),
 once("hat","에이스의 모자","출항 준비를 하던 에이스가 주황색 모자를 벗어 당신의 머리에 얹습니다. 잠시 맡겨 둔다며 장난스럽게 웃습니다.",[
 warm("모자를 잘 지켜 주겠다고 약속한다","신뢰도 상승","에이스의 모자를 맡아 줌",5,7),
 warm("모자를 다시 씌워 준다","호감도 상승","에이스에게 모자를 돌려주며 웃음",6,4)],together),
 once("crew_tease","동료들의 놀림","마르코와 흰수염 해적단 선원들이 두 사람이 함께 있는 모습을 보고 에이스를 놀립니다. 에이스는 쑥스럽게 웃습니다.",[
 warm("에이스의 손을 잡는다","호감도 상승","흰수염 해적단 동료들에게 연인을 소개함",6,4),
 warm("함께 웃어넘긴다","신뢰도 상승","에이스의 동료들과 즐거운 시간을 보냄")],()=>together()&&before()&&!early()),
 once("luffy_intro","루피에게 소개하다","에이스가 동생 루피에게 당신을 소개합니다. 루피는 두 사람을 번갈아 바라보다가 함께 밥을 먹자고 외칩니다.",[
 warm("루피와 함께 식사한다","호감도 · 신뢰도 상승","에이스와 루피에게 식구로 소개받음",6,6),
 warm("에이스의 동생을 응원한다","신뢰도 상승","루피의 모험을 응원함",3,7)],()=>together()&&((news("luffy_departure")&&!news("crocodile")&&["드럼섬","나노하나","알바나"].includes(P.place.name))||(after()&&news("dressrosa")&&d.aceEvents?.brothers!==undefined))),
 event(ctx,"birthday","바다 위의 생일","에이스가 작은 케이크를 준비했습니다. 불꽃으로 초에 불을 붙이고 생일을 축하해 줍니다.",[
 warm("함께 소원을 빈다","행복 · 호감도 상승","에이스와 생일을 축하함",5,4),
 warm("에이스에게도 케이크를 나눠 준다","신뢰도 상승","에이스와 생일 케이크를 나눔",3,6)],10,together),
 event(ctx,"jealous","조금 서운한 에이스","당신이 다른 사람과 즐겁게 이야기하던 모습을 본 에이스가 괜히 시선을 피합니다. 솔직히 조금 서운했다고 말합니다.",[
 warm("서로의 마음을 확인한다","신뢰도 상승","에이스와 서운했던 마음을 풀어냄",4,7),
 warm("서로의 친구도 존중하자고 말한다","신뢰도 상승","에이스와 서로의 인간관계를 존중하기로 함",2,6)],12,()=>together()&&d.trust>=65),
 once("grave","아버지의 무덤 앞에서","정상전쟁이 끝나고 흰수염의 묘소를 찾은 에이스는 모자를 벗습니다. 자신을 아들로 받아 준 아버지와 마지막까지 싸워 준 동료들을 떠올립니다.",[
 warm("아버지가 지켜 준 삶을 살아가자고 말한다","신뢰도 크게 상승","에이스와 흰수염의 묘소에 추모를 올림",6,10),
 warm("아무 말 없이 곁에 서 있는다","신뢰도 상승","흰수염을 추모하는 에이스의 곁을 지킴",4,8)],()=>after()&&together()&&d.aceEvents?.reunion!==undefined&&P.age-(P.flags.aceRescueAge??P.age)>=1),
 once("brothers","다시 모인 세 형제","드레스로자 사건 이후 사보가 살아 있다는 사실을 알게 된 에이스. 세 형제는 어렵게 일정을 맞춰 잠시 만나게 됩니다. 에이스는 믿을 수 없다는 표정으로 사보를 끌어안습니다.",[
 warm("세 형제의 재회를 축하한다","행복 · 신뢰도 크게 상승","루피, 사보, 에이스의 재회를 함께함",7,9),
 warm("세 형제가 이야기할 시간을 준다","신뢰도 상승","재회한 세 형제에게 시간을 줌",4,8)],()=>after()&&together()&&news("dressrosa")&&d.aceEvents?.reunion!==undefined),
 once("new_crew","다시 바다로","흰수염 해적단의 시대가 저물었습니다. 에이스는 자신의 삶을 다시 시작하고 싶다며 당신과 항해하는 미래를 이야기합니다.",[
 ...(P.status==="해적"?[choice(P.flags.ownCrew?"내 해적단에 합류해 달라고 한다":"함께 새로운 해적단을 세운다","에이스가 실제 크루 동료로 합류",()=>{if(P.status!=="해적")return;if(!P.flags.ownCrew){const form=formCrewScene();form.choices[0].run();}if(!P.flags.ownCrew)return;if(!n.isCrewCompanion)registerCompanionNpc(n,"에이스와의 새로운 항해");n.home=P.place.name;d.aceTravel="together";gain(n,6,8);record(n,"에이스가 당신의 해적단에 합류함");})]:[]),
 warm("함께 항해할 미래를 약속한다","신뢰도 상승","에이스와 새로운 항해를 약속함",5,6,()=>{d.aceTravel="together";n.home=P.place.name;}),
 warm("각자의 꿈을 존중한다","신뢰도 상승","에이스의 독립적인 모험을 응원함",3,6)],()=>after()&&together()&&news("newera")&&d.aceEvents?.reunion!==undefined),
 once("home","불꽃이 있는 집","에이스가 이제 돌아갈 곳이 필요하지 않겠냐고 묻습니다. 함께 살아갈 집과 앞으로의 생활을 의논합니다.",[
 warm("지금 있는 섬을 우리 집으로 삼는다","현재 섬을 부부의 거처로 기록","에이스와 함께 살아갈 집을 정함",5,7,()=>{n.home=P.place.name;d.aceHome=P.place.name;d.aceTravel="home";}),
 warm("바다를 우리 집으로 삼는다","함께 여행하는 생활을 선택","에이스와 항해하며 살아가기로 함",5,7,()=>{n.home=P.place.name;d.aceTravel="together";})],()=>after()&&married()),
 once("father","아버지가 된 에이스","아이가 잠든 모습을 보던 에이스가 자신을 키워 준 사람들의 얼굴을 떠올립니다. 이제 자신도 아이가 태어난 것을 마음껏 축복해 주고 싶다고 이야기합니다.",[
 warm("우리 아이는 사랑받고 있다고 말한다","가족 관계 · 신뢰도 상승","에이스와 아이의 탄생을 축복함",6,8,()=>{for(const c of children())c.rel=Math.min(100,c.rel+4);}),
 warm("같이 아이를 돌본다","행복 · 호감도 상승","에이스와 함께 아이를 돌봄",5,5)],()=>after()&&married()&&children().length>0),
 event(ctx,"child_tales","아이에게 들려주는 모험담","에이스가 아이들에게 루피와 사보, 흰수염과 함께했던 모험을 이야기합니다. 아이들은 눈을 반짝이며 다음 이야기를 기다립니다.",[
 warm("함께 옛날 이야기를 들려준다","가족 관계 상승","에이스와 아이들에게 모험담을 들려줌",4,5,()=>{for(const c of children())c.rel=Math.min(100,c.rel+3);}),
 warm("아이들의 꿈을 들어 본다","신뢰도 상승","에이스와 아이들의 꿈을 응원함",3,6)],10,()=>after()&&married()&&children().some(c=>c.age>=5)),
 event(ctx,"family_guard","현상금과 가족","항구에서 에이스를 알아본 해군 순찰대가 접근합니다. 에이스는 가족을 먼저 안전하게 보내자고 합니다.",[
 choice("에이스와 함께 퇴로를 지킨다","비치명 전투 · 승리 시 신뢰 상승",()=>{const won=battle({foe:"해군 순찰대",base:-.12,extra:.10,nonFatal:true,loseHp:[5,15]});gain(n,won?6:2,won?7:3);record(n,won?"에이스와 함께 가족을 지킴":"에이스와 함께 가족을 데리고 피신함");}),
 warm("가족과 조용히 자리를 피한다","신뢰도 상승","에이스와 가족의 안전을 우선함",3,6)],12,()=>after()&&married()&&children().length>0&&P.status!=="해군"),
 once("last_voyage","마지막 항해","오랜 세월 함께한 에이스가 옛 항구를 돌아보고 싶다고 합니다. 더 이상 이름을 떨치기 위한 모험이 아닌, 함께 걸어온 인생을 되돌아보는 여행입니다.",[
 ...(canTrip()?[choice(memoryPort.name+"에 함께 다녀온다","10만 베리 · 실제 왕복 여행 기록 · 행복 +10 · 건강 +5",()=>{if(!canTrip())return;P.money-=100000;window.VisitHistory.record(P,memoryPort);window.WorldMap?.recordTrip(memoryPort);P.happiness=clamp(P.happiness+10);P.health=clamp(P.health+5);gain(n,6,8);record(n,"에이스와 "+memoryPort.name+"에 마지막 추억 여행을 다녀옴");})]:[]),
 warm("집에서 지난 모험을 추억한다","건강 +12 · 행복 상승","에이스와 함께 지난 모험을 회상함",5,7,()=>{P.health=clamp(P.health+12);P.happiness=clamp(P.happiness+6);})],()=>after()&&married()&&P.age>=60&&age()>=55),
 once("life_yes","태어나길 잘했어","저녁 햇살 아래 에이스가 당신의 손을 잡습니다. 한때 자신이 태어나도 되는지 묻던 그는 이제 웃으며 말합니다. \"나, 태어나길 잘했어. 너를 만나고 이렇게 살아올 수 있어서 정말 다행이야.\"",[
 warm("나도 너를 만나서 행복했다고 말한다","에이스 전용 인생 업적","에이스와 함께 살아온 인생을 긍정함",8,10,()=>{achieve("태어나길 잘했어 — 에이스");P.flags.aceLifeEnding=true;}),
 warm("앞으로도 함께하자고 약속한다","에이스 전용 인생 업적","에이스와 남은 삶을 함께하기로 약속함",8,10,()=>{achieve("태어나길 잘했어 — 에이스");P.flags.aceLifeEnding=true;})],()=>after()&&married()&&P.age>=65&&age()>=60&&d.aceEvents?.last_voyage!==undefined&&P.happiness>=65&&d.trust>=85&&n.rel>=85&&!P.flags.aceLifeEnding)
 ].filter(Boolean);
 // 장기 서사의 핵심 장면은 다른 반복 일상보다 먼저 진행한다.
 const priorityIds=["life_yes","last_voyage","grave","brothers","new_crew","home","father","roger_secret","whitebeard_intro"];
 for(const id of priorityIds){const s=pool.find(x=>x.key==="dialogue_ace_"+id);if(s)return s;}
 return pool[0]||null;
}
function milestoneScenes(id){
 const n=npc(),P=p;
 if(!free(P)||!alive()||!n?.dialogue||!bonded(n)||saved())return [];
 const d=n.dialogue,valid=()=>p===P&&free(P)&&alive()&&bonded(n)&&!saved()&&!news(id);
 const make=(key,title,body,options)=>({key:"ace_war_"+key,essential:true,minAge:18,tags:["Ace Summit War","Summit War","Ace"],title,body,callbackValid:()=>valid()&&!d.aceWar?.[key],choices:options.map(([title,desc,fn])=>choice(title,desc,()=>{if(!valid()||d.aceWar?.[key])return;(d.aceWar||={})[key]=true;fn();}))});
 const mem=(s,r=0,t=0)=>{gain(n,r,t);record(n,s);};
 if(id==="sabaody")return [
 make("farewell","검은수염을 쫓는 에이스","에이스가 동료를 배신한 검은수염을 추적하겠다는 편지를 보냈습니다. 마지막으로 만났던 날의 약속을 떠올립니다.",[
 ["위험하니 돌아오라고 전한다","신뢰도 상승",()=>mem("에이스에게 무사히 돌아오라고 전함",3,4)],
 ["네 결정을 존중한다고 전한다","신뢰도 상승",()=>mem("에이스의 결정을 존중하고 무사 귀환을 빎",2,5)]]),
 make("capture","검은수염에게 패배한 에이스","바나로 섬에서 검은수염과 싸운 에이스가 패배해 해군에 넘겨졌다는 소식이 전해집니다. 더 이상 그에게 연락이 닿지 않습니다.",[
 ["에이스의 행방을 알아본다","행복 -4",()=>{P.happiness-=4;mem("에이스가 붙잡혔다는 소식을 들음");}],
 ["흰수염 해적단의 소식을 기다린다","행복 -3",()=>{P.happiness-=3;mem("흰수염 해적단의 연락을 기다림");}]])
 ].filter(s=>s.callbackValid());
 if(id==="ace_exec")return [make("prison","임펠다운에 수감된 에이스","에이스가 대감옥 임펠다운에 갇혀 있다는 소식이 들어왔습니다. 지금은 쉽게 접근할 수 없습니다.",[
 ["구출할 기회를 찾는다","구출 결심 기록",()=>mem("임펠다운에 갇힌 에이스를 구할 기회를 찾음")],
 ["에이스의 무사함을 빈다","위로의 기록",()=>mem("수감된 에이스의 무사함을 빎")]])].filter(s=>s.callbackValid());
 if(id==="marineford"&&P.status!=="해군")return [make("rescue_prep","흰수염 해적단의 구출 작전","흰수염 해적단이 에이스의 공개 처형을 막기 위해 움직이기 시작합니다. 당신도 작전의 소식을 듣습니다.",[
 ["구출 작전에 합류할 준비를 한다","기존 정상전쟁 구출 사건으로 이어짐",()=>mem("흰수염 해적단의 에이스 구출 작전을 준비함")],
 ["전장의 소식을 지켜본다","최종 참전 결정은 다음 사건에서 선택",()=>mem("정상전쟁의 소식을 지켜보기로 함")]])].filter(s=>s.callbackValid());
 return [];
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
 if(!priority()||!present({p,n:npc()})||visitsThisAge(npc())>=visitLimit()||!mayMeet(npc())||typeof scenes==="undefined"||typeof sceneIndex==="undefined")return;
 const s=window.NpcDialogue?.encounterFor("ace");
 if(s&&!scenes.slice(sceneIndex+1).some(x=>x?.key===s.key&&(!x.callbackValid||x.callbackValid())))scenes.splice(sceneIndex+1,0,s);
}
window.AceRoute={routePlaces,alive,saved,rescue,onMilestone,queueMeeting,priority,milestoneScenes,
 onArrival(dest){const n=npc();if(saved()&&bonded(n)&&(n.isCrewCompanion||n.dialogue?.aceTravel==="together")){n.home=dest.name;n.lastSeen=p.age;}},
 spouseNearby(n){return alive()&&bonded(n)&&n.role==="배우자"&&(n.dialogue?.aceTravel!=="home"||n.home===p.place?.name||n.isCrewCompanion);},
 _test:{extra,parallel,milestoneScenes}};
NpcDialogue.register({
 id:"ace",name,scenes:[meeting,secondMeeting],storyScenes:["dialogue_ace_meal","dialogue_ace_team","dialogue_ace_reunion"],exclusiveRomance:true,age,present,annualInvitation:ctx=>present(ctx),encounterChance:0.25,visitLimit,afterDialogue:queueMeeting,initialTrust: 28,rewardCooldown:1,
 relationship:{eligible,allowExistingWithoutDream:true,directMilestones:true,allowEarlyConfession:true,confessLabel:"에이스에게 고백한다",proposeLabel:"에이스에게 청혼한다",thresholds:()=>({rel:72,trust:75,marryRel:90,marryTrust:88,minYears:2}),lines:{reject:"마음은 고맙지만, 아직 그런 약속을 할 준비는 안 됐어.",accept:"나 같은 녀석을 좋아해 주는구나. …나도 네가 정말 좋아.",wait:"조금 더 시간을 줘. 꼭 지킬 수 있는 약속을 하고 싶어.",marry:"좋아. 우리 가족이 되자. 앞으로도 꼭 돌아올게.",repair:"미안해. 네 이야기를 제대로 들어 볼게.",jealous:"내 가족과 동료도 소중해. 너를 아끼는 마음도 거짓이 아니야.",separate:"네가 정한 길이라면 존중할게."}},
 npc:()=>({name,gender:"남성",role:"지인",personality:"활발한",age:age(),aff:"해적",job:early()?"스페이드 해적단 선장":"흰수염 해적단 2번대 대장",power:85,rel:28}),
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
 encounter:ctx=>{if(!present(ctx))return null;const P=ctx.p,loc=P.place.name,turn=P.age,visits=visitsThisAge(ctx.n),again=visits>0;if(visits>=visitLimit()||!mayMeet(ctx.n,ctx.restore))return null;const met=!again&&!!ctx.n?.dialogue?.visits;if(met&&!ctx.restore&&!priority()&&P.age-(ctx.n.dialogue.lastVisitAge??-Infinity)<casualGap)return null;let consumed=false;return {key:again?secondMeeting:meeting,essential:true,minAge:18,specialPlace:loc,tags:tags(ctx),title:again?"에이스와 다시 만난 항구":!ctx.n?"포트거스 D. 에이스와의 만남":bonded(ctx.n)?"에이스와의 재회":met?"다시 마주친 에이스":"화권 에이스와의 만남",body:again?"출항 준비를 마친 에이스가 당신을 발견하고 잠시 더 이야기를 나누자고 합니다.":saved()?"정상전쟁에서 살아남은 에이스가 항구에서 당신을 발견하고 손을 흔듭니다.":early()?(met?"스페이드 해적단의 선장 에이스가 항구에서 낯익은 얼굴을 알아보고 손을 흔듭니다.":"스페이드 해적단의 젊은 선장 에이스가 항구에서 당신에게 인사를 건넵니다."):met?"항구에서 주근깨가 있는 모자를 쓴 해적이 당신을 알아보고 손을 흔듭니다. 흰수염 해적단의 에이스입니다.":"항구에서 주근깨가 있는 모자를 쓴 해적이 당신에게 말을 겁니다. 흰수염 해적단의 화권 에이스입니다.",callbackValid:()=>!consumed&&p===P&&P.age===turn&&P.place.name===loc&&present({p:P,n:npc()})&&visitsThisAge(npc())===visits&&mayMeet(npc(),ctx.restore),choices:[choice("인사하고 각자의 항해를 이어간다","가벼운 만남",()=>{consumed=true;log("에이스와 인사를 나눔");})]};}
});
})();
