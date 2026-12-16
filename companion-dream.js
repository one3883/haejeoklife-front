/* 다른 누군가의 꿈 — 일반 인생 모드의 밀짚모자 해적단 동료 루트. */
(function(root,factory){const value=factory();if(typeof module!=="undefined"&&module.exports)module.exports=value;else root.CompanionDream=value;})(globalThis,function(){
"use strict";
const ID="someone_else",CREW="밀짚모자 해적단",MAX=8;
const state=P=>P?.flags?.companionDream||null;
const member=P=>!!(state(P)?.joined&&P.status==="해적"&&P.crew===CREW&&!P.flags.ownCrew);
const active=P=>!P?.story&&!P?.flags?.storyMode&&P?.dream?.id===ID&&P.dream.status==="진행";
const living=P=>!!P&&P.alive!==false&&P.health>0&&P.age>=16&&!P.flags?.pendingDeath&&!P.flags?.impelDown&&!P.flags?.luffyDead&&!P.flags?.tokiFuture&&!P.flags?.storyFinale?.completed&&!/노예|수감/.test(P.job||"")&&!["천룡인","천룡인 소유 노예","사이퍼 폴","해군","혁명군"].includes(P.status)&&P.fruit!=="고무고무 열매"&&!(P.extraFruits||[]).includes("고무고무 열매")&&!(P.abilities||[]).some(a=>String(a).startsWith("고무고무 열매"))&&!(P.npcs||[]).some(n=>n.alive===false&&(n.canonId==="luffy"||n.name==="몽키 D. 루피"));
const news=(P,id)=>P.canonSeen?.[id]!==undefined;
const readyWorld=P=>news(P,"luffy_departure")&&(!news(P,"sabaody")||news(P,"return"));
const eligible=P=>!P?.story&&!P?.flags?.storyMode&&!P?.flags?.tokiFuture&&!P?.flags?.storyFinale?.completed&&!P?.flags?.luffyDead&&P?.fruit!=="고무고무 열매";
const port=P=>news(P,"egghead")?"엘바프":news(P,"wano")?"에그헤드":news(P,"totland")?"꽃의 도읍":news(P,"dressrosa")?"조우":news(P,"return")?"샤본디 제도":news(P,"enies")?"워터 세븐":news(P,"crocodile")?"모크 타운":"로그타운";
const ship=P=>news(P,"enies")||news(P,"return")?"사우전드 써니호":"고잉 메리호";
const separated=P=>member(P)&&news(P,"sabaody")&&!news(P,"return");
const trainingPlaces=["쿠라이가나 섬","웨더리아","보인 열도","루스카이나","토리노 왕국"];
// Representative stops before the next world-news milestone; never fabricate a completed news event.
const legs={
 loguetown:["로그타운","리버스 마운틴","위스키 피크","리틀 가든","드럼섬","알바나"],
 mock:["모크 타운","엔젤 아일랜드","워터 세븐"],
 water:["워터 세븐","스릴러 바크","샤본디 제도"],
 return:["샤본디 제도","어인섬","펑크 해저드","드레스로자 왕도"],
 zou:["조우","홀케이크 아일랜드"],
 wano:["꽃의 도읍","쿠리"],
 egg:["에그헤드"],
 elbaf:["엘바프"]
};
const phase=P=>news(P,"egghead")?"elbaf":news(P,"wano")?"egg":news(P,"totland")?"wano":news(P,"dressrosa")?"zou":news(P,"return")?"return":news(P,"enies")?"water":news(P,"crocodile")?"mock":"loguetown";
const crewDefs=[
 ["luffy","몽키 D. 루피","선장 · 격투",19,100,null],["zoro","롤로노아 조로","검사",21,92,null],["nami","나미","항해사",20,54,null],["usopp","우솝","저격수",19,52,null],["sanji","상디","요리사 · 격투",21,90,null],["chopper","토니토니 쵸파","의사",17,58,"crocodile"],["robin","니코 로빈","고고학자",30,73,"crocodile"],["franky","프랑키","조선공",36,72,"enies"],["brook","브룩","음악가 · 검사",90,70,"sabaody"],["jinbe","징베","조타수 · 무투",46,88,"wano"]
];
function roster(P){
 if(!member(P))return [];
 const apart=separated(P);
 return crewDefs.filter(([id,name,job,age,power,gate])=>(!gate||news(P,gate)||id==="chopper"&&["드럼섬","알바나"].includes(P.place?.name)||id==="brook"&&P.place?.name==="스릴러 바크")&&!P.flags?.[id+"Dead"]&&!(P.npcs||[]).some(n=>n.alive===false&&(n.canonId===id||n.dialogueProfile===id||n.name===name))).map(([id,name,job,age,power])=>({id:"strawhat_crew_"+id,canonId:id,canonCrewFixed:true,name,job,role:"동료",aff:"해적",partyName:CREW,age:age-(news(P,"return")?0:2),power,rel:state(P)?.trust||25,alive:true,mapFollow:!apart,storyAway:apart,home:apart?null:P.place?.name}));
}
const supportReady=P=>member(P)&&living(P)&&!separated(P);
function sceneAllowed(P,key){
 if(!member(P))return true;
 return !/^(?:darkdark_|nidhogg_|battle_nidhogg_|sroute_|pika_mission$|fruit_crew$|childhood_luffy_reunion$|sanji_meet$|직업을 바꿀 기회$|fan_letter(?:_|$)|ship_offer$|ship_upgrade_|ship_job_|voyage$|island_move_offer$|job_(?:formcrew|recruit|raid|treasure|crewwar|alliance|occupy|yonko)$|occupy_ret$|alliance_betray$|island_opportunity_raid$|warlord_offer$|warlord_law_battle$|sword_zoro_|blade_zoro$|expo_(?:invite|meet|act)$|revo_recruit$|world_control_|child_adult_crew_|companion_offer_|hz_|arrive_|isle_)/.test(String(key));
}
function isCrewFoe(P,foe){
 if(!member(P))return false;
 const text=String(foe||"").trim().replace(/^밀짚모자 해적단의 /,"").replace(/^삼도류 검사 |^['‘]검은다리['’] /,"");
 return /^(?:루피|몽키 D\.? 루피|밀짚모자 루피|사황 루피|루피와 밀짚모자 해적단|밀짚모자 해적단|조로|롤로노아 조로|로로노아 조로|나미|우솝|상디|빈스모크 상디|쵸파|토니토니 쵸파|로빈|니코 로빈|프랑키|브룩|징베)$/.test(text);
}
const done=P=>state(P)?.completed===true;
const progress=P=>done(P)?1:Math.min(.95,Math.max(0,Number(state(P)?.step)||0)/MAX);
const names=["루피와 동료가 되기","일당에서 맡을 역할 정하기","동료와 함께 첫 임무 성공","조우의 로드 포네그리프 단서","토트랜드의 로드 포네그리프 단서","와노쿠니의 로드 포네그리프 단서","마지막 로드 포네그리프 확보 (IF)","라프텔을 향한 최후의 항해 (IF)"];
const gates={3:"dressrosa",4:"totland",5:"wano",6:"egghead",7:"egghead"};
const newsNames={dressrosa:"드레스로자",totland:"토트랜드",wano:"와노쿠니",egghead:"에그헤드"};
const requirement=P=>Math.max(P.combat||0,P.knowledge||0);
function guidance(P){
 const s=state(P),step=Number(s?.step)||0,missing=[];
 if(!living(P))missing.push("자유로운 신분·생존한 루피·원래 시대");
 if(P.worldMap?.voyage)missing.push("현재 항해를 마치기");
 if(separated(P))missing.push("흩어진 일당의 수련 및 샤본디 재집결");
 if(!readyWorld(P))missing.push(news(P,"luffy_departure")?"밀짚모자 해적단의 귀환 소식":"밀짚모자 루피의 출항 소식");
 if(!member(P)){if(P.flags.ownCrew||P.flags.emperor||P.flags.warlord||P.flags.yonkoUnder)missing.push("독립 선장·사황·칠무해·사황 산하 신분 정리");missing.push("밀짚모자 해적단 직접 가입");return {missing,next:"루피와 만날 수 있는 "+port(P)+"에서 동료가 되세요. 전용 합류 사건에서 항해할 수 있습니다."};}
 if(P.age<(s.nextAge||0))missing.push("다음 사건까지 "+(s.nextAge-P.age)+"년");
 if(gates[step]&&!news(P,gates[step]))missing.push(newsNames[gates[step]]+" 세계의 소식");
 if(step===6&&requirement(P)<55)missing.push("전투력 또는 지식 55 이상");
 if(step===7){if(s.trust<65)missing.push("선장의 신뢰 "+s.trust+"/65");if(requirement(P)<70)missing.push("전투력 또는 지식 70 이상");}
 return {missing,next:(names[step]||"꿈 달성")+" · 선장의 신뢰 "+s.trust+"/100 · 항로 단서 "+(s.stones?.length||0)+"/4"};
}
const clip=n=>Math.max(0,Math.min(100,n));
function createAdapter(A){
 const P=()=>A.player();
 const canJoin=p=>living(p)&&active(p)&&readyWorld(p)&&!done(p)&&!member(p)&&!p.flags.ownCrew&&!p.flags.emperor&&!p.flags.warlord&&!p.flags.yonkoUnder&&p.rankTitle!=="선장"&&!p.worldMap?.voyage&&!A.blockedTravel?.()&&p.age>=(state(p)?.nextAge||0);
 const canStep=(p,step)=>living(p)&&active(p)&&member(p)&&readyWorld(p)&&!done(p)&&state(p).step===step&&p.age>=(state(p).nextAge||0)&&!p.worldMap?.voyage&&(!gates[step]||news(p,gates[step]));
 const guarded=(valid,fn)=>()=>{const p=P();if(valid(p))return fn(p);};
 const delay=p=>{const s=p.flags.companionDream||(p.flags.companionDream={step:0,trust:0,stones:[]});s.nextAge=p.age+1;};
 const reward=(p,trust,combat=0,knowledge=0)=>{const s=state(p);s.trust=clip(s.trust+trust);p.combat=clip((p.combat||0)+combat);p.knowledge=clip((p.knowledge||0)+knowledge);p.happiness=clip((p.happiness||0)+3);};
 const advance=(p,step,trust,stone)=>{const s=state(p);if(s.step!==step)return false;if(stone&&!s.stones.includes(stone))s.stones.push(stone);reward(p,trust);s.step=step+1;s.nextAge=p.age+1;A.log(names[step]+" 완료");if(s.trust>=65){p.rankTitle="간부";p.rankLevel=Math.max(p.rankLevel||0,Math.min(3,A.captainRank()-1));}return true;};
 const choice=(title,desc,run)=>({title,desc,run});
 function joinScene(p){
  const dest=port(p);
  const valid=q=>canJoin(q)&&port(q)===dest;
  if(!valid(p))return null;
  const at=p.place?.name===dest;
  return {key:"companion_dream_join",essential:true,tags:["Be my company","Luffy"],sdId:"luffy",title:"다른 누군가의 꿈 — 밀짚모자를 쓴 선장",body:at?'루피가 당신을 향해 웃습니다. "난 해적왕이 될 거야! 너도 우리 배에 탈래?"':dest+"에 밀짚모자 일당이 머무르고 있다는 소식을 들었습니다. 그들의 꿈을 함께할 기회를 잡을 수 있습니다.",callbackValid:()=>valid(P()),choices:[
    choice(at?"루피의 동료가 된다":dest+"로 가서 루피의 동료가 된다","현재 소속에서 떠나 밀짚모자 해적단의 선원이 된다. 개인 선장으로 승진하지 않는다.",guarded(valid,q=>{
      if(q.place?.name!==dest&&!A.arrive(dest))return;
      if(!A.join(ship(q)))return;
      const s=q.flags.companionDream||{step:0,trust:0,stones:[]};q.flags.companionDream=s;s.joined=true;s.step=Math.max(1,s.step||0);s.trust=Math.max(25,s.trust||0);s.stones=Array.isArray(s.stones)?s.stones:[];s.nextAge=q.age+1;
      s.routePort=dest;s.routePhase=phase(q);s.nextTravelAge=q.age+1;s.separated=false;A.ensureShip?.(ship(q));q.flags.knewLuffy=true;q.flags.childhoodLuffyReunited=true;q.flags.strawHat="friend";A.log("몽키 D. 루피의 동료가 됨 — 밀짚모자 해적단");A.achievement("밀짚모자 해적단의 동료");
    })),
    choice("이번에는 떠나지 않는다","1년 후 다시 기회를 찾는다.",guarded(valid,delay))
  ]};
 }
 // Move only on confirmed news; individual training lasts until the reunion.
 function syncWorld({annual=false}={}){
  const p=P();if(!member(p)||!living(p)||done(p))return false;
  const s=state(p);
  if(separated(p)){
   if(!s.separated){
    const available=trainingPlaces.filter(n=>A.hasPlace?.(n));const dest=available.length?available[Math.abs(Math.floor(p.age))%available.length]:"루스카이나";
    if(!A.arrive(dest))return false;
    A.suspendShip?.();s.separated=true;s.trainingTurns=0;s.trainingLastAge=-1;s.routePort=dest;
    A.log("쿠마에 의해 일당과 흩어짐 — "+dest+"에서 재집결을 준비한다");
   }
   A.suspendShip?.();return true;
  }
  const era=phase(p),route=legs[era],oldPhase=s.routePhase;
  let dest=s.routePort;
  if(s.separated||oldPhase!==era||!route.includes(dest)){
   dest=port(p);
   if(p.place?.name!==dest&&!A.arrive(dest))return false;
   if(s.separated){A.log("샤본디 재집결 — 밀짚모자 일당과 다시 합류");s.separated=false;}
   else if(s.routePort!==dest)A.log("밀짚모자 일당과 "+dest+"로 항해함");
   s.routePort=dest;s.routePhase=era;s.nextTravelAge=p.age+1;
  }else if(annual&&p.age>=(s.nextTravelAge??p.age+1)){
   const next=route.slice(route.indexOf(dest)+1).find(n=>!A.hasPlace||A.hasPlace(n));
   if(next&&A.arrive(next)){s.routePort=next;dest=next;s.nextTravelAge=p.age+1;A.log("밀짚모자 일당과 "+next+"에 기항함");}
  }
  A.ensureShip?.(ship(p));
  return true;
 }
 function training(){
  const p=P(),s=state(p),valid=q=>living(q)&&separated(q)&&state(q)?.separated&&state(q).trainingLastAge!==q.age&&(state(q).trainingTurns||0)<2;
  if(!s||!valid(p))return null;
  const train=(q,c,k)=>{const x=state(q);x.trainingLastAge=q.age;x.trainingTurns=(x.trainingTurns||0)+1;reward(q,0,c,k);A.log("일당의 재집결을 기다리며 수련함 ("+x.trainingTurns+"/2)");};
  return {key:"companion_dream_training",essential:true,title:"흩어진 일당 — 재집결을 위한 수련",body:"쿠마에 의해 동료들과 떨어졌다. 루피가 남긴 약속을 믿고 다시 만날 날까지 자신을 단련한다.",callbackValid:()=>valid(P()),choices:[
    choice("전투 기술을 단련한다","전투력 +6",guarded(valid,q=>train(q,6,0))),
    choice("항해와 생존 지식을 익힌다","지식 +6",guarded(valid,q=>train(q,0,6)))]};
 }
 function scene(){
  const p=P();if(member(p)&&separated(p))return training();
  if(!active(p)||!living(p)||done(p))return null;
  if(!member(p))return joinScene(p);
  const s=state(p),step=s.step,valid=q=>canStep(q,step);
  if(!valid(p))return null;
  const make=(title,body,id,choices)=>({key:"companion_dream_"+step,essential:true,tags:[id],sdId:id,title,body:body+"\n\n선장의 신뢰 "+s.trust+"/100 · 로드 포네그리프 "+s.stones.length+"/4",choices,callbackValid:()=>valid(P())});
  const later=choice("다음 기회까지 수련한다","올해 임무는 미룬다.",guarded(valid,q=>{reward(q,0,2,2);delay(q);}));
  const task=(title,desc,fn)=>choice(title,desc,guarded(valid,fn));
  if(step===1)return make("써 내려가는 나만의 역할","루피는 무엇을 잘하든 상관없다며, 배 위에서 당신이 하고 싶은 일을 맡으라고 합니다.","luffy",[
    ...[["전투원","조로와 대련한다",4,0],["항해 보조","나미와 항로를 살핀다",0,4],["보급 담당","상디와 식량을 관리한다",1,3]].map(([role,title,c,k])=>task(title,"역할: "+role+" · 성장 및 신뢰 증가",q=>{state(q).role=role;reward(q,0,c,k);advance(q,step,10);})),later]);
  if(step===2)return make("동료를 지키는 첫 임무","항해 중 다른 해적선이 일당을 습격합니다. 루피가 적의 선장을 상대하는 동안 당신도 자신의 역할을 다해야 합니다.","zoro",[
    task("적의 선원을 막아 동료를 지킨다","승리 시 신뢰 증가 · 패배 시 부상, 재도전 가능",q=>{const won=A.battle("밀짚모자 해적단을 습격한 해적",.18);if(won){advance(q,step,12);A.standing(3);}else delay(q);}),
    task("나미와 함께 퇴로를 확보한다","지식 35 이상이면 임무 성공",q=>{if(q.knowledge>=35){advance(q,step,10);reward(q,0,0,2);}else{reward(q,0,0,3);delay(q);}}),later]);
  if(step>=3&&step<=5){
    const info={3:["조우에서 이어받은 약속","밍크족이 지켜 온 붉은 돌의 탁본을 로빈과 함께 보존하고 일당의 항로를 확인합니다.","robin","zou"],4:["토트랜드에서 얻은 단서","브룩과 동료들이 확보한 탁본을 정리하고 빅맘의 추격을 피할 항로를 검토합니다.","brook","totland"],5:["와노쿠니의 붉은 돌","와노쿠니에서 얻은 탁본의 단서를 로빈과 함께 대조합니다. 새로운 항해를 준비할 시간입니다.","robin","wano"]}[step];
    return make(info[0],info[1],info[2],[task("탁본을 지키고 다음 항해를 준비한다","로드 포네그리프 단서 +1 · 지식과 신뢰 증가",q=>{reward(q,0,1,3);advance(q,step,8,info[3]);}),later]);
  }
  if(step===6){
    if(requirement(p)<55)return make("마지막 단서를 향한 준비","아직 마지막 단서를 쫓기에는 준비가 부족합니다. 전투력 또는 지식 55가 필요합니다.","robin",[later,task("로빈과 단서를 연구한다","지식 +5",q=>{reward(q,0,0,5);delay(q);})]);
    return make("IF — 마지막 로드 포네그리프","마지막 붉은 돌의 행방을 둘러싸고 경쟁 해적들이 나타났습니다. 이 이후의 전개는 게임의 IF 이야기입니다.","robin",[
      task("일당과 함께 마지막 단서를 확보한다","승리해야 네 번째 단서 확보",q=>{if(A.battle("마지막 로드 포네그리프를 노리는 해적 연합",-.15)){advance(q,step,10,"last");A.standing(5);}else delay(q);}),later]);
  }
  if(step===7){
    if(requirement(p)<70||s.trust<65||s.stones.length!==4)return make("꿈을 앞둔 마지막 준비","라프텔에 함께 가려면 전투력 또는 지식 70, 신뢰 65, 네 개의 항로 단서가 필요합니다.","luffy",[
      task("동료와 함께 준비한다","전투력 +3 · 지식 +3 · 신뢰 +5",q=>{reward(q,5,3,3);delay(q);}),later]);
    return make("IF — 선장의 꿈을 이루는 날","나미가 마지막 섬으로 향하는 항로를 그려 냈습니다. 원피스를 노리는 마지막 경쟁 세력이 써니호 앞을 막아섭니다. 루피와 함께 이 위기를 돌파하세요.","luffy",[
      task("루피와 함께 마지막 항로를 돌파한다","최후의 전투 승리 시 라프텔 도달 · 루피의 꿈 달성",q=>{if(!A.battle("라프텔을 노리는 해적 연합",-.28)){delay(q);return;}if(!A.arrive("라프텔")){delay(q);return;}if(advance(q,step,15)){state(q).completed=true;A.achievement("해적왕의 동료");A.news("IF — 몽키 D. 루피가 해적왕이 되었다. "+q.name+"은(는) 그의 동료로 라프텔에 도달했다.");}}),later]);
  }
  return null;
 }
 function daily(){
  const p=P(),s=state(p);
  const valid=q=>living(q)&&member(q)&&readyWorld(q)&&!q.worldMap?.voyage&&q.age>=(state(q).lastDutyAge??-99)+3;
  if(!s||!valid(p))return null;
  const finish=(q,trust,c,k)=>{state(q).lastDutyAge=q.age;reward(q,trust,c,k);};
  return {key:"companion_dream_daily",title:ship(p)+"에서 보내는 하루",body:"일당의 평범한 항해가 이어집니다. 특별한 사건이 없더라도 동료들과 함께 시간을 보낼 수 있습니다.",tags:["Luffy"],sdId:"luffy",callbackValid:()=>valid(P()),choices:[
   choice("조로와 함께 수련한다","전투력 +3 · 신뢰 +2",guarded(valid,q=>finish(q,2,3,0))),
   choice(news(p,"crocodile")?"나미와 로빈의 항해 기록을 정리한다":"나미와 해도를 정리한다","지식 +3 · 신뢰 +2",guarded(valid,q=>finish(q,2,0,3))),
   choice("상디가 준비한 식사와 함께 쉰다","건강 +6 · 신뢰 +2",guarded(valid,q=>{q.health=clip(q.health+6);finish(q,2,0,0);})),
   choice("우솝과 장비를 손본다","지식 +2 · 전투력 +1 · 신뢰 +2",guarded(valid,q=>finish(q,2,1,2))),
   choice("루피와 갑판에서 모험 이야기를 나눈다","행복 증가 · 신뢰 +3",guarded(valid,q=>finish(q,3,0,0))),
   ...(news(p,"enies")?[choice("프랑키와 써니호를 점검한다","지식 +3 · 신뢰 +2",guarded(valid,q=>finish(q,2,0,3)))]:[]),
   {...choice("일당과 작별하고 내 길을 걷는다","해적단에서 탈퇴한다. 미완료 목표는 다시 가입하기 전까지 중단된다.",guarded(valid,q=>{state(q).lastDutyAge=q.age;A.leave?.();delay(q);A.log("밀짚모자 해적단에서 떠남");})),_routePriority:true}
  ]};
 }
 return {scene,daily,syncWorld,training,restore:key=>{const x=key==="companion_dream_daily"?daily():key==="companion_dream_training"?training():scene();return x?.key===key?x:null;}};
}
return Object.freeze({ID,CREW,eligible,active,member,done,progress,guidance,ship,separated,roster,supportReady,isCrewFoe,sceneAllowed,createAdapter});
});
