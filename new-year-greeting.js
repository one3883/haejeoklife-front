/* 2027년 1월 1일(한국 시간) 하루만 첫 화면에 보이는 새해 인사와 불꽃놀이. 게임 진행·저장과는 상관없다. */
(()=>{"use strict";
const START=Date.UTC(2026,11,31,15),END=Date.UTC(2027,0,1,15); // 한국 시간은 UTC+9
const today=(t=Date.now())=>t>=START&&t<END;
const setup=document.getElementById("setup");if(!setup)return;
let box=null,cv,cx,W=0,H=0,sparks=[],rockets=[],next=0,last=0,raf=0,seed=20270101;
const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647; // 게임의 난수를 건드리지 않는다
const HUES=[42,8,190,320,95,265],still=matchMedia("(prefers-reduced-motion: reduce)");
function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!r.width)return;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);if(still.matches)picture();}
function burst(x,y,hue){const n=30,v=38+rnd()*26;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,s=v*(i%2?1:.6);sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,hue,life:1.25});}}
function dots(){for(const s of sparks){cx.fillStyle=`hsla(${s.hue},95%,${60+s.life*20}%,${Math.min(1,s.life)})`;cx.beginPath();cx.arc(s.x,s.y,1.6,0,7);cx.fill();}}
function picture(){cx.clearRect(0,0,W,H);sparks=[];[[.12,.4],[.87,.35],[.72,.75]].forEach(([x,y],i)=>burst(W*x,H*y,HUES[i]));for(const s of sparks){s.x+=s.vx*.45;s.y+=s.vy*.45;s.life=.8;}dots();sparks=[];}
function frame(t){raf=0;if(!running())return;const dt=Math.min(.05,(t-last)/1000||0);last=t;
 // 글자를 가리지 않게 주로 양옆에서 터진다
 if(t>next){const side=rnd()<.5?.02+rnd()*.13:.85+rnd()*.13;rockets.push({x:W*side,y:H,to:H*(.2+rnd()*.35),hue:HUES[Math.floor(rnd()*HUES.length)]});next=t+350+rnd()*550;}
 cx.clearRect(0,0,W,H);
 rockets=rockets.filter(r=>{r.y-=H*1.3*dt;if(r.y<=r.to){burst(r.x,r.to,r.hue);return false;}cx.fillStyle="#ffe9a8";cx.fillRect(r.x-1,r.y,2,7);return true;});
 for(const s of sparks){s.vx*=1-1.3*dt;s.vy=s.vy*(1-1.3*dt)+30*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt*.75;}
 sparks=sparks.filter(s=>s.life>0);dots();raf=requestAnimationFrame(frame);}
const running=()=>!!box&&!still.matches&&!document.hidden&&box.offsetParent!==null;
function show(){
 const css=document.createElement("style");css.id="nyGreetingCss";css.textContent=`#nyGreeting{position:relative;overflow:hidden;margin-bottom:16px;padding:26px 16px;border-radius:12px;text-align:center;color:#fff;background:linear-gradient(#0b1836,#1d2c5e 70%,#4a3560)}#nyGreeting canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#nyGreeting strong,#nyGreeting span{position:relative;display:block;text-shadow:0 1px 6px #0b1836,0 0 2px #0b1836}#nyGreeting strong{font-size:22px;line-height:1.35;color:#ffe08a;word-break:keep-all}#nyGreeting span{margin-top:6px;font-size:14px;color:#eef3ff;word-break:keep-all}`;
 document.head.append(css);
 box=document.createElement("div");box.id="nyGreeting";cv=document.createElement("canvas");cv.setAttribute("aria-hidden","true");cx=cv.getContext("2d");
 const h=document.createElement("strong"),m=document.createElement("span");h.textContent="새해 복 많이 받으세요!";m.textContent="2027년에도 즐거운 항해 되세요.";
 box.append(cv,h,m);setup.prepend(box);size();
}
// 날짜가 바뀌면 화면을 열어 둔 채로도 나타나고 사라진다. 플레이 중이거나 다른 창을 보면 그림을 멈춘다
function check(){
 if(today()){if(!box)show();if(box.offsetParent!==null&&cv.clientWidth!==W)size();if(!raf&&running()){last=0;raf=requestAnimationFrame(frame);}}
 else if(box){box.remove();document.getElementById("nyGreetingCss")?.remove();box=null;}
}
check();setInterval(check,1000);addEventListener("resize",()=>{if(box)size();});document.addEventListener("visibilitychange",check);still.addEventListener?.("change",()=>{if(box)size();check();});
})();
