/* node tools/test-scout-recruit.cjs
 * '이름난 인물 수소문'(crew-policy.js 초점 → named-recruit.js 행방 장면)을 실제 index.html에서 확인한다.
 * 돈이 모자라면 돈을 가져가지 않고, 정보비를 낸 해에는 원작 인물 한 명의 행방 장면이 나와 바로 영입 제안으로 이어진다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch(e){console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const out={};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   begin();try{setAutoPlay(false);}catch{}
   const setup=(o={})=>{
    p.npcs=[];p.flags.namedRecruit=undefined;
    Object.assign(p,{age:30,gender:"남성",status:"해적",job:"해적",health:100,reputation:25,combat:70,bounty:400000000,money:2000000,vessel:{name:"테스트호",food:50},place:{...p.place},...o});
    p.flags.ownCrew=true;p.canonSeen={oden:0};p.rankTitle="선장";p.crew=p.name+" 해적단";
    p.flags.crewPolicy={v:1,id:"recruit",crew:p.crew,chosenAt:p.age-3,repDone:true,crisisDone:true,rescued:[],departed:[],familyIds:[],base:null,route:null,heatUntil:0,scoutUntil:0};
    scenes=[];sceneIndex=0;
   };
   const focusRun=()=>{const o=CrewPolicy.focusOptions()["이름난 인물 수소문"];o.effect();return o;};
   // 1) 돈이 모자라면 한 푼도 가져가지 않는다
   setup({money:5000});focusRun();
   out.short=[p.money,p.flags.crewPolicy.scoutAt===undefined,NamedRecruit.scoutScene(p)===null];
   // 2) 배가 없어도 정보비를 내면 그해 행방 장면이 나온다
   setup({vessel:null});const o=focusRun();
   out.desc=o.desc;out.paid=[p.money,p.flags.crewPolicy.scoutAt===p.age,CrewPolicy.scoutBonus()];
   const sc=NamedRecruit.scoutScene(p);
   out.scene=[sc?.key,sc?.title,sc?.choices?.map(c=>c.title)];out.body=sc?.body;
   // 같은 해에는 같은 인물(해시) · 저장 복원도 같은 장면
   out.same=NamedRecruit.scoutScene(p).body===sc.body&&NamedRecruit.restore({key:sc.key}).body===sc.body;
   out.restoreOld=NamedRecruit.restore({key:"nr_scout_"+(p.age-1)})===null;
   // 3) buildExtraScenes가 그해 장면 목록에 넣는다
   scenes=[];buildExtraScenes();out.queued=scenes.some(s=>s.key===sc.key);
   // 4) 찾아가면 영입 제안 장면이 이어진다
   scenes=[sc];sceneIndex=0;sc.choices[0].run();
   out.cand=[scenes[1]?.key?.startsWith("nr_cand_"),scenes[1]?.title];
   // 5) 다음 해에는 다시 내지 않으면 나오지 않는다
   p.age++;out.nextYear=NamedRecruit.scoutScene(p)===null;
   // 6) 다른 방침의 선장에게는 나오지 않는다
   setup();focusRun();p.flags.crewPolicy.id="protect";out.otherPolicy=NamedRecruit.scoutScene(p)===null;
   // 7) 지키는 해적단: 돈이 모자라면 돈도 식량도 그대로
   setup({money:3000});p.flags.crewPolicy.id="protect";CrewPolicy.focusOptions()["동료 구조·호위"].effect();
   out.protectShort=[p.money,p.vessel.food];
   // 8) 대표 사건: 일반 인물(몸값 검객) 영입은 없고 원작 인물을 바로 찾아간다
   setup({place:{...p.place,name:"워터 세븐",sea:"그랜드 라인"}});Object.assign(p.flags.crewPolicy,{repDone:false,chosenAt:p.age-1});try{setControl?.("워터 세븐","해적");}catch{}
   const rep=CrewPolicy.representative();
   out.rep=rep&&{key:rep.key,body:rep.body,titles:rep.choices.map(c=>c.title),descs:rep.choices.map(c=>c.desc)};
   if(rep){const before=p.npcs.length;scenes=[rep];sceneIndex=0;const m0=p.money,h0=p.health;rep.choices[0].run();out.repCost=[m0-p.money,h0-p.health];out.repCand=[scenes[1]?.key?.startsWith("nr_cand_"),p.npcs.length===before];}
   // 8-1) 말을 거두면 명성 -1, 이듬해부터 다음 권유 한 번만 +3%p(쌓이지 않음)
   setup();{const M=NamedRecruit.model,c=M.BYID.get("killer"),ch=()=>M.chanceParts(p,c).court,w=()=>NamedRecruit.candScene("kid","killer").choices.find(q=>q.title==="말을 거두고 물러난다").run();
    const r0=p.reputation;w();const same=ch();p.age++;const next=ch();w();const again=ch(),r1=p.reputation;const body=NamedRecruit.candScene("kid","killer").body;const res=M.attempt(p,c,NamedRecruit.env(p),()=>.999);out.court=[r0-r1,same,next,again,/기억하는/.test(body),!!res.blocked,ch()];}
   // 9) 방침 안내 장면과 조우 선택지 이름
   const g=NamedRecruit.guideScene();out.guide=[g?.key,g?.title,/원작 인물 영입을 시도한다/.test(g?.body),/이름난 인물 수소문/.test(g?.body),NamedRecruit.restore({key:"nr_guide"})?.title,/해군과 사이퍼 폴은 해적을 적으로/.test(g?.body)&&!/해군, 사이퍼 폴/.test(g?.body)&&/2년 뒤에 다시/.test(g?.body)];
   out.listTitle=NamedRecruit.LIST_TITLE;
   // 10) 동료 관리 상자에 영입 방법 줄
   try{updateBox?.();}catch{}
   out.box=document.body.innerText.includes("원작 인물 영입 ·");
  }catch(e){out.err=e.stack;}
  return out;
 });
 await browser.close();
 if(R.err)throw new Error(R.err);
 let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
 ok(R.short[0]===5000&&R.short[1]&&R.short[2],"돈이 모자라면 가져가지 않음 "+JSON.stringify(R.short));
 ok(JSON.stringify(R.repCost)==="[30000,4]","찾아가는 대가 "+JSON.stringify(R.repCost));
 ok(JSON.stringify(R.court)==="[2,0,0.03,0.03,true,false,0]","물러난 기억 "+JSON.stringify(R.court));
 ok(/행방/.test(R.desc),"초점 설명 "+R.desc);
 ok(R.paid[0]===2000000-20000&&R.paid[1]&&R.paid[2]>=.05,"정보비 "+JSON.stringify(R.paid));
 ok(/^nr_scout_\d+$/.test(R.scene[0])&&R.scene[1]==="소문 속 인물의 행방","행방 장면 "+JSON.stringify(R.scene));
 ok(JSON.stringify(R.scene[2])===JSON.stringify(["쪽지대로 찾아간다","쪽지를 간직해 둔다"]),"선택지");
 ok(!/\(을\)|\(를\)|\(이\)|\(가\)|undefined|NaN/.test(R.body),"본문 "+R.body);
 ok(R.same,"같은 해·복원은 같은 인물");ok(R.restoreOld,"지난해 키는 복원 안 함");
 ok(R.queued,"연간 장면에 들어감");
 ok(R.rep&&R.rep.key==="crew_policy_recruit","대표 사건 "+JSON.stringify(R.rep));
 ok(!/몸값|검객/.test(R.rep.titles.join()+R.rep.descs.join()+R.rep.body)&&/원작 인물/.test(R.rep.descs[0]),"일반 인물 영입 없음 "+JSON.stringify(R.rep));
 ok(!/\(을\)|\(를\)|\(이\)|\(가\)|undefined|NaN/.test(R.rep.body),"대표 사건 본문 "+R.rep.body);
 ok(R.repCand&&R.repCand[0]&&R.repCand[1],"찾아가면 원작 인물 영입 제안 "+JSON.stringify(R.repCand));
 ok(R.guide[0]==="nr_guide"&&R.guide[2]&&R.guide[3]&&R.guide[4]===R.guide[1]&&R.guide[5],"안내 장면 "+JSON.stringify(R.guide));
 ok(R.listTitle==="원작 인물 영입을 시도한다","조우 선택지 이름");
 ok(R.cand[0],"영입 제안으로 이어짐 "+JSON.stringify(R.cand));
 ok(R.nextYear,"다음 해에는 없음");ok(R.otherPolicy,"다른 방침 제외");
 ok(R.protectShort[0]===3000&&R.protectShort[1]===50,"호위 비용 부족 "+JSON.stringify(R.protectShort));
 const bad=errors.filter(e=>!/kakao|gtag|Kakao|fetch|Failed to fetch|NetworkError/i.test(e));
 ok(!bad.length,"페이지 오류 "+bad.join(" | "));
 console.log("PASS: 이름난 인물 수소문 "+n+"개 — "+R.body.slice(0,80)+"…");
})().catch(e=>{console.error(e);process.exit(1);});
