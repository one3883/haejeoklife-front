// Death records use display ages, including the longer calendars of other races.
// History is newest first. Match completed outcomes rather than offered scenes.
function selectLifeHeadline(player, cause, age) {
  const history = (player.history || [])
    .map((line) => /^(\d+)세 · (.+)$/.exec(line))
    .filter(Boolean)
    .map((match) => ({ age: Number(match[1]), text: match[2] }));
  const achievements = new Set(player.achievements || []);
  const latest = (text) => history.find((event) => event.text === text);
  const type = cause?.type || "";
  const detail = cause?.detail || "";
  let best = { priority: -1, text: "" };
  function offer(priority, text) {
    if (priority > best.priority) best = { priority, text };
  }

  const goal = latest("신의 기사단을 목표로 삼음");
  const joined = latest("신의 기사단에 입단함");
  if (joined) {
    const start =
      goal && goal.age <= joined.age
        ? goal.age + "세에 신의 기사단을 꿈꿨다. "
        : "";
    const career =
      start +
      joined.age +
      "세에 " +
      (start ? "입단했다." : "신의 기사단에 입단했다.");
    offer(82, career);
    if (type === "이무에게 처형당함")
      offer(100, career + " " + age + "세에 이무에게 숙청됐다.");
  }

  const prison = history.find((e) =>
    /^임펠다운 LEVEL [1-6]에 수감됨$/.test(e.text),
  );
  if (prison && type === "임펠다운에서 처형") {
    const level = prison.text.match(/LEVEL \d/)[0];
    const when = age > prison.age ? age - prison.age + "년 뒤" : "같은 해";
    const ending = detail.includes("탈옥에 실패")
      ? "탈옥에 실패해 처형됐다."
      : "사형이 집행됐다.";
    offer(
      96,
      prison.age +
        "세에 임펠다운 " +
        level +
        "에 갇혔다. " +
        when +
        " " +
        ending,
    );
  }

  const discovery = latest("공백의 100년의 비밀을 완전히 알아냄");
  const delay = latest("진실을 세상에 알리는 일을 미룸");
  const disclosure = latest("공백의 100년의 진실을 세계에 알림");
  if (disclosure) {
    offer(94, disclosure.age + "세에 공백의 100년의 진실을 세계에 알렸다.");
    if (
      discovery &&
      delay &&
      discovery.age <= delay.age &&
      delay.age <= disclosure.age &&
      disclosure.age > discovery.age
    )
      offer(
        98,
        "공백의 100년을 밝혀내고도 " +
          (disclosure.age - discovery.age) +
          "년 뒤에야 세상에 알렸다.",
      );
  }

  // A childhood choice only becomes a two-part story if the later outcome happened.
  const captain = player.rankTitle === "선장" && (player.job === "해적" || player.status === "해적");
  const founded = achievements.has("해적단 결성");
  const pretend = latest("해적 놀이에서 선장 역할을 맡음");
  const woke = latest("선장에 오르며 잠들어 있던 패왕색 패기가 발현됨");
  if (pretend && (woke ? woke.age > pretend.age : captain && age > pretend.age))
    offer(80, `${pretend.age}세엔 골목에서 선장 놀이를 했다. ${woke ? woke.age + "세에 진짜 선장이 되자 패왕색이 깨어났다." : "훗날 진짜 해적선의 선장이 됐다."}`);
  if (woke) offer(53, `${woke.age}세에 선장 자리에 오르던 날, 패왕색이 깨어났다.`);
  if (prison && founded && player.job === "수감자" && type === "질병")
    offer(65, "자기 해적단을 세웠던 선장은 임펠다운 " + prison.text.match(/LEVEL [1-6]/)[0] + "에서 병으로 생을 마쳤다.");

  const toyBoat = latest("부서진 장난감 배를 직접 고침");
  const treasureShip = latest("사흘 밤을 새워 보물선 수리를 끝냄");
  if (toyBoat && treasureShip && toyBoat.age < treasureShip.age)
    offer(83, `${toyBoat.age}세에 장난감 배를 고쳤다. ${treasureShip.age}세엔 보물선을 맡았다.`);

  const child = (player.npcs || []).find(n => n.adultCrewJoined && n.name && n.companionType);
  if (child)
    offer(61, `부모의 모험에 합류한 자녀 ${child.name}. 그날부터 일행의 ${child.companionType} 자리를 맡았다.`);

  if (type === "악마의 열매" && latest("악마의 열매를 허용 한도보다 많이 먹고 사망함"))
    offer(91, "이미 능력자였지만 열매를 하나 더 먹었다. 마지막 한입이었다.");

  const escapes = {
    "루피의 침입": "루피가 임펠다운에 쳐들어온 틈에 감옥을 빠져나왔다.",
    "검은수염의 방문": "검은수염이 일으킨 소동을 틈타 임펠다운을 빠져나왔다.",
    "사형 직전 탈옥": "사형을 앞두고 임펠다운을 빠져나왔다.",
    "동료와의 암호 탈옥": "동료와 암호를 주고받아 임펠다운을 빠져나왔다.",
  };
  // These are exact outcome logs. World news and choices merely offered never qualify.
  const moments = new Map([
    ["폭풍 속에서 어부를 구해 냄", "폭풍 속에 뛰어들어 어부를 구했다."],
    ["루피 일행의 싸움을 숨어서 지켜봄", "루피 일행이 싸우던 날, 숨어서 그 싸움을 지켜봤다."],
    ["사흘 밤을 새워 보물선 수리를 끝냄", "보물선 한 척을 고치느라 사흘 밤을 꼬박 새웠다."],
    ["아담 목재라던 조각이 가짜로 밝혀짐", "보배로운 아담 나무라던 목재는 가짜였다."],
    ["밥을 먹여 준 해적이 훗날 보답을 보내옴", "문 닫을 때 찾아온 해적에게 밥을 차려 줬더니, 훗날 그 해적이 밥값을 보내왔다."],
    ["한밤에 홀로 선원의 상처를 봉합해 살림", "한밤중에 혼자 선원의 상처를 꿰매 목숨을 건졌다."],
    ["역병의 섬에서 환자를 돌보다 병에 걸렸지만 회복함", "역병의 섬에 환자를 돌보러 갔다가 자신도 병에 걸렸다가 회복했다."],
    ["창고를 숨겨 곡식을 지킴", "해적이 곡식을 털러 왔지만, 숨겨 둔 창고는 끝내 찾지 못했다."],
    ["무너지는 화물에서 어린 짐꾼을 구함", "부두에서 화물이 무너질 때 어린 짐꾼을 구했다."],
    ["파업에 앞장서 밀린 임금을 받아 냄", "부두의 파업 맨 앞에 서서 밀린 품삯을 받아 냈다."],
    ["동료의 사정을 듣고 몰래 돈을 메우게 도움", "장부에서 빈칸을 발견하고도 주인 몰래 동료가 메우도록 도왔다."],
    ["환율 폭락 때 사들인 물건을 되팔아 큰돈을 벎", "환율이 폭락한 날 사들인 물건을 되팔아 큰돈을 벌었다."],
    ["지도에 없는 섬에서 오래된 보물을 찾음", "지도에도 없는 섬에 상륙해 오래된 보물을 찾아냈다."],
    ["혼자 대어를 끌어올려 비싸게 팔았음", "배가 기울 만큼 큰 물고기를 혼자 끌어올려 팔았다."],
    ["불길 속에서 이웃 아이들을 구해 함께 탈출함", "불길 속에서 이웃 아이들을 데리고 빠져나왔다."],
    ["해군을 버리고 해적이 됨", "해군 제복을 벗고 자기 해적단의 깃발을 올렸다."],
    ["닫힌 성문 앞에서 간신히 불길을 피함", "그레이 터미널이 타던 날, 닫힌 성문 앞에서 살아남았다."],
    ["열매인 줄 알고 먹은 것은 인조 악마의 열매 '스마일'이었음", "악마의 열매인 줄 알고 베어 문 건 인조 열매 스마일이었다."],
  ]);
  for (const event of history) {
    if (event.text === "위조 동전을 알아챔") offer(28, `${event.age}세에 손에 들어온 동전이 가짜라는 걸 알아챘다.`);
    if (moments.has(event.text)) offer(57, moments.get(event.text));
    const escape = /^(.+)로 임펠다운 탈옥$/.exec(event.text);
    if (escape) {
      if (Object.hasOwn(escapes, escape[1])) offer(87, escapes[escape[1]]);
      if (["개인 탈옥", "집단 탈옥"].includes(escape[1])) {
        const entry = history.slice(history.indexOf(event) + 1).find(e => /^임펠다운 LEVEL [1-6]에 수감됨$/.test(e.text));
        const jail = entry ? entry.text.replace("에 수감됨", "") : "임펠다운";
        const company = escape[1] === "개인 탈옥" ? "혼자 힘으로" : "다른 죄수들과 함께";
        offer(83, `${event.age}세에 ${jail}에서 ${company} 탈옥했다.`);
      }
    }
    const win = /^(.+?)(?:와|과) 싸워 승리함 \(승률 (\d+)%\)$/.exec(event.text);
    if (win && Number(win[2]) <= 25)
      offer(86 - Number(win[2]) / 5, `승률 ${win[2]}%. ${win[1]}에게 이겼다.`);
    const friend = /^(.+(?:와|과)) 첫 친구가 됨$/.exec(event.text);
    if (friend) offer(22, `${event.age}세에 ${friend[1]} 처음 친구가 됐다.`);
    const stolen =
      /^어둠어둠 열매의 힘으로 (.+)을\(를\) 빼앗아 두 번째 열매 능력을 얻음$/.exec(
        event.text,
      );
    if (stolen) {
      offer(92, "어둠어둠 열매로 " + stolen[1] + "의 힘까지 빼앗았다.");
      if (stolen[1] === "흔들흔들 열매") {
        const fight = history.find(
          (e) =>
            e.age === event.age &&
            /^흔들흔들 열매 능력자 에드워드 뉴게이트와 싸워 승리함 \(승률 \d+%\)$/.test(
              e.text,
            ),
        );
        if (fight)
          offer(
            99,
            "승률 " +
              fight.text.match(/\d+%/)[0] +
              "로 흰수염을 꺾고 흔들흔들 열매의 힘까지 빼앗았다.",
          );
      }
    }
    const expo = /^해적 박람회에서 (.+?)(?:와|과) 싸워 이김$/.exec(event.text);
    if (expo)
      offer(
        93,
        event.age + "세에 해적 박람회에서 " + expo[1] + "에게 승리했다.",
      );
    const promotion = /^(.+) 경력에서 (.+?)\(으\)로 승진함$/.exec(event.text);
    if (promotion)
      offer(34, event.age + "세에 " + promotion[2] + " 자리까지 올랐다.");
  }
  if (player.flags?.childhoodLuffyReunited)
    offer(88, "어린 시절 함께 놀던 루피가 바다에서 먼저 알아봤다.");
  const milestones = [
    ["해적왕 달성", 99, "라프텔에서 원피스를 손에 넣고 해적왕이 됐다."],
    ["이무를 쓰러뜨린 오로성", 98, "오로성의 자리에 올라 이무를 쓰러뜨렸다."],
    ["친구를 처단한 해군", 95, "해군의 명령을 받고 자기 친구 베가펑크를 처단했다."],
    ["나라를 세움", 89, "거금을 들여 자기 이름을 딴 왕국을 세웠다."],
    ["버스터 콜에서 사람들을 구함", 84, "버스터 콜의 포격 속에서 사람들을 구해 냈다."],
    ["억대 현상범 체포", 67, "현상금이 억대인 수배범을 산 채로 잡았다."],
    ["요리 대회 우승", 62, "항구 요리 대회에 새 요리를 내서 우승했다."],
    ["발명으로 부를 쌓음", 62, "직접 만든 발명품으로 사업을 일으켰다."],
    ["인연으로 받은 명장의 검", 63, "오랜 인연이 명장이 되어, 이름 첫 글자를 새긴 칼을 건넸다."],
    ["피셔 타이거에 의해 해방됨", 82, "피셔 타이거가 마리조아를 습격한 날 자유의 몸이 됐다."],
    ["조로에게서 화도 일문자와 엔마를 얻음", 88, "조로에게서 화도 일문자와 엔마, 두 자루를 받아 냈다."],
    ["해적단 결성", 41, "자기 이름을 내건 해적단을 세웠다."],
    ["바다를 얼려 건넘", 86, "바다를 얼려 길을 내고 그 위를 건넜다."],
    [
      "상디에게 검은다리 유파를 배움",
      79,
      "상디에게 직접 검은다리 유파를 배웠다.",
    ],
    ["라그니르(철뢰)를 손에 넣음", 85, "철뢰 라그니르를 손에 넣었다."],
    ["베가펑크와 협업함", 84, "베가펑크와 함께 연구했다."],
    ["이무와 신의 기사단을 쓰러뜨림", 92, "이무와 신의 기사단을 쓰러뜨렸다."],
    ["임펠다운 탈옥", 82, "임펠다운에서 탈옥해 자유를 되찾았다."],
    ["천룡인의 지위를 버림", 78, "스스로 천룡인의 지위를 버렸다."],
    [
      "세계 침수에서 인연의 손에 구조됨",
      73,
      "세계가 물에 잠기던 날, 인연을 맺었던 사람의 손에 구조됐다.",
    ],
    ["자녀가 모험의 동료가 됨", 58, "자기 자식과 동료가 되어 함께 모험했다."],
    ["평생의 라이벌과 화해함", 54, "평생 겨뤄 온 라이벌과 화해했다."],
    ["첫 발명 성공", 40, "자기 손으로 첫 발명품을 완성했다."],
  ];
  for (const [key, priority, line] of milestones)
    if (achievements.has(key)) offer(priority, line);
  for (const key of achievements) {
    if (key.startsWith("꿈을 이룸: "))
      offer(45, "‘" + key.slice("꿈을 이룸: ".length) + "’라는 꿈을 이뤘다.");
  }

  const stories = [
    [
      "세계정부 첩보원의 암살",
      "작전에서 돌아오던 길에 세계정부 첩보원에게 암살당했다.",
    ],
    [
      "세계 최강의 검사와의 전투",
      "세계 최강의 검사에게 도전해 결투 끝에 쓰러졌다.",
    ],
    ["카이도와의 전투", "사황 카이도에게 도전했다가 쓰러졌다."],
    [
      "해군 대령 히나의 부대가 벌인 오인 사격",
      "해군 대령 히나의 부대가 쏜 오인 사격에 목숨을 잃었다.",
    ],
    ["정상전쟁 전사", "정상전쟁에서 마지막 전투를 치렀다."],
  ];
  for (const [death, line] of stories) if (type === death) offer(72, line);
  if (type === "동료 구출 중 전사")
    offer(84, "해군에 붙잡힌 동료를 구하러 돌아갔지만 포위망을 뚫지 못했다.");
  if (type === "이무에게 처형당함")
    offer(90, "판게아 성에서 이무에게 숙청됐다.");
  if (type === "세계의 수몰")
    offer(32, "끝까지 높은 곳으로 피했지만 차오르는 바다를 벗어나지 못했다.");
  if (type === "노환" && detail.includes("곁에서 조용히 눈을 감았습니다.")) {
    const bedside = detail
      .split(/[.!?]\s*/)
      .find((s) => s.includes("곁에서 조용히 눈을 감았습니다"));
    if (bedside) offer(55, bedside.replace(/눈을 감았습니다$/, "눈을 감았다."));
  }
  const illness = ["병", "질병", "돌림병"].includes(type);
  if (captain && illness)
    offer(50, `${age}세 해적 선장, 마지막 상대는 ${type === "돌림병" ? "돌림병" : "병"}이었다.`);
  const role = player.rankTitle || player.job;
  if (illness && role && !["수감자", "어린이", "학생", "영아", "무직", "은퇴자", "가족 일을 돕는 아이"].includes(role))
    offer(18, `${age}세, ${role}의 마지막 상대는 ${type === "돌림병" ? "돌림병" : "병"}이었다.`);
  if (illness && prison && player.job === "수감자") {
    const level = prison.text.match(/LEVEL [1-6]/)[0];
    const duration = age - prison.age;
    if (duration > 0) offer(48, `임펠다운 ${level}에 갇힌 지 ${duration}년, 감방에서 병으로 눈을 감았다.`);
  }
  // Match the detail as well: several scenes can share one cause.
  const endings = [
    ["천룡인에게 저항한 뒤 처형", "샤를리아", "노예 사냥에 끌려가던 사람을 돕다가 샤를리아 궁의 명령으로 처형됐다."],
    ["암살", "연회의 술잔", "성지의 연회에서 독이 든 잔을 들었다. 범인은 끝내 밝혀지지 않았다."],
    ["해적단 내부의 배신", "전리품", "전리품을 두고 다툰 끝에, 같은 깃발 아래 있던 동료들에게 뒤를 잡혔다."],
    ["해군의 해적 소탕 작전", "스모커", "스모커의 부대가 포위망을 좁혀 왔고, 그날이 마지막 교전이 됐다."],
    ["해적의 약탈 중 피살", "가족을 지키려다", "빅 맘 해적단이 식량을 걷으러 온 날, 가족을 지키려다 쓰러졌다."],
    ["사고", "대리석 발코니", "성지의 연회에서 발코니 난간이 무너졌다. 호위병도 손쓸 틈이 없었다."],
    ["작전 중 선박 침몰", "암초", "해적선을 쫓던 군함은 암초를 넘지 못했다."],
  ];
  for (const [death, clue, line] of endings)
    if (type === death && detail.includes(clue)) offer(68, line);
  const duel = /^(.+?)(?:와|과)의 전투$/.exec(type);
  if (duel && detail.includes("해루석이 박혀"))
    offer(74, `${duel[1]}의 칼날에 박힌 해루석이 닿자 열매의 힘이 빠져나갔다.`);
  if (duel) offer(64, `${duel[1]}에게 맞선 전투가 마지막 싸움이 됐다.`);
  const firstSentence = detail.split(/[.!?]\s/)[0].replace(/[.!?]$/, "");
  const scene = firstSentence ? firstSentence + "." : "";
  if (type && !illness && !["노환", "영아 사망"].includes(type))
    offer(24, scene || `${age}세의 마지막 기록은 ‘${type}’이었다.`);
  const home = player.birthPlace?.name;
  if (age === 0)
    offer(30, (home ? home + "에서 " : "") + (type === "영아 사망" ? "태어나 첫날 눈을 감았다." : "첫 생일을 맞기 전에 눈을 감았다."));
  else if (illness && detail.includes("가족이 밤새"))
    offer(14, "가족이 밤새 곁을 지켰지만 아이의 열은 내리지 않았다.");
  else if (illness && detail.includes("약품이 부족"))
    offer(14, "감염병에 걸렸을 때, 섬에는 쓸 약이 부족했다.");
  else
    offer(10, scene || `${home || "바다"}에서 시작된 삶은 ${age}세까지 이어졌다.`);
  return best.text;
}
