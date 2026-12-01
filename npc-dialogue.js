(() => {
  "use strict";
  const profiles = new Map();
  const cooldown = 4;
  const limit = 3;
  let generalStages = [];
  const roles = new Set(["지인", "친구", "단짝", "동료", "라이벌", "스승", "제자", "원수", "적대"]);
  const npcKey = /^(?:npc_reunion_|npc_duel_|npc_enemy_)(.+)$/;
  const majorNpcKey = /^(?:saga_)?(?:rival_|rivalfinal_|teacher_|disciple_|spared_)/;
  const scale = n => Math.max(0, Math.min(100, n));
  const state = n => (n.dialogue ||= { trust: 50, visits: 0, stages: [], usedAt: {} });
  const giftCost = 15000;

  function register(profile) {
    const storyCount = profile.scenes.length + (profile.stages || []).length + (profile.storyScenes || []).length;
    if (!profile.id || profiles.has(profile.id) || storyCount > 10 ||
        new Set((profile.stages || []).map(stage => stage.id)).size !== (profile.stages || []).length) {
      throw new Error("Invalid NPC dialogue profile: " + profile.id);
    }
    profiles.set(profile.id, profile);
  }

  function free() {
    return p && p.age >= 16 && p.job !== "노예" && p.job !== "수감자" &&
      !p.flags.impelDown && !p.flags.pendingDeath && !finished;
  }

  function available(profile, n) {
    if (!free()) return false;
    // Annual invitations are profile-local: unrelated conversations must not block them.
    if (profile?.annualInvitation?.({ p, n }))
      return p.age - (n.dialogue?.lastVisitAge ?? -Infinity) >= 1;
    return p.age - (p.flags.npcDialogueAge ?? -Infinity) >= cooldown;
  }

  function findNpc(profile) {
    return (p.npcs || []).find(n => n.dialogueProfile === profile.id) ||
      (p.npcs || []).find(n => profile.name === n.name);
  }

  function target(scene) {
    if (!scene?.choices || !free()) return null;
    const key = String(sceneKey(scene));
    const profile = [...profiles.values()].find(profile => profile.scenes.includes(key));
    if (profile) {
      const n = findNpc(profile);
      if (n?.alive === false || !available(profile, n) || !profile.present({ p, n, key })) return null;
      return { profile, n };
    }
    if (!available()) return null;
    const id = key.match(npcKey)?.[1] || (majorNpcKey.test(key) && (scene.dialogueNpcId || scene.npc?.id));
    const n = id ? npcById(id) : null;
    if (!n?.alive || n.dialogueCanonical || n.age < 16 || !roles.has(n.role)) return null;
    if (n.home && n.home !== p.place?.name && !n.isCrewCompanion) return null;
    return { n };
  }

  function offer(scene, resume) {
    const match = target(scene);
    if (!match) return scene.choices;
    const name = match.profile?.name || match.n.name;
    return [...scene.choices, {
      title: name + wa(name) + " 대화한다",
      desc: "최대 세 번 행동한 뒤 이 사건으로 돌아옵니다.",
      dialogue: () => enter(scene, resume),
    }];
  }

  function remember(n, memory) {
    n.mem ||= [];
    const tag = "dialogue:" + memory.id;
    if (n.mem.some(entry => entry.tag === tag)) return;
    n.mem.push({ a: realAge(), t: memory.text, tag, w: 3 });
    if (n.mem.length > 12) {
      const i = n.mem.findIndex(entry => (entry.w || 1) <= 1);
      n.mem.splice(i < 0 ? 0 : i, 1);
    }
    npcStory(n, memory.text);
  }

  function earlierMemory(n) {
    return (n.mem || []).filter(m => m.tag?.startsWith("dialogue:")).at(-1);
  }

  function actions({ n, hostile }) {
    const martial = ["라이벌", "스승", "제자"].includes(n.role) ||
      ["해군", "해적", "혁명군"].includes(n.aff);
    return {
      talk: {
        label: "대화하기", rel: hostile ? 0 : 1,
        reply: hostile ? "할 말은 들어 주지. 우리 입장이 달라진 건 아니니까." : "네가 먼저 말을 걸 줄은 몰랐네. 요즘 어떻게 지내?",
      },
      ask: {
        label: "질문하기",
        options: [
          { label: "요즘 하는 일을 묻는다", reply: "요즘은 " + (n.job || "내 일") + " 쪽에 시간을 쏟고 있어." },
          { label: "서로의 입장에 대해 묻는다", reply: hostile ? "오늘은 이야기만 하자. 정 때문이라도 그 정도는 할 수 있어." : "사정이 다른 건 알아. 한 번쯤 네 얘기도 듣고 싶었어.", trust: 1 },
        ],
      },
      meal: {
        label: "함께 식사하기", when: () => !hostile && p.money >= 5000,
        cost: 5000, rel: 2, reply: "식기 전에 먹자. 이야기는 그다음에 해도 돼.",
      },
      train: {
        label: "함께 수련하기", when: () => !hostile && martial && p.health >= 25,
        reply: n.role === "스승" ? "동작 하나만 다시 해 봐. 발에 힘이 너무 들어갔어." : "한 번만 더 겨뤄 보자. 이번에는 네가 먼저 움직여.",
        trust: 2, skill: ["무투술", 1],
      },
      gift: {
        label: "선물하기", when: () => !hostile && p.money >= giftCost,
        cost: giftCost, reply: "내 몫까지 챙겨 왔어? 고맙게 받을게.",
        rel: ["교활한", "야심가인"].includes(n.personality) ? 2 : 1,
      },
      dream: {
        label: "고민이나 꿈을 이야기하기", when: () => !hostile && n.rel >= 45,
        reply: "네가 직접 말하니까 어떤 일인지 조금 알 것 같아. 다음에 또 얘기해 줘.",
        trust: 2,
        memory: { id: "dream", text: "등불 아래에서 고민과 꿈을 털어놓음" },
      },
    };
  }

  function enter(scene, resume) {
    const match = target(scene);
    if (!match) return;
    const { profile } = match;
    const n = match.n || makeNpc(profile.npc({ p }));
    if (profile) {
      n.dialogueProfile = profile.id;
      if (!match.n) n.dialogueCanonical = true;
      if (profile.age && n.dialogueCanonical) n.age = profile.age({ p });
    }
    const data = state(n);
    const prior = earlierMemory(n);
    data.visits++;
    data.lastVisitAge = p.age;
    n.lastSeen = p.age;
    p.flags.npcDialogueAge = p.age;

    const player = p;
    const place = p.place?.name;
    const hostile = ["원수", "적대"].includes(n.role) || opposed(myAff(), n.aff);
    const context = { p, n, data, hostile, scene, prior };
    const used = new Set();
    let left = limit;
    let closed = false;
    let view = 0;
    let notice;
    let artRole = n.role;
    let reply = prior
      ? (profile?.recall?.(context) || "지난번 일을 기억해.\n" + prior.t)
      : (profile?.opening?.(context) || "잠깐이라면 이야기할 수 있어.");
    const menu = actions(context);
    for (const [id, overrides] of Object.entries(profile?.actions || {})) {
      menu[id] = { ...menu[id], ...overrides };
    }

    const active = () => !closed && p === player && !finished && n.alive &&
      p.age === n.lastSeen && p.place?.name === place;
    const done = () => {
      if (closed) return;
      closed = true;
      if (p !== player || finished) return;
      log(n.name + wa(n.name) + " 이야기를 나눔");
      resume();
    };

    function display(options) {
      const expectedView = ++view;
      const choices = options.map(([title, action]) => ({
        title,
        dialogue: () => {
          if (expectedView !== view || !active()) return;
          action();
        },
      }));
      setEvent(n.name + " · " + n.role, reply + "\n\n남은 행동 " + left + " / " + limit,
        choices, "인물 대화", false);
      if (profile?.artTags && artRole !== n.role) {
        artRole = n.role;
        showArtFor({ ...scene, tags: profile.artTags(context) });
      }
      if (notice) {
        const banner = document.createElement("strong");
        banner.className = "npc-milestone";
        banner.setAttribute("role", "status");
        banner.textContent = notice;
        document.getElementById("scene").prepend(banner);
      }
    }

    function use(id, action, outcome, stage = false) {
      if (left <= 0 || used.has(id) || (outcome.cost && outcome.cost > p.money)) return showMenu();
      used.add(id);
      left--;
      const rewarded = p.age - (data.usedAt[id] ?? -Infinity) >= 8;
      // 자주 반복해서 보상만 챙길 수 없도록 결과별 보상에 간격을 둔다.
      reply = typeof outcome.reply === "function" ? outcome.reply(context) : outcome.reply;
      const meaningful = rewarded || stage;
      if (meaningful) {
        if (outcome.cost) p.money -= outcome.cost;
        if (outcome.rel) n.rel = scale((n.rel ?? 50) + outcome.rel);
        if (outcome.trust) data.trust = scale(data.trust + outcome.trust);
        if (outcome.skill) sk(...outcome.skill);
        if (outcome.memory) remember(n, outcome.memory);
      } else if (action.cost || outcome.cost) {
        reply += "\n이번에는 비용을 쓰지 않았습니다.";
      }
      if (rewarded) data.usedAt[id] = p.age;
      if (stage) {
        data.stages.push(action.id);
        if (roles.has(outcome.role) && roles.has(n.role) && !isBloodRelative(n) && n.id !== p.spouseId) {
          (n.bondHist ||= []).push({ a: realAge(), from: n.role, to: outcome.role });
          n.role = outcome.role;
        }
        outcome.complete?.(context);
        notice = typeof outcome.notice === "function" ? outcome.notice(context) : outcome.notice;
      } else {
        notice = undefined;
      }
      showMenu();
    }

    function showMenu() {
      const options = [];
      if (left) {
        for (const [id, action] of Object.entries(menu)) {
          if (used.has(id) || (action.when && !action.when(context))) continue;
          const paid = action.cost && p.age - (data.usedAt[id] ?? -Infinity) >= 8;
          const label = paid ? action.label + " (" + action.cost.toLocaleString("ko-KR") + " 베리)" : action.label;
          options.push([label, () => {
            if (action.options) {
              display([...action.options
                .filter(option => !option.when || option.when(context))
                .map(option => [option.label, () => use(id, action, { ...action, ...option })]),
                ["다른 이야기를 고른다", showMenu]]);
            } else use(id, action, action);
          }]);
        }
        for (const stage of profile ? profile.stages || [] : generalStages) {
          const adultNpc = n.age / (n.scale || 1) >= 18;
          if ((stage.adultsOnly || stage.romance) && (p.age < 18 || !adultNpc)) continue;
          if (stage.romance && (p.dream?.id !== "romance" || p.dream.status === "포기")) continue;
          if (!data.stages.includes(stage.id) && stage.when(context)) {
            options.push([stage.label, () => use("stage:" + stage.id, stage, stage, true)]);
          }
        }
      }
      options.push(["작별 인사하기", done]);
      display(options);
    }

    showMenu();
  }

  function reunion() {
    if (!available()) return null;
    for (const profile of profiles.values()) {
      const n = findNpc(profile);
      if (!n?.alive || !n.dialogue?.visits || !profile.reunion ||
          p.age - n.lastSeen < 6) continue;
      const sc = profile.reunion({ p, n });
      if (sc) return sc;
    }
    return null;
  }

  function encounter() {
    if (!free()) return null;
    for (const profile of profiles.values()) {
      const n = findNpc(profile);
      if (n?.alive === false) continue;
      const scene = profile.pendingScene?.({ p, n }) ||
        (available(profile, n) && profile.encounter?.({ p, n }));
      if (scene) return scene;
    }
    return null;
  }

  function canonLover() {
    const id = p?.saga?.loverId;
    if (!id) return null;
    const n = npcById(id);
    return n?.alive && n.role === "연인" && profiles.has(n.dialogueProfile)
      ? n : null;
  }

  function exclusiveLover() {
    const n = canonLover();
    return profiles.get(n?.dialogueProfile)?.exclusiveRomance ? n : null;
  }

  function relationship(id) {
    const profile = profiles.get(id);
    if (!p || !profile) return null;
    const n = findNpc(profile);
    if (!n?.alive) return null;
    if (p.spouseId === n.id && n.role === "배우자") return "배우자";
    if (p.saga?.loverId === n.id && n.role === "연인") return "연인";
    return null;
  }

  window.NpcDialogue = {
    register, offer, reunion, encounter, canonLover, exclusiveLover, relationship,
    registerGeneral(stages) { generalStages = stages; },
  };
})();
