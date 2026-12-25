const assert=require('node:assert/strict')
globalThis.DevilFruits=require('../devil-fruits.js')
require('../shanks-duel.js')
require('../shanks-story.js')
const T=globalThis.ShanksStory.text
const checkText=(str,label)=>{
 assert.equal(typeof str,'string',label)
 assert.ok(str.trim(),label)
 assert.ok(!/\\[rn]/.test(str),label+' contains escaped newline')
}
const coverage=new Map()
const childhoodVisits={
 m:{mCargo:[22,11],mFlag:[22,11],mRevisit:[24,13],mPilot:[26,15],mGift:[26,15]},
 r:{rBandage:[23,10],rMarket:[23,10],rRevisit:[24,11],rWatch:[26,13],rGift:[26,13]},
 l:{lInterview:[27,7],lMap:[27,7],lTraining:[27,7],lFair:[27,7],lFruit:[27,7],lRubber:[27,7]}
}
const visitKeys=Object.values(childhoodVisits).flatMap(Object.keys)
const newEraKeys=['postGraves','postNewEra','postTerritory','postTraining','postReturn','postDressrosa','postFlagReport','postTotland','postReverie','postWano','postOnePiece','postGreenBull','postCrossGuild','postElbaf','postKidScout','postKidBattle','postKidResult','postEgghead','postBarto','postJustice','postPursuit']
const utaKeys=['utaFound','utaFamily','utaSong','utaPromise','utaLuffy','utaElegia','utaDisaster','utaDecision','utaAboard','utaLetter','utaPractice','utaDream','utaConcert','utaTruth','utaTot','utaAftermath','utaFuture']
const finalOffset=k=>k==='end'?14:0
const utaOffset=k=>['l','lInterview'].includes(k)?4:k==='newCrew'?9:['emperor','war','postReturn'].includes(k)?(k==='emperor'?11:12):17
const expansionKeys=['fruitOffer','fruitPractice','formerEmperorIntro','formerEmperorBattle','warDecision','warKaido','warEarly','warAkainu','warAceAfter','warKaidoAfter']
const fruits=[null,'골드골드 열매','눈눈 열매','고양이고양이 열매 모델 검치호']
const round=winner=>({winner,playerMax:100,enemyMax:100,playerHp:winner==='enemy'?0:100,enemyHp:winner==='player'?0:100,time:winner==='draw'?0:10})
const mockApi=(results=[],first=[round('draw'),round('draw'),round('draw')],kidWon=true,aceWon=true,kaidoWon=true,formerLoss=false,convoyLoss=false,swordWins=true,rivalOutcome='player')=>({
 place:(p,name)=>{p.place={name,sea:'sea'};(p.testVisited||=[]).push(name)},
 join:(p,name,m)=>p.npcs.push({...m,name,id:m.canonId,alive:true,rel:65,storyCrew:true}),
 mentor:(p,key,m)=>{const n={...m,id:key,alive:true};p.npcs.push(n);return n},
 relative:(p,id,m)=>{const n={...m,id,canonId:id,alive:true,storyRelative:true};p.npcs.push(n);return n},
 ship:(p,name)=>{p.ship=name==='없음'?null:name;p.vessel=p.ship?{name,hull:40,maxHull:40,cap:6,food:70}:null},
 rocksCareer(p){p.status='해적';p.job='해적';p.rankTitle='선장'},rocksFinish(){},fruit(p,f){assert.equal(p.fruit,null);p.fruit=f;p.fruitCount=1;p.fruitMastery=0;p.abilities.push(f)},
 battle(p,b){assert.equal(b.nonlethal,true);switch(b.foe){
  case '후즈 후':assert.equal(p.fruit,null);return !convoyLoss||p.story.attempts>0
  case '검은수염 해적단의 마샬 D. 티치':case '몽키 D. 루피':case '해군 루피':return true
  case '토트 무지카':return kidWon
  case '유스타스 키드':return kidWon
  case '전 사황 바르가':assert.equal(p.flags.emperor,false);return !formerLoss||p.story.attempts>0
  case '카이도':return kaidoWon
  case '해군 대장 아카이누':return aceWon
  case '캐번디시':case '비스타':case '시류':case '후지토라':case '실버즈 레일리':return typeof swordWins==='function'?swordWins(b.foe):swordWins
  default:throw Error('Unexpected shared battle '+b.foe)
 }},shanksDuel(p,c){return {version:1,rounds:c.kind==='first'?first.slice(-c.rounds):[round(c.kind==='rival'&&p.story.swordRace?rivalOutcome:results.shift()?'player':'enemy')]}},
 mentorDeath(p,n,cause){assert.equal(n.alive,true);n.alive=false;n.deathAge=n.age;n.deathCause=cause},achievement(){},emperor(p){assert.ok(p.flags.emperor)},storyNews(){},news(){}
})
function run(j,firstWin,finalWin,skip,retry,retryWin,kidWon=j%2===0,gomu=false){
 let P={flags:{}},endTitle,duelResult,oldAge=-1,expectedFruit=gomu?'고무고무 열매':fruits[j%4],aceWon=Math.floor(j/2)%2===0,direct=j%2===1,kaidoWon=j%4===0,formerLoss=j%3===1
 const A=mockApi([firstWin,finalWin,retryWin],[0,1,2].map(i=>round(['draw','player','enemy'][Math.floor(j/3**i)%3])),kidWon,aceWon,kaidoWon,formerLoss,j%3===0),x=globalThis.ShanksStory.createAdapter(A)
 A.rollFruit=excluded=>{assert.deepEqual(excluded,['고무고무 열매']);return fruits[j%4]||'골드골드 열매'}
 x.initialize(P)
 for(let t=0;t<210;t++){
  x.prepare(P)
  assert.ok(x.valid(P))
  if(x.finishStory(P))break
  const before=JSON.stringify(P)
  P=JSON.parse(before)
  const cur=x.current(P),n=x.scene(P)
  assert.equal(JSON.stringify(P),before,'scene rendering mutated save')
  if(cur.k==='formerEmperorBattle'){assert.equal(n.sdId,'varga');assert.equal(n.sdFoe,'varga')}
  if(['m','mCargo','mFlag','mRevisit','mPilot','mGift','mDeparture'].includes(cur.k))assert.equal(n.sdId,'miru')
  if(['r','rBandage','rMarket','rRevisit','rWatch','rGift','rDeparture','rReunion'].includes(cur.k))assert.equal(n.sdId,'ren')
  if(cur.duel?.kind==='first'){assert.equal(n.sdId,'mihawk_young');assert.equal(n.sdFoe,'mihawk_young')}

  assert.ok(P.age>=oldAge,'age moved backward');oldAge=P.age
  checkText(n.title,n.key);checkText(n.body,n.key);checkText(x.ifSummary(P),'history')
  const expectedArt={1:'treasure Shanks',whitebeard:'Whitebeard vs Shanks',3:'Shanks and Buggy',4:'Shanks and Buggy',5:'Child Shanks',6:'Child Shanks',7:'Shanks and Buggy',8:'Shanks and Buggy',9:'Shanks and Buggy',13:'Red Hair Pirates',14:'Shanks Mihawk First Meeting',15:'Shanks Mihawk First Meeting',16:'Shanks Mihawk First Meeting',17:'Shanks Mihawk First Meeting',redForce:'Red Hair Pirates',newCrew:'Red Hair Pirates',postOnePiece:'Red Hair Pirates'}[cur.k]
  if(expectedArt)assert.equal(n.tags[0],expectedArt,cur.k)
  if(cur.k==='war')assert.equal(n.tags[0],gomu?'Summit War':'Shanks Summit War')
  if(cur.k==='postReturn')assert.equal(n.tags[0],gomu?'Marine Luffy':'luffy')
  if(cur.k==='marineEncounter')assert.equal(n.tags[0],'Marine Luffy')
  if(!gomu)assert.ok(!n.tags.includes('Marine Luffy'))
  if(P.age<9){assert.deepEqual(P.haki,[]);assert.equal(P.hakiLv.패왕색,0)}
  if(P.age>=6&&P.age<15){assert.equal(P.status,'해적');assert.equal(P.rankTitle,'견습 선원');assert.equal(P.vessel.type,'갤리온')}
  if(cur.k===2){assert.ok(n.body.includes('\n\n지난 장면의 결과 — '));P.story.note='옛 결과\\n\\n잘못된 줄바꿈';assert.ok(!x.scene(P).body.includes('옛 결과'));P.story.note=JSON.parse(before).story.note}
  if(cur.k==='fight')assert.ok(P.abilities.includes('그리폰'))
  if(cur.duel){assert.ok(n.shanksDuel);assert.equal(cur.battle,undefined);assert.equal(n.choices.length,1);assert.equal(n.shanksDuel.oneArm,!gomu&&(cur.k==='if'||cur.k==='ifRematch'||cur.k==='renownMihawk'));assert.equal(n.shanksDuel.rounds,cur.k==='d0'?3:1)}
  if(cur.k==='draw')duelResult=P.story.duelScore[0]-P.story.duelScore[1]
  if(cur.k==='l')assert.ok(n.choices[1].title.includes(firstWin?'승리한':'배운 점'))
  for(const [key,visits] of Object.entries(childhoodVisits))if(visits[cur.k]){
   const [playerAge,npcAge]=visits[cur.k],person=P.npcs.find(n=>n.shanksMentor===key)
   assert.equal(P.age,playerAge);assert.equal(person.age,npcAge);assert.ok(person.alive)
   assert.equal(P.place.name,key==='m'?'워터 세븐':key==='r'?'샤본디 제도':'후샤 마을')
   assert.equal(P.story.mentors[key].launched,false)
   assert.equal(n.choices.length,2)
  }
  if(cur.k==='utaLuffy')assert.ok(!gomu)
  if(cur.k==='utaDisaster'){assert.equal(P.place.name,'에레지아');assert.equal(n.tags[0],'Tot Musica')}
  if(cur.k==='utaDecision'){assert.ok(P.flags.elegiaDisasterShown);assert.ok(P.story.worldState.events.shanksElegiaDestroyed);assert.equal(n.choices.length,2)}
  if(cur.k==='utaAboard'||cur.k==='utaPractice'||cur.k==='utaDream'||cur.k==='utaFuture'){
   const u=P.npcs.find(n=>n.shanksUta);assert.equal(P.story.worldState.events.shanksUtaRoute,'aboard');assert.equal(u.mapFollow,true);assert.ok(u.alive);assert.equal(u.role,'자녀');assert.equal(P.flags.shanksUtaIF,true)
  }
  if(cur.k==='utaConcert'||cur.k==='utaTot'||cur.k==='utaAftermath'){
   const u=P.npcs.find(n=>n.shanksUta);assert.equal(P.story.worldState.events.shanksUtaRoute,'elegia');assert.equal(u.mapFollow,false);assert.equal(u.home,'에레지아')
   if(cur.k==='utaTot'){assert.equal(n.sdFoe,'tot_musica');assert.ok(n.tags.includes('Tot Musica'))}
  }
  if(cur.k==='lRubber'||cur.k==='arm')assert.equal(P.npcs.find(n=>n.shanksMentor==='l').fruit,'고무고무 열매')
  if(cur.k==='hat'){assert.ok(n.body.includes('모래 위에 함께 그렸던 항로')||n.body.includes('함께 만든 보물 지도'));assert.equal(P.fruit,null)}
  if(cur.k==='mentorVisit')assert.ok(n.body.includes('귀항 약속')||n.body.includes('함께 만든 항로표'))
  if(cur.k==='rReunion')assert.ok(n.body.includes('등대의 끈')||n.body.includes('당직 노트'))
  if(cur.k==='convoyBattle'){assert.equal(n.sdFoe,'whos_who');assert.equal(P.fruit,null)}
  if(cur.k==='gomuChoice'){assert.equal(n.fruitAvatar,'고무고무 열매');assert.ok(P.story.worldState.events.shanksGomuTaken);assert.equal(n.choices.length,2)}
  if(gomu){assert.ok(!['l','lInterview','lMap','lTraining','lFair','lFruit','lRubber','arm','hat','oneArm','fruitOffer','postBarto','postJustice'].includes(cur.k),cur.k)}
  if(cur.k==='fruitOffer'){
   assert.equal(P.fruit,null);assert.equal(n.choices.length,2);assert.equal(n.fruitAvatar.name,fruits[j%4]||'골드골드 열매')
   assert.match(n.fruitAvatar.label,/정체 미확인/);assert.ok(!n.choices[1].title.includes(n.fruitAvatar.name))
  }
  if(cur.k==='fruitPractice'){assert.equal(P.fruit,expectedFruit);assert.equal(n.fruitAvatar,expectedFruit);assert.ok(P.flags.shanksFruitIF)}
  if(cur.k==='formerEmperorBattle'){
   assert.equal(P.flags.emperor,false);assert.ok(n.choices[0].title.includes(P.story.attempts>0?'다시':'싸운다'))
   assert.equal(cur.battle.foe,'전 사황 바르가')
  }
  if(cur.k==='emperor'){assert.equal(P.flags.emperor,false);assert.ok(P.story.worldState.events.shanksFormerEmperorWon)}
  if(cur.k==='warKaido'){assert.ok(!direct);assert.equal(n.sdFoe,'kaido')}
  if(cur.k==='warAkainu'){assert.ok(direct);assert.equal(n.sdFoe,'akainu')}
  if(cur.k==='warAceAfter')assert.ok(direct&&aceWon)
  if(cur.k==='postGraves')assert.equal(cur.title,(gomu?'IF — ':'')+(direct&&aceWon?'흰수염의 묘':'흰수염과 에이스의 묘'))
  if(cur.k==='postReturn'){if(gomu)assert.match(cur.title,/해군 대위/);else assert.equal(cur.body.includes('형을 잃었던'),!(direct&&aceWon))}
  if(cur.k==='postDressrosa'){if(gomu)assert.match(cur.body,/계획은 실패/);else assert.equal(cur.body.includes('이글이글 열매는 다른 사람에게'),direct&&aceWon)}
  if(cur.k==='lateTrain'){assert.ok(P.flags.emperor);assert.ok(P.abilities.includes('카무사리'));assert.equal(P.vessel.type,'갤리온');assert.ok(P.vessel.crew>10);assert.equal(x.active(P).length,7);assert.equal(P.vessel.name,'레드 포스호')}
  if(cur.k==='mDeparture'||cur.k==='rDeparture'){
   const key=cur.k==='mDeparture'?'m':'r'
   assert.equal(P.story.mentors[key].launched,false)
  }
  for(const key of ['m','r']){
   const d=P.story.mentors[key],person=P.npcs.find(n=>n.shanksMentor===key)
   if(d?.launched&&P.age<d.deathDue)assert.equal(person.alive,true,'premature NPC death '+key)
  }
  if(cur.k==='mFall'||cur.k==='rFall'){
   const key=cur.k==='mFall'?'m':'r',person=P.npcs.find(n=>n.shanksMentor===key),d=P.story.mentors[key]
   assert.equal(P.age,d.launchAge+(key==='m'?3:4));assert.ok(person.alive)
  }
  if(newEraKeys.includes(cur.k)){
   assert.match(cur.episode,/정상전쟁 이후|2년 후/);assert.ok(P.age>=37)
   if(newEraKeys.indexOf(cur.k)>=newEraKeys.indexOf('postReturn'))assert.equal(P.age,39)
  }
  if(cur.k==='postKidBattle'){assert.equal(n.sdFoe,'kid');assert.ok(n.tags.includes('Kid vs Shanks'));assert.equal(n.choices.length,1)}
  if(cur.k==='postKidResult'){assert.equal(P.story.worldState.events.shanksKidWon,kidWon);assert.equal(!!P.story.worldState.events.shanksKidPoneglyphs,kidWon);assert.equal(cur.title.startsWith('IF'),!kidWon)}
  if(cur.k.startsWith?.('renown')||(!skip&&['ifPrep','if','ifRetry','ifRematch','end'].includes(cur.k))){
   assert.ok(n.swordRace);assert.equal(n.swordRace.player,P.story.swordRace.player);assert.equal(n.swordRace.rival,P.story.swordRace.rival)
   assert.equal(!!P.flags.bestSword,cur.k==='end'&&P.story.swordRace.status==='champion')
  }
  if(cur.k==='end'){
   endTitle=cur.title
   assert.equal(endTitle,P.flags.bestSword?'전설의 검사':gomu?'정의와 자유':'새로운 시대의 인도자')
   assert.equal(!!P.flags.bestSword,!skip&&(finalWin||retry&&retryWin))
   assert.ok(P.bounty>=4048900000)
   const e=P.story.worldState.events
   assert.ok(e.shanksPostWarCompleted&&(gomu?e.shanksMarineLuffyPromoted:e.shanksLuffyReturned)&&e.shanksOnePieceRace&&e.shanksGreenBullRetreated&&e.shanksEggheadNews)
   assert.equal(e.shanksKidAftermath,kidWon?'victory':'defeat')
   assert.ok(e.shanksFormerEmperorWon)
   assert.equal(e.shanksWarRoute,direct?'direct':'kaido')
   assert.equal(e.shanksAceSaved,direct&&aceWon)
   assert.equal(P.story.worldState.characters.ace.alive,direct&&aceWon)
   assert.equal(e.shanksKaidoWon,direct?undefined:kaidoWon)
   if(direct){assert.equal(P.flags.aceRescueOutcome,aceWon?'saved':'failed');assert.ok(e.shanksKaidoReturned);assert.equal(!!e.shanksAceTogether,aceWon)}
   assert.equal(P.fruit,expectedFruit);assert.equal(P.fruitCount,expectedFruit?1:0);if(expectedFruit)assert.ok(P.fruitMastery>=20&&P.abilities.includes('열매 검술'))
   if(gomu)assert.equal(e.shanksBartoJudgment,undefined);else assert.ok(['canon','mercy'].includes(e.shanksBartoJudgment))
   assert.ok(P.story.finale.ending);assert.ok(P.story.finale.enemyWon)
   const u=P.npcs.filter(n=>n.shanksUta);assert.equal(u.length,1);assert.equal(u[0].age,23);assert.equal(u[0].role,'자녀')
   assert.equal(e.shanksUtaRoute,j%2===1?'aboard':'elegia');assert.equal(u[0].mapFollow,j%2===1)
   assert.ok(e.shanksElegiaDestroyed);assert.equal(P.children,1)
   if(j%2===1){assert.ok(e.shanksUtaPerformer);assert.equal(e.shanksUtaConcert,undefined);assert.match(cur.body,/우타/);assert.ok(P.story.ifHistory.some(x=>x.includes('우타와 함께')))}
   else{assert.equal(e.shanksUtaConcertOutcome,kidWon?'rescued':'recovering');assert.equal(e.shanksUtaPerformer,undefined)}
   assert.equal(P.flags.emperor,true)
   if(gomu){
    assert.ok(e.shanksMarineLuffyJoined&&e.shanksMarineMeeting)
    assert.equal(P.story.worldState.characters.luffy.career,'해군')
    assert.equal(P.story.worldState.characters.luffy.fruit,null)
    assert.equal(e.shanksGomuOwner,'shanks')
    assert.equal(P.story.mentors.l,undefined)
    const luffy=P.npcs.find(n=>n.shanksMarineLuffy)
    assert.ok(luffy&&!luffy.isCrewCompanion&&!luffy.storyCrew&&luffy.job==='해군'&&luffy.fruit===null)
    assert.ok(!P.testVisited.includes('후샤 마을'))
   }else{
    assert.equal(e.shanksGomuOwner,'luffy')
    assert.ok(P.npcs.some(n=>n.shanksMentor==='l'&&n.job==='해적'&&!n.isCrewCompanion))
   }
   for(const [key,launch,death,age] of [['m',34,37,26],['r',35,39,26]]){
    const person=P.npcs.find(n=>n.shanksMentor===key),d=P.story.mentors[key]
    assert.ok(person&&!person.isCrewCompanion&&!person.alive&&person.deathCause)
    assert.equal(person.deathAge,age)
    assert.equal(d.launchAge,launch);assert.equal(d.deathDue,death);assert.equal(d.deathYear,death);assert.ok(d.deathResolved)
   }
  }
  let selected=cur.k==='fruitOffer'?Number(j%4!==0):cur.k==='gomuChoice'?Number(gomu):cur.k==='three'?Number(skip):cur.k==='renownGate'?0:cur.k==='ifRetry'?Number(!retry):/^d\d$/.test(cur.k)?0:n.choices?j%n.choices.length:0
  if(cur.k==='finalReunion')selected=gomu?0:1
  if(['finalThreat','finalEnemyResult','finalMarineVoyage'].includes(cur.k))selected=0
  if(cur.k==='finalFarewell')selected=P.flags.bestSword?1:0
  if(n.choices?.[selected].req?.money>P.money)selected=0
  for(const [i,o] of (cur.options||[]).entries()){
   checkText(o[0],cur.id+' option '+i);if(o[1])checkText(o[1],cur.id+' outcome '+i)
  }
  if(!coverage.has(cur.id))coverage.set(cur.id,new Set());coverage.get(cur.id).add(selected)
  const fn=n.autoRun||n.choices[selected].run
  assert.ok(fn(),'cannot advance '+cur.k);assert.ok(!fn(),'duplicate click '+cur.k)
 }
 assert.equal(P.story,undefined);assert.equal(P.age,41)
 assert.equal(x.active(P).length,7)
 assert.equal(P.storyHistory.draw,Number(duelResult===0))
 assert.equal(P.storyHistory.w,Number(duelResult>0)+Number(firstWin)+Number(!skip)+Number(!skip&&finalWin)+Number(!skip&&!finalWin&&retry&&retryWin))
 assert.equal(P.storyHistory.loss,Number(duelResult<0)+Number(!firstWin)+Number(!skip&&!finalWin)+Number(!skip&&!finalWin&&retry&&!retryWin))
 assert.equal(P.flags.shanksLostArm,!gomu);assert.equal(P.flags.storyStrawHat,gomu)
 assert.equal(P.flags.storyFinale.title,endTitle)
 assert.equal(P.fruit,expectedFruit,'chosen Shanks fruit survives the ending');if(!gomu)assert.equal(P.npcs.find(n=>n.shanksMentor==='l').fruit,'고무고무 열매');else assert.ok(!P.npcs.find(n=>n.shanksMentor==='l'))
 for(const [key,visits] of Object.entries(childhoodVisits)){
  if(gomu&&key==='l')continue
  const data=P.storyHistory.mentors[key]
  assert.deepEqual(Object.keys(data.lessons).sort(),Object.keys(visits).sort())
  for(const [id,rec] of Object.entries(data.lessons))assert.equal(rec.age,visits[id][0])
 }
 return P
}
let count=0
for(let j=0;j<27;j++)for(const firstWin of [true,false])for(const finalWin of [true,false])for(const skip of [true,false])for(const retry of [true,false])for(const retryWin of [true,false]){
 run(j,firstWin,finalWin,skip,retry,retryWin);count++
}
for(let j=0;j<12;j++){run(j,j%2===0,j%3===0,j%4===0,true,j%2===1,j%2===0,true);count++}
assert.equal(coverage.size,78+newEraKeys.length+expansionKeys.length+6+7+utaKeys.length+9)
assert.equal(coverage.get('shanks_gomuChoice').size,2)
for(const k of expansionKeys)assert.ok(coverage.has('shanks_'+k),k)
for(const k of newEraKeys)assert.ok(coverage.has('shanks_'+k),k)
for(const k of utaKeys)assert.ok(coverage.has('shanks_'+k),k)
for(const [id,choices] of coverage)assert.ok(choices.size>=1,id)
assert.equal(coverage.get('shanks_ifPrep').size,3)
for(const key of ['lateTrain','postTraining'])assert.equal(coverage.get('shanks_'+key).size,4,key)
assert.equal(coverage.get('shanks_fruitOffer').size,2)
assert.equal(coverage.get('shanks_warDecision').size,2)
for(const key of ['m','mTrial','r','rTrial','mentorVisit','rReunion','mentorVoyage','mDeparture','rDeparture','mFall','rFall',...visitKeys])assert.equal(coverage.get('shanks_'+key).size,2,key)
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
const finalPlayer=run(0,true,true,false,false,false)
const globals={
 p:finalPlayer,DevilFruits:globalThis.DevilFruits,knownRokushiki:()=>[],fruitType:()=>null,raceGiantAlly:()=>false,raceDamageFactor:()=>1,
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
assert.equal(vm.runInContext('canonYear()',context),1526)
assert.equal(vm.runInContext('canonYear(p.age+1)',context),1527)
assert.ok(!vm.runInContext('canonEraLabel()',context).includes('최종전쟁'))
assert.equal(vm.runInContext('lifeTitleBadge()',context),'사황 · 세계 최강의 검사')
console.log('shared combat actions, title badge and post-ending calendar passed')

// Revision 3 active save at the old "youngNews" node keeps the same scene,
// and its launched pupils get fixed fate dates without resetting unrelated progress.
const old3={flags:{}};x.initialize(old3);old3.age=38;old3.story.routeRevision=3;old3.story.index=48;old3.story.ready=48
old3.story.mentors={m:{score:5,launched:true},r:{score:5,launched:true}}
old3.npcs=['m','r'].map(key=>({id:key,name:key,alive:true,shanksMentor:key,age:24,rel:70,job:'해적'}))
old3.story.w=7;assert.ok(x.valid(old3));x.restore(old3)
assert.equal(x.current(old3).k,'youngNews');assert.equal(old3.story.w,7)
assert.equal(old3.story.mentors.m.deathDue,37);assert.equal(old3.story.mentors.r.deathDue,38)
assert.equal(old3.npcs[0].shanksMentorFate.due,37)

// Already-completed old revision 3 save: missed death scenes appear once in free life.
// A non-departed pupil does not get a fictitious death event.
const legacyEnd=run(0,true,true,false,false,false)
legacyEnd.storyHistory.routeRevision=3
for(const key of ['m','r']){
 const person=legacyEnd.npcs.find(n=>n.shanksMentor===key),d=legacyEnd.storyHistory.mentors[key]
 Object.assign(person,{alive:true,age:27});delete person.deathAge;delete person.deathCause;delete person.shanksMentorFate
 delete d.launchAge;delete d.deathDue;delete d.deathResolved;delete d.deathYear;d.launched=key==='m'
}
legacyEnd.age=40;x.restore(legacyEnd)
const post=x.postStoryMentorScenes(legacyEnd)
assert.equal(post.length,1);assert.ok(post[0].key.endsWith('_m'))
post[0].choices[0].run();assert.equal(legacyEnd.npcs.find(n=>n.shanksMentor==='m').alive,false)
assert.equal(legacyEnd.npcs.find(n=>n.shanksMentor==='r').alive,true)
const once=JSON.stringify(legacyEnd);post[0].choices[0].run();assert.equal(JSON.stringify(legacyEnd),once)
assert.equal(x.postStoryMentorScenes(legacyEnd).length,0)
assert.equal(x.postStoryMentorScenes(finalPlayer).length,0)
console.log('v3 route migration, scheduled pupil deaths, and free-life once-only catch-up passed')

// Use the actual avatar actor and cache signature with minimal canvas-independent stubs.
const avatar=fs.readFileSync(path.join(__dirname,'../pixel-avatar.js'),'utf8')
function avSlice(from,to){const a=avatar.indexOf(from),b=avatar.indexOf(to,a+from.length);assert.ok(a>=0&&b>a);return avatar.slice(a,b)}
const actorCtx=vm.createContext({
 P:finalPlayer, G:()=>null, playerLook:()=>({}), makeActor:a=>a,tierOf:()=>0,
 resolveWeapon:()=>null,awakeningCloud:()=>null,scenePlayerId:null,realAge:()=>39,
 bodyTypeOf:()=>"normal",outfitSelection:()=>"",famSig:()=>"",sceneCtx:"calm",sceneCanonId:null,cw:400
})
vm.runInContext([avSlice('const storyLuffy=P=>','  window.inheritChildLook'),avSlice('function computeSig(P)','  function resize()')].join('\n'),actorCtx)
assert.equal(vm.runInContext('playerActor(P).canonId',actorCtx),'shanks')
assert.ok(vm.runInContext('computeSig(P).includes("|shanks|")',actorCtx))
actorCtx.P=JSON.parse(JSON.stringify(finalPlayer));actorCtx.P.story=actorCtx.P.storyHistory;actorCtx.scenePlayerId='luffy'
assert.equal(vm.runInContext('playerActor(P).canonId',actorCtx),'shanks')
delete actorCtx.P.story;delete actorCtx.P.flags.shanksStory;delete actorCtx.P.storyHistory
assert.equal(vm.runInContext('playerActor(P).canonId',actorCtx),'shanks')
actorCtx.P={...actorCtx.P,canonId:'luffy',flags:{storyFinale:{completed:true}},name:'루피'}
assert.equal(vm.runInContext('playerActor(P).canonId',actorCtx),'luffy')
actorCtx.P={...actorCtx.P,canonId:'rocks',flags:{rocksStory:true},name:'록스'}
assert.equal(vm.runInContext('playerActor(P).canonId',actorCtx),'rocks')
console.log('shared avatar identity, cache key, and Luffy/Rocks regression passed')

// Revision 4 active and completed saves retain mentor records and exact current scene.
const old4={flags:{}};x.initialize(old4);old4.age=39;old4.story.routeRevision=4;old4.story.index=57;old4.story.ready=57
old4.story.mentors={m:{score:10,launched:true,launchAge:34,deathDue:37,deathResolved:true},r:{score:10,launched:true,launchAge:35,deathDue:39}}
old4.npcs=[{id:'m',shanksMentor:'m',alive:false,deathAge:26},{id:'r',shanksMentor:'r',alive:true,age:26,rel:90}]
assert.ok(x.valid(old4));x.restore(old4);x.prepare(old4)
assert.equal(x.current(old4).k,'rFall');assert.equal(old4.story.mentors.r.launchAge,35);assert.equal(old4.story.mentors.m.deathResolved,true)
const completed4=JSON.parse(JSON.stringify(finalPlayer));completed4.storyHistory.routeRevision=4
const fateBefore=JSON.stringify(completed4.storyHistory.mentors)
x.restore(completed4);assert.equal(JSON.stringify(completed4.storyHistory.mentors),fateBefore)
assert.equal(x.postStoryMentorScenes(completed4).length,0)
console.log('revision 4 active/completed migration and child-lesson persistence passed')

// Already-saved day 2/3: only the remaining rounds play; previous score survives.
for(const day of [1,2]){
 const api=mockApi([],Array.from({length:3-day},()=>round('player')))
 const a=globalThis.ShanksStory.createAdapter(api),p={flags:{}}
 a.initialize(p)
 while(a.current(p).k!=='d0'){a.prepare(p);const n=a.scene(p);assert.ok((n.autoRun||n.choices[0].run)())}
 p.story.index+=day;p.story.duelScore=[0,day];a.prepare(p)
 const n=a.scene(p),saved=JSON.stringify(p)
 assert.equal(n.shanksDuel.rounds,3-day);assert.equal(n.shanksDuel.kind,'first')
 const real=api.shanksDuel;api.shanksDuel=()=>null;assert.equal(n.choices[0].run(),false);assert.equal(JSON.stringify(p),saved)
 api.shanksDuel=()=>({version:1,rounds:[]});assert.equal(n.choices[0].run(),false);assert.equal(JSON.stringify(p),saved)
 api.shanksDuel=real;assert.ok(n.choices[0].run());assert.equal(a.current(p).k,'draw');assert.deepEqual(p.story.duelScore,[3-day,day]);assert.ok(!n.choices[0].run())
}
console.log('partial old duel save, missing/invalid result and duplicate confirmation passed')

// Actual storyDraw modal bridge: cancel, stale result, single confirmation,
// and API redemption must not advance the save before a completed duel.
{
 const storyMode=fs.readFileSync(path.join(__dirname,'../story-mode.js'),'utf8');
 const a=storyMode.indexOf('  if(x.shanksDuel){'),b=storyMode.indexOf('  if(x.rocksChallenges',a);
 assert.ok(a>=0&&b>a);
 const apiLine=storyMode.split('\n').find(line=>line.trim().startsWith('shanksDuel:(P,config)=>'));
 let callback,proceeds=0;
 const player={story:{index:5}},btn={disabled:false,isConnected:true,focus(){},onclick(){proceeds++;}};
 const ctx=vm.createContext({p:player,x:{shanksDuel:{kind:'title',rounds:1}},awaiting:true,finished:false,shanksDuelVerdict:null,
  $:()=>({querySelector:()=>btn}),ShanksDuel:{validResult:globalThis.ShanksDuel.validResult,open(opts){callback=opts;return true;}}});
 vm.runInContext('const API={'+apiLine+'};'+storyMode.slice(a,b),ctx);
 btn.onclick();assert.equal(proceeds,0);assert.ok(btn.disabled);callback.onClose();assert.equal(btn.disabled,false);assert.equal(proceeds,0);
 btn.onclick();player.story.index++;callback.onFinish({version:1,rounds:[round('player')]});assert.equal(proceeds,0);assert.equal(btn.disabled,false);
 btn.onclick();callback.onFinish({version:1,rounds:[round('player')]});assert.equal(proceeds,1);
 const valid=vm.runInContext('API.shanksDuel(p,x.shanksDuel)',ctx);assert.ok(valid);assert.equal(vm.runInContext('API.shanksDuel(p,x.shanksDuel)',ctx),null);
}
console.log('native storyDraw bridge: cancel, stale result, confirmed API consumption passed')

// Revision 5 active-saves at the old closing scenes enter the new chapter without
// duplicate Mihawk rewards or replaying a decided title fight.
{
 const adapter=globalThis.ShanksStory.createAdapter(mockApi([true]))
 // Obtain snapshots with actual player stats, then reconstruct revision-5 cursors
 // (the inserted postwar scenes were absent from that numeric route).
 let p={flags:{}},snapshots={}
 adapter.initialize(p)
 for(let t=0;t<210;t++){
  adapter.prepare(p)
  const n=adapter.current(p);if(!n)break
  if(['three','ifPrep','if','end'].includes(n.k))snapshots[n.k]=JSON.parse(JSON.stringify(p))
  const scene=adapter.scene(p);assert.ok((scene.autoRun||scene.choices[0].run)())
 }
 // Remove the 21 new nodes from the new cursor for the old v5 closing nodes.
 for(const key of ['three','ifPrep','if','end']){
  const old=snapshots[key];assert.ok(old,key)
  old.story.routeRevision=5;old.story.index-=newEraKeys.length+expansionKeys.length+6+(key==='three'?0:8)+utaOffset(key)+finalOffset(key);delete old.story.swordRace;delete old.story.finale;old.story.ready=old.story.index
  delete old.story.worldState.events.shanksPostWarCompleted
  for(const event of Object.keys(old.story.worldState.events))if(event.startsWith('shanks'))delete old.story.worldState.events[event]
  assert.ok(adapter.valid(old));adapter.restore(old);adapter.prepare(old)
  assert.equal(adapter.current(old).k,key==='three'||key==='end'?'postReturn':key)
  let seenNew=false,seenThree=0,seenTitleDuel=0
  for(let t=0;t<65;t++){
   adapter.prepare(old)
   const n=adapter.current(old);if(!n)break
   if(n.k==='postReturn')seenNew=true
   if(n.k==='three')seenThree++
   if(n.k==='if')seenTitleDuel++
   const scene=adapter.scene(old);assert.ok((scene.autoRun||scene.choices[0].run)(),n.k)
  }
  assert.ok(seenNew,key);assert.equal(seenThree,key==='three'?1:0)
  assert.equal(seenTitleDuel,key==='end'?0:1)
  assert.ok(old.story.ending&&old.story.worldState.events.shanksPostWarCompleted,key)
 }
 const completed=run(0,true,true,true,false,false)
 completed.storyHistory.routeRevision=5
 const before=JSON.stringify(completed.npcs);adapter.restore(completed)
 assert.equal(completed.story,undefined);assert.equal(JSON.stringify(completed.npcs),before)
 console.log('revision 5 closing-scene migration and completed-save preservation passed')
}

// Revision 6 had all of the postwar chapter, but not any of the ten new nodes.
{
 const a=globalThis.ShanksStory.createAdapter(mockApi([true,true]))
 const p={flags:{}},snap={}
 a.initialize(p)
 for(let t=0;t<210;t++){
  a.prepare(p);const n=a.current(p);if(!n)break
  if(['newCrew','emperor','war','postReturn','three','end'].includes(n.k))snap[n.k]=JSON.parse(JSON.stringify(p))
  const scene=a.scene(p);assert.ok((scene.autoRun||scene.choices[0].run)(),n.k)
 }
 for(const [key,offset,expected] of [['newCrew',6,'fruitOffer'],['emperor',8,'formerEmperorIntro'],['war',13,'warDecision'],['postReturn',15,'postReturn'],['three',16,'three'],['end',24,'finalMemorial']]){
  const old=snap[key];assert.ok(old,key)
  old.story.routeRevision=6;old.story.index-=offset+utaOffset(key)+finalOffset(key);delete old.story.finale;old.story.ready=old.story.index;delete old.story.swordRace
  assert.ok(a.valid(old),key);a.restore(old);a.prepare(old)
  assert.equal(a.current(old).k,expected,key)
  if(key==='three'||key==='end')assert.ok(!old.story.postWarLegacyDuel)
 }
 console.log('revision 6 migration: new checkpoints injected before unplayed scenes, old ending preserved')
}

// Revision 7: replay only the newly inserted convoy when Fuusha is still unplayed.
{
 const a=globalThis.ShanksStory.createAdapter(mockApi([true,true]))
 const p={flags:{}},snap={}
 a.initialize(p)
 for(let t=0;t<210;t++){
  a.prepare(p);const n=a.current(p);if(!n)break
  if(['l','lInterview','emperor','war','postReturn','three','end'].includes(n.k))snap[n.k]=JSON.parse(JSON.stringify(p))
  const scene=a.scene(p);assert.ok((scene.autoRun||scene.choices[0].run)(),n.k)
 }
 for(const [key,offset,expected] of [['l',4,'convoyIntro'],['lInterview',4,'lInterview'],['emperor',4,'emperor'],['war',5,'war'],['postReturn',5,'postReturn'],['three',6,'three'],['end',14,'finalMemorial']]){
  const old=snap[key];assert.ok(old,key)
  old.story.routeRevision=7;old.story.index-=offset+utaOffset(key)+finalOffset(key);delete old.story.finale;old.story.ready=old.story.index;delete old.story.swordRace
  for(const k of ['shanksGomuTaken','shanksGomuOwner'])delete old.story.worldState.events[k]
  // Before the first meeting, an old save has not taken the government cargo.
  assert.ok(a.valid(old),key);a.restore(old);a.prepare(old)
  assert.equal(a.current(old).k,expected,key)
 }
 console.log('revision 7 migration: convoy inserted before first meeting, late route progress preserved')
}

// Fame race: public results move both bars, and the final title is conditional.
{
 const raceRun=(wins,rival,finalWin,gateExit=false,seedGomu=false)=>{
  const api=mockApi([true,finalWin,true],undefined,true,true,true,false,false,name=>wins.includes(name),rival)
  const a=globalThis.ShanksStory.createAdapter(api);let p={flags:{}},seen=[],snap={}
  a.initialize(p)
  for(let i=0;i<155;i++){
   a.prepare(p);const cur=a.current(p);if(!cur)break
   const k=cur.k;seen.push(k);snap[k]=JSON.parse(JSON.stringify(p))
   // Saving/loading at every node must not award additional fame.
   p=JSON.parse(JSON.stringify(p));a.restore(p);a.prepare(p)
   const sc=a.scene(p),r=p.story.swordRace,before=r&&JSON.stringify(r)
   if(r){assert.ok(r.player<=180&&r.rival<=180);assert.equal(JSON.stringify(p.story.swordRace),before)}
   const pick=k==='gomuChoice'?Number(seedGomu):k==='renownGate'&&sc.choices.length===2?Number(gateExit):k==='ifRetry'&&sc.choices.length===2?1:0
   const action=sc.autoRun||sc.choices[pick].run
   assert.ok(action(),k);assert.ok(!action(),'duplicate '+k)
  }
  assert.ok(a.finishStory(p))
  const race=p.storyHistory.swordRace
  for(const side of ['player','rival']){
   const start=snap.renownIntro.story.swordRace[side]
   assert.equal(race[side],Math.min(180,start+race.history.reduce((sum,x)=>sum+x[side],0)))
  }
  return {p,race,seen,snap}
 }
 const defeated=raceRun([],'enemy',true)
 assert.ok(defeated.seen.includes('renownLast'));assert.ok(!defeated.seen.includes('if'))
 assert.equal(defeated.race.wins,0);assert.equal(defeated.race.losses,5);assert.equal(defeated.race.status,'ended');assert.equal(defeated.p.flags.bestSword,false)
 const recovered=raceRun(['캐번디시','비스타','실버즈 레일리'],'enemy',true,false,true)
 assert.ok(recovered.seen.includes('renownLast')&&recovered.seen.includes('if'));assert.equal(recovered.race.wins,3)
 assert.ok(recovered.race.player>recovered.race.rival);assert.equal(recovered.race.status,'champion');assert.equal(recovered.p.flags.bestSword,true)
 const won=raceRun(['캐번디시','비스타','시류','후지토라'],'draw',true)
 assert.ok(!won.seen.includes('renownLast'));assert.equal(won.race.status,'champion')
 assert.equal(won.race.history.find(v=>v.name==='미호크 중간 결투').outcome,'무승부')
 const lost=raceRun(['캐번디시','비스타','시류','후지토라'],'player',false)
 assert.equal(lost.race.status,'ended');assert.equal(lost.p.flags.bestSword,false)
 const exited=raceRun(['캐번디시','비스타','시류','후지토라'],'player',true,true)
 assert.ok(!exited.seen.includes('if'));assert.equal(exited.race.status,'ended');assert.equal(exited.p.flags.bestSword,false)
 // v8 not-yet-played title preparation enters the richer race. An already
 // started old title fight keeps its original cursor and no fabricated fame.
 const a=globalThis.ShanksStory.createAdapter(mockApi([true]))
 for(const [key,expected] of [['ifPrep','renownIntro'],['if','if'],['end','finalMemorial']]){
  const old=JSON.parse(JSON.stringify(won.snap[key]));old.story.routeRevision=8;old.story.index-=8+utaOffset(key)+finalOffset(key);delete old.story.finale;old.story.ready=old.story.index;delete old.story.swordRace
  assert.ok(a.valid(old),key);a.restore(old);a.prepare(old)
  assert.equal(a.current(old).k,expected);assert.equal(!!old.story.swordRace,key==='ifPrep')
 }
 // Edge: qualified challenger can lose the right to a retry if rival widens lead.
 const edge=JSON.parse(JSON.stringify(won.snap.if));edge.story.swordRace={player:80,rival:104,wins:2,losses:2,history:[],status:'active'}
 const edgeAdapter=globalThis.ShanksStory.createAdapter(mockApi([false]))
 assert.ok(edgeAdapter.scene(edge).choices[0].run());edgeAdapter.prepare(edge)
 const retry=edgeAdapter.scene(edge);assert.equal(edgeAdapter.current(edge).k,'ifRetry');assert.equal(retry.choices.length,1)
 assert.ok(retry.choices[0].run());assert.equal(edgeAdapter.current(edge).k,'finalMemorial');assert.equal(edge.flags.bestSword,false)
 console.log('sword fame: qualification, failed/optional recovery, draw, IF, exit, final loss, v8 migration and retry-gate passed')
}
{
 const source=fs.readFileSync(path.join(__dirname,'../story-mode.js'),'utf8')
 const a=source.indexOf('function showSwordRace('),b=source.indexOf('/* 기존 setEvent',a)
 assert.ok(a>=0&&b>a)
 const elem=tag=>({tag,style:{},children:[],attrs:{},append(...n){this.children.push(...n)},prepend(n){this.children.unshift(n)},setAttribute(k,v){this.attrs[k]=v}})
 const ctx=vm.createContext({document:{createElement:elem}})
 vm.runInContext(source.slice(a,b),ctx)
 const host=elem('div')
 ctx.showSwordRace(host,null);assert.equal(host.children.length,0)
 ctx.showSwordRace(host,{player:90,rival:72,max:180,wins:2,losses:1,qualified:true,status:'active',latest:{name:'비스타',outcome:'승리',player:17,rival:4}})
 const all=(node)=>[node,...node.children.flatMap(all)],nodes=all(host)
 const bars=nodes.filter(n=>n.attrs.role==='progressbar')
 assert.equal(bars.length,2);assert.equal(bars[0].attrs['aria-valuenow'],'90');assert.equal(bars[1].attrs['aria-valuenow'],'72')
 assert.match(bars[0].children[0].style.cssText,/width:50%/);assert.match(bars[1].children[0].style.cssText,/width:40%/)
 assert.ok(nodes.some(n=>n.textContent?.includes('칭호전 진출 조건 달성')))
 console.log('sword fame chart: common scale, accessible values and no-chart fallback passed')
}

// A pre-existing revision-9 save showing the former fruit choices draws once.
{
 const fruits=globalThis.DevilFruits,all=fruits.order.flatMap(g=>fruits.grades[g]).filter(f=>f!=='고무고무 열매')
 const a=globalThis.ShanksStory.createAdapter(mockApi([true]))
 let p={flags:{}};a.initialize(p)
 for(let i=0;i<150;i++){
  a.prepare(p);if(a.current(p).k==='fruitOffer')break
  const n=a.scene(p);assert.ok((n.autoRun||n.choices[0].run)())
 }
 assert.equal(a.current(p).k,'fruitOffer')
 delete p.story.fruitOfferFruit
 const old=JSON.stringify(p)
 // Every registered fruit except Gomu can be obtained and persisted.
 for(const fruit of all){
  let calls=0
  const api=mockApi();api.rollFruit=excluded=>{assert.deepEqual(excluded,['고무고무 열매']);calls++;return fruit}
  const adapter=globalThis.ShanksStory.createAdapter(api)
  let q=JSON.parse(old)
  adapter.restore(q);const sc=adapter.scene(q)
  assert.equal(calls,1);assert.equal(sc.fruitAvatar.name,fruit);assert.equal(q.story.fruitOfferFruit,fruit)
  q=JSON.parse(JSON.stringify(q));adapter.restore(q);const restored=adapter.scene(q)
  assert.equal(calls,1);assert.equal(restored.fruitAvatar.name,fruit);assert.equal(restored.choices.length,2)
  assert.ok(restored.choices[1].run());assert.ok(!restored.choices[1].run())
  assert.equal(q.fruit,fruit);assert.equal(q.fruitCount,1);assert.ok(q.flags.shanksFruitIF)
  assert.ok(q.story.note.includes(fruit));adapter.prepare(q)
  assert.equal(adapter.current(q).k,'fruitPractice');assert.equal(adapter.scene(q).fruitAvatar,fruit)
 }
 console.log('random Shanks IF: '+all.length+' eligible fruits; one persistent roll, legacy event restore, and duplicate protection passed')
}

// New v10 Uta chapter: a v9 player who has not passed the decisive
// episode gets the new choice. Later saves preserve their chronological cursor.
{
 const a=globalThis.ShanksStory.createAdapter(mockApi([true,true]))
 const p={flags:{}},snap={}
 a.initialize(p)
 for(let t=0;t<200;t++){
  a.prepare(p);const n=a.current(p);if(!n)break
  if(['firstBounty','lFruit','postReturn','end'].includes(n.k))snap[n.k]=JSON.parse(JSON.stringify(p))
  const scene=a.scene(p);assert.ok((scene.autoRun||scene.choices[0].run)(),n.k)
 }
 const strip=(key,offset)=>{
  const old=JSON.parse(JSON.stringify(snap[key]));old.story.routeRevision=9;old.story.index-=offset;old.story.ready=old.story.index
  old.npcs=old.npcs.filter(n=>!n.shanksUta);old.children=0;delete old.flags.shanksUtaIF;delete old.flags.elegiaDisasterShown
  for(const k of Object.keys(old.story.worldState.events))if(/^shanksUta|^shanksElegia/.test(k))delete old.story.worldState.events[k]
  delete old.story.worldState.characters.uta
  return old
 }
 const already20=strip('firstBounty',2);a.restore(already20);a.prepare(already20);assert.equal(already20.age,20);assert.equal(a.current(already20).k,'firstBounty');assert.equal(already20.npcs.find(n=>n.shanksUta).age,2)
 const early=strip('firstBounty',2);early.age=19;delete early.story.ready;const earlyAge=early.age
 assert.ok(a.valid(early));a.restore(early);a.prepare(early);assert.equal(a.current(early).k,'utaFound')
 assert.equal(early.age,earlyAge);assert.equal(early.npcs.some(n=>n.shanksUta),false)
 assert.ok(a.scene(early).choices[0].run());a.prepare(early);assert.equal(early.npcs.filter(n=>n.shanksUta).length,1)
 const before=strip('lFruit',9);const beforeAge=before.age
 assert.ok(a.valid(before));a.restore(before);a.prepare(before);assert.equal(a.current(before).k,'utaElegia')
 assert.equal(before.age,beforeAge);assert.ok(a.scene(before).choices[0].run());a.prepare(before);assert.ok(a.scene(before).choices[0].run());a.prepare(before)
 assert.equal(a.current(before).k,'utaDecision');const stale=a.scene(before);assert.ok(stale.choices[1].run());assert.equal(stale.choices[0].run(),false);a.prepare(before)
 assert.equal(a.current(before).k,'utaAboard');assert.equal(before.flags.shanksUtaIF,true);assert.equal(before.npcs.filter(n=>n.shanksUta).length,1)
 const late=strip('postReturn',12);const lateAge=late.age;assert.ok(a.valid(late));a.restore(late);a.prepare(late)
 assert.equal(a.current(late).k,'postReturn');assert.equal(late.age,lateAge);assert.equal(late.story.worldState.events.shanksUtaRoute,'elegia')
 assert.equal(late.npcs.find(n=>n.shanksUta).mapFollow,false);assert.equal(late.npcs.find(n=>n.shanksUta).age,21)
 const copy=JSON.parse(JSON.stringify(late));a.restore(copy);a.prepare(copy);assert.equal(copy.npcs.filter(n=>n.shanksUta).length,1);assert.equal(copy.children,1)
 const completed=JSON.parse(JSON.stringify(p));assert.ok(a.finishStory(completed));completed.storyHistory.routeRevision=9
 const past=JSON.stringify(completed.npcs);a.restore(completed);assert.equal(JSON.stringify(completed.npcs),past);assert.equal(completed.story,undefined)
 for(const file of ['child Uta.png','Uta.png','elegia.png','Film Red.png','Tot Musica.png'])assert.ok(fs.existsSync(path.join(__dirname,'..',file)),file)
 console.log('Uta: v9 childhood/disaster migrations, same-year IF selection, late and completed save preservation, existing image assets passed')
}
