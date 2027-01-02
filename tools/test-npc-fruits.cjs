// 보관한 열매를 동료에게 주기, 동료와 상대의 열매 기술을 실제 index.html에서 확인한다.
const path=require("path"),root=path.resolve(__dirname,"..");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP playwright 없음");process.exit(0);}
let bad=0;const ok=(c,m)=>{console.log((c?"ok  ":"FAIL")+" "+m);if(!c)bad++;};
(async()=>{
 const b=await chromium.launch();
 for(const vp of [{width:390,height:844},{width:1400,height:900}]){
  const g=await(await b.newContext({viewport:vp,hasTouch:vp.width<500})).newPage(),errs=[],W=vp.width+" ";
  g.on("pageerror",e=>errs.push(e.message));await g.route(/^https?:/,r=>r.abort());
  await g.goto("file:///"+root.replace(/\\/g,"/")+"/index.html");await g.waitForFunction(()=>window.NpcFruits&&window.CompanionManagement&&typeof begin==="function");
  const life=(fruit,known)=>g.evaluate(([fruit,known])=>{document.querySelectorAll("#gameDialogOverlay,#giveFruitOverlay").forEach(x=>x.remove());localStorage.removeItem("opl_save_v1");do{begin();stopClock();}while(p.status==="천룡인"||/노예/.test(p.job)||p.flags.pendingDeath);
   setAutoPlay(false);p.age=25;p.health=90;p.money=5e6;setCareer("요리사","민간인");p.fruit=null;p.fruitCount=0;p.extraFruits=[];p.abilities=[];p.flags.hiddenFruit=fruit;p.flags.hiddenFruitIdentified=known;
   p.npcs=p.npcs.filter(n=>n.role!=="동료");window.mate=makeNpc({name:"검수 동료",role:"동료",job:"검사",age:25,power:40,rel:60});window.kid=makeNpc({name:"어린 동료",role:"동료",job:"견습",age:12,power:5,rel:60});
   scenes=[];setEvent("검수","본문",null);render();},[fruit,known]);
  const st=()=>g.evaluate(()=>({fruit:mate.fruit||null,power:mate.power,cap:mate.companionGrowth?.cap,m:mate.companionGrowth?.fruitMastery,hidden:p.flags.hiddenFruit||null,mine:p.fruit||null,saved:/검수 동료/.test(localStorage.getItem("opl_save_v1")||"")}));
  const openGive=()=>g.locator("#abilityList .hidden-fruit-box button",{hasText:"동료에게 주기"}).click({timeout:3000});
  const row=n=>g.locator("#giveFruitOverlay div",{hasText:n}).last().locator("button",{hasText:"준다"});
  const press=t=>g.locator("#gameDialogOverlay button",{hasText:t}).last().click({timeout:3000});

  await life("불불 열매",true);const real=await g.evaluate(()=>Object.keys(DevilFruits.gradeOf));
  const A=real.find(f=>/^싹뚝/.test(f))||real[0];
  await life(A,true);await openGive();
  ok(await g.evaluate(()=>shopTimePaused()),W+"고르는 동안 시간이 멈춤");
  ok(await row("어린 동료").isDisabled(),W+"어린 동료에게는 줄 수 없음");
  const box=await g.locator("#giveFruitOverlay > div").boundingBox();ok(box.x>=0&&box.x+box.width<=vp.width&&box.y>=0&&box.y+box.height<=vp.height,W+"창이 화면 안에 들어옴");
  if(process.env.SHOT)await g.screenshot({path:process.env.SHOT+"-give-"+vp.width+".png"});
  await row("검수 동료").click();await press("취소");let s=await st();ok(!s.fruit&&s.hidden===A,W+"취소하면 그대로");
  await row("검수 동료").click();await press("준다");s=await st();
  ok(s.fruit===A&&!s.hidden&&!s.mine&&s.power>40&&s.cap>=s.power&&s.m>=5&&s.saved,W+"동료가 능력자가 되고 저장됨 "+JSON.stringify(s));
  ok(/능력자가 되었습니다/.test(await g.locator("#gameDialogText").textContent()),W+"결과를 알려 줌");await press("확인");
  ok(await g.evaluate(()=>NpcFruits.reason(mate)==="이미 열매 능력자"&&NpcFruits.of(mate).type&&CompanionGrowth.describe(mate).includes(mate.fruit)),W+"두 번째 열매는 못 주고 동료 정보에 보임");
  await life("시간시간 열매",true);await openGive();await row("검수 동료").click();ok(/싸움에 쓸 기술을 얻지 못합니다/.test(await g.locator("#gameDialogText").textContent()),W+"기술 없는 열매는 미리 알림");await press("준다");s=await st();ok(s.fruit==="시간시간 열매"&&s.power===40,W+"기술 없는 열매는 전투력이 그대로");await press("확인");
  await life(A,false);await openGive();await row("검수 동료").click();ok(!(await g.locator("#gameDialogText").textContent()).includes(A),W+"감정 전에는 이름을 알려 주지 않음");
  await g.evaluate(()=>{p.flags.hiddenFruit=null;});await press("준다");ok(!(await st()).fruit,W+"그사이 열매가 사라졌으면 주지 않음");
  await life(A,true);await g.evaluate(()=>{p.npcs=p.npcs.filter(n=>n.role!=="동료");render();});ok(!await g.locator(".hidden-fruit-box button",{hasText:"동료에게 주기"}).count(),W+"동료가 없으면 단추도 없음");

  if(vp.width>500){
   await life(null,false);
   const r=await g.evaluate(()=>{
    const out={names:[],unknown:[],none:[],gradeMissing:[]};delete p.flags.hiddenFruit;
    for(const [id,c] of Object.entries(NpcFruits.CANON)){
     if(c[0]&&!DevilFruits.gradeOf[c[0]]&&!/^(?:자기자기|럭키럭키|병병|섬섬) 열매$/.test(c[0]))out.gradeMissing.push(id+":"+c[0]);
     const name=CanonSD.combatName(id)||id;if(c[3])continue;const f=NpcFruits.foe(name);if(!f?.type||!NpcFruits.ACT[f.type])out.none.push(id+"/"+name);
    }
    for(const n of ["해적","산적 두목","해군 부대","크로커다일의 부하","돈키호테 패밀리 졸개","롤로노아 조로","바다의 깡패","이름난 검객"])if(NpcFruits.foe(n))out.unknown.push(n);
    out.sabo=[!!NpcFruits.foe("사보")];(p.canonSeen||={}).dressrosa=p.age;out.sabo.push(seenCanon("dressrosa"),!!NpcFruits.foe("사보"));
    mate.fruit="뭉게뭉게 열매";out.owned=NpcFruits.foe("스모커");mate.fruit=null;
    return out;});
   ok(!r.gradeMissing.length,"표의 열매가 게임 목록이나 이미 쓰던 이름임 "+r.gradeMissing);ok(!r.none.length,"원작 능력자가 모두 기술을 가짐 "+r.none);ok(!r.unknown.length,"능력자가 아닌 상대에게는 없음 "+r.unknown);
   ok(!r.sabo[0]&&r.sabo[1]&&r.sabo[2],"사보는 드레스로자 소식 뒤부터 "+r.sabo);ok(!r.owned,"동료가 먹은 열매는 상대가 쓰지 못함");
   // 실제 전투 상태: 기술 예고·해루석·승률 보정
   const t=await g.evaluate(()=>{
    p.combat=60;const ab=tacAbilities(),out=[];
    for(const foe of ["스모커","바르톨로메오","봉쿠레","마르코","시저","페이지 원"]){
     const info={foe,base:-.05,ch:.5},N=400,pol=TAC_TUNE.pols;let fruit=0,turns=0,k;
     const rate=x=>{k=tacCalibrate(x,ab);let w=0;for(let i=0;i<N;i++)for(const q of pol){const r=tacRng(77+i*31+Math.round(q*10)),kk=k*(.85+.3*((i*.618034)%1));if(tacSimulate(tacNewState(x,ab,kk,r,true,true),r,q))w++;}return +(w/N/pol.length).toFixed(3);};
     const plain=rate({...info,foeFruit:null}),win=rate(info);
     const s=tacNewState(info,ab,k,tacRng(5),false),r=tacRng(9);let sea=true;
     for(let i=0;i<200;i++){const it=tacNextIntent(s,r);s.lastIntentKind=it.kind;turns++;if(it.fruit){fruit++;s.intent=it;sea=sea&&tacFruitIntent(s);}}
     out.push({foe,kind:s.kind,move:s.foeFruit?.move,plain,win,share:+(fruit/turns).toFixed(2),sea});
    }
    return {out,duel:tacNewState({foe:"스모커",base:0,ch:.5,swordDuel:true},ab,1,tacRng(1),false).foeFruit};});
   for(const x of t.out){console.log("     "+JSON.stringify(x));ok(x.move&&x.share>.1&&x.share<.5&&x.sea&&Math.abs(x.win-x.plain)<.07,x.foe+": 열매 기술을 쓰고 승률이 유지됨");}
   ok(!t.duel,"검술 결투에서는 쓰지 않음");
  }
  ok(!errs.length,W+"오류 없음 "+errs.slice(0,2));
 }
 await b.close();console.log(bad?"FAIL "+bad:"PASS");process.exit(bad?1:0);
})();
