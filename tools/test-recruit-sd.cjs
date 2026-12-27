/* node tools/test-recruit-sd.cjs
 * 세뇨르 핑크·봉쿠레 전용 도트: 이름표 인식, 눈 깜빡임·숨쉬기, 영입한 동료(전용 도트가 생기기 전에 영입한 저장 포함)의 모습. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{const S=CanonSD,o={};
  o.names=["세뇨르 핑크","돈키호테 패밀리의 세뇨르 핑크","봉쿠레","Mr. 2 봉쿠레","바로크 워크스의 봉쿠레","미스터 2"].map(S.resolve);
  o.crew=S.resolve("바로크 워크스");
  o.art=["senorpink","bonclay"].map(id=>new Set([[0,0],[1,0],[0,1]].map(([x,y])=>S.render(id,!!x,!!y).c.toDataURL())).size);
  o.npc=["senorpink","bonclay"].map(id=>{const c=NamedRecruit.model.BYID.get(id);return [S.npcId({name:c.name,namedRecruit:id,age:40}),S.npcId({name:c.name,namedRecruit:id,canonId:id,age:40})];});
  o.other=[S.npcId({name:"비스타",namedRecruit:"vista",age:44}),S.npcId({name:"아무개",age:20})];
  do{begin();}while(p.status==="천룡인"||/노예/.test(p.job||""));setAutoPlay(false);Object.assign(p,{age:30,health:95,status:"해적"});
  o.scene=[["donquixote","senorpink"],["baroque","bonclay"]].map(([k,id])=>NamedRecruit.candScene(k,id).sdId);
  o.fx=["senorpink","bonclay"].map(id=>S.effectFor(id,S.moves(id)[0]));return o;});
 await b.close();
 assert.deepEqual(r.names,["senorpink","senorpink","bonclay","bonclay","bonclay","bonclay"]);assert.equal(r.crew,null);
 assert.deepEqual(r.art,[2,3]);// 핑크는 선글라스라 눈을 깜빡여도 같다
 assert.deepEqual(r.npc,[["senorpink","senorpink"],["bonclay","bonclay"]]);assert.equal(r.other[1],null);assert.deepEqual(r.fx,["shock","heel"]);assert.deepEqual(r.scene,["senorpink","bonclay"]);assert.deepEqual(errs,[]);
 console.log("PASS: 세뇨르 핑크·봉쿠레 전용 도트");
})().catch(e=>{console.error(e);process.exit(1);});
