/* 가족 목표 전용 공통 루트: 기존 연애/출산/전투 엔진 사용 */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.createFamilyRoute=factory;})(globalThis,function factory(api){
 "use strict";
 const names={hancock:"보아 핸콕",zoro:"롤로노아 조로",law:"트라팔가 로",ace:"포트거스 D. 에이스",nami:"나미",crocodile:"크로커다일",uta:"우타"};
 const P=api.player;
 const active=(q=P())=>!!q&&!q.flags?.tokiFuture&&(q.dream?.id==="family"&&q.dream.status==="진행"||!!api.side?.(q))&&!q.story&&!q.flags?.storyFinale?.completed;
 const free=()=>active()&&P().age>=18&&P().health>0&&!P().flags?.pendingDeath&&!P().flags?.impelDown&&P().status!=="천룡인"&&!/노예|수감/.test(P().job||"");
 const spouse=()=>{const q=P(),n=api.npc(q?.spouseId);return n?.alive&&n.role==="배우자"?n:null;};
 const lover=()=>{const q=P(),n=api.npc(q?.saga?.loverId);return n?.alive&&n.role==="연인"?n:null;};
 const living=()=> (P().npcs||[]).filter(n=>n.alive&&n.role==="자녀");
 const profile=n=>n?.dialogueProfile||null;
 const alive=id=>!!names[id]&&api.alive(id);
 const selected=()=>P()?.flags?.familyInterest;
 function priority(){
  if(!free())return null;
  const n=spouse()||lover(); if(n)return profile(n);
  const id=selected();return alive(id)?id:null;
 }
 function supports(id,q=P()){return active(q)&&(!q.flags?.familyInterest||q.flags.familyInterest==="general"||q.flags.familyInterest===id||priority()===id);}
 const bump=(n,k,v)=>{n[k]=Math.max(0,Math.min(100,(Number(n[k])||0)+v));};
 const mark=k=>{P().flags[k]=P().age;};
 const gap=(k,n)=>P().age-(P().flags[k]??-Infinity)>=n;
 const plan=()=>P().flags.familyChildPlan;
 const validPlan=()=>!!spouse()&&plan()?.spouse===spouse().id&&plan().kind==="birth";
 const near=n=>!profile(n)?api.near(n):api.present(profile(n));
 const bio=n=>!!n&&P().gender!==n.gender&&P().age<45&&n.age/(n.scale||1)>=18&&n.age/(n.scale||1)<45&&(P().npcs||[]).filter(x=>x.role==="자녀").length<4;
 function birthReady(n){return active()&&validPlan()&&spouse()?.id===n?.id&&!living().length&&P().age>=plan().due&&P().gender!==n.gender&&api.canBirth(n);}
 function scene(key,title,body,ready,choices){
  return {key:"fam_route_"+key,title,body,minAge:18,essential:true,major:true,specialPlace:P().place.name,callbackValid:ready,choices};
 }
 const choice=(title,desc,run,ready)=>({title,desc,run:()=>{if(ready())run();}});
 function intro(){
  if(!free()||spouse()||lover()||selected()==="general"||alive(selected()))return null;
  const ready=()=>free()&&!spouse()&&!lover()&&selected()!=="general"&&!alive(selected());
  const choose=id=>{P().flags.familyInterest=id;api.log(id==="general"?"자유롭게 인연을 찾기로 함":names[id]+"와의 인연을 찾아보기로 함");};
  return scene("interest","함께 살아갈 사람","가족을 이루고 싶다는 생각이 들었다. 마음에 둔 사람이 있는가? 상대를 선택해도 기존 연애 조건은 그대로다.",ready,[
   ...Object.keys(names).filter(alive).map(id=>choice(names[id]+"와 인연을 이어 간다","원작 활동 지역에서 만남을 찾는다.",()=>choose(id),ready)),
   choice("정해 둔 사람 없이 인연을 찾는다","일반 인연과 원작 인물 모두 가능",()=>choose("general"),ready)
  ]);
 }
 function travel(){
  if(!free()||api.settled()||!gap("familyTravelAge",1))return null;
  const id=priority(),n=spouse()||lover();
  if(!id||!alive(id)||api.present(id))return null;
  const dest=api.destination(id,n);if(!dest||dest.name===P().place.name)return null;
  const origin=P().place.name;
  const ready=()=>free()&&!api.settled()&&priority()===id&&alive(id)&&P().place.name===origin&&gap("familyTravelAge",1)&&api.destination(id,spouse()||lover())?.name===dest.name;
  return scene("travel","보고 싶은 사람",""+names[id]+"의 소식을 들었다. "+dest.name+"으로 향하는 배편을 찾을 수 있다.",ready,[
   choice(dest.name+"으로 만나러 간다","여비 5만 베리 · 부족하면 선원 일을 도와 이동",()=>{mark("familyTravelAge");if(P().money>=50000)P().money-=50000;else api.log("선원 일을 도와 여비를 대신함");api.arrive(dest,id);api.log(names[id]+"를 만나기 위해 "+dest.name+"으로 향함");},ready),
   choice("다음 기회를 기다린다","현재 섬 유지",()=>mark("familyTravelAge"),ready),
   ...(!n?[choice("다른 인연을 찾는다","연모 대상 선택을 다시 열기",()=>{delete P().flags.familyInterest;mark("familyTravelAge");},ready)]:[])
  ]);
 }
 function letter(){
  const n=spouse()||lover();if(!free()||!n||near(n)||!gap("familyLetterAge",2))return null;
  const id=n.id,ready=()=>free()&&(spouse()||lover())?.id===id&&!near(api.npc(id))&&gap("familyLetterAge",2);
  return scene("letter",n.name+"에게서 온 편지","떨어져 지내던 "+n.name+"에게서 안부와 다시 만날 날을 기약하는 편지가 도착했다.",ready,[
   choice("마음을 담아 답장을 보낸다","친밀도 +3 · 행복 +2",()=>{mark("familyLetterAge");bump(api.npc(id),"rel",3);bump(P(),"happiness",2);api.log(n.name+"에게 답장을 보냄");},ready),
   choice("다음에 답장한다","이번에는 모험에 집중",()=>mark("familyLetterAge"),ready)
  ]);
 }
 function familyPlan(){
  const n=spouse(),q=P();
  if(!free()||!n||living().length||!near(n)||q.age-(q.flags.marriedAge??n.metAge??q.age)<1||!gap("familyPlanOfferAge",2))return null;
  if(validPlan()&&(q.age<plan().due||api.canBirth(n)))return null;
  const id=n.id;
  const ready=()=>free()&&spouse()?.id===id&&!living().length&&near(api.npc(id))&&gap("familyPlanOfferAge",2)&&(!validPlan()||(P().age>=plan().due&&!api.canBirth(api.npc(id))));
  const begin=()=>{const current=api.npc(id);mark("familyPlanOfferAge");if(current.dialogueProfile==="zoro")(current.dialogue||={}).zoroFamilyPlan=true;return current;};
  return scene("plan","우리 가족의 미래",n.name+"와 함께 돌아갈 집과 가족의 미래를 이야기한다. 아이를 가족으로 맞이할지 함께 결정할 수 있다.",ready,[
   ...(bio(n)?[choice("아이를 갖기로 한다","다음 해부터 첫 자녀 출산 우선 예약",()=>{if(!bio(api.npc(id)))return;begin();P().flags.familyChildPlan={spouse:id,kind:"birth",due:P().age+1};api.log(n.name+"와 아이를 갖기로 약속함");},ready)]:[]),
   choice("돌봄이 필요한 아이를 입양한다","나이 제한 없이 성인 부부가 자녀를 가족으로 맞는다.",()=>{const current=begin();api.adopt(current);delete P().flags.familyChildPlan;},ready),
   choice("지금은 둘만의 시간을 보낸다","2년 뒤 다시 가족 계획을 이야기할 수 있다.",()=>{mark("familyPlanOfferAge");delete P().flags.familyChildPlan;bump(P(),"happiness",2);},ready)
  ]);
 }
 function home(){
  const n=spouse();if(!free()||!n||!near(n)||!living().length||!gap("familyHomeAge",3))return null;
  const id=n.id,ready=()=>free()&&spouse()?.id===id&&near(api.npc(id))&&living().length>0&&gap("familyHomeAge",3);
  return scene("home","가족이 기다리는 집","오랜 일과 항해를 마치고 가족과 함께 시간을 보낸다.",ready,[
   choice("가족과 저녁을 함께한다","배우자와 자녀 친밀도 +5 · 행복 +5",()=>{mark("familyHomeAge");bump(api.npc(id),"rel",5);for(const c of living())bump(c,"rel",5);bump(P(),"happiness",5);api.log("가족과 함께 저녁을 보냄");},ready),
   choice("가족을 위해 생활을 정비한다","가족 관계 +3 · 건강 +2",()=>{mark("familyHomeAge");bump(P(),"relationship",3);bump(P(),"health",2);},ready)
  ]);
 }
 function crisis(){
  const n=spouse();if(!free()||!n||!near(n)||!living().length||!gap("familyCrisisAge",8)||!gap("familyHomeAge",2))return null;
  const id=n.id,ready=()=>free()&&spouse()?.id===id&&near(api.npc(id))&&living().length>0&&gap("familyCrisisAge",8)&&gap("familyHomeAge",2);
  return scene("crisis","가족에게 닥친 위기","항구에서 난동이 벌어졌다. 가족이 안전한 곳으로 빠져나갈 수 있도록 도와야 한다.",ready,[
   choice("가족을 안전한 곳으로 대피시킨다","전투 없이 보호 · 가족 관계 상승",()=>{mark("familyCrisisAge");P().flags.familyProtectionCount=(P().flags.familyProtectionCount||0)+1;bump(P(),"relationship",4);bump(api.npc(id),"rel",4);api.log("가족을 안전하게 대피시킴");},ready),
   choice("난동을 막고 가족의 퇴로를 확보한다","전투 · 승리 시 보호 기록",()=>{const won=api.battle({foe:"항구의 난동을 일으킨 해적",base:.35,nonFatal:true,loseHp:[5,15]});mark("familyCrisisAge");if(won){P().flags.familyProtectionCount=(P().flags.familyProtectionCount||0)+1;bump(P(),"relationship",5);api.log("가족의 퇴로를 지켜 냄");}},ready)
  ]);
 }
 function next(){if(!free()||api.hold?.())return null;return intro()||familyPlan()||travel()||letter()||(api.random()<.2?crisis():null)||home()||(!spouse()&&!lover()&&selected()==="general"?api.general():null);}
 function restore(key){return ({fam_route_interest:intro,fam_route_travel:travel,fam_route_letter:letter,fam_route_plan:familyPlan,fam_route_home:home,fam_route_crisis:crisis}[key]||(()=>null))();}
 return {active,free,priority,supports,next,restore,birthReady,validPlan,living,near};
});

if(typeof window!=="undefined" && window.createFamilyRoute) {
 window.FamilyRoute=window.createFamilyRoute({
  player:()=>p, side:q=>window.SideDream?.on("family",q), hold:()=>window.SideDream?.mayRun("family")===false, npc:id=>npcById(id),
  alive:id=>window.CanonLife?.isSelf?.(p,id)?false:id==="crocodile"?!!window.CrocodileRoute?.alive():id==="nami"?!!window.NamiRoute?.alive():id==="uta"?!!window.UtaRoute?.alive()&&window.UtaRoute.open():id==="ace"?!!window.AceRoute?.alive():!p.flags?.[id+"Dead"]&&!(p.npcs||[]).some(n=>n.dialogueProfile===id&&!n.alive),
  present:id=>!!window.NpcDialogue?.familyPresent(id),
  near:n=>spouseNearby(n),
  settled:()=>!!window.WorldMap?.isSettled(),
  destination:id=>window.RomanceRoute?.recommended(id),
  arrive:(d,id)=>{
   arrive(d);
   const meeting=window.NpcDialogue?.encounterFor(id);
   if(meeting&&!scenes.slice(sceneIndex+1).some(x=>x?.key===meeting.key&&(!x.callbackValid||x.callbackValid())))
    scenes.splice(sceneIndex+1,0,meeting);
  }, log:t=>log(t), canBirth:n=>canHaveChild(n), battle:opts=>battle(opts), random:()=>Math.random(),
  adopt:n=>{
   const child=makeNpc({role:"자녀",age:0,rel:80});
   child.title=child.gender==="남성"?"아들":"딸";child.adopted=true;
   child.birthOtherParent={...childParentIdentity(n),adopted:true};
   child.bornPlace=recordedRaceBirthPlace(p.place,child.race).name;child.bornYear=lifeCalendarYear();
   p.children=(p.npcs||[]).filter(x=>x.role==="자녀"&&x.alive).length;
   p.flags.lastChildBirthAge=p.age;p.happiness=Math.min(100,p.happiness+8);
   achieve("부모가 됨");log(n.name+"와 아이를 입양해 가족으로 맞이함");
  },
  general:()=>{
   if(p.age<20||!birthAllowed(p.place)||p.age-(p.flags.familyGeneralOfferAge??-Infinity)<2||npcById(p.spouseId)?.alive||npcById(p.saga?.loverId)?.alive)return null;
   const original=courtshipScene();if(!original)return null;
   const age=p.age,ready=()=>window.FamilyRoute?.free()&&p.age===age&&p.flags.familyInterest==="general"&&!npcById(p.spouseId)?.alive&&!npcById(p.saga?.loverId)?.alive&&(original.callbackValid?.()??true);
   return {...original,essential:true,callbackValid:ready,choices:original.choices.map(c=>({...c,run:()=>{if(ready()){p.flags.familyGeneralOfferAge=p.age;c.run();}}}))};
  }
 });
}
