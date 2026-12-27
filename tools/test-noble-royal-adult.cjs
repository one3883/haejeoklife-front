/* node tools/test-noble-royal-adult.cjs
 * 귀족·왕족 출신 성인 사건(noble-royal.js)과 왕위·작위 계승 루트: 실제 index.html에서 연도를 돌려
 * 귀족 사건 차례·의절장, 작위 계승 4단계 → 영주·승작, 왕족 4단계 → 즉위(직업 '왕', 왕국 일), 포기, 사절 귀국, 저장 복원, 다른 가정 미발생을 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const out={};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   const start=fam=>{document.getElementById("family").value=fam;document.getElementById("race").value="인간";for(let t=0;t<12;t++){begin();try{setAutoPlay(false);}catch{}stopClock?.();if(!p.flags.deathCause&&p.family===fam&&!p.flags.royalHouse)break;}document.getElementById("family").value="random";};
   const at=age=>{p.age=age;p.health=90;const s=NobleRoyal.offer();if(s)p.seenScenes[s.key]=age;return s;};
   const pick=(s,i)=>{s.choices[i].run();};
   // 연초 처리(buildExtraScenes)가 실제로 장면을 넣는다
   start("왕족");p.status="민간인";p.job="무직";p.age=16;scenes=[];buildExtraScenes();out.year=scenes.some(q=>q?.key==="nobr_r_1");
   // 왕족: 4단계를 거쳐 즉위
   start("왕족");p.status="민간인";p.job="무직";p.money=2e6;
   const seat=p.flags.nobleRoyal?.royal?.seat||p.birthPlace.name;
   const keys=[];let s;
   s=at(15);keys.push(s?.key||null);
   s=at(16);keys.push(s.key);pick(s,0);
   s=at(17);keys.push(s?.key||null);
   s=at(19);keys.push(s.key);pick(s,1);
   s=at(22);keys.push(s.key);pick(s,0);
   // 저장 복원: 4단계 장면을 키로 다시 만든다
   out.restore=NobleRoyal.restore("nobr_r_4")?.title;
   s=at(25);keys.push(s.key);out.supportText=/백성들이 모여/.test(s.body);
   p.place=places.find(x=>x.name==="로그타운");pick(s,0);
   out.keys=keys;out.king=[p.job,p.status,p.place.name===seat,NobleRoyal.summary(p),p.achievements?.some?.(a=>/의 왕이 됨/.test(a.t||a))];
   // 왕국 일: 즉위 2년 뒤부터 3년 간격
   p.flags.nobleRoyal.last=-99;out.king1=at(26)?.key||null;out.king2=at(27)?.key;out.king3=at(28)?.key||null;out.king4=at(30)?.key;
   p.seenScenes={};out.jobScene=kingJobScene()?.key||null;
   out.found=nationFoundEligible();
   // 포기
   start("왕족");p.status="민간인";p.job="무직";s=at(16);pick(s,1);out.renounce=[NobleRoyal.offer(),NobleRoyal.summary(p)];
   // 해적이 된 왕족 → 사절 → 귀국하면 다시 계승 루트
   start("왕족");p.age=20;joinPirates();out.pirate=p.status;s=at(20);out.envoy=s?.key;pick(s,0);out.back=[p.status,NobleRoyal.offer()?.key||null,at(21)?.key];
   // 귀족
   start("귀족 가문");p.status="민간인";p.job="무직";p.money=2e6;
   const nk=[];for(const a of [16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31]){const q=at(a);if(q){nk.push(q.key+"@"+a);pick(q,0);}}
   out.noble=nk;out.head=p.flags.nobleHead;
   start("귀족 가문");p.age=20;joinPirates();out.disown=at(20)?.key;out.disown2=at(21)?.key||null;
   // 작위 계승 루트: 4단계 → 수여식 → 영주
   const noble=()=>{start("귀족 가문");p.status="민간인";p.job="무직";p.money=2e7;p.seenScenes={};};
   const T=()=>p.flags.nobleRoyal.title;
   const route=(picks,base)=>{const ks=[];for(let a=16;a<=27;a++){let s;if(a===18&&base!=null){NobleRoyal.offer();T().base=base;}s=at(a);if(s&&/^nobr_t_/.test(s.key)){ks.push(s.key+"@"+a);if(picks.length)pick(s,picks.shift());else return [ks,s];}}return [ks,null];};
   noble();out.locked=setCareer("영주","민간인");
   {const [ks,s4]=route([0,0,1],1);out.tkeys=ks;out.tSummary=NobleRoyal.summary(p);out.tRestore=NobleRoyal.restore("nobr_t_4")?.title;out.loud=/당신의 이름을 외칩니다/.test(s4.body);
    const seat=T().seat;p.place=places.find(q=>q.name==="로그타운");pick(s4,0);
    out.lord=[p.job,p.status,p.rankTitle,p.place.name===seat,p.flags.nobleHead,NobleRoyal.summary(p)===seat+"의 "+p.rankTitle+" · 승작 공로 0/3"];
    out.noPromo=promotionReady();out.noChange=careerChangeScene();out.pay=annualSalary()>0;
    pick(s4,0);out.once=p.achievements.filter(a=>/가문의 작위/.test(a.t||a)).length;
    const lk=[];for(let a=28;a<=60;a++){const s=at(a);if(s){lk.push(s.key+"@"+a);if(/^nobr_l_/.test(s.key)&&NobleRoyal.restore(s.key)?.title!==s.title)out.badRestore=s.key;pick(s,/heir|border/.test(s.key)?1:0);}}
    out.lk=lk;out.lordRank=p.rankTitle;
    p.seenScenes={};const js=jobScene();out.job=js?.key;out.jobRestore=NobleRoyal.restore("nobr_j_tax")?.title;}
   // 평판이 나쁘면 한 단계 낮은 작위, 공로 → 승작
   noble();{const [,s4]=route([0,2,2],1);pick(s4,0);out.low=p.rankTitle;T().merit=3;p.flags.nobleRoyal.last=31;const s=at(31);out.rise=[s.key,s.title,NobleRoyal.restore(s.key)?.title===s.title];pick(s,0);pick(s,0);out.risen=[p.rankTitle,T().merit];
    T().merit=3;const s2=at(35);pick(s2,1);out.content=[p.rankTitle,/공로/.test(NobleRoyal.summary(p)),/rise/.test(at(39)?.key||"")];
    joinPirates();out.left=NobleRoyal.summary(p);}
   // 사양·양보, 당주였던 예전 저장, 양보했던 예전 저장
   noble();{route([1]);out.no=[T().renounced,NobleRoyal.summary(p)];}
   noble();p.flags.nobleHead=true;p.age=40;NobleRoyal.offer();{const s=at(41);out.old=[s.key,/당주가 된 당신/.test(s.body)];const m=p.money;pick(s,0);out.oldJob=[p.job,p.money===m];}
   noble();p.seenScenes.nobr_n_heir=27;NobleRoyal.offer();p.age=30;NobleRoyal.offer();out.oldNo=T().renounced;
   noble();out.oldScene=NobleRoyal.restore("nobr_n_heir")?.title;
   // 집사: 몰래 편지를 주고받은 해적, 해군
   noble();p.age=20;joinPirates();{const s=at(20);pick(s,1);out.wait=at(21)?.key||null;const e=at(23);out.tEnvoy=e?.key;pick(e,0);out.tBack=[p.status,at(24)?.key];}
   noble();p.age=20;joinPirates();{const s=at(20);pick(s,0);out.cut=at(25)?.key||null;}
   noble();p.age=20;setCareer("해군","해군");out.navy=at(20)?.key;
   // 다른 가정
   start("평범한 가정");p.status="민간인";out.plain=at(20);
   // 직업 '왕'은 즉위 말고는 못 얻는다
   start("평범한 가정");p.age=30;out.noKing=setCareer("왕","민간인",NATION_FOUNDING_TOKEN);
  }catch(e){out.err=e.stack;}
  return out;
 });
 await browser.close();
 if(R.err)throw new Error(R.err);
 assert.deepEqual(errors,[]);
 assert.equal(R.year,true);
 assert.deepEqual(R.keys,[null,"nobr_r_1",null,"nobr_r_2","nobr_r_3","nobr_r_4"]);
 assert.equal(R.restore,"선왕의 병상");assert.equal(R.supportText,true);
 assert.deepEqual(R.king.slice(0,3),["왕","민간인",true]);assert.match(R.king[3],/의 왕$/);assert.equal(R.king[4],true);
 assert.equal(R.king1,null);assert.equal(R.king2,"nobr_k_council");assert.equal(R.king3,null);assert.equal(R.king4,"nobr_k_pirates");
 assert.match(R.jobScene||"",/^job_king_/);assert.equal(R.found,false);
 assert.equal(R.renounce[0],null);assert.match(R.renounce[1],/계승 포기$/);
 assert.equal(R.pirate,"해적");assert.equal(R.envoy,"nobr_r_envoy");assert.deepEqual(R.back,["민간인",null,"nobr_r_1"]);
 assert.deepEqual(R.noble,["nobr_n_debut@17","nobr_t_1@18","nobr_n_debt@20","nobr_t_2@21","nobr_n_petition@23","nobr_t_3@24","nobr_t_4@27","nobr_l_levy@29","nobr_n_court@31"]);
 assert.equal(R.locked,false);assert.deepEqual(R.tkeys,["nobr_t_1@18","nobr_t_2@21","nobr_t_3@24","nobr_t_4@27"]);
 assert.equal(R.tSummary,"자작 작위 계승 3/4");assert.equal(R.tRestore,"작위 수여식");assert.equal(R.loud,true);
 assert.deepEqual(R.lord,["영주","민간인","백작",true,true,true]);assert.equal(R.once,1);
 assert.equal(R.noPromo,false);assert.equal(R.noChange,null);assert.equal(R.pay,true);assert.equal(R.badRestore,undefined);
 for(const k of ["levy","border","school","heir","rise_3"])assert.equal(R.lk.filter(q=>q.startsWith("nobr_l_"+k+"@")).length,1,k+" "+R.lk);
 assert.ok(R.lk.some(k=>k.startsWith("nobr_n_court@")));assert.match(R.lordRank,/^(후작|공작)$/);
 assert.equal(R.job,"nobr_j_court");assert.equal(R.jobRestore,"세금 걷는 날");
 assert.equal(R.low,"남작");assert.deepEqual(R.rise,["nobr_l_rise_1","자작 승작 칙서",true]);assert.deepEqual(R.risen,["자작",0]);
 assert.deepEqual(R.content,["자작",false,false]);assert.match(R.left,/내려놓음$/);
 assert.deepEqual(R.no,[true,"가문의 작위 계승 포기"]);assert.deepEqual(R.old,["nobr_t_4",true]);assert.deepEqual(R.oldJob,["영주",true]);
 assert.equal(R.oldNo,true);assert.equal(R.oldScene,"당주의 자리");
 assert.equal(R.wait,null);assert.equal(R.tEnvoy,"nobr_t_envoy");assert.deepEqual(R.tBack,["민간인","nobr_t_1"]);assert.equal(R.cut,null);assert.equal(R.navy,"nobr_t_envoy");
 assert.equal(R.head,true);assert.equal(R.disown,"nobr_n_disown");assert.equal(R.disown2,null);
 assert.equal(R.plain,null);assert.equal(R.noKing,false);
 console.log("PASS: 귀족·왕족 성인 사건 — 귀족 사건·의절장, 작위 계승 4단계·영주·승작·집사 귀향, 왕위 계승 4단계와 즉위·왕국 일, 포기, 사절 귀국, 복원");
})().catch(e=>{console.error(e);process.exit(1);});
