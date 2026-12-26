/* node tools/test-stale-place.cjs [폴더] — 한 해 도중 섬을 옮기면 떠나온 섬의 사건이 나오지 않는다 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const run = async (st) => {
      const page = await b.newPage(), errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route(/^https?:/, (r) => r.abort());
      await page.goto("file://" + path.resolve(process.argv[2] || path.join(__dirname, ".."), "index.html"));
      await page.waitForFunction(() => window.SideDream && window.IslandRoutes);
      const r = await page.evaluate((st) => {
        window.confirm = () => true; window.alert = () => {}; console.warn = () => {}; battle = () => true;
        const A = "롱 링 롱 랜드", B = "워터 세븐", J = { 해적: "해적", 해군: "해군", 민간인: "상인" };
        const text = () => { const s = scenes[sceneIndex]; return s ? s.title + " " + s.body : ""; };
        const out = { st, had: 0, stale: {}, local: {}, shown: 0, stay: 0, reload: 0, mind: 0, n: 60 };
        for (let n = 0; n < out.n; n++) for (const reload of [false, true]) {
          localStorage.clear(); begin(); setAutoPlay(false);
          for (const k of ["pendingDeath", "deathCause", "impelDown"]) delete p.flags[k];
          Object.assign(p, { age: 18 + (n * 7) % 45, race: "인간", fruit: null, status: st, job: J[st], money: 5e7, combat: 40 + (n % 6) * 12, health: 95, reputation: 60 });
          if (st === "해적") { p.crew = "시험 해적단"; p.vessel = makeVessel("캐러벨", "새벽호"); p.flags.ownCrew = true; }
          p.place = places.find((d) => d.name === A); p.sea = p.place.sea; normalize();
          if (st === "해적") { p.rankLevel = careerLadders["해적"].indexOf("선장"); p.rankTitle = "선장"; }
          buildResumableYear(); showScene();
          const had = scenes.slice(sceneIndex + 1).filter((s) => s && (s.body || "").includes(A)); if (had.length) out.had++;
          // 가만히 있으면 그대로 나온다
          out.stay += had.filter((s) => fitScene(s)).length;
          arrive(places.find((d) => d.name === B));
          if (reload) { saveGame(false); loadGame(); if (p.place.name !== B) out.mind++; }
          for (let g = 0; g < 30 && sceneIndex + 1 < scenes.length; g++) {
            sceneIndex++; showScene(); const s = scenes[sceneIndex]; if (!s) break; out.shown++;
            const k = String(sceneKey(s));
            if (text().includes(A) && !/^(nobr_|voyage|island_|dialogue_|npc_death|arrive_)/.test(k) && !(s.tags || []).some((t) => /^world/.test(t))) out.stale[k] = (reload ? "불러온 뒤 " : "") + text().slice(0, 90);
            if (/^(pl_|pe_|pk_|pf_)/.test(k)) out.local[k] = 1;
          }
        }
        return out;
      }, st);
      return { ...r, errors };
    };
    const rs = await Promise.all(["해적", "해군", "민간인"].map(run));
    for (const r of rs) console.log(JSON.stringify(r).slice(0, 900));
    for (const r of rs) { assert(r.had > 10); assert(r.stay > 10); assert(r.shown > 200); assert.deepEqual(r.stale, {}); assert.equal(r.mind, 0); assert.deepEqual(r.errors, []); }
    console.log("PASS 떠나온 섬의 사건이 나오지 않음");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
