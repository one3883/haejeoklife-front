(() => {
  "use strict";
  const name = "보아 핸콕";
  const island = "아마존 릴리";
  // 연간 사건 목록은 예약할 때 장면 키를 기록한다. 실제 접견은 별도 키로 기록한다.
  const audienceKey = "dialogue_hancock_audience";
  const meetingKey = "dialogue_hancock_meeting";
  const travelKey = "dialogue_hancock_travel";
  const affectionKey = "dialogue_hancock_affection";
  const teamUpKey = "dialogue_hancock_team_up";
  const age = () => canonYear() - 1493;
  const has = (data, id) => data.stages.includes(id);
  const metBefore = ({ p, data }, id) => (data.usedAt["stage:" + id] ?? Infinity) < p.age;
  // Once the player respects her boundaries or earns her confidence, introductory
  // disrespectful options do not come back even if relationship scores later fall.
  function updateBoundaries({ n, data }) {
    if (has(data, "confidence") || has(data, "respect") ||
        (n.rel >= 65 && data.trust >= 65) ||
        ["연인", "배우자", "전 배우자"].includes(n.role) || data.separated ||
        data.history?.some(entry => ["연애", "결혼", "이별", "이혼"].includes(entry.kind)))
      data.hancockBoundariesUnderstood = true;
  }
  const earlyQuestions = ({ data }) => !data.hancockBoundariesUnderstood;

  function present({ p, n }) {
    if (p.age < 18 || age() < 18 || n?.alive === false || p.status === "천룡인" ||
        p.job === "노예" || p.job === "수감자" || p.flags?.impelDown) return false;
    if (n?.role !== "배우자") return p.place?.name === island;
    if (p.spouseId !== n.id) return false;
    if (!n.dialogue?.travel) return p.place?.name === island;
    if (window.WorldMap && Object.prototype.hasOwnProperty.call(n, "mapFollow"))
      return window.WorldMap.present(n);
    return n.dialogue.travel === "together" || p.place?.name === island;
  }

  function annualInvitation({ p, n }) {
    return (!!n?.dialogue?.visits || !!p.flags?.storyHancockRomance) && n?.role !== "배우자" &&
      !(npcById(p.spouseId)?.alive && npcById(p.spouseId)?.role === "배우자") &&
      p.place?.name === island && present({ p, n });
  }

  // 결혼한 뒤에는 루피 이야기를 꺼내지 않는다. 결혼 전에 남긴 기억도 두 사람의 이야기로 바꿔 적는다(예전 저장 포함).
  const luffyMemory = "루피를 향한 핸콕의 마음을 존중하며 스스로 결정할 시간을 줌";
  const marriedMemory = "핸콕이 스스로 마음을 정할 때까지 재촉하지 않고 기다려 줌";
  function settleMemories(n) {
    if (n?.role !== "배우자") return;
    for (const entry of n.mem || []) if (entry?.t === luffyMemory) entry.t = marriedMemory;
    if (Array.isArray(n.story))
      n.story = n.story.map(line => typeof line === "string" ? line.replace(luffyMemory, marriedMemory) : line);
  }

  function attractedToLuffy(n) {
    if (n?.role === "배우자") return false;
    // canonSeen은 뉴스가 예약될 때도 기록되므로 아직 화면에 나오지 않은 장면은 제외한다.
    return !(p.story||p.flags?.storyFinale?.completed) && luffyBondWorld() && canonNewsApplied("sabaody");
  }

  function courtshipAllowed({ p, n }) {
    const spouse = npcById(p.spouseId);
    return !(spouse?.alive && spouse.role === "배우자") &&
      !isBloodRelative(n) && (!n.spouse || n.spouse === p.name);
  }

  const byRelationship = (guest, lover, spouse) => ({ n }) =>
    n.role === "배우자" ? spouse : n.role === "연인" ? lover : guest;
  const spouseHere = (p, n) => n?.alive && n.id === p.spouseId && n.role === "배우자" && present({ p, n });
  const artTags = ({ n }) => [
    n?.role === "배우자" ? "Hancock wife" :
      n?.role === "연인" ? "Hancock relationship" : "Hancock",
  ];

  function teamUpScene({ p, n }) {
    const place = p.place;
    const data = n?.dialogue;
    const ready = () => p.place?.name === place?.name && birthAllowed(place) &&
      place.name !== MARIJOA.name && place.name !== RAFTEL.name &&
      n?.alive && ["지인", "연인"].includes(n.role) && p.age >= 18 && age() >= 18 &&
      NpcDialogue.romanceEnabled(n) &&
      p.status !== "천룡인" && p.job !== "노예" && p.job !== "수감자" &&
      !p.flags.impelDown && !p.flags.pendingDeath && courtshipAllowed({ p, n }) &&
      data?.visits > 0 && !data.teamUp && p.age > (data.firstVisitAge ?? data.lastVisitAge ?? p.age) &&
      (data.trust >= 55 || metBefore({ p, data }, "border"));
    if (!ready()) return null;
    const warlord = canonNewsApplied("reverie") ? "전 칠무해" : "칠무해";
    return {
      key: teamUpKey, specialPlace: place.name, tags: artTags({ n }), essential: true,
      callbackValid: ready,
      title: "보아 핸콕과 협공",
      body: `길을 걷다 익숙한 목소리를 듣습니다. ${warlord}를 쓰러뜨려 이름을 알리려는 해적들이 핸콕을 에워쌌습니다. 핸콕이 앞줄을 밀어내는 사이, 뒤쪽 지붕에서 해적 하나가 석궁을 들어 올립니다.`,
      choices: [
        {
          title: "석궁을 막고 핸콕과 협공한다",
          desc: "핸콕의 엄호로 승률이 오릅니다. 이기면 신뢰를 얻고, 지면 부상을 입습니다.",
          run: () => {
            if (!ready()) return;
            const won = battle({ foe: "칠무해를 노린 해적단", base: -0.08, extra: 0.18, loseHp: [9, 17], nonFatal: true });
            data.teamUp = won ? "won" : "lost";
            n.lastSeen = p.age;
            if (won) {
              data.trust = Math.min(100, data.trust + 9);
              n.rel = Math.min(100, n.rel + 8);
            }
            const aftermath = won
              ? "당신이 석궁을 쳐내자 핸콕이 해적단의 퇴로를 막았습니다. “뒤를 맡길 사람은 아무나 고르지 않는다. 오늘 일은 기억하마.”"
              : "빗나간 석궁 화살이 벽을 갈랐습니다. 핸콕이 남은 해적을 물리치고 부상당한 당신을 골목 밖으로 데리고 나왔습니다.";
            const result = scenes[sceneIndex + 1];
            if (result?.key?.startsWith("battle_")) result.body += "\n\n" + aftermath;
            const memory = won ? "핸콕과 협공해 그녀를 습격한 해적단을 물리침" : "핸콕과 협공하다 부상을 입고 그녀에게 구조됨";
            npcStory(n, memory);
            log(memory);
          },
        },
        {
          title: "싸움이 번지기 전에 주민들을 대피시킨다",
          desc: "주민을 안전한 곳으로 안내합니다.",
          run: () => {
            if (!ready()) return;
            data.teamUp = "passed";
            data.trust = Math.min(100, data.trust + 4);
            n.rel = Math.min(100, n.rel + 3);
            p.reputation += 2;
            log("핸콕이 해적들을 상대하는 동안 주민을 대피시킴");
          },
        },
      ],
    };
  }

  function travelScene({ p, n }) {
    const ready = () => spouseHere(p, n) && p.place.name === island && !n.dialogue?.travel;
    if (!ready()) return null;
    function decide(travel, memory) {
      n.home = island;
      n.dialogue.travel = travel;
      npcStory(n, memory);
      log(memory);
    }
    return {
      key: travelKey, specialPlace: island, tags: artTags({ n }), essential: true,
      callbackValid: ready,
      title: "결혼 후 첫 항해 — 핸콕과 함께 갈까?",
      body: "결혼식이 끝난 뒤 핸콕과 함께 항구로 내려왔습니다. 핸콕이 쿠자 전사들에게 섬을 맡기고 다음 항해부터 동행할지, 아마존 릴리에 남아 당신의 귀항을 기다릴지 묻습니다.",
      choices: [
        { title: "핸콕과 함께 여행한다", desc: "다음 출항부터 같은 섬에 기항합니다.", run: () =>
          decide("together", "핸콕과 다음 항해를 함께하기로 함") },
        { title: "핸콕은 아마존 릴리에 남는다", desc: "아마존 릴리에 돌아오면 다시 만날 수 있습니다.", run: () =>
          decide("stay", "핸콕은 아마존 릴리에 남고 돌아올 때 다시 만나기로 함") },
      ],
    };
  }

  function affectionScene(p, n) {
    const place = p.place.name;
    function remember(text) {
      p.flags.hancockAffectionAge = p.age;
      npcStory(n, text);
      log(text);
    }
    return {
      key: affectionKey, specialPlace: place, tags: artTags({ n }), essential: true,
      callbackValid: () => spouseHere(p, n) && p.place.name === place && !!n.dialogue?.travel,
      title: "둘만의 저녁 — 보아 핸콕",
      body: place === island
        ? "쿠자의 순찰 교대가 끝난 뒤, 핸콕과 함께 궁전 테라스에서 해가 지는 모습을 봅니다. 핸콕이 먼저 당신 곁으로 다가옵니다."
        : "항구가 조용해지자 핸콕이 난간에 기댄 당신 옆에 섭니다. 두 사람에게 오랜만에 아무 일정도 없는 저녁입니다.",
      choices: [
        { title: "핸콕을 끌어안고 가볍게 입맞춘다", desc:"건강 +8 · 행복 +7", run: () => {
          p.happiness = clamp(p.happiness + 7);
          p.health = clamp(p.health + 8);
          remember("핸콕과 저녁 바다를 보며 입맞춤을 나누고 휴식함");
        } },
        { title: "손을 잡고 해안을 산책한다", desc:"건강 +12 · 친밀도 +2", run: () => {
          p.health = clamp(p.health + 12);
          n.rel = Math.min(100, n.rel + 2);
          remember("핸콕과 해안을 산책하며 몸을 회복함");
        } },
        { title: "차를 나누어 마시며 오늘 이야기를 들려준다", desc:"건강 +6 · 행복 +6 · 신뢰도 +2", run: () => {
          p.health = clamp(p.health + 6);
          p.happiness = clamp(p.happiness + 6);
          n.dialogue.trust = Math.min(100, n.dialogue.trust + 2);
          remember("핸콕과 차를 마시며 심신을 회복함");
        } },
      ],
    };
  }

  NpcDialogue.register({
    id: "hancock",
    name,
    scenes: [meetingKey],
    storyScenes: [travelKey, affectionKey, teamUpKey],
    exclusiveRomance: true,
    age,
    present,
    annualInvitation,
    initialTrust: 28,
    rewardCooldown: 1,
    onDialogueUpdate: updateBoundaries,
    onSync: settleMemories,
    relationship: {
      eligible: courtshipAllowed,
      ineligibleReason: () => "현재 관계에서는 핸콕에게 고백할 수 없습니다.",
      directMilestones: true,
      allowEarlyConfession: true,
      confessLabel: "핸콕에게 고백한다",
      proposeLabel: "핸콕에게 청혼한다",
      thresholds: ({ n } = {}) => attractedToLuffy(n)
        ? { rel: 90, trust: 85, marryRel: 94, marryTrust: 90, minYears: 6 }
        : { rel: 75, trust: 75, marryRel: 90, marryTrust: 85, minYears: 2 },
      lines: {
        reject: "그대의 마음은 알겠다. 하지만 아직 내 마음을 맡길 수는 없느니라.",
        accept: "그대가 돌아오는 날을 기다리게 되었다. 이제는 그 마음을 숨기지 않겠다.",
        wait: "여제로서의 책임도, 그대의 삶도 가볍지 않다. 조금 더 서로를 알아가자꾸나.",
        marry: "그래. 그대와 함께할 내일을 나도 바라느니라.",
        repair: "혼자 짐작하지 말고 내게 직접 말하라. 나도 그대에게 숨기지 않겠다.",
        jealous: "누구와 말을 나눌지까지 그대가 정할 수는 없느니라. 나를 믿어 다오.",
        separate: "그대가 정녕 그렇게 바란다면… 쿠자의 여제로 돌아가겠다.",
      },
      onMarry: ({ p, n, data }) => {
        settleMemories(n);
        delete data.travel;
        const travel = travelScene({ p, n });
        if (travel && !scenes.slice(sceneIndex + 1).some(scene => scene.key === travelKey))
          scenes.splice(sceneIndex + 1, 0, travel);
      },
      onSeparate: ({ n, data }) => {
        data.travel = "stay";
        window.WorldMap?.setFollowing(n, false);
        n.home = island;
      },
    },
    extraEncounter: ctx => ctx.p.place?.name !== island ? teamUpScene(ctx) : null,
    artTags,
    npc: () => ({
      name, gender: "여성", role: "지인", personality: "자존심이 강한",
      age: age(), aff: "해적", job: "아마존 릴리의 황제", power: 93, rel: 24,
    }),
    opening: byRelationship(
      "그대가 섬에 발을 들였다는 보고를 받았다. 무슨 용건인지는 여기서 말하라.",
      "그대를 여기까지 부른 건 나다. 그러니 그렇게 멀리 앉을 필요는 없느니라.",
      "왔군. 오늘은 네가 돌아올 때까지 기다리라고 한 것이 아니다. 그저 차가 아직 따뜻할 뿐이다."),
    recall: ({ n, data }) => {
      if (n.role === "배우자") return "돌아왔군. 바다에서 있었던 일을 들려주겠느냐? 차는 준비해 두었다.";
      if (n.role === "연인") return "이곳에서는 서두를 필요 없다. 그대가 없는 동안 있었던 일부터 들려주마.";
      if (data.separated || n.role === "전 배우자") return "다시 이곳에 왔군. 지난 일까지 잊은 것은 아니다. 그래도 이야기해 보아라.";
      if (attractedToLuffy(n) && data.trust < 75) return "밀짚모자에게서 소식이 올 때면, 아무 일도 손에 잡히지 않는구나. …그대의 용건은 무엇이지?";
      if (n.rel >= 65 && data.trust >= 65) return "오늘은 호위를 물렸다. 그대와는 조금 더 솔직하게 이야기하고 싶구나.";
      if (has(data, "confidence")) return "지난번에 들은 말을 가볍게 옮기지 않았더군. 오늘은 호위 없이 이야기해도 되겠다.";
      if (data.teamUp === "won") return "지붕에서 날아온 화살을 기억한다. 그때처럼 오늘도 그대에게 등을 보여도 되겠구나.";
      return "정한 곳에서 기다렸군. 약속을 기억하는 사람은 다시 만나도 뜻밖이 아니지.";
    },
    actions: {
      talk: { rel: 3, trust: 2, reply: byRelationship(
        "조금 늦어도 좋다. 그대가 직접 본 일이라면 끝까지 들을 테니.",
        "다음에 만날 때까지 아껴 둔 이야기가 있다. 오늘은 그대가 먼저 말해 다오.",
        "오늘은 여제에게 올리는 보고가 아니다. 사건이 없었다면, 점심에 무얼 먹었는지부터 들려다오.") },
      ask: { options: [
        { label: "쿠자의 항구 규칙을 묻는다", when: ({ n }) => !["연인", "배우자"].includes(n.role), rel: 2, trust: 3, reply: "해안에서 허락을 기다려라. 그 약속을 지킨 사람에게는 나도 예를 갖춘다." },
        { label: "여제의 의무에 대해 묻는다", rel: 2, trust: 3, reply: byRelationship(
          "이 섬에 사는 이들의 두려움도 내 몫이다. 그것을 다른 이에게 넘길 생각은 없다.",
          "오늘 저녁에는 전사들 앞에 서야 한다. 그 뒤에 그대와 함께 있어도 되겠느냐?",
          "섬의 일은 내가 챙긴다. 함께 정할 일이라면 먼저 그대와 의논하마.") },
        { label: "밀짚모자를 향한 마음을 존중한다", when: ({ n }) => attractedToLuffy(n), rel: 2, trust: 4, reply: "그 마음까지 그대가 존중해 주리라고는 생각지 못했다." },
        { label: "여제라는 지위를 이용해 달라고 한다", when: earlyQuestions, rel: -5, trust: -5, reply: "내 지위만 보고 찾아온 것이냐? 무례하구나." },
        { label: "과거 이야기를 억지로 캐묻는다", when: earlyQuestions, rel: -7, trust: -8, reply: "말하고 싶지 않다고 했다. 그만두어라." },
        { label: "서로의 미래와 여제의 책임을 이야기한다", when: ({ n }) => ["연인", "배우자"].includes(n.role), rel: 2, trust: 4, reply: "쿠자의 안전은 여전히 내 책임이다. 그대와 의논할 수 있어 기쁘구나." },
        { label: "다음엔 둘이 어디에서 만날지 묻는다", when: ({ n }) => n.role === "연인", reply: "온 섬에 알릴 일도 아니지. 해안의 망루에서 보자. 그대와 처음 약속했던 곳이다." },
        { label: "결혼식 날에 대해 묻는다", when: ({ n }) => n.role === "배우자", reply: "전사들 앞에서 그대 손을 잡았을 때다. 그 손이 내 손만큼 떨리는 걸 그제야 알았느니라." },
      ] },
      meal: {
        when: ({ p, data }) => data.trust >= 54 && p.money >= 5000,
        rel: 4, trust: 2,
        reply: byRelationship(
          "쿠자의 전사들과 식탁을 나눈 적 있느냐? 오늘은 여기서 천천히 먹어도 좋다.",
          "지난번에 먼저 손이 갔던 반찬을 준비했다. 눈치채는지 한번 지켜보마.",
          "그대가 좋아하는 건 이쪽에 덜어 두었다. 식기 전에 같이 먹자꾸나."),
      },
      train: {
        when: ({ p, data }) => data.trust >= 52 && p.health >= 25,
        rel: 2, trust: 4,
        reply: byRelationship(
          "멀리서 눈으로만 따라오지 마라. 첫 동작에서 상대의 무게가 어느 발에 실렸는지 보아라.",
          "오늘만큼은 호위가 뒤에 없다. 그러니 그대의 진짜 실력을 보여 다오.",
          "지난번 내 앞에서 발을 헛디뎠던 수가 있지. 이번에는 내가 빈틈을 보이면 망설이지 말거라."),
      },
      gift: {
        when: ({ p, data }) => data.trust >= 58 && p.money >= 15000,
        rel: 4, trust: 1,
        reply: byRelationship(
          "그대가 직접 골랐다고? 두고 가거라. …함부로 두지는 않겠다.",
          "이걸 고르는 동안 내 생각을 했느냐? 그렇다면 어디에서 골랐는지도 말해 다오.",
          "고맙다. 매일 손이 닿는 곳에 두겠다. 지난번 그대가 준 것도 거기에 있느니라."),
      },
      dream: {
        when: ({ n }) => n.rel >= 45,
        rel: 2, trust: 3,
        reply: byRelationship(
          "그런 이야기를 내게 할 줄은 몰랐군. 모처럼 꺼냈으니 끝까지 들려다오.",
          "그대가 망설일 때에도 곁에 있고 싶다. 무슨 일이 마음에 걸리는지 말해 다오.",
          "그대의 꿈은 아직 그대의 것이다. 그 길에서 내 도움이 필요할 때에는 먼저 내게 말하거라."),
      },
      date: {
        label: "해안을 함께 산책한다", when: ({ p, n, data }) => n.rel >= 65 && data.trust >= 65 && p.money >= 5000,
        rel: 4, trust: 3, cost: 5000,
        reply: byRelationship("이런 한가한 시간도 나쁘지 않구나.", "그대와 걷는 이 길이 좋다.", "오늘은 조금 더 멀리 걸어 보자꾸나."),
      },
    },
    stages: [
      {
        id: "border", label: "섬의 규칙을 지키고 다시 오겠다고 약속한다",
        when: () => true, rel: 4, trust: 4,
        memory: { id: "hancock_border", text: "핸콕에게 쿠자의 해안 출입 규칙을 지키겠다고 약속함" },
        reply: "좋다. 다음에 오거든 오늘처럼 해안에서 기다려라.",
      },
      {
        id: "escort", label: "쿠자 전사들과 표류한 보급선을 해안으로 인도한다",
        when: ctx => ctx.data.trust >= 54, rel: 5, trust: 5,
        memory: { id: "hancock_escort", text: "쿠자의 보급선이 돌아오도록 바깥 항로에서 도왔음" },
        reply: "우리 배가 앞바다에서 길을 되찾았다. 전사들에게 들었다. 그대가 마땅히 받을 감사다.",
      },
      {
        id: "confidence", label: "그녀가 먼저 말하고 싶을 때까지 기다린다",
        when: ctx => ctx.data.trust >= 65, rel: 5, trust: 6,
        memory: { id: "hancock_confidence", text: "핸콕이 자신의 과거를 이야기할 때까지 말없이 기다렸음" },
        reply: "재촉하지 않는 사람이 흔하지는 않더구나. 오늘 들은 말은 바다가 다 듣게 두지 말아라.",
      },
      {
        id: "respect", label: "루피를 향한 마음을 존중하며 자신의 마음을 전할 때를 기다린다", romance: true,
        when: ctx => attractedToLuffy(ctx.n) && courtshipAllowed(ctx) &&
          !["연인", "배우자"].includes(ctx.n.role) && ctx.data.trust >= 60,
        rel: 3, trust: 4,
        memory: { id: "hancock_respect", text: luffyMemory },
        reply: "대답을 재촉하지 않겠다는 말, 기억해 두마. 나도 그대에게 숨기지 않고 대답하겠다.",
      },
    ],
    pendingScene: travelScene,
    encounter: ({ p, n, restore }) => {
      const place = p.place.name, turn=p.age;
      let shown=!!restore?.applied;
      const ready = () => p.age===turn && p.place.name === place && present({ p, n }) &&
        (shown || p.age - (p.seenScenes?.[audienceKey] ?? -Infinity) >= ((annualInvitation({ p, n }) || window.FamilyRoute?.priority()==="hancock") ? 1 : 4));
      const mark=()=>{shown=true;(p.seenScenes||={})[audienceKey]=p.age;};
      if (!ready()) return null;
      if (spouseHere(p, n)) {
        if(!n.dialogue?.travel || (!shown && p.age-(p.flags.hancockAffectionAge ?? p.flags.marriedAge ?? 0)<8))return null;
        const scene=affectionScene(p,n);
        // Keep the dialogue entry on the substantive spouse event, not a separate greeting.
        return {...scene,key:meetingKey,callbackValid:ready,effect:mark};
      }
      const title = annualInvitation({ p, n }) ? "보아 핸콕의 초대" :
        n?.role === "연인" ? "핸콕과의 약속 장소" : n ? "다시 마주한 여제" : "쿠자 여제의 접견";
      const body = !n ? "쿠자 전사들이 경계선을 넘지 말라고 경고합니다. 해안에서 허락을 기다리자, 마침 순찰을 나온 여제 보아 핸콕이 잠시 발걸음을 멈춥니다." :
        n.role === "연인" ? "약속했던 망루에 오르니 핸콕이 먼저 와 있습니다. 쿠자 전사는 이제 두 사람을 보고도 묻지 않고 길을 비켜 줍니다." :
        "쿠자 전사가 해안에 내려와 전갈을 전합니다. 핸콕이 잠시 이야기를 나누고 싶다고 합니다.";
      return {
        key: meetingKey, specialPlace: place, title, body, tags: artTags({ n }),
        minAge: 18,
        essential: true,
        callbackValid: ready,
        effect: mark,
        choices: [n?.role === "연인" || n?.role === "배우자"
          ? { title: "핸콕에게 다음에 보자고 인사한다", run: () => log("핸콕에게 인사를 건넴") }
          : { title: "인사하고 해안으로 돌아간다", run: () => log("쿠자 전사들에게 인사하고 물러남") }],
      };
    },
  });
})();
