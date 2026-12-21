/* node tools/test-davy-back-fight.cjs
 * 일반 모드 데비백파이트 미니게임(davy-back-fight.js): 모델(3판 2선승·판별 규칙·기권)과
 * 실제 index.html에서 영입 승부 → 미니게임 화면 → 결과 반영까지 확인한다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
const D=require("../davy-back-fight.js");
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
// 모델: 정답만 고르는 플레이어는 3판 2선승으로 이긴다
function perfect(strength){
 const s=D.create([strength,strength,strength],7);
 for(let guard=0;!s.done&&guard<100000;guard++){
  if(s.phase!=="play"){D.start(s);continue;}
  const g=s.game;
  if(g.type==="dice"){if(g.stage==="guess")D.act(s,g.seq[g.seq.length-1]);else D.step(s,40);}
  else if(g.type==="race"){if(g.lane!==g.safe)D.act(s,g.safe);D.step(s,40);}
  else{if(D.inZone(g))D.act(s,0);else D.step(s,5);}
 }
 return s;
}
for(const str of [.15,.5,.85]){const s=perfect(str);ok(s.done&&s.won&&s.wins.slice(0,2).every(Boolean)&&s.wins.length===2,"완벽한 플레이는 2판에 승리 "+str);}
// 아무것도 안 하는 플레이어는 진다(주사위는 틀린 눈, 레이스는 가만히, 쿠로 볼은 시간 초과)
{
 const s=D.create([.5,.5,.5],3);
 for(let guard=0;!s.done&&guard<100000;guard++){
  if(s.phase!=="play"){D.start(s);continue;}
  const g=s.game;
  if(g.type==="dice"&&g.stage==="guess")D.act(s,g.seq[g.seq.length-1]%6+1);else{if(g.type==="race"&&g.lane===g.safe)D.act(s,(g.safe+1)%3);D.step(s,50);}
 }
 ok(s.done&&!s.won&&s.wins.length===2,"엉터리 플레이는 패배 "+JSON.stringify(s.wins));
}
// 난이도: strength가 높을수록 느리고 넓다
{const a=D.create([.15,.15,.15],1),b=D.create([.85,.85,.85],1);D.start(a);D.start(b);ok(a.game.interval<b.game.interval&&a.game.seq.length>b.game.seq.length,"주사위 속도·길이");}
{const a=D.create([.5,.15,.5],1);a.round=1;D.start(a);const b=D.create([.5,.85,.5],1);b.round=1;D.start(b);ok(a.game.dur<b.game.dur,"레이스 박자");}
{const a=D.create([.5,.5,.15],1);a.round=2;D.start(a);const b=D.create([.5,.5,.85],1);b.round=2;D.start(b);ok(a.game.width<b.game.width&&a.game.period<b.game.period,"쿠로 볼 과녁·속도");}
// 기권: 남은 판은 모두 패배, 결과 형식
{const s=D.create([.5,.5,.5],1);D.forfeit(s);const r=D.result(s);ok(s.done&&!r.won&&r.rounds.length===3&&D.validResult(r),"기권 "+JSON.stringify(r));}
ok(!D.validResult({won:true,rounds:[{win:true},{win:false},{win:false}]}),"이긴 판 수와 맞지 않는 결과 거부");
// 주사위: 같은 눈이 연달아 나오지 않는다
{const s=D.create([.15,.5,.5],9);D.start(s);ok(s.game.seq.every((f,i,a)=>i===0||f!==a[i-1]),"주사위 연속 눈 없음");}

let chromium;try{({chromium}=require("playwright"));}catch{console.log("PASS(model only): 데비백파이트 "+n+"개");process.exit(0);}
(async()=>{
 const browser=await chromium.launch();const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const prep=await page.evaluate(()=>{
  window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};begin();try{setAutoPlay(false);}catch{}
  p.npcs=[];p.flags.namedRecruit=undefined;
  Object.assign(p,{age:30,gender:"남성",status:"해적",job:"해적",health:100,reputation:25,combat:70,knowledge:60,bounty:400000000,money:2000000,vessel:makeVessel("캐러벨","테스트호")});
  p.flags.ownCrew=true;p.canonSeen={oden:0};p.rankTitle="선장";p.crew=p.name+" 해적단";
  p.flags.crewPolicy={v:1,id:"recruit",crew:p.crew,chosenAt:p.age-3,repDone:true,crisisDone:true,rescued:[],departed:[],familyIds:[],base:null,route:null,heatUntil:0};
  const st=NamedRecruit.candScene("bigmom","cracker");scenes=[st];sceneIndex=0;awaiting=true;
  st.choices.find(c=>c.title==="데비백파이트를 신청한다").run();
  sceneIndex=1;awaiting=true;const sk=scenes[1];
  setEvent(sk.title,sk.body,sk.choices,"올해의 사건");
  return {title:sk.title,money:p.money};
 });
 ok(prep.title==="데비백파이트 신청","신청 장면");
 await page.locator("#choices button",{hasText:"해적단의 깃발을 걸고 겨룬다"}).click();
 await page.waitForSelector("#davyBackFightOverlay");
 ok(await page.locator("#davyBackFightOverlay").isVisible(),"미니게임 화면이 열림");
 await page.locator("#davyBackFightOverlay button",{hasText:"시작한다"}).click();
 await page.waitForTimeout(300);
 ok(await page.locator("#davyBackFightOverlay h4").innerText().then(t=>t.includes("사이코로 파이트")),"1판 사이코로 파이트");
 await page.locator("#davyBackFightOverlay button",{hasText:"기권한다"}).click();
 await page.locator("#davyBackFightOverlay button",{hasText:"결과를 받아들인다"}).click();
 await page.waitForTimeout(300);
 const after=await page.evaluate(()=>({gone:!document.getElementById("davyBackFightOverlay"),lock:p.flags.namedRecruit?.crewLock?.bigmom-p.age,losses:p.flags.namedRecruit?.dbf?.losses,money:p.money,title:document.getElementById("eventTitle").textContent}));
 ok(after.gone,"화면이 닫힘");ok(after.losses===1&&after.lock===6,"패배 기록·세력 잠금 "+JSON.stringify(after));
 ok(after.money<prep.money,"깃발을 걸고 져서 물자를 잃음");
 ok(/데비백파이트 패배/.test(after.title),"패배 결과 장면 "+after.title);
 const bad=errors.filter(e=>!/kakao|gtag|Kakao|fetch|NetworkError/i.test(e));ok(!bad.length,"페이지 오류 "+bad.join(" | "));
 await browser.close();
 console.log("PASS: 데비백파이트 미니게임 "+n+"개");
})().catch(e=>{console.error(e);process.exit(1);});
