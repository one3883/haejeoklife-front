/* node tools/test-haki-training.cjs — 패기 수련 사건의 확률과 숙련도 상승 폭 */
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
      localStorage.clear(); begin(); setAutoPlay(false);
      const setup = (gap) => {
        for (const k of ["pendingDeath", "deathCause", "impelDown"]) delete p.flags[k];
        Object.assign(p, { age: 30, race: "인간", fruit: null, status: "민간인", job: "어부", combat: 60, health: 90, abilities: ["무장색 패기"], haki: ["무장색"], hakiLv: { 무장색: 20 } });
        p.place = places.find((d) => d.name === "로그타운"); p.sea = p.place.sea;
        p.flags.lastHakiTrainingAge = 30 - gap;
      };
      // 해를 만드는 동안 hakiScene이 불렸는지만 센다
      const real = hakiScene; let called = 0; hakiScene = () => { called++; return null; };
      const rate = (gap, tune, n) => { called = 0; for (let i = 0; i < n; i++) { setup(gap); yearTune = tune; buildYearScenes(); } yearTune = YEAR_TUNE; return called / n; };
      const out = { now: rate(2, YEAR_TUNE, 1200), old: rate(2, 9, 1200), early: rate(1, YEAR_TUNE, 60), late: rate(5, YEAR_TUNE, 60) };
      hakiScene = real;
      const gain = (re) => { const s = new Set(); for (let i = 0; i < 400; i++) { setup(3); hakiScene().choices.find((c) => re.test(c.title)).run(); s.add(p.hakiLv.무장색 - 20); } return [...s].sort((a, b) => a - b); };
      out.steady = gain(/꾸준히/); out.fight = gain(/몸을 던진다/); out.rest = gain(/추스른다/);
      return out;
    });
    console.log(JSON.stringify(r));
    assert(Math.abs(r.now - 0.45) < 0.06); assert(Math.abs(r.old - 0.55) < 0.06);
    assert.equal(r.early, 0); assert.equal(r.late, 1);
    assert.deepEqual(r.steady, [5, 6, 7, 8, 9]); assert.deepEqual(r.fight, [9, 10, 11, 12, 13, 14]); assert.deepEqual(r.rest, [0]);
    assert.deepEqual(errors, []);
    console.log("PASS 패기 수련");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
