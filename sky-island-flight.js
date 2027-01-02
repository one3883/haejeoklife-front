/* Floating-island exploration. Original side-scrolling tap-to-rise flight and scenery. */
(function(root){
"use strict";
const W=480,H=300,X=96,R=11,GOAL=10,ROCK=58,SPACING=164;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function create(seed=Date.now(),mastery=40){
 let r=seed>>>0;const rnd=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296;};
 const m=clamp(Number(mastery)||0,0,40),gap=128+m*.75;
 const gates=[];let center=H/2;
 for(let i=0;i<GOAL;i++){
  center=clamp(center+(rnd()*2-1)*48,gap/2+30,H-gap/2-30);
  gates.push({x:W+40+i*SPACING,center,gap,passed:false});
 }
 const birds=[];
 for(let i=1;i<GOAL-1;i+=2){
  const g=gates[i],next=gates[i+1],side=rnd()<.5?-1:1;
  birds.push({x:g.x+ROCK+48,y:clamp(next.center+side*(gap/2+8),24,H-24),phase:rnd()*Math.PI*2});
 }
 return {status:"ready",cause:"",y:H/2,vy:0,t:0,distance:0,passed:0,flapAt:-1,mastery:m,gates,birds};
}
function flap(g){
 if(g.status==="ready"){g.status="play";g.vy=-165;g.flapAt=g.t;return true;}
 if(g.status!=="play"||g.t-g.flapAt<.105)return false;
 g.vy=-168;g.flapAt=g.t;return true;
}
function birdY(g,b){return b.y+Math.sin(g.t*3+b.phase)*9;}
function hit(g,cause){g.status="lost";g.cause=cause;}
function step(g,dt){
 if(g.status!=="play")return g;
 dt=clamp(Number(dt)||0,0,.05);if(!dt)return g;
 // Small substeps make the collision checks independent of render rate.
 const steps=Math.max(1,Math.ceil(dt*120)),d=dt/steps;
 for(let j=0;j<steps&&g.status==="play";j++){
  g.t+=d;g.vy=Math.min(260,g.vy+500*d);g.y+=g.vy*d;
  g.distance+=(119+Math.min(23,g.passed*2.5))*d;
  if(g.y-R<10||g.y+R>H-10){hit(g,"비행 고도 이탈");break;}
  for(const a of g.gates){
   const x=a.x-g.distance,top=a.center-a.gap/2,bottom=a.center+a.gap/2;
   // The rock faces are bounded by the rendered ledges. A small margin makes
   // the SD sprite's hair, cape and hands harmless on near misses.
   if(X+R>x+3&&X-R<x+ROCK-3){
    const right=X+R-x,left=X-R-x;
    const inset=right<16?(16-right)*1.1:left>43?(left-43)*1.4:0;
    if(g.y-R<top-inset||g.y+R>bottom+inset){hit(g,"절벽에 부딪힘");break;}
   }
  }
  if(g.status!=="play")break;
  for(const b of g.birds){
   const dx=b.x-g.distance-X,dy=birdY(g,b)-g.y;
   if(dx*dx+dy*dy<(R+9)**2){hit(g,"새와 부딪힘");break;}
  }
  if(g.status!=="play")break;
  for(const a of g.gates)if(!a.passed&&a.x+ROCK-g.distance<X-R){a.passed=true;g.passed++;}
  if(g.passed===GOAL){g.status="won";g.cause="공중 항로 탐험 성공";}
 }
 return g;
}
function mount(parent,{seed,mastery,sprite,onFinish}){
 if(!parent||typeof onFinish!=="function")return false;
 const g=create(seed,mastery),doc=parent.ownerDocument||document;
 const el=(tag,text,css)=>{const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;if(css)e.style.cssText=css;parent.appendChild(e);return e;};
 const hud=el("div","", "display:flex;justify-content:space-between;font-weight:bold;margin:6px 0;color:var(--ink)");
 hud.setAttribute("aria-live","polite");
 const canvas=el("canvas",undefined,"display:block;width:100%;height:auto;max-height:50vh;object-fit:contain;border:1px solid #9bb7c0;border-radius:12px;background:#86b8cf;touch-action:none;cursor:pointer");
 canvas.width=W;canvas.height=H;canvas.setAttribute("aria-label","하늘섬 비행. 화면을 누르거나 스페이스 키로 상승");
 const ctx=canvas.getContext("2d");if(!ctx){canvas.remove();hud.remove();return false;}
 const rise=el("button","비행 시작 / 상승","display:block;width:100%;min-height:49px;margin:8px 0;touch-action:manipulation");rise.type="button";rise.className="choice";
 el("p","화면 터치 또는 Space / ↑ 키를 누를 때마다 상승합니다. 터치하지 않으면 내려갑니다. 산과 새, 위아래 경계를 피해 10개 협곡을 통과하세요.","font-size:12px;line-height:1.5");
 const quit=el("button","탐험 중단","width:100%;margin:4px 0");quit.type="button";quit.className="btn secondary";
 let last=null,raf=0,done=false,lastHud="",pointerTime=0;
 const poly=(pts,fill,stroke)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}};
 function cloud(x,y,s,alpha){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha=alpha;ctx.fillStyle="#f5f6eb";ctx.beginPath();ctx.ellipse(0,0,27,8,0,0,Math.PI*2);ctx.ellipse(-10,-7,13,12,0,0,Math.PI*2);ctx.ellipse(9,-8,17,13,0,0,Math.PI*2);ctx.fill();ctx.restore();}
 function rock(x,y,top){
  const sign=top?-1:1,end=top?0:H,c="#37495b";
  // Tall angular cliffs and suspended rocky masses, not pipes.
  poly([[x,end],[x,y+sign*18],[x+8,y+sign*5],[x+16,y],[x+43,y],[x+50,y+sign*7],[x+ROCK,y+sign*25],[x+ROCK,end]],"#506c76",c);
  poly([[x+28,end],[x+16,y],[x+43,y],[x+50,y+sign*7],[x+ROCK,y+sign*25],[x+ROCK,end]],"#344b5b");
  poly([[x+8,y+sign*5],[x+16,y],[x+43,y],[x+50,y+sign*7],[x+46,y+sign*17],[x+25,y+sign*9],[x+13,y+sign*15]],top?"#b7cbd3":"#a4c38a");
  for(let k=0;k<3;k++){let yy=y+sign*(24+k*31);if(yy>8&&yy<H-8)poly([[x+8,yy],[x+22,yy+sign*8],[x+25,yy+sign*22]],"#627e85");}
 }
 function bird(b){
  const x=b.x-g.distance,y=birdY(g,b),wing=Math.sin(g.t*13+b.phase)*5;
  ctx.fillStyle="#f8ead3";ctx.beginPath();ctx.ellipse(x,y,10,5,0,0,Math.PI*2);ctx.fill();
  poly([[x-1,y-2],[x-12,y-9-wing],[x-15,y-5],[x-6,y+3],[x+5,y+1]],"#d39d62","#76594c");
  poly([[x-9,y-2],[x-15,y],[x-9,y+2]],"#d38c55");ctx.fillStyle="#354453";ctx.fillRect(x-7,y-2,2,2);
 }
 function draw(){
  ctx.imageSmoothingEnabled=false;
  const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,"#315d87");grad.addColorStop(.55,"#85bbd0");grad.addColorStop(1,"#f4ddaf");ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#fae2a3";ctx.beginPath();ctx.arc(386,61,29,0,Math.PI*2);ctx.fill();
  for(let i=0;i<7;i++){const x=((i*113+40-g.distance*.19)%700+700)%700-90;cloud(x,38+(i%3)*63,.8+(i%2)*.4,.33);}
  for(let i=0;i<4;i++){const x=((i*180+90-g.distance*.32)%720+720)%720-110,y=198+(i%2)*25;
   poly([[x-45,y],[x-12,y-12],[x+38,y-6],[x+63,y],[x+9,y+41]],"#6c829180");
   poly([[x-45,y],[x-12,y-12],[x+38,y-6],[x+63,y],[x+8,y+7]],"#a1bba280");
  }
  ctx.fillStyle="#eef0db6b";ctx.fillRect(0,0,W,10);ctx.fillRect(0,H-10,W,10);
  for(const a of g.gates){const x=a.x-g.distance;if(x<-ROCK||x>W+1)continue;rock(x,a.center-a.gap/2,true);rock(x,a.center+a.gap/2,false);}
  for(const b of g.birds){const x=b.x-g.distance;if(x>-20&&x<W+20)bird(b);}
  ctx.save();ctx.translate(X,g.y);ctx.rotate(clamp(g.vy/620,-.35,.45));
  ctx.strokeStyle="#e5fff0";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,13,15,5,0,0,Math.PI*2);ctx.stroke();
  if(sprite&&sprite.width&&sprite.height){const height=43,width=height*sprite.width/sprite.height;ctx.drawImage(sprite,-width/2,-height/2,width,height);}
  else{ctx.fillStyle="#f2bb95";ctx.fillRect(-6,-14,12,12);ctx.fillStyle="#34495c";ctx.fillRect(-7,-16,14,5);ctx.fillStyle="#bd7958";ctx.fillRect(-8,-2,16,16);ctx.fillStyle="#e9ede4";ctx.fillRect(-5,13,4,7);ctx.fillRect(1,13,4,7);}
  ctx.restore();
  if(g.status==="ready"){ctx.fillStyle="#16344bc9";ctx.fillRect(124,111,232,75);ctx.textAlign="center";ctx.fillStyle="#fff7e8";ctx.font="bold 17px sans-serif";ctx.fillText("하늘섬 비행 탐험",240,139);ctx.font="13px sans-serif";ctx.fillText("터치하여 비행 시작",240,162);ctx.textAlign="start";}
  const status="협곡 "+g.passed+"/"+GOAL+" · "+(g.status==="ready"?"비행 준비":g.status==="play"?"공중 항로 탐험 중":g.cause);if(lastHud!==status){lastHud=status;hud.textContent=status;}
 }
 function finish(won){
  if(done)return;done=true;root.cancelAnimationFrame(raf);doc.removeEventListener("keydown",key,true);
  doc.removeEventListener("visibilitychange",visibility);canvas.removeEventListener("pointerdown",tap);
  rise.onclick=null;quit.onclick=null;
  onFinish({won,passed:g.passed,cause:g.cause||"탐험 중단"});
 }
 function action(){if(done)return;if(flap(g)){rise.textContent="상승";draw();}}
 function tap(e){if(e.isPrimary===false)return;e.preventDefault();pointerTime=Date.now();action();}
 function key(e){if(e.key===" "||e.key==="ArrowUp"||e.key==="w"||e.key==="W"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)action();}}
 function visibility(){last=null;}
 function tick(ts){
  if(done)return;
  const wait=doc.hidden||!!root.GameDialog?.isOpen();
  if(!wait&&last!==null)step(g,(ts-last)/1000);
  last=wait?null:ts;draw();
  if(g.status==="won"||g.status==="lost"){finish(g.status==="won");return;}
  raf=root.requestAnimationFrame(tick);
 }
 canvas.addEventListener("pointerdown",tap);rise.onclick=()=>{if(Date.now()-pointerTime>100)action();};
 doc.addEventListener("keydown",key,true);doc.addEventListener("visibilitychange",visibility);
 quit.onclick=()=>{
  const text="탐험을 중단할까요? 올해의 비행 기회는 사용됩니다.",yes=()=>finish(false);
  if(root.GameDialog)root.GameDialog.ask(text,yes,"중단한다");else if(root.confirm(text))yes();
 };
 draw();raf=root.requestAnimationFrame(tick);rise.focus();
 return true;
}
root.SkyIslandFlight={W,H,X,R,GOAL,ROCK,create,step,flap,birdY,mount};
if(typeof module!=="undefined"&&module.exports)module.exports=root.SkyIslandFlight;
})(typeof window!=="undefined"?window:globalThis);
