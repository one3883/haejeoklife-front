/* Gasparde final battle: hand-drawn canvas sprite + timing counters; no image assets. */
(function(root){
"use strict";
function buildModel(){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function create(prep=0,seed=1,assist=false){
  const s={hp:100,boss:100,prep:clamp(Math.floor(Number(prep)||0),0,4),seed:seed>>>0,assist:!!assist,round:0,clock:0,phase:"rest",duration:650,x:0.5,y:0.52,perfect:0,great:0,good:0,miss:0,done:false,won:false,feedback:"",lastDamage:0};
  return s;
 }
 function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
 function windowFor(s){const b=s.prep*8+(s.assist?30:0);return [80+b,155+b,230+b];}
 function begin(s){
  const tier=s.boss>70?0:s.boss>40?1:s.boss>20?2:3;
  const durations=[1500,1230,1050,900];
  s.duration=durations[tier]+(tier>=2?Math.round((rng(s)-.5)*280):0)+(s.assist?220:0);
  s.x=tier===0?.5:(s.round%2===0?.27:.73);
  if(tier>=2)s.x=[.25,.5,.75][Math.floor(rng(s)*3)];
  s.y=tier===0?.5:.43+rng(s)*.18;s.clock=0;s.phase="charge";s.feedback="";
 }
 function resolve(s,grade){
  if(s.done||s.phase!=="charge")return false;
  const damage={perfect:25,great:15,good:5,miss:0}[grade];
  s[grade]++;s.round++;s.lastDamage=damage;s.boss=Math.max(0,s.boss-damage);
  if(grade==="miss")s.hp=Math.max(0,s.hp-25);
  s.feedback=grade;s.clock=0;s.phase="impact";s.duration=s.boss<=20?320:550;
  if(s.boss===0||s.hp===0){s.done=true;s.won=s.boss===0;}
  return true;
 }
 function step(s,dt){
  if(s.done)return s;
  s.clock+=clamp(Number(dt)||0,0,100);
  if(s.phase==="rest"&&s.clock>=s.duration)begin(s);
  else if(s.phase==="charge"&&s.clock>s.duration+windowFor(s)[2])resolve(s,"miss");
  else if(s.phase==="impact"&&s.clock>=s.duration)begin(s);
  return s;
 }
 function tap(s,x,y){
  if(s.done||s.phase!=="charge"||Math.hypot((x-s.x)*480,(y-s.y)*320)>39)return false;
  const err=Math.abs(s.clock-s.duration),[p,g,o]=windowFor(s);
  return resolve(s,err<=p?"perfect":err<=g?"great":err<=o?"good":"miss");
 }
 const result=s=>s.done?{won:s.won,hp:s.hp,perfect:s.perfect,great:s.great,good:s.good,miss:s.miss}:null;
 function validResult(v){
  if(!v||typeof v.won!=="boolean"||!["hp","perfect","great","good","miss"].every(k=>Number.isInteger(v[k])&&v[k]>=0))return false;
  const {perfect:p,great:g,good:o,miss:m,hp}=v,n=p+g+o+m,damage=25*p+15*g+5*o;
  return n>=4&&n<=23&&m<=4&&hp===100-25*m&&(v.won?hp>0&&damage>=100&&damage<=120:hp===0&&damage<100);
 }
 return {create,step,tap,result,windowFor,validResult};
}

function drawBoss(ctx){
 // Hand-authored pixel-style vector sprite: broad body, blond hair, white coat and emerald candy spikes.
 const poly=(pts,fill,stroke="#101b20",w=1.5)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}};
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 poly([[-33,43],[-5,42],[-7,79],[-13,86],[-34,86],[-38,79]],"#cfced0");poly([[5,42],[33,43],[38,79],[34,86],[12,86],[7,79]],"#a9adb0");
 poly([[-36,75],[-10,75],[-10,89],[-39,89],[-43,84]],"#292d36");poly([[10,75],[36,75],[43,84],[39,89],[10,89]],"#292d36");rect(-37,79,24,3,"#c99b47");rect(13,79,24,3,"#c99b47");
 poly([[-28,-26],[-45,-21],[-55,25],[-47,59],[-25,46],[25,46],[47,59],[55,25],[45,-21],[28,-26]],"#f1eddf");
 poly([[-25,20],[-38,51],[-30,67],[-3,43],[3,43],[30,67],[38,51],[25,20]],"#9a3e39");
 poly([[-24,-27],[-43,-22],[-55,2],[-42,16],[-29,4]],"#d6ad55");poly([[24,-27],[43,-22],[55,2],[42,16],[29,4]],"#d6ad55");
 poly([[-40,-6],[-58,1],[-69,20],[-55,38],[-38,25],[-33,7]],"#e6e1d8");poly([[40,-6],[58,1],[69,20],[55,38],[38,25],[33,7]],"#d2cec8");
 poly([[-60,15],[-73,19],[-75,34],[-62,44],[-48,36],[-49,22]],"#dfaa86");poly([[60,15],[73,19],[75,34],[62,44],[48,36],[49,22]],"#dfaa86");
 poly([[-23,-59],[-38,-48],[-31,-21],[-15,-8],[16,-8],[32,-23],[36,-49],[21,-61]],"#d5a05f");
 poly([[-20,-52],[-28,-45],[-25,-23],[-10,-13],[12,-13],[25,-23],[28,-45],[20,-52]],"#f4c49f");
 poly([[-39,-46],[-32,-70],[-19,-65],[-9,-80],[0,-70],[12,-79],[22,-66],[34,-72],[39,-47],[29,-38],[19,-53],[10,-42],[3,-55],[-7,-43],[-16,-55],[-26,-40]],"#e9c15d");
 poly([[-25,-40],[-11,-36],[-4,-38],[-7,-31],[-24,-32]],"#563e32");poly([[25,-40],[11,-36],[4,-38],[7,-31],[24,-32]],"#563e32");
 rect(-20,-35,11,4,"#fff");rect(9,-35,11,4,"#fff");rect(-13,-35,4,4,"#29242a");rect(9,-35,4,4,"#29242a");
 poly([[-14,-26],[14,-26],[17,-20],[7,-12],[-8,-12],[-17,-20]],"#442530");rect(-11,-25,22,4,"#fff4db");poly([[-3,-17],[8,-19],[11,-10],[4,-6]],"#c35e63",null);
 rect(-24,38,48,7,"#373439");rect(-6,38,12,7,"#d7af55");
 const spikes=[[-35,-16,-58,-48,9],[35,-16,58,-48,9],[-22,-14,-28,-45,7],[22,-14,28,-45,7],[-10,-7,-13,-37,7],[10,-7,13,-37,7],[0,3,1,-29,9],[-24,2,-58,-19,10],[24,2,58,-19,10],[-20,17,-57,14,9],[20,17,57,14,9],[-9,20,-27,48,9],[9,20,27,48,9],[0,15,0,55,10],[-46,5,-72,-15,7],[46,5,72,-15,7],[-54,24,-78,11,7],[54,24,78,11,7],[-29,35,-52,61,6],[29,35,52,61,6],[-21,57,-35,77,5],[21,57,35,77,5]];
 for(const [x,y,tx,ty,r] of spikes){const dx=tx-x,dy=ty-y,l=Math.hypot(dx,dy),nx=-dy/l*r,ny=dx/l*r;poly([[x+nx,y+ny],[tx,ty],[x-nx,y-ny]],"#11814d","#0a3c32",1.3);poly([[x+nx*.7,y+ny*.7],[tx,ty],[x,y]],"#4ae38b",null);poly([[x,y],[tx,ty],[x-nx*.8,y-ny*.8]],"#076440",null);}
}

function openBattle({active,onFinish,onClose,prep=0}){
 if(document.getElementById("gaspardeBattleOverlay"))return false;
 const M=buildModel(),overlay=document.createElement("div");overlay.id="gaspardeBattleOverlay";
 overlay.style.cssText="position:fixed;inset:0;z-index:12000;background:#08151af5;display:grid;place-items:center;padding:8px;box-sizing:border-box;color:white";
 overlay.innerHTML=`<section role="dialog" aria-modal="true" aria-label="가스파데 최종 결전" style="width:min(100%,620px);max-height:96dvh;overflow:auto;border:1px solid #44745f;border-radius:12px;background:#12252b;padding:10px;box-sizing:border-box;text-align:center"><div style="display:flex;justify-content:space-between;align-items:center"><b>가스파데 — 최종 결전</b><button type="button" data-close>닫기</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:8px 0;font-size:12px"><div>플레이어 <span data-hp>100</span><progress data-player max="100" value="100" style="width:100%;accent-color:#70d7ab"></progress></div><div>가스파데 <span data-bhp>100</span><progress data-boss max="100" value="100" style="width:100%;accent-color:#f37a65"></progress></div></div><canvas width="480" height="320" aria-label="돌진하는 가스파데의 원을 타이밍에 맞춰 누르세요" tabindex="0" style="width:100%;max-height:56dvh;object-fit:contain;display:block;background:#13242f;border-radius:7px;touch-action:none;cursor:crosshair"></canvas><div data-status aria-live="polite" style="min-height:24px;font-weight:bold;color:#f5dd9c;margin:7px 0">두 원이 겹치는 순간 안쪽 원을 터치!</div><div data-count style="font-size:12px;color:#b4dbcc">PERFECT 0 · GREAT 0 · GOOD 0 · MISS 0</div><p style="font-size:12px;margin:5px 0">준비 보너스 ${Math.max(0,Math.min(4,prep||0))}/4 · PC: Space 키로 반격</p><button data-start type="button" style="min-height:42px;width:100%;margin-top:7px;border-radius:7px;font-weight:bold">결전 시작</button></section>`;
 const q=s=>overlay.querySelector(s),c=q("canvas"),ctx=c.getContext("2d");if(!ctx)return false;
 let s=M.create(prep),running=false,closed=false,raf=0,last=null,retries=0,fx=0,finishSent=false;
 const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 function cleanup(){if(closed)return;closed=true;cancelAnimationFrame(raf);document.removeEventListener("keydown",key);document.removeEventListener("visibilitychange",visibility);overlay.remove();}
 function close(){cleanup();onClose?.();}
 function visibility(){last=null;}
 function key(e){if(e.code==="Escape"){e.preventDefault();close();return;}if(e.code==="Space"&&running&&!e.repeat&&s.phase==="charge"){e.preventDefault();M.tap(s,s.x,s.y);}}
 function hud(){q("[data-hp]").textContent=s.hp;q("[data-bhp]").textContent=s.boss;q("[data-player]").value=s.hp;q("[data-boss]").value=s.boss;q("[data-count]").textContent=`PERFECT ${s.perfect} · GREAT ${s.great} · GOOD ${s.good} · MISS ${s.miss}`;}
 function draw(t){
  const w=480,h=320;ctx.clearRect(0,0,w,h);const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,"#102b42");bg.addColorStop(.66,"#315360");bg.addColorStop(.67,"#624b3b");bg.addColorStop(1,"#271f24");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle="#7894a455";ctx.lineWidth=2;for(let i=0;i<8;i++){const x=i*73-40;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-75,145);ctx.stroke();}
  ctx.strokeStyle="#a98a6644";for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(240,205);ctx.lineTo(i*85-55,320);ctx.stroke();}
  ctx.fillStyle="#192529";ctx.fillRect(0,194,480,6);for(let x=0;x<480;x+=80)ctx.fillRect(x,177,6,23);
  const charging=s.phase==="charge",p=charging?Math.min(1,s.clock/s.duration):0,impact=s.phase==="impact"||s.done;
  let x=charging||impact?s.x*w:240,y=charging||impact?s.y*h:154;
  const scale=charging?.53+p*.88:impact?s.feedback==="miss"?1.48:Math.max(.5,1.25-s.clock/650):.75;
  if(charging&&p>.45&&!reduced){ctx.strokeStyle="#83ffaf55";for(let i=0;i<15;i++){const a=i*Math.PI*2/15;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*85,y+Math.sin(a)*65);ctx.lineTo(x+Math.cos(a)*190,y+Math.sin(a)*150);ctx.stroke();}}
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);if(impact&&s.feedback!=="miss"&&!reduced)ctx.translate(0,-Math.min(22,s.clock/20));drawBoss(ctx);ctx.restore();
  if(charging){const radius=29+Math.max(-.18,1-s.clock/s.duration)*75;ctx.beginPath();ctx.arc(x,y,29,0,Math.PI*2);ctx.fillStyle="#0b1e2f66";ctx.fill();ctx.strokeStyle="#f7ffdc";ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.strokeStyle=Math.abs(s.clock-s.duration)<=M.windowFor(s)[0]?"#fce981":"#76ffbe";ctx.lineWidth=4;ctx.stroke();ctx.fillStyle="#fff";ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.fillText("반격",x,y+4);}
  if(impact&&s.feedback){const colors={perfect:"#ffe267",great:"#95ffbd",good:"#d3e8ff",miss:"#ff7f7f"};if(!reduced){ctx.fillStyle=s.feedback==="miss"?"#ff252533":"#e8ffd52b";ctx.fillRect(0,0,w,h);}ctx.font="bold 29px sans-serif";ctx.textAlign="center";ctx.strokeStyle="#111d24";ctx.lineWidth=5;const label=s.feedback.toUpperCase();ctx.strokeText(label,240,37);ctx.fillStyle=colors[s.feedback];ctx.fillText(label,240,37);ctx.font="bold 15px sans-serif";ctx.fillText(s.feedback==="miss"?"플레이어 -25":"가스파데 -"+s.lastDamage,240,59);}
 }
 function frame(t){
  if(closed)return;if(!active()){close();return;}
  if(running&&!document.hidden){if(last!==null)M.step(s,t-last);last=t;hud();
   q("[data-status]").textContent=s.phase==="charge"?"돌진! 원이 겹칠 때 반격":s.phase==="impact"?(s.feedback==="miss"?"공격에 맞았다!":s.feedback.toUpperCase()+" — 반격 성공"):"가스파데가 자세를 잡는다…";
   if(s.done){running=false;last=null;const start=q("[data-start]");start.disabled=false;start.textContent=s.won?"승리 — 다음 이야기":"다시 도전";q("[data-status]").textContent=s.won?"가스파데를 쓰러뜨렸다!":"패배 — 다시 도전할 수 있어";if(!s.won)retries++;}
  }
  draw(t);raf=requestAnimationFrame(frame);
 }
 c.addEventListener("pointerdown",e=>{if(!running||e.button>0)return;e.preventDefault();const r=c.getBoundingClientRect(),scale=Math.min(r.width/480,r.height/320),ox=(r.width-480*scale)/2,oy=(r.height-320*scale)/2;M.tap(s,(e.clientX-r.left-ox)/(480*scale),(e.clientY-r.top-oy)/(320*scale));});
 q("[data-close]").onclick=close;
 q("[data-start]").onclick=()=>{if(running||finishSent)return;if(s.done&&s.won){finishSent=true;const v=M.result(s),ok=active();cleanup();if(ok)onFinish(v);else onClose?.();return;}s=M.create(prep,Math.random()*4294967296,retries>=2);running=true;last=null;q("[data-start]").disabled=true;hud();c.focus({preventScroll:true});};
 document.body.append(overlay);document.addEventListener("keydown",key);document.addEventListener("visibilitychange",visibility);q("[data-start]").focus();raf=requestAnimationFrame(frame);return true;
}
const model=buildModel();
if(typeof module!=="undefined"&&module.exports){module.exports=model;return;}
root.GaspardeBattle={...model,open:openBattle};
})(typeof globalThis!=="undefined"?globalThis:this);
