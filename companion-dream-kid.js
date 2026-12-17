/* 키드 해적단 — 다른 누군가의 꿈 전용 프로필. 원작 이후의 전개는 IF로 구분한다. */
(function(root,factory){if(typeof module!=="undefined"&&module.exports)module.exports=factory(require("./companion-dream-core.js"));else root.CompanionDreamKid=factory(root.CompanionDreamCore);})(globalThis,function(Core){
"use strict";
return Core.define("kid",({state,news,clip})=>{
 const CREW="키드 해적단",SHIP="빅토리아 펑크호";
 const captainAlive=P=>!P.flags?.kidDead&&!(P.npcs||[]).some(n=>n.alive===false&&(n.canonId==="kid"||/^(?:유스타스 (?:캡틴 )?키드|키드)$/.test(n.name||"")));
 const magnet=P=>[P.fruit,...(P.extraFruits||[]),...(P.abilities||[])].some(f=>/^(?:자기자기|자력자력|자석자석) 열매/.test(String(f||"")));
 const livingIssues=P=>[...(!captainAlive(P)?["키드 생존 (사망했다면 진행 불가)"]:[]),...(magnet(P)?["자기자기 열매 능력 미보유"]:[])];
 const readyWorld=P=>news(P,"luffy_departure")&&(!news(P,"egghead")||!!state(P));
 const phase=P=>{
  if(news(P,"egghead")&&state(P)?.step>=7)return state(P).step===7?"zou":"final";
  if(news(P,"egghead")&&state(P)?.step>=6)return "elbaf";
  if(news(P,"wano")||news(P,"totland"))return "wano";
  if(news(P,"return"))return "newworld";
  if(news(P,"sabaody"))return "sabaody";
  return "grandline";
 };
 const legs={grandline:["모크 타운","샤본디 제도"],sabaody:["샤본디 제도","어인섬"],newworld:["어인섬","프로덴스 왕국"],wano:["꽃의 도읍","쿠리"],elbaf:["엘바프 항구"],zou:["조우"],final:["엘바프 항구"]};
 const port=P=>legs[phase(P)][0];
 const crewDefs=[["kid","유스타스 키드","선장 · 자기 능력",23,96,null],["killer","킬러","전투원 · 쌍검",27,86,null],["heat","히트","전투원",null,57,null],["wire","와이어","전투원",null,55,null]];
 // Heat and Wire have no confirmed age in this profile. Use a gameplay adult age, not canon biography.
 crewDefs[2][3]=crewDefs[3][3]=24;
 const names=["키드 해적단 가입","빅토리아 펑크호의 역할","악명 높은 신예의 첫 임무","샤본디의 위기","빅맘의 로드 포네그리프","와노쿠니의 탁본","엘바프에서 살아남기 (IF)","조우의 단서 (IF)","마지막 로드 포네그리프 (IF)","키드를 해적왕으로 만들기 (IF)"];
 const gates={3:"sabaody",4:"return",5:"wano",6:"egghead",7:"egghead",8:"egghead",9:"egghead"};
 const newsNames={sabaody:"샤본디",return:"밀짚모자 해적단의 귀환",wano:"와노쿠니",egghead:"에그헤드"};
 const strength=P=>Math.max(P.combat||0,P.knowledge||0);
 const clues=s=>s.stones||[];
 const readyFinal=(P,s)=>strength(P)>=80&&s.trust>=75&&clues(s).length===4;
 function isCrewFoe(P,foe){
  const x=String(foe||"").trim().replace(/^키드 해적단의 /,"").replace(/^['‘]캡틴['’]\s*|^캡틴\s+|^['‘]살육무인['’]\s*|^살육 무인\s+/,"");
  return /^(?:키드|유스타스 (?:캡틴 )?키드|유스타스 키드와 키드 해적단|키드 해적단|킬러|히트|와이어)$/.test(x);
 }
 function stepMissing(P,s,step){
  const missing=[];
  if(step===6&&!(P.combat>=70&&s.trust>=50)&&!(P.knowledge>=55&&s.trust>=45))missing.push("샹크스전 준비: 전투력 70·신뢰 50 또는 지식 55·신뢰 45");
  if(step===8&&strength(P)<65)missing.push("전투력 또는 지식 65 이상");
  if(step===9){if(strength(P)<80)missing.push("전투력 또는 지식 80 이상");if(s.trust<75)missing.push("선장의 신뢰 "+s.trust+"/75");if(clues(s).length!==4)missing.push("로드 포네그리프 "+clues(s).length+"/4");}
  return missing;
 }
 return {
  crew:CREW,ending:"해적왕 키드의 동료",totalSteps:names.length,initialTrust:20,officerTrust:65,
  eligible:P=>captainAlive(P)&&!magnet(P)&&(!news(P,"egghead")||!!state(P)),
  living:P=>livingIssues(P).length===0,livingIssues,readyWorld,port,ship:()=>SHIP,phase,legs,crewDefs,
  ageOffset:P=>news(P,"return")?0:2, names,gates,newsNames,stepMissing,isCrewFoe,
  blockedScenes:/^(?:childhood_luffy_reunion$|fan_letter(?:_|$)|intervention_|sanji_meet$)/,
  warnings:["자기자기 열매 능력을 얻지 말고 키드를 죽이지 마세요.","에그헤드 세계의 소식이 나오기 전에 키드 루트를 선택하세요. 이후에는 새로 선택할 수 없습니다."],
  requirements:["루피 출항 이후, 에그헤드 소식 이전에 선택 가능.","엘바프 위기: 전투력 70·신뢰 50 이상 또는 지식 55·신뢰 45 이상. 마지막 단서: 전투력 또는 지식 65 이상.","최종 항해: 전투력 또는 지식 80 이상 · 신뢰 75 이상 · 로드 포네그리프 4개 · 최종 전투 승리."],
  selectionHint:"자기자기 열매 금지 · 에그헤드 이전 선택 · 최종 전투력 또는 지식 80 이상 / 신뢰 75 이상 / 탁본 4개",
  livingHint:"자유로운 신분·생존한 키드·원래 시대·키드의 능력과 중복되지 않음",
  worldHint:P=>news(P,"egghead")&&!state(P)?"에그헤드 소식 이후 신규 선택 불가":"밀짚모자 루피의 출항 소식",
  joinHint:P=>port(P)+"에서 키드의 동료가 되세요. 선장의 꿈은 해적왕입니다.",
  statusText:s=>"선장의 신뢰 "+s.trust+"/100 · 로드 포네그리프 "+clues(s).length+"/4",
  guidanceStatus:s=>"선장의 신뢰 "+s.trust+"/100 · 항로 단서 "+clues(s).length+"/4",
  joinScene:(p,dest,at)=>({tags:["Kid","Eustass Kid"],sdId:"kid",title:"다른 누군가의 꿈 — 캡틴 키드",body:(at?"붉은 머리의 청년이 철조각을 끌어당기며 당신을 바라봅니다. ":""+dest+"에 악명 높은 신예 해적 키드가 정박했다는 소식을 들었습니다. ")+'“해적왕이 될 건 나다. 그 꿈을 비웃지 않을 녀석이라면 내 배에 타도 좋다!”',accept:at?"키드의 동료가 된다":dest+"로 가서 키드의 동료가 된다",log:"유스타스 키드의 동료가 됨 — 키드 해적단"}),
  stepScene({p,s,step,make,later,task,reward,advance,delay,complete,A}){
   const practice=task("킬러와 전력을 다져 둔다","전투력 +4 · 지식 +3 · 신뢰 +4",q=>{reward(q,4,4,3);delay(q);});
   const win=(q,foe,base,trust,token)=>{if(!A.battle(foe,base)){delay(q);return false;}advance(q,step,trust,token);A.standing(4);return true;};
   if(step===1)return make("빅토리아 펑크호의 새 얼굴","킬러가 신입 선원인 당신에게 배에서 맡을 일을 묻습니다. 키드는 쓸모없는 녀석은 필요 없다고 말합니다.","killer",[
    ...[["전투원","킬러와 대련한다",5,0],["정비 담당","키드와 철제 장비를 정비한다",1,5],["항해 보조","와이어와 항로를 조사한다",0,5]].map(([role,title,c,k])=>task(title,"역할: "+role+" · 신뢰 증가",q=>{state(q).role=role;reward(q,0,c,k);advance(q,step,10);})),later]);
   if(step===2)return make("악명 높은 신예 해적단","한 해적단이 빅토리아 펑크호의 보급선을 빼앗으려 합니다. 키드가 정면으로 맞서자 킬러도 무기를 꺼냅니다.","kid",[
    task("키드와 함께 적 해적단을 물리친다","전투 승리 시 신뢰 증가",q=>win(q,"키드 해적단을 노리는 해적",.12,12)),
    task("보급선을 지키고 퇴로를 확보한다","지식 40 이상이면 성공",q=>{if(q.knowledge>=40){advance(q,step,9);reward(q,0,0,2);}else{reward(q,0,0,4);delay(q);}}),practice]);
   if(step===3)return make("샤본디에서 얻은 교훈",news(p,"return")?"킬러와 샤본디에서 해군 대장과 마주쳤던 일을 되짚으며 신세계에서의 생존법을 익힙니다.":"천룡인 폭행 사건으로 샤본디에 해군 대장이 출동했습니다. 키드는 무모한 정면전보다 일당이 살아남을 퇴로를 확보하라고 명령합니다.","killer",[
    task("동료를 모아 탈출 전술을 익힌다","지식 40 이상이면 신뢰 증가",q=>{if(q.knowledge>=40){advance(q,step,8);reward(q,0,1,3);}else{reward(q,0,0,4);delay(q);}}),
    task("추격에 대비해 킬러와 싸운다","전투력 45 이상이면 성공",q=>{if(q.combat>=45)advance(q,step,9);else{reward(q,0,4,0);delay(q);}}),practice]);
   if(step===4)return make("빅맘의 영토에서 가져온 탁본","키드는 과거 빅맘 측 장수에게서 얻어 낸 붉은 돌의 탁본을 꺼냅니다. 그 귀중한 단서를 보호하고 해독할 준비를 해야 합니다.","kid",[
    task("탁본을 숨겨 복사본을 확보한다","로드 포네그리프 +1 · 지식과 신뢰 증가",q=>{reward(q,0,0,4);advance(q,step,9,"totland");}),practice]);
   if(step===5)return make("와노쿠니에서 이어지는 꿈","키드와 로는 와노쿠니 전쟁에서 빅맘을 쓰러뜨렸습니다. 로가 나눠 준 붉은 돌의 탁본을 정리하고 키드가 다시 바다로 나갈 준비를 돕습니다.","kid",[
    task("킬러와 탁본을 보존하고 출항을 준비한다","로드 포네그리프 +1 · 신뢰 증가",q=>{reward(q,0,2,3);advance(q,step,10,"wano");}),practice]);
   if(step===6){
    const fight=p.combat>=70&&s.trust>=50,retreat=p.knowledge>=55&&s.trust>=45;
    return make("IF — 엘바프, 붉은 머리와의 결전","엘바프 근해에서 키드가 샹크스의 산하 선단을 향해 공격을 준비합니다. 원작에서는 이 도전으로 일당이 괴멸했습니다. 당신은 키드의 무모한 선택을 바꿀 수 있습니다. 정면전은 전투력 70·신뢰 50, 철수는 지식 55·신뢰 45가 필요합니다.","kid",[
     ...(fight?[task("키드와 함께 샹크스에게 맞선다","승리 시 빅토리아 펑크호와 탁본 보존 · 패배 시 부상 후 재도전",q=>{if(win(q,"샹크스와 빨간 머리 해적단",-.27,15))state(q).elbafOutcome="victory";else reward(q,-5,2,0);})]:[]),
     ...(retreat?[task("킬러와 함께 키드를 설득해 철수한다","샹크스와의 정면전을 피하고 선원 및 탁본을 지킨다",q=>{if(advance(q,step,8))state(q).elbafOutcome="retreat";})]:[]),
     practice]);
   }
   if(step===7)return make("IF — 조우로 향하는 새로운 길","엘바프에서 살아남은 키드 해적단은 남은 붉은 돌을 찾기 위해 조우로 향합니다. 밍크족에게 싸움 대신 도움을 제공해 신뢰를 얻어야 합니다.","killer",[
    task("밍크족의 마을을 지킨다","승리 시 세 번째 단서 확보",q=>win(q,"조우를 습격한 해적 연합",-.12,10,"zou")),
    task("부상자를 돕고 항해 기록을 교환한다","지식 65 이상이면 세 번째 단서 확보",q=>{if(q.knowledge>=65){advance(q,step,9,"zou");reward(q,0,0,3);}else{reward(q,0,0,4);delay(q);}}),practice]);
   if(step===8){
    if(strength(p)<65)return make("IF — 화상 입은 남자를 찾아서","마지막 붉은 돌의 행방을 쫓으려면 전투력 또는 지식 65 이상이 필요합니다.","killer",[practice,later]);
    return make("IF — 마지막 붉은 돌","화상 입은 남자에 관한 소문을 따라가던 중 정체불명의 선단과 마주칩니다. 마지막 탁본의 행방은 이 게임의 독자적인 IF 전개입니다.","kid",[
     task("키드와 함께 경쟁 선단을 돌파한다","승리 시 네 번째 탁본 확보",q=>win(q,"마지막 로드 포네그리프를 노리는 해적 연합",-.19,12,"last")),practice]);
   }
   if(step===9){
    if(!readyFinal(p,s))return make("IF — 해적왕을 향한 마지막 준비","네 개의 탁본과 전투력 또는 지식 80, 선장의 신뢰 75가 필요합니다. 키드는 더 이상 동료를 잃지 않겠다고 다짐합니다.","kid",[practice,later]);
    return make("IF — 캡틴 키드, 해적왕이 되다","네 개의 단서로 마지막 항로를 알아냈습니다. 키드와 킬러가 당신에게 함께 라프텔로 가자고 말합니다. 원피스를 노리는 마지막 경쟁 세력이 앞을 가로막습니다.","kid",[
     task("키드와 함께 최후의 항로를 돌파한다","최후의 전투 승리 · 라프텔 도착 · 키드의 해적왕 등극",q=>{if(!A.battle("라프텔을 노리는 해적 연합",-.32)){delay(q);return;}if(!A.arrive("라프텔")){delay(q);return;}if(advance(q,step,15)&&complete(q))A.news("IF — 유스타스 키드가 해적왕이 되었다. "+q.name+"은(는) 그의 동료로 라프텔에 도달했다.");}),practice]);
   }
   return null;
  },
  dailyScene:()=>({title:SHIP+"에서 보내는 하루",body:"갑판에는 쇳조각과 무기가 가득합니다. 키드가 엔진을 정비하는 동안 킬러와 동료들은 다음 항해를 준비합니다.",tags:["Kid","Eustass Kid"],sdId:"kid"}),
  duties:({finish,choice,guarded,valid})=>[
   choice("킬러와 쌍검 대련을 한다","전투력 +3 · 신뢰 +2",guarded(valid,q=>finish(q,2,3,0))),
   choice("키드와 기계 장비를 정비한다","지식 +3 · 신뢰 +3",guarded(valid,q=>finish(q,3,0,3))),
   choice("히트와 보급품을 점검한다","건강 +6 · 신뢰 +2",guarded(valid,q=>{q.health=clip(q.health+6);finish(q,2,0,0);})),
   choice("와이어와 항해를 준비한다","전투력 +1 · 지식 +2 · 신뢰 +2",guarded(valid,q=>finish(q,2,1,2))),
   choice("키드와 해적왕의 꿈에 대해 이야기한다","행복 증가 · 신뢰 +3",guarded(valid,q=>finish(q,3,0,0)))
  ]
 };
});
});
