/* node tools/test-fast-sail.cjs [사진 폴더] — 올해의 초점 "빠른 항해" */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: process.argv[2] ? 2 : 1 }), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.join(__dirname, "../index.html"));
    await page.waitForFunction(() => window.IslandRoutes && window.WorldMap);
    const r = await page.evaluate(() => {
      window.confirm = () => true; window.alert = () => {}; console.warn = () => {};
      const F = "빠른 항해", out = {};
      const setup = (o = {}) => {
        localStorage.clear(); begin(); setAutoPlay(false);
        Object.assign(p, { age: 30, health: 90, fruit: null, race: "인간", status: "민간인", job: "상인", money: 5e6, combat: 40 }, o);
        p.place = places.find((d) => d.name === "로그타운"); p.sea = p.place.sea; normalize();
      };
      const has = (o) => { setup(o); return F in focusOptions(); };
      out.open = [has(), has({ status: "해적", job: "해적", crew: "시험 해적단" }), has({ status: "혁명군", job: "혁명군" })];
      out.shut = [has({ status: "해군", job: "해군" }), has({ status: "천룡인", job: "천룡인" }), has({ job: "노예" }), has({ age: 10 })];
      setup(); p.flags.impelDown = { age: 30 }; out.shut.push(F in focusOptions());
      setup(); const sail = skv("항해술"); setFocus(F); focusOptions()[F].effect(); out.skill = skv("항해술") - sail; out.kept = p.focus;
      // 20해를 살며 섬을 옮길 기회가 실제 목록에 든 해를 센다(남기를 고른 것으로 친다)
      const live = (focus, ship) => {
        let years = 0, offer = 0, plan = 0, any = 0, bad = 0;
        for (let i = 0; i < 25; i++) {
          setup(ship ? { status: "해적", job: "해적", crew: "시험 해적단", vessel: makeVessel("캐러벨", "새벽호") } : {});
          for (let a = 31; a <= 50; a++) {
            p.age = a; p.health = 90; p.focus = focus; buildResumableYear();
            const k = scenes.filter(Boolean).map((s) => s.key), o = k.includes("island_move_offer"), v = k.includes("voyage");
            if (k.filter((x) => x === "island_move_offer").length > 1 || k.filter((x) => x === "voyage").length > 1) bad++;
            if (o) p.flags.islandOfferAge = a;
            if (v) { p.flags.lastVoyagePlan = a; p.seenScenes.voyage = a; }
            years++; offer += o; plan += v; any += o || v;
          }
        }
        return { offer: +(offer / years).toFixed(2), plan: +(plan / years).toFixed(2), any: +(any / years).toFixed(2), bad };
      };
      out.land = [live("취미·여가", false), live(F, false)]; out.ship = [live("취미·여가", true), live(F, true)];
      // 저장했다 다시 열어도 같은 해가 이어진다
      out.lost = 0;
      for (let i = 0; i < 40; i++) {
        setup({ status: "해적", job: "해적", crew: "시험 해적단", vessel: makeVessel("캐러벨", "새벽호") });
        p.focus = F; p.age++; buildResumableYear(); showScene(); saveGame(false); loadGame();
        if (/복구/.test(document.getElementById("eventTitle").textContent) || p.focus !== F) out.lost++;
      }
      setup(); setFocus(F); return out;
    });
    assert.deepEqual(r.open, [true, true, true]); assert(r.shut.every((x) => !x), "못 떠나는 처지 " + r.shut);
    assert(r.skill >= 1 && r.kept === "빠른 항해");
    for (const [slow, fast] of [r.land, r.ship]) assert(fast.any > slow.any * 1.4 && fast.any >= 0.6 && !fast.bad, JSON.stringify([slow, fast]));
    assert(r.ship[1].plan > r.ship[0].plan * 1.5, JSON.stringify(r.ship));
    assert.equal(r.lost, 0); assert.deepEqual(errors, []);
    if (process.argv[2]) { const h = page.locator("#focusChoices"); await h.scrollIntoViewIfNeeded(); await page.screenshot({ path: process.argv[2] + "/focus-360.png" }); }
    console.log("PASS 빠른 항해", JSON.stringify(r));
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
