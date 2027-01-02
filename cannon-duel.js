/* 파도 위 포격전 미니게임(일반 모드 전용). 배와 배가 번갈아 각도와 힘을 정해 대포를 쏜다.
 * - 바닥은 높낮이가 있는 파도다. 조준하는 동안 멈춰 있고 한 발 쏠 때마다 흘러간다. 파도에 따라 배의 높이와 기울기(=포의 각도)가 달라진다.
 * - 바다 여섯 곳(SEAS)마다 파도·바람·장애물이 다르다: 안개(웨스트), 빙산(노스), 산호 바위와 무역풍(사우스), 뒤집히는 바람(그랜드 라인), 벼락(신세계).
 * - 계산(create/move/fire/endTurn/foeTurn/result)은 화면 없이 돌아가서 node 테스트로 검사한다. 난수는 s.seed만 쓴다.
 * 언제 나오는지와 보상은 sea-duel.js가 맡는다. */
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.CannonDuel=api;})(globalThis,function(){
"use strict";
const W=760,H=560,LEVEL=130,G=300,VMAX=560,DT=1/60,ROUNDS=8,DIRECT=34;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
/* amp: 큰 파도·잔파도 높이, wind: 바람 세기 한도, skill: 상대 솜씨, hull: 상대 내구도 */
const SEAS={
 "이스트 블루":{amp:[11,4],wind:18,skill:.2,hull:80,sky:["#8fd3f4","#e6f7ff"],sea:"#2f8fc4",
  desc:"네 바다 가운데 가장 평화로운 바다입니다. 이름난 강자는 드물지만, 해적왕 골드 로저가 태어나고 처형된 곳도 이 바다입니다.",
  trait:"파도가 낮고 바람이 약합니다. 포격을 익히기 좋은 바다입니다."},
 "웨스트 블루":{amp:[17,4],wind:24,skill:.3,hull:85,fog:true,sky:["#9aa8b5","#d9dee2"],sea:"#476f86",
  desc:"다섯 마피아 패밀리가 항구마다 세력을 뻗친 바다입니다. 한때 고고학의 섬 오하라가 있던 곳이기도 합니다.",
  trait:"짙은 안개 때문에 조준선이 짧고, 다음 파도가 어떻게 바뀔지 보이지 않습니다."},
 "노스 블루":{amp:[19,6],wind:28,skill:.35,hull:90,rocks:[{x:380,w:86,h:120,hp:2,ice:true}],sky:["#7f97b8","#dfe9f5"],sea:"#2c6288",
  desc:"추위가 매섭고 전쟁이 잦은 바다입니다. 전쟁을 업으로 삼는 제르마 왕국의 함대도 이 바다를 떠돕니다.",
  trait:"한가운데 떠 있는 빙산이 포탄을 막습니다. 넘겨 쏘거나, 두 번 맞혀 부술 수 있습니다."},
 "사우스 블루":{amp:[15,5],wind:62,steady:true,skill:.35,hull:90,rocks:[{x:325,w:54,h:62,hp:3},{x:440,w:60,h:78,hp:3}],sky:["#5cc8e8","#fff1cf"],sea:"#1fa7a8",
  desc:"따뜻하고 물산이 풍부해 무역선이 끊이지 않는 바다입니다. 불주먹 에이스가 태어난 바테리라 섬도 이곳에 있습니다.",
  trait:"강한 무역풍이 한쪽으로 계속 붑니다. 낮게 쏜 포탄은 산호 바위에 걸립니다."},
 "그랜드 라인 전반부":{amp:[27,8],wind:78,skill:.5,hull:100,sky:["#6a7fd0","#f7cfa8"],sea:"#2a5fae",
  desc:"섬마다 계절이 다르고 나침반도 듣지 않는 항로입니다. 로그 포스 없이는 다음 섬조차 찾을 수 없어, 많은 해적이 여기서 꿈을 접습니다.",
  trait:"한 발 쏠 때마다 바람의 방향과 세기가 완전히 바뀝니다."},
 "신세계":{amp:[36,9],wind:52,skill:.62,hull:110,storm:true,sky:["#2b2347","#7a4b5e"],sea:"#28406f",
  desc:"사황이 영역을 나누어 다스리는 그랜드 라인의 후반부입니다. 하늘과 바다의 상식이 통하지 않고, 살아남은 자만이 라프텔을 바라봅니다.",
  trait:"집채만 한 파도가 치고, 노랗게 표시된 자리에 벼락이 떨어집니다. 표시 밖으로 배를 옮기세요."},
};
const SHELLS={
 normal:{name:"일반탄",ammo:Infinity,dmg:DIRECT,help:"무난한 포탄"},
 water:{name:"물기둥탄",ammo:2,dmg:16,bump:58,help:"피해는 작지만 파도를 크게 일으킴"},
 pierce:{name:"관통탄",ammo:1,dmg:30,pierce:true,help:"파도와 바위를 한 번 뚫음"},
};
/* 배 개조(조선소 사건, 배마다 하나): 포격전에서만 차이가 난다 */
const REFITS={
 fire:{name:"화력형",pierce:2,pierceDmg:55,help:"관통탄이 2발 늘고 위력이 커집니다."},
 armor:{name:"장갑형",hull:35,help:"내구도가 35 늘어 한 발을 더 버팁니다."},
 speed:{name:"기동형",fuel:60,help:"이동력이 60 늘어 상대의 조준을 크게 흩뜨립니다."},
};
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}

/* ── 바다 ── */
function height(s,x,t=s.t){
 const [a,b]=s.sea.amp,q=s.phase;
 let y=a*Math.sin(x/62+q[0]+t*1.35)+a*.35*Math.sin(x/117+q[1]-t*.8)+b*Math.sin(x/23+q[2]+t*2.3);
 for(const u of s.bumps){const age=t-u.t;if(age<0||age>=2)continue;const d=(x-u.x)/46;y+=u.h*(1-age/2)*Math.exp(-d*d);}
 return y;
}
const slope=(s,x,t=s.t)=>Math.atan2(height(s,x+26,t)-height(s,x-26,t),52);
/* 배의 기울기만큼 포도 함께 기운다(내 배는 오른쪽, 상대는 왼쪽을 본다) */
const tilt=(s,side)=>slope(s,s.ships[side].x)*s.ships[side].dir;
function newWind(s){
 const m=s.sea.wind;
 if(s.sea.steady)return Math.round(s.windDir*m*(.7+.3*rng(s)));
 return Math.round((rng(s)*2-1)*m);
}
const inBolt=(s,x)=>s.bolt!=null&&Math.abs(x-s.bolt)<48;
function newBolt(s){if(!s.sea.storm)return null;return Math.round(s.ships[rng(s)<.6?0:1].x+(rng(s)*2-1)*42);}
function create(opts={},seed=1){
 const name=SEAS[opts.sea]?opts.sea:"이스트 블루",sea=SEAS[name],nav=clamp(Number(opts.nav)||0,0,100),refit=Object.hasOwn(REFITS,opts.refit||"")?opts.refit:null,R=REFITS[refit]||{};
 const s={name,refit,sea,seed:seed>>>0,t:0,round:1,turn:0,done:false,won:false,nav,bumps:[],log:"",last:null,
  rocks:(sea.rocks||[]).map(r=>({...r})),fuelMax:Math.round(40+nav*.6)+(R.fuel||0),foeKnown:0,moved:0,aim:0,calm:false,
  aids:{scope:!!opts.gunner,calm:!!opts.navigator},ammo:Object.fromEntries(Object.entries(SHELLS).map(([k,v])=>[k,v.ammo+(k==="pierce"&&R.pierce||0)]))};
 for(let i=0;i<4;i++)rng(s);
 s.phase=[rng(s)*6.28,rng(s)*6.28,rng(s)*6.28];s.windDir=rng(s)<.5?-1:1;
 const hull=clamp(Math.round(Number(opts.hull)||100),40,120)+(R.hull||0);
 s.ships=[{x:110,dir:1,hp:hull,max:hull,shots:0},{x:650,dir:-1,hp:sea.hull,max:sea.hull,shots:0}];
 s.fuel=s.fuelMax;s.wind=newWind(s);s.bolt=newBolt(s);
 return s;
}
const RANGE=[[40,270],[490,720]];
function move(s,dx){
 if(s.done||s.turn!==0)return false;
 const b=s.ships[0],nx=clamp(b.x+dx,...RANGE[0]),d=Math.abs(nx-b.x);
 if(!d||d>s.fuel)return false;
 b.x=nx;s.fuel-=d;s.moved+=d;return true;
}
function useAid(s,k){
 if(s.done||s.turn!==0||!s.aids[k])return false;
 s.aids[k]=false;if(k==="calm")s.wind=0;else s.scope=true;return true;
}

/* ── 포탄 ── 쏘기 전에 궤적만 계산한다. steps를 주면 그만큼만(조준선). */
function trace(s,side,angle,power,shell="normal",steps=900){
 const b=s.ships[side],f=s.ships[1-side],a=angle*Math.PI/180+tilt(s,side),v=VMAX*clamp(power,0,100)/100;
 let x=b.x+b.dir*(20+Math.cos(a)*20),y=height(s,b.x)+26+Math.sin(a)*20,vx=Math.cos(a)*v*b.dir,vy=Math.sin(a)*v;
 const path=[[x,y]],fy=height(s,f.x)+20,out=(kind,extra)=>({path,kind,x,y,...extra});
 let pierce=!!SHELLS[shell].pierce,inside=0;
 for(let i=0;i<steps;i++){
  vx+=s.wind*DT;vy-=G*DT;x+=vx*DT;y+=vy*DT;path.push([x,y]);
  const ex=(x-f.x)/42,ey=(y-fy)/28;
  if(ex*ex+ey*ey<1)return out("hit");
  if(x<-60||x>W+60)return out("out");
  const rock=s.rocks.find(r=>r.hp>0&&y<r.h&&Math.abs(x-r.x)<r.w/2*(1-Math.max(0,y)/r.h*.7)),wet=y<height(s,x);
  if(rock||wet){
   if(pierce&&inside<150&&y>-90){inside+=Math.hypot(vx,vy)*DT;continue;}
   return out(rock?"rock":"water",{rock});
  }
  if(inside)pierce=false;
 }
 return out("fly");
}
function fire(s,side,angle,power,shell="normal"){
 if(s.done||s.turn!==side||s.fired)return null;
 const kind=SHELLS[shell],b=s.ships[side],f=s.ships[1-side];
 if(!kind||side===0&&!(s.ammo[shell]>0))return null;
 const r=trace(s,side,angle,power,shell),full=side===0&&shell==="pierce"&&REFITS[s.refit]?.pierceDmg||kind.dmg;let dmg=0;
 if(side===0)s.ammo[shell]--;
 b.shots++;
 if(r.kind==="hit")dmg=full;
 else if(r.kind==="water"){const d=Math.abs(r.x-f.x);if(d<78)dmg=Math.round(full*.45*(1-d/78));}
 if(r.rock){r.rock.hp--;r.broke=r.rock.hp<=0;}
 f.hp=Math.max(0,f.hp-dmg);
 // 물에 떨어진 포탄은 그 자리의 파도를 솟게 한다
 if(kind.bump||r.kind==="water")s.bumps.push({x:r.x,h:kind.bump||24,t:s.t+.5});
 s.fired=true;s.scope=false;
 return s.last={...r,side,dmg,shell,angle,power};
}
/* 한 발이 끝난 뒤: 파도와 바람이 바뀌고 차례가 넘어간다. 두 배가 모두 쏘면 한 턴. */
function endTurn(s){
 if(s.done||!s.fired)return s;
 s.fired=false;s.t++;s.bumps=s.bumps.filter(u=>s.t-u.t<2);s.struck=null;
 if(s.turn===1){
  if(s.bolt!=null){
   s.struck={x:s.bolt,hit:s.ships.map(b=>inBolt(s,b.x))};
   s.ships.forEach((b,i)=>{if(s.struck.hit[i])b.hp=Math.max(0,b.hp-14);});
  }
  s.round++;
 }
 s.turn=1-s.turn;s.wind=newWind(s);
 if(s.turn===0){s.fuel=s.fuelMax;s.bolt=newBolt(s);}
 const [me,foe]=s.ships;
 if(me.hp<=0||foe.hp<=0||s.round>ROUNDS){s.done=true;s.won=foe.hp<=0?me.hp>0:me.hp<=0?false:me.hp/me.max>foe.hp/foe.max;}
 return s;
}
/* 상대: 실제 궤적으로 답을 찾은 뒤 일부러 오차를 섞는다. 쏠수록 정확해지고(foeKnown), 내 배가 멀리 옮기면 거리를 다시 재느라 부정확해진다. */
function solve(s,side,angles=[38,45,52,60,68]){
 let best=null;const f=s.ships[1-side];
 for(const a of angles)for(let q=34;q<=100;q+=2){
  const r=trace(s,side,a,q),d=r.kind==="hit"?Math.hypot(r.x-f.x,0)*.1:r.kind==="rock"?400:Math.abs(r.x-f.x)+20;
  if(!best||d<best.d)best={a,q,d};
 }
 return best;
}
const noise=s=>rng(s)+rng(s)+rng(s)-1.5;
function foeTurn(s){
 if(s.done||s.turn!==1)return null;
 const b=s.ships[1],k=s.sea.skill;
 if(inBolt(s,b.x)&&rng(s)<.35+k*.6)b.x=clamp(b.x+(b.x>=s.bolt?60:-60),...RANGE[1]);
 else if(rng(s)<.4)b.x=clamp(b.x+Math.round((rng(s)*2-1)*45),...RANGE[1]);
 // 짧은 이동(50까지)은 상대가 따라잡는다
 const far=Math.max(0,s.moved-50);s.dodged=far>=20;s.foeKnown=Math.max(-3,s.foeKnown-far/32);s.moved=0;
 const z=solve(s,1),err=(4+(1-k)*13)*Math.pow(.86,s.foeKnown++);
 return fire(s,1,z.a+noise(s)*3,clamp(z.q+noise(s)*Math.max(err,3+(1-k)*4),20,100));
}
function forfeit(s){if(!s.done){s.done=true;s.won=false;s.quit=true;}return s;}
const result=s=>({won:!!s.won,quit:!!s.quit,rounds:Math.min(s.round,ROUNDS),hull:Math.round(s.ships[0].hp/s.ships[0].max*100),sea:s.name});
const validResult=r=>!!r&&typeof r.won==="boolean"&&!!SEAS[r.sea]&&Number.isFinite(r.hull)&&r.hull>=0&&r.hull<=100&&!(r.won&&(r.quit||r.hull<=0));

/* ── 화면 ── */
function drawShip(c,s,side,x,y,rot,look,refit){
 const dir=s.ships[side].dir,U=4,R=(col,a,b,w,h)=>{c.fillStyle=col;c.fillRect(a*U,-(b+h)*U,w*U,h*U);};
 c.save();c.translate(x,y);c.rotate(-rot);c.scale(dir,1);
 R("#4a2d1b",-9,-1,18,2);R("#7a4a28",-11,1,22,2);R("#9b6336",-12,3,24,1);R(look.trim,-11,4,22,1);R("#7a4a28",-12,5,5,2);
 for(const i of [-5,0,5])R("#1c1c22",i,2,1,1);
 if(refit==="armor"){R("#8b98a6",-12,1,23,2);for(let i=-11;i<11;i+=3)R("#4d5966",i,2,1,1);}
 if(refit==="fire")for(const i of [-8,-3,2,7]){R("#1c1c22",i,2,2,2);R("#d9ad59",i,4,2,.5);}
 if(refit==="speed"){R(look.sail,8,6,5,2);R(look.sail,9,8,3,2);R(look.sail,10,10,1,2);R("#58d0c8",-11,1,22,.6);}
 R("#5a3a22",-4,5,1,15);R("#5a3a22",4,5,1,12);
 R(look.sail,-8,9,8,8);R(look.shade,-8,9,8,1);R(look.sail,1,8,7,6);R(look.shade,1,8,7,1);
 if(look.skull){R("#222",-6,12,4,3);R(look.sail,-5,13,1,1);R(look.sail,-3,13,1,1);R("#222",-5,11,2,1);}
 else{R("#2b63a8",-7,13,6,1);R("#2b63a8",-5,11,2,4);}
 R(look.flag,-4,20,5,2);
 c.restore();
}
const LOOK={
 pirate:{sail:"#f2ead8",shade:"#cfc3a8",flag:"#1d1d22",trim:"#b63a3a",skull:true},
 navy:{sail:"#ffffff",shade:"#cddae8",flag:"#2b63a8",trim:"#2b63a8"},
 plain:{sail:"#e3d1a4",shade:"#bda878",flag:"#4f8a5b",trim:"#4f8a5b"},
 enemy:{sail:"#4b4452",shade:"#332d3a",flag:"#8f1f2c",trim:"#8f1f2c",skull:true},
};
function open({sea,foe,ship,nav,hull,refit,gunner,navigator:helm,look,foeLook,active,onFinish}){
 if(typeof document==="undefined"||!SEAS[sea]||!active?.()||document.getElementById("cannonDuelOverlay"))return false;
 const canvas=document.createElement("canvas"),c=canvas.getContext?.("2d");if(!c)return false;
 const s=create({sea,nav,hull,refit,gunner,navigator:helm},Math.random()*4294967296),M=s.sea;
 const el=(parent,tag,text,css)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(css)x.style.cssText=css;parent.append(x);return x;};
 const btn=(parent,text,fn,css="")=>{const b=el(parent,"button",text,"min-height:44px;padding:6px 12px;border-radius:10px;border:1px solid #728098;background:#24324a;color:#f4f4f4;font-size:15px;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;"+css);b.type="button";if(fn)b.onclick=fn;return b;};
 const ov=document.createElement("div");ov.id="cannonDuelOverlay";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label",sea+" 포격전");
 ov.style.cssText="position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.86);display:grid;grid-template-columns:minmax(0,1fr);place-items:center;padding:8px;overflow:auto";
 const panel=el(ov,"div",null,"width:min(100%,680px);min-width:0;background:#17202d;color:#f4f4f4;border:1px solid #728098;border-radius:14px;padding:12px;box-sizing:border-box;text-align:center");
 el(panel,"h3","포격전 — "+sea,"margin:0 0 6px;color:inherit");
 const hud=el(panel,"div",null,"display:flex;gap:8px;align-items:center;font-size:13px;margin-bottom:6px");
 const gauge=(name,color)=>{const w=el(hud,"div",null,"flex:1;min-width:0"),row=el(w,"div",null,"display:flex;gap:5px;justify-content:center"),label=el(row,"span",name,"min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"),t=el(row,"b",""),k=el(w,"div",null,"height:9px;border-radius:5px;background:#ffffff22;overflow:hidden");return {t,f:el(k,"div",null,"height:100%;background:"+color)};};
 const gm=gauge(ship||"내 배","#3fd17a"),mid=el(hud,"b","","min-width:74px;font-size:13px"),gf=gauge(foe||"상대 배","#ff5a5a");
 canvas.width=W*2;canvas.height=H*2;canvas.style.cssText="display:block;width:100%;border-radius:10px;background:#0b1626";
 canvas.setAttribute("role","img");canvas.setAttribute("aria-label","파도 위에서 마주 선 두 배");panel.append(canvas);
 const msg=el(panel,"p","","margin:8px 0;min-height:42px;font-size:14px;line-height:1.5");msg.setAttribute("aria-live","polite");
 const controls=el(panel,"div");const foot=el(panel,"div",null,"margin-top:6px");
 let view={t:0,hp:s.ships.map(b=>b.hp),xs:s.ships.map(b=>b.x)},anim=null,raf=0,closed=false,phase="intro",angle=48,shell="normal",charge=null,power=0,lastPower=null,flash=0,note="";
 const quit=btn(foot,"물러난다",()=>{
  if(closed||phase==="done")return;charge=null;
  GameDialog.ask("물러나면 이 포격전은 패배합니다. 물러날까요?",()=>{if(closed||phase==="done")return;charge=null;anim=null;forfeit(s);finish();},"물러난다");
 },"background:transparent;font-size:13px;min-height:36px");
 const Y=y=>H-LEVEL-y,wt=()=>view.t;
 // 화면이 낮으면 그림을 줄이는 대신 하늘 위쪽(top만큼)을 잘라, 양옆이 비지 않고 배가 크게 보이게 한다
 let top=0,fitKey="";
 function fit(){
  const w=canvas.clientWidth,rest=panel.offsetHeight-canvas.offsetHeight,k=[w,innerHeight,phase].join();
  if(!w||k===fitKey||phase==="fly"||phase==="foe")return;fitKey=k;
  const vh=Math.round(clamp((innerHeight-18-rest)*W/w,310,H));if(canvas.height!==vh*2)canvas.height=vh*2;top=H-vh;
 }
 function paint(now){
  fit();c.setTransform(2,0,0,2,0,-top*2);
  const sky=c.createLinearGradient(0,0,0,H-LEVEL);sky.addColorStop(0,M.sky[0]);sky.addColorStop(1,M.sky[1]);c.fillStyle=sky;c.fillRect(0,0,W,H);
  c.fillStyle="#ffffff55";for(let i=0;i<4;i++){const x=(i*230+40+s.wind*.6)%W,y=top+50+i%2*46;c.fillRect(x,y,88,12);c.fillRect(x+16,y-12,48,12);}
  if(M.rocks?.[0]?.ice){c.fillStyle="#fffc";for(let i=0;i<46;i++)c.fillRect((i*97+now*.02)%W,(i*61+now*.05)%(H-LEVEL),4,4);}
  if(s.bolt!=null&&phase!=="done"){c.fillStyle="#ffe45c33";c.fillRect(s.bolt-48,0,96,H);c.fillStyle="#ffe45c";c.font="bold 34px sans-serif";c.textAlign="center";c.fillText("⚡",s.bolt,top+92);}
  if(flash>0){c.fillStyle="#fff";let x=s.struck?.x??0;for(let y=0;y<H-LEVEL;y+=26){const nx=(s.struck?.x??0)+((y/26)%2?14:-14);c.fillRect(Math.min(x,nx)-3,y,Math.abs(nx-x)+6,28);x=nx;}c.fillStyle="rgba(255,255,255,"+flash*.35+")";c.fillRect(0,0,W,H);}
  for(const r of s.rocks)if(r.hp>0){c.fillStyle=r.ice?"#e8f6ff":"#c9785f";for(let y=-60;y<r.h;y+=8){const w=r.w*(1-Math.max(0,y)/r.h*.7);c.fillRect(r.x-w/2,Y(y+8),w,8.5);}c.fillStyle=r.ice?"#a9d2ec":"#8f4c3e";for(let y=-60;y<r.h;y+=8){const w=r.w*(1-Math.max(0,y)/r.h*.7);c.fillRect(r.x+w*.12,Y(y+8),w*.38,8.5);}}
  s.ships.forEach((b,i)=>{const x=view.xs[i],sink=phase==="done"&&view.hp[i]<=0?34:0;drawShip(c,s,i,x,Y(height(s,x,wt())-sink),slope(s,x,wt())+(sink?.35*b.dir:0),LOOK[i?foeLook||"enemy":look||"pirate"],i?null:s.refit);});
  // 포신과 조준선
  if(phase==="aim"){
   const steps=s.scope?900:Math.round((12+s.nav*.24)*(M.fog?.55:1)),r=trace(s,0,angle,charge?power:lastPower??70,shell,steps),[x0,y0]=r.path[0],bx=s.ships[0].x+20,by=height(s,s.ships[0].x)+26;
   c.strokeStyle="#15151a";c.lineWidth=9;c.beginPath();c.moveTo(bx,Y(by));c.lineTo(x0,Y(y0));c.stroke();
   c.fillStyle="#fff";r.path.forEach(([x,y],i)=>{if(i%5===0&&i)c.fillRect(x-2.5,Y(y)-2.5,5,5);});
   if(!M.fog){c.strokeStyle="#ffffff88";c.lineWidth=2;c.setLineDash([7,8]);c.beginPath();for(let x=0;x<=W;x+=8)c.lineTo(x,Y(height(s,x,s.t+1)));c.stroke();c.setLineDash([]);}
  }
  // 바다: 도트 느낌이 나게 네 칸 단위로 채운다
  for(let x=0;x<W;x+=4){const y=Math.round(height(s,x+2,wt())/4)*4;c.fillStyle=M.sea;c.fillRect(x,Y(y),4.3,H);c.fillStyle="#ffffffb0";c.fillRect(x,Y(y),4.3,4);c.fillStyle="#00000022";c.fillRect(x,Y(y-36),4.3,H);}
  if(anim?.shot){
   const q=anim.shot.path,i=Math.min(q.length-1,Math.floor(anim.k*(q.length-1))),[x,y]=q[i];
   c.fillStyle="#ffffff77";for(let j=Math.max(0,i-26);j<i;j+=4)c.fillRect(q[j][0]-2,Y(q[j][1])-2,4,4);
   if(anim.k<1){c.fillStyle=anim.shot.shell==="pierce"?"#ffd24a":anim.shot.shell==="water"?"#57d0ff":"#15151a";c.fillRect(x-6,Y(y)-6,12,12);if(Y(y)<top){c.fillStyle="#fff";c.font="bold 18px sans-serif";c.textAlign="center";c.fillText("▲",x,top+76);}}
   else if(anim.shot.kind!=="out"){const e=anim.after,hit=anim.shot.kind==="hit",n=hit?14:9;for(let j=0;j<n;j++){const a=j/n*(hit?6.28:3.14),d=e*(hit?52:44);c.fillStyle=hit?["#ff5b2e","#ffd24a","#fff"][j%3]:"#e9fbff";c.fillRect(anim.shot.x+Math.cos(a)*d-5,Y(anim.shot.y+Math.sin(a)*d*(hit?1:1.5))-5,10*(1-e*.6),10*(1-e*.6));}
    if(anim.shot.dmg){c.fillStyle="#fff";c.strokeStyle="#7d1414";c.lineWidth=5;c.font="bold 30px sans-serif";c.textAlign="center";const tx=s.ships[1-anim.shot.side].x,ty=Y(height(s,tx,wt())+105+e*20);c.strokeText("-"+anim.shot.dmg,tx,ty);c.fillText("-"+anim.shot.dmg,tx,ty);}}
  }
  if(M.fog)for(let i=0;i<5;i++){c.fillStyle="rgba(232,238,242,"+(.2+i%2*.09)+")";c.fillRect(((i*190+now*.012)%(W+300))-300,150+i*58,320,34);}
  // 바람
  c.fillStyle="#0009";c.fillRect(W/2-110,top+8,220,46);c.fillStyle="#fff";c.font="bold 30px sans-serif";c.textAlign="center";const w=Math.round(Math.abs(s.wind)/8);c.fillText("바람 "+(w?(s.wind<0?"◀ ":"")+w+(s.wind>0?" ▶":""):"없음"),W/2,top+42);
 }
 function bars(){[gm,gf].forEach((q,i)=>{q.t.textContent=view.hp[i];q.f.style.width=view.hp[i]/s.ships[i].max*100+"%";});mid.textContent=Math.min(s.round,ROUNDS)+" / "+ROUNDS+"턴";}
 const label=k=>SHELLS[k].name+(SHELLS[k].ammo===Infinity?"":" "+s.ammo[k]);
 let ui=null;
 function aimUI(){
  controls.replaceChildren();
  const row=()=>el(controls,"div",null,"display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:7px");
  const a=row();a.setAttribute("role","group");a.setAttribute("aria-label","포탄 고르기");
  for(const k of Object.keys(SHELLS)){const b=btn(a,label(k),()=>{shell=k;aimUI();},shell===k?"background:#3d6fa8;font-weight:700":"");b.disabled=!(s.ammo[k]>0);b.setAttribute("aria-pressed",String(shell===k));if(b.disabled)b.style.opacity=".45";}
  const m=row();const left=btn(m,"◀ 이동",()=>step(-10)),fuel=el(m,"span","","font-size:13px;min-width:92px"),right=btn(m,"이동 ▶",()=>step(10));
  const step=d=>{if(charge)return;if(move(s,d)){view.xs[0]=s.ships[0].x;sync();}};
  if(s.aids.scope||s.aids.calm){const h=row();if(s.aids.scope)btn(h,"저격수의 눈 · 전체 궤적",()=>{if(useAid(s,"scope"))aimUI();},"font-size:12px;padding:6px 8px;background:#5a4a1f");if(s.aids.calm)btn(h,"항해사의 감 · 바람 멎기",()=>{if(useAid(s,"calm"))aimUI();},"font-size:12px;padding:6px 8px;background:#1f5a4a");}
  // 꾹 누르면 계속 움직인다
  for(const [b,d] of [[left,-10],[right,10]]){let t=0;const stop=()=>{clearInterval(t);t=0;};
   b.addEventListener("pointerdown",()=>{stop();const at=performance.now();t=setInterval(()=>{if(closed||phase!=="aim"||!b.isConnected)return stop();if(performance.now()-at>280)step(d);},60);});
   for(const e of ["pointerup","pointercancel","pointerleave"])b.addEventListener(e,stop);b.addEventListener("contextmenu",e=>e.preventDefault());}
  const g=row();const minus=btn(g,"−",()=>turn(-1),"min-width:48px;font-size:20px"),range=el(g,"input",null,"flex:1;min-width:110px;max-width:300px;min-height:36px"),plus=btn(g,"+",()=>turn(1),"min-width:48px;font-size:20px"),deg=el(g,"b","","min-width:48px");
  range.type="range";range.min=5;range.max=85;range.step=1;range.setAttribute("aria-label","포의 각도");range.oninput=()=>{angle=Number(range.value);sync();};
  minus.setAttribute("aria-label","각도 내리기");plus.setAttribute("aria-label","각도 올리기");
  const turn=d=>{angle=clamp(angle+d,5,85);sync();};
  const bar=el(controls,"div",null,"position:relative;height:18px;border-radius:9px;background:#ffffff22;overflow:hidden;margin-bottom:7px"),fill=el(bar,"div",null,"height:100%;width:0;background:linear-gradient(90deg,#ffd24a,#ff5a3a)");
  if(lastPower!=null)el(bar,"div",null,"position:absolute;top:0;bottom:0;width:3px;background:#fff;left:"+lastPower+"%");
  const shot=btn(controls,"꾹 눌러 힘을 모으고, 놓으면 발사",null,"width:100%;min-height:54px;background:#a8433d;font-weight:700;touch-action:none");
  shot.addEventListener("pointerdown",e=>{e.preventDefault();try{shot.setPointerCapture(e.pointerId);}catch{}begin();});
  shot.addEventListener("pointerup",release);shot.addEventListener("pointercancel",()=>{charge=null;power=0;fill.style.width="0";});shot.addEventListener("contextmenu",e=>e.preventDefault());
  function sync(){range.value=angle;deg.textContent=angle+"°";fuel.textContent="이동력 "+s.fuel;left.disabled=s.fuel<10||s.ships[0].x<=RANGE[0][0];right.disabled=s.fuel<10||s.ships[0].x>=RANGE[0][1];for(const b of [left,right])b.style.opacity=b.disabled?".45":"1";}
  ui={step,turn,fill};sync();
 }
 function begin(){if(phase!=="aim"||charge)return;charge={at:performance.now()};power=0;}
 function release(){
  if(!charge||phase!=="aim")return;charge=null;
  if(power<8){power=0;ui.fill.style.width="0";msg.textContent="너무 짧게 눌렀습니다. 막대가 차오를 때까지 꾹 눌러 주세요.";return;}
  const r=fire(s,0,angle,power,shell);if(!r)return;
  lastPower=power;power=0;if(!(s.ammo[shell]>0))shell="normal";play(r);
 }
 function play(shot){phase="fly";msg.textContent=shot.side?"상대가 포를 쏘았습니다.":SHELLS[shot.shell].name+"을 쏘았습니다.";controls.style.visibility="hidden";anim={shot,k:0,after:0,len:Math.max(500,shot.path.length*DT*1000/1.25)};}
 const say=r=>(r.side&&s.dodged&&r.kind!=="hit"?"배를 옮긴 덕에 상대가 거리를 놓쳤습니다. ":"")+(r.kind==="hit"?(r.side?"상대의 포탄이 배를 때렸습니다!":"명중했습니다!"):r.dmg?(r.side?"포탄이 뱃전 가까이에서 터져 배가 상했습니다.":"가까이 떨어져 상대 배가 상했습니다."):r.kind==="rock"?(r.broke?(M.rocks[0].ice?"빙산이 부서져 가라앉습니다.":"산호 바위가 무너져 내립니다."):"포탄이 가운데에서 막혔습니다."):r.kind==="out"?"포탄이 바다 멀리 사라졌습니다.":(r.side?"상대의 포탄이 빗나갔습니다.":Math.abs(r.x)<s.ships[1].x?"포탄이 상대에게 못 미쳤습니다.":"포탄이 상대를 넘어갔습니다."));
 function frame(now){
  if(closed)return;
  if(!active?.()){close();return;}
  const dt=Math.min(50,now-(frame.last||now));frame.last=now;
  if(charge){power=Math.min(100,(now-charge.at)/18);ui.fill.style.width=power+"%";if(power>=100)release();}
  if(flash>0)flash=Math.max(0,flash-dt/450);
  if(anim){
   if(anim.shot){
    if(anim.k<1){anim.k=Math.min(1,anim.k+dt/anim.len);if(anim.k>=1){view.hp=s.ships.map(b=>b.hp);note=say(anim.shot);msg.textContent=note;bars();}}
    else{anim.after+=dt/750;if(anim.after>=1){endTurn(s);if(s.struck){flash=1;if(s.struck.hit[0])note+=" 벼락이 당신의 배에 떨어졌습니다!";else if(s.struck.hit[1])note+=" 벼락이 상대 배에 떨어졌습니다!";msg.textContent=note;}view.hp=s.ships.map(b=>b.hp);bars();anim={wave:0};}}
   }else{
    anim.wave=Math.min(1,anim.wave+dt/900);const e=anim.wave;view.t=s.t-1+e*e*(3-2*e);
    if(e>=1){anim=null;view.t=s.t;next();}
   }
  }
  const tx=s.ships[1].x;view.xs[1]+=clamp(tx-view.xs[1],-dt*.12,dt*.12);view.xs[0]=s.ships[0].x;
  if(phase==="foe"&&!anim&&now>=frame.wait){if(!frame.shot)frame.shot=foeTurn(s);if(Math.abs(view.xs[1]-s.ships[1].x)<1){const r=frame.shot;frame.shot=null;if(r)play(r);else finish();}}
  paint(now);raf=requestAnimationFrame(frame);
 }
 function next(){
  if(s.done)return finish();
  if(s.turn===0){phase="aim";controls.style.visibility="visible";aimUI();msg.textContent=(note?note+" ":"")+"당신 차례입니다. 각도를 맞추고 힘을 모으세요.";}
  else{phase="foe";controls.style.visibility="hidden";frame.wait=performance.now()+500;msg.textContent=note+" 상대가 포를 겨눕니다.";}
  bars();
 }
 function finish(){
  phase="done";anim=null;view.hp=s.ships.map(b=>b.hp);bars();quit.style.display="none";controls.style.visibility="visible";controls.replaceChildren();
  msg.textContent=s.quit?"뱃머리를 돌려 포격이 닿지 않는 곳으로 물러났습니다.":s.won?(s.ships[1].hp<=0?"상대 배가 기울어 가라앉습니다. 당신의 승리입니다!":"더 많이 상한 상대 배가 먼저 돌아섰습니다. 당신의 승리입니다!"):s.ships[0].hp<=0?"배가 더는 버티지 못합니다. 이번 포격전은 패배입니다.":"승부를 내지 못한 채 배가 더 많이 상했습니다. 이번 포격전은 패배입니다.";
  const b=btn(controls,"항해를 계속한다",()=>{if(closed)return;const r=result(s);close();onFinish?.(r);},"width:100%;min-height:50px;background:#3d6fa8;font-weight:700");b.focus?.();
 }
 function key(e){
  if(phase!=="aim")return;const k=e.key;
  if(k===" "||k==="Spacebar"){if(e.target?.closest?.("button")&&!charge&&e.target.textContent.indexOf("꾹")<0)return;e.preventDefault();if(!e.repeat)begin();}
  else if(charge)return;
  else if(k==="ArrowLeft"||k==="ArrowRight"){if(e.target?.type==="range")return;e.preventDefault();ui.step(k==="ArrowLeft"?-10:10);}
  else if(k==="ArrowUp"||k==="ArrowDown"){if(e.target?.type==="range")return;e.preventDefault();ui.turn(k==="ArrowUp"?1:-1);}
 }
 const keyUp=e=>{if((e.key===" "||e.key==="Spacebar")&&charge){e.preventDefault();release();}};
 function close(){closed=true;cancelAnimationFrame(raf);document.removeEventListener("keydown",key,true);document.removeEventListener("keyup",keyUp,true);ov.remove();}
 document.addEventListener("keydown",key,true);document.addEventListener("keyup",keyUp,true);
 // 시작 전: 바다 설명과 이 바다의 특징
 msg.style.textAlign="left";msg.textContent=M.desc;
 const tip=el(controls,"p",null,"margin:0 0 8px;font-size:14px;line-height:1.5;text-align:left");el(tip,"b","이 바다의 특징 ","color:#ffd24a");tip.append(M.trait);
 if(s.refit){const q=el(controls,"p",null,"margin:0 0 8px;font-size:14px;line-height:1.5;text-align:left");el(q,"b","내 배 · "+REFITS[s.refit].name+" 개조 ","color:#58d0c8");q.append(REFITS[s.refit].help);}
 el(controls,"p","각도를 맞추고 단추를 꾹 눌러 힘을 모은 뒤 놓으면 발사합니다. 흰 점선은 한 발 뒤의 파도입니다. 배를 멀리 옮기면 상대가 거리를 다시 재야 합니다. "+ROUNDS+"턴 안에 상대 배를 가라앉히거나 더 적게 상하면 이깁니다.","margin:0 0 10px;font-size:13px;line-height:1.5;opacity:.85;text-align:left");
 btn(controls,"포격을 시작한다",()=>{msg.style.textAlign="center";note="";next();},"width:100%;min-height:50px;background:#3d6fa8;font-weight:700").id="cannonDuelStart";
 document.body.append(ov);bars();raf=requestAnimationFrame(frame);
 return true;
}
return {SEAS,SHELLS,REFITS,ROUNDS,RANGE,W,create,move,useAid,trace,fire,endTurn,solve,foeTurn,forfeit,result,validResult,height,tilt,inBolt,open};
});
