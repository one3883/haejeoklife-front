/* Shanks story — standalone real-time belt-scroll sword duel.
   Original pixel art and combat engine. No dependencies or shared battle state. */
(function(root){
'use strict';
const W=384,H=216,FIELD={left:25,right:359,top:112,bottom:193},DT=1/60;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),n=(v,d=0)=>Number.isFinite(v)?v:d;
function joystickVector(dx,dy,r){
 const length=Math.hypot(dx,dy),dead=4;
 if(length<=dead||r<=dead)return {x:0,y:0};
 const power=clamp((length-dead)/(r-dead),0,1);
 return {x:dx/length*power,y:dy/length*power};
}
const configs={
 first:{time:25,hp:100,enemyHp:104,enemyDamage:0.93,react:.72,rounds:3},
 rival:{time:48,hp:115,enemyHp:152,enemyDamage:1.04,react:.53,rounds:1},
 title:{time:55,hp:120,enemyHp:225,enemyDamage:1.13,react:.39,rounds:1},
 retry:{time:55,hp:127,enemyHp:225,enemyDamage:1.13,react:.39,rounds:1}
};
function normalize(options={}){
 const kind=Object.hasOwn(configs,options.kind)?options.kind:'first',base=configs[kind];
 const sword=clamp(n(options.sword,45),0,100),combat=clamp(n(options.combat,45),0,100),haki=clamp(n(options.haki,35),0,100),health=clamp(n(options.health,90),1,100);
 return {...base,kind,rounds:kind==='first'?clamp(Math.trunc(n(options.rounds,3)),1,3):1,
 oneArm:!!options.oneArm,kamusari:!!options.kamusari,
 hp:Math.round(base.hp*(.83+health*.0017)),power:.85+sword*.0026+combat*.0015,
 skillPower:.95+haki*.003, speed:103+combat*.16, stage:kind==='first'?0:kind==='rival'?1:2};
}
const moves={
 slash1:{wind:.10,active:.14,end:.19,reach:35,depth:18,damage:12,push:7,stun:.17,lunge:11},
 slash2:{wind:.11,active:.15,end:.19,reach:39,depth:20,damage:15,push:10,stun:.20,lunge:13},
 slash3:{wind:.17,active:.19,end:.29,reach:46,depth:23,damage:21,push:21,stun:.31,lunge:17},
 skill:{wind:.30,active:.18,end:.34,reach:57,depth:24,damage:28,push:25,stun:.40,lunge:25},
 cut:{wind:.36,active:.15,end:.30,reach:47,depth:23,damage:16,push:12,stun:.22,lunge:7},
 heavy:{wind:.62,active:.20,end:.48,reach:66,depth:29,damage:27,push:28,stun:.38,lunge:11},
 wave:{wind:.77,active:.12,end:.39,reach:0,depth:0,damage:24,push:23,stun:.32},
 guard:{wind:.12,active:.34,end:.06,reach:0,depth:0,damage:0,push:0,stun:0},
 dash:{wind:0,active:.24,end:.07,reach:0,depth:0,damage:0,push:0,stun:0}
};
function fighter(id,x,y,hp){
 return {id,x,y,hp,maxHp:hp,face:id==='shanks'?1:-1,move:null,walking:false,running:false,gait:0,stun:0,flash:0,invul:0,dashCD:0,skillCD:0,combo:0,comboTimer:0,buffer:0,dashBuffer:0,skillBuffer:0,counter:0,pushX:0,fall:0,dx:0,dy:0};
}
function createMatch(options={}){
 const c=normalize(options),s={c,round:0,results:[],phase:'ready',phaseTime:.9,time:c.time,elapsed:0,player:null,enemy:null,projectiles:[],fx:[],shake:0,hitstop:0,slow:0,clashes:0,perfectDodges:0,aiWait:.35,aiCount:0,aiLane:1,guardCD:0,enemyPressure:0,held:{x:0,y:0,attack:false},queue:{dash:false,skill:false,attack:false}};
 startRound(s);
 return s;
}
function resetInput(s){
 s.held={x:0,y:0,attack:false};s.queue={dash:false,skill:false,attack:false};
 if(s.player)s.player.buffer=s.player.dashBuffer=s.player.skillBuffer=0;
}
function startRound(s){
 s.round++;s.time=s.c.time;s.phase='ready';s.phaseTime=.9;
 s.player=fighter('shanks',84,151,s.c.hp);
 s.enemy=fighter('mihawk',300,151,s.c.enemyHp+(s.c.kind==='first'?(s.round-1)*5:0));
 s.projectiles=[];s.fx=[];s.shake=0;s.hitstop=0;s.slow=0;s.aiWait=.35;s.aiCount=0;s.guardCD=0;s.enemyPressure=0;s.aiLane=s.round%2?1:-1;resetInput(s);
}
function input(s,values){
 if(s.phase!=='play')return;
 if(values.x!==undefined)s.held.x=clamp(n(values.x),-1,1);
 if(values.y!==undefined)s.held.y=clamp(n(values.y),-1,1);
 if(values.attack!==undefined)s.held.attack=!!values.attack;
 for(const k of ['dash','skill','attack'])if(values[k+'Press'])s.queue[k]=true;
}
function bound(f){f.x=clamp(f.x,FIELD.left,FIELD.right);f.y=clamp(f.y,FIELD.top,FIELD.bottom);}
// Full joystick displacement runs; small displacement walks. No inertia on release.
function walk(f,x,y,speed,dt,animate=true){
 const mag=Math.hypot(x,y);if(mag<.04)return;
 const len=Math.max(1,mag),ox=f.x,oy=f.y;f.x+=x/len*speed*dt;f.y+=y/len*speed*.86*dt;bound(f);
 if(animate){const moved=Math.hypot(f.x-ox,(f.y-oy)/.86);f.walking=moved>.01;f.running=mag>.62;f.gait+=moved*(f.running?.20:.25);}
}
function begin(f,id,dx=0,dy=0){
 f.move={id,t:0,hit:false,launched:false,lunge:0,lane:0,perfect:false};f.walking=false;f.running=false;
 if(id==='dash'){const len=Math.hypot(dx,dy)||1;f.dx=dx/len;f.dy=dy/len;f.dashCD=1.05;f.invul=.255;f.combo=0;f.comboTimer=0;}
 if(id==='skill'){f.skillCD=6.5;f.combo=0;f.comboTimer=0;}
}
function aimAttack(s,f,other,id,h=null){
 const dx=other.x-f.x,dy=other.y-f.y,ax=Math.abs(dx),ay=Math.abs(dy),d=moves[id];
 // Aim assistance only on a nearby lane, or when the player is not steering.
 if(f!==s.player||ax<=100&&ay<=34||!h||Math.abs(h.x)<.10){if(ax>2)f.face=Math.sign(dx);}
 else if(Math.abs(h.x)>=.10)f.face=Math.sign(h.x);
 begin(f,id);
 const aligned=dx*f.face>=0&&ay<=30,near=aligned&&ax<=92;
 // Bounded approach, never a teleport, and never a chase across the arena.
 const assist=f===s.player&&near?clamp(ax-d.reach+8,0,id==='skill'?35:26):0;
 f.move.lunge=Math.max(0,(d.lunge||0)+assist);
 if(!aligned)f.move.lunge=d.lunge||0;
 if(near&&f===s.player&&(!h||Math.abs(h.y)<.15||Math.sign(h.y)===Math.sign(dy)))f.move.lane=clamp(dy,-9,9);
}
function effect(s,type,x,y,face=1,value=0){s.fx.push({type,x,y,face,value,t:0,duration:type==='number'?.65:type==='dust'?.23:type==='perfect'?.75:type==='clash'?.4:type==='afterimage'?.16:.33});}
function perfectDodge(s,target){
 const m=target.move;
 if(target!==s.player||m?.id!=='dash'||m.perfect||m.t>.155)return false;
 m.perfect=true;target.counter=.92;s.perfectDodges++;s.slow=Math.max(s.slow,.28);
 effect(s,'perfect',target.x,target.y-52,target.face);return true;
}
function damage(s,target,attacker,amount,def){
 if(target.hp<=0)return false;
 if(target.invul>0){perfectDodge(s,target);return false;}
 const isEnemy=target===s.enemy,mode=target.move?.id,breakGuard=def===moves.skill||def===moves.slash3||def===moves.wave;
 const hardGuard=isEnemy&&mode==='guard';
 if(hardGuard&&!breakGuard){
  target.hp=Math.max(1,target.hp-Math.max(1,Math.round(amount*.12)));
  effect(s,'guard',target.x,target.y-29,target.face);s.enemyPressure=0;s.hitstop=Math.max(s.hitstop,.025);return true;
 }
 const armor=isEnemy&&['heavy','wave'].includes(mode)&&def!==moves.skill&&def!==moves.wave;
 const guardRiposte=hardGuard&&def===moves.slash3&&s.c.kind!=='first';
 if(isEnemy)s.enemyPressure=clamp(s.enemyPressure+1,0,4);
 const points=Math.max(1,Math.round(amount*(armor?.74:1)));
 target.hp=Math.max(0,target.hp-points);
 if(!armor&&!guardRiposte){
  target.stun=Math.max(target.stun,def.stun);target.move=null;target.buffer=0;target.combo=0;target.comboTimer=0;target.walking=false;target.running=false;
  target.pushX=clamp(target.pushX+attacker.face*def.push,-34,34);
  if(def.damage>=24)target.fall=Math.max(target.fall,.28);
 }
 // A combo finisher cracks the guard but Mihawk can still wind up a
 // telegraphed retaliation; a committed special completely interrupts him.
 if(guardRiposte&&target.hp>0){s.enemyPressure=0;aimAttack(s,target,s.player,'heavy');s.aiWait=s.c.react;effect(s,'guard',target.x,target.y-28,target.face);}
 target.flash=.17;target.invul=.10;
 s.hitstop=Math.max(s.hitstop,def.damage>=24?.072:def.damage>=21?.050:.030);
 s.shake=Math.max(s.shake,def.damage>=24?.17:.08);
 effect(s,'hit',target.x,target.y-29,attacker.face);effect(s,'number',target.x,target.y-58,1,points);
 return true;
}
function inReach(f,other,def){
 const dx=(other.x-f.x)*f.face,dy=Math.abs(other.y-f.y);
 return dx>=-8&&dx<=def.reach&&dy<=def.depth;
}
function strike(s,f,other,def){
 if(!inReach(f,other,def))return false;
 const counter=f===s.player&&f.counter>0;
 const dmg=def.damage*(f===s.player?s.c.power*(f.move.id==='skill'?s.c.skillPower:1)*(counter?1.25:1):s.c.enemyDamage);
 const hit=damage(s,other,f,dmg,def);
 if(hit&&counter){f.counter=0;effect(s,'counter',other.x,other.y-48,f.face);}
 return hit;
}
function finishMove(f){
 const m=f.move;if(!m)return;
 if(/^slash/.test(m.id)){f.combo=Number(m.id.at(-1))%3;f.comboTimer=.58;}
 f.move=null;
}
function decay(f,dt){
 for(const k of ['stun','flash','invul','dashCD','skillCD','comboTimer','buffer','dashBuffer','skillBuffer','counter','fall'])f[k]=Math.max(0,f[k]-dt);
 if(!f.comboTimer)f.combo=0;
 if(Math.abs(f.pushX)>.1){
  const delta=f.pushX*Math.min(1,dt*11);f.x+=delta;f.pushX-=delta;bound(f);
 }else f.pushX=0;
 f.walking=false;f.running=false;
}
function advanceFighter(s,f,other,dt){
 const m=f.move;if(!m)return;
 const d=moves[m.id],before=m.t;m.t+=dt;
 if(m.id==='dash'){
  const dur=Math.max(0,Math.min(m.t,d.active)-before);
  if(dur>0){
   const x=f.x,y=f.y;walk(f,f.dx,f.dy,240,dur,false);
   if(Math.floor(m.t*34)!==Math.floor(before*34)){
    effect(s,'dust',x,y);effect(s,'afterimage',x,y,f.face,f===s.player?1:2);
   }
  }
 }else if(m.id!=='guard'&&m.id!=='wave'&&before<d.wind+d.active){
  const dur=Math.max(0,Math.min(m.t,d.wind+d.active)-before);
  // Accelerate toward the strike; cap total lunge distance and stop at the target's body.
  let amount=Math.min(m.lunge||0,dur*(m.id==='skill'?180:f===s.player?150:65));
  const ahead=(other.x-f.x)*f.face;
  if(ahead>=0&&Math.abs(other.y-f.y)<25)amount=Math.min(amount,Math.max(0,ahead-17));
  f.x+=f.face*amount;m.lunge=Math.max(0,(m.lunge||0)-amount);
  const lane=Math.sign(m.lane||0)*Math.min(Math.abs(m.lane||0),dur*55);f.y+=lane;m.lane=(m.lane||0)-lane;bound(f);
  if(amount>1.5&&Math.floor(m.t*20)!==Math.floor(before*20))effect(s,'dust',f.x-f.face*9,f.y);
 }
}
function activeMove(f){
 const m=f.move;if(!m||f.hp<=0||m.id==='dash'||m.id==='guard')return null;
 const d=moves[m.id];return m.t>=d.wind&&m.t<d.wind+d.active?m:null;
}
function clash(s,a,b){
 const am=activeMove(a),bm=activeMove(b);
 if(!am||!bm||am.hit||bm.hit||!/^slash/.test(am.id)||!['cut','heavy'].includes(bm.id))return false;
 if(a.face===b.face||!inReach(a,b,moves[am.id])||!inReach(b,a,moves[bm.id])||a.invul>0||b.invul>0)return false;
 const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
 for(const f of [a,b]){f.move=null;f.combo=0;f.comboTimer=0;f.stun=.17;f.invul=.10;f.pushX=-f.face*13;f.buffer=0;}
 s.aiWait=.35;s.clashes++;s.hitstop=.08;s.shake=.16;effect(s,'clash',x,y-31);return true;
}
function resolveAttack(s,f,other){
 const m=activeMove(f);if(!m||m.hit)return;
 const d=moves[m.id];
 if(!m.launched&&(m.id==='wave'||m.id==='skill')){
  m.launched=true;
  s.projectiles.push({owner:f,x:f.x+f.face*28,y:f.y,face:f.face,t:0,life:m.id==='skill'?.44:.94,speed:m.id==='skill'?230:155,damage:m.id==='skill'?Math.round(23*s.c.power*s.c.skillPower):Math.round(24*s.c.enemyDamage),hit:false,id:m.id});
 }
 if(m.id==='wave')return;
 if(inReach(f,other,d)){
  // A swing has a single contact, including a dodged contact. It cannot multi-hit.
  m.hit=true;const hit=strike(s,f,other,d);
  if(m.id==='skill'&&hit){const proj=s.projectiles.find(q=>q.owner===f&&!q.hit&&q.id==='skill'&&q.t===0);if(proj)proj.hit=true;}
 }
}
function queueActions(s){
 const f=s.player,q=s.queue;
 if(q.attack)f.buffer=.37;if(q.dash)f.dashBuffer=.22;if(q.skill)f.skillBuffer=.28;
 q.dash=q.skill=q.attack=false;
}
function playerTurn(s,dt){
 const f=s.player,e=s.enemy,h=s.held;
 if(f.stun>0)return;
 const m=f.move,d=m&&moves[m.id],isSlash=m&&/^slash/.test(m.id);
 // A ready dodge overrides any sword wind-up or recovery, but not hitstun.
 if(f.dashBuffer>0&&f.dashCD<=0&&m?.id!=='dash'){
  const moving=Math.hypot(h.x,h.y)>.09,dx=moving?h.x:-f.face,dy=moving?h.y:0;
  if(moving&&Math.abs(dx)>.10)f.face=Math.sign(dx);
  begin(f,'dash',dx,dy);f.dashBuffer=0;f.buffer=0;return;
 }
 const link=isSlash&&m.t>=d.wind+d.active+.045&&(m.id!=='slash3'||m.t>=d.wind+d.active+.20);
 if(!m||link){
  if(f.skillBuffer>0&&f.skillCD<=0){if(m)finishMove(f);aimAttack(s,f,e,'skill',h);f.skillBuffer=0;f.buffer=0;return;}
  if(h.attack||f.buffer>0){if(m)finishMove(f);aimAttack(s,f,e,'slash'+(f.combo+1),h);f.buffer=0;return;}
 }
 if(!m){
  if(Math.abs(h.x)>.08)f.face=Math.sign(h.x);else if(Math.abs(e.x-f.x)>3&&!f.walking)f.face=e.x>f.x?1:-1;
  walk(f,h.x,h.y,s.c.speed,dt);
 }else if(isSlash&&m.t>=d.wind+d.active+.065){
  // Steer during the tail of recovery without changing the locked blade direction.
  walk(f,h.x,h.y,s.c.speed*.66,dt,false);
 }
}
function enemyTurn(s,dt){
 const f=s.enemy,p=s.player;s.guardCD=Math.max(0,s.guardCD-dt);
 if(f.move)return;
 const dx=p.x-f.x,dy=p.y-f.y,ax=Math.abs(dx),ay=Math.abs(dy);
 if(ax>3)f.face=dx>0?1:-1;
 const close=ax<60&&ay<28,pressureLimit=s.c.kind==='first'?3:2;
 // When repeated blows would otherwise cause an endless stun lock, Mihawk braces.
 // A visible guard can be broken by a third slash or special; heavy wind-up has
 // poise against normal attacks and gives the player an actual dodge opportunity.
 if(close&&s.enemyPressure>=pressureLimit&&s.guardCD<=0&&f.stun<=.15){
  f.stun=0;s.enemyPressure=0;s.guardCD=s.c.kind==='first'?2.5:1.9;begin(f,'guard');return;
 }
 if(close&&s.c.kind!=='first'&&s.enemyPressure>=3&&f.stun<=.15&&s.guardCD>0){
  f.stun=0;s.enemyPressure=0;aimAttack(s,f,p,'heavy');s.aiWait=s.c.react;return;
 }
 if(f.stun>0)return;
 s.aiWait-=dt;
 const playerWind=p.move&&p.move.id!=='dash'&&p.move.t<moves[p.move.id].wind;
 if(s.aiWait<=0){
  if(ax<53&&ay<25){
   s.aiCount++;
   if(playerWind&&f.dashCD<=0&&s.c.kind!=='first'&&s.aiCount%4===0){
    begin(f,'dash',-f.face*.35,s.aiLane);s.aiLane*=-1;s.aiWait=.75;return;
   }
   aimAttack(s,f,p,s.aiCount%3===0?'heavy':'cut');s.aiWait=s.c.react+(s.aiCount%2)*.13;return;
  }
  if(ax>65&&ay<18&&s.aiCount%3===2&&s.c.kind!=='first'){
   s.aiCount++;aimAttack(s,f,p,'wave');s.aiWait=.8;return;
  }
 }
 const vx=ax>37?Math.sign(dx):ax<22?-Math.sign(dx)*.58:0,vy=ay>9?Math.sign(dy):0;
 walk(f,vx,vy,s.c.kind==='first'?69+s.round*3:s.c.kind==='rival'?82:89,dt);
}
function resolveProjectiles(s,dt){
 for(const q of s.projectiles){
  const oldX=q.x;q.t+=dt;q.x+=q.face*q.speed*dt;
  const target=q.owner===s.player?s.enemy:s.player;
  // Sweep across the travelled segment, so low frame rates cannot tunnel through a target.
  if(!q.hit&&target.x>=Math.min(oldX,q.x)-16&&target.x<=Math.max(oldX,q.x)+16&&Math.abs(q.y-target.y)<15){
   if(damage(s,target,{face:q.face},q.damage,moves.wave)||target.move?.id==='dash'&&target.invul>0)q.hit=true;
  }
 }
 s.projectiles=s.projectiles.filter(q=>q.t<q.life&&!q.hit&&q.x>-12&&q.x<W+12);
}
function separate(a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 if(Math.abs(dx)<17&&Math.abs(dy)<12){
  const push=(17-Math.abs(dx))/2,sign=dx===0?a.face:Math.sign(dx);
  a.x-=sign*push;b.x+=sign*push;bound(a);bound(b);
 }
}
function endExpired(s,f,other){
 const m=f.move;if(!m)return;const d=moves[m.id];
 if(m.t<d.wind+d.active+d.end)return;
 finishMove(f);
 if(f===s.enemy&&m.id==='guard'&&f.hp>0){aimAttack(s,f,other,'heavy');s.aiWait=s.c.react;}
}
function finishRound(s){
 const p=s.player,e=s.enemy,pr=p.hp/p.maxHp,er=e.hp/e.maxHp;
 const winner=Math.abs(pr-er)<.005?'draw':pr>er?'player':'enemy';
 s.results.push({winner,playerHp:p.hp,enemyHp:e.hp,playerMax:p.maxHp,enemyMax:e.maxHp,time:Math.max(0,Math.round(s.time*10)/10)});
 s.phase=s.round>=s.c.rounds?'finished':'between';s.phaseTime=1.65;resetInput(s);
}
function step(s,dt=DT){
 dt=clamp(n(dt,DT),0,.05);
 if(s.phase==='finished')return s;
 if(s.phase==='ready'||s.phase==='between'){
  s.elapsed+=dt;s.shake=Math.max(0,s.shake-dt);s.fx=s.fx.filter(f=>(f.t+=dt)<f.duration);s.phaseTime-=dt;if(s.phaseTime<=0){if(s.phase==='between')startRound(s);else s.phase='play';}return s;
 }
 // Keep buffered inputs through hitstop, then execute them on the first live frame.
 queueActions(s);
 if(s.hitstop>0){s.hitstop=Math.max(0,s.hitstop-dt);return s;}
 if(s.slow>0){s.slow=Math.max(0,s.slow-dt);dt*=.43;}
 s.elapsed+=dt;s.shake=Math.max(0,s.shake-dt);s.fx=s.fx.filter(f=>(f.t+=dt)<f.duration);
 s.time=Math.max(0,s.time-dt);
 const p=s.player,e=s.enemy;decay(p,dt);decay(e,dt);
 endExpired(s,p,e);endExpired(s,e,p);
 if(p.hp>0&&e.hp>0){
  playerTurn(s,dt);enemyTurn(s,dt);advanceFighter(s,p,e,dt);advanceFighter(s,e,p,dt);separate(p,e);
  if(!clash(s,p,e)){resolveAttack(s,p,e);resolveAttack(s,e,p);}
  if(p.hp>0&&e.hp>0)resolveProjectiles(s,dt);
 }
 if(s.time<=0||p.hp<=0||e.hp<=0)finishRound(s);
 return s;
}
function result(s){return s.phase==='finished'?{version:1,rounds:s.results.map(r=>({...r}))}:null;}
function validResult(r,rounds=1){
 return r?.version===1&&Array.isArray(r.rounds)&&r.rounds.length===rounds&&r.rounds.every(x=>{
  if(!x||!['player','enemy','draw'].includes(x.winner)||!['playerHp','enemyHp','playerMax','enemyMax','time'].every(k=>Number.isFinite(x[k]))||x.playerMax<=0||x.enemyMax<=0||x.playerHp<0||x.enemyHp<0||x.playerHp>x.playerMax||x.enemyHp>x.enemyMax||x.time<0)return false;
  const d=x.playerHp/x.playerMax-x.enemyHp/x.enemyMax;
  return x.winner===(Math.abs(d)<.005?'draw':d>0?'player':'enemy')&&(x.time===0||x.playerHp===0||x.enemyHp===0);
 });
}

/* Pixel sprites. Drawn from original, integer-grid costume shapes. Feet at (0,0);
   adult bodies are ~3.3 heads tall. Independent from the life-sim avatar sprites. */
function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function poly(g,c,pts){
 // Scan-line rasterizer: hard pixel edges even at diagonal sword / cape contours.
 g.fillStyle=c;const min=Math.floor(Math.min(...pts.map(p=>p[1]))),max=Math.ceil(Math.max(...pts.map(p=>p[1])));
 for(let y=min;y<max;y++){
  const xs=[];for(let i=0,j=pts.length-1;i<pts.length;j=i++){
   const a=pts[j],b=pts[i],v=y+.5;if((a[1]<=v&&b[1]>v)||(b[1]<=v&&a[1]>v))xs.push(a[0]+(v-a[1])*(b[0]-a[0])/(b[1]-a[1]));
  }
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.round(xs[i]),r=Math.round(xs[i+1]);if(r>l)g.fillRect(l,y,r-l,1);}
 }
}
function line(g,c,x1,y1,x2,y2,width=1){
 const dx=x2-x1,dy=y2-y1,L=Math.max(Math.abs(dx),Math.abs(dy),1);
 for(let i=0;i<=L;i++)rect(g,c,x1+dx*i/L-width/2,y1+dy*i/L-width/2,width,width);
}
const ink='#151720',skin='#dd996e',lit='#f6c49a',shade='#a85b44';
function blade(g,id,hx,hy,angle){
 const length=id==='mihawk'?43:32,ux=Math.cos(angle),uy=Math.sin(angle),vx=-uy,vy=ux;
 const point=(along,side)=>[Math.round(hx+ux*along+vx*side),Math.round(hy+uy*along+vy*side)];
 const shape=(c,a)=>poly(g,c,a.map(p=>point(...p)));
 if(id==='mihawk'){
  shape(ink,[[4,-3],[length-5,-5],[length,0],[length-5,5],[4,3]]);
  shape('#283441',[[6,-2],[length-6,-3],[length-2,0],[length-6,3],[6,2]]);
  shape('#82ad9a',[[6,-2],[length-6,-3],[length-2,0],[length-7,-1]]);
  shape('#edc267',[[1,-11],[4,-10],[5,-3],[8,0],[5,3],[4,10],[1,11],[-1,4],[-1,-4]]);
  shape('#9b6632',[[2,-8],[3,-8],[4,0],[3,8],[2,8]]);
  shape('#512b20',[[-11,-2],[2,-2],[2,2],[-11,2]]);shape('#f4d78a',[[-12,-3],[-9,-3],[-9,3],[-12,3]]);
 }else{
  shape(ink,[[3,-2],[length-6,-3],[length,0],[length-4,3],[3,2]]);
  shape('#dae6df',[[4,-1],[length-6,-2],[length-2,0],[length-5,2],[4,1]]);
  shape('#788b9d',[[4,1],[length-5,1],[length-2,0],[length-5,2]]);
  shape('#d9a84a',[[0,-5],[4,-5],[6,0],[4,5],[0,5],[3,0]]);
  shape('#553025',[[-9,-2],[2,-2],[2,2],[-9,2]]);
 }
}
// Eight distinct gait frames and four subframes per sword wind-up/swing/recovery.
// The hand, blade angle, stepping leg, torso, rear arm and cloak follow the action.
const gaitFrames=[
 [0,0,0,2,0], [4,-1,0,3,2], [6,-2,0,2,3], [4,-1,1,0,2],
 [0,0,2,0,0], [-4,-1,3,0,-2], [-6,-2,2,0,-3], [-4,-1,0,1,-2]
];
const swordPaths={
 attack:[[5,-49,-1.95],[8,-22,1.1]],
 attack2:[[5,-23,1.60],[18,-46,-1.28]],
 attack3:[[2,-54,-2.15],[20,-22,1.06]],
 attackSkill:[[1,-50,-2.4],[23,-33,-.18]]
};
function lerp(a,b,t){return a+(b-a)*t;}
function blend(a,b,t){return a.map((v,i)=>lerp(v,b[i],t));}
function motionPose(pose,frame,id){
 const base=id==='mihawk'?[12,-28,.68]:[13,-28,.79],k=frame/3;
 let stride=0,bob=0,backLift=0,frontLift=0,cloth=0,lean=0,rear=0,hand=base;
 if(pose==='walk'||pose==='run'){
  const a=gaitFrames[frame%8],run=pose==='run';[stride,bob,backLift,frontLift,cloth]=a;
  if(run){stride=Math.round(stride*1.45);bob-=1;lean=4;cloth+=5;backLift++;frontLift++;}
  rear=-stride*.7;hand=[base[0]+Math.round(stride*.32),base[1]+Math.round(stride*.22),base[2]+stride*.033];
 }else if(pose==='idle'){bob=[0,0,-1,0][frame%4];cloth=[0,1,2,1][frame%4];}
 else if(pose==='dash'){
  stride=10-frame;lean=7;bob=-2;cloth=10+frame;backLift=2;frontLift=frame%2;rear=-5;hand=[16,-30,.12];
 }else if(pose==='hit'){
  lean=-4;bob=2;stride=4;cloth=-5;hand=[7,-25,1.2];rear=-4;
 }else if(pose==='guard'){
  lean=-2;bob=1;stride=3;hand=[11,-37,-1.50];rear=2;cloth=-2;
 }else{
  const [action,phase]=pose.split(':');const path=swordPaths[action]||swordPaths.attack;
  if(phase==='wind'){hand=blend(base,path[0],k);lean=-Math.round(3*k);bob=Math.round(2*k);stride=Math.round(3*k);cloth=-Math.round(3*k);rear=-2;}
  else if(phase==='recover'){hand=blend(path[1],base,k);lean=Math.round(4*(1-k));stride=Math.round(7*(1-k));cloth=Math.round(6*(1-k));rear=-2;}
  else{
   hand=blend(path[0],path[1],k);
   lean=Math.round(3+3*k);bob=Math.round(-2+3*k);stride=Math.round(4+4*k);cloth=Math.round(5+4*k);backLift=1;rear=-4;
  }
 }
 return {stride,bob,lean,cloth,backLift,frontLift,rear,hand:[Math.round(hand[0]),Math.round(hand[1]),hand[2]]};
}
function leg(g,id,hip,foot,lift,front){
 const knee=Math.round(hip+(foot-hip)*.55),fy=-lift,ky=-13-Math.round(lift*.55),pants=id==='shanks'?(front?'#b69a72':'#766255'):(front?'#d6c5b4':'#af9b8d');
 poly(g,ink,[[hip-5,-26],[hip+5,-26],[knee+4,ky],[foot+4,fy-6],[foot+7,fy-1],[foot+7,fy+1],[foot-5,fy+1],[foot-6,fy-6],[knee-4,ky]]);
 poly(g,pants,[[hip-3,-24],[hip+3,-24],[knee+2,ky],[foot+2,fy-9],[foot-4,fy-9],[knee-2,ky]]);
 if(id==='shanks'){
  rect(g,front?'#644e43':'#493c37',hip-2,-21,2,3);rect(g,front?lit:skin,foot-3,fy-8,5,5);
  rect(g,'#7e4d2c',foot-4,fy-3,9,2);rect(g,ink,foot-5,fy-1,12,2);
 }else{
  poly(g,front?'#443846':'#38333e',[[knee-3,ky-1],[knee+3,ky-1],[foot+3,fy-5],[foot+6,fy-3],[foot-4,fy-3]]);
  rect(g,'#84716a',foot-2,fy-8,4,1);rect(g,ink,foot-5,fy-2,12,3);
 }
}
function shanksSprite(g,pose,frame,oneArm){
 const {stride,bob,lean,cloth,backLift,frontLift,rear,hand:bladeHand}=motionPose(pose,frame,'shanks');
 g.save();g.translate(lean,bob);
 // dark flowing cloak behind the open shirt, delayed hem swing
 poly(g,ink,[[-12,-42],[-20,-36],[-20-cloth,-8],[-14-cloth,-3],[-4-cloth*.3,-11],[10,-7],[12,-37],[6,-44]]);
 poly(g,'#252535',[[-11,-40],[-18,-34],[-18-cloth,-10],[-14-cloth,-7],[-7,-13],[-5,-38]]);
 poly(g,'#494052',[[-16,-34],[-15-cloth,-12],[-11-cloth,-10],[-13,-34]]);
 poly(g,'#74333d',[[5,-41],[10,-37],[10-cloth*.5,-10],[5,-14],[2,-36]]);
 leg(g,'shanks',-5,-8-stride,backLift,false);
 leg(g,'shanks',4,4+stride,frontLift,true);
 // torso with deep collar, white shirt, red sash
 poly(g,ink,[[-9,-44],[7,-43],[13,-37],[10,-25],[7,-23],[-10,-24],[-13,-35]]);
 poly(g,'#e0dfcf',[[-8,-42],[6,-42],[10,-36],[8,-28],[-8,-27],[-10,-35]]);
 poly(g,skin,[[-4,-43],[5,-41],[3,-36],[0,-32],[-5,-38]]);
 poly(g,'#faf3df',[[-9,-41],[-5,-37],[-3,-29],[-9,-29],[-11,-35]]);
 poly(g,'#9da7ac',[[6,-39],[9,-36],[7,-30],[4,-29],[5,-34]]);
 rect(g,'#913843',-10,-28,20,5);rect(g,'#d05349',-8,-28,16,2);rect(g,ink,-1,-26,5,2);
 // left arm or folded empty cloak; right sword hand is animated.
 if(!oneArm){poly(g,ink,[[-12,-40],[-17,-34],[-17+rear,-26],[-12+rear,-23],[-8+rear,-28],[-11,-34]]);poly(g,'#d6d4c5',[[-12,-38],[-15,-34],[-15+rear,-29],[-11+rear,-29],[-10,-34]]);rect(g,skin,-15+rear,-29,4,6);}
 else{poly(g,'#3b3949',[[-12,-40],[-15,-36],[-13,-33],[-9,-36]]);rect(g,'#77727b',-14,-36,2,2);}
 const hand=bladeHand.slice(0,2);blade(g,'shanks',...hand,bladeHand[2]);
 poly(g,ink,[[7,-39],[13,-37],[hand[0]+3,hand[1]-2],[hand[0]+2,hand[1]+4],[hand[0]-4,hand[1]+3],[8,-31]]);
 poly(g,'#dcded6',[[8,-37],[12,-35],[hand[0]-1,hand[1]],[hand[0]-4,hand[1]+1],[9,-32]]);
 rect(g,skin,hand[0]-2,hand[1]-2,5,5);rect(g,lit,hand[0]-1,hand[1]-2,3,2);
 // head (18px) — hair layer, profile eyes and small scar pixels.
 poly(g,ink,[[-9,-43],[-13,-49],[-12,-56],[-9,-61],[-3,-64],[5,-63],[12,-59],[13,-50],[10,-45],[7,-41],[-5,-41]]);
 poly(g,skin,[[-8,-57],[6,-59],[10,-53],[12,-49],[9,-47],[8,-43],[-3,-43],[-8,-48]]);
 poly(g,lit,[[-5,-56],[5,-57],[9,-52],[10,-49],[7,-48],[7,-45],[-2,-45],[-5,-49]]);
 poly(g,'#8e2537',[[-11,-50],[-12,-57],[-8,-61],[-3,-63],[4,-62],[10,-59],[12,-55],[5,-57],[1,-54],[-1,-57],[-5,-52],[-7,-49],[-7,-55]]);
 poly(g,'#d34a4b',[[-10,-57],[-6,-60],[-2,-62],[5,-61],[8,-59],[0,-59],[-4,-56],[-5,-53],[-7,-55]]);
 rect(g,'#f47759',-6,-60,6,1);rect(g,'#643029',0,-51,7,1);rect(g,ink,4,-50,4,2);rect(g,'#f7e1c3',5,-50,1,1);
 rect(g,'#a34844',1,-53,1,5);rect(g,'#a34844',3,-53,1,4);rect(g,'#a34844',5,-53,1,3);rect(g,'#6f4740',5,-45,4,1);
 g.restore();
}
function mihawkSprite(g,pose,frame){
 const {stride,bob,lean,cloth,backLift,frontLift,rear,hand:bladeHand}=motionPose(pose,frame,'mihawk');
 g.save();g.translate(lean,bob);
 // long wine-lined coat and gold-trimmed vest
 poly(g,ink,[[-10,-43],[-17,-38],[-20-cloth,-11],[-16-cloth,-4],[-5,-11],[4-cloth*.5,-4],[15,-9],[14,-34],[8,-44]]);
 poly(g,'#30273a',[[-12,-40],[-15,-36],[-18-cloth,-12],[-15-cloth,-7],[-9,-13],[-5,-37]]);
 poly(g,'#753341',[[8,-40],[12,-35],[13-cloth*.3,-11],[5-cloth*.3,-7],[1,-27],[4,-38]]);
 poly(g,'#ad4556',[[10,-36],[11,-14],[8,-10],[8,-28]]);
 leg(g,'mihawk',-5,-8-stride,backLift,false);
 leg(g,'mihawk',4,4+stride,frontLift,true);
 poly(g,ink,[[-10,-44],[7,-43],[13,-37],[10,-25],[-10,-25],[-13,-36]]);
 poly(g,'#7c293a',[[-10,-42],[-5,-40],[-4,-30],[-9,-27],[-11,-35]]);
 poly(g,'#7f3046',[[6,-41],[11,-37],[8,-27],[4,-29],[4,-36]]);
 poly(g,skin,[[-5,-43],[5,-42],[6,-35],[2,-29],[-4,-31],[-6,-38]]);
 poly(g,'#e4a77d',[[-3,-41],[4,-41],[3,-35],[-3,-36]]);
 rect(g,'#c69b61',-6,-40,1,10);rect(g,'#c69b61',6,-40,1,11);rect(g,'#4a2932',-10,-28,20,4);
 rect(g,'#dbb568',0,-38,2,6);rect(g,'#dbb568',-2,-36,6,2);
 // rear sleeve and forward arm; large cruciform sword follows the blade pose
 poly(g,ink,[[-11,-40],[-17,-35],[-16+rear,-27],[-12+rear,-24],[-8+rear,-29],[-10,-34]]);
 poly(g,'#933c50',[[-12,-38],[-15,-34],[-14+rear,-28],[-11+rear,-29],[-10,-34]]);rect(g,skin,-15+rear,-29,4,5);
 const hand=bladeHand.slice(0,2);blade(g,'mihawk',...hand,bladeHand[2]);
 poly(g,ink,[[8,-39],[13,-37],[hand[0]+3,hand[1]-2],[hand[0]+3,hand[1]+4],[hand[0]-4,hand[1]+3],[8,-31]]);
 poly(g,'#9b3b4e',[[9,-37],[12,-35],[hand[0]-1,hand[1]],[hand[0]-3,hand[1]+1],[9,-32]]);rect(g,skin,hand[0]-2,hand[1]-2,5,5);
 // dark beard and pale eyes under a broad feathered hat
 poly(g,ink,[[-8,-43],[-11,-50],[-9,-58],[7,-58],[11,-52],[12,-48],[8,-44],[4,-40],[-4,-41]]);
 poly(g,skin,[[-8,-56],[6,-57],[9,-52],[11,-49],[8,-47],[7,-43],[-3,-43],[-7,-48]]);
 poly(g,lit,[[-5,-55],[5,-54],[8,-51],[9,-49],[6,-48],[6,-45],[-2,-45],[-4,-49]]);
 rect(g,ink,-4,-52,7,1);rect(g,ink,3,-51,5,2);rect(g,'#f4ce6c',5,-51,2,1);
 poly(g,'#26232a',[[-6,-47],[-3,-45],[1,-44],[3,-46],[7,-46],[7,-43],[3,-41],[-4,-42],[-7,-45]]);
 poly(g,ink,[[-23,-55],[-12,-58],[-9,-65],[4,-67],[10,-62],[13,-57],[22,-55],[20,-52],[8,-51],[-9,-52],[-22,-52]]);
 poly(g,'#353644',[[-11,-58],[-8,-64],[4,-65],[9,-61],[11,-57],[-8,-56]]);
 rect(g,'#78707b',-9,-59,17,2);poly(g,'#a44852',[[-10,-58],[11,-58],[12,-56],[-11,-56]]);
 poly(g,'#4c4656',[[-22,-55],[-11,-56],[11,-55],[19,-55],[17,-53],[-19,-53]]);
 poly(g,'#e3ddd0',[[-10,-59],[-17,-67],[-18,-74],[-13,-71],[-8,-65],[-5,-60]]);
 poly(g,'#a7b1b3',[[-17,-70],[-16,-65],[-10,-61],[-13,-67]]);
 g.restore();
}
const spriteCache=new Map();
function sprite(g,id,pose,frame,oneArm){
 frame=Math.max(0,Math.floor(frame))%(pose==='walk'||pose==='run'?8:4);
 const key=[id,pose,frame,id==='shanks'&&!!oneArm].join(':');
 if(typeof document==='undefined'){(id==='shanks'?shanksSprite:mihawkSprite)(g,pose,frame,oneArm);return;}
 let c=spriteCache.get(key);
 if(!c){c=document.createElement('canvas');c.width=176;c.height=120;const ctx=c.getContext('2d');ctx.translate(76,96);(id==='shanks'?shanksSprite:mihawkSprite)(ctx,pose,frame,oneArm);spriteCache.set(key,c);}
 g.drawImage(c,-76,-96);
}
const actionPose={slash1:'attack',slash2:'attack2',slash3:'attack3',skill:'attackSkill',cut:'attack',heavy:'attack3',wave:'attackSkill'};
function poseFor(f,t){
 if(f.stun>0)return {pose:'hit',frame:Math.min(3,Math.floor((1-Math.min(1,f.stun/.4))*4))};
 if(f.move){
  const m=f.move,d=moves[m.id];
  if(m.id==='dash')return {pose:'dash',frame:Math.min(3,Math.floor(m.t/(d.active+d.end)*4))};
  if(m.id==='guard')return {pose:'guard',frame:0};
  let phase,frac;
  if(m.t<d.wind){phase='wind';frac=m.t/d.wind;}
  else if(m.t<d.wind+d.active){phase='swing';frac=(m.t-d.wind)/d.active;}
  else{phase='recover';frac=(m.t-d.wind-d.active)/d.end;}
  return {pose:(actionPose[m.id]||'attack')+':'+phase,frame:Math.min(3,Math.max(0,Math.floor(frac*4)))};
 }
 return f.walking?{pose:f.running?'run':'walk',frame:Math.floor(f.gait)%8}:{pose:'idle',frame:Math.floor(t*5)%4};
}
function arena(g,stage,t){
 const sky=['#324b71','#28364e','#3b2d4b'][stage],horizon=['#e8ac83','#b1969a','#c87c75'][stage];
 rect(g,sky,0,0,W,H);for(let y=0;y<92;y+=4){const ratio=y/92;const a=parseInt(sky.slice(1),16),b=parseInt(horizon.slice(1),16);const m=i=>Math.round(((a>>i)&255)*(1-ratio)+((b>>i)&255)*ratio);rect(g,'rgb('+m(16)+','+m(8)+','+m(0)+')',0,y,W,4);}
 const sunX=[287,95,306][stage],sunY=[35,38,37][stage];
 for(let y=-19;y<=19;y++){const r=Math.floor(Math.sqrt(20*20-y*y));rect(g,stage===1?'#f0d7c2':'#f9d59a',sunX-r,sunY+y,r*2,1);}
 for(let i=0;i<8;i++){let x=(i*61+16+Math.floor(t*2))%430-35,y=15+i%3*17;rect(g,'#e1a6a181',x,y,24+i%4*7,2);rect(g,'#fbc7ae55',x+6,y-3,17+i%4*7,3);}
 poly(g,'#283c53',[[0,81],[0,57],[16,54],[24,63],[45,58],[62,70],[89,71],[108,79],[142,80],[152,90],[0,90]]);
 poly(g,'#26384b',[[W,79],[W,48],[365,49],[349,62],[331,58],[316,72],[290,80],[264,80],[250,90],[W,90]]);
 rect(g,'#314c63',0,82,W,24);
 for(let i=0;i<13;i++){let x=(i*47+Math.floor(t*8))%410-15;rect(g,i%2?'#7e9297':'#567b89',x,84+(i%5)*4,9+i%4*9,1);}
 if(stage===1){
  // ship deck: perspective planks, brass posts and sea behind rail.
  rect(g,'#2a2833',0,95,W,15);rect(g,'#352a2a',0,100,W,6);rect(g,'#c69461',0,96,W,3);
  for(let x=12;x<W;x+=44){rect(g,'#51352c',x,86,6,24);rect(g,'#916044',x+1,86,2,24);rect(g,'#daad71',x-2,85,10,3);}
  rect(g,'#b17b50',0,110,W,2);rect(g,'#875936',0,112,W,104);
  for(let j=0,y=115;y<H;j++,y+=9+j*2){rect(g,j%2?'#976542':'#805336',0,y,W,8+j*2);rect(g,'#4a3431',0,y,W,1);rect(g,'#ba885a',0,y+2,W,1);for(let x=(j%2)*45;x<W;x+=90){rect(g,'#61402d',x,y+1,1,7+j*2);rect(g,'#5b412f',x+4,y+3,2,1);}}
 }else{
  // isolated coastal duelling ground, layered stone and scattered grass.
  rect(g,'#46545b',0,103,W,113);poly(g,'#77776d',[[0,112],[30,101],[101,108],[152,101],[239,104],[311,101],[384,113],[384,216],[0,216]]);
  poly(g,'#898478',[[0,137],[42,120],[119,117],[181,123],[237,115],[307,117],[384,124],[384,216],[0,216]]);
  for(let i=0;i<32;i++){let x=(i*67+11)%W,y=113+(i*23)%102;rect(g,i%4?'#6b6861':'#a39a83',x,y,5+i%7,1);if(i%3===0)rect(g,'#575b57',x+4,y+1,3,1);}
  for(let i=0;i<9;i++){let x=7+i*46,y=106+i%3*6;poly(g,'#485b4e',[[x,y],[x-5,y-6],[x,y-3],[x+2,y-10],[x+3,y-3],[x+8,y-7],[x+6,y]]);}
 }
 rect(g,'#1b202b40',0,203,W,13);
}
function slashArc(g,m,r,col){
 const d=moves[m.id],frac=clamp((m.t-d.wind)/d.active,0,1);
 const rising=m.id==='slash2',heavy=m.id==='slash3'||m.id==='heavy',skill=m.id==='skill';
 const start=rising?1.15:heavy?-1.55:-1.07,end=rising?-1.22:heavy?1.40:.92,angle=lerp(start,end,frac);
 const sweep=(rising?1:-1)*(.68+(skill?.25:0)),from=angle+sweep,to=angle;
 const outer=[],inner=[];
 for(let i=0;i<=8;i++){const a=lerp(from,to,i/8),rr=r+4;outer.push([7+Math.cos(a)*rr,-32+Math.sin(a)*rr*.69]);inner.unshift([7+Math.cos(a)*(rr-9),-32+Math.sin(a)*(rr-9)*.69]);}
 poly(g,col,[...outer,...inner]);
 const a=outer.at(-1),b=outer.at(-3);line(g,'#ffffde',a[0],a[1],b[0],b[1],2);
}
function drawFighter(g,s,f){
 g.save();g.translate(Math.round(f.x),Math.round(f.y));g.fillStyle='#14162266';g.beginPath();g.ellipse(0,-1,15,4,0,0,Math.PI*2);g.fill();
 g.scale(f.face,1);
 const {pose,frame}=poseFor(f,s.elapsed);
 if(f.flash>0&&Math.floor(f.flash*40)%2)g.globalAlpha=.65;
 g.save();
 if(f.fall>0){const tilt=Math.sin(Math.min(1,f.fall/.28)*Math.PI)*.80;g.translate(0,-Math.round(tilt*6));g.rotate(-tilt);}
 sprite(g,f.id,pose,frame,s.c.oneArm);g.restore();g.globalAlpha=1;
 if(f.counter>0&&f===s.player){g.globalAlpha=.5;poly(g,'#8ee7f0',[[-12,-5],[-6,-2],[7,-2],[13,-5],[8,2],[-8,2]]);g.globalAlpha=1;}
 if(f.move?.id==='guard'){
  poly(g,'#a4d7e9',[[1,-53],[21,-50],[27,-38],[24,-18],[9,-13],[18,-31],[17,-45]]);
  rect(g,'#c6e4fc',-3,-90,6,2);
 }else if(f.move&&f.move.id!=='dash'){
  const m=f.move,d=moves[m.id],enemy=f===s.enemy;
  if(m.t<d.wind&&enemy){
   g.globalAlpha=.26+Math.sin(s.elapsed*20)*.08;
   const depth=m.id==='wave'?30:d.depth;rect(g,'#ff6554',0,-depth/2,(d.reach||150)+Math.ceil(m.lunge||0),depth);g.globalAlpha=1;
   rect(g,'#ffd4a1',-1,-90,3,6);rect(g,'#ffd4a1',-1,-82,3,2);
  }
  if(m.t>=d.wind&&m.t<d.wind+d.active&&m.id!=='wave'){
   const col=enemy?'#a3f4d1':m.id==='skill'&&s.c.kamusari?'#ff747c':'#fff0c1';slashArc(g,m,d.reach||35,col);
  }
 }
 g.restore();
 if(f===s.player)poly(g,'#92e2ff',[[f.x-4,f.y-77],[f.x+4,f.y-77],[f.x,f.y-72]]);
}
function render(g,s){
 g.clearRect(0,0,W,H);g.save();
 if(s.shake>0)g.translate(Math.round(Math.sin(s.elapsed*114)*s.shake*15),0);
 arena(g,s.c.stage,s.elapsed);
 for(const f of s.fx)if(f.type==='afterimage'){g.save();g.translate(Math.round(f.x),Math.round(f.y));g.scale(f.face,1);g.globalAlpha=.26*(1-f.t/f.duration);sprite(g,f.value===1?'shanks':'mihawk','dash',1,s.c.oneArm);g.restore();}
 [...[s.player,s.enemy]].sort((a,b)=>a.y-b.y).forEach(f=>drawFighter(g,s,f));
 for(const q of s.projectiles){
  g.save();g.translate(Math.round(q.x),Math.round(q.y));g.scale(q.face,1);
  const c=q.id==='skill'?(s.c.kamusari?'#ff586a':'#ffd095'):'#8ef3bf';
  poly(g,c,[[-16,-38],[5,-43],[13,-25],[5,-8],[-16,-4],[1,-18],[2,-29]]);
  poly(g,'#ffffdd',[[3,-42],[11,-25],[3,-9],[6,-24]]);
  if(q.id==='skill'){for(let i=0;i<4;i++)line(g,'#f9af91',-12-i*4,-36+i*7,5,-26+i*3,1);if(s.c.kamusari){for(let i=0;i<3;i++){const j=Math.floor(s.elapsed*25+i)%4,y=-37+i*11;poly(g,'#251728',[[-23,y+2],[-7,y-5+j],[-11,y+1],[9,y-7],[0,y+5],[-4,y+3],[-17,y+8]]);line(g,'#ff8690',-23,y+2,-7,y-5+j,1);}}}
  g.restore();
 }
 for(const f of s.fx){
  if(f.type==='afterimage')continue;
  const k=f.t/f.duration;g.globalAlpha=1-k;
  if(f.type==='number'){g.font='bold 10px monospace';g.textAlign='center';g.fillStyle='#fff0b0';g.strokeStyle='#392421';g.lineWidth=2;const yy=f.y-k*16;g.strokeText('-'+f.value,f.x,yy);g.fillText('-'+f.value,f.x,yy);}
  else if(f.type==='clash'||f.type==='perfect'||f.type==='counter'){
   const col=f.type==='clash'?'#ffe29a':'#a9f5ff';
   if(f.type==='clash')for(let i=0;i<12;i++){const a=i*Math.PI/6,r=4+k*22;line(g,col,f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,f.x+Math.cos(a)*(r+8),f.y+Math.sin(a)*(r+8),2);}
   g.font='bold 11px monospace';g.textAlign='center';g.fillStyle=col;g.strokeStyle='#17202b';g.lineWidth=2;
   const label=f.type==='clash'?'CLASH!':f.type==='perfect'?'PERFECT DODGE':'COUNTER!';g.strokeText(label,f.x,f.y-8-k*9);g.fillText(label,f.x,f.y-8-k*9);
  }
  else if(f.type==='guard'){for(let i=0;i<6;i++){const a=i*Math.PI/3,r=7+k*19;line(g,'#aee1ff',f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,f.x+Math.cos(a)*(r+5),f.y+Math.sin(a)*(r+5),2);}}
  else if(f.type==='hit'){for(let i=0;i<9;i++){const a=i*Math.PI*2/9,r=4+k*23;line(g,i%2?'#fff8bb':'#f9a456',f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,f.x+Math.cos(a)*(r+5),f.y+Math.sin(a)*(r+5),2);}}
  else rect(g,'#d6b99a',f.x-k*9,f.y-2,5,2);
  g.globalAlpha=1;
 }
 g.restore();
}

/* Modal and input. Input never leaks to the main life simulation. */
let modal=null;
function open(options={}){
 if(typeof document==='undefined'||modal||options.active?.()===false)return false;
 const match=createMatch(options),prevFocus=document.activeElement,body=document.body,oldOverflow=body.style.overflow;
 const host=document.createElement('div');host.className='shanks-duel-overlay';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','샹크스와 미호크의 결투');
 host.innerHTML=`<style>
 .shanks-duel-overlay{position:fixed;inset:0;z-index:2147483000;background:#0b1019f5;color:#fff2e0;display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;font-family:system-ui,sans-serif;overscroll-behavior:contain;touch-action:none}
 .shanks-duel-overlay *{box-sizing:border-box}
 .sd-panel{width:min(100%,780px);max-height:100%;display:flex;flex-direction:column;gap:7px;overflow:auto;touch-action:none}
 .sd-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:800}
 .sd-top button,.sd-result button,.sd-pause button{border:1px solid #88745c;background:#242937;color:#fff4db;border-radius:8px;padding:8px 13px;font-weight:800;cursor:pointer}
 .sd-health{display:grid;grid-template-columns:1fr 63px 1fr;gap:8px;align-items:center}
 .sd-name{display:flex;justify-content:space-between;font-size:12px;font-weight:800;gap:4px;margin-bottom:3px}
 .sd-bar{height:13px;border:2px solid #bc9c6c;background:#2a1c22;overflow:hidden;border-radius:4px}
 .sd-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#a9cc71,#55ae7b);transition:width .08s linear}
 .sd-enemy i{background:linear-gradient(90deg,#ce9b43,#b34d4d);margin-left:auto}
 .sd-clock{text-align:center;font-size:23px;color:#f6dbac;font-variant-numeric:tabular-nums;font-weight:900;line-height:1}
 .sd-clock small{display:block;font-size:10px;margin-top:3px;color:#bcb5aa;font-weight:700}
 .sd-stage{position:relative;overflow:hidden;border:2px solid #89765a;border-radius:7px;background:#26384b;line-height:0}
 .sd-stage canvas{display:block;width:100%;aspect-ratio:16/9;image-rendering:pixelated;image-rendering:crisp-edges;object-fit:contain}
 .sd-message{position:absolute;inset:0;display:grid;place-content:center;line-height:1.3;text-align:center;font-size:clamp(18px,5vw,34px);font-weight:900;text-shadow:0 2px 5px #080a11;pointer-events:none;padding:12px;background:#12162435}
 .sd-message[hidden],.sd-result[hidden],.sd-pause[hidden]{display:none}
 .sd-controls{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:4px 10px 4px 4px;min-height:118px;touch-action:none;user-select:none;-webkit-user-select:none}
 .sd-stick-zone{height:114px;min-width:104px;flex:1;position:relative;touch-action:none;user-select:none;-webkit-user-select:none}
 .sd-stick{width:104px;height:104px;border:2px solid #647480;background:radial-gradient(circle,#3b4757,#252c37);border-radius:50%;position:absolute;left:max(52px,calc(50% - 20px));top:50%;transform:translate(-50%,-50%);pointer-events:none;touch-action:none;color:#abb6bf}
 .sd-stick:before{content:'✥';position:absolute;inset:0;display:grid;place-items:center;font-size:58px;opacity:.45}
 .sd-knob{position:absolute;width:42px;height:42px;border:2px solid #b7c3ce;background:#536678;border-radius:50%;left:29px;top:29px;pointer-events:none;box-shadow:0 3px 5px #121621}
 .sd-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;min-width:0}
 .sd-act{width:clamp(60px,17vw,86px);height:clamp(60px,17vw,86px);display:flex;flex-direction:column;align-items:center;justify-content:center;flex:none;gap:2px;border:2px solid #767b87;border-radius:50%;background:#303c4b;color:#fff4dd;touch-action:none;user-select:none;font-size:12px;font-weight:900;padding:0;position:relative}
 .sd-act b{font-size:clamp(20px,5vw,28px);line-height:1}
 .sd-act.attack{border-color:#d5a36a;background:#774535}.sd-act.skill{border-color:#e18f9e;background:#683a56}
 .sd-act.active,.sd-act:active{filter:brightness(1.35);transform:scale(.96)}
 .sd-act.cool{opacity:.58}.sd-act span{font-size:10px;font-variant-numeric:tabular-nums}
 .sd-help{font-size:11px;text-align:center;color:#c4cbd3;line-height:1.4;margin:0}
 .sd-result,.sd-pause{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px;background:#121924e8;color:#fff5e0;padding:10px;line-height:1.3;text-align:center}
 .sd-result strong,.sd-pause strong{font-size:clamp(19px,5vw,32px)}.sd-result p{margin:0;font-size:13px}.sd-result button{background:#a66e35;color:#fff;border-color:#f2cd8a}
 @media (orientation:landscape) and (max-height:520px){
 .sd-panel{width:min(100%,calc((100dvh - 103px)*1.78 + 170px));gap:4px;position:relative}
 .sd-stage{width:calc(100% - 166px);align-self:center}
 .sd-controls{position:absolute;bottom:0;left:0;right:0;min-height:0;padding:0;pointer-events:none}
 .sd-stick-zone{width:82px;min-width:82px;height:100px;flex:none;pointer-events:auto}.sd-stick{width:78px;height:78px;left:50%;pointer-events:none}.sd-knob{width:34px;height:34px;left:20px;top:20px}
 .sd-actions{flex-direction:column;gap:4px;pointer-events:auto}.sd-act{width:46px;height:46px;font-size:9px}.sd-act b{font-size:17px}.sd-act span{font-size:8px}
 .sd-help{display:none}.sd-top button{padding:4px 10px}.sd-health{gap:5px}.sd-bar{height:10px}
 }
 @media(max-width:365px) and (orientation:portrait){.sd-controls{padding:2px;gap:5px}.sd-stick-zone{min-width:90px;height:100px}.sd-stick{width:90px;height:90px;left:max(45px,calc(50% - 20px))}.sd-knob{left:22px;top:22px}.sd-actions{gap:5px}.sd-act{width:58px;height:58px}}
 </style>
 <div class="sd-panel"><div class="sd-top"><span data-role="title">샹크스 · 미호크</span><button type="button" data-role="pause">일시정지</button></div>
 <div class="sd-health"><div><div class="sd-name"><span>샹크스</span><span data-role="hp1"></span></div><div class="sd-bar"><i data-role="bar1"></i></div></div><div class="sd-clock"><span data-role="time"></span><small data-role="round"></small></div><div><div class="sd-name"><span data-role="hp2"></span><span>미호크</span></div><div class="sd-bar sd-enemy"><i data-role="bar2"></i></div></div></div>
 <div class="sd-stage"><canvas width="384" height="216" aria-label="실시간 결투 경기장"></canvas><div class="sd-message" data-role="message"></div><div class="sd-pause" hidden><strong>일시정지</strong><button type="button" data-role="resume">계속 싸우기</button><button type="button" data-role="leave">결투 나가기</button></div><div class="sd-result" hidden><strong data-role="verdict"></strong><p data-role="detail"></p><button type="button" data-role="confirm">결과 반영하기</button></div></div>
 <div class="sd-controls"><div class="sd-stick-zone" role="group" aria-label="왼쪽 영역에서 터치하여 이동"><div class="sd-stick"><div class="sd-knob"></div></div></div><div class="sd-actions"><button type="button" class="sd-act" data-act="dash" aria-label="회피"><b>»</b>회피<span></span></button><button type="button" class="sd-act skill" data-act="skill" aria-label="필살기"><b>✦</b><em style="font-style:normal" data-role="skillName"></em><span></span></button><button type="button" class="sd-act attack" data-act="attack" aria-label="공격"><b>⚔</b>공격<span>연속 공격</span></button></div></div>
 <p class="sd-help">왼쪽 어디든 터치해 이동 · 방향키/WASD · 공격 Z · 회피 X · 필살기 C<br>공격 중에도 회피할 수 있습니다. 방향 입력 없이 회피하면 뒤로 빠집니다. 붉은 공격을 회피하고 푸른 방어는 강한 공격으로 돌파하세요.</p></div>`;
 const get=k=>host.querySelector('[data-role="'+k+'"]'),canvas=host.querySelector('canvas'),g=canvas.getContext('2d');
 if(!g)return false;
 g.imageSmoothingEnabled=false;
 get('title').textContent=({first:'사흘간의 첫 결투',rival:'라이벌 재대결',title:'세계 최강의 검사를 건 결투',retry:'세계 최강의 검사 재도전'})[match.c.kind];
 get('skillName').textContent=match.c.kamusari?'카무사리':'강력 참격';
 const stickZone=host.querySelector('.sd-stick-zone'),stick=host.querySelector('.sd-stick'),knob=host.querySelector('.sd-knob'),buttons=Object.fromEntries([...host.querySelectorAll('[data-act]')].map(el=>[el.dataset.act,el]));
 const resultBox=host.querySelector('.sd-result'),pauseBox=host.querySelector('.sd-pause'),keys=new Set(),heldPointers=new Set(),listeners=[];
 let frame=0,last=0,acc=0,paused=false,closed=false,stickId=null,joyX=0,joyY=0,originX=0,originY=0,joyR=32,shown=false;
 const on=(el,event,fn,opt)=>{el.addEventListener(event,fn,opt);listeners.push(()=>el.removeEventListener(event,fn,opt));};
 function resetStick(){
  const id=stickId;stickId=null;joyX=joyY=0;stick.style.left='';stick.style.top='';knob.style.transform='';
  if(id!==null&&stickZone.hasPointerCapture?.(id))stickZone.releasePointerCapture(id);
 }
 function release(){keys.clear();heldPointers.clear();resetStick();resetInput(match);Object.values(buttons).forEach(b=>b.classList.remove('active'));}
 function cleanup(confirm){
  if(closed)return;closed=true;cancelAnimationFrame(frame);listeners.splice(0).forEach(fn=>fn());release();
  host.remove();body.style.overflow=oldOverflow;modal=null;
  if(confirm){options.onFinish?.(result(match));}
  else options.onClose?.();
  if(prevFocus?.isConnected&&!confirm)prevFocus.focus();
 }
 function pause(v){if(closed||match.phase==='finished')return;paused=v;release();pauseBox.hidden=!v;get('pause').disabled=v;last=0;acc=0;if(v)get('resume').focus();}
 function movement(){
  if(paused)return;
  const has=(...k)=>k.some(x=>keys.has(x));
  input(match,{x:joyX+(has('arrowright','d')?1:0)-(has('arrowleft','a')?1:0),y:joyY+(has('arrowdown','s')?1:0)-(has('arrowup','w')?1:0),attack:heldPointers.size>0||has('z','j',' ')});
 }
 function joystick(e){
  const v=joystickVector(e.clientX-originX,e.clientY-originY,joyR);joyX=v.x;joyY=v.y;
  knob.style.transform='translate('+Math.round(joyX*joyR)+'px,'+Math.round(joyY*joyR)+'px)';movement();
 }
 on(stickZone,'pointerdown',e=>{
  if(stickId!==null||paused||match.phase==='finished'||e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();
  const r=stickZone.getBoundingClientRect(),size=stick.getBoundingClientRect().width;
  stickId=e.pointerId;originX=e.clientX;originY=e.clientY;joyR=Math.max(22,size*.31);
  // The thumb can start anywhere in the left control area; release always recentres.
  stick.style.left=clamp(e.clientX-r.left,size/2,Math.max(size/2,r.width-size/2))+'px';
  stick.style.top=clamp(e.clientY-r.top,size/2,Math.max(size/2,r.height-size/2))+'px';
  stickZone.setPointerCapture(e.pointerId);joystick(e);
 });
 on(stickZone,'pointermove',e=>{if(stickId===e.pointerId)joystick(e);});
 const endStick=e=>{if(stickId===e.pointerId){resetStick();movement();}};
 for(const e of ['pointerup','pointercancel','lostpointercapture'])on(stickZone,e,endStick);
 for(const [act,b] of Object.entries(buttons)){
  on(b,'pointerdown',e=>{if(paused||match.phase==='finished'||e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('active');if(act==='attack')heldPointers.add(e.pointerId);input(match,{[act+'Press']:true});movement();});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])on(b,event,e=>{heldPointers.delete(e.pointerId);b.classList.remove('active');movement();});
  on(b,'click',e=>{if(e.detail===0&&!paused)input(match,{[act+'Press']:true});});
 }
 const controls=new Set(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','z','j',' ','x','k','shift','c','l','escape']);
 on(window,'keydown',e=>{const k=e.key.toLowerCase();if(k==='tab'){const focusable=[...host.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length);if(focusable.length){const i=focusable.indexOf(document.activeElement);focusable[(i+(e.shiftKey?-1:1)+focusable.length)%focusable.length].focus();e.preventDefault();e.stopImmediatePropagation();}return;}if(!controls.has(k))return;if(k===' '&&e.target?.closest('button')&&(paused||match.phase==='finished'))return;e.preventDefault();e.stopImmediatePropagation();
  if(k==='escape'){if(!e.repeat)pause(!paused);return;}if(paused)return;
  keys.add(k);movement();if(e.repeat)return;if(['z','j',' '].includes(k))input(match,{attackPress:true});if(['x','k','shift'].includes(k))input(match,{dashPress:true});if(['c','l'].includes(k))input(match,{skillPress:true});
 },true);
 on(window,'keyup',e=>{const k=e.key.toLowerCase();if(controls.has(k)){keys.delete(k);movement();if(k===' '&&e.target?.closest('button')&&(paused||match.phase==='finished'))return;e.preventDefault();e.stopImmediatePropagation();}},true);
 on(window,'blur',()=>pause(true));
 on(document,'visibilitychange',()=>{if(document.hidden)pause(true);});
 on(host,'contextmenu',e=>e.preventDefault());
 on(get('pause'),'click',()=>pause(true));on(get('resume'),'click',()=>pause(false));on(get('leave'),'click',()=>cleanup(false));
 on(get('confirm'),'click',()=>{if(match.phase==='finished'&&validResult(result(match),match.c.rounds))cleanup(true);});
 function hud(){
  const p=match.player,e=match.enemy;get('hp1').textContent=p.hp+' / '+p.maxHp;get('hp2').textContent=e.hp+' / '+e.maxHp;
  get('bar1').style.width=p.hp/p.maxHp*100+'%';get('bar2').style.width=e.hp/e.maxHp*100+'%';
  get('time').textContent=String(Math.ceil(match.time)).padStart(2,'0');
  const w=match.results.filter(r=>r.winner==='player').length,l=match.results.filter(r=>r.winner==='enemy').length;
  get('round').textContent=match.c.rounds>1?match.round+' / '+match.c.rounds+' · '+w+':'+l:'ROUND 1';
  for(const [act,cd] of [['dash',p.dashCD],['skill',p.skillCD]]){buttons[act].classList.toggle('cool',cd>0);buttons[act].querySelector('span').textContent=cd>0?cd.toFixed(1)+'초':'준비';}
  buttons.attack.querySelector('span').textContent=p.counter>0?'반격 강화':'연속 공격';
  const msg=get('message');msg.hidden=match.phase==='play'||match.phase==='finished';
  if(match.phase==='ready')msg.textContent='ROUND '+match.round+' · 시작!';
  else if(match.phase==='between')msg.textContent=({player:'라운드 승리',enemy:'라운드 패배',draw:'라운드 무승부'})[match.results.at(-1)?.winner]+' — 다음 라운드';
  if(match.phase==='finished'&&!shown){shown=true;resultBox.hidden=false;get('pause').disabled=true;release();
   get('verdict').textContent=w>l?'승리':w<l?'패배':'무승부';
   get('detail').textContent=match.c.rounds>1?w+'승 '+l+'패 '+(match.results.length-w-l)+'무 · 결투 종료':'샹크스 '+p.hp+'/'+p.maxHp+' · 미호크 '+e.hp+'/'+e.maxHp;
   get('confirm').focus();
  }
 }
 function loop(ts){
  if(closed)return;if(options.active?.()===false){cleanup(false);return;}
  if(!last)last=ts;const delta=Math.min(.1,(ts-last)/1000);last=ts;
  if(!paused){acc+=delta;while(acc>=DT){movement();step(match,DT);acc-=DT;}}
  render(g,match);hud();frame=requestAnimationFrame(loop);
 }
 body.style.overflow='hidden';body.append(host);modal={close:()=>cleanup(false)};get('pause').focus();render(g,match);hud();frame=requestAnimationFrame(loop);return true;
}
root.ShanksDuel={open,createMatch,step,input,resetInput,result,validResult,render,normalize,joystickVector,FIELD,moves,close:()=>modal?.close()};
if(typeof module==='object'&&module.exports)module.exports=root.ShanksDuel;
})(typeof globalThis!=='undefined'?globalThis:this);
