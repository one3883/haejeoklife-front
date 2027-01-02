/* Tactical support UI. No autonomous attacks or calibration changes. */
(()=>{
"use strict";
const oldRender=tacRender,oldClick=tacClick,oldFinish=tacFinishUI;
const css=document.createElement("style");css.textContent=`
#tacSupport{grid-column:1/-1;border:1px solid var(--line);border-radius:10px;padding:8px;margin-top:8px}
#tacSupport summary{cursor:pointer;min-height:32px;font-weight:bold}
.ts-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid var(--line)}
.ts-row canvas{width:40px;height:48px;image-rendering:pixelated;flex:none}
.ts-row span{flex:1;min-width:0;overflow-wrap:anywhere;font-size:12px}
.ts-row button,.ts-row select{min-height:44px;max-width:48%;font:inherit}
#tacActs .ts-back{grid-column:1/-1;min-height:44px}
`;document.head.append(css);
const ready=n=>n&&n.alive&&n.age>=16&&!n.dispatched&&!n.mission&&!n.severeInjury&&!(n.dispatchUntil>=p.age)&&!(n.injuredUntil>=p.age)&&!(n.health!=null&&n.health<30)&&!p.flags?.impelDown;
const eligible=n=>n?.canonCrewFixed?!!window.CompanionDream?.supportReady(p)&&!n.storyAway:ready(n)&&n.role==="동료"&&n.aff===myAff()&&(!window.isCompanionNow||window.isCompanionNow(n));
const spouseMoves={
 hancock:["슬레이브 애로우","hit","hearts"],
 zoro:["삼도류 참격","hit","triple"],
 law:["ROOM — 참격","hit","room"],
 ace:["불주먹","hit","fire"],
 nami:["썬더 볼트 템포","hit","thunder"],
 crocodile:["사블레스","hit","sand"]
};
const spouseId=n=>{const id=n?.dialogueProfile||window.CanonSD?.npcId(n);return Object.hasOwn(spouseMoves,id)?id:null;};
function spouseSupport(n){
 const id=spouseId(n);
 if(!id||!ready(n)||n.role!=="배우자"||n.id!==p.spouseId||p.flags?.pendingDeath||p.flags?.[id+"Dead"]||/노예|수감/.test(p.job||""))return false;
 if(id==="ace"&&window.AceRoute?.alive?.()===false||id==="nami"&&window.NamiRoute?.alive?.()===false||id==="crocodile"&&window.CrocodileRoute?.alive?.()===false)return false;
 if(Object.hasOwn(n,"mapFollow")&&window.WorldMap?.present)return window.WorldMap.present(n);
 // Older saves without map metadata use the existing canonical relationship presence check.
 return !!window.NpcDialogue?.familyPresent(id);
}
window.canBattleSupport=n=>eligible(n)||spouseSupport(n);
const zoroAlly=(st,n)=>st?.allyCanon==="zoro"&&n?.alive&&window.ZoroRoute?.npc()===n&&window.ZoroRoute.present({p,n});
// A combatant cannot simultaneously be the player's supporter, including canonical aliases.
const isOpponent=(n,st)=>{
 if(!n||!st?.foe)return false;
 if(String(n.name||"").trim()===String(st.foe).trim())return true;
 const foeId=window.CanonSD?.resolve(st.foe);
 return !!foeId&&window.CanonSD?.npcId(n)===foeId;
};
const allowed=(n,st)=>!st?.sparring&&!isOpponent(n,st)&&(eligible(n)||spouseSupport(n)||zoroAlly(st,n));
const list=st=> {const actual=(p.npcs||[]).filter(n=>allowed(n,st));const seen=new Set(actual.map(n=>n.canonId||n.dialogueProfile||window.CanonSD?.npcId(n)));return [...actual,...(window.CompanionDream?.roster(p)||[]).filter(n=>!seen.has(n.canonId)&&allowed(n,st))];};
const power=n=>Math.max(0,Math.min(100,Number(n.power)||0));
function options(n,st){
 if(n.canonCrewFixed){const moves={luffy:["고무고무 피스톨","hit"],zoro:["삼도류 참격","hit","triple"],nami:["썬더 볼트 템포","hit","thunder"],usopp:["엄호 사격","break"],sanji:["연계 발차기","hit"],chopper:["응급 처치","heal"],robin:["꽃꽃 열매 — 포박","break"],franky:["프랑키의 엄호","guard"],brook:["혼의 검격","hit"],jinbe:["어인공수도","hit"]};return [moves[n.canonId]||["엄호 공격","hit"]];}
 if(spouseSupport(n))return [spouseMoves[spouseId(n)]];
 if(zoroAlly(st,n))return [["삼도류 참격","hit","triple"]];
 const j=[n.job,n.title,n.rank,...(Array.isArray(n.abilities)?n.abilities:[])].join(" ");
 const out=[];
 if(/의사|의술/.test(j))out.push(["응급 처치","heal"]);
 if(/저격|사격/.test(j))out.push(["엄호 사격","break"]);
 if(/항해/.test(j))out.push(["위험 경고","guard"]);
 if(/요리/.test(j))out.push(["보급 식사","recover"]);
 if(/검사|검술|격투|무투/.test(j))out.push([/검사|검술/.test(j)?"지원 검격":"연계 타격","hit"]);
 const fr=window.NpcFruits?.of(n);if(fr?.type){const name=fr.move,t=fr.type;out.push([name,({heal:"heal",guard:"guard",evade:"guard",stun:"break",buff:"recover",drain:"hit"})[t]||"hit"]);}
 if((Array.isArray(n.haki)&&n.haki.length)||/패기/.test(j))out.push(["패기 엄호","guard"]);
 if(!out.length)out.push(["엄호 공격","hit"]);return out;
}
function init(st){if(st.support)return;st.support={ids:[],used:{},last:0,total:0,logs:[],open:false};}
function use(st,n,opt){
 const q=st.support;if(st!==tacCur||st.busy||st.over||st.acted||!allowed(n,st)||!q.ids.includes(n.id)||q.used[n.id]||q.last===st.turn||q.total>=2)return;
 const [name,t,visual]=opt,v=power(n),scale=.5+v/200;let msg="";
 if(t==="heal"){const d=Math.min(st.pmax-st.php,Math.round(st.pmax*.12*scale));if(!d)return;st.php+=d;msg="체력 "+d+" 회복";}
 else if(t==="recover"){const keys=Object.keys(st.cd).filter(k=>st.cd[k]>0);if(!keys.length)return;keys.sort((a,b)=>st.cd[b]-st.cd[a]);const k=keys[0],d=Math.min(st.cd[k],v>=70?2:1);st.cd[k]-=d;msg="기술 재사용 대기 "+d+"턴 감소";}
 else if(t==="break"){const d=Math.min(st.eblock,Math.round(st.A0*.45*scale));st.eblock-=d;st.eWeak=Math.max(st.eWeak,.12*scale);msg="방어 "+d+" 감소 · 이번 적 공격 약화";}
 else if(t==="guard"){st.eWeak=Math.max(st.eWeak,.2*scale);msg="이번 적 공격 약화";}
 else {const d=tacDamageFoe(st,Math.min(Math.max(0,st.ehp-1),Math.round(st.A0*.4*scale*tacFoeTakeMult(st,{pierce:false,slash:/검격|삼도류|참격/.test(name)}))),false);msg=d+" 피해";}
 q.used[n.id]=true;q.last=st.turn;q.total++;const line=n.name+" — "+name+" · "+msg;q.logs.push(line);tacLog(st,line);tacRender(st);if(window.battleSupportVisual)window.battleSupportVisual(st,n,t,msg,visual,name);
}
function button(label,fn,disabled=false){const b=document.createElement("button");b.className="tac-act";b.textContent=label;b.disabled=disabled;b.onclick=fn;return b;}
function supportUI(st){
 const q=st.support,acts=document.getElementById("tacActs"),old=document.getElementById("tacSupport");if(old)old.remove();if(st.over||!list(st).length)return;
 const d=document.createElement("details");d.id="tacSupport";d.open=q.open;d.ontoggle=()=>q.open=d.open;const sum=document.createElement("summary");sum.textContent="동료 지원 · "+q.ids.length+"/3명 · "+(2-q.total)+"회 남음";d.append(sum);
 for(const n of list(st)){
 const selected=q.ids.includes(n.id);
 const row=document.createElement("div");row.className="ts-row";
 if(window.drawCompanionSD){try{row.append(window.drawCompanionSD(n));}catch(e){}}
 const label=document.createElement("span");label.textContent=n.name+" · "+(spouseSupport(n)?"배우자 · ":"")+(n.job||n.title||"동료")+" · 전투력 "+power(n);row.append(label);
 {const b=button(selected?"참여 해제":"참여",()=>{if(st!==tacCur||st.busy||st.over||st.acted)return;q.ids=q.ids.includes(n.id)?q.ids.filter(x=>x!==n.id):[...q.ids,n.id];tacRender(st);},st.busy||st.acted||(!selected&&q.ids.length>=3));row.append(b);}
 d.append(row);
 if(selected){for(const opt of options(n,st)){const r=document.createElement("div");r.className="ts-row";const l=document.createElement("span");l.textContent=opt[0];r.append(l,button(q.used[n.id]?"사용 완료":"지원 사용",()=>use(st,n,opt),st.busy||st.acted||st.over||q.used[n.id]||q.last===st.turn||q.total>=2));d.append(r);}}
 }
 acts.after(d);
}
tacRender=function(st){oldRender(st);init(st);const acts=document.getElementById("tacActs");if(!st.over){
 const children=[...acts.children],actions=tacActionList(st);const map=new Map(actions.map((a,i)=>[a.id,children[i]]));acts.replaceChildren();
 const items=actions.filter(a=>a.item);
 if(st.menu==="skills"||st.menu==="items"){
  const shown=st.menu==="items"?items:actions.filter(a=>!a.item&&!["strong","guard"].includes(a.id));
  for(const a of shown)if(map.get(a.id))acts.append(map.get(a.id));
  if(st.menu==="items"&&!shown.length){const empty=document.createElement("div");empty.className="small ts-back";empty.textContent=st.usedItem?"이번 전투에서 이미 아이템을 사용했습니다.":st.sparring?"이 전투에서는 아이템을 사용할 수 없습니다.":"보유한 전투용 아이템이 없습니다.";acts.append(empty);}
  const back=button("뒤로",()=>{st.menu=null;tacRender(st);});back.classList.add("ts-back");acts.append(back);
 }
 else {
 const describe=(b,title,desc,preview)=>{b.replaceChildren();const h=document.createElement("b");h.textContent=title;b.append(h);for(const [t,c] of [[desc,""],[preview,"tac-pv"]]){const x=document.createElement("small");x.className=c;x.textContent=t;b.append(x);}return b;};
 const original=(id,title)=>{const b=map.get(id);if(b){const h=b.querySelector("b")||b.querySelector(".tac-act-name")||b.firstElementChild;if(h)h.textContent=title;return b;}return button(title,()=>tacClick(st,id),true);};
 acts.append(original("strong","⚔️ 일반 공격"),describe(button("",()=>{st.menu="skills";tacRender(st);},st.busy||st.acted),"🔥 기술 사용","패기 · 열매 · 전투 기술","기술별 예상 피해 확인"),original("guard","🛡️ 방어"),describe(button("",()=>{st.menu="items";tacRender(st);},st.busy||st.acted),"🎒 아이템 사용",st.usedItem?"이번 전투 사용 완료":st.sparring?"이 전투에서는 사용 불가":items.length?"보유한 전투용 아이템 선택":"보유한 아이템 없음",st.usedItem?"남은 사용 0회":items.length?"전투당 1회 · "+items.length+"종 보유":""));
 }
 }supportUI(st);};
tacClick=function(st,id){if(st===tacCur&&!st.busy&&!st.over&&!st.acted){init(st);st.menu=null;}return oldClick(st,id);};
tacFinishUI=function(st){oldFinish(st);const b=document.getElementById("tacDone");if(b)b.onclick=()=>{if(st.resolved)return;st.resolved=true;st.done({won:!!st.won,foe:st.foe,base:st.base,usedItem:st.usedItem||null,awakening:st.awakening||null,fruitFinish:st.won?st.fruitFinish||null:null,note:"[전략 전투] "+st.turn+"턴 · "+(st.won?"승리":"패배")+(st.support?.logs.length?"\n"+st.support.logs.join("\n"):"")});};};
})();
