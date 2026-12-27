(() => {
  "use strict";
  const profiles = new Map();
  const cooldown = 4;
  const limit = 3;
  let generalStages = [];
  const roles = new Set(["지인", "친구", "단짝", "동료", "라이벌", "스승", "제자", "원수", "적대"]);
  const npcKey = /^(?:npc_reunion_|npc_duel_|npc_enemy_)(.+)$/;
  const majorNpcKey = /^(?:saga_)?(?:rival_|rivalfinal_|teacher_|disciple_|spared_)/;
  const scale = n => Math.max(0, Math.min(100, n));
  function state(n) {
    const d = n.dialogue ||= {};
    d.trust = scale(Number.isFinite(d.trust) ? d.trust : (profiles.get(n.dialogueProfile)?.initialTrust ?? 50));
    d.visits = Number.isFinite(d.visits) ? d.visits : 0;
    d.stages = Array.isArray(d.stages) ? d.stages : [];
    d.usedAt ||= {};
    d.history = Array.isArray(d.history) ? d.history : [];
    d.conflicts = Math.max(0, Number(d.conflicts) || 0);
    if (!Number.isFinite(d.firstVisitAge)) {
      const ages = [d.lastVisitAge, ...Object.values(d.usedAt)].filter(Number.isFinite);
      if (ages.length) d.firstVisitAge = Math.min(...ages);
    }
    if (n.role === "연인" && !Number.isFinite(d.datingAge))
      d.datingAge = d.usedAt["stage:dating"] ?? Math.max(0, p.age - 2);
    return d;
  }
  function relationshipStage(n) {
    const d = n.dialogue;
    if (n.role === "배우자" && p.spouseId === n.id) return "부부";
    if (n.role === "연인" && p.saga?.loverId === n.id) return "연인";
    if (n.role === "전 배우자" || d.separated) return "이별한 사이";
    if (n.dialogueProfile === "zoro" && window.ZoroRoute) return window.ZoroRoute.stage(n);
    if (n.rel >= 65 && d.trust >= 65) return "마음을 열기 시작한 상대";
    if (n.rel >= 52 && d.trust >= 56) return "신뢰할 수 있는 지인";
    return "경계하는 외부인";
  }
  function recordRelationship(n, kind, detail) {
    const d = state(n);
    d.history.push({ age: p.age, kind, detail });
    if (d.history.length > 24) d.history.splice(0, d.history.length - 24);
  }
  function changeBond(n, role) {
    if (n.role !== role) (n.bondHist ||= []).push({ a: realAge(), from: n.role, to: role });
    n.role = role;
    if (role === "연인") {
      n.title = null;
      (p.saga ||= {}).loverId = n.id;
      p.saga.loverSince = realAge();
      const d = state(n);
      d.datingAge = p.age; d.separated = false;
    }
  }
  function noteConflict(n, delta, detail) {
    if (!profiles.get(n?.dialogueProfile)?.relationship) return;
    const d = state(n);
    d.conflicts = Math.max(0, d.conflicts + delta);
    d.trust = scale(d.trust + (delta > 0 ? -5 : 3));
    recordRelationship(n, delta > 0 ? "갈등" : "화해", detail);
  }
  function separated(n, kind) {
    const profile = profiles.get(n?.dialogueProfile);
    if (!profile?.relationship) return;
    const d = state(n);
    d.separated = true; d.separatedAge = p.age; d.datingAge = null; d.conflicts = 0;
    d.trust = scale(d.trust - 18);
    if (p.saga?.loverId === n.id) p.saga.loverId = null;
    profile.relationship.onSeparate?.({ p, n, data: d });
    recordRelationship(n, kind, n.name + "와 관계가 끝남");
  }
  function romanceEnabled(n){
    return p.dream?.id==="romance"&&p.dream.status!=="포기" || !!window.SideDream?.has("romance") ||
      !!(n?.dialogueProfile&&window.FamilyRoute?.supports(n.dialogueProfile)) ||
      !!(p.flags?.storyFinale?.completed&&!p.flags.storyFinale.terminal&&p.flags.storyHancockRomance&&n?.dialogueProfile==="hancock");
  }
  function relationshipActions(ctx, config) {
    const { n, data: d } = ctx;
    const current = () => n.role === "연인" && p.saga?.loverId === n.id;
    const married = () => n.role === "배우자" && p.spouseId === n.id;
    const eligibilityReason = () => {
      if (p.age < 18 || n.age / (n.scale || 1) < 18) return "성인이 된 뒤 고백할 수 있습니다.";
      if (!romanceEnabled(n) &&
          !(config.allowExistingWithoutDream && (current() || married()))) return "꿈 '뜨거운 사랑하기' 또는 '가족을 지키기'가 필요합니다.";
      const sp = npcById(p.spouseId);
      if (sp?.alive && sp.role === "배우자" && sp.id !== n.id) return "현재 배우자가 있습니다.";
      if (!config.eligible(ctx)) return config.ineligibleReason?.(ctx) || "현재 관계에서는 연애할 수 없습니다.";
      return "";
    };
    const eligible = () => !eligibilityReason();
    const singleReason = () => {
      const why = eligibilityReason();
      if (why) return why;
      const lv = npcById(p.saga?.loverId);
      if (lv?.alive && lv.role === "연인" && lv.id !== n.id) return "현재 연인 " + lv.name + "와의 관계를 먼저 정리해야 합니다.";
      return "";
    };
    const single = () => !current() && !married() && !singleReason();
    const elapsed = () => p.age - (d.firstVisitAge ?? p.age);
    const threshold = () => config.thresholds(ctx);
    const ready = kind => p.age - (d.usedAt["relationship:" + kind] ?? -Infinity) >= 2;
    const say = (id, fallback) => config.lines?.[id] || fallback;
    const remaining = (age, years) => Math.max(0, years - (p.age - (age ?? -Infinity)));
    const attemptReason = () => {
      const reason = singleReason();
      if (reason) return reason;
      const wait = Math.max(remaining(d.usedAt["relationship:confess"], 2), remaining(d.separatedAge, 2));
      if (wait) return "다시 고백하려면 " + wait + "년 더 기다려야 합니다.";
      if (!config.allowEarlyConfession && (n.rel < 50 || d.trust < 52)) return "고백을 시도하려면 호감도 50, 신뢰도 52가 필요합니다.";
      return "";
    };
    const confessionStatus = () => {
      if (current() || married()) return "";
      const reason = attemptReason();
      const t = threshold();
      const rel = Math.max(t.rel, d.separated || n.role === "전 배우자" ? 80 : 0);
      const trust = Math.max(t.trust, d.separated || n.role === "전 배우자" ? 80 : 0);
      const needed = [];
      if (n.rel < rel) needed.push("호감도 " + rel);
      if (d.trust < trust) needed.push("신뢰도 " + trust);
      if (elapsed() < t.minYears) needed.push("첫 만남 후 " + (t.minYears - elapsed()) + "년 더");
      if (d.conflicts > 1) needed.push("갈등 해소");
      const hint = needed.length ? "고백 성공 조건: " + needed.join(" · ") : "고백 성공 조건 충족";
      return (reason ? "고백 제한: " + reason + "\n" : "") + hint;
    };
    const reject = (kind, line) => ({
      reply: line, rel: -3, trust: -2, complete: () => {
        d.usedAt["relationship:" + kind] = p.age;
        recordRelationship(n, kind === "confess" ? "고백 거절" : "청혼 거절", line);
        log(n.name + wa(n.name) + " 아직 마음이 맞지 않음");
      }
    });
    const relationship = { label: "서로의 관계에 대해 이야기하기", cooldown: 1,
      when: () => single() || current() || married(),
      options: [
        { id: "confess", label: () => d.separated || n.role === "전 배우자" ? "다시 만나고 싶다고 고백한다" : (config.confessLabel || n.name + "에게 마음을 고백한다"),
          when: () => single() && !attemptReason(),
          resolve: () => {
            const t = threshold();
            if (n.rel < t.rel || d.trust < t.trust || d.conflicts > 1 || elapsed() < t.minYears ||
                ((d.separated || n.role === "전 배우자") && (n.rel < 80 || d.trust < 80)))
              return reject("confess", say("reject", "아직은 그 마음에 답할 준비가 되지 않았어."));
            return { reply: say("accept", "나도 같은 마음이야."), rel: 3, trust: 2,
              notice: "♥ " + n.name + "와 연인이 되었습니다",
              complete: () => {
                changeBond(n, "연인"); d.usedAt["relationship:confess"] = p.age;
                recordRelationship(n, "연애", "서로의 마음을 확인함");
                log(n.name + wa(n.name) + " 연인이 됨"); render();
              }};
          }},
        { id: "propose", label: () => config.proposeLabel || n.name + "에게 청혼한다", when: () => current() && eligible() && ready("propose"),
          resolve: () => {
            const t = threshold();
            if (n.rel < (t.marryRel ?? 90) || d.trust < (t.marryTrust ?? 85) ||
                p.age - (d.datingAge ?? p.age) < 2 || elapsed() < t.minYears + 2 || d.conflicts > 0)
              return reject("propose", say("wait", "조금 더 함께할 시간이 필요해."));
            return { reply: say("marry", "좋아. 함께 살아가자."),
              complete: () => {
                if (marry(n, { preserveIdentity: true }) === false) return;
                (n.bondHist ||= []).push({ a: realAge(), from: "연인", to: "배우자" });
                if (p.saga?.loverId === n.id) p.saga.loverId = null;
                d.separated = false; d.marriageAge = p.age;
                recordRelationship(n, "결혼", "평생을 함께하기로 약속함");
                config.onMarry?.(ctx); render();
              }, notice: () => p.spouseId === n.id ? "♥ " + n.name + "와 결혼했습니다" : undefined };
          }},
        { label: "상대의 마음을 믿고 불안했던 이유를 말한다",
          when: () => current() || married() || (single() && d.conflicts > 0),
          resolve: () => ({ reply: say("repair", "솔직하게 말해 줘서 고마워."), rel: 2, trust: 3,
            complete: () => { if (d.conflicts > 0) noteConflict(n, -1, "서로의 입장을 듣고 화해함"); } }) },
        { label: "다른 사람과 친하게 지내지 말라고 요구한다", when: () => current() || married(),
          resolve: () => ({ reply: say("jealous", "내 마음을 믿지 못한다는 말이야?"), rel: -7,
            complete: () => noteConflict(n, 1, "질투 때문에 서로 다툼") }) },
        { label: "우리 관계를 여기서 끝내자고 말한다", when: () => current() || married(),
          resolve: () => ({ reply: say("separate", "그 말이 진심이라면 더 붙잡지 않겠어."), rel: -22,
            complete: () => {
              const wasMarried = married();
              changeBond(n, wasMarried ? "전 배우자" : "지인"); n.title = null;
              if (wasMarried) { p.spouseId = null; p.partner = null; failRecord("이혼"); }
              p.happiness -= 8; separated(n, wasMarried ? "이혼" : "이별");
              log(n.name + wa(n.name) + (wasMarried ? " 이혼함" : " 헤어짐")); render();
            }}) },
      ] };
    // NPC-initiated confession must obey exactly the same gates as player confession.
    relationship.vnAllowed = () => single() || current() || married();
    relationship.vnConfessReady = () => {
      if (!single() || attemptReason()) return false;
      const t=threshold();
      const rel=Math.max(t.rel,d.separated || n.role === "전 배우자" ? 80 : 0);
      const trust=Math.max(t.trust,d.separated || n.role === "전 배우자" ? 80 : 0);
      return n.rel>=rel && d.trust>=trust && d.conflicts<=1 && elapsed()>=t.minYears;
    };
    if (config.directMilestones) {
      relationship.direct = relationship.options.filter(o => o.id === "confess" || o.id === "propose");
      relationship.options = relationship.options.filter(o => !relationship.direct.includes(o));
      relationship.status = confessionStatus;
    }
    return relationship;
  }
  const giftCost = 15000;

  function register(profile) {
    const storyCount = profile.scenes.length + (profile.stages || []).length + (profile.storyScenes || []).length + (profile.relationship ? 2 : 0);
    if (!profile.id || profiles.has(profile.id) || storyCount > 10 ||
        new Set((profile.stages || []).map(stage => stage.id)).size !== (profile.stages || []).length) {
      throw new Error("Invalid NPC dialogue profile: " + profile.id);
    }
    profiles.set(profile.id, profile);
  }

  function free() {
    return p && !p.flags?.tokiFuture && p.age >= 16 && p.job !== "노예" && p.job !== "수감자" &&
      !p.flags.impelDown && !p.flags.pendingDeath && !finished;
  }

  // 연애 꿈은 기존 확률을 유지하고, 다른 꿈은 우연한 미연시 만남을 기존의 40%로 낮춘다.
  // 이미 맺어진 관계 및 명시적으로 선택한 연애·가족 대상은 기존 우선권을 유지한다.
  // 후보 생성·재회·병렬 사건이 같은 해에 중복으로 추첨하지 않도록 기록한다.
  function romanceEncounterAllowed(profile,n) {
    if (!profile?.relationship) return true;
    if (n?.alive && ((n.role === "연인" && p.saga?.loverId === n.id) || (n.role === "배우자" && p.spouseId === n.id))) return true;
    if (profile.id === "hancock" && p.flags?.storyFinale?.completed && !p.flags.storyFinale.terminal && p.flags.storyHancockRomance) return true;
    if (window.FamilyRoute?.priority() === profile.id) return true;
    const main = p.dream?.id === "romance" && p.dream.status !== "포기";
    const pursuing = main || !!window.SideDream?.has("romance");
    const selected = pursuing && p.flags?.romanceInterest;
    // 곁꿈이면 마지막 만남에서 5년이 지난 해에만 반드시 만나고, 그 사이에는 보통 확률로 만난다.
    if (selected === profile.id && (main || window.SideDream?.due("romance"))) return true;
    const base = (typeof profile.encounterChance === "function" ? profile.encounterChance({p,n}) : profile.encounterChance) ?? .10;
    const normalChance = window.FamilyRoute?.supports(profile.id) ? Math.max(.25, base) : base;
    const chance = selected && selected !== profile.id ? Math.min(.05, base) : pursuing ? normalChance : normalChance * .40;
    const rolls = p.flags.romanceEncounterRolls ||= {};
    // Keep the roll stable across generation, display and reload; invalidate an old policy when the target changes.
    if (rolls[profile.id]?.age !== p.age || rolls[profile.id]?.chance !== chance)
      rolls[profile.id] = {age:p.age,chance,ok:Math.random()<chance};
    return rolls[profile.id].ok;
  }

  function available(profile, n) {
    if (!free()) return false;
    // 원작 인물로 살기: 내가 그 인물이면 그 인물과의 대화·연애 장면은 없다.
    if (window.CanonLife?.isSelf?.(p, profile?.id)) return false;
    if (profile?.relationship && window.FamilyRoute?.priority()===profile.id && !profile.visitLimit)
      return p.age-(n?.dialogue?.lastVisitAge??-Infinity)>=1;
    if (profile?.visitLimit) {
      const max=profile.visitLimit({p,n});
      const visits=n?.dialogue?.lastVisitAge===p.age?(n.dialogue.visitsThisAge??1):0;
      return visits<max;
    }
    // Annual invitations are profile-local: unrelated conversations must not block them.
    if (profile?.annualInvitation?.({ p, n }) || (profile && window.RomanceRoute?.priorityProfile() === profile.id))
      return p.age - (n?.dialogue?.lastVisitAge ?? -Infinity) >= 1;
    // A different NPC conversation must not remove a scheduled romance meeting.
    if (profile?.relationship)
      return p.age - (n?.dialogue?.lastVisitAge ?? -Infinity) >= cooldown;
    return p.age - (p.flags.npcDialogueAge ?? -Infinity) >= cooldown;
  }


  // 한 해에 같은 연애 대상과 만나는 장면(대화 접견·병렬 사건·예약 장면·재회)은 최대 2번이다.
  // 두 번째 만남은 12%만 열리고, 그 추첨은 한 해에 한 번만 해서 저장·재로드에도 같은 결과가 나온다.
  // 에이스는 자체 규칙(visitLimit)으로 같은 기준을 쓰므로 여기서는 건너뛴다.
  const YEAR_MEET_CAP=2, YEAR_MEET_SECOND=.12;
  const yearGuarded=profile=>!!profile?.relationship&&!profile.visitLimit;
  function yearMeetCount(n){const m=n?.dialogue?.yearMeet;return m?.age===p.age?m.count:0;}
  function yearGate(profile,n,restore) {
    if(!yearGuarded(profile))return true;
    const c=yearMeetCount(n);
    if(c<1)return true;
    if(c>=YEAR_MEET_CAP)return false;
    if(restore)return true;
    const m=n?.dialogue?.yearMeet;
    if(!m)return false;
    if(typeof m.roll!=="boolean")m.roll=Math.random()<YEAR_MEET_SECOND;
    return m.roll;
  }
  function noteYearMeet(profile,n,scene) {
    if(!yearGuarded(profile)||!n?.dialogue||scene?._yearCounted)return;
    if(scene)scene._yearCounted=true;
    const d=n.dialogue,m=d.yearMeet;
    d.yearMeet=m?.age===p.age?{...m,count:m.count+1}:{age:p.age,count:1};
  }
  // 장면을 내보낼 때와 보여 줄 때 모두 같은 상한을 확인하고, 선택하면 횟수를 센다.
  function yearGuard(profile,n,scene,restore) {
    if(!scene||!yearGuarded(profile)||scene._yearGuard)return scene;
    if(!yearGate(profile,n,restore))return null;
    scene._yearGuard=true;
    const prior=scene.callbackValid;
    scene.callbackValid=function(){return (!prior||prior.apply(this,arguments))&&(scene._yearCounted||yearGate(profile,findNpc(profile),restore));};
    if(Array.isArray(scene.choices))for(const c of scene.choices){
      if(typeof c.run==="function"){const run=c.run;c.run=function(){noteYearMeet(profile,findNpc(profile)||n,scene);return run.apply(this,arguments);};}
    }
    return scene;
  }

  function findNpc(profile) {
    return (p.npcs || []).find(n => n.dialogueProfile === profile.id) ||
      (p.npcs || []).find(n => profile.name === n.name);
  }

  // A completed dialogue is still the same displayed meeting, not a new visit.
  function markMeetingConsumed(scene,profile) {
    const owner=p, turn=p.age, place=p.place?.name;
    scene._dialogueConsumed=true;
    scene.callbackValid=()=>p===owner&&p.age===turn&&p.place?.name===place&&free()&&profile.present({p,n:findNpc(profile),key:sceneKey(scene)});
  }
  function restoreMeeting(d) {
    if(!d?.choices||!free()||d.specialPlace&&d.specialPlace!==p.place?.name)return null;
    const profile=[...profiles.values()].find(x=>x.scenes.includes(d.key)||x.id==="law"&&d.key==="dialogue_law_casual");
    if(!profile)return null;
    const n=findNpc(profile);
    if(n?.alive===false||!profile.present({p,n,key:d.key}))return null;
    // A dialogue already taken (including a manual save during the dialogue) must not
    // spend another visit or replay its rewards. Resume the pending parent event.
    const visits=n?.dialogue?.lastVisitAge===p.age?(n.dialogue.visitsThisAge??1):0;
    const alreadyTaken=d.dialogueConsumed===true||(d.dialogueConsumed===undefined&&d.counted&&visits>(d.key==="dialogue_ace_meeting_again"?1:0));
    if(alreadyTaken){
      const fresh=profile.encounter?.({p,n,restore:{...d,dialogueConsumed:true}});
      const x=fresh?.key===d.key&&fresh.title===d.title&&d.choices.every(t=>fresh.choices?.some(c=>c.title===t))?fresh:{key:d.key,title:d.title,body:d.body,tags:d.tags,specialPlace:d.specialPlace,essential:true,choices:d.choices.map(title=>({title,run:()=>{}}))};
      markMeetingConsumed(x,profile);return x;
    }
    const x=profile.encounter?.({p,n,restore:d});
    return x?.key===d.key?yearGuard(profile,n,x,true):null;
  }
  function target(scene) {
    if (!scene?.choices || !free() || scene._dialogueConsumed) return null;
    const key = String(sceneKey(scene));
    const profile = [...profiles.values()].find(profile => profile.scenes.includes(key));
    if (profile) {
      const n = findNpc(profile);
      if (n?.alive === false || !romanceEncounterAllowed(profile,n) || !available(profile, n) || !profile.present({ p, n, key })) return null;
      return { profile, n };
    }
    if (!available()) return null;
    const id = key.match(npcKey)?.[1] || (majorNpcKey.test(key) && (scene.dialogueNpcId || scene.npc?.id));
    const n = id ? npcById(id) : null;
    if (!n?.alive || n.dialogueCanonical || n.age < 16 || !roles.has(n.role)) return null;
    if (n.home && n.home !== p.place?.name && !n.isCrewCompanion) return null;
    return { n };
  }

  function offer(scene, resume) {
    const match = target(scene);
    if (!match) return scene.choices;
    const name = match.profile?.name || match.n.name;
    return [...scene.choices, {
      title: match.profile?.id==="hancock"&&p.flags?.storyHancockRomance&&!["연인","배우자"].includes(match.n?.role)?"연애하기":name + wa(name) + " 대화한다",
      _romancePriority: !!match.profile?.relationship,
      desc: "최대 세 번 행동한 뒤 이 사건으로 돌아옵니다.",
      dialogue: () => enter(scene, resume),
    }];
  }

  function remember(n, memory) {
    n.mem ||= [];
    const tag = "dialogue:" + memory.id;
    if (n.mem.some(entry => entry.tag === tag)) return;
    n.mem.push({ a: realAge(), t: memory.text, tag, w: 3 });
    if (n.mem.length > 12) {
      const i = n.mem.findIndex(entry => (entry.w || 1) <= 1);
      n.mem.splice(i < 0 ? 0 : i, 1);
    }
    npcStory(n, memory.text);
  }

  function earlierMemory(n) {
    return (n.mem || []).filter(m => m.tag?.startsWith("dialogue:")).at(-1);
  }

  function actions({ n, hostile }) {
    const martial = ["라이벌", "스승", "제자"].includes(n.role) ||
      ["해군", "해적", "혁명군"].includes(n.aff);
    return {
      talk: {
        label: "대화하기", rel: hostile ? 0 : 1,
        reply: hostile ? "할 말은 들어 주지. 우리 입장이 달라진 건 아니니까." : "네가 먼저 말을 걸 줄은 몰랐네. 요즘 어떻게 지내?",
      },
      ask: {
        label: "질문하기",
        options: [
          { label: "요즘 하는 일을 묻는다", reply: "요즘은 " + (n.job || "내 일") + " 쪽에 시간을 쏟고 있어." },
          { label: "서로의 입장에 대해 묻는다", reply: hostile ? "오늘은 이야기만 하자. 정 때문이라도 그 정도는 할 수 있어." : "사정이 다른 건 알아. 한 번쯤 네 얘기도 듣고 싶었어.", trust: 1 },
        ],
      },
      meal: {
        label: "함께 식사하기", when: () => !hostile && p.money >= 5000,
        cost: 5000, rel: 2, reply: "식기 전에 먹자. 이야기는 그다음에 해도 돼.",
      },
      train: {
        label: "함께 수련하기", when: () => !hostile && martial && p.health >= 25,
        reply: n.role === "스승" ? "동작 하나만 다시 해 봐. 발에 힘이 너무 들어갔어." : "한 번만 더 겨뤄 보자. 이번에는 네가 먼저 움직여.",
        trust: 2, skill: ["무투술", 1],
      },
      gift: {
        label: "선물하기", when: () => !hostile && p.money >= giftCost,
        cost: giftCost, reply: "내 몫까지 챙겨 왔어? 고맙게 받을게.",
        rel: ["교활한", "야심가인"].includes(n.personality) ? 2 : 1,
      },
      dream: {
        label: "고민이나 꿈을 이야기하기", when: () => !hostile && n.rel >= 45,
        reply: "네가 직접 말하니까 어떤 일인지 조금 알 것 같아. 다음에 또 얘기해 줘.",
        trust: 2,
        memory: { id: "dream", text: "등불 아래에서 고민과 꿈을 털어놓음" },
      },
    };
  }

  function enter(scene, resume) {
    const match = target(scene);
    if (!match) return;
    const { profile } = match;
    const n = match.n || makeNpc({...profile.npc({ p }), beautySkip: true});
    if (profile) {
      n.dialogueProfile = profile.id;
      if (!match.n) n.dialogueCanonical = true;
      if (profile.age && n.dialogueCanonical) n.age = profile.age({ p });
      if (!match.n && profile.relationship) window.BeautyHobby?.firstImpression(p, n);
    }
    const data = state(n);
    profile?.onDialogueUpdate?.({ p, n, data });
    const prior = earlierMemory(n);
    data.visits++;
    noteYearMeet(profile,n,scene);
    if(profile?.visitLimit){
      data.visitsThisAge=data.lastVisitAge===p.age?(data.visitsThisAge??1)+1:1;
    }
    if(profile?.relationship)markMeetingConsumed(scene,profile);
    data.firstVisitAge ??= p.age;
    data.lastVisitAge = p.age;
    n.lastSeen = p.age;
    p.flags.npcDialogueAge = p.age;

    const player = p;
    const place = p.place?.name;
    const hostile = ["원수", "적대"].includes(n.role) || (!profile?.relationship && opposed(myAff(), n.aff));
    const context = { p, n, data, hostile, scene, prior };
    const used = new Set();
    let left = limit;
    let closed = false;
    let view = 0;
    let notice;
    let artRole = null;
    let reply = prior
      ? (profile?.recall?.(context) || "지난번 일을 기억해.\n" + prior.t)
      : (profile?.opening?.(context) || "잠깐이라면 이야기할 수 있어.");
    const menu = actions(context);
    for (const [id, overrides] of Object.entries(profile?.actions || {})) {
      menu[id] = { ...menu[id], ...overrides };
    }

    if (profile?.relationship) menu.relationship = relationshipActions(context, profile.relationship);
    const vn=window.RomanceConversations;
    const vnEnabled=()=>!!(vn&&menu.relationship?.vnAllowed?.());
    // Freeze relationship-dependent choices at the start of this visit. Live checks
    // still remove actions that become invalid (money, health, breakup, etc.).
    const gated = !!profile?.relationship;
    const openingChoices = new Set();
    if (gated) {
      for (const action of Object.values(menu)) {
        if (!action.when || action.when(context)) openingChoices.add(action);
        for (const option of [...(action.options || []), ...(action.direct || [])])
          if (!option.when || option.when(context)) openingChoices.add(option);
      }
    }
    const availableChoice = choice => (!gated || openingChoices.has(choice)) &&
      (!choice.when || choice.when(context));
    function stageEligible(stage) {
      const adultNpc = n.age / (n.scale || 1) >= 18;
      if ((stage.adultsOnly || stage.romance) && (p.age < 18 || !adultNpc)) return false;
      if (stage.romance && !romanceEnabled(n)) return false;
      return !data.stages.includes(stage.id) && stage.when(context);
    }
    const stages = profile ? profile.stages || [] : generalStages;
    const openingTopics = vn?.topics(context,vnEnabled()) || [];
    const openingStages = stages.filter(stageEligible);
    const allowedSpecial = new Set();
    if (gated) {
      // Persist already revealed choices; completed scenes and older saves keep their history.
      const unlocked = new Set(Array.isArray(data.specialUnlocked) ? data.specialUnlocked : []);
      for (const id of Object.keys(data.vnSeen || {})) unlocked.add("vn:" + id);
      for (const id of data.stages) unlocked.add("stage:" + id);
      const candidates = [
        ...openingTopics.filter(t => t.role !== "any").map(t => "vn:" + t.id),
        ...openingTopics.filter(t => t.role === "any").map(t => "vn:" + t.id),
        ...openingStages.map(s => "stage:" + s.id)
      ];
      const next = candidates.find(id => !unlocked.has(id));
      if (next) unlocked.add(next);
      data.specialUnlocked = [...unlocked];
      for (const id of candidates) if (unlocked.has(id)) allowedSpecial.add(id);
    }
    const allowedTopics = new Set(openingTopics.filter(t => !gated || allowedSpecial.has("vn:" + t.id)).map(t => t.id));
    const visibleTopics = () => (vn?.topics(context,vnEnabled()) || []).filter(t => allowedTopics.has(t.id) && !used.has("vn:" + t.id));
    const openingConfessReady = !!menu.relationship?.vnConfessReady?.();
    const confessReady = () => openingConfessReady && !!menu.relationship?.vnConfessReady?.();
    const vnRecall=vn?.recall(context,vnEnabled());
    if(vnRecall)reply+="\n\n"+vnRecall;
    let initiativeStarted=false;
    const rewardDelay = action => action.cooldown ?? profile?.rewardCooldown ?? 8;
    const active = () => !closed && p === player && !finished && n.alive &&
      p.age === n.lastSeen && p.place?.name === place;
    const done = () => {
      if (closed) return;
      closed = true;
      if (p !== player || finished) return;
      log(n.name + wa(n.name) + " 이야기를 나눔");
      profile?.afterDialogue?.({p,n,data});
      resume();
      if(typeof saveGame==="function")saveGame(false);
    };

    function display(options) {
      const expectedView = ++view;
      const choices = options.map(([title, action]) => ({
        title,
        dialogue: () => {
          if (expectedView !== view || !active()) return;
          action();
        },
      }));
      const relation = profile?.relationship ? relationshipStage(n) : n.role;
      const meter = profile?.relationship ? "\n\n호감도 " + Math.round(n.rel) + "/100 · 신뢰도 " + Math.round(data.trust) + "/100" +
        (data.conflicts ? " · 해결하지 못한 갈등 " + data.conflicts + "건" : "") : "";
      const progress = menu.relationship?.status?.();
      setEvent(n.name + " · " + relation, reply + meter + (progress ? "\n" + progress : "") + "\n\n남은 행동 " + left + " / " + limit,
        choices, "인물 대화", false);
      if (profile?.artTags && artRole !== n.role) {
        artRole = n.role;
        showArtFor({ ...scene, tags: profile.artTags(context), sdId: window.CanonSD?.npcId(n)||null });
      }
      if (notice) {
        const banner = document.createElement("strong");
        banner.className = "npc-milestone";
        banner.setAttribute("role", "status");
        banner.textContent = notice;
        document.getElementById("scene").prepend(banner);
      }
    }

    function use(id, action, outcome, stage = false) {
      if (left <= 0 || used.has(id) || (outcome.cost && outcome.cost > p.money)) return showMenu();
      const rewarded = p.age - (data.usedAt[id] ?? -Infinity) >= rewardDelay(action);
      if (outcome.resolve) outcome = { ...outcome, ...outcome.resolve(context) };
      if (outcome.cost && outcome.cost > p.money) return showMenu();
      used.add(id); left--;
      // 자주 반복해서 보상만 챙길 수 없도록 결과별 보상에 간격을 둔다.
      reply = typeof outcome.reply === "function" ? outcome.reply(context) : outcome.reply;
      const meaningful = rewarded || stage;
      if (meaningful) {
        if (outcome.cost) p.money -= outcome.cost;
        if (outcome.rel) n.rel = scale((n.rel ?? 50) + outcome.rel);
        if (outcome.trust) data.trust = scale(data.trust + outcome.trust);
        if (profile?.relationship && !outcome.resolve && (outcome.trust ?? 0) <= -5) {
          data.conflicts++;
          recordRelationship(n, "갈등", "상대가 불편해하는 말을 꺼냄");
        }
        if (outcome.skill) sk(...outcome.skill);
        if (outcome.memory) remember(n, outcome.memory);
      } else if (action.cost || outcome.cost) {
        reply += "\n이번에는 비용을 쓰지 않았습니다.";
      }
      if (rewarded) data.usedAt[id] = p.age;
      if (stage) {
        data.stages.push(action.id);
        if (roles.has(outcome.role) && roles.has(n.role) && !isBloodRelative(n) && n.id !== p.spouseId) {
          (n.bondHist ||= []).push({ a: realAge(), from: n.role, to: outcome.role });
          n.role = outcome.role;
        }
        outcome.complete?.(context);
        notice = typeof outcome.notice === "function" ? outcome.notice(context) : outcome.notice;
      } else {
        if (meaningful) outcome.complete?.(context);
        notice = meaningful ? (typeof outcome.notice === "function" ? outcome.notice(context) : outcome.notice) : undefined;
      }
      profile?.onDialogueUpdate?.(context);
      if(left===2&&!initiativeStarted&&!notice){
        const next=vn?.initiative(context,vnEnabled(),confessReady(),Math.random,.25,allowedTopics);
        if(next)return startVn(next,reply);
      }
      showMenu();
    }

    // One branching scene counts as one of the existing three actions. No extra rewards per reply.
    function startVn(topic,intro=""){
      if(!left||!vnEnabled()||used.has("vn:"+topic.id))return showMenu();
      const confession=topic.id==="confession";
      if(confession&&!confessReady())return showMenu();
      if(!confession&&!visibleTopics().some(t=>t.id===topic.id))return showMenu();
      initiativeStarted=true;
      const id="vn:"+topic.id;
      const mark=()=>{(data.vnSeen||={})[topic.id]=p.age;used.add(id);};
      // Deferring is not completing a story. Keep it available on a later visit.
      const decline=()=>{used.add(id);left--;notice=undefined;reply="오늘은 다른 이야기를 나누기로 했다.";showMenu();};
      notice=undefined;reply=(intro?intro+"\n\n":"")+topic.prompt;
      if(confession){
        const milestone=menu.relationship.direct?.find(x=>x.id==="confess");
        if(!milestone)return showMenu();
        display([["나도 같은 마음이라고 답한다",()=>{if(!confessReady())return showMenu();mark();use("relationship:confess",menu.relationship,milestone);}],["조금 더 생각할 시간이 필요하다고 한다",()=>{used.add("relationship:confess");mark();left--;reply="…알겠어. 네 마음이 준비될 때까지 기다릴게.";showMenu();}]]);
        return;
      }
      display([...topic.answers.map((first,i)=>[first[0],()=>{
        reply=first[1]+"\n\n"+topic.follow;
        display([...topic.second.map((second,j)=>[second[0],()=>{
          mark();left--;n.rel=scale(n.rel+ (i===0?3:2)+(j===0?2:1));data.trust=scale(data.trust+ (j===0?3:2));
          vn.remember(context,topic,first);recordRelationship(n,"추억",topic.label+" · "+first[0]+" / "+second[0]);
          remember(n,{id:"vn_"+topic.id,text:topic.label+" · "+first[0]});
          profile?.onDialogueUpdate?.(context);reply=second[1];notice="♥ "+topic.label+" — 추억을 나눔";showMenu();
        }]),["오늘은 여기까지 이야기한다",decline]]);
      }]),["다른 이야기를 나누자고 한다",decline]]);
    }

    function showMenu() {
      const options = [];
      if (left) {
        const topics=visibleTopics();
        if(topics.length)options.push(["둘만의 이야기",()=>display([...topics.map(t=>[t.label,()=>startVn(t)]),["다른 이야기를 고른다",showMenu]])]);
        // Milestones stay visible in the first menu, independently of the questions/repair submenu.
        for (const milestone of menu.relationship?.direct || []) {
          const id = "relationship:" + milestone.id;
          if (!used.has(id) && availableChoice(milestone))
            options.push([milestone.label(context), () => use(id, menu.relationship, milestone)]);
        }
        for (const [id, action] of Object.entries(menu)) {
          if (used.has(id) || !availableChoice(action)) continue;
          if (action.options && !action.options.some(availableChoice)) continue;
          const paid = action.cost && p.age - (data.usedAt[id] ?? -Infinity) >= rewardDelay(action);
          const label = paid ? action.label + " (" + action.cost.toLocaleString("ko-KR") + " 베리)" : action.label;
          options.push([label, () => {
            if (action.options) {
              display([...action.options
                .filter(availableChoice)
                .map(option => [typeof option.label === "function" ? option.label(context) : option.label, () => use(id, action, { ...action, ...option })]),
                ["다른 이야기를 고른다", showMenu]]);
            } else use(id, action, action);
          }]);
        }
        for (const stage of stages) {
          if (gated && !allowedSpecial.has("stage:" + stage.id)) continue;
          if (stageEligible(stage)) {
            options.push([stage.label, () => use("stage:" + stage.id, stage, stage, true)]);
          }
        }
      }
      options.push(["작별 인사하기", done]);
      display(options);
    }

    const initiative=vn?.initiative(context,vnEnabled(),confessReady(),Math.random,.45,allowedTopics);
    if(initiative&&!initiativeStarted)startVn(initiative,vnRecall);else showMenu();
  }

  function reunion() {
    if (!available()) return null;
    for (const profile of profiles.values()) {
      const n = findNpc(profile);
      if (!n?.alive || !n.dialogue?.visits || !profile.reunion || !romanceEncounterAllowed(profile,n) ||
          p.age - n.lastSeen < 6) continue;
      const sc = yearGuard(profile, n, profile.reunion({ p, n }));
      if (sc) return sc;
    }
    return null;
  }

  function orderedProfiles() {
    const preferred = window.RomanceRoute?.priorityProfile();
    return [...profiles.values()].sort((a,b) => Number(b.id===preferred)-Number(a.id===preferred));
  }
  function encounter() {
    if (!free()) return null;
    for (const profile of orderedProfiles()) {
      const n = findNpc(profile);
      if (n?.alive === false || !romanceEncounterAllowed(profile,n)) continue;
      const scene = yearGuard(profile, n, profile.pendingScene?.({ p, n }) ||
        profile.extraEncounter?.({ p, n }) ||
        (available(profile, n) && profile.encounter?.({ p, n })));
      if (scene) return scene;
    }
    return null;
  }

  // 대화 접견과 별개로 연간 사건 후보를 만든다.
  function parallelEncounters() {
    if (!free()) return [];
    const out=[];
    for (const profile of orderedProfiles()) {
      const n=findNpc(profile);
      if (!n?.alive || !profile.parallelEncounter || !romanceEncounterAllowed(profile,n)) continue;
      const scene=yearGuard(profile,n,profile.parallelEncounter({p,n}));
      if(scene)out.push(scene);
    }
    return out;
  }

  function canonLover() {
    const id = p?.saga?.loverId;
    if (!id) return null;
    const n = npcById(id);
    return n?.alive && n.role === "연인" && profiles.has(n.dialogueProfile)
      ? n : null;
  }

  function exclusiveLover() {
    const n = canonLover();
    return profiles.get(n?.dialogueProfile)?.exclusiveRomance ? n : null;
  }

  function relationship(id) {
    const profile = profiles.get(id);
    if (!p || !profile) return null;
    const n = findNpc(profile);
    if (!n?.alive) return null;
    if (p.spouseId === n.id && n.role === "배우자") return "배우자";
    if (p.saga?.loverId === n.id && n.role === "연인") return "연인";
    return null;
  }

  window.NpcDialogue = {
    register, offer, reunion, encounter, parallelEncounters, canonLover, exclusiveLover, relationship, romanceEnabled, restoreMeeting,
    encounterFor(id){
      const profile=profiles.get(id);if(!profile||!free())return null;
      const n=findNpc(profile);if(n?.alive===false||!romanceEncounterAllowed(profile,n))return null;
      return yearGuard(profile,n,profile.pendingScene?.({p,n})||profile.extraEncounter?.({p,n})||(available(profile,n)&&profile.encounter?.({p,n})))||null;
    },
    familyPresent(id){const profile=profiles.get(id);return !!(profile?.relationship&&free()&&profile.present({p,n:findNpc(profile)}));},
    relationshipInfo: n => profiles.get(n?.dialogueProfile)?.relationship && n.dialogue
      ? { stage: relationshipStage(n), trust: Math.round(n.dialogue.trust ?? 50), rel: Math.round(n.rel ?? 50) } : null,
    noteConflict, separated,
    syncCanonicalAges() {
      if (!p || p.flags?.tokiFuture) return;
      for (const n of p.npcs || []) {
        const profile = profiles.get(n.dialogueProfile);
        if (n.alive && n.dialogueCanonical && profile?.relationship && profile.age) n.age = profile.age({ p });
        profile?.onSync?.(n);
      }
    },
    registerGeneral(stages) { generalStages = stages; },
  };
})();
