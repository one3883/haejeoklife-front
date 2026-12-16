/* Dead End Race: lightweight, perspective-projected sea runner. No dependencies or remote art. */
(function(root){
"use strict";
const LENGTH=1100,MAX_HULL=3,MAX_COINS=15,LOOK=350;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function create(seed=Math.random()*4294967296,assist=false){
 let r=seed>>>0;const rng=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296;};
 const rows=[];let lastSafe=1;
 for(let d=90,i=0;d<LENGTH-40;d+=72,i++){
  const safe=clamp(lastSafe+(rng()<.5?-1:1),0,2);lastSafe=safe;
  const other=[0,1,2].filter(l=>l!==safe);
  const count=i>3&&rng()<.65&&!assist?2:1;
  const first=Math.floor(rng()*2),hazards=Array.from({length:count},(_,j)=>({lane:other[(first+j)%2],kind:rng()<.55?"rock":"ship"}));
  rows.push({d,hazards,coin:safe,done:false});
 }
 return {distance:0,lane:1,hull:MAX_HULL,coins:0,rows,done:false,won:false,assist,hit:0,collect:0};
}
function steer(s,delta){if(!s.done)s.lane=clamp(s.lane+Math.sign(delta),0,2);}
function step(s,dt){
 if(s.done)return s;
 dt=clamp(Number(dt)||0,0,.1);
 s.hit=Math.max(0,s.hit-dt);s.collect=Math.max(0,s.collect-dt);
 const speed=(s.assist?30:35)+s.distance/LENGTH*(s.assist?6:14);
 s.distance=Math.min(LENGTH,s.distance+speed*dt);
 for(const row of s.rows){
  if(row.done||row.d>s.distance)continue;
  row.done=true;
  if(row.hazards.some(h=>h.lane===s.lane)){s.hull--;s.hit=.6;}
  else if(row.coin===s.lane){s.coins=Math.min(MAX_COINS,s.coins+1);s.collect=.4;}
  if(s.hull<=0){s.hull=0;s.done=true;return s;}
 }
 if(s.distance>=LENGTH){s.done=true;s.won=true;}
 return s;
}
const result=s=>s.done?{won:s.won,coins:s.coins,hull:s.hull}:null;
const model={create,steer,step,result,LENGTH,MAX_COINS,MAX_HULL};
if(typeof module!=="undefined"&&module.exports){module.exports=model;return;}
function open({active,onFinish,onClose}){
 if(document.getElementById("deadEndRaceOverlay"))return false;
 const overlay=document.createElement("div");overlay.id="deadEndRaceOverlay";
 overlay.style.cssText="position:fixed;inset:0;z-index:12000;background:#071d31eF;display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;color:#fff";
 overlay.innerHTML='<section role="dialog" aria-modal="true" aria-label="데드 엔드 레이스" style="width:min(100%,540px);max-height:96dvh;overflow:auto;box-sizing:border-box;background:#102b43;border:1px solid #458ba9;border-radius:14px;padding:10px;text-align:center"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><strong style="font-size:18px">DEAD END RACE</strong><button data-close type="button" aria-label="경주 닫기">닫기</button></div><div data-hud style="display:flex;justify-content:space-between;gap:5px;margin:7px 0;font-size:13px"><span data-hull>선체 3/3</span><span data-coins>베리 0</span><span data-progress>0%</span></div><progress data-bar aria-label="경주 진행률" max="100" value="0" style="width:100%;height:10px;accent-color:#ffd166"></progress><div style="position:relative;margin:5px 0"><canvas width="480" height="580" aria-label="세 차선 해상 경주" style="display:block;width:100%;max-height:57dvh;object-fit:contain;border-radius:8px;background:#237da4;touch-action:none"></canvas><div data-message style="position:absolute;inset:0;display:grid;place-content:center;background:#082239b8;border-radius:8px;padding:14px;pointer-events:none"><b data-title style="font-size:22px">고잉 메리호 출항!</b><p data-detail style="font-size:13px;line-height:1.5">좌우로 이동해 암초와 해적선을 피하고<br>베리를 모아 결승점까지 도달하세요.</p></div></div><div style="display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:7px"><button data-left type="button" aria-label="왼쪽 이동">◀</button><button data-start type="button">출항</button><button data-right type="button" aria-label="오른쪽 이동">▶</button></div><div style="font-size:12px;margin-top:6px;color:#bfe4ef">좌우 버튼 · 스와이프 · 방향키 / A·D</div></section>';
 const el=q=>overlay.querySelector(q),canvas=el("canvas"),ctx=canvas.getContext("2d");
 if(!ctx)return false;
 for(const b of overlay.querySelectorAll("button"))b.style.cssText="min-height:42px;border:1px solid #6ca6c1;border-radius:8px;background:#214860;color:white;font:inherit;font-weight:700;cursor:pointer;touch-action:manipulation";
 el("[data-start]").style.background="#a36d16";
 document.body.append(overlay);
 let s=create(),running=false,closed=false,raf=0,last=0,attempts=0,displayLane=1,startX=null;
 const W=480,H=580,horizon=145,near=H-65;
 const project=(lane,d)=>{
  const t=clamp(1-d/LOOK,0,1),p=t*t;
  return {x:W/2+(lane-1)*(18+135*p),y:horizon+(near-horizon)*p,scale:.12+.95*p};
 };
 function poly(points,fill,stroke){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
 function ellipse(x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();}
 function boat(x,y,k,player){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  ellipse(0,13,34,11,"#a6eaff90");poly([[-39,8],[-24,-28],[24,-28],[39,8],[28,25],[-28,25]],player?"#a95a28":"#514857","#312731");
  poly([[-27,5],[-17,-23],[17,-23],[27,5],[18,16],[-18,16]],player?"#e2ad68":"#8e8c87");
  ctx.fillStyle="#5d3622";ctx.fillRect(-3,-69,6,74);
  poly([[-27,-66],[27,-66],[32,-28],[0,-20],[-32,-28]],player?"#fff4d6":"#c85348","#725146");
  if(player){ellipse(0,-46,10,8,"#25242a");ellipse(-5,-46,2,2,"white");ellipse(5,-46,2,2,"white");ctx.fillStyle="#e3ba52";ctx.fillRect(-13,-57,26,4);}
  else {poly([[-9,-56],[9,-56],[9,-37],[-9,-37]],"#292a32");}
  poly([[2,-73],[26,-68],[2,-61]],player?"#e7a534":"#242731");
  if(player){ellipse(0,-27,10,10,"#f9eee2");ellipse(-9,-29,4,5,"#b99a70");ellipse(9,-29,4,5,"#b99a70");}
  ctx.restore();
 }
 function rock(x,y,k){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ellipse(0,5,27,8,"#a4ebf1a0");poly([[-30,5],[-23,-18],[-7,-37],[12,-27],[25,-12],[32,7],[9,14],[-15,12]],"#666f7a","#344757");poly([[-23,-18],[-7,-37],[12,-27],[3,-10],[-13,-5]],"#a1afb8");ctx.restore();}
 function coin(x,y,k){ellipse(x,y-12*k,12*k,15*k,"#a87115");ellipse(x,y-12*k,10*k,13*k,"#ffda56");ellipse(x,y-12*k,6*k,9*k,"#e7a924");}
 function paint(){
  const sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,"#46b5ee");sky.addColorStop(1,"#c8f5ff");ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon);
  ellipse(395,55,25,25,"#fff0a8");for(const [x,y,k] of [[85,42,1],[235,73,.7],[340,25,.8]]){ellipse(x,y,38*k,10*k,"#ffffffd0");ellipse(x+13*k,y-7*k,20*k,12*k,"#ffffffd0");}
  const sea=ctx.createLinearGradient(0,horizon,0,H);sea.addColorStop(0,"#49b8d4");sea.addColorStop(1,"#075c99");ctx.fillStyle=sea;ctx.fillRect(0,horizon,W,H-horizon);
  for(const side of [-1,1]){poly([[240+side*65,horizon],[240+side*150,horizon-18],[240+side*230,horizon-9],[240+side*260,horizon+10]],"#477b70");}
  for(let i=0;i<18;i++){
   const t=((i/18+s.distance/120)%1),p=t*t,y=horizon+(H-horizon)*p;
   ctx.strokeStyle="rgba(211,251,255,"+(.07+.16*p)+")";ctx.lineWidth=1+2*p;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y+Math.sin(i)*3);ctx.stroke();
  }
  for(const lane of [.5,1.5]){
   const a=project(lane,LOOK),b=project(lane,0);ctx.strokeStyle="#d1f5f580";ctx.lineWidth=2;ctx.setLineDash([9,12]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);
  }
  const remain=LENGTH-s.distance;
  if(remain<LOOK){const a=project(0,remain),b=project(2,remain);ctx.strokeStyle="#fff4aa";ctx.lineWidth=Math.max(2,5*a.scale);ctx.beginPath();ctx.moveTo(a.x-25*a.scale,a.y);ctx.lineTo(b.x+25*a.scale,b.y);ctx.stroke();ctx.fillStyle="#fff";ctx.font="bold "+Math.max(10,18*a.scale)+"px sans-serif";ctx.textAlign="center";ctx.fillText("FINISH",W/2,a.y-12);}
  for(const row of s.rows.slice().reverse()){
   const d=row.d-s.distance;if(row.done||d<0||d>LOOK)continue;
   for(const h of row.hazards){const o=project(h.lane,d);if(h.kind==="rock")rock(o.x,o.y,o.scale);else boat(o.x,o.y,o.scale,false);}
   const o=project(row.coin,d);coin(o.x,o.y,o.scale);
  }
  displayLane+=(s.lane-displayLane)*.22;
  const pos=project(displayLane,0);
  for(let i=0;i<4;i++){ctx.strokeStyle="#cbf9ffb0";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(pos.x-25-i*4,pos.y+14+i*9);ctx.lineTo(pos.x-55-i*5,pos.y+31+i*9);ctx.moveTo(pos.x+25+i*4,pos.y+14+i*9);ctx.lineTo(pos.x+55+i*5,pos.y+31+i*9);ctx.stroke();}
  if(s.hit>0){ctx.globalAlpha=.55+.45*Math.abs(Math.sin(s.hit*35));}boat(pos.x,pos.y,1.15,true);ctx.globalAlpha=1;
  if(s.hit>0){ctx.fillStyle="#ed55452b";ctx.fillRect(0,0,W,H);}
  if(s.collect>0){ctx.fillStyle="#ffdd65";ctx.font="bold 18px sans-serif";ctx.textAlign="center";ctx.fillText("+500",pos.x,pos.y-100);}
  const pct=Math.round(s.distance/LENGTH*100);el("[data-hull]").textContent="선체 "+s.hull+"/3";el("[data-coins]").textContent="베리 "+(s.coins*500).toLocaleString();el("[data-progress]").textContent=pct+"%";el("[data-bar]").value=pct;
 }
 const valid=()=>!closed&&overlay.isConnected&&active();
 function cleanup(){if(closed)return;closed=true;running=false;cancelAnimationFrame(raf);document.removeEventListener("keydown",key);overlay.remove();onClose?.();}
 function end(){running=false;el("[data-message]").style.display="grid";el("[data-title]").textContent=s.won?"결승점 도착!":"선체가 파손되었다!";
  el("[data-detail]").textContent=s.won?"획득한 베리 "+(s.coins*500).toLocaleString()+" · 남은 선체 "+s.hull+"/3":"동료들이 메리호를 정비했다. 다시 도전할 수 있다.";
  el("[data-start]").textContent=s.won?"계속하기":"다시 도전";el("[data-start]").disabled=false;
 }
 function tick(now){if(!valid()){cleanup();return;}if(!running)return;step(s,Math.min(.1,(now-last)/1000));last=now;paint();if(s.done){end();return;}raf=requestAnimationFrame(tick);}
 function start(){if(!valid()||running)return;if(s.done&&s.won){const r=result(s);cleanup();onFinish?.(r);return;}
  if(s.done){attempts++;s=create(Math.random()*4294967296,attempts>=2);displayLane=1;}
  running=true;el("[data-message]").style.display="none";el("[data-start]").textContent="항해 중";el("[data-start]").disabled=true;last=performance.now();raf=requestAnimationFrame(tick);
 }
 function move(d){if(running&&valid())steer(s,d);}
 function key(e){if(!valid())return;if(["ArrowLeft","ArrowRight","a","A","d","D","Escape"].includes(e.key)){e.preventDefault();if(e.key==="Escape")cleanup();else if(!e.repeat)move(["ArrowLeft","a","A"].includes(e.key)?-1:1);}}
 el("[data-left]").onclick=()=>move(-1);el("[data-right]").onclick=()=>move(1);el("[data-start]").onclick=start;el("[data-close]").onclick=cleanup;
 canvas.addEventListener("pointerdown",e=>{if(running){startX=e.clientX;canvas.setPointerCapture?.(e.pointerId);}});
 canvas.addEventListener("pointerup",e=>{if(startX===null)return;const delta=e.clientX-startX;startX=null;if(Math.abs(delta)>18)move(Math.sign(delta));else{const r=canvas.getBoundingClientRect();move(e.clientX<r.left+r.width/2?-1:1);}});
 canvas.addEventListener("pointercancel",()=>{startX=null;});
 document.addEventListener("keydown",key);paint();el("[data-start]").focus();return true;
}
root.DeadEndRace={...model,open};
})(typeof globalThis!=="undefined"?globalThis:this);
