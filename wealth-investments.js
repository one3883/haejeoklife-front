/* Persistent investment portfolio and wealth dream milestones. */
(function(root){
"use strict";
const TARGET=300000000;
const TYPES=[
 {id:"rental",name:"임대 주택",price:5000000,income:800000,max:5},
 {id:"shop",name:"상점 건물",price:20000000,income:3000000,max:5},
 {id:"merchantShip",name:"상선 사업",price:50000000,income:7000000,max:3},
 {id:"shipyard",name:"대형 조선소",price:80000000,income:11000000,max:2},
 {id:"tradeCompany",name:"대형 무역 회사",price:100000000,income:15000000,max:2},
 {id:"international",name:"국제 무역 기업",price:200000000,income:30000000,max:1}
];
const MILESTONES=[
 {id:"first",threshold:5000000,title:"첫 번째 사업",body:"모은 돈을 바탕으로 작은 임대 사업을 시작할 수 있게 되었습니다.",type:"rental"},
 {id:"expand",threshold:20000000,title:"돈이 돈을 부른다",body:"상인들이 당신에게 상점 운영을 제안합니다. 꾸준한 수입을 만드는 기회입니다.",type:"shop"},
 {id:"merchant",threshold:50000000,title:"유명한 자산가",body:"항구의 상단이 당신의 자본력에 주목합니다. 상선 사업을 시작할 기회입니다.",type:"merchantShip"},
 {id:"magnate",threshold:100000000,title:"바다의 큰손",body:"여러 섬의 상인들이 당신과 대규모 무역 회사를 세우고 싶어 합니다.",type:"tradeCompany"},
 {id:"tycoon",threshold:200000000,title:"세계적인 거부",body:"바다를 넘나드는 국제 무역 기업을 운영할 수 있는 규모의 자산을 갖추었습니다.",type:"international"}
];
const type=id=>TYPES.find(x=>x.id===id);
const eligible=p=>!!p&&!p.story&&!p.flags?.storyFinale?.completed&&p.age>=16&&p.health>0&&!p.flags?.pendingDeath&&!p.flags?.impelDown&&p.job!=="노예"&&!/수감/.test(p.job||"");
function ages(p,id){
 const t=type(id),record=p?.assets?.investments?.[id];if(!t||!record)return [];
 const source=Array.isArray(record.ages)?record.ages:[record.boughtAge];
 return source.filter(a=>Number.isInteger(a)&&a>=0&&a<=p.age).slice(0,t.max);
}
function count(p,id){return ages(p,id).length;}
function value(p){return TYPES.reduce((sum,t)=>sum+count(p,t.id)*t.price,0);}
function netWorth(p){return (Number.isFinite(p?.money)?p.money:0)+value(p);}
function income(p,nextYear=false){return eligible(p)?TYPES.reduce((sum,t)=>sum+t.income*ages(p,t.id).filter(a=>a<p.age+(nextYear?1:0)).length,0):0;}
function canBuy(p,id){const t=type(id);return !!t&&eligible(p)&&count(p,id)<t.max&&p.money>=t.price;}
function buy(p,id){
 if(!canBuy(p,id))return false;const t=type(id),a=ages(p,id);a.push(p.age);
 const assets=(p.assets||={});(assets.investments||={})[id]={ages:a};p.money-=t.price;return true;
}
function canSell(p,id){return eligible(p)&&count(p,id)>0;}
function sell(p,id){
 if(!canSell(p,id))return false;const t=type(id),a=ages(p,id).sort((x,y)=>x-y);a.pop();
 if(a.length)p.assets.investments[id]={ages:a};else delete p.assets.investments[id];
 p.money+=t.price;return true;
}
function milestone(p,id){
 if(!eligible(p)||!(p.dream?.id==="rich"&&p.dream.status==="진행"||p.sideDream?.id==="rich"&&p.sideDream.status==="진행")||netWorth(p)>=TARGET)return null;
 const m=id?MILESTONES.find(x=>x.id===id):MILESTONES.find(x=>netWorth(p)>=x.threshold&&!p.flags?.wealthMilestones?.[x.id]);
 return m&&netWorth(p)>=m.threshold&&!p.flags?.wealthMilestones?.[m.id]?m:null;
}
function resolveMilestone(p,id,invest){
 const m=milestone(p,id);if(!m||invest&&!canBuy(p,m.type))return false;
 if(invest&&!buy(p,m.type))return false;
 ((p.flags||={}).wealthMilestones||={})[id]=true;return true;
}
root.WealthInvestments={TARGET,TYPES,MILESTONES,type,eligible,ages,count,value,netWorth,income,canBuy,buy,canSell,sell,milestone,resolveMilestone};
if(typeof module!=="undefined"&&module.exports)module.exports=root.WealthInvestments;
})(typeof window!=="undefined"?window:globalThis);
