/* First-version captain policies. Persistent state lives under existing p.flags. */
const CrewPolicy = (() => {
  const policies = {
    protect: { name: "동료를 지키는 해적단", focus: "동료 구조·호위", desc: "선원의 안전을 챙긴다 · 구조 사건", title: "돌아오지 못한 선원" },
    infamy: { name: "악명을 떨치는 해적단", focus: "강적에게 도전", desc: "강적에게 도전한다 · 추격 위험", title: "깃발을 건 결투" },
    family: { name: "가족을 꾸리는 해적단", focus: "새 식구·거점 돌보기", desc: "거점과 식구를 돌본다 · 유지비", title: "갈 곳 없는 식구" },
  };
  // Explicit known ports, rather than treating inland villages or restricted facilities as ports.
  const ports = new Set(["후샤 마을", "시모츠키 마을", "오렌지 마을", "시롭 마을", "코코야시 마을", "발라티에", "미니언 섬", "루브닐 왕국", "바테리라", "소르베 왕국", "토리노 왕국", "나노하나", "드럼섬", "워터 세븐", "롱 링 롱 랜드", "어인섬", "드레스로자 왕도", "프로덴스 왕국", "엘바프 항구", "스파 아일랜드"]);
  const owns = () => !!p && p.status === "해적" && p.rankTitle === "선장" && p.age >= 16 && p.crew === `${p.name} 해적단` && !p.flags?.retired && !p.flags?.impelDown && p.job !== "노예" && !p.flags?.storyMode;
  const state = () => p?.flags?.crewPolicy;
  const active = () => owns() && !!policies[state()?.id] && state().crew === p.crew;
  const safe = (d = p.place) => !!d && ports.has(d.name) && !["해군", "세계정부"].includes(getControl(d.name)) && !p.flags?.impelDown;
  const nearby = () => travelPlaces().filter(d => d.name !== p.place.name && d.sea === p.sea && safe(d)).sort((a,b) => a.name.localeCompare(b.name,"ko"))[0];
  const members = () => (p.npcs || []).filter(n => n.alive && !n.dialogueCanonical && n.partyName === p.crew && (n.isCrewCompanion || (p.flags.crewCompanions || []).includes(n.id)) && n.role === "동료" && (!window.WorldMap || window.WorldMap.present(n)));
  const cost = n => { const paid = Math.min(Math.max(0,p.money || 0),n); p.money -= paid; return paid; };
  const note = s => log(s);
  const addMember = (job, focus, power, source, fromExisting = false) => {
    if (!p.vessel || (!fromExisting && (shipCrewFull() || !(window.CompanionManagement?.canRecruit()??true)))) return null;
    if(fromExisting&&!(window.CompanionManagement?.canNameExisting()??true))return null;
    // Naming an existing sailor is not recruiting a new berth.
    const n = makeNpc({role:fromExisting?"친구":"동료", age:ri(18,34), aff:"해적", job, power, rel:72});
    if(fromExisting)n.role="동료";
    n.companionFocus = focus;
    return registerCompanionNpc(n,source,!fromExisting);
  };
  // Existing anonymous crew are not counted twice when given a name.
  const anonymous = () => (p.vessel?.crew || 0) > (p.npcs || []).filter(n=>n.alive && (n.isCrewCompanion || (p.flags.crewCompanions || []).includes(n.id)) && n.partyName===p.crew).length;
  const witness = () => members()[0] || (anonymous() ? addMember("항해사","항해술",28,"기존 선원",true) : null);
  const depart = n => {
    if (!n || !members().includes(n)) return false;
    n.isCrewCompanion = false;
    p.flags.crewCompanions = (p.flags.crewCompanions || []).filter(id => id !== n.id);
    n.partyName = null; n.role = "친구"; n.aff = "민간인"; n.job = "민간인";
    n.mapFollow = false; n.home = p.place.name; n.rel = Math.min(n.rel,35);
    if (p.vessel) p.vessel.crew = Math.max(0,p.vessel.crew-1);
    npcStory(n,"선장의 선택에 동의하지 못해 해적단을 떠남");
    state().departed.push(n.name);
    return true;
  };
  const chosen = () => active() && state().repDone;
  const validAt = (id,port) => active() && state().id === id && p.place.name === port && !!p.vessel && safe();
  const scene = (key,title,body,choices,valid,extra={}) => ({key,title,body,choices,minAge:16,cooldown:99,keep:true,maxPerLife:1,callbackValid:valid,...extra});
  const escape = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"})[c]);
  const choice = (title,desc,run,req) => ({title:escape(title),desc:escape(desc),run,...(req?{req}:{})});
  const selection = () => {
    if (!owns() || state() || !p.vessel) return null;
    const valid = () => owns() && !state() && !!p.vessel && (!!p.flags.crewPolicyFounding || safe());
    if (!valid()) return null;
    return scene("crew_policy_found","우리의 깃발",`${p.crew}의 선원들이 당신 앞에 모였습니다. 어떤 바다를 향할지보다 어떤 해적단이 될지가 먼저라는 이야기가 나옵니다. 당신은 이 깃발 아래 무엇을 약속할까요?`,[
      choice(policies.protect.name,"구조·호위 · 동료의 안전 우선",()=>select("protect")),
      choice(policies.infamy.name,"강적 도전 · 추격과 이탈 위험",()=>select("infamy")),
      choice(policies.family.name,"식구와 거점 · 보급과 돌봄",()=>select("family"))
    ],valid,{essential:true,major:true,minAge:16});
  };
  function select(id) {
    if (!owns() || state() || !policies[id]) return;
    p.flags.ownCrew = true;
    p.flags.crewPolicy = {v:1,id,crew:p.crew,chosenAt:p.age,repDone:false,crisisDone:false,rescued:[],departed:[],familyIds:[],base:null,route:null,heatUntil:0,record:"아직 방침을 실천할 기회를 만나지 못함"};
    delete p.flags.crewPolicyFounding;
    note(`${p.crew}의 방침을 '${policies[id].name}'으로 정함`);
  }
  function queueSelection(founding=false) {
    if (!owns() || state()) return;
    if (founding) p.flags.crewPolicyFounding = true;
    const s = selection();
    if (s && !scenes.slice(sceneIndex+1).some(x=>x.key===s.key)) scenes.splice(sceneIndex+1,0,s);
  }
  function focusOptions() {
    if (!active()) return {};
    const s = state(), spec = policies[s.id];
    return {[spec.focus]: {desc: s.repDone && s.crisisDone ? (s.id === "protect" ? "선원 보급에 비용 사용" : s.id === "infamy" ? "악명↑ · 추격 위험" : "거점 유지비 · 현지 보급") : spec.desc, effect:()=>{
      if (!active() || !p.vessel) return;
      if (s.id === "protect") {
        if (cost(15000) === 15000) p.vessel.food = Math.min(100,p.vessel.food+8);
      } else if (s.id === "infamy") {
        if (s.repDone) { gainStanding(1); s.heatUntil=Math.max(s.heatUntil,p.age+1); }
      } else if (s.base && p.place.name === s.base) {
        if (cost(20000) === 20000) p.vessel.food = Math.min(100,p.vessel.food+15);
      }
    }}};
  }
  function representative() {
    if (!active() || !p.vessel || !safe() || state().repDone || p.focus !== policies[state().id].focus) return null;
    const s=state(), id=s.id, port=p.place.name, target=nearby();
    const done = result => {s.repDone=true;s.repAt=p.age;s.record=result;note(result);};
    const valid=()=>validAt(id,port)&&!state().repDone&&(id!=="infamy"||!shipCrewFull()&&(window.CompanionManagement?.canRecruit()??true));
    if(!valid())return null;
    if (id === "protect") {
      if ((!members().length && !anonymous()) || !target) return null;
      const n=members()[0], name=n?.name || "갑판원";
      const rescueValid=()=>valid()&&(!n||members().includes(n))&&(!!n||anonymous());
      return scene("crew_policy_protect",policies[id].title,`출항을 앞두고 ${name}의 소식이 끊겼습니다. 다른 선원들은 화물을 싣고 먼저 떠나자고 합니다. 한밤중까지 수색하면 거래 약속을 놓칠 수도 있습니다.`,[
        choice("거래를 포기하고 수색한다","구조비 6만 베리 · 선원 유지 · 안전 항로",()=>{if(!rescueValid())return;const m=n||witness();cost(60000);p.vessel.food=Math.max(0,p.vessel.food-15);if(m){m.rel=Math.min(100,m.rel+8);m.lastSeen=p.age;npcStory(m,"선장이 끝까지 찾아 구조함");s.rescued.push(m.id);}s.route=target.name;done(`${m?.name||name}의 구조를 위해 거래를 포기함`);},{money:60000}),
        choice("구조를 현지인에게 맡긴다","비용 절약 · 선원 이탈",()=>{if(!rescueValid())return;const m=n||witness();if(m)depart(m);done(`${m?.name||name}의 구조를 맡기고 출항을 준비함`);})
      ],rescueValid);
    }
    if (id === "infamy") {
      return scene("crew_policy_infamy",policies[id].title,"항구에 이름난 검객이 당신의 깃발을 보고 도전장을 건넵니다. 승부를 구경하려는 사람들이 모이고, 싸움을 좇는 떠돌이도 관심을 보입니다. 부상과 추격을 감수하고 결투할까요?",[
        choice("깃발을 걸고 결투한다","승리 시 영입 · 부상과 추격",()=>{if(!valid())return;done("강적에게 깃발을 걸고 도전함");s.heatUntil=p.age+3;battle({foe:"항구의 떠돌이 검객",base:Math.max(-0.15,0.12-localTier()*0.06),nonFatal:true,loseHp:[8,16],win:()=>{gainStanding(6);const n=addMember("검사","검술",48,"해적단의 악명을 듣고 합류");done(n?`${n.name}의 영입으로 강적을 찾는 해적단이 됨`:"결투에서 승리해 이름을 알림");},lose:()=>{done("강적에게 도전했으나 패배해 물러남");}});}),
        choice("결투 대신 항해를 준비한다","부상 없음 · 영입 기회 포기",()=>{if(valid())done("결투를 거절하고 선원들의 안전을 택함");})
      ],valid);
    }
    return scene("crew_policy_family",policies[id].title,"부두 한쪽의 낡은 창고에 집을 잃은 사람들이 머물고 있습니다. 그중 한 조선공은 바다에서 일할 곳을 찾고 있습니다. 당신의 깃발 아래 그들을 받아들일 자리를 마련할 수 있습니다.",[
      choice("창고를 고쳐 식구를 맞는다","수리비 10만 베리 · 새 식구와 보급 거점",()=>{if(!valid())return;cost(100000);s.base=port;const n=makeNpc({role:"친구",title:"거점 식구",age:ri(20,45),aff:"민간인",job:"보급 담당",rel:75});n.home=port;n.mapFollow=false;s.familyIds.push(n.id);npcStory(n,"해적단의 거점에서 새로운 식구로 살아감");const m=addMember("조선공","제작",25,"새 식구의 소개");done(`${port}에 ${n.name}${m?`·${m.name}`:""}의 돌아갈 곳을 마련함`);},{money:100000}),
      choice("보급품을 나누고 길을 떠난다","작은 지원 · 거점은 생기지 않음",()=>{if(!valid())return;cost(15000);done("갈 곳 없는 사람들에게 보급품을 나누고 떠남");})
    ],valid);
  }
  function crisis() {
    if (!chosen() || !p.vessel || !safe() || state().crisisDone || (!members().length && !anonymous()) || p.age <= (state().repAt ?? state().chosenAt)) return null;
    const s=state(),id=s.id,port=p.place.name,target=nearby();if(!target)return null;
    const n=members()[0],name=n?.name || "갑판원";
    const valid=()=>validAt(id,port)&&!state().crisisDone&&!!p.vessel.crew&&(!n||members().includes(n));
    const done=result=>{s.crisisDone=true;s.record=result;note(result);};
    const named=()=>n||witness();
    const common=choice("화물을 버리고 모두 우회한다","화물 손실 · 단원 유지",()=>{if(!valid())return;cost(80000);p.vessel.food=Math.max(0,p.vessel.food-20);done("화물을 포기하고 선원 전원을 데리고 봉쇄를 피함");});
    const abandon=choice("먼저 빠져나가 기회를 잡는다",`${name} 이탈 · 비용 절약`,()=>{if(!valid())return;const m=named();if(m)depart(m);done(`${m?.name||name}${eul(m?.name||name)} 두고 봉쇄를 빠져나감`);});
    let special;
    if(id==="protect") special=choice("뒤처진 선원을 데리러 돌아간다","구조비 10만 베리 · 식량 소모 · 안전 항로",()=>{if(!valid())return;const m=named();cost(100000);p.vessel.food=Math.max(0,p.vessel.food-25);if(m){m.rel=Math.min(100,m.rel+10);m.lastSeen=p.age;npcStory(m,"봉쇄 속에서 선장이 돌아와 구해 줌");if(!s.rescued.includes(m.id))s.rescued.push(m.id);}s.route=target.name;done(`${m?.name||name}${eul(m?.name||name)} 구하고 ${target.name} 우회 항로를 확보함`);},{money:100000});
    else if(id==="infamy") special=choice("봉쇄를 정면으로 뚫는다",`${name} 이탈 · 추격 3년`,()=>{if(!valid())return;const m=named();if(m)depart(m);p.health-=10;p.vessel.food=Math.max(0,p.vessel.food-15);gainStanding(7);s.heatUntil=p.age+3;s.route=target.name;const recruit=addMember("격투가","전투",50,"봉쇄 돌파의 악명을 듣고 합류");done(`봉쇄를 돌파해 ${m?.name||name}${eul(m?.name||name)} 잃고 ${recruit?recruit.name+eul(recruit.name)+" 영입함":"경쟁 해적단의 도전 항로를 얻음"}`);});
    else special=choice("주민과 함께 피난처를 마련한다","피난비 10만 베리 · 다음 해까지 먼 항해 제한",()=>{if(!valid())return;cost(100000);p.vessel.food=Math.max(0,p.vessel.food-30);s.base=s.base||port;s.route=null;s.careUntil=p.age+2;let m=(p.npcs||[]).find(x=>s.familyIds.includes(x.id)&&x.alive&&x.home===port);if(!m){m=makeNpc({role:"친구",title:"거점 식구",age:ri(20,45),aff:"민간인",job:"보급 담당",rel:75});m.home=port;m.mapFollow=false;s.familyIds.push(m.id);}npcStory(m,"봉쇄 때 해적단과 함께 주민들의 피난처를 마련함");done(`${m.name}${wa(m.name)} 주민을 지키고 ${s.base}의 보급 거점을 유지함`);},{money:100000});
    return scene("crew_policy_crisis","봉쇄된 항구",`경쟁 해적단의 배들이 ${port}의 출구를 가로막았습니다. 뒤처진 ${name}이 부두 쪽에 남아 있고 주민들도 피난처를 찾습니다. 화물과 사람, 깃발의 명성을 모두 지키기는 어렵습니다.`,[special,common,abandon],valid);
  }
  function annualScene() {
    if (!owns() || !p.vessel || p.worldMap?.voyage) return null;
    if (!state()) return selection();
    if (!active()) return null;
    const s=state();
    return s.repDone ? crisis() : representative();
  }
  function longRouteLock(dest,kingRoute) {return !kingRoute && active() && state().id==="family" && state().careUntil>p.age && dest.sea!==p.sea ? "거점 피난을 돌보는 동안 먼 바다로 갈 수 없습니다" : null;}
  function routeChoices(ch, kingRoute) {
    if (!active() || !p.vessel || kingRoute) return;
    const s=state(), dest=travelPlaces().find(d=>d.name===(s.id==="family"?s.base:s.route));
    if (!dest || dest.name===p.place.name || !safe(dest)) return;
    if (s.id!=="family" && dest.sea!==p.sea) return;
    const label=s.id==="protect"?"구조로 얻은 안전 항로":s.id==="infamy"?"경쟁 해적단의 도전 항로":"식구가 있는 보급 거점";
    const c=choice(`${label}로 ${dest.name}에 간다`,s.id==="infamy"?"경쟁 해적단과 전투 · 패배 시 출항 실패":s.id==="family"?"거점 도착 시 보급":"항해 위험 감소",()=>{
      if(!active() || !p.vessel || !safe(dest) || longRouteLock(dest,kingRoute))return;
      if(s.id==="infamy") {
        s.heatUntil=Math.max(s.heatUntil,p.age+2);
        battle({foe:"도전 항로의 경쟁 해적단",base:Math.max(-0.18,0.04-localTier()*0.06),nonFatal:true,loseHp:[10,20],win:()=>{gainStanding(5);voyage(dest);},lose:()=>note("경쟁 해적단에 막혀 출항하지 못함")});
      } else voyage(dest,{safer:s.id==="protect"});
    });
    c._lock=()=>longRouteLock(dest,kingRoute);
    ch.push(c);
  }
  function kingVoyage(){return p.dream?.id==="pirate_king" && p.dream.status==="진행" && (p.flags.pirateKingSagaStage||0)>=5 && (p.flags.pirateKingSagaStage||0)<10;}
  function heat(kingRoute=kingVoyage()){return !kingRoute && active() && state().id==="infamy" && state().heatUntil>p.age ? 1:0;}
  function onArrival(dest) {
    if (!owns() || !safe(dest)) return;
    if (!state()) {queueSelection();return;}
    if (active() && state().id==="family" && state().base===dest.name && p.vessel) {
      const s=state();if(s.lastSupplyAt===p.age)return;
      s.lastSupplyAt=p.age;p.vessel.food=Math.min(100,p.vessel.food+35);note(`${dest.name}의 식구들에게 보급을 받음`);
    }
  }
  function summary() {
    const s=state();if(!s||!policies[s.id])return "";
    const left=(p.npcs||[]).filter(n=>n.alive&&n.partyName===s.crew&&(n.isCrewCompanion||(p.flags.crewCompanions||[]).includes(n.id))).map(n=>n.name);
    const rescued=(p.npcs||[]).filter(n=>s.rescued.includes(n.id)).map(n=>n.name);
    const family=(p.npcs||[]).filter(n=>s.familyIds.includes(n.id)&&n.alive).map(n=>n.name+(n.home&&n.home!==s.base?`(${n.home})`:""));
    return `\n\n【내 해적단】 ${policies[s.id].name} — ${s.record} · 남은 동료 ${left.join(", ")||"없음"}${rescued.length?` · 구한 선원 ${rescued.join(", ")}`:""}${s.departed.length?` · 떠난 동료 ${s.departed.join(", ")}`:""}${s.base?` · 거점 ${s.base}(${family.join(", ")||"식구 없음"})`:""}${s.route?` · 확보 항로 ${s.route}`:""}`;
  }
  return {owns,active,selection,queueSelection,focusOptions,annualScene,routeChoices,longRouteLock,heat,onArrival,summary,representative,crisis};
})();
