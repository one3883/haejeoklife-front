/* node tools/test-resume-stale-scene.cjs — 올해 앞 사건 때문에 나올 수 없게 된 사건이 있어도 나머지 사건은 복구된다 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.resolve(process.argv[2] || path.join(__dirname, ".."), "index.html"));
    await page.waitForFunction(() => window.SideDream && window.CipherPol);
    const r = await page.evaluate(() => {
      window.confirm = () => true; window.alert = () => {}; console.warn = () => {};
      const text = () => document.getElementById("eventTitle").textContent, keys = () => scenes.slice(sceneIndex).filter(Boolean).map((s) => String(sceneKey(s)));
      const out = { witness: 0, bad: [], total: 0 };
      for (let i = 0; i < 400 && out.witness < 25; i++) {
        localStorage.clear(); begin(); setAutoPlay(false);
        for (const k of ["pendingDeath", "deathCause", "impelDown"]) delete p.flags[k];
        Object.assign(p, { age: 40, race: "인간", fruit: "어둠어둠 열매", status: "민간인", job: "상인", money: 5e8, combat: 100, health: 95 });
        p.place = places.find((d) => d.name === "로그타운"); p.sea = p.place.sea; normalize();
        // 강제 결성으로 신분이 바뀌던 해(YEAR_TUNE 15 이전 저장)를 재현한다. 지금은 dark-captain.js의 선택 루트가 대신한다.
        yearTune = 15; buildResumableYear(); yearTune = YEAR_TUNE; lifeYearReplay.tune = 15; showScene(); saveGame(false);
        const before = keys(), title = text(), money = p.money, stage = p.flags.darkdarkSagaStage;
        out.total++; if (!before.includes("cp_witness")) continue;
        out.witness++; loadGame();
        const after = keys(), want = before.filter((k) => k !== "cp_witness");
        const lost = want.filter((k) => !after.includes(k));
        // 다시 저장하고 또 열어도 같은 자리여야 하고, 효과가 두 번 들어가면 안 된다
        saveGame(false); loadGame();
        if (text() !== title || lost.length || after.includes("cp_witness") || p.money !== money || p.flags.darkdarkSagaStage !== stage || keys().join() !== after.join()) out.bad.push([title, text(), lost]);
      }
      return out;
    });
    console.log(JSON.stringify({ ...r, bad: r.bad.slice(0, 5), 실패: r.bad.length }));
    assert(r.witness >= 5, "비밀 요원 사건이 함께 잡힌 해가 너무 적음"); assert.equal(r.bad.length, 0); assert.deepEqual(errors, []);
    console.log("PASS 나올 수 없게 된 사건만 건너뛰고 복구");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
