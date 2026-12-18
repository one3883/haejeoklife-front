/* node tools/test-enemy-identity-cooldown.cjs */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
require("../canon-sd.js");const A=globalThis.CanonSD;
const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
const section=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return html.slice(i,j);};
const ctx={CanonSD:A,Math,window:{CanonSD:A,CompanionDream:{member:()=>false},Warlord:{active:()=>false,serving:()=>false}},FactionEnemies:require("../faction-enemies.js"),
 NPC_CREWS:["현지 해적단"],worldFreed:()=>false,canonYear:()=>1525,seenCanon:x=>["newera","return","marineford","crocodile","dressrosa","enies","reverie","oden"].includes(x),rand:a=>a[0],ri:()=>7,oddsText:()=>"",sceneKey:s=>s.key||s.title};
vm.createContext(ctx);
vm.runInContext([
 section("      const CANON_FOES = [","      // ── 선택의 무게"),
 section("      function tacBossKind(foe)","      const TAC_BOSS_TITLE"),
 section("      function tacI(","      // ── 전투 등급"),
 section("      function tacNextIntent(st, rng)","      // 단계가 바뀔 때"),
 section("      function tacFruitIntent(st)","      function tacSupportActions"),
 ].join("\n"),ctx);
const team=["해군 대장 후지토라의 부대","해군 본부의 아카이누 대장 부대","후지토라의 부대장","후지토라의 병사들","키자루 부대","빅맘의 산하 해적단","카이도 연합 함대","검은수염 해적단","샹크스 산하의 해적","밀짚모자 일당을 노린 해적단","크로커다일을 노린 해적단","포트거스 D. 에이스의 동료들","흰수염 해적단","후지토라의 부하","칠무해를 노린 해적단"];
for(const name of team){
 assert(A.isCollective(name),name);
 assert.equal(A.resolve(name),null,name);
 assert.equal(A.encounterId(name),null,name);
 assert.equal(ctx.tacBossKind(name),null,name);
 assert(!ctx.tacFruitIntent({foe:name,intent:{name:"중력도"}}),name);
 for(const v of [0,.2,.5,.7,.9,.99]){
  const intent=ctx.tacNextIntent({kind:ctx.tacBossKind(name),foe:name,tier:"strong",E:10,A0:10,step:0,phase:0,flags:{}},()=>v);
  assert(["공격","강력한 공격","방어","기세를 끌어올린다"].includes(intent.name),name+" "+intent.name);
 }
}
for(const [name,id,kind] of [["해군 본부의 '후지토라' 잇쇼 대장","fujitora","admiral"],["잇쇼(후지토라)","fujitora","admiral"],["해군 대장 아카이누","akainu","admiral"],["빅맘 해적단의 샬롯 크래커","cracker",null],["백수 해적단 대간판 가뭄의 잭","jack",null],["검은수염 해적단의 마샬 D. 티치","teach","teach"],["검은수염과 검은수염 해적단","teach","teach"],["샹크스와 빨간 머리 해적단","shanks","shanks"],["센토마루 부대장","sentomaru",null],["빅맘 해적단의 샬롯 카타쿠리","katakuri","katakuri"]]){
 assert.equal(A.resolve(name),id,name);assert.equal(ctx.tacBossKind(name),kind,name);
}
const gravity=ctx.tacNextIntent({kind:"admiral",foe:"해군 본부의 '후지토라' 잇쇼 대장",tier:"strong",E:10,A0:10,step:0,phase:0,flags:{}},()=>.7);
assert.equal(gravity.name,"중력도");
assert(ctx.tacFruitIntent({foe:"잇쇼(후지토라)",intent:gravity}));
const fleet=vm.runInContext("CANON_FOES",ctx);
for(const x of fleet){const full=x.g+"의 "+x.n;assert(A.encounterId(x.n),x.n);assert.equal(A.encounterId(x.n),A.encounterId(full),full);}
const player=(age=30)=>({age,flags:{},history:[],status:"해적",job:"해적",sea:"신세계",bounty:2e9,bountyIssued:true});
let p=ctx.p=player();
assert(A.recordDefeat(p,"잇쇼(후지토라)"));
assert(!A.canEncounter(p,"해군 본부의 '후지토라' 잇쇼 대장"));
assert(A.canEncounter(p,"해군 대장 후지토라의 부대"));
assert(!A.recordDefeat(p,"후지토라 부대"));
assert(A.canEncounter(p,"X 드레이크"));
assert(A.recordDefeat(p,"드레이크 해적단의 '붉은 깃발' X 드레이크"));assert(!A.canEncounter(p,"엑스 드레이크"));
p.age=34;assert(!A.canEncounter(p,"X 드레이크"));
p=ctx.p=JSON.parse(JSON.stringify(p));assert(!A.canEncounter(p,"후지토라"));p.age=35;assert(A.canEncounter(p,"후지토라"));assert(A.canEncounter(p,"X 드레이크"));
p=ctx.p=player();const first=ctx.canonFoe("navy",1,4);assert(A.encounterId(first.label));A.recordDefeat(p,first.label);assert.notEqual(A.encounterId(ctx.canonFoe("navy",1,4).label),A.encounterId(first.label));
for(const x of fleet.filter(x=>x.k==="navy"))A.recordDefeat(p,x.n);
assert.equal(ctx.canonFoe("navy",1,4).name,"지부 대령");
p=ctx.p=player();vm.runInContext(section("      function hasIssuedBounty(","      function bountyScene("),ctx); // creates pursuit selector
for(const n of ["볼사리노(키자루)","잇쇼(후지토라)","아라마키(료쿠규)"])A.recordDefeat(p,n);
const pursuit=ctx.bountyPursuitScene();assert.equal(pursuit.randomFoe,"해군 본부 정예 추격 부대");
p=ctx.p=player();p.flags={};p.race="거인족";p.history=["84세 · 해군 본부의 후지토라 대장과 싸워 승리함 (승률 42%)","86세 · 후지토라의 부대와 싸워 승리함 (승률 80%)","87세 · X 드레이크와 싸워 패배함 (승률 20%)"];
assert(!A.canEncounter(p,"잇쇼"));assert(A.canEncounter(p,"X 드레이크"));p.age=33;assert(A.canEncounter(p,"후지토라"));
p.story={};assert(A.canEncounter(p,"후지토라"));assert(!A.recordDefeat(p,"X 드레이크"));
// A named win suppresses random offers only, not fixed boss classification.
assert.equal(ctx.tacBossKind("후지토라"),"admiral");
p=ctx.p=player();p.job="현상금 사냥꾼";
vm.runInContext(section("      const HUNTER_REWARDS =","      function bountyHunterScene()"),ctx);
const roster=ctx.hunterRoster(p);assert(roster.length);
const target=roster[0];A.recordDefeat(p,target.label);assert(!ctx.hunterRoster(p).some(x=>x.name===target.name));
p.age+=5;assert(ctx.hunterRoster(p).some(x=>x.name===target.name));
vm.runInContext(section("      function sceneNeedsCurrentEligibility(s)","      function buildYearScenes()"),ctx);
A.recordDefeat(p,"후지토라");
assert(ctx.sceneNeedsCurrentEligibility({key:"hz_navy",randomFoe:"잇쇼"}));
assert(!ctx.currentSceneEligibility({key:"hz_navy",randomFoe:"잇쇼"}));
assert(html.includes('if(!p.story&&!swordDuel&&!luffyRematch)window.CanonSD?.recordDefeat?.(p,foe);'));
console.log("PASS: group/leader SD, tactical moves, every canonical roster alias, 5-year shared defeat timer, old/save migration, generic fallback, pursuit, hunter and stale scenes");
