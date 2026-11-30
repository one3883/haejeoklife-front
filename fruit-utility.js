// 비전투 능력 활용. 각 상황의 세 단서는 조작 눈금의 왼쪽·가운데·오른쪽에 대응한다.
const FruitUtility = (() => {
  const modes = {
    power: ["출력 조절", "약하게", "강하게", "⚡"],
    aim: ["정밀 제어", "왼쪽", "오른쪽", "◎"],
    range: ["범위 조절", "좁게", "넓게", "◯"],
    timing: ["타이밍", "시작", "끝", "◆"],
  };
  const visuals = {
    "얼음얼음 열매": ["❄", "#94e9ff"], "쿠릉쿠릉 열매": ["ϟ", "#ffd965"],
    "이글이글 열매": ["♨", "#ff996b"], "마그마그마 열매": ["♨", "#ff8065"],
    "수술수술 열매": ["✚", "#7ee7e3"], "실실 열매": ["≋", "#dfd5fc"],
    "새새 열매 모델 불사조": ["♨", "#75d7fb"], "어둠어둠 열매": ["◉", "#c09df8"],
    "번쩍번쩍 열매": ["✦", "#ffe88a"], "모래모래 열매": ["∴", "#e6c985"],
  };
  const cases = [];
  function add(fruit, title, setting, action, mode, clues, success, low, high, site) {
    cases.push({ fruit, title, setting, action, mode, clues, success, low, high, site });
  }

  add("얼음얼음 열매", "마지막 나룻배", "다리가 끊겨 약을 실은 수레가 물가에 멈췄습니다. 옆 물길은 나룻배가 써야 합니다.", "바다를 얼려 건널목을 낸다", "range",
    ["한 사람이 약상자 하나를 들고 건넙니다.", "손수레 두 대가 나란히 건너야 합니다.", "마차 행렬 전체가 한꺼번에 건너야 합니다."],
    "얼음길로 약을 건넸습니다. 옆 수로에서는 마지막 배가 제시간에 떠났습니다.", "길 가장자리가 갈라져 수레가 되돌아왔습니다.", "나룻배의 키까지 얼어붙어 막배가 결항했습니다.", "끊긴 다리");
  add("수술수술 열매", "들것이 지나갈 자리", "진료소 입구가 무너졌습니다. 의사가 받침돌은 그대로 두고 표시한 들보만 옮겨 달라고 합니다.", "ROOM 안에서 들보와 바깥 돌을 바꾼다", "aim",
    ["표시는 왼쪽 문설주 곁에 있습니다.", "붕대가 가운데 들보에 묶여 있습니다.", "오른쪽 문짝에 걸친 들보에 흰 표시가 있습니다."],
    "들보가 자갈과 자리를 바꾸자 들것이 통과했습니다. 의사가 곧바로 수술에 들어갑니다.", "옆의 잔해만 옮겨 들것이 멈춰 섰습니다.", "받침돌이 빠져 구조대가 다시 지지대를 세웠습니다.", "텅 빈 진료소");
  add("쿠릉쿠릉 열매", "손으로 돌리던 펌프", "침수된 건물에서 기술자가 배수 펌프의 전선을 내밉니다. 모터는 멀쩡하고 발전기만 꺼졌습니다.", "펌프에 직접 전력을 공급한다", "power",
    ["작은 보조 모터만 연결됐습니다.", "표준 모터 한 대가 물을 기다립니다.", "대형 펌프 두 대가 동시에 돌아야 합니다."],
    "배수구로 물이 쏟아졌습니다. 바닥에 남은 장부까지 마른 채 건졌습니다.", "모터가 한 번 떨리고 멈췄습니다. 물이 계속 차오릅니다.", "퓨즈가 끊어져 사람들이 다시 양동이를 들었습니다.", "낡은 학교");
  add("이글이글 열매", "빨랫줄 아래의 도주로", "도둑이 골목을 달려옵니다. 빈 돌바닥에 잠깐 불길을 일으키면 발을 멈추게 할 수 있습니다. 양옆은 목조 주택입니다.", "불길로 도주로를 끊는다", "power",
    ["골목은 한 사람 폭이고 마른 차양이 낮게 늘어져 있습니다.", "수레 한 대 폭의 돌길입니다. 바닥은 말랐습니다.", "넓은 돌광장에 빗물이 고여 불씨가 금세 꺼집니다."],
    "도둑이 불길 앞에서 보따리를 놓쳤습니다. 가게 주인이 잃어버린 돈을 되찾았습니다.", "도둑이 낮은 불길을 뛰어넘어 사라졌습니다.", "불이 차양을 타고 번져 주민들이 지붕에 물을 퍼부었습니다.");
  add("고무고무 열매", "끊어진 구조줄", "부두에서 밧줄 끝이 파도에 쓸려갑니다. 발을 고정하고 팔을 뻗으면 줄을 되잡을 수 있습니다.", "팔을 뻗어 움직이는 줄을 낚아챈다", "timing",
    ["줄 끝이 물결 앞머리에 실려 옵니다.", "줄 끝이 파도의 한가운데에서 솟습니다.", "파도가 거의 빠져야 줄 끝이 드러납니다."],
    "손에 감긴 밧줄을 당겨 작업선을 부두에 붙였습니다.", "줄이 닿기 전에 손을 오므렸습니다. 작업선이 밀려났습니다.", "줄이 손밑으로 빠져나가 예인선을 기다렸습니다.", "무너진 방파제");
  add("힘힘 열매", "기울어진 돌문", "돌문 밑에 수레바퀴가 끼었습니다. 문을 밀어 올리되 낡은 경첩은 남겨야 합니다.", "돌문을 어깨로 밀어 올린다", "power",
    ["작은 쪽문이고 지렛대가 이미 받치고 있습니다.", "보통 크기의 돌문 한 짝이 걸렸습니다.", "두꺼운 성문이 수레를 누르고 있습니다."],
    "문이 경첩에 걸린 채 들려 수레가 빠져나왔습니다.", "문이 도로 내려앉아 수레를 비워야 했습니다.", "경첩이 뽑혀 일꾼들이 통행로를 막았습니다.");
  add("실실 열매", "풀려 버린 돛단", "돌풍에 돛 한 폭이 찢어졌습니다. 선원이 돛을 펼칠 때 찢어진 단을 실로 잇겠다고 손짓합니다.", "돛이 펴지는 순간 실로 잇는다", "timing",
    ["선원이 줄을 당기기 시작할 때 천이 팽팽합니다.", "줄을 절반쯤 감았을 때 양쪽 단이 만납니다.", "줄을 거의 다 감아야 마지막 주름이 펴집니다."],
    "실이 돛단을 붙잡았습니다. 바람을 받은 배가 제 힘으로 파도를 벗어났습니다.", "접힌 천을 함께 묶어 돛이 펴지지 않았습니다.", "바람이 돛단을 다시 갈라 예비 돛을 꺼냈습니다.", "storm");
  add("새새 열매 모델 불사조", "붕대가 모자란 밤", "의사가 지혈을 마친 환자들 곁에서 도움을 청합니다. 푸른 재생의 불꽃을 부상 부위에 나눠 줄 수 있습니다.", "푸른 불꽃으로 회복을 돕는다", "range",
    ["붕대를 감은 손 하나에 불꽃을 모아야 합니다.", "한 들것에 누운 환자의 두 다리에 불꽃이 필요합니다.", "나란히 누운 부상자 여럿이 처치를 기다립니다."],
    "의사가 붕대를 다시 풀어 보고 고개를 끄덕입니다. 환자들이 무사히 이송됐습니다.", "불꽃이 상처 일부에만 닿아 들것이 더 기다렸습니다.", "불꽃을 넓게 나누다 지쳐 의사가 처치를 이어받았습니다.", "텅 빈 진료소");
  add("쿠궁쿠궁 열매", "부서진 기중기", "새 방파제에 쓸 석재가 뒤엉켰습니다. 인부들이 안전하게 옮길 돌에 흰 천을 묶었습니다.", "표시한 석재만 중력으로 띄운다", "aim",
    ["천이 왼쪽 돌무더기에서 펄럭입니다.", "가운데 돌에 천이 묶였습니다.", "천이 맨 오른쪽 돌에 걸렸습니다."],
    "돌이 수레 위에 내려앉았습니다. 인부들이 썰물 전에 틈을 메웠습니다.", "다른 돌이 들려 작업 순서를 다시 맞췄습니다.", "옆 돌이 움직여 인부들이 작업대를 비웠습니다.", "무너진 방파제");
  add("떡떡 열매", "깨지기 직전의 창", "금이 간 유리창에서 조각이 떨어집니다. 끈끈한 떡으로 금 간 부분을 덮어 한 장씩 떼려 합니다.", "떡으로 유리 조각을 붙든다", "range",
    ["금은 손바닥만 한 모서리에 모였습니다.", "창 한 짝의 절반에 실금이 퍼졌습니다.", "거의 창 전체가 거미줄처럼 갈라졌습니다."],
    "유리 조각이 떡에 붙어 아이들이 지나는 길에 한 조각도 떨어지지 않았습니다.", "덮지 못한 조각이 떨어져 복도를 폐쇄했습니다.", "멀쩡한 옆 창틀까지 붙어 작업이 늦어졌습니다.", "낡은 학교");
  add("번쩍번쩍 열매", "안갯속 신호", "등대가 꺼졌습니다. 안개 너머 도선사가 등대의 회전 주기에 맞춰 빛을 한 번 보내 달라고 합니다.", "손끝에서 빛 신호를 보낸다", "timing",
    ["도선은 회전등이 돌기 시작하는 방향에 있습니다.", "등이 반 바퀴 돌 때 도선이 정면에 옵니다.", "회전이 한 바퀴 끝나갈 때 도선이 보입니다."],
    "도선사가 신호를 읽고 배를 안전한 수로로 이끌었습니다.", "빛이 도선 앞을 스쳐 신호를 다시 기다렸습니다.", "도선이 지나간 뒤에야 안개가 밝아졌습니다.");
  add("모래모래 열매", "비에 젖은 장부", "강물이 넘쳐 기록실 바닥이 젖었습니다. 젖은 바닥에 손을 대 수분을 빨아들이면 문서 상자를 옮길 수 있습니다.", "바닥의 수분을 흡수한다", "range",
    ["물은 상자 밑 좁은 틈에만 고였습니다.", "물웅덩이가 방 절반을 덮었습니다.", "문간부터 반대편 벽까지 물이 찼습니다."],
    "마른 바닥 위로 문서 상자를 끌어냈습니다.", "남은 물에 밑장이 젖어 글자가 번졌습니다.", "주변 나무 바닥까지 말라 갈라졌습니다.");
  add("물고기물고기 열매 모델 청룡", "좌초한 나룻배", "썰물에 바닥이 걸린 배 아래로 염운을 걸어 띄우려 합니다. 뱃사공이 선체를 받칠 폭을 짚어 줍니다.", "염운으로 선체를 받친다", "range",
    ["좁고 가벼운 통나무배입니다.", "객실 하나가 달린 나룻배입니다.", "짐수레가 두 줄로 선 넓은 운반선입니다."],
    "염운에 받쳐진 배가 모래톱을 넘어 물길로 돌아갔습니다.", "한쪽만 들려 짐부터 내려야 했습니다.", "옆 잔교까지 들썩여 승객들이 다시 내렸습니다.");
  add("흔들흔들 열매", "철거장의 마지막 벽", "사람들이 물러난 철거장에 벽 한 면이 남았습니다. 옆 건물의 기초를 건드리지 않고 금 간 벽을 허물 차례입니다.", "벽에 진동을 보낸다", "power",
    ["얇은 벽에 이미 큰 금이 나 있습니다.", "보통 두께의 벽돌벽입니다.", "두꺼운 석벽 끝에만 실금이 있습니다."],
    "벽이 안쪽으로 내려앉아 철거반이 통로를 열었습니다.", "먼지만 떨어져 인부들이 작업을 다시 시작했습니다.", "옆 건물까지 흔들려 거리가 폐쇄됐습니다.");
  add("마그마그마 열매", "식어 버린 주조로", "쇳물이 굳기 시작했습니다. 비워 둔 가열실에 마그마를 흘려 주조로를 되살릴 수 있습니다.", "마그마로 가열실을 데운다", "power",
    ["작은 틀에 쇳물이 아직 붉습니다.", "표준 주형 가장자리가 막 굳었습니다.", "대형 가마의 쇳물이 검게 식었습니다."],
    "쇳물이 다시 흘러나와 배의 새 닻이 완성됐습니다.", "쇳물이 틀 중간에서 굳어 닻을 다시 붓게 됐습니다.", "주형이 갈라져 대장장이가 쇳물을 비상 홈으로 돌렸습니다.");
  add("고양이고양이 열매 모델 표범", "기와 위의 우편낭", "바람에 날린 우편낭이 지붕 끝에서 미끄러집니다. 표범으로 변해 건너편 처마로 뛰어들 기회입니다.", "표범의 도약으로 우편낭을 낚아챈다", "timing",
    ["주머니가 비탈 초입에서 걸릴 듯합니다.", "가운데 기왓장이 들썩일 때가 기회입니다.", "끝 기와를 떠날 때 끈이 가까워집니다."],
    "발톱에 걸린 끈을 끌어올려 편지를 마른 채 돌려줬습니다.", "빈 기와만 밟고 편지는 배수로에 떨어졌습니다.", "발밑을 지나간 편지들이 골목에 흩어졌습니다.");
  add("개개 열매 모델 오오쿠치노마카미", "녹기 시작한 냉장고", "얼음 창고 벽이 녹아 생선 상자 사이로 물이 스밉니다. 냉기로 갈라진 벽을 다시 얼리려 합니다.", "냉기를 불어 틈을 얼린다", "range",
    ["손가락 너비의 틈 하나가 보입니다.", "상자 높이만큼 벽이 갈라졌습니다.", "벽 한 면 전체에 물방울이 맺혔습니다."],
    "얼음벽이 메워져 어부들이 아침 경매를 열었습니다.", "틈이 남아 생선을 다른 창고로 옮겼습니다.", "창고 문까지 얼어붙어 경매가 늦어졌습니다.");
  add("어둠어둠 열매", "매몰된 길표지", "무너진 빈 채석장에 길표지가 묻혔습니다. 안쪽은 비었지만 바깥에는 작업 도구가 쌓여 있습니다.", "어둠으로 표지를 덮은 잔해를 삼킨다", "range",
    ["작은 자갈 더미 한 곳만 걷으면 됩니다.", "수레 한 대만큼 돌이 쌓였습니다.", "넓은 공터 대부분이 낙석으로 덮였습니다."],
    "잔해가 어둠 속으로 꺼지자 길표지가 드러났습니다. 짐수레가 다시 길을 찾았습니다.", "남은 돌에 표지가 묻혀 길목이 계속 막혔습니다.", "작업 도구까지 빨려들어 인부들이 빈손으로 돌아섰습니다.");
  add("독독 열매", "빈 창고의 해충", "사람과 식료품을 빼낸 석조 창고입니다. 해충이 들끓는 방만 독가스로 채우고 봉인할 차례입니다.", "비운 방에 독가스를 푼다", "range",
    ["작은 골방 하나에서 벌레 소리가 납니다.", "가운데 창고 한 칸에 벌레가 모였습니다.", "널찍한 저장실 전체에 벌레가 퍼졌습니다."],
    "봉인한 방의 해충을 없애고 환기 뒤 창고를 돌려줬습니다.", "남은 벌레 떼 때문에 창고가 다시 문을 닫았습니다.", "옆 건물까지 비워야 해 장터가 하루 쉬었습니다.");
  add("하비하비 열매", "우리 밖의 맹수", "서커스 맹수가 빈 광장으로 뛰쳐나왔습니다. 몸에 손을 대 장난감으로 바꿀 수 있지만, 사람들의 기억에서도 사라집니다.", "맹수가 지날 때 손을 댄다", "timing",
    ["맹수가 수레 앞쪽을 스쳐 옵니다.", "수레 한가운데를 지날 때 손이 닿습니다.", "수레 뒷바퀴를 돌 때 닿을 거리입니다."],
    "장난감 짐승이 광장에 멎었습니다. 조련사는 빈 우리에 무엇이 있었는지조차 기억하지 못했습니다.", "손끝이 허공을 스쳤습니다. 사람들이 문을 걸어 잠갔습니다.", "꼬리를 놓쳐 공연장 전체를 비웠습니다.");
  add("용용 열매 모델 니드호그", "막힌 갱구", "갱도 입구를 바위가 가로막았습니다. 용으로 변해 앞발로 바위를 밀면 광부들이 나올 틈이 생깁니다.", "용의 앞발로 바위를 밀어낸다", "power",
    ["작은 바위가 이미 구르기 시작했습니다.", "수레만 한 바위가 입구에 걸렸습니다.", "집채만 한 바위가 깊숙이 박혔습니다."],
    "바위가 옆으로 굴러 광부들이 걸어 나왔습니다.", "바위가 다시 제자리에 끼어 구조가 지연됐습니다.", "지지대까지 밀려 구조대가 갱구를 다시 받쳤습니다.");

  add("새새 열매 모델 불사조", "부두에 남은 아이", "아이를 매표소 직원에게 맡기고 부두 위로 날아올랐습니다. 출항하는 배들 사이로 아이가 말한 줄무늬 손수건을 찾아야 합니다.", "불사조로 날아올라 부모가 탄 배를 찾는다", "aim",
    ["항구 왼편 작은 돛대에서 손수건이 나부낍니다.", "정면의 여객선 난간에서 줄무늬가 번뜩입니다.", "오른편, 짐을 내리는 배 너머로 손수건이 보입니다."],
    "갑판에 내려앉아 아이가 기다린다고 전했습니다. 부모는 막 걷으려던 널빤지를 다시 놓고 아이에게 달려갔습니다.", "다른 배의 깃발을 따라가는 사이 여객선이 떠났습니다. 직원이 아이를 보호하기로 했습니다.", "한 척 더 지나쳐 착륙했습니다. 아이는 다음 배편을 기다리게 됐습니다.", "lost_child");

  function eligible() {
    return p && p.age >= 16 && p.job !== "노예" && !p.flags.impelDown &&
      (p.fruit || p.extraFruits?.length);
  }

  function available() {
    return eligible() && p.age - (p.flags.fruitUtilityShownAt ?? -10) >= 4;
  }

  function ownedCases() {
    const fruits = new Set([p.fruit, ...(p.extraFruits || [])]);
    return cases.filter(s => fruits.has(s.fruit) && ["S", "A"].includes(fruitGrade(s.fruit)));
  }

  function annualScene() {
    if (!available()) return null;
    const atShore = !INLAND.includes(p.place.name);
    const pool = ownedCases().filter(s => {
      if (s.site === "lost_child" || p.seenScenes?.["fruit_utility_" + s.fruit] !== undefined) return false;
      if (s.site === "storm") return !!p.ship && atShore;
      return atShore || !["얼음얼음 열매", "물고기물고기 열매 모델 청룡", "번쩍번쩍 열매", "고무고무 열매", "쿠궁쿠궁 열매"].includes(s.fruit);
    });
    if (!pool.length || Math.random() >= 0.12) return null;
    const s = rand(pool);
    const scene = {
      key: "fruit_utility_" + s.fruit, title: s.title, body: s.setting,
      utilityCase: s, minAge: 16, cooldown: 6,
      callbackValid: () => eligible() && (scene.utilityChoices || available()) && ownedCases().includes(s),
      choices: [{ title: "현장 사람들에게 맡긴다", desc: "능력을 쓰지 않고 물러납니다.",
        run: () => log(s.title + " — 현장의 판단에 맡겼습니다.") }],
    };
    return scene;
  }

  function choicesFor(scene) {
    // 같은 장면을 다시 그려도 단서와 등장 여부를 다시 뽑지 않는다.
    if (scene.utilityChoices) return scene.utilityChoices;
    if (!available() || !scene.choices) return scene.choices;
    const site = scene.utilitySite || (scene.key?.startsWith("hz_storm_") ? "storm" : null);
    if (!scene.utilityCase && !site) return scene.choices;
    const pool = ownedCases().filter(s => scene.utilityCase ? s === scene.utilityCase : s.site === site);
    if (!pool.length) return scene.choices;
    if (!scene.utilityCase && Math.random() >= 0.45) {
      scene.utilityChoices = scene.choices;
      return scene.choices;
    }
    const s = rand(pool);
    const band = ri(0, 2);
    const choice = {
      title: s.action, desc: s.fruit + " · " + modes[s.mode][0],
      challenge: { scenario: s, band },
      hasFollowUp: !!scene.utilitySuccess,
      run() {
        if (!this.outcome) return;
        const won = this.outcome === "success";
        this.resultText = s[this.outcome];
        if (won) {
          gainStanding(2);
          scene.utilitySuccess?.();
          if (scene.key === "job_community" && p.place.name === p.birthPlace?.name)
            p.flags.hometownDev = (p.flags.hometownDev || 0) + 2;
        } else if (site === "storm") hullHit(8);
        else if (this.outcome === "high" && s.fruit === "이글이글 열매") {
          // 주민들의 차양 수리를 돕되, 가진 돈 이상을 부담시키지 않는다.
          const repair = Math.min(Math.max(0, p.money), Math.round(annualSalary() * 0.03));
          p.money -= repair;
          if (repair) this.resultText += " 차양 수리비 " + repair.toLocaleString() + "베리를 보탰습니다.";
          p.relationship -= 2;
        } else p.happiness -= 2;
        log(this.resultText);
      },
    };
    p.flags.fruitUtilityShownAt = p.age;
    scene.utilityChoices = [choice, ...scene.choices];
    scene.choices = scene.utilityChoices;
    return scene.utilityChoices;
  }

  function play(choice, button, commit) {
    const { scenario: s, band } = choice.challenge;
    const [label, left, right, icon] = modes[s.mode];
    const host = button.parentElement;
    const previous = [...host.children];
    const panel = document.createElement("section");
    panel.className = "fruit-control";
    panel.dataset.mode = s.mode;
    panel.setAttribute("aria-label", label);
    const timing = s.mode === "timing";
    panel.innerHTML = `<strong></strong><p></p>
      <div class="fruit-track" aria-hidden="true"><b></b><i></i></div>
      <div class="fruit-scale"><span></span><span></span></div>
      <label><span></span> <output></output><input type="range" min="0" max="100" step="1" value="50"></label>
      <div class="fruit-buttons"><button type="button" class="choice">능력 발동</button><button type="button" class="choice">돌아가기</button></div>`;
    const el = q => panel.querySelector(q);
    el("strong").textContent = s.fruit + " · " + label;
    el("p").textContent = s.setting + " " + s.clues[band] + (timing ? " 표시가 알맞은 구간에 올 때 발동하세요." : " 눈금을 움직인 뒤 발동하세요.");
    el(".fruit-scale span").textContent = left;
    el(".fruit-scale span:last-child").textContent = right;
    el("label span").textContent = label;
    const slider = el("input");
    const marker = el("i");
    const track = el(".fruit-track");
    const readout = el("output");
    if (s.mode === "aim") {
      for (const position of [17, 50, 83]) {
        const target = document.createElement("span");
        target.textContent = "◉";
        target.style.left = position + "%";
        track.appendChild(target);
      }
    }
    const visual = visuals[s.fruit];
    marker.textContent = visual?.[0] || icon;
    const colors = { power: "#ffad64", aim: "#73dfe5", range: "#99bafb", timing: "#e8c476" };
    panel.style.setProperty("--fruit-accent", visual?.[1] || colors[s.mode]);
    const buttons = panel.querySelectorAll("button");
    host.replaceChildren(panel);
    let frame, value, closed = false;
    function paint(v) {
      value = v;
      marker.style.left = (s.mode === "range" ? 50 : v) + "%";
      if (s.mode === "power" || s.mode === "range") {
        track.style.setProperty("--level", v + "%");
      }
      readout.textContent = v + "%";
    }
    if (timing) {
      slider.hidden = true;
      const start = performance.now();
      const tick = now => {
        if (!panel.isConnected) return;
        const cycle = ((now - start) / 2400) % 2;
        paint(Math.round(100 * (1 - Math.abs(1 - cycle))));
        frame = requestAnimationFrame(tick);
      };
      tick(start);
      buttons[0].focus({ preventScroll: true });
    } else {
      slider.oninput = () => paint(Number(slider.value));
      paint(50);
      slider.focus({ preventScroll: true });
    }
    function close() {
      if (closed || !panel.isConnected) return false;
      closed = true;
      cancelAnimationFrame(frame);
      return true;
    }
    buttons[1].onclick = () => {
      if (!close()) return;
      host.replaceChildren(...previous);
      button.focus({ preventScroll: true });
    };
    buttons[0].onclick = () => {
      if (!close()) return;
      const center = [17, 50, 83][band];
      const tolerance = s.mode === "aim" ? 10 : s.mode === "timing" ? 14 : 13;
      choice.outcome = value < center - tolerance ? "low" : value > center + tolerance ? "high" : "success";
      commit();
    };
  }
  return { annualScene, choicesFor, play };
})();
