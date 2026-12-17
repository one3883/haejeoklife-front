const assert=require('node:assert/strict')
require('../shanks-story.js')
function run(ShanksStory){
for(let j=0;j<12;j++){
 let P={flags:{}},calls=0
 const A={place:(p,name)=>p.place={name,sea:'sea'},join:(p,name,m)=>p.npcs.push({...m,name,alive:true,storyCrew:true}),ship:(p,name)=>p.vessel=name==='없음'?null:{},rocksCareer(){},rocksFinish(){},battle(){calls++;return j%2===0}}
 const x=ShanksStory.createAdapter(A)
 x.initialize(P)
 for(let t=0;t<40;t++){
  x.prepare(P)
  if(!x.valid(P))throw Error('invalid')
  if(x.finishStory(P))break
  let before=JSON.stringify(P)
  P=JSON.parse(before)
  let n=x.scene(P)
  if(!n.title||!n.body||JSON.stringify(P)!==before)throw Error('scene '+t)
  let fn=n.autoRun||n.choices[j%n.choices.length].run
  if(!fn()||fn())throw Error('duplicate '+t)
 }
 if(P.story||P.age!==39||x.active(P).length!==3||calls!==(j%2?1:2)||P.storyHistory.draw!==1)throw Error('end')
}
return '12 passed'
}
assert.equal(run(globalThis.ShanksStory),'12 passed')
console.log('Shanks routes passed')
