/* 나미 미연시 — 뉴스 시대별 항로, 신뢰 중심의 관계, 공용 대화/가족 엔진. */
(()=>{
"use strict";
const name="나미",meeting="dialogue_nami_meeting",trainingIsland="웨더리아";
const news=id=>canonNewsApplied(id);
const age=()=>Math.max(0,canonYear()-1504);
const npc=()=>(p.npcs||[]).find(n=>n.dialogueProfile==="nami"||n.canonId==="nami"||n.name===name&&n.dialogueCanonical);
const alive=()=>!p.flags?.namiDead&&npc()?.alive!==false;
const training=()=>news("sabaody")&&!news("return");
function canonRoutePlaces(){
 if(!alive()||age()<18)return [];
 // Before Arlong's defeat, Nami can be found in her hometown only.
 if(!news("crocodile"))return ["코코야시 마을"];
 if(training())return [trainingIsland];
 if(news("egghead"))return ["엘바프","엘바프 항구"];
 if(news("wano"))return ["에그헤드","꽃의 도읍","쿠리"];
 if(news("totland"))return ["꽃의 도읍","쿠리"];
 if(news("dressrosa"))return ["조우","홀케이크 아일랜드"];
 if(news("return"))return ["샤본디 제도","어인섬","펑크 해저드","드레스로자 왕도","그린 비트"];
 if(news("enies"))return ["워터 세븐","샤본디 제도"];
 return ["코코야시 마을","로그타운","나노하나","알바나","모크 타운","워터 세븐"];
}
function routePlaces(){const ports=canonRoutePlaces(),n=npc();if(ports.length&&n?.alive&&n.role==="배우자"&&p.spouseId===n.id&&n.dialogue?.namiHome)ports.push(n.dialogue.namiHome);return [...new Set(ports)];}
const free=P=>!!P&&!P.story&&P.age>=18&&age()>=18&&P.health>0&&P.status!=="천룡인"&&!/노예|수감/.test(P.job||"")&&!P.flags?.impelDown&&!P.flags?.pendingDeath&&!P.flags?.storyFinale?.completed;
const bonded=(n,P=p)=>!!n?.alive&&(n.role==="연인"&&P.saga?.loverId===n.id||n.role==="배우자"&&P.spouseId===n.id);
const present=({p:P,n})=>free(P)&&alive()&&n?.alive!==false&&(window.CompanionDream?.member(P)?!window.CompanionDream.separated(P):routePlaces().includes(P.place?.name));
const eligible=({p:P,n})=>present({p:P,n})&&age()>=18&&(!n||!isBloodRelative(n)&&(!n.spouse||n.spouse===P.name));
const namiJob=()=>window.CompanionDream?.member(p)||news("crocodile")?"밀짚모자 해적단 항해사":"아론 일당의 측량사";
const priority=()=>(p.dream?.id==="romance"&&p.dream.status==="진행"||window.SideDream?.on("romance"))&&p.flags.romanceInterest==="nami"||window.FamilyRoute?.priority()==="nami"||bonded(npc());
const tags=({n}={})=>bonded(n)?[n.role==="배우자"?"Nami wife":"Nami relationship","Nami"]:["Nami"];
const lines=(a,b,c)=>({n})=>n.role==="배우자"?c:n.role==="연인"?b:a;
const clamp=v=>Math.max(0,Math.min(100,v));
const gain=(n,r,t)=>{n.rel=clamp((n.rel||0)+r);n.dialogue.trust=clamp((n.dialogue.trust||0)+t);};
const record=(n,t)=>{npcStory(n,t);log(t);};
const choice=(title,desc,run,req)=>({title,desc,run,...(req?{req}:{})});
function encounter({p:P,n}){
 if(!present({p:P,n}))return null;
 const place=P.place.name,turn=P.age,ready=()=>p===P&&P.age===turn&&P.place.name===place&&present({p:P,n});
 const aboard=window.CompanionDream?.supportReady(P);const body=aboard?"갑판에서 해도를 정리하던 나미가 당신에게 잠시 이야기를 나누자고 한다.":place===trainingIsland?"작은 하늘섬에서 나미가 기상 관측 기구를 조작하고 있다. 수련 중인 그녀는 잠시 이야기를 나눌 시간이 있다고 한다.":place==="코코야시 마을"?(news("crocodile")?"귤밭에서 주황색 머리의 여성이 귤을 따고 있다. 아론의 지배에서 벗어난 마을을 찾아온 나미다.":"귤밭 근처에서 주황색 머리의 나미가 낡은 해도를 접고 있다. 아론 일당의 눈을 피해 잠시 고향으로 돌아온 그녀와 이야기를 나눌 기회가 생긴다."):place==="샤본디 제도"?"항해 물품을 사던 나미가 가게 주인과 흥정하고 있다. 거래를 마친 뒤 당신을 돌아본다.":"항구에서 해도를 정리하는 나미를 만났다. 다음 항해를 준비하던 그녀와 잠시 이야기를 나눌 기회가 생긴다.";
 return {key:meeting,title:aboard?"선상에서 나미와 대화":bonded(n)?"나미와의 재회":"나미와의 만남",body,tags:tags({n}),specialPlace:place,minAge:18,essential:true,callbackValid:ready,choices:[choice(aboard?"오늘의 대화를 마친다":"인사를 나누고 헤어진다",aboard?"함께 항해를 이어간다":"각자의 항해를 이어간다",()=>{if(ready())log("나미와 인사를 나눔");})]};
}
function events(ctx){
 const {p:P,n}=ctx,d=n?.dialogue;if(!d?.visits||!present(ctx))return [];
 const turn=P.age,place=P.place.name;
 const warm=(title,desc,mem,r=4,t=6,fx=()=>{})=>choice(title,desc,()=>{gain(n,r,t);P.happiness=clamp(P.happiness+2);fx();record(n,mem);});
 const E=(id,title,body,options,condition=()=>true,cd=Infinity)=>{
  const ready=()=>p===P&&P.age===turn&&P.place.name===place&&!(n.role==="배우자"&&P.spouseId===n.id&&["shopping","sunset"].includes(id))&&present(ctx)&&condition()&&P.age-(d.namiEvents?.[id]??-Infinity)>=cd&&P.age-(d.namiLastEvent??-Infinity)>=2;
  if(!ready())return null;
  return {key:"dialogue_nami_"+id,title,body,tags:tags({n}),specialPlace:place,minAge:18,essential:true,callbackValid:ready,choices:options.map(c=>({...c,run:()=>{if(!ready()||(c.req?.money||0)>P.money)return;(d.namiEvents||={})[id]=P.age;d.namiLastEvent=P.age;c.run();}}))};
 };
 const couple=()=>bonded(n,P),married=()=>couple()&&n.role==="배우자";
 return [
 E("map_deal","수상한 보물 지도","나미가 보물 지도라며 종이 한 장을 내밀고 10만 베리를 부른다. 장난스러운 미소를 보니 가격에 거품이 잔뜩 낀 듯하다.",[
 choice("10만 베리를 주고 산다","10만 베리 · 호감도 +4 · 신뢰도 +1",()=>{P.money-=100000;gain(n,4,1);record(n,"나미에게 보물 지도를 구입함");},{money:100000}),
 warm("같이 보물을 찾고 공평하게 나누자고 한다","호감도 · 신뢰도 상승","나미와 공평한 거래를 약속함",5,8),
 warm("지도 가격을 흥정한다","신뢰도 상승","나미와 지도 가격을 흥정함",3,5)],()=>!couple()),
 E("storm","폭풍 속의 항해","갑자기 바람의 방향이 바뀐다. 나미가 돛을 정리하라고 외친다. 당신은 그녀의 판단을 믿고 움직일 수 있다.",[
 ...(married()?[warm("나미에게 폭풍을 피하는 항해법을 배운다","항해술 +4 · 이후 항해 위험 발생률 감소","나미에게 폭풍을 피하는 항해법을 배움",4,9,()=>{sk("항해술",4);P.flags.namiNavigationTraining=true;}),warm("기상 관측을 함께 실습한다","항해술 +3 · 지식 +5 · 이후 항해 위험 발생률 감소","나미와 기상 관측을 실습함",3,6,()=>{sk("항해술",3);P.knowledge=clamp(P.knowledge+5);P.flags.namiNavigationTraining=true;})]:[warm("나미의 지시에 따라 돛을 정리한다","신뢰도 크게 상승","나미의 항해 판단을 믿고 폭풍을 넘김",4,9),warm("함께 바람의 방향을 확인한다","지식 · 신뢰도 상승","나미와 기상 변화를 관찰함",3,6,()=>P.knowledge=clamp(P.knowledge+3))])],()=>true,8),
 E("orange","귤나무에 담긴 추억","나미가 귤 하나를 건네며 벨메일과 노지코, 고향의 이야기를 꺼낸다. 돈만으로는 되찾을 수 없는 소중한 것이 있다고 말한다.",[
 warm("말없이 이야기를 들어 준다","신뢰도 크게 상승","나미의 고향과 가족 이야기를 들어 줌",5,10),
 warm("소중한 사람을 함께 기억하자고 한다","호감도 · 신뢰도 상승","나미와 벨메일을 추억함",7,7)],()=>d.trust>=58),
 E("world_map","세상의 지도를 그리는 꿈","나미가 아직 비어 있는 해도의 가장자리를 가리킨다. 언젠가 자기 손으로 전 세계의 지도를 완성하겠다고 말한다.",[
 warm("네 꿈을 끝까지 응원하겠다고 한다","신뢰도 크게 상승","나미의 세계지도 꿈을 응원함",6,10),
 warm("내가 본 바다의 이야기를 들려준다","지식 · 신뢰도 상승","나미와 해도에 항해 기록을 더함",4,7,()=>P.knowledge=clamp(P.knowledge+2))],()=>d.trust>=65),
 E("weather","하늘섬의 기상 수업","웨더리아의 기상학자들이 새로운 기상 도구를 시험한다. 나미는 날씨를 읽는 법을 직접 보여 주겠다고 한다.",[
 warm("기상 관측을 돕는다","지식 +5 · 신뢰도 상승","나미와 웨더리아에서 기상학을 공부함",4,8,()=>P.knowledge=clamp(P.knowledge+5)),
 warm("수련을 응원하고 차를 건넨다","호감도 상승","수련 중인 나미를 응원함",6,4)],()=>training(),6),
 E("shopping","나미와 시장 데이트","나미가 시장을 둘러보자고 한다. 한참 흥정을 하던 그녀가 당신의 손을 잡고 다음 가게로 이끈다.",[
 warm("함께 구경하며 시간을 보낸다","호감도 · 행복 상승","나미와 시장 데이트를 즐김",6,5),
 warm("나미에게 어울리는 물건을 골라 준다","호감도 상승","나미와 서로에게 어울리는 물건을 골라 봄",5,4)],couple,6),
 E("sunset","해 질 무렵의 약속","나미가 해도를 내려놓고 당신 곁에 앉는다. 다음 항해가 끝나면 다시 만나자고 말한다.",[
 warm("손을 잡고 약속한다","호감도 · 신뢰도 상승","나미와 다시 만날 날을 약속함",6,7),
 warm("서로의 꿈을 응원한다","신뢰도 상승","나미와 서로의 모험을 존중함",4,8)],couple,8),
 E("evening","나미와 보내는 부부의 저녁","해도를 접어 둔 나미가 따뜻한 차 두 잔을 챙겨 창가에 앉습니다. “오늘만큼은 계산도 항해도 잠깐 쉬자.”",[warm("나미와 항구 노을을 보며 푹 쉰다","건강 +10 · 행복 +4","나미와 노을을 보며 몸을 회복함",4,4,()=>{P.health=clamp(P.health+10);P.happiness=clamp(P.happiness+2);}),warm("차를 나누며 다음 항로를 정리한다","건강 +6 · 신뢰도 상승","나미와 차를 마시며 심신을 회복함",3,6,()=>{P.health=clamp(P.health+6);})],married,8),
 E("home","함께 돌아갈 곳","나미가 항해 비용과 생활비를 적은 장부 옆에 작은 집 그림을 그린다. 각자의 꿈을 이어가면서 함께 돌아갈 곳을 생각해 보자고 한다.",[
 warm("이 섬에 공동 거처를 정하고 살림을 맡긴다","배우자 거처 등록 · 연간 생활비 15% 절감(최대 100만)", "나미와 공동 거처 및 가계 계획을 정함",5,8,()=>{d.namiFamilyPlan=true;d.namiHome=place;d.namiBudget=true;n.home=place;window.WorldMap?.setFollowing(n,false);}),
 warm("각자의 항해를 이어가며 공동 가계를 관리한다","거처 변경 없이 연간 생활비 15% 절감(최대 100만)","나미와 공동 가계를 관리하기로 함",5,5,()=>{d.namiBudget=true;})],()=>married()&&!d.namiBudget,10)
 ].filter(Boolean);
}
// 전용 사건이 평범한 만남에 밀려 묻히지 않게, 볼 수 있는 해에는 만남 대신 먼저 내보낸다. 난수를 쓰지 않는다.
const newRules=()=>typeof yearTune==="undefined"||yearTune>=15;
function eventScene(ctx){
 const {p:P,n}=ctx,d=n?.dialogue;if(!newRules()||!d?.visits)return null;
 // 곁꿈은 만남이 드물어 사건만 이어지면 고백할 기회가 없다. 만남과 번갈아 낸다.
 if(window.SideDream?.on("romance",P)&&(d.namiLastEvent??-Infinity)>=(d.lastVisitAge??-Infinity))return null;
 const pool=events(ctx),id=s=>s.key.slice("dialogue_nami_".length),seen=d.namiEvents||{};if(!pool.length)return null;
 const mix=s=>{let h=7;for(const c of (P.name||"")+(P.birthYear||"")+id(s))h=(h*31+c.charCodeAt(0))%100003;return h;};
 const weather=pool.find(s=>id(s)==="weather"&&seen.weather===undefined);if(weather)return weather;
 return pool.sort((a,b)=>(seen[id(a)]??-1)-(seen[id(b)]??-1)||mix(a)-mix(b))[0];
}
// 나미가 있는 섬에 닿은 해에 바로 만난다. 특수 섬은 special-islands.js가 도착 장면과 함께 넣는다.
function onArrival(){
 if(!newRules()||!priority()||window.SpecialIslands?.handlesArrival?.()||typeof scenes==="undefined"||!present({p,n:npc()}))return;
 const s=window.NpcDialogue?.encounterFor("nami");
 if(s&&!scenes.slice(sceneIndex+1).some(x=>/^dialogue_nami_/.test(x?.key||"")&&(!x.callbackValid||x.callbackValid())))scenes.splice(sceneIndex+1,0,s);
}
function parallelEncounter(ctx){if(newRules())return null;const pool=events(ctx);return pool.length?pool[Math.floor(Math.random()*pool.length)]:null;}
function restore(key){const n=npc();if(key===meeting)return encounter({p,n});return events({p,n}).find(s=>s.key===key)||null;}
NpcDialogue.register({id:"nami",name,scenes:[meeting],exclusiveRomance:true,age,present,initialTrust: 26,rewardCooldown:1,encounterChance:.25,
 annualInvitation:({n})=>priority()||!!n?.dialogue?.visits,
 relationship:{eligible,allowExistingWithoutDream:true,directMilestones:true,allowEarlyConfession:true,confessLabel:"나미에게 고백한다",proposeLabel:"나미에게 청혼한다",thresholds:()=>({rel:75,trust:82,marryRel:90,marryTrust:90,minYears:2}),
 lines:{reject:"돈으로도 살 수 없는 게 있거든. 아직은 네 마음을 받아들이기 어려워.",accept:"정말 바보 같네. …나도 네가 좋아. 이번에는 이 마음을 숨기지 않을게.",wait:"그렇게 중요한 약속을 서두르지는 말자. 조금만 더 시간을 줘.",marry:"좋아! 대신 내 꿈도 네 꿈도 포기하지 않기야. 함께 돌아올 곳을 만들자.",repair:"솔직하게 말해 줘서 고마워. 우리 다시 이야기해 보자.",jealous:"내 동료들은 나한테 소중한 사람들이야. 날 믿어 줘.",separate:"알겠어. 서로의 길을 응원할게."},
 onMarry:({p:P,n,data})=>{data.travel="stay";delete data.namiBudget;delete data.namiHome;n.home=P.place.name;window.WorldMap?.setFollowing(n,false);},
 onSeparate:({n,data})=>{data.travel="stay";delete data.namiFamilyPlan;delete data.namiBudget;delete data.namiHome;window.WorldMap?.setFollowing(n,false);}},
 npc:()=>({name,canonId:"nami",gender:"여성",race:"인간",role:"지인",personality:"영리한",age:age(),aff:"해적",job:namiJob(),power:news("return")?55:28,rel:22}),
 artTags:tags,opening:lines("무슨 일이야? 항해 준비로 바쁘니까 용건만 말해 줘.","왔네! 오늘은 어디부터 가 볼까?","어서 와. 무사히 돌아왔으니 됐어."),recall:lines("지난번 이야기는 기억하고 있어.","이번에는 좀 더 오래 같이 있자.","오늘은 항해보다 우리 이야기를 먼저 하자."),
 onDialogueUpdate:({p:P,n})=>{if(!n.dialogue?.namiHome||n.role!=="배우자")n.home=P.place.name;n.canonId="nami";n.dialogueCanonical=true;n.age=age();n.scale=1;n.aff="해적";n.job=namiJob();},
 actions:{talk:{rel:4,trust:4,reply:lines("흠, 듣고 보니 꽤 재미있네.","네 이야기는 질리지 않는단 말이야.","오늘 하루는 어땠어?")},
 ask:{options:[{label:"항해술을 배운다",rel:3,trust:5,reply:"바람만 보는 게 아니야. 구름과 파도도 같이 읽어야 해."},{label:"귤밭에 대해 묻는다",when:({data})=>data.trust>=55,rel:4,trust:6,reply:"고향의 귤나무는 정말 소중해. 언젠가 보여 줄게."},{label:"세계지도를 그리는 꿈을 묻는다",rel:4,trust:6,reply:"내 손으로 세상 모든 바다를 지도에 담는 게 꿈이야."}]},
 train:{when:()=>false},
 meal:{label:"함께 차를 마신다",cost:5000,when:({p:P})=>P.money>=5000,rel:4,trust:4,reply:"차 한 잔 정도라면 좋지!"},
 gift:{label:"작은 선물을 건넨다",cost:15000,when:({p:P})=>P.money>=15000,rel:5,trust:1,reply:"고마워! 하지만 너무 무리하지는 마."},
 dream:{when:({n})=>n.rel>=40,rel:4,trust:7,reply:"네가 하고 싶은 일이 뭔지 알고 싶어. 내 꿈만 중요한 건 아니니까."},
 date:{label:"나미와 항구를 산책한다",when:({n})=>bonded(n),rel:5,trust:4,reply:"오늘은 돈 걱정도 잠깐 잊고 같이 걷자."},
 affection:{label:"나미와 애정행각",when:({n})=>bonded(n),options:[{label:"손을 잡는다",rel:3,trust:2,reply:"좋아. 놓치지 마!"},{label:"포옹한다",rel:4,trust:2,reply:"오늘은 조금 더 이렇게 있자."},{label:"입맞춘다",rel:4,trust:2,reply:"…이번만 특별히 허락해 줄게."}]}},
 encounter,pendingScene:eventScene,parallelEncounter
});
window.NamiRoute={onArrival,npc,age,alive,training,routePlaces,present,bonded,restore,spouseNearby:n=>bonded(n)&&n.role==="배우자"&&present({p,n})};
})();
