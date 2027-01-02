/* 일반 모드용 데비백파이트 미니게임 (named-recruit.js의 원작 인물 영입 승부).
 * 3판 2선승. 판마다 직접 조작하는 짧은 게임이고, 난이도는 판별 strength(0.15~0.85, 능력치로 정한 기존 승률)로 정한다.
 *  1) 사이코로 파이트(지식): 빠르게 바뀌는 주사위 눈을 보다가 컵이 덮이면 마지막 눈을 맞힌다. 3번 중 2번.
 *  2) 도넛 레이스(항해술): 세 갈래 물길에서 암초가 없는 물길로 배를 옮긴다. 8번 중 6번.
 *  3) 주먹 승부(전투력): 링 위에서 글러브를 끼고 45초 동안 치고받는다. 상대가 글러브를 뒤로 빼면 반대쪽으로 피하고,
 *     비틀거릴 때 반격한다. KO 또는 시간이 다 됐을 때 남은 체력이 많으면 승리.
 * 모델(create/step/act/result)은 DOM 없이 돌아가서 node 테스트로 검사한다. */
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DavyBackFight=api;})(globalThis,function(){
"use strict";
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const NAMES=["사이코로 파이트","도넛 레이스","주먹 승부"];
const NEED={dice:[3,2],race:[8,6]}; // [시도 수, 이기는 데 필요한 성공 수]
const TYPES=["dice","race","box"];
/* 주먹 승부 수치. [피해, 상대가 막았을 때 피해, 다음 주먹까지 ms]. 상대의 신호 시간·주먹 세기·가드 빈도는 strength로 정한다. */
const BOX={time:45000,jab:[4,1,280],straight:[10,3,650],dodge:350,dodgeCd:500,open:750,counter:2,guardCut:.25};
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}

/* ── 판 하나 ── */
function newGame(s,type,str){
 const g={type,str,tries:0,hits:0,elapsed:0,done:false,won:false};
 if(type==="dice"){g.interval=Math.round(130+330*str);newThrow(s,g);}
 if(type==="race"){g.dur=Math.round(650+650*str);g.lane=1;newBeat(s,g);}
 if(type==="box"){Object.assign(g,{me:100,foe:100,left:BOX.time,thrown:0,landed:0,foeThrown:0,foeLanded:0,cd:0,guard:false,dodge:null,dodgeCd:0,punch:null,hurt:0,hitFx:0,
  tell:Math.round(280+420*str),foeDmg:Math.round(15-7*str),foeGuardRate:.45-.25*str});boxIdle(s,g);}
 return g;
}
function newThrow(s,g){
 const len=7+Math.round(4*(1-g.str));g.seq=[];
 while(g.seq.length<len){const f=1+Math.floor(rng(s)*6);if(f!==g.seq[g.seq.length-1])g.seq.push(f);}
 g.idx=0;g.elapsed=0;g.stage="roll";
}
function newBeat(s,g){g.safe=Math.floor(rng(s)*3);g.elapsed=0;}
function boxIdle(s,g){g.foeState="idle";g.foeT=Math.round(700+800*rng(s));g.foeGuard=rng(s)<g.foeGuardRate;}
function boxEnd(g){if(g.done)return;g.done=true;g.ko=g.foe<=0||g.me<=0;g.won=g.foe<=0?true:g.me<=0?false:g.me>g.foe;}
function decided(g){if(!NEED[g.type])return g.done;const [n,need]=NEED[g.type];return g.hits>=need||g.tries-g.hits>n-need;}
function endTry(s,g,hit){
 g.tries++;if(hit)g.hits++;g.last=hit;if(g.type==="dice")g.answer=g.seq[g.seq.length-1];
 if(decided(g)){g.done=true;g.won=g.hits>=NEED[g.type][1];return;}
 if(g.type==="dice")newThrow(s,g);else newBeat(s,g);
}
/* 주먹 승부: 상대 주먹이 닿는 순간 판정한다. 주먹이 오는 쪽(foeSide)의 반대로 피해야 한다. */
function boxFoePunch(s,g){
 g.foeThrown++;g.swing=260;
 if(g.dodge&&g.dodge.side===-g.foeSide){g.foeState="open";g.foeT=BOX.open;g.lastDefense="dodge";return;}
 const d=g.guard?Math.round(g.foeDmg*BOX.guardCut):g.foeDmg;
 if(!g.guard){g.foeLanded++;g.hurt=260;}
 g.me=Math.max(0,g.me-d);g.lastDefense=g.guard?"guard":"hit";
 if(g.me<=0)boxEnd(g);else boxIdle(s,g);
}
function boxStep(s,g,dt){
 g.left=Math.max(0,g.left-dt);g.cd=Math.max(0,g.cd-dt);g.dodgeCd=Math.max(0,g.dodgeCd-dt);g.hurt=Math.max(0,g.hurt-dt);g.hitFx=Math.max(0,g.hitFx-dt);g.swing=Math.max(0,(g.swing||0)-dt);
 if(g.dodge){g.dodge.t-=dt;if(g.dodge.t<=0)g.dodge=null;}
 if(g.punch){g.punch.t-=dt;if(g.punch.t<=0)g.punch=null;}
 g.foeT-=dt;
 if(g.foeT<=0){
  if(g.foeState==="idle"){g.foeState="tell";g.foeSide=rng(s)<.5?-1:1;g.foeT=g.tell;g.foeGuard=false;}
  else if(g.foeState==="tell")boxFoePunch(s,g);
  else boxIdle(s,g);
 }
 if(!g.done&&g.left<=0)boxEnd(g);
}
function boxAct(s,g,v){
 if(v==="guard_on"){g.guard=true;return true;}
 if(v==="guard_off"){g.guard=false;return true;}
 if(v==="dodge_l"||v==="dodge_r"){if(g.dodgeCd>0||g.dodge)return false;g.dodge={side:v==="dodge_l"?-1:1,t:BOX.dodge};g.dodgeCd=BOX.dodge+BOX.dodgeCd;return true;}
 if(v!=="jab"&&v!=="straight")return false;
 if(g.guard||g.cd>0||g.dodge)return false;
 const [dmg,blocked,cd]=BOX[v];g.cd=cd;g.thrown++;g.punch={kind:v,t:180,hand:v==="jab"?-1:1};
 let d;
 if(g.foeState==="open"){d=dmg*BOX.counter;g.landed++;g.hitFx=220;}
 else if(g.foeGuard){d=blocked;g.hitFx=0;}
 else{d=dmg;g.landed++;g.hitFx=160;}
 g.foe=Math.max(0,g.foe-d);
 if(g.foe<=0)boxEnd(g);
 return true;
}
function face(g){return g.seq[Math.min(g.idx,g.seq.length-1)];}
function stepGame(s,g,ms){
 let dt=clamp(Number(ms)||0,0,2000);
 while(dt>0&&!g.done){
  if(g.type==="dice"){
   if(g.stage!=="roll")return;
   const inc=Math.min(dt,g.interval-g.elapsed);g.elapsed+=inc;dt-=inc;
   if(g.elapsed>=g.interval){g.elapsed=0;g.idx++;if(g.idx>=g.seq.length-1){g.idx=g.seq.length-1;g.stage="guess";return;}}
  }else if(g.type==="race"){
   const inc=Math.min(dt,g.dur-g.elapsed);g.elapsed+=inc;dt-=inc;
   if(g.elapsed>=g.dur)endTry(s,g,g.lane===g.safe);
  }else{
   const inc=Math.min(dt,50);dt-=inc;boxStep(s,g,inc);
  }
 }
}

/* ── 승부 전체 ── */
function create(strengths,seed=1){
 const st=TYPES.map((_,i)=>clamp(Number(strengths?.[i])||.5,.15,.85));
 const s={seed:seed>>>0||1,strengths:st,round:0,wins:[],phase:"intro",game:null,done:false,won:false};
 return s;
}
function start(s){if(s.done||s.phase==="play")return false;s.game=newGame(s,TYPES[s.round],s.strengths[s.round]);s.phase="play";return true;}
function closeRound(s){
 const g=s.game;s.wins.push(!!g.won);s.round++;
 const w=s.wins.filter(Boolean).length,l=s.wins.length-w;
 if(w>=2||l>=2||s.round>=3){s.done=true;s.won=w>=2;s.phase="done";}else s.phase="between";
}
function step(s,ms){if(s.phase!=="play")return;stepGame(s,s.game,ms);if(s.game.done)closeRound(s);}
/* 조작: dice → 1~6 맞히기, race → 0~2 물길, box → "jab"·"straight"·"guard_on"·"guard_off"·"dodge_l"·"dodge_r" */
function act(s,v){
 if(s.phase!=="play")return false;const g=s.game;let ok=false;
 if(g.type==="dice"&&g.stage==="guess"&&Number.isInteger(v)&&v>=1&&v<=6){ok=true;endTry(s,g,v===g.seq[g.seq.length-1]);}
 else if(g.type==="race"&&Number.isInteger(v)&&v>=0&&v<=2){g.lane=v;return true;}
 else if(g.type==="box")ok=boxAct(s,g,v);
 if(g.done)closeRound(s);
 return ok;
}
/* 기권: 남은 판은 모두 진 것으로 친다. */
function forfeit(s){if(s.done)return;while(!s.done){s.game={won:false};closeRound(s);}}
function result(s){return s.done?{won:s.won,rounds:NAMES.map((name,i)=>({name,win:s.wins[i]===true,played:i<s.wins.length}))}:null;}
function validResult(r){if(!r||typeof r.won!=="boolean"||!Array.isArray(r.rounds)||r.rounds.length!==3)return false;const w=r.rounds.filter(x=>x.win).length;return r.won===(w>=2);}

/* ── 화면 ── */
const HELP={
 dice:"주사위 눈이 빠르게 바뀝니다. 컵이 덮이면 마지막에 본 눈을 고르세요. (3번 중 2번)",
 race:"암초가 없는 물길로 배를 옮기세요. ◀ ▶ 또는 물길을 눌러도 됩니다. (8번 중 6번)",
 box:"상대가 한쪽 글러브를 뒤로 빼면 반대쪽으로 피하세요. 비틀거릴 때 치면 두 배로 들어갑니다. (KO 또는 45초 뒤 체력 판정)"
};
const DIE=["","⚀","⚁","⚂","⚃","⚄","⚅"];
const GLOVE="radial-gradient(circle at 34% 30%,#ff8a80 0 14%,#e0262c 40%,#8e0f14 100%)";
const SKIN="linear-gradient(180deg,#f2c29b,#d99a70)";
function open({rounds,foe,crew,active,onFinish}){
 if(typeof document==="undefined"||!active?.())return false;
 const s=create((rounds||[]).map(r=>r.chance),Math.random()*4294967296);
 const el=(parent,tag,text,css)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(css)x.style.cssText=css;parent.append(x);return x;};
 const btn=(parent,text,fn,css="")=>{const b=el(parent,"button",text,"min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #728098;background:#24324a;color:#f4f4f4;font-size:16px;cursor:pointer;touch-action:manipulation;"+css);b.type="button";b.onclick=fn;return b;};
 const ov=document.createElement("div");ov.id="davyBackFightOverlay";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","데비백파이트");
 ov.style.cssText="position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.86);display:grid;place-items:center;padding:12px";
 const panel=el(ov,"div",null,"width:min(100%,480px);background:#17202d;color:#f4f4f4;border:1px solid #728098;border-radius:14px;padding:16px;box-sizing:border-box;text-align:center");
 el(panel,"h3","데비백파이트 — "+(crew||"상대 해적단"),"margin:0 0 4px");
 el(panel,"p",(foe?foe+eulOf(foe)+" 걸고 ":"")+"세 판 중 두 판을 이기면 승리합니다.","margin:0 0 8px;font-size:13px;opacity:.8");
 const board=el(panel,"div",null,"display:flex;gap:6px;justify-content:center;margin:6px 0 10px");
 const title=el(panel,"h4","","margin:6px 0");
 const hint=el(panel,"p","","min-height:42px;margin:0 0 8px;font-size:14px;line-height:1.45");
 const arena=el(panel,"div",null,"position:relative;height:180px;border-radius:12px;background:#0f2a44;overflow:hidden;margin-bottom:10px");
 const controls=el(panel,"div",null,"display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:52px");
 const footer=el(panel,"div",null,"margin-top:10px;display:flex;justify-content:center");
 let running=false,last=0,raf=0,finished=false,drawn="";
 const quit=btn(footer,"기권한다",()=>{
  if(finished)return;if(s.done){forfeit(s);render();return;}
  GameDialog.ask("기권하면 남은 판은 모두 집니다. 기권할까요?",()=>{if(finished||s.done)return;forfeit(s);render();},"기권한다");
 },"background:transparent;font-size:14px");
 function drawBoard(){board.replaceChildren();NAMES.forEach((n,i)=>{const w=s.wins[i];el(board,"span",n+(w===true?" ○":w===false?" ✕":""),"font-size:12px;padding:4px 8px;border-radius:8px;background:"+(w===true?"#2f7d5b":w===false?"#7d2f3a":i===s.round&&!s.done?"#3d5a80":"#2a3444"));});}
 function frame(t){if(!running)return;if(typeof GameDialog!=="undefined"&&GameDialog.isOpen()){last=t;raf=requestAnimationFrame(frame);return;}const dt=last?t-last:16;last=t;step(s,dt);render();if(running)raf=requestAnimationFrame(frame);}
 function go(){if(start(s)){drawn="";running=true;last=0;raf=requestAnimationFrame(frame);render();}}
 function setControls(key,make){if(drawn===key)return;drawn=key;controls.replaceChildren();make();}
 function render(){
  drawBoard();
  if(s.phase==="intro"||s.phase==="between"){
   running=false;const i=s.round;title.textContent=(i+1)+"판 · "+NAMES[i];hint.textContent=HELP[TYPES[i]];
   arena.replaceChildren();el(arena,"div",s.phase==="between"?(s.wins[s.wins.length-1]?"이번 판은 당신의 승리!":"이번 판은 상대의 승리…"):"준비되면 시작하세요","position:absolute;inset:0;display:grid;place-items:center;font-size:18px");
   setControls(s.phase+i,()=>btn(controls,"시작한다",go,"background:#3d6fa8;font-weight:700"));return;
  }
  if(s.phase==="done"){
   running=false;cancelAnimationFrame(raf);title.textContent=s.won?"데비백파이트 승리!":"데비백파이트 패배";
   hint.textContent=s.won?"약속대로 상대를 데려올 수 있습니다.":"건 것을 내주어야 합니다.";
   arena.replaceChildren();el(arena,"div",s.won?"🏴‍☠️ 승리":"⚓ 패배","position:absolute;inset:0;display:grid;place-items:center;font-size:30px");
   quit.style.display="none";
   setControls("done",()=>btn(controls,"결과를 받아들인다",()=>{if(finished)return;finished=true;cleanup();onFinish?.(result(s));},"background:#3d6fa8;font-weight:700"));return;
  }
  const g=s.game;
  arena.style.height=g.type==="box"?"250px":"180px";
  if(g.type==="box"){drawBox(g);return;}
  title.textContent=(s.round+1)+"판 · "+NAMES[s.round]+" — "+g.hits+"/"+NEED[g.type][1]+" 성공 ("+g.tries+"/"+NEED[g.type][0]+")";
  hint.textContent=(g.tries?(g.last?"✓ 성공! ":"✕ 실패. ")+(g.type==="dice"?"마지막 눈은 "+g.answer+([2,4,5].includes(g.answer)?"였습니다. ":"이었습니다. "):""):"")+HELP[g.type];
  arena.replaceChildren();
  if(g.type==="dice"){
   if(g.stage==="roll")el(arena,"div",DIE[face(g)],"position:absolute;inset:0;display:grid;place-items:center;font-size:96px;line-height:1");
   else{const cup=el(arena,"div",null,"position:absolute;left:50%;top:50%;width:96px;height:104px;transform:translate(-50%,-50%);background:linear-gradient(90deg,#6b3f1f,#a8683a 45%,#6b3f1f);border-radius:44px 44px 10px 10px;box-shadow:0 8px 0 #3b220f");cup.setAttribute("aria-label","덮인 주사위 컵");el(arena,"div","컵이 덮였습니다","position:absolute;left:0;right:0;bottom:10px;font-size:13px;opacity:.75");}
   setControls("dice"+g.stage+g.tries,()=>{if(g.stage==="guess")for(let f=1;f<=6;f++)btn(controls,String(f),()=>{act(s,f);render();},"font-size:20px;min-width:64px");else el(controls,"span","눈을 잘 보세요…","align-self:center;opacity:.7");});
  }else if(g.type==="race"){
   const prog=g.elapsed/g.dur;
   for(let l=0;l<3;l++){
    const lane=el(arena,"div",null,"position:absolute;top:0;bottom:0;left:"+(l*33.33)+"%;width:33.33%;border-right:"+(l<2?"1px dashed #ffffff33":"0")+";cursor:pointer");
    lane.onclick=()=>{act(s,l);render();};
    if(l!==g.safe)el(lane,"div","🪨","position:absolute;left:50%;transform:translate(-50%,0);top:"+Math.round(prog*130-10)+"px;font-size:34px");
   }
   el(arena,"div","⛵","position:absolute;bottom:6px;left:"+(g.lane*33.33+16.66)+"%;transform:translateX(-50%);font-size:40px;pointer-events:none");
   setControls("race",()=>{btn(controls,"◀ 왼쪽",()=>{act(s,Math.max(0,s.game.lane-1));render();});btn(controls,"오른쪽 ▶",()=>{act(s,Math.min(2,s.game.lane+1));render();});});
  }
 }
 /* 주먹 승부: 링(로프·코너 기둥·바닥), 글러브 낀 상대(정면)와 나(등 뒤 시점), 아래 체력·시간·주먹 수 */
 function drawBox(g){
  title.textContent=(s.round+1)+"판 · "+NAMES[s.round]+" — 남은 시간 "+Math.ceil(g.left/1000)+"초";
  hint.textContent=g.foeState==="open"?"상대가 비틀거립니다! 지금 치세요.":g.foeState==="tell"?"상대가 글러브를 뒤로 뺐습니다! 반대쪽으로 피하세요.":g.lastDefense==="guard"?"가드로 막아 냈습니다. "+HELP.box:g.lastDefense==="hit"?"한 방 맞았습니다. "+HELP.box:HELP.box;
  arena.replaceChildren();
  const A=(css,text)=>el(arena,"div",text??null,"position:absolute;"+css);
  // 관중석과 링
  A("inset:0;background:linear-gradient(180deg,#3a1d24 0,#6e3b3f 38%,#8a5a5a 40%,#b98583 100%)");
  A("left:0;right:0;top:0;height:40%;background:radial-gradient(circle,#ffffff18 1.5px,transparent 2px) 0 0/12px 12px;opacity:.8");
  A("left:-10%;right:-10%;top:58%;bottom:0;background:linear-gradient(180deg,#c99b98,#8f6566);clip-path:polygon(14% 0,86% 0,100% 100%,0 100%)");
  for(const x of ["9%","91%"])A("left:"+x+";top:22%;width:12px;height:40%;margin-left:-6px;border-radius:4px;background:linear-gradient(90deg,#9e1b1b,#ff4a4a,#9e1b1b)");
  [["30%","#e33"],["40%","#f4f4f4"],["50%","#e33"]].forEach(([y,c])=>A("left:9%;right:9%;top:"+y+";height:4px;border-radius:2px;background:"+c+";box-shadow:0 1px 2px #0006"));
  // 상대
  const tilt=g.foeState==="open"?"rotate(-7deg)":"none",fx=g.foeState==="tell"?-g.foeSide*6:0;
  const foe=A("left:50%;top:16%;width:0;height:0;transform:translateX("+fx+"px) "+tilt);
  const P=(css,text)=>el(foe,"div",text??null,"position:absolute;"+css);
  P("left:-34px;top:44px;width:68px;height:74px;border-radius:22px 22px 10px 10px;background:"+SKIN);
  P("left:-34px;top:104px;width:68px;height:22px;border-radius:4px;background:#2c3e8f");
  P("left:-17px;top:6px;width:34px;height:40px;border-radius:50% 50% 45% 45%;background:"+SKIN);
  P("left:-17px;top:2px;width:34px;height:14px;border-radius:16px 16px 4px 4px;background:#3b2a1f");
  if(g.foeState==="open")P("left:-14px;top:-16px;font-size:20px","💫");
  if(g.foeState==="tell")P("left:"+(g.foeSide*34-8)+"px;top:-14px;font-size:22px;font-weight:900;color:#ffe27a;text-shadow:0 0 6px #000","!");
  for(const side of [-1,1]){
   let x=side*30,y=34,size=26;
   if(g.foeGuard){x=side*12;y=18;}
   if(g.foeState==="tell"&&side===g.foeSide){x=side*46;y=48;size=22;}
   if(g.swing&&side===g.foeSide&&g.lastDefense!=="dodge"){x=side*10;y=110;size=70;}
   if(g.swing&&side===g.foeSide&&g.lastDefense==="dodge"){x=-side*40;y=96;size=46;}
   P("left:"+(x-size/2)+"px;top:"+(y-size/2+14)+"px;width:"+size+"px;height:"+size+"px;border-radius:46% 46% 40% 40%;background:"+GLOVE+";box-shadow:0 2px 4px #0007");
  }
  if(g.hitFx)P("left:-18px;top:2px;font-size:30px",g.foeState==="open"?"💥":"✨");
  // 나(등 뒤)
  const dx=g.dodge?g.dodge.side*70:0;
  const me=A("left:50%;bottom:0;width:0;height:0;transform:translateX("+dx+"px)");
  const M=(css)=>el(me,"div",null,"position:absolute;"+css);
  M("left:-80px;top:-70px;width:160px;height:110px;border-radius:70px 70px 0 0;background:"+SKIN);
  M("left:-30px;top:-104px;width:60px;height:62px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#3a3a3a,#111)");
  for(const side of [-1,1]){
   let x=side*78,y=-96,size=50;
   if(g.guard){x=side*24;y=-128;size=48;}
   if(g.punch&&g.punch.hand===side){x=side*10;y=-168;size=34;}
   M("left:"+(x-size/2)+"px;top:"+(y-size/2)+"px;width:"+size+"px;height:"+size+"px;border-radius:46% 46% 40% 40%;background:"+GLOVE+";box-shadow:0 3px 6px #0008");
  }
  if(g.hurt)A("inset:0;background:#ff000044;pointer-events:none");
  // 체력·시간·주먹 수
  const hud=A("left:0;right:0;bottom:0;height:34px;background:#000a;display:flex;align-items:center;gap:6px;padding:0 8px;font-size:12px;color:#fff");
  const bar=(v,c)=>{const b=el(hud,"div",null,"flex:1;height:10px;border-radius:5px;background:#ffffff22;overflow:hidden");el(b,"div",null,"height:100%;width:"+v+"%;background:"+c);};
  el(hud,"span","나 "+g.landed+"/"+g.thrown,"min-width:46px;text-align:left");bar(g.me,"#3fd17a");
  el(hud,"b",String(Math.ceil(g.left/1000)),"font-size:18px;min-width:26px");
  bar(g.foe,"#ff4d4d");el(hud,"span",g.foeLanded+"/"+g.foeThrown+" 상대","min-width:46px;text-align:right");
  setControls("box",()=>{
   btn(controls,"◀ 피하기",()=>{act(s,"dodge_l");render();});
   btn(controls,"잽",()=>{act(s,"jab");render();},"background:#a8433d;font-weight:700;min-width:64px");
   const guard=btn(controls,"가드",()=>{},"min-width:64px");
   const on=e=>{e.preventDefault();act(s,"guard_on");guard.style.background="#3d6fa8";},off=()=>{if(s.phase==="play")act(s,"guard_off");guard.style.background="#24324a";};
   guard.addEventListener("pointerdown",on);for(const ev of ["pointerup","pointerleave","pointercancel"])guard.addEventListener(ev,off);
   btn(controls,"스트레이트",()=>{act(s,"straight");render();},"background:#a8433d;font-weight:700");
   btn(controls,"피하기 ▶",()=>{act(s,"dodge_r");render();});
  });
 }
 function key(e){
  if(s.phase!=="play")return;const g=s.game;
  if(g.type==="race"&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();act(s,clamp(g.lane+(e.key==="ArrowLeft"?-1:1),0,2));render();}
  else if(g.type==="box"){
   const k=e.key.toLowerCase(),map={arrowleft:"dodge_l",arrowright:"dodge_r",z:"jab",j:"jab",x:"straight",k:"straight"};
   if(map[k]){e.preventDefault();if(!e.repeat)act(s,map[k]);render();}
   else if(k==="arrowdown"||k==="s"){e.preventDefault();act(s,"guard_on");}
  }
  else if(g.type==="dice"&&/^[1-6]$/.test(e.key)){e.preventDefault();act(s,Number(e.key));render();}
 }
 function keyUp(e){if(s.phase==="play"&&s.game.type==="box"&&["arrowdown","s"].includes(e.key.toLowerCase()))act(s,"guard_off");}
 function cleanup(){running=false;cancelAnimationFrame(raf);document.removeEventListener("keydown",key,true);document.removeEventListener("keyup",keyUp,true);ov.remove();}
 document.addEventListener("keydown",key,true);document.addEventListener("keyup",keyUp,true);
 document.body.append(ov);render();
 return true;
}
function eulOf(name){const c=String(name).charCodeAt(String(name).length-1);return c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28?"을":"를";}
return {NAMES,NEED,TYPES,BOX,create,start,step,act,forfeit,result,validResult,face,open};
});
