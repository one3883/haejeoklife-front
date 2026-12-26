/* node tools/test-dream-pace.cjs — 꿈의 사건 사이 간격 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.join(__dirname, "../index.html"));
    await page.waitForFunction(() => window.SideDream && window.VisitHistory);
    const r = await page.evaluate(() => {
      window.confirm = () => true; window.alert = () => {}; console.warn = () => {};
      const out = {}, fight = battle; let win = true; battle = () => win;
      const setup = (id, o = {}) => {
        localStorage.clear(); begin(); setAutoPlay(false);
        for (const k of ["pendingDeath", "deathCause", "impelDown"]) delete p.flags[k];
        Object.assign(p, { age: 40, race: "인간", fruit: null, status: "해적", job: "해적", crew: "시험 해적단", rankTitle: "선장", money: 5e8, combat: 100, health: 95, vessel: makeVessel("캐러벨", "새벽호"), dream: { id, since: 30, status: "진행" } }, o);
        p.place = places.find((d) => d.name === "로그타운"); p.sea = p.place.sea; normalize(); p.rankLevel = careerLadders["해적"].indexOf("선장"); p.rankTitle = "선장"; sk("검술", 95);
      };
      const range = (n, fn) => { const s = new Set(); for (let i = 0; i < n; i++) s.add(fn()); return [...s].sort((a, b) => a - b); };
      const king = (stage, pick, w) => { p.flags.pirateKingSagaStage = stage; win = w; const s = pirateKingSagaScene(); s.choices.find((c) => pick.test(c.title)).run(); return p.flags.pirateKingSagaNextAge - p.age; };
      setup("pirate_king");
      out.win = [2, 3, 5].map((s) => range(60, () => king(s, /정면/, true))); out.lose = range(60, () => king(2, /정면/, false)); out.back = range(60, () => king(2, /후퇴/, true));
      // 예전에 잡힌 6년 대기는 4년으로 줄고, 난수 없이 처리된다
      p.flags.pirateKingSagaStage = 3; p.flags.pirateKingSagaStartAge = 32; p.flags.pirateKingSagaNextAge = p.age + 6; buildYearScenes(); out.cap = p.flags.pirateKingSagaNextAge - p.age;
      p.flags.pirateKingSagaNextAge = p.age + 1; buildYearScenes(); out.near = p.flags.pirateKingSagaNextAge - p.age;
      // 확률: 지금 / 옛 저장 복구
      setup("swordsman"); p.abilities = ["만물의 호흡", "명도•슈스이"]; p.haki = ["무장색"]; p.hakiLv = { 무장색: 90 }; p.flags.swordRivalWins = { steel: true, wandering: true, master: true };
      p.flags.goalTrials = { swordsman: { resolved: true, readyAge: 39 } };
      const rate = (tune, fn) => { yearTune = tune; let n = 0; for (let i = 0; i < 1500; i++) if (fn()) n++; yearTune = YEAR_TUNE; return n / 1500; };
      out.duel = [YEAR_TUNE, 5, 4].map((t) => rate(t, () => dreamScene()?.key === "dream_duel"));
      win = false; out.duelLose = range(60, () => { p.flags.swordDuelNext = 0; let s; while ((s = dreamScene())?.key !== "dream_duel"); s.choices[0].run(); return p.flags.swordDuelNext - p.age; });
      setup("navy_hero", { status: "해군", job: "해군" }); out.navy = [bigOpGap()]; p.dream.id = "happy"; out.navy.push(bigOpGap()); p.dream.id = "navy_hero"; yearTune = 4; out.navy.push(bigOpGap()); yearTune = YEAR_TUNE;
      setup("overthrow", { age: 60, status: "혁명군", job: "혁명군" }); p.canonSeen = {}; for (const e of CANON_EVENTS) p.canonSeen[e.id] = 40; p.flags.canonTimelineVersion = 1;
      out.imu = [YEAR_TUNE, 5, 4].map((t) => rate(t, () => { delete p.flags.imuLastOffer; return !!imuScene(); }));
      battle = fight; return out;
    });
    console.log(JSON.stringify(r));
    for (const w of r.win) assert.deepEqual(w, [2, 3, 4]);
    assert.deepEqual(r.lose, [3, 4]); assert.deepEqual(r.back, [2, 3]); assert.equal(r.cap, 4); assert.equal(r.near, 1);
    const near = (v, t) => assert(Math.abs(v - t) < 0.06, v + " / " + t);
    [0.45, 0.6, 0.35].forEach((t, i) => near(r.duel[i], t)); [0.45, 0.6, 0.3].forEach((t, i) => near(r.imu[i], t));
    assert.deepEqual(r.duelLose, [4, 5, 6]); assert.deepEqual(r.navy, [3, 4, 4]); assert.deepEqual(errors, []);
    console.log("PASS 꿈의 간격");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
