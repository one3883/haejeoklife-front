/* General-mode player agency. Persistent data is versioned under flags.sandbox. */
(function(root){
"use strict";
const VERSION=1, LIMIT=1;
const protectedPlaces=new Set(["성지 마리조아","임펠다운","임펠 다운","라프텔","리버스 마운틴","오하라","플레반스","에레지아","마린포드","에니에스 로비","G-8 나바론","어인섬","조우","웨더리아","엔젤 아일랜드","에그헤드","엘바프","엘바프 항구","펑크 해저드","쿠라이가나 섬","루스카이나","아마존 릴리","스릴러 바크"]);
const num=x=>Number.isFinite(Number(x))?Number(x):0;
const clamp100=x=>Math.max(0,Math.min(100,x));
const flags=P=>P?.flags||{};
const data=P=>flags(P).sandbox;
function state(P){
  const f=P.flags||(P.flags={});
  const s=f.sandbox||(f.sandbox={v:VERSION,territories:[],bulletins:[],businesses:[],cells:{},usedAge:null,serial:0});
  s.territories=Array.isArray(s.territories)?s.territories:[];
  s.bulletins=Array.isArray(s.bulletins)?s.bulletins:[];
  s.businesses=Array.isArray(s.businesses)?s.businesses:[];
  s.cells=s.cells&&typeof s.cells==="object"?s.cells:{};
  s.serial=num(s.serial);
  return s;
}
function eligible(P){
  return !!P&&!P.story&&!flags(P).storyFinale?.completed&&!flags(P).tokiFuture?.active&&
    P.age>=16&&num(P.health)>0&&!flags(P).pendingDeath&&!flags(P).deathCause?.fatal&&
    !flags(P).impelDown&&!flags(P).cpInfiltration&&!flags(P).cpDispatch&&P.job!=="노예"&&!/수감|노예/.test(P.job||"")&&
    !!P.place?.name;
}
function ordinary(P){return eligible(P)&&!flags(P).retired&&P.job!=="은퇴자";}
function captain(P){return ordinary(P)&&P.status==="해적"&&P.rankTitle==="선장"&&!!P.crew&&
  (flags(P).ownCrew||P.crew===P.name+" 해적단");}
function highPirate(P){return !!(flags(P).emperor||flags(P).pirateKingAchieved);}
function limit(P){return flags(P).pirateKingAchieved?10:flags(P).emperor?6:3;}
function control(P,name){return P?.world?.control?.[name]||null;}
function territories(P){return (data(P)?.territories||[]).filter(t=>t&&t.crew===P.crew&&control(P,t.name)===t.crew);}
function owned(P,name){return !!P&&((territories(P).some(t=>t.name===name))||
  (P.territory===name&&!!P.crew&&control(P,name)===P.crew));}
function territoryCount(P){return territories(P).length+(P.territory&&owned(P,P.territory)&&!territories(P).some(t=>t.name===P.territory)?1:0);}
function normalIsland(P){return !!P?.place?.name&&!protectedPlaces.has(P.place.name)&&
  !["레드라인","특수 장소"].includes(P.place.sea);}
function canOccupy(P,merit){
  return captain(P)&&normalIsland(P)&&!!P.vessel&&num(P.vessel.crew)>=4&&num(merit)>=40&&
    !flags(P).yonkoUnder&&!flags(P).warlord&&!owned(P,P.place.name)&&territoryCount(P)<limit(P)&&
    !P.worldMap?.voyage;
}
function syncPrimary(P){
  if(!data(P))return;
  const list=territories(P);
  P.territory=list.some(t=>t.name===P.territory)?P.territory:(list[0]?.name||null);
}
function migrate(P){
  if(!P||!P.territory||!P.crew||control(P,P.territory)!==P.crew)return;
  const s=state(P);
  if(s.territories.some(t=>t.name===P.territory&&t.crew===P.crew))return;
  s.territories.push({name:P.territory,crew:P.crew,previous:null,policy:"protect",support:65,security:55,garrison:0,base:false,since:P.age});
  removeMod("territory");
}
function controlChanged(P,name,faction){
  const s=data(P);
  if(!s)return;
  const before=s.territories.length;
  s.territories=s.territories.filter(t=>t.name!==name||t.crew===faction);
  if(s.territories.length!==before)syncPrimary(P);
}
function release(P,t,restore=true){
  const s=state(P);
  s.territories=s.territories.filter(x=>x!==t);
  if(control(P,t.name)===t.crew){
    const prev=restore&&t.previous!==t.crew&&!(worldFreed()&&t.previous==="세계정부")?t.previous:null;
    if(prev)setControl(t.name,prev);
    else{
      delete P.world.control[t.name];
      removeMod("ctrl_"+t.name);removeMod("ctrlp_"+t.name);
    }
  }
  syncPrimary(P);
}
function leaveCrew(P){
  if(!P||P.story||flags(P).storyFinale?.completed)return;
  migrate(P);
  for(const t of [...territories(P)])release(P,t);
  if(data(P)){data(P).territories=[];data(P).subordinates=[];}
  P.territory=null;
  removeMod("territory");
}
function territoryNet(t){
  const gross=t.policy==="tribute"?800000:300000;
  const commerce=Math.floor(gross*(0.45+clamp100(num(t.support))/200+clamp100(num(t.security))/250));
  return commerce-num(t.garrison)*18000-(t.base?120000:0);
}
function income(P){
  if(!ordinary(P))return 0;
  let n=captain(P)?territories(P).reduce((sum,t)=>sum+territoryNet(t),0):0;
  if(P.status==="민간인"&&P.job!=="왕")n+=(data(P)?.businesses||[]).length*180000;
  if(P.job==="왕"&&data(P)?.kingPolicy)n+=data(P).kingPolicy==="tax"?600000:data(P).kingPolicy==="trade"?300000:-150000;
  return n;
}
function isNews(x){return /^sandbox_news_/.test(String(x?.key||""));}
function newsScene(item){
  return {key:"sandbox_news_"+item.id,title:"세계의 소식 — "+item.title,body:item.body,choices:null,essential:true,summary:null,
    sandboxSpec:{kind:"news",item:{...item}}};
}
function notice(title,body,immediate=true){
  const s=state(p),item={id:++s.serial,age:p.age,title,body};
  s.bulletins.push(item);
  if(s.bulletins.length>40)s.bulletins.splice(0,s.bulletins.length-40);
  if(immediate&&scenesPending()){
    let at=sceneIndex+1;
    while(at<scenes.length&&/^battle_/.test(String(sceneKey(scenes[at]))))at++;
    scenes.splice(at,0,newsScene(item));
  }else addNews(title+" — "+body);
}
function annual(P){
  if(!P||P.story||flags(P).storyFinale?.completed||root.FutureTimeRoute?.active(P))return;
  if(!data(P)&&!P.territory)return;
  migrate(P);
  const s=data(P);if(!s)return;
  if(!captain(P)&&territories(P).length)leaveCrew(P);
  s.territories=s.territories.filter(t=>control(P,t.name)===t.crew&&t.crew===P.crew);
  syncPrimary(P);
  if(!ordinary(P))return;
  const total=income(P);
  if(total){P.money=num(P.money)+total;log("영토·사업·통치 연간 순수입 "+money(total));}
  for(const t of [...territories(P)]){
    const tribute=t.policy==="tribute";
    t.support=clamp100(num(t.support)+(tribute?-10:5));
    t.security=clamp100(num(t.security)+(num(t.garrison)>=4?5:-3)+(t.base?3:0)+(tribute?-3:1));
    if(P.age-num(t.since)<2)continue;
    const risk=Math.max(.035,Math.min(.32,.09+(100-t.support)*.0016+(100-t.security)*.0010-num(t.garrison)*.004-(highPirate(P)?.035:0)));
    if(Math.random()>=risk)continue;
    const defender=clamp100(t.support*.35+t.security*.4+num(t.garrison)*2.6+(t.base?18:0)+(highPirate(P)?12:0));
    const enemy=worldFreed()||Math.random()<.45?"경쟁 해적단":"세계정부";
    if(Math.random()<Math.max(.15,Math.min(.9,defender/100))){
      t.security=clamp100(t.security-8);
      t.garrison=Math.max(0,num(t.garrison)-1);
      notice(t.name+" 방어 성공",t.crew+"의 현지 수비대와 주민들이 "+enemy+"의 공격을 막아냈습니다.",false);
    }else{
      release(P,t,false);
      if(enemy==="세계정부")setControl(t.name,"세계정부");
      else setControl(t.name,"경쟁 해적단");
      notice(t.name+"의 깃발이 내려가다",t.crew+"의 수비대가 패배해 "+t.name+"의 지배권이 "+enemy+"으로 넘어갔습니다.",false);
    }
  }
}
const definitions={
  train:{label:"수련하기",desc:"체력과 시간을 들여 전투력을 단련"},
  rest:{label:"휴식하기",desc:"건강과 행복 회복"},
  challenge:{label:"강자에게 도전",desc:"지역의 실력자에게 정면 도전"},
  sail:{label:"항해 떠나기",desc:"기존 항로와 항해 위험을 그대로 이용"},
  treasure:{label:"보물 탐색하기",desc:"비용을 들여 보물 단서를 조사"},
  recruit:{label:"동료 모집하기",desc:"선박 정원 내에서 선원 모집"},
  raid:{label:"약탈 계획",desc:"상선 습격 · 현상금과 해군 경계 위험"},
  alliance:{label:"동맹 제안하기",desc:"인근 독립 해적단과 동맹 협상"},
  occupy:{label:"섬 점령하기",desc:"수비대와 싸워 현재 섬의 지배권 확보"},
  protect:{label:"주민 보호",desc:"낮은 공물 · 주민 지지도 회복"},
  tribute:{label:"공물 징수",desc:"높은 수입 · 주민 반발과 탈환 위험"},
  garrison:{label:"현지 수비대 모집",desc:"45만 베리 · 현지 병력 3명"},
  base:{label:"영토 거점 건설",desc:"200만 베리 · 방어력 향상"},
  release:{label:"영토 포기",desc:"지배권을 포기하고 기존 세력 또는 주민에게 반환"},
  fleet:{label:"해군 함대 지휘",desc:"해적 세력을 소탕하고 지역의 안전 확보"},
  navyPolicy:{label:"해군 정책 결정",desc:"강경 토벌 또는 민간인 보호 방침"},
  revoCell:{label:"혁명 거점 설립",desc:"주민 조직과 비밀 정보망 확충"},
  liberate:{label:"국가 해방 작전",desc:"정부 주둔군과 싸워 섬의 지배권 변경"},
  intel:{label:"기밀 정보 수집",desc:"사이퍼 폴 정보 임무 수행"},
  cpOperation:{label:"정부 기밀 작전",desc:"적대 세력의 은신처 제압"},
  noble:{label:"정부 명령 집행",desc:"신의 기사단의 반란 진압 임무"},
  government:{label:"정부 정책 결정",desc:"세계정부의 통상 또는 통제 방침"},
  kingdom:{label:"왕국 통치 방침",desc:"감세·세금·교역 정책 선택"},
  business:{label:"사업 창업",desc:"200만 베리 투자 · 연 18만 베리 수입"},
  emperor:{label:"산하 세력 모집",desc:"사황·해적왕의 독립 해적단 포섭"}
};
const territoryIds=new Set(["protect","tribute","garrison","base","release"]);
function permitted(P,id,context={}){
  if(!eligible(P))return false;
  const rank=num(P.rankLevel),st=P.status,free=context.free===true;
  if(id==="rest")return true;
  if(id==="train"||id==="challenge")return ordinary(P);
  if(id==="sail")return ordinary(P)&&!!P.vessel&&context.sail===true;
  if(id==="treasure")return ordinary(P)&&!["해군","사이퍼 폴","천룡인"].includes(st);
  if(id==="business")return ordinary(P)&&st==="민간인"&&P.job!=="왕"&&!["학생","구직 준비생"].includes(P.job)&&(data(P)?.businesses||[]).length<2;
  if(id==="kingdom")return ordinary(P)&&P.job==="왕"&&!!flags(P).nation;
  if(!ordinary(P))return false;
  if(id==="recruit")return captain(P)&&!!P.vessel&&num(P.vessel.cap)>num(P.vessel.crew);
  if(id==="raid")return st==="해적"&&!flags(P).warlord;
  if(id==="alliance")return captain(P)&&!flags(P).alliance;
  if(id==="occupy")return canOccupy(P,context.merit);
  if(territoryIds.has(id))return captain(P)&&territories(P).some(t=>t.name===context.target);
  if(id==="emperor")return captain(P)&&highPirate(P)&&!flags(P).yonkoUnder&&(data(P)?.subordinates||[]).length<5;
  if(id==="fleet")return st==="해군"&&rank>=8;
  if(id==="navyPolicy")return st==="해군"&&rank>=10;
  if(id==="revoCell")return st==="혁명군"&&rank>=2&&!free&&normalIsland(P);
  if(id==="liberate")return st==="혁명군"&&rank>=4&&!free&&normalIsland(P)&&control(P,P.place.name)!=="혁명군";
  if(id==="intel")return st==="사이퍼 폴"&&rank>=1&&!free;
  if(id==="cpOperation")return st==="사이퍼 폴"&&rank>=4&&!free;
  if(id==="noble")return st==="천룡인"&&rank>=3&&!free;
  if(id==="government")return st==="천룡인"&&rank>=5&&!free;
  return false;
}
function sailChoices(){
  const api=root.IslandRoutes;
  if(!p?.vessel||!api?.applies(p)||api.king(p)||!voyagePlanEligible()||p.worldMap?.voyage)return [];
  return api.choices(p,travelPlaces()).map(r=>({name:r.dest.name,paid:false}));
}
function context(target){return {target,merit:standing(),free:worldFreed(),sail:sailChoices().length>0};}
function liveEligible(){
  return eligible(p)&&!finished&&!lifeResumeUnresolved&&!root.FutureTimeRoute?.active(p)&&
    !root.CipherPol?.spyActive?.()&&!(typeof TAC!=="undefined"&&TAC.active)&&
    !p.worldMap?.voyage&&!document.getElementById("shopOverlay")&&!document.getElementById("companionManagementOverlay");
}
function valid(spec){
  return eligible(p)&&!finished&&!root.FutureTimeRoute?.active(p)&&!root.CipherPol?.spyActive?.()&&
    p.age===spec.age&&p.status===spec.status&&p.job===spec.job&&p.crew===spec.crew&&
    (!spec.local||p.place.name===spec.place)&&permitted(p,spec.id,context(spec.target));
}
function spend(amount){if(num(p.money)<amount)return false;p.money-=amount;return true;}
function win(foe,base,extra={}){return battle({foe,base,loseHp:[8,22],...extra});}
function opt(spec,title,desc,run,amount=0,lock){
  return {title,desc,...(amount?{req:{money:amount}}:{}),_lock:()=>!valid(spec)?"행동 조건이 달라졌습니다":lock?.()||null,
    run:()=>{if(!valid(spec)||lock?.()||num(p.money)<amount)return;run();}};
}
function territoryAt(name){return territories(p).find(t=>t.name===name);}
function conquer(spec){
  if(!canOccupy(p,standing()))return;
  const name=p.place.name,prev=control(p,name);
  if(!win(name+" 수비대",-.05,{crewCombat:true}))return;
  const s=state(p);
  setControl(name,p.crew);
  s.territories.push({name,crew:p.crew,previous:prev,policy:"protect",support:60,security:55,garrison:0,base:false,since:p.age});
  syncPrimary(p);
  gainStanding(8);shiftWorld("piratePower",1);shiftWorld("marineAlert",1);
  achieve("섬을 점령함");log(p.crew+"의 영토가 된 "+name);
  notice(name+"에 새로운 깃발",p.crew+"이(가) "+name+"의 수비대를 꺾고 섬의 지배권을 확보했습니다.");
}
function occupationScene(){
  if(!canOccupy(p,standing()))return null;
  const origin=p.place.name,crew=p.crew;
  return {key:"job_occupy",title:"섬 점령",body:origin+"의 수비대를 제압하면 섬을 영토로 삼을 수 있습니다. 점령 후 주민 보호와 방어를 관리해야 합니다.",
    callbackValid:()=>p.place.name===origin&&p.crew===crew&&canOccupy(p,standing()),
    choices:[{title:"섬을 점령한다",desc:"승리하면 새 영토 · 보복 위험"+oddsText(-.05),run:()=>{if(p.place.name===origin&&p.crew===crew)conquer();}},
      {title:"아직 때가 아니다",desc:"힘을 더 기른다.",run:()=>log("섬 점령을 미룸")} ]};
}
function make(spec){
  if(!spec||spec.kind!=="action"||!definitions[spec.id])return null;
  const id=spec.id,d=definitions[id],c=(title,desc,run,amount=0,lock)=>opt(spec,title,desc,run,amount,lock);
  let body=d.desc, choices=[];
  if(id==="train")choices=[c("전투 수련에 집중한다","전투력 +2 · 건강 -4",()=>{p.combat=clamp100(num(p.combat)+2);p.health-=4;log("스스로 전투 수련을 함");}),
    c("전술과 지식을 익힌다","지식 +3",()=>{p.knowledge+=3;log("전술을 연구함");})];
  if(id==="rest")choices=[c("하루하루 여유를 갖는다","건강 +7 · 행복 +4",()=>{p.health=clamp100(p.health+7);p.happiness=clamp100(p.happiness+4);log("휴식하며 몸을 돌봄");})];
  if(id==="challenge")choices=[c("지역 실력자와 겨룬다","비치명적 도전 · 승리 시 명성 및 공적"+oddsText(.08),()=>{if(win("지역의 무장 실력자",.08,{nonFatal:true})){gainStanding(2);p.reputation+=2;}})];
  if(id==="sail"){
    body="현재 이용 가능한 항로를 선택합니다. 기존 선박의 보급품을 사용하고 항해 중 위험 사건이 발생할 수 있습니다.";
    choices=(spec.routes||[]).map(r=>c(r.name+"(으)로 출항한다",r.paid?"장거리 항로 · 50만 베리":"인접 항로",()=>{
      const dest=travelPlaces().find(x=>x.name===r.name);if(!dest)return;
      if(r.paid&&!spend(root.IslandRoutes.passagePrice))return;
      p.flags.lastVoyagePlan=p.age;voyage(dest,{sandbox:true});
    },r.paid?500000:0,()=>{
      const api=root.IslandRoutes,dest=travelPlaces().find(x=>x.name===r.name);
      if(!dest||!p.vessel||!voyagePlanEligible()||api.king(p)||!(r.paid?api.passageAllowed(p,travelPlaces(),dest):api.allowed(p,travelPlaces(),dest)))return "현재 항로를 이용할 수 없습니다";
      return CrewPolicy.longRouteLock(dest,false)||null;
    }));
  }
  if(id==="treasure")choices=[c("보물 지도를 조사한다","10만 베리 · 성공하면 발견 수입",()=>{if(!spend(100000))return;if(Math.random()<.45){p.money+=ri(200000,800000);log("보물 지도를 따라 작은 보물을 발견함");}else log("보물의 흔적을 찾지 못함");},100000)];
  if(id==="recruit")choices=[c("술집에서 선원을 모집한다","20만 베리 · 정원 내 2~4명",()=>{
    if(!canHireSailors()||!spend(200000))return;
    const v=p.vessel,n=Math.min(v.cap-v.crew,ri(2,4));
    if(n<=0)return;
    if(Math.random()<.55*(root.CompanionManagement?.recruitFactor()??1)){
      const npc=makeNpc({role:"동료",age:ri(18,35),aff:"해적",job:"해적 ("+p.crew+")",power:ri(20,50),rel:ri(50,70)});
      registerCompanionNpc(npc,"직접 선원 모집",false);
    }
    v.crew=Math.min(v.cap,num(v.crew)+n);log("선원 "+n+"명을 모집함");
  },200000)];
  if(id==="raid")choices=[c("상선을 습격한다","승리 시 전리품 · 해군 경계 상승"+oddsText(.15),()=>{
    if(win("상선 호위대",.15,{crewCombat:true})){p.money+=ri(200000,700000);gainStanding(3);shiftWorld("marineAlert",1);shiftWorld("piratePower",1);p.bountyIssued=true;p.bounty=num(p.bounty)+1000000;
      notice("상선 습격 사건",p.crew+" 소속 "+p.name+"의 습격으로 "+p.sea+" 일대 경비가 강화되었습니다.");}
  })];
  if(id==="alliance")choices=[c("인근 독립 해적단에 협력을 제안한다","교섭비 30만 베리 · 명성에 따라 성공",()=>{
    if(!spend(300000))return;
    if(Math.random()<Math.min(.85,.25+standing()/150)){
      p.flags.alliance=spec.ally;gainStanding(2);
      schedule("alliance_betray",ri(2,5),{crew:spec.ally});
      notice("해적 동맹 결성",p.crew+"과 "+spec.ally+"이(가) 동맹을 맺었습니다.");
    }else log(spec.ally+"이(가) 동맹을 거절함");
  },300000)];
  if(id==="occupy")choices=[c("섬을 점령한다","수비대와 전투 · 승리 시 지배권"+oddsText(-.05),()=>conquer(spec))];
  if(territoryIds.has(id)){
    body=spec.target+"의 통치 명령을 내립니다. 현지 수비대가 실행합니다.";
    const t=()=>territoryAt(spec.target);
    if(id==="protect")choices=[c("주민 보호를 우선한다","지지도 +12 · 치안 +5 · 공물 감소",()=>{const x=t();if(!x)return;x.policy="protect";x.support=clamp100(x.support+12);x.security=clamp100(x.security+5);log(x.name+" 주민 보호 정책 시행");})];
    if(id==="tribute")choices=[c("상납금을 높인다","연간 공물 증가 · 지지도 -12",()=>{const x=t();if(!x)return;x.policy="tribute";x.support=clamp100(x.support-12);shiftWorld("unrest",1);log(x.name+" 공물 인상");})];
    if(id==="garrison")choices=[c("현지 수비대 3명을 고용한다","45만 베리 · 선박 정원과 별도",()=>{const x=t();if(!x||x.garrison>=30||!spend(450000))return;x.garrison=Math.min(30,num(x.garrison)+3);x.security=clamp100(x.security+5);log(x.name+" 현지 수비대 증원");},450000,()=>num(t()?.garrison)>=30?"현지 수비대 정원 도달":null)];
    if(id==="base")choices=[c("영토에 방어 거점을 건설한다","200만 베리 · 매년 유지비 12만 베리",()=>{const x=t();if(!x||x.base||!spend(2000000))return;x.base=true;x.security=clamp100(x.security+15);log(x.name+"에 방어 거점 건설");},2000000,()=>t()?.base?"이미 건설했습니다":null)];
    if(id==="release")choices=[c("깃발을 내리고 영토를 반환한다","연간 수입과 통치권 상실",()=>{const x=t();if(!x)return;release(p,x);notice(spec.target+"의 지배권 반환",spec.crew+"이(가) "+spec.target+"의 영토 지배를 종료했습니다.");})];
  }
  if(id==="fleet")choices=[c("해적 함대 토벌을 지휘한다","전투 성공 시 공적 · 해적 세력 약화"+oddsText(-.08),()=>{
    if(win("해적 연합 함대",-.08,{crewCombat:true})){gainStanding(5);p.reputation+=3;shiftWorld("piratePower",-2);
      if(p.flags.navyLastCommandVictoryAge!==p.age){p.flags.navyLastCommandVictoryAge=p.age;p.flags.navyCommandVictories=num(p.flags.navyCommandVictories)+1;}
      notice("해군의 해적 소탕 작전",p.rankTitle+" "+p.name+"이(가) "+p.sea+"에서 해적 함대를 제압했습니다.");}
  })];
  if(id==="navyPolicy")choices=[c("민간인 보호를 최우선으로 한다","치안 · 민간인 관계 개선",()=>{p.flags.navyFaction="온건파";state(p).navyPolicy="protect";shiftWorld("unrest",-2);p.relationship+=3;notice("해군의 민간인 보호 방침",p.rankTitle+" "+p.name+"이(가) 민간인 보호를 작전의 우선 원칙으로 정했습니다.");}),
    c("해적 소탕을 강화한다","해적 세력 약화 · 해군 경계 상승",()=>{p.flags.navyFaction="강경파";state(p).navyPolicy="hardline";shiftWorld("piratePower",-2);shiftWorld("marineAlert",2);notice("해군의 토벌 강화",p.rankTitle+" "+p.name+"의 지시로 해적 토벌이 강화되었습니다.");})];
  if(id==="revoCell")choices=[c("주민을 조직하고 거점을 마련한다","20만 베리 · 현지 조직 +1",()=>{if(!spend(200000))return;const s=state(p);s.cells[spec.place]=Math.min(3,num(s.cells[spec.place])+1);p.flags.revoCells=num(p.flags.revoCells)+1;gainStanding(2);shiftWorld("unrest",1);log(spec.place+"에 혁명군 비밀 거점을 설립함");},200000,()=>num(data(p)?.cells?.[spec.place])>=3?"이미 조직망을 충분히 갖췄습니다":null)];
  if(id==="liberate")choices=[c("현지 주민과 함께 정부군에 맞선다","승리 시 혁명군 해방구"+oddsText(-.12),()=>{if(win("세계정부 현지 주둔군",-.12,{extra:Math.min(.15,num(data(p)?.cells?.[spec.place])*.05)})){setControl(spec.place,"혁명군");gainStanding(7);shiftWorld("unrest",1);notice(spec.place+" 해방",p.name+"이(가) 이끄는 혁명군과 주민들이 정부군을 몰아내고 해방구를 세웠습니다.");}})];
  if(id==="intel")choices=[c("현지 정보망을 조사한다","지식 +3 · 기밀 임무 공적 +2",()=>{p.knowledge+=3;gainStanding(2);log("사이퍼 폴 정보 보고서를 제출함");})];
  if(id==="cpOperation")choices=[c("정부의 적대 세력 은신처를 제압한다","위험한 전투 · 성공 시 임무 공적"+oddsText(-.12),()=>{if(win("정부 적대 조직의 경비대",-.12)){gainStanding(4);p.flags.cpMissionWins=num(p.flags.cpMissionWins)+1;p.flags.cpLoyalty=clamp100(num(p.flags.cpLoyalty??60)+2);shiftWorld("unrest",-1);log("사이퍼 폴 기밀 작전 성공");}})];
  if(id==="noble")choices=[c("반란 진압 부대를 지휘한다","위험한 전투 · 정부 통제 강화"+oddsText(-.18),()=>{if(win("반란군 주력 부대",-.18)){gainStanding(5);shiftWorld("unrest",-2);shiftWorld("marineAlert",1);notice("정부의 진압 명령",p.name+"이(가) 이끄는 신의 기사단의 작전으로 "+p.sea+"의 반란 세력이 약화되었습니다.");}})];
  if(id==="government")choices=[c("가맹국 통상을 지원한다","세계 무역 확대 · 불만 감소",()=>{state(p).governmentPolicy="trade";shiftWorld("trade",2);shiftWorld("unrest",-1);notice("세계정부의 통상 정책",p.name+"의 제안으로 가맹국의 교역 지원이 확대되었습니다.");}),
    c("가맹국의 통제를 강화한다","해군 경계 · 세계 불만 상승",()=>{state(p).governmentPolicy="control";shiftWorld("marineAlert",2);shiftWorld("unrest",2);notice("세계정부의 통제 강화",p.name+"의 명령에 따라 정부의 감시와 경비가 강화되었습니다.");})];
  if(id==="kingdom")choices=[
    c("백성의 세금을 낮춘다","연간 지원비 15만 베리 · 관계 개선",()=>{state(p).kingPolicy="relief";p.relationship+=4;shiftWorld("unrest",-1);notice(flags(p).nation+"의 감세",p.name+"이(가) 백성의 부담을 낮추는 정책을 시행했습니다.");}),
    c("왕국의 세금을 높인다","연간 세수 60만 베리 · 불만 증가",()=>{state(p).kingPolicy="tax";shiftWorld("unrest",1);p.happiness-=2;notice(flags(p).nation+"의 세금 인상",p.name+"이(가) 왕국의 세입을 늘리는 정책을 시행했습니다.");}),
    c("교역을 장려한다","연간 순수입 30만 베리 · 무역 증가",()=>{state(p).kingPolicy="trade";shiftWorld("trade",1);notice(flags(p).nation+"의 교역 확대",p.name+"의 정책으로 왕국의 무역이 활발해졌습니다.");})];
  if(id==="business")choices=[c("현지 사업에 투자한다","200만 베리 · 민간인일 때 연 18만 베리",()=>{if(!spend(2000000))return;const s=state(p);s.businesses.push({name:spec.place+" 사업체",place:spec.place,age:p.age});shiftWorld("trade",1);log(spec.place+"에서 사업체를 창업함");},2000000)];
  if(id==="emperor")choices=[c("독립 해적단에 산하 가입을 제안한다","명성과 협상에 따라 산하 세력 확보",()=>{
    const s=state(p);s.subordinates=s.subordinates||[];
    if(s.subordinates.includes(spec.ally)||s.subordinates.length>=5)return;
    if(Math.random()<Math.min(.85,.35+standing()/150)){s.subordinates.push(spec.ally);gainStanding(2);shiftWorld("piratePower",1);notice("사황 산하 세력 확대",spec.ally+"이(가) "+p.crew+"의 깃발 아래 들어왔습니다.");}else log(spec.ally+"이(가) 산하 가입을 거절함");
  },0,()=>((data(p)?.subordinates||[]).includes(spec.ally)||(data(p)?.subordinates||[]).length>=5)?"더 이상 이 세력을 영입할 수 없습니다":null)];
  choices.push({title:"행동을 보류한다",desc:"올해의 행동 기회는 사용한 것으로 처리됩니다.",run:()=>log(d.label+"을(를) 보류함")});
  return {key:"sandbox_action_"+id,title:"직접 행동 — "+d.label,body,choices,essential:true,
    sandboxSpec:{...spec},callbackValid:()=>valid(spec)};
}
function captureVoyage(type,dest,dg,factory){
  const rolls=[],random=Math.random;let x;
  Math.random=()=>{const n=random();rolls.push(n);return n;};
  try{x=factory();}finally{Math.random=random;}
  x.sandboxSpec={kind:"voyage",type,dest:dest.name,dg,rolls};return x;
}
function restore(d){
  if(d?.sandboxSpec?.kind==="voyage"){
    const v=d.sandboxSpec,dest=travelPlaces().find(x=>x.name===v.dest);
    if(!dest||!p.vessel||!Array.isArray(v.rolls))return null;
    const random=Math.random;let i=0,x;
    Math.random=()=>v.rolls[i++]??.5;
    try{x=v.type==="hazard"?hazardScene(dest,v.dg):v.type==="island"?desertIslandScene():v.type==="arrival"?arrivalScene(dest):null;}finally{Math.random=random;}
    if(!x||x.key!==d.key||i!==v.rolls.length)return null;
    x.sandboxSpec=v;return x;
  }
  if(d?.sandboxSpec?.kind==="news")return newsScene(d.sandboxSpec.item);
  if(d?.sandboxSpec?.kind==="action")return make(d.sandboxSpec);
  return null;
}
function queue(id,target){
  if(!liveEligible()||data(p)?.usedAge===p.age||!permitted(p,id,context(target)))return false;
  migrate(p);
  const spec={kind:"action",id,age:p.age,place:p.place.name,status:p.status,job:p.job,crew:p.crew,target:target||null,
    local:["sail","treasure","recruit","raid","alliance","occupy","challenge","revoCell","liberate","intel","cpOperation","noble","business","emperor"].includes(id)};
  if(id==="sail"){
    spec.routes=sailChoices();
    const api=root.IslandRoutes;
    const passage=api.passages(p,travelPlaces())[0];
    if(passage)spec.routes.push({name:passage.name,paid:true});
  }
  if(id==="alliance"||id==="emperor"){
    const names=["푸른 물결 해적단","붉은 돛 해적단","검은 갈매기 해적단","회색 바다 해적단","폭풍 해적단"];
    spec.ally=names.find(n=>n!==p.crew&&!(data(p)?.subordinates||[]).includes(n))||names[0];
  }
  const x=make(spec);if(!x)return false;
  state(p).usedAge=p.age;
  if(scenesPending()){
    // Only replace an unshown ordinary daily candidate, never a canon/quest/callback scene.
    const slot=scenes.findIndex((q,i)=>i>sceneIndex&&q&&!q.essential&&!q.major&&!q.promotion&&!q.callback&&!q._canonReserved&&!q._canonLocal&&
      q._annualQueued&&annualSceneCategory(q)==="daily"&&annualScenePriority(q)<=1);
    if(slot>=0)scenes.splice(slot,1);
    scenes.splice(sceneIndex+1,0,x);
    log("올해의 직접 행동 예약: "+definitions[id].label);
    saveGame(false);render();
  }else{
    if(!lifeYearReplay||lifeYearReplay.owner!==p||lifeYearReplay.age!==p.age)
      lifeYearReplay={owner:p,age:p.age,start:lifeSaveClone(p),rolls:[],actionOnly:true};
    stopClock();scenes=[x];sceneIndex=0;showScene();
  }
  return true;
}
function text(parent,tag,value,css){
  const el=document.createElement(tag);el.textContent=value;if(css)el.style.cssText=css;parent.appendChild(el);return el;
}
function open(){
  if(!liveEligible())return;
  migrate(p);
  document.getElementById("sandboxActionsOverlay")?.remove();
  const ov=document.createElement("div");ov.id="sandboxActionsOverlay";
  ov.style.cssText="position:fixed;inset:0;z-index:10000;background:#000b;display:flex;align-items:center;justify-content:center;padding:12px";
  const box=document.createElement("section");
  box.className="panel";box.style.cssText="width:min(540px,100%);max-height:88vh;overflow:auto;padding:16px;background:var(--panel,#20232d);border-radius:12px";
  ov.appendChild(box);document.body.appendChild(ov);
  const close=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)close();};
  const head=document.createElement("div");head.style.cssText="display:flex;justify-content:space-between;align-items:center";box.appendChild(head);
  text(head,"h2","직접 행동");const closeBtn=text(head,"button","닫기");closeBtn.className="btn secondary";closeBtn.onclick=close;
  const used=data(p)?.usedAge===p.age;
  text(box,"p",p.place.name+" · "+jobTitle()+" · 올해 남은 행동 "+(used?0:LIMIT)+"/"+LIMIT,"font-size:13px");
  text(box,"p","중요한 사건은 건너뛰지 않습니다. 진행 중인 사건이 끝난 다음 실행되며, 연간 1회 행동할 수 있습니다. 조건이 달라지면 예약이 취소됩니다.","font-size:12px;opacity:.8");
  const addButton=(parent,id,target)=>{
    const b=text(parent,"button",definitions[id].label+" — "+definitions[id].desc);
    b.className="choice";b.style.cssText="display:block;width:100%;text-align:left;margin:5px 0";
    b.disabled=used||!permitted(p,id,context(target));b.onclick=()=>{close();queue(id,target);};
  };
  for(const id of Object.keys(definitions))if(!territoryIds.has(id)&&permitted(p,id,context()))addButton(box,id,null);
  if(captain(p)){
    text(box,"h3","영토 관리 "+territoryCount(p)+"/"+limit(p),"margin:16px 0 6px");
    if(!territories(p).length)text(box,"p","아직 보유 영토가 없습니다.","font-size:13px");
    for(const t of territories(p)){
      const group=document.createElement("div");group.style.cssText="border:1px solid #8886;border-radius:9px;padding:10px;margin:8px 0";box.appendChild(group);
      text(group,"strong",t.name+" · "+(t.policy==="tribute"?"공물 징수":"주민 보호"));
      text(group,"p","지지도 "+t.support+"% · 치안 "+t.security+"% · 현지 수비대 "+t.garrison+"명 · "+(t.base?"거점 있음":"거점 없음")+" · 예상 연간 순수입 "+money(territoryNet(t)),"font-size:12px");
      for(const id of territoryIds)if(!(id==="base"&&t.base)&&!(id==="garrison"&&t.garrison>=30))addButton(group,id,t.name);
    }
  }
  const s=data(p);
  if(s?.businesses?.length)text(box,"p","보유 사업체: "+s.businesses.map(x=>x.name).join(", "),"font-size:13px");
  if(captain(p)&&s?.subordinates?.length)text(box,"p","산하 해적단: "+s.subordinates.join(", "),"font-size:13px");
  if(s?.bulletins?.length){
    text(box,"h3","플레이어가 만든 세계의 소식","margin:16px 0 6px");
    for(const n of s.bulletins.slice(-8).reverse()){
      text(box,"strong",n.age+"세 · "+n.title);text(box,"p",n.body,"font-size:12px;margin:4px 0 12px");
    }
  }
}
function cancelQueued(x){
  if(x?.sandboxSpec?.kind!=="action")return;
  const s=data(p);if(s?.usedAge===p.age){s.usedAge=null;log("행동 조건이 바뀌어 예약을 취소했습니다. 올해 다시 행동할 수 있습니다.");}
}
function refresh(){
  const b=document.getElementById("sandboxActionsBtn");if(!b)return;
  b.hidden=!eligible(p)||finished||!!root.FutureTimeRoute?.active(p);
  b.style.display=b.hidden?"none":"";
  b.disabled=!liveEligible();
  b.textContent="⚓ 행동"+(data(p)?.usedAge===p?.age?" · 사용 완료":"");
}
root.SandboxActions={eligible,captain,limit,territories,owned,canOccupy,permitted,territoryNet,income,controlChanged,leaveCrew,annual,occupationScene,isNews,restore,captureVoyage,cancelQueued,queue,open,refresh};
})(typeof window!=="undefined"?window:globalThis);
