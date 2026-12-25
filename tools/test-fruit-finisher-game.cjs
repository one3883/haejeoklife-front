/* node tools/test-fruit-finisher-game.cjs
 * 실제 index.html에서 전략 전투 결과(열매 막타)로 battle()을 돌려 막타 장면 → 효과 → 다음 조우의 변화와 저장 복원을 확인한다.
 * 브라우저(playwright)가 없으면 건너뛴다. */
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
   const setup=fruit=>{p.npcs=[];p.flags.fruitFinisher=undefined;Object.assign(p,{age:30,status:"해적",job:"해적",health:100,happiness:50,reputation:20,combat:80,fruit,story:false});scenes=[{key:"t_now",title:"지금",body:"b",choices:null}];sceneIndex=0;};
   // 전략 전투 결과를 미리 넣어 battle()이 그 결과를 쓰게 한다
   const fight=(foe,res)=>{setTacOn(true);TAC.probe=true;TAC.inRun=true;TAC.results=[{won:true,base:90,foe,...res}];TAC.idx=0;try{return battle({foe,base:90});}finally{TAC.probe=false;TAC.inRun=false;TAC.results=[];TAC.idx=0;}};
   // 쓰러뜨린 상대는 5년 동안 다시 나오지 않으므로 재조우 확인 전에 기록을 비운다
   const again=()=>{p.flags.namedEnemyDefeats={};};
   log("tacOn",typeof tacOn!=="undefined"&&tacOn);
   // 1) 하비하비 막타 → 결과 장면 다음에 막타 장면
   setup("하비하비 열매");
   log("won",fight("화재의 킹",{fruitFinish:"하비하비 열매"}));
   log("order",scenes.slice(1,3).map(s=>String(s.key).replace(/_\d.*$/,"")));
   const fs=scenes[2];sceneIndex=2;
   log("finTitle",fs.title);
   // 저장 복원: 키로 같은 장면을 다시 만든다
   log("restore",FruitFinisher.restore({key:fs.key})?.title===fs.title);
   fs.choices[0].run();
   log("toy",FruitFinisher.model.isToy(p,"king"));
   log("resultScene",scenes[3]?.title);
   // 장난감이 된 상대의 조우는 사라지고, 영입 후보에서도 잠긴다
   again();log("toyDropped",fitScene({key:"t_foe",title:"조우",body:"b",choices:[{title:"싸운다",run(){}}],randomFoe:"화재의 킹"})===null);
   log("recruitLock",NamedRecruit.model.lockReason(p,{id:"king",crew:"beasts",tier:4,aff:"해적"}));
   // 2) 핵심 인물·열매 아닌 막타·패배는 장면 없음
   setup("하비하비 열매");fight("카이도",{fruitFinish:"하비하비 열매"});log("coreNone",scenes.some(s=>/^ff_/.test(s.key)));
   setup("하비하비 열매");fight("화재의 킹",{fruitFinish:null});log("noFruitNone",scenes.some(s=>/^ff_/.test(s.key)));
   setup("하비하비 열매");fight("화재의 킹",{won:false,fruitFinish:"하비하비 열매"});log("lossNone",scenes.some(s=>/^ff_/.test(s.key)));
   // 3) 그만두면 아무것도 남지 않는다
   setup("나이나이 열매");fight("화재의 킹",{fruitFinish:"나이나이 열매"});const h=scenes.find(s=>/^ff_/.test(s.key));h.choices[1].run();log("hold",[!!FruitFinisher.model.markOf(p,"king"),p.flags.fruitFinisher.pending]);
   // 4) 나이나이: 다음 조우 문구 + 승률 보정
   setup("나이나이 열매");fight("화재의 킹",{fruitFinish:"나이나이 열매"});scenes.find(s=>/^ff_/.test(s.key)).choices[0].run();
   again();const y=fitScene({key:"t_foe2",title:"조우",body:"본문",choices:[{title:"싸운다",run(){}}],randomFoe:"화재의 킹"});
   log("youngNote",/어려진/.test(y.body));log("youngBonus",FruitFinisher.battleBonus("화재의 킹"));
   // 5) 수술수술: 심장 선택지, 저장 복원 후에도 다시 붙음
   setup("수술수술 열매");fight("화재의 킹",{fruitFinish:"수술수술 열매"});scenes.find(s=>/^ff_/.test(s.key)).choices[0].run();
   again();const hs=fitScene({key:"t_foe3",title:"조우",body:"본문",choices:[{title:"싸운다",run(){}}],randomFoe:"화재의 킹"});
   log("heartChoice",hs.choices.map(c=>c.title).includes(FruitFinisher.HEART_TITLE));
   const bare={key:"t_foe3",title:"조우",body:"본문",choices:[{title:"싸운다",run(){}}],randomFoe:"화재의 킹"};
   const back=resumeSceneFromDescriptor(bare,{key:"t_foe3",title:"조우",body:hs.body,choices:["싸운다",FruitFinisher.HEART_TITLE]});
   log("heartResume",!!back&&back.choices.length===2);
   // 6) 소울소울: 노년 사망 위험 감소
   setup("소울소울 열매");p.age=70;const before=deathRiskBase();fight("화재의 킹",{fruitFinish:"소울소울 열매"});scenes.find(s=>/^ff_/.test(s.key)).choices[0].run();p.age=70;
   log("soul",[p.flags.fruitFinisher.soulYears,+(deathRiskBase()/before).toFixed(2)]);
   // 7) 호르몬호르몬: 컷신과 이후 문구
   setup("호르몬호르몬 열매");fight("화재의 킹",{fruitFinish:"호르몬호르몬 열매"});const hm=scenes.find(s=>/^ff_/.test(s.key));sceneIndex=scenes.indexOf(hm);hm.choices[0].run();
   log("hormoneCut",/모습이 완전히 달라져/.test(scenes[sceneIndex+1]?.body||""));
   again();log("hormoneNote",/성별이 바뀐/.test(fitScene({key:"t_foe4",title:"조우",body:"본문",choices:[{title:"싸운다",run(){}}],randomFoe:"화재의 킹"}).body));
   // 8) 장난감 연간 장면
   setup("하비하비 열매");p.age=20;fight("화재의 킹",{fruitFinish:"하비하비 열매"});scenes.find(s=>/^ff_/.test(s.key)).choices[0].run();
   let t=null;for(let a=23;a<60&&!t;a++){p.age=a;const id=FruitFinisher.model.toyDue(p);if(id)t=FruitFinisher.toyScene(p,id);}
   log("toyScene",t?.title);t.choices[1].run();log("released",FruitFinisher.model.isToy(p,"king"));
   // 9) 실제 종료 버튼(동료 지원 모듈이 덮어쓴 tacFinishUI)이 막타 열매를 넘긴다
   {tacEnsureUI();const r0=tacRender;tacRender=()=>{};let got=null;
    let btn=document.getElementById("tacDone");if(!btn){btn=document.createElement("button");btn.id="tacDone";document.body.append(btn);}
    const st={won:true,fruitFinish:"하비하비 열매",foe:{name:"화재의 킹"},base:50,turn:3,php:5,pmax:10,done:r=>got=r};
    try{tacFinishUI(st);document.getElementById("tacDone").onclick();}finally{tacRender=r0;}
    let lost=null;const st2={...st,won:false,resolved:false,done:r=>lost=r};tacRender=()=>{};try{tacFinishUI(st2);document.getElementById("tacDone").onclick();}finally{tacRender=r0;}
    log("button",[got?.fruitFinish,lost?.fruitFinish]);}
   // 새 열매가 등록되어 있고 전략 전투 기술이 있다
   log("hormoneFruit",[DevilFruits.gradeOf["호르몬호르몬 열매"],!!FruitAvatar.has("호르몬호르몬 열매")]);
  }catch(e){out.error=e.stack;}
  return out;
 });
 await browser.close();
 if(R.error)throw new Error(R.error);
 assert.deepEqual(errors,[]);
 assert.equal(R.won,true);
 assert.deepEqual(R.order,["battle","ff_king"]);
 assert.match(R.finTitle,/킹/);
 assert.equal(R.restore,true);assert.equal(R.toy,true);assert.match(R.resultScene,/킹/);
 assert.equal(R.toyDropped,true);assert.match(R.recruitLock,/장난감/);
 assert.deepEqual([R.coreNone,R.noFruitNone,R.lossNone],[false,false,false]);
 assert.deepEqual(R.hold,[false,undefined]);
 assert.equal(R.youngNote,true);assert.equal(R.youngBonus,.12);
 assert.equal(R.heartChoice,true);assert.equal(R.heartResume,true);
 assert.equal(R.soul[0],5);assert(R.soul[1]<1&&R.soul[1]>=.55,"soul factor "+R.soul[1]);
 assert.equal(R.hormoneCut,true);assert.equal(R.hormoneNote,true);
 assert.match(R.toyScene,/킹/);assert.equal(R.released,false);
 assert.deepEqual(R.hormoneFruit,["C",true]);
 assert.deepEqual(R.button,["하비하비 열매",null],"종료 버튼이 막타 열매를 넘김");
 console.log("PASS: fruit finisher in game — tactical finisher scene, five fruits, core exclusion, later encounters, restore, toy release");
})().catch(e=>{console.error(e);process.exit(1);});
