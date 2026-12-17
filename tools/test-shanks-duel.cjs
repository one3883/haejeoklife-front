const assert=require('node:assert/strict');
const D=require('../shanks-duel.js');
const tick=(s,n=1)=>{for(let i=0;i<n;i++)D.step(s);};
function playing(options={}){const s=D.createMatch(options);tick(s,60);assert.equal(s.phase,'play');return s;}
{
 const s=playing();s.enemy.x=350;s.enemy.y=192;s.aiWait=100;let old=s.player.x;
 D.input(s,{x:1,y:-1});tick(s,20);assert.ok(s.player.x>old&&s.player.y<151);
 tick(s,400);assert.ok(s.player.x<=D.FIELD.right&&s.player.y>=D.FIELD.top);
 assert.ok(s.player.x>=D.FIELD.left&&s.player.y<=D.FIELD.bottom);
}
{
 // Sword swing only hits its own depth lane, exactly once during the active frame.
 const s=playing();s.player.x=100;s.player.y=120;s.enemy.x=128;s.enemy.y=175;s.aiWait=100;
 D.input(s,{attackPress:true});tick(s,14);assert.equal(s.enemy.hp,s.enemy.maxHp);
 tick(s,30);s.enemy.x=128;s.enemy.y=120;s.enemy.stun=10;s.player.x=100;s.player.y=120;
 D.input(s,{attackPress:true});tick(s,18);const hp=s.enemy.hp;assert.ok(hp<s.enemy.maxHp);
 tick(s,10);assert.equal(s.enemy.hp,hp);
}
{
 // Dash has a real direction, short invulnerability and cooldown.
 const s=playing();s.player.x=120;s.enemy.x=148;s.player.y=s.enemy.y=145;s.enemy.move={id:'cut',t:D.moves.cut.wind-.035,hit:false,launched:false};
 D.input(s,{x:0,y:1,dashPress:true});tick(s);const hp=s.player.hp;assert.ok(s.player.invul>0&&s.player.dashCD>0);
 tick(s,10);assert.equal(s.player.hp,hp);assert.ok(s.player.y>145);
 const cd=s.player.dashCD;D.input(s,{dashPress:true});tick(s,10);assert.ok(s.player.dashCD<cd);
}
{
 // Special is a bounded, cooldown-gated travelling projectile, not an instant win.
 const s=playing({kind:'title',haki:80});s.player.x=85;s.enemy.x=230;s.player.y=s.enemy.y=150;s.enemy.stun=10;
 D.input(s,{skillPress:true});tick(s,30);assert.ok(s.player.skillCD>0);
 assert.ok(s.projectiles.length>0);tick(s,35);assert.ok(s.enemy.hp<s.enemy.maxHp);
 const old=s.player.skillCD;D.input(s,{skillPress:true});tick(s,12);assert.ok(s.player.skillCD<old);
}
function simulate(kind,style){
 const s=D.createMatch({kind,sword:75,combat:80,haki:80,health:90,kamusari:true});
 for(let i=0;i<20000&&s.phase!=='finished';i++){
  const p=s.player,e=s.enemy,dx=e.x-p.x,dy=e.y-p.y;
  if(style==='attack')D.input(s,{x:Math.abs(dx)>30?Math.sign(dx):0,y:Math.abs(dy)>7?Math.sign(dy):0,attack:Math.abs(dx)<40&&Math.abs(dy)<19,skillPress:Math.abs(dx)<65&&Math.abs(dy)<17&&p.skillCD===0});
  D.step(s);
  for(const f of [s.player,s.enemy])assert.ok(f.x>=D.FIELD.left&&f.x<=D.FIELD.right&&f.y>=D.FIELD.top&&f.y<=D.FIELD.bottom&&f.hp>=0&&f.hp<=f.maxHp);
 }
 assert.ok(D.validResult(D.result(s),kind==='first'?3:1));return s;
}
for(const kind of ['first','rival','title','retry']){
 const lose=simulate(kind,'idle'),win=simulate(kind,'attack');
 assert.ok(lose.results.every(r=>r.winner==='enemy'));
 assert.ok(win.results.every(r=>r.winner==='player'));
 assert.equal(lose.results.length,kind==='first'?3:1);
 const once=JSON.stringify(D.result(win));tick(win,100);assert.equal(JSON.stringify(D.result(win)),once);
}
{
 const s=playing({kind:'rival'});s.time=.001;s.player.hp=s.player.maxHp;s.enemy.hp=s.enemy.maxHp;D.step(s);
 assert.equal(D.result(s).rounds[0].winner,'draw');
 assert.ok(D.validResult(D.result(s),1));assert.ok(!D.validResult(D.result(s),3));
 const wrong=D.result(s);wrong.rounds[0].winner='player';assert.ok(!D.validResult(wrong,1));
 assert.ok(!D.validResult({version:1,rounds:[{winner:'player',playerHp:100,enemyHp:50,playerMax:100,enemyMax:100,time:12}]},1));
}
assert.ok(D.normalize({kind:'title',sword:100,health:100,haki:100}).power>D.normalize({kind:'title',sword:10,health:30,haki:10}).power);
console.log('Movement, lane collision, single-hit windows, dash, special, 4 encounter wins/losses, three rounds, draw and result validation passed.');

// Direction, analog speed, input release and short aim assistance.
{
 const s=playing();s.enemy.stun=10;s.enemy.x=350;
 const start=s.player.x;
 D.input(s,{x:.35});tick(s,12);const walked=s.player.x-start;
 D.input(s,{x:1});tick(s,12);const ran=s.player.x-start-walked;
 assert.ok(ran>walked*2);assert.ok(s.player.running);assert.equal(s.player.face,1);
 D.input(s,{x:-1});const back=s.player.x;tick(s,2);assert.ok(s.player.x<back);assert.equal(s.player.face,-1);
 D.input(s,{x:0});const stop=s.player.x;tick(s,5);assert.equal(s.player.x,stop);
 const zero=D.joystickVector(2,1,32),full=D.joystickVector(80,80,32),half=D.joystickVector(18,0,32);
 assert.deepEqual(zero,{x:0,y:0});assert.ok(Math.abs(Math.hypot(full.x,full.y)-1)<1e-8);assert.ok(half.x>.4&&half.x<.6);
}
{
 const s=playing();s.player.x=100;s.player.y=s.enemy.y=150;s.enemy.x=164;s.enemy.stun=10;
 D.input(s,{attackPress:true});tick(s,24);
 assert.ok(s.player.x>115&&s.player.x<148,'nearby attack advances without teleporting');
 assert.ok(s.enemy.hp<s.enemy.maxHp,'nearby strike connects after approach');
 const far=playing();far.player.x=100;far.enemy.x=330;far.enemy.y=far.player.y;far.enemy.stun=10;
 D.input(far,{attackPress:true});tick(far,24);assert.ok(far.player.x<=112);assert.equal(far.enemy.hp,far.enemy.maxHp);
}
{
 // An attack can be cancelled into a directional dodge during the wind-up,
 // even when the press happened inside hitstop. A single dash starts once.
 const s=playing();s.enemy.stun=10;
 D.input(s,{attackPress:true});tick(s,2);assert.equal(s.player.move.id,'slash1');
 s.hitstop=.045;D.input(s,{x:0,y:-1,dashPress:true});tick(s,2);assert.equal(s.player.move.id,'slash1');
 tick(s,4);assert.equal(s.player.move.id,'dash');assert.ok(s.player.invul>0&&s.player.y<151);
 const cd=s.player.dashCD;tick(s,8);assert.ok(s.player.dashCD<cd);
}
{
 // One early press during the active phase is retained for the next swing.
 const s=playing();s.enemy.x=350;s.enemy.stun=10;
 D.input(s,{attackPress:true});tick(s,8);assert.equal(s.player.move.id,'slash1');
 D.input(s,{attackPress:true});tick(s,11);assert.equal(s.player.move.id,'slash2');
}
{
 // Both active sword hitboxes meet and cancel, preserving HP.
 const s=playing();const p=s.player,e=s.enemy;p.x=140;e.x=168;p.y=e.y=150;p.face=1;e.face=-1;
 p.move={id:'slash1',t:D.moves.slash1.wind-.01,hit:false,launched:false};
 e.move={id:'cut',t:D.moves.cut.wind-.01,hit:false,launched:false};
 tick(s);assert.equal(s.clashes,1);assert.equal(p.hp,p.maxHp);assert.equal(e.hp,e.maxHp);
 assert.equal(p.move,null);assert.equal(e.move,null);assert.ok(s.hitstop>0);
}
{
 // Dodge at the instant of impact; time slows and the next connecting slash is stronger.
 const s=playing({kind:'title'});const p=s.player,e=s.enemy;p.x=135;e.x=164;p.y=e.y=151;p.face=1;e.face=-1;
 e.move={id:'heavy',t:D.moves.heavy.wind-.01,hit:false,launched:false};
 D.input(s,{y:1,dashPress:true});tick(s);
 assert.equal(s.perfectDodges,1);assert.equal(p.hp,p.maxHp);assert.ok(s.slow>0&&p.counter>0);
 const oldTime=s.time;tick(s,10);assert.ok(oldTime-s.time<.10);
 // Isolate the counter window from AI movement.
 p.move=null;p.invul=0;p.stun=0;p.x=135;p.y=151;e.x=160;e.y=151;e.stun=10;e.move=null;e.invul=0;
 D.input(s,{x:0,y:0,attackPress:true});tick(s,25);
 assert.equal(p.counter,0);assert.ok(e.maxHp-e.hp>Math.round(D.moves.slash1.damage*s.c.power));
 assert.equal(s.perfectDodges,1);
}
{
 // Repeatedly holding attack without moving/dodging fails the title match.
 const s=D.createMatch({kind:'title',sword:75,combat:80,haki:80,health:90});
 for(let i=0;i<12000&&s.phase!=='finished';i++){D.input(s,{attack:true});D.step(s);}
 assert.equal(D.result(s).rounds[0].winner,'enemy');
}
console.log('Motion upgrade: analog walk/run, stop/reverse, bounded lunge, dodge cancel, queued combo, clash, perfect dodge/counter and title spam balance passed.');
