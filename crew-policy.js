/* First-version captain policies. Persistent state lives under existing p.flags. */
const CrewPolicy = (() => {
  const policies = {
    protect: { name: "동료를 지키는 해적단", focus: "동료 구조·호위", desc: "선원의 안전을 챙긴다 · 구조 사건", title: "돌아오지 못한 선원" },
    infamy: { name: "악명을 떨치는 해적단", focus: "강적에게 도전", desc: "강적에게 도전한다 · 추격 위험", title: "깃발을 건 결투" },
    family: { name: "가족을 꾸리는 해적단", focus: "새 식구·거점 돌보기", desc: "거점과 식구를 돌본다 · 유지비", title: "갈 곳 없는 식구" },
    // 네임드 조우 동료 영입(named-recruit.js)은 이 방침의 선장만 할 수 있다.
    recruit: { name: "인재를 모으는 해적단", focus: "이름난 인물 수소문", desc: "원작 인물의 행방을 찾음 · 정보비", title: "소문 속의 실력자" },
  };
  // 이름난 인물 영입 확률 보너스(수소문·연줄). named-recruit.js가 읽는다.
  const scoutBonus = () => active() && state().id === "recruit" ? (state().scoutUntil > p.age ? .05 : 0) + (state().contacts ? .05 : 0) : 0;
  // Explicit known ports, rather than treating inland villages or restricted facilities as ports.
  const ports = new Set(["후샤 마을", "시모츠키 마을", "오렌지 마을", "시롭 마을", "코코야시 마을", "발라티에", "미니언 섬", "루브닐 왕국", "바테리라", "소르베 왕국", "토리노 왕국", "나노하나", "드럼섬", "워터 세븐", "롱 링 롱 랜드", "어인섬", "드레스로자 왕도", "프로덴스 왕국", "엘바프 항구", "스파 아일랜드"]);
  const owns = () => !!p && p.status === "해적" && p.rankTitle === "선장" && p.age >= 16 && (p.crew === `${p.name} 해적단` || !!p.crew && p.crew === window.CanonLife?.current?.(p)?.crew) && !p.flags?.retired && !p.flags?.impelDown && p.job !== "노예" && !p.flags?.storyMode;
  const state = () => p?.flags?.crewPolicy;
  const active = () => owns() && !!policies[state()?.id] && state().crew === p.crew;
  const safe = (d = p.place) => !!d && ports.has(d.name) && !["해군", "세계정부"].includes(getControl(d.name)) && !p.flags?.impelDown;
  const nearby = () => travelPlaces().filter(d => d.name !== p.place.name && d.sea === p.sea && safe(d)).sort((a,b) => a.name.localeCompare(b.name,"ko"))[0];
  const members = () => (p.npcs || []).filter(n => n.alive && !n.dialogueCanonical && n.partyName === p.crew && (n.isCrewCompanion || (p.flags.crewCompanions || []).includes(n.id)) && n.role === "동료" && (!window.WorldMap || window.WorldMap.present(n)));
  const cost = n => { const paid = Math.min(Math.max(0,p.money || 0),n); p.money -= paid; return paid; };
  // 올해의 초점 비용: 모자라면 한 푼도 가져가지 않는다(예전에는 있는 돈을 다 가져가고 효과는 없었음).
  const pay = n => { if ((p.money || 0) < n) return false; p.money -= n; return true; };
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
    n.companionShipCounted = false;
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
      choice(policies.family.name,"식구와 거점 · 보급과 돌봄",()=>select("family")),
      choice(policies.recruit.name,"원작 인물(흰수염·빅맘 해적단 등) 영입 · 정보비와 실패 위험",()=>select("recruit"))
    ],valid,{essential:true,major:true,minAge:16});
  };
  function select(id) {
    if (!owns() || state() || !policies[id]) return;
    p.flags.ownCrew = true;
    p.flags.crewPolicy = {v:1,id,crew:p.crew,chosenAt:p.age,repDone:false,crisisDone:false,rescued:[],departed:[],familyIds:[],base:null,route:null,heatUntil:0,record:"아직 방침을 실천할 기회를 만나지 못함"};
    delete p.flags.crewPolicyFounding;
    note(`${p.crew}의 방침을 '${policies[id].name}'으로 정함`);
    if (id === "recruit") window.NamedRecruit?.queueGuide?.();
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
    return {[spec.focus]: {desc: s.repDone && s.crisisDone ? (s.id === "protect" ? "선원 보급에 비용 사용" : s.id === "infamy" ? "악명↑ · 추격 위험" : s.id === "recruit" ? "정보비 · 원작 인물 한 명의 행방을 찾음" : "거점 유지비 · 현지 보급") : spec.desc, effect:()=>{
      if (!active()) return;
      const short = () => note(`돈이 모자라 올해 ${spec.focus}${eul(spec.focus)} 미룸`);
      if (s.id === "recruit") {
        // 수소문은 배가 없어도 항구에서 할 수 있다. 행방 장면은 named-recruit.js가 이번 해에 띄운다.
        if (pay(20000)) { s.scoutUntil = p.age + 1; s.scoutAt = p.age; } else short();
        return;
      }
      if (!p.vessel) { note(`배가 없어 올해 ${spec.focus}${eul(spec.focus)} 미룸`); return; }
      if (s.id === "protect") {
        if (pay(15000)) p.vessel.food = Math.min(100,p.vessel.food+8); else short();
      } else if (s.id === "infamy") {
        if (s.repDone) { gainStanding(1); s.heatUntil=Math.max(s.heatUntil,p.age+1); }
      } else if (s.base && p.place.name === s.base) {
        if (pay(20000)) p.vessel.food = Math.min(100,p.vessel.food+15); else short();
      }
    }}};
  }
  function representative() {
    // 방침을 정한 뒤 안전한 항구에 있으면 올해의 초점과 상관없이 나온다(초점을 몰라 영영 못 보는 일을 막음).
    if (!active() || !p.vessel || !safe() || state().repDone) return null;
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
    if (id === "recruit") {
      // 이 방침은 원작 인물 영입 전용이다. 일반 실력자를 몸값으로 데려오는 길은 없앴다.
      const who=window.NamedRecruit?.scoutTarget?.(p);
      const lock=()=>window.NamedRecruit?.scoutTarget?.(p)?null:"지금 말을 걸 만한 원작 인물이 없습니다";
      return scene("crew_policy_recruit",policies[id].title,(who?`항구 술집에 ${who.crew}의 ${who.job} ${who.name}${ga(who.name)} 근처 바다에 머문다는 소문이 돕니다. 지금 찾아가면 직접 동료로 권해 볼 수 있습니다. `:"항구 술집에 이름난 해적들의 소문이 돌지만, 지금 당신이 말을 붙일 만한 사람은 없어 보입니다. ")+"소문을 쫓는 대신 이 바다의 정보상들과 연줄을 맺어 두면 앞으로 원작 인물을 만날 때마다 설득이 조금 쉬워집니다.",[
        Object.assign(choice(who?`${who.name}${eul(who.name)} 찾아간다`:"소문의 주인공을 찾아간다","뱃삯 3만 베리 · 거친 뱃길 · 원작 인물 영입 제안",()=>{if(!valid())return;const t=window.NamedRecruit?.scoutTarget?.(p,who?.id);if(!t)return;cost(30000);p.health=Math.max(1,p.health-4);done(`소문을 쫓아 ${t.name}${eul(t.name)} 찾아감`);window.NamedRecruit.queueCandidate(t);},{money:30000}),{_lock:lock}),
        choice("정보상과 연줄을 맺는다","8만 베리 · 원작 인물 영입 가능성 계속↑",()=>{if(!valid())return;if(!pay(80000)){note("돈이 모자라 정보상과 연줄을 맺지 못함");return;}s.contacts=true;done("정보상들과 연줄을 맺어 원작 인물의 소문을 모음");})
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
    else if(id==="recruit") {
      const star=(p.npcs||[]).find(x=>x.alive&&x.nrBond?.state==="aboard"&&members().includes(x));
      special=star
        ?choice(`${star.name}${eul(star.name)} 앞세워 길을 연다`,`${star.name} 부상 위험 · 이름값↑`,()=>{if(!valid()||!members().includes(star))return;gainStanding(5);if(Math.random()<.35){star.rel=Math.max(0,star.rel-6);npcStory(star,"봉쇄를 뚫다 다침");}else{star.rel=Math.min(100,star.rel+4);npcStory(star,"선장의 신뢰를 받아 봉쇄를 뚫음");}if(star.nrBond){star.nrBond.shared=(star.nrBond.shared||0)+1;}done(`${star.name}${eul(star.name)} 앞세워 봉쇄를 뚫음`);})
        :choice("연줄을 동원해 길을 연다","정보비 12만 베리 · 연줄 소모",()=>{if(!valid())return;cost(120000);s.contacts=false;done("정보상의 연줄을 써서 봉쇄의 빈틈을 찾아냄");});
    }
    else special=choice("주민과 함께 피난처를 마련한다","피난비 10만 베리 · 다음 해까지 먼 항해 제한",()=>{if(!valid())return;cost(100000);p.vessel.food=Math.max(0,p.vessel.food-30);s.base=s.base||port;s.route=null;s.careUntil=p.age+2;let m=(p.npcs||[]).find(x=>s.familyIds.includes(x.id)&&x.alive&&x.home===port);if(!m){m=makeNpc({role:"친구",title:"거점 식구",age:ri(20,45),aff:"민간인",job:"보급 담당",rel:75});m.home=port;m.mapFollow=false;s.familyIds.push(m.id);}npcStory(m,"봉쇄 때 해적단과 함께 주민들의 피난처를 마련함");done(`${m.name}${wa(m.name)} 주민을 지키고 ${s.base}의 보급 거점을 유지함`);},{money:100000});
    return scene("crew_policy_crisis","봉쇄된 항구",`경쟁 해적단의 배들이 ${port}의 출구를 가로막았습니다. 뒤처진 ${name}이 부두 쪽에 남아 있고 주민들도 피난처를 찾습니다. 화물과 사람, 깃발의 명성을 모두 지키기는 어렵습니다.`,[special,common,abandon],valid);
  }
  /* 다른 방침을 고른 선장에게 '인재를 모으는 해적단'으로 바꿀 기회를 한 번 준다(방침을 정한 지 2년 뒤, 그 방침의 대표 사건을 겪은 뒤부터). */
  function switchScene() {
    if (!active()) return null;
    const s=state();
    if (s.id==="recruit" || s.switchOffered || !s.repDone || p.age < (s.chosenAt??p.age)+2) return null;
    const valid=()=>active()&&state()===s&&s.id!=="recruit"&&!s.switchOffered;
    const old=policies[s.id].name;
    return scene("crew_policy_switch","새 깃발의 갈림길",`술자리에서 한 선원이 흰수염·빅맘 같은 다른 해적단의 이름난 인물들 이야기를 꺼냅니다. 그런 이들을 데려오려면 지금의 깃발 대신 인재를 모으는 깃발이 필요하다는 말에 갑판이 술렁입니다. '${old}'의 약속을 지켜 온 선원들은 당신의 대답을 기다립니다.`,[
      choice("인재를 모으는 깃발로 바꾼다","원작 인물 영입 가능 · 선원들의 실망",()=>{if(!valid())return;s.switchOffered=true;s.prev=s.id;s.id="recruit";s.switchedAt=p.age;s.repDone=false;s.crisisDone=false;s.heatUntil=0;s.careUntil=0;s.route=null;members().forEach(m=>{m.rel=Math.max(0,m.rel-5);});window.NamedRecruit?.queueGuide?.();s.record=`'${old}'에서 '${policies.recruit.name}'으로 방침을 바꿈`;note(s.record);}),
      choice("지금의 깃발을 지킨다","선원들의 신뢰 · 바꿀 기회는 다시 없음",()=>{if(!valid())return;s.switchOffered=true;members().forEach(m=>{m.rel=Math.min(100,m.rel+3);});note(`'${old}'의 깃발을 지키기로 함`);})
    ],valid,{essential:true,major:true});
  }
  function annualScene() {
    if (!owns() || !p.vessel || p.worldMap?.voyage) return null;
    if (!state()) return selection();
    if (!active()) return null;
    const s=state();
    return (s.repDone ? crisis() : representative()) || switchScene();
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
  const recruiting = () => active() && state().id === "recruit";
  return {owns,active,recruiting,scoutBonus,policies,selection,queueSelection,focusOptions,annualScene,routeChoices,longRouteLock,heat,onArrival,summary,representative,crisis,switchScene};
})();
