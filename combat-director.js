/* combat-director.js — haejeoklife-front 전략 전투 관리 모듈 v1.0.0
 * 연결: index.html에서 전략 전투 함수들이 정의된 첫 inline <script>의
 * 닫는 태그 직후, <script id="life-saga"> 전에 다음 한 줄을 추가:
 *   <script src="combat-director.js?v=1"></script>
 * 기존 tac* 엔진, 전투 결과/보상, 저장, 기술 해금 및 쿨타임을 유지한다.
 * Node에서는 require()로 순수 규칙과 install(engine)을 테스트할 수 있다.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.CombatDirector = api; api.install(root); }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  const CONFIG = Object.freeze({ stallTurns: 3, pressureInterval: 2, progressRatio: .40,
    guardPierce: .20, maxGuardPierce: .40, lateTurn: 9, comboBonus: .12,
    quickOdds: .90, quickGap: 30, quickMaxHpReduction: .30 });
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const num = x => Number.isFinite(x) ? x : 0;
  const active = st => st.tier !== 'normal' && !st.sparring;
  const offensive = a => !!a && num(a.dmg) >= .6 && !a.item;
  const defensive = a => !!a && !!(a.block || a.evade || a.heal || a.focus || a.critNext || a.buffNext || a.intimidate || a.freeze || a.weakenFoe || a.counter);
  const profiles = [
    { id:'mihawk', name:/미호크|세계 최강의 검사(?!를 노리는)/, trait:'흑도의 압박: 소극적 행동이 이어지면 방어를 꿰뚫는 검격을 예고한다.', response:'흑도의 압박', pierce:.35 },
    { id:'akainu', name:/아카이누/, trait:'마그마 압박: 오래 버티면 화상을 동반한 공격을 예고한다. 회피나 빠른 공격이 유리하다.', response:'마그마 압박', burn:[.16,2] },
    { id:'kizaru', name:/키자루/, trait:'빛의 추격: 소극적 행동이 이어지면 연타로 추격한다. 연타 방어와 반격이 유리하다.', response:'빛의 추격', hits:3 },
    { id:'kaido', kind:'kaido', trait:'용의 압박: 전투 진척이 없으면 곤봉 압박이 강해진다.', response:'용의 압박', pierce:.25, late:true },
    { id:'bigmom', kind:'bigmom', trait:'식탐의 압박: 소극적인 장기전에서 공격이 강해진다.', response:'식탐의 압박', late:true },
    { id:'katakuri', kind:'katakuri', trait:'미래 예지: 이미 사용한 공격의 반복 간파에 더해 소극적 장기전도 견제한다.', response:'미래를 읽은 추격', hits:2 },
    { id:'teach', kind:'teach', trait:'어둠의 압박: 강화만 반복하면 기존 블랙 홀 외에도 추격 공격이 예고된다.', response:'어둠의 추격', pierce:.20 },
    { id:'shanks', kind:'shanks', trait:'패왕의 압박: 소극적 행동을 오래 이어가면 추격 검격을 예고한다.', response:'패왕의 압박', pierce:.25 },
    { id:'whitebeard', kind:'whitebeard', trait:'진동의 압박: 오래 버티면 일부 방어를 관통하는 공격을 예고한다.', response:'진동의 압박', pierce:.30 },
    { id:'luffy', kind:'luffy', trait:'고무의 추격: 낮은 체력에서 소극적인 상대를 연타로 추격한다.', response:'고무의 추격', hits:3, lowHp:true },
  ];
  const generic = {id:'generic', trait:'장기전 견제: 소극적인 행동으로 피해를 주지 못하면 적이 추격한다.', response:'압박 공격', pierce:CONFIG.guardPierce};
  function profile(st) { return profiles.find(p => p.name ? p.name.test(String(st.foe)) : p.kind === st.kind) || generic; }
  function state(st) {
    return st.combatDirector || (st.combatDirector = { stall:0, link:null, previous:null, lastPressure:-99, quick:false });
  }
  // 매 라운드의 실제 진척(반격·지속 피해·차지 포함)을 계산한다. 단계 전환은 진척으로 인정.
  function advance(st) {
    const d = state(st), prev = d.previous;
    if (!prev) return;
    const changedPhase = st.phase !== prev.phase;
    const damage = changedPhase ? prev.hp : Math.max(0, prev.hp - st.ehp);
    const progress = changedPhase || damage >= Math.max(1, Math.ceil(st.A0 * CONFIG.progressRatio));
    d.stall = progress ? 0 : prev.defensive ? Math.min(8,d.stall+1) : Math.max(0,d.stall-1);
    d.link = { id:prev.id, group:prev.group, burn:prev.burn && damage>0,
      hit:prev.directHit === undefined ? damage>0 : prev.directHit, guarded:prev.guarded && prev.incoming && !changedPhase };
    d.previous = null;
  }
  function pressureDue(st, d, pr) {
    if (!active(st) || st.turn < 4 || st.turn-d.lastPressure < CONFIG.pressureInterval) return false;
    // 이무의 충전, 세라핌의 3턴 불꽃 등 원작 고유 패턴은 덮어쓰지 않는다.
    if (st.kind === 'imu' || st.kind === 'wani' || st.flags?.charged) return false;
    const threshold = pr.late && st.turn>=CONFIG.lateTurn ? 2 : pr.lowHp && st.ehp<=st.emax*.35 ? 2 : CONFIG.stallTurns;
    return d.stall >= threshold;
  }
  function adjustIntent(st, intent, makeIntent) {
    const d = state(st), pr = profile(st);
    if (!pressureDue(st,d,pr)) return intent;
    // 기존 강공/특수기 연속 사용 제한과 예고된 기술을 보존. 준비/방어 턴만 추격으로 전환.
    if (intent.kind === 'heavy' || intent.kind === 'special' || (intent.kind==='buff' && (intent.eff?.str || intent.note?.includes('예고')))) return intent;
    const extra = { ...(intent.eff || {}) };
    const pierce = Math.max(num(extra.guardPierce),pr.pierce || CONFIG.guardPierce);
    if (!pr.hits) extra.guardPierce = Math.min(CONFIG.maxGuardPierce,pierce);
    if (pr.burn && !extra.burn) extra.burn = pr.burn.slice();
    const note = '장기전 견제: 공격으로 진척을 내면 압박이 해제된다. 회피·반격도 유효하다.';
    let next;
    if (intent.kind === 'atk' && intent.hits) {
      const hits = Math.max(intent.hits,pr.hits || 1);
      const scale = pr.late ? 1.10 : 1.05;
      next = {...intent, name:pr.response+' — '+intent.name, hits,
        dmg:Math.max(1,Math.round(intent.dmg*intent.hits*scale/hits)), eff:extra,
        note:[intent.note,note].filter(Boolean).join(' · ')};
    } else if (intent.kind === 'block' && !intent.eff?.parry && !intent.eff?.dodge) {
      next = makeIntent(st,'atk',pr.response,{m:1.0,hits:pr.hits||1,eff:extra,note});
    } else return intent;
    d.lastPressure = st.turn;
    return next;
  }
  // 기술을 새로 해금하거나 기존 피해를 일괄 하향하지 않고, 다른 기술로 연결하는 보상만 추가.
  function combo(st,a) {
    if (!active(st) || !offensive(a)) return null;
    const l = state(st).link;
    if (!l || l.id===a.id || a.chainMult || a.evade || a.block || a.heal) return null;
    if (l.id==='shigan' && l.hit && (a.slash || a.id==='gap' || a.id==='strong')) return '지건으로 만든 빈틈';
    if (l.id==='slash' && l.hit && a.group==='sword') return '검술 연계';
    if (l.id==='mentor_black_leg' && l.hit && ['strong','arm','mentor_honesty_impact'].includes(a.id)) return '발차기 후 강타';
    if (['guard','tekkai'].includes(l.id) && l.guarded && a.id==='gap') return '방어 후 빈틈 공략';
    if (l.burn && a.pierce) return '지속 피해 후 관통';
    return null;
  }
  function quickReduction(info, ab, st) {
    if (st.tier !== 'normal' || st.kind || st.calibrating || info.sparring || info.swordDuel || info.allyCanon || info.nonFatal || info.sulong || !Number.isFinite(info.ch) || !Number.isFinite(st.fp) || !Number.isFinite(ab.combat) || info.ch < CONFIG.quickOdds || ab.combat-st.fp < CONFIG.quickGap) return 0;
    return clamp(.15+(ab.combat-st.fp-CONFIG.quickGap)*.005, .15, CONFIG.quickMaxHpReduction);
  }
  const required = ['tacNextIntent','tacI','tacOutMult','tacActionList','tacPlayerAct','tacNewState','tacTraitFor','tacLog'];
  const installed = new WeakSet();
  function install(engine) {
    if (!engine || installed.has(engine)) return true;
    const missing = required.filter(k=>typeof engine[k]!=='function');
    if (missing.length) { if(typeof console!=='undefined') console.warn('[CombatDirector] 연결 실패: '+missing.join(', ')); return false; }
    const original = Object.fromEntries(required.map(k=>[k,engine[k]]));
    engine.tacNextIntent = function(st,rng) {
      advance(st);
      const it = original.tacNextIntent.call(this,st,rng);
      return adjustIntent(st,it,original.tacI.bind(this));
    };
    engine.tacOutMult = function(st,a) {
      return original.tacOutMult.call(this,st,a)*(combo(st,a)?1+CONFIG.comboBonus:1);
    };
    engine.tacActionList = function(st) {
      return original.tacActionList.call(this,st).map(a=>{
        const c=combo(st,a);
        return c ? {...a,desc:(a.desc||'')+' · '+c+' 피해 +'+Math.round(CONFIG.comboBonus*100)+'%'} : a;
      });
    };
    engine.tacPlayerAct = function(st,id,rng,selected=null) {
      const a=selected?.id===id ? selected : engine.tacActionList(st).find(x=>x.id===id);
      const prev=a?{id:a.id,group:a.group,burn:!!a.burn,defensive:defensive(a)||!offensive(a),guarded:!!a.block,incoming:!!st.intent?.hits,hp:st.ehp,phase:st.phase}:null;
      const c=combo(st,a);
      const ok=original.tacPlayerAct.call(this,st,id,rng,selected);
      if (ok && prev) {
        prev.directHit = num(st.lastActionDamage) > 0 || (st.phase === prev.phase && st.ehp < prev.hp) || st.phase !== prev.phase;
        state(st).previous=prev;
        if(c) original.tacLog(st,'🔗 '+c+' — 피해 +'+Math.round(CONFIG.comboBonus*100)+'%');
      }
      return ok;
    };
    engine.tacNewState = function(info,ab,k,rng,sim,calibrating=false) {
      const st=original.tacNewState.call(this,info,ab,k,rng,sim,calibrating);
      const reduction=quickReduction(info,ab,st);
      if(reduction && st.phases?.length===1) {
        const hp=Math.max(1,Math.round(st.emax*(1-reduction)));
        st.phases[0].hp=st.emax=st.ehp=hp;
        state(st).quick=true;
        original.tacLog(st,'⚡ 압도적 전력 차이 — 간소화 전투 (적 체력 -'+Math.round(reduction*100)+'%)');
      }
      return st;
    };
    engine.tacTraitFor = function(st) {
      const base=original.tacTraitFor.call(this,st);
      if(!active(st) || ['imu','wani'].includes(st.kind)) return base;
      return [base,profile(st).trait].filter(Boolean).join(' · ');
    };
    installed.add(engine);
    return true;
  }
  return Object.freeze({VERSION,CONFIG,install,profile,state,advance,adjustIntent,combo,quickReduction});
});
