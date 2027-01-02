/* 다른 사람의 악마의 열매: 보관한 열매를 동료에게 주기, 동료와 상대가 전략 전투에서 열매 기술 쓰기.
   상대의 기술은 승률 보정(tacCalibrate)에도 똑같이 들어가므로 승률은 거의 그대로다. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
/* 원작 능력자: [열매, 기술 이름, 기술 종류, 이 소식 뒤부터]
   게임 어디에도 열매 이름이 없으면 null로 두고 기술만 쓴다.
   사황·대장·칠무해처럼 전용 행동이 있는 상대(tacBossKind)는 그 행동을 그대로 쓰므로 여기서는 이름만 쓰인다. */
const CANON={
 ace:["이글이글 열매","불주먹","burn"],
 sabo:["이글이글 열매","불꽃을 두른 주먹","burn","dressrosa"],
 smoker:["뭉게뭉게 열매","연기로 뻗는 주먹","multi"],
 enel:["쿠릉쿠릉 열매","내리치는 번개","blast"],
 magellan:["독독 열매","독룡 히드라","burn"],
 caesar:["가스가스 열매","독가스 뿌리기","burn"],
 buggy:["동강동강 열매","흩어지는 칼날","multi"],
 alvida:["매끈매끈 열매","미끄러지는 몸","guard","luffy_departure"],
 foxy:["느릿느릿 열매","느릿느릿 빔","stun"],
 mr3:["밀랍밀랍 열매","밀랍 족쇄","stun"],
 bonclay:["흉내흉내 열매","얼굴 바꾸기","evade"],
 bellamy:["스프링스프링 열매","용수철 돌진","multi"],
 wapol:["우걱우걱 열매","삼킨 무기 꺼내기","buff"],
 daz:["싹뚝싹뚝 열매","온몸의 칼날","pierce"],
 bartolomeo:["베리어베리어 열매","투명한 장벽","guard"],
 caribou:["늪늪 열매","늪으로 끌어당기기","stun"],
 bege:["성성 열매","몸속 성의 포격","blast"],
 blueno:["문문 열매","공기의 문","evade"],
 lucci:["고양이고양이 열매 모델 표범","표범의 발톱","multi"],
 kaku:["소소 열매 모델 기린","기린의 참격","blast"],
 drake:["용용 열매 모델 알로사우루스"],
 queen:["용용 열매 모델 브라키오사우루스"],
 page_one:["용용 열매 모델 스피노사우루스"],
 ulti:["용용 열매 모델 파키케팔로사우루스","공룡의 박치기","blast"],
 sasaki:["용용 열매 모델 트리케라톱스"],
 whos_who:["고양이고양이 열매 모델 검치호"],
 black_maria:["거미거미 열매 모델 로사미갈레","거미줄 옭아매기","stun"],
 marco:["새새 열매 모델 불사조","재생의 푸른 불꽃","heal"],
 crocodile:["모래모래 열매","사막의 칼날","pierce"],
 moria:["그림자그림자 열매","그림자 빼앗기","drain"],
 law:["수술수술 열매","룸 — 공간 절단","pierce"],
 doflamingo:["실실 열매","조여드는 실","multi"],
 hancock:["매료매료 열매","석화의 화살","stun"],
 robin:["꽃꽃 열매","피어나는 손","stun"],
 chopper:["사람사람 열매","팔의 힘 강화","blast"],
 bonney:["나이나이 열매","나이를 바꾸는 손","stun"],
 sugar:["하비하비 열매","장난감의 손길","stun"],
 bullet:["찰강찰강 열매","합체 강철 갑옷","guard"],
 tesoro:["골드골드 열매","황금 주먹","blast"],
 shiki:["둥실둥실 열매","떠오른 바위 떨구기","blast"],
 yamato:["개개 열매 모델 오오쿠치노마카미","얼어붙는 숨결","stun"],
 pell:["새새 열매 모델 팔콘","하늘에서의 급강하","blast"],
 katakuri:["떡떡 열매","떡 주먹","multi"],
 kid:["자기자기 열매","자력으로 모은 고철","blast"],
 baccarat:["럭키럭키 열매","행운 빼앗기","stun"],
 shiryu:["투명투명 열매","모습을 감춘 일격","pierce","dressrosa"],
 devon:["개개 열매 모델 구미호","구미호의 둔갑","evade","dressrosa"],
 docq:["병병 열매","병 퍼뜨리기","burn","dressrosa"],
 pizarro:["섬섬 열매","솟아오르는 땅","blast","dressrosa"],
 vasco:["벌컥벌컥 열매","퍼지는 술기운","stun","dressrosa"],
 jozu:[null,"다이아몬드 몸","guard"],
 hina:[null,"몸으로 만든 감옥","stun"],
 cracker:[null,"비스킷 병사","guard"],
 trebol:[null,"끈끈한 점액","stun"],
 king:[null,"익룡의 돌진","blast"],
 jack:[null,"매머드 변신","buff"],
 hawkins:[null,"짚 인형","guard"]
};
const IDLE=["부활부활 열매","시간시간 열매"]; // 싸움에 쓰는 기술이 없는 열매
const FORM={lucci_awakened:"lucci",chopper_monster:"chopper",tesoro_giant:"tesoro",bullet_armor:"bullet",bullet_awakened:"bullet"};
const canonOf=id=>{
 const c=Object.hasOwn(CANON,FORM[id]||id)?CANON[FORM[id]||id]:null;
 return c&&(!c[3]||P()?.story||typeof seenCanon!=="function"||seenCanon(c[3]))?c:null;
};
/* 인연 목록의 사람: 직접 먹은 열매가 먼저고, 없으면 원작의 능력 */
function of(n){
 if(!n)return null;
 if(n.fruit)return pack(n.fruit,canonOf(root.CanonSD?.npcId(n)));
 const c=canonOf(root.CanonSD?.npcId(n));
 return c&&!owned(c[0],n)?pack(c[0],c):null;
}
function pack(fruit,c){
 if(IDLE.includes(fruit))return {fruit,move:null,type:null};
 const own=c&&c[0]===fruit&&c[1],d=own?c.slice(1,3):tacFruitDef(fruit);
 return {fruit,move:d[0],type:d[1]};
}
/* 같은 열매는 세상에 하나다: 내가 먹거나 보관 중이거나 다른 동료가 먹었으면 상대는 쓰지 못한다 */
function owned(fruit,except){
 const x=P();if(!fruit||!x)return false;
 return x.fruit===fruit||(x.extraFruits||[]).includes(fruit)||x.flags?.hiddenFruit===fruit||(x.npcs||[]).some(n=>n!==except&&n.alive&&n.fruit===fruit);
}
/* 전투 상대의 열매 기술. 없으면 null */
function foe(name){
 const x=P(),s=String(name||"").trim();if(!x||!s)return null;
 const n=(x.npcs||[]).find(q=>q.alive&&q.name===s);
 if(n){const f=of(n);if(f?.type)return f;if(n.fruit)return null;}
 const c=canonOf(root.CanonSD?.encounterId(s));
 if(c)return owned(c[0],n)?null:pack(c[0],c);
 const m=s.match(/([가-힣]+ 열매(?: 모델 [가-힣]+)?) 능력자/);
 return m&&!owned(m[1])&&root.DevilFruits?.gradeOf[m[1]]&&!IDLE.includes(m[1])?pack(m[1],null):null;
}
/* 기술 종류별 적 행동. 위력은 이름 없는 적이 쓰는 "공격 1 · 강력한 공격 1.8"에 맞춘다 */
const ACT={
 blast:["heavy",{m:1.8}],
 multi:["atk",{m:1.1,hits:3}],
 pierce:["special",{m:1.1,eff:{guardPierce:.25}}],
 burn:["special",{m:.7,eff:{burn:[.22,2]}}],
 drain:["special",{m:.9,eff:{drain:.5}}],
 stun:["special",{m:.6,eff:{weak:1}}],
 heal:["special",{m:.7,eff:{drain:.8}}],
 guard:["block",{b:1.3}],
 evade:["block",{b:.9,eff:{dodge:.25}}],
 buff:["buff",{m:.5,eff:{str:1.15}}]
};
function intent(st,make){
 const f=st.foeFruit;if(!f?.type)return null;
 const [kind,o]=ACT[f.type]||ACT.pierce;
 return {...make(st,kind,f.move,{...o,note:(f.fruit?f.fruit+"의 힘":"열매의 힘")+(o.note?" · "+o.note:"")}),fruit:f.fruit||"열매"};
}

/* ── 보관한 열매를 동료에게 주기 ── */
const M=()=>root.CompanionManagement?.model;
const ageOf=n=>(Number(n.age)||0)/(n.scale||1);
function reason(n){
 if(of(n)||/능력자/.test([n.job,n.title].join(" ")))return "이미 열매 능력자";
 if(ageOf(n)<16)return "아직 어림";
 return null;
}
const mates=()=>{const x=P(),m=M();return x&&m&&m.available(x)?(x.npcs||[]).filter(n=>m.active(x,n)&&!m.fixed(n)):[];};
const canGive=()=>mates().some(n=>!reason(n));
function give(n){
 const x=P(),fruit=x?.flags?.hiddenFruit;
 if(!fruit||x.health<=0||x.flags.pendingDeath||!mates().includes(n)||reason(n))return null;
 delete x.flags.hiddenFruit;delete x.flags.hiddenFruitIdentified;
 const grade=fruitGrade(fruit),g=CompanionGrowth.init(x,n),before=Math.round(Number(n.power)||0);
 n.fruit=fruit;n.fruitFrom=x.age;g.fruitMastery=Math.max(Number(g.fruitMastery)||0,5);
 if(!IDLE.includes(fruit)){ // 내가 먹었을 때와 같은 폭으로 강해진다
  const up=ri(...DevilFruits.acquisition[fruit==="매료매료 열매"?"C":grade]);
  g.cap=Math.min(100,(Number(g.cap)||before)+up);n.power=Math.min(100,before+up);
 }
 (n.story=n.story||[]).push(x.age+"세 · "+fruit+eul(fruit)+" 받아 먹고 능력자가 됨");
 log(n.name+"에게 보관해 둔 "+fruit+"("+grade+"등급)"+eul(fruit)+" 줌");
 return {fruit,grade,up:Math.round(n.power)-before};
}
let overlay=null,back=null;
const isOpen=()=>!!overlay;
function close(){if(!overlay)return;overlay.remove();overlay=null;document.removeEventListener("keydown",onKey);if(back?.isConnected)back.focus({preventScroll:true});back=null;}
function onKey(e){if(e.key==="Escape"&&!root.GameDialog?.isOpen())close();}
function open(onDone){
 const x=P(),fruit=x?.flags?.hiddenFruit;if(!fruit||overlay||!mates().length)return;
 const el=(t,s,c)=>{const e=document.createElement(t);if(s)e.textContent=s;if(c)e.style.cssText=c;return e;};
 back=document.activeElement;
 overlay=el("div",null,"position:fixed;inset:0;z-index:100000;background:#000a;display:flex;align-items:center;justify-content:center;padding:12px");
 overlay.id="giveFruitOverlay";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","열매를 줄 동료 고르기");
 const box=el("div",null,"width:min(440px,100%);max-height:86vh;overflow:auto;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink,inherit)");
 const known=!!x.flags.hiddenFruitIdentified,label=known?fruit+"("+fruitGrade(fruit)+"등급)":"정체 미확인 열매";
 box.append(el("h3","누구에게 줄까요?","margin:0 0 6px"),el("p",label+" · 먹은 동료는 능력을 얻고 바다에서 헤엄칠 수 없게 됩니다.","margin:0 0 10px;font-size:13px;line-height:1.5"));
 for(const n of mates()){
  const why=reason(n),row=el("div",null,"display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)");
  try{const art=root.drawCompanionSD?.(n);if(art){art.style.cssText="width:40px;height:48px;image-rendering:pixelated;flex:none";row.append(art);}}catch{}
  row.append(el("span",n.name+" · "+(n.job||"동료")+" · 전투력 "+Math.round(n.power||0)+(why?" · "+why:""),"flex:1;min-width:0;font-size:13px;overflow-wrap:anywhere"));
  const b=el("button","준다","min-height:44px;margin:0");b.type="button";b.className="btn secondary";b.disabled=!!why;
  b.onclick=()=>GameDialog.ask(n.name+"에게 "+label+(known?eul(fruit):"를")+" 줄까요? 되돌릴 수 없습니다."+(known&&IDLE.includes(fruit)?" 이 열매로는 싸움에 쓸 기술을 얻지 못합니다.":""),()=>{
   if(P()!==x||x.flags?.hiddenFruit!==fruit)return;
   const r=give(n);if(!r)return;
   close();normalize();render();saveGame(false);if(onDone)onDone();
   GameDialog.tell(n.name+ga(n.name)+" "+r.fruit+"("+r.grade+"등급) 능력자가 되었습니다."+(r.up?" 전투력 +"+r.up:"")+(IDLE.includes(r.fruit)?"":"\n전략 전투의 동료 지원에서 열매 기술을 쓸 수 있습니다."));
  },"준다");
  row.append(b);box.append(row);
 }
 const shut=el("button","닫기","width:100%;min-height:44px;margin:10px 0 0");shut.type="button";shut.className="btn secondary";shut.onclick=close;box.append(shut);
 overlay.append(box);overlay.addEventListener("click",e=>{if(e.target===overlay)close();});document.addEventListener("keydown",onKey);document.body.append(overlay);shut.focus({preventScroll:true});
}
root.NpcFruits={CANON,ACT,IDLE,of,foe,owned,intent,mates,reason,canGive,give,open,close,isOpen};
})(window);
