/* Persistent island consequences and a small deterministic naval game. */
(function(root){
"use strict";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),n=v=>Number(v)||0;
const F=P=>P.flags||{}, B=P=>F(P).islandActions;
const protectedNames=new Set(["성지 마리조아","마리조아","마린포드","에니에스 로비","임펠다운","임펠 다운","리버스 마운틴","라프텔","오하라","에레지아","플레반스","펑크 해저드","에그헤드","조우","엘바프","엘바프 항구","아마존 릴리","어인섬","스카이피아","엔젤 아일랜드","어퍼 야드","쿠라이가나 섬","스릴러 바크","G-8 나바론"]);
const PROJECTS={
 port:{name:"항구 확장",price:1800000,years:2,prosperity:18,security:5,approval:12},
 hospital:{name:"병원 설립",price:1400000,years:2,prosperity:5,security:12,approval:18},
 school:{name:"학교 설립",price:1000000,years:2,prosperity:9,security:5,approval:16},
 market:{name:"시장·교역로 개척",price:1200000,years:2,prosperity:20,security:2,approval:10},
 shipyard:{name:"조선소 건설",price:2500000,years:3,prosperity:22,security:6,approval:12},
 guard:{name:"자경단 지원",price:700000,years:1,prosperity:3,security:23,approval:12}
};
function state(P){const f=P.flags||(P.flags={});return f.islandActions||(f.islandActions={v:1,islands:{},history:[],serial:0});}
function existing(P,name=P.place?.name){return B(P)?.islands?.[name]||null;}
function island(P,name=P.place?.name){return existing(P,name)||{prosperity:50,security:50,approval:50,raids:0,buildings:{},project:null,lastFate:null,lastAction:null,lockUntil:0};}
function touch(P,name=P.place.name){const s=state(P);return s.islands[name]||(s.islands[name]=island(P,name));}
function allowed(P){return !!P&&!P.story&&!F(P).storyFinale?.completed&&!F(P).tokiFuture&&!F(P).impelDown&&!F(P).pendingDeath&&!F(P).cpInfiltration&&!F(P).cpDispatch&&!P.worldMap?.voyage&&P.age>=16&&P.health>0&&P.job!=="노예"&&!/수감/.test(P.job||"")&&!!P.place?.name;}
function localAllowed(P){return allowed(P)&&!protectedNames.has(P.place.name)&&!/근해|해역|레드라인|무인도|군함섬 근해/.test(P.place.name)&&P.sea!=="레드라인";}
function canRaid(P){return !root.CompanionDream?.member(P)&&allowed(P)&&localAllowed(P)&&P.status==="해적"&&!!P.vessel&&n(P.vessel.hull)>=8&&n(P.vessel.crew)>=2&&!F(P).warlord&&!F(P).retired;}
function owner(P){return P.status==="해적"&&P.rankTitle==="선장"&&F(P).ownCrew&&P.crew&&!F(P).yonkoUnder&&!F(P).warlord;}
// The existing civilian founding route purchases an unnamed island. Keep it separate
// from canonical map locations and pirate territory rather than overwriting world control.
function royalLand(P){return P.status==="민간인"&&P.job==="왕"&&typeof F(P).nation==="string"&&F(P).nation&&n(F(P).nationStage)>=1&&!F(P).retired?F(P).nation+" 수도 섬":null;}
// A personal floating island is a separate holding, never a canonical location or pirate territory.
const SKY_NAME="나만의 하늘섬",SKY_GOAL=10;
function skyLand(P){return B(P)?.skyIsland?.name===SKY_NAME?SKY_NAME:null;}
function floatAwakened(P){return P?.fruit==="둥실둥실 열매"&&!!F(P).awakened;}
function canSkyManage(P){return allowed(P)&&!!skyLand(P)&&floatAwakened(P);}
function canFoundSky(P){return allowed(P)&&floatAwakened(P)&&!skyLand(P)&&P.age>=n(F(P).skyIslandOfferAfter);}
function skyFlight(P){return B(P)?.skyIsland?.flight||{};}
function canSkyFly(P){const f=skyFlight(P);return canSkyManage(P)&&f.lastAge!==P.age&&!f.pending;}
function managedPlace(P){return royalLand(P)||P.territory||null;}
function manages(P,name=managedPlace(P)){return !!name&&(name===skyLand(P)||name===royalLand(P)||ownsIsland(P,name));}
function managementPolicy(P,name=managedPlace(P)){return name&&(name===skyLand(P)||name===royalLand(P))?"develop":policy(P,name);}
function managerId(P){return royalLand(P)?"royal:"+F(P).nation:P.crew;}
function developmentPlace(P){return royalLand(P)||P.place?.name;}
function current(P,name=P.place?.name){return name&&name===skyLand(P)?P.name:name&&name===royalLand(P)?F(P).nation:P.world?.control?.[name]||"주민 자치";}
function ownsIsland(P,name=P.territory){return !!name&&P.territory===name&&P.status==="해적"&&!!P.crew&&current(P,name)===P.crew;}
function policy(P,name=P.territory){const g=B(P)?.governance;return ownsIsland(P,name)&&g?.place===name&&g.crew===P.crew?g.mode||null:null;}
function canDevelop(P,name=developmentPlace(P)){
 if(name&&name===skyLand(P))return canSkyManage(P);
 if(name!==developmentPlace(P))return false;
 return royalLand(P)?allowed(P):localAllowed(P)&&ownsIsland(P,P.place.name)&&policy(P)==="develop";
}
function facilities(i){return root.IslandDevelopment?.counts(i)||Object.fromEntries(Object.keys(i.buildings||{}).map(k=>[k,1]));}
function tier(i){return root.IslandDevelopment?.tierOf(i)||1;}
function defensePower(i){const b=facilities(i);return Math.round(i.security*.55+Math.min(36,(b.guard||0)*12)+Math.min(66,(b.fortress||0)*22)+Math.min(18,(b.training||0)*6));}
function pending(P){const e=B(P)?.territoryEvent;return e&&manages(P,e.place)&&managementPolicy(P,e.place)==="develop"&&e.crew===managerId(P)?e:null;}
function defenseOdds(P,e,method){const i=island(P,e.place);let power=defensePower(i);
 if(method==="direct"&&P.place?.name===e.place)power+=Math.min(70,n(P.combat)*.65);
 if(method==="crew")power+=Math.min(45,n(P.vessel?.crew)*2);
 if(method==="royalGuard"&&royalLand(P)===e.place)power+=25;
 return clamp(.48+(power-e.threat)/120,.12,.96);
}
function eventOptions(P,e){if(!e)return [];
 if(e.kind==="raid"||e.kind==="revolt")return [
  ...(P.place?.name===e.place?[{id:"direct",title:"직접 섬을 지킨다",desc:"직접 대응 · 성공률 "+Math.round(defenseOdds(P,e,"direct")*100)+"%"}]:[]),
  ...(royalLand(P)===e.place?[{id:"royalGuard",title:"왕실 근위대를 지원한다",desc:"지원 비용 30만 베리 · 성공률 "+Math.round(defenseOdds(P,e,"royalGuard")*100)+"%",cost:300000}]:[]),
  ...(!royalLand(P)&&n(P.vessel?.crew)>=4?[{id:"crew",title:"해적단에 방어를 맡긴다",desc:"지원 비용 30만 베리 · 성공률 "+Math.round(defenseOdds(P,e,"crew")*100)+"%",cost:300000}]:[]),
  {id:"guard",title:"현지 수비대에 맡긴다",desc:"요새와 치안에 따라 방어 · 성공률 "+Math.round(defenseOdds(P,e,"guard")*100)+"%"},
  ...(royalLand(P)===e.place?[]:[{id:"abandon",title:"영토를 포기한다",desc:"영토 및 세수 상실"}])];
 if(e.kind==="trade")return [{id:"invest",title:"무역선을 지원한다",desc:"교역 투자 20만 베리 · 경제 및 교역 보상",cost:200000},{id:"decline",title:"이번에는 보내준다"}];
 if(e.kind==="recruit")return [...(P.place?.name===e.place&&n(P.vessel?.cap)>n(P.vessel?.crew)?[{id:"hire",title:"지원자들을 선원으로 받아들인다",desc:"선원 최대 3명 · 10만 베리",cost:100000}]:[]),{id:"decline",title:"섬에서 일하도록 격려한다"}];
 if(e.kind==="migrate")return [{id:"welcome",title:"이주민 정착을 지원한다",desc:"15만 베리 · 주민 평가 및 경제 상승",cost:150000},{id:"decline",title:"주민들의 자율에 맡긴다"}];
 return [{id:"festival",title:"주민들의 축제를 후원한다",desc:"10만 베리 · 주민 평가 상승",cost:100000},{id:"decline",title:"감사 인사를 전한다"}];
}
const NATION_COST=30000000,EMPEROR_BOUNTY=3000000000;
function pirateNation(P){
 const g=B(P)?.governance,k=B(P)?.pirateNation;
 return k&&g&&k.place===g.place&&k.crew===g.crew&&k.occupationAge===g.age&&ownsIsland(P,k.place)&&policy(P,k.place)==="develop"?k:null;
}
function nationEligible(P){
 return allowed(P)&&P.age>=18&&!F(P).retired&&owner(P)&&canDevelop(P)&&tier(island(P,P.territory))===4&&!pirateNation(P)&&n(P.money)>=NATION_COST;
}
function emperorEligible(P){
 return allowed(P)&&P.age>=18&&!F(P).retired&&owner(P)&&!!pirateNation(P)&&tier(island(P,P.territory))===4&&!F(P).emperor&&!F(P).elderLegacy?.titles?.emperor?.lost&&!F(P).pirateKingAchieved&&!F(P).raftel&&n(P.bounty)>=EMPEROR_BOUNTY;
}
function taxIncome(P,name=managedPlace(P)){const sky=!!name&&name===skyLand(P);
 if(!manages(P,name)||!managementPolicy(P,name)||P.story||F(P).tokiFuture||F(P).storyFinale?.completed||F(P).impelDown||P.job==="노예"||(!sky&&F(P).retired))return 0;
 const i=island(P,name),dev=managementPolicy(P,name)==="develop",count=Array.isArray(i.grid?.tiles)?i.grid.tiles.filter(Boolean).length:Object.keys(i.buildings||{}).length;
 const b=facilities(i);if(sky&&!b.house)return 0;const bonus=dev?Math.min(1000000,(tier(i)-1)*100000+(b.tradeport||0)*120000+(b.palace||0)*100000):0;
 return Math.round((dev?80000:200000)+i.prosperity*(dev?4500:3000)+ (dev?count*25000:0)+bonus);}
function left(P){return B(P)?.usedAge===P.age?0:1;}
function use(P){state(P).usedAge=P.age;}
function mod(i,k,d){i[k]=clamp(n(i[k])+d,0,100);}
function describe(P,name=P.place?.name){
 const i=existing(P,name);if(!i&&!manages(P,name))return "";
 const z=i||island(P,name);
 return (name===skyLand(P)?"공중에 자리 잡은 하늘섬":z.prosperity>=75?"번영하는 항구":z.prosperity<=25?"황폐해진 섬":"평범한 생활권")+" · 치안 "+z.security+" · 경제 "+z.prosperity+" · 주민 평가 "+z.approval+" · 지배: "+current(P,name)+(manages(P,name)?" · "+(managementPolicy(P,name)==="develop"?"직접 발전":managementPolicy(P,name)==="tax"?"세금만 징수":"통치 방침 미정")+" · 연간 세금 "+taxIncome(P,name).toLocaleString()+" 베리"+(managementPolicy(P,name)==="develop"?" · "+(root.IslandDevelopment?.levelName(z,name===skyLand(P))||"작은 마을")+" · 방어력 "+defensePower(z)+(pirateNation(P)?.place===name?" · "+pirateNation(P).name:""):""):"");
}
function incomeFactor(P){const i=existing(P);return !P.story&&i&&P.status==="민간인"?clamp(1+(i.prosperity-50)*.005,.75,1.25):1;}
function frozen(P,name){return (existing(P,name)?.lockUntil||0)>P.age;}
function fateOptions(P,merit,canonicalBlocked){
 if(!localAllowed(P)||canonicalBlocked||!left(P))return [];
 const i=island(P),c=current(P);
 if(i.lockUntil>P.age||P.territory===P.place.name)return [];
 const out=[];
 if(c!=="주민 자치"&&c!=="세계정부"&&c!=="혁명군"&&c!==P.crew&&n(P.combat)>=40)out.push({id:"liberate",name:"지배 세력을 몰아내고 주민에게 돌려주기",cost:300000,control:"주민 자치"});
 if(c!=="세계정부"&&P.status==="해군"&&n(P.rankLevel)>=6)out.push({id:"navy",name:"해군의 보호 아래 두기",cost:500000,control:"세계정부"});
 if(c!=="혁명군"&&P.status==="혁명군"&&n(P.rankLevel)>=2)out.push({id:"revo",name:"혁명군 해방구로 만들기",cost:500000,control:"혁명군"});
 if(c!==P.crew&&owner(P)&&!P.territory&&n(P.vessel?.crew)>=4&&merit>=40)out.push({id:"occupy",name:"자신의 해적단 영토로 점령",cost:500000,control:P.crew});
 return out;
}
function fateOdds(P,i,choice,merit){return clamp(.35+(n(P.combat)-40)/150+merit/350+Math.min(30,n(P.vessel?.crew))/150+(i.approval-50)/300-(i.security-50)/220-(choice.id==="occupy"?.12:0),.12,.85);}
function projectAllowed(P,id){const i=island(P),x=PROJECTS[id];return localAllowed(P)&&left(P)&&!!x&&!i.project&&!i.buildings?.[id]&&n(P.money)>=x.price;}
function create(api){
 const P=()=>api.player(),rnd=()=>api.random?api.random():Math.random();
 function record(p,name,title,body,news=true){
  const s=state(p);s.history.push({age:p.age,place:name,title,body});s.history=s.history.slice(-60);
  api.log(title+" — "+body);if(news)api.news(title+" — "+body);
 }
 function foundSky(){
  const p=P();if(!canFoundSky(p))return false;
  const s=state(p);s.skyIsland={name:SKY_NAME,age:p.age,flight:{best:0,wins:0,attempts:0}};
  const i=touch(p,SKY_NAME);i.prosperity=40;i.security=50;i.approval=50;
  delete p.flags.skyIslandOfferAfter;
  api.achieve?.("나만의 하늘섬을 만들었다");
  record(p,SKY_NAME,"나만의 하늘섬 탄생",p.name+"은(는) 사람이 살지 않는 거대한 암반을 공중에 띄우고 정착지를 만들기로 했습니다.",false);
  return true;
 }
 function postponeSky(){
  const p=P();if(!canFoundSky(p))return false;
  p.flags.skyIslandOfferAfter=p.age+3;return true;
 }
 function startSkyFlight(){
  const p=P();if(!canSkyFly(p))return null;
  const s=state(p),f=s.skyIsland.flight||(s.skyIsland.flight={});
  const spec={id:++s.serial,age:p.age,seed:Math.floor(rnd()*4294967296)>>>0,mastery:clamp(n(p.fruitMastery),0,40)};
  f.lastAge=p.age;f.attempts=n(f.attempts)+1;f.pending=spec;return spec;
 }
 function finishSkyFlight(id,result={}){
  const p=P(),f=skyFlight(p),a=f.pending;if(!a||a.id!==id)return false;
  delete f.pending;
  const passed=clamp(Math.floor(n(result.passed)),0,SKY_GOAL),won=result.won===true&&passed===SKY_GOAL&&a.age===p.age&&canSkyManage(p);
  f.best=Math.max(n(f.best),passed);f.lastResult={age:a.age,passed,won};
  if(won){
   f.wins=n(f.wins)+1;
   const i=touch(p,SKY_NAME);mod(i,"prosperity",4);mod(i,"approval",3);p.happiness=clamp(n(p.happiness)+3,0,100);
   record(p,SKY_NAME,"하늘섬 비행 탐험 성공","산과 새 떼를 피해 새로운 공중 항로를 발견했습니다. 경제 +4, 주민 평가 +3, 행복 +3.",false);
  }else api.log("하늘섬 비행 탐험 — 장애물 "+passed+"/"+SKY_GOAL+"개 통과, 탐험 종료");
  return true;
 }
 function abandonSkyFlight(){const a=skyFlight(P()).pending;return a?finishSkyFlight(a.id,{passed:0,won:false}):false;}
 function foundPirateNation(){
  const p=P();if(!nationEligible(p))return false;
  const s=state(p),place=p.territory,name=p.name+" 해적국";
  p.money-=NATION_COST;
  s.pirateNation={name,place,crew:p.crew,age:p.age,occupationAge:s.governance.age};
  api.achieve?.("해적 국가를 세움");
  record(p,place,"독립 해적 국가 건설",name+"이(가) "+place+"에 건국되었습니다. 해적단과 선장 지위는 유지됩니다.");
  return true;
 }
 function recognizeEmperor(){
  const p=P();if(!emperorEligible(p))return false;
  const k=pirateNation(p);p.flags.emperor=true;
  api.syncEmperor?.();api.achieve?.("사황");
  record(p,k.place,"새로운 바다의 황제 탄생",k.name+"을(를) 이끄는 "+p.name+"이(가) 막대한 현상금과 세력을 인정받아 새로운 사황으로 불리게 되었습니다.");
  return true;
 }
 function beginOccupation(name){
  const p=P();if(!ownsIsland(p,name))return false;
  delete state(p).territoryEvent;delete state(p).pirateNation;
  state(p).governance={place:name,crew:p.crew,mode:null,age:p.age};
  touch(p,name);api.removeTerritoryMod?.();return true;
 }
 function choosePolicy(mode,name=P().territory){
  const p=P();if(!allowed(p)||!ownsIsland(p,name)||policy(p,name)||!["tax","develop"].includes(mode))return false;
  state(p).governance={place:name,crew:p.crew,mode,age:p.age};
  touch(p,name);api.removeTerritoryMod?.();
  record(p,name,"섬의 통치 방침",mode==="tax"?"세금만 걷고 주민의 운영에 맡기기로 했습니다.":"세금을 재투자하며 직접 섬을 발전시키기로 했습니다.",false);return true;
 }
 function startRaid(kind){
  const p=P();if(!canRaid(p)||!left(p)||!["merchant","coast"].includes(kind)||B(p)?.raid)return null;
  const i=touch(p),s=state(p);use(p);p.vessel.food=Math.max(0,n(p.vessel.food)-8);
  const spec={id:++s.serial,age:p.age,place:p.place.name,kind,shipName:p.vessel.name,shipType:p.vessel.type,initialHull:p.vessel.hull,maxHull:p.vessel.maxHull,speed:p.vessel.speed,crew:p.vessel.crew,upgraded:!!p.vessel.upgraded,danger:api.danger(),security:i.security};
  s.raid=spec;return spec;
 }
 function finishRaid(id,result){
  const p=P(),s=B(p),a=s?.raid;if(!a||a.id!==id)return false;
  delete s.raid;
  if(!p.vessel||p.vessel.name!==a.shipName||p.vessel.type!==a.shipType||p.age<a.age)return false;
  const won=result?.won===true,i=touch(p,a.place),damage=clamp(Math.ceil(n(result?.damage)),0,a.initialHull-1);
  p.vessel.hull=Math.max(1,p.vessel.hull-damage);
  if(won){
   const loot=Math.round((a.kind==="coast"?650000:450000)*(1+.25*(a.danger-1))*(.5+i.prosperity/100)*(1+api.merit()/150));
   p.money+=loot;i.raids++;mod(i,"prosperity",a.kind==="coast"?-17:-9);mod(i,"security",-12);mod(i,"approval",-22);
   i.lastRaid=p.age;i.lastAction="약탈";p.flags.plundered=n(p.flags.plundered)+1;
   p.bounty=Math.max(n(p.bounty),1000000)+Math.round(loot*1.4);p.bountyIssued=true;
   api.gain(a.kind==="coast"?6:4);api.shift("marineAlert",1);api.shift("piratePower",1);api.shift("trade",-1);
   record(p,a.place,a.place+" 근해 약탈 피해",p.name+"의 습격으로 "+loot.toLocaleString()+" 베리의 물자가 사라지고 상선과 주민의 피해가 커졌습니다.");
  }else{
   mod(i,"security",4);api.shift("marineAlert",1);
   record(p,a.place,"약탈 실패",a.place+" 근해에서 "+p.name+"의 배가 물러났습니다.",false);
  }
  return true;
 }
 function abandonRaid(){const a=B(P())?.raid;if(!a)return false;return finishRaid(a.id,{won:false,damage:Math.max(1,Math.ceil(a.initialHull*.12))});}
 function fate(id){
  const p=P(),o=fateOptions(p,api.merit(),api.canonicalBlocked()).find(x=>x.id===id);
  if(!o||p.money<o.cost)return false;const i=touch(p),name=p.place.name;use(p);p.money-=o.cost;
  if(rnd()>=fateOdds(p,i,o,api.merit())){
   p.health=Math.max(1,p.health-8);mod(i,"security",-5);
   record(p,name,"섬의 운명 개입 실패","현지 세력의 저항으로 "+p.name+"의 계획이 좌절되었습니다.");return true;
  }
  const before=current(p);api.control(name,o.control);
  i.lastFate={age:p.age,by:p.name,from:before,to:o.control};i.lockUntil=p.age+6;i.lastAction="운명 변경";
  mod(i,"security",id==="occupy"?-6:12);mod(i,"approval",id==="occupy"?-15:22);
  mod(i,"prosperity",id==="occupy"?-5:5);
  if(id==="occupy"){p.territory=name;api.territory(name);beginOccupation(name);api.gain(10);api.achieve("섬을 점령함");api.shift("piratePower",1);}
  else{api.gain(5);api.shift("unrest",id==="revo"?1:-1);api.achieve("섬의 운명을 바꿈");}
  record(p,name,name+"의 새로운 질서",p.name+"의 개입으로 "+before+"에서 "+o.control+"(으)로 지배권이 바뀌었습니다.");return true;
 }
 function develop(id){
  const p=P();if(!projectAllowed(p,id))return false;
  const x=PROJECTS[id],i=touch(p);use(p);p.money-=x.price;i.project={id,due:p.age+x.years,by:p.name};i.lastAction="개발";
  record(p,p.place.name,x.name+" 착공",p.name+"의 지원으로 "+x.years+"년 뒤 완공될 예정입니다.",false);return true;
 }
 // A six-turn construction plan is replayed and priced on commit, not trusted from the UI.
 function ensureRoyal(p){
  const place=royalLand(p);if(!place)return null;
  const s=state(p);if(!s.royalCapital||s.royalCapital.place!==place)s.royalCapital={place,age:p.age};
  return touch(p,place);
 }
 function developGrid(commands,origin,age){
  const p=P(),D=root.IslandDevelopment;
  if(!D||typeof origin!=="string"||!origin||!canDevelop(p,origin)||!left(p)||p.age!==age)return false;
  const plan=D.validate(island(p,origin),origin,commands,n(p.money));if(!plan)return false;
  if(origin===royalLand(p))ensureRoyal(p);
  const i=touch(p,origin);use(p);p.money-=plan.cost;
  i.grid={v:2,tier:tier(i),tiles:plan.tiles};i.buildings=i.buildings||{};
  for(const {k} of plan.added)if(!i.buildings[k])i.buildings[k]={age:p.age,by:p.name};
  for(const [k,v] of Object.entries(plan.effects))mod(i,k,v);
  if(D.upgrade(i))record(p,origin,origin+" 발전 단계 상승",D.levelName(i,origin===skyLand(p))+"(으)로 성장했습니다.");
  i.lastAction="개발";
  if(plan.added.some(x=>["market","port","shipyard","tradeport"].includes(x.k)))api.shift("trade",1);
  const names=plan.added.map(x=>D.facilityName(x.k,origin===skyLand(p))).join(", ");
  record(p,origin,origin+" 섬 발전",p.name+"의 투자로 "+names+" 시설이 완공되었습니다. 경제·치안·주민 생활에 변화가 생겼습니다.");
  return true;
 }
 function resolveTerritoryEvent(id,automatic=false){
  const p=P(),e=pending(p),s=B(p);if(!e||(!automatic&&!allowed(p)))return false;
  const o=eventOptions(p,e).find(x=>x.id===id);if(!o||n(p.money)<(o.cost||0))return false;
  const i=touch(p,e.place);delete s.territoryEvent;p.money-=o.cost||0;
  if(e.kind==="raid"||e.kind==="revolt"){
   const lost=id==="abandon",won=!lost&&e.roll<defenseOdds(p,e,id);
   if(won){mod(i,"security",3);mod(i,"approval",4);api.gain?.(3);record(p,e.place,e.place+" 방어 성공",royalLand(p)===e.place?"왕국의 수비대가 위기를 막아냈습니다.":"수비대와 해적단이 위기를 막아냈습니다.");}
   else{
    mod(i,"security",-12);mod(i,"prosperity",-10);mod(i,"approval",-6);
    if(id==="direct")p.health=Math.max(1,n(p.health)-12);
    if(royalLand(p)===e.place){if(e.roll>.9||i.security<25){mod(i,"prosperity",-10);mod(i,"approval",-8);}record(p,e.place,"왕국 방어 실패","왕국이 습격 피해를 입었습니다. 왕실과 기존 국가 이야기는 유지되며 재건할 수 있습니다.");}
    else if(lost||e.roll>.9||i.security<25){p.territory=null;delete s.governance;delete s.pirateNation;api.removeTerritoryMod?.();api.control(e.place,e.kind==="revolt"||lost?"주민 자치":e.attacker);record(p,e.place,e.place+" 영토 상실","통치권을 잃었습니다. 기존 건물은 섬에 남습니다.");}
    else record(p,e.place,e.place+" 방어 실패","습격 피해가 발생했지만 영토는 유지했습니다.");
   }
  }else if(e.kind==="trade"&&id==="invest"){const reward=350000+Math.min(600000,(facilities(i).tradeport||0)*150000);p.money+=reward;mod(i,"prosperity",5);api.shift?.("trade",1);record(p,e.place,"영토의 무역선","교역 수익 "+reward.toLocaleString()+" 베리를 얻었습니다.",false);}
  else if(e.kind==="recruit"&&id==="hire"){const hired=Math.min(3,n(p.vessel.cap)-n(p.vessel.crew));p.vessel.crew+=hired;record(p,e.place,"영토의 선원 지원",hired+"명이 선원으로 합류했습니다.",false);}
  else if(e.kind==="migrate"&&id==="welcome"){mod(i,"prosperity",4);mod(i,"approval",6);record(p,e.place,"새로운 이주민","정착 지원으로 섬이 활기를 되찾았습니다.",false);}
  else if(e.kind==="festival"&&id==="festival"){mod(i,"approval",8);if(p.place?.name===e.place)p.happiness=clamp(n(p.happiness)+4,0,100);record(p,e.place,"주민들의 축제","주민들의 감사와 지지를 얻었습니다.",false);}
  else{mod(i,"approval",1);record(p,e.place,"영토 소식","주민들의 자율에 맡겼습니다.",false);}
  return true;
 }
 function annualTerritory(p,s){
  const e=pending(p);if(s.territoryEvent&&!e)delete s.territoryEvent;
  if(e){if(p.age-e.age>=2)resolveTerritoryEvent(e.kind==="raid"||e.kind==="revolt"?"guard":"decline",true);return;}
  if(!allowed(p)||F(p).retired||!manages(p)||managementPolicy(p)!=="develop"||p.age-n(royalLand(p)?s.royalCapital?.age:s.governance?.age)<6||p.age-n(s.lastTerritoryEvent)<5)return;
  const place=managedPlace(p),i=touch(p,place),b=facilities(i);
  if(rnd()>=.28)return;
  let kind;
  if(i.approval<30)kind="revolt";
  else if(rnd()<.30)kind="raid";
  else {const pool=["festival"];if(b.market||b.tradeport)pool.push("trade");if(!royalLand(p)&&b.tavern&&p.place?.name===p.territory&&n(p.vessel?.cap)>n(p.vessel?.crew))pool.push("recruit");if(tier(i)>=2)pool.push("migrate");kind=pool[Math.min(pool.length-1,Math.floor(rnd()*pool.length))];}
  s.lastTerritoryEvent=p.age;s.territoryEvent={kind,place,crew:managerId(p),age:p.age,threat:45+tier(i)*8+Math.floor(rnd()*25),roll:rnd(),attacker:royalLand(p)?"적대 해적단":rnd()<.5?"세계정부":"적대 해적단"};
 }
 function annual(){
  const p=P();if(p.story||F(p).storyFinale?.completed||F(p).tokiFuture)return;
  if(royalLand(p))ensureRoyal(p);
  const s=B(p);if(!s||s.lastAnnual===p.age)return;
  if(s.raid)abandonRaid();if(skyFlight(p).pending)abandonSkyFlight();s.lastAnnual=p.age;
  if(s.governance&&!ownsIsland(p,s.governance.place))delete s.governance;
  if(s.pirateNation&&!pirateNation(p))delete s.pirateNation;
  const tax=taxIncome(p);if(tax>0){if(!royalLand(p))api.removeTerritoryMod?.();p.money+=tax;api.log(managedPlace(p)+" 연간 세금 +"+tax.toLocaleString()+" 베리");const i=touch(p,managedPlace(p));if(managementPolicy(p)==="tax"){mod(i,"approval",-1);if(p.age%3===0)mod(i,"prosperity",-1);}}
  const sky=skyLand(p),skyTax=sky?taxIncome(p,sky):0;
  if(skyTax>0){p.money+=skyTax;api.log(sky+" 연간 세금 +"+skyTax.toLocaleString()+" 베리");}
  for(const [name,i] of Object.entries(s.islands)){
   if(i.project&&i.project.due<=p.age){
    const a=i.project,x=PROJECTS[a.id];i.project=null;
    if(x){i.buildings[a.id]={age:p.age,by:a.by};mod(i,"prosperity",x.prosperity);mod(i,"security",x.security);mod(i,"approval",x.approval);api.shift("trade",a.id==="market"||a.id==="port"||a.id==="shipyard"?1:0);record(p,name,name+" "+x.name+" 완공",a.by+"의 투자로 주민 생활과 섬의 기반 시설이 개선되었습니다.");}
   }
   const b=i.buildings||{};
   if(manages(p,name)&&managementPolicy(p,name)==="develop"){
    const D=root.IslandDevelopment,fc=facilities(i);
    if(i.grid&&D){const stats=D.score(i.grid.tiles);if(stats.shortage>0){mod(i,"approval",-Math.min(3,Math.ceil(stats.shortage/8)));mod(i,"prosperity",-1);}}
    if(fc.palace&&i.approval<85)mod(i,"approval",1);
    if(fc.fortress&&i.security<85)mod(i,"security",1);
    if(D?.upgrade(i))record(p,name,name+" 발전 단계 상승",D.levelName(i,name===skyLand(p))+"(으)로 성장했습니다.");
   }
   if(i.prosperity<50&&p.age%3===0)mod(i,"prosperity",2);
   if(i.security<50&&p.age%2===0)mod(i,"security",2);
   if(i.approval<50&&p.age%4===0)mod(i,"approval",1);
   if(p.age%3===0){if(b.port||b.market)mod(i,"prosperity",1);if(b.guard||b.hospital)mod(i,"security",1);}
   if((name===p.place?.name||name===royalLand(p)||(name===skyLand(p)&&canSkyManage(p)))&&!F(p).impelDown&&p.job!=="노예"&&!p.worldMap?.voyage){
    if(b.hospital)p.health=clamp(p.health+2,0,100);
    if(manages(p,name)&&managementPolicy(p,name)==="develop"&&b.shipyard&&p.vessel&&n(p.vessel.maxHull)>0&&p.vessel.hull<p.vessel.maxHull)p.vessel.hull=Math.min(p.vessel.maxHull,n(p.vessel.hull)+Math.max(2,Math.ceil(p.vessel.maxHull*.1)));
    if(b.school)p.knowledge=clamp(n(p.knowledge)+1,0,100);
    if(b.training&&Number.isFinite(p.combat)&&p.combat<100)p.combat=Math.min(100,p.combat+1);
    if(i.prosperity<=30||i.security<=25)p.happiness=clamp(n(p.happiness)-2,0,100);
    else if(i.prosperity>=75&&i.approval>=65)p.happiness=clamp(n(p.happiness)+2,0,100);
   }
  }
  annualTerritory(p,s);
 }
 return {startRaid,finishRaid,abandonRaid,fate,develop,developGrid,beginOccupation,choosePolicy,annual,resolveTerritoryEvent,foundPirateNation,recognizeEmperor,foundSky,postponeSky,startSkyFlight,finishSkyFlight,abandonSkyFlight};
}
const W=520,H=320,TIME=38;
function game(spec){
 const hp=Math.max(12,n(spec.initialHull)),enemyHp=Math.round(24+spec.danger*8+spec.security*.12+(spec.kind==="coast"?8:0));
 return {t:0,status:"play",player:{x:95,y:235,a:-.55,hp,max:hp},enemy:{x:410,y:80,a:2.2,hp:enemyHp,max:enemyHp},shots:[],cool:0,enemyCool:1.4,damage:0,spec};
}
function step(g,input,dt){
 if(g.status!=="play")return g;dt=clamp(dt,0,.05);g.t+=dt;const p=g.player,e=g.enemy,s=g.spec;
 const turn=2.4+(s.upgraded?.25:0),speed=58+n(s.speed)*13+(s.upgraded?8:0);
 // left·right는 true 또는 0~1(키보드는 살짝 누르면 조금만 돈다). aim은 마우스가 가리키는 곳: 그쪽으로 뱃머리를 돌린다.
 let slow=!!input.brake;
 if(input.aim){
  const ax=input.aim.x-p.x,ay=input.aim.y-p.y;
  if(Math.hypot(ax,ay)<26)slow=true;
  else{const w=Math.atan2(ay,ax)-p.a;p.a+=clamp(Math.atan2(Math.sin(w),Math.cos(w)),-turn*dt,turn*dt);}
 }else p.a+=(Number(input.right||0)-Number(input.left||0))*turn*dt;
 function move(o,v){o.x=clamp(o.x+Math.cos(o.a)*v*dt,17,W-17);o.y=clamp(o.y+Math.sin(o.a)*v*dt,17,H-17);}
 move(p,slow?speed*.35:speed);
 const desired=Math.atan2(p.y-e.y,p.x-e.x),d=Math.hypot(p.x-e.x,p.y-e.y);
 const target=desired+(d<115?1.1:0),delta=Math.atan2(Math.sin(target-e.a),Math.cos(target-e.a));e.a+=clamp(delta,-1.65*dt,1.65*dt);move(e,48+s.danger*7);
 const fire=(o,a,owner,damage)=>g.shots.push({x:o.x+Math.cos(a)*16,y:o.y+Math.sin(a)*16,vx:Math.cos(a)*270,vy:Math.sin(a)*270,life:.95,owner,damage});
 g.cool=Math.max(0,g.cool-dt);g.enemyCool-=dt;
 if(input.fire&&g.cool<=0){const dmg=8+Math.min(10,Math.floor(n(s.crew)/5))+(s.upgraded?2:0);fire(p,gun(g,1,input.arc),"p",dmg);fire(p,gun(g,-1,input.arc),"p",dmg);g.cool=Math.max(.55,1.1-n(s.crew)*.006);}
 if(g.enemyCool<=0&&d<235){fire(e,desired,"e",3+s.danger);g.enemyCool=1.55;}
 for(const q of g.shots){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;const o=q.owner==="p"?e:p;if(q.life>0&&Math.hypot(q.x-o.x,q.y-o.y)<20){o.hp=Math.max(0,o.hp-q.damage);if(q.owner==="e")g.damage+=q.damage;q.life=0;}}
 g.shots=g.shots.filter(q=>q.life>0&&q.x>=0&&q.x<=W&&q.y>=0&&q.y<=H);
 if(e.hp<=0)g.status="won";else if(p.hp<=0||g.t>=TIME)g.status="lost";
 return g;
}
/* 포문이 향하는 각도. arc(라디안)만큼은 포가 배 옆면에서 적의 앞길 쪽으로 스스로 돌아간다. 0이면 옆면 그대로. */
function gun(g,side,arc=0){
 const p=g.player,e=g.enemy,a=p.a+side*Math.PI/2;if(!arc)return a;
 const ev=48+g.spec.danger*7;let x=e.x,y=e.y;
 for(let k=0;k<3;k++){const t=Math.hypot(x-p.x,y-p.y)/270;x=clamp(e.x+Math.cos(e.a)*ev*t,17,W-17);y=clamp(e.y+Math.sin(e.a)*ev*t,17,H-17);}
 const w=Math.atan2(y-p.y,x-p.x)-a,d=Math.atan2(Math.sin(w),Math.cos(w));
 return Math.abs(d)>1.2?a:a+clamp(d,-arc,arc);
}
/* 지금 쏘면 맞을 쪽(1·-1, 없으면 0). 화면의 조준선 표시용이며 판정은 step이 한다. */
function broadside(g,arc=0){
 const p=g.player,e=g.enemy,ev=48+g.spec.danger*7;
 for(const side of [1,-1]){const a=gun(g,side,arc);for(let t=.03;t<.95;t+=.03){
  const x=p.x+Math.cos(a)*(16+270*t),y=p.y+Math.sin(a)*(16+270*t);
  if(x<0||x>W||y<0||y>H)break;
  if(Math.hypot(x-clamp(e.x+Math.cos(e.a)*ev*t,17,W-17),y-clamp(e.y+Math.sin(e.a)*ev*t,17,H-17))<17)return side;
 }}
 return 0;
}
root.IslandActionCore={create,allowed,localAllowed,canRaid,ownsIsland,policy,canDevelop,taxIncome,left,island,existing,current,describe,projectAllowed,fateOptions,fateOdds,incomeFactor,frozen,facilities,tier,defensePower,pending,eventOptions,defenseOdds,royalLand,skyLand,canFoundSky,canSkyManage,canSkyFly,skyFlight,SKY_NAME,SKY_GOAL,managedPlace,manages,managementPolicy,developmentPlace,pirateNation,nationEligible,emperorEligible,NATION_COST,EMPEROR_BOUNTY,PROJECTS,game,step,gun,broadside,W,H,TIME};
if(typeof module!=="undefined"&&module.exports)module.exports=root.IslandActionCore;
})(typeof window!=="undefined"?window:globalThis);
