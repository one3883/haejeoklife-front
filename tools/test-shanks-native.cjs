const assert=require('node:assert/strict')
require('../shanks-story.js')
const T=globalThis.ShanksStory.text
const checkText=(str,label)=>{
 assert.equal(typeof str,'string',label)
 assert.ok(str.trim(),label)
 assert.ok(!/\\[rn]/.test(str),label+' contains escaped newline')
}
const coverage=new Map()
const mockApi=(results=[])=>({
 place:(p,name)=>p.place={name,sea:'sea'},
 join:(p,name,m)=>p.npcs.push({...m,name,id:m.canonId,alive:true,rel:65,storyCrew:true}),
 mentor:(p,key,m)=>{const n={...m,id:key,alive:true};p.npcs.push(n);return n},
 ship:(p,name)=>{p.ship=name==='없음'?null:name;p.vessel=p.ship?{name,hull:40,maxHull:40,cap:6,food:70}:null},
 rocksCareer(p){p.status='해적';p.job='해적';p.rankTitle='선장'},rocksFinish(){},battle(){return results.shift()??false},
 achievement(){},emperor(p){assert.ok(p.flags.emperor)},storyNews(){},news(){}
})
function run(j,firstWin,finalWin,skip,retry,retryWin){
 let P={flags:{}},endTitle,duelResult,oldAge=-1
 const A=mockApi([firstWin,finalWin,retryWin]),x=globalThis.ShanksStory.createAdapter(A)
 x.initialize(P)
 for(let t=0;t<80;t++){
  x.prepare(P)
  assert.ok(x.valid(P))
  if(x.finishStory(P))break
  const before=JSON.stringify(P)
  P=JSON.parse(before)
  const cur=x.current(P),n=x.scene(P)
  assert.equal(JSON.stringify(P),before,'scene rendering mutated save')
  assert.ok(P.age>=oldAge,'age moved backward');oldAge=P.age
  checkText(n.title,n.key);checkText(n.body,n.key);checkText(x.ifSummary(P),'history')
  if(P.age<9){assert.deepEqual(P.haki,[]);assert.equal(P.hakiLv.패왕색,0)}
  if(P.age>=6&&P.age<15){assert.equal(P.status,'해적');assert.equal(P.rankTitle,'견습 선원');assert.equal(P.vessel.type,'갤리온')}
  if(cur.k===2){assert.ok(n.body.includes('\n\n지난 장면의 결과 — '));P.story.note='옛 결과\\n\\n잘못된 줄바꿈';assert.ok(!x.scene(P).body.includes('옛 결과'));P.story.note=JSON.parse(before).story.note}
  if(cur.k==='fight')assert.ok(P.abilities.includes('그리폰'))
  if(cur.k==='draw')duelResult=P.story.duelScore[0]-P.story.duelScore[1]
  if(cur.k==='l')assert.ok(n.choices[1].title.includes(firstWin?'승리한':'배운 점'))
  if(cur.k==='lateTrain'){assert.ok(P.flags.emperor);assert.ok(P.abilities.includes('카무사리'));assert.equal(P.vessel.type,'갤리온');assert.ok(P.vessel.crew>10);assert.equal(x.active(P).length,7);assert.equal(P.vessel.name,'레드 포스호')}
  if(cur.k==='end'){
   endTitle=cur.title
   assert.equal(endTitle,skip?'새로운 시대를 향해':finalWin||retry&&retryWin?'세계 최강의 검사':'끝나지 않은 경쟁')
   assert.equal(!!P.flags.bestSword,!skip&&(finalWin||retry&&retryWin))
   assert.ok(P.bounty>=4048900000)
   assert.equal(P.flags.emperor,true)
   assert.ok(P.npcs.some(n=>n.shanksMentor==='l'&&n.job==='해적'&&!n.isCrewCompanion))
   assert.ok(P.npcs.some(n=>n.shanksMentor==='m'&&!n.isCrewCompanion))
   assert.ok(P.npcs.some(n=>n.shanksMentor==='r'&&!n.isCrewCompanion))
  }
  let selected=cur.k==='three'?Number(skip):cur.k==='ifRetry'?Number(!retry):/^d\d$/.test(cur.k)?Math.floor(j/3**Number(cur.k[1]))%3:n.choices?j%n.choices.length:0
  if(n.choices?.[selected].req?.money>P.money)selected=0
  for(const [i,o] of (cur.options||[]).entries()){
   checkText(o[0],cur.id+' option '+i);if(o[1])checkText(o[1],cur.id+' outcome '+i)
  }
  if(!coverage.has(cur.id))coverage.set(cur.id,new Set());coverage.get(cur.id).add(selected)
  const fn=n.autoRun||n.choices[selected].run
  assert.ok(fn(),'cannot advance '+cur.k);assert.ok(!fn(),'duplicate click '+cur.k)
 }
 assert.equal(P.story,undefined);assert.equal(P.age,39)
 assert.equal(x.active(P).length,7)
 assert.equal(P.storyHistory.draw,Number(duelResult===0))
 assert.equal(P.storyHistory.w,Number(duelResult>0)+Number(firstWin)+Number(!skip&&finalWin)+Number(!skip&&!finalWin&&retry&&retryWin))
 assert.equal(P.storyHistory.loss,Number(duelResult<0)+Number(!firstWin)+Number(!skip&&!finalWin)+Number(!skip&&!finalWin&&retry&&!retryWin))
 assert.equal(P.flags.shanksLostArm,true);assert.equal(P.flags.storyStrawHat,false)
 assert.equal(P.flags.storyFinale.title,endTitle)
 return P
}
let count=0
for(let j=0;j<27;j++)for(const firstWin of [true,false])for(const finalWin of [true,false])for(const skip of [true,false])for(const retry of [true,false])for(const retryWin of [true,false]){
 run(j,firstWin,finalWin,skip,retry,retryWin);count++
}
assert.equal(coverage.size,55)
for(const [id,choices] of coverage)assert.ok(choices.size>=1,id)
for(const key of ['d0','d1','d2','mentorVisit','mentorVoyage','lateTrain','ifPrep'])assert.equal(coverage.get('shanks_'+key).size,3,key)
assert.equal(T.cleanText('문장\\n\\n문장'),'문장\n\n문장')
assert.equal(T.cleanText('문장\\\\n문장'),'문장\n문장')
console.log(count+' complete route runs; '+coverage.size+' scenes exercised')
// Previous index 27 was the first rematch; current index must point to same scene.
const x=globalThis.ShanksStory.createAdapter(mockApi([true]))
const old={flags:{}};x.initialize(old);old.age=25;old.story.index=27;old.story.ready=27;delete old.story.routeRevision;old.crew='빨간 머리 해적단';old.status='해적';old.vessel={name:'레드 포스호',type:'소형 범선',hull:40};old.abilities=[];old.bounty=0
assert.ok(x.valid(old));x.restore(old);x.prepare(old)
assert.equal(x.current(old).k,'fight');assert.ok(old.abilities.includes('그리폰'));assert.equal(old.vessel.type,'갤리온')
const saved=JSON.stringify(old);x.prepare(old);assert.equal(JSON.stringify(old),saved)
old.story.pendingBattleResult={key:'battle_test',title:'결투',body:'승리'}
assert.equal(x.scene(old),null)
console.log('old active save and pending result migration passed')
// Exercise the explicitly supported old standalone route using the same text.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const html=fs.readFileSync(path.join(__dirname,'../shanks.html'),'utf8')
const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(Boolean)
inline.forEach(src=>new vm.Script(src))
for(const skip of [false,true]){
 const page={children:[],append(el){this.children.push(el)},set innerHTML(_){this.children=Array.from({length:5},()=>({textContent:'',append(){}}))}}
 const els={page,score:{},save:{},reset:{}}
 let saved
 const ctx=vm.createContext({ShanksStory:globalThis.ShanksStory,document:{getElementById:id=>els[id],createElement:()=>({textContent:''})},window:{scrollTo(){}},localStorage:{getItem:()=>null,setItem:(_,val)=>{saved=JSON.parse(val)}},location:{},confirm:()=>true})
 vm.runInContext(inline.at(-1),ctx)
 for(let t=0;t<100;t++){
  checkText(page.children[2].textContent,'legacy title')
  checkText(page.children[4].textContent,'legacy body')
  if(!saved.growing&&saved.i>7&&(skip||saved.i===9)){
   assert.equal(page.children[2].textContent,skip?'새로운 시대를 향해':'다시 이뤄 낸 승리')
   break
  }
  const buttons=page.children.slice(5)
  let pick=0
  if(!saved.growing&&saved.i===7)pick=Number(skip)
  if(!saved.growing&&[3,8].includes(saved.i)){
   const d=saved.duel||{r:0},n=saved.i===3?1:2
   const enemy=d.r===0&&saved.last>=0?(saved.last+1)%3:(n+d.r*2)%3
   pick=(enemy+1)%3
  }
  assert.ok(buttons[pick]?.onclick,'legacy missing button at '+t)
  buttons[pick].onclick()
  assert.ok(t<99,'legacy route never ended')
 }
}
console.log('legacy route: replay and skip passed')

// Exercise the actual shared combat and calendar functions, not just the adapter mock.
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
function slice(from,to){const a=index.indexOf(from),b=index.indexOf(to,a+from.length);assert.ok(a>=0&&b>a,from);return index.slice(a,b)}
const finalPlayer=run(2,true,true,false,false,false)
const globals={
 p:finalPlayer,knownRokushiki:()=>[],fruitType:()=>null,raceGiantAlly:()=>false,raceDamageFactor:()=>1,
 tacCombatGrowth:()=>0,TAC_TUNE:{calGrowthShare:1,guardCap:.65},tacSwordDamageBonus:()=>0,
 window:{CompanionDream:{done:()=>false}},ensureCanonTimeline:()=>{throw Error('Shanks should not use a stalled news clock')},
}
const context=vm.createContext(globals)
vm.runInContext([
 slice('const STORY_SWORD_ORDER=','      {\n        const _si65'),
 slice('const TAC_SWORDS = [','      // ── 악마의 열매 전용 기술:'),
 slice('function tacBuildActions(st)','      // 전략 전투의 추가 지원'),
 slice('function canonYear(turnAge','      function pickBirthYear()'),
 slice('function lifeTitleBadge()','      // ── 그림 파일 목록')
].join('\n'),context)
const combat=vm.runInContext('tacAbilities()',context)
assert.equal(combat.swordName,'그리폰');assert.ok(combat.kamusari&&combat.king>=75)
assert.ok(vm.runInContext('tacBuildActions({ab:tacAbilities()}).some(a=>a.id==="kamusari")',context))
assert.equal(vm.runInContext('canonYear()',context),1524)
assert.equal(vm.runInContext('canonYear(p.age+1)',context),1525)
assert.ok(!vm.runInContext('canonEraLabel()',context).includes('최종전쟁'))
assert.equal(vm.runInContext('lifeTitleBadge()',context),'사황 · 세계 최강의 검사')
console.log('shared combat actions, title badge and post-ending calendar passed')
