/* 노년기 전용 이벤트 팩 (1단계): 55세 전환기, 살아있는 전설(노장), 은퇴·요양 일상.
 * 기존 연간 사건을 덮지 않도록 쿨다운과 적정 확률로 동작하며, elder-legacy.js와 자연스럽게 어우러진다. */
(function (root) {
  "use strict";

  const P = () => (typeof p !== "undefined" ? p : null);
  const num = (v) => Number(v) || 0;
  const cap = (v, max = 100) => Math.max(0, Math.min(max, num(v)));
  const batchim = (w) => {
    const c = String(w || "").trim().slice(-1).charCodeAt(0);
    return c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : 0;
  };
  const josa = (w, yes, no) => (batchim(w) ? yes : no);
  const wa = (w) => josa(w, "과", "와");
  const eul = (w) => josa(w, "을", "를");
  const ga = (w) => josa(w, "이", "가");

  function state(x = P()) {
    if (!x) return { v: 1, last: -99, style: null, done: {}, cool: {} };
    x.flags ||= {};
    const s = (x.flags.elderEvents ||= {
      v: 1,
      last: -99,
      style: null,
      done: {},
      cool: {},
    });
    s.done ||= {};
    s.cool ||= {};
    return s;
  }

  function eligible(x = P()) {
    return (
      !!x &&
      x.age >= 55 &&
      !x.story &&
      !x.flags?.storyMode &&
      !x.flags?.pendingDeath &&
      !x.flags?.impelDown &&
      !x.flags?.cpInfiltration &&
      !x.flags?.cpDispatch &&
      !/노예|수감/.test(x.job || "") &&
      x.health > 0
    );
  }

  const onLand = (x) =>
    !x?.worldMap?.voyage &&
    !/근해|먼 바다|환승/.test(x?.place?.name || "") &&
    x?.place?.name !== "리버스 마운틴";

  const isRetired = (x) => !!(x?.flags?.retired || x?.job === "은퇴자");

  function pickNpc(x, pred) {
    const list = (x?.npcs || []).filter((n) => n && n.alive !== false && pred(n));
    if (!list.length) return null;
    list.sort((a, b) => num(b.rel) - num(a.rel));
    return list[0];
  }

  function formerGroup(x) {
    if (["해적", "해군", "혁명군"].includes(x?.status)) return x.status;
    const prev = x?.flags?.retirementCareer?.status || x?.flags?.retirementCareer?.job || "";
    if (/해적/.test(prev)) return "해적";
    if (/해군/.test(prev)) return "해군";
    if (/혁명/.test(prev)) return "혁명군";
    return "민간인";
  }

  function applyStats(x, delta) {
    if (!x || !delta) return;
    if (delta.health) x.health = cap(x.health + delta.health);
    if (delta.happiness) x.happiness = cap(x.happiness + delta.happiness);
    if (delta.reputation) x.reputation = Math.max(-50, Math.min(100, x.reputation + delta.reputation)); // 명성은 음수일 수 있다
    if (delta.relationship) x.relationship = cap(x.relationship + delta.relationship);
    if (delta.knowledge) x.knowledge = cap(x.knowledge + delta.knowledge);
    if (delta.combat) x.combat = cap(x.combat + delta.combat);
    if (delta.money) x.money = Math.max(0, num(x.money) + delta.money);
  }

  function sayLog(msg) {
    if (typeof log === "function") log(msg);
  }
  function sayChron(msg) {
    if (typeof chron === "function") chron(msg, "노년", 2);
  }
  function sayNews(msg) {
    if (typeof addNews === "function") addNews(msg);
  }
  function award(title) {
    if (typeof achieve === "function") achieve(title);
  }

  const EV = [
    {
      id: "crossroads",
      once: true,
      priority: true,
      minAge: 55,
      maxAge: 64,
      when: (x, s) => !s.style,
      build: (x, s) => ({
        title: "세월의 갈림길 — 여생의 방향",
        body:
          "거울 속 얼굴에 주름이 깊어지고, 예전만큼 몸이 가볍지 않다는 걸 문득 실감합니다. " +
          "지금까지 걸어온 세월을 돌아보며, 남은 인생을 어떤 마음가짐으로 보낼지 정해 볼 때입니다.",
        choices: [
          {
            title: "끝까지 현역 고수로 남는다",
            desc: "전투·도전 이벤트 선호 · 전투 +2 · 명성 +2",
            run: () => {
              s.style = "active";
              applyStats(x, { combat: 2, reputation: 2, happiness: 2 });
              sayLog("나이에 굴하지 않고 끝까지 현역으로 남기로 다짐함");
              sayChron("여생을 현역 고수로 보내기로 다짐함");
            },
          },
          {
            title: "경험을 나누며 후진을 이끈다",
            desc: "조언·후배 이벤트 선호 · 지식 +2 · 관계 +3",
            run: () => {
              s.style = "mentor";
              applyStats(x, { knowledge: 2, relationship: 3, happiness: 3 });
              sayLog("쌓아 온 경험을 다음 세대에 전하며 살기로 마음먹음");
              sayChron("후진을 이끄는 원로의 길을 택함");
            },
          },
          {
            title: "마음을 비우고 평온한 노후를 즐긴다",
            desc: "일상·요양 이벤트 선호 · 건강 +4 · 행복 +4",
            run: () => {
              s.style = "peace";
              applyStats(x, { health: 4, happiness: 4 });
              sayLog("욕심을 내려놓고 평온한 노후를 보내기로 마음먹음");
              sayChron("평온한 노후를 보내기로 다짐함");
            },
          },
        ],
      }),
    },

    {
      id: "rookie_visit",
      cool: 6,
      minAge: 58,
      when: (x) => onLand(x) && (num(x.reputation) >= 25 || num(x.combat) >= 40),
      build: (x) => {
        const grp = formerGroup(x);
        const guest =
          grp === "해군"
            ? "갓 임관한 젊은 해군 장교"
            : grp === "혁명군"
              ? "새로 합류한 젊은 혁명군 대원"
              : grp === "해적"
                ? "막 바다로 나온 패기 넘치는 루키 선장"
                : "업계에서 막 이름을 알리기 시작한 젊은이";
        return {
          title: "신세대 루키의 방문",
          body:
            `${x.place?.name || "항구"}에서 당신의 이름을 수소문해 찾아온 ${guest}${ga(guest)} 정중히 고개를 숙입니다. ` +
            `"선배님의 이야기를 듣고 찾아왔습니다. 큰 바다에서 살아남으려면 무엇을 가장 명심해야 합니까?"`,
          choices: [
            {
              title: "몸소 한 수 지도해 준다",
              desc: "건강 -3 · 명성 +4 · 행복 +3",
              run: () => {
                applyStats(x, { health: -3, reputation: 4, happiness: 3 });
                sayLog(`${guest}에게 직접 한 수 지도해 주며 세월의 무게를 전함`);
                sayNews(`${x.name}의 지도를 받은 신예가 바다에서 두각을 드러냄`);
              },
            },
            {
              title: "차 한 잔 나누며 경험담을 들려준다",
              desc: "지식 +2 · 관계 +3 · 행복 +2",
              run: () => {
                applyStats(x, { knowledge: 2, relationship: 3, happiness: 2 });
                sayLog(`${guest}에게 젊은 시절의 교훈을 차분히 전해 줌`);
              },
            },
            {
              title: "여비를 보태 주며 앞길을 응원한다",
              desc: "5만 베리 · 명성 +3 · 행복 +4",
              req: { money: 50000 },
              run: () => {
                applyStats(x, { money: -50000, reputation: 3, happiness: 4 });
                sayLog(`${guest}에게 여비 5만 베리를 쥐여 주며 출항을 응원함`);
              },
            },
          ],
        };
      },
    },

    {
      id: "rookie_challenge",
      cool: 7,
      minAge: 60,
      when: (x) => onLand(x) && num(x.combat) >= 50 && (formerGroup(x) !== "민간인" || num(x.reputation) >= 45),
      build: (x) => ({
        title: "젊은 도전자의 도전장",
        body:
          "혈기 왕성한 신세대 강자가 당신 앞에 앞길을 가로막습니다. " +
          `"${x.name}…! 전설도 이제 늙었다는 걸 증명하고 내 이름을 바다에 알리겠다!"`,
        choices: [
          {
            title: "정면으로 받아쳐 노장의 건재함을 보인다",
            desc: "전투 발생 · 승리 시 명성 +5 · 행복 +4",
            run: () => {
              const foe = "이름을 알리려는 신세대 도전자";
              const won =
                typeof battle === "function"
                  ? battle({
                      foe,
                      base: Math.max(45, Math.min(72, Math.round(num(x.combat) * 0.85))),
                      nonFatal: true,
                      loseHp: [6, 14],
                    })
                  : num(x.combat) >= 55;
              if (won) {
                applyStats(x, { reputation: 5, happiness: 4 });
                sayLog("신세대 도전자를 깔끔히 제압하며 노장의 건재함을 증명함");
                sayNews(`백발의 ${x.name}, 신세대 도전자를 단숨에 꺾으며 건재함을 과시`);
              } else {
                applyStats(x, { health: -4, happiness: 1 });
                sayLog("신세대의 기세에 밀렸지만 시대의 흐름을 담담히 인정함");
              }
            },
          },
          {
            title: "살기만 살짝 흘려 기세를 꺾어 보낸다",
            desc: "전투 없음 · 명성 +2 · 건강 유지",
            run: () => {
              applyStats(x, { reputation: 2, happiness: 2 });
              sayLog("굳이 칼을 뽑지 않고 눈빛만으로 젊은 도전자를 물러서게 함");
            },
          },
          {
            title: "허허 웃으며 술 한 잔 사 주고 돌려보낸다",
            desc: "1만 베리 · 행복 +3 · 관계 +2",
            req: { money: 10000 },
            run: () => {
              applyStats(x, { money: -10000, happiness: 3, relationship: 2 });
              sayLog("젊은 도전자의 패기를 웃어넘기며 술 한 잔 대접해 보냄");
            },
          },
        ],
      }),
    },

    {
      id: "old_comrade",
      once: true,
      minAge: 58,
      when: (x) => onLand(x),
      build: (x) => {
        const npc = pickNpc(
          x,
          (n) => ["동료", "친구", "지인", "선배", "후배"].includes(n.role) && num(n.age) >= 35
        );
        const who = npc ? npc.name : "오래전 같은 바다를 누비던 옛 전우";
        return {
          title: "백발이 된 옛 전우와의 재회",
          body:
            `항구의 작은 선술집 구석에서 낯익은 목소리가 들려옵니다. 고개를 돌려 보니 세월의 흔적이 가득한 ${who}${ga(who)} 술잔을 들어 보입니다. ` +
            "젊은 날 목숨을 걸고 웃고 울던 기억이 한꺼번에 밀려옵니다.",
          choices: [
            {
              title: "밤새 옛날이야기를 나누며 잔을 기울인다",
              desc: "행복 +6 · 관계 +4 · 건강 -2",
              run: () => {
                applyStats(x, { happiness: 6, relationship: 4, health: -2 });
                if (npc) npc.rel = cap(num(npc.rel) + 10);
                sayLog(`${who}${wa(who)} 밤새 옛 바다 이야기를 나누며 추억에 잠김`);
                sayChron(`${who}${wa(who)} 노년에 재회해 옛 시절을 회상함`);
              },
            },
            {
              title: "따뜻한 차와 식사를 대접하며 안부를 챙긴다",
              desc: "2만 베리 · 행복 +5 · 건강 +2",
              req: { money: 20000 },
              run: () => {
                applyStats(x, { money: -20000, happiness: 5, health: 2, relationship: 3 });
                if (npc) npc.rel = cap(num(npc.rel) + 8);
                sayLog(`${who}에게 따뜻한 식사를 대접하며 서로의 건강을 빌어 줌`);
              },
            },
          ],
        };
      },
    },

    {
      id: "old_rival",
      once: true,
      minAge: 60,
      when: (x) => onLand(x) && (num(x.combat) >= 45 || num(x.reputation) >= 35),
      build: (x) => ({
        title: "옛 라이벌과의 마지막 술자리",
        body:
          "한때 마주치기만 하면 불꽃이 튀던 옛 라이벌이 지팡이를 짚은 채 술병 하나를 들고 찾아왔습니다. " +
          '"이젠 서로 싸울 기력도 얼마 안 남았군. 죽기 전에 술이나 한 잔 나누자고."',
        choices: [
          {
            title: "술을 마시기 전에 가볍게 마지막 합을 맞춘다",
            desc: "건강 -4 · 전투 +2 · 행복 +6 · 명성 +3",
            run: () => {
              applyStats(x, { health: -4, combat: 2, happiness: 6, reputation: 3 });
              sayLog("옛 라이벌과 마지막으로 합을 맞춘 뒤 호탕하게 웃으며 술잔을 나눔");
              sayChron("옛 라이벌과 마지막 대련 끝에 화해함");
            },
          },
          {
            title: "말없이 잔을 부딪치며 지난 세월을 털어낸다",
            desc: "행복 +6 · 관계 +3 · 건강 +1",
            run: () => {
              applyStats(x, { happiness: 6, relationship: 3, health: 1 });
              sayLog("옛 라이벌과 말없이 술잔을 부딪치며 오랜 앙금을 털어냄");
              sayChron("옛 라이벌과 마지막 술자리를 함께함");
            },
          },
        ],
      }),
    },

    {
      id: "living_legend",
      once: true,
      minAge: 62,
      when: (x) => onLand(x) && num(x.reputation) >= 50,
      build: (x) => {
        const grp = formerGroup(x);
        const sceneText =
          grp === "해적"
            ? "술집에 들어서자 떠들던 젊은 해적들이 일제히 조용해지며 자리를 비워 줍니다. 주인장은 전설의 이름을 알아보고 술값을 한사코 거절합니다."
            : grp === "해군"
              ? "거리를 지나자 순찰 중이던 젊은 해병들이 발걸음을 멈추고 경례를 올립니다. 당신이 지켜낸 평화를 기억하는 시민들도 인사를 건넵니다."
              : grp === "혁명군"
                ? "암호처럼 퍼져 나간 당신의 이름 덕분에, 억압받던 섬의 주민들이 조용히 감사의 인사와 음식을 건네 옵니다."
                : "거리를 걷기만 해도 알아보는 이들이 고개를 숙이며 인사를 건넵니다. 한 분야에 평생을 바친 거장에게 돌아오는 존경입니다.";
        return {
          title: "살아있는 전설을 대하는 세상",
          body: sceneText,
          choices: [
            {
              title: "감사를 표하며 주변 사람들에게 한턱낸다",
              desc: "10만 베리 · 명성 +4 · 행복 +5 · 관계 +3",
              req: { money: 100000 },
              run: () => {
                applyStats(x, { money: -100000, reputation: 4, happiness: 5, relationship: 3 });
                sayLog("존경을 표하는 이들에게 호탕하게 한턱내며 전설다운 풍모를 보임");
              },
            },
            {
              title: "겸손히 고개를 끄덕이며 조용히 자리를 즐긴다",
              desc: "행복 +4 · 명성 +2",
              run: () => {
                applyStats(x, { happiness: 4, reputation: 2 });
                sayLog("세상의 존경을 담담히 받아들이며 흐뭇한 하루를 보냄");
              },
            },
          ],
        };
      },
    },

    {
      id: "last_spark",
      once: true,
      minAge: 65,
      when: (x) => onLand(x) && num(x.combat) >= 50,
      build: (x) => ({
        title: "노장의 마지막 불꽃",
        body:
          `${x.place?.name || "항구"}에 난폭한 무법자들이 들이닥쳐 시장을 아수라장으로 만들고 있습니다. ` +
          "젊은 시절이라면 눈 깜짝할 새 정리했을 일이지만, 지금의 몸으로 무리하면 크게 탈이 날 수도 있습니다.",
        choices: [
          {
            title: "전성기의 감각을 끌어올려 단숨에 제압한다",
            desc: "건강 -10 · 전투 +2 · 명성 +7 · 행복 +5 · 업적 획득",
            run: () => {
              applyStats(x, { health: -10, combat: 2, reputation: 7, happiness: 5 });
              award("노장의 마지막 불꽃");
              sayLog("노구를 이끌고 전성기 못지않은 일격으로 무법자들을 일거에 제압함");
              sayNews(`백발의 ${x.name}, 항구를 습격한 무법자들을 단숨에 제압해 화제`);
              sayChron("65세 이후 전성기의 기세로 무법자들을 제압함");
            },
          },
          {
            title: "경비대와 주민들을 지휘해 안전하게 대처한다",
            desc: "건강 -2 · 지식 +2 · 명성 +3",
            run: () => {
              applyStats(x, { health: -2, knowledge: 2, reputation: 3, happiness: 2 });
              sayLog("직접 무리하지 않고 연륜 있는 지휘로 소동을 깔끔히 수습함");
            },
          },
        ],
      }),
    },

    {
      id: "hot_spring",
      cool: 5,
      minAge: 58,
      when: (x) => onLand(x),
      build: (x) => ({
        title: "명의의 진맥과 온천 요양",
        body:
          "요즘 들어 삭신이 쑤시고 숨이 가빠지는 날이 잦아졌습니다. " +
          "마침 근처에 효험이 좋기로 유명한 온천과 실력 있는 명의가 머물고 있다는 소식이 들립니다.",
        choices: [
          {
            title: "명의에게 진맥받고 며칠간 푹 요양한다",
            desc: "15만 베리 · 건강 +14 · 행복 +4",
            req: { money: 150000 },
            run: () => {
              applyStats(x, { money: -150000, health: 14, happiness: 4 });
              sayLog("명의의 처방과 온천 요양으로 지친 몸의 기력을 크게 회복함");
            },
          },
          {
            title: "가볍게 온천욕만 즐기고 돌아온다",
            desc: "3만 베리 · 건강 +6 · 행복 +3",
            req: { money: 30000 },
            run: () => {
              applyStats(x, { money: -30000, health: 6, happiness: 3 });
              sayLog("따뜻한 온천수에 몸을 담그며 피로를 풀음");
            },
          },
          {
            title: "돈을 아끼고 집에서 푹 쉰다",
            desc: "건강 +2 · 행복 +1",
            run: () => {
              applyStats(x, { health: 2, happiness: 1 });
              sayLog("무리하지 않고 집에서 조용히 휴식을 취함");
            },
          },
        ],
      }),
    },

    {
      id: "harbor_fishing",
      cool: 6,
      minAge: 55,
      when: (x) => onLand(x),
      build: (x) => ({
        title: "항구 방파제의 낚시 대회",
        body:
          "화창한 주말, 방파제에 동네 어르신들과 낚시꾼들이 모여 소소한 낚시 대회를 열었습니다. " +
          "바다와 평생을 함께한 솜씨를 시험해 볼 기회입니다.",
        choices: [
          {
            title: "대어를 노리고 진지하게 참가한다",
            desc: "확률로 대어 낚기 · 베리 및 행복 획득",
            run: () => {
              const big = typeof chance === "function" ? chance(0.55) : Math.random() < 0.55;
              if (big) {
                applyStats(x, { money: 80000, happiness: 6, reputation: 2 });
                sayLog("방파제 낚시 대회에서 큼지막한 대어를 낚아 우승 상금을 받음");
              } else {
                applyStats(x, { happiness: 3, health: 1 });
                sayLog("대어는 놓쳤지만 바닷바람을 쐬며 유쾌한 하루를 보냄");
              }
            },
          },
          {
            title: "옆 사람과 담소를 나누며 느긋하게 세월을 낚는다",
            desc: "행복 +4 · 관계 +3 · 건강 +2",
            run: () => {
              applyStats(x, { happiness: 4, relationship: 3, health: 2 });
              sayLog("방파제에서 이웃들과 수다를 떨며 여유롭게 낚시를 즐김");
            },
          },
        ],
      }),
    },

    {
      id: "village_elder",
      cool: 6,
      minAge: 58,
      when: (x) => onLand(x),
      build: (x) => ({
        title: "마을 어른에게 찾아온 상담",
        body:
          "동네의 두 청년이 가게 자리와 진로 문제로 언성을 높이다가, 결국 연륜 있는 당신에게 판단을 부탁하러 찾아왔습니다.",
        choices: [
          {
            title: "양쪽 이야기를 끝까지 듣고 공정히 중재한다",
            desc: "지식 +2 · 명성 +3 · 관계 +3",
            run: () => {
              applyStats(x, { knowledge: 2, reputation: 3, relationship: 3, happiness: 2 });
              sayLog("청년들의 다툼을 연륜 있게 중재해 동네의 신뢰를 얻음");
            },
          },
          {
            title: "젊은 시절 실수담을 들려주며 마음을 풀어 준다",
            desc: "행복 +4 · 관계 +2",
            run: () => {
              applyStats(x, { happiness: 4, relationship: 2 });
              sayLog("옛 실수담을 웃으며 들려주어 청년들의 긴장을 풀어 줌");
            },
          },
        ],
      }),
    },

    {
      id: "tavern_storyteller",
      cool: 6,
      minAge: 60,
      when: (x) => onLand(x),
      build: (x) => {
        const islands = new Set(x.visitedPlaces || []).size;
        const bonus = islands >= 10 ? 3 : 1;
        return {
          title: "단골 술집의 이야기꾼",
          body:
            `술집에 들르자 젊은 선원들이 당신 곁으로 몰려듭니다. 지금까지 ${islands}곳의 바다와 섬을 거쳐 온 당신의 모험담을 듣고 싶다며 술잔을 채워 줍니다.`,
          choices: [
            {
              title: "가장 아찔했던 모험담을 생생하게 들려준다",
              desc: `행복 +${3 + bonus} · 명성 +${1 + bonus}`,
              run: () => {
                applyStats(x, { happiness: 3 + bonus, reputation: 1 + bonus, relationship: 2 });
                sayLog("술집에서 젊은 선원들에게 옛 모험담을 들려주며 박수갈채를 받음");
              },
            },
            {
              title: "험한 바다에서 살아남는 실전 요령만 짚어 준다",
              desc: "지식 +2 · 명성 +2 · 행복 +2",
              run: () => {
                applyStats(x, { knowledge: 2, reputation: 2, happiness: 2 });
                sayLog("젊은 선원들에게 바다에서 살아남는 실질적인 조언을 건넴");
              },
            },
          ],
        };
      },
    },

    {
      id: "morning_walk",
      cool: 5,
      minAge: 55,
      when: (x) => onLand(x),
      build: (x) => ({
        title: "새벽 항구 산책과 몸풀기",
        body:
          "이른 아침 안개가 걷히는 항구 길을 걷다 보니, 나이가 들수록 매일의 작은 습관이 몸을 지탱한다는 걸 새삼 느낍니다.",
        choices: [
          {
            title: "규칙적으로 스트레칭과 호흡법을 익힌다",
            desc: "건강 +6 · 행복 +2",
            run: () => {
              applyStats(x, { health: 6, happiness: 2 });
              sayLog("새벽마다 항구를 걸으며 호흡과 몸풀기로 건강을 다짐");
            },
          },
          {
            title: "부두에 앉아 떠오르는 해를 바라보며 커피를 마신다",
            desc: "행복 +5 · 건강 +2",
            run: () => {
              applyStats(x, { happiness: 5, health: 2 });
              sayLog("새벽 일출을 바라보며 평온한 아침을 맞이함");
            },
          },
        ],
      }),
    },

    {
      id: "old_logbook",
      once: true,
      minAge: 62,
      when: (x) => onLand(x),
      build: (x) => {
        const islands = new Set(x.visitedPlaces || []).size;
        const achs = (x.achievements || []).length;
        return {
          title: "낡은 항해일지와 지도 정리",
          body:
            `서랍 깊숙한 곳에서 빛바랜 일지와 해도를 꺼내 듭니다. 지금까지 발을 디딘 ${islands}곳의 섬과 ${achs}개의 기록이 종이 위에 빼곡히 남아 있습니다.`,
          choices: [
            {
              title: "해도의 주의 구역을 정리해 항구 조합에 기증한다",
              desc: "명성 +4 · 지식 +3 · 행복 +4",
              run: () => {
                applyStats(x, { reputation: 4, knowledge: 3, happiness: 4 });
                sayLog("평생 기록한 해도와 항해 요령을 항구 조합에 기증함");
                sayChron("오랜 항해 기록과 해도를 후대에 남김");
              },
            },
            {
              title: "조용히 넘겨 보며 지난 세월을 마음에 새긴다",
              desc: "행복 +6 · 건강 +2",
              run: () => {
                applyStats(x, { happiness: 6, health: 2 });
                sayLog("낡은 일지를 넘기며 지난 세월의 기억을 되새김");
              },
            },
          ],
        };
      },
    },

    {
      id: "pass_gear",
      once: true,
      minAge: 63,
      when: (x) => onLand(x),
      build: (x) => ({
        title: "손때 묻은 장비와 요령 전수",
        body:
          "젊은 시절 애지중지 쓰던 예비 장비와 수첩을 정리하던 중, 눈빛이 유난히 맑은 동네 청년이 부러운 시선으로 바라봅니다.",
        choices: [
          {
            title: "아낌없이 물려주고 관리 요령까지 알려 준다",
            desc: "명성 +4 · 행복 +5 · 관계 +3",
            run: () => {
              applyStats(x, { reputation: 4, happiness: 5, relationship: 3 });
              sayLog("손때 묻은 장비와 요령을 젊은 후배에게 기꺼이 물려줌");
            },
          },
          {
            title: "추억이 담긴 물건이라 곁에 두고 요령만 가르친다",
            desc: "지식 +2 · 행복 +3",
            run: () => {
              applyStats(x, { knowledge: 2, happiness: 3 });
              sayLog("장비는 간직하되 실전 요령을 아낌없이 알려 줌");
            },
          },
        ],
      }),
    },

    {
      id: "family_dinner",
      cool: 6,
      minAge: 58,
      when: (x) =>
        onLand(x) &&
        !!pickNpc(x, (n) => ["배우자", "연인", "자녀", "아들", "딸", "부모", "형제", "자매"].includes(n.role)),
      build: (x) => {
        const fam = pickNpc(x, (n) =>
          ["배우자", "연인", "자녀", "아들", "딸", "부모", "형제", "자매"].includes(n.role)
        );
        const who = fam ? fam.name : "가족";
        return {
          title: "가족과 함께하는 따뜻한 저녁",
          body:
            `오랜만에 ${who}${wa(who)} 한 식탁에 마주 앉아 따뜻한 저녁을 먹습니다. ` +
            "거창한 모험보다 이렇게 소소한 저녁 시간이 나이가 들수록 더 값지게 느껴집니다.",
          choices: [
            {
              title: "맛있는 특선 요리를 대접하며 오래 이야기를 나눈다",
              desc: "3만 베리 · 행복 +7 · 관계 +4 · 친밀도 상승",
              req: { money: 30000 },
              run: () => {
                applyStats(x, { money: -30000, happiness: 7, relationship: 4, health: 2 });
                if (fam) fam.rel = cap(num(fam.rel) + 8);
                sayLog(`${who}${wa(who)} 따뜻한 저녁 식사를 함께하며 행복한 시간을 보냄`);
              },
            },
            {
              title: "소박한 집밥을 나누며 서로의 건강을 챙긴다",
              desc: "행복 +5 · 건강 +3 · 친밀도 상승",
              run: () => {
                applyStats(x, { happiness: 5, health: 3, relationship: 2 });
                if (fam) fam.rel = cap(num(fam.rel) + 5);
                sayLog(`${who}${wa(who)} 소박한 식사를 나누며 마음을 채움`);
              },
            },
          ],
        };
      },
    },

    {
      id: "junior_salute",
      cool: 7,
      minAge: 60,
      when: (x) => onLand(x) && formerGroup(x) !== "민간인",
      build: (x) => {
        const grp = formerGroup(x);
        const label = grp === "해적" ? "후배 해적들" : grp === "해군" ? "후배 해군들" : "후배 혁명군 대원들";
        return {
          title: "같은 길을 걷는 후배들의 경의",
          body:
            `항구에서 우연히 마주친 ${label}이 당신을 알아보고 발걸음을 멈춥니다. ` +
            "그동안 걸어온 발자취를 여전히 기억하는 이들이 있다는 사실에 가슴이 뜨거워집니다.",
          choices: [
            {
              title: "격려의 말과 함께 시원하게 술 한잔 사 준다",
              desc: "4만 베리 · 명성 +3 · 행복 +5",
              req: { money: 40000 },
              run: () => {
                applyStats(x, { money: -40000, reputation: 3, happiness: 5, relationship: 2 });
                sayLog(`${label}을 격려하며 기분 좋게 한잔 사 줌`);
              },
            },
            {
              title: "몸조심하라며 따뜻한 악수를 건넨다",
              desc: "행복 +4 · 명성 +2",
              run: () => {
                applyStats(x, { happiness: 4, reputation: 2 });
                sayLog(`${label}과 따뜻한 인사를 나누며 앞날을 응원함`);
              },
            },
          ],
        };
      },
    },

    {
      id: "season_market",
      cool: 6,
      minAge: 56,
      when: (x) => onLand(x),
      build: (x) => ({
        title: "항구 계절 장터 나들이",
        body:
          "계절이 바뀌며 항구 광장에 활기찬 장터가 열렸습니다. " +
          "약초 상인과 특산물 가게 사이를 천천히 거닐다 보니 구경거리가 꽤 많습니다.",
        choices: [
          {
            title: "귀한 보양 약재와 제철 음식을 사 간다",
            desc: "5만 베리 · 건강 +8 · 행복 +3",
            req: { money: 50000 },
            run: () => {
              applyStats(x, { money: -50000, health: 8, happiness: 3 });
              sayLog("계절 장터에서 귀한 보양 약재를 구해 기력을 보충함");
            },
          },
          {
            title: "상인들과 흥정하고 구경하며 기분 전환을 한다",
            desc: "행복 +4 · 관계 +2",
            run: () => {
              applyStats(x, { happiness: 4, relationship: 2 });
              sayLog("활기찬 항구 장터를 구경하며 즐거운 오후를 보냄");
            },
          },
        ],
      }),
    },

    {
      id: "longevity_secret",
      once: true,
      minAge: 70,
      when: (x) => onLand(x),
      build: (x) => ({
        title: "칠순을 넘긴 원로의 한마디",
        body:
          "어느덧 일흔을 넘겨 백발이 성성한 나이가 되었습니다. " +
          "험한 바다와 세월을 모두 견뎌 낸 당신에게 마을 사람들이 장수와 인생의 비결을 한마디 남겨 달라고 청합니다.",
        choices: [
          {
            title: '"후회 없이 부딪친 기억이 사람을 살게 한다"',
            desc: "업적 획득 · 명성 +5 · 행복 +6 · 건강 +4",
            run: () => {
              applyStats(x, { reputation: 5, happiness: 6, health: 4 });
              award("백발의 원로");
              sayLog("칠순을 넘겨 원로로서 후대에 남길 한마디를 전함");
              sayChron("칠순을 넘어 백발의 원로로 존경받음");
            },
          },
          {
            title: '"결국 곁에 남은 사람들과 웃는 게 제일이다"',
            desc: "업적 획득 · 관계 +5 · 행복 +7 · 건강 +4",
            run: () => {
              applyStats(x, { relationship: 5, happiness: 7, health: 4 });
              award("백발의 원로");
              sayLog("인연의 소중함을 전하며 백발의 원로로 존경받음");
              sayChron("칠순을 넘어 백발의 원로로 존경받음");
            },
          },
        ],
      }),
    },
  ];

  const BY = Object.fromEntries(EV.map((e) => [e.id, e]));

  function ok(e, x = P()) {
    if (!e || !eligible(x)) return false;
    const s = state(x);
    if (e.minAge && x.age < e.minAge) return false;
    if (e.maxAge && x.age > e.maxAge) return false;
    if (e.once && s.done[e.id] != null) return false;
    if (e.cool && s.cool[e.id] != null && x.age - s.cool[e.id] < e.cool) return false;
    if (e.when && !e.when(x, s)) return false;
    return true;
  }

  function makeScene(e, x = P()) {
    const s = state(x);
    const built = e.build(x, s);
    return {
      key: "eld_ev_" + e.id,
      essential: !!e.priority,
      title: built.title,
      body: built.body,
      tags: ["노년기"],
      choices: built.choices.map((c) => ({
        title: c.title,
        desc: c.desc,
        ...(c.req ? { req: c.req } : {}),
        run: () => {
          const cur = P();
          if (!cur) return;
          const st = state(cur);
          c.run();
          st.last = cur.age;
          if (e.once) st.done[e.id] = cur.age;
          if (e.cool) st.cool[e.id] = cur.age;
        },
      })),
    };
  }

  function weightOf(e, style) {
    if (!style) return 1;
    if (style === "active" && ["rookie_challenge", "last_spark", "old_rival", "living_legend"].includes(e.id))
      return 2.2;
    if (style === "mentor" && ["rookie_visit", "village_elder", "tavern_storyteller", "pass_gear", "junior_salute"].includes(e.id))
      return 2.2;
    if (style === "peace" && ["hot_spring", "harbor_fishing", "morning_walk", "family_dinner", "season_market", "old_logbook"].includes(e.id))
      return 2.2;
    return 1;
  }

  function offer(x = P()) {
    if (!eligible(x)) return null;
    const s = state(x);
    const list = EV.filter((e) => ok(e, x));
    if (!list.length) return null;

    // 55세 전환기 이벤트는 최우선 1회 보장
    const prio = list.find((e) => e.priority);
    if (prio) return makeScene(prio, x);

    // 발생 주기: 60세 이상 또는 은퇴자는 1년 간격 가능, 55~59세 현역은 2년 간격
    const gap = x.age >= 60 || isRetired(x) ? 1 : 2;
    if (x.age - num(s.last) < gap) return null;

    // 발생 확률: 은퇴자 78%, 60세+ 68%, 55~59세 52%
    const rate = isRetired(x) ? 0.78 : x.age >= 60 ? 0.68 : 0.52;
    const roll = typeof chance === "function" ? chance(rate) : Math.random() < rate;
    if (!roll) return null;

    // 여생 방향(style)에 맞춰 가중 랜덤 선택
    const weights = list.map((e) => weightOf(e, s.style));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let picked = list[0];
    for (let i = 0; i < list.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        picked = list[i];
        break;
      }
    }
    return makeScene(picked, x);
  }

  function restore(key) {
    const id = String(key || "").replace(/^eld_ev_/, "");
    const e = BY[id];
    return e && ok(e, P()) ? makeScene(e, P()) : null;
  }

  if (typeof buildExtraScenes === "function") {
    const old = buildExtraScenes;
    buildExtraScenes = function () {
      const r = old.apply(this, arguments);
      try {
        const sc = offer();
        if (sc && Array.isArray(scenes) && !scenes.some((q) => q?.key === sc.key)) {
          scenes.push(sc);
        }
      } catch (err) {
        console.warn("Elder events", err);
      }
      return r;
    };
  }

  const api = { EV, BY, eligible, ok, offer, restore, state };
  root.ElderEvents = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
