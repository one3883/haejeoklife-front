/* node tools/test-year-order.cjs — 올해 사건을 섞는 순서가 저장·복구에서 똑같은지 */
"use strict";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), assert = require("node:assert/strict");
const root = path.join(__dirname, "..");
// 브라우저 정렬에 난수를 넣으면 켜 둔 시간에 따라 결과가 달라진다. 섞을 때는 randomOrder를 쓴다.
for (const f of ["index.html", ...fs.readdirSync(root).filter((x) => x.endsWith(".js"))]) {
  const code = fs.readFileSync(path.join(root, f), "utf8").replace(/^\s*\/\/.*$/gm, "");
  assert(!/\.sort\(\s*\(\)\s*=>\s*Math\.random/.test(code), f + ": sort(() => Math.random() …) 대신 randomOrder를 쓴다");
}
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage();
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.join(root, "index.html"));
    await page.waitForFunction(() => window.IslandRoutes && window.WorldMap);
    const r = await page.evaluate(() => {
      window.confirm = () => true; window.alert = () => {}; console.warn = () => {};
      const out = { calls: [], bad: [], n: {} }, random = Math.random;
      // 길이가 같으면 난수를 쓰는 횟수도 같고, 고르게 섞이며, 정한 순서는 지킨다
      const first = [0, 0, 0, 0, 0];
      for (let i = 0; i < 20000; i++) {
        let k = 0; Math.random = () => (k++, random());
        const l = randomOrder([0, 1, 2, 3, 4]); Math.random = random;
        if (k !== 4 || new Set(l).size !== 5) out.calls.push(k);
        first[l[0]]++;
      }
      out.first = first.map((x) => x / 20000);
      out.cmp = randomOrder([5, 3, 9, 1, 7, 2], (x, y) => (x > 4) - (y > 4)).map((x) => +(x > 4)).join("");
      const year = (i, tune, mode) => {
        localStorage.clear(); begin(); setAutoPlay(false);
        Object.assign(p, { age: 24 + (i % 40), health: 90, fruit: null, race: "인간", status: "해적", job: "해적", crew: "새벽 해적단", combat: 50, money: 1e6, vessel: makeVessel("캐러벨", "새벽호") });
        p.place = places.find((d) => d.name === "로그타운"); p.sea = p.place.sea; normalize(); p.age++;
        yearTune = tune; yearSortMode = mode; yearSortCalls = 0;
        buildResumableYear(); yearTune = YEAR_TUNE; yearSortMode = "native";
        showScene(); saveGame(false);
        const key = Object.keys(localStorage).find((k) => localStorage[k].includes('"yearResume"')), d = JSON.parse(localStorage[key]);
        if (!d.yearResume) return;
        d.yearResume.tune = tune; localStorage[key] = JSON.stringify(d);
        const want = d.yearResume.pending.map((x) => x.key).join();
        loadGame();
        const name = tune + "/" + mode; out.n[name] = (out.n[name] || 0) + 1;
        if (/복구/.test(document.getElementById("eventTitle").textContent) || !scenes.length || !want.startsWith(String(sceneKey(scenes[0])))) out.bad.push(name + " " + want);
      };
      // 0·3: 단순 삽입, 1·2: 자리마다 다름, 7: 이진 삽입, run: 옛 브라우저
      for (let i = 0; i < 40; i++) { year(i, 3, "native"); for (const m of [0, 1, 2, 7, "run", "native"]) year(i, 2, m); }
      return out;
    });
    assert.deepEqual(r.calls, []);
    for (const f of r.first) assert(Math.abs(f - 0.2) < 0.02, "고르게 섞임 " + r.first);
    assert.equal(r.cmp, "000111");
    assert.deepEqual(r.bad, []);
    assert(Object.keys(r.n).length === 7 && Object.values(r.n).every((n) => n > 30), JSON.stringify(r.n));
    console.log("PASS 올해 사건 순서: 저장·복구 " + Object.values(r.n).reduce((x, y) => x + y) + "번 모두 이어짐");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
