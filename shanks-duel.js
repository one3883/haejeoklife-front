/* Shanks story — standalone real-time belt-scroll sword duel.
   Original pixel art and combat engine. No dependencies or shared battle state. */
(function(root){
'use strict';
const W=384,H=216,FIELD={left:25,right:359,top:112,bottom:193},DT=1/60;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),n=(v,d=0)=>Number.isFinite(v)?v:d;
const configs={
 first:{time:25,hp:100,enemyHp:104,enemyDamage:0.93,react:.72,rounds:3},
 rival:{time:48,hp:115,enemyHp:152,enemyDamage:1.04,react:.53,rounds:1},
 title:{time:55,hp:120,enemyHp:186,enemyDamage:1.13,react:.39,rounds:1},
 retry:{time:55,hp:127,enemyHp:186,enemyDamage:1.13,react:.39,rounds:1}
};
function normalize(options={}){
 const kind=Object.hasOwn(configs,options.kind)?options.kind:'first',base=configs[kind];
 const sword=clamp(n(options.sword,45),0,100),combat=clamp(n(options.combat,45),0,100),haki=clamp(n(options.haki,35),0,100),health=clamp(n(options.health,90),1,100);
 return {...base,kind,rounds:kind==='first'?clamp(Math.trunc(n(options.rounds,3)),1,3):1,
 oneArm:!!options.oneArm,kamusari:!!options.kamusari,
 hp:Math.round(base.hp*(.83+health*.0017)),power:.85+sword*.0026+combat*.0015,
 skillPower:.95+haki*.003, speed:83+combat*.12, stage:kind==='first'?0:kind==='rival'?1:2};
}
const moves={
 slash1:{wind:.13,active:.13,end:.22,reach:35,depth:19,damage:13,push:8,stun:.2},
 slash2:{wind:.11,active:.15,end:.24,reach:39,depth:20,damage:15,push:10,stun:.22},
 slash3:{wind:.19,active:.16,end:.33,reach:46,depth:24,damage:21,push:18,stun:.31},
 skill:{wind:.34,active:.18,end:.36,reach:57,depth:26,damage:28,push:22,stun:.38},
 cut:{wind:.39,active:.15,end:.34,reach:47,depth:23,damage:16,push:12,stun:.22},
 heavy:{wind:.70,active:.20,end:.50,reach:66,depth:29,damage:27,push:25,stun:.34},
 wave:{wind:.83,active:.12,end:.45,reach:0,depth:0,damage:24,push:20,stun:.32},
 guard:{wind:.12,active:.34,end:.06,reach:0,depth:0,damage:0,push:0,stun:0},
 dash:{wind:0,active:.23,end:.10,reach:0,depth:0,damage:0,push:0,stun:0}
};
function fighter(id,x,y,hp){
 return {id,x,y,hp,maxHp:hp,face:id==='shanks'?1:-1,move:null,walking:false,stun:0,flash:0,invul:0,dashCD:0,skillCD:0,combo:0,comboTimer:0,buffer:0,dx:0,dy:0};
}
function createMatch(options={}){
 const c=normalize(options),s={c,round:0,results:[],phase:'ready',phaseTime:.9,time:c.time,elapsed:0,player:null,enemy:null,projectiles:[],fx:[],shake:0,aiWait:.35,aiCount:0,aiLane:1,guardCD:0,enemyPressure:0,held:{x:0,y:0,attack:false},queue:{dash:false,skill:false,attack:false}};
 startRound(s);
 return s;
}
function resetInput(s){s.held={x:0,y:0,attack:false};s.queue={dash:false,skill:false,attack:false};}
function startRound(s){
 s.round++;s.time=s.c.time;s.phase='ready';s.phaseTime=.9;
 s.player=fighter('shanks',84,151,s.c.hp);
 s.enemy=fighter('mihawk',300,151,s.c.enemyHp+(s.c.kind==='first'?(s.round-1)*5:0));
 s.projectiles=[];s.fx=[];s.shake=0;s.aiWait=.35;s.aiCount=0;s.guardCD=0;s.enemyPressure=0;s.aiLane=s.round%2?1:-1;resetInput(s);
}
function input(s,values){
 if(s.phase!=='play')return;
 if(values.x!==undefined)s.held.x=clamp(n(values.x),-1,1);
 if(values.y!==undefined)s.held.y=clamp(n(values.y),-1,1);
 if(values.attack!==undefined)s.held.attack=!!values.attack;
 for(const k of ['dash','skill','attack'])if(values[k+'Press'])s.queue[k]=true;
}
function bound(f){f.x=clamp(f.x,FIELD.left,FIELD.right);f.y=clamp(f.y,FIELD.top,FIELD.bottom);}
function walk(f,x,y,speed,dt){
 const len=Math.hypot(x,y);if(len>1){x/=len;y/=len;}
 f.x+=x*speed*dt;f.y+=y*speed*.73*dt;f.walking=len>.05;bound(f);
}
function begin(f,id,dx=0,dy=0){
 f.move={id,t:0,hit:false,launched:false};f.walking=false;
 if(id==='dash'){const len=Math.hypot(dx,dy)||1;f.dx=dx/len;f.dy=dy/len;f.dashCD=1.12;f.invul=.24;f.combo=0;f.comboTimer=0;}
 if(id==='skill'){f.skillCD=6.5;f.combo=0;f.comboTimer=0;}
}
function effect(s,type,x,y,face=1,value=0){s.fx.push({type,x,y,face,value,t:0,duration:type==='number'?.65:type==='dust'?.23:.33});}
function damage(s,target,attacker,amount,def){
 if(target.invul>0||target.hp<=0)return false;
 const isEnemy=target===s.enemy,mode=target.move?.id,breakGuard=def===moves.skill||def===moves.slash3||def===moves.wave;
 const hardGuard=isEnemy&&mode==='guard'&&target.move.t>=moves.guard.wind;
 if(hardGuard&&!breakGuard){
  target.hp=Math.max(1,target.hp-Math.max(1,Math.round(amount*.12)));
  effect(s,'guard',target.x,target.y-29,target.face);s.enemyPressure=0;return true;
 }
 // Later duels: powerful telegraphed swings cannot be interrupted by every light hit.
 // Repeated light hits build pressure and trigger a visible guard/counter.
 const armor=isEnemy&&s.c.kind!=='first'&&['heavy','wave'].includes(mode)&&!breakGuard;
 if(isEnemy)s.enemyPressure=clamp(s.enemyPressure+1,0,4);
 target.hp=Math.max(0,target.hp-Math.max(1,Math.round(amount*(armor?.74:1))));
 if(!armor){
  target.stun=Math.max(target.stun,def.stun);target.move=null;target.buffer=0;target.combo=0;target.comboTimer=0;
  target.x+=attacker.face*def.push;bound(target);
 }
 target.flash=.17;target.invul=.10;
 s.shake=Math.max(s.shake,def.damage>=24?.16:.075);
 effect(s,'hit',target.x,target.y-29,attacker.face);effect(s,'number',target.x,target.y-58,1,Math.round(amount*(armor?.74:1)));
 return true;
}
function strike(s,f,other,def){
 const dx=(other.x-f.x)*f.face,dy=Math.abs(other.y-f.y);
 if(dx>=-8&&dx<=def.reach&&dy<=def.depth){
  const dmg=def.damage*(f===s.player?s.c.power*(f.move.id==='skill'?s.c.skillPower:1):s.c.enemyDamage);
  return damage(s,other,f,dmg,def);
 }
 return false;
}
function updateFighter(s,f,other,dt){
 for(const k of ['stun','flash','invul','dashCD','skillCD','comboTimer','buffer'])f[k]=Math.max(0,f[k]-dt);
 if(!f.comboTimer)f.combo=0;
 f.walking=false;if(!f.move)return;
 const m=f.move,d=moves[m.id];m.t+=dt;
 if(m.id==='dash'){
  if(m.t<=d.active){walk(f,f.dx,f.dy,218,dt);if(Math.floor(m.t*30)!==Math.floor((m.t-dt)*30))effect(s,'dust',f.x-f.dx*9,f.y);}
 }else if(m.id!=='guard'&&m.t>=d.wind&&m.t<d.wind+d.active){
  if(!m.launched&&(m.id==='wave'||m.id==='skill')){
   m.launched=true;
   s.projectiles.push({owner:f,x:f.x+f.face*28,y:f.y,face:f.face,t:0,life:m.id==='skill'?.42:.94,speed:m.id==='skill'?205:155,damage:m.id==='skill'?Math.round(23*s.c.power*s.c.skillPower):Math.round(24*s.c.enemyDamage),hit:false,id:m.id});
  }
  if(!m.hit&&m.id!=='wave'){
   m.hit=true;const hit=strike(s,f,other,d);
   // A skill hits only once even if both the sword and its travelling arc overlap.
   if(m.id==='skill'&&hit){const proj=s.projectiles.at(-1);if(proj?.owner===f)proj.hit=true;}
  }
 }
 if(f.move===m&&m.t>=d.wind+d.active+d.end){
  if(/^slash/.test(m.id)){f.combo=Number(m.id.at(-1))%3;f.comboTimer=.55;}
  f.move=null;
  if(f===s.enemy&&m.id==='guard'&&f.hp>0){begin(f,'heavy');s.aiWait=s.c.react;return;}
 }
}
function playerTurn(s,dt){
 const f=s.player,e=s.enemy,q=s.queue,h=s.held;
 if(q.attack)f.buffer=.25;
 if(!f.move&&f.stun<=0){
  if(Math.abs(e.x-f.x)>3)f.face=e.x>f.x?1:-1;
  if(q.dash&&f.dashCD<=0){begin(f,'dash',h.x||h.y?h.x:f.face,h.y);}
  else if(q.skill&&f.skillCD<=0){begin(f,'skill');}
  else if(h.attack||f.buffer>0){begin(f,'slash'+(f.combo+1));f.buffer=0;}
  else walk(f,h.x,h.y,s.c.speed,dt);
 }
 q.dash=q.skill=q.attack=false;
}
function enemyTurn(s,dt){
 const f=s.enemy,p=s.player;
 s.guardCD=Math.max(0,s.guardCD-dt);
 if(f.move||f.stun>0)return;
 const dx=p.x-f.x,dy=p.y-f.y,ax=Math.abs(dx),ay=Math.abs(dy);
 if(ax>3)f.face=dx>0?1:-1;
 s.aiWait-=dt;
 const close=ax<51&&ay<25,playerWind=p.move&&p.move.id!=='dash'&&p.move.t<moves[p.move.id].wind;
 // Guard is unlocked after consecutive hits, not by reading input.
 if(s.c.kind!=='first'&&close&&s.enemyPressure>=2&&s.guardCD<=0){
  s.enemyPressure=0;s.guardCD=3.2;begin(f,'guard');return;
 }
 // Telegraph first; no instantaneous AI hit or input-perfect counter.
 if(s.aiWait<=0){
  if(close){
   s.aiCount++;
   if(playerWind&&f.dashCD<=0&&s.c.kind!=='first'&&s.aiCount%4===0){
    begin(f,'dash',-f.face*.35,s.aiLane);s.aiLane*=-1;s.aiWait=.8;return;
   }
   begin(f,s.aiCount%3===0?'heavy':'cut');s.aiWait=s.c.react+(s.aiCount%2)*.17;return;
  }
  if(ax>65&&ay<18&&s.aiCount%3===2&&s.c.kind!=='first'){
   s.aiCount++;begin(f,'wave');s.aiWait=.8;return;
  }
 }
 // Move along the depth axis first if the player is out of the blade's lane.
 const vx=ax>37?Math.sign(dx):ax<22?-Math.sign(dx)*.58:0,vy=ay>9?Math.sign(dy):0;
 walk(f,vx,vy,s.c.kind==='first'?64+s.round*3:s.c.kind==='rival'?76:83,dt);
}
function resolveProjectiles(s,dt){
 for(const q of s.projectiles){
  q.t+=dt;q.x+=q.face*q.speed*dt;
  const target=q.owner===s.player?s.enemy:s.player;
  if(!q.hit&&Math.abs(q.x-target.x)<16&&Math.abs(q.y-target.y)<15){
   if(damage(s,target,{face:q.face},q.damage,moves.wave))q.hit=true;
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
function finishRound(s){
 const p=s.player,e=s.enemy,pr=p.hp/p.maxHp,er=e.hp/e.maxHp;
 const winner=Math.abs(pr-er)<.005?'draw':pr>er?'player':'enemy';
 s.results.push({winner,playerHp:p.hp,enemyHp:e.hp,playerMax:p.maxHp,enemyMax:e.maxHp,time:Math.max(0,Math.round(s.time*10)/10)});
 s.phase=s.round>=s.c.rounds?'finished':'between';s.phaseTime=1.65;resetInput(s);
}
function step(s,dt=DT){
 dt=clamp(n(dt,DT),0,.05);
 if(s.phase==='finished')return s;
 s.elapsed+=dt;s.shake=Math.max(0,s.shake-dt);
 s.fx=s.fx.filter(f=>(f.t+=dt)<f.duration);
 if(s.phase==='ready'||s.phase==='between'){
  s.phaseTime-=dt;if(s.phaseTime<=0){if(s.phase==='between')startRound(s);else s.phase='play';}return s;
 }
 s.time=Math.max(0,s.time-dt);
 updateFighter(s,s.player,s.enemy,dt);updateFighter(s,s.enemy,s.player,dt);
 if(s.player.hp>0&&s.enemy.hp>0){
  playerTurn(s,dt);enemyTurn(s,dt);separate(s.player,s.enemy);resolveProjectiles(s,dt);
 }
 if(s.time<=0||s.player.hp<=0||s.enemy.hp<=0)finishRound(s);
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
function shanksSprite(g,pose,frame,oneArm){
 const walking=pose==='walk',swing=pose.startsWith('attack'),wind=pose==='wind',dash=pose==='dash',hit=pose==='hit';
 const stride=walking?(frame%2?5:-5):dash?7:swing?3:0,bob=walking&&frame%2?1:pose==='idle'&&frame%2?1:0,lean=dash?5:hit?-3:0;
 g.save();g.translate(lean,bob);
 // dark flowing cloak behind the open shirt
 poly(g,ink,[[-12,-42],[-20,-36],[-20-stride,-8],[-14-stride,-3],[-4,-11],[10,-7],[12,-37],[6,-44]]);
 poly(g,'#252535',[[-11,-40],[-18,-34],[-18-stride,-10],[-14-stride,-7],[-7,-13],[-5,-38]]);
 poly(g,'#494052',[[-16,-34],[-15-stride,-12],[-11-stride,-10],[-13,-34]]);
 poly(g,'#74333d',[[5,-41],[10,-37],[10,-10],[5,-14],[2,-36]]);
 // separated legs, cropped patterned trousers and sandals
 poly(g,ink,[[-10,-26],[10,-26],[11,-13],[4+stride,-6],[4+stride,-2],[-3+stride,-2],[-4,-14],[-5-stride,-7],[-5-stride,-2],[-13-stride,-2],[-13-stride,-7],[-10,-16]]);
 poly(g,'#766255',[[-9,-24],[-2,-24],[-4,-14],[-6-stride,-8],[-11-stride,-9],[-10,-17]]);
 poly(g,'#b69a72',[[1,-24],[8,-24],[9,-15],[3+stride,-8],[-1+stride,-9],[1,-15]]);
 rect(g,'#493c37',-8,-21,3,3);rect(g,'#644e43',4,-18,2,3);rect(g,skin,-11-stride,-8,5,5);rect(g,lit,-1+stride,-8,4,5);
 rect(g,ink,-13-stride,-3,10,3);rect(g,ink,-3+stride,-3,10,3);rect(g,'#7e4d2c',-12-stride,-3,7,1);rect(g,'#7e4d2c',-2+stride,-3,7,1);
 // torso with deep collar, white shirt, red sash
 poly(g,ink,[[-9,-44],[7,-43],[13,-37],[10,-25],[7,-23],[-10,-24],[-13,-35]]);
 poly(g,'#e0dfcf',[[-8,-42],[6,-42],[10,-36],[8,-28],[-8,-27],[-10,-35]]);
 poly(g,skin,[[-4,-43],[5,-41],[3,-36],[0,-32],[-5,-38]]);
 poly(g,'#faf3df',[[-9,-41],[-5,-37],[-3,-29],[-9,-29],[-11,-35]]);
 poly(g,'#9da7ac',[[6,-39],[9,-36],[7,-30],[4,-29],[5,-34]]);
 rect(g,'#913843',-10,-28,20,5);rect(g,'#d05349',-8,-28,16,2);rect(g,ink,-1,-26,5,2);
 // left arm or folded empty cloak; right sword hand is animated.
 if(!oneArm){poly(g,ink,[[-12,-40],[-17,-34],[-17,-26],[-12,-23],[-8,-28],[-11,-34]]);poly(g,'#d6d4c5',[[-12,-38],[-15,-34],[-15,-29],[-11,-29],[-10,-34]]);rect(g,skin,-15,-29,4,6);}
 else{poly(g,'#3b3949',[[-12,-40],[-15,-36],[-13,-33],[-9,-36]]);rect(g,'#77727b',-14,-36,2,2);}
 let hand=swing?(pose==='attack2'?[15,-25]:pose==='attack3'?[20,-39]:pose==='attackSkill'?[18,-37]:[18,-32]):wind?[5,-48]:dash?[14,-27]:[13,-28];
 if(hit)hand=[7,-25];
 blade(g,'shanks',...hand,swing?(pose==='attack2'?.42:pose==='attack3'?-.89:pose==='attackSkill'?-.50:-.32):wind?-1.95:dash?.25:.79);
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
 const walking=pose==='walk',swing=pose.startsWith('attack'),wind=pose==='wind',dash=pose==='dash',hit=pose==='hit';
 const stride=walking?(frame%2?4:-4):dash?6:swing?4:0,bob=walking&&frame%2?1:pose==='idle'&&frame%2?1:0;
 g.save();g.translate(dash?4:hit?-3:0,bob);
 // long wine-lined coat and gold-trimmed vest
 poly(g,ink,[[-10,-43],[-17,-38],[-20-stride,-11],[-16-stride,-4],[-5,-11],[4,-4],[15,-9],[14,-34],[8,-44]]);
 poly(g,'#30273a',[[-12,-40],[-15,-36],[-18-stride,-12],[-15-stride,-7],[-9,-13],[-5,-37]]);
 poly(g,'#753341',[[8,-40],[12,-35],[13,-11],[5,-7],[1,-27],[4,-38]]);
 poly(g,'#ad4556',[[10,-36],[11,-14],[8,-10],[8,-28]]);
 // slim ivory trousers / long boots
 poly(g,ink,[[-10,-26],[10,-26],[11,-16],[5+stride,-9],[7+stride,-2],[-1+stride,-1],[-5,-13],[-6-stride,-9],[-7-stride,-1],[-15-stride,-1],[-13-stride,-11],[-11,-17]]);
 poly(g,'#d6c5b4',[[-8,-25],[-2,-25],[-4,-15],[-8-stride,-11],[-11-stride,-12],[-10,-17]]);
 poly(g,'#af9b8d',[[1,-24],[8,-24],[8,-17],[3+stride,-10],[-1+stride,-11],[1,-16]]);
 poly(g,'#38333e',[[-12-stride,-11],[-7-stride,-11],[-8-stride,-4],[-13-stride,-3],[-13-stride,-7]]);
 poly(g,'#443846',[[0+stride,-10],[5+stride,-11],[5+stride,-4],[2+stride,-3],[-1+stride,-6]]);
 rect(g,ink,-16-stride,-3,10,3);rect(g,ink,-1+stride,-3,10,3);rect(g,'#84716a',-13-stride,-8,4,1);rect(g,'#84716a',1+stride,-7,4,1);
 poly(g,ink,[[-10,-44],[7,-43],[13,-37],[10,-25],[-10,-25],[-13,-36]]);
 poly(g,'#7c293a',[[-10,-42],[-5,-40],[-4,-30],[-9,-27],[-11,-35]]);
 poly(g,'#7f3046',[[6,-41],[11,-37],[8,-27],[4,-29],[4,-36]]);
 poly(g,skin,[[-5,-43],[5,-42],[6,-35],[2,-29],[-4,-31],[-6,-38]]);
 poly(g,'#e4a77d',[[-3,-41],[4,-41],[3,-35],[-3,-36]]);
 rect(g,'#c69b61',-6,-40,1,10);rect(g,'#c69b61',6,-40,1,11);rect(g,'#4a2932',-10,-28,20,4);
 rect(g,'#dbb568',0,-38,2,6);rect(g,'#dbb568',-2,-36,6,2);
 // rear sleeve and forward arm; large cruciform sword follows the blade pose
 poly(g,ink,[[-11,-40],[-17,-35],[-16,-27],[-12,-24],[-8,-29],[-10,-34]]);
 poly(g,'#933c50',[[-12,-38],[-15,-34],[-14,-28],[-11,-29],[-10,-34]]);rect(g,skin,-15,-29,4,5);
 let hand=swing?(pose==='attack3'?[19,-39]:pose==='attackSkill'?[22,-33]:[19,-33]):wind?[3,-50]:dash?[12,-26]:[12,-28];if(hit)hand=[8,-26];
 blade(g,'mihawk',...hand,swing?(pose==='attack3'?.35:pose==='attackSkill'?-.05:-.30):wind?-1.73:dash?.2:.68);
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
 const key=[id,pose,frame%2,!!oneArm].join(':');
 if(typeof document==='undefined'){(id==='shanks'?shanksSprite:mihawkSprite)(g,pose,frame,oneArm);return;}
 let c=spriteCache.get(key);
 if(!c){c=document.createElement('canvas');c.width=160;c.height=112;const ctx=c.getContext('2d');ctx.translate(72,93);(id==='shanks'?shanksSprite:mihawkSprite)(ctx,pose,frame%2,oneArm);spriteCache.set(key,c);}
 g.drawImage(c,-72,-93);
}
function poseFor(f){
 if(f.stun>0)return 'hit';if(f.move){if(f.move.id==='dash')return 'dash';return f.move.id==='guard'?'wind':f.move.t<moves[f.move.id].wind?'wind':({slash2:'attack2',slash3:'attack3',skill:'attackSkill',heavy:'attack3',wave:'attackSkill'})[f.move.id]||'attack';}
 return f.walking?'walk':'idle';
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
function drawFighter(g,s,f){
 g.save();g.translate(Math.round(f.x),Math.round(f.y));g.fillStyle='#14162266';g.beginPath();g.ellipse(0,-1,15,4,0,0,Math.PI*2);g.fill();
 g.scale(f.face,1);
 const pose=poseFor(f),frame=Math.floor(s.elapsed*(f.walking?10:2));
 if(f.move?.id==='dash'){g.globalAlpha=.25;g.save();g.translate(-13,0);sprite(g,f.id,pose,frame,s.c.oneArm);g.restore();g.globalAlpha=1;}
 if(f.flash>0&&Math.floor(f.flash*40)%2)g.globalAlpha=.58;
 sprite(g,f.id,pose,frame,s.c.oneArm);g.globalAlpha=1;
 if(f.move?.id==='guard'){
  poly(g,'#a4d7e9',[[1,-53],[21,-50],[27,-38],[24,-18],[9,-13],[18,-31],[17,-45]]);
  rect(g,'#c6e4fc',-3,-90,6,2);
 }else if(f.move&&f.move.id!=='dash'){
  const m=f.move,d=moves[m.id],enemy=f===s.enemy;
  if(m.t<d.wind&&enemy){
   // Enemy telegraph: projected attack lane plus pulsing exclamation.
   g.globalAlpha=.26+Math.sin(s.elapsed*20)*.08;
   const depth=m.id==='wave'?30:d.depth;rect(g,'#ff6554',0,-depth/2,d.reach||150,depth);g.globalAlpha=1;
   rect(g,'#ffd4a1',-1,-90,3,6);rect(g,'#ffd4a1',-1,-82,3,2);
  }
  if(m.t>=d.wind&&m.t<d.wind+d.active+.07&&m.id!=='wave'){
   const r=d.reach||35,col=enemy?'#a3f4d1':m.id==='skill'&&s.c.kamusari?'#ff747c':'#fff0c1';
   poly(g,col,[[4,-48],[r-8,-51],[r+4,-41],[r+1,-27],[r-11,-13],[7,-9],[r-8,-26],[r-5,-40]]);
   poly(g,'#f9fff0',[[r-6,-50],[r+2,-41],[r,-34],[r-7,-20],[r-9,-26],[r-3,-40]]);
  }
 }
 g.restore();
 // overhead marker distinguishes the controlled fighter from the opponent.
 if(f===s.player)poly(g,'#92e2ff',[[f.x-4,f.y-77],[f.x+4,f.y-77],[f.x,f.y-72]]);
}
function render(g,s){
 g.clearRect(0,0,W,H);g.save();
 if(s.shake>0)g.translate(Math.round(Math.sin(s.elapsed*114)*s.shake*15),0);
 arena(g,s.c.stage,s.elapsed);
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
  const k=f.t/f.duration;g.globalAlpha=1-k;
  if(f.type==='number'){g.font='bold 10px monospace';g.textAlign='center';g.fillStyle='#fff0b0';g.strokeStyle='#392421';g.lineWidth=2;const yy=f.y-k*16;g.strokeText('-'+f.value,f.x,yy);g.fillText('-'+f.value,f.x,yy);}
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
 .sd-controls{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:4px 10px;min-height:108px;touch-action:none;user-select:none;-webkit-user-select:none}
 .sd-stick{width:104px;height:104px;border:2px solid #647480;background:radial-gradient(circle,#3b4757,#252c37);border-radius:50%;position:relative;flex:none;touch-action:none;color:#abb6bf}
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
 .sd-stick{width:78px;height:78px;pointer-events:auto}.sd-knob{width:34px;height:34px;left:20px;top:20px}
 .sd-actions{flex-direction:column;gap:4px;pointer-events:auto}.sd-act{width:46px;height:46px;font-size:9px}.sd-act b{font-size:17px}.sd-act span{font-size:8px}
 .sd-help{display:none}.sd-top button{padding:4px 10px}.sd-health{gap:5px}.sd-bar{height:10px}
 }
 @media(max-width:365px) and (orientation:portrait){.sd-controls{padding:2px;gap:5px}.sd-stick{width:90px;height:90px}.sd-knob{left:22px;top:22px}.sd-actions{gap:5px}.sd-act{width:58px;height:58px}}
 </style>
 <div class="sd-panel"><div class="sd-top"><span data-role="title">샹크스 · 미호크</span><button type="button" data-role="pause">일시정지</button></div>
 <div class="sd-health"><div><div class="sd-name"><span>샹크스</span><span data-role="hp1"></span></div><div class="sd-bar"><i data-role="bar1"></i></div></div><div class="sd-clock"><span data-role="time"></span><small data-role="round"></small></div><div><div class="sd-name"><span data-role="hp2"></span><span>미호크</span></div><div class="sd-bar sd-enemy"><i data-role="bar2"></i></div></div></div>
 <div class="sd-stage"><canvas width="384" height="216" aria-label="실시간 결투 경기장"></canvas><div class="sd-message" data-role="message"></div><div class="sd-pause" hidden><strong>일시정지</strong><button type="button" data-role="resume">계속 싸우기</button><button type="button" data-role="leave">결투 나가기</button></div><div class="sd-result" hidden><strong data-role="verdict"></strong><p data-role="detail"></p><button type="button" data-role="confirm">결과 반영하기</button></div></div>
 <div class="sd-controls"><div class="sd-stick" role="group" aria-label="이동 조이스틱"><div class="sd-knob"></div></div><div class="sd-actions"><button type="button" class="sd-act" data-act="dash" aria-label="회피"><b>»</b>회피<span></span></button><button type="button" class="sd-act skill" data-act="skill" aria-label="필살기"><b>✦</b><em style="font-style:normal" data-role="skillName"></em><span></span></button><button type="button" class="sd-act attack" data-act="attack" aria-label="공격"><b>⚔</b>공격<span>연속 공격</span></button></div></div>
 <p class="sd-help">이동: 조이스틱 / 방향키·WASD · 공격: Z · 회피: X · 필살기: C<br>붉은 공격 범위는 회피하고 푸른 방어 자세는 필살기 또는 연속 공격의 마지막 타격으로 돌파하세요. 시간 종료 시 남은 체력 비율로 판정합니다.</p></div>`;
 const get=k=>host.querySelector('[data-role="'+k+'"]'),canvas=host.querySelector('canvas'),g=canvas.getContext('2d');
 if(!g)return false;
 g.imageSmoothingEnabled=false;
 get('title').textContent=({first:'사흘간의 첫 결투',rival:'라이벌 재대결',title:'세계 최강의 검사를 건 결투',retry:'세계 최강의 검사 재도전'})[match.c.kind];
 get('skillName').textContent=match.c.kamusari?'카무사리':'강력 참격';
 const stick=host.querySelector('.sd-stick'),knob=host.querySelector('.sd-knob'),buttons=Object.fromEntries([...host.querySelectorAll('[data-act]')].map(el=>[el.dataset.act,el]));
 const resultBox=host.querySelector('.sd-result'),pauseBox=host.querySelector('.sd-pause'),keys=new Set(),heldPointers=new Set(),listeners=[];
 let frame=0,last=0,acc=0,paused=false,closed=false,stickId=null,joyX=0,joyY=0,shown=false;
 const on=(el,event,fn,opt)=>{el.addEventListener(event,fn,opt);listeners.push(()=>el.removeEventListener(event,fn,opt));};
 function release(){keys.clear();heldPointers.clear();joyX=joyY=0;stickId=null;knob.style.transform='';resetInput(match);Object.values(buttons).forEach(b=>b.classList.remove('active'));}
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
 function joystick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,L=Math.hypot(dx,dy),R=r.width*.32;
  joyX=L<4?0:dx/Math.max(R,L);joyY=L<4?0:dy/Math.max(R,L);knob.style.transform='translate('+Math.round(joyX*R)+'px,'+Math.round(joyY*R)+'px)';movement();}
 on(stick,'pointerdown',e=>{if(stickId!==null||paused)return;e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(e.pointerId);joystick(e);});
 on(stick,'pointermove',e=>{if(stickId===e.pointerId)joystick(e);});
 const endStick=e=>{if(stickId===e.pointerId){stickId=null;joyX=joyY=0;knob.style.transform='';movement();}};
 for(const e of ['pointerup','pointercancel','lostpointercapture'])on(stick,e,endStick);
 for(const [act,b] of Object.entries(buttons)){
  on(b,'pointerdown',e=>{if(paused)return;e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('active');if(act==='attack')heldPointers.add(e.pointerId);input(match,{[act+'Press']:true});movement();});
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
root.ShanksDuel={open,createMatch,step,input,resetInput,result,validResult,render,normalize,FIELD,moves,close:()=>modal?.close()};
if(typeof module==='object'&&module.exports)module.exports=root.ShanksDuel;
})(typeof globalThis!=='undefined'?globalThis:this);
