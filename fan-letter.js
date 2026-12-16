/* 팬레터: 일반 인생에서 한 번, 두 번의 러너 도전. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory;else root.createFanLetter=factory;})(globalThis,function(api){
"use strict";
const KEY="fan_letter_sabaody",DURATION=25,W=480,H=220,GROUND=174,X=72;
const targets=[
 ["luffy","루피","시시시! 나를 응원해 준다니 고마워! 너도 네가 하고 싶은 일을 해!"],
 ["zoro","조로","…나한테? 고맙다. 너도 네 꿈을 끝까지 좇아."],
 ["nami","나미","나한테 보내는 편지야? 정말 고마워. 네가 써 준 마음, 잘 간직할게."],
 ["usopp","우솝","이 위대한 우솝 선장에게 팬이 있다니! …정말 고맙다!"],
 ["sanji","상디","내 요리와 모험을 응원해 줘서 고맙다. 밥은 잘 챙겨 먹어."],
 ["chopper","쵸파","칭찬해 봤자 안 기쁘거든! …헤헤, 고마워!"],
 ["robin","로빈","정성스러운 편지네. 네가 써 준 이야기도 소중히 기억할게."],
 ["franky","프랑키","슈퍼~! 이렇게 멋진 응원이라니! 네 꿈도 크게 키워!"],
 ["brook","브룩","요호호호! 정말 마음이 따뜻해지는 편지군요. 감사합니다!"],
 ["jinbe","징베","응원해 주어 고맙네. 그 마음을 잊지 않겠네."]
];
const player=()=>api.player(),state=()=>player()?.flags?.fanLetter;
// Use the saved delivery result, including completed events from older saves.
function titleBadge(){
 const s=state();
 if(s?.outcome!=="delivered"||!["result","closed"].includes(s.status))return "";
 const target=targets.find(([id])=>id===s.target);
 return target?target[1]+"의 팬":"";
}
const free=()=>{const p=player();return !!p&&!p.story&&!p.flags?.storyFinale?.completed&&p.health>0&&!p.flags?.pendingDeath&&!p.flags?.impelDown&&!/노예|수감/.test(p.job||"");};
// Affiliation, not job title, covers every rank and CP undercover assignments.
const BASE_CHANCE_PERCENT=25, MAX_NEW_EVENT_AGE=30;
const careerChance=p=>({"사이퍼 폴":0,"천룡인":0,"해적":.4,"해군":.3,"혁명군":.4}[p.status]??1)*BASE_CHANCE_PERCENT/100;
function annualChance(p,chance){
 // One draw per age, persisted with the normal life save. Repeated offer/restore
 // calls and changes between eligible affiliations reuse the same draw.
 let roll=p.flags.fanLetterRoll;
 if(roll?.age!==p.age||!Number.isFinite(roll.value)){
  roll={age:p.age,value:(api.random||Math.random)()};
  p.flags.fanLetterRoll=roll;
 }
 return roll.value<chance;
}
// Declining before any run only postpones the invitation. Old declined saves
// are also eligible again, using their recorded event age where available.
const deferred=s=>s?.status==="deferred"||(s?.status==="closed"&&s.outcome==="declined"&&!s.attempts);
function available(){
 if(!free()||globalThis.CompanionDream?.member(player()))return false;
 const p=player(),chance=careerChance(p);
 if(chance===0)return false;
 const s=state();
 if(s&&!deferred(s))return s.status==="open"||s.status==="result";
 if(deferred(s)&&p.age<=(s.deferredAge??p.seenScenes?.[KEY]??p.flags.fanLetterRoll?.age??-1))return false;
 return p.age<=MAX_NEW_EVENT_AGE&&api.news("luffy_departure")&&annualChance(p,chance);
}
// The departure news unlocks the six starting members as a gameplay convention.
const validTargets=()=>targets.filter(([id])=>{
 if(id==="jinbe")return api.news("wano");
 if(id==="brook")return api.news("sabaody")||api.news("return");
 if(id==="franky")return api.news("enies")||api.news("return");
 if(id==="robin")return api.news("crocodile")||api.news("return");
 return api.news("luffy_departure")||api.news("return");
});
const separated=()=>api.news("sabaody")&&!api.news("return");
const reunion=()=>api.news("return")&&!api.news("dressrosa");
const portBody=()=>reunion()?"밀짚모자 해적단이 샤본디 제도에 다시 모였다는 소식이 들린다. 신문에서 보던 그들에게 꼭 한 번 마음을 전하고 싶었다. 편지를 품에 넣고 출항을 앞둔 써니 호를 찾아가 보자. 편지 전달에 도전할 기회는 평생 한 번뿐이다.":separated()?"뿔뿔이 흩어진 밀짚모자 일당 중 한 사람에게 편지를 전할 기회가 생겼다. 응원하는 마음을 담은 편지를 전해 보자. 편지 전달에 도전할 기회는 평생 한 번뿐이다.":"밀짚모자를 쓴 해적의 모험 이야기가 들려온다. 동경하는 해적에게 응원의 편지를 전하고 싶어졌다. 일행을 만날 수 있다는 소문을 듣고 항구를 찾아간다. 편지 전달에 도전할 기회는 평생 한 번뿐이다.";
function offer(){if(!available())return null;return {key:KEY,title:"팬레터 — 작은 마음, 커다란 바다",body:portBody(),tags:["fan letter"],minAge:0,essential:true,callbackValid:available,effect:()=>{if(!state()||deferred(state()))player().flags.fanLetter={status:"open",attempts:0,target:null,inFlight:false};},choices:[
 {title:"동경하는 인물에게 팬레터를 전한다",desc:"항구 횡스크롤 미니게임 · 최대 2회 도전",dialogue:()=>open(),run:()=>{}},
 {title:"편지를 마음속에 간직한다",desc:"아직 도전하지 않았다면 다음 해부터 다시 기회가 생길 수 있다",run:()=>{const s=state();if(s?.status==="result")return commit(s);if(s?.status!=="open")return;if(s.attempts>0){if(result(s,false))commit(s);return;}player().flags.fanLetter={status:"deferred",deferredAge:player().age,attempts:0,target:null,inFlight:false};api.log("팬레터를 마음속에 간직함");}}
 ]};}
function result(s,won){if(s.status!=="open")return false;s.inFlight=false;s.outcome=won?"delivered":"missed";s.status="result";api.save();return true;}
function commit(s){if(s.status!=="result")return false;s.status="closed";if(s.outcome==="delivered"){api.achieve("바다를 향한 작은 마음");api.log(targets.find(x=>x[0]===s.target)[1]+"에게 팬레터를 전함");}else api.log("밀짚모자 일당에게 팬레터를 전하지 못함");return true;}
function recover(s){if(s.status==="open"&&s.inFlight){s.inFlight=false;if(s.attempts>=2)result(s,false);else api.save();}}
function begin(s){if(s.status!=="open"||s.inFlight||s.attempts>=2||!validTargets().some(x=>x[0]===s.target))return false;s.attempts++;s.inFlight=true;api.save();return true;}
function end(s,won){if(!s.inFlight||s.status!=="open")return false;s.inFlight=false;if(won||s.attempts>=2)result(s,won);else api.save();return true;}
// Pure fixed-step model, shared by the browser and regression tests.
function createRun(random=Math.random){return {t:0,lives:3,y:0,vy:0,inv:0,objects:[],spawn:1.9,dist:0,ended:null,random};}
function jump(r){if(r.ended!==null||r.y>0.01)return false;r.vy=370;return true;}
function step(r,dt){
 if(r.ended!==null)return r.ended;
 dt=Math.max(0,Math.min(.05,dt));r.t=Math.min(DURATION,r.t+dt);const speed=155+65*r.t/DURATION;r.dist+=speed*dt;
 if(r.y>0||r.vy>0){r.y+=r.vy*dt;r.vy-=1050*dt;if(r.y<=0){r.y=0;r.vy=0;}}
 r.inv=Math.max(0,r.inv-dt);
 r.spawn-=dt;
 if(r.spawn<=0&&r.t<DURATION-2.4){const type=Math.floor(r.random()*3),dims=[[28,27],[22,33],[24,39]][type];r.objects.push({x:W+12,w:dims[0],h:dims[1],type,hit:false});r.spawn=1.24+r.random()*.46;}
 for(const o of r.objects){o.x-=speed*dt;if(!o.hit&&r.inv===0&&o.x<X+10&&o.x+o.w>X-10&&r.y<o.h-3){o.hit=true;r.lives--;r.inv=1.05;if(r.lives<=0){r.ended=false;return false;}}}
 r.objects=r.objects.filter(o=>o.x+o.w>-5);
 if(r.t>=DURATION){r.ended=true;return true;}return null;
}
let overlay=null,raf=0,owner=null;
function close(){if(raf)cancelAnimationFrame(raf);raf=0;overlay?.remove();overlay=null;owner=null;}
function open(){
 const P=player(),s=state();if(!available()||!s||overlay)return;recover(s);owner=P;
 overlay=document.createElement("div");overlay.id="fanLetterOverlay";overlay.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#07101ee8;display:grid;place-items:center;padding:10px;box-sizing:border-box;";
 overlay.innerHTML='<section role="dialog" aria-modal="true" aria-label="팬레터" style="width:min(100%,650px);max-height:94vh;overflow:auto;box-sizing:border-box;background:#142536;border:2px solid #83b9b7;border-radius:14px;padding:14px;text-align:center;color:#fff"><div style="color:#bce9d7;font-size:11px;letter-spacing:.16em">ONE PIECE · FAN LETTER</div><h2 data-title style="margin:8px 0">팬레터</h2><div data-content></div></section>';document.body.appendChild(overlay);
 const content=()=>overlay.querySelector("[data-content]");
 const title=t=>overlay.querySelector("[data-title]").textContent=t;
 function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.style.cssText="font:inherit;min-height:44px;padding:9px 14px;margin:5px;border:1px solid #9bc8bd;border-radius:9px;color:#fff;background:#245363;cursor:pointer;touch-action:manipulation";b.onclick=fn;return b;}
 function message(t){const x=document.createElement("p");x.style.cssText="line-height:1.5;margin:12px 0;white-space:pre-line";x.textContent=t;content().appendChild(x);}
 function acknowledge(){if(player()!==P){close();return;}if(!commit(s))return;close();api.finish(s);}
 function showResult(){title(s.outcome==="delivered"?"팬레터가 전해졌다":"바다를 향한 작은 마음");content().replaceChildren();const t=targets.find(x=>x[0]===s.target);if(s.outcome==="delivered"){const sp=api.canonSprite(t[0]);if(sp){sp.style.cssText="width:85px;height:110px;object-fit:contain;image-rendering:pixelated";content().appendChild(sp);}message(t[1]+"에게 편지를 건넸다.\n“"+t[2]+"”\n당신의 작은 마음이 바다에 닿았다.");}else message("편지를 전할 기회를 놓쳤다. 편지를 가슴에 꼭 품었다. 전하지 못했지만 그들의 모험을 마음속으로 응원한다.");content().appendChild(button("다음 장면",acknowledge));}
 function fail(){if(s.status==="result"){showResult();return;}title("편지를 아직 전하지 못했다");content().replaceChildren();message("장애물에 막혀 편지를 전할 기회를 놓칠 뻔했다. 마지막으로 한 번 더 달릴 수 있다. (남은 기회 1회)");content().append(button("다시 도전한다",play),button("편지를 간직한다",()=>{result(s,false);showResult();}));}
 function play(){
  if(!begin(s))return;
  title("편지를 전하러 달려라!");content().replaceChildren();
  const hud=document.createElement("div");hud.style.cssText="display:flex;justify-content:space-between;font-weight:bold;font-size:13px;margin:8px 0";
  const canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;canvas.style.cssText="width:100%;height:auto;image-rendering:pixelated;display:block;border:1px solid #9dc8b8;border-radius:7px;touch-action:manipulation";
  const g=canvas.getContext("2d");g.imageSmoothingEnabled=false;
  const r=createRun(),sprite=api.playerSprite(),tap=button("▲ 점프!",()=>jump(r));tap.style.width="94%";tap.style.fontWeight="bold";tap.style.fontSize="20px";
  content().append(hud,canvas,tap);message("화면 터치 또는 스페이스바 · 장애물 3번 충돌 시 실패");
  const key=e=>{if([" ","ArrowUp","w","W"].includes(e.key)){e.preventDefault();if(!e.repeat)jump(r);}};
  overlay.addEventListener("keydown",key);canvas.addEventListener("pointerdown",e=>{e.preventDefault();jump(r);});tap.focus();
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
  function circle(x,y,rad,c){g.beginPath();g.fillStyle=c;g.arc(x,y,rad,0,Math.PI*2);g.fill();}
  function paint(){
   rect(0,0,W,H,"#b8e1e0");rect(0,108,W,66,"#8ebbc0");rect(0,GROUND,W,H-GROUND,"#d5b693");rect(0,GROUND,W,3,"#84694d");
   for(let i=0;i<5;i++){const x=((i*122-r.dist*.22)%610+610)%610-55;rect(x,5,22,153,"#846e52");rect(x+4,5,6,151,"#b2986e");circle(x+10,17,39,"#72b89a");circle(x-12,9,24,"#8ac8a5");}
   for(let i=0;i<11;i++){const x=((i*67-r.dist*.12)%520+520)%520,y=35+(i*31)%95;g.strokeStyle="#edfaff";g.lineWidth=1.5;g.beginPath();g.arc(x,y,4+i%6,0,Math.PI*2);g.stroke();rect(x-2,y-3,2,2,"#fff");}
   for(let i=0;i<22;i++){const x=((i*27-r.dist)%W+W)%W;rect(x,GROUND+12+i%3*10,13,2,"#ae9475");}
   if(!separated()&&r.t>DURATION-5){const x=W-(r.t-(DURATION-5))*57;rect(x,125,104,18,"#74492d");rect(x+7,143,89,7,"#bf8b46");rect(x+54,57,5,71,"#704d35");rect(x+15,64,40,48,"#fff3d3");rect(x+21,69,28,36,"#f5c04d");circle(x+102,121,12,"#d78e29");circle(x+103,121,7,"#fff2a3");}
   for(const o of r.objects){const x=o.x,y=GROUND-o.h;if(o.type===0){rect(x,y,o.w,o.h,"#875637");rect(x+2,y+2,o.w-4,o.h-4,"#b58a53");g.strokeStyle="#795437";g.beginPath();g.moveTo(x+2,y+2);g.lineTo(x+o.w-2,y+o.h-2);g.moveTo(x+o.w-2,y+2);g.lineTo(x+2,y+o.h-2);g.stroke();}else if(o.type===1){rect(x,y+2,o.w,o.h-4,"#a97b42");rect(x+2,y,o.w-4,o.h,"#bd9356");rect(x,y+6,o.w,4,"#59463c");rect(x,y+o.h-10,o.w,4,"#59463c");}else{rect(x+3,y+3,18,6,"#eaf1ed");rect(x+6,y+9,12,10,"#dba77c");rect(x+2,y+19,20,14,"#f4f5e7");rect(x+5,y+33,5,6,"#2f5975");rect(x+14,y+33,5,6,"#2f5975");rect(x+5,y+20,14,3,"#4f8ca3");}}
   const yy=GROUND-r.y; if(!r.inv||Math.floor(r.t*14)%2){const bob=r.y>0?0:Math.sin(r.t*20)*1.5;if(sprite)g.drawImage(sprite, X-20,yy-47+bob,40,47);else{rect(X-8,yy-39,16,15,"#dca47e");rect(X-8,yy-24,16,19,"#c44d50");rect(X-9,yy-5,7,5,"#304760");rect(X+2,yy-5,7,5,"#304760");}rect(X+10,yy-22,12,8,"#fff7d8");rect(X+11,yy-21,9,1,"#c3a379");}
   hud.textContent="♥".repeat(r.lives)+"♡".repeat(3-r.lives)+"  ·  "+Math.ceil(DURATION-r.t)+"초   |   "+Math.floor(r.t/DURATION*100)+"%";
   rect(10,8,W-20,5,"#67858b");rect(10,8,(W-20)*r.t/DURATION,5,"#ffdf7e");
  }
  let last=performance.now();
  function tick(now){if(owner!==P||player()!==P){close();return;}const dt=document.hidden?0:Math.min(.05,Math.max(0,(now-last)/1000));last=now;const outcome=step(r,dt);paint();if(outcome!==null){raf=0;overlay.removeEventListener("keydown",key);end(s,outcome);if(s.status==="result")showResult();else fail();return;}raf=requestAnimationFrame(tick);}
  paint();raf=requestAnimationFrame(tick);
 }
 if(s.status==="result"){showResult();return;}if(s.target){if(s.attempts)fail();else play();return;}
 title("누구에게 편지를 전할까?");message("편지를 전하고 싶은 사람을 골라 주세요. 한 번 정하면 바꿀 수 없습니다.");
 for(const t of validTargets())content().appendChild(button(t[1],()=>{if(s.target)return;s.target=t[0];api.save();play();}));
 content().appendChild(button("돌아가기",close));
}
return {offer,available,open,titleBadge,restore:key=>key===KEY?offer():null,_test:{createRun,jump,step,begin,end,recover,result,commit,targets,validTargets,careerChance}};
});
if(typeof window!=="undefined"&&window.createFanLetter){
 window.FanLetter=window.createFanLetter({player:()=>p,news:id=>canonNewsApplied(id),save:()=>saveGame(false),log:t=>log(t),achieve:t=>achieve(t),playerSprite:()=>window.drawBattleSD?.(p.name,true),canonSprite:id=>window.CanonSD?.copy(id),finish:s=>{
  awaiting=false;const a=lastArchive();if(a){a.pick="팬레터 전하기";a.res=s.outcome==="delivered"?"편지 전달 성공":"편지 전달 실패";}
  normalize();render();finishScene();saveGame(false);
 }});
}
