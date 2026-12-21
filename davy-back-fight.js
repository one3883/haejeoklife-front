/* 일반 모드용 데비백파이트 미니게임 (named-recruit.js의 원작 인물 영입 승부).
 * 3판 2선승. 판마다 직접 조작하는 짧은 게임이고, 난이도는 판별 strength(0.15~0.85, 능력치로 정한 기존 승률)로 정한다.
 *  1) 사이코로 파이트(지식): 빠르게 바뀌는 주사위 눈을 보다가 컵이 덮이면 마지막 눈을 맞힌다. 3번 중 2번.
 *  2) 도넛 레이스(항해술): 세 갈래 물길에서 암초가 없는 물길로 배를 옮긴다. 8번 중 6번.
 *  3) 쿠로 볼(전투력): 오가는 표시가 과녁 칸에 들어올 때 던진다. 5번 중 3번.
 * 모델(create/step/act/result)은 DOM 없이 돌아가서 node 테스트로 검사한다. */
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DavyBackFight=api;})(globalThis,function(){
"use strict";
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const NAMES=["사이코로 파이트","도넛 레이스","쿠로 볼"];
const NEED={dice:[3,2],race:[8,6],kuro:[5,3]}; // [시도 수, 이기는 데 필요한 성공 수]
const TYPES=["dice","race","kuro"];
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}

/* ── 판 하나 ── */
function newGame(s,type,str){
 const g={type,str,tries:0,hits:0,elapsed:0,done:false,won:false};
 if(type==="dice"){g.interval=Math.round(130+330*str);newThrow(s,g);}
 if(type==="race"){g.dur=Math.round(650+650*str);g.lane=1;newBeat(s,g);}
 if(type==="kuro"){g.period=Math.round(700+700*str);g.width=.08+.22*str;newShot(s,g);}
 return g;
}
function newThrow(s,g){
 const len=7+Math.round(4*(1-g.str));g.seq=[];
 while(g.seq.length<len){const f=1+Math.floor(rng(s)*6);if(f!==g.seq[g.seq.length-1])g.seq.push(f);}
 g.idx=0;g.elapsed=0;g.stage="roll";
}
function newBeat(s,g){g.safe=Math.floor(rng(s)*3);g.elapsed=0;}
function newShot(s,g){g.center=.25+rng(s)*.5;g.elapsed=0;}
function decided(g){const [n,need]=NEED[g.type];return g.hits>=need||g.tries-g.hits>n-need;}
function endTry(s,g,hit){
 g.tries++;if(hit)g.hits++;g.last=hit;if(g.type==="dice")g.answer=g.seq[g.seq.length-1];
 if(decided(g)){g.done=true;g.won=g.hits>=NEED[g.type][1];return;}
 if(g.type==="dice")newThrow(s,g);else if(g.type==="race")newBeat(s,g);else newShot(s,g);
}
/* 쿠로 볼 표시 위치 0~1 (삼각파) */
function marker(g){const t=(g.elapsed%g.period)/g.period;return t<.5?t*2:2-t*2;}
function inZone(g,x=marker(g)){return Math.abs(x-g.center)<=g.width/2;}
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
   const limit=g.period*3,inc=Math.min(dt,limit-g.elapsed);g.elapsed+=inc;dt-=inc;
   if(g.elapsed>=limit)endTry(s,g,false); // 너무 오래 망설이면 놓친다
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
/* 조작: dice → 1~6 맞히기, race → 0~2 물길, kuro → 던지기 */
function act(s,v){
 if(s.phase!=="play")return false;const g=s.game;let ok=false;
 if(g.type==="dice"&&g.stage==="guess"&&Number.isInteger(v)&&v>=1&&v<=6){ok=true;endTry(s,g,v===g.seq[g.seq.length-1]);}
 else if(g.type==="race"&&Number.isInteger(v)&&v>=0&&v<=2){g.lane=v;return true;}
 else if(g.type==="kuro"){ok=true;endTry(s,g,inZone(g));}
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
 kuro:"표시가 붉은 과녁 칸에 들어왔을 때 던지세요. 스페이스 키도 됩니다. (5번 중 3번)"
};
const DIE=["","⚀","⚁","⚂","⚃","⚄","⚅"];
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
 const hint=el(panel,"p","","min-height:38px;margin:0 0 8px;font-size:14px;line-height:1.45");
 const arena=el(panel,"div",null,"position:relative;height:180px;border-radius:12px;background:#0f2a44;overflow:hidden;margin-bottom:10px");
 const controls=el(panel,"div",null,"display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:52px");
 const footer=el(panel,"div",null,"margin-top:10px;display:flex;justify-content:center");
 let running=false,last=0,raf=0,finished=false,drawn="";
 const quit=btn(footer,"기권한다",()=>{if(finished)return;if(!s.done&&typeof confirm==="function"&&!confirm("기권하면 남은 판은 모두 집니다. 기권할까요?"))return;forfeit(s);render();},"background:transparent;font-size:14px");
 function drawBoard(){board.replaceChildren();NAMES.forEach((n,i)=>{const w=s.wins[i];el(board,"span",n+(w===true?" ○":w===false?" ✕":""),"font-size:12px;padding:4px 8px;border-radius:8px;background:"+(w===true?"#2f7d5b":w===false?"#7d2f3a":i===s.round&&!s.done?"#3d5a80":"#2a3444"));});}
 function frame(t){if(!running)return;const dt=last?t-last:16;last=t;step(s,dt);render();if(running)raf=requestAnimationFrame(frame);}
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
  const g=s.game;title.textContent=(s.round+1)+"판 · "+NAMES[s.round]+" — "+g.hits+"/"+NEED[g.type][1]+" 성공 ("+g.tries+"/"+NEED[g.type][0]+")";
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
  }else{
   const bar=el(arena,"div",null,"position:absolute;left:8%;right:8%;top:76px;height:28px;border-radius:14px;background:#ffffff22");
   el(bar,"div",null,"position:absolute;top:0;bottom:0;left:"+((g.center-g.width/2)*100)+"%;width:"+(g.width*100)+"%;background:#d9534f;border-radius:14px");
   el(bar,"div",null,"position:absolute;top:-8px;bottom:-8px;width:6px;margin-left:-3px;border-radius:3px;background:#ffe27a;left:"+(marker(g)*100)+"%");
   el(arena,"div","🏐","position:absolute;left:50%;top:22px;transform:translateX(-50%);font-size:34px");
   setControls("kuro",()=>btn(controls,"던진다!",()=>{act(s,0);render();},"min-width:160px;font-size:20px;background:#a8433d;font-weight:700"));
  }
 }
 function key(e){
  if(s.phase!=="play")return;const g=s.game;
  if(g.type==="race"&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();act(s,clamp(g.lane+(e.key==="ArrowLeft"?-1:1),0,2));render();}
  else if(g.type==="kuro"&&(e.key===" "||e.key==="Enter")){e.preventDefault();act(s,0);render();}
  else if(g.type==="dice"&&/^[1-6]$/.test(e.key)){e.preventDefault();act(s,Number(e.key));render();}
 }
 function cleanup(){running=false;cancelAnimationFrame(raf);document.removeEventListener("keydown",key,true);ov.remove();}
 document.addEventListener("keydown",key,true);
 document.body.append(ov);render();
 return true;
}
function eulOf(name){const c=String(name).charCodeAt(String(name).length-1);return c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28?"을":"를";}
return {NAMES,NEED,TYPES,create,start,step,act,forfeit,result,validResult,marker,inZone,face,open};
});
