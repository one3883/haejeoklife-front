/* 쿠릉쿠릉 열매 전용 꿈과 달 탐험 (일반 인생 모드). */
(() => {
  "use strict";
  const FRUIT = "쿠릉쿠릉 열매", ID = "fairy_vearth", MOON = "페어리 바스";
  const COST = 300000000;
  const owns = () => !!p && (p.fruit === FRUIT || (p.extraFruits || []).includes(FRUIT));
  const onMoon = () => p?.place?.name === MOON;
  const free = () => owns() && p.age >= 18 && p.health > 0 && !p.flags.pendingDeath &&
    !p.story && !p.flags.storyFinale?.completed && !p.flags.impelDown &&
    p.job !== "노예" && p.status !== "천룡인 소유 노예" && !/수감/.test(p.job || "");
  const stage = () => p.flags.goroMoonStage || 0;
  const active = () => free() && p.dream?.id === ID && p.dream.status === "진행";
  const sky = () => p.place?.country === "스카이피아";
  const skyPlace = () => places.find(x => x.name === "엔젤 아일랜드");
  const mastery = () => Number(p.fruitMastery) || 0;
  const due = () => p.age >= (p.flags.goroNextAge || 0);
  const delay = (years = 1) => { p.flags.goroNextAge = p.age + years; };
  const advance = (n, years = 1) => { p.flags.goroMoonStage = n; delay(years); };
  const train = (n) => { p.fruitMastery = Math.min(40, mastery() + n); };
  const opt = (title, desc, run, valid) => ({ title, desc, run: () => { if (valid()) run(); } });
  const scene = (key, title, body, valid, choices) => ({
    key: "goro_" + key, title, body, minAge: 18, essential: true,
    // 달 이동과 달 탐험은 직접 후속 장면을 관리한다. 일반 시장/이주 여파를 만들지 않는다.
    ...(key.startsWith("moon_") || key === "launch" ? {tags: ["Fairy Vearth"], aftermath: true} : {}),
    callbackValid: valid, choices: choices.map(c => opt(...c, valid))
  });
  // 일반 꿈 추첨과 어린 시절 꿈에는 절대 등장하지 않는다.
  DREAMS[ID] = {
    name: "페어리 바스 가기", eligible: () => false,
    progress: () => p.flags.goroMoonReached ? 1 : Math.min(.95, stage() / 6),
    done: () => !!p.flags.goroMoonReached, ending: "달에 닿은 자"
  };
  let choosing = false;
  const originalSetDream = setDream;
  setDream = function(id) {
    if (id === ID && (!choosing || !free() || dreamWasCompleted(ID))) return;
    return originalSetDream.apply(this, arguments);
  };
  function offer() {
    const valid = () => free() && !onMoon() && !p.flags.goroDreamDecided &&
      !dreamWasCompleted(ID) && p.dream?.id !== ID;
    if (!valid()) return null;
    return scene("dream_offer", "밤하늘 너머의 대지",
      "하늘섬에서 달을 페어리 바스라고 부른다는 이야기를 들었습니다. 번개를 동력으로 쓸 수 있다면 하늘 너머까지 날아갈 배를 만들 수 있을지도 모릅니다." +
      (p.dream?.status === "진행" ? " 이 길을 고르면 지금의 꿈을 내려놓게 됩니다." : ""),
      valid, [
        ["페어리 바스에 가겠다는 꿈을 품는다", "기존 진행 중인 꿈 대신 달 탐험을 선택한다.", () => {
          choosing = true;
          try { setDream(ID); } finally { choosing = false; }
          if (p.dream?.id !== ID) return;
          p.flags.goroDreamDecided = true; p.flags.f_goal_fairy_vearth = true;
          scenes = scenes.filter((x,i) => i <= sceneIndex || !/^dream_(pick|repick|after_completion|cross|done|retire)$/.test(String(sceneKey(x))));
          p.happiness += 3; advance(0); log("페어리 바스 탐험을 꿈꾸기 시작함");
        }],
        ["지상의 삶을 선택한다", "현재 꿈을 유지하고 달 탐험 제안을 마친다.", () => {
          p.flags.goroDreamDecided = true; p.happiness += 1; log("달 대신 지상의 삶을 선택함");
        }]
      ]);
  }
  // Funding contracts are independent of occupation and do not advance the ark saga.
  const FUNDING = [
    {id:"grid",title:"번개로 밝힌 항구",body:"정전으로 멈춰 선 항구의 작업장들이 전력을 요청합니다. 당신의 번개로 설비를 가동하면 방주 건조에 보탤 보수를 받을 수 있습니다.",action:"항구에 전력을 공급한다",reward:4000000,hp:3,min:0},
    {id:"metal",title:"황금 도체 가공 의뢰",body:"금속 장인이 정밀한 전기 가공을 의뢰했습니다. 방주에 사용할 도체를 다루는 경험도 쌓을 수 있습니다.",action:"금속을 정밀 가공한다",reward:6500000,hp:4,min:12},
    {id:"factory",title:"대형 발전 설비 계약",body:"여러 공방의 설비를 한꺼번에 시험할 만큼 강력한 전기가 필요합니다. 상단이 충분한 보수를 약속했습니다.",action:"대형 설비의 전력 시험을 맡는다",reward:10000000,hp:5,min:24},
    {id:"dial",title:"하늘섬 다이얼 충전 사업",body:"하늘섬의 상인들이 전기 다이얼을 대량으로 주문했습니다. 장인과 함께 충전 작업을 맡아 수익을 나눌 수 있습니다.",action:"전기 다이얼을 대량 충전한다",reward:5500000,hp:3,min:0,sky:true},
    {id:"cloud",title:"구름 위의 공방",body:"하늘섬 장인들이 비행 장치의 동력 실험에 협력해 달라고 합니다. 안정적으로 번개를 공급하면 높은 보수를 받을 수 있습니다.",action:"비행 장치의 동력 시험을 돕는다",reward:9000000,hp:5,min:20,sky:true},
    {id:"ark",title:"방주 기술에 주목한 상단",body:"맥심의 동력 기술에 관심을 가진 상인들이 안전한 시험용 설비의 제작을 의뢰했습니다. 달 탐험 자금에 큰 도움이 될 계약입니다.",action:"시험용 동력 장치를 제작한다",reward:15000000,hp:7,min:30,sky:true,blueprint:true}
  ];
  const fundingEligible = () => active() && !onMoon() && !p.flags.tokiFuture &&
    !p.flags.goroArkPaid && stage() <= 3 && p.money < COST && p.health >= 20 &&
    !p.worldMap?.voyage && p.age >= (p.flags.goroFundingNextAge || 0);
  function fundingAvailable(row) {
    return fundingEligible() && mastery() >= row.min && (!row.sky || sky()) &&
      (!row.blueprint || !!p.flags.goroBlueprint || stage() >= 2);
  }
  function fundingScene(id) {
    if (!fundingEligible()) return null;
    const seen = p.flags.goroFundingSeen || {};
    const eligible = FUNDING.filter(fundingAvailable);
    const row = id ? eligible.find(x => x.id === id) :
      eligible.sort((a,b) => (seen[a.id] ?? -1) - (seen[b.id] ?? -1) || b.reward-a.reward)[0];
    if (!row) return null;
    const owner=p, age=p.age, origin=p.place?.name;
    const valid=()=>p===owner && p.age===age && p.place?.name===origin && fundingAvailable(row);
    const finish=()=>{
      (p.flags.goroFundingSeen ||= {})[row.id]=p.age;
      p.flags.goroFundingNextAge=p.age+2;
    };
    return scene("funding_"+row.id,row.title,row.body+"\\n\\n방주 맥심 건조 자금: "+Math.max(0,p.money).toLocaleString("ko-KR")+" / "+COST.toLocaleString("ko-KR")+" 베리",valid,[
      [row.action,"보수 "+row.reward.toLocaleString("ko-KR")+" 베리 · 건강 -"+row.hp+" · 숙련도 +1",()=>{
        finish();p.money+=row.reward;p.health-=row.hp;train(1);
        log(row.title+" — 달 탐험 자금 "+row.reward.toLocaleString("ko-KR")+" 베리를 벌었음");
      }],
      ["이번 의뢰는 거절한다","다음 자금 마련 기회를 기다린다.",()=>{finish();log("달 탐험 자금 의뢰를 거절함");}]
    ]);
  }
  window.GoroFunding={restore:key=>key.startsWith("goro_funding_")?fundingScene(key.slice("goro_funding_".length)):null};
  function preflight(){
    const owner=p,age=p.age,origin=p.place?.name;
    const valid=()=>p===owner&&p.age===age&&p.place?.name===origin&&active()&&due()&&sky()&&stage()===4&&!p.flags.goroArkReady&&!p.flags.goroPreflight;
    if(!valid())return null;
    const chance=Math.max(60,Math.min(90,Math.round(45+mastery()*.8+(p.knowledge||0)*.15)));
    return scene("preflight","맥심의 마지막 결함","완성된 방주의 동력 회로가 불규칙하게 떨립니다. 시험 비행 전에 결함을 해결해야 합니다.",valid,[
      ["직접 동력 회로를 조정한다","성공 "+chance+"% · 실패 시 건강 -5 · 2년 후 재점검",()=>{
        if(Math.random()*100<chance){p.flags.goroPreflight="direct";train(1);delay();log("맥심의 동력 회로를 안정시킴");}
        else{p.health=Math.max(1,p.health-5);delay(2);log("회로 점검 실패 — 2년 후 재점검");}
      }],
      ["하늘섬 장인들과 안전 점검을 진행한다","2년간 점검 · 추가 비용 없음 · 확정 성공",()=>{p.flags.goroPreflight="artisans";delay(2);log("하늘섬 장인들과 맥심의 안전 점검을 시작함");}]
    ]);
  }
  window.GoroFunding.restoreTrial=key=>key==="goro_preflight"?preflight():null;
  function expedition() {
    if (!active() || !due() || onMoon()) return null;
    const canReachSky=()=>window.IslandRoutes?.raftelDepartureAllowed?.(p,skyPlace())!==false;
    const n = stage();if(n<6&&!sky()&&!canReachSky())return null;
    const valid = () => active() && due() && stage() === n && !onMoon()&&(n>=6||sky()||canReachSky());
    const wait = ["준비를 더 한다", "1년 뒤 다시 준비한다.", () => { delay(); log("달 탐험 준비를 미룸"); }];
    if (n === 0) {
      const dest = skyPlace();
      if (sky()) return scene("sky", "하늘섬의 전설", "하늘섬의 장인에게 페어리 바스와 비행선에 관한 전승을 들었습니다.", valid, [
        ["장인의 이야기를 기록한다", "방주 설계의 단서를 확보한다.", () => { p.knowledge += 3; advance(1); log("페어리 바스 전승을 조사함"); }], wait]);
      return scene("sky_trip", "구름 위로 향하는 항로", "달에 가려면 먼저 하늘섬의 기술을 배워야 합니다. 하늘섬 전문 안내인이 항로와 장비를 마련해 주겠다고 합니다.", valid, [
        ["하늘섬 탐사에 나선다", "300만 베리 필요 · 엔젤 아일랜드로 이동", () => {
          if (!dest || p.money < 3000000) { delay(); log("하늘섬 탐사 자금이 부족함"); return; }
          p.money -= 3000000; arrive(dest); delay();
        }], wait]);
    }
    if (!sky() && n < 6) return scene("return_sky_" + n, "하늘섬의 작업장으로", "방주 제작을 이어 가려면 하늘섬의 작업장으로 돌아가야 합니다.", valid, [
      ["엔젤 아일랜드로 돌아간다", "300만 베리 필요", () => {
        if (!skyPlace() || p.money < 3000000) { delay(); log("하늘섬 귀환 자금이 부족함"); return; }
        p.money -= 3000000; arrive(skyPlace()); delay();
      }], wait]);
    if (n === 1) return scene("blueprint", "하늘을 나는 방주", "낡은 다이얼 설계 기록을 바탕으로 번개를 동력으로 삼는 방주 맥심의 설계도를 복원할 수 있습니다.", valid, [
      ["설계도를 복원한다", "지식 30 이상 필요", () => {
        if (p.knowledge < 30) { p.knowledge += 3; delay(); log("비행선 설계 지식을 더 익힘"); return; }
        advance(2); p.flags.goroBlueprint = true; log("방주 맥심 설계도를 완성함");
      }], wait]);
    if (n === 2) return scene("gold", "황금으로 만든 동력 장치", "번개를 견디는 황금 도체를 제작해야 합니다. 장인은 능숙한 방전 조절이 필요하다고 합니다.", valid, [
      ["황금 도체를 가공한다", "숙련도 24/40 필요", () => {
        if (mastery() < 24) { train(2); p.health -= 2; delay(); log("황금 가공을 위해 번개 출력을 연습함"); return; }
        p.flags.goroGold = true; advance(3); log("방주 맥심의 황금 동력 장치를 완성함");
      }], wait]);
    if (n === 3) return scene("construction", "방주 맥심의 건조", "설계와 황금 동력 장치가 준비됐습니다. 이제 방주를 건조할 차례입니다.", valid, [
      ["건조를 의뢰한다", "3억 베리 소모 · 3년 후 완성", () => {
        if (p.money < COST) { delay(); log("방주 맥심 건조 자금이 부족함"); return; }
        p.money -= COST; p.flags.goroArkPaid = true; advance(4, 3); log("방주 맥심 건조를 시작함");
      }], wait]);
    if(n===4&&!p.flags.goroArkReady&&!p.flags.goroPreflight)return preflight();
    if (n === 4) return scene("test", "첫 번째 시험 비행", "완성된 방주의 회로에 번개를 흘려 넣습니다. 불안정한 출력으로는 대기권을 넘을 수 없습니다.", valid, [
      ["방주에 전력을 공급한다", "숙련도 34/40 · 건강 35 이상 필요", () => {
        if (mastery() < 34 || p.health < 35) { delay(2); log("시험 비행을 중단하고 동력 계통을 정비함"); return; }
        if (Math.random() < .15) { p.health -= 5; delay(2); log("시험 비행에 실패하여 방주를 수리함"); return; }
        p.flags.goroArkReady = true; advance(5); achieve("방주 맥심 완성"); log("방주 맥심 시험 비행에 성공함");
      }], wait]);
    if (n === 5) return scene("launch", "푸른 별을 떠나며", "방주 맥심이 하늘섬의 구름을 벗어날 준비를 마쳤습니다. 달을 향해 출발하겠습니까?", valid, [
      ["페어리 바스로 출발한다", "숙련도 34/40 · 건강 35 이상 · 달로 이동", () => {
        if (!p.flags.goroArkReady || mastery() < 34 || p.health < 35) { delay(); log("출발 조건이 충족되지 않아 연기함"); return; }
        p.flags.goroReturnPlace = p.place.name;
        // places 배열에 등록하지 않아 출생·일반 항해·세계 지도 목적지에 포함되지 않는다.
        p.place = { name: MOON, country: "달", sea: p.sea, canon: "표지 연재", w: 0 };
        syncVisitedPlaces(); advance(6); p.flags.goroMoonReached = true;
        achieve("페어리 바스 도달"); log("방주 맥심으로 페어리 바스에 도착함");
        completeDream(p.dream);
        scenes.splice(sceneIndex + 1); // 지상에서 예정된 사건을 취소한다.
        scenes.push(moonScene());
      }], wait]);
    return null;
  }
  function moonScene() {
    const valid = () => onMoon() && p.health > 0 && !p.flags.pendingDeath;
    const f = p.flags;
    const leave = ["푸른 별로 귀환한다", "방주 맥심을 타고 하늘섬으로 돌아간다.", () => {
      const dest = places.find(x => x.name === f.goroReturnPlace) || skyPlace();
      if (dest) { arrive(dest); log("페어리 바스에서 푸른 별로 귀환함"); achieve("별에서 돌아온 자"); }
    }];
    // 이미 달 탐사를 시작한 기존 저장은 첫날을 다시 진행하지 않는다.
    if (!f.goroFirstDay && !f.goroAutomata) return scene("moon_first_day", "페어리 바스의 첫날",
      "방주 맥심이 회색 대지 위에 내려앉았습니다. 발밑에는 깊은 운석 구덩이가 펼쳐지고, 까만 하늘 너머로 푸른 별이 보입니다. 당신은 첫 발자국을 남기기 전에 무엇을 할지 고민합니다.", valid, [
      ["달 표면을 조사한다", "지식 상승 · 체력 소모", () => { f.goroFirstDay=true; p.knowledge+=4; p.health-=2; log("페어리 바스의 표면을 조사함"); }],
      ["방주에서 몸을 회복한다", "건강 회복 · 첫날 탐사 보류", () => { f.goroFirstDay=true; p.health+=4; log("방주 맥심에서 달의 첫날을 보냄"); }], leave]);
    if (!f.goroAutomata) return scene("moon_automata", "달에 잠든 병사", "달 표면에 쓰러진 작은 기계 병사를 발견했습니다. 번개를 공급하면 다시 움직일지도 모릅니다.", valid, [
      ["기계 병사에게 전력을 공급한다", "오토마타를 깨운다.", () => { f.goroAutomata = true; p.knowledge += 4; log("달의 오토마타를 깨움"); }], leave]);
    if (!f.goroSpacePirates) return scene("moon_pirates", "우주 해적의 습격", "달의 지하 유적을 파헤치던 우주 해적들이 기계 병사에게 다가옵니다.", valid, [
      ["우주 해적을 물리친다", "전투 승리 시 다음 탐험이 열린다." + oddsText(.15), () => {
        battle({foe:"우주 해적 무리",base:.15,loseHp:[8,18],win:()=>{ f.goroSpacePirates=true; log("우주 해적을 격퇴함"); }});
      }], leave]);
    if (!f.goroAncientCity) return scene("moon_birka", "달의 고대 도시 비르카", "땅속에서 오래된 벽화와 정지된 기계 장치를 발견했습니다. 하늘섬과 달을 잇는 문명의 흔적입니다.", valid, [
      ["벽화와 기계를 조사한다", "고대 문명의 비밀 발견", () => { f.goroAncientCity=true; p.knowledge += 8; achieve("고대 문명의 발견자"); log("달의 도시 비르카의 비밀을 발견함"); }], leave]);
    if (!f.goroMoonRuler) return scene("moon_ruler", "기계 병사들의 충성", "깨어난 오토마타들이 당신의 앞에 나란히 섭니다. 그들과 달에 남을지 결정할 때입니다.", valid, [
      ["달의 수호자가 된다", "달의 지배자 칭호 · 오토마타의 신뢰", () => { f.goroMoonRuler=true; p.happiness += 5; achieve("달의 지배자"); log("오토마타와 함께 달의 수호자가 됨"); }], leave]);
    // 본편 탐험 이후에는 달에서만 만날 수 있는 사건을 한 번씩 진행한다.
    const local = [
      {id:"workshop", title:"오토마타의 수리공", body:"기계 병사 하나가 고장 난 팔을 숨기고 순찰을 계속합니다. 비르카의 작업대에는 낡은 부품과 수리 도구가 남아 있습니다. 직접 고쳐 줄 수도, 다른 병사에게 맡길 수도 있습니다.", choices:[
        ["직접 팔을 수리한다", "제작 성장 · 체력 소모", () => {sk("제작",5); p.health-=4; f.goroRepairedSoldier=true; log("오토마타의 팔을 직접 수리함");}],
        ["병사들과 부품을 분류한다", "지식과 행복 상승", () => {p.knowledge+=3; p.happiness+=2; log("오토마타와 수리용 부품을 분류함");}]]},
      {id:"crater", title:"운석 구덩이의 광맥", body:"달 표면의 커다란 구덩이 벽면에서 금속질 광석이 반짝입니다. 맥심에 실어 갈 만한 광석이지만, 구덩이의 가장자리는 쉽게 무너질 듯합니다.", choices:[
        ["광석을 채굴한다", "재산 증가 · 낙석 위험", () => {p.money+=900000; p.health-=3; if(Math.random()<.25){p.health-=7;log("채굴 중 낙석에 다침");} log("달의 희귀 광석을 회수함");}],
        ["광맥의 위치를 기록한다", "지식과 탐사 기록", () => {p.knowledge+=5; f.goroCraterMapped=true; log("달의 광맥 지도를 작성함");}]]},
      {id:"mural", title:"푸른 별을 향한 벽화", body:"비르카의 벽화에는 날개를 가진 사람들이 고향을 떠나 푸른 별로 향하는 모습이 새겨져 있습니다. 먼 옛날 이곳을 떠난 이들이 어떤 삶을 살았는지 궁금해집니다.", choices:[
        ["벽화의 내용을 해독한다", "지식 상승 · 조사 피로", () => {p.knowledge+=6; p.health-=3; f.goroMuralRecorded=true; log("달에서 지상으로 떠난 문명의 기록을 해독함");}],
        ["벽화를 보존한다", "행복 상승 · 유적 보존", () => {p.happiness+=5; f.goroMuralPreserved=true; log("비르카의 벽화를 보존함");}]]},
      {id:"signal", title:"어둠 속의 구조 신호", body:"버려진 갱도에서 일정한 간격으로 희미한 전기 신호가 들어옵니다. 오토마타들이 신호를 따라가려 하지만, 천장이 무너질 위험이 있습니다.", choices:[
        ["직접 갱도를 수색한다", "구조 성공 · 부상 위험", () => {p.health-=4; p.happiness+=6; f.goroRescuedAutomata=true; if(Math.random()<.2){p.health-=6;log("갱도에서 잔해에 부딪혀 다침");}log("갱도에 갇힌 오토마타를 구함");}],
        ["입구에서 신호를 분석한다", "안전한 조사 · 지식 상승", () => {p.knowledge+=4; f.goroSignalMapped=true; log("갱도의 구조 신호를 기록함");}]]},
      {id:"cache", title:"우주 해적의 잔해", body:"달 표면에 버려진 우주 해적의 굴착 장비와 화물 상자가 남아 있습니다. 상자 안의 귀중품을 회수하거나, 장비의 구조를 연구할 수 있을 것 같습니다.", choices:[
        ["남은 귀중품을 챙긴다", "재산 증가 · 체력 소모", () => {p.money+=1400000; p.health-=3; log("우주 해적이 남긴 귀중품을 회수함");}],
        ["굴착 장비를 분해한다", "제작 기술과 지식 상승", () => {sk("제작",4);p.knowledge+=3; f.goroDrillStudied=true; log("우주 해적의 굴착 장비를 연구함");}]]},
      {id:"power", title:"꺼져 가는 비르카", body:"지하 도시의 조명이 하나둘 꺼지기 시작합니다. 오토마타들은 동력 장치 앞에 모여 당신을 바라봅니다. 번개를 공급하면 도시 일부를 다시 밝힐 수 있을 것 같습니다.", choices:[
        ["도시의 동력을 되살린다", "열매 숙련도 상승 · 체력 소모", () => {train(3); p.health-=5; p.happiness+=4; f.goroCityPowered=true; log("고대 도시 비르카에 다시 전력을 공급함");}],
        ["필요한 구역만 살린다", "지식 상승 · 체력 보존", () => {p.knowledge+=4; train(1); f.goroCityPowerSaved=true; log("비르카의 동력 회로를 효율적으로 조정함");}]]},
      {id:"parade", title:"기계 병사들의 행진", body:"수리와 순찰을 마친 오토마타들이 당신 앞에 줄을 섭니다. 작은 병사들은 훈련을 받을 준비를 마쳤지만, 모처럼 쉬게 해 주어도 좋을 듯합니다.", choices:[
        ["함께 모의 전투를 한다", "전투력 상승 · 체력 소모", () => {p.combat+=5;p.health-=5; f.goroAutomataTrained=true;log("오토마타들과 모의 전투를 벌임");}],
        ["오늘은 모두 쉬게 한다", "행복과 건강 회복", () => {p.happiness+=5;p.health+=2;log("오토마타들에게 휴식을 줌");}]]},
      {id:"earth", title:"푸른 별의 기억", body:"검은 하늘에 떠 있는 푸른 별을 바라봅니다. 저 멀리 바다와 구름이 있는 고향에서는 지금도 누군가 살아가고 있을 것입니다. 달에 도달한 뒤 무엇을 남길지 생각합니다.", choices:[
        ["탐험 일지를 완성한다", "지식 상승 · 탐험 기록", () => {p.knowledge+=5; f.goroExpeditionJournal=true; achieve("달의 탐험 기록");log("페어리 바스 탐험 일지를 완성함");}],
        ["말없이 푸른 별을 바라본다", "행복과 건강 회복", () => {p.happiness+=4;p.health+=3;log("달에서 푸른 별을 바라보며 쉼");}]]}
    ];
    const row = local.find(x => !f["goroMoonSeen_"+x.id]);
    if (row) {
      const flag = "goroMoonSeen_"+row.id;
      const localValid = () => valid() && !f[flag];
      return scene("moon_local_"+row.id,row.title,row.body,localValid,[
        ...row.choices.map(([title,desc,run]) => [title,desc,() => {run();f[flag]=true;}]), leave
      ]);
    }
    // 모두 본 뒤에도 달에서 생활할 수 있으며 매번 같은 제목만 나오지 않게 순환한다.
    const days = [
      ["moon_life", "별빛 아래의 생활", "오토마타가 기지를 돌보고 있습니다. 방주에서 쉬거나 푸른 별로 돌아갈 수 있습니다.", "방주에서 휴식한다", () => {p.health+=3;log("방주 맥심에서 휴식함");}],
      ["moon_patrol", "달 표면의 순찰", "오토마타 순찰대가 비르카 주변을 점검할 준비를 합니다. 달 표면의 고요한 길을 함께 걸을 수 있습니다.", "순찰대와 동행한다", () => {p.happiness+=2;p.knowledge+=1;log("오토마타와 달 표면을 순찰함");}],
      ["moon_archive", "비르카의 기록실", "오래된 기록을 보관한 방에 불이 들어옵니다. 해독하지 못한 흔적을 천천히 살펴볼 수 있습니다.", "기록을 정리한다", () => {p.knowledge+=2;log("비르카의 기록을 정리함");}]
    ];
    const n = (Number(f.goroMoonLifeCount)||0)%days.length;
    const [key,title,body,action,run] = days[n];
    return scene(key,title,body,valid,[[action,"달에서 생활한다",() => {run();f.goroMoonLifeCount=(n+1)%days.length;}],leave]);
  }
  const utilities = [
    ["lightning", "번개가 된 인간", "번개로 몸을 바꾸면 먼 거리도 단숨에 이동할 수 있습니다. 사람이 없는 암벽에서 연습할 기회가 생겼습니다.", "낙뢰처럼 이동한다", "숙련도 +3 · 건강 -3", () => {train(3); p.health-=3;}, "짧은 거리만 연습한다", "숙련도 +1 · 지식 +2", () => {train(1);p.knowledge+=2;}],
    ["storm", "천둥이 치는 밤", "폭풍 속에서 자신의 전기와 하늘의 번개를 구별해야 합니다.", "폭풍 속에서 출력을 제어한다", "숙련도 +4 · 건강 -5", () => {train(4);p.health-=5;}, "피뢰침을 조사한다", "지식 +4", () => {p.knowledge+=4;}],
    ["voice", "전기로 듣는 목소리", "멀리서 희미한 전기 신호가 느껴집니다. 견문색 패기와 함께 익히면 더 먼 곳의 움직임을 감지할 수 있을 것 같습니다.", "전기 신호에 집중한다", "견문색 보유 시 숙련도 상승", () => {if((p.haki||[]).includes("견문색")){p.hakiLv ||= {};p.hakiLv.견문색=Math.min(100,(p.hakiLv.견문색||0)+4);}else p.knowledge+=3;train(1);}, "신호의 원리를 기록한다", "지식 +5", () => {p.knowledge+=5;}],
    ["generator", "인간 발전기", "정전된 작업장에서 기술자가 전력을 공급해 달라고 부탁합니다.", "돈을 받고 전력을 공급한다", "30만 베리 · 건강 -2", () => {p.money+=300000;p.health-=2;}, "주민들을 무료로 돕는다", "명성 +3 · 숙련도 +2", () => {p.reputation+=3;train(2);}],
    ["judgment", "하늘에서 내리는 심판", "먼 바위에 번개를 정확히 떨어뜨리는 수련을 하려 합니다.", "엘 토르를 연습한다", "전투력 +3 · 건강 -3", () => {p.combat+=3;p.health-=3;train(2);}, "출력보다 정확도를 익힌다", "숙련도 +3", () => train(3)],
    ["god", "신이라 불리는 자", "주민들이 당신의 번개를 보고 신이라고 부르기 시작했습니다.", "신의 칭호를 받아들인다", "명성 +5 · 관계 -3", () => {p.reputation+=5;p.relationship-=3;}, "평범한 사람이라고 답한다", "관계 +4 · 행복 +2", () => {p.relationship+=4;p.happiness+=2;}]
  ];
  function utility() {
    if (!free() || onMoon()) return null;
    const row = utilities.find(x => !p.flags["goroSeen_" + x[0]]);
    if (!row) return null;
    const [id,title,body,a,ad,ar,b,bd,br] = row;
    const valid = () => free() && !onMoon() && !p.flags["goroSeen_"+id];
    const wrap = run => () => {p.flags["goroSeen_"+id]=true;run();log(title+"을 경험함");};
    return scene("utility_"+id,title,body,valid,[[a,ad,wrap(ar)],[b,bd,wrap(br)]]);
  }
  // 기존 저장의 A 표기만 정정하고 이미 얻은 전투력은 소급 지급하지 않는다.
  function migrate() {
    if (!owns()) return;
    if (p.fruit === FRUIT) p.fruitGrade = "S";
    if (Array.isArray(p.abilities)) p.abilities = p.abilities.map(a => a === FRUIT+" [A]" ? FRUIT+" [S]" : a);
  }
  const oldNormalize = normalize;
  normalize = function() { migrate(); return oldNormalize.apply(this, arguments); };
  const oldBuild = buildYearScenes;
  buildYearScenes = function() {
    migrate();
    if (onMoon()) {
      scenes = [moonScene()]; sceneIndex = 0; return;
    }
    const result = oldBuild.apply(this, arguments);
    if (!free()) return result;
    const next = offer() || expedition();
    const funding=fundingScene();
    if (funding) scenes.unshift(funding);
    if (next) scenes.unshift(next);
    else if (!funding && Math.random() < .45) { const s = utility(); if (s) scenes.push(s); }
    return result;
  };
})();
