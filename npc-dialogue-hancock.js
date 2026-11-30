(() => {
  "use strict";
  const name = "보아 핸콕";
  const island = "아마존 릴리";
  const firstScene = "dialogue_hancock_first";
  const returnScene = "dialogue_hancock_return";
  const audienceKey = "dialogue_hancock_audience";
  const age = () => canonYear() - 1493;
  const has = (data, id) => data.stages.includes(id);
  const metBefore = ({ p, data }, id) => (data.usedAt["stage:" + id] ?? Infinity) < p.age;

  function present({ p, n }) {
    return p.age >= 18 && age() >= 18 && n?.alive !== false &&
      (n?.role !== "배우자" || p.spouseId === n.id) &&
      p.place?.name === island && p.status !== "천룡인";
  }

  function attractedToLuffy() {
    // canonSeen은 뉴스가 예약될 때도 기록되므로 아직 화면에 나오지 않은 장면은 제외한다.
    return luffyBondWorld() && seenCanon("sabaody") &&
      !scenes.some(scene => scene?.key === "canon_sabaody" && !scene.applied);
  }

  function courtshipAllowed({ p, n }) {
    return p.gender === "남성" && !npcById(p.spouseId)?.alive &&
      !isBloodRelative(n) && (!n.spouse || n.spouse === p.name);
  }

  NpcDialogue.register({
    id: "hancock",
    name,
    scenes: [firstScene, returnScene],
    exclusiveRomance: true,
    age,
    present,
    npc: () => ({
      name, gender: "여성", role: "지인", personality: "자존심이 강한",
      age: age(), aff: "해적", job: "아마존 릴리의 황제", power: 93, rel: 44,
    }),
    opening: ({ n }) => n.role === "배우자"
      ? "왔군. 오늘은 네가 돌아올 때까지 기다리라고 한 것이 아니다. 그저 차가 아직 따뜻할 뿐이다."
      : "그대가 섬에 발을 들였다는 보고를 받았다. 무슨 용건인지는 여기서 말하라.",
    recall: ({ n, data }) => {
      if (n.role === "배우자") return "돌아왔군. 바다에서 있었던 일을 들려주겠느냐? 차는 준비해 두었다.";
      if (n.role === "연인") return "이곳에서는 서두를 필요 없다. 그대가 없는 동안 있었던 일부터 들려주마.";
      if (attractedToLuffy() && !has(data, "respect")) return "밀짚모자에게서 소식이 올 때면, 아무 일도 손에 잡히지 않는구나. …그대의 용건은 무엇이지?";
      if (has(data, "confidence")) return "지난번에 들은 말을 가볍게 옮기지 않았더군. 오늘은 호위 없이 이야기해도 되겠다.";
      return "정한 곳에서 기다렸군. 약속을 기억하는 사람은 다시 만나도 뜻밖이 아니지.";
    },
    actions: {
      talk: { reply: "조금 늦어도 좋다. 그대가 직접 본 일이라면 끝까지 들을 테니." },
      ask: { options: [
        { label: "쿠자의 항구 규칙을 묻는다", reply: "해안에서 허락을 기다려라. 그 약속을 지킨 사람에게는 나도 예를 갖춘다." },
        { label: "여제의 의무에 대해 묻는다", reply: "이 섬에 사는 이들의 두려움도 내 몫이다. 그것을 다른 이에게 넘길 생각은 없다." },
        { label: "밀짚모자에 대해 묻는다", when: attractedToLuffy, reply: "그 사람 이야기를 가볍게 하지는 말거라. 나에게는 소중한 기억이니까." },
      ] },
      meal: {
        when: ({ p, data }) => has(data, "escort") && p.money >= 5000,
        reply: "쿠자의 전사들과 식탁을 나눈 적 있느냐? 오늘은 여기서 천천히 먹어도 좋다.",
      },
      train: {
        when: ({ p, data }) => has(data, "escort") && p.health >= 25,
        reply: "멀리서 눈으로만 따라오지 마라. 첫 동작에서 상대의 무게가 어느 발에 실렸는지 보아라.",
      },
      gift: {
        when: ({ p, data }) => has(data, "confidence") && p.money >= 15000,
        reply: "그대가 직접 골랐다고? 두고 가거라. …함부로 두지는 않겠다.",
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
        when: ctx => metBefore(ctx, "border"), rel: 6, trust: 6,
        memory: { id: "hancock_escort", text: "쿠자의 보급선이 돌아오도록 바깥 항로에서 도왔음" },
        reply: "우리 배가 앞바다에서 길을 되찾았다. 전사들에게 들었다. 그대가 마땅히 받을 감사다.",
      },
      {
        id: "confidence", label: "그녀가 먼저 말하고 싶을 때까지 기다린다",
        when: ctx => metBefore(ctx, "escort") && ctx.data.trust >= 60, rel: 8, trust: 7,
        memory: { id: "hancock_confidence", text: "핸콕이 자신의 과거를 이야기할 때까지 말없이 기다렸음" },
        reply: "재촉하지 않는 사람이 흔하지는 않더구나. 오늘 들은 말은 바다가 다 듣게 두지 말아라.",
      },
      {
        id: "respect", label: "루피를 향한 마음을 존중하며 자신의 마음을 전할 때를 기다린다",
        when: ctx => attractedToLuffy() && courtshipAllowed(ctx) &&
          ctx.n.role === "지인" && metBefore(ctx, "confidence"),
        rel: 3, trust: 4,
        memory: { id: "hancock_respect", text: "루피를 향한 핸콕의 마음을 존중하며 스스로 결정할 시간을 줌" },
        reply: "대답을 재촉하지 않겠다는 말, 기억해 두마. 나도 그대에게 숨기지 않고 대답하겠다.",
      },
      {
        id: "dating", label: "핸콕에게 마음을 고백한다", adultsOnly: true, rel: 5, trust: 3,
        when: ctx => {
          if (!courtshipAllowed(ctx) || !metBefore(ctx, "confidence") || ctx.n.role !== "지인" ||
              npcById(ctx.p.saga?.loverId)?.alive) return false;
          if (attractedToLuffy()) return metBefore(ctx, "respect") && ctx.data.trust >= 71 && ctx.n.rel >= 65;
          return ctx.data.trust >= 67 && ctx.n.rel >= 62;
        },
        memory: { id: "hancock_dating", text: "아마존 릴리의 해안에서 핸콕과 서로의 마음을 확인함" },
        reply: "나도 그대가 다시 오는 날을 기다리고 있었다. 이제는 그 말을 숨길 이유가 없겠지.",
        complete: ({ p, n }) => {
          (n.bondHist ||= []).push({ a: realAge(), from: n.role, to: "연인" });
          n.role = "연인";
          (p.saga ||= {}).loverId = n.id;
          p.saga.loverSince = realAge();
          log("보아 핸콕과 연인이 됨");
        },
      },
      {
        id: "future", label: "여제의 책임과 함께할 미래에 대해 이야기한다", adultsOnly: true, trust: 3,
        when: ctx => ctx.n.role === "연인" && ctx.p.saga?.loverId === ctx.n.id && metBefore(ctx, "dating"),
        memory: { id: "hancock_future", text: "아마존 릴리와 쿠자의 안전을 지키며 함께할 미래를 약속함" },
        reply: "누군가와 함께한다 해도 이 섬을 떠맡은 내 책임은 사라지지 않는다. 그걸 이해해 줘서 고맙다.",
      },
      {
        id: "marriage",
        label: "핸콕에게 청혼한다",
        adultsOnly: true,
        when: ctx => courtshipAllowed(ctx) && ctx.n.role === "연인" &&
          ctx.p.saga?.loverId === ctx.n.id && metBefore(ctx, "future"),
        memory: { id: "hancock_marriage", text: "쿠자 전사들의 축복 속에 보아 핸콕과 결혼함" },
        reply: "그대가 다시 올 때까지 세어 온 날들을 이제 놓아주어도 되겠지. 그래. 함께하자.",
        complete: ({ p, n }) => {
          if (marry(n, { preserveIdentity: true }) === false) return;
          (n.bondHist ||= []).push({ a: realAge(), from: "연인", to: "배우자" });
          p.saga.loverId = null;
        },
      },
    ],
    encounter: ({ p, n }) => {
      const ready = () => present({ p, n }) && p.age - (p.seenScenes?.[audienceKey] ?? -Infinity) >= 4;
      if (!ready()) return null;
      return {
        key: n ? returnScene : firstScene,
        specialPlace: island,
        title: n ? "보아 핸콕의 초대" : "쿠자 여제의 접견",
        body: n
          ? "쿠자 전사가 해안에 내려와 전갈을 전합니다. 핸콕이 잠시 이야기를 나누고 싶다고 합니다."
          : "쿠자 전사들이 경계선을 넘지 말라고 경고합니다. 해안에서 허락을 기다리자, 마침 순찰을 나온 여제 보아 핸콕이 잠시 발걸음을 멈춥니다.",
        tags: ["island_아마존 릴리"],
        minAge: 18,
        essential: true,
        callbackValid: ready,
        effect: () => { (p.seenScenes ||= {})[audienceKey] = p.age; },
        choices: [{ title: "인사하고 해안으로 돌아간다", run: () => log("쿠자 전사들에게 인사하고 물러남") }],
      };
    },
  });
})();
