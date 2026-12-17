/* 밀짚모자 해적단 — 다른 누군가의 꿈 전용 프로필. */
(function(root,factory){if(typeof module!=="undefined"&&module.exports)module.exports=factory(require("./companion-dream-core.js"));else root.CompanionDreamStrawhat=factory(root.CompanionDreamCore);})(globalThis,function(Core){
"use strict";
return Core.define("strawhat",({state,news,clip,member,done,living,separated})=>{
const CREW="밀짚모자 해적단";
const readyWorld=P=>news(P,"luffy_departure")&&(!news(P,"sabaody")||news(P,"return"));
const port=P=>news(P,"egghead")?"엘바프":news(P,"wano")?"에그헤드":news(P,"totland")?"꽃의 도읍":news(P,"dressrosa")?"조우":news(P,"return")?"샤본디 제도":news(P,"enies")?"워터 세븐":news(P,"crocodile")?"모크 타운":"로그타운";
const ship=P=>news(P,"enies")||news(P,"return")?"사우전드 써니호":"고잉 메리호";
const separation=P=>news(P,"sabaody")&&!news(P,"return");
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

function isCrewFoe(P,foe){
 const text=String(foe||"").trim().replace(/^밀짚모자 해적단의 /,"").replace(/^삼도류 검사 |^['‘]검은다리['’] /,"");
 return /^(?:루피|몽키 D\.? 루피|밀짚모자 루피|사황 루피|루피와 밀짚모자 해적단|밀짚모자 해적단|조로|롤로노아 조로|로로노아 조로|나미|우솝|상디|빈스모크 상디|쵸파|토니토니 쵸파|로빈|니코 로빈|프랑키|브룩|징베)$/.test(text);
}

const names=["루피와 동료가 되기","일당에서 맡을 역할 정하기","동료와 함께 첫 임무 성공","조우의 로드 포네그리프 단서","토트랜드의 로드 포네그리프 단서","와노쿠니의 로드 포네그리프 단서","마지막 로드 포네그리프 확보 (IF)","라프텔을 향한 최후의 항해 (IF)"];
const gates={3:"dressrosa",4:"totland",5:"wano",6:"egghead",7:"egghead"};
const newsNames={dressrosa:"드레스로자",totland:"토트랜드",wano:"와노쿠니",egghead:"에그헤드"};
const requirement=P=>Math.max(P.combat||0,P.knowledge||0);
function stepMissing(P,s,step){
 const missing=[];
 if(step===6&&requirement(P)<55)missing.push("전투력 또는 지식 55 이상");
 if(step===7){if(s.trust<65)missing.push("선장의 신뢰 "+s.trust+"/65");if(requirement(P)<70)missing.push("전투력 또는 지식 70 이상");if((s.stones||[]).length!==4)missing.push("로드 포네그리프 "+(s.stones||[]).length+"/4");}
 return missing;
}
const captainAlive=P=>!P.flags?.luffyDead&&!(P.npcs||[]).some(n=>n.alive===false&&(n.canonId==="luffy"||n.name==="몽키 D. 루피"));
const rubber=P=>P.fruit==="고무고무 열매"||(P.extraFruits||[]).includes("고무고무 열매")||(P.abilities||[]).some(a=>String(a).startsWith("고무고무 열매"));
const livingIssues=P=>[
 ...(!captainAlive(P)?["루피 생존 (사망했다면 진행 불가)"]:[]),
 ...(rubber(P)?["고무고무 열매 능력 미보유"]:[])
];
return {
 crew:CREW,ending:"해적왕의 동료",totalSteps:8,
 living:P=>livingIssues(P).length===0,livingIssues,
 eligible:P=>!P.flags?.luffyDead&&P.fruit!=="고무고무 열매",
 readyWorld,port,ship,separated:separation,trainingPlaces,trainingFallback:"루스카이나",phase,legs,crewDefs,
 ageOffset:P=>news(P,"return")?0:2,
 rosterGate:(P,id)=>id==="chopper"&&["드럼섬","알바나"].includes(P.place?.name)||id==="brook"&&P.place?.name==="스릴러 바크",
 blockedScenes:/^(?:childhood_luffy_reunion$|sanji_meet$|fan_letter(?:_|$)|sword_zoro_|blade_zoro$)/,
 isCrewFoe,names,gates,newsNames,stepMissing,
 warnings:["고무고무 열매 능력을 얻지 말고 루피를 죽이지 마세요."],
 requirements:["루피 출항 이후 합류 가능. 샤본디에서 일당이 흩어지면 재집결을 기다립니다.","마지막 단서: 전투력 또는 지식 55 이상. 최종 항해: 전투력 또는 지식 70 이상 · 신뢰 65 이상 · 로드 포네그리프 4개 · 최종 전투 승리."],
 selectionHint:"고무고무 열매 금지 · 최종 전투력 또는 지식 70 이상 / 신뢰 65 이상 / 탁본 4개",
 livingHint:"자유로운 신분·생존한 루피·원래 시대",separationHint:"흩어진 일당의 수련 및 샤본디 재집결",
 worldHint:P=>news(P,"luffy_departure")?"밀짚모자 해적단의 귀환 소식":"밀짚모자 루피의 출항 소식",
 joinHint:P=>"루피와 만날 수 있는 "+port(P)+"에서 동료가 되세요. 전용 합류 사건에서 항해할 수 있습니다.",
 guidanceStatus:s=>"선장의 신뢰 "+s.trust+"/100 · 항로 단서 "+(s.stones?.length||0)+"/4",
 joinScene:(p,dest,at)=>({tags:["Be my company","Luffy"],sdId:"luffy",title:"다른 누군가의 꿈 — 밀짚모자를 쓴 선장",body:at?'루피가 당신을 향해 웃습니다. "난 해적왕이 될 거야! 너도 우리 배에 탈래?"':dest+"에 밀짚모자 일당이 머무르고 있다는 소식을 들었습니다. 그들의 꿈을 함께할 기회를 잡을 수 있습니다.",accept:at?"루피의 동료가 된다":dest+"로 가서 루피의 동료가 된다",log:"몽키 D. 루피의 동료가 됨 — 밀짚모자 해적단"}),
 onJoin:q=>{q.flags.knewLuffy=true;q.flags.childhoodLuffyReunited=true;q.flags.strawHat="friend";},
 separationLog:dest=>"쿠마에 의해 일당과 흩어짐 — "+dest+"에서 재집결을 준비한다",
 reunionLog:"샤본디 재집결 — 밀짚모자 일당과 다시 합류",
 travelLog:(dest,stop)=>"밀짚모자 일당과 "+dest+(stop?"에 기항함":"로 항해함"),
 trainingScene:{title:"흩어진 일당 — 재집결을 위한 수련",body:"쿠마에 의해 동료들과 떨어졌다. 루피가 남긴 약속을 믿고 다시 만날 날까지 자신을 단련한다."},
 statusText:s=>"선장의 신뢰 "+s.trust+"/100 · 로드 포네그리프 "+s.stones.length+"/4",
 stepScene({p,s,step,make,later,task,reward,advance,delay,complete,A}){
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
      task("루피와 함께 마지막 항로를 돌파한다","최후의 전투 승리 시 라프텔 도달 · 루피의 꿈 달성",q=>{if(!A.battle("라프텔을 노리는 해적 연합",-.28)){delay(q);return;}if(!A.arrive("라프텔")){delay(q);return;}if(advance(q,step,15)){complete(q);A.news("IF — 몽키 D. 루피가 해적왕이 되었다. "+q.name+"은(는) 그의 동료로 라프텔에 도달했다.");}}),later]);
  }
  return null;
 },
 dailyScene:p=>({title:ship(p)+"에서 보내는 하루",body:"일당의 평범한 항해가 이어집니다. 특별한 사건이 없더라도 동료들과 함께 시간을 보낼 수 있습니다.",tags:["Luffy"],sdId:"luffy"}),
 duties:({p,finish,choice,guarded,valid})=>[
choice("조로와 함께 수련한다","전투력 +3 · 신뢰 +2",guarded(valid,q=>finish(q,2,3,0))),
   choice(news(p,"crocodile")?"나미와 로빈의 항해 기록을 정리한다":"나미와 해도를 정리한다","지식 +3 · 신뢰 +2",guarded(valid,q=>finish(q,2,0,3))),
   choice("상디가 준비한 식사와 함께 쉰다","건강 +6 · 신뢰 +2",guarded(valid,q=>{q.health=clip(q.health+6);finish(q,2,0,0);})),
   choice("우솝과 장비를 손본다","지식 +2 · 전투력 +1 · 신뢰 +2",guarded(valid,q=>finish(q,2,1,2))),
   choice("루피와 갑판에서 모험 이야기를 나눈다","행복 증가 · 신뢰 +3",guarded(valid,q=>finish(q,3,0,0))),
   ...(news(p,"enies")?[choice("프랑키와 써니호를 점검한다","지식 +3 · 신뢰 +2",guarded(valid,q=>finish(q,2,0,3)))]:[])
 ]
};
},{legacy:true});
});
