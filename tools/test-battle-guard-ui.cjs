/* node tools/test-battle-guard-ui.cjs [사진 폴더] — 적의 방어가 언제 무엇을 막는지 화면에 보이는지 확인 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch(), shots = process.argv[2];
  try {
    for (const [w, h] of [[360, 740], [320, 568], [1100, 800]]) {
      const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: shots ? 2 : 1 }), errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route(/^https?:/, (r) => r.abort());
      await page.goto("file://" + path.join(__dirname, "../index.html"));
      await page.waitForFunction(() => window.CompanionBattle || document.readyState === "complete");
      const read = () => page.evaluate(() => ({
        intent: document.querySelector("#tacOverlay .tac-intent")?.textContent || "",
        guard: !!document.querySelector("#tacOverlay .tac-intent-guard"),
        foe: document.getElementById("tacFoe").textContent,
        card: document.getElementById("tacFoe").classList.contains("tac-shielded"),
        art: !!document.querySelector("#tacArt .battle-shielded"),
        acts: document.getElementById("tacActs").textContent,
        log: document.getElementById("tacLog").textContent,
        over: document.querySelector(".tac-box").scrollWidth > document.querySelector(".tac-box").clientWidth + 1,
        scroll: document.getElementById("tacScroll").clientHeight,
      }));
      const snap = async (n) => { if (shots) { await page.waitForTimeout(600); await page.screenshot({ path: `${shots}/${n}-${w}.png` }); } };
      await page.evaluate(() => {
        window.confirm = () => true; window.alert = () => {};
        begin(); p.age = 25; p.combat = 60; p.health = 90;
        tacOpenFight({ foe: "해적단", base: -0.1, ch: 0.5 }, () => {});
        tacCur.ehp = tacCur.emax = 9999; tacCur.php = tacCur.pmax = 9999;
        tacCur.intent = tacI(tacCur, "atk", "공격", { m: 1 }); tacRender(tacCur);
      });
      let r = await read();
      assert(/공격/.test(r.intent) && !r.guard && !r.card && !r.art, "공격 예고에는 방어 표시가 없다");
      await page.evaluate(() => { tacCur.intent = tacI(tacCur, "block", "방어", { b: 1 }); tacRender(tacCur); });
      r = await read();
      assert(r.guard && /이번 턴 공격 안 함/.test(r.intent) && /지금 공격하면 막히지 않습니다/.test(r.intent) && /다음 턴에는 방어막이/.test(r.intent), r.intent);
      assert(!r.card && !/막힘/.test(r.acts), "예고한 턴에는 아직 막지 않는다");
      await snap("notice");
      const first = await page.evaluate(() => { const v = tacPreview(tacCur, tacActionList(tacCur).find((a) => a.id === "strong")); return v; });
      assert.equal(first.blocked, 0);
      await page.evaluate(() => { tacPlayerAct(tacCur, "guard", () => 0.99); tacEnemyAct(tacCur, () => 0.5); tacCur.intent = tacI(tacCur, "atk", "공격", { m: 1 }); tacRender(tacCur); });
      r = await read();
      assert(r.card && r.art && /방어막 \d+ — 이번 턴 내 피해를 막음/.test(r.foe), r.foe);
      assert(/방어막에 \d+ 막힘/.test(r.acts) && /적의 방어막 \d+/.test(r.log), r.acts);
      assert(!r.over && r.scroll > 60, "화면이 넘치지 않는다 " + r.scroll);
      await snap("shield");
      // 버튼에 적힌 막힌 피해와 실제로 막힌 피해가 같다
      const same = await page.evaluate(() => {
        const st = tacCur, a = tacActionList(st).find((x) => x.id === "strong"), pv = tacPreview(st, a), eb = st.eblock, hp = st.ehp;
        tacPlayerAct(st, "strong", () => 0.99);
        const res = [pv.blocked, eb - st.eblock, pv.dmg, hp - st.ehp, st.log.some((l) => l.includes(`방어막에 ${pv.blocked} 막힘`))];
        tacEnemyAct(st, () => 0.5); tacCur.intent = tacI(st, "atk", "공격", { m: 1 }); tacRender(st); return res;
      });
      assert(same[0] > 0 && same[0] === same[1] && same[2] === same[3] && same[4], JSON.stringify(same));
      r = await read(); assert(!r.card && !r.art, "방어막은 한 턴 뒤 사라진다");
      // 남은 방어막·반격 자세·행동 불가에서는 '막히지 않습니다'라고 하지 않는다
      const texts = await page.evaluate(() => {
        const st = tacCur, out = [];
        st.eblock = 9; st.intent = tacI(st, "block", "방어", { b: 1 }); out.push(tacIntentHTML(st)); st.eblock = 0;
        st.intent = tacI(st, "block", "반격 자세", { b: 1, eff: { parry: 0.45 } }); out.push(tacIntentHTML(st));
        st.intent = tacI(st, "block", "방어", { b: 1 }); st.eStun = true; out.push(tacIntentHTML(st)); st.eStun = false;
        st.intent = tacI(st, "block", "방어", { b: 1, m: 0.5 }); out.push(tacIntentHTML(st));
        st.eblock = 9; out.push(...tacActionList(st).filter((a) => a.pierce && a.dmg).map((a) => String(tacPreview(st, a).blocked))); st.eblock = 0;
        return out;
      });
      for (const t of texts.slice(0, 4)) assert(!t.includes("막히지 않습니다"), t);
      assert(!texts[2].includes("다음 턴에는 방어막") && texts[3].includes("공격 + 방어"));
      for (const t of texts.slice(4)) assert.equal(t, "0", "방어 무시 기술은 막히지 않는다");
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log("PASS 적 방어 표시: 화면 3종");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
