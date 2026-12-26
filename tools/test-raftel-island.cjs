/* node tools/test-raftel-island.cjs — 라프텔 특수 섬 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage({ viewport: { width: 390, height: 844 } }), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.join(__dirname, "../index.html"));
    await page.waitForFunction(() => window.SideDream && window.IslandRoutes);
    const r = await page.evaluate(() => {
      window.confirm = () => true; window.alert = () => {}; console.warn = () => {};
      const fight = battle; battle = () => true;
      const key = (s) => String(sceneKey(s)), keys = () => scenes.filter(Boolean).map(key), title = () => document.getElementById("eventTitle").textContent;
      const setup = (stage) => {
        localStorage.clear(); begin(); setAutoPlay(false);
        for (const k of ["pendingDeath", "deathCause", "impelDown"]) delete p.flags[k];
        Object.assign(p, { age: 45, race: "인간", fruit: null, status: "해적", job: "해적", crew: "시험 해적단", money: 5e8, combat: 100, health: 95, vessel: makeVessel("캐러벨", "새벽호"), dream: { id: "pirate_king", since: 30, status: stage === 10 ? "달성" : "진행" } });
        p.place = RAFTEL; p.sea = "신세계"; normalize(); p.rankLevel = careerLadders["해적"].indexOf("선장"); p.rankTitle = "선장";
        Object.assign(p.flags, { laughTaleReached: true, pirateKingSagaStage: stage, pirateKingSagaStartAge: 34, pirateKingSagaNextAge: 99, sideDreamAsked: true });
        if (stage === 10) p.flags.pirateKingAchieved = p.flags.pirateKingEndingShown = p.flags.raftel = true;
      };
      const out = { bad: [], held: [], king: [], ids: new Set(), restore: [], stats: [] };
      const odd = /^(voyage|island_|ship_|job_recruit|job_raid|job_crewwar|fam_meet|npc_stranger|martial_|corrupt_|sea_nw|fight_|cp_witness)|^항구에서/;
      for (const stage of [7, 10]) for (let i = 0; i < 40; i++) {
        setup(stage); buildYearScenes(); const k = keys();
        out.bad.push(...k.filter((x) => odd.test(x)));
        const own = k.filter((x) => /^special_raftel_(king_)?(visit|\d)$/.test(x)); own.forEach((x) => out.ids.add(x));
        (stage === 7 ? out.held : out.king).push([own.length, k.includes("special_raftel_leave")]);
      }
      // 풍경은 한 번 고르면 4년 동안 다시 나오지 않는다
      setup(7); buildYearScenes(); scenes.find((s) => key(s) === "special_raftel_visit").choices[0].run();
      p.age++; buildYearScenes(); out.again = keys().includes("special_raftel_visit"); p.age += 3; buildYearScenes(); out.after = keys().includes("special_raftel_visit");
      // 떠나기
      setup(10); buildYearScenes(); let leave = scenes.find((s) => key(s) === "special_raftel_leave");
      out.ports = leave.choices.map((c) => c.title); leave.choices[0].run(); out.left = p.place.name;
      // 다른 선장의 배를 탄 선원은 혼자 떠나지 않는다
      setup(10); const real = window.CompanionDream; window.CompanionDream = new Proxy({}, { get: (_, k) => (k === "member" ? () => true : real[k]) }); const lv = SpecialIslands.restore({ key: "special_raftel_leave", specialPlace: "라프텔", choices: [] }); out.member = !!lv; window.CompanionDream = real; out.alone = !!SpecialIslands.restore({ key: "special_raftel_leave", specialPlace: "라프텔", choices: [] });
      // 저장·복구: 지금 해와, 이 규칙이 없던 때 저장한 해
      for (const stage of [7, 10]) for (let i = 0; i < 12; i++) {
        setup(stage); buildResumableYear(); showScene(); saveGame(false); const t = title(), k = keys().slice(sceneIndex).join(); loadGame();
        out.restore.push(title() === t && keys().slice(sceneIndex).join() === k);
      }
      yearTune = 6; setup(10); buildYearScenes(); out.old = keys().filter((x) => /special_raftel/.test(x)); yearTune = YEAR_TUNE;
      // 여정: 출항 → 루피 → 이무 → 해적왕까지 섬에 남아 있고, 이듬해 특수 섬 사건이 나온다
      setup(6); p.place = places.find((d) => d.name === "꽃의 도읍"); p.flags.laughTaleReached = false; p.flags.pirateKingRoadPoneglyphs = ["조우", "빅맘", "카이도", "샹크스"];
      for (const sea of ["이스트 블루", "웨스트 블루", "노스 블루", "사우스 블루", "그랜드 라인 전반부", "신세계"]) VisitHistory.record(p, places.find((d) => d.sea === sea));
      const route = pirateKingSagaScene(); out.route = route?.key;
      if (route) { scenes = [route]; sceneIndex = 0; route.choices[0].run(); out.trip = keys(); out.at = p.place.name;
        for (let i = 1; i < 12 && !p.flags.pirateKingAchieved; i++) { const s = scenes[i]; if (!s) break; sceneIndex = i; s.effect?.(); s.choices?.[0].run(); }
        out.won = !!p.flags.pirateKingAchieved; p.flags.pirateKingEndingShown = true; p.age++; for (const k of ["pendingDeath", "deathCause"]) delete p.flags[k]; p.health = 90; buildYearScenes(); out.next = keys(); }
      battle = fight; out.ids = [...out.ids].sort(); return out;
    });
    console.log(JSON.stringify({ ids: r.ids, ports: r.ports, left: r.left, trip: r.trip, won: r.won, next: r.next, bad: r.bad.slice(0, 5) }));
    assert.deepEqual(r.bad, []); assert.equal(r.ids.length, 9);
    for (const [n, leave] of r.held) assert(n >= 2 && n <= 3 && !leave);
    for (const [n, leave] of r.king) assert(n >= 2 && n <= 3 && leave);
    assert.equal(r.again, false); assert.equal(r.after, true); assert.equal(r.ports.length, 4); assert.equal(r.left, "엘바프 항구"); assert.equal(r.member, false); assert.equal(r.alone, true);
    assert(r.restore.every(Boolean), "복구 실패 " + r.restore.filter((x) => !x).length); assert.deepEqual(r.old, []);
    assert.equal(r.route, "pirate_king_raftel_route"); assert.equal(r.at, "라프텔"); assert(r.won); assert(r.next.includes("special_raftel_king_visit") && r.next.includes("special_raftel_leave"));
    assert.deepEqual(errors, []);
    console.log("PASS 라프텔 특수 섬");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
