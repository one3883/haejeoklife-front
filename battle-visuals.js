/* Presentation only: no combat state, RNG or turn timing changes. */
(()=>{
"use strict";
const style=document.createElement("style");style.textContent=`
#tacArt.battle-stage{position:relative;overflow:hidden;isolation:isolate;width:100%;min-height:130px;max-height:220px;aspect-ratio:2.5;background:linear-gradient(#243c52,#637b83 65%,#3d4546 66%);display:block}
@media(max-height:760px){#tacArt.battle-stage{min-height:0;height:clamp(48px,12vh,90px);max-height:90px;aspect-ratio:auto}}
#tacArt .battle-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.75;pointer-events:none}
#tacArt .battle-floor{position:absolute;inset:0;background:linear-gradient(transparent 45%,rgba(0,0,0,.5))}
#tacArt .battle-actor{position:absolute;bottom:5%;width:27%;height:82%;display:flex;align-items:end;justify-content:center;pointer-events:none}
#tacArt .battle-player{left:8%;--dash:85%}
#tacArt .battle-enemy{right:8%;--dash:-85%}
#tacArt .battle-actor canvas{width:100%;height:100%;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 4px 2px #0007)}
#tacArt .battle-enemy canvas{transform:scaleX(-1)}
#tacArt .battle-enemy.seaking{right:1%;width:62%;height:100%;bottom:0;--dash:-18%}
#tacArt.battle-stage.sea-stage .battle-player{left:5%;width:21%;height:60%}
#tacArt .battle-enemy.seaking.battle-dash{animation:bs-sea-lunge 430ms ease-in-out}
#tacArt .battle-enemy.seaking.battle-hurt{animation:bs-sea-recoil 360ms ease-out}
#tacArt .battle-enemy.seaking.battle-ko{transform:translateY(25%);opacity:.5}
#tacArt .battle-enemy.large-canon{height:96%;width:32%;right:5%}
#tacArt .battle-enemy.beast{right:3%;width:44%;height:94%;--dash:-60%}
#tacArt.red-stage .battle-player{left:1%;width:23%;--dash:60%}
#tacArt.red-stage .battle-enemy{left:24%;right:auto;width:25%;height:90%;--dash:-60%}
#tacArt.red-stage .red-reality{position:absolute;inset:0 0 0 50%;overflow:hidden;border-left:2px solid #e2b2ec;background:linear-gradient(#152641,#3b5666);display:flex;align-items:flex-end;justify-content:space-around;padding:3px;box-sizing:border-box}
#tacArt.red-stage .red-reality canvas{width:47%;height:82%;object-fit:contain;image-rendering:pixelated}
#tacArt.red-stage .red-reality canvas:last-of-type{height:95%;transform:scaleX(-1)}
#tacArt.red-stage .red-world-label{position:absolute;top:2px;left:4px;color:#fff;font-size:10px;font-weight:bold;z-index:3;background:#130d2299;padding:1px 4px;border-radius:3px}
#tacArt.red-stage .red-reality.red-impact{animation:bs-hurt 320ms ease-out}
@media(prefers-reduced-motion:reduce){#tacArt.red-stage .red-reality{animation:none!important}}
#tacArt .battle-evade{animation:bs-evade 320ms ease-out}
@keyframes bs-sea-lunge{0%,100%{transform:translateY(0)}42%{transform:translateX(-13%) translateY(-9%) rotate(-4deg)}}
@keyframes bs-sea-recoil{0%,100%{transform:translateY(0)}30%{transform:translateX(8%) rotate(4deg) translateY(4%)}70%{transform:translateX(3%) rotate(-2deg)}}
@keyframes bs-evade{0%,100%{transform:translateX(0)}40%{transform:translateX(18%) translateY(-8%);opacity:.55}}
#tacArt .battle-ko{opacity:.45;transform:translateY(12%) rotate(-12deg);transition:transform 350ms,opacity 350ms}
#tacArt .battle-name{position:absolute;bottom:0;left:50%;transform:translateX(-50%);white-space:nowrap;max-width:145%;overflow:hidden;text-overflow:ellipsis;color:white;font-size:11px;text-shadow:0 1px 3px black;background:#0008;padding:2px 5px;border-radius:4px}
#tacArt .battle-dash{animation:bs-dash 360ms ease-in-out}
#tacArt .battle-hurt{animation:bs-hurt 320ms ease-out}
#tacArt .battle-guard:after{content:"";position:absolute;inset:10%;border:3px solid #8beaff;border-radius:50%;box-shadow:0 0 14px #70cfff;animation:bs-shield 400ms ease-out both}
#tacArt .battle-shielded:before{content:"";position:absolute;inset:4%;border:2px solid #8beaff;border-radius:50%;background:#70cfff33;box-shadow:0 0 10px #70cfff;z-index:1;pointer-events:none}
#tacArt .battle-support{left:28%;z-index:3;animation:bs-support 420ms ease-in-out both}
#tacArt .battle-effect{position:absolute;top:12%;left:50%;transform:translateX(-50%);color:#fff;background:#172330dd;padding:4px 8px;border-radius:6px;font-size:12px;z-index:5;max-width:90%;text-align:center}
@keyframes bs-dash{0%,100%{transform:translateX(0)}45%{transform:translateX(var(--dash))}}
@keyframes bs-hurt{0%,100%{transform:translateX(0);opacity:1}25%{transform:translateX(-6px);opacity:.35}50%{transform:translateX(6px);opacity:1}75%{transform:translateX(-3px);opacity:.5}}
@keyframes bs-shield{0%{opacity:0;transform:scale(.7)}30%{opacity:1}100%{opacity:0;transform:scale(1.2)}}
@keyframes bs-support{0%{transform:translateX(-100%);opacity:0}25%,75%{transform:translateX(0);opacity:1}100%{transform:translateX(-100%);opacity:0}}
@media(prefers-reduced-motion:reduce){#tacArt .battle-actor,#tacArt .battle-actor:after{animation:none!important}}
`;document.head.append(style);
let stage=null;
const actualMoves=new WeakMap();
// Observe real enemy actions only, after execution. Simulations and skipped turns never enqueue effects.
const enemyAct=tacEnemyAct;
tacEnemyAct=function(st){
 const observe=!st.sim&&stage?.st===st&&!st.over, intent=observe?st.intent:null, from=observe?st.log.length:0;
 const result=enemyAct.apply(this,arguments);
 if(observe&&intent&&st.log.slice(from).some(line=>String(line).includes("적의 "+intent.name))){actualMoves.set(st,intent);}
 return result;
};
function actor(canvas,cls,name){const el=document.createElement("div");el.className="battle-actor "+cls;el.append(canvas);const label=document.createElement("span");label.className="battle-name";label.textContent=name;el.append(label);return el;}
function setup(st){
 const dst=document.getElementById("tacArt");if(!dst||!window.drawBattleSD)return;
 const src=document.getElementById("sceneArt"),img=src?.querySelector("img");
 const bg=img&&showArt?img.cloneNode(false):null;
 const A=window.CanonSD,id=window.canonBattleVisualId?.(st.foe)||A?.resolve(st.foe),variant=id==="seaking"?A.seaVariant():A?.variantFor(id,st.foe)||"";
 const me=actor(window.drawBattleSD(p.name,true),"battle-player",p.name),foe=actor(window.drawBattleSD(st.foe,false,variant),"battle-enemy",st.foe);
 if(id==="seaking")foe.classList.add("seaking");
 else if(!id&&window.BeastSD?.kind(st.foe))foe.classList.add("beast");
 if(["magellan","katakuri","moria","oars","queen","shirahoshi","sbear","kaido_dragon","kaido_hybrid","chopper_monster"].includes(id))foe.classList.add("large-canon");
 dst.replaceChildren();dst.classList.add("battle-stage");dst.classList.toggle("sea-stage",id==="seaking");dst.classList.toggle("red-stage",id==="tot_musica");
 if(bg){bg.className="battle-bg";bg.removeAttribute("style");bg.alt="";dst.append(bg);}
 else if(showArt&&src){const b=getComputedStyle(src).backgroundImage;if(b!=="none"){const el=document.createElement("div");el.className="battle-bg";el.style.backgroundImage=b;el.style.backgroundSize="cover";dst.append(el);}}
 const floor=document.createElement("div");floor.className="battle-floor";dst.append(floor,me,foe);stage={st,dst,me,foe,id,variant,weapon:window.PlayerWeaponSD?.resolve(p)};
 if(id==="tot_musica"){
   const dream=document.createElement("span");dream.className="red-world-label";dream.textContent="우타 월드";dst.append(dream);
   const reality=document.createElement("div");reality.className="red-reality";const label=document.createElement("span");label.className="red-world-label";label.textContent="현실 세계 · 샹크스";
   const red=A?.copy("shanks"),demon=A?.copy("tot_musica");if(red)reality.append(red);if(demon)reality.append(demon);reality.append(label);dst.append(reality);stage.reality=reality;
 }
}
function pulse(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);const token=Symbol();el[cls]=token;setTimeout(()=>{if(el[cls]===token)el.classList.remove(cls)},430);}
const open=tacOpenFight;tacOpenFight=function(){const r=open.apply(this,arguments);try{if(tacCur)setup(tacCur);}catch(e){console.warn("Battle art",e);}return r;};
// 장착 상태가 바뀌면 같은 전투 배우의 캔버스만 갱신한다. 모션/전투 상태는 그대로 둔다.
function refreshPlayer(st){
 if(stage?.st!==st||!window.PlayerWeaponSD||!stage.me.isConnected)return;
 const weapon=window.PlayerWeaponSD.resolve(p);
 if(weapon===stage.weapon)return;
 const next=window.drawBattleSD(p.name,true),old=stage.me.querySelector("canvas");
 if(next&&old){old.replaceWith(next);stage.weapon=weapon;}
}
function refreshWani(st){
 if(stage?.st!==st||stage.id!=="wani"||!stage.foe.isConnected||stage.transformed)return;
 const form=st.turn%3===0?"flameoff":"";
 if(stage.variant===form)return;
 const next=window.drawBattleSD(st.foe,false,form),old=stage.foe.querySelector("canvas");
 if(next&&old){old.replaceWith(next);stage.variant=form;}
}
const renderFight=tacRender;tacRender=function(st){const r=renderFight.apply(this,arguments);try{refreshPlayer(st);refreshWani(st);if(stage?.st===st)stage.foe.classList.toggle("battle-shielded",st.eblock>0&&!st.over);}catch(e){console.warn("Battle sprite refresh",e);}return r;};
const fx=tacFx;tacFx=function(st){
 try{
  if(stage?.st===st){
   refreshPlayer(st);
   const f=st.fx||[],intent=actualMoves.get(st);actualMoves.delete(st);
   if(f.some(x=>["hit","slash","crit"].includes(x))){pulse(stage.me,"battle-dash");pulse(stage.foe,"battle-hurt");}
   if(f.includes("hurt")||intent?.hits){pulse(stage.foe,"battle-dash");if(f.includes("hurt"))pulse(stage.me,"battle-hurt");}
   if(intent?.block)pulse(stage.foe,"battle-guard");
   if(f.some(x=>["guard","haki"].includes(x)))pulse(stage.me,"battle-guard");
   if(f.includes("evade"))pulse(stage.me,"battle-evade");
   const id=stage.id,A=window.CanonSD;if(stage.reality&&(intent?.hits||f.some(x=>["hit","slash","crit"].includes(x))))pulse(stage.reality,"red-impact");
   // The existing generic Sea King attacks are depicted as physical bite/tail attacks, never added as new skills.
   const effect=intent&&(A?.effectFor(id,intent)||(id==="seaking"&&intent.hits?(intent.kind==="heavy"?"tail":"bite"):null));
   if(effect){
    window.CanonSD.playEffect(stage.dst,effect,-1);
    const form=id==="seaking"&&["bite","tail"].includes(effect)?stage.variant+":"+effect:id==="wani"&&effect==="poison"&&/불꽃 소멸/.test(intent.name)?"poisonoff":A?.transformationFor(id,effect);
    if(form){
     const current=stage,target=current.foe,original=target.querySelector("canvas"),transformed=window.drawBattleSD(st.foe,false,form);
     if(original&&transformed){current.transformed=true;original.replaceWith(transformed);setTimeout(()=>{if(transformed.isConnected&&stage===current){transformed.replaceWith(original);current.transformed=false;refreshWani(st);}},440);}
    }
    if(id==="seaking"&&intent?.hits)A.playEffect(stage.dst,"wave",-1);
    if(effect==="foresight")pulse(stage.foe,"battle-evade");
   }
   if(st.over){const target=st.ehp<=0?stage.foe:st.php<=0?stage.me:null;if(target)target.classList.add("battle-ko");}
  }
 }catch(e){console.warn("Battle visual effect",e);}
 return fx.apply(this,arguments);
};
window.battleSupportVisual=function(st,n,t,msg,visual,skill){try{if(stage?.st!==st||!window.drawCompanionSD)return;const id=window.CanonSD?.npcId(n);const sprite=visual&&id?window.CanonSD?.copy(id):null;const el=actor(sprite||window.drawCompanionSD(n),"battle-support",n.name);const effect=document.createElement("span");effect.className="battle-effect";effect.textContent=n.name+" · "+(visual&&skill?skill+" · ":"")+msg;stage.dst.append(el,effect);if(visual)window.CanonSD?.playEffect(stage.dst,visual,1);else if(st.allyCanon==="zoro"&&window.ZoroRoute?.npc()===n&&t==="hit")window.CanonSD?.playEffect(stage.dst,"triple",1);if(t==="hit"||t==="break")pulse(stage.foe,"battle-hurt");if(t==="heal"||t==="guard")pulse(stage.me,"battle-guard");setTimeout(()=>{el.remove();effect.remove()},visual?650:450);}catch(e){console.warn("Battle support visual",e)}};
})();
