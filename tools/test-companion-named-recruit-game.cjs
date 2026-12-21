/* node tools/test-companion-named-recruit-game.cjs
 * 실제 index.html을 헤드리스 브라우저로 열어 조우 후보 선택지 → 영입 → 데비백파이트 → 결혼 → 꿈 이탈 → 재회와
 * 저장 복원(키로 장면 재생성)을 확인한다. 브라우저(playwright)가 없으면 건너뛴다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch(e){console.log("SKIP: no browser ("+String(e.message).split("\n")[0]+")");process.exit(0);}
 const page=await browser.newPage();const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const out={},log=(k,v)=>{out[k]=v;};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   begin();try{setAutoPlay(false);}catch{}
   const setup=(o={})=>{
    p.npcs=[];p.spouseId=null;p.partner=null;p.flags.namedRecruit=undefined;
    Object.assign(p,{age:30,gender:"남성",status:"해적",job:"해적",health:100,reputation:25,combat:70,knowledge:60,bounty:400000000,money:2000000,vessel:{name:"테스트호"},dream:{id:"pirate_king",status:"진행",since:20},place:{...p.place},...o});
    p.flags.ownCrew=true;p.canonSeen={oden:0};scenes=[];sceneIndex=0;
    if(p.status==="해적"){p.rankTitle="선장";p.crew=p.name+" 해적단";p.flags.crewPolicy={v:1,id:o.policy||"recruit",crew:p.crew,chosenAt:p.age-3,repDone:false,crisisDone:false,rescued:[],departed:[],familyIds:[],base:null,route:null,heatUntil:0,record:""};}else delete p.flags.crewPolicy;
   };
   const withRandom=(v,f)=>{const r=Math.random;Math.random=()=>v;try{return f();}finally{Math.random=r;}};
   const titles=s=>s.choices.map(c=>c.title);
   // 데비백파이트 선택지는 run 뒤 after가 미니게임을 연다. 여기서는 미니게임 없이 굴림으로 치른다(davy-back-fight는 test-davy-back-fight.cjs).
   const dbf=c=>{const D=window.DavyBackFight,F=finishScene;window.DavyBackFight=undefined;finishScene=()=>{};try{c.run();c.after?.();}finally{window.DavyBackFight=D;finishScene=F;}};
   const step=s=>{scenes=[s];sceneIndex=0;return s;};
   // 1) 조우 장면에 후보 선택지가 붙고, 일반 장면에는 붙지 않는다
   setup();
   const foe=fitScene({key:"t_foe",title:"조우",body:"b",choices:[{title:"싸운다",run(){}}],randomFoe:"흰수염 해적단의 비스타"});
   log("decorated",titles(foe).includes(NamedRecruit.LIST_TITLE));
   log("plainUntouched",fitScene({key:"t_plain",title:"x",body:"b",choices:[{title:"a",run(){}}],randomFoe:"이름 모를 해적"}).choices.length===1);
   log("essentialUntouched",fitScene({key:"t_ess",essential:true,title:"x",body:"b",choices:[{title:"a",run(){}}],randomFoe:"흰수염 해적단의 비스타"}).choices.length===1);
   p.story=true;log("storyUntouched",fitScene({key:"t_story",title:"x",body:"b",choices:[{title:"a",run(){}}],randomFoe:"흰수염 해적단의 비스타"}).choices.length===1);p.story=false;
   // 2) 리스트 → 후보 → 영입(성공)
   scenes=[foe];sceneIndex=0;foe.choices.find(c=>c.title===NamedRecruit.LIST_TITLE).run();
   const list=scenes[1];sceneIndex=1;
   log("listLocks",list.choices.filter(c=>c._lock&&c._lock()).map(c=>c.title));
   list.choices.find(c=>c.title==="비스타에게 말을 건다").run();
   const cand=scenes[2];sceneIndex=2;
   withRandom(.0001,()=>cand.choices.find(c=>c.title==="내 동료가 돼라고 말한다").run());
   const vista=p.npcs.find(n=>n.namedRecruit==="vista");
   log("recruited",!!vista&&vista.role==="동료"&&vista.isCrewCompanion===true&&vista.name==="비스타");
   log("resultScene",scenes[3]?.title);
   // 3) 영입 실패 → 스택/쿨타임/재시도 차단
   setup();
   scenes=[];sceneIndex=-1;
   const c2=NamedRecruit.candScene("redhair","yasopp");sceneIndex=0;scenes=[c2];
   withRandom(.9999,()=>c2.choices.find(c=>c.title==="내 동료가 돼라고 말한다").run());
   const st=p.flags.namedRecruit;
   log("failStack",[st.fails.yasopp,st.until.yasopp-p.age,p.npcs.length]);
   log("retryLocked",!!NamedRecruit.candScene("redhair","yasopp").choices.find(c=>c.title==="내 동료가 돼라고 말한다")._lock());
   // 4) 데비백파이트: 승리(동료 획득, 세력 잠금)
   setup();
   let stake=NamedRecruit.candScene("bigmom","cracker");scenes=[stake];sceneIndex=0;
   stake.choices.find(c=>c.title==="데비백파이트를 신청한다").run();
   const sk=scenes[1];sceneIndex=1;
   withRandom(.0001,()=>dbf(sk.choices.find(c=>c.title==="해적단의 깃발을 걸고 겨룬다")));
   log("dbfWin",[!!p.npcs.find(n=>n.namedRecruit==="cracker"),p.flags.namedRecruit.crewLock.bigmom-p.age,scenes[2]?.title]);
   log("dbfSameCrewLocked",!!NamedRecruit.candScene("bigmom","cracker").choices.find(c=>c.title==="데비백파이트를 신청한다")._lock());
   // 5) 데비백파이트: 패배(깃발) / 패배(동료)
   setup();
   let money0=p.money,bounty0=p.bounty,rep0=p.reputation;
   let cs=NamedRecruit.candScene("blackbeard","burgess");scenes=[cs];sceneIndex=0;cs.choices.find(c=>c.title==="데비백파이트를 신청한다").run();
   let ss=scenes[1];sceneIndex=1;withRandom(.9999,()=>dbf(ss.choices.find(c=>c.title==="해적단의 깃발을 걸고 겨룬다")));
   log("dbfLoseFlag",[p.money<money0,p.bounty<bounty0,p.reputation<rep0,p.npcs.length,scenes[2]?.title]);
   setup();
   withRandom(.0001,()=>{const q=NamedRecruit.candScene("redhair","yasopp");scenes=[q];sceneIndex=0;q.choices.find(c=>c.title==="내 동료가 돼라고 말한다").run();});
   const mate=p.npcs.find(n=>n.namedRecruit==="yasopp");
   cs=NamedRecruit.candScene("blackbeard","lafitte");scenes=[cs];sceneIndex=0;cs.choices.find(c=>c.title==="데비백파이트를 신청한다").run();
   ss=scenes[1];sceneIndex=1;
   const stakeTitle=ss.choices.map(c=>c.title).find(t=>t.startsWith("야솝"));
   withRandom(.9999,()=>dbf(ss.choices.find(c=>c.title===stakeTitle)));
   log("dbfLoseCompanion",[stakeTitle,mate.isCrewCompanion,mate.lostToCrew,p.npcs.some(n=>n.namedRecruit==="lafitte")]);
   // 6) 결혼 해금과 실행
   setup();
   withRandom(.0001,()=>{const q=NamedRecruit.candScene("beasts","ulti");scenes=[q];sceneIndex=0;q.choices.find(c=>c.title==="내 동료가 돼라고 말한다").run();});
   const ulti=p.npcs.find(n=>n.namedRecruit==="ulti");
   log("ultiAboard",!!ulti&&ulti.isCrewCompanion===true);
   const b=ulti.nrBond;b.joinedAge=p.age-4;b.shared=3;b.trust=85;ulti.rel=90;
   // 진행 신호는 매 연령 올려 줘서 궤도 유지
   p.dream={id:"x",status:"달성"};
   p.age+=1;const prop=NamedRecruit.annual();
   log("proposalOffered",prop&&prop.key.startsWith("nr_proposal_"));
   // 연애 루트와의 충돌: 연모 대상이 있으면 보류
   p.dream={id:"romance",status:"진행"};p.flags.romanceInterest="law";
   log("blockedByRomance",NamedRecruit.annual()?.key?.startsWith("nr_proposal_")===true);
   p.dream={id:"x",status:"달성"};delete p.flags.romanceInterest;
   scenes=[prop];sceneIndex=0;prop.choices.find(c=>c.title==="청혼한다").run();
   log("married",[p.spouseId===ulti.id,ulti.role,ulti.name,ulti.gender,ulti.isCrewCompanion]);
   // 7) 꿈 이탈: 경고 → 이탈 → 재회
   p.dream={id:"x",status:"포기"};
   const seen=[];
   for(let i=0;i<8;i++){p.age+=1;const s=NamedRecruit.annual();if(!s)continue;seen.push(s.key.replace(/_[a-z0-9]+_\d+$/,""));
    scenes=[s];sceneIndex=0;
    if(s.key.startsWith("nr_warn_"))s.choices[1].run();
    else if(s.key.startsWith("nr_leave_")){s.choices[1].run();break;}}
   log("driftSequence",seen);
   log("departed",[ulti.nrBond.state,p.spouseId,ulti.role,ulti.isCrewCompanion,ulti.nrBond.wasMarried]);
   p.dream={id:"x",status:"달성"};
   let re=null;
   for(let i=0;i<8&&!re;i++){p.age+=1;const s=NamedRecruit.annual();if(s&&s.key.startsWith("nr_reunion_"))re=s;}
   log("reunionOffered",!!re&&titles(re));
   if(re){scenes=[re];sceneIndex=0;re.choices.find(c=>c.title==="결혼 서약을 다시 맺는다").run();}
   log("reunited",[ulti.nrBond.state,ulti.isCrewCompanion,p.spouseId===ulti.id,ulti.role,ulti.nrBond.restored]);
   // 7-1) 적대 세력과의 조우: 말을 걸 후보가 없으면 선택지가 붙지 않는다(공짜 탈출 금지)
   setup({reputation:0});
   const navyFoe=NamedRecruit.decorate({key:"t_navy",title:"해군 조우",body:"b",choices:[{title:"맞서 싸운다",run(){}},{title:"도주한다",run(){}}],randomFoe:"해군 본부의 키자루 대장"});
   log("hostileUntouched",navyFoe.choices.length===2);
   setup({status:"해군",job:"해군",reputation:0});
   log("navyBlocked",NamedRecruit.decorate({key:"t_navy2",title:"해군 조우",body:"b",choices:[{title:"a",run(){}}],randomFoe:"해군 본부의 키자루 대장"}).choices.length===2);
   setup();p.canonSeen={oden:0,marineford:0};
   log("disbandedUntouched",NamedRecruit.decorate({key:"t_wb",title:"x",body:"b",choices:[{title:"a",run(){}}],randomFoe:"흰수염 해적단의 비스타"}).choices.length===1);
   // 7-1b) 다른 방침의 선장에게는 붙지 않고, 방침 변경 장면에서 한 번 바꿀 수 있다
   setup({policy:"infamy"});
   const enc0={key:"t_enc0",title:"붉은 머리 조우",body:"b",choices:[{title:"싸운다",run(){}}],randomFoe:"붉은 머리 해적단의 야솝"};
   log("otherPolicyUntouched",NamedRecruit.decorate(enc0).choices.length===1);
   delete p.flags.crewPolicy;p.flags.crewPolicyFounding=true;log("policyMenu",CrewPolicy.selection()?.choices.map(c=>c.title));delete p.flags.crewPolicyFounding;
   setup({policy:"infamy"});
   log("switchBeforeRep",CrewPolicy.switchScene());p.flags.crewPolicy.repDone=true;
   const sw=CrewPolicy.switchScene();scenes=[sw];sceneIndex=0;sw.choices.find(c=>c.title==="인재를 모으는 깃발로 바꾼다").run();
   log("switched",[p.flags.crewPolicy.id,p.flags.crewPolicy.prev,p.flags.crewPolicy.switchOffered]);
   log("switchOnce",CrewPolicy.switchScene());
   log("switchDecorated",NamedRecruit.decorate({key:"t_enc00",title:"붉은 머리 조우",body:"b",choices:[{title:"싸운다",run(){}}],randomFoe:"붉은 머리 해적단의 야솝"}).choices.length===2);
   // 7-2) 후보를 살펴보고 물러나면 원래 조우가 다시 이어진다 / 영입에 성공하면 조우가 끝난다
   setup();
   let fight=0;
   const enc=fitScene({key:"t_enc",title:"붉은 머리 조우",body:"b",choices:[{title:"싸운다",run(){fight++;}}],randomFoe:"붉은 머리 해적단의 야솝"});
   scenes=[enc];sceneIndex=0;enc.choices.find(c=>c.title===NamedRecruit.LIST_TITLE).run();
   const order1=scenes.map(s=>s.key);
   sceneIndex=1;scenes[1].choices.find(c=>c.title==="살펴보기를 마친다").run();
   const again=scenes[2];
   log("backOut",[order1,again?.title,titles(again||{choices:[]}),fitScene(again)?.choices.length]);
   setup();
   const enc2=fitScene({key:"t_enc2",title:"붉은 머리 조우",body:"b",choices:[{title:"싸운다",run(){}}],randomFoe:"붉은 머리 해적단의 야솝"});
   scenes=[enc2];sceneIndex=0;enc2.choices.find(c=>c.title===NamedRecruit.LIST_TITLE).run();
   sceneIndex=1;scenes[1].choices.find(c=>c.title==="야솝에게 말을 건다").run();
   sceneIndex=2;withRandom(.0001,()=>scenes[2].choices.find(c=>c.title==="내 동료가 돼라고 말한다").run());
   log("settled",[scenes.map(s=>s.key).filter(k=>k==="t_enc2").length,!!p.npcs.find(n=>n.namedRecruit==="yasopp"),p.flags.namedRecruit.back]);
   setup();
   const enc3=fitScene({key:"t_enc3",title:"붉은 머리 조우",body:"b",choices:[{title:"싸운다",run(){}}],randomFoe:"붉은 머리 해적단의 야솝"});
   scenes=[enc3];sceneIndex=0;enc3.choices.find(c=>c.title===NamedRecruit.LIST_TITLE).run();
   sceneIndex=1;scenes[1].choices.find(c=>c.title==="야솝에게 말을 건다").run();
   sceneIndex=2;withRandom(.9999,()=>scenes[2].choices.find(c=>c.title==="내 동료가 돼라고 말한다").run());
   log("refusedStillFights",scenes.slice(3).map(s=>s.key));
   // 7-3) 여성 주인공은 남성 동료에게 청혼할 수 있다
   setup({gender:"여성"});
   withRandom(.0001,()=>{const q=NamedRecruit.candScene("kid","killer");scenes=[q];sceneIndex=0;q.choices.find(c=>c.title==="내 동료가 돼라고 말한다").run();});
   const killer=p.npcs.find(n=>n.namedRecruit==="killer");
   const kb=killer.nrBond;kb.joinedAge=p.age-4;kb.shared=3;kb.trust=85;killer.rel=90;p.dream={id:"x",status:"달성"};
   p.age+=1;const kp=NamedRecruit.annual();
   if(kp?.key.startsWith("nr_proposal_")){scenes=[kp];sceneIndex=0;kp.choices.find(c=>c.title==="청혼한다").run();}
   log("femaleMarries",[kp?.key?.startsWith("nr_proposal_"),p.spouseId===killer.id,killer.gender,killer.title]);
   // 8) 저장 복원: 키로 같은 제목의 장면을 다시 만든다
   setup();
   const keys=["nr_list_whitebeard","nr_cand_whitebeard_vista","nr_stake_bigmom_cracker"];
   log("restore",keys.map(k=>{const a=NamedRecruit.restore({key:k});return a&&a.key===k&&!!a.title;}));
   const r2=NamedRecruit.restore({key:"nr_result_30_1",title:"t",body:"b",choices:null});log("restoreResult",r2&&r2.choices===null&&r2.title==="t");
   // 저장된 장면에 후보 선택지가 있었다면, 복원 때 다시 붙어 선택지 불일치로 실패하지 않는다
   const bare={key:"t_foe3",title:"조우",body:"b",choices:[{title:"싸운다",run(){}}],randomFoe:"흰수염 해적단의 비스타"};
   const back=resumeSceneFromDescriptor(bare,{key:"t_foe3",title:"조우",body:"b",choices:["싸운다",NamedRecruit.LIST_TITLE],randomFoe:"흰수염 해적단의 비스타"});
   log("resumeDecorated",!!back&&back.choices.length===2&&back.choices[1].title===NamedRecruit.LIST_TITLE);
   // 정원/조건 변화: 장면이 나온 뒤 조건이 바뀌어도 오류 없이 조용히 무시
   log("restoreMissing",NamedRecruit.restore({key:"nr_voyage_zzzz_1"})===null);
  }catch(e){out.error=String(e.stack).slice(0,700);}
  return out;
 });
 await browser.close();
 assert.equal(R.error,undefined,R.error);
 assert.equal(R.decorated,true);assert.equal(R.plainUntouched,true);assert.equal(R.essentialUntouched,true);assert.equal(R.storyUntouched,true);
 assert.deepEqual(R.listLocks.map(t=>t.replace("에게 말을 건다","")),["에드워드 뉴게이트","마르코","에이스"]);
 assert.equal(R.recruited,true);assert.equal(R.resultScene,"새 동료 영입");
 assert.deepEqual(R.failStack,[1,3,0]);assert.equal(R.retryLocked,true);
 assert.equal(R.dbfWin[0],true);assert.equal(R.dbfWin[1],5);assert.equal(R.dbfWin[2],"데비백파이트 승리");assert.equal(R.dbfSameCrewLocked,true);
 assert.deepEqual(R.dbfLoseFlag,[true,true,true,0,"데비백파이트 패배"]);
 assert.equal(R.dbfLoseCompanion[0],"야솝을 걸고 겨룬다");assert.equal(R.dbfLoseCompanion[1],false);assert.equal(R.dbfLoseCompanion[2],"검은수염 해적단");assert.equal(R.dbfLoseCompanion[3],false);
 assert.equal(R.ultiAboard,true);assert.equal(R.proposalOffered,true);assert.equal(R.blockedByRomance,false);
 assert.deepEqual(R.married,[true,"배우자","울티","여성",true]);
 assert.equal(R.driftSequence[0],"nr_warn");assert(R.driftSequence.includes("nr_leave"),"leave scene follows warning: "+R.driftSequence);
 assert.deepEqual(R.departed,["departed",null,"친구",false,true]);
 assert.deepEqual(R.reunionOffered.slice(0,2),["다시 동료로 맞이한다","결혼 서약을 다시 맺는다"]);
 assert.deepEqual(R.reunited,["aboard",true,true,"배우자",1]);
 assert.equal(R.hostileUntouched,true,"no free escape from a hostile encounter");assert.equal(R.disbandedUntouched,true);assert.equal(R.navyBlocked,false,"non-pirates cannot recruit named figures");
 assert.equal(R.otherPolicyUntouched,true);assert.deepEqual(R.policyMenu.slice(-1),["인재를 모으는 해적단"]);
 assert.deepEqual(R.switched,["recruit","infamy",true]);assert.equal(R.switchOnce,null);assert.equal(R.switchBeforeRep,null,"switch waits for the representative scene");assert.equal(R.switchDecorated,true);
 assert.deepEqual(R.backOut,[["t_enc","nr_list_redhair","t_enc"],"붉은 머리 조우",["싸운다"],1]);
 assert.deepEqual(R.settled,[1,true,undefined]);
 assert.equal(R.refusedStillFights.length,2);assert.match(R.refusedStillFights[0],/^nr_result_/);assert.equal(R.refusedStillFights[1],"t_enc3","refusal: the encounter still follows");
 assert.deepEqual(R.femaleMarries,[true,true,"남성","남편"]);
 assert.deepEqual(R.restore,[true,true,true]);assert.equal(R.restoreResult,true);assert.equal(R.restoreMissing,true);assert.equal(R.resumeDecorated,true);
 const real=errors.filter(e=>!/gtag|ERR_|Failed to load|fonts|kakao|googletag/i.test(e));
 assert.deepEqual(real,[],"page errors: "+real.join(" | "));
 console.log("PASS: named recruit in the real game — encounter list, recruit, davy back fight, marriage, dream drift, reunion, restore");
})().catch(e=>{console.error(e);process.exit(1);});
