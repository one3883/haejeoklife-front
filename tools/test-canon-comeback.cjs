/* node tools/test-canon-comeback.cjs [사진 폴더] — 원작 사건으로 무너진 세력의 재기 소식 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: process.argv[2] ? 2 : 1 }), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.join(__dirname, "../index.html"));
    await page.waitForFunction(() => window.CanonComeback && window.CanonLife && window.CharlotteFamily);
    const r = await page.evaluate(() => {
      window.confirm = () => true; window.alert = () => {}; console.warn = () => {};
      const C = CanonComeback, out = {}, isBack = (s) => s && /^comeback_/.test(s.key);
      const setup = (age, news, o = {}) => {
        localStorage.clear(); begin(); setAutoPlay(false);
        Object.assign(p, { age, health: 90, fruit: null, race: "인간", status: "해적", job: "해적", combat: 60, family: "평범한 가정" }, o);
        p.place = places.find((d) => d.sea === "신세계"); p.sea = "신세계"; normalize();
        p.canonSeen = {}; for (const e of CANON_EVENTS) { p.canonSeen[e.id] = age; if (e.id === news) break; }
        p.flags.canonTimelineVersion = 1; for (const k of ["canonComeback", "pendingDeath", "deathCause", "impelDown"]) delete p.flags[k];
      };
      const on = (g) => CANON_FOES.some((x) => x.g === g && canonFoeActive(x));
      const groups = C.LIST.flatMap((c) => c.groups), state = () => Object.fromEntries(groups.map((g) => [g, on(g)]));
      const hunters = () => { p.job = "현상금 사냥꾼"; const out = []; for (const sea of ["이스트 블루", "그랜드 라인 전반부", "신세계"]) { p.sea = sea; out.push(...hunterRoster(p).map((t) => t.name)); } return out; };
      const label = (g) => { const x = CANON_FOES.find((q) => q.g === g); return CanonSD.combatName ? !!CanonSD.encounterId(g + "의 " + x.n) : true; };
      out.labels = groups.filter((g) => !label(g));
      // 목록의 세력 이름과 소식 이름이 모두 실제로 있다
      out.unknown = C.LIST.filter((c) => !CANON_EVENTS.some((e) => e.id === c.news) || c.groups.some((g) => !CANON_FOES.some((x) => x.g === g))).map((c) => c.id);
      // 와노쿠니 소식 직후: 모두 쉬고, 해마다 하나씩 소식이 나온 뒤에만 돌아온다
      setup(30, "egghead"); out.before = state(); out.huntBefore = hunters(); p.job = "해적"; p.sea = "신세계";
      out.order = []; out.wrong = [];
      for (let a = 31; a <= 42; a++) {
        p.age = a; p.health = 90; buildResumableYear();
        const list = scenes.filter(isBack); if (list.length > 1) out.wrong.push("두 개 " + a);
        const s = list[0]; if (!s) continue;
        const c = C.LIST.find((x) => "comeback_" + x.id === s.key);
        if (c.groups.some(on)) out.wrong.push("소식 전 " + c.id);
        if (a - 30 < c.wait) out.wrong.push("이름 " + c.id);
        if (!fitScene(s)) out.wrong.push("막힘 " + c.id);
        s.effect(); if (!c.groups.every(on)) out.wrong.push("소식 뒤 " + c.id);
        out.order.push(c.id);
      }
      out.after = state(); out.huntAfter = hunters(); p.job = "해적"; p.sea = "신세계";
      out.gap = isCanonNewsScene({ key: "comeback_beasts", title: "세계의 소식 — x", choices: null });
      // 자손: 태어나기 전 소식은 다시 나오지 않는다
      out.inherit = [C.inherit(p, 32), C.inherit(p, 99)].map((x) => Object.keys(x).length);
      // 이야기 모드·감옥·미래에서는 나오지 않는다. 내가 그 세력이면 쉬지도 않는다
      const none = (fn) => { setup(30, "egghead"); p.age = 40; fn(); return C.scene(); };
      out.none = [none(() => (p.flags.storyFinale = { completed: true })), none(() => (p.flags.impelDown = { age: 40 })), none(() => (p.flags.tokiFuture = {})), none(() => (p.health = 0))].map((x) => x === null);
      setup(30, "wano"); p.family = "샬롯 패밀리"; out.mine = C.active(p, { g: "빅맘 해적단" });
      setup(30, "return"); out.early = [on("백수 해적단"), on("빅맘 해적단"), on("돈키호테 패밀리")];
      // 옛 저장의 올해를 복구할 때는 예전 규칙
      setup(30, "wano"); p.age = 40; yearTune = 3; out.old = [C.scene(), on("빅맘 해적단")]; yearTune = YEAR_TUNE;
      // 저장했다 열어도 소식이 이어진다
      out.lost = 0; out.saved = 0;
      for (let i = 0; i < 40; i++) {
        setup(30, "egghead"); p.age = 36; buildResumableYear(); const had = scenes.some(isBack);
        showScene(); saveGame(false); loadGame(); out.saved += had;
        if (/복구/.test(document.getElementById("eventTitle").textContent) || had && !scenes.some(isBack)) out.lost++;
      }
      setup(30, "wano"); p.age = 33; p.flags.canonComeback = { krieg: 31, arlong: 31, baroque: 31, whitebeard: 31, cp9: 31, donquixote: 31, bigmom: 32 };
      scenes = [C.scene()]; sceneIndex = 0; showScene(); out.shown = document.getElementById("eventTitle").textContent; out.marked = p.flags.canonComeback.beasts;
      return out;
    });
    console.log(JSON.stringify(r));
    assert.deepEqual(r.unknown, []); assert.deepEqual(r.labels, []); assert.deepEqual(r.wrong, []);
    assert(Object.values(r.before).every((x) => !x), "소식 전 " + JSON.stringify(r.before));
    assert(Object.values(r.after).every(Boolean), "소식 뒤 " + JSON.stringify(r.after));
    assert.equal(r.order.length, 8); assert.equal(new Set(r.order).size, 8);
    for (const n of ["잭", "킹", "퀸", "샬롯 카타쿠리", "마르코", "울티", "아론"]) assert(!r.huntBefore.includes(n) && r.huntAfter.includes(n), "사냥 대상 " + n);
    assert(!r.huntAfter.includes("카이도") && !r.huntAfter.includes("빅맘") && !r.huntAfter.includes("흰수염"));
    assert.equal(r.gap, false); assert.equal(r.inherit[1], 8); assert(r.inherit[0] < 8);
    assert(r.none.every(Boolean)); assert.equal(r.mine, null); assert.deepEqual(r.early, [true, true, true]); assert.deepEqual(r.old, [null, true]);
    assert.equal(r.saved, 40); assert.equal(r.lost, 0); assert.match(r.shown, /백수 해적단의 재기/); assert.equal(r.marked, 33);
    assert.deepEqual(errors, []);
    if (process.argv[2]) { await page.locator("#eventTitle").evaluate((e) => e.scrollIntoView({ block: "center" })); await page.waitForTimeout(500); await page.screenshot({ path: process.argv[2] + "/comeback.png" }); }
    console.log("PASS 재기 소식");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
