const G=require('../companion-growth.js');
(function tests(G){
  const check=(c,m)=>{if(!c)throw Error(m);};
  let P={age:20,status:"해적",crew:"테스트",vessel:{},flags:{},npcs:[]};
  const make=(i,p=20)=>({id:"n"+i,name:"동료"+i,age:20,alive:true,isCrewCompanion:true,partyName:"테스트",power:p,rel:80});
  const n=make(0);P.npcs=[n];G.init(P,n,()=>0);check(n.companionGrowth.talent===0,"talent");
  G.annual(P,n,()=>{},()=>0);const old=n.power;G.annual(P,n,()=>{},()=>0);check(n.power===old,"duplicate annual");
  for(let i=0;i<100;i++){P.age++;G.annual(P,n,()=>{},()=>0);}check(n.power===55,"ordinary cap");
  P.npcs=Array.from({length:100},(_,i)=>make(i,100));check(G.groupBonus(P)<=.04,"group cap");check(G.groupBonus(P,{story:true})<=.03,"story cap");
  P.npcs.forEach(n=>n.storyAway=true);check(G.groupBonus(P)===0,"away");P.npcs.forEach(n=>{n.storyAway=false;n.partyName="other";});check(G.groupBonus(P)===0,"old crew");
  P.npcs=[make(1,30),make(2,40)];G.battle(P);const sum=P.npcs.reduce((a,n)=>a+n.power,0);G.battle(P);check(sum===P.npcs.reduce((a,n)=>a+n.power,0),"battle budget");
  const z={id:"z",canonId:"zoro",name:"조로",storyCrew:true,isCrewCompanion:true,alive:true,age:19,power:36};const nami={id:"na",canonId:"nami",name:"나미",storyCrew:true,isCrewCompanion:true,alive:true,age:18,power:10};
  P.story={index:0};P.npcs=[z,nami];G.storyStep(P,{chapter:7});check(z.power===43&&nami.power===16,"story differentiation");G.storyStep(P,{chapter:7});check(z.power===43,"story repeat");z.storyAway=true;G.storyStep(P,{chapter:27});check(z.power===43&&nami.power===43,"story absence");z.storyAway=false;G.storyStep(P,{chapter:27});check(z.power===76&&z.companionGrowth.haki["무장색"]===20,"reunion");z.alive=false;G.storyStep(P,{chapter:39});check(z.power===76&&nami.power===63,"dead");
  return "10+ checks passed";
})(G);
console.log('companion growth tests passed');
