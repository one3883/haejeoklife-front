// 브라우저 확인창이 막힌 환경(앱 속 브라우저, "추가 대화상자 차단")에서도 되묻는 단추가 모두 동작하는지 실제로 누른다.
const path=require("path"),fs=require("fs"),root=path.resolve(__dirname,"..");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP playwright 없음");process.exit(0);}
let bad=0;const ok=(c,m)=>{console.log((c?"ok  ":"FAIL")+" "+m);if(!c)bad++;};
// 기본 확인창을 다시 쓰면 같은 버그가 돌아온다. begin()은 검수·자동 플레이가 바로 부르는 자리라 예외.
for(const f of fs.readdirSync(root).filter(f=>/\.js$|^index\.html$/.test(f))){
 const hits=fs.readFileSync(path.join(root,f),"utf8").split("\n").filter(l=>!/^\s*(\/\/|\*|브라우저)/.test(l)&&/(^|[^.\w])(window\.|root\.)?(confirm|alert)\(/.test(l)&&!/GameDialog|else if\(root\.confirm/.test(l)&&!/ok = confirm\(/.test(l));
 if(hits.length)ok(false,f+"에 기본 확인창이 남음: "+hits[0].trim().slice(0,90));
}
(async()=>{
 const b=await chromium.launch();
 for(const vp of [{width:390,height:844},{width:1400,height:900}]){
  const g=await(await b.newContext({viewport:vp,hasTouch:vp.width<500})).newPage(),errs=[],W=vp.width+" ";
  g.on("pageerror",e=>errs.push(e.message));let native=0;g.on("dialog",d=>{native++;d.dismiss().catch(()=>{});});
  await g.route(/^https?:/,r=>r.abort());
  await g.goto("file:///"+root.replace(/\\/g,"/")+"/index.html");await g.waitForFunction(()=>window.GameDialog&&window.CannonDuel&&window.CompanionManagement!==null&&typeof begin==="function");
  const life=()=>g.evaluate(()=>{document.querySelectorAll("#gameDialogOverlay,#islandActionsOverlay,#bioOverlay").forEach(x=>x.remove());localStorage.removeItem("opl_save_v1");do{begin();stopClock();}while(p.status==="천룡인"||/노예/.test(p.job)||p.flags.pendingDeath);
   setAutoPlay(false);p.age=25;p.health=90;p.money=5e6;setCareer("요리사","민간인");p.fruit=null;p.fruitCount=0;p.extraFruits=[];p.abilities=[];p.flags.hiddenFruit="꽃꽃 열매";p.flags.hiddenFruitIdentified=false;scenes=[];setEvent("검수","본문",null);});
  const press=label=>g.locator("#gameDialogOverlay button",{hasText:label}).click({timeout:3000});
  const fruit=()=>g.evaluate(()=>[p.fruit||null,p.flags.hiddenFruit||null,!!p.flags.hiddenFruitIdentified,p.money]);
  for(const where of ["능력 칸","인생 정보"]){
   const go=async label=>{if(where==="인생 정보"&&!await g.locator("#bioOverlay").count())await g.evaluate(()=>showBio());await g.locator((where==="인생 정보"?"#bioOverlay ":"#abilityList ")+".hidden-fruit-box button",{hasText:label}).click({timeout:3000});};
   await life();await go("도감 감정");ok(await g.evaluate(()=>shopTimePaused()),W+where+": 묻는 동안 시간이 멈춤");
   await press("취소");let f=await fruit();ok(!f[2]&&f[3]===5e6,W+where+": 취소하면 그대로");
   await go("도감 감정");await press("감정한다");f=await fruit();ok(f[2]&&f[3]===49e5,W+where+": 감정됨");
   ok(/꽃꽃 열매/.test(await g.locator("#gameDialogText").textContent()),W+where+": 감정 결과가 보임");await press("확인");
   await go("꺼내 먹기");await press("먹는다");f=await fruit();ok(f[0]==="꽃꽃 열매"&&!f[1],W+where+": 먹음");await press("확인");
   await life();await go("팔기");await press("판다");f=await fruit();ok(!f[0]&&!f[1]&&f[3]>5e6,W+where+": 팔림");
  }
  // 묻는 사이에 열매가 바뀌면 하지 않는다
  await life();await g.locator("#abilityList .hidden-fruit-box button",{hasText:"꺼내 먹기"}).click();await g.evaluate(()=>{p.flags.hiddenFruit="불불 열매";});await press("먹는다");ok((await fruit())[0]===null,W+"창을 연 뒤 열매가 바뀌면 먹지 않음");
  // 근해 약탈: 두 선택지 모두
  for(const label of ["상선 습격","해안 수비선 습격"]){
   await life();
   ok(await g.evaluate(()=>{delete p.flags.hiddenFruit;const d=places.find(x=>x.name==="로그타운");p.place=d;p.sea=d.sea;becomeCaptain("검수 ");p.vessel.crew=Math.max(4,p.vessel.crew);p.vessel.hull=p.vessel.maxHull;
    const s=IslandActions.offer("raid");scenes=[s];sceneIndex=0;showScene();return s?.key;})==="island_opportunity_raid",W+"약탈 사건이 나옴");
   await g.locator("#choices button",{hasText:"약탈에 나선다"}).click();
   await g.locator("#islandActionsOverlay button",{hasText:label}).click({timeout:3000});await press("취소");
   ok(!await g.locator("#islandActionsOverlay canvas").count(),W+label+": 취소하면 시작하지 않음");
   await g.locator("#islandActionsOverlay button",{hasText:label}).click({timeout:3000});await press("시작한다");
   ok(await g.locator("#islandActionsOverlay canvas").count()===1,W+label+": 미니게임이 열림");
   await g.locator("#islandActionsOverlay button",{hasText:"후퇴하기"}).click();await g.keyboard.press("Escape");
   ok(await g.locator("#islandActionsOverlay canvas").count()===1&&!await g.evaluate(()=>GameDialog.isOpen()),W+label+": Esc는 묻는 창만 닫음");
   await g.locator("#islandActionsOverlay button",{hasText:"후퇴하기"}).click();await press("후퇴한다");
   ok(!await g.locator("#islandActionsOverlay canvas").count(),W+label+": 후퇴됨");
   await g.locator("#islandActionsOverlay button",{hasText:"닫기"}).click();
  }
  // 포격전·데비백파이트 그만두기
  ok(await g.evaluate(()=>{window.__r=null;const seas=Object.keys(CannonDuel.SEAS);return CannonDuel.open({sea:seas[0],seed:1,active:()=>true,onFinish:r=>{window.__r=r;}})!==false;}),W+"포격전이 열림");
  await g.locator("#cannonDuelOverlay button",{hasText:"물러난다"}).click();await press("물러난다");await g.locator("#cannonDuelOverlay button",{hasText:"항해를 계속한다"}).click();ok(await g.evaluate(()=>!!window.__r&&!window.__r.won),W+"포격전에서 물러남");
  // 저장된 인생이 있을 때 새로 시작
  await g.evaluate(()=>{p.name="옛사람";saveGame(false);});const had=await g.evaluate(()=>hasSave());
  await g.evaluate(()=>askNewLife(begin));await press("취소");ok(had&&await g.evaluate(()=>p.name==="옛사람"&&hasSave()),W+"취소하면 저장이 남음");
  await g.evaluate(()=>askNewLife(begin));await press("새로 시작");ok(await g.evaluate(()=>p.age===0),W+"새 인생이 시작됨");
  ok(native===0,W+"기본 확인창을 쓰지 않음 ("+native+")");ok(!errs.length,W+"오류 없음 "+errs.slice(0,2));
  await g.context().close();
 }
 await b.close();console.log(bad?"FAIL "+bad:"PASS");process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
