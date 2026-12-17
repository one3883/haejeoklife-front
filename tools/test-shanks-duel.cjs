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
 const s=playing({kind:'title',haki:80});s.player.x=85;s.enemy.x=170;s.player.y=s.enemy.y=150;s.enemy.stun=10;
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
