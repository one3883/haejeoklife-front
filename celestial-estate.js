/* 천룡인 전용 저택·노예 관리 미니게임 (celestial-estate.js)
 * - 성지 마리조아 저택 정원에서 포획한 유명 해적(CanonSD 픽셀 스프라이트)과 일반 인원들이 실시간으로 돌아다니며,
 *   정원 / 작업 / 보급 / 경매 / 행차 5개 탭으로 관리하는 미니게임.
 * - 저장 위치: P.flags.celEstate = { units, level, lastHarvestAge, lastParadeAge, syncedSlaves }
 * - 연동: celestial-events.js의 P.flags.celExt.slaves와 양방향 동기화. */
(function (root) {
  "use strict";

  const g = (n, ...a) => (typeof root[n] === "function" ? root[n](...a) : undefined);
  const current = () => (typeof p !== "undefined" ? p : root.p);
  const ri = (a, b) => (typeof root.ri === "function" ? root.ri(a, b) : Math.floor(Math.random() * (b - a + 1)) + a);
  const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(v)));
  const freed = () => !!g("worldFreed");

  const MAX_SLOTS = 8;

  const NAMED_META = {
    "아론": { sd: "arlong", race: "어인", bonus: "stone", trait: "괴력 · 석재 운반 특화", color: "#5b8ec9" },
    "돈 크리크": { sd: "krieg", race: "인간", bonus: "guard", trait: "황금 갑옷 · 경비 특화", color: "#d4a63a" },
    "호디 존스": { sd: "hody", race: "어인", bonus: "stone", trait: "어인 완력 · 석재 운반 특화", color: "#7085a8" },
    "후즈 후": { sd: "whoswho", race: "인간", bonus: "guard", trait: "전 CP9 · 경비 특화", color: "#c95b7b" },
    "길드 테소로": { sd: "tesoro", race: "인간", bonus: "treasure", trait: "황금제 · 보물 정리 특화", color: "#e5b82e" },
  };

  const TASKS = {
    rest: { id: "rest", label: "휴식", icon: "💤", money: 0, standing: 0, stamina: 24, unrest: -16, desc: "체력 회복 · 불만 감소" },
    garden: { id: "garden", label: "정원", icon: "🌿", money: 250000, standing: 1, stamina: -8, unrest: 4, desc: "가벼운 일 · 소액 수익" },
    treasure: { id: "treasure", label: "보물", icon: "💎", money: 700000, standing: 1, stamina: -14, unrest: 9, desc: "높은 베리 수익" },
    stone: { id: "stone", label: "운반", icon: "🪨", money: 900000, standing: 2, stamina: -22, unrest: 14, desc: "최대 수익 · 피로 큼" },
    guard: { id: "guard", label: "경비", icon: "🛡️", money: 200000, standing: 1, stamina: -12, unrest: -6, desc: "전체 반항도 억제" },
  };

  const GENERIC_POOL = [
    { name: "가르", race: "인간", hair: "#4a3728", cloth: "#8c7a6b" },
    { name: "토마", race: "인간", hair: "#2b2b2b", cloth: "#6f8091" },
    { name: "미라", race: "인간", hair: "#a65437", cloth: "#9e7b8f" },
    { name: "코랄", race: "어인", hair: "#2d6e7e", cloth: "#5c8a72" },
    { name: "바론", race: "거인족", hair: "#b88a44", cloth: "#7a5c48" },
    { name: "루루", race: "밍크족", hair: "#d9c29c", cloth: "#7d6b91" },
    { name: "피코", race: "소인족", hair: "#4c8c4a", cloth: "#9c884a" },
    { name: "세바스", race: "인간", hair: "#777c85", cloth: "#55606e" },
    { name: "네로", race: "어인", hair: "#3d4f73", cloth: "#6b7380" },
    { name: "벨라", race: "밍크족", hair: "#c77b58", cloth: "#809475" },
  ];

  let openFlag = false;
  let overlayEl = null;
  let styleInjected = false;
  let activeTab = "yard";
  let selectedId = null;
  let toastText = "";
  let toastTimer = null;
  let rafId = null;
  const movers = new Map(); // unitId -> { x, y, vx, vy, flip, phase, el }

  function eligible(P = current()) {
    return (
      !!P &&
      P.status === "천룡인" &&
      P.age >= 18 &&
      P.health > 0 &&
      !P.story &&
      !P.flags?.impelDown &&
      !P.flags?.pendingDeath &&
      !P.flags?.deathCause &&
      P.job !== "노예" &&
      !freed() &&
      !root.HolyKnights?.throne?.(P)
    );
  }

  function makeUnit(opts) {
    return {
      id: opts.id || "ce_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      name: opts.name,
      race: opts.race || "인간",
      named: !!opts.named,
      sd: opts.sd || null,
      bonus: opts.bonus || null,
      trait: opts.trait || `${opts.race || "인간"} 일꾼`,
      hair: opts.hair || "#4a3728",
      cloth: opts.cloth || "#7a6f66",
      stamina: opts.stamina ?? 82,
      unrest: opts.unrest ?? (opts.named ? 35 : 15),
      task: opts.task || "garden",
    };
  }

  function state(P = current()) {
    const f = (P.flags ||= {});
    const s = (f.celEstate ||= {});
    if (!Array.isArray(s.units)) s.units = [];
    if (typeof s.level !== "number" || s.level < 1) s.level = 1;
    if (typeof s.lastHarvestAge !== "number") s.lastHarvestAge = -99;
    if (typeof s.lastParadeAge !== "number") s.lastParadeAge = -99;
    if (!s.initialized) {
      s.initialized = true;
      // 천룡인 저택 기본 시종·노예 2명 배치
      const firstTwo = GENERIC_POOL.slice(0, 2);
      for (const tpl of firstTwo) {
        s.units.push(makeUnit({ ...tpl, task: "garden" }));
      }
    }
    syncNamedSlaves(P, s);
    return s;
  }

  function syncNamedSlaves(P, s) {
    const extSlaves = Array.isArray(P.flags?.celExt?.slaves) ? P.flags.celExt.slaves : [];
    // 새로 포획된 유명 해적 추가
    for (const nm of extSlaves) {
      if (!s.units.some((u) => u.named && u.name === nm)) {
        const meta = NAMED_META[nm] || { sd: null, race: "인간", bonus: "stone", trait: "유명 해적" };
        if (s.units.length >= MAX_SLOTS) {
          const genIdx = s.units.findIndex((u) => !u.named);
          if (genIdx >= 0) s.units.splice(genIdx, 1);
        }
        if (s.units.length < MAX_SLOTS) {
          s.units.push(
            makeUnit({
              id: "named_" + (meta.sd || nm),
              name: nm,
              race: meta.race,
              named: true,
              sd: meta.sd,
              bonus: meta.bonus,
              trait: meta.trait,
              stamina: 90,
              unrest: 40,
              task: meta.bonus || "stone",
            })
          );
        }
      }
    }
    // 사건에서 탈출·방출된 유명 해적 제거
    s.units = s.units.filter((u) => !u.named || extSlaves.includes(u.name));
  }

  function fmtMoney(n) {
    const v = Math.max(0, Math.floor(n || 0));
    if (v >= 100000000) return (v / 100000000).toFixed(1).replace(/\.0$/, "") + "억";
    if (v >= 10000) return Math.round(v / 10000).toLocaleString() + "만";
    return v.toLocaleString();
  }

  function avgUnrest(s) {
    if (!s.units.length) return 0;
    return Math.round(s.units.reduce((a, u) => a + u.unrest, 0) / s.units.length);
  }

  function unitYield(u, level) {
    const t = TASKS[u.task] || TASKS.garden;
    const namedMul = u.named ? 1.8 : 1;
    const bonusMul = u.bonus && u.bonus === u.task ? 1.35 : 1;
    const tiredMul = u.stamina < 25 ? 0.45 : u.stamina < 50 ? 0.75 : 1;
    const lvMul = 1 + (level - 1) * 0.2;
    return {
      money: Math.round(t.money * namedMul * bonusMul * tiredMul * lvMul),
      standing: t.standing ? Math.max(1, Math.round(t.standing * (u.named ? 1.5 : 1) * tiredMul)) : 0,
    };
  }

  function showToast(msg) {
    toastText = msg;
    if (toastTimer) clearTimeout(toastTimer);
    const el = overlayEl?.querySelector(".ce-toast");
    if (el) {
      el.textContent = msg;
      el.classList.add("show");
    }
    toastTimer = setTimeout(() => {
      toastText = "";
      overlayEl?.querySelector(".ce-toast")?.classList.remove("show");
    }, 2600);
  }

  /* 일반 인원용 미니 픽셀 스프라이트 캔버스 */
  function makeGenericSprite(u) {
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 28;
    const ctx = c.getContext("2d");
    // 그림자
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(6, 24, 12, 3);
    // 다리
    ctx.fillStyle = "#3a3532";
    ctx.fillRect(8, 20, 3, 5);
    ctx.fillRect(13, 20, 3, 5);
    // 몸통
    ctx.fillStyle = u.cloth || "#7a6f66";
    ctx.fillRect(7, 13, 10, 8);
    // 목걸이(은색 링)
    ctx.fillStyle = "#c9d1d9";
    ctx.fillRect(9, 12, 6, 2);
    // 팔
    ctx.fillStyle = u.race === "어인" ? "#6ea6b8" : "#f0c8a0";
    ctx.fillRect(5, 14, 2, 5);
    ctx.fillRect(17, 14, 2, 5);
    // 머리
    ctx.fillStyle = u.race === "어인" ? "#6ea6b8" : u.race === "밍크족" ? "#e3cfa8" : "#f2ccb0";
    ctx.fillRect(7, 5, 10, 7);
    // 머리카락
    ctx.fillStyle = u.hair || "#4a3728";
    ctx.fillRect(7, 3, 10, 3);
    ctx.fillRect(6, 5, 2, 3);
    ctx.fillRect(16, 5, 2, 3);
    // 눈
    ctx.fillStyle = "#1c1c1c";
    ctx.fillRect(9, 8, 2, 2);
    ctx.fillRect(13, 8, 2, 2);
    c.style.imageRendering = "pixelated";
    return c;
  }

  function buildSpriteCanvas(u) {
    if (u.named && u.sd && typeof root.CanonSD?.copy === "function") {
      try {
        const sp = root.CanonSD.copy(u.sd);
        if (sp) {
          sp.className = "ce-sprite-canvas ce-named-canvas";
          return sp;
        }
      } catch (_) {}
    }
    const gen = makeGenericSprite(u);
    gen.className = "ce-sprite-canvas ce-gen-canvas";
    return gen;
  }

  function moodEmoji(u) {
    if (u.unrest >= 70) return "💢";
    if (u.stamina <= 25) return "💧";
    if (u.task === "rest") return "💤";
    if (u.unrest <= 20 && u.stamina >= 70) return "✨";
    return TASKS[u.task]?.icon || "🌿";
  }

  function injectStyles() {
    if (styleInjected || typeof document === "undefined") return;
    styleInjected = true;
    const st = document.createElement("style");
    st.id = "celestial-estate-styles";
    st.textContent = `
      .ce-backdrop{position:fixed;inset:0;z-index:9990;background:rgba(15,18,26,.74);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:10px;font-family:inherit}
      .ce-shell{width:100%;max-width:440px;max-height:92vh;background:#2a2118;border:3px solid #d4b068;border-radius:22px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 18px 50px rgba(0,0,0,.55);color:#2b2117;position:relative}
      .ce-hud{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:10px 12px;background:linear-gradient(180deg,#8fd3f4 0%,#bde7fa 100%);border-bottom:2px solid rgba(255,255,255,.7)}
      .ce-pill{background:#fffaf0;border:2px solid #8a6434;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700;display:flex;align-items:center;gap:4px;color:#3d2b15;box-shadow:0 2px 0 rgba(0,0,0,.12)}
      .ce-close{background:#fff5e6;border:2px solid #8a6434;border-radius:50%;width:30px;height:30px;font-size:15px;font-weight:800;cursor:pointer;color:#5a3b18;display:flex;align-items:center;justify-content:center}
      .ce-stage{flex:1;min-height:360px;overflow-y:auto;position:relative;background:linear-gradient(180deg,#bce6fb 0%,#dff4ff 22%,#7cc957 22%,#5fa93e 100%)}
      .ce-yard{position:relative;height:380px;overflow:hidden;user-select:none}
      .ce-palace-bg{position:absolute;top:8px;left:50%;transform:translateX(-50%);font-size:11px;font-weight:700;color:#4a6073;background:rgba(255,255,255,.72);padding:3px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.9)}
      .ce-fence-top{position:absolute;top:76px;left:0;right:0;height:14px;background:repeating-linear-gradient(90deg,#f5efe2 0 12px,#d6cbb5 12px 14px,transparent 14px 28px);border-top:3px solid #f5efe2;border-bottom:3px solid #e3d8c1;opacity:.92}
      .ce-fence-bot{position:absolute;bottom:0;left:0;right:0;height:18px;background:repeating-linear-gradient(90deg,#f5efe2 0 14px,#d6cbb5 14px 16px,transparent 16px 34px);border-top:4px solid #f5efe2;border-bottom:3px solid #d6cbb5;pointer-events:none;z-index:12}
      .ce-fountain{position:absolute;top:102px;right:24px;width:54px;height:34px;background:#ece6d8;border:2px solid #b8ad96;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 4px 0 rgba(0,0,0,.15)}
      .ce-unit{position:absolute;width:64px;display:flex;flex-direction:column;align-items:center;cursor:pointer;transition:filter .15s;z-index:5}
      .ce-unit.selected{filter:drop-shadow(0 0 6px #fff3a1);z-index:10}
      .ce-bubble{font-size:12px;background:rgba(255,253,245,.92);border:1.5px solid #8a6434;border-radius:999px;padding:1px 6px;margin-bottom:2px;line-height:1.2}
      .ce-sprite-wrap{height:52px;display:flex;align-items:flex-end;justify-content:center}
      .ce-named-canvas{width:54px;height:54px;object-fit:contain;image-rendering:pixelated}
      .ce-gen-canvas{width:38px;height:44px;image-rendering:pixelated}
      .ce-name{font-size:10px;font-weight:700;color:#fff;background:rgba(36,26,16,.76);padding:1px 6px;border-radius:999px;white-space:nowrap;margin-top:1px}
      .ce-name.named{background:linear-gradient(90deg,#9e6b14,#c9942a);color:#fffef5;border:1px solid #ffe49c}
      .ce-mini-bar{width:40px;height:4px;background:rgba(0,0,0,.35);border-radius:99px;overflow:hidden;margin-top:2px}
      .ce-mini-fill{height:100%;background:#66e37a}
      .ce-inspect{position:absolute;left:10px;right:10px;bottom:22px;z-index:15;background:rgba(255,250,240,.96);border:2px solid #8a6434;border-radius:14px;padding:10px;box-shadow:0 8px 20px rgba(0,0,0,.28)}
      .ce-inspect-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
      .ce-inspect-actions{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
      .ce-btn{background:#f3e1bc;border:1.5px solid #8a6434;border-radius:9px;padding:5px 9px;font-size:11px;font-weight:700;color:#3d2b15;cursor:pointer}
      .ce-btn:hover{background:#faeac7}
      .ce-btn.primary{background:#d49a2a;color:#fff;border-color:#7a520d}
      .ce-btn.danger{background:#f5d0cc;border-color:#9e3c33;color:#7a1f17}
      .ce-btn:disabled{opacity:.48;cursor:not-allowed}
      .ce-panel{padding:12px;background:#faf3e3;min-height:380px}
      .ce-card{background:#fffdf7;border:1.5px solid #d4bd94;border-radius:12px;padding:10px;margin-bottom:8px}
      .ce-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .ce-task-pills{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
      .ce-task-pill{font-size:11px;padding:3px 7px;border-radius:8px;border:1px solid #c9b084;background:#f7eed9;cursor:pointer;color:#4a351d}
      .ce-task-pill.active{background:#c98a1c;color:#fff;border-color:#7a520d;font-weight:700}
      .ce-nav{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:8px 10px 10px;background:linear-gradient(180deg,#5f9c3d 0%,#3c6b25 100%);border-top:2px solid #89c462}
      .ce-tab{background:#d4a76a;border:2px solid #754e21;border-radius:12px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;color:#2f1d0b;font-size:11px;font-weight:700;box-shadow:0 3px 0 #573815}
      .ce-tab.active{background:#ffe59e;border-color:#b35c00;transform:translateY(-2px)}
      .ce-tab span.ico{font-size:17px;line-height:1}
      .ce-toast{position:absolute;top:54px;left:50%;transform:translateX(-50%) translateY(-8px);background:rgba(34,25,15,.92);color:#fff7e0;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;opacity:0;pointer-events:none;transition:all .2s;z-index:25;white-space:nowrap;max-width:92%;overflow:hidden;text-overflow:ellipsis}
      .ce-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
      .ce-stat-line{font-size:11px;color:#5c462c;margin-top:2px}
    `;
    document.head.appendChild(st);
  }

  function stopAnim() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    movers.clear();
  }

  function startYardAnim(yardEl, s) {
    stopAnim();
    if (!yardEl) return;
    const W = Math.max(280, yardEl.clientWidth || 380);
    const H = Math.max(260, yardEl.clientHeight || 380);
    const minY = 96;
    const maxY = H - 84;

    s.units.forEach((u, idx) => {
      const el = yardEl.querySelector(`[data-uid="${u.id}"]`);
      if (!el) return;
      const x = 24 + ((idx * 73) % Math.max(120, W - 96));
      const y = minY + ((idx * 49) % Math.max(80, maxY - minY));
      const angle = Math.random() * Math.PI * 2;
      const speed = u.task === "rest" ? 0.14 : 0.32 + Math.random() * 0.25;
      movers.set(u.id, {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.55,
        phase: Math.random() * 6.28,
        el,
      });
    });

    const tick = () => {
      if (!openFlag || activeTab !== "yard") {
        rafId = null;
        return;
      }
      for (const m of movers.values()) {
        m.x += m.vx;
        m.y += m.vy;
        m.phase += 0.08;
        if (m.x < 12) {
          m.x = 12;
          m.vx = Math.abs(m.vx);
        } else if (m.x > W - 74) {
          m.x = W - 74;
          m.vx = -Math.abs(m.vx);
        }
        if (m.y < minY) {
          m.y = minY;
          m.vy = Math.abs(m.vy);
        } else if (m.y > maxY) {
          m.y = maxY;
          m.vy = -Math.abs(m.vy);
        }
        if (Math.random() < 0.008) {
          const a = Math.random() * Math.PI * 2;
          const sp = 0.24 + Math.random() * 0.28;
          m.vx = Math.cos(a) * sp;
          m.vy = Math.sin(a) * sp * 0.55;
        }
        const bob = Math.sin(m.phase) * 2.2;
        m.el.style.left = `${m.x.toFixed(1)}px`;
        m.el.style.top = `${(m.y + bob).toFixed(1)}px`;
        const wrap = m.el.querySelector(".ce-sprite-wrap");
        if (wrap) wrap.style.transform = m.vx < 0 ? "scaleX(-1)" : "scaleX(1)";
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function renderModal() {
    if (!overlayEl || !openFlag) return;
    const P = current();
    if (!eligible(P)) {
      close();
      return;
    }
    const s = state(P);
    const unrestAvg = avgUnrest(s);
    const shell = overlayEl.querySelector(".ce-shell");
    if (!shell) return;

    shell.innerHTML = `
      <div class="ce-hud">
        <button class="ce-close" data-act="close" aria-label="닫기">✕</button>
        <div class="ce-pill">☀ ${P.age}세 · Lv.${s.level}</div>
        <div class="ce-pill">⚠ 반항 ${unrestAvg}%</div>
        <div class="ce-pill">🪙 ${fmtMoney(P.money)}</div>
      </div>
      <div class="ce-toast ${toastText ? "show" : ""}">${toastText}</div>
      <div class="ce-stage" id="ceStage"></div>
      <div class="ce-nav">
        <button class="ce-tab ${activeTab === "yard" ? "active" : ""}" data-tab="yard"><span class="ico">🌿</span>정원</button>
        <button class="ce-tab ${activeTab === "work" ? "active" : ""}" data-tab="work"><span class="ico">⚒️</span>작업</button>
        <button class="ce-tab ${activeTab === "care" ? "active" : ""}" data-tab="care"><span class="ico">🍖</span>보급</button>
        <button class="ce-tab ${activeTab === "market" ? "active" : ""}" data-tab="market"><span class="ico">⛓️</span>경매</button>
        <button class="ce-tab ${activeTab === "parade" ? "active" : ""}" data-tab="parade"><span class="ico">👑</span>행차</button>
      </div>
    `;

    const stage = shell.querySelector("#ceStage");
    if (activeTab === "yard") renderYardTab(stage, P, s);
    else if (activeTab === "work") renderWorkTab(stage, P, s);
    else if (activeTab === "care") renderCareTab(stage, P, s);
    else if (activeTab === "market") renderMarketTab(stage, P, s);
    else if (activeTab === "parade") renderParadeTab(stage, P, s);

    shell.querySelector('[data-act="close"]')?.addEventListener("click", close);
    shell.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAnim();
        activeTab = btn.dataset.tab;
        renderModal();
      });
    });
  }

  function renderYardTab(stage, P, s) {
    const yard = document.createElement("div");
    yard.className = "ce-yard";
    yard.innerHTML = `
      <div class="ce-palace-bg">성지 마리조아 저택 정원 (${s.units.length}/${MAX_SLOTS})</div>
      <div class="ce-fence-top"></div>
      <div class="ce-fountain" title="정원 분수대">⛲</div>
      <div class="ce-fence-bot"></div>
    `;

    if (!s.units.length) {
      const empty = document.createElement("div");
      empty.style.cssText = "position:absolute;top:170px;left:50%;transform:translateX(-50%);background:rgba(255,250,240,.92);padding:10px 14px;border-radius:12px;border:1.5px solid #8a6434;font-size:12px;text-align:center";
      empty.textContent = "정원이 비어 있습니다. 아래 '경매' 탭에서 인원을 들여오세요.";
      yard.appendChild(empty);
    }

    for (const u of s.units) {
      const node = document.createElement("div");
      node.className = "ce-unit" + (selectedId === u.id ? " selected" : "");
      node.dataset.uid = u.id;
      node.innerHTML = `
        <div class="ce-bubble">${moodEmoji(u)}</div>
        <div class="ce-sprite-wrap"></div>
        <div class="ce-name ${u.named ? "named" : ""}">${u.name}</div>
        <div class="ce-mini-bar"><div class="ce-mini-fill" style="width:${u.stamina}%;background:${u.stamina < 30 ? "#e05a4f" : "#66e37a"}"></div></div>
      `;
      node.querySelector(".ce-sprite-wrap").appendChild(buildSpriteCanvas(u));
      node.addEventListener("click", (ev) => {
        ev.stopPropagation();
        selectedId = selectedId === u.id ? null : u.id;
        renderModal();
      });
      yard.appendChild(node);
    }

    yard.addEventListener("click", () => {
      if (selectedId) {
        selectedId = null;
        renderModal();
      }
    });

    const sel = s.units.find((u) => u.id === selectedId);
    if (sel) {
      const box = document.createElement("div");
      box.className = "ce-inspect";
      box.addEventListener("click", (e) => e.stopPropagation());
      const y = unitYield(sel, s.level);
      box.innerHTML = `
        <div class="ce-inspect-head">
          <div><b>${sel.name}</b> <span style="font-size:11px;color:#7a5a32">(${sel.trait})</span></div>
          <button class="ce-btn" data-uact="deselect">닫기</button>
        </div>
        <div class="ce-stat-line">체력 ${sel.stamina}% · 불만 ${sel.unrest}% · 현재 작업: <b>${TASKS[sel.task]?.label || "정원"}</b> (예상 ${fmtMoney(y.money)} 베리)</div>
        <div class="ce-inspect-actions">
          <button class="ce-btn" data-uact="feed">🍖 식사(5만)</button>
          <button class="ce-btn" data-uact="rest">💤 휴식</button>
          <button class="ce-btn" data-uact="work">⚒️ 작업 전환</button>
          <button class="ce-btn danger" data-uact="release">방출</button>
        </div>
      `;
      box.querySelector('[data-uact="deselect"]').addEventListener("click", () => {
        selectedId = null;
        renderModal();
      });
      box.querySelector('[data-uact="feed"]').addEventListener("click", () => {
        if ((P.money || 0) < 50000) return showToast("베리가 부족합니다.");
        P.money -= 50000;
        sel.stamina = clamp(sel.stamina + 30);
        sel.unrest = clamp(sel.unrest - 18);
        g("render");
        showToast(`${sel.name}에게 식사를 주어 체력과 불만을 다스렸습니다.`);
        renderModal();
      });
      box.querySelector('[data-uact="rest"]').addEventListener("click", () => {
        sel.task = "rest";
        showToast(`${sel.name}에게 휴식을 명했습니다.`);
        renderModal();
      });
      box.querySelector('[data-uact="work"]').addEventListener("click", () => {
        const order = ["garden", "treasure", "stone", "guard", "rest"];
        sel.task = order[(order.indexOf(sel.task) + 1) % order.length];
        showToast(`${sel.name}의 작업을 '${TASKS[sel.task].label}'으로 바꿨습니다.`);
        renderModal();
      });
      box.querySelector('[data-uact="release"]').addEventListener("click", () => {
        releaseUnit(P, s, sel.id);
        selectedId = null;
        showToast(`${sel.name}을(를) 저택에서 내보냈습니다.`);
        renderModal();
      });
      yard.appendChild(box);
    }

    stage.appendChild(yard);
    startYardAnim(yard, s);
  }

  function renderWorkTab(stage, P, s) {
    const canHarvest = s.lastHarvestAge !== P.age && s.units.length > 0;
    const totalMoney = s.units.reduce((a, u) => a + unitYield(u, s.level).money, 0);
    const totalStanding = s.units.reduce((a, u) => a + unitYield(u, s.level).standing, 0);

    const wrap = document.createElement("div");
    wrap.className = "ce-panel";
    wrap.innerHTML = `
      <div class="ce-card">
        <div class="ce-row">
          <div>
            <b>올해 저택 작업 수확</b>
            <div class="ce-stat-line">예상 수입 ${fmtMoney(totalMoney)} 베리 · 권세 +${Math.min(6, totalStanding)}</div>
          </div>
          <button class="ce-btn primary" id="ceHarvestBtn" ${canHarvest ? "" : "disabled"}>${canHarvest ? "수확하기" : "올해 완료"}</button>
        </div>
      </div>
    `;

    wrap.querySelector("#ceHarvestBtn")?.addEventListener("click", () => {
      const res = harvestNow(P);
      if (!res.ok) return showToast(res.msg);
      showToast(`수확 완료! +${fmtMoney(res.money)} 베리 · 권세 +${res.standing}`);
      renderModal();
    });

    for (const u of s.units) {
      const card = document.createElement("div");
      card.className = "ce-card";
      const y = unitYield(u, s.level);
      card.innerHTML = `
        <div class="ce-row">
          <div><b>${u.name}</b> ${u.named ? "<span style='color:#b87609;font-size:11px'>★네임드</span>" : ""} <span style="font-size:11px;color:#7a5a32">${u.trait}</span></div>
          <div style="font-size:11px;font-weight:700">${fmtMoney(y.money)} 베리</div>
        </div>
        <div class="ce-stat-line">체력 ${u.stamina}% · 불만 ${u.unrest}%</div>
        <div class="ce-task-pills">
          ${Object.values(TASKS)
            .map(
              (t) =>
                `<button class="ce-task-pill ${u.task === t.id ? "active" : ""}" data-uid="${u.id}" data-tid="${t.id}">${t.icon} ${t.label}</button>`
            )
            .join("")}
        </div>
      `;
      card.querySelectorAll("[data-tid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          u.task = btn.dataset.tid;
          renderModal();
        });
      });
      wrap.appendChild(card);
    }

    stage.appendChild(wrap);
  }

  function renderCareTab(stage, P, s) {
    const wrap = document.createElement("div");
    wrap.className = "ce-panel";
    const items = [
      {
        id: "meal",
        title: "🍖 전원 식사 배급",
        cost: 150000,
        desc: "모든 인원의 체력 +25, 불만도 -15",
        run: () => {
          s.units.forEach((u) => {
            u.stamina = clamp(u.stamina + 25);
            u.unrest = clamp(u.unrest - 15);
          });
          return "전원에게 식사를 배급했습니다.";
        },
      },
      {
        id: "feast",
        title: "🍷 고급 특식과 휴양",
        cost: 600000,
        desc: "모든 인원의 체력 +45, 불만도 -30",
        run: () => {
          s.units.forEach((u) => {
            u.stamina = clamp(u.stamina + 45);
            u.unrest = clamp(u.unrest - 30);
          });
          return "특식과 휴양으로 저택 분위기가 안정되었습니다.";
        },
      },
      {
        id: "guard",
        title: "⛓️ 해루석 경비 강화",
        cost: 500000,
        desc: "경비를 강화해 전원 불만도 -22",
        run: () => {
          s.units.forEach((u) => {
            u.unrest = clamp(u.unrest - 22);
          });
          return "경비를 강화해 반항 기운을 눌렀습니다.";
        },
      },
      {
        id: "upgrade",
        title: `⛲ 저택 정원 확장 (현재 Lv.${s.level}/3)`,
        cost: s.level === 1 ? 3000000 : 8000000,
        disabled: s.level >= 3,
        desc: s.level >= 3 ? "최고 단계에 도달했습니다." : "저택 수입 +20% · 연간 불만 증가 완화",
        run: () => {
          s.level = Math.min(3, s.level + 1);
          g("log", `성지 저택 정원을 Lv.${s.level}로 확장함`);
          return `저택 정원을 Lv.${s.level}로 확장했습니다!`;
        },
      },
    ];

    for (const it of items) {
      const card = document.createElement("div");
      card.className = "ce-card";
      card.innerHTML = `
        <div class="ce-row">
          <div>
            <b>${it.title}</b>
            <div class="ce-stat-line">${it.desc}</div>
          </div>
          <button class="ce-btn primary" ${it.disabled || (P.money || 0) < it.cost ? "disabled" : ""}>${it.disabled ? "완료" : fmtMoney(it.cost)}</button>
        </div>
      `;
      card.querySelector("button")?.addEventListener("click", () => {
        if (it.disabled || (P.money || 0) < it.cost) return;
        P.money -= it.cost;
        const msg = it.run();
        g("render");
        showToast(msg);
        renderModal();
      });
      wrap.appendChild(card);
    }

    stage.appendChild(wrap);
  }

  function renderMarketTab(stage, P, s) {
    const wrap = document.createElement("div");
    wrap.className = "ce-panel";
    const full = s.units.length >= MAX_SLOTS;
    const cost = 1500000;

    wrap.innerHTML = `
      <div class="ce-card">
        <div class="ce-row">
          <div>
            <b>샤본디 경매장 인원 영입</b>
            <div class="ce-stat-line">보유 ${s.units.length}/${MAX_SLOTS}명 · 유명 해적은 맞다이 사건에서 포획 시 자동 합류</div>
          </div>
          <button class="ce-btn primary" id="ceBuyBtn" ${full || (P.money || 0) < cost ? "disabled" : ""}>${full ? "가득 참" : fmtMoney(cost)}</button>
        </div>
      </div>
    `;

    wrap.querySelector("#ceBuyBtn")?.addEventListener("click", () => {
      const res = recruitGeneric(P);
      if (!res.ok) return showToast(res.msg);
      showToast(`${res.unit.name}(${res.unit.race})을(를) 저택에 들였습니다.`);
      renderModal();
    });

    for (const u of s.units) {
      const card = document.createElement("div");
      card.className = "ce-card";
      card.innerHTML = `
        <div class="ce-row">
          <div>
            <b>${u.name}</b> ${u.named ? "<span style='color:#b87609;font-size:11px'>★유명 해적</span>" : `<span style="font-size:11px;color:#7a5a32">(${u.race})</span>`}
            <div class="ce-stat-line">${u.trait} · 체력 ${u.stamina}% · 불만 ${u.unrest}%</div>
          </div>
          <button class="ce-btn danger" data-rel="${u.id}">방출</button>
        </div>
      `;
      card.querySelector("[data-rel]")?.addEventListener("click", () => {
        releaseUnit(P, s, u.id);
        showToast(`${u.name}을(를) 방출했습니다.`);
        renderModal();
      });
      wrap.appendChild(card);
    }

    stage.appendChild(wrap);
  }

  function renderParadeTab(stage, P, s) {
    const wrap = document.createElement("div");
    wrap.className = "ce-panel";
    const canParade = s.lastParadeAge !== P.age && s.units.length > 0;
    const namedCount = s.units.filter((u) => u.named).length;
    const unrest = avgUnrest(s);
    const riskPct = Math.max(0, Math.min(60, unrest - 35));

    wrap.innerHTML = `
      <div class="ce-card">
        <b>👑 성지 대로 행차</b>
        <div class="ce-stat-line" style="margin-top:6px">
          관리 중인 인원 ${s.units.length}명(유명 해적 ${namedCount}명)을 거느리고 성지 대로를 행차합니다.<br>
          다른 천룡인들에게 위엄을 과시해 권세와 행복을 얻습니다.
        </div>
        <div class="ce-stat-line" style="margin-top:6px;color:${riskPct > 15 ? "#a83226" : "#3a6b2c"}">
          현재 평균 불만도 ${unrest}% · 행차 중 소동 위험 약 ${riskPct}%
        </div>
        <div style="margin-top:10px">
          <button class="ce-btn primary" id="ceParadeBtn" ${canParade ? "" : "disabled"}>${canParade ? "성지 대로 행차 시작" : "올해 행차 완료"}</button>
        </div>
      </div>
    `;

    wrap.querySelector("#ceParadeBtn")?.addEventListener("click", () => {
      const res = runParade(P);
      if (!res.ok) return showToast(res.msg);
      showToast(res.msg);
      renderModal();
    });

    stage.appendChild(wrap);
  }

  /* 핵심 게임 로직 (UI 및 테스트 공용) */
  function harvestNow(P = current()) {
    if (!eligible(P)) return { ok: false, msg: "천룡인 상태가 아닙니다." };
    const s = state(P);
    if (!s.units.length) return { ok: false, msg: "작업할 인원이 없습니다." };
    if (s.lastHarvestAge === P.age) return { ok: false, msg: "올해 수확을 이미 마쳤습니다." };
    s.lastHarvestAge = P.age;

    let money = 0;
    let stGain = 0;
    const guards = s.units.filter((u) => u.task === "guard").length;
    const relief = Math.min(8, guards * 3 + (s.level - 1) * 2);

    for (const u of s.units) {
      const y = unitYield(u, s.level);
      money += y.money;
      stGain += y.standing;
      const t = TASKS[u.task] || TASKS.garden;
      u.stamina = clamp(u.stamina + t.stamina);
      const unrestDelta = t.unrest > 0 ? Math.max(1, t.unrest - relief) : t.unrest;
      u.unrest = clamp(u.unrest + unrestDelta);
    }

    stGain = Math.min(6, stGain);
    P.money = (P.money || 0) + money;
    if (stGain > 0) g("gainStanding", stGain);
    g("log", `저택 작업 수확으로 ${fmtMoney(money)} 베리를 얻음`);
    g("render");
    return { ok: true, money, standing: stGain };
  }

  function recruitGeneric(P = current()) {
    if (!eligible(P)) return { ok: false, msg: "천룡인 상태가 아닙니다." };
    const s = state(P);
    if (s.units.length >= MAX_SLOTS) return { ok: false, msg: "저택 정원이 가득 찼습니다." };
    const cost = 1500000;
    if ((P.money || 0) < cost) return { ok: false, msg: "베리가 부족합니다." };

    const used = new Set(s.units.map((u) => u.name));
    const candidates = GENERIC_POOL.filter((x) => !used.has(x.name));
    const tpl = candidates.length ? candidates[ri(0, candidates.length - 1)] : GENERIC_POOL[ri(0, GENERIC_POOL.length - 1)];
    P.money -= cost;
    P.flags.nobleOwnedSlave = true;
    const unit = makeUnit({ ...tpl, task: "garden" });
    s.units.push(unit);
    g("log", `경매장에서 ${unit.name}(${unit.race})을(를) 저택에 들임`);
    g("render");
    return { ok: true, unit };
  }

  function releaseUnit(P, s, uid) {
    const idx = s.units.findIndex((u) => u.id === uid);
    if (idx < 0) return false;
    const [removed] = s.units.splice(idx, 1);
    if (removed.named && Array.isArray(P.flags?.celExt?.slaves)) {
      P.flags.celExt.slaves = P.flags.celExt.slaves.filter((x) => x !== removed.name);
    }
    g("log", `저택에서 ${removed.name}을(를) 내보냄`);
    g("render");
    return true;
  }

  function runParade(P = current()) {
    if (!eligible(P)) return { ok: false, msg: "천룡인 상태가 아닙니다." };
    const s = state(P);
    if (!s.units.length) return { ok: false, msg: "행차에 데려갈 인원이 없습니다." };
    if (s.lastParadeAge === P.age) return { ok: false, msg: "올해 행차는 이미 마쳤습니다." };
    s.lastParadeAge = P.age;

    const namedCount = s.units.filter((u) => u.named).length;
    const unrest = avgUnrest(s);
    const risk = Math.max(0, Math.min(0.6, (unrest - 35) / 100));

    s.units.forEach((u) => {
      u.stamina = clamp(u.stamina - 10);
      u.unrest = clamp(u.unrest + 6);
    });

    if (Math.random() < risk) {
      const dmg = ri(6, 14);
      P.health = Math.max(1, (P.health || 50) - dmg);
      g("gainStanding", -3);
      g("log", "성지 행차 도중 불만이 터져 소동이 벌어짐");
      g("render");
      return { ok: true, incident: true, msg: `행차 중 소동 발생! 체력 -${dmg}, 권세 -3` };
    }

    const stGain = Math.min(8, 2 + Math.floor(s.units.length / 2) + namedCount * 2);
    const hapGain = Math.min(8, 3 + namedCount);
    g("gainStanding", stGain);
    P.happiness = clamp((P.happiness || 50) + hapGain);
    P.flags.cruel = (P.flags.cruel || 0) + 1;
    g("log", `성지 대로를 행차해 천룡인의 위엄을 과시함`);
    g("render");
    return { ok: true, incident: false, standing: stGain, happiness: hapGain, msg: `성지 행차 성공! 권세 +${stGain} · 행복 +${hapGain}` };
  }

  /* 연간 자동 결산 (index.html의 해 넘김에서 호출) */
  function annual(P = current()) {
    if (!eligible(P)) return 0;
    const s = state(P);
    if (!s.units.length) return 0;

    // 불만이 극에 달한(95 이상) 인원 탈출 체크
    const escaped = [];
    for (const u of [...s.units]) {
      if (u.unrest >= 95 && Math.random() < 0.45) {
        escaped.push(u);
        s.units = s.units.filter((x) => x.id !== u.id);
        if (u.named && Array.isArray(P.flags?.celExt?.slaves)) {
          P.flags.celExt.slaves = P.flags.celExt.slaves.filter((nm) => nm !== u.name);
        }
      }
    }
    if (escaped.length) {
      g("gainStanding", -4 * escaped.length);
      g("log", `불만이 쌓인 ${escaped.map((x) => x.name).join("·")} 탈출함`);
    }

    // 올해 직접 수확하지 않았다면 절반 규모로 자동 정산
    if (s.lastHarvestAge !== P.age && s.units.length) {
      let autoMoney = 0;
      const guards = s.units.filter((u) => u.task === "guard").length;
      const relief = Math.min(8, guards * 3 + (s.level - 1) * 2);
      for (const u of s.units) {
        const y = unitYield(u, s.level);
        autoMoney += Math.round(y.money * 0.5);
        const t = TASKS[u.task] || TASKS.garden;
        u.stamina = clamp(u.stamina + Math.round(t.stamina * 0.6));
        const du = t.unrest > 0 ? Math.max(1, Math.round(t.unrest * 0.6) - relief) : Math.round(t.unrest * 0.6);
        u.unrest = clamp(u.unrest + du);
      }
      P.money = (P.money || 0) + autoMoney;
      return autoMoney;
    }
    return 0;
  }

  function open() {
    const P = current();
    if (!eligible(P)) return false;
    injectStyles();
    state(P);
    openFlag = true;
    activeTab = "yard";
    selectedId = null;

    if (!overlayEl) {
      overlayEl = document.createElement("div");
      overlayEl.className = "ce-backdrop";
      overlayEl.innerHTML = `<div class="ce-shell"></div>`;
      overlayEl.addEventListener("click", (e) => {
        if (e.target === overlayEl) close();
      });
      document.body.appendChild(overlayEl);
    }
    overlayEl.style.display = "flex";
    renderModal();
    return true;
  }

  function close() {
    openFlag = false;
    stopAnim();
    if (overlayEl) overlayEl.style.display = "none";
  }

  function refresh() {
    if (typeof document === "undefined") return;
    const btn = document.getElementById("celestialEstateBtn");
    if (!btn) return;
    const P = current();
    const show = eligible(P);
    btn.hidden = !show;
    if (show) {
      const s = state(P);
      btn.textContent = `🏰 저택 관리 (${s.units.length})`;
    } else if (openFlag) {
      close();
    }
  }

  function sync(P = current()) {
    if (!eligible(P)) return;
    state(P);
    refresh();
  }

  const api = {
    MAX_SLOTS,
    TASKS,
    NAMED_META,
    eligible,
    state,
    sync,
    refresh,
    open,
    close,
    isOpen: () => openFlag,
    harvestNow,
    recruitGeneric,
    releaseUnit,
    runParade,
    annual,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CelestialEstate = api;
})(globalThis);
