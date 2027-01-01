/* Romance dream: a saved preference, not a relationship or a forced teleport. */
(()=>{
"use strict";
const island="쿠라이가나 섬", names={hancock:"핸콕",zoro:"조로",law:"트라팔가 로",ace:"에이스",nami:"나미",crocodile:"크로커다일",uta:"우타"};
const dream=()=>p?.dream?.id==="romance"&&p.dream.status==="진행"||!!window.SideDream?.on("romance",p);
const free=()=>p&&p.age>=16&&p.status!=="천룡인"&&!["노예","수감자"].includes(p.job)&&!/수감/.test(p.job||"")&&!p.flags?.impelDown&&!p.flags?.pendingDeath&&p.health>0;
const npc=id=>(p.npcs||[]).find(n=>n.dialogueProfile===id)||(p.npcs||[]).find(n=>n.name===({hancock:"보아 핸콕",zoro:"롤로노아 조로",law:"트라팔가 로",ace:"포트거스 D. 에이스",nami:"나미",crocodile:"크로커다일",uta:"우타"}[id]));
const self=id=>!!window.CanonLife?.isSelf?.(p,id);
const alive=id=>!self(id)&&(id==="crocodile"?!!window.CrocodileRoute?.alive():id==="nami"?!!window.NamiRoute?.alive():id==="uta"?!!window.UtaRoute?.alive():id==="ace"?!!window.AceRoute?.alive():npc(id)?.alive!==false&&!p.flags?.[id+"Dead"]);
const training=()=>canonNewsApplied("sabaody")&&!canonNewsApplied("return");
const interest=()=>names[p.flags?.romanceInterest]?p.flags.romanceInterest:null;
const chasingZoro=()=>dream()&&alive("zoro")&&(interest()==="zoro"||(!interest()&&!!npc("zoro")?.dialogue?.visits&&!npc("zoro")?.dialogue?.separated));
function priorityProfile(){
 if(!free())return null;
 const family=window.FamilyRoute?.priority();if(family)return family;
 const id=interest();
 if(dream()&&id&&alive(id))return id;
 if(training()&&p.place?.name===island&&alive("zoro"))return "zoro";
 return null;
}
function recommended(id) {
 if(!id||!alive(id))return null;
 const all=travelPlaces(), choose=list=>list.map(name=>all.find(x=>x.name===name)).find(Boolean)||null;
 if(id==="crocodile"){const list=window.CrocodileRoute?.routePlaces()||[];return list.includes(p.place?.name)?choose([p.place.name]):choose(list);}
 if(id==="nami"){const list=window.NamiRoute?.routePlaces()||[];return list.includes(p.place?.name)?choose([p.place.name]):choose(list);}
 if(id==="uta"){const list=window.UtaRoute?.routePlaces()||[];return list.includes(p.place?.name)?choose([p.place.name]):choose(list);}
 if(id==="ace"){const list=window.AceRoute?.routePlaces()||[];return list.includes(p.place?.name)?choose([p.place.name]):choose(list);}
 if(id==="hancock")return choose(["아마존 릴리"]);
 if(id==="zoro") {
  const list=training()?[island]:window.ZoroRoute?.routePlaces()||[];
  if(list.includes(p.place?.name))return all.find(x=>x.name===p.place.name)||null;
  return choose(list);
 }
 if(id==="law"){
  const possible=all.filter(x=>window.LawRoute?.route(x));
  if(possible.some(x=>x.name===p.place?.name))return possible.find(x=>x.name===p.place.name);
  const preferred=canonNewsApplied("egghead")||canonNewsApplied("wano")||canonNewsApplied("dressrosa")||canonNewsApplied("return")?["드레스로자 왕도","그린 비트","펑크 해저드","조우","꽃의 도읍"]:["샤본디 제도","미니언 섬","루브닐 왕국","드럼섬"];
  return preferred.map(name=>possible.find(x=>x.name===name)).find(Boolean)||possible[0]||null;
 }
 return null;
}
function planned(){
 if(!free()||!dream())return null;
 const spouse=(p.npcs||[]).find(n=>n.id===p.spouseId&&n.alive&&n.role==="배우자");
 if(spouse&&(!["ace","nami","crocodile","uta"].includes(spouse.dialogueProfile)||interest()!==spouse.dialogueProfile))return null;
 if(interest()==="crocodile"&&alive("crocodile"))return recommended("crocodile");
 if(interest()==="nami"&&alive("nami"))return recommended("nami");
 if(interest()==="uta"&&alive("uta"))return recommended("uta");
 if(interest()==="ace"&&alive("ace"))return recommended("ace");
 if(training()&&chasingZoro())return recommended("zoro");
 return p.flags.romanceTravelPending?recommended(interest()):null;
}
function destination(){const d=planned();return d&&d.name!==p.place?.name?d:null;}
function syncArrival(){
 if(!p||!dream())return;
 if(interest()==="ace"&&alive("ace")&&p.flags.romanceTravelPending===false&&destination())p.flags.romanceTravelPending=true;
 if(!p.flags.romanceTravelPending)return;
 const d=recommended(interest());
 if(d&&d.name===p.place?.name){p.flags.romanceTravelPending=false;log(names[interest()]+"의 소식을 찾아 "+d.name+"에 닿음");if(interest()==="ace")window.AceRoute?.queueMeeting();}
}
function introScene(){
 if(!p||!dream()||!p.flags.romanceIntroPending)return null;
 const P=p;
 const ready=()=>p===P&&dream()&&P.flags.romanceIntroPending&&!P.flags.impelDown;
 const select=id=>{if(!ready())return;P.flags.romanceInterest=id;P.flags.romanceIntroPending=false;P.flags.romanceTravelPending=!!id;if(id){log(names[id]+"의 모습을 보고 연모하기로 함");syncArrival();}else log("정해진 상대 없이 사랑을 찾아가기로 함");};
 return {key:"dream_romance_interest",essential:true,major:true,minAge:13,title:"현상수배서에서 본 미인",body:"항구 게시판에 현상수배서와 바다의 유명 인물들이 소개된 낡은 사진들이 걸려 있습니다. 그중 한 사람의 모습에 시선이 오래 머뭅니다. 첫눈에 마음을 빼앗긴 듯합니다. 언젠가 직접 만나 이야기를 나누고 싶다는 생각이 듭니다.",callbackValid:ready,choices:[
  ...(self("hancock")?[]:[{title:"핸콕을 연모하기",desc:"다음 섬 이동에서 아마존 릴리로 향할 배편을 찾는다.",run:()=>select("hancock")}]),
  ...(self("zoro")?[]:[{title:"조로를 연모하기",desc:"원작 시대에 맞는 조로의 활동 지역으로 향한다.",run:()=>select("zoro")}]),
  ...(self("law")?[]:[{title:"트라팔가 로를 연모하기",desc:"원작 시대에 맞는 하트 해적단의 정박지로 향한다.",run:()=>select("law")}]),
  ...(alive("ace")?[{title:"에이스를 연모하기",desc:"원작 시대에 맞는 에이스의 활동 지역으로 향한다.",run:()=>select("ace")}]:[]),
  ...(alive("nami")?[{title:"나미를 연모하기",desc:"원작 시대에 맞는 나미의 활동 지역으로 향한다.",run:()=>select("nami")}]:[]),
  ...(alive("crocodile")?[{title:"크로커다일을 연모하기",desc:"알라바스타 또는 크로스 길드 활동 지역에서 만남을 찾는다.",run:()=>select("crocodile")}]:[]),
  ...(alive("uta")?[window.UtaRoute.open()?{title:"우타를 연모하기",desc:"노랫소리가 들려온다는 폐허의 섬 에레지아로 향한다.",run:()=>select("uta")}:{title:"우타를 연모하기",desc:"출석 보상 7일차에 열린다.",_lock:()=>window.UtaRoute.open()?null:"출석 보상 7일차에 열립니다",run:()=>{if(window.UtaRoute.open())select("uta");}}]:[]),
  {title:"아직 마음에 정해 둔 사람은 없다",desc:"기존처럼 자유롭게 사랑을 찾는다.",run:()=>select(null)}
 ]};
}
function queueIntro(){
 if(!dream())return;
 p.flags.romanceIntroPending=true;
 p.flags.romanceTravelPending=false;
 delete p.flags.romanceInterest;
 const s=introScene();
 if(s&&!scenes.slice(sceneIndex+1).some(x=>x?.key===s.key))scenes.splice(sceneIndex+1,0,s);
}
function prepareMove(sc){
 if(!sc||!Array.isArray(sc.choices)||(!["voyage","island_move_offer"].includes(sc.key)&&!/^special_.*_leave$/.test(sc.key||"")))return;
 const d=destination();
 if(sc.key==="voyage"){
  sc.choices=sc.choices.filter(c=>!c._romanceInjected);
  for(const c of sc.choices)delete c._romancePriority;
  if(!d)return;
  sc.choices=sc.choices.filter(c=>!(c._mapInjected&&c.title.startsWith(d.name)&&/출항/.test(c.title)));
  const existing=sc.choices.find(c=>c.title.startsWith(d.name)&&/출항/.test(c.title));
  if(existing){existing._romancePriority=true;sc.choices=[existing,...sc.choices.filter(c=>c!==existing)];return;}
  const lock=()=>typeof CrewPolicy!=="undefined"?CrewPolicy.longRouteLock(d,false):null;
  const valid=()=>destination()?.name===d.name&&!!p.vessel&&!lock();
  sc.choices.unshift({title:d.name+"(으)로 출항한다",desc:"연모하는 인물의 활동 지역으로 향하는 항로",_romancePriority:true,_romanceInjected:true,_lock:lock,run:()=>{if(valid())voyage(d);}});
  return;
 }
 if(sc._romanceOriginal){sc.body=sc._romanceOriginal.body;sc.choices=sc._romanceOriginal.choices;sc.callbackValid=sc._romanceOriginal.callbackValid;}
 if(!d)return;
 sc._romanceOriginal??={body:sc.body,choices:sc.choices,callbackValid:sc.callbackValid};
 const P=p,origin=P.place.name,leave=sc.key!=="island_move_offer";
 const valid=()=>p===P&&free()&&P.place.name===origin&&destination()?.name===d.name;
 sc.body="연모하는 인물의 소식을 들은 당신은 "+d.name+"으로 향하는 배편을 알아냅니다. 직접 떠날지 지금 있는 곳에 더 머무를지 선택할 수 있습니다.";
 sc.callbackValid=valid;
 sc.choices=[
  {title:d.name+"으로 떠난다",desc:leave?"기존 배편 이용 · 연모 대상의 활동 지역":"여비 5만 베리 (부족하면 선원 일을 도와 이동)",_romancePriority:true,run:()=>{if(!valid())return;if(!leave){P.flags.islandOfferAge=P.age;if(P.money>=50000)P.money-=50000;else log("선원들의 일손을 도와 여비를 대신함");}arrive(d);}},
  {title:"현재 섬에 남는다",desc:"연모 대상의 항로는 나중에 다시 안내됨",run:()=>{if(!valid())return;if(!leave)P.flags.islandOfferAge=P.age;log(P.place.name+"에 더 머무르기로 함");}}
 ];
}
function onCanonMilestone(id){
 window.CrocodileRoute?.onMilestone(id);
 if(id!=="marineford")window.AceRoute?.onMilestone(id);
 if(id!=="sabaody"||!free()||p.place?.name!==island||!alive("zoro"))return;
 const s=window.NpcDialogue?.encounter();
 if(s?.key==="dialogue_zoro_meeting"&&!scenes.slice(sceneIndex+1).some(x=>x?.key===s.key))scenes.splice(sceneIndex+1,0,s);
}
// 나미는 소식마다 섬을 옮기므로, 쫓는 동안에는 배편을 해마다 보여 준다.
const yearlyFerry=()=>interest()==="nami"&&!!destination();
const interestName=()=>interest()?names[interest()]:null;
window.RomanceRoute={yearlyFerry,interestName,priorityProfile,destination,recommended,queueIntro,introScene,syncArrival,prepareMove,onCanonMilestone,training};
})();
