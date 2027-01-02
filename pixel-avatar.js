/* =====================================================================
   도트 캐릭터 레이어 (pixel-avatar.js)
   ---------------------------------------------------------------------
   장면 그림(#sceneArt) 위에 플레이어와 가족을 코드(Canvas)로 그려 올린다.
   - 이미지 파일을 새로 만들지 않고, 격자 픽셀을 코드로 찍어 캐릭터를 만든다.
   - 기존 사건·선택지·확률·UI·저장 구조는 건드리지 않는다.
     showArtFor·tacOpenFight를 감싸 '지금 어떤 장면인지'만 읽어 온다.
   - p에 덧붙이는 값은 외형 시드(p.look) 하나뿐이다. 저장 JSON에 그대로 실리므로
     불러오기 뒤에도 같은 얼굴이 유지되고, 예전 저장에서는 처음 그릴 때 만들어진다.
   - 가족(NPC) 외형은 NPC id로 정해지므로 따로 저장하지 않아도 매번 같다.
   ===================================================================== */
(() => {
  "use strict";
  const box = document.getElementById("sceneArt");
  if (!box || typeof showArtFor !== "function") return;
  window.PIXEL_AVATAR_VERSION = "20261218-weapon-display";

  /* ---------------- 공용 도구 ---------------- */
  const hash = (s) => {
    let h = 2166136261;
    s = String(s);
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  };
  const rng = (seed) => {
    let x = seed >>> 0 || 1;
    return () => {
      x ^= x << 13; x >>>= 0;
      x ^= x >>> 17;
      x ^= x << 5; x >>>= 0;
      return x / 4294967296;
    };
  };
  const pick = (r, a) => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
    return "#" + ((1 << 24) | (c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).slice(1);
  }
  const G = (name) => {
    // 본편 스크립트의 전역(let/const 포함)을 안전하게 읽는다
    try {
      switch (name) {
        case "p": return typeof p !== "undefined" ? p : null;
        case "finished": return typeof finished !== "undefined" ? finished : false;
        case "showArt": return typeof showArt !== "undefined" ? showArt : true;
        case "careerLadders": return typeof careerLadders !== "undefined" ? careerLadders : null;
      }
    } catch (e) {}
    return null;
  };
  const scaleOf = (race) => {
    try { if (typeof lifeScale === "function") return lifeScale(race) || 1; } catch (e) {}
    return race === "거인족" || race === "고대 거인족" ? 3 : race === "소인족" ? 1.5 : 1;
  };

  /* ---------------- 팔레트 ---------------- */
  const SKIN = ["#f3cfae", "#e9b48c", "#e9b48c", "#dca277", "#c4875a", "#9a643f", "#6f4529"];
  const SKIN_FISH = ["#6fa3c4", "#76b0a3", "#5b86b8", "#8aa9c0", "#c97a6a"];
  const SKIN_LUNA = ["#7a4a2c", "#8a5533", "#6f4529"];
  const SKIN_BUCC = ["#c4875a", "#9a643f", "#6f4529", "#dca277"];
  const HAIR = ["#2b2420", "#2b2420", "#2b2420", "#3d2a1e", "#5a3a22", "#8a5a2b", "#c9a24a", "#e3c770", "#9c3b26",
    "#2b2420", "#3d2a1e", "#2f3f6b", "#3f6b3a", "#c25b8c", "#e8e8e8"];
  const FUR = ["#d6a062", "#efe0c6", "#9b8b7b", "#c47538", "#6b5a4c", "#f2f2f2"];
  const TAIL = ["#2fa39b", "#e2668a", "#4f86d6", "#8a63cf", "#e0a33a"];
  const CASUAL = ["#b8443a", "#3f78c0", "#d9a832", "#5c9a52", "#8f58b8", "#d9762f", "#3c9a9a", "#c25b7a"];
  const PASTEL = ["#f2c9cf", "#c9dcf2", "#f2e6b8", "#cfe9c9", "#e2d0f0"];
  const PANTS = "#2f4058";
  const EYE = "#2a221e";
  const GOLD = "#d8b13a";
  const WHITE = "#eef1f5";

  const APPEARANCE = {"hairStyle":["단정한 머리","삐죽머리","가르마","장발","단발","올림머리","포니테일","양갈래","곱슬머리","모히칸","삭발","반삭","옆으로 넘긴 머리","땋은 머리","앞머리"],"hairColor":[["흑색","#2b2420"],["짙은 갈색","#3d2a1e"],["갈색","#5a3a22"],["밝은 갈색","#8a5a2b"],["금발","#e3c770"],["황금색","#c9a24a"],["붉은색","#a53c30"],["주황색","#d67c36"],["분홍색","#c25b8c"],["보라색","#8755a3"],["남색","#2f3f6b"],["파란색","#4c83bd"],["녹색","#3f6b3a"],["민트색","#60a89a"],["회색","#9ea3a8"],["흰색","#e8e8e8"]],"eyeShape":["기본","둥근 눈","가느다란 눈","날카로운 눈","졸린 눈"],"casualStyle":["기본 티셔츠","줄무늬 셔츠","조끼","후드","코트","민소매","목도리","셔츠","멜빵","탐험가 복장"],"shirtColor":[["빨강","#b8443a"],["파랑","#3f78c0"],["노랑","#d9a832"],["초록","#5c9a52"],["보라","#8f58b8"],["주황","#d9762f"],["청록","#3c9a9a"],["분홍","#c25b7a"],["검정","#30323b"],["흰색","#e4e1d9"]],"scar":["없음","왼쪽 눈","오른쪽 눈","왼쪽 볼","오른쪽 볼","이마","턱"],"beard":["없음","콧수염","턱수염","구레나룻","짧은 수염","풍성한 수염","뾰족한 수염"],"accessory":["없음","둥근 안경","선글라스","왼쪽 귀걸이","양쪽 귀걸이","머리띠","목걸이","반다나","고글","안대","스카프"],"raceDetail":["기본","변형 A","변형 B"]};
  APPEARANCE.casualHat=["없음","밀짚모자","중절모","버킷햇","탐험가 모자","비니"];
  const raceDetails={"고대 거인족":["굽은 뿔","곧은 뿔","큰 뿔"],"삼안족":["뜬 눈","가는 눈","붉은 눈"],"루나리아족":["기본 날개","큰 날개","큰 불꽃"],"밍크족":["기본 귀","뾰족한 귀","긴 귀"],"어인":["등지느러미","옆 지느러미","톱니 지느러미"],"인어":["기본 꼬리","넓은 꼬리","갈라진 꼬리"],"스카이피안":["기본 날개","큰 날개","작은 날개"]};
  const safeIndex=(v,max)=>Number.isInteger(v)&&v>=0&&v<max?v:0;
  function sanitizeCustom(input,race){
    if(!input||typeof input!=="object")return null;
    const out={};
    for(const [key,values] of Object.entries(APPEARANCE)){
      if(key==="raceDetail"&&!raceDetails[race])continue;
      out[key]=safeIndex(input[key],values.length);
    }
    return out;
  }
  function applyCustom(P,input){
    const custom=sanitizeCustom(input,P.race);if(!custom)return null;
    const l=playerLook(P);
    l.custom=custom;l.hair=APPEARANCE.hairColor[custom.hairColor][1];l.shirt=APPEARANCE.shirtColor[custom.shirtColor][1];return l;
  }
  function battleScar(P,foe,damage,enemyPower){
    if(!P||storyLuffy(P)||P.age<13||P.health<=0||damage<25||enemyPower<80||P.look?.battleScar)return false;
    const l=playerLook(P),roll=hash([l.seed,P.age,foe,damage,(P.history||[]).length,"battleScar"].join("|"));
    if(roll%100>=15)return false;
    let scar=1+((roll>>>8)%6);if(scar===l.custom?.scar)scar=1+(scar%6);
    l.battleScar=scar;return true;
  }
  function genLook(seed, race) {
    const r = rng(seed);
    const look = {
      v: 1,
      seed,
      race,
      skin: pick(r, SKIN),
      hair: pick(r, HAIR),
      style: Math.floor(r() * 3),
      fur: pick(r, FUR),
      tail: pick(r, TAIL),
      shirt: pick(r, CASUAL),
      baby: pick(r, PASTEL),
      skirt: r() < 0.5,
    };
    if (race === "어인") look.skin = pick(r, SKIN_FISH);
    if (race === "버커니어족") look.skin = pick(r, SKIN_BUCC);
    if (race === "루나리아족") { look.skin = pick(r, SKIN_LUNA); look.hair = "#ecebe6"; }
    if (race === "밍크족") look.skin = look.fur;
    if (race !== "루나리아족" && look.hair === "#e8e8e8" && r() < 0.7) look.hair = "#2b2420"; // 젊은 흰머리는 드물게
    return look;
  }
  // 플레이어 외형: 출생 정보로 시드를 정해 p.look에 담는다(저장·불러오기 후에도 동일)
  function playerLook(P) {
    const l = P.look;
    if (!l || l.v !== 1 || typeof l.seed !== "number") {
      const seed = hash([P.name, P.birthYear, P.race, P.gender, (P.birthPlace || P.place || {}).name].join("|"));
      P.look = genLook(seed, P.race);
    } else if (l.race !== P.race) {
      // 종족이 바뀌는 일이 생기면 피부·털만 새 종족에 맞추고 나머지 얼굴은 유지한다
      const fresh = genLook(l.seed, P.race);
      l.race = P.race;
      l.skin = fresh.skin;
      l.fur = fresh.fur;
      if(l.custom)l.custom=sanitizeCustom(l.custom,P.race);
    }
    return P.look;
  }

  /* ---------------- 나이 단계·체형 ---------------- */
  const stageOf = (a) => (a <= 3 ? "infant" : a <= 12 ? "child" : a <= 17 ? "teen" : a <= 59 ? "adult" : "elder");
  const DIM = {
    infant: { hw: 6, hh: 5, hairH: 1, tw: 6, th: 4, aw: 1, ah: 3, lw: 2, lg: 1, lh: 2 },
    child: { hw: 7, hh: 6, hairH: 2, tw: 8, th: 6, aw: 2, ah: 5, lw: 3, lg: 1, lh: 4 },
    teen: { hw: 8, hh: 7, hairH: 2, tw: 10, th: 8, aw: 2, ah: 7, lw: 3, lg: 2, lh: 6 },
    adult: { hw: 8, hh: 8, hairH: 3, tw: 12, th: 10, aw: 2, ah: 9, lw: 4, lg: 2, lh: 7 },
    elder: { hw: 8, hh: 8, hairH: 3, tw: 12, th: 10, aw: 2, ah: 9, lw: 4, lg: 2, lh: 6 },
  };
  // 체격은 외형·장비·능력치와 독립된 평생 1회 선택이다.
  const BODY_TYPES = Object.freeze({
    normal:"기본형", upper:"상체 발달형", bulky:"거구형", tall:"장신형", slim:"호리호리형", compact:"단신 근육형"
  });
  const validBodyType = key => typeof key==="string" && Object.hasOwn(BODY_TYPES,key);
  const bodyTypeOf = look => validBodyType(look?.bodyType) ? look.bodyType : "normal";
  function canChangeBodyType(P){
    return !!P&&!storyLuffy(P)&&!P.look?.bodyTypeChanged&&bodyTypeOf(P.look)==="normal";
  }
  function changeBodyType(P,key){
    if(!canChangeBodyType(P)||!validBodyType(key)||key===bodyTypeOf(P.look))return false;
    const look=playerLook(P);
    look.bodyType=key;look.bodyTypeChanged=true;
    return true;
  }
  function dimFor(stage, gender, bodyType="normal") {
    const d = Object.assign({}, DIM[stage]);
    if (gender === "여성") {
      if (stage === "adult" || stage === "elder") { d.tw = 10; d.lw = 3; }
      if (stage === "teen") { d.tw = 9; }
    }
    if(stage==="infant"||bodyType==="normal")return d;
    const adult=stage==="adult"||stage==="elder";
    // 어린이는 성인 체격의 축소판으로, 영아는 기존 외형으로 유지한다.
    const n=adult?2:1;
    switch(bodyType){
      case "upper":d.tw+=3*n;d.th+=n;d.aw+=n;d.ah+=n;d.lw=Math.max(2,d.lw-1);d.lh=Math.max(3,d.lh-1);break;
      case "bulky":d.tw+=3*n;d.th+=n;d.aw+=1;d.lw+=n;break;
      case "tall":d.tw-=n;d.th+=1;d.lh+=2*n;d.ah+=n;break;
      case "slim":d.tw-=n+1;d.aw=Math.max(1,d.aw-1);d.lw=Math.max(1,d.lw-1);d.lh+=1;break;
      case "compact":d.tw+=n;d.aw+=1;d.lw+=1;d.th=Math.max(4,d.th-1);d.lh=Math.max(2,d.lh-n);d.ah=Math.max(3,d.ah-1);break;
    }
    return d;
  }
  const actorBodyType = a => a.player ? bodyTypeOf(a.look) : "normal";

  /* ---------------- 직업·직급 → 복장 ---------------- */
  const JOBS = [
    ["doctor", /의사|의학|간호/],
    ["scientist", /과학자|연구원/],
    ["scholar", /학자|교수|연구 조수|고고학/],
    ["chef", /요리|주방|식당/],
    ["merchant", /상인|상점|점원|무역/],
    ["fisher", /어부|어업|어선/],
    ["farmer", /농부|농사|농장|농가/],
    ["hunter", /사냥꾼|사냥단/],
    ["adventurer", /모험가|탐험/],
    ["sailor", /선원|항해사/],
    ["worker", /조선|노동자|하역|항만|기술자|견습생|장인|대장장이/],
    ["retiree", /은퇴/],
  ];
  function tierOf(job, level) {
    const L = G("careerLadders");
    const ladder = L && L[job];
    if (!ladder || ladder.length < 2) return 0;
    const f = Math.max(0, level || 0) / (ladder.length - 1);
    return f >= 0.99 ? 3 : f >= 0.6 ? 2 : f >= 0.3 ? 1 : 0;
  }
  function levelOf(job, rank) {
    const L = G("careerLadders");
    const ladder = L && L[job];
    const i = ladder && rank ? ladder.indexOf(rank) : -1;
    return i < 0 ? 0 : i;
  }
  /*
    o: { status, job, track, rank, tier, stage, gender, look, captain }
    반환: 복장 묘사 객체 (build()가 읽는다)
  */
  function outfitFor(o) {
    const look = o.look;
    const f = {
      kind: "casual", shirt: look.shirt, pants: PANTS, hat: null, coat: null, coatLong: false,
      sleeve: null, acc: [], stripes: null, skirt: false, overalls: null, ragged: false, bubble: false,
    };
    const st = String(o.status || ""), jobText = `${o.job || ""} ${o.track || ""}`;
    const rank = String(o.rank || "");
    if (o.stage === "infant") {
      f.kind = "baby"; f.shirt = look.baby; f.pants = look.baby; return f;
    }
    if (st === "천룡인" || /천룡인 자제/.test(jobText)) {
      f.kind = "celestial"; f.shirt = "#f4f4f4"; f.pants = "#e6e6e6"; f.bubble = true;
      if (o.tier >= 2 || /기사단|오로성/.test(rank)) { f.coat = "#f7f3e6"; f.coatLong = true; f.acc.push("chain"); }
      return f;
    }
    if (o.imprisoned || /수감/.test(jobText)) {
      f.kind="prisoner";f.shirt="#e4e0d3";f.pants="#51535b";f.stripes="#363942";f.sleeve="#e4e0d3";return f;
    }
    if (/노예/.test(jobText) || /노예/.test(st)) {
      f.kind = "slave"; f.shirt = "#8c8577"; f.pants = "#6b665c"; f.ragged = true; f.acc.push("collar"); return f;
    }
    if (st === "사이퍼 폴" || /사이퍼 폴/.test(jobText)) {
      const t=["후보생","CP1~CP3","CP4~CP6","CP7~CP8","CP9","CP0","CP0 가면 요원"].indexOf(rank);
      f.kind="cipherpol"; f.shirt=t>=5?"#e7e8df":"#e3dfd5"; f.pants=t>=5?"#e1e4de":t===0?"#51596a":"#252a35";
      f.coat=t>=5?"#e9e9e2":t===0?"#51596a":"#292e3a"; f.coatLong=t>=4;
      f.acc.push(t===6?"cpMask":"cpTie"); if(t===2||t===3)f.acc.push("glasses");
      if(t===4||t===5)f.hat={t:"bucket",col:t===5?"#e9e9e2":"#272c37"};
      if(t>=3)f.acc.push("cpBadge");return f;
    }
    if (o.stage === "child") {
      // 어린이는 직업 대신 평상복 (해적·해군 가족이면 살짝 티를 낸다)
      if (/견습생|가족 일을 돕는/.test(jobText)) f.acc.push("apronS");
      if (o.gender === "여성" && look.skirt) f.skirt = true;
      applyCasual(f,look);
      return f;
    }
    if (st === "해적" || /^해적$/.test(o.job || "")) {
      f.kind = "pirate";
      if (o.captain || o.tier >= 3) {
        f.shirt = "#b23a30"; f.coat = "#2a2230"; f.coatLong = true; f.acc.push("goldTrim", "sword");
        f.hat = { t: "pirate", col: "#24242a", band: GOLD, skull: true };
      } else if (o.tier >= 2) {
        f.shirt = "#a8352c"; f.hat = { t: "pirate", col: "#2b2b2e" }; f.acc.push("sash", "sword");
      } else if (o.tier >= 1) {
        f.shirt = "#b23a30"; f.hat = { t: "bandana", col: "#c9412f" }; f.acc.push("sash", "sword");
      } else {
        f.shirt = "#b23a30"; f.stripes = "#eadfcd"; f.hat = { t: "bandana", col: "#c9412f" };
      }
      return f;
    }
    if (st === "해군" || /해군/.test(jobText)) {
      f.kind = "navy";
      if (/대장|중장/.test(rank)) {
        f.shirt = "#2b3346"; f.pants = "#2b3346"; f.coat = "#f2f4f7"; f.coatLong = true;
        f.acc.push("tie", "epaulette"); if (/대장/.test(rank) && !/중장/.test(rank)) f.acc.push("medal");
      } else if (/소위|중위|대위|소령|중령|대령/.test(rank)) {
        f.shirt = "#e6eaf0"; f.acc.push("tie"); f.hat = { t: "officer" };
        if (/대령|중령|소령/.test(rank)) f.acc.push("epaulette");
      } else {
        f.shirt = "#e4e8ee"; f.acc.push("sailorCollar"); f.hat = { t: "navyCap" };
      }
      return f;
    }
    if (st === "혁명군" || /혁명군/.test(jobText)) {
      f.kind = "revolution"; f.shirt = "#3a3a3a"; f.coat = "#2f3b2f"; f.coatLong = true;
      f.hat = o.tier >= 3 ? null : { t: "hood", col: "#2f3b2f" }; if (o.tier >= 2) f.acc.push("scarf");
      return f;
    }
    if (o.stage !== "child" && o.stage !== "infant") {
      for (const [k, re] of JOBS) {
        if (!re.test(jobText)) continue;
        f.kind = k;
        const t = o.tier;
        switch (k) {
          case "doctor":
            f.shirt = t >= 1 ? "#a9c9e6" : "#efeee6"; f.acc.push("stethoscope");
            if (t >= 1) { f.coat = WHITE; f.coatLong = true; }
            if (t >= 3) f.acc.push("medal");
            break;
          case "scientist":
            f.shirt = "#5b7fa6"; f.coat = WHITE; f.coatLong = true; f.hat = { t: "goggles" };
            if (t >= 2) f.acc.push("glasses");
            break;
          case "scholar":
            f.shirt = "#7a6a4a"; f.acc.push("glasses", "book");
            if (t >= 2) { f.coat = "#4a3f5c"; f.coatLong = true; }
            break;
          case "chef":
            f.shirt = "#f2f2ee"; f.acc.push("buttons");
            f.hat = t >= 1 ? { t: "chef", tall: t >= 3 } : { t: "headband", col: "#f2f2ee" };
            if (t === 0) f.acc.push("apron");
            break;
          case "merchant":
            if (/점원/.test(jobText) && t < 3) { f.shirt = "#6a8a52"; f.acc.push("apron"); }
            else if (t >= 3) { f.shirt = "#6a8a52"; f.coat = "#3b2f2a"; f.hat = { t: "top" }; f.acc.push("chain", "bag"); }
            else if (t >= 2) { f.shirt = "#6a8a52"; f.acc.push("vest", "bag", "chain"); }
            else { f.shirt = "#6a8a52"; f.acc.push("bag"); }
            break;
          case "fisher":
            f.shirt = "#3f6f9a"; f.hat = { t: "bucket", col: "#d8b84a" }; f.acc.push("rod");
            if (t >= 3) f.hat = { t: "skipper" };
            break;
          case "farmer":
            f.shirt = "#cf5a3e"; f.overalls = "#3f6aa0"; f.hat = { t: "straw", band: "#7a5a2e" };
            break;
          case "hunter":
            f.shirt = "#7d7d80"; f.coat = "#3a3230"; f.coatLong = true; f.acc.push("sword");
            if (t >= 2) f.hat = { t: "bandana", col: "#26262a" };
            break;
          case "adventurer":
            f.shirt = "#c9a66b"; f.acc.push("vest", "bag"); f.hat = { t: "explorer" };
            break;
          case "sailor":
            f.shirt = "#f1f1ee"; f.stripes = "#3c63a6";
            f.hat = t >= 3 ? { t: "skipper" } : { t: "beanie", col: "#2f4058" };
            break;
          case "worker":
            f.shirt = "#c7772f"; f.acc.push("belt");
            f.hat = t >= 2 ? { t: "hard" } : { t: "headband", col: "#f0ede4" };
            break;
          case "retiree":
            f.shirt = "#e8e0cf"; f.coat = "#a07d5a"; f.coatLong = false;
            break;
        }
        break;
      }
    }
    if (f.kind === "casual" && o.gender === "여성" && look.skirt) f.skirt = true;
    if(f.kind==="casual")applyCasual(f,look);
    return f;
  }

  function applyCasual(f,look){
    if(!look.custom)return;
    const s=look.custom.casualStyle;
    switch(s){
      case 1:f.stripes=shade(f.shirt,1.35);break;
      case 2:f.acc.push("vest");break;
      case 3:f.hat={t:"hood",col:f.shirt};f.sleeve=f.shirt;break;
      case 4:f.coat=shade(f.shirt,.8);f.coatLong=true;break;
      case 5:f.acc.push("tank");break;
      case 6:f.acc.push("scarf");break;
      case 7:f.acc.push("buttons");f.sleeve=f.shirt;break;
      case 8:f.overalls="#53647a";break;
      case 9:f.hat={t:"explorer"};f.acc.push("bag");break;
    }
    const hats=[null,{t:"straw"},{t:"top"},{t:"bucket",col:"#576579"},{t:"explorer"},{t:"beanie",col:look.shirt}];
    if(look.custom.casualHat)f.hat=hats[look.custom.casualHat]||f.hat;
  }

  /* ---------------- 사용 기술 → 손에 든 무기 (표시 전용) ---------------- */
  const WEAPON_ALIASES = Object.freeze({
    "화도 일문자":"화도 일문자", "화도일문자":"화도 일문자", "와도 이치몬지":"화도 일문자",
    "그리폰":"그리폰", "이클립스":"이클립스",
    "엔마":"엔마", "키코쿠":"키코쿠", "시구레":"시구레", "유바시리":"유바시리",
    "라그니르 (철뢰)":"라그니르 (철뢰)", "라그니르(철뢰)":"라그니르 (철뢰)", "라그니르":"라그니르 (철뢰)", "철뢰":"라그니르 (철뢰)",
    "명도•슈스이":"슈스이", "명도 슈스이":"슈스이", "슈스이":"슈스이", "명도·슈스이":"슈스이",
    "요루":"요루", "흑도 요루":"요루", "흑도•요루":"요루", "흑도·요루":"요루",
    "일반 검":"일반 검","강철 검":"강철 검","정밀 단조검":"정밀 단조검","명공의 검":"명공의 검",
    "무라쿠모기리":"무라쿠모기리", "총운":"무라쿠모기리", "총운(무라쿠모기리)":"무라쿠모기리"
  });
  const PREVIEW_WEAPONS = Object.freeze(["요루","엔마","명도•슈스이","화도 일문자","유바시리","키코쿠","라그니르 (철뢰)","시구레","무라쿠모기리","그리폰","이클립스","일반 검","강철 검","정밀 단조검","명공의 검"]);
  const FALLBACK_ORDER = ["화도 일문자","엔마","키코쿠","시구레","유바시리","라그니르 (철뢰)"];
  const weaponKey = name => typeof name === "string" && Object.prototype.hasOwnProperty.call(WEAPON_ALIASES,name.trim()) ? WEAPON_ALIASES[name.trim()] : null;
  // Stored with the other cosmetic choices; ownership is always derived from abilities.
  const ownedWeapons = P => [...new Set((Array.isArray(P?.abilities)?P.abilities:[]).map(weaponKey).filter(Boolean))];
  const canSetWeaponDisplay = P => !!P&&!storyLuffy(P);
  function weaponDisplayOf(P) {
    if(!canSetWeaponDisplay(P))return "auto";
    const value=P.look?.weaponDisplay;
    if(value==="none")return "none";
    const key=weaponKey(value);
    return key&&ownedWeapons(P).includes(key)?key:"auto";
  }
  function equipWeaponDisplay(P,value) {
    if(!canSetWeaponDisplay(P))return false;
    if(value!=="auto"&&value!=="none"){
      value=weaponKey(value);
      if(!value||!ownedWeapons(P).includes(value))return false;
    }
    const look=playerLook(P);
    if(value==="auto")delete look.weaponDisplay;
    else look.weaponDisplay=value;
    return true;
  }
  function autoWeapon(P) {
    const abilities = Array.isArray(P?.abilities) ? P.abilities : [];
    // 본편 tacAbilities()와 동일하게 TAC_SWORDS의 첫 번째 등록 기술을 우선.
    const order = P?.story&&P.flags?.storySwordIF?["명공의 검","정밀 단조검","유바시리","강철 검","일반 검"]:typeof TAC_SWORDS !== "undefined" ? TAC_SWORDS : FALLBACK_ORDER;
    for (const name of order) if (abilities.includes(name)) {
      const key = weaponKey(name); if (key&&(!storyLuffy(P)||!["그리폰","이클립스"].includes(key))) return key;
    }
    // 주력 목록 밖의 등록 명검 및 구 저장 이름은 외형에만 반영.
    for (const name of abilities) { const key = weaponKey(name); if (key&&(!storyLuffy(P)||!["그리폰","이클립스"].includes(key))) return key; }
    return null;
  }

  function resolveWeapon(P) {
    if(!P)return null;
    const selected=weaponDisplayOf(P);
    if(selected==="none")return null;
    if(selected!=="auto")return selected;
    return autoWeapon(P);
  }

  // 손 원점의 정수 픽셀 도안. 몸과 같은 캔버스에 합성하여 모션과 분리되지 않는다.
  function drawWeapon(P, key, handX, handY, stage, skin) {
    const x = handX + 1, y = handY;
    const scale = {infant:.47, child:.65, teen:.83, adult:1, elder:.94}[stage] || 1;
    const len = n => Math.max(3,Math.round(n*scale));
    const tail = Math.min(4,42-y);
    const q = (dx,dy,w,h,col) => P(x+dx,y+dy,w,h,col);
    const outline="#20202b", gold="#d8b13a", lightGold="#ffdf7a";
    const grip = (col,wrap,pommel) => {
      q(-1,-3,2,tail+3,outline); q(0,-3,1,tail+3,col);
      q(0,-2,1,1,wrap); q(0,Math.min(2,tail-1),1,1,wrap);
      q(-1,tail,2,1,pommel);
    };
    const blade = (length,width,core,edge,curve,detail) => {
      const n=len(length);
      for(let i=0;i<n;i++){
        const shift=curve?Math.floor(i/Math.max(5,Math.round(8*scale))):0;
        const w=i===n-1?1:i===n-2?Math.min(2,width):width;
        const dx=shift-Math.floor(w/2),dy=-5-i;
        q(dx,dy,w,1,core); if(w>1)q(dx+w-1,dy,1,1,edge);
        if(detail)detail(dx,dy,w,i);
      }
    };
    switch(key){
      case "요루":{
        const n=len(23);
        for(let i=0;i<n;i++){
          const shift=Math.floor(i/Math.max(5,Math.round(8*scale)));
          const w=i===n-1?1:i>=n-3?2:i<3?3:stage==="infant"?3:5;
          const dx=shift-Math.floor(w/2);
          q(dx,-5-i,w,1,outline);
          if(w>=3)q(dx+1,-5-i,w-2,1,"#363746");
          if(w>1)q(dx+w-1,-5-i,1,1,"#686b79");
        }
        grip("#5b3424",gold,lightGold);
        q(-3,-5,7,2,gold);q(-3,-6,1,3,lightGold);q(3,-6,1,3,lightGold);
        q(-1,-7,2,3,gold);q(0,-5,1,1,"#a33b50");q(0,tail,1,1,lightGold);
        break;
      }
      case "엔마":
        blade(16,3,"#cbd0df","#f2f4fa",true);
        grip("#733aab","#d4a6eb",gold);
        q(-2,-4,5,1,"#b98a45");q(-1,-5,3,1,gold);q(-1,-3,3,1,"#c49a51");q(0,-4,1,1,"#f3ce80");
        break;
      case "슈스이":
        blade(17,4,"#252633","#5b5d6b",true,(dx,dy,w,i)=>{if(w>=3)q(dx+(i%4<2?0:1),dy,1,1,"#b33e46");});
        grip("#282431","#9d3c46",gold);q(-2,-4,5,1,"#b1843a");q(-1,-5,3,1,"#71422e");
        break;
      case "화도 일문자":
        blade(15,3,"#c8d1df","#ffffff",true);
        grip("#eee9db","#b9b8bc","#ede5d1");
        q(-1,-5,3,1,gold);q(-2,-4,5,1,"#b89b58");q(-1,-3,3,1,lightGold);
        break;
      case "일반 검":case "강철 검":case "정밀 단조검":case "명공의 검":{
        const grade=["일반 검","강철 검","정밀 단조검","명공의 검"].indexOf(key);
        blade(12+grade,2+(grade>=2?1:0),grade===3?"#65798d":"#b6c4cd","#f1f6f8",true);
        grip(grade>=2?"#4e374d":"#63432d",grade>=2?gold:"#c3bba7",grade>=2?gold:outline);q(-1,-4,3+(grade>=2?1:0),1,grade>=2?gold:"#56545d");break;
      }
      case "유바시리":
        blade(14,2,"#abbccf","#f0f5ff",true);
        grip("#242733",gold,gold);q(-1,-4,3,1,gold);q(-1,-5,1,1,lightGold);q(1,-3,1,1,gold);
        break;
      case "키코쿠":
        blade(20,3,"#aeb6c9","#e8edf6",true);
        grip("#25242b","#e3ded8","#39343a");
        q(-3,-5,6,2,"#d0c6b4");q(-2,-6,4,1,"#e5dfd2");q(-3,-4,1,2,"#8d8175");q(2,-4,1,2,"#8d8175");
        break;
      case "시구레":
        blade(15,3,"#658db1","#c9e4f5",true);
        grip("#315b53","#d6dacf",gold);q(-2,-4,5,1,"#a98e4f");
        break;
      case "라그니르 (철뢰)":{
        const n=len(19),w=stage==="infant"?5:stage==="child"?7:9,h=stage==="infant"?4:stage==="child"?5:7;
        q(-1,-n,2,n+tail+1,"#63432d");q(0,-n,1,n+tail,"#aa7845");
        q(-1,-Math.round(n*.58),2,Math.max(2,Math.round(4*scale)),"#e7e4da");
        q(0,-Math.round(n*.58)+1,1,1,"#b8b5b2");
        const left=-Math.floor(w/2)+1,top=-n-h+2;
        q(left,top,w,h,"#1d222b");q(left+1,top+1,w-2,h-2,"#353c49");
        q(left+1,top+1,w-2,1,"#59636f");q(left+w-2,top+2,1,h-3,"#151a20");
        q(left,top+1,1,h-2,"#11161e");q(left+w-1,top+1,1,h-2,"#11161e");
        break;
      }
      case "그리폰":
        blade(18,3,"#b9c2c9","#f3f0e7",true);
        grip("#4e3e36","#d5a851",gold);
        q(-3,-4,6,2,"#b58a43");q(-3,-3,1,5,lightGold);q(-2,0,1,2,"#c89d50");q(1,-5,2,1,gold);break;
      case "이클립스":
        blade(21,4,"#3c3a48","#9893a0",true,(dx,dy,w,i)=>{if(w>=3&&i%3===0)q(dx+1,dy,1,1,"#976075");});
        grip("#292635","#9c585d",gold);q(-3,-4,7,2,"#a58a64");q(-2,-5,5,1,"#d9c19b");break;
      case "무라쿠모기리":{
        const n=len(18);
        q(-1,-n,2,n+tail+1,"#604337");q(0,-n,1,n+tail+1,"#ad8150");q(-1,-n,3,2,gold);
        const m=len(8);
        for(let i=0;i<m;i++){
          const dx=Math.floor(i/2),w=i===m-1?1:Math.min(4,m-i+1);
          q(dx-1,-n-1-i,w,1,"#c2cbd8");if(w>1)q(dx+w-2,-n-1-i,1,1,"#f4f7fc");
        }
        break;
      }
      default:return;
    }
    // 손가락이 손잡이 일부를 덮도록 마지막에 그린다.
    P(handX,handY,1,1,skin);
  }

  /* ---------------- 스프라이트 그리기 (격자 1칸 = 1px) ---------------- */
  const GW = 32, GH = 44;
  function build(a, blink, breath) {
    const c = document.createElement("canvas");
    c.width = GW; c.height = GH;
    const g = c.getContext("2d");
    const P = (x, y, w, h, col) => {
      if (!col || w <= 0 || h <= 0) return;
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    };
    const d = dimFor(a.stage, a.gender, actorBodyType(a)), look = a.look, f = a.outfit, race = a.race;
    const cx = GW >> 1, bottom = GH - 1;
    const up = breath ? 1 : 0;
    const legTop = bottom - d.lh;
    const tTop = legTop - d.th - up, tBot = legTop; // 몸통은 숨쉴 때 1칸 길어진다
    const tx = cx - (d.tw >> 1);
    const hx = cx - (d.hw >> 1), ht = tTop - d.hh;
    const skin = look.skin;
    const elder = a.stage === "elder";
    const hairCol = elder ? (a.ageReal >= 80 ? "#e4e4e4" : "#bdbdbd") : look.hair;
    const mermaidTail = race === "인어";
    const custom=look.custom||null,detail=custom?.raceDetail||0;

    // ── 뒤쪽: 날개·꼬리 ──
    if (race === "스카이피안") {
      const wy = tTop + 1;
      P(tx - d.aw - 3, wy, 3, 2, "#f6f6f6"); P(tx - d.aw - 2, wy + 2, 2, 2, "#f6f6f6");
      P(tx + d.tw + d.aw, wy, 3, 2, "#f6f6f6"); P(tx + d.tw + d.aw, wy + 2, 2, 2, "#f6f6f6");
      P(tx - d.aw - 3, wy + 1, 1, 1, "#cfd6de"); P(tx + d.tw + d.aw + 2, wy + 1, 1, 1, "#cfd6de");
      if(detail===1){P(tx-d.aw-4,wy-1,2,3,"#f6f6f6");P(tx+d.tw+d.aw+2,wy-1,2,3,"#f6f6f6");}if(detail===2){g.clearRect(tx-d.aw-3,wy,1,2);g.clearRect(tx+d.tw+d.aw+2,wy,1,2);}
    }
    if (race === "루나리아족") {
      // 검은 날개와 등의 불꽃(특수 종족)
      const W = "#25242b", H = "#45424e", big = detail === 1 ? 1 : 0, small = a.stage === "infant" ? 1 : 0;
      for (const s of [-1, 1]) {
        const e = s < 0 ? tx - d.aw : tx + d.tw + d.aw, q = (x, y, w, h, c) => P(s < 0 ? e - x - w : e + x, y, w, h, c);
        q(0, tTop, 2, 5 - small, W); q(2, tTop - 1 - big, 2, 7 - small + big, W); q(2, tTop - big, 1, 3, H);
        if (!small) { q(4, tTop - 2 - big, 1 + big, 6 + big, W); q(4, tTop - 1 - big, 1, 2, H); }
      }
      const fl = detail === 2 ? 2 : 0, fy = ht - 2;
      P(tx - 1, tTop - 3 - fl, 2, 4 + fl, "#e8752f"); P(tx + d.tw - 1, tTop - 3 - fl, 2, 4 + fl, "#e8752f");
      P(hx - 2, fy + 3 - fl, 1, 4 + fl, "#f0a23c"); P(hx + d.hw + 1, fy + 2 - fl, 1, 5 + fl, "#f0a23c");
      P(hx - 1, fy + 6, 1, 3, "#ffd76a"); P(hx + d.hw, fy + 6, 1, 3, "#ffd76a");
    }
    if ((race === "소인족" || race === "밍크족") && !mermaidTail) {
      const tc = race === "소인족" ? shade(look.fur, 1.1) : look.fur;
      P(tx + d.tw, legTop - 2, 2, 2, tc); P(tx + d.tw + 1, legTop - 4, 2, 2, tc);
    }

    // ── 다리 ──
    const legsW = d.lw * 2 + d.lg, lx = cx - (legsW >> 1);
    if (mermaidTail) {
      let w = legsW;
      for (let y = legTop; y < bottom - 1; y++) {
        const off = Math.floor((y - legTop) / 3);
        const ww = Math.max(2, w - off);
        P(cx - (ww >> 1), y, ww, 1, look.tail);
        if ((y + off) % 2 === 0) P(cx - (ww >> 1) + 1, y, 1, 1, shade(look.tail, 1.25));
      }
      P(cx - (legsW >> 1) - 1, bottom - 1, legsW + 2, 1, shade(look.tail, 0.85));
      if(detail===1)P(cx-legsW/2-2|0,bottom-3,legsW+4,2,look.tail);
      if(detail===2){P(cx-4,bottom-2,3,2,look.tail);P(cx+1,bottom-2,3,2,look.tail);}
    } else {
      const pc = f.overalls || f.pants;
      P(lx, legTop, d.lw, d.lh, pc);
      P(lx + d.lw + d.lg, legTop, d.lw, d.lh, pc);
    }

    // ── 몸통 ──
    const tH = tBot - tTop;
    const muscular = actorBodyType(a)==="upper" && a.stage!=="infant";
    // Only the upper-body type tapers from broad chest to a narrow waist.
    const taperAt = y => {
      if(!muscular)return 0;
      const r=Math.max(0,Math.min(tH-1,y-tTop)), max=Math.max(1,Math.floor((d.tw-legsW)/2));
      if(r===0)return 1;
      return Math.round(max*Math.max(0,(r-(tH-1)*0.28)/((tH-1)*0.72)));
    };
    // Map each clothing row onto the same silhouette, including coats and belts.
    const T = (x,y,w,h,col) => {
      if(!muscular)return P(x,y,w,h,col);
      if(w<=0||h<=0)return;
      for(let yy=y;yy<y+h;yy++){
        const inset=taperAt(yy), scale=(d.tw-2*inset)/d.tw;
        const left=tx+inset+Math.round((x-tx)*scale);
        const right=tx+inset+Math.round((x+w-tx)*scale);
        P(left,yy,Math.max(1,right-left),1,col);
      }
    };
    T(tx, tTop, d.tw, tH, f.shirt);
    if (f.stripes) for (let y = tTop + 2; y < tBot - 1; y += 2) T(tx + 1, y, d.tw - 2, 1, f.stripes);
    const tOut = shade(f.shirt, 0.62);
    if (a.stage !== "infant") {
      T(tx, tTop, d.tw, 1, tOut); T(tx, tBot - 1, d.tw, 1, tOut);
      T(tx, tTop, 1, tH, tOut); T(tx + d.tw - 1, tTop, 1, tH, tOut);
    }
    if(muscular){
      // Pixel-scale pectoral and oblique shading, in the current shirt color.
      const hi=shade(f.shirt,1.20), low=shade(f.shirt,0.78);
      const chestY=tTop+Math.max(2,Math.floor(tH/4)), chestW=Math.max(2,(d.tw>>1)-3);
      T(cx-1-chestW,chestY,chestW,1,hi); T(cx+1,chestY,chestW,1,hi);
      T(cx-1-chestW,chestY+1,chestW,1,low); T(cx+1,chestY+1,chestW,1,low);
      T(cx-1,chestY,1,2,low);
      T(tx+2,tTop+Math.floor(tH/2),1,Math.max(1,Math.floor(tH/4)),low);
      T(tx+d.tw-3,tTop+Math.floor(tH/2),1,Math.max(1,Math.floor(tH/4)),low);
    }
    if (f.overalls) {
      T(cx - 3, tTop + Math.floor(tH / 2), 6, Math.ceil(tH / 2), f.overalls);
      T(cx - 3, tTop, 1, tH, f.overalls); T(cx + 2, tTop, 1, tH, f.overalls);
      T(cx - 2, tTop + Math.floor(tH / 2) + 1, 1, 1, GOLD); T(cx + 1, tTop + Math.floor(tH / 2) + 1, 1, 1, GOLD);
    }
    if (f.skirt) {
      const sk = shade(f.shirt, 0.8);
      T(tx - 1, tBot - 2, d.tw + 2, 2, sk); T(tx - 1, tBot, d.tw + 2, Math.max(1, Math.floor(d.lh / 3)), sk);
    }
    if (f.ragged) for (let x = tx+taperAt(tBot-1); x < tx+d.tw-taperAt(tBot-1); x += 2) g.clearRect(x, tBot - 1, 1, 1);

    const has = (k) => f.acc.includes(k);
    if (has("tank")) {T(tx+2,tTop,Math.max(1,d.tw-4),2,skin);}
    if (has("vest")) { const vc = "#5a4029"; T(tx, tTop, 3, tH, vc); T(tx + d.tw - 3, tTop, 3, tH, vc); }
    if (has("apron") || has("apronS")) {
      T(tx + 2, tTop + Math.floor(tH / 3), d.tw - 4, tBot - tTop - Math.floor(tH / 3) + 2, "#ece7da");
      T(tx + 2, tTop, 1, Math.floor(tH / 3), "#ece7da"); T(tx + d.tw - 3, tTop, 1, Math.floor(tH / 3), "#ece7da");
    }
    if (has("sailorCollar")) {
      const nc = "#3b64a0";
      T(tx + 1, tTop + 1, d.tw - 2, 1, nc); T(cx - 2, tTop + 2, 1, 1, nc); T(cx + 1, tTop + 2, 1, 1, nc);
      T(cx - 1, tTop + 3, 2, 1, "#c9412f");
    }
    if (has("tie")) { T(cx - 1, tTop + 1, 2, 1, "#2f5fa8"); T(cx - 1, tTop + 2, 2, Math.min(5, tH - 3), "#2f5fa8"); }
    if (has("cpTie") || has("cpMask")) { T(cx-1,tTop+1,2,Math.max(1,Math.min(5,tH-2)),has("cpMask")?"#843c43":"#252b36"); }
    if (has("buttons")) for (let y = tTop + 2; y < tBot - 1; y += 2) T(cx - 1, y, 1, 1, "#a8a8a2");
    if (has("sash")) { T(tx + 1, tBot - 3, d.tw - 2, 1, "#d6a73a"); T(cx, tBot - 3, 1, 2, "#b88a24"); }
    if (has("belt")) { T(tx + 1, tBot - 2, d.tw - 2, 1, "#3a2a1e"); T(cx - 1, tBot - 2, 2, 1, GOLD); }
    if (has("collar")) { T(tx + 2, tTop, d.tw - 4, 1, "#6d6d6d"); T(cx, tTop + 1, 1, 1, "#9a9a9a"); }
    if (has("stethoscope")) {
      const sc = "#4a4f57", L = tx + 3, R = tx + d.tw - 4, by = tTop + Math.min(5, tH - 3);
      T(L, tTop, 1, by - tTop, sc); T(R, tTop, 1, by - tTop, sc); T(L, by, R - L + 1, 1, sc);
      T(cx - 1, by, 2, 2, "#5d6470");
    }
    if (has("scarf")) T(tx + 1, tTop, d.tw - 2, 2, "#8a2b2b");

    // ── 겉옷(코트) ──
    if (f.coat) {
      const cc = f.coat, co = shade(cc, 0.7);
      const extra = f.coatLong ? Math.min(3, d.lh - 1) : 0;
      T(tx - 1, tTop, 4, tH + extra, cc); T(tx + d.tw - 3, tTop, 4, tH + extra, cc);
      T(tx - 1, tTop, d.tw + 2, 1, cc);
      T(tx + 2, tTop + 1, 1, tH + extra - 1, co); T(tx + d.tw - 3, tTop + 1, 1, tH + extra - 1, co);
      if (has("goldTrim")) { T(tx + 2, tTop + 1, 1, tH + extra - 1, GOLD); T(tx + d.tw - 3, tTop + 1, 1, tH + extra - 1, GOLD); }
    }
    if (has("haori")) { // 하오리 자락의 흰 물결무늬
      const hem = tBot - 2;
      for (const x of [tx - 1, tx + 1, tx + d.tw - 2, tx + d.tw]) T(x, hem, 1, 1, "#fbf4e6");
      for (const x of [tx, tx + d.tw - 1]) T(x, hem - 1, 1, 1, "#fbf4e6");
    }
    if (has("cpBadge")) T(tx+d.tw-3,tTop+2,1,1,"#b7a674");
    if (has("chain")) { T(cx - 2, tTop + 3, 1, 1, GOLD); T(cx - 1, tTop + 4, 2, 1, GOLD); T(cx + 1, tTop + 3, 1, 1, GOLD); }
    if (has("medal")) { T(tx + 1 + (f.coat ? 2 : 0), tTop + 2, 1, 1, "#c9412f"); T(tx + 1 + (f.coat ? 2 : 0), tTop + 3, 1, 1, GOLD); }

    // ── 팔 ──
    const armY = tTop + (a.stage === "infant" ? 0 : 1);
    const sleeve = f.coat || f.sleeve;
    const drawArm = (x) => {
      if (sleeve) { P(x, armY, d.aw, Math.max(1, d.ah - 2), sleeve); P(x, armY + d.ah - 2, d.aw, 2, skin); }
      else if (f.kind === "baby") { P(x, armY, d.aw, 1, f.shirt); P(x, armY + 1, d.aw, d.ah - 1, skin); }
      else P(x, armY, d.aw, d.ah, skin);
    };
    let rHandX = tx+d.tw+d.aw-1;
    if(muscular){
      // Rounded deltoids, thick biceps and a slimmer forearm. Follow the
      // torso inward slightly so arms do not float beside the narrowed waist.
      const armRow=(i,right)=>{
        const y=armY+i, t=i/Math.max(1,d.ah-1);
        const w=Math.max(2,d.aw-(i===0||t>=0.62?1:0));
        const inset=Math.min(taperAt(y),Math.floor(t*3));
        const x=right?tx+d.tw-inset-1:tx+inset-w+1;
        return {x,y,w};
      };
      for(const right of [false,true]){
        for(let i=0;i<d.ah;i++){
          const {x,y,w}=armRow(i,right), col=sleeve&&i<d.ah-2?sleeve:skin;
          P(x,y,w,1,col);
          if(w>=3&&i>0&&i<d.ah-1){
            P(right?x+w-1:x,y,1,1,shade(col,0.77));
            if(i<Math.ceil(d.ah*0.55))P(right?x:x+w-1,y,1,1,shade(col,1.14));
          }
        }
      }
      const hand=armRow(d.ah-1,true);rHandX=hand.x+hand.w-1;
    }else {drawArm(tx - d.aw); drawArm(tx + d.tw);}
    if (has("epaulette")) { P(tx - d.aw, tTop, d.aw + 1, 1, GOLD); P(tx + d.tw - 1, tTop, d.aw + 1, 1, GOLD); }
    const handY = armY + d.ah - 1;
    if (has("bag")) {
      const bx = tx + d.tw - 2, by = tBot - 4;
      P(bx, by, 4, 4, "#a07a3a"); P(bx, by + 3, 4, 1, "#7d5c28"); P(bx + 3, by, 1, 4, "#7d5c28");
      P(bx + 1, by - 1, 2, 1, "#7d5c28");
    }
    if (!a.weapon && has("sword")) { P(tx - d.aw - 1, tBot - 2, 1, Math.min(d.lh, 6), "#c9ccd2"); P(tx - d.aw - 1, tBot - 3, 1, 1, "#26262a"); P(tx - d.aw - 2, tBot - 2, 3, 1, GOLD); }
    if (!a.weapon && has("book")) { P(rHandX - 1, handY - 1, 3, 3, "#7a3b2a"); P(rHandX, handY - 1, 1, 3, "#e8dcc0"); }
    if (!a.weapon && has("rod")) {
      for (let i = 0; i < 7; i++) P(rHandX + 1 + (i >> 1), handY - 1 - i, 1, 1, "#7a5a3a");
      P(rHandX + 5, handY - 8, 1, 4, "#d9d9d9");
    }
    if (!a.weapon && a.cane) P(rHandX + 1, handY, 1, bottom - handY, "#7a5a3a");

    // ── 머리 ──
    P(hx, ht, d.hw, d.hh, skin);
    const eyeY = ht + Math.floor(d.hh * 0.5);
    const ex1 = hx + Math.floor(d.hw / 4), ex2 = hx + d.hw - 1 - Math.floor(d.hw / 4);
    if (race === "밍크족") {
      P(cx - 1, eyeY + 1, 2, 2, shade(look.fur, 1.18)); P(cx - 1, eyeY + 1, 2, 1, "#3a2a24");
    }
    if (race === "어인") { P(hx, eyeY + 1, 1, 1, shade(skin, 0.75)); P(hx + d.hw - 1, eyeY + 1, 1, 1, shade(skin, 0.75)); }
    if (blink) { P(ex1, eyeY, 1, 1, shade(skin, 0.72)); P(ex2, eyeY, 1, 1, shade(skin, 0.72)); }
    else {
      const shape=a.stage==="infant"?0:custom?.eyeShape||0;
      P(ex1,eyeY,1,1,EYE);P(ex2,eyeY,1,1,EYE);
      if(shape===1){P(ex1,eyeY-1,1,1,EYE);P(ex2,eyeY-1,1,1,EYE);}
      if(shape===2){P(ex1-1,eyeY,2,1,EYE);P(ex2,eyeY,2,1,EYE);}
      if(shape===3){P(ex1-1,eyeY-1,1,1,EYE);P(ex2+1,eyeY-1,1,1,EYE);}
      if(shape===4){P(ex1,eyeY-1,1,1,shade(skin,.65));P(ex2,eyeY-1,1,1,shade(skin,.65));}
    }
    if (a.stage === "infant" || a.stage === "child") {
      g.globalAlpha = 0.45; P(ex1 - 1, eyeY + 1, 1, 1, "#e46a6a"); P(ex2 + 1, eyeY + 1, 1, 1, "#e46a6a"); g.globalAlpha = 1;
    }
    if (has("glasses")) {
      P(ex1 - 1, eyeY, 1, 1, "#333"); P(ex2 + 1, eyeY, 1, 1, "#333");
      P(ex1, eyeY - 1, ex2 - ex1 + 1, 1, "#333");
    }

    // ── 머리카락 ──
    const female = a.gender === "여성";
    const style = look.style % 3;
    const hairTopY = ht - d.hairH;
    if (a.stage === "infant") {
      P(cx - 1, ht - 1, 2, 1, hairCol); P(cx, ht - 2, 1, 1, hairCol);
    } else if(custom) {
      const c=hairCol,st=custom.hairStyle,top=hairTopY;
      if(st!==10){
        P(hx,st===11?ht-1:top,d.hw,st===11?2:d.hairH+1,c);
        switch(st){
          case 0:P(hx,ht,1,2,c);P(hx+d.hw-1,ht,1,2,c);break;
          case 1:for(let x=hx;x<hx+d.hw;x+=2)P(x,top-1,1,2,c);break;
          case 2:P(hx,ht,d.hw-3,1,c);P(hx,ht+1,2,1,c);P(cx+2,top,1,2,shade(c,.7));break;
          case 3:P(hx-1,ht-1,2,d.hh+4,c);P(hx+d.hw-1,ht-1,2,d.hh+4,c);break;
          case 4:P(hx-1,ht-1,2,d.hh,c);P(hx+d.hw-1,ht-1,2,d.hh,c);break;
          case 5:P(cx-2,top-3,4,3,c);break;
          case 6:P(hx+d.hw-1,ht-1,3,d.hh+2,c);P(hx+d.hw+1,ht+3,2,d.hh,c);break;
          case 7:P(hx-2,ht,2,d.hh+2,c);P(hx+d.hw,ht,2,d.hh+2,c);break;
          case 8:for(let x=hx-1;x<=hx+d.hw;x+=2)P(x,top+(x%2)-1,2,3,c);P(hx-1,ht,2,3,c);P(hx+d.hw-1,ht,2,3,c);break;
          case 9:P(hx,top,d.hw,d.hairH+1,skin);P(cx-1,top-2,3,d.hairH+3,c);break;
          case 11:break;
          case 12:P(hx,top-1,d.hw-2,2,c);P(hx,ht,Math.max(1,d.hw-4),2,c);break;
          case 13:for(let y=ht+2;y<ht+d.hh+5;y+=2){P(hx-1,y,2,2,c);P(hx,y+1,1,1,shade(c,.7));}break;
          case 14:P(hx,ht,d.hw,2,c);P(hx+1,ht+2,2,1,c);break;
        }
      }
    } else if (!female) {
      if (elder && style === 1) {
        P(hx, ht, 1, 2, hairCol); P(hx + d.hw - 1, ht, 1, 2, hairCol); // 옆머리만 남은 대머리
      } else {
        P(hx, hairTopY, d.hw, d.hairH, hairCol);
        if (style === 0) P(hx - 1, ht - 1, d.hw + 2, 1, hairCol);
        if (style === 1) for (let x = hx; x < hx + d.hw; x += 2) P(x, hairTopY - 1, 1, 1, hairCol);
        if (style === 2) { P(hx, ht, d.hw - 3, 1, hairCol); P(hx, ht, 1, 2, hairCol); }
        else { P(hx, ht, 1, 1, hairCol); P(hx + d.hw - 1, ht, 1, 1, hairCol); }
      }
    } else {
      P(hx, hairTopY, d.hw, d.hairH, hairCol);
      P(hx, ht, d.hw, 1, hairCol); // 앞머리
      P(hx + 2, ht, d.hw - 4, 1, skin); // 이마가 살짝 보이게
      P(hx + 2 + ((look.seed >> 3) & 1), ht, 1, 1, hairCol);
      if (a.stage === "child") {
        P(hx - 2, eyeY - 1, 2, 2, hairCol); P(hx + d.hw, eyeY - 1, 2, 2, hairCol); // 양갈래
        P(hx - 1, ht, 1, 2, hairCol); P(hx + d.hw, ht, 1, 2, hairCol);
      } else if (style === 0) {
        P(hx - 1, ht - 1, 1, d.hh + 3, hairCol); P(hx + d.hw, ht - 1, 1, d.hh + 3, hairCol); // 긴 생머리
      } else if (style === 1) {
        P(cx - 2, hairTopY - 2, 4, 2, hairCol); // 올림머리
        P(hx - 1, ht, 1, 2, hairCol); P(hx + d.hw, ht, 1, 2, hairCol);
      } else {
        P(hx - 1, ht - 1, 1, d.hh, hairCol); P(hx + d.hw, ht - 1, 1, d.hh, hairCol); // 단발
      }
    }

    if(a.stage==="adult"||a.stage==="elder"){
      const beard=custom?.beard||(elder&&!custom&&a.gender==="남성"&&look.seed%3===0?2:0);
      const by=ht+d.hh-2,bc=hairCol;
      if(beard===1||beard===4||beard===5)P(cx-2,by-1,4,1,bc);
      if(beard===2||beard===4||beard===5||beard===6)P(cx-2,by+1,4,beard===5?3:beard===6?2:1,bc);
      if(beard===3||beard===5){P(hx,eyeY+1,1,3,bc);P(hx+d.hw-1,eyeY+1,1,3,bc);}
      if(beard===6)P(cx-1,by+3,2,1,bc);
      if(elder){P(ex1-1,eyeY+2,2,1,shade(skin,.82));P(ex2,eyeY+2,2,1,shade(skin,.82));}
    }
    if(a.stage!=="infant"&&a.stage!=="child"){
      for(const scar of new Set([custom?.scar||0,look.battleScar||0])){
        const co=shade(skin,.62),ey=eyeY;
        if(scar===1||scar===2){const x=scar===1?ex1:ex2;P(x-1,ey-2,1,2,co);P(x,ey+1,1,2,co);}
        if(scar===3||scar===4){const x=scar===3?hx:hx+d.hw-2;P(x,ey+2,2,1,co);}
        if(scar===5)P(cx,ht+1,2,1,co);
        if(scar===6)P(cx-1,ht+d.hh-1,2,1,co);
      }
    }
    // ── 모자 ──
    let hat = f.hat;
    const acc=custom?.accessory||0,restricted=["prisoner","slave","celestial"].includes(f.kind)||has("cpMask");
    if(a.stage!=="infant"&&!restricted&&!hat){if(acc===5)hat={t:"headband",col:"#d8b13a"};if(acc===7)hat={t:"bandana",col:look.shirt};if(acc===8)hat={t:"goggles"};}
    if(a.stage!=="infant"&&!restricted){
      if(acc===1||acc===2){const col=acc===2?"#1a2028":"#65758a";P(ex1-1,eyeY-1,3,2,col);P(ex2-1,eyeY-1,3,2,col);P(ex1+2,eyeY-1,Math.max(1,ex2-ex1-3),1,col);if(acc===1){P(ex1,eyeY,1,1,EYE);P(ex2,eyeY,1,1,EYE);}}
      if(acc===3||acc===4)P(hx-1,eyeY+2,1,2,GOLD);
      if(acc===4)P(hx+d.hw,eyeY+2,1,2,GOLD);
      if(acc===6){P(cx-2,tTop+1,4,1,GOLD);P(cx,tTop+2,1,2,GOLD);}
      if(acc===9){P(ex2-1,eyeY-1,3,3,"#24252b");P(hx,eyeY-1,d.hw,1,"#24252b");}
      if(acc===10)P(cx-2,tTop+1,4,2,"#b54848");
    }
    if (hat && a.stage !== "infant") {
      switch (hat.t) {
        case "pirate":
          P(hx + 1, ht - 4, d.hw - 2, 3, hat.col); P(hx - 2, ht - 1, d.hw + 4, 1, hat.col);
          P(hx - 1, ht - 2, d.hw + 2, 1, hat.col);
          if (hat.band) P(hx + 1, ht - 2, d.hw - 2, 1, hat.band);
          P(cx - 1, ht - 4 + (hat.band ? 0 : 1), 2, hat.skull ? 2 : 1, "#f2f2f2");
          break;
        case "bandana":
          P(hx, ht - 2, d.hw, 2, hat.col); P(hx - 1, ht, d.hw + 2, 1, hat.col);
          P(hx + d.hw, ht + 1, 2, 1, hat.col); P(hx + d.hw + 1, ht + 2, 1, 1, hat.col);
          break;
        case "navyCap":
          P(hx - 1, ht - 4, d.hw + 2, 3, "#e8edf3"); P(hx, ht - 1, d.hw, 1, "#3b64a0");
          break;
        case "officer":
          P(hx - 1, ht - 4, d.hw + 2, 2, "#f0f2f5"); P(hx, ht - 2, d.hw, 1, "#2b3a5a");
          P(cx - 1, ht - 3, 2, 1, GOLD); P(hx, ht - 1, d.hw, 1, "#1e1e24");
          break;
        case "chef": {
          const top = hat.tall ? 7 : 5;
          P(hx, ht - top, d.hw, top - 1, "#f7f7f4"); P(hx - 1, ht - top, d.hw + 2, 3, "#f7f7f4");
          P(hx, ht - 1, d.hw, 1, "#d9d9d4");
          break;
        }
        case "headband":
          P(hx, ht, d.hw, 1, hat.col); P(hx + d.hw, ht, 1, 2, hat.col);
          break;
        case "straw":
          P(hx + 1, ht - 3, d.hw - 2, 2, "#e6c24a"); P(hx + 1, ht - 2, d.hw - 2, 1, hat.band || "#c9412f");
          P(hx - 3, ht - 1, d.hw + 6, 1, "#d8b23f");
          break;
        case "bucket":
          P(hx, ht - 3, d.hw, 2, hat.col); P(hx - 1, ht - 1, d.hw + 2, 1, shade(hat.col, 0.82));
          break;
        case "chopper": // 출석 보상 쵸파 모자: 분홍 모자와 흰 X, 양옆의 뿔
          P(hx - 2, ht - 4, 2, 1, "#8a5a36"); P(hx - 3, ht - 7, 1, 4, "#8a5a36"); P(hx - 5, ht - 6, 2, 1, "#8a5a36"); P(hx - 5, ht - 7, 1, 1, "#8a5a36");
          P(hx + d.hw, ht - 4, 2, 1, "#8a5a36"); P(hx + d.hw + 2, ht - 7, 1, 4, "#8a5a36"); P(hx + d.hw + 3, ht - 6, 2, 1, "#8a5a36"); P(hx + d.hw + 4, ht - 7, 1, 1, "#8a5a36");
          P(hx, ht - 6, d.hw, 5, "#e583ab"); P(hx + 1, ht - 7, d.hw - 2, 1, "#e583ab"); P(hx - 2, ht - 1, d.hw + 4, 1, "#c4628c");
          for (const [x, y] of [[-2, -6], [1, -6], [-1, -5], [0, -5], [-1, -4], [0, -4], [-2, -3], [1, -3]]) P(cx + x, ht + y, 1, 1, "#fbf7f2");
          break;
        case "newyear": // 새해 하오리의 홍백 매듭 머리띠와 매화
          for (let i = 0; i < d.hw; i++) P(hx + i, ht, 1, 1, i % 4 < 2 ? "#c4372f" : "#fbf4e6");
          P(hx + d.hw, ht, 1, 3, "#c4372f"); P(hx + d.hw + 1, ht + 1, 1, 3, "#fbf4e6");
          P(hx, ht - 2, 3, 3, "#f3a9b8"); P(hx + 1, ht - 1, 1, 1, GOLD);
          break;
        case "top":
          P(hx + 1, ht - 6, d.hw - 2, 5, "#222226"); P(hx + 1, ht - 2, d.hw - 2, 1, "#8a2a2a");
          P(hx - 1, ht - 1, d.hw + 2, 1, "#222226");
          break;
        case "explorer":
          P(hx, ht - 3, d.hw, 2, "#c8a46a"); P(hx, ht - 2, d.hw, 1, "#6b4a2a"); P(hx - 2, ht - 1, d.hw + 4, 1, "#b8935a");
          break;
        case "hood":
          P(hx - 1, ht - 3, d.hw + 2, 3, hat.col); P(hx - 1, ht, 1, d.hh - 2, hat.col); P(hx + d.hw, ht, 1, d.hh - 2, hat.col);
          break;
        case "hard":
          P(hx, ht - 3, d.hw, 3, "#e6c23a"); P(hx - 1, ht - 1, d.hw + 2, 1, "#cfa92c");
          break;
        case "goggles":
          P(hx, ht, d.hw, 1, "#55575c"); P(hx + 1, ht - 1, 2, 2, "#8fd0e8"); P(hx + d.hw - 3, ht - 1, 2, 2, "#8fd0e8");
          break;
        case "beanie":
          P(hx, ht - 3, d.hw, 3, hat.col); P(hx, ht - 1, d.hw, 1, shade(hat.col, 1.35));
          break;
        case "skipper":
          P(hx - 1, ht - 4, d.hw + 2, 3, "#24324d"); P(hx, ht - 1, d.hw, 1, "#1b1b20"); P(cx - 1, ht - 3, 2, 1, GOLD);
          break;
      }
    }

    if (has("cpMask")) {
      P(hx,ht+1,d.hw,d.hh-1,"#c0c5c3");P(hx+1,ht+1,d.hw-2,Math.max(1,d.hh-2),"#efe9d9");
      P(ex1,eyeY,1,1,"#262b35");P(ex2,eyeY,1,1,"#262b35");P(cx-1,Math.min(ht+d.hh-1,eyeY+2),2,1,"#a79b8d");
    }
    // ── 종족 표시: 귀·뿔·지느러미 ──
    if (race === "밍크족") {
      P(hx - 1, ht - 3, 2, 3, look.fur); P(hx + d.hw - 1, ht - 3, 2, 3, look.fur);
      P(hx, ht - 2, 1, 1, "#e9a3a3"); P(hx + d.hw - 1, ht - 2, 1, 1, "#e9a3a3");
      if(detail===1){P(hx-1,ht-4,1,2,look.fur);P(hx+d.hw,ht-4,1,2,look.fur);}
      if(detail===2){P(hx-1,ht-6,2,4,look.fur);P(hx+d.hw-1,ht-6,2,4,look.fur);}
    } else if (race === "고대 거인족") {
      // 머리 양쪽의 뿔
      const C1 = "#d9c9a3", C2 = "#a8926a", y = ht + 1, up2 = a.stage === "infant" ? 0 : detail === 2 ? 3 : 2;
      for (const s of [-1, 1]) {
        const q = (x, yy, w, h, c) => P(s < 0 ? hx - x - w : hx + d.hw + x, yy, w, h, c);
        q(0, y - 1, 2, 2, C2);
        if (!up2) continue;
        if (detail === 1) { q(1, y - 3, 1, 2, C1); q(2, y - 5, 1, 2, C1); }
        else { q(2, y - 1 - up2, 2, up2 + 1, C1); q(1, y - 3 - up2, 2, 2, C1); }
      }
    } else if (race === "삼안족" && a.stage !== "infant") {
      // 이마의 세 번째 눈(머리카락 위에 그려 언제나 보인다)
      const ey = Math.max(ht + 1, eyeY - 2), col = detail === 2 ? "#c23b3b" : "#7a4bb8";
      if (a.eyeShut) P(cx - 2, ey, 4, 1, shade(skin, 0.7));
      else if (detail === 1) P(cx - 1, ey, 2, 1, col);
      else { P(cx - 2, ey, 4, 1, "#fff"); P(cx - 1, ey, 2, 1, blink ? shade(skin, 0.72) : col); }
    } else if (race === "버커니어족" && a.stage !== "infant") {
      P(hx - 1, ht - 2, 1, 2, "#e9dfc8"); P(hx - 2, ht - 3, 1, 1, "#e9dfc8");
      P(hx + d.hw, ht - 2, 1, 2, "#e9dfc8"); P(hx + d.hw + 1, ht - 3, 1, 1, "#e9dfc8");
    } else if (race === "어인" && !hat) {
      const fc = shade(skin, 0.68);
      if(detail===1){P(hx-2,eyeY-1,2,3,fc);P(hx+d.hw,eyeY-1,2,3,fc);}else{P(cx-1,hairTopY-2,2,2,fc);P(cx,hairTopY-3,1,1,fc);if(detail===2){P(cx-3,hairTopY-1,1,2,fc);P(cx+2,hairTopY-1,1,2,fc);}}
    }

    // ── 천룡인 버블 헬멧 ──
    if (f.bubble) {
      const rx = (d.hw >> 1) + 2, ry = ((d.hh + d.hairH) >> 1) + 2, ccx = cx - 0.5, ccy = ht + d.hh / 2 - d.hairH / 2;
      for (let y = -ry - 1; y <= ry + 1; y++)
        for (let x = -rx - 1; x <= rx + 1; x++) {
          const v = (x * x) / (rx * rx) + (y * y) / (ry * ry);
          const px = Math.round(ccx + x), py = Math.round(ccy + y);
          if (v <= 1.0 && v > 0.72) { g.globalAlpha = 0.85; P(px, py, 1, 1, "#d6efff"); }
          else if (v <= 0.72) {
            const id = g.getImageData(px, py, 1, 1).data;
            if (id[3] < 10) { g.globalAlpha = 0.18; P(px, py, 1, 1, "#d6efff"); }
          }
        }
      g.globalAlpha = 1;
      P(Math.round(ccx - rx + 2), Math.round(ccy - ry + 1), 1, 2, "#ffffff");
    }

    if (a.weapon && f.kind!=="prisoner") drawWeapon(P, a.weapon, rHandX, handY, a.stage, skin);

    // ── 배경 위에서도 잘 보이도록 옅은 외곽선 ──
    const img = g.getImageData(0, 0, GW, GH), D = img.data;
    const solid = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && D[(y * GW + x) * 4 + 3] > 200;
    const mark = [];
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++) {
        if (D[(y * GW + x) * 4 + 3] > 40) continue;
        if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) mark.push((y * GW + x) * 4);
      }
    for (const i of mark) { D[i] = 18; D[i + 1] = 20; D[i + 2] = 28; D[i + 3] = 110; }
    g.putImageData(img, 0, 0);
    return { c, headTop: ht - d.hairH, hw: d.hw, tw: d.tw, aw: d.aw };
  }

  const cache = new Map();
  function baseSprite(a, blink, breath) {
    if (a.canonId && window.CanonSD) {
      const canonical=window.CanonSD.render(a.canonId, blink, breath, a.canonVariant);
      if(canonical){
        if(!a.weapon)return canonical;
        const k="armed|"+a.canonId+"|"+(a.canonVariant||"")+"|"+a.weapon+"|"+(+!!blink)+"|"+(+!!breath);
        if(cache.has(k))return cache.get(k);
        const c=document.createElement("canvas");c.width=canonical.c.width;c.height=canonical.c.height;
        const g=c.getContext("2d");g.drawImage(canonical.c,0,0);
        drawWeapon((x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);},a.weapon,Math.min(c.width-5,25),29,a.stage,"#edbc94");
        const sp={...canonical,c};if(cache.size>96)cache.clear();cache.set(k,sp);return sp;
      }
    }
    const k = a.akey + "|" + (blink ? 1 : 0) + (breath ? 1 : 0);
    let s = cache.get(k);
    if (!s) {
      if (cache.size > 96) cache.clear();
      s = build(a, blink, breath);
      cache.set(k, s);
    }
    return s;
  }

  /* ---------------- 동물계 각성 구름띠 (외형 전용) ---------------- */
  // 원작에서 검은 구름띠가 확인된 열매만 명시적으로 허용한다.
  const BLACK_ZOAN_CLOUD = new Set(["고양이고양이 열매 모델 표범","소소 열매 모델 기린"]);
  // 기존 fruitType은 모델 없는 동물계 및 니카를 초인계로 분류하므로
  // 여기서만 보완한다. 기존 전투/각성 판정은 변경하지 않는다.
  const MODELLESS_ZOAN = new Set(["고무고무 열매","사람사람 열매","코끼리코끼리 열매","두더지두더지 열매","말말 열매"]);
  function awakeningCloud(P) {
    const fruit = P?.fruit;
    if (!P?.flags?.awakened || !fruit) return null;
    if (BLACK_ZOAN_CLOUD.has(fruit)) return "black";
    if (MODELLESS_ZOAN.has(fruit) || (typeof fruitType === "function" && fruitType(fruit) === "동물계")) return "white";
    // Standalone preview/test contexts may not have the game's classifier.
    if (typeof fruitType !== "function" && / 열매 모델 /.test(fruit)) return "white";
    return null;
  }
  const awakeningCloudCache = new WeakMap();
  function cloudAnchor(a, breath) {
    const up = breath ? 1 : 0;
    if (a.canonId) {
      if (a.canonId==="luffy" && /^child/.test(a.canonVariant||"") || a.canonVariant==="kid") return 30-up;
      const canonY={luffy_gear2:24,luffy_gear3:22,luffy_boundman:19,luffy_snakeman:21,luffy_gear5:22};
      return (canonY[a.canonId]||25)-up;
    }
    const d=dimFor(a.stage,a.gender,actorBodyType(a));
    return GH-1-d.lh-d.th-2-up;
  }
  function cloudSprite(base, color, y, breath) {
    let byColor=awakeningCloudCache.get(base);
    if(!byColor){byColor=new Map();awakeningCloudCache.set(base,byColor);}
    const key=[color,y,+!!breath].join("|");
    if(byColor.has(key))return byColor.get(key);
    const c=document.createElement("canvas");c.width=base.c.width;c.height=base.c.height;
    const g=c.getContext("2d");g.imageSmoothingEnabled=false;
    const dark=color==="black";
    const edge=dark?"#16141e":"#8993a5",shade=dark?"#34303f":"#c8d0de",fill=dark?"#25232e":"#f4f5f7",hi=dark?"#62586e":"#ffffff";
    const P=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
    const E=(x,y,rx,ry,col)=>{for(let j=-ry;j<=ry;j++){const a=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));P(x-a,y+j,2*a+1,1,col);}};
    const puff=(x,y,rx,ry)=>{E(x,y,rx,ry,edge);E(x,y,rx-1,ry-1,shade);E(x,y-1,rx-1,Math.max(1,ry-2),fill);P(x-1,y-1,2,1,hi);};
    // A continuous floating sash behind the neck, rising in curls on both sides.
    y=Math.max(12,Math.min(c.height-10,y));
    E(16,y+3,10,4,edge);E(16,y+3,9,3,shade);E(16,y+2,8,2,fill);
    const drift=breath?1:0;
    puff(8,y+1,5,4);puff(23,y+1,5,4);
    puff(5,y-3-drift,4,4);puff(26,y-3+drift,4,4);
    puff(8,y-6-drift,3,3);puff(23,y-6+drift,3,3);
    P(7,y-8-drift,3,1,edge);P(8,y-8-drift,2,1,fill);
    P(22,y-8+drift,3,1,edge);P(22,y-8+drift,2,1,fill);
    // The original head, eyes, outfit and weapons remain in front of the sash.
    g.drawImage(base.c,0,0);
    const sp={...base,c};byColor.set(key,sp);return sp;
  }
  function sprite(a,blink,breath) {
    const base=baseSprite(a,blink,breath);
    return a.player&&a.awakeningCloud?cloudSprite(base,a.awakeningCloud,cloudAnchor(a,breath),breath):base;
  }

  /* ---------------- 장면 판단 ---------------- */
  const ENCOUNTER = new Set(["mihawk", "summit war", "shanks", "bigmom", "teach", "kaido", "imu", "luffy", "zoro", "garp", "sanji", "ryuma", "seaking"]);
  let sceneCtx = "calm", sceneCanonId = null, scenePlayerId = null, sceneFoeId = null, sceneFoeName = null;
  function classify(x, phase) {
    if (phase === "birth") return "birth";
    if (phase === "death") return "death";
    if (phase === "yearend" || !x) return "calm";
    let k = "";
    try { k = String((typeof sceneKey === "function" ? sceneKey(x) : x.key) || ""); } catch (e) { k = String(x.key || ""); }
    const t = String(x.title || "");
    const tags = (Array.isArray(x.tags) ? x.tags : []).map((s) => String(s).toLowerCase());
    if (tags.some((s) => ENCOUNTER.has(s))) return "encounter";
    if (tags.includes("battle") ||
      /^(battle_|fight_|npc_(duel|enemy|betray)|revenge_|rivalfinal_|strong_foe|sword_|canon_marineford|job_raid|job_crewwar|job_occupy|hz_(pirate|navy))/.test(k))
      return "battle";
    if (/^(hz_|ship_)/.test(k) || k === "voyage") return "sea";
    if (/^(tragedy_|canon_(ohara|gray|flevance)|imu_|cel_imu)|flood/.test(k)) return "crisis";
    if (/^(fam_|npc_death|promise_|life_change|kid_)/.test(k) || /가족|결혼|출산|부모|아버지|어머니|배우자|자녀|손주|육아/.test(t)) return "family";
    if (/^(job_|cp_)/.test(k) || tags.includes("navy")) return "work";
    return "calm";
  }

  /* ---------------- 등장인물 구성 ---------------- */
  function npcNear(P, n) {
    const here = P.place && P.place.name;
    if (n.role === "배우자") return true;
    if (n.role === "자녀" && !n.indep) return true;
    if (n.home) return n.home === here;
    if (n.role === "부모" || n.role === "형제") return ((P.birthPlace || P.place) || {}).name === here;
    return true;
  }
  // 직업은 그대로 두고 플레이어 외형만 변경한다. 구 세이브의 선택도 복원한다.
  function outfitSelection(look) {
    if(look?.outfitMode==="job")return "job";
    if(look?.lootEquipped&&Object.hasOwn(LOOT_COSTUMES,look.lootEquipped)&&look.lootCostumes?.includes(look.lootEquipped))return look.lootEquipped;
    return look?.outfitMode==="casual"||look?.custom?"":"job";
  }
  function outfitOverrideAllowed(a) {
    return a.player&&a.stage!=="infant"&&!a.imprisoned&&!/노예|수감/.test((a.status||"")+" "+(a.job||"")+" "+(a.track||""));
  }
  function makeActor(o) {
    const a = Object.assign({ alpha: 1, ghost: false, cane: false }, o);
    a.stage = stageOf(a.stageAge);
    a.outfit = outfitFor({
      status: a.status, job: a.job, track: a.track, rank: a.rank, tier: a.tier || 0,
      stage: a.stage, gender: a.gender, look: a.look, captain: a.captain, imprisoned:a.imprisoned,
    });
    const customOutfit=outfitOverrideAllowed(a)&&outfitSelection(a.look)!=="job";
    if(customOutfit){
      a.outfit=outfitFor({status:"민간인",job:"민간인",stage:a.stage,gender:a.gender,look:a.look,tier:0});
    }
    if(!customOutfit&&a.player&&!a.imprisoned&&["adult","elder"].includes(a.stage)&&!["navy","cipherpol","celestial","slave","prisoner"].includes(a.outfit.kind)){
      if(a.emperor&&a.status==="해적"){a.outfit.coat="#54334e";a.outfit.coatLong=true;a.outfit.acc.push("goldTrim");a.outfit.hat={t:"pirate",col:"#24242a",band:GOLD,skull:true};}
      if(a.bestSword){a.outfit.coat="#243b47";a.outfit.coatLong=true;a.outfit.acc.push("goldTrim");}
    }
    lootOutfit(a);
    if (a.stage === "elder" && (a.stageAge >= 75 || a.outfit.kind === "retiree" || a.outfit.kind === "casual")) a.cane = a.stageAge >= 70;
    a.size = a.race === "고대 거인족" ? 1.4 : a.race === "거인족" ? 1.3 : a.race === "소인족" ? 0.55 : 1;
    a.akey = hash(JSON.stringify([a.look, a.stage, a.gender, a.race, a.outfit, a.cane, a.stageAge >= 30, a.ageReal >= 80, a.weapon || null, ...(a.eyeShut ? ["eyeShut"] : [])])).toString(36);
    a.off = hash(a.id) % 997;
    return a;
  }
  const storyLuffy=P=>!!(P.story||P.flags?.storyMode||P.flags?.storyFinale?.completed||P.storyHistory?.version===2&&P.canonId==="luffy");
  // Story identity must survive the deletion of P.story at the free-life handoff.
  const storyShanks=P=>!!(P.flags?.shanksStory||P.flags?.storyFinale?.shanks||P.story?.mode==="shanks"||P.storyHistory?.mode==="shanks"||P.canonId==="shanks"&&storyLuffy(P));
  // Derived from persisted fruit ownership; no separate transformation flag.
  function gashaPlayerForm(P) {
    if (P.fruit === "찰강찰강 열매") return P.flags?.awakened ? "bullet_awakened" : "bullet_armor";
    if ((P.extraFruits || []).includes("찰강찰강 열매")) return "bullet_armor";
    return null;
  }
  // 원작 인물의 어린이 도트(키 약 25칸)를 보통 아이(18칸)·청소년(23칸) 키에 맞춘다. 종족 크기와 곱한다.
  const canonKidSize = age => age < 13 ? 0.72 : 0.9;
  function playerActor(P) {
    const look = playerLook(P);
    const L = G("careerLadders");
    const job = P.careerTrack || P.job;
    const ladder = L && L[job];
    const lvl = ladder ? Math.min(ladder.length - 1, P.rankLevel || 0) : 0;
    let realA = P.age;
    try { if (typeof realAge === "function") realA = realAge(); } catch (e) {}
    const actor = makeActor({
      eyeShut: P.race === "삼안족" && !P.flags?.srace?.eye, // 세 번째 눈이 뜨이기 전
      id: "player", look, race: P.race, gender: P.gender, stageAge: P.age, ageReal: realA,
      status: P.status, job: P.job, track: P.careerTrack, rank: P.rankTitle, tier: tierOf(job, lvl),
      captain: P.status === "해적" && (P.rankTitle === "선장" || !!(P.flags && (P.flags.ownCrew || P.flags.pirateKingAchieved))),
      player: true, weapon: resolveWeapon(P), imprisoned:!!P.flags?.impelDown,emperor:!!P.flags?.emperor,bestSword:!!P.flags?.bestSword,
    });
    if(storyShanks(P)){
      actor.canonId=globalThis.CanonSD?.shanksPlayerId?.(P)||"shanks";
      actor.canonVariant=(actor.canonId==="shanks_child"&&!P.flags?.storyStrawHat||actor.canonId==="shanks_young"&&!P.flags?.storyStrawHat&&P.age>=27)?"nohat":"";
      actor.stage=P.age<3?"infant":P.age<17?"child":"adult";
      if(!(P.story&&P.flags?.storySwordIF)||P.age<17)actor.weapon=null;
    }
    else if(P.flags?.rocksStory){actor.canonId="rocks";actor.canonVariant=P.age<13?"child":P.story?.worldState?.events?.demon&&!P.story?.worldState?.events?.survived?"demon":"";actor.stage=P.age<13?"child":"adult";actor.weapon=null;}
    else if(storyLuffy(P)) { actor.canonId=(P.story?scenePlayerId:null)||"luffy"; actor.stage="adult"; if(!(P.story&&P.flags?.storySwordIF))actor.weapon=null; if(P.story?.prologueStep!==undefined){actor.canonId="luffy";actor.canonVariant=(P.age<13?"child":"teen")+(P.flags?.storyStrawHat?"":"-nohat");} }
    // 원작 인물로 살기(canon-life.js): 16세부터 그 인물의 원작 그림으로 보인다.
    else if(P.flags?.canonLife?.id&&P.age>=16&&globalThis.CanonSD?.resolve?.(P.flags.canonLife.id)===P.flags.canonLife.id){actor.canonId=P.flags.canonLife.id;actor.canonVariant="";actor.stage="adult";actor.weapon=null;}
    // 4~15세는 그 인물의 어린 시절 그림(0~3세는 보통 아기).
    else if(P.flags?.canonLife?.id&&P.age>=4&&P.age<16){const kid=globalThis.CanonSD?.kidForm?.(P.flags.canonLife.id);if(kid){actor.canonId=kid.id;actor.canonVariant=kid.variant;actor.stage="child";actor.weapon=null;actor.size*=canonKidSize(P.age);}}
    actor.awakeningCloud = awakeningCloud(P);
    const gashaForm = gashaPlayerForm(P);
    if (gashaForm) {
      actor.canonId = gashaForm;
      actor.canonVariant = "";
      actor.stage = "adult";
      actor.size = gashaForm === "bullet_awakened" ? 1.35 : 1.10;
      actor.weapon = null; // visual only; equipped weapon and stats stay intact.
      actor.cane = false;
    }
    return actor;
  }
  window.inheritChildLook = function(P,n,sp) {
    const race=n.race||P.race, seed=hash("npc|"+(n.id||n.name)), look=genLook(seed,race), a=playerLook(P), sr=sp.race||(rng(hash(sp.id||sp.name))()<0.6?P.race:"인간"), b=sp.look||genLook(hash("npc|"+(sp.id||sp.name)),sr);
    const palette=race==="어인"?SKIN_FISH:race==="버커니어족"?SKIN_BUCC:race==="루나리아족"?SKIN_LUNA:race==="밍크족"?FUR:SKIN;
    const choices=[a.skin,b.skin].filter(c=>palette.includes(c));
    if(choices.length) look.skin=choices[(seed>>>0)%choices.length];
    if(race==="밍크족") look.fur=look.skin;
    look.hair=race==="루나리아족"?"#ecebe6":(seed&1)?a.hair:b.hair; n.look=look; return look;
  };
  function npcActor(P, n, pl, inheritHair) {
    const r = rng(hash(n.id || n.name));
    const race = n.race || (n.role === "배우자" ? (r() < 0.6 ? P.race : "인간") : P.race);
    const look = n.look || genLook(hash("npc|" + (n.id || n.name)), race);
    if (n.role === "자녀" && !n.look) { const sp=(P.npcs||[]).find(x=>x.id===n.parentLookId || (!n.parentLookId && x.id===P.spouseId)); if(sp) window.inheritChildLook(P,n,sp); }
    if (n.look) Object.assign(look,n.look);
    if (inheritHair && !n.look) look.hair = pl.look.hair;
    const ageReal = Math.max(0, Math.floor(n.age || 0));
    const stageAge = Math.floor(ageReal / scaleOf(race));
    const job = n.job || "민간인";
    const a = makeActor({
      id: n.id || n.name, look, race, gender: n.gender || "남성", stageAge, ageReal,
      status: n.aff, job, track: job, rank: n.rank, tier: tierOf(job, levelOf(job, n.rank)),
      captain: n.aff === "해적" && /선장/.test(String(n.rank || "")),
    });
    const canonId = window.CanonSD?.npcId(n);
    if (canonId) { a.canonId = canonId; a.canonVariant = window.CanonSD.variantFor(canonId, n.rank || n.name, n.age); a.size = ["loki","loki_nidhogg","tot_musica"].includes(canonId) ? 1.3 : ["magellan","katakuri","moria","oars","queen","shirahoshi","sbear","kaido_dragon","kaido_hybrid","chopper_monster","burgess","sentomaru","inuarashi","nekomamushi"].includes(canonId) ? 1.12 : 1; a.stage = canonId==="uta_child"||canonId==="sugar"?"child":"adult"; }
    if (canonId && /_child$/.test(canonId) && P.flags?.canonLife?.id) a.size *= canonKidSize(stageAge);
    return a;
  }
  window.drawCompanionSD = function(n) {
    const P=G("p"),a=npcActor(P,n,playerActor(P),false),sp=sprite(a,false,0);
    const c=document.createElement("canvas");c.width=sp.c.width;c.height=sp.c.height;c.getContext("2d").drawImage(sp.c,0,0);c.setAttribute("aria-label",n.name);return c;
  };
  // 검수 페이지도 본편과 동일한 플레이어·캐시·무기 판정을 이용한다.
  window.PlayerWeaponSD = Object.freeze({ names: PREVIEW_WEAPONS, resolve: resolveWeapon, owned: ownedWeapons, display: weaponDisplayOf, equipDisplay: equipWeaponDisplay, awakeningCloud,
    preview(P, blink = false, breath = false) { const sp = sprite(playerActor(P),blink,breath), c = document.createElement("canvas"); c.width=GW; c.height=GH; c.getContext("2d").drawImage(sp.c,0,0); return c; }
  });

  const LOOT_COSTUMES=Object.freeze(Object.fromEntries([["luffy","루피의 붉은 조끼","#c83c32","#345d94",null,"straw",["vest"]],["zoro","조로의 녹색 검사복","#357b4d","#273f36","#285b40","bandana",["sash"]],["sanji","상디의 검은 정장","#e5d7ad","#232530","#292b35",null,["tie"]],["shanks","샹크스의 검은 망토","#e7e0cc","#6b503f","#24252c",null,["sash"]],["kaido","카이도의 백수 망토","#ba9a73","#463650","#614182",null,["belt"]],["bigmom","빅맘의 분홍 선장복","#df73ac","#b24079","#bd4f83","pirate",["goldTrim"]],["teach","검은수염의 검은 선장복","#a13c38","#28282e","#262026","pirate",["goldTrim","belt"]],["mihawk","미호크의 검붉은 코트","#862c3b","#282735","#26212c","top",["goldTrim","chain"]],["crocodile","크로커다일의 모피 코트","#c7a46d","#40332e","#7c684a",null,["goldTrim","scarf"]],["akainu","아카이누의 붉은 정장","#a72d35","#8d2933","#f1eee3","officer",["tie","epaulette"]],["kizaru","키자루의 황금색 정장","#d8b845","#b79b38","#f1eee3",null,["tie","glasses"]],["aokiji","아오키지의 푸른 조끼","#d6e1eb","#294976","#5476a2",null,["vest","tie"]],["fujitora","후지토라의 보라색 도복","#8265a9","#614b82","#e7e1d8",null,["sash"]],["ryokugyu","료쿠규의 녹색 전투복","#60874f","#47613c","#e7e1d8",null,["belt"]],["ace","에이스의 주황 모자 복장","#e4ab72","#333840",null,"bucket",["tank","belt"]],["whitebeard","흰수염의 흰 선장 코트","#e2ceb0","#c9b49d","#f4e9d6","bandana",["goldTrim","epaulette"]],["law","로의 노란 후드 코트","#d5ba49","#3e3d49","#30343c","beanie",["belt"]],["garp","가프의 해군 영웅 코트","#e5e3db","#41506b","#eff1ed",null,["epaulette","medal"]],["kuma","쿠마의 검은 코트","#292b33","#c7c6bd","#353942","beanie",["buttons"]],["lucci","루치의 검은 정장","#e6e2d8","#25252b","#25252b","top",["tie"]],["doflamingo","도플라밍고의 분홍 깃털 코트","#e9dfd4","#c37e9d","#f48fbc",null,["glasses"]],["hancock","핸콕의 붉은 황제복","#b63a4a","#8d2439","#b13852",null,["goldTrim"]],["rayleigh","레일리의 흰 망토","#d6bd92","#77786c","#e0ddd3",null,["glasses"]],["magellan","마젤란의 검은 간수복","#393440","#272631","#292633","officer",["belt","epaulette"]],["enel","에넬의 하늘섬 복장","#e6cc9c","#d8b44a",null,"bandana",["tank","goldTrim"]],["katakuri","카타쿠리의 검은 전투복","#31313b","#41404a",null,null,["scarf","belt"]],["moria","모리아의 보라 코트","#8e536b","#25252f","#503451",null,["buttons"]],["jinbe","징베의 주황 도복","#d99542","#614e35",null,null,["sash"]],["buggy","버기의 광대 선장복","#e1d8be","#be3f38","#c34b37","pirate",["goldTrim"]],["smoker","스모커의 흰색 재킷","#e3e5df","#456873","#e9e9df",null,["belt"]],["sabo","사보의 푸른 신사복","#5578a4","#242e45","#2e405b","top",["scarf"]],["dragon","드래곤의 녹색 망토","#687e54","#463d32","#354e3b","hood",["belt"]],["roger","로저의 붉은 해적왕 코트","#d9b65b","#664635","#b33b32","pirate",["goldTrim","epaulette"]],["kid","키드의 붉은 모피 코트","#b53838","#36303a","#8e3037",null,["belt","goggles"]],["king","킹의 검은 전투복","#33343b","#22232a","#24252c","hood",["belt"]],["queen","퀸의 줄무늬 작업복","#e0cb91","#585b65",null,null,["belt"]],["shiryu","시류의 검은 간수 코트","#5a4141","#28252c","#332d36","officer",["belt"]],["arlong","아론의 무늬 셔츠","#e2c38b","#594737",null,null,["sash"]],["kuro","크로의 집사 정장","#f0eee4","#24252b","#292b32",null,["glasses","tie"]],["alvida","알비다의 해적 코트","#c99aaf","#78445c","#923c56","pirate",["goldTrim"]],["morgan","모건의 해군 장교복","#e2e3dd","#384b65","#dce3e8","officer",["epaulette"]],["krieg","크리크의 황금 갑옷풍 복장","#cda849","#786137","#b88b35",null,["goldTrim","belt"]],["hody","호디의 붉은 전투복","#9d393a","#4a3a4b",null,null,["belt"]],["caesar","시저의 흰 연구 코트","#d8b7d5","#3f3455","#e2dce5",null,["scarf"]],["cp_masked","CP0 가면 요원의 흰 정장","#ede8dd","#e5e0d7","#f1eee9","bucket",["cpTie"]],["imu","이무의 검은 왕좌 망토","#493346","#2c2235","#241e31","hood",["goldTrim"]],["chopper","쵸파 모자 의상","#f3e3d0","#8f3f45",null,"chopper",["sash"]],["newyear","새해 하오리","#f4ecdc","#2c3658","#c4372f","newyear",["goldTrim","sash","haori"]],["generic_pirate","해적의 전리품 복장","#a14636","#3c3943",null,"bandana",["sash"]],["generic_navy","해군 전리품 복장","#e6e8e5","#405a79",null,"navyCap",["sailorCollar"]],["generic_bandit","산적의 낡은 코트","#857058","#5f5547","#554539",null,["belt"]],["generic_government","정부 요원의 검은 정장","#d6d2c8","#30333b","#383b42",null,["tie"]]].map(([id,name,shirt,pants,coat,hat,acc])=>[id,{id,name,shirt,pants,coat,hat,acc}])));
  const LOOT_VARIANTS={luffy_gear2:"luffy",luffy_gear3:"luffy",luffy_boundman:"luffy",luffy_snakeman:"luffy",luffy_gear5:"luffy",kaido_dragon:"kaido",kaido_hybrid:"kaido",lucci_awakened:"lucci"};
  const ownsLoot=(P,id)=>Object.hasOwn(LOOT_COSTUMES,id)&&P.look?.lootCostumes?.includes(id)===true;
  function lootId(foe){
    const name=String(foe||"");
    if(/대련|수련|친선|연습|모의|환영|분신/.test(name))return null;
    const canonical=window.CanonSD?.resolve(name),id=LOOT_VARIANTS[canonical]||canonical;
    if(id)return Object.hasOwn(LOOT_COSTUMES,id)&&id!=="chopper"?id:null; // 쵸파 모자는 출석 보상으로만 얻는다
    if(/해적단|해적 일당|해적 무리|해적 선원|해적 습격|항구 해적/.test(name))return "generic_pirate";
    if(/해군.*(?:병사|순찰대|부대|군함|분대|추격대)/.test(name))return "generic_navy";
    if(/산적|도적단/.test(name))return "generic_bandit";
    if(/정부.*(?:요원|추적자|추격대)|사이퍼 폴.*요원/.test(name))return "generic_government";
    return null;
  }
  function awardLoot(P,foe){
    if(!P||storyLuffy(P)||P.health<=0||P.flags?.pendingDeath)return null;
    const id=lootId(foe);return id?grantLoot(P,id):null;
  }
  function grantLoot(P,id){
    if(!P||!Object.hasOwn(LOOT_COSTUMES,id)||ownsLoot(P,id))return null;
    const l=playerLook(P);l.lootCostumes=[...new Set([...(Array.isArray(l.lootCostumes)?l.lootCostumes:[]),id])];return LOOT_COSTUMES[id];
  }
  function equipLoot(P,id){
    if(id&&id!=="job"&&!ownsLoot(P,id))return false;
    const look=playerLook(P);
    look.outfitMode=id==="job"?"job":id?"loot":"casual";
    look.lootEquipped=id&&id!=="job"?id:null;
    return true;
  }
  function lootOutfit(a){
    const id=a.look?.lootEquipped,d=LOOT_COSTUMES[id],f=a.outfit;
    if(!outfitOverrideAllowed(a)||!d||outfitSelection(a.look)!==id)return;
    Object.assign(f,{shirt:d.shirt,pants:d.pants,coat:d.coat,coatLong:!!d.coat,hat:d.hat?{t:d.hat,col:d.hat==="bucket"&&id==="ace"?"#d88435":d.hat==="bandana"?d.shirt:"#292830",band:"#b64136"}:null,acc:d.acc.slice(),stripes:id==="queen"?"#e3d8b6":null,skirt:false,overalls:null,sleeve:null});
  }
  const SHARE_FIELDS=["hairStyle","hairColor","eyeShape","casualStyle","shirtColor","scar","beard","accessory","raceDetail","casualHat"];
  function encodeLook(P,input=currentCustom(P),loot=P.look?.lootEquipped){
    const c=sanitizeCustom(input,P.race);if(!c)return "";
    const digits=SHARE_FIELDS.map(k=>(c[k]||0).toString(36)).join("");
    const id=loot&&ownsLoot(P,loot)?loot:"";
    return "OP1-"+digits+(id?"-"+id:"");
  }
  function decodeLook(raw,race){
    const m=String(raw||"").trim().toLowerCase().match(/^op1-([0-9a-z]{10})(?:-([a-z0-9_]{1,32}))?$/);
    if(!m)return null;
    const c={};for(let i=0;i<SHARE_FIELDS.length;i++){const k=SHARE_FIELDS[i],v=parseInt(m[1][i],36);if(v>=APPEARANCE[k].length)return null;c[k]=v;}
    if(m[2]&&!Object.hasOwn(LOOT_COSTUMES,m[2]))return null;
    return {custom:sanitizeCustom(c,race),loot:m[2]||null};
  }
  const AP_LABELS={hairStyle:"헤어스타일",hairColor:"머리 색상",eyeShape:"눈 모양",casualStyle:"평상복",shirtColor:"옷 색상",scar:"흉터 (청소년부터)",beard:"수염 (성인부터)",accessory:"장신구",raceDetail:"종족 외형",casualHat:"모자"};
  const WARDROBE_FIELDS=["casualStyle","shirtColor","casualHat","accessory"];
  const BARBER_FIELDS=["hairStyle","hairColor","beard"];
  const ITEM_PRICES={hairStyle:10000,hairColor:20000,beard:5000,casualStyle:30000,shirtColor:15000,casualHat:25000,accessory:20000};
  function optionName(key,i,race){const x=(key==="raceDetail"?raceDetails[race]:APPEARANCE[key])?.[i];return Array.isArray(x)?x[0]:x||"기본";}
  function currentCustom(P){
    const l=playerLook(P);if(l.custom)return sanitizeCustom(l.custom,P.race);
    const nearest=(arr,col)=>{const i=arr.findIndex(x=>x[1]===col);return i<0?0:i;};
    const oldStyle=P.gender==="여성"?[3,5,4]:[0,1,2];
    return sanitizeCustom({hairStyle:oldStyle[l.style%3]||0,hairColor:nearest(APPEARANCE.hairColor,l.hair),shirtColor:nearest(APPEARANCE.shirtColor,l.shirt)},P.race);
  }
  function initialAvailable(P){return !storyLuffy(P)&&!P.flags?.rankingChallenge&&!P.look?.custom&&!P.look?.customizedOnce;}
  function wardrobe(P){
    const l=playerLook(P),c=currentCustom(P),owned=l.wardrobe||{};
    return Object.fromEntries(WARDROBE_FIELDS.map(key=>[key,[...new Set([0,c[key]||0,...(Array.isArray(owned[key])?owned[key]:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<APPEARANCE[key].length)])].sort((a,b)=>a-b)]));
  }
  function equipCustom(P,input,initial=false){
    const l=playerLook(P),c=sanitizeCustom(input,P.race);if(!c)return false;
    if(initial){if(!initialAvailable(P))return false;}
    else {
      const old=currentCustom(P),owned=wardrobe(P);
      for(const key of Object.keys(c)){
        if(WARDROBE_FIELDS.includes(key)){if(!owned[key].includes(c[key]))return false;}
        else if(c[key]!==old[key])return false;
      }
    }
    const owned=wardrobe(P);
    const previous=currentCustom(P);
    applyCustom(P,c);l.customizedOnce=true;
    if(initial||["casualStyle","shirtColor","casualHat"].some(key=>c[key]!==previous[key]))equipLoot(P,"");
    for(const key of WARDROBE_FIELDS)owned[key]=[...new Set([...owned[key],c[key]])];
    l.wardrobe=owned;return true;
  }
  function purchaseAppearance(P,key,i){
    const c=currentCustom(P),l=playerLook(P),owned=wardrobe(P);
    if(!Number.isInteger(i)||i<0||i>=APPEARANCE[key]?.length)return false;
    if(BARBER_FIELDS.includes(key)){if(c[key]===i||(key==="beard"&&P.age<18))return false;}
    else if(WARDROBE_FIELDS.includes(key)){if(owned[key].includes(i))return false;owned[key].push(i);}
    else return false;
    c[key]=i;applyCustom(P,c);l.customizedOnce=true;l.wardrobe=owned;
    if(["casualStyle","shirtColor","casualHat"].includes(key))equipLoot(P,"");
    return true;
  }
  function appearanceShopItems(P,allowed){
    if(!P||storyLuffy(P)||P.age<16||!allowed())return [];
    const c=currentCustom(P),own=wardrobe(P),out=[];
    for(const key of [...BARBER_FIELDS,...WARDROBE_FIELDS]){
      if(key==="beard"&&P.age<18)continue;
      const barber=BARBER_FIELDS.includes(key),category=barber?"barber":key==="accessory"?"accessory":"clothing";
      for(let i=0;i<APPEARANCE[key].length;i++){
        if(barber&&c[key]===i)continue;
        const owned=!barber&&own[key].includes(i),label=AP_LABELS[key].split(" (")[0]+" — "+optionName(key,i,P.race);
        const valid=()=>allowed()&&(barber?currentCustom(P)[key]!==i:!wardrobe(P)[key].includes(i));
        out.push({category,owned,name:label,price:ITEM_PRICES[key],desc:barber?"시술 후 외형 변경 · 능력치 변화 없음":"구매 후 바로 착용 · 영구 소장 · 커스터마이징에서 무료로 변경",ok:!owned,why:"이미 보유 중입니다.",valid,buy:()=>purchaseAppearance(P,key,i)?label+" 변경 완료.":"외형 변경을 할 수 없습니다."});
      }
    }
    return out;
  }
  function mountAppearance(P,hooks){
    const root=document.createElement("section");root.style.cssText="white-space:normal;border:1px solid var(--line,#526170);padding:12px;border-radius:12px;margin-bottom:20px";
    const make=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e;};
    const title=make("h2","캐릭터 커스터마이징");title.style.margin="0 0 8px";root.append(title);
    const preview=make("div");preview.style.cssText="display:flex;gap:12px;align-items:center;flex-wrap:wrap";
    const canvas=make("canvas");canvas.width=32;canvas.height=44;canvas.style.cssText="width:96px;height:132px;image-rendering:pixelated;background:#243142;border-radius:8px";canvas.setAttribute("aria-label","SD 외형 미리보기");
    const side=make("div");side.style.cssText="flex:1;min-width:130px";
    const age=make("select");age.style.width="100%";
    for(const [v,t] of [["current","현재 나이"],["8","어린이"],["25","성인"],["70","노년"]]){const o=make("option",t);o.value=v;age.append(o);}
    age.value=P.age<4?"25":"current";
    side.append(make("div","미리보기 나이"),age);
    const note=make("div");note.className="small";side.append(note);preview.append(canvas,side);root.append(preview);
    const free=initialAvailable(P),original=currentCustom(P),owned=wardrobe(P),controls=make("div");
    controls.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:8px;margin:12px 0";
    const selects={};
    for(const key of Object.keys(APPEARANCE)){
      if(key==="raceDetail"&&!raceDetails[P.race])continue;
      const l=make("label",AP_LABELS[key]),s=make("select");s.style.width="100%";s.setAttribute("aria-label",AP_LABELS[key]);l.append(s);controls.append(l);selects[key]=s;
      const ids=free?APPEARANCE[key].map((_,i)=>i):WARDROBE_FIELDS.includes(key)?owned[key]:[original[key]||0];
      for(const i of ids){const o=make("option",optionName(key,i,P.race));o.value=String(i);s.append(o);}
      s.value=String(original[key]||0);s.disabled=!hooks.allowed()||(!free&&!WARDROBE_FIELDS.includes(key));
    }
    root.append(controls);
    const bodyRow=make("div");bodyRow.style.cssText="margin:8px 0 12px;display:grid;gap:6px";
    const bodyLabel=make("label","체격 (인생당 1회 변경)"),bodySelect=make("select");
    bodySelect.style.width="100%";bodySelect.setAttribute("aria-label","체격");bodyLabel.append(bodySelect);bodyRow.append(bodyLabel);
    const bodyOriginal=bodyTypeOf(P.look),bodyFree=canChangeBodyType(P);
    for(const [key,name] of Object.entries(BODY_TYPES)){
      if(!bodyFree&&key!==bodyOriginal)continue;
      const o=make("option",name);o.value=key;bodySelect.append(o);
    }
    bodySelect.value=bodyOriginal;bodySelect.disabled=!hooks.allowed()||!bodyFree;
    const bodyHelp=make("p",bodyFree?"체격은 한 인생에서 한 번만 변경할 수 있습니다. 능력치 변화 없이 SD 외형에만 적용됩니다.":"체격 변경을 이미 완료했습니다. 더 이상 바꿀 수 없습니다.");
    bodyHelp.className="small muted";bodyHelp.style.margin="0";bodyRow.append(bodyHelp);
    const bodyConfirm=make("button","체격 변경 확정 (무료 1회)");bodyConfirm.type="button";bodyConfirm.className="btn secondary";bodyConfirm.disabled=true;
    bodyConfirm.onclick=()=>{
      const key=bodySelect.value;
      if(!hooks.allowed()||!canChangeBodyType(P)||!validBodyType(key)||key===bodyTypeOf(P.look))return;
      GameDialog.ask(BODY_TYPES[key]+"으로 변경할까요? 확정 후에는 다시 바꿀 수 없습니다.",()=>{if(hooks.allowed()&&canChangeBodyType(P)&&changeBodyType(P,key))hooks.changed();},"바꾼다");
    };
    bodyRow.append(bodyConfirm);root.append(bodyRow);
    const lootRow=make("label","착용 복장"),lootSelect=make("select");lootSelect.style.width="100%";lootSelect.setAttribute("aria-label","착용 복장");
    const uniform=make("option","직업 복장 (자동)");uniform.value="job";lootSelect.append(uniform);
    const normal=make("option","내가 고른 평상복");normal.value="";lootSelect.append(normal);
    for(const id of (Array.isArray(P.look?.lootCostumes)?P.look.lootCostumes:[])){if(!ownsLoot(P,id))continue;const o=make("option",LOOT_COSTUMES[id].name);o.value=id;lootSelect.append(o);}
    lootSelect.value=free?"":outfitSelection(P.look);lootSelect.disabled=!hooks.allowed();lootRow.append(lootSelect);root.append(lootRow);
    const lootHelp=make("p","전리품 복장 "+(lootSelect.options.length-2)+" / "+Object.keys(LOOT_COSTUMES).length+"종 · 직업과 관계없이 착용할 수 있습니다.");lootHelp.className="small muted";root.append(lootHelp);
    const weaponRow=make("div");weaponRow.style.cssText="display:grid;gap:6px;margin:12px 0";
    const weaponLabel=make("label","손에 들 무기"),weaponSelect=make("select");
    weaponSelect.style.width="100%";weaponSelect.setAttribute("aria-label","손에 들 무기");
    for(const [value,label] of [["auto","자동 선택"],["none","무기 숨기기 (맨손)"],...ownedWeapons(P).map(name=>[name,name])]){
      const option=make("option",label);option.value=value;weaponSelect.append(option);
    }
    weaponSelect.value=weaponDisplayOf(P);weaponSelect.disabled=!hooks.allowed();
    weaponLabel.append(weaponSelect);weaponRow.append(weaponLabel);
    const weaponHelp=make("p",ownedWeapons(P).length?"보유한 무기의 SD 외형을 선택합니다. 전투 기술과 능력치는 그대로 유지됩니다.":"보유한 검·특수 무기를 획득하면 이 목록에 추가됩니다.");
    weaponHelp.className="small muted";weaponHelp.style.margin="0";weaponRow.append(weaponHelp);
    const weaponConfirm=make("button","무기 외형 적용 (무료)");weaponConfirm.type="button";weaponConfirm.className="btn secondary";
    weaponConfirm.onclick=()=>{
      if(!hooks.allowed()||weaponSelect.value===weaponDisplayOf(P))return;
      if(equipWeaponDisplay(P,weaponSelect.value))hooks.changed();
    };
    weaponRow.append(weaponConfirm);root.append(weaponRow);
    const draft=()=>Object.fromEntries(Object.entries(selects).map(([key,s])=>[key,+s.value]));
    function redraw(){
      const q={...P,age:age.value==="current"?P.age:+age.value,look:{...playerLook(P)},flags:{...P.flags}};
      equipLoot(q,lootSelect.value);
      equipWeaponDisplay(q,weaponSelect.value);
      weaponConfirm.disabled=!hooks.allowed()||weaponSelect.value===weaponDisplayOf(P);
      q.look.bodyType=validBodyType(bodySelect.value)?bodySelect.value:bodyOriginal;
      bodyConfirm.disabled=!hooks.allowed()||!canChangeBodyType(P)||bodySelect.value===bodyTypeOf(P.look);
      const changed=Object.keys(draft()).some(k=>draft()[k]!==original[k]);
      const c=(free||changed||P.look?.custom)?window.CharacterAppearance.preview(q,draft()):window.PlayerWeaponSD.preview(q);
      const g=canvas.getContext("2d");g.clearRect(0,0,32,44);g.drawImage(c,0,0);
      note.textContent="선택한 외형과 체격을 미리 봅니다. 영아는 기본 체격, 수감·노예 상태는 전용 복장이 유지됩니다. 열매 전용 변신은 기존 모습이 우선됩니다."+(gashaPlayerForm(P)?" 현재 열매 변신 때문에 체격 차이가 표시되지 않습니다.":"");
    }
    root.addEventListener("change",e=>{
      if(["casualStyle","shirtColor","casualHat"].some(key=>e.target===selects[key]))lootSelect.value="";
      redraw();
    });
    const actions=make("div");actions.style.cssText="display:flex;flex-wrap:wrap;gap:6px";
    const btn=(label,fn,disabled=false)=>{const b=make("button",label);b.type="button";b.className="btn secondary";b.disabled=disabled;b.onclick=fn;actions.append(b);return b;};
    if(free)btn("무작위 외형",()=>{for(const s of Object.values(selects))s.selectedIndex=Math.floor(Math.random()*s.options.length);lootSelect.value="";redraw();},!hooks.allowed());
    btn(free?"첫 외형 확정 (무료 1회)":"보유 의상 착용 (무료)",()=>{if(hooks.allowed()&&equipCustom(P,draft(),free)){equipLoot(P,lootSelect.value);hooks.changed();}},!hooks.allowed());
    btn("선택한 복장 착용",()=>{if(!hooks.allowed())return;if(!lootSelect.value&&!equipCustom(P,draft(),free))return;if(equipLoot(P,lootSelect.value))hooks.changed();},!hooks.allowed());
    for(const [cat,label] of [["barber","미용실"],["clothing","의류점"],["accessory","장신구점"]])btn(label,()=>hooks.shop(cat),!hooks.paidAllowed());
    root.append(actions);
    const share=make("details");share.style.marginTop="12px";share.append(make("summary","외형 코드 공유 / 불러오기"));
    const code=make("input");code.type="text";code.readOnly=true;code.value=encodeLook(P);code.style.width="100%";code.setAttribute("aria-label","내 외형 코드");share.append(code);
    const copy=make("button","외형 코드 복사");copy.type="button";copy.className="btn secondary";copy.onclick=async()=>{try{await navigator.clipboard.writeText(code.value);copy.textContent="복사 완료";}catch{code.focus();code.select();try{if(document.execCommand("copy"))copy.textContent="복사 완료";}catch{}}};share.append(copy);
    const imported=make("input");imported.type="text";imported.maxLength=64;imported.placeholder="OP1- 외형 코드 입력";imported.style.width="100%";imported.setAttribute("aria-label","불러올 외형 코드");share.append(imported);
    const report=make("p");report.className="small";report.setAttribute("role","status");
    const load=make("button","외형 불러오기");load.type="button";load.className="btn secondary";load.disabled=!hooks.allowed();
    load.onclick=()=>{if(!hooks.allowed())return;const d=decodeLook(imported.value,P.race);if(!d){report.textContent="올바른 외형 코드가 아닙니다.";return;}
      const locked=[];for(const [k,s] of Object.entries(selects)){const value=String(d.custom[k]||0);if([...s.options].some(o=>o.value===value)&&!s.disabled)s.value=value;else if(s.value!==value)locked.push(AP_LABELS[k]);}
      if(d.loot&&ownsLoot(P,d.loot))lootSelect.value=d.loot;else{lootSelect.value="";if(d.loot)locked.push(LOOT_COSTUMES[d.loot].name);}
      redraw();report.textContent="미리보기에 적용했습니다. 위의 확정/착용 버튼으로 저장하세요."+(locked.length?" 미해금 또는 변경 불가: "+locked.join(", "):"");
    };share.append(load,report,make("p","코드는 외형 설정만 공유합니다. 종족·피부색·능력치·돈·구입 기록은 복사하지 않으며 전리품은 직접 획득해야 합니다."));root.append(share);
    const help=make("p",free?"인생에서 한 번만 무료로 외형을 정할 수 있습니다. 확정 후 머리·수염은 미용실, 의상·모자·장신구는 지출 상점에서 변경합니다.":"구입한 의상과 장신구는 평생 소장하며 무료로 갈아입을 수 있습니다. 머리·수염은 미용실에서 유료 변경합니다. 상점은 16세부터 이용할 수 있습니다.");help.className="small muted";root.append(help);
    if(!hooks.allowed()){const msg=make("p","현재 상태에서는 외형을 변경할 수 없습니다.");msg.className="small";root.append(msg);}
    redraw();return root;
  }
  window.CharacterAppearance=Object.freeze({catalog:APPEARANCE,raceDetails,bodyTypes:BODY_TYPES,bodyType:bodyTypeOf,canChangeBodyType,changeBodyType,apply:applyCustom,battleScar,sanitize:sanitizeCustom,current:currentCustom,initialAvailable,wardrobe,equip:equipCustom,purchase:purchaseAppearance,shopItems:appearanceShopItems,mount:mountAppearance,lootCatalog:LOOT_COSTUMES,lootId,awardLoot,grantLoot,equipLoot,ownsLoot,encodeLook,decodeLook,
    preview(P,input){const q={...P,look:P.look?{...P.look}:undefined};applyCustom(q,input);return window.PlayerWeaponSD.preview(q);}
  });
  if(typeof STORY_PAGE!=="undefined"&&STORY_PAGE){const b=document.getElementById("appearanceBioBtn");if(b)b.textContent="인생 정보";}
  // Canonical foes are deterministic, ordinary characters retain the original generator.
  window.canonBattleVisualId = function(name) {
    const A=window.CanonSD;
    if(A?.isCollective?.(name))return A.resolve(name);
    return sceneFoeName===name&&sceneFoeId?sceneFoeId:A?.resolve(name);
  };
  // 외형 기록이 깨졌거나 전용 도트를 못 그려도 전투 화면이 비지 않게, 기본 정보만으로 다시 그린다
  window.drawBattleSD = function(name, player, variant) {
    const P=G("p");
    try{const c=battleSD(P,name,player,variant);if(c||!P)return c;}catch(e){console.warn("Battle SD",e);}
    const plain={name:P.name||"",age:Number.isFinite(P.age)?P.age:30,gender:P.gender,race:"인간",status:P.status,job:P.job,flags:{},npcs:[]};
    return battleSD(plain,name,player,null,true);
  };
  function battleSD(P, name, player, variant, plain) {
    let a;
    if (!player && !plain) {
      const id=window.canonBattleVisualId(name);
      if(id)return window.CanonSD.copy(id,variant || window.CanonSD.variantFor(id,name));
    }
    if(!player){const beast=window.BeastSD?.draw(name);if(beast)return beast;}
    if(!P)return null;
    if(player) a=playerActor(P);
    else {
      const existing=(P.npcs||[]).find(n=>n.name===name);
      const n=existing||{id:"foe:"+name,name,age:35,race:/호디|어인/.test(name)?"어인":"인간",gender:"남성",aff:/해군|정부/.test(name)?"해군":"해적",job:"전투원"};
      a=npcActor(P,n,playerActor(P),false);
    }
    const sp=sprite(a,false,0),c=document.createElement("canvas");c.width=GW;c.height=GH;c.getContext("2d").drawImage(sp.c,0,0);return c;
  }
  function buildCast(P, ctx, maxC) {
    const pl = playerActor(P);
    if (["battle", "encounter", "sea", "crisis", "work"].includes(ctx) && !sceneCanonId) return { list: [pl], pl };
    if(sceneCanonId&&sceneCanonId!=="seaking"&&!(storyLuffy(P)&&!storyShanks(P)&&sceneCanonId==="luffy")&&!(storyShanks(P)&&["shanks","shanks_young","shanks_child","shanks_baby"].includes(sceneCanonId))&&!(P.flags?.rocksStory&&sceneCanonId==="rocks")&&ctx!=="family"&&ctx!=="death"&&ctx!=="birth"){
      const d=window.CanonSD?.list.find(x=>x.id===sceneCanonId);
      if(d){const n=(P.npcs||[]).find(n=>n.alive&&window.CanonSD.npcId(n)===d.id)||{id:"scene:"+d.id,name:d.name,canonId:d.id,age:d.id==="miru"?11+Math.max(0,P.age-22):d.id==="ren"?10+Math.max(0,P.age-23):35,gender:d.id==="hancock"?"여성":"남성",race:"인간",job:"해적",aff:"해적"};
      return {list:[pl,npcActor(P,n,pl,false)],pl};}
    }
    if(P.story||P.flags?.storyFinale?.ending==="adventure"){const crew=(P.npcs||[]).filter(n=>n.alive&&n.storyCrew&&!n.storyAway&&(P.story||n.isCrewCompanion)).slice(0,maxC);return {list:[pl,...crew.map(n=>npcActor(P,n,pl,false))],pl};}
    const fam = (P.npcs || []).filter((n) => n && n.alive);
    const parents = fam.filter((n) => n.role === "부모");
    const spouse = fam.find((n) => n.role === "배우자");
    const kids = fam.filter((n) => n.role === "자녀").sort((a, b) => (b.age || 0) - (a.age || 0));
    const near = (n) => npcNear(P, n);
    let L = [], R = [];
    if (ctx === "birth") L = parents.slice(0, 2);
    else if (ctx === "death") {
      if (spouse) R.push(spouse);
      R.push(...kids.filter(near).slice(0, 3));
      if (P.age < 40) L = parents.filter(near).slice(0, 2);
    } else if (P.age < 18) {
      L = parents.filter(near).slice(0, 2);
      if (ctx === "family" && spouse) R.push(spouse);
    } else {
      if (ctx === "family") L = parents.filter(near).slice(0, 2);
      if (spouse && near(spouse)) R.push(spouse);
      R.push(...kids.filter(near).slice(0, ctx === "family" ? 3 : 2));
    }
    // 화면 폭에 맞춰 인원 제한 (자녀 → 부모 순으로 줄인다)
    while (L.length + R.length > maxC) {
      if (R.length > (spouse && R[0] === spouse ? 1 : 0)) R.pop();
      else if (L.length) L.pop();
      else R.pop();
    }
    const la = L.map((n, i) => npcActor(P, n, pl, i === 0 && L.length > 0));
    const ra = R.map((n) => npcActor(P, n, pl, n.role === "자녀" && (hash(n.id) & 1) === 0));
    if (ctx === "death") pl.ghost = true;
    let list;
    if (la.length === 2 && (pl.stage === "infant" || pl.stage === "child")) list = [la[0], pl, la[1], ...ra];
    else list = [...la, pl, ...ra];
    return { list, pl };
  }

  /* ---------------- 캔버스 층 ---------------- */
  const cv = document.createElement("canvas");
  cv.className = "pxav";
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;image-rendering:pixelated;image-rendering:crisp-edges";
  const ctx2d = cv.getContext("2d");
  function attach() {
    if (cv.parentNode !== box) box.appendChild(cv); // 이미 있으면 건드리지 않는다(장면 연출 관찰자 재실행 방지)
  }
  new MutationObserver(() => { if (cv.parentNode !== box && G("p")) attach(); }).observe(box, { childList: true });

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let cast = null, stateSig = "", lastSigCheck = 0, frameSig = "", inView = true, cw = 0, chh = 0;
  const blinkAt = new Map();

  function famSig(P) {
    let s = "";
    for (const n of P.npcs || []) {
      if (!n || !n.alive) continue;
      if (n.role !== "부모" && n.role !== "배우자" && n.role !== "자녀") continue;
      s += n.id + n.role + Math.floor(n.age || 0) + (n.home || "") + (n.indep ? 1 : 0) + (n.job || "") + (n.aff || "") + (n.rank || "") + ";";
    }
    return s;
  }
  function computeSig(P) {
    const f = P.flags || {};
    return [P.name, P.age, P.gender, P.race, P.job, P.status, P.rankTitle, P.careerTrack, P.rankLevel, storyShanks(P)?"shanks":P.flags?.rocksStory?"rocks":storyLuffy(P)?"luffy":"", P.story?(P.npcs||[]).filter(n=>n.storyCrew&&!n.storyAway&&n.alive).map(n=>n.id).join(","):"",
      JSON.stringify(P.look?.custom||null),bodyTypeOf(P.look),P.look?.battleScar||0,P.look?.lootEquipped||"",outfitSelection(P.look),!!f.impelDown,!!f.emperor,!!f.bestSword,
      f.ownCrew ? 1 : 0, f.warlord ? 1 : 0, f.pirateKingAchieved ? 1 : 0, P.place && P.place.name, P.ship ? 1 : 0,
      sceneCtx, sceneCanonId, scenePlayerId, storyShanks(P)?globalThis.CanonSD?.shanksPlayerId?.(P):null, !!f.shanksLostArm, gashaPlayerForm(P), awakeningCloud(P), P.flags?.storyStrawHat?1:0, G("finished") ? 1 : 0, cw < 380 ? 3 : 4, resolveWeapon(P), famSig(P)].join("|");
  }
  function resize() {
    const r = box.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    cw = r.width;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; frameSig = ""; }
    chh = h;
    return true;
  }
  function anchorFor(ctx) {
    return ctx === "encounter" || ctx === "battle" ? 0.24 : ctx === "sea" || ctx === "crisis" ? 0.34 : ctx === "work" ? 0.4 : 0.5;
  }

  function draw(now) {
    const P = G("p");
    if (!P || !cast) { if (cv.width) ctx2d.clearRect(0, 0, cv.width, cv.height); return; }
    const anim = !reduced.matches;
    let fs = cv.width + "x" + cv.height + "|" + stateSig + "|";
    const frames = cast.list.map((a) => {
      const breath = anim ? Math.floor((now + (a.off % 2) * 350) / 700) % 2 : 0;
      let blink = false;
      if (anim) {
        let t = blinkAt.get(a.id);
        if (t === undefined) { t = now + 600 + (a.off % 10) * 300; blinkAt.set(a.id, t); }
        if (now >= t + 140) { t = now + 2200 + Math.random() * 3800; blinkAt.set(a.id, t); }
        blink = now >= t && now < t + 140;
      }
      const hop = anim && a.stage === "child" && Math.floor((now + a.off * 31) / 450) % 9 === 0 ? 1 : 0;
      fs += (breath ? 1 : 0) + (blink ? 1 : 0) + hop;
      return { a, breath, blink, hop };
    });
    if (fs === frameSig) return; // 바뀐 게 없으면 다시 그리지 않는다
    frameSig = fs;
    const W = cv.width, H = cv.height;
    ctx2d.clearRect(0, 0, W, H);
    ctx2d.imageSmoothingEnabled = false;
    const baseU = (() => { const uf = (H * 0.35) / 28; return uf >= 3 ? Math.round(uf) : uf; })();
    const slotUnits = frames.map(fr => {
      const d=dimFor(fr.a.stage,fr.a.gender,actorBodyType(fr.a));
      const width=fr.a.weapon?GW:fr.a.canonId?30:actorBodyType(fr.a)==="normal"?15:Math.max(15,d.tw+2*d.aw+2);
      return width*fr.a.size+3;
    });
    const armed = frames.some(fr => fr.a.weapon || fr.a.canonId || actorBodyType(fr.a)!=="normal");
    const u = armed ? Math.min(baseU, W * 0.94 / slotUnits.reduce((a,b)=>a+b,0)) : baseU;
    const ground = Math.round(H * 0.94);
    const slots = slotUnits.map(n=>n*u);
    let total = slots.reduce((s, v) => s + v, 0);
    let x = W * 0.03;
    x = Math.max(W * 0.03, Math.min(W * 0.97 - total, x));
    // 바닥 그림자 먼저
    const pos = frames.map((fr, i) => { const cxp = x + slots[i] / 2; x += slots[i]; return cxp; });
    frames.forEach((fr, i) => {
      const s = u * fr.a.size;
      const d = dimFor(fr.a.stage, fr.a.gender, actorBodyType(fr.a));
      const sw = (fr.a.canonId ? 24 : d.tw + d.aw * 2 + 2) * s;
      ctx2d.fillStyle = fr.a.ghost ? "rgba(0,0,0,0.12)" : "rgba(0,0,0,0.26)";
      ctx2d.fillRect(Math.round(pos[i] - sw / 2 + s), ground - Math.round(s * 0.6), Math.round(sw - 2 * s), Math.max(1, Math.round(s * 1.2)));
      ctx2d.fillRect(Math.round(pos[i] - sw / 2), ground - Math.round(s * 0.3), Math.round(sw), Math.max(1, Math.round(s * 0.6)));
    });
    // 아이들이 앞에 오도록 키 큰 사람부터
    const order = frames.map((fr, i) => i).sort((a, b) => frames[b].a.size * (frames[b].a.stage === "infant" ? 0.4 : frames[b].a.stage === "child" ? 0.7 : 1) - frames[a].a.size * (frames[a].a.stage === "infant" ? 0.4 : frames[a].a.stage === "child" ? 0.7 : 1));
    for (const i of order) {
      const { a, breath, blink, hop } = frames[i];
      const s = u * a.size;
      const sp = sprite(a, blink, breath);
      const dw = Math.round(sp.c.width * s), dh = Math.round(sp.c.height * s);
      const lift = a.ghost ? Math.round(4 * s) : hop ? Math.round(s) : 0;
      const dx = Math.round(pos[i] - dw / 2), dy = Math.round(ground - (sp.c.height - 1) * s) - lift;
      ctx2d.globalAlpha = a.ghost ? 0.6 : a.alpha;
      ctx2d.drawImage(sp.c, dx, dy, dw, dh);
      ctx2d.globalAlpha = 1;
      if (a.ghost) {
        ctx2d.fillStyle = "rgba(255,226,120,0.9)";
        const hw = (sp.hw + 2) * s;
        ctx2d.fillRect(Math.round(pos[i] - hw / 2), dy + Math.round((sp.headTop - 3) * s), Math.round(hw), Math.max(1, Math.round(s)));
      } else if (a.player && frames.length > 1) {
        // 가족과 함께 있을 때 누가 '나'인지 보여 주는 작은 표식
        const my = dy + Math.round((sp.headTop - 6 - (breath ? 1 : 0)) * s);
        ctx2d.fillStyle = "#ffd75e";
        ctx2d.fillRect(Math.round(pos[i] - 1.5 * s), my, Math.round(3 * s), Math.round(s));
        ctx2d.fillRect(Math.round(pos[i] - 0.5 * s), my + Math.round(s), Math.max(1, Math.round(s)), Math.round(s));
      }
    }
  }

  // requestAnimationFrame 대신 0.1초 타이머로 돌린다: 도트 애니메이션엔 충분하고, 휴대폰이 매 프레임 깨어나지 않는다
  let timer = 0;
  function visible() {
    const P = G("p");
    return !!P && G("showArt") !== false && !document.hidden && inView && box.style.display !== "none" && box.offsetParent !== null;
  }
  function tick() {
    timer = 0;
    if (!visible()) return; // 보이지 않으면 멈춘다 (다시 보이면 kick()이 깨운다)
    const now = performance.now();
    const P = G("p");
    if (now - lastSigCheck > 400 || !cast || resolveWeapon(P) !== cast.pl.weapon) {
      lastSigCheck = now;
      if (!cw) resize();
      const sig = computeSig(P);
      if (sig !== stateSig || !cast) {
        stateSig = sig;
        try { cast = buildCast(P, sceneCtx, cw < 380 ? 3 : 4); } catch (e) { cast = null; }
        frameSig = "";
      }
    }
    try { draw(now); } catch (e) {}
    timer = setTimeout(tick, reduced.matches ? 400 : 100);
  }
  function kick() {
    if (visible()) {
      if (G("p")) attach();
      if (!timer) timer = setTimeout(tick, 0);
    }
  }

  /* ---------------- 기존 함수 감싸기 (동작은 그대로, 장면 종류만 읽는다) ---------------- */
  const _showArtFor = showArtFor;
  showArtFor = function (x, phase) {
    const r = _showArtFor.apply(this, arguments);
    try {
      sceneCtx = classify(x, phase);
      const A=window.CanonSD, tags=Array.isArray(x?.tags)?x.tags:[], title=String(x?.title||"");
      sceneCanonId=null;scenePlayerId=null;sceneFoeId=null;sceneFoeName=null;
      if(A&&x&&!/^세계의 소식/.test(title)&&!["birth","death","yearend"].includes(phase)){
        // Explicit encounter identity works in both free-life and story modes.
        const valid=id=>typeof id==="string"&&A.list.some(d=>d.id===id);
        const battleResult=/^(?:전투 승리|전투 패배)\s*[—–-]\s*(.+)$/.exec(title);
        const namedFoe=x.sdFoeName||battleResult?.[1];
        if(namedFoe){
          sceneFoeName=namedFoe;
          sceneFoeId=A.isCollective?.(namedFoe)?A.resolve(namedFoe):valid(x.sdFoe)?x.sdFoe:A.resolve(namedFoe);
          sceneCanonId=sceneFoeId||null;
        }
        if(!sceneCanonId&&!A.isCollective?.(namedFoe)&&valid(x.sdId))sceneCanonId=x.sdId;
        if(valid(x.sdPlayerId))scenePlayerId=x.sdPlayerId;
        if(!sceneCanonId&&!battleResult&&!A.isCollective?.(namedFoe)){
          // Exact registered names and named encounter titles only; never scan arbitrary prose.
          const candidate=title.match(/^(?:해군과의 조우|현상금 의뢰|세라핌의 습격|강자의 표적)\s*[—–-]\s*(.+)$/)?.[1];
          sceneCanonId=A.resolve(title)||A.resolve(candidate);
          if(!sceneCanonId&&!namedFoe){
            const choices=[...new Set((x.choices||[]).map(c=>String(c.title||"").match(/^(?:밀짚모자 일행과 협력한다|동료들과 함께 싸운다|밀짚모자 측을 저지한다)\s*[—–-]\s*(.+)$/)?.[1]).filter(Boolean))];
            if(choices.length===1)sceneCanonId=A.resolve(choices[0]);
          }
          if(!sceneCanonId&&!namedFoe)for(const tag of tags){const id=A.resolve(tag);if(id){sceneCanonId=id;break;}const raw=String(tag).toLowerCase().split(" ")[0];if(valid(raw)){sceneCanonId=raw;break;}}
        }
        if(!sceneCanonId&&!battleResult&&x.npc){sceneCanonId=A.npcId(x.npc);}
        const P=G("p");
        if(P?.story?.prologueStep!==undefined&&storyLuffy(P)&&!storyShanks(P)&&P.age<14){
          if(sceneCanonId==="ace")sceneCanonId="ace_child";
          if(sceneCanonId==="sabo")sceneCanonId="sabo_child";
        }
        if(!sceneCanonId&&!battleResult&&/보아 핸콕|핸콕과|핸콕의/.test(title))sceneCanonId="hancock";
        if(!sceneCanonId&&!battleResult&&/스릴러 바크의 지배자.*모리아/.test(title))sceneCanonId="moria";
      }
      lastSigCheck = 0;
      if (G("p")) attach();
      kick();
    } catch (e) {}
    return r;
  };
  if (typeof setShowArt === "function") {
    const _setShowArt = setShowArt;
    setShowArt = function () { const r = _setShowArt.apply(this, arguments); try { kick(); } catch (e) {} return r; };
  }
  if (typeof tacOpenFight === "function") {
    // 전략 전투 화면은 장면 그림을 복제해 쓰는데, 캔버스는 복제하면 빈 그림이 되므로 현재 모습을 옮겨 그린다
    const _tac = tacOpenFight;
    tacOpenFight = function () {
      const r = _tac.apply(this, arguments);
      try {
        const cl = document.querySelector("#tacArt canvas.pxav");
        if (cl && cv.width) { cl.width = cv.width; cl.height = cv.height; cl.getContext("2d").drawImage(cv, 0, 0); }
      } catch (e) {}
      return r;
    };
  }

  if ("ResizeObserver" in window) new ResizeObserver(() => { if (resize()) { lastSigCheck = 0; kick(); } }).observe(box);
  else window.addEventListener("resize", () => { resize(); lastSigCheck = 0; kick(); });
  if ("IntersectionObserver" in window)
    new IntersectionObserver((es) => { inView = es.some((e) => e.isIntersecting); kick(); }).observe(box);
  document.addEventListener("visibilitychange", kick);
  // 게임 화면이 열리거나(새 인생·불러오기) 그림 켜기/끄기를 누른 뒤에도 깨어나도록 가볍게 확인
  setInterval(kick, 1000);
  resize();
  kick();
})();
