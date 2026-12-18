const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
globalThis.DevilFruits=require("../devil-fruits.js");
require("../shanks-duel.js");require("../shanks-story.js");
const round=winner=>({winner,playerMax:100,enemyMax:100,playerHp:winner==='enemy'?0:100,enemyHp:winner==='player'?0:100,time:10});
function harness(config){
 const awards=[],fights=[],news=[],snapshots={},seen=[];
 const A={
  place:(p,name)=>{p.place={name,sea:"신세계"};},
  join:(p,name,m)=>p.npcs.push({...m,id:m.canonId,name,alive:true,rel:65,storyCrew:true}),
  mentor:(p,key,m)=>{const n={...m,id:key,alive:true};p.npcs.push(n);return n},
  relative:(p,id,m)=>{const n={...m,id,canonId:id,alive:true,storyRelative:true};p.npcs.push(n);return n},
  ship:(p,name)=>{p.ship=name==='없음'?null:name;p.vessel=p.ship?{name,hull:40,maxHull:40,cap:6,food:70}:null},
  rocksCareer:p=>{p.status='해적';p.job='해적';p.rankTitle='선장'},
  rocksFinish(){},fruit(p,f){p.fruit=f;p.fruitCount=1;p.fruitMastery=0;p.abilities.push(f)},
  rollFruit:()=>'눈눈 열매',
  battle(p,b){assert.equal(b.nonlethal,true);fights.push(b.foe);
   if(b.foe==='검은수염 해적단의 마샬 D. 티치')return config.enemyWin!==false;
   if(['몽키 D. 루피','해군 루피'].includes(b.foe))return config.duelWin!==false;
   return true;
  },
  shanksDuel:(p,c)=>({version:1,rounds:Array.from({length:c.rounds},()=>round('player'))}),
  mentorDeath(p,n,cause){n.alive=false;n.deathAge=n.age;n.deathCause=cause},
  achievement:t=>awards.push(t),emperor(){},storyNews:t=>news.push(t),news(){},king:p=>{assert.equal(p.place.name,'라프텔');awards.push('KING')},
 };
 const x=globalThis.ShanksStory.createAdapter(A);
 let p={flags:{}};x.initialize(p);
 for(let t=0;t<230;t++){
  x.prepare(p);
  if(x.finishStory(p))break;
  assert.ok(x.valid(p));
  p=JSON.parse(JSON.stringify(p));
  const before=JSON.stringify(p),cur=x.current(p),n=x.scene(p);
  assert.equal(JSON.stringify(p),before,'Render mutated save '+cur.k);
  seen.push(cur.k);
  if(['finalMemorial','finalReunion','finalThreat','finalSacrifice','end'].includes(cur.k))snapshots[cur.k]=JSON.parse(JSON.stringify(p));
  let i=0;
  if(cur.k==='gomuChoice')i=Number(!!config.marine);
  if(cur.k==='utaDecision')i=Number(!!config.uta);
  if(cur.k==='three')i=Number(!config.sword);
  if(cur.k==='finalReunion')i=config.marine?Number(!!config.marineDuel):config.contest?2:config.takeHat?0:1;
  if(cur.k==='finalThreat')i=Number(config.sacrifice==='early');
  if(cur.k==='finalEnemyResult'&&config.enemyWin===false)i=Number(config.sacrifice==='late');
  if(cur.k==='finalMarineVoyage')i=Number(!!config.marineKing);
  if(cur.k==='finalFarewell'&&config.ending==='sword')i=n.choices.findIndex(c=>c.title.includes('미호크'));
  if(cur.k==='finalFarewell'&&config.ending==='uta')i=n.choices.findIndex(c=>c.title.includes('우타'));
  if(cur.k==='finalSacrifice')assert.match(n.choices[0].desc,/희생 엔딩/);
  if(cur.k==='finalEnemy')assert.equal(n.sdFoe,'teach');
  if(cur.k==='finalDuel')assert.equal(n.sdFoe,config.marine?'luffy_marine':'luffy');
  assert.ok(i>=0,cur.k);
  const choice=n.choices?.[i]?.run||n.autoRun;assert.ok(choice,cur.k);assert.equal(choice(),true,cur.k);assert.equal(choice(),false,'stale choice '+cur.k);
 }
 assert.equal(p.story,undefined,'no completed finale');
 return {p,x,awards,fights,news,snapshots,seen};
}
const cases=[
 {ending:'guide'},
 {ending:'guide',takeHat:true},
 {ending:'guide',contest:true,duelWin:false},
 {ending:'guide',contest:true,enemyWin:false},
 {ending:'king',contest:true},
 {ending:'sword',sword:true},
 {ending:'uta',uta:true},
 {ending:'justice',marine:true,marineDuel:true},
 {ending:'justice',marine:true,marineDuel:true,duelWin:false},
 {ending:'king',marine:true,marineKing:true},
 {ending:'sacrifice',sacrifice:'early',uta:true},
 {ending:'sacrifice',sacrifice:'late',enemyWin:false,marine:true}
];
let example,deadExample;
for(const c of cases){
 const h=harness(c),p=h.p,f=p.flags.storyFinale,s=p.storyHistory,dead=c.ending==='sacrifice';
 assert.equal(f.shanksEnding,c.ending,JSON.stringify(c));
 assert.equal(f.terminal,dead);assert.equal(f.summaryPending,!dead);
 assert.equal(p.age,dead?40:41);assert.equal(f.endingAge,p.age);assert.equal(f.endingBounty,p.bounty);
 assert.equal(p.health===0,dead);assert.ok(f.endingBody.length>70);assert.ok(f.endingArt);
 assert.equal(s.worldState.characters.luffy.alive,true);
 assert.equal(s.worldState.characters.luffy.fruit,c.marine?null:'고무고무 열매');
 assert.equal(s.worldState.characters.shanks.alive,!dead);
 assert.equal(h.x.finishStory(p),false);
 assert.equal(h.awards.filter(x=>x.startsWith('샹크스 엔딩 —')).length,1);
 if(c.takeHat)assert.ok(p.flags.storyStrawHat);
 if(c.ending==='king'){assert.equal(p.place.name,'라프텔');assert.equal(p.flags.raftel,true);assert.equal(p.flags.pirateKingAchieved,true);assert.equal(p.bounty,5600000000);assert.equal(h.awards.filter(x=>x==='KING').length,1);assert.ok(h.seen.includes('finalRaftel'));}
 else assert.ok(!p.flags.raftel);
 if(c.ending==='sword')assert.ok(p.flags.bestSword);
 if(c.ending==='uta'){const u=p.npcs.find(n=>n.shanksUta);assert.ok(u?.alive&&u.mapFollow&&u.role==='자녀');assert.equal(f.endingUta,'동행');}
 if(c.ending==='justice'){assert.equal(f.endingLuffy,'해군');assert.ok(h.fights.includes('해군 루피'));}
 if(dead){assert.ok(p.flags.shanksSacrificed&&p.flags.deathCause.noRevive&&p.flags.deathCause.unavoidable);assert.ok(s.worldState.characters.luffy.rescuedByShanks);assert.equal(s.worldState.events.shanksSacrificedForLuffy,true);assert.ok(!h.seen.includes('finalFarewell')&&!h.seen.includes('finalRaftel')&&!h.seen.includes('finalDuel'));deadExample=p;}
 else{assert.equal(p.flags.shanksSacrificed,undefined);example=p;}
 if(c.sacrifice==='early')assert.ok(!h.fights.includes('검은수염 해적단의 마샬 D. 티치'));
 if(c.sacrifice==='late')assert.ok(h.fights.includes('검은수염 해적단의 마샬 D. 티치'));
 const loaded=JSON.parse(JSON.stringify(p));h.x.restore(loaded);assert.equal(loaded.flags.storyFinale.shanksEnding,c.ending);assert.equal(loaded.health===0,dead);
 if(c.ending==='guide'&&!c.contest&&!c.takeHat){
  const old=JSON.parse(JSON.stringify(h.snapshots.finalMemorial));old.story.routeRevision=10;delete old.story.ready;delete old.story.finale;old.age=39;
  assert.ok(h.x.valid(old));h.x.restore(old);h.x.prepare(old);assert.equal(h.x.current(old).k,'finalMemorial');assert.equal(old.age,40);
 }
}
console.log('PASS: six Shanks endings, both sacrifice routes, defeat/withdrawal, marine duel and king, real Raftel and title state, one-shot rewards, v10 migration and save restoration');
// Verify the real UI's explicit continuation and the dead ending's absence of a continue action.
const src=fs.readFileSync(path.join(__dirname,'../story-mode.js'),'utf8'),start=src.indexOf('function showShanksFinale('),end=src.indexOf('function showStoryEnding()',start);
assert.ok(start>=0&&end>start);
function ui(p){
 let years=0,saves=0,reloads=0,art,body;
 const els={};const element=()=>({children:[],style:{},textContent:'',setAttribute(){},append(...n){this.children.push(...n)},appendChild(n){this.children.push(n)}});
 const $=key=>els[key]||=(element());
 const ctx=vm.createContext({p,document:{createElement:element},$,stopClock(){},autoAdvanceTimer:null,clearInterval(){},scenes:[],sceneIndex:0,awaiting:false,paused:false,finished:false,saveGame(){saves++;},setEvent(title,txt){body=txt;$('choices').children=[];$('scene').children=[];},showArtFor(v){art=v;},newYear(){years++},location:{reload(){reloads++}},Number});
 vm.runInContext(src.slice(start,end),ctx);assert.ok(ctx.showShanksFinale(p.flags.storyFinale));
 assert.equal(els.continueBtn.disabled,true);assert.equal(art.sdPlayerId,'shanks');assert.ok(body);assert.equal(ctx.finished,true);assert.equal(saves,1);
 return {ctx,els,get years(){return years},get saves(){return saves},get reloads(){return reloads}};
}
const live=ui(JSON.parse(JSON.stringify(example)));assert.equal(live.els.choices.children.length,2);const go=live.els.choices.children[0].onclick;go();go();assert.equal(live.years,1);assert.equal(live.ctx.p.flags.storyFinale.summaryPending,false);assert.equal(live.ctx.finished,false);
const dead=ui(JSON.parse(JSON.stringify(deadExample)));assert.equal(dead.els.choices.children.length,1);assert.match(dead.els.choices.children[0].textContent,/타이틀/);dead.els.choices.children[0].onclick();assert.equal(dead.years,0);assert.equal(dead.reloads,1);
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert.ok(html.includes('p.flags.storyFinale.summaryPending'));assert.ok(html.includes('shanks-story.js?v=shanksAges1'));
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(m[2].trim()&&!m[1].includes('ld+json'))new vm.Script(m[2]);
console.log('PASS: living/terminal finale UI, one-use continuation, reload gate and inline scripts');
