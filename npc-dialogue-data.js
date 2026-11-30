(() => {
  "use strict";
  const openedUp = ({ data, prior }) => data.visits >= 2 && data.trust >= 52 && !!prior;
  NpcDialogue.registerGeneral([
    {
      id: "companion",
      label: "같은 편에서 힘을 합치자고 제안한다",
      when: ctx => openedUp(ctx) && !ctx.hostile && ctx.n.rel >= 50 &&
        ["친구", "단짝", "지인"].includes(ctx.n.role) && myAff() === ctx.n.aff,
      role: "동료", trust: 2,
      reply: "다음에 곤란한 일이 있으면 혼자 해결하려 들지 마. 나도 곁에 있을 테니까.",
      memory: { id: "companion", text: "위험한 순간에 서로 도와주기로 약속함" },
    },
    {
      id: "rival",
      label: "서로 앞서가기로 약속한다",
      when: ctx => openedUp(ctx) && !ctx.hostile && ["친구", "지인"].includes(ctx.n.role) &&
        ctx.data.usedAt.train < ctx.p.age && Math.abs(ctx.n.power - ctx.p.combat) <= 20,
      role: "라이벌",
      reply: "좋아. 다음에 누가 더 멀리 갔는지 그때 확인하자.",
      memory: { id: "rival", text: "서로에게 지지 않기로 약속함" },
    },
    {
      id: "mentor",
      label: "스승이 되어 달라고 청한다",
      when: ctx => openedUp(ctx) && !ctx.hostile && ["친구", "지인"].includes(ctx.n.role) &&
        ctx.data.usedAt.train < ctx.p.age && ctx.n.power >= ctx.p.combat + 15,
      role: "스승",
      reply: "오늘 배운 동작을 다음에 그대로 보여 줘. 할 수 있으면 그다음을 가르쳐 주지.",
      memory: { id: "mentor", text: "수련을 함께한 상대에게 사사를 청함" },
    },
    {
      id: "truce",
      label: "원한을 접고 정정당당하게 겨루자고 한다",
      when: ctx => ctx.data.visits >= 2 && ctx.data.trust >= 51 &&
        ctx.data.usedAt.ask < ctx.p.age && ["원수", "적대"].includes(ctx.n.role) &&
        !opposed(myAff(), ctx.n.aff),
      role: "라이벌",
      reply: "그럼 다음 승부는 숨길 것 없이 정면으로 하자.",
      memory: { id: "truce", text: "오래된 원한을 접고 정면으로 승부하기로 함" },
    },
  ]);

  const name = "몽키 D. 루피";
  const secondMeeting = "dialogue_luffy_reunion";
  const pathAvailable = () => luffyReunionEligible(true) && p.flags.strawHat !== "passed";
  const promise = { id: "luffy_promise", text: "루피와 서로의 모험 이야기를 다시 들려주기로 약속함" };

  NpcDialogue.register({
    id: "luffy",
    name,
    scenes: ["childhood_luffy_reunion", secondMeeting],
    present: ({ key }) => key === secondMeeting ? pathAvailable() : luffyReunionEligible(),
    age: () => canonYear() < 1524 ? 17 : 19,
    npc: () => ({
      name, gender: "남성", role: "친구", personality: "모험심이 강한",
      age: canonYear() < 1524 ? 17 : 19, aff: "해적", job: "밀짚모자 해적단 선장",
      power: 90, rel: 52,
    }),
    opening: ({ hostile }) => hostile
      ? "네가 지금 어떤 옷을 입고 있든, 그때 같이 놀았던 건 기억해."
      : "오랜만이다! 너도 바다에 나왔구나. 어디부터 얘기할래?",
    recall: ({ prior }) => prior.tag === "dialogue:luffy_promise"
      ? "다시 만나면 모험 얘기 해 주기로 했잖아! 무슨 일부터 말할 거야?"
      : "전에 네 꿈 얘기 들었잖아. 거기서부터 더 들려줘!",
    actions: {
      talk: {
        reply: ({ p, hostile }) => hostile
          ? "그땐 네가 어느 편인지 따질 필요도 없었지. 잠깐은 옛날 얘기를 하자."
          : p.status === "해적" ? "너도 네 깃발을 달았다고? 그 배 얘기부터 해 봐!"
          : "후샤에서 출항할 땐 내 배가 그렇게 작을 줄 몰랐어!",
      },
      ask: {
        options: [
          { label: "동료들에 대해 묻는다", reply: "내가 혼자 할 수 있는 건 별로 없어. 그래서 내 동료들은 다 필요해." },
          { label: "다음에 갈 섬을 묻는다", reply: "모르니까 가 보는 거잖아. 네가 먼저 가 본 섬은 어디야?" },
          { label: "패기를 처음 익혔을 때를 묻는다", when: ({ p }) => p.haki?.length > 0, reply: "레일리는 몸으로 배우라던데. 힘을 너무 주면 오히려 늦더라!" },
          { label: "열매를 먹고 처음 겪었던 일을 묻는다", when: ({ p }) => !!p.fruit, reply: "난 팔이 늘어나는 것도 모르고 있었어! 넌 네가 먹자마자 알아챘어?" },
        ],
      },
      meal: { reply: "고기부터 먹자! 네 이야기 듣는 동안 내 몫은 남겨 놓고!" },
      train: { reply: "좋아, 한 판 하자! 네 방식대로 와 봐." },
      gift: { reply: "이거 먹을 수 있어? 아니야? 그래도 네가 준 거니까 챙겨 갈게." },
      dream: {
        reply: "그래, 그럼 해! 남이 뭐라고 하는데 네 꿈을 바꿔?",
        memory: { id: "dream", text: "루피에게 앞으로 이루고 싶은 꿈을 이야기함" },
      },
    },
    stages: [
      {
        id: "promise",
        label: "다음 모험 이야기를 들려주기로 약속한다",
        when: ({ n, data, hostile }) => !hostile && data.trust >= 52 &&
          n.mem?.some(memory => memory.tag === "dialogue:dream"),
        reply: "좋아! 먼저 도착한 쪽이 밥부터 시켜 두기다!",
        memory: promise,
        trust: 2,
      },
      {
        id: "bond",
        label: "항해에서 지킨 약속에 대해 이야기한다",
        when: ({ p, data, hostile, scene }) => !hostile && scene.key === secondMeeting &&
          data.stages.includes("promise") && new Set(p.visitedSeas || []).size >= 3,
        reply: "세 바다나 건너왔는데 약속도 안 잊었네. 다음에 만났을 땐 내가 먼저 얘기할 차례다!",
        memory: { id: "luffy_bond", text: "루피와 모험 이야기를 다시 나누고 절친한 친구가 됨" },
        role: "단짝",
        rel: 4,
        trust: 3,
        complete: ({ p }) => { p.flags.strawHat = "friend"; },
      },
    ],
    reunion: ({ n }) => {
      if (!n.dialogue.stages.includes("promise") || n.dialogue.reunionSeen ||
          !pathAvailable() || Math.random() >= 0.25) return null;
      const place = p.place.name;
      return {
        key: secondMeeting,
        title: "루피가 기억한 약속",
        body: "항구에서 익숙한 목소리가 당신을 부릅니다. 루피가 빈 의자를 끌어다 놓고 손짓합니다.",
        tags: ["Luffy"],
        minAge: 16,
        callbackValid: () => n.alive && pathAvailable() && p.place.name === place,
        effect: () => { n.dialogue.reunionSeen = true; },
        choices: [{ title: "다시 항구로 돌아간다", run: () => log("항구에서 루피와 다시 인사함") }],
      };
    },
  });
})();
