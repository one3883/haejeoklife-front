/* Action panel: persistent island decisions and live naval battle. */
(function(root){
"use strict";
const C=root.IslandActionCore;if(!C)return;
const api={
 player:()=>p,merit:()=>standing(),danger:()=>seaDanger(p.sea),
 canonicalBlocked:()=>{
  const name=p.place.name;
  return (/코코야시|아론 파크/.test(name)&&!seenCanon("crocodile"))||
   (/알라바스타|알루바르나|나노하나|유바|레인 베이스/.test(name)&&!seenCanon("crocodile"))||
   (/드레스로자|그린 비트/.test(name)&&!seenCanon("dressrosa"))||
   (/와노|꽃의 도읍|오니가시마|쿠리|우동|하쿠마이|링고|키비/.test(name)&&!seenCanon("wano"))||
   (/홀케이크|토트랜드/.test(name)&&!seenCanon("wano"));
 },
 control:(name,faction)=>setControl(name,faction),log:s=>log(s),news:s=>addNews(s),
 gain:n=>gainStanding(n),shift:(k,n)=>shiftWorld(k,n),achieve:s=>achieve(s),removeTerritoryMod:()=>removeMod("territory"),syncEmperor:()=>root.Warlord?.sync(),
 territory:name=>{
  addMod({id:"territory",label:name+" 지배 — 상납금",until:lifeCalendarYear()+60,mult:1.4,statuses:["해적"]});
  schedule("occupy_retaliation",ri(2,4),{place:name});
 }
};
// 되묻는 창. 미니게임처럼 창이 떠 있는 동안 상황이 바뀔 수 있으면 누른 뒤에 조건을 다시 본다.
const ask=(text,yes,label)=>{if(root.GameDialog)root.GameDialog.ask(text,yes,label);else if(root.confirm(text))yes();};
const E=C.create(api);
const id="islandActionsOverlay";
let tab="raid",gameActive=false;
function isOpen(){return !!document.getElementById(id);}
function live(){return C.allowed(p)&&!finished&&!lifeResumeUnresolved&&!lifeResumeRestoring&&!root.FutureTimeRoute?.active(p)&&!root.CipherPol?.spyActive?.()&&!(typeof TAC!=="undefined"&&TAC.active)&&!root.FactionBoard?.isOpen()&&!document.getElementById("shopOverlay")&&!document.getElementById("companionManagementOverlay");}
function refresh(){
 const b=document.getElementById("islandActionsBtn");if(!b)return;
 b.hidden=!C.allowed(p)||finished||!!root.FutureTimeRoute?.active(p);b.style.display=b.hidden?"none":"";b.disabled=!live();
}
const el=(parent,tag,t,css)=>{const x=document.createElement(tag);if(t!==undefined)x.textContent=t;if(css)x.style.cssText=css;parent.appendChild(x);return x;};
const fmt=n=>Math.round(n).toLocaleString()+" 베리";
function open(entry,onClose){
 if(!live()||isOpen()||!entries(p).some(x=>x.id===entry))return false;
 tab=entry;
 if(p.flags?.islandActions?.raid){E.abandonRaid();saveGame(false);}
 if(C.skyFlight(p).pending){E.abandonSkyFlight();saveGame(false);}
 const ov=document.createElement("div");ov.id=id;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","행동");
 ov.style.cssText="position:fixed;inset:0;z-index:10002;background:#000c;display:flex;align-items:center;justify-content:center;padding:10px";
 const box=el(ov,"section",undefined,"width:min(600px,100%);max-height:90vh;overflow:auto;padding:14px;border-radius:12px;background:var(--panel,#252936)");
 box.className="panel";document.body.appendChild(ov);
 function close(){if(gameActive||!ov.isConnected)return;ov.remove();document.removeEventListener("keydown",escape,true);if(onClose){onClose();saveGame(false);}}
 function escape(ev){if(ev.key==="Escape"){ev.preventDefault();ev.stopImmediatePropagation();close();}}
 document.addEventListener("keydown",escape,true);ov.onclick=e=>{if(e.target===ov)close();};
 const head=el(box,"div",undefined,"display:flex;align-items:center;justify-content:space-between;gap:8px");
 const heading=el(head,"h2","섬 — "+p.place.name);const closeBtn=el(head,"button","닫기");closeBtn.className="btn secondary";closeBtn.onclick=close;
 const tabs=el(box,"div",undefined,"display:none");
 const content=el(box,"div"),message=el(box,"p","","font-size:13px");
 const info=el(box,"div");
 function button(parent,label,fn,disabled=false){
  const b=el(parent,"button",label,"display:block;width:100%;text-align:left;margin:6px 0");b.className="choice";b.disabled=disabled;b.onclick=fn;return b;
 }
 function meter(parent,label,value){
  el(parent,"div",label+" "+value+"/100","font-size:12px;margin:6px 0 2px");
  const rail=el(parent,"div",undefined,"height:7px;background:#8884;border-radius:6px;overflow:hidden");
  el(rail,"div",undefined,"height:100%;background:var(--green,#44b392);width:"+Math.max(0,Math.min(100,value))+"%");
 }
 function apply(fn,text){
  if(!live()||gameActive)return;
  ask(text,()=>{
   if(!live()||gameActive||!ov.isConnected)return;
   const ok=fn();
   if(ok){if(tab==="fate"&&C.ownsIsland(p)&&!C.policy(p))tab="governance";normalize();render();saveGame(false);message.textContent="결과는 아래 섬 기록에서 확인하세요.";}
   else message.textContent="지금은 실행할 수 없습니다.";
   update();
  });
 }
 function update(){
  content.replaceChildren();info.replaceChildren();
  for(const b of tabs.children)b.style.opacity=b.dataset.tab===tab?"1":".65";
  const sky=tab==="sky",target=sky?C.skyLand(p):tab==="develop"?C.developmentPlace(p):p.place.name,i=C.island(p,target),left=C.left(p),s=p.flags?.islandActions;
  heading.textContent=({raid:"약탈하기",fate:"섬의 운명",governance:"점령한 섬의 통치 방침",develop:C.royalLand(p)?"왕국 발전":"영토 발전",sky:"하늘섬 관리"})[tab]+" — "+(tab==="governance"?p.territory:target);
  const summary=el(content,"section",undefined,"border:1px solid #8886;border-radius:9px;padding:9px;margin-bottom:9px");
  el(summary,"strong","지배 세력: "+C.current(p,target));
  el(summary,"p","올해 행동 기회 "+left+"/1 · "+(sky?"하늘섬 원격 관리 · 비행 별도":tab==="develop"&&C.royalLand(p)?"왕국 원격 관리 가능":"현재 섬에서만 실행"),"font-size:12px");
  meter(summary,"경제",i.prosperity);meter(summary,"치안",i.security);meter(summary,"주민 평가",i.approval);
  if(tab==="raid"){
   el(content,"p","배를 직접 조종해 상선 또는 해안 수비선을 무력화합니다. 좌·우 선회, 감속 및 양현 포격으로 38초 안에 승리하세요.","font-size:13px");
   if(!C.canRaid(p))el(content,"p","해적 신분, 선박 내구도 8 이상, 선원 2명 이상이 필요합니다. 특수 섬과 칠무해는 제외됩니다.","font-size:12px");
   else el(content,"p",p.vessel.type+" · "+p.vessel.name+" · 선체 "+p.vessel.hull+"/"+p.vessel.maxHull+" · 선원 "+p.vessel.crew+"명","font-size:13px");
   for(const [kind,label] of [["merchant","상선 습격 — 교역 피해 · 보통 보상"],["coast","해안 수비선 습격 — 더 큰 경제 피해 · 높은 보상"]]){
    button(content,label,()=>{
     if(!live()||gameActive){message.textContent="지금은 약탈에 나설 수 없습니다.";return;}
     ask("행동 기회 1회를 사용합니다. 전투를 시작할까요?",()=>{
      if(!live()||gameActive||!ov.isConnected)return;
      const spec=E.startRaid(kind);if(!spec){message.textContent="지금은 약탈에 나설 수 없습니다.";return;}
      if(!saveGame(false)){E.abandonRaid();render();update();message.textContent="저장할 수 없어 약탈을 중단했습니다.";return;}
      startGame(spec);
     },"시작한다");
    },!left||!C.canRaid(p));
   }
  }else if(tab==="fate"){
   const options=C.fateOptions(p,standing(),api.canonicalBlocked());
   el(content,"p","지배권이 변경되면 지도와 세계 상태에 반영되고, 이후에도 기록이 남습니다. 성공 여부는 전투력·평판·선원·섬의 치안에 따라 달라집니다.","font-size:13px");
   if(!options.length)el(content,"p",C.frozen(p,p.place.name)?"최근 질서가 바뀌어 당분간 재개입할 수 없습니다.":api.canonicalBlocked()?"현재 원작 사건과 충돌할 수 있어 아직 지배권을 바꿀 수 없습니다.":"지금은 개입할 대상이나 직급·평판 조건이 부족합니다. 해적 선장은 평판 40 이상과 선원 4명, 해군은 소령 이상, 혁명군은 공작원 이상, 해방은 적대 지배와 전투력 40 이상이 필요합니다.","font-size:12px");
   for(const o of options)button(content,o.name+" · "+fmt(o.cost)+" · 성공률 "+Math.round(C.fateOdds(p,i,o,standing())*100)+"%",()=>apply(()=>E.fate(o.id),"개입을 실행할까요? 실패해도 비용과 행동 기회는 소모됩니다."),p.money<o.cost);
  }else if(tab==="governance"){
   const name=p.territory;
   el(content,"p",name+"을(를) 점령했습니다. 이제 이 섬을 어떻게 다스릴까요?","font-size:14px");
   for(const [mode,title,desc] of [["tax","세금만 걷기","건설 관리 없이 매년 세금을 징수합니다. 장기적으로 주민 평가가 낮아집니다."],["develop","직접 발전시키기","건설 지도 해금. 초기 세금은 적지만 시설과 경제가 성장하면 세수도 증가합니다."]]){
    el(content,"p",desc,"font-size:12px");
    button(content,title,()=>{
     if(!live()||!E.choosePolicy(mode,name))return;
     normalize();render();saveGame(false);
     if(mode==="develop"&&C.canDevelop(p)){tab="develop";message.textContent="직접 발전 방침을 선택했습니다.";update();}
     else close();
    },!C.ownsIsland(p,name)||!!C.policy(p,name));
   }
  }else{
   if(!C.canDevelop(p,target)){el(content,"p",sky?"각성한 둥실둥실 열매 능력이 있어야 하늘섬을 관리할 수 있습니다.":"직접 발전 방침을 선택한 자신의 영토 또는 자신이 건국한 왕국에서만 건설할 수 있습니다.");return;}
   if(sky){
    const flight=C.skyFlight(p);
    const explore=el(content,"section",undefined,"border:1px solid #9cc6d67a;border-radius:10px;padding:10px;margin:8px 0;background:linear-gradient(135deg,#31577922,#8fc9d922)");
    el(explore,"strong","하늘섬 비행 탐험");
    el(explore,"p","산과 새를 피해 협곡 10개를 통과하면 공중 항로를 개척합니다. 성공 시 경제 +4 · 주민 평가 +3 · 행복 +3.","font-size:13px");
    el(explore,"p","최고 기록 "+(flight.best||0)+"/"+C.SKY_GOAL+" · 탐험 성공 "+(flight.wins||0)+"회 · "+(C.canSkyFly(p)?"올해 비행 가능":"올해 비행 완료"),"font-size:12px;font-weight:bold");
    if(flight.lastResult)el(explore,"p","최근 탐험: "+flight.lastResult.passed+"/"+C.SKY_GOAL+" · "+(flight.lastResult.won?"성공":"실패"),"font-size:12px");
    button(explore,"비행 탐험 시작",()=>{
     if(!live()||gameActive||!root.SkyIslandFlight)return;
     ask("올해의 비행 기회를 사용하여 하늘섬을 탐험할까요?",()=>{
      if(!live()||gameActive||!ov.isConnected)return;
      const spec=E.startSkyFlight();if(!spec)return;
      if(!saveGame(false)){E.abandonSkyFlight();message.textContent="저장할 수 없어 탐험을 시작하지 못했습니다.";update();return;}
      startSkyGame(spec);
     },"탐험한다");
    },!C.canSkyFly(p)||!root.SkyIslandFlight);
    el(content,"p","건설로 주민을 정착시키고 하늘섬의 경제와 치안을 키울 수 있습니다. 주택을 지으면 매년 세금을 받습니다. 일반 영토와는 별개입니다.","font-size:13px");
   }
   el(content,"p","건물을 배치하고 6턴 계획을 확정하세요. 발전 단계에 따라 건설 영역과 신규 시설이 해금됩니다. 기존 건물은 보존됩니다.","font-size:13px");
   el(content,"p","발전 단계: "+(root.IslandDevelopment?.levelName(i,sky)||"작은 마을")+" · 방어력 "+C.defensePower(i)+" · 연간 세금 "+fmt(C.taxIncome(p,target)),"font-size:13px;font-weight:bold");
   const nation=sky?null:C.pirateNation(p);
   if(nation){
    el(content,"p","독립 해적 국가: "+nation.name,"font-size:14px;font-weight:bold");
    el(content,"p",p.flags.emperor?"이미 사황으로 인정받았습니다.":p.flags.pirateKingAchieved||p.flags.raftel?"이미 해적왕으로 인정받았습니다.":p.bounty>=C.EMPEROR_BOUNTY?"사황 등극 조건 충족 · 다음 연간 사건에서 인정":"세력형 사황 조건: 현상금 "+fmt(p.bounty||0)+" / "+fmt(C.EMPEROR_BOUNTY),"font-size:12px");
   }else if(!sky&&!C.royalLand(p)&&C.tier(i)===4){
    el(content,"p","해상 강국 달성 — 독립 해적 국가를 건설할 수 있습니다. 해적 신분과 현상금은 유지됩니다.","font-size:13px");
    button(content,"독립 해적 국가 건설 · "+fmt(C.NATION_COST),()=>apply(()=>E.foundPirateNation(),"이 섬에 독립 해적 국가를 건설할까요? "+fmt(C.NATION_COST)+"가 필요합니다."),!C.nationEligible(p));
   }
   if(!sky&&C.pending(p))el(content,"p","영토에 처리해야 할 소식이 있습니다. 인생 진행 중 해당 사건에서 대응할 수 있습니다.","font-size:12px");
   if(i.project){const x=C.PROJECTS[i.project.id];if(x)el(content,"p","기존 공사 중: "+x.name+" · "+Math.max(0,i.project.due-p.age)+"년 남음","font-weight:bold");}
   if(!sky&&C.royalLand(p))el(content,"p","왕국의 수도 섬은 원작 섬과 별개의 건국 영토입니다. 다른 섬에 머무는 중에도 왕실을 통해 관리할 수 있습니다.","font-size:12px");
   const D=root.IslandDevelopment,origin=target,age=p.age;
   if(D)D.mount(content,{island:i,name:origin,budget:Math.max(0,Number(p.money)||0),enabled:!!left&&C.canDevelop(p,origin),sky,commit:commands=>{
    if(!live()||gameActive||!E.developGrid(commands,origin,age))return false;
    normalize();render();saveGame(false);
    message.textContent="섬 발전 완료! 건물 배치와 투자 효과가 저장되었습니다.";
    update();return true;
   }});
   else el(content,"p","건설 지도를 불러오지 못했습니다. 페이지를 새로고침해 주세요.");
  }
  const known=Object.entries(s?.islands||{});
  if(known.length){
   const details=el(info,"details");el(details,"summary","내가 바꾼 섬 "+known.length+"곳");
   for(const [name,z] of known){
    el(details,"p",name+" — "+C.describe(p,name)+(z.project?" · 공사 중":"")+(z.lastFate?" · "+z.lastFate.by+"의 개입":"")+" · 시설 "+(Array.isArray(z.grid?.tiles)?z.grid.tiles.filter(Boolean).length:Object.keys(z.buildings||{}).length)+"개","font-size:12px");
   }
  }
  const hist=(s?.history||[]).slice(-8).reverse();
  if(hist.length){const d=el(info,"details");el(d,"summary","최근 행동 기록");for(const h of hist){el(d,"p",realAge(h.age)+"세 · "+h.title+" — "+h.body,"font-size:12px");}}
 }
 function startSkyGame(spec){
  gameActive=true;closeBtn.disabled=true;message.textContent="";content.replaceChildren();info.replaceChildren();
  heading.textContent="하늘섬 비행 탐험";
  let sprite=null;try{sprite=root.drawBattleSD?.(null,true)||null;}catch{}
  const finish=result=>{
   E.finishSkyFlight(spec.id,result);normalize();render();saveGame(false);
   gameActive=false;closeBtn.disabled=false;
   message.textContent=(result.won?"탐험 성공! 새로운 공중 항로가 섬의 발전에 반영되었습니다.":"탐험 종료 — "+(result.cause||"탐험 실패")+" · "+result.passed+"/"+C.SKY_GOAL+"개 통과");
   update();
  };
  if(!root.SkyIslandFlight?.mount(content,{seed:spec.seed,mastery:spec.mastery,sprite,onFinish:finish}))finish({won:false,passed:0,cause:"비행 화면을 불러오지 못했습니다."});
 }
 function startGame(spec){
  gameActive=true;closeBtn.disabled=true;tabs.style.display="none";message.textContent="";content.replaceChildren();info.replaceChildren();
  const g=C.game(spec),input={left:false,right:false,fire:false,brake:false,aim:null,arc:0};
  // 포가 적 쪽으로 스스로 도는 폭: 마우스는 배를 모는 손으로 함께 겨눠야 해서 조금 더, 키보드는 조금, 터치 버튼은 없음
  const ARC={mouse:.2,key:.12,touch:0};
  // 한글 입력 상태에서도 먹도록 글자(e.key)가 아니라 자판 위치(e.code)로 받는다.
  const keyMap={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",Space:"fire",ArrowDown:"brake",KeyS:"brake",ArrowUp:"none",KeyW:"none"};
  const pc=!!root.matchMedia?.("(any-hover: hover) and (any-pointer: fine)").matches;
  let ready=false,begun=false;const held={left:0,right:0};
  const go=()=>{if(!ready){ready=begun=true;last=null;}};
  const rest=()=>{ready=false;held.left=held.right=0;input.aim=null;for(const k of ["left","right","fire","brake"])input[k]=false;};
  const boxWidth=box.style.width;if(pc)box.style.width="min(860px,100%)";
  el(content,"p",pc?"마우스: 가리키는 쪽으로 배가 갑니다 · 왼쪽 버튼 포격 · 오른쪽 버튼 감속\n키보드: ← → 또는 A D 선회 · ↓ 또는 S 감속 · Space 포격\n포는 배 옆면에서 나갑니다. 조준선이 금색으로 굵어질 때 쏘면 맞습니다.":"좌·우 버튼으로 돌고, 배 옆면이 적을 향할 때 포격하세요.","font-size:13px;margin:4px 0;white-space:pre-line");
  const bar=el(content,"div",undefined,"display:flex;justify-content:space-between;gap:5px;font-size:12px;margin:6px 0");
  const playerLabel=el(bar,"span"),timeLabel=el(bar,"strong"),enemyLabel=el(bar,"span");
  const canvas=el(content,"canvas",undefined,"display:block;width:100%;max-height:"+(pc?"54vh":"48vh")+";object-fit:contain;background:#145071;border-radius:8px;touch-action:none");canvas.width=C.W;canvas.height=C.H;
  const ctx=canvas.getContext("2d");if(!ctx){E.abandonRaid();box.style.width=boxWidth;gameActive=false;closeBtn.disabled=false;tabs.style.display="none";saveGame(false);render();update();return;}
  const controls=el(content,"div",undefined,"display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:8px 0;touch-action:none");
  for(const [k,label] of pc?[["left","↶ 좌 (A)"],["brake","감속 (S)"],["fire","💣 포격 (Space)"],["right","↷ 우 (D)"]]:[["left","↶ 좌회전"],["brake","감속"],["fire","💣 포격"],["right","↷ 우회전"]]){
   const b=el(controls,"button",label,"min-height:48px;padding:6px;touch-action:none;user-select:none");b.className="btn secondary";
   b.onpointerdown=e=>{e.preventDefault();go();input.aim=null;input.arc=e.pointerType==="mouse"?ARC.key:ARC.touch;input[k]=true;try{b.setPointerCapture(e.pointerId);}catch{}};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{input[k]=false;};
  }
  const surrender=button(content,"후퇴하기",()=>{rest();ask("후퇴하면 약탈에 실패합니다. 후퇴할까요?",()=>finish(false),"후퇴한다");});
  function key(e,on){
   const k=keyMap[e.code||(e.key===" "?"Space":e.key)];if(!k||e.ctrlKey||e.metaKey||e.altKey)return;
   e.preventDefault();if(k==="none"||e.repeat)return;
   if(on){if(!ready){go();if(k==="fire")return;}input.arc=input.aim&&k==="fire"?ARC.mouse:ARC.key;if(k!=="fire")input.aim=null;}
   if(k==="left"||k==="right"){held[k]=on?.35:0;input[k]=held[k];}else input[k]=on;
  }
  // 마우스: 가리키는 쪽으로 나아가고, 누르는 동안 쏜다. 손가락 터치는 아래 버튼으로 조종한다.
  const point=e=>{const r=canvas.getBoundingClientRect(),z=Math.min(r.width/C.W,r.height/C.H)||1;return {x:(e.clientX-r.left-(r.width-C.W*z)/2)/z,y:(e.clientY-r.top-(r.height-C.H*z)/2)/z};};
  canvas.onpointermove=e=>{if(e.pointerType!=="mouse")return;if(ready&&!input.left&&!input.right){input.aim=point(e);input.arc=ARC.mouse;}
   if(e.buttons!==undefined){input.fire=input.fire&&!!(e.buttons&1);if(e.buttons&2)input.brake=ready;}};
  canvas.onpointerdown=e=>{e.preventDefault();if(!ready){go();if(e.pointerType==="mouse"){input.aim=point(e);input.arc=ARC.mouse;}return;}
   if(e.pointerType!=="mouse")return;try{canvas.setPointerCapture(e.pointerId);}catch{}input.aim=point(e);if(e.button===2)input.brake=true;else input.fire=true;};
  canvas.onpointerup=canvas.onpointercancel=e=>{if(e.pointerType==="mouse"){input.fire=input.brake=false;}};
  canvas.onpointerleave=e=>{if(e.pointerType==="mouse")input.aim=null;};
  canvas.oncontextmenu=e=>e.preventDefault();
  const down=e=>key(e,true),up=e=>key(e,false),blur=rest;
  root.addEventListener("keydown",down);root.addEventListener("keyup",up);root.addEventListener("blur",blur);
  if(!pc)el(content,"p","포는 배 옆면에서 나갑니다. 조준선이 금색으로 굵어질 때 쏘면 맞습니다.","font-size:12px");
  let raf=0,last=null,ended=false;
  function finish(won){
   if(ended)return;ended=true;cancelAnimationFrame(raf);
   root.removeEventListener("keydown",down);root.removeEventListener("keyup",up);root.removeEventListener("blur",blur);
   E.finishRaid(spec.id,{won,damage:g.damage});normalize();render();saveGame(false);
   box.style.width=boxWidth;gameActive=false;closeBtn.disabled=false;tabs.style.display="none";
   message.textContent=won?"약탈 성공! 전리품과 섬의 피해가 기록되었습니다.":"약탈 실패. 전리품 없이 물러났습니다.";
   update();
  }
  function ship(o,enemy){
   ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.a+Math.PI/2);
   ctx.fillStyle="#abdeec44";ctx.beginPath();ctx.ellipse(0,9,17,26,0,0,7);ctx.fill();
   ctx.fillStyle=enemy?"#6c3d30":"#98633b";ctx.strokeStyle="#e8b978";ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(0,-22);ctx.quadraticCurveTo(19,-6,12,18);ctx.lineTo(-12,18);ctx.quadraticCurveTo(-19,-6,0,-22);ctx.fill();ctx.stroke();
   ctx.fillStyle=enemy?"#d77c70":"#f8e5bf";ctx.fillRect(-10,-7,20,13);ctx.fillRect(-8,8,16,6);
   ctx.fillStyle="#292b30";for(const x of [-17,12])for(const y of [-7,8])ctx.fillRect(x,y,5,4);
   ctx.restore();
   ctx.fillStyle="#1119";ctx.fillRect(o.x-18,o.y-31,36,4);ctx.fillStyle=enemy?"#ff766c":"#5fdf9a";ctx.fillRect(o.x-18,o.y-31,36*o.hp/o.max,4);
  }
  function draw(){
   ctx.fillStyle="#184d70";ctx.fillRect(0,0,C.W,C.H);ctx.strokeStyle="#9ae0ee26";ctx.lineWidth=2;
   for(let y=20;y<C.H;y+=36)for(let x=0;x<C.W;x+=49){ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+10,y-5,x+20,y);ctx.stroke();}
   const hit=C.broadside(g,input.arc),loaded=g.cool<=0;
   for(const side of [1,-1]){
    const a=C.gun(g,side,input.arc),on=side===hit,len=on?250:120;ctx.strokeStyle=on?(loaded?"#ffd84d":"#ffd84d77"):"#b9e4ec66";ctx.lineWidth=on&&loaded?4:2;ctx.setLineDash(on&&loaded?[]:[5,9]);
    ctx.beginPath();ctx.moveTo(g.player.x,g.player.y);ctx.lineTo(g.player.x+Math.cos(a)*len,g.player.y+Math.sin(a)*len);ctx.stroke();
   }
   ctx.setLineDash([]);
   if(input.aim){ctx.strokeStyle="#fffc";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(input.aim.x,input.aim.y,6,0,7);ctx.stroke();}
   for(const q of g.shots){ctx.fillStyle=q.owner==="p"?"#ffe097":"#ff8773";ctx.beginPath();ctx.arc(q.x,q.y,4,0,7);ctx.fill();}
   ship(g.enemy,true);ship(g.player,false);
   playerLabel.textContent="내 선체 "+Math.ceil(g.player.hp)+"/"+g.player.max;enemyLabel.textContent="적 선체 "+Math.ceil(g.enemy.hp)+"/"+g.enemy.max;
   timeLabel.textContent=Math.max(0,Math.ceil(C.TIME-g.t))+"초";
   if(!ready){
    ctx.fillStyle="#0009";ctx.fillRect(0,C.H/2-34,C.W,68);ctx.fillStyle="#fff";ctx.textAlign="center";
    ctx.font="bold 20px sans-serif";ctx.fillText(begun?"잠시 멈춤":"준비",C.W/2,C.H/2-6);
    ctx.font="15px sans-serif";ctx.fillText((pc?"화면을 클릭하거나 Space를 누르면 ":"화면이나 버튼을 누르면 ")+(begun?"계속합니다":"시작합니다"),C.W/2,C.H/2+19);
   }
  }
  function tick(ts){
   if(ended)return;if(last===null)last=ts;const dt=Math.min(.05,(ts-last)/1000);last=ts;
   // 자판은 누른 순간 살짝, 계속 누르면 끝까지 돈다. 짧게 눌러 각도를 맞추기 쉽다.
   for(const k of ["left","right"])if(held[k]){held[k]=Math.min(1,held[k]+dt*3);input[k]=held[k];}
   if(ready&&!document.hidden)C.step(g,input,dt);draw();
   if(g.status!=="play"){finish(g.status==="won");return;}raf=requestAnimationFrame(tick);
  }
  draw();raf=requestAnimationFrame(tick);
 }

 update();return true;
}
function entries(P){
 if(!C.allowed(P))return [];
 const list=[],left=C.left(P);
 if(left&&C.canRaid(P))list.push({id:"raid",label:"근해 약탈하기"});
 if(left&&P===p&&C.fateOptions(P,standing(),api.canonicalBlocked()).length)list.push({id:"fate",label:"섬의 운명 바꾸기"});
 if(C.ownsIsland(P)&&!C.policy(P))list.push({id:"governance",label:"점령한 섬의 통치 방침 선택"});
 if(C.canDevelop(P))list.push({id:"develop",label:(C.royalLand(P)?"왕국 관리":"영토 관리")+(left?" · 직접 발전시키기":" · 건설 지도 보기")});
 if(C.canSkyManage(P))list.push({id:"sky",label:"나만의 하늘섬 관리 · 발전 / 비행 탐험"});
 return list;
}
function skyScene(){
 if(!C.canFoundSky(p))return null;
 const owner=p,age=p.age,valid=()=>p===owner&&p.age===age&&C.canFoundSky(p);
 return {key:"island_opportunity_sky_found",essential:true,major:true,minAge:16,callbackValid:valid,
  title:"나만의 하늘섬 만들기",body:"둥실둥실 열매를 각성한 뒤, 당신은 사람이 살지 않는 거대한 암반을 통째로 공중에 띄울 수 있게 되었습니다. 그 위에 주택과 밭을 세우고, 누구의 영토도 아닌 나만의 하늘섬을 만들어 볼 수 있습니다.",
  fruitAvatar:"둥실둥실 열매",
  choices:[{title:"무인 암반을 띄워 하늘섬을 만든다",desc:"하늘섬 관리 · 기존 섬 발전 시스템과 비행 탐험 해금",run:()=>{if(valid())E.foundSky();},after:()=>{if(p===owner&&C.canSkyManage(p)&&open("sky",()=>finishScene()))return;finishScene();}},
   {title:"아직은 나중에",desc:"3년 뒤 다시 기회가 생긴다",run:()=>{if(valid())E.postponeSky();}}]};
}
function governanceScene(){
 if(!C.allowed(p)||!C.ownsIsland(p)||C.policy(p))return null;
 const name=p.territory,valid=()=>C.allowed(p)&&C.ownsIsland(p,name)&&!C.policy(p,name);
 return {key:"island_governance",islandPlace:name,essential:true,major:true,minAge:16,callbackValid:valid,
  title:"섬 점령 후 — "+name+"의 통치 방침",body:"당신의 깃발 아래 놓인 섬을 앞으로 어떻게 다스릴지 결정해야 합니다.",
  choices:[{title:"세금만 걷기",desc:"매년 세금 징수. 건설 관리 없음 · 주민 평가 감소",run:()=>{if(valid())E.choosePolicy("tax",name);}},
   {title:"직접 발전시키기",desc:"건설 지도 해금 · 경제와 시설에 따른 장기 세수 증가",run:()=>{if(valid())E.choosePolicy("develop",name);},after:()=>{if(C.canDevelop(p)&&open("develop",()=>finishScene()))return;finishScene();}}]};
}
function territoryScene(){
 const e=C.pending(p);if(!e||!C.allowed(p))return null;
 const names={raid:["영토의 위기 — 해상 습격",e.attacker+"의 함대가 섬을 위협합니다. 방어 방식과 시설에 따라 결과가 달라집니다."],revolt:["영토의 위기 — 주민들의 반란","낮은 주민 평가로 통치에 반대하는 움직임이 일어났습니다."],trade:["영토에 찾아온 무역선","상인들이 새로운 교역로를 제안했습니다."],recruit:["술집에 모인 지원자들","당신의 영토에서 바다로 나가고 싶은 청년들이 찾아왔습니다."],migrate:["번영하는 영토","새로운 이주민들이 정착을 희망합니다."],festival:["주민들의 감사","주민들이 섬의 생활이 나아진 것을 기념하고자 합니다."]};
 const info=names[e.kind];if(!info)return null;
 const valid=()=>C.allowed(p)&&C.pending(p)===e;
 const choices=C.eventOptions(p,e).filter(o=>!o.cost||p.money>=o.cost).map(o=>({title:o.title,desc:o.desc||"",run:()=>{if(valid())E.resolveTerritoryEvent(o.id);}}));
 return {key:"island_opportunity_territory",islandPlace:e.place,essential:true,major:e.kind==="raid"||e.kind==="revolt",minAge:16,callbackValid:valid,title:info[0]+" — "+e.place,body:(p.place?.name!==e.place?"당신의 영토 "+e.place+"에서 전보가 도착했습니다. ":"")+info[1],choices};
}
function nationScene(){
 if(!C.nationEligible(p))return null;
 const place=p.territory,valid=()=>C.nationEligible(p)&&p.territory===place;
 return {key:"island_opportunity_nation",islandPlace:place,essential:true,major:true,minAge:18,callbackValid:valid,
  title:"독립 해적 국가 건설",body:place+"은(는) 해상 강국으로 성장했습니다. 주민과 해적단의 힘으로 독립 국가를 세울 때입니다.",
  choices:[{title:"독립 해적 국가를 세운다",desc:fmt(C.NATION_COST)+" · 해적 신분과 현상금 유지",req:{money:C.NATION_COST},run:()=>{if(valid())E.foundPirateNation();}},{title:"나중에 세운다",desc:"영토 관리 화면에서도 건국 가능",run:()=>{}}]};
}
function emperorScene(){
 if(!C.emperorEligible(p))return null;
 const nation=C.pirateNation(p),valid=()=>C.emperorEligible(p)&&C.pirateNation(p)?.place===nation.place;
 return {key:"island_opportunity_emperor",islandPlace:nation.place,essential:true,major:true,minAge:18,callbackValid:valid,
  title:"세계의 소식 — 새로운 바다의 황제",body:"당신이 세운 "+nation.name+"은(는) 수많은 상선과 해적이 오가는 강대한 세력이 되었습니다. 30억 베리 이상의 현상금과 그 영향력을 세계는 더 이상 무시할 수 없습니다.\n\n세계경제신문 1면 — 새로운 바다의 황제 탄생!",
  choices:[{title:"새로운 사황으로 인정받는다",desc:"사황 칭호 획득 · 기존 사황 격파 불필요",run:()=>{if(valid())E.recognizeEmperor();}}]};
}
function offer(kind){
 if(kind==="sky_found")return skyScene();
 if(kind==="territory")return territoryScene();
 if(kind==="nation")return nationScene();
 if(kind==="emperor")return emperorScene();
 if(!kind){const mandatory=governanceScene();if(mandatory)return mandatory;const sky=skyScene();if(sky)return sky;const emperor=emperorScene();if(emperor)return emperor;const news=territoryScene();if(news)return news;const founding=nationScene();if(founding)return founding;}
 if(!C.allowed(p)||!C.left(p)||(!kind&&Math.random()>=.32))return null;
 const list=entries(p).filter(x=>x.id!=="governance"&&x.id!=="sky");if(!list.length)return null;
 const item=kind?list.find(x=>x.id===kind):list[Math.floor(Math.random()*list.length)];if(!item)return null;
 const origin=item.id==="develop"?C.developmentPlace(p):p.place.name,age=p.age;
 const details={raid:["수평선 너머의 상선","근해를 지나는 상선과 수비선이 보입니다. 배를 직접 조종해 약탈할 기회입니다.","배를 몰아 약탈에 나선다"],fate:["섬의 새로운 질서","현지 세력과 주민들의 갈등이 커지고 있습니다. 당신의 힘으로 섬의 운명을 바꿀 기회입니다.","섬의 운명에 개입한다"],develop:[C.royalLand(p)?"왕국 주민들의 개발 요청":"영토 주민들의 개발 요청","주민들이 더 나은 생활을 위해 주택과 기반 시설을 마련해 달라고 요청합니다.","섬의 건설 계획을 세운다"]}[item.id];
 const valid=()=>p.age===age&&(item.id==="develop"?C.developmentPlace(p):p.place.name)===origin&&!!C.left(p)&&entries(p).some(x=>x.id===item.id);
 return {key:"island_opportunity_"+item.id,islandPlace:origin,minAge:16,minCooldown:4,cooldown:4,callbackValid:valid,title:details[0],body:details[1],choices:[
  {title:details[2],desc:"전용 화면에서 직접 진행",run:()=>{},after:()=>{if(!valid()||!open(item.id,()=>finishScene()))finishScene();}},
  {title:"이번에는 지나친다",desc:"올해 행동 기회를 사용하지 않는다",run:()=>{}}]};
}
root.IslandActions={open,refresh,isOpen,entries,governanceScene,skyScene,offer,restore:key=>key==="island_governance"?governanceScene():offer(key.slice("island_opportunity_".length)),canonicalBlocked:api.canonicalBlocked,beginOccupation:name=>E.beginOccupation(name),ownsIsland:C.ownsIsland,policy:C.policy,annual:()=>E.annual(),describe:(P,name)=>C.describe(P,name),skyLand:C.skyLand,skySummary:P=>C.skyLand(P)?C.describe(P,C.skyLand(P)):"",royalLand:C.royalLand,royalSummary:P=>C.royalLand(P)?C.describe(P,C.royalLand(P)):"",incomeFactor:P=>C.incomeFactor(P),frozen:(P,name)=>C.frozen(P,name),resolveInterrupted:()=>{let interrupted=false;if(p.flags?.islandActions?.raid){E.abandonRaid();interrupted=true;}if(C.skyFlight(p).pending){E.abandonSkyFlight();interrupted=true;}return interrupted;}};
})(window);
