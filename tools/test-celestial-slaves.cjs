/* node tools/test-celestial-slaves.cjs — 천룡인의 노예·장난감·죽은 아내가 사건과 소식에 다시 나오지 않는지 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto("file://" + path.join(__dirname, "../index.html"));
    await page.waitForFunction(() => window.CanonComeback && window.CelestialEvents && window.FruitFinisher && window.CelestialEstate);
    const r = await page.evaluate(() => {
      window.confirm = () => true; window.alert = () => {}; console.warn = () => {};
      const E = CelestialEvents, F = FruitFinisher.model, out = {}, real = Math.random;
      const wife = (id) => E.WIFE_TARGETS.find((t) => t.id === id);
      const setup = (age = 30, news = "crocodile") => {
        for (let i = 0; i < 20; i++) { localStorage.clear(); begin(); setAutoPlay(false); if (!p.flags.pendingDeath) break; }
        Object.assign(p, { age, health: 90, money: 1e9, fruit: null, race: "인간", status: "천룡인", job: "천룡인", combat: 60, family: "천룡인 가문", npcs: [] });
        p.place = MARIJOA; p.sea = MARIJOA.sea; normalize();
        p.canonSeen = {}; for (const e of CANON_EVENTS) { p.canonSeen[e.id] = age - 10; if (e.id === news) break; }
        p.flags.canonTimelineVersion = 1;
        for (const k of ["canonComeback", "pendingDeath", "deathCause", "impelDown", "celExt", "fruitFinisher", "celestialEstate"]) delete p.flags[k];
        p.flags.namedEnemyDefeats = {};
      };
      const marry = (id) => { // 실제 선택지로 아내를 들인다
        Math.random = () => 0; try { E.buildWifeScene(p, wife(id)).choices[1].run(); } finally { Math.random = real; }
      };
      const ext = () => (p.flags.celExt ||= { wives: [], slaves: [] });
      const mark = (name, kind) => { const id = CanonSD.encounterId(name); F.state(p).marks[id] = { kind, age: p.age, name }; return id; };
      // 여러 해의 사건 뽑기에서 나온 열쇠
      const drawn = () => { const s = new Set(); for (let i = 0; i < 400; i++) { const c = p.flags.celExt; for (const k of ["lastRescueAge", "lastWifeAge", "lastDuelAge", "lastRevoltAge"]) if (c) delete c[k]; E.jobScenes(p).forEach((x) => s.add(x.key)); } return s; };

      // 1) 아내가 살아 있으면 습격이 나오고, 죽으면 습격·요약·복원·재발주가 모두 사라진다
      setup(); marry("camie"); const raid = E.buildWifeRaidScene(p, wife("camie"));
      out.alive = [drawn().has("cel_ext_wife_raid_camie"), raid.callbackValid(), currentSceneEligibility(raid), /케이미/.test(E.summary(p))];
      npcDie(p.npcs.find((n) => n.name === "케이미"), "병으로 숨짐");
      const d = drawn();
      out.dead = [d.has("cel_ext_wife_raid_camie"), d.has("cel_ext_wife_camie"), raid.callbackValid(), currentSceneEligibility(raid), /케이미/.test(E.summary(p)), !!E.restore("cel_ext_wife_raid_camie", p)];
      p.flags.celExt.wives = []; out.deadAgain = drawn().has("cel_ext_wife_camie");

      // 2) 테소로가 노예이면 바카라를 되찾으러 오지 않는다. 풀려나면 다시 올 수 있다
      setup(); marry("baccarat"); out.tesoro = [drawn().has("cel_ext_wife_raid_baccarat")];
      ext().slaves.push("길드 테소로"); const tr = E.buildWifeRaidScene(p, wife("baccarat"));
      out.tesoro.push(drawn().has("cel_ext_wife_raid_baccarat"), currentSceneEligibility(tr)); ext().slaves = [];
      out.tesoro.push(drawn().has("cel_ext_wife_raid_baccarat"));

      // 3) 노예가 된 사람은 어떤 이름으로도 적으로 나오지 않는다
      const label = { "아론": "아론 일당의 '톱상어' 아론", "돈 크리크": "크리크 해적단의 '수수께끼의 해적' 돈 크리크", "호디 존스": "신 어인 해적단의 호디 존스", "후즈 후": "백수 해적단의 후즈 후", "길드 테소로": "길드 테소로" };
      setup(); out.targets = E.PIRATE_TARGETS.map((t) => t.name);
      out.free = out.targets.map((n) => CanonSD.canEncounter(p, label[n]));
      ext().slaves = [...out.targets];
      out.held = out.targets.map((n) => CanonSD.canEncounter(p, label[n]));
      out.foeScene = currentSceneEligibility({ key: "strong_foe", title: "t", body: "b", randomFoe: label["아론"], choices: [] });
      out.other = CanonSD.canEncounter(p, "버기 해적단의 버기");
      p.status = "민간인"; out.fallen = CanonSD.canEncounter(p, "아론"); p.status = "천룡인";
      yearTune = 18; out.old = CanonSD.canEncounter(p, "아론"); yearTune = YEAR_TUNE;

      // 4) 심장을 쥔 노예와 장난감은 반항하지 않고, 나머지 노예의 반항은 그대로다
      setup(); ext().slaves = ["아론", "돈 크리크", "호디 존스"]; mark("아론", "heart"); mark("돈 크리크", "toy");
      const rev = drawn(); out.revolt = ["arlong", "krieg", "hody"].map((id) => rev.has("cel_ext_slave_act_" + id));
      p.flags.fruitFinisher.marks[CanonSD.encounterId("아론")].lost = true; out.lostHeart = drawn().has("cel_ext_slave_act_arlong");
      // 장난감은 바깥에서도 나오지 않고, 되돌리면 다시 나온다
      setup(); const id = mark("아론", "toy"); out.toy = [CanonSD.canEncounter(p, "아론"), drawn().has("cel_ext_duel_arlong")]; F.release(p, id); out.toy.push(CanonSD.canEncounter(p, "아론"));
      // 막타로 장난감이 되면 노예 명단과 저택에서 빠진다
      setup(); ext().slaves = ["아론"]; CelestialEstate.sync(p); F.state(p).pending = { id, name: "아론", kind: "toy", fruit: "하비하비 열매", age: p.age };
      scenes = [{ key: "x", title: "x", body: "x", choices: null }]; sceneIndex = 0;
      FruitFinisher.restore({ key: "ff_" + id + "_" + p.age }).choices[0].run();
      out.toyed = [F.isToy(p, id), p.flags.celExt.slaves.length, JSON.stringify(p.flags.celestialEstate || {}).includes("아론")];
      // 나머지 열매: 어려짐·수명·심장의 승률 보정이 실제 전투 확률에 들어간다
      setup(); const odd = (k) => { p.flags.fruitFinisher = { marks: {} }; if (k) mark("아론", k); return FruitFinisher.battleBonus("아론 일당의 '톱상어' 아론"); };
      out.bonus = [null, "young", "soul", "heart", "hormone"].map(odd);

      // 5) 아론·크리크가 노예인 동안 탈출 소식이 나오지 않고, 풀려난 뒤에 알맞은 글로 나온다
      setup(40, "luffy_raftel"); p.flags.canonComeback = Object.fromEntries(CanonComeback.LIST.filter((c) => !["arlong", "krieg"].includes(c.id)).map((c) => [c.id, 35]));
      out.news = [CanonComeback.scene()?.title]; const stale = CanonComeback.scene();
      ext().slaves = ["아론", "돈 크리크"]; E.jobScenes(p); out.news.push(CanonComeback.scene(), currentSceneEligibility(stale));
      ext().slaves = []; out.news.push(CanonComeback.scene()?.title);
      const ev = (i) => CANON_EVENTS.find((e) => e.id === i), text = (i) => canonNewsText(ev(i)).body;
      setup(); out.croc = [text("crocodile")]; ext().slaves = ["아론"]; out.croc.push(text("crocodile"), text("nami_pre_departure")); ext().slaves = ["아론", "돈 크리크"]; out.croc.push(text("crocodile")); ext().slaves = ["돈 크리크"]; out.croc.push(text("crocodile"));
      // 6) 피셔 타이거의 죽음
      out.tiger = text("arlong");

      // 7) 저장했다 열어도 올해 사건이 이어진다 (예전 판에 저장된 해 포함)
      out.lost = 0;
      for (const tune of [18, 19]) for (let i = 0; i < 25; i++) {
        setup(31, "return"); marry("baccarat"); ext().slaves = ["길드 테소로", "아론"]; p.age = 45; p.health = 90;
        yearTune = tune; buildResumableYear(); yearTune = YEAR_TUNE; showScene(); saveGame(false);
        const raw = localStorage.getItem("opl_save_v1"); if (tune === 18) { const o = JSON.parse(raw); const fix = (q) => { if (q && typeof q === "object") for (const k in q) k === "tune" && q[k] === 19 ? (q[k] = 18) : fix(q[k]); }; fix(o); localStorage.setItem("opl_save_v1", JSON.stringify(o)); }
        loadGame(); if (/복구/.test(document.getElementById("eventTitle").textContent)) out.lost++;
      }
      return out;
    });
    console.log(JSON.stringify(r, null, 1));
    assert.deepEqual(r.alive, [true, true, true, true]); assert.deepEqual(r.dead, Array(6).fill(false)); assert.equal(r.deadAgain, false);
    assert.deepEqual(r.tesoro, [true, false, false, true]);
    assert(r.free.every(Boolean)); assert(r.held.every((x) => x === false)); assert.equal(r.foeScene, false); assert.equal(r.other, true); assert.equal(r.fallen, true); assert.equal(r.old, true);
    assert.deepEqual(r.revolt, [false, false, true]); assert.equal(r.lostHeart, true); assert.deepEqual(r.toy, [false, false, true]); assert.deepEqual(r.toyed, [true, 0, false]);
    assert.deepEqual(r.bonus, [0, 0.12, 0.08, 0.1, 0]);
    assert.match(r.news[0], /아론, 호송선/); assert.equal(r.news[1], null); assert.equal(r.news[2], false); assert.match(r.news[3], /돌아온 아론/);
    assert.match(r.croc[0], /버기·크리크·아론/); assert.match(r.croc[1], /버기·크리크 같은/); assert.match(r.croc[2], /^두목 아론이/); assert.match(r.croc[3], /버기 같은/); assert.match(r.croc[4], /버기·아론 같은/);
    assert.match(r.tiger, /피셔 타이거가 .*숨졌습니다/); assert.equal(r.lost, 0); assert.deepEqual(errors, []);
    console.log("PASS 노예·장난감·죽은 아내");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
