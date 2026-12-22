/* 100년 후의 인물과 꿈. 원작 캐릭터의 실제 생사나 결말이 아닌 게임 IF 설정이다. */
(function(root){
"use strict";
const CAST=[
["vale","벨 D. 카이런","자유를 좇는 신예 해적","새벽 해적단","파도 가르기","slash",-.22,"pirate","#994f44","#d2b479","scarf","검"],
["red","레온 발렌","사황 · 붉은 돛의 계승자","붉은 돛 해적단","홍련의 참격","haki",-.39,"emperor","#923e48","#c64e38","cape","검"],
["beast","그롬 바르칸","사황 · 철산의 거인","철산 해적단","산맥 붕괴","clubthunder",-.44,"emperor","#665d73","#514451","horn","곤봉"],
["toto","마들렌 로제","사황 · 토트랜드의 수호자","설탕왕국 해적단","사탕폭풍","thunder",-.35,"emperor","#aa75a0","#eed1c1","crown","지팡이"],
["abyss","노크 드레이븐","사황 · 심연의 야심가","검은 조류 해적단","심해의 압력","dark",-.42,"emperor","#343c57","#292733","coat","갈고리"],
["blade","이사라 렌","세계 최고의 검사","무소속","백야 일섬","greatslash",-.45,"sword","#e5dcca","#b8c0cc","long","대검"],
["steel","카르도 벤","철갑의 검호","무소속","철벽 절단","blade",-.10,"sword","#717b80","#463d32","armor","검"],
["wander","세츠 나기","떠돌이 쌍검사","무소속","쌍월","dual",-.18,"sword","#507a70","#2e4548","hat","쌍검"],
["storm","시온 아르크","폭풍의 검호","무소속","회오리 베기","greatslash",-.25,"sword","#506a98","#d6bb74","scarf","검"],
["marshal","아델 크로스","독립 해군 원수","독립 해군","해원의 철권","shock",-.44,"navy","#e5e7db","#a7a5a1","uniform","주먹"],
["amber","황섬 리오넬","독립 해군 대장","독립 해군","황금 섬광","laser",-.32,"navy","#e3c975","#634d38","uniform","지팡이"],
["tide","청류 마레","독립 해군 대장","독립 해군","조류 격진","wave",-.35,"navy","#4d90ad","#254e72","uniform","창"],
["wind","백풍 노아","독립 해군 대장","독립 해군","백풍 난격","slash",-.34,"navy","#b9d0cc","#b3b1aa","uniform","검"],
["retired","오르반 케일","은퇴한 전설의 항해자","무소속","낙조의 일격","haki",-.20,"mentor","#79664d","#e1d8c8","beard","검"],
["raider","가르트 멜","무법 해적 선장","송곳니 해적단","송곳니 돌진","saw",-.05,"criminal","#765445","#4c3b30","mask","도끼"],
["remnant","세베르 로크","옛 특권층의 비밀 결사 수장","구세계정부 잔당","철쇄 압박","shock",-.18,"criminal","#77586b","#c5b49d","mask","검"],
["hunter","미라 벨트","현상금 사냥꾼","무소속","은빛 올가미","dual",-.12,"hunter","#659186","#61384a","hat","쌍검"],
["guard","에릭 도른","독립 해군 지휘관","독립 해군","방파제 타격","shock",-.13,"navy","#667f9d","#78543e","uniform","창"]
].map(([id,name,title,group,move,effect,base,role,coat,hair,style,weapon])=>Object.freeze({id:"future_"+id,name,title,group,move,effect,base,role,coat,hair,style,weapon}));
const byId=id=>CAST.find(c=>c.id===id||c.id==="future_"+id);
const byName=name=>CAST.find(c=>c.name===String(name)||c.id===name);
const DREAM_IDS=["future_pirate","future_sword","future_blades","navy_hero","rich","happy","world_tour","family","doctor"];
const SWORDS=["키코쿠","시구레","유바시리","명도•슈스이","화도 일문자","엔마","무라쿠모기리"];
const PIRATE_STEPS=["vale","toto","beast","abyss","red"];
const SWORD_STEPS=["steel","wander","storm","blade"];
// 루나리아족은 해군이 될 수 없어 해군 영웅의 꿈도 고르지 못한다
const openDream=id=>!dreamWasCompleted(id)&&!(id==="navy_hero"&&globalThis.SpecialRaces?.noGov(p));
const api={CAST,byId,byName,DREAM_IDS,SWORDS,PIRATE_STEPS,SWORD_STEPS};
if(typeof module!=="undefined"&&module.exports){module.exports=api;return;}
root.FutureCharacters=api;
const active=()=>root.FutureTimeRoute?.active(p);
const state=()=>p.flags.tokiFuture;
const data=()=>state().adventure||(state().adventure={pirate:0,sword:0,met:{},wins:{},legacy:{},seas:[],next:{},missions:0});
const valid=()=>active()&&p.health>0&&!p.flags.pendingDeath;
const choice=(title,desc,run)=>({title,desc,run});
const scene=(id,title,body,choices,extra={})=>({key:"toki_future_cast_"+id,title,body,choices,essential:true,major:true,callbackValid:valid,...extra});
const auto=(id,title,body,effect,extra={})=>scene(id,title,body,null,{effect,summary:title,...extra});
const hasDream=id=>p.dream?.id===id&&p.dream.status==="진행";
const hasAbility=a=>(p.abilities||[]).includes(a);
const flag=()=>data();
const min=(label,n,target,arr)=>{if((Number(n)||0)<target)arr.push(label+" "+Math.floor(Number(n)||0)+"/"+target);};
function missing(kind,step){
 const a=[];if(kind==="pirate"){
  if(p.status!=="해적"||p.rankTitle!=="선장")a.push("해적단 선장");
  min("나이",p.age,step===0?28:32,a);min("전투력",p.combat,[70,80,85,90,95,95][step]||95,a);
  min("악명",p.standing?.해적,[30,40,50,60,65,65][step]||65,a);
  min("무장색",p.hakiLv?.무장색,[20,25,30,35,40,40][step]||40,a);
  min("미래에 방문한 해역",data().seas.length,step===5?6:Math.min(4,step+1),a);
 }else{
  min("나이",p.age,step===3?28:18,a);min("전투력",p.combat,[60,70,80,95][step]||95,a);
  min("검술",skv("검술"),[35,55,70,85][step]||85,a);min("무장색",p.hakiLv?.무장색,[0,20,35,55][step]||55,a);
  if(step===3&&!hasAbility("만물의 호흡"))a.push("만물의 호흡");
 }
 return a;
}
function fightScene(id,mode){
 const c=byId(id);if(!c)return null;
 const d=data(),step=mode==="pirate"?d.pirate:mode==="sword"?d.sword:0;
 const sword=mode==="sword",ordinary=mode==="navy"||mode==="encounter";
 const title=(sword?"검호의 도전":mode==="pirate"?"해적왕을 향한 경쟁":mode==="navy"?"독립 해군의 임무":"새로운 시대의 강적")+" — "+c.name;
 const body=c.title+", "+c.name+"이 당신 앞에 섰습니다. "+(sword?"서로의 검술만으로 승부를 겨룹니다.":mode==="navy"?"시민을 위협하는 세력을 제압해야 합니다.":"한 세기 전의 전설이 아닌, 지금 이 바다를 살아가는 사람과 맞섭니다.");
 const check=()=>valid() && (d.next[id]||0)<=p.age && (!ordinary||root.CanonSD?.canEncounter?.(p,c.name)!==false) &&
  (mode==="pirate"?hasDream("future_pirate")&&d.pirate===step&&!missing("pirate",step).length:mode==="sword"?hasDream("future_sword")&&d.sword===step&&!missing("sword",step).length:mode==="navy"?p.status==="해군"&&["criminal"].includes(c.role):mode==="encounter"?p.status==="해적"&&["emperor","pirate","navy","hunter","criminal"].includes(c.role):false);
 return scene("fight_"+mode+"_"+c.id,title,body,[
  choice(sword?"검술로 결투한다":"맞서 싸운다",sword?swordOddsText(c.base):oddsText(c.base,{foe:c.name}),()=>{
   if(!check())return;
   const won=battle({foe:c.name,base:c.base,swordDuel:sword,nonFatal:sword,loseHp:[12,25],ignoreRaftelAutoWin:true,crewCombat:!sword&&p.status==="해적"});
   d.next[id]=p.age+(won?2:3);
   // 전투 결과 장면을 미래 전용 키로 표시해 옛 사건 필터와 저장 복원에서도 유지한다.
   const result=scenes.slice(sceneIndex+1).find(x=>x?.sdFoeName===c.name&&String(x.key).startsWith("battle_"));
   if(result){result.key="toki_future_cast_result_"+c.id+"_"+p.age;result.sdId=c.id;result.sdFoe=c.id;}
   if(!won)return;
   d.wins[c.id]=true;gainStanding(5);
   if(sword){d.sword++;sk("검술",5);if(step===0&&!hasAbility("만물의 호흡"))p.abilities.push("만물의 호흡");if(d.sword===SWORD_STEPS.length){p.flags.bestSword=true;achieve("IF — 미래 세계 최고의 검사");}}
   if(mode==="pirate"){d.pirate++;if(c.role==="emperor"){p.flags.emperor=true;achieve("IF — 미래의 사황");}p.bounty=Math.max(p.bounty||0,Math.round(100000000*(d.pirate+1)**2));p.bountyIssued=true;}
   if(mode==="navy"){d.missions++;p.flags.navyCommandVictories=(p.flags.navyCommandVictories||0)+1;gainStanding(4);}
   if(mode==="encounter"&&c.role==="emperor"){p.flags.emperor=true;achieve("IF — 미래의 사황");}
  }),
  choice("이번에는 물러난다","2년 뒤 재도전",()=>{d.next[id]=p.age+2;})
 ],{callbackValid:check,sdId:c.id,sdFoe:c.id,sdFoeName:c.name,...(ordinary?{randomFoe:c.name}:{})});
}
function training(kind){
 const sword=kind==="sword";
 return scene("train_"+kind,sword?"미래의 검술 수련":"신세계의 항해 준비",sword?"새로운 시대의 검술 도장에서 상대의 호흡을 읽고 검을 휘두르는 연습을 합니다.":"독립 해군과 새로운 해적들이 공존하는 바다에서 살아남으려면 패기와 항해 경험을 쌓아야 합니다.",[
  choice(sword?"검술과 무장색을 연마한다":"무장색과 전투를 단련한다",sword?"검술 +6 · 전투력 +3 · 무장색 +4":"전투력 +4 · 무장색 +4 · 건강 -3",()=>{
   p.combat+=sword?3:4;if(sword)sk("검술",6);else p.health-=3;
   p.haki||=[];if(!p.haki.includes("무장색"))p.haki.push("무장색");
   p.hakiLv||={};p.hakiLv.무장색=Math.min(100,(p.hakiLv.무장색||0)+4);
  }),
  choice("잠시 휴식한다","건강 +4",()=>{p.health+=4;})
 ]);
}
function sail(){
 const seas=["이스트 블루","웨스트 블루","노스 블루","사우스 블루","그랜드 라인 전반부","신세계"];
 const d=data();const sea=seas.find(x=>!d.seas.includes(x))||seas[(p.age-state().age)%6];
 const choices=[choice(sea+"로 항해한다","새 시대 해역 방문 · 항해술 +3",()=>{
  const dest=travelPlaces().find(x=>x.sea===sea&&x.name!=="성지 마리조아");if(!dest)return;
  if(root.WorldMap?.isSettled())return;arrive(dest);if(!d.seas.includes(sea))d.seas.push(sea);sk("항해술",3);if(p.status==="해적")gainStanding(4);
 }),choice("현재 섬에 남는다","건강 +2",()=>{p.health+=2;})];
 return scene("sail","이어진 바다의 항로","레드라인 붕괴 이후 개방된 항로를 통해 "+sea+"에 갈 수 있습니다.",choices);
}
function finishPirate(){
 return scene("pirate_final","새로운 시대의 라프텔","모든 경쟁자를 넘어 새 시대의 항로를 밝혀냈습니다. 밀짚모자 루피가 남긴 자유의 뜻을 이어, 지금의 세계에서 라프텔에 도달할 마지막 기회입니다.",[
  choice("라프텔에 닿는다","미래 시대의 해적왕 달성",()=>{if(!hasDream("future_pirate")||data().pirate!==PIRATE_STEPS.length||missing("pirate",5).length)return;data().pirate++;p.flags.pirateKingAchieved=true;p.flags.raftel=true;achieve("IF — 미래의 해적왕");log("새 시대의 라프텔에 도달해 해적왕으로 불림");}),
  choice("항해 준비를 더 한다","다음 해 재도전",()=>{})
 ]);
}
function dreamOffer(){
 return scene("dream","새로운 시대의 꿈","과거의 꿈은 역사에 남았습니다. 이제 새로운 바다에서 당신의 꿈을 정할 수 있습니다.",[
  ...DREAM_IDS.filter(openDream).map(id=>choice(DREAMS[id].name,"미래 세계에서 도전",()=>setDream(id))),
  choice("아직 정하지 않는다","2년 뒤 다시 선택",()=>{data().next.dream=p.age+2;})
 ]);
}
function dreamDone(){
 const id=p.dream?.id;return auto("dream_done","꿈을 이루다 — "+DREAMS[id].name,"새로운 시대에서 당신이 바라던 꿈을 이루었습니다.",()=>{if(p.dream?.id===id)completeDream(p.dream);});
}
function swordFind(){
 const a=SWORDS.find(x=>!hasAbility(x));if(!a)return null;
 const cost=2000000+SWORDS.indexOf(a)*1000000;
 return scene("blade_"+SWORDS.indexOf(a),"명검의 새로운 주인 — "+a,"과거의 명검을 보존해 온 소유자가 검을 넘길 의향을 보입니다. 원래 주인은 역사의 인물이며, 지금의 소유자는 따로 있습니다.",[
  choice("명검을 정당하게 구매한다",cost.toLocaleString("ko-KR")+" 베리",()=>{if(p.money>=cost&&!hasAbility(a)){p.money-=cost;p.abilities.push(a);log("미래 시대에 명검 "+a+" 획득");}}),
  choice("아직 구입하지 않는다","자금을 모은 뒤 다시 방문",()=>{})
 ]);
}
const LEGACY=[
 ["brook","100년 전의 선율","순회공연을 마친 브룩이 오래된 동료들의 사진을 바라봅니다. ‘모두 정말 시끄러운 사람들이었죠. 요호호호… 지금도 그 목소리가 들리는 것 같습니다.’","브룩의 이야기를 듣는다","brook"],
 ["swords","세 자루의 검","검술 박물관에 전설적인 검사 롤로노아 조로의 검과 수련 기록이 전시되어 있습니다.","검술 기록을 읽는다",null],
 ["hat","해적왕의 밀짚모자","후샤 마을의 기념관에 밀짚모자 루피의 이야기를 담은 전시가 열렸습니다. 전시품이 진품인지에 대해서는 의견이 갈립니다.","옛 모험담을 읽는다",null],
 ["dorry","전설을 기억하는 거인 — 도리","엘바프의 원로 도리가 거대한 술잔을 들어 올립니다. ‘인간들에게는 옛날이겠지만, 내게는 엊그제 같은 일이지.’","옛 시대 이야기를 듣는다",null],
 ["brogy","거인의 오랜 우정 — 브로기","백발이 섞인 브로기가 옛 결투와 밀짚모자 일당을 추억합니다. 자유로운 바다가 된 것이 가장 기쁘다고 합니다.","함께 웃으며 추억한다",null],
 ["hajrudin","엘바프의 원로 — 하이루딘","하이루딘은 새로운 거인 전사들에게 인간과 어인이 동등한 동료라고 가르치고 있습니다.","전사의 가르침을 듣는다",null],
 ["loki","엘바프의 오래된 전사 — 로키","노년의 로키는 옛 시대를 이야기하다가 새로운 전사들이 자기 길을 찾기를 바란다고 말합니다.","조용히 이야기를 듣는다",null]
];
function legacy(row){
 const [id,title,body,action,sd]=row;
 return scene("legacy_"+id,title,body,[choice(action,"지식 +4 · 행복 +3",()=>{data().legacy[id]=true;p.knowledge+=4;p.happiness+=3;if(id==="swords")sk("검술",3);}),choice("기억에 남겨 둔다","행복 +1",()=>{data().legacy[id]=true;p.happiness+=1;})],{callbackValid:()=>valid()&&!data().legacy[id],...(sd?{sdId:sd}:{})});
}
function legacyAllowed(row){const id=row[0];if(data().legacy[id])return false;
 const names={brook:"브룩",dorry:"도리",brogy:"브로기",hajrudin:"하이루딘",loki:"로키"};
 if(names[id]&&(p.npcs||[]).some(n=>(n.dialogueCanonical||n.canonId||n.canonicalId||n.canonical)&&String(n.name).includes(names[id])&&!n.alive))return false;if(["dorry","brogy","hajrudin","loki"].includes(id))return /엘바프/.test(p.place?.name||"")||/엘바프/.test(p.place?.country||"");return true;}
function meeting(c){
 return scene("meet_"+c.id,c.title+" — "+c.name,c.name+"은 "+c.group+"에서 활동하고 있습니다. "+(c.role==="mentor"?"오랜 항해 경험을 이야기하며 젊은 모험가에게 조언을 건넵니다.":"지금의 바다에서 자신이 지키고 싶은 것이 무엇인지 이야기합니다."),[
  choice("이야기를 나눈다","지식 +3 · 관계 +3",()=>{data().met[c.id]=true;p.knowledge+=3;p.relationship+=3;}),
  choice("인사를 하고 떠난다","행복 +1",()=>{data().met[c.id]=true;p.happiness+=1;})
 ],{sdId:c.id,callbackValid:()=>valid()&&!data().met[c.id]});
}
function careerExtra(){
 return choice("새로운 해적단을 창설한다","해적 선장 · 소형 범선",()=>{
  setCareer("해적","해적");p.crew=p.name+" 해적단";p.rankLevel=careerLadder().length-1;p.rankTitle="선장";
  p.vessel=makeVessel("소형 범선");p.vessel.crew=Math.max(4,p.vessel.crew||0);p.ship=p.vessel.name;p.flags.ownCrew=true;gainStanding(6);achieve("미래 해적단 결성");
 });
}
function yearly(){
 const d=data(),out=[];
 if(p.place?.sea&&!d.seas.includes(p.place.sea))d.seas.push(p.place.sea);
 if(!p.dream||p.dream.status!=="진행"){
  if(p.dream?.status!=="달성"&&p.age>=(d.next.dream||0))out.push(dreamOffer());
  else if(p.dream?.status==="달성"&&p.age>p.dream.since+2&&p.age>=(d.next.dream||0)&&DREAM_IDS.some(id=>!dreamWasCompleted(id)))out.push(dreamOffer());
 }else if(DREAMS[p.dream.id]?.done())out.push(dreamDone());
 if(hasDream("future_pirate")){
  const step=d.pirate;
  if(step===PIRATE_STEPS.length&&!missing("pirate",5).length)out.push(finishPirate());
  else if(step<PIRATE_STEPS.length&&!missing("pirate",step).length&&(d.next[PIRATE_STEPS[step]]||0)<=p.age)out.push(fightScene(PIRATE_STEPS[step],"pirate"));
  else out.push(training("pirate"));
 }else if(hasDream("future_sword")){
  const step=d.sword;if(step<SWORD_STEPS.length&&!missing("sword",step).length&&(d.next[SWORD_STEPS[step]]||0)<=p.age)out.push(fightScene(SWORD_STEPS[step],"sword"));else if(step<SWORD_STEPS.length)out.push(training("sword"));
 }else if(hasDream("future_blades")){const x=swordFind();if(x)out.push(x);}
 if(p.status==="해군"){
  const targets=CAST.filter(c=>c.role==="criminal"&&(d.next[c.id]||0)<=p.age&&root.CanonSD?.canEncounter?.(p,c.name)!==false);
  if(targets.length)out.push(fightScene(targets[d.missions%targets.length].id,"navy"));
  if(p.combat>=55&&(p.hakiLv?.무장색||0)<80)out.push(training("pirate"));
 }else if(p.status==="해적"&&!hasDream("future_pirate")&&p.age%3===0){
  const targets=CAST.filter(c=>["emperor","pirate","navy","hunter","criminal"].includes(c.role)&&!d.wins[c.id]&&(d.next[c.id]||0)<=p.age&&root.CanonSD?.canEncounter?.(p,c.name)!==false&&p.combat>=Math.max(35,55-c.base*60));
  if(targets.length)out.push(fightScene(targets[0].id,"encounter"));
 }
 if(hasDream("future_pirate")&&p.status!=="해적"&&p.job!=="구직 준비생")out.push(scene("pirate_career","새로운 해적의 깃발","해적왕을 꿈꾸려면 먼저 자신의 해적단을 이끌어야 합니다.",[careerExtra(),choice("지금의 직업을 유지한다","현재 직업 유지",()=>{})]));
 if(!root.WorldMap?.isSettled()&&(p.age%2===0||hasDream("future_pirate")||hasDream("world_tour")))out.push(sail());
 const memory=LEGACY.find(legacyAllowed);if(memory)out.push(legacy(memory));
 const pool=CAST.filter(c=>!d.met[c.id]);if(pool.length)out.push(meeting(pool[0]));
 return out.filter(Boolean);
}
api.yearly=yearly;api.careerExtra=careerExtra;
api.restore=function(key){
 const k=key.replace(/^toki_future_cast_/,"");
 if(k==="dream")return dreamOffer();if(k==="dream_done"&&p.dream&&DREAMS[p.dream.id])return dreamDone();
 if(k==="sail")return sail();if(k==="pirate_final")return finishPirate();
 if(k==="pirate_career")return scene("pirate_career","새로운 해적의 깃발","해적왕을 꿈꾸려면 먼저 자신의 해적단을 이끌어야 합니다.",[careerExtra(),choice("지금의 직업을 유지한다","현재 직업 유지",()=>{})]);
 if(k.startsWith("train_"))return training(k.slice(6));
 if(k.startsWith("blade_"))return swordFind();
 if(k.startsWith("legacy_")){const r=LEGACY.find(x=>x[0]===k.slice(7));return r?legacy(r):null;}
 if(k.startsWith("meet_")){const c=byId(k.slice(5));return c?meeting(c):null;}
 const match=k.match(/^fight_(pirate|sword|navy|encounter)_(future_.*)$/);return match?fightScene(match[2],match[1]):null;
};
DREAMS.future_pirate={name:"미래의 해적왕이 되기",eligible:()=>active(),progress:()=>active()?data().pirate/6:0,done:()=>active()&&data().pirate>=6,ending:"미래 시대의 해적왕"};
DREAMS.future_sword={name:"미래의 세계 최고의 검사가 되기",eligible:()=>active(),progress:()=>active()?data().sword/4:0,done:()=>active()&&data().sword>=4,ending:"미래 시대의 세계 최고의 검사"};
DREAMS.future_blades={name:"100년 뒤의 명검 수집",eligible:()=>active(),progress:()=>SWORDS.filter(hasAbility).length/SWORDS.length,done:()=>active()&&SWORDS.every(hasAbility),ending:"한 세기를 건넌 명검 수집가"};
const oldSet=setDream;
setDream=function(id){if(active()&&!DREAM_IDS.includes(id))return;if(!active()&&id.startsWith("future_"))return;return oldSet.apply(this,arguments);};
const oldIds=adultDreamIds;
adultDreamIds=function(){return active()?DREAM_IDS.filter(openDream):oldIds.apply(this,arguments).filter(id=>!id.startsWith("future_"));};
const oldGuide=dreamGuidance;
dreamGuidance=function(){
 if(!active()||p.dream?.status!=="진행")return oldGuide.apply(this,arguments);
 const id=p.dream.id,d=data();
 if(id==="future_pirate"){if(d.pirate>=6)return {missing:[],next:"꿈 달성 사건"};return {missing:missing("pirate",d.pirate),next:d.pirate===5?"라프텔로 출항":byId(PIRATE_STEPS[d.pirate]).name+"과의 경쟁"};}
 if(id==="future_sword"){if(d.sword>=4)return {missing:[],next:"꿈 달성 사건"};return {missing:missing("sword",d.sword),next:byId(SWORD_STEPS[d.sword]).name+"과 검술 결투"};}
 if(id==="future_blades")return {missing:SWORDS.filter(x=>!hasAbility(x)),next:"미래 명검 소유자에게 구매"};
 if(id==="family"){const sp=npcById(p.spouseId);return {missing:[...(!sp?.alive?["살아 있는 배우자"]:[]),...(!(p.npcs||[]).some(n=>n.role==="자녀"&&n.alive)?["살아 있는 자녀"]:[]),...(p.age<55?["55세까지 가족과 함께 생활"]:[])],next:!sp?.alive?"일반 인연 및 결혼 사건을 진행하세요.":"배우자와 가족의 인연을 돌보세요."};}
 if(id==="world_tour")return {missing:d.seas.length>=6?[]:["미래에 방문한 해역 "+d.seas.length+"/6"],next:d.seas.length>=6?"꿈 달성 사건":"이어진 바다의 항로 사건에서 새로운 해역을 방문하세요."};
 return oldGuide.apply(this,arguments);
};
const oldWorldTourProgress=DREAMS.world_tour.progress,oldWorldTourDone=DREAMS.world_tour.done;
DREAMS.world_tour.progress=()=>active()?data().seas.length/6:oldWorldTourProgress();
DREAMS.world_tour.done=()=>active()?data().seas.length>=6:oldWorldTourDone();
const oldEmperor=isEmperorFoe;isEmperorFoe=function(foe){return active()?byName(foe)?.role==="emperor":oldEmperor.apply(this,arguments);};
const oldEmperorBattle=isEmperorBattleFoe;isEmperorBattleFoe=function(foe,player=p){return root.FutureTimeRoute?.active(player)?byName(foe)?.role==="emperor":oldEmperorBattle.apply(this,arguments);};
const oldPromotion=currentPromotionRequirements;
currentPromotionRequirements=function(){const q=oldPromotion.apply(this,arguments);if(active()&&q)q.missing=q.missing.filter(x=>x!=="신시대의 시작 소식 이후");return q;};
// 고유 기술은 적 의도 예고와 실제 피해가 동일한 기존 전투 엔진의 객체를 사용한다.
for(const c of CAST.filter(x=>x.role==="emperor"||x.id==="future_blade"||x.id==="future_marshal")){
 TAC_BOSS_KINDS.push(c.id);TAC_PHASES[c.id]=["1단계 — "+c.name,"2단계 — "+c.move+" 해방"];
 TAC_BOSS_TITLE[c.id]=c.role==="emperor"?"사황":c.id==="future_blade"?"세계 최고의 검사":"독립 해군 원수";
 TAC_TRAIT[c.id]="고유 기술은 예고된 뒤 발동합니다. 연속 강타는 하지 않습니다.";
}
const oldKind=tacBossKind;
tacBossKind=function(foe){const c=byName(foe);return c?c.id:oldKind.apply(this,arguments);};
const oldIntent=tacNextIntent;
tacNextIntent=function(st,rng){
 const c=byName(st.foe);if(!c)return oldIntent.apply(this,arguments);
 st.step++;
 const last=st.lastIntentKind,heavy=last==="heavy"||last==="special",phase=st.phase||0;
 const effects={haki:{disrupt:true},dark:{strip:true,seal:1},clubthunder:{guardPierce:.35},thunder:{burn:[.22,2]},laser:{guardPierce:.25},greatslash:{halfBlock:true},wave:{weak:1},blade:{halfBlock:true},dual:{weak:1},shock:{disrupt:true}};
 return tacWeighted(rng,[
 [4,tacI(st,"atk",c.weapon+" 공격",{m:1.0,hits:c.effect==="dual"?2:1})],
 [heavy?0:3,tacI(st,"special",c.move,{m:phase?1.8:1.4,hits:c.effect==="dual"?2:1,eff:effects[c.effect]||{}})],
 [heavy?0:2,tacI(st,"heavy","강력한 "+c.weapon+" 공격",{m:phase?2.05:1.8})],
 [last==="block"?0:2,tacI(st,"block","방어 태세",{b:1.1})]
 ]);
};
})(typeof globalThis!=="undefined"?globalThis:this);
