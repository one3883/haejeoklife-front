/* 천룡인 전용 확장 사건: 하계 네임드 아내 발주, 유명 해적 맞다이 포획, 인간 사냥 대회 거물 해적 난입.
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

  /* 1. 하계 강림 — 네임드 여캐 아내 발주 대상 */
  const WIFE_TARGETS = [
    {
      id: "hancock",
      name: "보아 핸콕",
      race: "인간",
      place: "아마존 릴리 근해",
      foe: "보아 핸콕",
      base: -0.22,
      cost: 15000000,
      power: 75,
      rescuer: "구사 해적단",
      rescueBase: -0.18,
      tags: ["Marijoa"],
      intro: "아마존 릴리 근해를 지나던 당신의 눈에 여제 보아 핸콕이 들어옵니다. 호위들은 칠무해의 기세를 경계하지만, 당신은 그녀를 성지 저택의 아내로 들이려 합니다.",
    },
    {
      id: "shirahoshi",
      name: "시라호시",
      race: "인어",
      place: "세계회의 광장",
      foe: "징베",
      base: -0.18,
      cost: 20000000,
      power: 35,
      rescuer: "징베",
      rescueBase: -0.2,
      tags: ["Levely"],
      intro: "세계회의 기간에 성지 광장을 지나던 거대한 인어 공주 시라호시가 눈에 띕니다. 어인섬 왕족의 호위가 겹겹이 감싸고 있지만, 당신은 그녀를 저택에 들일 마음을 굳힙니다.",
    },
    {
      id: "vivi",
      name: "네펠타리 비비",
      race: "인간",
      place: "판게아 성 회랑",
      foe: "알라바스타 근위대",
      base: 0.05,
      cost: 12000000,
      power: 30,
      rescuer: "알라바스타 결사대",
      rescueBase: 0.02,
      tags: ["Levely"],
      intro: "세계회의를 찾은 알라바스타의 공주 네펠타리 비비가 회랑에서 당신과 마주칩니다. 당당한 눈빛에 흥미가 동한 당신은 그녀를 가문의 아내로 발주하겠다고 선언합니다.",
    },
    {
      id: "nami",
      name: "나미",
      race: "인간",
      place: "샤본디 제도",
      foe: "나미",
      base: 0.06,
      cost: 10000000,
      power: 45,
      rescuer: "몽키 D. 루피",
      rescueBase: -0.28,
      tags: ["Marijoa"],
      intro: "샤본디 제도를 순방하던 당신의 행렬 앞에 도둑고양이 나미가 스쳐 지나갑니다. 수배서보다 훨씬 눈에 띄는 모습에 당신은 그 자리에서 그녀를 아내로 삼겠다고 명합니다.",
    },
    {
      id: "robin",
      name: "니코 로빈",
      race: "인간",
      place: "샤본디 제도",
      foe: "니코 로빈",
      base: -0.08,
      cost: 15000000,
      power: 60,
      rescuer: "몽키 D. 루피",
      rescueBase: -0.28,
      tags: ["Marijoa"],
      intro: "하계 순방 도중 정부가 오래 쫓던 악마의 아이 니코 로빈을 발견합니다. 해군에 넘기는 대신, 당신은 그녀를 성지 저택의 아내로 들여 곁에 두겠다고 마음먹습니다.",
    },
    {
      id: "yamato",
      name: "야마토",
      race: "인간",
      place: "신세계 항구",
      foe: "야마토",
      base: -0.28,
      cost: 18000000,
      power: 85,
      rescuer: "야마토",
      rescueBase: -0.26,
      tags: ["Marijoa"],
      intro: "신세계 외곽을 순방하던 당신 앞에 뿔이 돋은 강인한 여전사 야마토가 나타납니다. 사나운 기세에 호위들이 물러서지만, 당신은 도리어 그녀를 아내로 꺾어 들이려 합니다.",
    },
    {
      id: "pudding",
      name: "샬롯 푸딩",
      race: "삼안족",
      place: "토트랜드 접경",
      foe: "샬롯 카타쿠리",
      base: -0.28,
      cost: 18000000,
      power: 35,
      rescuer: "샬롯 카타쿠리",
      rescueBase: -0.26,
      tags: ["Marijoa"],
      intro: "토트랜드 접경에서 삼안족의 피를 이은 샬롯 푸딩이 사절로 나와 있는 것을 목격합니다. 희귀한 혈통에 눈독을 들인 당신은 그녀를 성지로 데려와 아내로 삼으려 합니다.",
    },
    {
      id: "uta",
      name: "우타",
      race: "인간",
      place: "하계 공연장",
      foe: "우타",
      base: -0.15,
      cost: 15000000,
      power: 65,
      rescuer: "샹크스",
      rescueBase: -0.32,
      tags: ["Uta"],
      intro: "온 바다를 흔드는 가희 우타의 공연장을 순방 중 지나치게 됩니다. 노랫소리에 마음을 빼앗긴 당신은 그녀를 성지 저택의 전속 아내로 발주하겠다고 호위들에게 명합니다.",
    },
  ];

  /* 2. 유명 해적과 맞다이 → 노예 수집 대상 */
  const PIRATE_TARGETS = [
    {
      id: "kid",
      name: "유스타스 키드",
      epithet: "최악의 세대",
      base: -0.18,
      cost: 12000000,
      tags: ["Kid"],
      intro: "샤본디 제도 외곽에서 당신의 행렬을 노려보는 유스타스 키드와 마주칩니다. 그는 버블 헬멧을 비웃으며 쇳덩이를 끌어모읍니다. 당신은 그를 직접 꺾어 노예로 삼을 생각입니다.",
    },
    {
      id: "law",
      name: "트라팔가 로",
      epithet: "죽음의 외과의",
      base: -0.2,
      cost: 12000000,
      tags: ["Marijoa"],
      intro: "하계 항구에 정박한 잠수함 옆에서 트라팔가 로가 차가운 시선으로 당신을 훑어봅니다. 거만한 천룡인의 자존심이 상한 당신은 그를 직접 제압해 성지 노예로 들일 결심을 합니다.",
    },
    {
      id: "crocodile",
      name: "크로커다일",
      epithet: "전 칠무해",
      base: -0.15,
      cost: 10000000,
      tags: ["Marijoa"],
      intro: "항구 귀빈실에서 시가를 문 크로커다일이 당신의 행차에도 자리에서 일어나지 않습니다. 전 칠무해의 오만을 꺾고 목에 쇠고리를 채워 성지로 끌고 갈 절호의 기회입니다.",
    },
    {
      id: "ace",
      name: "포트거스 D. 에이스",
      epithet: "불주먹",
      base: -0.18,
      cost: 13000000,
      tags: ["Ace"],
      intro: "하계 섬의 광장에서 불꽃을 두른 사내 포트거스 D. 에이스가 당신의 노예 행렬을 가로막습니다. 호위들은 물러서지만, 당신은 이름난 해적을 직접 꺾어 새 노예로 삼으려 합니다.",
    },
    {
      id: "katakuri",
      name: "샬롯 카타쿠리",
      epithet: "스위트 3장성",
      base: -0.28,
      cost: 16000000,
      tags: ["Marijoa"],
      intro: "신세계 경계 해역에서 사황의 간부 샬롯 카타쿠리가 당신의 함선 앞을 막아섭니다. 천룡인의 위엄을 보이기 위해, 당신은 호위를 물리고 그를 직접 쓰러뜨려 노예로 삼으려 합니다.",
    },
    {
      id: "marco",
      name: "마르코",
      epithet: "불사조",
      base: -0.24,
      cost: 15000000,
      tags: ["Marijoa"],
      intro: "푸른 불꽃을 두른 해적 마르코가 하계 순방 중인 당신의 행차 근처에 모습을 드러냅니다. 전설적인 해적단 대장을 생포해 저택의 노예로 부린다면 성지가 발칵 뒤집힐 것입니다.",
    },
    {
      id: "jinbe",
      name: "징베",
      epithet: "바다의 협객",
      base: -0.16,
      cost: 11000000,
      tags: ["Marijoa"],
      intro: "항구 부두에서 거구의 어인 해적 징베가 노예선을 지켜보며 주먹을 쥐고 있습니다. 이름난 어인을 직접 꺾어 성지 저택의 새 노예로 삼는다면 가문의 권세가 하늘을 찌를 것입니다.",
    },
    {
      id: "kuma",
      name: "바솔로뮤 쿠마",
      epithet: "폭군",
      base: -0.22,
      cost: 14000000,
      tags: ["Marijoa"],
      intro: "하계 순방 길목에 거대한 몸집의 바솔로뮤 쿠마가 말없이 서 있습니다. 그 어떤 해적보다 튼튼한 노예가 될 것이라 여긴 당신은, 직접 맞서 그를 성지로 끌고 갈 생각입니다.",
    },
    {
      id: "doflamingo",
      name: "도플라밍고",
      epithet: "몰락한 귀족",
      base: -0.22,
      cost: 14000000,
      tags: ["Marijoa"],
      intro: "암시장 거래 현장에서 성지를 떠났던 돈키호테 도플라밍고가 비웃는 얼굴로 당신을 바라봅니다. 불손한 전직 귀족을 직접 제압해 성지 저택의 노예로 삼을 때가 왔습니다.",
    },
  ];

  /* 3. 인간 사냥 대회 — 거물 해적 난입 대상 */
  const HUNT_CRASHERS = [
    {
      id: "rocks",
      name: "록스 D. 지벡",
      crew: "록스 해적단",
      base: -0.36,
      prize: "물고기물고기 열매 모델 청룡",
      fallbackMoney: 35000000,
      tags: ["God Valley", "Rocks Pirates"],
    },
    {
      id: "roger",
      name: "골 D. 로저",
      crew: "로저 해적단",
      base: -0.35,
      prize: "수술수술 열매",
      fallbackMoney: 35000000,
      tags: ["God Valley"],
    },
    {
      id: "whitebeard",
      name: "에드워드 뉴게이트",
      crew: "흰수염 해적단",
      base: -0.34,
      prize: "흔들흔들 열매",
      fallbackMoney: 30000000,
      tags: ["God Valley"],
    },
    {
      id: "kaido",
      name: "카이도",
      crew: "백수 해적단",
      base: -0.32,
      prize: "물고기물고기 열매 모델 청룡",
      fallbackMoney: 30000000,
      tags: ["God Valley"],
    },
    {
      id: "bigmom",
      name: "빅 맘",
      crew: "빅 맘 해적단",
      base: -0.3,
      prize: "소울소울 열매",
      fallbackMoney: 28000000,
      tags: ["God Valley"],
    },
    {
      id: "shanks",
      name: "샹크스",
      crew: "빨간 머리 해적단",
      base: -0.33,
      prize: "고무고무 열매",
      fallbackMoney: 30000000,
      tags: ["God Valley", "Red Hair Pirates"],
    },
    {
      id: "blackbeard",
      name: "검은수염",
      crew: "검은수염 해적단",
      base: -0.3,
      prize: "어둠어둠 열매",
      fallbackMoney: 28000000,
      tags: ["God Valley"],
    },
    {
      id: "luffy",
      name: "몽키 D. 루피",
      crew: "밀짚모자 일당",
      base: -0.32,
      prize: "이글이글 열매",
      fallbackMoney: 28000000,
      tags: ["God Valley"],
    },
  ];

  function buildWifeScene(P, t) {
    const key = "cel_ext_wife_" + t.id;
    const valid = () => current() === P && eligible(P) && !state(P).wives.includes(t.name);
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
            state(P).wifeAttempts[t.id] = P.age;
            P.happiness -= 1;
            g("log", `${t.name} 발주를 관두고 성지로 돌아감`);
          },
        },
      ],
    };
  }

  function buildWifeRaidScene(P, t) {
    const key = "cel_ext_wife_raid_" + t.id;
    const valid = () => current() === P && eligible(P) && state(P).wives.includes(t.name);
    const guardCost = 8000000;
    return {
      key,
      title: "성지 저택의 구출 소동",
      body: `한밤중 성지 저택 외곽이 소란스럽습니다. 아내로 들였던 ${t.name}${eul(t.name)} 되찾으려 ${t.rescuer}${ga(t.rescuer)} 담을 넘어 들이닥쳤습니다. 경비대가 밀리며 문 앞까지 불길이 번집니다.`,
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
              g("imuTrustChange", 5, "성지 침입 구출대 격퇴");
              g("addNews", `${t.rescuer}, 천룡인 저택 습격 실패 후 철수`);
              g("log", `${t.rescuer}${eul(t.rescuer)} 직접 물리치고 저택을 지킴`);
            } else {
              st.wives = st.wives.filter((x) => x !== t.name);
              releaseWifeNpc(P, t.name);
              g("gainStanding", -8);
              P.happiness -= 6;
              g("addNews", `${t.name}, 구출대와 함께 성지 마리조아 탈출`);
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
              g("log", `경비대를 동원해 ${t.name} 구출 시도를 막아냄`);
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
            g("log", `구출 소동 끝에 ${t.name}${eul(t.name)} 풀어 줌`);
          },
        },
      ],
    };
  }

  function buildPirateDuelScene(P, t) {
    const key = "cel_ext_duel_" + t.id;
    const valid = () => current() === P && eligible(P) && !state(P).slaves.includes(t.name);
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
            const won = g("battle", {
              foe: t.name,
              base: t.base,
              nonFatal: true,
              loseHp: [14, 30],
              ignoreRaftelAutoWin: true,
            });
            if (won) {
              if (!st.slaves.includes(t.name)) st.slaves.push(t.name);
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
            P.money = Math.max(0, (P.money || 0) - t.cost);
            const chance = Math.min(0.8, 0.5 + (g("standing") || 0) * 0.0025);
            if (Math.random() < chance) {
              if (!st.slaves.includes(t.name)) st.slaves.push(t.name);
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
            state(P).slaveAttempts[t.id] = P.age;
            P.happiness -= 1;
            g("log", `${t.name}${wa(t.name)} 싸우지 않고 발길을 돌림`);
          },
        },
      ],
    };
  }

  function buildSlaveActScene(P, t) {
    const key = "cel_ext_slave_act_" + t.id;
    const valid = () => current() === P && eligible(P) && state(P).slaves.includes(t.name);
    const shackledBase = Math.min(0.2, t.base + 0.14);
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
    return {
      key,
      title: "사냥 대회의 거물 난입",
      body: `비가맹국 섬에서 열린 인간 사냥 대회가 한창이던 그때, 우승 상품인 보물 상자를 노리고 ${h.crew}의 ${h.name}${ga(h.name)} 상륙했습니다. 사냥터가 순식간에 전장으로 뒤바뀝니다.`,
      tags: h.tags,
      major: true,
      minAge: 18,
      cooldown: 6,
      callbackValid: valid,
      choices: [
        {
          title: "거물 해적과 정면으로 맞선다",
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
              g("imuTrustChange", 12, "사냥 대회 거물 해적 격퇴");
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
              g("log", `난전 틈에 사냥 대회의 보물 상자를 챙겨 빠져나옴`);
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

    // 1) 네임드 여캐 아내 발주
    const wifePool = WIFE_TARGETS.filter(
      (t) =>
        !st.wives.includes(t.name) &&
        P.age - (st.wifeAttempts[t.id] ?? -99) >= 10 &&
        canUseCanon(P, t.id, t.name, t.foe)
    );
    const wifeTarget = pickOne(wifePool, P, "cel_ext_wife_");
    if (wifeTarget) out.push(buildWifeScene(P, wifeTarget));

    // 1-b) 데려온 네임드 아내 구출 소동
    if (st.wives.length && P.age - (st.lastRescueAge ?? -99) >= 6) {
      const ownedWives = WIFE_TARGETS.filter(
        (t) => st.wives.includes(t.name) && canUseCanon(P, t.id, t.rescuer)
      );
      const raidTarget = pickOne(ownedWives, P, "cel_ext_wife_raid_");
      if (raidTarget) out.push(buildWifeRaidScene(P, raidTarget));
    }

    // 2) 유명 해적과 맞다이 -> 노예 수집
    const piratePool = PIRATE_TARGETS.filter(
      (t) =>
        !st.slaves.includes(t.name) &&
        P.age - (st.slaveAttempts[t.id] ?? -99) >= 10 &&
        canUseCanon(P, t.id, t.name)
    );
    const pirateTarget = pickOne(piratePool, P, "cel_ext_duel_");
    if (pirateTarget) out.push(buildPirateDuelScene(P, pirateTarget));

    // 2-b) 포획한 유명 해적 노예 반항/행차
    if (st.slaves.length && P.age - (st.lastRevoltAge ?? -99) >= 5) {
      const ownedSlaves = PIRATE_TARGETS.filter((t) => st.slaves.includes(t.name));
      const slaveTarget = pickOne(ownedSlaves, P, "cel_ext_slave_act_");
      if (slaveTarget) out.push(buildSlaveActScene(P, slaveTarget));
    }

    // 3) 인간 사냥 대회 — 거물 해적 난입
    if (P.age - (st.lastHuntAge ?? -99) >= 6) {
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
      return t && state(P).wives.includes(t.name) ? buildWifeRaidScene(P, t) : null;
    }
    m = /^cel_ext_wife_([a-z0-9_]+)$/.exec(key);
    if (m) {
      const t = WIFE_TARGETS.find((x) => x.id === m[1]);
      return t && !state(P).wives.includes(t.name) ? buildWifeScene(P, t) : null;
    }
    m = /^cel_ext_duel_([a-z0-9_]+)$/.exec(key);
    if (m) {
      const t = PIRATE_TARGETS.find((x) => x.id === m[1]);
      return t && !state(P).slaves.includes(t.name) ? buildPirateDuelScene(P, t) : null;
    }
    m = /^cel_ext_slave_act_([a-z0-9_]+)$/.exec(key);
    if (m) {
      const t = PIRATE_TARGETS.find((x) => x.id === m[1]);
      return t && state(P).slaves.includes(t.name) ? buildSlaveActScene(P, t) : null;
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
    if (st.wives?.length) {
      parts.push(
        st.wives.length <= 2
          ? `성지 아내: ${st.wives.join("·")}`
          : `성지 아내 ${st.wives.length}명`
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
    buildWifeScene,
    buildWifeRaidScene,
    buildPirateDuelScene,
    buildSlaveActScene,
    buildHuntCrashScene,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CelestialEvents = api;
})(globalThis);
