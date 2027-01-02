/* node tools/test-raid-controls.cjs [사진 폴더] — 근해 약탈 미니게임의 컴퓨터 조작 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch(), errors = [], out = {};
  const enter = async (opt) => {
    const c = await b.newContext(opt), page = await c.newPage();
    page.on("pageerror", (e) => errors.push(e.message)); page.on("dialog", (d) => d.accept());
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.join(__dirname, "../index.html"));
    await page.waitForFunction(() => window.IslandActions && window.CanonComeback);
    await page.evaluate(() => {
      console.warn = () => {}; localStorage.clear(); begin(); setAutoPlay(false);
      Object.assign(p, { age: 30, health: 90, fruit: null, status: "해적", job: "해적", rankTitle: "선장", crew: "시험 해적단", combat: 60, vessel: makeVessel("캐러벨", "새벽호") });
      for (const k of ["pendingDeath", "impelDown"]) delete p.flags[k];
      p.place = places.find((d) => d.name === "로그타운"); p.sea = p.place.sea; p.flags.ownCrew = true; normalize(); p.vessel.crew = 20;
      const make = IslandActionCore.game, step = IslandActionCore.step;
      window.__inputs = []; const wrap = { ...IslandActionCore };
      if (Object.isFrozen(IslandActionCore)) throw Error("frozen");
      IslandActionCore.game = (s) => (window.__g = make(s)); IslandActionCore.step = (g, i, d) => { window.__i = i; return step(g, i, d); };
      if (!IslandActions.open("raid")) throw Error("못 엶 " + JSON.stringify(IslandActions.entries?.(p)));
    });
    await page.getByRole("button", { name: /상선 습격/ }).click(); await page.locator("#gameDialogOverlay button").last().click(); await page.waitForSelector("canvas[width='520']");
    return page;
  };
  const G = (page) => page.evaluate(() => ({ t: __g.t, a: __g.player.a, x: __g.player.x, y: __g.player.y, shots: __g.shots.length, cool: __g.cool }));
  const boxes = new Map(); // 승부가 나면 그림이 바로 사라지므로 자리는 처음 한 번만 잰다
  const at = async (page, x, y) => { if (!boxes.has(page)) boxes.set(page, await page.locator("canvas[width='520']").boundingBox()); const r = boxes.get(page), z = Math.min(r.width / 520, r.height / 320); return [r.x + (r.width - 520 * z) / 2 + x * z, r.y + (r.height - 320 * z) / 2 + y * z]; };
  try {
    await Promise.all([(async () => { // 키보드: 한글 입력 상태(e.key가 ㅁ·ㅇ·Process)
      const page = await enter({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: process.argv[2] ? 2 : 1 });
      const send = (type, code, key) => page.evaluate(([t, c, k]) => window.dispatchEvent(new KeyboardEvent(t, { code: c, key: k, bubbles: true, cancelable: true })), [type, code, key]);
      await page.waitForTimeout(400); assert.equal((await G(page)).t, 0, "준비 동안은 멈춤");
      if (process.argv[2]) await page.screenshot({ path: process.argv[2] + "/raid-ready.png" });
      const fits = await page.evaluate(() => { const c = document.querySelector("canvas[width='520']").getBoundingClientRect(); return c.top >= 0 && c.bottom <= innerHeight; }); assert(fits, "그림이 화면 안에 있음");
      await page.keyboard.press("Space"); await page.waitForTimeout(150); let s = await G(page); assert(s.t > 0 && !s.shots, "Space로 시작");
      await send("keydown", "KeyA", "ㅁ"); await page.waitForTimeout(250); await send("keyup", "KeyA", "Process"); const l = await G(page); assert(l.a < s.a - .1, "ㅁ로 좌회전");
      await send("keydown", "KeyD", "ㅇ"); await page.waitForTimeout(250); await send("keyup", "KeyD", "ㅇ"); const d = await G(page); assert(d.a > l.a + .1, "ㅇ로 우회전");
      await page.waitForTimeout(100); const still = (await G(page)).a; assert(Math.abs(still - (await G(page)).a) < 1e-9, "떼면 멈춤");
      await page.keyboard.press("ArrowLeft", { delay: 40 }); const tap = Math.abs((await G(page)).a - still); assert(tap > 0 && tap < .25, "짧게 누르면 조금만 " + tap);
      await page.keyboard.down("Space"); await page.waitForTimeout(80); s = await G(page); await page.keyboard.up("Space"); assert(s.cool > 0, "포격");
      await page.evaluate(() => window.dispatchEvent(new Event("blur"))); const pause = (await G(page)).t; await page.waitForTimeout(200); assert.equal((await G(page)).t, pause, "다른 창으로 가면 멈춤");
      out.keyboard = "ok"; await page.context().close();
    })(), (async () => { // 마우스만으로 이기기
      const page = await enter({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: process.argv[2] ? 2 : 1 });
      await page.mouse.move(...await at(page, 300, 200)); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(700);
      const s = await G(page), want = Math.atan2(200 - s.y, 300 - s.x); assert(Math.abs(Math.atan2(Math.sin(want - s.a), Math.cos(want - s.a))) < .15, "가리킨 쪽으로 감");
      let shot = false; const end = Date.now() + 45000;
      while (Date.now() < end) {
        const v = await page.evaluate(() => { const g = __g, p = g.player, e = g.enemy, d = Math.atan2(e.y - p.y, e.x - p.x), far = Math.hypot(e.x - p.x, e.y - p.y) > 170;
          let best = null; for (const k of far ? [.6, -.6] : [1.57, -1.57]) { const x = p.x + Math.cos(d + k) * 70, y = p.y + Math.sin(d + k) * 70, bad = Math.max(0, 30 - x, x - 490) + Math.max(0, 30 - y, y - 290), w = Math.abs(Math.atan2(Math.sin(d + k - p.a), Math.cos(d + k - p.a))) + bad * .1; if (!best || w < best.w) best = { x: Math.max(5, Math.min(515, x)), y: Math.max(5, Math.min(315, y)), w }; }
          return { ...best, status: g.status, hit: IslandActionCore.broadside(g, __i.arc) !== 0 && g.cool <= 0 }; });
        if (v.status !== "play") { out.mouse = v.status; break; }
        await page.mouse.move(...await at(page, v.x, v.y));
        if (v.hit) { await page.mouse.down(); if (process.argv[2] && !shot) { shot = true; await page.screenshot({ path: process.argv[2] + "/raid-play.png" }); } await page.waitForTimeout(40); await page.mouse.up(); }
        await page.waitForTimeout(120); // 사람의 반응 속도
      }
      out.time = +(await G(page)).t.toFixed(1); assert.equal(out.mouse, "won");
      await page.getByText("약탈 성공").first().waitFor({ timeout: 3000 }); await page.context().close();
    })(), (async () => { // 휴대폰: 버튼은 그대로
      const page = await enter({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: process.argv[2] ? 2 : 1 });
      if (process.argv[2]) await page.screenshot({ path: process.argv[2] + "/raid-phone.png" });
      const a = (await G(page)).a, btn = page.getByRole("button", { name: "↶ 좌회전" });
      await btn.dispatchEvent("pointerdown", { pointerId: 5, pointerType: "touch" }); await page.waitForTimeout(250); await btn.dispatchEvent("pointerup", { pointerId: 5, pointerType: "touch" });
      const s = await G(page); assert(s.t > 0 && s.a < a - .2, "버튼으로 시작하고 돎"); out.phone = "ok"; await page.context().close();
    })()]);
    assert.deepEqual(errors, []); console.log("PASS 약탈 조작", JSON.stringify(out));
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
