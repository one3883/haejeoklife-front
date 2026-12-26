/* node tools/test-rival-balance.cjs — 라이벌과 주변 인물의 전투력·현상금이 지나치게 커지지 않는지 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.join(__dirname, "../index.html"));
    await page.waitForFunction(() => window.IslandRoutes && window.WorldMap);
    const r = await page.evaluate(() => {
      window.confirm = () => true; window.alert = () => {};
      begin(); setAutoPlay(false);
      const mid = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)], out = {};
      // 같은 처지의 인물 200명을 16세부터 55세까지 키운다. hero(나이) = 주인공 전투력
      const grow = (o, hero) => {
        p.story = null; p.npcs = []; p.age = 16; p._turnYears = 1; p.combat = hero(16);
        for (let i = 0; i < 200; i++) makeNpc({ age: 16, power: 12, rel: 30, ...o }).fixedDeathAge = 200;
        const at = [];
        for (let a = 16; a < 55; a++) {
          p.age = a + 1; p.combat = hero(a + 1); npcTick();
          at.push(Math.max(...p.npcs.map((n) => n.power)) - p.combat);
        }
        const pw = p.npcs.map((n) => n.power);
        return { max: Math.max(...pw), mid: mid(pw.slice()), over: Math.max(...at), bounty: Math.max(...p.npcs.map((n) => n.bounty || 0)), midBounty: mid(p.npcs.map((n) => n.bounty || 0)) };
      };
      const pirate = { role: "라이벌", aff: "해적", job: "해적 (시험)" }, civ = { role: "라이벌", aff: "민간인", job: "상인" };
      out.weak = grow(pirate, () => 25);
      out.strong = grow(pirate, (a) => Math.min(90, a * 2));
      out.civ = grow(civ, () => 30);
      out.friend = grow({ role: "친구", aff: "해적", job: "해적 (시험)" }, () => 30);
      out.civFriend = grow({ role: "친구", aff: "민간인", job: "농부" }, () => 30);
      // 예전 저장: 지나치게 강한 라이벌은 한 번 맞추고, 원작 인물·동료·친구는 그대로 둔다
      p.npcs = []; p.combat = 30; p.age = 40;
      const old = (o, x) => Object.assign(makeNpc({ age: 40, power: 100, aff: "해적", job: "해적 (시험)", ...o }), { bounty: 9e8, fixedDeathAge: 200 }, x);
      const list = [old({ role: "라이벌" }), old({ role: "친구" }), old({ role: "라이벌" }, { canonId: "zoro" }), old({ role: "라이벌" }, { storyCrew: true })];
      npcTick(); out.old = list.map((n) => [n.power, n.bounty >= 9e8]);
      const again = list[0]; again.power = 60; npcTick(); out.once = again.power;
      const t = npcTalent(again); out.same = t === npcTalent(JSON.parse(JSON.stringify(again))) && t >= 0 && t < 1;
      return out;
    });
    assert(r.weak.max <= 35 && r.weak.over <= 10 && r.weak.bounty < 1e8, "약한 주인공의 라이벌 " + JSON.stringify(r.weak));
    assert(r.strong.over <= 10 && r.strong.mid >= 78 && r.strong.max <= 100, "강한 주인공의 라이벌도 맞수 " + JSON.stringify(r.strong));
    assert(r.strong.bounty < 12e8 && r.strong.midBounty > 5e7, "현상금 " + JSON.stringify(r.strong));
    assert(r.civ.max <= 40 && r.civ.bounty === 0, "민간인 라이벌 " + JSON.stringify(r.civ));
    assert(r.friend.max <= 97 && r.friend.mid <= 68 && r.friend.midBounty < 2e8, "친구 " + JSON.stringify(r.friend));
    assert(r.civFriend.max <= 50, "농부 친구 " + JSON.stringify(r.civFriend));
    assert.deepEqual(r.old, [[40, false], [100, true], [100, true], [100, true]]);
    assert(r.once >= 60 && r.same, "한 번만 맞춘다 " + r.once);
    assert.deepEqual(errors, []);
    console.log("PASS 라이벌 균형", JSON.stringify(r));
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
