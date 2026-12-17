const assert=require('node:assert/strict')
require('../shanks-story.js')
const T=globalThis.ShanksStory.text
const checkText=(str,label)=>{
 assert.equal(typeof str,'string',label)
 assert.ok(str.trim(),label)
 assert.ok(!/\\[rn]/.test(str),label+' contains escaped newline')
}
const coverage=new Map()
function run(j,firstWin,finalWin,skip){
 let P={flags:{}},calls=0,endTitle
 const A={place:(p,name)=>p.place={name,sea:'sea'},join:(p,name,m)=>p.npcs.push({...m,name,alive:true,storyCrew:true}),ship:(p,name)=>p.vessel=name==='없음'?null:{},rocksCareer(){},rocksFinish(){},battle(){return calls++===0?firstWin:finalWin}}
 const x=globalThis.ShanksStory.createAdapter(A)
 x.initialize(P)
 for(let t=0;t<40;t++){
  x.prepare(P)
  assert.ok(x.valid(P))
  if(x.finishStory(P))break
  let before=JSON.stringify(P)
  P=JSON.parse(before)
  const cur=x.current(P),n=x.scene(P)
  assert.equal(JSON.stringify(P),before,'scene rendering mutated save')
  checkText(n.title,n.key)
  checkText(n.body,n.key)
  checkText(x.ifSummary(P),'history')
  if(cur.k===2){
   assert.ok(n.body.startsWith('어느덧 배 위에서'))
   assert.ok(n.body.includes('\n\n지난 장면의 결과 — '))
   P.story.note='옛 결과\\n\\n잘못된 줄바꿈'
   const resumed=x.scene(P)
   assert.ok(!resumed.body.includes('옛 결과'))
   assert.ok(!/\\[rn]/.test(resumed.body))
   P.story.note=JSON.parse(before).story.note
  }
  if(cur.k==='l'){
   assert.ok(n.choices[1].title.includes(firstWin?'승리한':'배운 점'))
  }
  if(cur.k==='end'){
   endTitle=cur.title
   assert.equal(endTitle,skip?'새로운 시대를 향해':finalWin?'다시 이뤄 낸 승리':'끝나지 않은 경쟁')
   assert.match(cur.body,skip?/칼을 겨누는 대신/:finalWin?/재결투에서 승리/:/재결투에서 패배/)
   // Old v2 save without the new lastDuelWon field still resolves correctly.
   delete P.story.lastDuelWon
   assert.equal(x.current(P).title,endTitle)
  }
  const selected=cur.k==='three'?Number(skip):n.choices?j%n.choices.length:0
  for(const [i,o] of (cur.options||[]).entries()){
   checkText(o[0],cur.id+' option '+i)
   if(o[1])checkText(o[1],cur.id+' outcome '+i)
  }
  if(!coverage.has(cur.id))coverage.set(cur.id,new Set())
  coverage.get(cur.id).add(selected)
  const fn=n.autoRun||n.choices[selected].run
  assert.ok(fn(),'cannot advance '+t)
  assert.ok(!fn(),'duplicate click '+t)
 }
 assert.equal(P.story,undefined)
 assert.equal(P.age,39)
 assert.equal(x.active(P).length,3)
 assert.equal(calls,skip?1:2)
 assert.equal(P.storyHistory.draw,1)
 assert.equal(P.storyHistory.w,Number(firstWin)+Number(!skip&&finalWin))
 assert.equal(P.storyHistory.loss,calls-P.storyHistory.w)
 assert.equal(P.flags.shanksLostArm,true)
 assert.equal(P.flags.storyStrawHat,false)
 assert.equal(P.flags.storyFinale.title,endTitle)
}
let count=0
for(let j=0;j<12;j++)for(const firstWin of [true,false])for(const finalWin of [true,false])for(const skip of [true,false]){
 run(j,firstWin,finalWin,skip)
 count++
}
assert.equal(coverage.size,35)
for(const [id,choices] of coverage){
 const expected=['train','deck','rest'].includes(id.slice(7))?(id==='shanks_train'?3:4):/^shanks_d\d$/.test(id)?3: /^shanks_(0|1|2|3|4|5|6|7|8|9|10|11|12|14|m|r|l|hat|news|three)$/.test(id)?2:1
 assert.equal(choices.size,expected,id+' all choices covered')
}
assert.equal(T.cleanText('문장\\n\\n문장'),'문장\n\n문장')
assert.equal(T.cleanText('문장\\\\n문장'),'문장\n문장')
assert.equal(T.cleanText('문장\\\\r\\\\n문장'),'문장\n문장')
console.log(count+' complete route runs; '+coverage.size+' scenes and every choice covered')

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
