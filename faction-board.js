/* Management UI and adapter to the existing life simulation. */
(function(root){
"use strict";
const C=root.FactionBoardCore;
if(!C)return;
function targets(){
 const out=new Map(),add=(name,kind,power)=>{
  if(!name)return;const id=kind+":"+name,old=out.get(id);
  if(!old||old.power<power)out.set(id,{id,name,kind,power});
 };
 for(const n of NPC_CREWS)add(n,"pirate",45);
 for(const x of CANON_FOES){
  if(x.k!=="pirate"||!canonFoeActive(x))continue;
  add(x.g,"pirate",[0,42,65,95,130][x.t]||65);
 }
 if(seenCanon("shanks_foosha"))add("빨간 머리 해적단","pirate",145);
 if(seenCanon("luffy_departure"))add("밀짚모자 해적단","pirate",seenCanon("wano")?145:seenCanon("return")?105:65);
 if(seenCanon("wano"))add("크로스 길드","pirate",135);
 if(!worldFreed()){
  add("세계정부","government",150);add("해군 본부","navy",145);add("혁명군","revolution",125);
 }
 // Keep legacy named alliances available only if they are ordinary crews, not vanished canon groups.
 return [...out.values()].sort((a,b)=>a.kind.localeCompare(b.kind)||a.name.localeCompare(b.name,"ko"));
}
const api={
 player:()=>p,targets,merit:()=>standing(),sword:()=>skv("검술"),
 nationOK:()=>!scenesPending()&&nationFoundEligible(),
 foundNation:()=>{
  if(scenesPending()||!nationFoundEligible())return false;
  const x=nationSagaScene();if(x?.key!=="nation_found")return false;
  x.choices[0].run();return p.job==="왕"&&!!p.flags.nation;
 },
 log:s=>log(s),news:s=>addNews(s),achieve:s=>achieve(s),gain:n=>gainStanding(n),shift:(k,n)=>shiftWorld(k,n),
 control:(name,faction)=>setControl(name,faction),removeMod:id=>removeMod(id),swordGrowth:()=>sk("검술",2)
};
const engine=C.create(api);
const el=(parent,tag,t,css)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(css)e.style.cssText=css;parent.appendChild(e);return e;};
const fmt=n=>Math.round(n).toLocaleString()+" 베리";
let tab="diplomacy",selected=null;
function isOpen(){return !!document.getElementById("factionBoardOverlay");}
function live(){
 return C.eligible(p)&&!finished&&!lifeResumeUnresolved&&!root.FutureTimeRoute?.active(p)&&
  !root.CipherPol?.spyActive?.()&&!(typeof TAC!=="undefined"&&TAC.active)&&
  !document.getElementById("shopOverlay")&&!document.getElementById("companionManagementOverlay")&&!document.getElementById("sandboxActionsOverlay");
}
function refresh(){
 const b=document.getElementById("factionBoardBtn");if(!b)return;
 b.hidden=!C.eligible(p)||finished||!!root.FutureTimeRoute?.active(p);
 b.style.display=b.hidden?"none":"";
 b.disabled=!live();
}
function open(){
 if(!live())return;
 const before=p.flags?.factionBoard?.organization;
 engine.syncNation(p);
 if(!before&&p.flags?.factionBoard?.organization)saveGame(false);
 document.getElementById("factionBoardOverlay")?.remove();
 const ov=document.createElement("div");ov.id="factionBoardOverlay";
 ov.style.cssText="position:fixed;inset:0;z-index:10001;background:#000b;display:flex;align-items:center;justify-content:center;padding:12px";
 const box=el(ov,"section",undefined,"width:min(580px,100%);max-height:88vh;overflow-y:auto;padding:16px;border-radius:12px;background:var(--panel,#222732)");
 box.className="panel";document.body.appendChild(ov);
 const close=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)close();};
 const head=el(box,"div",undefined,"display:flex;justify-content:space-between;align-items:center;gap:10px");
 el(head,"h2","세력 · 조직 관리");const closeBtn=el(head,"button","닫기");closeBtn.className="btn secondary";closeBtn.onclick=close;
 const tabs=el(box,"div",undefined,"display:flex;gap:6px;margin:8px 0");
 const content=el(box,"div"),message=el(box,"p","","font-size:12px;min-height:16px");
 const update=()=>{
  for(const b of tabs.children)b.style.opacity=b.dataset.tab===tab?"1":".65";
  content.replaceChildren();
  if(tab==="diplomacy")diplomacyUI();
  else if(tab==="org")organizationUI();
  else historyUI();
 };
 function perform(fn,confirmText){
  if(!live())return;
  if(confirmText){
   const yes=()=>perform(fn);
   if(root.GameDialog)root.GameDialog.ask(confirmText,yes);else if(root.confirm(confirmText))yes();
   return;
  }
  if(fn()){
   normalize();render();saveGame(false);
   message.textContent="명령을 실행했습니다.";
  }else message.textContent="실행하지 못했습니다. 자금·직급·행동 횟수·세력 상태를 확인하세요.";
  update();
 }
 function button(parent,label,fn,disabled=false,confirmText){
  const b=el(parent,"button",label,"width:100%;display:block;text-align:left;margin:5px 0");b.className="choice";b.disabled=!!disabled;b.onclick=()=>perform(fn,confirmText);return b;
 }
 function panel(parent){return el(parent,"div",undefined,"border:1px solid #8886;border-radius:9px;padding:10px;margin:9px 0");}
 function meter(parent,label,value,min=0,max=100){
  el(parent,"div",label+" "+Math.round(value)+(min===0?"%":""),"font-size:13px;margin:6px 0 3px");
  const rail=el(parent,"div",undefined,"height:7px;border-radius:5px;overflow:hidden;background:#8884");
  el(rail,"div",undefined,"height:100%;border-radius:5px;background:var(--green,#4dba90);width:"+Math.max(0,Math.min(100,(value-min)/(max-min)*100))+"%");
 }
 function diplomacyUI(){
  const a=C.owner(p),l=C.ledger(p),left=C.left(p);
  if(!a){
   el(content,"p","독립 해적단 선장, 해군 대령 이상, 혁명군 군단장 이상, 오로성, 왕 또는 독자 조직의 대표가 되면 외교 명령을 내릴 수 있습니다.","font-size:13px");
   return;
  }
  el(content,"strong",a.name);el(content,"p","올해 외교 명령 "+left+"/2 · 전력 "+Math.round(C.strength(p,a))+" · 동시에 전쟁 1개","font-size:13px");
  const list=engine.catalog();
  if(!list.length){el(content,"p","현재 접촉 가능한 세력이 없습니다.");return;}
  const select=el(content,"select",undefined,"width:100%;padding:8px;margin:5px 0");
  const ordered=list.slice().sort((x,y)=>{
   const X=C.relation(p,x),Y=C.relation(p,y);
   return Number(l?.wars?.[y.id]?.state==="war")-Number(l?.wars?.[x.id]?.state==="war")||Number(Y.pact==="alliance")-Number(X.pact==="alliance")||x.name.localeCompare(y.name,"ko");
  });
  if(!ordered.some(t=>t.id===selected))selected=ordered[0].id;
  for(const t of ordered){const r=C.relation(p,t),opt=el(select,"option",t.name+" · "+C.status(r,l?.wars?.[t.id],p.age)+" ("+r.score+")");opt.value=t.id;opt.selected=t.id===selected;}
  select.onchange=()=>{selected=select.value;update();};
  const t=ordered.find(x=>x.id===selected),r=C.relation(p,t),w=l?.wars?.[t.id],war=w?.state==="war";
  const g=panel(content);el(g,"strong",t.name+" · "+C.status(r,w,p.age));
  meter(g,"관계",r.score);el(g,"p","상대 전력 "+t.power+(r.truceUntil>p.age?" · 휴전 "+(r.truceUntil-p.age)+"년 남음":""),"font-size:12px");
  const locked=left<=0||r.lastAge===p.age;
  if(war){
   meter(g,"전황 (−100~+100)",w.score,-100,100);
   el(g,"p","전쟁 "+w.rounds+"년 경과 · 연간 작전비 "+fmt(w.strategy==="offense"?450000:w.strategy==="defense"?180000:300000),"font-size:12px");
   const labels={offense:"공세 — 전황 크게 변동",balanced:"균형 — 보통 비용과 피해",defense:"수비 — 손실과 비용 감소"};
   const mode=el(g,"select",undefined,"width:100%;padding:8px");
   for(const k of Object.keys(labels)){const e=el(mode,"option",labels[k]);e.value=k;e.selected=k===w.strategy;}
   mode.onchange=()=>perform(()=>engine.strategy(t.id,mode.value));
   const cost=w.score<0?Math.round(300000+Math.abs(w.score)*7000):0;
   button(g,"휴전 협상 · "+fmt(cost),()=>engine.diplomacy(t.id,"peace"),locked||p.money<cost,"휴전 협정을 체결할까요?");
  }else{
   button(g,"친선 사절 파견 · 20만 베리 · 관계 +15",()=>engine.diplomacy(t.id,"gift"),locked||r.score>=100||p.money<200000);
   if(r.pact==="alliance")button(g,"동맹 파기 · 관계 하락",()=>engine.diplomacy(t.id,"break"),locked,"동맹을 파기할까요?");
   else button(g,"동맹 체결 · 30만 베리 · 관계 70 이상",()=>engine.diplomacy(t.id,"pact"),locked||r.score<70||!C.canPact(a,t)||p.money<300000||Object.values(l?.relations||{}).filter(x=>x.pact==="alliance").length>=3);
   button(g,"전쟁 선포 · 50만 베리",()=>engine.diplomacy(t.id,"war"),locked||!a.war||!!r.pact||r.truceUntil>p.age||C.activeWars(l).length>=1||p.money<500000,"전쟁을 선포할까요? 해마다 작전비가 들고 패배하면 영토를 잃을 수 있습니다.");
   if(w)el(g,"p","이전 전쟁: "+({victory:"승리",defeat:"패배",peace:"휴전",withdrawn:"중단"}[w.state]||w.state),"font-size:12px");
  }
  const summary=panel(content);
  el(summary,"strong","외교 현황");
  for(const z of ordered){
   const q=C.relation(p,z),v=l?.wars?.[z.id];
   if(q.pact||v?.state==="war"||q.truceUntil>p.age||q.score!==50&&l?.relations?.[z.id]){
    const b=el(summary,"button",z.name+" · "+C.status(q,v,p.age)+" · "+q.score,"display:block;width:100%;text-align:left;margin:4px 0");
    b.className="btn secondary";b.onclick=()=>{selected=z.id;update();};
   }
  }
  el(summary,"p","동맹은 전쟁에 지원군을 보내며 관계가 낮아지면 이탈할 수 있습니다. 전황과 결과는 세계경제신문에 보도됩니다.","font-size:12px;opacity:.8");
 }
 function organizationUI(){
  const o=p.flags?.factionBoard?.organization,left=C.organizationLeft(p);
  if(!o){
   el(content,"p","자신의 직업을 유지하면서 조직을 창설합니다. 독립 국가만 기존 건국 루트를 통해 왕으로 전직합니다. 조직은 한 개만 보유할 수 있습니다.","font-size:13px");
   for(const [type,t] of Object.entries(C.TYPES)){
    const g=panel(content);el(g,"strong",t.label);
    el(g,"p",t.project+" · "+fmt(t.price)+(type==="nation"?" · 기존 건국 조건":(" · 평판 "+t.merit+(type==="dojo"?" · 전투력 45 및 검술 20":t.war?" · 전투력 35":""))),"font-size:12px");
    const allowed=C.canFound(p,type,standing(),api.nationOK(),skv("검술"));
    button(g,allowed?"창설하기":"창설 조건 미충족",()=>engine.founder(type),!allowed,"창설 비용 "+fmt(t.price)+"을 지출할까요?");
   }
   return;
  }
  const t=C.TYPES[o.type],active=C.compatible(p,o);
  el(content,"strong",o.name+" · "+t.label);
  el(content,"p","본거지 "+o.place+" · 조직원 "+o.members+"/"+C.orgCap(o)+"명 · 조직 단계 "+o.level+"/4 · 올해 운영 명령 "+left+"/2","font-size:13px");
  meter(content,"조직원 사기",o.morale);meter(content,"훈련도",o.training);
  el(content,"p",active?"예상 연간 순수입 "+fmt(C.projected(p)):"현재 직업과 조직이 맞지 않아 운영이 중단되었습니다.","font-size:13px");
  if(o.project)el(content,"p","진행 중: "+t.project+" · 다음 해 결과 정산","font-size:13px");
  const locked=!active||left<=0;
  button(content,"조직원 모집 · 30만 베리 · 5명",()=>engine.orgAction("recruit"),locked||o.members>=C.orgCap(o)||p.money<300000);
  button(content,"조직 훈련 · 20만 베리 · 훈련도 +12",()=>engine.orgAction("train"),locked||o.training>=100||p.money<200000);
  button(content,"거점 확장 · "+fmt(1000000*o.level),()=>engine.orgAction("upgrade"),locked||o.level>=4||p.money<1000000*o.level);
  button(content,"조직원 복지 지원 · 20만 베리",()=>engine.orgAction("welfare"),locked||o.morale>=100||p.money<200000);
  button(content,t.project+" · "+fmt(t.fee),()=>engine.orgAction("project"),locked||!!o.project||p.money<t.fee);
  el(content,"p","완료한 조직 사업 "+o.completed+"회. 은퇴 후에도 직업과 호환되는 조직을 운영할 수 있습니다.","font-size:12px");
  if(o.type!=="nation")button(content,"조직 해산",()=>engine.orgAction("dissolve"),left<=0,"조직을 해산하면 소속 인원과 조직 자산을 잃습니다. 진행 중인 전쟁은 먼저 끝내야 합니다.");
 }
 function historyUI(){
  const history=p.flags?.factionBoard?.history||[];
  if(!history.length){el(content,"p","아직 외교 및 조직의 기록이 없습니다.");return;}
  for(const h of history.slice().reverse()){
   const g=panel(content);el(g,"strong",realAge(h.age)+"세 · "+h.title);el(g,"p",h.body,"font-size:13px");
  }
 }
 for(const [id,label] of [["diplomacy","외교·전쟁"],["org","나의 조직"],["history","세계의 기록"]]){
  const b=el(tabs,"button",label,"flex:1");b.className="btn secondary";b.dataset.tab=id;b.onclick=()=>{tab=id;message.textContent="";update();};
 }
 update();
}
root.FactionBoard={isOpen,refresh,open,annual:()=>engine.annual(),projected:P=>C.projected(P),support:(P,foe)=>C.support(P,foe)};
})(window);
