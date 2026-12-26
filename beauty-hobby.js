/* Beauty is a leisure skill, not a combat / career / score stat. */
(() => {
  "use strict";
  const root = window;
  const TITLE = "미모의 아이콘";
  const has = player => player?.saga?.hobby === "미용";
  const value = player => Math.max(0, Math.min(100, Number(player?.kid?.skills?.미모) || 0));
  const future = () => !!root.FutureTimeRoute?.active(p);
  const free = player => !!player && player.age >= 9 && player.health > 0 &&
    !player.story && !player.flags?.storyFinale?.completed && !player.flags?.pendingDeath &&
    !player.flags?.impelDown && !/노예|수감/.test(player.job || "") && player.status !== "천룡인";
  const history = player => (player.flags.beautyHobby ||= { done: {} });
  const existing = player => player.flags?.beautyHobby || {};
  const keyFor = id => (future() ? "toki_future_" : "life_") + "beauty_" + id;
  const hobbyFocus = player => /취미|여가|특기|향락/.test(player.focus || "");
  const gain = (n, common = false) => {
    if (!free(p) || (!common && !has(p))) return 0;
    const before = value(p);
    sk("미모", n, common ? "beauty_common_event" : undefined);
    if (before < 100 && value(p) === 100) {
      achieve(TITLE);
      log("미모 100 달성 — " + TITLE);
    }
    return value(p) - before;
  };
  const start = () => {
    if (!free(p) || has(p)) return;
    p.saga ||= {};
    p.saga.hobby = "미용";
    p.saga.hobbyLv = 1;
    p.flags.f_hobby_beauty = true;
    gain(5);
    p.happiness = clamp(p.happiness + 2);
    log("취미로 미용을 시작함");
  };
  const firstImpression = (player, npc) => {
    if (!player || !npc || npc.beautyImpression || player.age < 18 ||
      npc.age / (npc.scale || 1) < 18 || npc.gender === player.gender ||
      npc.bloodRelative || npc.alive === false || ["원수", "적대"].includes(npc.role)) return 0;
    const v = value(player);
    const bonus = v >= 90 ? 4 : v >= 70 ? 3 : v >= 50 ? 2 : 0;
    if (!bonus || !Number.isFinite(npc.rel)) return 0;
    npc.beautyImpression = true;
    npc.rel = Math.min(100, npc.rel + bonus);
    return bonus;
  };
  const annualGrowth = () => {
    if (!free(p) || !has(p) || !hobbyFocus(p)) return;
    if (existing(p).growthAge === p.age) return;
    history(p).growthAge = p.age;
    gain(1);
  };
  // Derive a rare yearly roll from persistent life data instead of consuming
  // another Math.random() during annual scene replay (including old saves).
  function commonRoll(player, salt = "") {
    let h = 2166136261;
    const identity = [player.name, player.birthYear, player.birthPlace?.name, player.race, player.gender, player.age].join("|") + salt;
    for (let i = 0; i < identity.length; i++) h = Math.imul(h ^ identity.charCodeAt(i), 16777619);
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const rows = {
    everyday: {
      age: 12, common: true, title: "새롭게 가다듬은 모습",
      body: "오래 입어 온 옷을 손질하고 머리를 가지런히 정돈하니 거울 속 모습이 한결 달라 보입니다. 이참에 자신에게 어울리는 차림을 찾아볼까요?",
      choices: [["새로운 차림을 마련한다", "미모 +5 · 행복 +1 · 5천 베리", () => { p.money -= 5000; gain(5, true); p.happiness = clamp(p.happiness + 1); }, 5000],
        ["가지고 있는 옷과 머리를 정돈한다", "미모 +3", () => gain(3, true)],
        ["평소대로 지낸다", "변화 없음", () => {}]],
    },
    styling: {
      title: "거울 앞의 작은 변화", body: "거울 앞에서 자신에게 어울리는 차림새와 표정을 찾아봅니다. 조금씩 자신만의 스타일이 생깁니다.",
      choices: [["자신만의 스타일을 찾아본다", "미모 +8", () => gain(8)], ["편하게 쉰다", "행복 +1", () => p.happiness = clamp(p.happiness + 1)]],
    },
    hair: {
      title: "새로운 머리 모양", body: "낯선 항구의 이발소를 지나가다 마음에 드는 머리 모양을 발견했습니다.",
      choices: [["머리 손질을 배운다", "미모 +7 · 행복 +2", () => { gain(7); p.happiness = clamp(p.happiness + 2); }],
        ["지금 모습도 좋다", "변화 없음", () => {}]],
    },
    lesson: {
      age: 16, title: "미용사의 비결", body: "항구의 미용사가 손질과 차림에 관한 자신만의 비결을 가르쳐 주겠다고 합니다.",
      choices: [["특별 수업을 받는다", "미모 +12 · 2만 베리", () => { p.money -= 20000; gain(12); }, 20000], ["혼자 연습한다", "미모 +7", () => gain(7)]],
    },
    cosmetics: {
      age: 16, title: "나에게 맞는 미용 도구", body: "시장에 좋은 빗과 손질 도구를 파는 상인이 왔습니다. 오래 쓸 수 있을 듯합니다.",
      choices: [["도구를 마련한다", "미모 +10 · 1만 베리", () => { p.money -= 10000; gain(10); }, 10000], ["있는 도구를 활용한다", "미모 +6", () => gain(6)]],
    },
    compliment: {
      threshold: 30, once: true, title: "달라진 모습", body: "오랜만에 만난 이웃이 웃으며 말합니다. “요즘 자신만의 스타일이 생겼네. 잘 어울려!”",
      choices: [["고맙다고 인사한다", "행복 +3 · 관계 +1", () => { p.happiness = clamp(p.happiness + 3); p.relationship = clamp(p.relationship + 1); }], ["쑥스러워 웃어넘긴다", "행복 +1", () => p.happiness = clamp(p.happiness + 1)]],
    },
    invitation: {
      age: 18, threshold: 50, once: true, title: "눈에 띄는 첫인상", body: "항구의 작은 모임에서 당신의 단정하고 개성 있는 차림을 관심 있게 본 사람들이 인사를 건넵니다.",
      choices: [["모임에 함께한다", "관계 +3 · 행복 +2", () => { p.relationship = clamp(p.relationship + 3); p.happiness = clamp(p.happiness + 2); }], ["정중히 사양한다", "변화 없음", () => {}]],
    },
    model: {
      age: 18, threshold: 70, once: true, title: "의상점의 모델 제안", body: "의상점 주인이 당신의 개성 있는 분위기를 마음에 들어 하며 새 의상의 광고 모델을 맡아 달라고 부탁합니다.",
      choices: [["모델 제안을 받아들인다", "20만 베리 · 명성 +2", () => { p.money += 200000; p.reputation += 2; }], ["취미로만 남겨 둔다", "행복 +2", () => p.happiness = clamp(p.happiness + 2)]],
    },
    admirer: {
      age: 18, threshold: 70, once: true, title: "손글씨로 전해진 응원", body: "당신의 스타일에서 영감을 얻었다는 짧은 편지가 도착했습니다. 누구든 자기 모습에 자신감을 가질 수 있다는 말이 적혀 있습니다.",
      choices: [["편지에 답장을 보낸다", "행복 +4 · 관계 +1", () => { p.happiness = clamp(p.happiness + 4); p.relationship = clamp(p.relationship + 1); }], ["소중히 간직한다", "행복 +2", () => p.happiness = clamp(p.happiness + 2)]],
    },
    contest: {
      age: 18, threshold: 90, once: true, title: "항구의 스타일 경연", body: "참가자들이 각자의 감각과 개성을 뽐내는 경연 대회가 열립니다. 당신에게도 참가하라는 권유가 들어왔습니다.",
      choices: [["경연에 참가한다", "미모에 따라 입상 확률 80~90% · 우승 시 50만 베리", () => {
        if (Math.random() < value(p) / 100 - 0.1) {
          p.money += 500000; p.reputation += 5; p.happiness = clamp(p.happiness + 5);
          achieve("스타일 경연 우승"); log("항구의 스타일 경연에서 우승함");
        } else { p.happiness = clamp(p.happiness + 1); log("스타일 경연에서 탈락했지만 즐거운 경험을 함"); }
      }], ["구경만 한다", "행복 +2", () => p.happiness = clamp(p.happiness + 2)]],
    },
    icon: {
      age: 18, threshold: 100, once: true, title: "미모의 아이콘", body: "수많은 세월 동안 갈고닦은 나만의 스타일이 사람들의 기억에 남았습니다. 이제 당신의 이름을 딴 차림을 따라 하는 사람도 생겼습니다.",
      choices: [["나답게 살아간다", "행복 +5 · 명성 +3", () => { achieve(TITLE); p.happiness = clamp(p.happiness + 5); p.reputation += 3; }]],
    },
    switch: {
      title: "새로운 취미 — 미용", body: "시간이 날 때마다 새로운 스타일을 시도해 보고 싶어졌습니다. 지금부터 미용을 취미로 삼을까요?",
      choices: [["미용을 취미로 삼는다", "미용 취미 선택 · 미모 +5 · 행복 +2", start], ["지금의 일상을 유지한다", "기존 취미 유지", () => {}]],
    },
  };
  const canSwitch = player => !has(player) && (player.age >= 18 || hobbyFocus(player)) &&
    (existing(player).switchAge == null || player.age - existing(player).switchAge >= 6) &&
    (!player.saga?.hobby || hobbyFocus(player));
  function eligible(id, player) {
    const r = rows[id], h = existing(player);
    if (!r || !free(player)) return false;
    if (r.common) return player.age >= r.age && value(player) < 100 &&
      (h.commonAge == null || player.age - h.commonAge >= 5);
    if (h.eventAge === player.age) return false;
    if (id === "switch") return canSwitch(player);
    return has(player) && player.age >= (r.age || 9) && value(player) >= (r.threshold || 0) &&
      (!r.once || !h.done?.[id]);
  }
  function make(id) {
    if (!eligible(id, p)) return null;
    const r = rows[id], player = p, age = p.age, wasFuture = future(), k = keyFor(id);
    const valid = () => p === player && p.age === age && future() === wasFuture && eligible(id, p);
    return {
      key: k, title: r.title, body: r.body + (id === "switch" ? "" : "\n\n현재 미모 " + value(p) + " / 100"),
      minAge: r.age || 9, essential: !r.common, callbackValid: valid,
      choices: r.choices.map(([title, desc, effect, cost]) => ({
        title, desc, ...(cost ? { req: { money: cost } } : {}),
        run: () => {
          if (!valid() || (cost && p.money < cost)) return;
          const h = history(p);
          if (r.common) h.commonAge = age;
          else h.eventAge = age;
          if (id === "switch") h.switchAge = age;
          if (r.once) (h.done ||= {})[id] = true;
          effect();
        },
      })),
    };
  }
  function offer() {
    if (!free(p) || existing(p).eventAge === p.age) return null;
    if (!has(p)) {
      if (scenes.some(s => sceneKey(s) === "saga_hobby_pick")) return null;
      return make("switch");
    }
    for (const id of ["compliment", "invitation", "model", "admirer", "contest", "icon"]) {
      const s = make(id);
      if (s) return s;
    }
    // One activity until mastery (how often: annualOffer). Alternate simple and paid practice.
    if (value(p) >= 100) return null;
    const practice = ["styling", "hair", "lesson", "cosmetics"];
    for (let i = 0; i < practice.length; i++) {
      const s = make(practice[(p.age + i) % practice.length]);
      if (s) return s;
    }
    return null;
  }
  // 미용 사건은 해마다 나오지 않는다. 올해의 초점을 취미·여가에 두면 조금 더 자주 나온다.
  const RATE = { practice: 0.2, focused: 0.4, milestone: 0.4, switch: 0.15, common: 0.04 };
  function annualOffer() {
    const s = offer();
    if (!s) return null;
    const id = s.key.split("beauty_")[1], h = existing(p);
    if (id === "switch" && h.switchAge != null && p.age - h.switchAge < 15) return null;
    const rate = id === "switch" ? RATE.switch : rows[id].once ? RATE.milestone
      : hobbyFocus(p) ? RATE.focused : RATE.practice;
    return commonRoll(p, "|hobby") < rate ? s : null;
  }
  function offerCommon() {
    if (!eligible("everyday", p) || commonRoll(p) >= RATE.common) return null;
    return make("everyday");
  }
  function restore(k) {
    const m = /^(life_|toki_future_)beauty_(\w+)$/.exec(k);
    if (!m || (m[1] === "toki_future_") !== future()) return null;
    return make(m[2]);
  }
  root.BeautyHobby = { has, value, annualGrowth, firstImpression, offer, annualOffer, offerCommon, restore, badge: player =>
    value(player) >= 100 ? TITLE : "" };
  // Append a hobby scene plus a rare ordinary styling opportunity, without replacing island or story progress.
  const oldBuild = buildYearScenes;
  buildYearScenes = function () {
    const result = oldBuild.apply(this, arguments);
    if (!free(p) || scenes.some(s => /^(?:world_flood|tragedy_elegia)$/.test(sceneKey(s)))) return result;
    for (const s of [annualOffer(), offerCommon()]) {
      if (!s || !fitScene(s) || scenes.some(x => sceneKey(x) === s.key)) continue;
      const leaveAt = scenes.findIndex(x => /^special_.*_leave$/.test(sceneKey(x)));
      scenes.splice(leaveAt < 0 ? scenes.length : leaveAt, 0, s);
    }
    return result;
  };
})();
