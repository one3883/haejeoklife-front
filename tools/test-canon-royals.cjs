/* node tools/test-canon-royals.cjs
 * 원작 인물로 살기의 왕족 8명·귀족 1명(canon-life.js + noble-royal.js): 가정환경·시작 재산과 각자의 사정에 맞는 계승 루트,
 * 이정표로 오르는 왕좌, 비비의 세계회의 연결, 상디·사보의 귀향, 예전 저장(가정환경이 다른)이 그대로인지 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const o={};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   const start=id=>{CanonLife.setPending(id);begin();try{setAutoPlay(false);}catch{}stopClock?.();p.money=2e6;p.seenScenes={};};
   const civ=()=>{p.status="민간인";p.job="무직";};
   const at=a=>{p.age=a;p.health=90;const s=NobleRoyal.offer();if(s)p.seenScenes[s.key]=a;return s;};
   const ms=(i,k)=>{const s=CanonMilestones.build(p,i);s.choices[k].run();return s;};
   o.fam=CanonLife.CAST.filter(c=>["왕족","귀족 가문"].includes(c.family)).map(c=>{start(c.id);return [c.id,p.family,p.wealth,p.parentProfile.rank,p.status];});
   // 보통 왕가: 시라호시
   start("shirahoshi");civ();{const k=[];for(const a of [16,19,22,25]){const s=at(a);k.push(s.title);s.choices[0].run();}o.shira=[k,p.job,NobleRoyal.summary(p)];}
   // 빼앗긴 왕가
   o.fallen={};for(const id of ["rebecca","momonosuke","hiyori"]){start(id);civ();p.age=10;const kid=NobleRoyal.palaceChild(p);const k=[];for(const a of [16,19,22,25]){const s=at(a);k.push(s.title);if(NobleRoyal.restore(s.key)?.title!==s.title)k.push("복원 실패");if(a===25)k.push(s.choices[0].title);s.choices[0].run();}
    p.flags.nobleRoyal.last=-99;o.fallen[id]=[kid,k,p.job,NobleRoyal.summary(p),at(28)?.key,(p.achievements||[]).some(a=>/이 됨/.test(a.t||a))];}
   start("rebecca");civ();at(16).choices[1].run();o.fallenNo=[NobleRoyal.offer(),NobleRoyal.summary(p)];
   // 비비: 왕들의 모임 → 세계회의 수행 생략, 왕이 없으면 다른 장면
   start("vivi");civ();at(16).choices[0].run();ms(1,0);p.age=19;o.vivi=[NobleRoyal.offer(),p.flags.nobleRoyal.royal.stage,p.flags.nobleRoyal.royal.support];
   {const s=at(22);o.vivi.push(s.title);s.choices[0].run();}
   p.canonSeen.reverie=true;o.gone=canonNewsApplied("reverie");o.vivi.push(at(25).title);
   ms(6,0);p.age=25;o.viviHide=[NobleRoyal.offer(),at(26)?.key];
   // 와포루: 두 단계 뒤 이정표에서 왕이 된다. 사양하면 그 이정표가 없다
   start("wapol");civ();at(16).choices[0].run();at(19).choices[0].run();p.age=22;const w0=NobleRoyal.offer();p.age=20;{const s=ms(1,1);o.wapol=[w0,s.choices[0].desc,p.job,NobleRoyal.summary(p),kingJobScene()?.key];}
   start("wapol");civ();at(16).choices[1].run();p.age=20;p.flags.canonLife.ms={0:"canon"};o.wapolNo=CanonMilestones.due(p)?.key||null;
   // 로키: 계승 단계 없이 이정표에서만. 해적이었어도 돌아와 왕이 된다
   start("loki");p.age=20;joinPirates();o.loki=[at(20),at(26),NobleRoyal.summary(p)];p.age=30;ms(7,0);o.loki.push(p.job,p.status,p.place.name,NobleRoyal.summary(p));
   start("loki");civ();p.age=30;ms(7,1);o.lokiNo=[p.job,at(31)];
   // 상디: 왕궁을 떠났으므로 사절이 와야 시작한다
   start("sanji");civ();p.age=6;o.sanji=[NobleRoyal.palaceChild(p)];p.age=9;o.sanji.push(NobleRoyal.palaceChild(p),at(16),NobleRoyal.summary(p));p.age=19;joinPirates();{const s=at(19);o.sanji.push(s.key,/제르마 왕국의 왕실 사절/.test(s.body));s.choices[0].run();o.sanji.push(p.status,at(20)?.key);}
   // 사보: 집을 나왔으면 귀족 사건이 멈추고, 혁명군이 되면 의절장. 남았으면 작위 루트
   start("sabo");civ();p.age=10;ms(0,0);o.sabo=[NobleRoyal.palaceChild(p),at(17),at(18)];p.age=18;joinRevolution();{const s=at(18);o.sabo.push(s?.key);s.choices[1].run();const e=at(21);o.sabo.push(e?.key);e.choices[0].run();o.sabo.push(p.status,at(22)?.key);}
   start("sabo");civ();p.age=10;ms(0,1);o.saboStay=[NobleRoyal.palaceChild(p),at(17)?.key,at(18)?.key];
   // 예전 저장: 가정환경이 '넉넉한 가정'이면 전과 같다
   start("wapol");civ();p.family="넉넉한 가정";o.old=[at(16),NobleRoyal.summary(p)];p.age=20;ms(1,0);o.old.push(p.job);
  }catch(e){o.err=e.stack;}
  return o;
 });
 await browser.close();
 if(R.err)throw new Error(R.err+JSON.stringify(R));
 assert.deepEqual(errors,[]);
 assert.deepEqual(R.fam.map(x=>x[0]).sort(),["hiyori","loki","momonosuke","rebecca","sabo","sanji","shirahoshi","vivi","wapol"]);
 for(const f of R.fam)assert.deepEqual(f.slice(1),f[0]==="sabo"?["귀족 가문",12000,f[3],"민간인"]:["왕족",25000,"왕족","민간인"],f[0]);
 assert.deepEqual(R.shira,[["왕위 계승 서열","세계회의 수행","왕궁의 역모","선왕의 병상"],"왕","류구 왕국의 왕"]);
 for(const [id,sum,seat,first] of [["rebecca","드레스로자의 왕","왕좌에 앉는다","nobr_k_council"],["momonosuke","와노쿠니의 쇼군","쇼군 자리에 앉는다","nobr_k_pirates"],["hiyori","와노쿠니의 쇼군","쇼군 자리에 앉는다","nobr_k_pirates"]])
  assert.deepEqual(R.fallen[id],[false,["숨겨 온 이름","흩어진 신하들","왕궁의 옆문","되찾은 왕궁",seat],"왕",sum,first,true],id);
 assert.equal(R.fallenNo[0],null);assert.match(R.fallenNo[1],/포기$/);
 assert.equal(R.gone,true);assert.deepEqual(R.vivi,[null,2,2,"왕궁의 역모","주인 없는 왕관"]);assert.deepEqual(R.viviHide,[null,"nobr_r_4"]);
 assert.equal(R.wapol[0],null);assert.match(R.wapol[1],/왕이 된다/);assert.deepEqual(R.wapol.slice(2,4),["왕","드럼 왕국의 왕"]);assert.match(R.wapol[4],/^job_king_/);assert.equal(R.wapolNo,null);
 assert.deepEqual(R.loki,[null,null,"","왕","민간인","엘바프","엘바프의 왕"]);assert.notEqual(R.lokiNo[0],"왕");assert.equal(R.lokiNo[1],null);
 assert.deepEqual(R.sanji,[true,false,null,"제르마 왕국을 떠난 왕족","nobr_r_envoy",true,"민간인","nobr_r_1"]);
 assert.deepEqual(R.sabo,[false,null,null,"nobr_n_disown","nobr_t_envoy","민간인","nobr_t_1"]);assert.deepEqual(R.saboStay,[true,"nobr_n_debut","nobr_t_1"]);
 assert.deepEqual(R.old,[null,"",R.old[2]]);assert.notEqual(R.old[2],"왕");
 console.log("PASS: 원작 왕족 8명·귀족 1명 — 가정환경, 각자의 계승 루트, 왕좌 이정표, 귀향, 예전 저장");
})().catch(e=>{console.error(e);process.exit(1);});
