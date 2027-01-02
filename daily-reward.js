/* 출석 보상: 하루에 한 번, 들어온 날에 7일치 보상을 차례로 준다. 한 기기(브라우저)에서 한 번씩만 받는다.
 * 저장은 인생 저장과 따로 localStorage "haejeoklife_daily_v1" = {days, last, picked:[복장], ticket, pack, lotto}.
 * 하루를 빠뜨려도 처음으로 돌아가지 않는다. 다른 파일은 has("lunarian"|"uta")와 grant(P)만 쓴다. */
(()=>{
"use strict";
const KEY="haejeoklife_daily_v1",HAT="chopper",LUNA="루나리아족";
const DAYS=[
 {icon:"🎽",name:"전리품 복장 영구 획득권",desc:"원하는 전리품 복장 1벌을 모든 인생에서 입습니다.",give:d=>{d.ticket++;}},
 {icon:"🎩",name:"쵸파 모자 의상",desc:"출석으로만 얻는 복장입니다. 모든 인생에서 입습니다.",give:()=>{}},
 {icon:"🔥",name:"루나리아족 해금",desc:"출생 설정에서 루나리아족을 직접 고를 수 있습니다.",give:()=>{}},
 {icon:"💊",name:"건강 회복 팩",desc:"플레이 중 한 번, 건강을 50 회복합니다.",give:d=>{d.pack++;}},
 {icon:"🎽",name:"전리품 복장 영구 획득권",desc:"원하는 전리품 복장 1벌을 모든 인생에서 입습니다.",give:d=>{d.ticket++;}},
 {icon:"🎟️",name:"로또",desc:"절반의 확률로 5,000만 베리, 아니면 100만 베리를 받습니다.",give:d=>{d.lotto++;}},
 {icon:"🎤",name:"우타 미연시 루트 해금",desc:"꿈 ‘뜨거운 사랑하기’와 ‘가족을 지키기’에서 우타를 고를 수 있습니다.",give:()=>{}}
];
const UNLOCK={chopper:2,lunarian:3,uta:7};
const count=v=>Math.max(0,Math.floor(Number(v)||0));
let memory=null; // 저장이 막힌 브라우저에서는 이번 방문 동안만 기억한다
function load(){
 let d=memory;try{d=JSON.parse(localStorage.getItem(KEY)||"null")||memory;}catch{}
 d=d&&typeof d==="object"?d:{};
 return {days:Math.min(DAYS.length,count(d.days)),last:String(d.last||""),picked:Array.isArray(d.picked)?d.picked.filter(x=>typeof x==="string"):[],ticket:count(d.ticket),pack:count(d.pack),lotto:count(d.lotto)};
}
function store(d){memory=d;try{localStorage.setItem(KEY,JSON.stringify(d));}catch{}}
const today=(t=new Date())=>[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("-");
const has=id=>load().days>=(UNLOCK[id]??Infinity);
const claimable=(d=load())=>d.days<DAYS.length&&d.last!==today();
function claim(){
 const d=load();if(!claimable(d))return null;
 const r=DAYS[d.days];d.days++;d.last=today();r.give(d);store(d);
 syncRace();if(life())grant(p);return r;
}
/* ── 영구 복장: 인생마다 옷장에 넣어 준다 ── */
const costumes=(d=load())=>[...(d.days>=UNLOCK.chopper?[HAT]:[]),...d.picked];
function grant(P){if(P&&!P.story)for(const id of costumes())window.CharacterAppearance?.grantLoot(P,id);}
const choices=(d=load())=>Object.values(window.CharacterAppearance?.lootCatalog||{}).filter(x=>x.id!==HAT&&x.id!=="newyear"&&!d.picked.includes(x.id));
function pick(id){
 const d=load();if(!d.ticket||!choices(d).some(x=>x.id===id))return false;
 d.ticket--;d.picked.push(id);store(d);if(life()){grant(p);saveGame(false);}return true;
}
/* ── 플레이 중에 쓰는 보상 ── */
const life=()=>typeof p!=="undefined"&&!!p&&!p.story&&!document.getElementById("game")?.classList.contains("hidden");
function blocked(kind){
 if(!life()||finished)return "인생을 시작한 뒤에 쓸 수 있습니다.";
 if(p.flags?.rankingChallenge)return "랭킹 도전에서는 쓸 수 없습니다.";
 if(p.flags?.storyMode||p.flags?.storyFinale?.completed)return "자유 인생에서만 쓸 수 있습니다.";
 if(p.health<=0||p.flags?.pendingDeath||forcedDeathCause())return "사망이 확정되어 쓸 수 없습니다.";
 if(lifeResumeUnresolved||typeof TAC!=="undefined"&&TAC.active)return "지금은 쓸 수 없습니다.";
 if(kind==="pack"&&p.health>=maxHealth())return "이미 건강이 가득합니다.";
 if(kind==="lotto"&&p.age<16)return "16세부터 쓸 수 있습니다.";
 if(kind==="lotto"&&/노예|수감/.test(p.job||""))return "지금 신분으로는 돈을 받을 수 없습니다.";
 return "";
}
// 인생의 난수 순서(저장 복원용)를 건드리지 않도록 Math.random을 쓰지 않는다.
function coin(){const a=new Uint32Array(1);if(window.crypto?.getRandomValues)window.crypto.getRandomValues(a);else a[0]=Date.now();return a[0]%2===0;}
function use(kind,win=coin()){
 const d=load();if(!["pack","lotto"].includes(kind)||!d[kind]||blocked(kind))return null;
 d[kind]--;store(d);let text;
 if(kind==="pack"){const old=p.health;p.health=Math.min(maxHealth(),p.health+50);text="건강이 "+Math.round(p.health-old)+" 회복되었습니다.";log("출석 보상 건강 회복 팩을 씀");}
 else{const won=win?50000000:1000000;p.money+=won;text=(win?"당첨! ":"아쉽지만 ")+won.toLocaleString("ko-KR")+" 베리를 받았습니다.";log("출석 보상 로또로 "+won.toLocaleString("ko-KR")+" 베리를 받음");}
 render();saveGame(false);return text;
}
/* ── 출생 설정: 받기 전에는 루나리아족을 직접 고를 수 없다(무작위로는 태어날 수 있다) ── */
function syncRace(){
 const sel=document.getElementById("race"),o=[...(sel?.options||[])].find(x=>x.value===LUNA);if(!o)return;
 const open=has("lunarian");o.value=LUNA;o.disabled=!open;o.textContent=open?LUNA:LUNA+" 🔒 출석 3일차";
 if(!open&&sel.value===LUNA){sel.value="random";updatePlaceOptions();}
}
/* ── 화면 ── */
const css=document.createElement("style");css.textContent=`
#dailyRewardOverlay{position:fixed;inset:0;z-index:9999;background:rgba(4,20,33,.72);display:flex;align-items:center;justify-content:center;padding:12px}
.dr-box{max-width:640px;width:100%;max-height:90vh;max-height:90dvh;overflow:auto;box-sizing:border-box}
.dr-head{display:flex;justify-content:space-between;align-items:center;gap:10px}.dr-head h2{margin:0}
.dr-days{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin:12px 0;padding:0;list-style:none}
.dr-day{border:1px solid var(--line);background:var(--panel2);border-radius:12px;padding:10px;word-break:keep-all}
.dr-day b{display:block;font-size:14px;line-height:1.35;margin:4px 0}.dr-day .small{line-height:1.45}
.dr-day.got{border-color:var(--green)}.dr-day.now{border:2px solid var(--gold)}.dr-day.later{border-style:dashed;background:transparent}
.dr-item{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:12px 0}.dr-item>div{flex:1;min-width:170px}
.dr-item canvas{width:64px;height:88px;image-rendering:pixelated;background:#243142;border-radius:8px}
.dr-item select{width:100%;min-height:44px;margin-top:6px}.dr-item .btn,.dr-claim{min-height:44px}.dr-claim{width:100%}
.dr-msg{color:var(--green);font-weight:800;margin:10px 0}
.dr-dot::after{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#e0463c;margin-left:6px;vertical-align:middle}`;
document.head.append(css);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const button=(text,run,cls="btn")=>{const b=el("button",text,cls);b.type="button";b.onclick=run;return b;};
let back=null;
const overlay=()=>document.getElementById("dailyRewardOverlay");
function close(){const o=overlay();if(!o)return;o.remove();document.removeEventListener("keydown",key,true);refresh();back?.focus?.();back=null;}
function key(e){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();}}
function costumeSprite(id){
 const A=window.CharacterAppearance,q={name:"미리보기",age:25,gender:"남성",race:"인간",status:"민간인",job:"민간인",birthYear:1500,flags:{},npcs:[]};
 A.grantLoot(q,id);A.equipLoot(q,id);const c=window.PlayerWeaponSD.preview(q);c.setAttribute("aria-hidden","true");return c;
}
function draw(message=""){
 const o=overlay();if(!o)return;
 const d=load(),box=o.firstElementChild,top=box.scrollTop,ready=claimable(d);box.replaceChildren();
 const head=el("div",null,"dr-head"),h=el("h2","🎁 출석 보상");h.id="drTitle";head.append(h,button("닫기",close,"btn secondary"));
 box.append(head,el("p","하루에 한 번 들어와 보상을 받습니다. 빠진 날이 있어도 이어서 받을 수 있습니다.","small muted"));
 const list=el("ol",null,"dr-days");
 DAYS.forEach((r,i)=>{const got=i<d.days,now=i===d.days&&ready,li=el("li",null,"dr-day "+(got?"got":now?"now":"later"));
  li.append(el("div",(i+1)+"일차 "+(got?"✓ 받음":now?"· 오늘":""),"small"),el("b",r.icon+" "+r.name),el("div",r.desc,"small muted"));list.append(li);});
 const claimBtn=button(ready?(d.days+1)+"일차 보상 받기":d.days>=DAYS.length?"7일 보상을 모두 받았습니다":"오늘 보상을 받았습니다. 내일 또 오세요",()=>{const r=claim();draw(r?r.name+eul(r.name)+" 받았습니다.":"");},"btn dr-claim");
 claimBtn.disabled=!ready;box.append(claimBtn);
 const msg=el("p",message,"dr-msg");msg.setAttribute("role","status");box.append(msg);if(!message)msg.hidden=true;
 const item=(...nodes)=>{const row=el("div",null,"dr-item");row.append(...nodes);box.append(row);};
 if(d.ticket){
  const info=el("div"),select=el("select"),art=el("span");select.setAttribute("aria-label","영구 획득할 전리품 복장");
  for(const x of choices(d)){const op=el("option",x.name);op.value=x.id;select.append(op);}
  const show=()=>art.replaceChildren(costumeSprite(select.value));select.onchange=show;show();
  info.append(el("b","🎽 전리품 복장 영구 획득권 "+d.ticket+"장"),select);
  item(art,info,button("이 복장으로 정하기",()=>{const x=choices().find(c=>c.id===select.value);if(!x)return;GameDialog.ask(x.name+eul(x.name)+" 영구 획득할까요? 정한 뒤에는 바꿀 수 없습니다.",()=>{if(pick(x.id))draw(x.name+eul(x.name)+" 영구 획득했습니다. 캐릭터 커스터마이징에서 입을 수 있습니다.");},"정한다");}));
 }
 for(const [kind,label] of [["pack","💊 건강 회복 팩"],["lotto","🎟️ 로또"]])if(d[kind]){
  const why=blocked(kind),info=el("div"),b=button("사용하기",()=>{const t=use(kind);draw(t||blocked(kind));});b.disabled=!!why;
  info.append(el("b",label+" "+d[kind]+"개"),el("div",why||(kind==="pack"?"건강을 50 회복합니다. 쓰면 사라집니다.":"바로 결과가 나옵니다. 쓰면 사라집니다."),"small muted"));item(info,b);
 }
 const own=costumes(d);
 if(own.length)item(el("div","영구 복장: "+own.map(id=>window.CharacterAppearance?.lootCatalog[id]?.name).filter(Boolean).join(", "),"small"));
 box.append(list);box.scrollTop=top;refresh();
}
function open(){
 if(overlay())return;back=document.activeElement;
 const o=el("div");o.id="dailyRewardOverlay";const box=el("section",null,"panel dr-box");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-labelledby","drTitle");
 o.append(box);o.addEventListener("click",e=>{if(e.target===o)close();});document.body.append(o);document.addEventListener("keydown",key,true);draw();
 (box.querySelector(".dr-claim:not(:disabled)")||box.querySelector("button"))?.focus();
}
const buttons=[];
function refresh(){for(const b of buttons)b.classList.toggle("dr-dot",claimable());}
for(const id of ["rankingChallengeBtn","appearanceBioBtn"]){const at=document.getElementById(id);if(!at||typeof STORY_PAGE!=="undefined"&&STORY_PAGE)continue;const b=button("🎁 출석 보상",open,"btn secondary");at.after(b);buttons.push(b);}
for(const fn of ["begin","loadGame"]){
 const old=fn==="begin"?begin:loadGame;
 const wrapped=function(){const r=old.apply(this,arguments);try{if(life())grant(p);}catch(e){console.warn("Daily reward",e);}return r;};
 if(fn==="begin")begin=wrapped;else loadGame=wrapped;
}
window.DailyReward={DAYS,load,today,has,claimable,claim,pick,choices,costumes,grant,blocked,use,open,close,syncRace};
syncRace();refresh();
document.addEventListener("visibilitychange",()=>{if(!document.hidden){refresh();draw();}}); // 켜 둔 채 날이 바뀐 경우
// 자동 검수 브라우저에서는 저절로 뜨지 않는다(다른 검수의 단추를 가리지 않게).
if(buttons.length&&claimable()&&!navigator.webdriver&&!/[?&]mode=/.test(location.search))open();
})();
