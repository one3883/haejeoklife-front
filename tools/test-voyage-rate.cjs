/* node tools/test-voyage-rate.cjs — 항해 계획 빈도와, 빈도를 바꾸기 전 저장의 복구 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage();
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.join(__dirname, "../index.html"));
    await page.waitForFunction(() => window.IslandRoutes && window.WorldMap);
    const r = await page.evaluate(() => {
      window.confirm = () => true; window.alert = () => {}; console.warn = () => {};
      const setup = (age) => {
        localStorage.clear(); begin(); setAutoPlay(false);
        Object.assign(p, { age, health: 90, fruit: null, race: "인간", status: "해적", job: "해적", crew: "새벽 해적단", combat: 50, money: 1e6, vessel: makeVessel("캐러벨", "새벽호") });
        p.place = places.find((d) => d.name === "로그타운"); p.sea = p.place.sea; normalize();
      };
      const rate = (tune, gap) => {
        yearTune = tune; let n = 0;
        for (let i = 0; i < 2000; i++) { p.flags.lastVoyagePlan = p.age - gap; if (voyageScene()) n++; }
        yearTune = YEAR_TUNE; return n / 2000;
      };
      setup(30);
      const out = { tune: YEAR_TUNE, now: rate(YEAR_TUNE, 4), soon: rate(YEAR_TUNE, 3), old: rate(1, 5), oldSoon: rate(1, 4), kept: 0, lost: 0, plain: 0, tunes: [] };
      // 예전 확률로 만든 저장(버전 표시 없음)을 지금 코드로 연다
      const mk = LIFE_KEY_FOR_TEST();
      for (let i = 0; i < 80; i++) {
        setup(24 + (i % 20)); p.age++;
        yearTune = 1; buildResumableYear(); yearTune = YEAR_TUNE; showScene(); saveGame(false);
        const key = mk(), d = JSON.parse(localStorage[key]);
        if (!d.yearResume) continue;
        out.tunes.push(d.yearResume.tune); delete d.yearResume.tune;
        const text = JSON.stringify(d), failed = () => /복구/.test(document.getElementById("eventTitle").textContent);
        localStorage[key] = text; loadGame();
        failed() ? out.lost++ : out.kept++;
        saveGame(false); if (!failed()) { const again = JSON.parse(localStorage[key]).yearResume; if (again && again.tune !== 1) out.tunes.push("다시 저장 " + again.tune); }
        d.yearResume.tune = 2; localStorage[key] = JSON.stringify(d); loadGame(); if (failed()) out.plain++;
      }
      return out;
      function LIFE_KEY_FOR_TEST() { return () => Object.keys(localStorage).find((k) => localStorage[k].includes('"yearResume"')); }
    });
    assert(r.now > 0.31 && r.now < 0.39, "지금 빈도 " + r.now);
    assert.equal(r.soon, 0); assert.equal(r.oldSoon, 0);
    assert(r.old > 0.21 && r.old < 0.29, "예전 빈도 " + r.old);
    assert(r.tunes.length >= 60 && r.tunes.every((t) => t === r.tune), "새 저장에는 지금 버전, 옛 저장은 다시 저장해도 1");
    assert(r.kept + r.lost >= 60 && r.lost <= r.plain && r.lost / (r.kept + r.lost) < 0.12, JSON.stringify(r));
    console.log(`PASS 항해 계획 ${(r.now * 100).toFixed(0)}% (예전 ${(r.old * 100).toFixed(0)}%) · 옛 저장 ${r.kept}/${r.kept + r.lost} 복구 (대비가 없으면 ${r.plain}번 실패)`);
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
