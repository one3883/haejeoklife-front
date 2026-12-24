/* node tools/test-sword-rival.cjs
 * 검사의 길 첫 검호 "세계 최강의 검사를 노리는 검호": 글, 전투 등급(미호크로 오인하지 않음), 승리 기록, 저장 복원. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  const NAME="세계 최강의 검사를 노리는 검호",o={text:[]};
  do{begin();}while(p.status==="천룡인"||/노예/.test(p.job||""));setAutoPlay(false);stopClock();
  Object.assign(p,{age:25,health:90,combat:75,status:"민간인",job:"모험가"});p.flags.pendingDeath=null;p.abilities.push("만물의 호흡");sk("검술",60);
  for(const [d,best] of [["swordsman",false],["rich",false],["swordsman",true]]){p.dream={id:d,status:"진행"};p.flags.bestSword=best;const s=swordRivalScene();o.text.push([s.title,s.body]);}
  p.flags.bestSword=false;
  const kind=n=>tacBossKind(n);o.kind=[kind(NAME),kind("떠돌이 검호"),kind("세계 최강의 검사 쥬라큘 미호크")];
  o.sd=[canonBattleVisualId(NAME),!!drawBattleSD(NAME)];
  const s=swordRivalScene(),old=battle;let call;battle=x=>{call=x;return true;};s.choices[0].run();battle=old;
  o.win=[call.foe,call.swordDuel,p.flags.swordRivalWins,JSON.stringify(p.achievements||[]).includes(NAME+" 격파"),!!p.flags.bestSword];
  p.flags.swordPathNext=0;p.hakiLv={무장색:40};p.combat=80;o.next=swordRivalScene()?.key;
  return o;
 });
 assert.equal(new Set(r.text.map(x=>x[1])).size,3);
 for(const [t,body] of r.text){assert.equal(t,"최강을 노리는 도전자");assert.ok(body.length>=100&&body.length<=200,body.length+body);assert.match(body,/니다\.$/);}
 assert.deepEqual(r.kind,[null,null,"warlord"]);assert.deepEqual(r.sd,[null,true]);
 assert.deepEqual(r.win,["세계 최강의 검사를 노리는 검호",true,{steel:true},true,false]);assert.equal(r.next,"sword_rival_wandering");
 assert.deepEqual(errs,[]);await b.close();console.log("sword rival OK");
})().catch(e=>{console.error(e);process.exit(1);});
