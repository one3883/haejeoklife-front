"use strict";
// 열매 막타 효과 규칙: 대상 열매 5종, 핵심 인물 제외, 효과와 대가, 이후 승률·장면 문구·수명.
const assert=require("node:assert/strict"),M=require("../fruit-finisher.js"),F=require("../devil-fruits.js");
for(const f of Object.keys(M.FRUITS))assert(F.gradeOf[f],f+" 열매 등급표에 있어야 함");
assert.equal(F.gradeOf["호르몬호르몬 열매"],"C");
const P=(o={})=>({age:30,health:80,happiness:50,reputation:10,flags:{},npcs:[],...o});
// 핵심 인물·이름 없는 적·스토리 모드·이미 인연 있는 인물은 제외
for(const id of ["luffy","zoro","shanks","kaido","akainu","saturn","saturn_beast","imu","doflamingo","future_luffy",null])assert.equal(M.eligible(P(),"하비하비 열매",{id,name:"x"}),null,String(id));
assert.equal(M.eligible(P(),"고무고무 열매",{id:"king",name:"킹"}),null);
assert.equal(M.eligible(P({story:true}),"하비하비 열매",{id:"king",name:"킹"}),null);
assert.equal(M.eligible(P({npcs:[{canonId:"king"}]}),"하비하비 열매",{id:"king",name:"킹"}),null);
assert.equal(M.eligible(P({npcs:[{namedRecruit:"king"}]}),"하비하비 열매",{id:"king",name:"킹"}),null);
// 다섯 열매의 효과
const kinds={"하비하비 열매":"toy","나이나이 열매":"young","수술수술 열매":"heart","소울소울 열매":"soul","호르몬호르몬 열매":"hormone"};
for(const [f,k] of Object.entries(kinds)){
 const p=P(),e=M.eligible(p,f,{id:"king",name:"킹"});
 assert.deepEqual([e.kind,e.id,e.name],[k,"king","킹"]);
 const before={...p},r=M.apply(p,e);
 assert.equal(M.markOf(p,"king").kind,k);assert(r.log&&r.body,"결과 문장");
 assert(!/\(를\)|\(을\)|\(이\)|\(가\)/.test(r.body+r.log),"괄호 조사 금지");
 assert(!/킹킹/.test(r.body),"이름 중복 없음");
 // 대가가 있다
 const cost=p.happiness<before.happiness||p.health<before.health||p.reputation<before.reputation;
 assert(cost,k+" 대가");
 assert.equal(M.eligible(p,f,{id:"king",name:"킹"}),null,"한 사람에게 한 번만");
}
// 이후 승률과 장면 문구
{const p=P();M.apply(p,M.eligible(p,"나이나이 열매",{id:"king",name:"킹"}));assert.equal(M.chanceBonus(p,"king"),.12);assert.match(M.encounterNote(p,"king"),/어려진/);assert.equal(M.chanceBonus(p,"queen"),0);}
{const p=P();M.apply(p,M.eligible(p,"호르몬호르몬 열매",{id:"king",name:"킹"}));assert.match(M.encounterNote(p,"king"),/성별이 바뀐/);}
{const p=P();M.apply(p,M.eligible(p,"수술수술 열매",{id:"king",name:"킹"}));assert(M.hasHeart(p,"king"));M.markOf(p,"king").lost=true;assert(!M.hasHeart(p,"king"));assert.equal(M.chanceBonus(p,"king"),0);}
// 수명: 5년씩, 최대 20년, 노년 사망 위험만 낮춤
{const p=P();const ids=["king","queen","jack","sasaki","ulti"];for(const id of ids)M.apply(p,M.eligible(p,"소울소울 열매",{id,name:id}));
 assert.equal(p.flags.fruitFinisher.soulYears,20);assert.equal(M.deathFactor(p),1);p.age=70;assert.equal(+M.deathFactor(p).toFixed(2),.2>.55?.2:.55);
 const q=P({age:70});M.apply(q,M.eligible(q,"소울소울 열매",{id:"king",name:"킹"}));assert.equal(+M.deathFactor(q).toFixed(2),.8);}
// 장난감: 3년 지나야, 5년 간격, 해시로 고름(난수 없음)
{const p=P({age:20});M.apply(p,M.eligible(p,"하비하비 열매",{id:"king",name:"킹"}));assert.equal(M.isToy(p,"king"),true);
 assert.equal(M.toyDue(p),null);let hit=0;for(let a=23;a<80;a++){p.age=a;if(M.toyDue(p)){hit++;p.flags.fruitFinisher.toyAge=a;}}assert(hit>=3&&hit<=12,"장난감 장면 빈도 "+hit);
 assert.equal(M.toyDue({...p,story:true}),null);M.release(p,"king");assert.equal(M.isToy(p,"king"),false);}
// 장면 문구: 읽기만 하면 저장 데이터를 만들지 않음
{const p=P();M.chanceBonus(p,"king");M.encounterNote(p,"king");M.toyDue(p);M.deathFactor(p);assert.equal(p.flags.fruitFinisher,undefined);}
console.log("PASS: fruit finisher model — five fruits, core exclusion, costs, later effects, toy schedule, soul years");
