/* 천룡인 전용 확장 사건: 하계 네임드 아내 발주, 유명 해적 맞다이 포획, 인간 사냥 대회 거물(해적·혁명군) 난입.
 * 저장 위치: P.flags.celExt = { wives, slaves, wifeAttempts, slaveAttempts, huntWins, lastRescueAge, lastRevoltAge, lastHuntAge }
 * 저장 복원: 키 접두사 cel_ext_ (special-islands.js의 LIFE_KEYS /^cel_/에 포함).
 * 이무의 빈 왕좌 루트(HolyKnights.throne)나 세계 해방 뒤에는 나오지 않는다. */
(function (root) {
  "use strict";

  const g = (n, ...a) => (typeof root[n] === "function" ? root[n](...a) : undefined);
  const current = () => (typeof p !== "undefined" ? p : root.p);
  const eul = (w) => (typeof root.eul === "function" ? root.eul(w) : "을");
  const wa = (w) => (typeof root.wa === "function" ? root.wa(w) : "와");
  const ga = (w) => (typeof root.ga === "function" ? root.ga(w) : "이");
  const ri = (a, b) => (typeof root.ri === "function" ? root.ri(a, b) : Math.floor(Math.random() * (b - a + 1)) + a);
  const odds = (base) => g("oddsText", base) || "";
  const freed = () => !!g("worldFreed");

  function state(P) {
    const f = (P.flags ||= {});
    const s = (f.celExt ||= {});
    if (!Array.isArray(s.wives)) s.wives = [];
    if (!Array.isArray(s.slaves)) s.slaves = [];
    if (!s.wifeAttempts || typeof s.wifeAttempts !== "object") s.wifeAttempts = {};
    if (!s.slaveAttempts || typeof s.slaveAttempts !== "object") s.slaveAttempts = {};
    if (typeof s.huntWins !== "number") s.huntWins = 0;
    // 한 번이라도 노예로 잡혔던 해적. 풀려난 뒤의 소식 글을 바꾸는 데 쓴다.
    if (!Array.isArray(s.caught)) s.caught = [];
    for (const nm of s.slaves) if (!s.caught.includes(nm)) s.caught.push(nm);
    return s;
  }

  function eligible(P) {
    return (
      !!P &&
      P.status === "천룡인" &&
      P.age >= 18 &&
      P.health > 0 &&
      !P.story &&
      !P.flags?.impelDown &&
      !P.flags?.pendingDeath &&
      !P.flags?.deathCause &&
      P.job !== "노예" &&
      !freed() &&
      !root.HolyKnights?.throne?.(P)
    );
  }

  function canUseCanon(P, id, ...names) {
    if (root.CanonLife?.isSelf?.(P, id)) return false;
    for (const nm of names) {
      if (!nm) continue;
      if (root.CanonSD?.canEncounter?.(P, nm) === false) return false;
    }
    return true;
  }

  /* 올해를 다시 만들 때 YEAR_TUNE 19 이전에 저장된 해는 예전 규칙으로 고른다. */
  const tuned = () => typeof yearTune === "undefined" || yearTune >= 19;
  const idOf = (name) => root.CanonSD?.encounterId?.(name) || null;
  const same = (a, b) => a === b || (!!idOf(a) && idOf(a) === idOf(b));
  const finisher = () => root.FruitFinisher?.model;
  const isToy = (P, name) => !!idOf(name) && !!finisher()?.isToy?.(P, idOf(name));
  const heartHeld = (P, name) => !!idOf(name) && !!finisher()?.hasHeart?.(P, idOf(name));
  /* 지금 당신의 노예로 잡혀 있는가. 천룡인이 아니게 되면 더는 붙잡아 두지 못한다. */
  const holds = (P, name) =>
    P?.status === "천룡인" && !!name && (P.flags?.celExt?.slaves || []).some((nm) => same(nm, name));
  const wasHeld = (P, name) =>
    [...(P?.flags?.celExt?.caught || []), ...(P?.flags?.celExt?.slaves || [])].some((nm) => same(nm, name));
  const dead = (P, name) => {
    const all = (P.npcs || []).filter((n) => n.name === name);
    return all.length > 0 && all.every((n) => n.alive === false);
  };
  /* 아내로 들인 뒤 지금도 살아서 곁에 있는가 */
  const wifeHere = (P, name) =>
    (P.flags?.celExt?.wives || []).includes(name) &&
    (P.npcs || []).some((n) => n.name === name && n.role === "배우자" && n.alive !== false);
  /* 되찾으러 올 수 있는가: 아내가 살아 있고, 구출자가 노예나 장난감이 아니어야 한다. */
  const canRaid = (P, t) => wifeHere(P, t.name) && !holds(P, t.rescuer) && !isToy(P, t.rescuer);
  /* 심장을 쥐고 있거나 장난감이 된 노예는 반항하지 못한다. */
  const canRevolt = (P, t) => state(P).slaves.includes(t.name) && !isToy(P, t.name) && !heartHeld(P, t.name);
  /* 장난감이 되면 노예·아내 명단에서도 빠진다. */
  function forget(P, name) {
    const s = P?.flags?.celExt;
    if (!s) return;
    if (Array.isArray(s.slaves) && s.slaves.some((nm) => same(nm, name))) {
      state(P);
      s.slaves = s.slaves.filter((nm) => !same(nm, name));
      root.CelestialEstate?.sync?.(P);
    }
    for (const nm of (s.wives || []).filter((x) => same(x, name))) {
      s.wives = s.wives.filter((x) => x !== nm);
      releaseWifeNpc(P, nm);
    }
  }
  /* 노예로 잡혀 있는 해적이 바깥에서 활동하는 것처럼 나오는 세계 소식의 글만 바꾼다. */
  function news(P, ev) {
    const arlong = holds(P, "아론"), krieg = holds(P, "돈 크리크");
    if (!arlong && !krieg) return null;
    let body = String(ev.body || "");
    if (arlong && krieg) body = body.replace("버기·크리크·아론 같은 해적들이", "버기 같은 해적들이");
    else if (arlong) body = body.replace("버기·크리크·아론 같은", "버기·크리크 같은");
    else body = body.replace("버기·크리크·아론 같은", "버기·아론 같은");
    if (arlong) body = body.replace("아론 일당은 코노미 제도", "두목 아론이 성지로 끌려간 뒤에도 남은 일당은 코노미 제도");
    return body === ev.body ? null : { title: ev.title, body };
  }

  function registerWifeNpc(P, t) {
    P.npcs = P.npcs || [];
    const existing = P.npcs.find((n) => n.name === t.name && n.alive !== false);
    if (existing) {
      existing.role = "배우자";
      existing.title = "성지의 아내";
      existing.rel = Math.min(existing.rel ?? 20, 20);
      return existing;
    }
    if (typeof root.makeNpc === "function") {
      const n = root.makeNpc({
        name: t.name,
        gender: "여성",
        race: t.race || "인간",
        age: Math.max(18, P.age - ri(0, 6)),
        role: "배우자",
        title: "성지의 아내",
        aff: "천룡인",
        job: "성지의 아내",
        power: t.power || 40,
        rel: 15,
        beautySkip: true,
      });
      if (n && n.name !== t.name) n.name = t.name;
      return n;
    }
    return null;
  }

  function releaseWifeNpc(P, name) {
    const n = (P.npcs || []).find((x) => x.name === name && x.role === "배우자");
    if (n) {
      n.role = "전 배우자";
      n.title = null;
    }
  }

  function grantPrizeFruitOrMoney(P, fruitName, fallbackMoney) {
    const validFruit = !!root.DevilFruits?.gradeOf?.[fruitName];
    if (!P.fruit && validFruit && typeof root.eatFirstFruit === "function") {
      root.eatFirstFruit(fruitName);
      g("log", `사냥 대회 상품 ${fruitName}${eul(fruitName)} 손에 넣음`);
      return fruitName;
    }
    P.money = (P.money || 0) + fallbackMoney;
    g("log", "사냥 대회의 진귀한 보물을 독차지함");
    return null;
  }

  /* 1. 하계 강림 — 네임드 여캐 아내 발주 대상 (본편 영향 최소 4명) */
  const WIFE_TARGETS = [
    {
      id: "camie",
      name: "케이미",
      race: "인어",
      place: "샤본디 제도",
      foe: "하치",
      base: 0.08,
      cost: 12000000,
      power: 20,
      rescuer: "하치",
      rescueBase: 0.06,
      tags: ["Marijoa"],
      intro: "샤본디 제도 경매장 인근을 지나던 당신의 눈에 인어 케이미가 들어옵니다. 곁의 어인 하치가 앞을 가로막지만, 당신은 그녀를 성지 저택의 아내로 들이겠다고 명합니다.",
    },
    {
      id: "alvida",
      name: "알비다",
      race: "인간",
      place: "하계 항구",
      foe: "알비다",
      base: 0.05,
      cost: 10000000,
      power: 35,
      rescuer: "알비다",
      rescueBase: 0.04,
      tags: ["Marijoa"],
      intro: "하계 항구를 순방하던 중 매끈매끈 열매로 소문난 여해적 알비다와 마주칩니다. 도도한 태도에 흥미가 동한 당신은 그녀를 성지 저택의 아내로 삼겠다고 선언합니다.",
    },
    {
      id: "baccarat",
      name: "바카라",
      race: "인간",
      place: "그랑 테소로",
      foe: "바카라",
      base: -0.05,
      cost: 15000000,
      power: 45,
      rescuer: "길드 테소로",
      rescueBase: -0.2,
      tags: ["Marijoa"],
      intro: "황금의 오락 도시 그랑 테소로를 시찰하던 중 행운을 다루는 안내원 바카라가 눈에 띕니다. 매혹적인 모습에 마음을 뺏긴 당신은 그녀를 성지 아내로 발주하려 합니다.",
    },
    {
      id: "rebecca",
      name: "레베카",
      race: "인간",
      place: "드레스로자",
      foe: "레베카",
      base: 0.02,
      cost: 12000000,
      power: 40,
      rescuer: "레베카",
      rescueBase: 0.02,
      tags: ["Levely"],
      intro: "콜로세움의 무패 여검투사로 알려진 레베카가 순방 행렬 가까이를 지나갑니다. 날카로운 눈빛에 도리어 흥미를 느낀 당신은 그녀를 가문의 아내로 들이겠다고 명합니다.",
    },
  ];

  /* 2. 유명 해적과 맞다이 → 노예 수집 대상 (5명) */
  const PIRATE_TARGETS = [
    {
      id: "arlong",
      name: "아론",
      epithet: "톱상어",
      base: 0.06,
      cost: 8000000,
      tags: ["Marijoa"],
      intro: "하계 해안을 순방하던 당신의 행렬 앞에 톱상어 아론이 적의를 드러내며 나타납니다. 오만한 어인 해적을 직접 꺾어 성지 저택의 노예로 삼을 절호의 기회입니다.",
    },
    {
      id: "krieg",
      name: "돈 크리크",
      epithet: "해적 함대 제독",
      base: 0.04,
      cost: 9000000,
      tags: ["Marijoa"],
      intro: "황금 갑옷을 두른 해적 돈 크리크가 항구에서 당신의 행차에 길을 비키지 않습니다. 천룡인의 위엄을 보이기 위해, 당신은 호위를 물리고 그를 직접 제압해 노예로 삼으려 합니다.",
    },
    {
      id: "hody",
      name: "호디 존스",
      epithet: "신어인 해적단 선장",
      base: -0.06,
      cost: 11000000,
      tags: ["Marijoa"],
      intro: "인간을 증오하는 어인 해적 호디 존스가 당신의 노예선 앞을 가로막고 포효합니다. 사나운 짐승 같은 해적을 직접 쓰러뜨려 목에 쇠고리를 채운다면 성지가 떠들썩할 것입니다.",
    },
    {
      id: "whoswho",
      name: "후즈 후",
      epithet: "전 CP9 · 토비롯포",
      base: -0.18,
      cost: 14000000,
      tags: ["Marijoa"],
      intro: "신세계 접경 항구에서 옛 정부 요원이었던 해적 후즈 후가 비웃는 눈빛으로 당신을 훑어봅니다. 배신자를 직접 꺾어 성지 저택의 노예로 길들일 때가 왔습니다.",
    },
    {
      id: "tesoro",
      name: "길드 테소로",
      epithet: "황금제",
      base: -0.24,
      cost: 18000000,
      tags: ["Marijoa"],
      intro: "천상금을 바치러 온 자리에서 황금제 길드 테소로가 숨기지 못한 증오로 당신을 노려봅니다. 과거 성지의 노예였던 자를 다시 직접 꺾어 발밑에 꿇릴 기회입니다.",
    },
  ];

  /* 3. 인간 사냥 대회 — 거물(생존 해적·혁명군) 난입 대상 (작중 사망자 제외) */
  const HUNT_CRASHERS = [
    {
      id: "sabo",
      name: "사보",
      crew: "혁명군",
      isRevo: true,
      base: -0.28,
      prize: "이글이글 열매",
      fallbackMoney: 28000000,
      tags: ["God Valley"],
    },
    {
      id: "dragon",
      name: "몽키 D. 드래곤",
      crew: "혁명군",
      isRevo: true,
      base: -0.34,
      prize: "수술수술 열매",
      fallbackMoney: 34000000,
      tags: ["God Valley"],
    },
    {
      id: "shanks",
      name: "샹크스",
      crew: "빨간 머리 해적단",
      isRevo: false,
      base: -0.33,
      prize: "고무고무 열매",
      fallbackMoney: 32000000,
      tags: ["God Valley", "Red Hair Pirates"],
    },
    {
      id: "blackbeard",
      name: "검은수염",
      crew: "검은수염 해적단",
      isRevo: false,
      base: -0.31,
      prize: "어둠어둠 열매",
      fallbackMoney: 30000000,
      tags: ["God Valley"],
    },
    {
      id: "luffy",
      name: "몽키 D. 루피",
      crew: "밀짚모자 일당",
      isRevo: false,
      base: -0.32,
      prize: "물고기물고기 열매 모델 청룡",
      fallbackMoney: 30000000,
      tags: ["God Valley"],
    },
    {
      id: "shiki",
      name: "금사자 시키",
      crew: "금사자 해적단",
      isRevo: false,
      base: -0.3,
      prize: "둥실둥실 열매",
      fallbackMoney: 30000000,
      tags: ["God Valley"],
    },
    {
      id: "bullet",
      name: "더글라스 불릿",
      crew: "귀신의 후계자",
      isRevo: false,
      base: -0.32,
      prize: "찰강찰강 열매",
      fallbackMoney: 30000000,
      tags: ["God Valley"],
    },
  ];

  function buildWifeScene(P, t) {
    const key = "cel_ext_wife_" + t.id;
    const valid = () => current() === P && eligible(P) && !state(P).wives.includes(t.name) && !dead(P, t.name);
    const needCost = Math.round(t.cost / 10000);
    return {
      key,
      title: "하계의 아내 발주",
      body: t.intro,
      tags: t.tags,
      major: true,
      minAge: 18,
      cooldown: 6,
      callbackValid: valid,
      choices: [
        {
          title: "직접 나서서 제압한다",
          desc: "이기면 아내로 삼는다." + odds(t.base),
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.wifeAttempts[t.id] = P.age;
            st.lastWifeAge = P.age;
            const won = g("battle", {
              foe: t.foe,
              base: t.base,
              nonFatal: true,
              loseHp: [12, 26],
              ignoreRaftelAutoWin: true,
            });
            if (won) {
              if (!st.wives.includes(t.name)) st.wives.push(t.name);
              registerWifeNpc(P, t);
              P.flags.cruel = (P.flags.cruel || 0) + 2;
              g("gainStanding", 8);
              P.happiness += 8;
              g("achieve", "하계의 여인을 거둔 천룡인");
              g("addNews", `천룡인, ${t.name}${eul(t.name)} 성지 저택의 아내로 들이다`);
              g("log", `${t.name}${eul(t.name)} 직접 제압해 성지의 아내로 삼음`);
            } else {
              g("gainStanding", -6);
              P.happiness -= 5;
              g("addNews", `천룡인, ${t.name} 아내 발주 소동 끝에 물러나다`);
              g("log", `${t.name}${eul(t.name)} 데려오려다 제압에 실패함`);
            }
          },
        },
        {
          title: "호위대와 CP0을 앞세운다",
          desc: "큰돈이 들며 실패할 수 있다",
          req: { money: t.cost },
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.wifeAttempts[t.id] = P.age;
            st.lastWifeAge = P.age;
            P.money = Math.max(0, (P.money || 0) - t.cost);
            const chance = Math.min(0.85, 0.55 + (g("standing") || 0) * 0.003);
            if (Math.random() < chance) {
              if (!st.wives.includes(t.name)) st.wives.push(t.name);
              registerWifeNpc(P, t);
              P.flags.cruel = (P.flags.cruel || 0) + 2;
              g("gainStanding", 4);
              P.happiness += 5;
              g("achieve", "하계의 여인을 거둔 천룡인");
              g("addNews", `천룡인 호위대, ${t.name}${eul(t.name)} 성지로 연행`);
              g("log", `호위대를 앞세워 ${t.name}${eul(t.name)} 아내로 들임`);
            } else {
              g("gainStanding", -5);
              P.happiness -= 4;
              g("log", `${needCost}만 베리를 쓰고도 ${t.name} 연행에 실패함`);
            }
          },
        },
        {
          title: "흥미가 식어 돌아선다",
          desc: "안전하지만 아쉬움이 남는다",
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.wifeAttempts[t.id] = P.age;
            st.lastWifeAge = P.age;
            P.happiness -= 1;
            g("log", `${t.name} 발주를 관두고 성지로 돌아감`);
          },
        },
      ],
    };
  }

  function buildWifeRaidScene(P, t) {
    const key = "cel_ext_wife_raid_" + t.id;
    const valid = () => current() === P && eligible(P) && canRaid(P, t);
    const guardCost = 8000000;
    const samePerson = t.rescuer === t.name;
    const body = samePerson
      ? `한밤중 성지 저택 외곽이 소란스럽습니다. 아내로 들였던 ${t.name}${ga(t.name)} 경비병을 뿌리치고 담을 넘으려 합니다. 경비대가 밀리며 정원 앞까지 불길이 번집니다.`
      : `한밤중 성지 저택 외곽이 소란스럽습니다. 아내로 들였던 ${t.name}${eul(t.name)} 되찾으려 ${t.rescuer}${ga(t.rescuer)} 담을 넘어 들이닥쳤습니다. 경비대가 밀리며 문 앞까지 불길이 번집니다.`;
    return {
      key,
      title: "성지 저택의 탈출 소동",
      body,
      tags: ["Marijoa"],
      major: true,
      minAge: 18,
      cooldown: 6,
      callbackValid: valid,
      choices: [
        {
          title: "직접 앞을 막아선다",
          desc: "이기면 권세가 크게 오른다." + odds(t.rescueBase),
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.lastRescueAge = P.age;
            const won = g("battle", {
              foe: t.rescuer,
              base: t.rescueBase,
              nonFatal: true,
              loseHp: [14, 28],
              ignoreRaftelAutoWin: true,
            });
            if (won) {
              g("gainStanding", 6);
              g("imuTrustChange", 5, "성지 저택 소동 진압");
              g("addNews", `성지 저택 소동 진압 — 천룡인, ${t.rescuer}${eul(t.rescuer)} 제압`);
              g("log", `${t.rescuer}${eul(t.rescuer)} 직접 물리치고 저택을 지킴`);
            } else {
              st.wives = st.wives.filter((x) => x !== t.name);
              releaseWifeNpc(P, t.name);
              g("gainStanding", -8);
              P.happiness -= 6;
              g("addNews", `${t.name}, 소동 끝에 성지 마리조아 탈출`);
              g("log", `${t.rescuer}에게 밀려 ${t.name}${eul(t.name)} 놓침`);
            }
          },
        },
        {
          title: "기사단과 경비대에 맡긴다",
          desc: "돈이 들며 놓칠 위험이 있다",
          req: { money: guardCost },
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.lastRescueAge = P.age;
            P.money = Math.max(0, (P.money || 0) - guardCost);
            if (Math.random() < 0.7) {
              g("gainStanding", 2);
              g("log", `경비대를 동원해 ${t.name} 탈출 시도를 막아냄`);
            } else {
              st.wives = st.wives.filter((x) => x !== t.name);
              releaseWifeNpc(P, t.name);
              g("gainStanding", -6);
              g("log", `경비망이 뚫려 ${t.name}${ga(t.name)} 성지를 빠져나감`);
            }
          },
        },
        {
          title: "지겨워졌다며 놓아준다",
          desc: "권세는 줄지만 싸움을 피한다",
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.lastRescueAge = P.age;
            st.wives = st.wives.filter((x) => x !== t.name);
            releaseWifeNpc(P, t.name);
            P.flags.kindNoble = (P.flags.kindNoble || 0) + 1;
            P.flags.nobleDissent = (P.flags.nobleDissent || 0) + 1;
            g("gainStanding", -4);
            P.happiness += 2;
            g("log", `소동 끝에 ${t.name}${eul(t.name)} 풀어 줌`);
          },
        },
      ],
    };
  }

  function buildPirateDuelScene(P, t) {
    const key = "cel_ext_duel_" + t.id;
    const valid = () => current() === P && eligible(P) && !state(P).slaves.includes(t.name) && !isToy(P, t.name);
    return {
      key,
      title: "유명 해적과의 맞대결",
      body: t.intro,
      tags: t.tags,
      major: true,
      minAge: 18,
      cooldown: 6,
      callbackValid: valid,
      choices: [
        {
          title: "호위를 물리고 맞선다",
          desc: "이기면 노예로 삼는다." + odds(t.base),
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.slaveAttempts[t.id] = P.age;
            st.lastDuelAge = P.age;
            const won = g("battle", {
              foe: t.name,
              base: t.base,
              nonFatal: true,
              loseHp: [14, 30],
              ignoreRaftelAutoWin: true,
            });
            if (won) {
              if (!st.slaves.includes(t.name)) st.slaves.push(t.name);
              root.CelestialEstate?.sync?.(P);
              P.flags.nobleOwnedSlave = true;
              P.flags.cruel = (P.flags.cruel || 0) + 2;
              P.combat += 3;
              g("gainStanding", 10);
              g("imuTrustChange", 6, "유명 해적 직접 제압");
              g("achieve", "유명 해적을 노예로 삼은 천룡인");
              g("addNews", `천룡인, ${t.name}${eul(t.name)} 직접 꺾고 성지의 노예로 삼다`);
              g("log", `${t.name}${eul(t.name)} 직접 쓰러뜨려 노예로 삼음`);
            } else {
              g("gainStanding", -7);
              P.happiness -= 5;
              g("addNews", `천룡인, ${t.name}${wa(t.name)}의 정면 승부에서 패배`);
              g("log", `${t.name}${wa(t.name)} 맞붙었다가 크게 패함`);
            }
          },
        },
        {
          title: "해군과 CP0으로 생포한다",
          desc: "큰돈이 들며 놓칠 수 있다",
          req: { money: t.cost },
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.slaveAttempts[t.id] = P.age;
            st.lastDuelAge = P.age;
            P.money = Math.max(0, (P.money || 0) - t.cost);
            const chance = Math.min(0.8, 0.5 + (g("standing") || 0) * 0.0025);
            if (Math.random() < chance) {
              if (!st.slaves.includes(t.name)) st.slaves.push(t.name);
              root.CelestialEstate?.sync?.(P);
              P.flags.nobleOwnedSlave = true;
              P.flags.cruel = (P.flags.cruel || 0) + 2;
              g("gainStanding", 4);
              g("achieve", "유명 해적을 노예로 삼은 천룡인");
              g("addNews", `세계정부 포위망에 걸린 ${t.name}, 성지 노예로 연행`);
              g("log", `해군을 동원해 ${t.name}${eul(t.name)} 생포해 노예로 삼음`);
            } else {
              g("gainStanding", -3);
              g("log", `포위망이 뚫려 ${t.name}${eul(t.name)} 놓침`);
            }
          },
        },
        {
          title: "수배서만 찢고 물러난다",
          desc: "몸은 지키지만 자존심이 상한다",
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.slaveAttempts[t.id] = P.age;
            st.lastDuelAge = P.age;
            P.happiness -= 1;
            g("log", `${t.name}${wa(t.name)} 싸우지 않고 발길을 돌림`);
          },
        },
      ],
    };
  }

  function buildSlaveActScene(P, t) {
    const key = "cel_ext_slave_act_" + t.id;
    const valid = () => current() === P && eligible(P) && canRevolt(P, t);
    const shackledBase = Math.min(0.22, t.base + 0.14);
    return {
      key,
      title: "포획한 해적의 반항",
      body: `저택 안뜰에서 노예로 부리던 ${t.name}${ga(t.name)} 해루석 쇠사슬을 힘껏 당기며 당신을 노려봅니다. 다른 귀족들도 유명한 해적이 무릎 꿇는 모습을 보려고 발걸음을 멈추었습니다.`,
      tags: ["Marijoa"],
      major: true,
      minAge: 18,
      cooldown: 5,
      callbackValid: valid,
      choices: [
        {
          title: "직접 꺾어 무릎 꿇린다",
          desc: "이기면 권세와 전투력이 오른다." + odds(shackledBase),
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.lastRevoltAge = P.age;
            const won = g("battle", {
              foe: t.name,
              base: shackledBase,
              nonFatal: true,
              loseHp: [10, 22],
              ignoreRaftelAutoWin: true,
            });
            if (won) {
              P.combat += 2;
              P.happiness += 4;
              g("gainStanding", 5);
              g("log", `반항하는 ${t.name}${eul(t.name)} 직접 제압해 길들임`);
            } else {
              st.slaves = st.slaves.filter((x) => x !== t.name);
              root.CelestialEstate?.sync?.(P);
              g("gainStanding", -8);
              P.happiness -= 6;
              g("addNews", `성지 노예로 잡혀 있던 ${t.name}, 쇠사슬을 끊고 탈출`);
              g("log", `${t.name}에게 당해 성지 밖으로 놓침`);
            }
          },
        },
        {
          title: "등에 올라타 대로를 행차한다",
          desc: "위엄을 과시하지만 기습 위험이 있다",
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.lastRevoltAge = P.age;
            P.flags.cruel = (P.flags.cruel || 0) + 2;
            if (Math.random() < 0.25) {
              P.health -= ri(8, 16);
              g("gainStanding", -2);
              g("log", `${t.name} 등에 올랐다가 기습을 당해 다침`);
            } else {
              g("gainStanding", 4);
              P.happiness += 5;
              g("log", `${t.name} 등에 올라타 성지 대로를 행차함`);
            }
          },
        },
        {
          title: "질렸다며 하계로 내던진다",
          desc: "노예를 잃지만 귀찮음이 사라진다",
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.lastRevoltAge = P.age;
            st.slaves = st.slaves.filter((x) => x !== t.name);
              root.CelestialEstate?.sync?.(P);
            g("gainStanding", -2);
            g("log", `반항하던 ${t.name}${eul(t.name)} 하계로 내쫓음`);
          },
        },
      ],
    };
  }

  function buildHuntCrashScene(P, h) {
    const key = "cel_ext_hunt_" + h.id;
    const valid = () => current() === P && eligible(P);
    const body = h.isRevo
      ? `비가맹국 섬에서 열린 인간 사냥 대회가 한창이던 그때, 노예들을 해방하기 위해 ${h.crew}의 ${h.name}${ga(h.name)} 상륙했습니다. 사냥터가 순식간에 전장으로 뒤바뀝니다.`
      : `비가맹국 섬에서 열린 인간 사냥 대회가 한창이던 그때, 우승 상품인 보물 상자를 노리고 ${h.crew}의 ${h.name}${ga(h.name)} 상륙했습니다. 사냥터가 순식간에 전장으로 뒤바뀝니다.`;
    const clashTitle = h.isRevo ? "혁명군 거물과 정면으로 맞선다" : "거물 해적과 정면으로 맞선다";
    return {
      key,
      title: "사냥 대회의 거물 난입",
      body,
      tags: h.tags,
      major: true,
      minAge: 18,
      cooldown: 6,
      callbackValid: valid,
      choices: [
        {
          title: clashTitle,
          desc: "목숨이 걸리지만 전설이 된다." + odds(h.base),
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.lastHuntAge = P.age;
            const won = g("battle", {
              foe: h.name,
              base: h.base,
              nonFatal: false,
              fatalOnLoss: false,
              loseHp: [22, 42],
              ignoreRaftelAutoWin: true,
              death: {
                type: "인간 사냥 대회의 참극",
                detail: `인간 사냥 대회에 난입한 ${h.name}${wa(h.name)} 정면으로 맞서다 섬의 불길 속에서 생을 마감했습니다.`,
              },
            });
            if (won) {
              st.huntWins += 1;
              P.combat += 5;
              P.happiness += 8;
              g("gainStanding", 15);
              g("imuTrustChange", 12, "사냥 대회 거물 난입 격퇴");
              g("achieve", "사냥 대회의 패자");
              g("addNews", `사냥 대회에 난입한 ${h.name}, 천룡인의 손에 물러나다`);
              grantPrizeFruitOrMoney(P, h.prize, h.fallbackMoney);
              g("log", `사냥 대회에 난입한 ${h.name}${eul(h.name)} 정면으로 격퇴함`);
            } else {
              g("gainStanding", -10);
              P.happiness -= 8;
              g("addNews", `천룡인, 사냥 대회 현장에서 ${h.name}에게 참패`);
              g("log", `사냥 대회에서 ${h.name}에게 크게 패하고 물러남`);
            }
          },
        },
        {
          title: "기사단을 세우고 상품만 챙긴다",
          desc: "보물을 노리지만 신임이 흔들린다",
          run: () => {
            if (!valid()) return;
            const st = state(P);
            st.lastHuntAge = P.age;
            if (Math.random() < 0.65) {
              P.money = (P.money || 0) + ri(12000000, 22000000);
              g("gainStanding", -3);
              g("imuTrustChange", -4, "사냥 대회 중 상품만 챙겨 이탈");
              g("log", "난전 틈에 사냥 대회의 보물 상자를 챙겨 빠져나옴");
            } else {
              P.health -= ri(10, 20);
              g("gainStanding", -5);
              g("log", `보물을 노리다 ${h.crew}의 여파에 휘말려 다침`);
            }
          },
        },
        {
          title: "사냥을 접고 즉시 철수한다",
          desc: "목숨은 지키지만 체면이 구겨진다",
          run: () => {
            if (!valid()) return;
            state(P).lastHuntAge = P.age;
            g("gainStanding", -6);
            P.happiness -= 3;
            g("log", `${h.name}의 난입을 피해 사냥터에서 즉시 철수함`);
          },
        },
      ],
    };
  }

  function pickOne(list, P, prefix) {
    if (!list.length) return null;
    const seen = P.seenScenes || {};
    const fresh = list.filter((x) => seen[prefix + x.id] === undefined);
    const pool = fresh.length ? fresh : list;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* celestialJobScene()의 pool에 넣을 확장 사건들을 반환한다. */
  function jobScenes(P = current()) {
    if (!eligible(P)) return [];
    const st = state(P);
    const out = [];

    // 1) 네임드 여캐 아내 발주 (종류 공통 5년 쿨다운 + 낮은 확률)
    if (P.age - (st.lastWifeAge ?? -99) >= 5 && Math.random() < 0.35) {
      const wifePool = WIFE_TARGETS.filter(
        (t) =>
          !st.wives.includes(t.name) &&
          P.age - (st.wifeAttempts[t.id] ?? -99) >= 12 &&
          (!tuned() || !dead(P, t.name)) &&
          canUseCanon(P, t.id, t.name, t.foe)
      );
      const wifeTarget = pickOne(wifePool, P, "cel_ext_wife_");
      if (wifeTarget) out.push(buildWifeScene(P, wifeTarget));
    }

    // 1-b) 데려온 네임드 아내 탈출·구출 소동
    if (st.wives.length && P.age - (st.lastRescueAge ?? -99) >= 8 && Math.random() < 0.35) {
      const ownedWives = WIFE_TARGETS.filter(
        (t) => st.wives.includes(t.name) && (!tuned() || canRaid(P, t)) && canUseCanon(P, t.id, t.rescuer)
      );
      const raidTarget = pickOne(ownedWives, P, "cel_ext_wife_raid_");
      if (raidTarget) out.push(buildWifeRaidScene(P, raidTarget));
    }

    // 2) 유명 해적과 맞다이 -> 노예 수집 (종류 공통 5년 쿨다운 + 낮은 확률)
    if (P.age - (st.lastDuelAge ?? -99) >= 5 && Math.random() < 0.35) {
      const piratePool = PIRATE_TARGETS.filter(
        (t) =>
          !st.slaves.includes(t.name) &&
          P.age - (st.slaveAttempts[t.id] ?? -99) >= 12 &&
          canUseCanon(P, t.id, t.name)
      );
      const pirateTarget = pickOne(piratePool, P, "cel_ext_duel_");
      if (pirateTarget) out.push(buildPirateDuelScene(P, pirateTarget));
    }

    // 2-b) 포획한 유명 해적 노예 반항/행차
    if (st.slaves.length && P.age - (st.lastRevoltAge ?? -99) >= 7 && Math.random() < 0.35) {
      const ownedSlaves = PIRATE_TARGETS.filter(
        (t) => st.slaves.includes(t.name) && (!tuned() || canRevolt(P, t))
      );
      const slaveTarget = pickOne(ownedSlaves, P, "cel_ext_slave_act_");
      if (slaveTarget) out.push(buildSlaveActScene(P, slaveTarget));
    }

    // 3) 인간 사냥 대회 — 거물(해적·혁명군) 난입 (9년 쿨다운 + 낮은 확률)
    if (P.age - (st.lastHuntAge ?? -99) >= 9 && Math.random() < 0.3) {
      const huntPool = HUNT_CRASHERS.filter((h) => canUseCanon(P, h.id, h.name));
      const crasher = pickOne(huntPool, P, "cel_ext_hunt_");
      if (crasher) out.push(buildHuntCrashScene(P, crasher));
    }

    return out;
  }

  /* 저장 복원 훅: cel_ext_* 키로 장면을 그대로 복구한다. */
  function restore(key, P = current()) {
    if (!eligible(P) || typeof key !== "string" || !key.startsWith("cel_ext_")) return null;
    let m = /^cel_ext_wife_raid_([a-z0-9_]+)$/.exec(key);
    if (m) {
      const t = WIFE_TARGETS.find((x) => x.id === m[1]);
      return t && canRaid(P, t) ? buildWifeRaidScene(P, t) : null;
    }
    m = /^cel_ext_wife_([a-z0-9_]+)$/.exec(key);
    if (m) {
      const t = WIFE_TARGETS.find((x) => x.id === m[1]);
      return t && !state(P).wives.includes(t.name) && !dead(P, t.name) ? buildWifeScene(P, t) : null;
    }
    m = /^cel_ext_duel_([a-z0-9_]+)$/.exec(key);
    if (m) {
      const t = PIRATE_TARGETS.find((x) => x.id === m[1]);
      return t && !state(P).slaves.includes(t.name) && !isToy(P, t.name) ? buildPirateDuelScene(P, t) : null;
    }
    m = /^cel_ext_slave_act_([a-z0-9_]+)$/.exec(key);
    if (m) {
      const t = PIRATE_TARGETS.find((x) => x.id === m[1]);
      return t && canRevolt(P, t) ? buildSlaveActScene(P, t) : null;
    }
    m = /^cel_ext_hunt_([a-z0-9_]+)$/.exec(key);
    if (m) {
      const h = HUNT_CRASHERS.find((x) => x.id === m[1]);
      return h ? buildHuntCrashScene(P, h) : null;
    }
    return null;
  }

  /* 꿈과 평판 상자에 표시할 천룡인 수집 요약 */
  function summary(P = current()) {
    if (!P || P.status !== "천룡인" || root.HolyKnights?.throne?.(P)) return "";
    const st = P.flags?.celExt;
    if (!st) return "";
    const parts = [];
    const wives = (st.wives || []).filter((nm) => wifeHere(P, nm));
    if (wives.length) {
      parts.push(
        wives.length <= 2
          ? `성지 아내: ${wives.join("·")}`
          : `성지 아내 ${wives.length}명`
      );
    }
    if (st.slaves?.length) {
      parts.push(
        st.slaves.length <= 2
          ? `포획 해적: ${st.slaves.join("·")}`
          : `포획 해적 ${st.slaves.length}명`
      );
    }
    if (st.huntWins > 0) parts.push(`사냥 대회 거물 격퇴 ${st.huntWins}회`);
    return parts.join(" · ");
  }

  const api = {
    WIFE_TARGETS,
    PIRATE_TARGETS,
    HUNT_CRASHERS,
    eligible,
    jobScenes,
    restore,
    summary,
    tuned,
    holds,
    wasHeld,
    forget,
    news,
    buildWifeScene,
    buildWifeRaidScene,
    buildPirateDuelScene,
    buildSlaveActScene,
    buildHuntCrashScene,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CelestialEvents = api;
})(globalThis);
