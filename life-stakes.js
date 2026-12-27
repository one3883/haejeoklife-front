/* 인생의 고비 · 꿈 막대 · 감옥 뒤의 인연 · 가지 않은 길 (일반 모드 전용).
 * - 고비: 29·39·49세(턴 나이)에 한 번씩. 그동안의 동료·원한·선택과 다섯 가지 준비가 승산이 된다. 노예·수감 중이면 풀려난 뒤(4년 안)로 미룬다.
 * - 꿈 막대(#dreamPin): 게임 화면 맨 위에 붙어 꿈·진행률·다음 할 일과 다음 고비의 준비를 늘 보여 준다. 꿈에 닿는 선택지에는 "★ 꿈"을 단다.
 * - 가지 않은 길: 죽은 뒤 세 갈래를 보여 주고, 하나를 다음 인생의 시작 조건으로 고른다(localStorage).
 * 상태: p.flags.crisis={done:{29:{how,won,foe}},shot}, p.flags.fellow={age,level,cap}, p.flags.epithet, p.flags.roadsMissed, p.flags.road={id,seen}.
 * 장면을 만들 때 난수를 쓰지 않는다(저장 복원). 키 접두사 lst_. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const jong=w=>{const c=String(w).replace(/[^가-힣]+$/,"").slice(-1).charCodeAt(0)-0xac00;return c>=0&&c<11172?c%28:0;};
const eul_=w=>w+(jong(w)?"을":"를"),ga_=w=>w+(jong(w)?"이":"가"),wa_=w=>w+(jong(w)?"과":"와");
const skill=n=>{try{return num(skv(n));}catch{return num(P()?.kid?.skills?.[n]);}};
const won=v=>Math.round(v).toLocaleString();
const storyPage=()=>typeof STORY_PAGE!=="undefined"&&!!STORY_PAGE;
const plain=x=>!!x&&!storyPage()&&!x.story&&!x.flags?.storyMode&&!x.flags?.storyFinale?.completed;
const bound=x=>!!x.flags?.impelDown||/노예|수감/.test(x.job||"")||/노예/.test(x.status||"");
const living=(x,f)=>(x.npcs||[]).filter(n=>n?.alive!==false&&!n.dialogueCanonical&&f(n));

/* ══ 1. 인생의 고비 ══ */
const CRISES=[
 {age:29,title:"스물의 끝, 첫 고비",combat:35,know:30,money:1500000,allies:1},
 {age:39,title:"서른의 끝, 두 번째 고비",combat:50,know:42,money:4000000,allies:2},
 {age:49,title:"마흔의 끝, 마지막 고비",combat:65,know:55,money:8000000,allies:3},
];
const GRACE=4,FRIENDS=["동료","단짝","친구","은인","배우자","연인","제자","라이벌"];
const friends=x=>living(x,n=>FRIENDS.includes(n.role)&&num(n.rel)>=60&&num(n.age,20)>=14).sort((a,b)=>num(b.rel)-num(a.rel));
const foes=x=>living(x,n=>n.role==="원수");
const cstate=x=>{x.flags||={};const s=x.flags.crisis||={done:{}};s.done||={};return s;};
const doneOf=(x,age)=>x.flags?.crisis?.done?.[age];
const crisisOk=x=>plain(x)&&!x.flags?.tokiFuture&&x.health>0&&!x.flags?.pendingDeath&&!bound(x)&&x.status!=="천룡인";
const nextCrisis=x=>CRISES.find(c=>!doneOf(x,c.age)&&x.age<=c.age+GRACE)||null;
/* 다섯 가지 준비. 평소의 작은 선택이 여기에 쌓인다. */
function readiness(x,c){
 const a=friends(x).length,f=foes(x).length;
 return [
  {id:"힘",ok:num(x.combat)>=c.combat,text:"전투력 "+Math.floor(num(x.combat))+"/"+c.combat},
  {id:"지혜",ok:num(x.knowledge)>=c.know,text:"지식 "+Math.floor(num(x.knowledge))+"/"+c.know},
  {id:"재물",ok:num(x.money)>=c.money,text:won(num(x.money)/10000)+"/"+won(c.money/10000)+"만 베리"},
  {id:"인연",ok:a>=c.allies,text:"친밀도 60 이상 "+a+"/"+c.allies+"명"},
  {id:"원한",ok:f===0,text:f?"살아 있는 원수 "+f+"명":"원수 없음"},
 ];
}
const LEAN={용기:"front",선량:"bonds",신중:"yield",야심:"front"};
const topTrait=x=>{const e=Object.entries(x.traits||{}).filter(([k,v])=>LEAN[k]&&v>=3).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null;};
function odds(x,c,how){
 const r=readiness(x,c),before=CRISES.filter(k=>k.age<c.age).map(k=>doneOf(x,k.age)).filter(Boolean).pop();
 let v=.2+r.filter(i=>i.ok).length*.1-Math.min(3,foes(x).length)*.04+(before?(before.won?.04:-.03):0);
 v+=how==="front"?(num(x.combat)-c.combat)/250:Math.min(4,friends(x).length)*.045-.06+num(x.relationship)/1000;
 if(LEAN[topTrait(x)]===how)v+=.06;
 return lim(v,.1,.92);
}
/* 원수가 없으면 살아온 자리가 상대를 부른다 */
function foeOf(x,c){
 const prev=CRISES.filter(k=>k.age<c.age).map(k=>doneOf(x,k.age)).filter(d=>d&&!d.won&&d.foeId).pop();
 const list=foes(x),n=list.find(k=>k.id===prev?.foeId)||list.sort((a,b)=>num(a.rel)-num(b.rel))[0];
 if(n)return {name:n.name,id:n.id,line:(prev?.foeId===n.id?"지난 고비에서 당신을 꺾었던 ":"오래전부터 당신에게 이를 갈아 온 ")+ga_(n.name)+" 사람들을 모아 돌아왔습니다."};
 let freed=false;try{freed=worldFreed();}catch{}
 const k=x.status==="해적"?["현상금 사냥꾼 연합","당신에게 배와 이름을 잃은 자들이 현상금 사냥꾼 연합을 꾸려 길목을 막았습니다."]
  :x.status==="해군"?["해적 잔당","당신이 감옥으로 보낸 해적들의 남은 무리가 하나로 뭉쳐 당신을 찾아왔습니다."]
  :x.status==="혁명군"?[freed?"옛 정부의 잔당":"정부의 추적대",(freed?"무너진 정부의 잔당이":"정부의 추적대가")+" 당신의 지난 행적을 끝까지 밟아 은신처를 에워쌌습니다."]
  :x.status==="사이퍼 폴"?["지워진 임무의 생존자들","기록에서 지워진 임무의 생존자들이 당신의 얼굴을 기억하고 찾아왔습니다."]
  :["빚과 앙심을 품은 무리","당신에게 밀려난 경쟁자와 빚을 떠안은 사람들이 한패가 되어 문 앞을 막아섰습니다."];
 return {name:k[0],id:null,line:k[1]};
}
/* 지난 10년에 고른 일 가운데 하나를 불러온다 */
function memory(x){
 let now=x.age;try{now=realAge();}catch{}
 let span=10;try{span=10*Math.max(1,now/Math.max(1,x.age));}catch{}
 const list=(x.eventArchive||[]).filter(e=>e?.pick&&num(e.age)>=now-span&&num(e.age)<now&&!/미룬|미루|넘긴다|하지 않|거절|돌아간|꿈|그만/.test(e.pick)&&String(e.pick).length<=22&&String(e.t||"").length<=34);
 if(!list.length)return "";
 const e=list[(list.length*7+x.age)%list.length],t=String(e.t).replace(/^.*?세 — /,"").replace(/^\[.*?\]\s*/,"");
 return e.age+"세의 '"+t+"'에서 '"+e.pick+"'"+(jong(e.pick)?"을":"를")+" 골랐던 일도 다시 입에 오릅니다.";
}
const pct=v=>Math.round(v*100)+"%";
const toll=x=>Math.max(0,Math.round(num(x.money)*.35));
function crisisScene(x,c=nextCrisis(x)){
 if(!c||!crisisOk(x)||x.age<c.age||x.age>c.age+GRACE||doneOf(x,c.age))return null;
 const foe=foeOf(x,c),r=readiness(x,c),good=r.filter(i=>i.ok),bad=r.filter(i=>!i.ok),al=friends(x).slice(0,3),m=memory(x);
 const valid=()=>P()===x&&crisisOk(x)&&!doneOf(x,c.age);
 const run=how=>()=>{if(valid())settle(x,c,how,foe,how==="yield"?null:Math.random()<odds(x,c,how));};
 return {key:"lst_crisis_"+c.age,essential:true,major:true,minAge:16,title:c.title,callbackValid:valid,
  body:"한 시절이 저무는 해, 미뤄 둔 일들이 한꺼번에 문을 두드립니다. "+foe.line+(m?" "+m:"")+
   (al.length?" 소식을 들은 "+al.map(n=>n.name).join(", ")+(al.length>1?" 같은 이들이":jong(al[0].name)?"이":"가")+" 당신 곁으로 달려옵니다.":" 돌아보니 곁에 달려와 줄 사람이 보이지 않습니다.")+
   "\n\n준비된 것("+good.length+"/5): "+(good.map(i=>i.id).join(" · ")||"없음")+(bad.length?"\n모자란 것: "+bad.map(i=>i.id+"("+i.text+")").join(" · "):""),
  choices:[
   {title:"정면으로 맞서 끝을 낸다",desc:"승산 "+pct(odds(x,c,"front"))+" · 전투력이 돕지만 지면 크게 다친다",run:run("front")},
   {title:"쌓아 온 인연에 기댄다",desc:"승산 "+pct(odds(x,c,"bonds"))+" · 친한 사람이 많을수록 좋지만 함께 다친다",run:run("bonds")},
   {title:"가진 것을 내주고 넘긴다",desc:"다치지 않지만 "+won(toll(x))+" 베리와 이름을 잃는다",run:run("yield")},
  ]};
}
function settle(x,c,how,foe,win){
 const s=cstate(x),gain=[],n=foe.id?(x.npcs||[]).find(k=>k.id===foe.id):null;
 const add=(name,k,v)=>{if(k==="health"&&v<0)v=-Math.min(-v,Math.max(0,num(x.health)-10));if(!v)return;x[k]=num(x[k])+v;gain.push(name+(v>0?" +":" ")+won(v));};
 const crew=friends(x).slice(0,3),rec={how,won:win===true,age:x.age,foe:foe.name,foeId:foe.id};let text;
 s.done[c.age]=rec;
 if(how==="yield"){
  const lost=toll(x);x.money=num(x.money)-lost;gain.push("돈 -"+won(lost));add("명성","reputation",-8);add("행복","happiness",-5);
  text="당신은 가진 것을 내어 주고 길을 열었습니다. "+eul_(foe.name)+" 돌려세웠지만, 셈이 끝난 것은 아닙니다. 다음 고비에도 그 이름을 다시 듣게 될지 모릅니다.";
 }else if(win){
  add("명성","reputation",15);add("행복","happiness",12);try{gainStanding(10);gain.push("평판 +10");}catch{}
  if(how==="front")add("전투력","combat",5);
  else{add("관계","relationship",6);crew.forEach(k=>k.rel=Math.min(100,num(k.rel)+8));}
  if(n){n.role=how==="bonds"?"친구":"라이벌";n.rel=how==="bonds"?45:35;n.lastSeen=x.age;}
  text=how==="front"?"마지막까지 서 있던 사람은 당신이었습니다. "+ga_(foe.name)+" 물러서자 오랫동안 가슴을 누르던 것도 함께 사라집니다."
   :(crew.length?crew.map(k=>k.name).join(", ")+(crew.length>1?" 같은 이들이":jong(crew[0].name)?"이":"가")+" 당신 앞을 막아섰습니다. ":"한 번 스쳐 갔던 사람들이 뜻밖에도 당신 편에 섰습니다. ")+"혼자였다면 넘지 못했을 고비였습니다.";
  text+=n?" "+wa_(n.name)+"의 원한도 여기서 매듭을 짓습니다.":"";
 }else{
  add("건강","health",how==="front"?-22:-12);add("행복","happiness",-10);
  const lost=Math.round(num(x.money)*.15);x.money=num(x.money)-lost;if(lost)gain.push("돈 -"+won(lost));
  if(how==="bonds"){crew.forEach(k=>k.rel=Math.max(0,num(k.rel)-8));if(crew.length)gain.push("동료 친밀도 -8");}
  // 이름 없는 상대에게 지면 그 우두머리가 원수로 남아 다음 고비에 돌아온다
  if(!n&&typeof makeNpc==="function"){const k=makeNpc({role:"원수",age:Math.max(20,num(x.age)-3),job:foe.name+"의 우두머리",power:Math.round(lim(num(x.combat)+5,30,90)),rel:5});rec.foeId=k.id;foe={name:k.name};}
  text="버티고 버텼지만 끝내 무릎이 꺾였습니다. "+ga_(foe.name)+" 당신을 내려다보며 다음을 기약하고 떠납니다. 살아남았으니 이야기는 끝나지 않았습니다. 다시 마주할 날까지 준비할 시간이 남아 있습니다.";
 }
 if(c.age===49&&CRISES.every(k=>doneOf(x,k.age)?.won)){x.flags.epithet="세 고비를 넘은 자";gain.push("별명 '세 고비를 넘은 자'");try{achieve("인생의 세 고비를 모두 넘음");}catch{}}
 try{log(c.title+" — "+(how==="yield"?"가진 것을 내주고 넘김":win?"이겨 냄":"무릎 꿇었으나 살아남음"));}catch{}
 s.shot={at:c.age,title:how==="yield"?"값을 치르고 산 내일":win?"고비 너머의 아침":"무릎 꿇은 날",text:text+"\n\n"+gain.join(" · ")};
 queue(crisisResult(s.shot));
}
const crisisResult=s=>s?{key:"lst_crisis_result_"+s.at,essential:true,minAge:16,title:s.title,body:s.text,choices:null}:null;
const queue=s=>{if(s&&typeof scenes!=="undefined"&&!scenes.slice(sceneIndex+1).some(q=>q?.key===s.key))scenes.splice(Math.min(sceneIndex+1,scenes.length),0,s);};

/* ══ 2. 감옥 뒤의 인연 (impel-down.js가 탈옥했을 때 부른다) ══ */
const FELLOWS=[
 {who:"홍련지옥에서 물을 나눠 준 도둑",job:"도둑",power:28},
 {who:"맹수지옥에서 등을 맞댄 사냥꾼",job:"사냥꾼",power:36},
 {who:"기아지옥에서 빵 반쪽을 건넨 요리사",job:"요리사",power:42},
 {who:"초열지옥의 가마를 함께 지던 거한",job:"격투가",power:50},
 {who:"극한지옥에서 노래로 버티던 검객",job:"검사",power:58},
 {who:"무한지옥의 어둠에서 말을 걸어온 노장",job:"격투가",power:68},
];
function canFellow(x){
 try{return x.age>=16&&x.status!=="해군"&&!root.CompanionDream?.member(x)&&!(typeof shipCrewFull==="function"&&shipCrewFull(x))&&root.CompanionManagement?.canNameExisting?.()!==false;}catch{return false;}
}
function fellowScene(x){
 const f=x?.flags?.fellow;if(!f||f.done||!plain(x)||bound(x))return null;
 const k=FELLOWS[lim(num(f.level,1),1,6)-1],valid=()=>P()===x&&x.flags.fellow&&!x.flags.fellow.done&&!bound(x);
 const nick=()=>{if(!valid())return;f.done=true;x.flags.epithet="지옥을 걸어 나온 자";x.reputation=num(x.reputation)+10;try{gainStanding(8);}catch{}try{log("'지옥을 걸어 나온 자'라는 별명을 얻음");}catch{}};
 return {key:"lst_fellow",essential:true,major:true,minAge:16,title:"함께 넘은 감옥의 문",callbackValid:valid,
  body:"임펠다운의 문이 등 뒤로 멀어집니다. 거친 숨을 고르고 보니 "+ga_(k.who)+" 끝까지 당신을 따라왔습니다. 갈 곳이 없다며 웃는 얼굴 너머로, 살아 나온 죄수의 소문이 벌써 바다를 건너고 있습니다.",
  choices:[
   ...(f.cap?[{title:"함께 가자고 손을 내민다",desc:"새 동료를 얻지만 소문은 둘로 나뉜다",run:()=>{
     if(!valid())return;if(!canFellow(x))return nick();
     f.done=true;const n=makeNpc({role:"동료",age:Math.round(lim(num(x.age)+4,20,50)),aff:x.status==="해적"||x.status==="혁명군"?x.status:"민간인",job:k.job,power:k.power,rel:72});
     registerCompanionNpc(n,"임펠다운 탈옥");x.reputation=num(x.reputation)+2;log(ga_(n.name)+" 감옥 문을 함께 넘어 동료가 됨");}}]:[]),
   {title:"각자의 바다로 헤어진다",desc:"별명 '지옥을 걸어 나온 자'와 명성을 얻는다",run:nick},
  ]};
}
function escaped(level){const x=P();if(!plain(x))return null;x.flags.fellow={age:x.age,level,cap:canFellow(x)};return fellowScene(x);}

/* ══ 3. 가지 않은 길 ══ */
const KEY="opl_next_road_v1";
const was=(x,job)=>x.status===job||x.job===job||!!x.careerMemory?.[job];
const ROADS=[
 {id:"pirate",name:"검은 깃발의 길",ask:/해적이 된다|해적단에 (?:들어|합류|입단)|해적선에 (?:오|탄)|해적으로/,open:x=>!was(x,"해적"),dream:"pirate_king",skills:{항해술:10,무투술:6},line:"해적의 깃발 아래 서 본 적이 없습니다."},
 {id:"navy",name:"정의의 제복",ask:/해군에 (?:지원|입대)|해군 학교에|해군 후보생/,open:x=>!was(x,"해군"),dream:"navy_hero",skills:{무투술:10},stat:["knowledge",4],line:"해군의 제복을 입어 보지 않았습니다."},
 {id:"revo",name:"숨은 불씨",ask:/혁명군/,open:x=>!was(x,"혁명군"),dream:null,skills:{무투술:6},stat:["knowledge",8],line:"세상을 뒤집으려는 이들의 손을 잡지 않았습니다."},
 {id:"sword",name:"한 자루의 검",ask:/검술|검을 (?:배|잡|든)|도장에/,open:x=>num(x.kid?.skills?.검술)<40,dream:"swordsman",skills:{검술:14},line:"검 한 자루에 인생을 걸어 보지 않았습니다."},
 {id:"doctor",name:"낡은 왕진 가방",ask:/의사|의술|진료|약초/,open:x=>num(x.kid?.skills?.의술)<40,dream:"doctor",skills:{의술:14},line:"아픈 사람 곁을 지키는 삶은 남의 일로 두었습니다."},
 {id:"merchant",name:"두꺼운 장부",ask:/장사|투자|상단|거래를/,open:x=>num(x.kid?.skills?.장사)<40&&num(x.money)<200000000,dream:"rich",skills:{장사:14},line:"큰돈을 좇는 삶은 끝내 고르지 않았습니다."},
 {id:"cook",name:"바다 위의 부엌",ask:/요리|주방/,open:x=>num(x.kid?.skills?.요리)<40,dream:null,skills:{요리:14},line:"불 앞에서 누군가의 끼니를 짓는 삶은 스쳐 보냈습니다."},
 {id:"voyage",name:"빈칸 많은 지도",ask:/바다로 나|항해|출항|탐험/,open:x=>new Set(x.visitedSeas||[]).size<5,dream:"world_tour",skills:{항해술:14},line:"아직 밟지 못한 바다가 지도 위에 남았습니다."},
 {id:"family",name:"불 켜진 집",ask:/결혼|청혼|고백|가족과/,open:x=>!(x.npcs||[]).some(n=>["배우자","자녀"].includes(n.role)),dream:"family",skills:{요리:5},stat:["relationship",12],line:"불 켜진 집에서 누군가를 기다리지 않았습니다."},
 {id:"scholar",name:"금서의 서가",ask:/책을|연구|공부|학자|기록을/,open:x=>num(x.knowledge)<70,dream:null,skills:{제작:4},stat:["knowledge",10],line:"세상의 비밀을 책 속에서 좇지 않았습니다."},
];
const roadOf=id=>ROADS.find(r=>r.id===id)||null;
/* 고르지 않은 선택지에서 다른 길의 흔적을 남긴다 */
function chose(x,c,all,title){
 if(!plain(x)||!Array.isArray(all)||all.length<2||x.age<6)return;
 const miss=x.flags.roadsMissed||={};let now=x.age;try{now=realAge();}catch{}
 for(const r of ROADS){
  if(r.ask.test(c.title||""))continue;
  const o=all.find(k=>k!==c&&!k._dreamOption&&k.title!==c.title&&r.ask.test(k.title||"")&&String(k.title).length<=22&&!/않|포기|거절|그만|물러/.test(k.title));
  if(o)miss[r.id]={age:now,pick:o.title,at:String(title||"").replace(/^.*?세 — /,"").slice(0,30)};
 }
}
function untaken(x){
 const seed=[...String(x.name||"")].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,num(x.age)+7);
 return ROADS.filter(r=>r.open(x)&&r.id!==x.flags?.road?.id).map((r,i)=>({r,m:x.flags?.roadsMissed?.[r.id]||null,v:(x.flags?.roadsMissed?.[r.id]?1000:0)+((seed>>>(i%12))*(i+3))%97}))
  .sort((a,b)=>b.v-a.v).slice(0,3);
}
const giftOf=r=>[...Object.entries(r.skills||{}).map(([k,v])=>k+" +"+v),...(r.stat?[({knowledge:"지식",relationship:"관계"})[r.stat[0]]+" +"+r.stat[1]]:[])].join(" · ");
const load=()=>{try{const id=localStorage.getItem(KEY);return roadOf(id)?id:null;}catch{return null;}};
const save=id=>{try{id?localStorage.setItem(KEY,id):localStorage.removeItem(KEY);return true;}catch{return false;}};
function showRoads(x){
 const box=document.getElementById("choices");if(!box||!plain(x)||document.getElementById("untakenRoads"))return;
 const list=untaken(x);if(!list.length)return;
 const wrap=document.createElement("section");wrap.id="untakenRoads";wrap.style.cssText="margin:4px 0 6px;display:grid;gap:8px";
 const h=document.createElement("b");h.textContent="가지 않은 길";h.style.color="var(--gold)";
 const t=document.createElement("div");t.className="small";t.textContent="하나를 고르면 다음 인생이 그 길의 재능을 안고 시작됩니다. 고르지 않아도 됩니다.";wrap.append(h,t);
 const bs=[];
 for(const {r,m} of list){
  const b=document.createElement("button");b.type="button";b.className="choice";b.dataset.road=r.id;b.setAttribute("aria-pressed","false");
  const n=document.createElement("b"),s=document.createElement("small"),g=document.createElement("small");
  n.textContent=r.name;s.textContent=m?m.age+"세, '"+m.at+"'에서 '"+m.pick+"'"+(jong(m.pick)?"을":"를")+" 고르지 않았습니다.":r.line;g.textContent="다음 인생: "+giftOf(r);
  b.append(n,s,g);
  b.onclick=()=>{const on=load()===r.id;save(on?null:r.id);paint();};
  bs.push([b,n,r]);wrap.append(b);
 }
 const paint=()=>{const id=load();for(const [b,n,r] of bs){const on=id===r.id;b.setAttribute("aria-pressed",String(on));b.style.borderColor=on?"var(--gold)":"";n.textContent=(on?"✓ ":"")+r.name+(on?" — 다음 인생으로":"");}};
 paint();
 // '새로운 인생 시작하기'가 이 목록 아래에 묻히지 않게 첫 단추 바로 다음에 둔다
 if(box.firstElementChild)box.firstElementChild.after(wrap);else box.append(wrap);
 if(typeof nextLifePanel==="function")nextLifePanel();
}
function setupNote(){
 const setup=document.getElementById("setup"),old=document.getElementById("nextRoad");old?.remove();
 const r=roadOf(load());if(!setup||!r||storyPage())return;
 const d=document.createElement("div");d.id="nextRoad";d.className="notice";d.style.cssText="margin:0 0 12px;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap";
 const t=document.createElement("span");t.textContent="지난 인생의 가지 않은 길: '"+r.name+"' ("+giftOf(r)+")을 안고 태어납니다.";
 const b=document.createElement("button");b.type="button";b.className="btn secondary";b.textContent="내려놓기";b.onclick=()=>{save(null);d.remove();};
 d.append(t,b);setup.prepend(d);
}
/* 새로 태어난 직후. 랭킹 도전은 모두 같은 조건이어야 하므로 쓰지 않고 남겨 둔다. */
function born(x){
 const r=roadOf(load());if(!r||!plain(x)||x.age!==0||x.flags.road||x.flags.rankingChallenge)return false;
 x.flags.road={id:r.id};
 for(const [k,v] of Object.entries(r.skills||{}))sk(k,v);
 if(r.stat)x[r.stat[0]]=num(x[r.stat[0]])+r.stat[1];
 save(null);document.getElementById("nextRoad")?.remove();
 log("지난 생의 가지 않은 길 '"+r.name+"'의 재능을 안고 태어남 ("+giftOf(r)+")");
 return true;
}
function roadScene(x){
 const st=x?.flags?.road,r=roadOf(st?.id);if(!r||st.seen||!plain(x)||x.age<12||x.age>15||x.flags.tokiFuture)return null;
 const main=Object.keys(r.skills)[0],valid=()=>P()===x&&!x.flags.road.seen;
 return {key:"lst_road",essential:true,minAge:0,title:"처음인데 낯익은 길",callbackValid:valid,
  body:"처음 해 보는 일인데 손이 먼저 움직입니다. 가르쳐 준 사람도 없는데 다음에 무엇을 해야 할지 알 것 같습니다. 꿈에서 몇 번이고 본 '"+r.name+"'이 바로 이런 모습이었습니다. 어디선가 두고 온 약속이 있는 듯 가슴이 뜁니다.",
  choices:[
   {title:"낯익은 길을 따라간다",desc:main+"이 크게 늘지만 또래와 멀어진다",run:()=>{if(!valid())return;x.flags.road.seen=true;x.flags.road.follow=true;sk(main,8);x.relationship=num(x.relationship)-3;log("'"+r.name+"'을 따라가기로 함");}},
   {title:"이번 생은 새로 그린다",desc:"행복하고 벗이 늘지만 길은 흐려진다",run:()=>{if(!valid())return;x.flags.road.seen=true;x.happiness=num(x.happiness)+5;x.relationship=num(x.relationship)+4;log("낯익은 길 대신 새 길을 그리기로 함");}},
  ]};
}

/* ══ 4. 꿈 막대와 꿈 표시 ══ */
/* 꿈마다 도움이 되는 효과(▲ 이름표)와 전용 사건 */
const HELP={
 pirate_king:{up:["전투력","평판","항해술"],key:/^pirate_king_|^dream_trial_pirate_king$/},
 swordsman:{up:["검술","전투력"],key:/^(?:sword_|dream_duel|dream_trial_swordsman$)/},
 navy_hero:{up:["전투력","평판"],key:/^(?:job_navy|admiral_|adm_|dream_trial_navy_hero$)/,only:x=>x.status==="해군"},
 doctor:{up:["의술","지식"]},rich:{up:["돈","장사"],key:/^dream_(?:wealth_|trial_rich$)/},
 world_tour:{up:["항해술"],key:/^(?:voyage$|island_move_offer$)/},family:{up:[],key:/^(?:fam_|birth_|marriage)/},
 romance:{up:[],key:/^dialogue_/},happy:{up:["행복","건강"]},hometown:{up:[],key:/^dream_hometown/},
 cipher_pol:{up:["전투력","지식"],key:/^cp_/},revenge:{up:["전투력"],key:/^dream_(?:revenge_|trial_revenge$)/},
 overthrow:{up:["전투력","지식"],key:/imu/},blades:{up:["검술","전투력"],key:/^blade_/},
 someone_else:{up:["전투력"],key:/^companion_dream_/},fairy_vearth:{up:["지식"],key:/^goro_/},
};
const NO=/않|미룬|미루|거절|포기|단념|그만|물러|돌아간다|넘긴다|사양|피한다|기다린다/;
function helpsDream(c,key="",x=P()){
 const d=x?.dream;if(!plain(x)||!d||d.status!=="진행"||c?._dreamOption)return false;
 const h=HELP[d.id];if(!h||(h.only&&!h.only(x)))return false;
 if(h.key?.test(key))return !NO.test(c.title||"");
 if(!h.up.length)return false;
 let chips=[];try{chips=impactChips(c);}catch{}
 return chips.some(([t,k])=>k==="up"&&h.up.includes(String(t).replace(/^▲ /,"")))||
  h.up.some(u=>new RegExp(u+"[^·,]{0,6}(?:\\+\\d|증가|오른|늘)").test(c.desc||""));
}
/* 안내문에서 가장 가까운 목표 한 줄만 */
function nextGoal(x,g){
 if(!g)return "";
 if(x.dream.id==="swordsman"&&!x.flags.bestSword){
  const ab=x.abilities||[];
  if(!ab.includes("만물의 호흡"))return "다즈 보네스와 결투";
  if(!ab.includes("명도•슈스이"))return "좀비 류마와 결투";
  const r=typeof SWORD_RIVALS!=="undefined"&&SWORD_RIVALS.find(k=>!x.flags.swordRivalWins?.[k.id]);
  return r?wa_(r.name)+" 결투":"미호크와 최종 결투";
 }
 if(x.dream.id==="pirate_king"&&x.status!=="해적")return "해적이 되기";
 if(x.dream.id==="pirate_king"&&x.rankTitle!=="선장")return "해적단 선장이 되기";
 const line=String(g.next||"").split(/(?<=[요다])\.\s*/)[0].replace(/\.$/,"");
 // 안내가 길면 막대에는 모자란 조건 하나만 짧게 보인다(전체 안내는 눌러서 편다)
 return line.length>20?(g.missing||[]).find(m=>m.length<=22&&!/나이/.test(m))||line:line;
}
let openPin=false;
function pin(){
 const game=document.getElementById("game"),x=P();if(!game)return;
 let el=document.getElementById("dreamPin");
 const c=x&&crisisLine(x),show=plain(x)&&x.age>=6&&!(typeof finished!=="undefined"&&finished);
 if(!show){el?.remove();return;}
 if(!el){
  el=document.createElement("details");el.id="dreamPin";el.open=openPin;
  el.append(document.createElement("summary"),document.createElement("div"));
  el.addEventListener("toggle",()=>{if(el.isConnected)openPin=el.open;});game.prepend(el);
 }
 const D=x.dream&&typeof DREAMS!=="undefined"?DREAMS[x.dream.id]:null,sum=el.firstChild,more=el.lastChild;
 const kd=typeof KID_DREAMS!=="undefined"&&KID_DREAMS[x.kid?.dream]?.name;
 let g=null,pr=0;
 if(D){try{g=dreamGuidance();}catch{}try{pr=x.dream.status==="달성"?100:Math.round(lim(num(D.progress()),0,1)*100);}catch{}}
 const name=document.createElement("b"),next=document.createElement("span"),bar=document.createElement("i");
 name.textContent=D?"★ "+D.name.replace(/(?:이|가)? ?되기$|하기$/,"")+" "+(x.dream.status==="진행"?pr+"%":x.dream.status):kd?"☆ 어린 꿈: "+kd:"☆ 아직 꿈을 정하지 않음";
 const goal=bound(x)?x.flags.impelDown?"임펠다운에서 살아 나가기":"자유를 되찾기":D&&x.dream.status==="진행"?nextGoal(x,g):"";
 next.textContent=goal?"다음: "+goal:"";
 const cr=document.createElement("em");cr.textContent=c?c.short:"";
 bar.style.width=pr+"%";bar.setAttribute("aria-hidden","true");
 sum.replaceChildren(name,next,cr,bar);
 const rows=[];const row=(t,ok)=>{const d=document.createElement("div");d.textContent=(ok===true?"✓ ":ok===false?"· ":"")+t;if(ok===true)d.style.color="var(--green)";rows.push(d);};
 const head=t=>{const b=document.createElement("strong");b.textContent=t;rows.push(b);};
 if(g?.next)row("다음 행동: "+g.next);
 if(g?.missing?.length){head("꿈까지 남은 것");g.missing.slice(0,6).forEach(m=>row(m,false));}
 if(c){head(c.head);c.list.forEach(i=>row(i.id+" — "+i.text,i.ok));}
 if(!rows.length)row("스무 살 무렵까지 여러 일을 겪으며 꿈을 찾아보세요.");
 more.replaceChildren(...rows);
}
function crisisLine(x){
 if(x.age<16||x.flags?.tokiFuture||x.status==="천룡인"||bound(x))return null;
 const c=nextCrisis(x);if(!c)return null;
 const list=readiness(x,c),n=list.filter(i=>i.ok).length,left=c.age-x.age;
 return {short:(left>0?"고비 "+left+"년 전":"고비가 눈앞")+" · 준비 "+n+"/5",head:c.title+(left>0?"까지 "+left+"년 (준비할수록 승산이 오릅니다)":""),list};
}

/* ══ 연결 ══ */
function restore(k){
 const x=P();if(!x)return null;let s=null;
 if(k==="lst_fellow")s=fellowScene(x);
 else if(k==="lst_road")s=roadScene(x);
 else if(/^lst_crisis_result_/.test(k))s=crisisResult(x.flags?.crisis?.shot);
 else if(/^lst_crisis_/.test(k))s=crisisScene(x);
 return s?.key===k?s:null;
}
const api={CRISES,ROADS,KEY,readiness,odds,crisisScene,settle,nextCrisis,fellowScene,escaped,chose,untaken,born,roadScene,helpsDream,nextGoal,pin,restore,load,save,setupNote};
root.LifeStakes=api;
if(typeof document==="undefined"||typeof render!=="function")return;
const css=document.createElement("style");
css.textContent=`#dreamPin{position:sticky;top:0;z-index:30;margin:0 0 8px;background:var(--panel);border:1px solid var(--line);border-radius:12px;box-shadow:0 4px 14px #0003;overflow:clip;color:var(--ink)}
#dreamPin summary{position:relative;list-style:none;cursor:pointer;display:flex;flex-wrap:wrap;gap:0 8px;padding:7px 12px 9px;font-size:13px;line-height:1.4}
#dreamPin summary::-webkit-details-marker{display:none}
#dreamPin summary b{color:var(--gold)}
#dreamPin summary span{min-width:0;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:1}
#dreamPin summary em{font-style:normal;color:var(--muted);margin-left:auto;font-size:12px}
#dreamPin summary i{position:absolute;left:0;bottom:0;height:3px;background:var(--gold)}
#dreamPin>div{padding:4px 12px 10px;font-size:13px;max-height:45vh;overflow:auto;border-top:1px solid var(--line)}
#dreamPin strong{display:block;margin-top:6px}
.dream-tag{display:inline-block;font-size:11px;font-weight:700;padding:1px 7px;margin:5px 0 0;border-radius:999px;border:1px solid var(--gold);color:var(--gold)}`;
document.head.append(css);
const safe=(f,d)=>{try{return f();}catch(e){console.warn("Life stakes",e);return d;}};
{const old=render;render=function(){const r=old.apply(this,arguments);safe(()=>{pin();const x=P(),j=document.getElementById("job");if(plain(x)&&x.flags?.epithet&&j)j.textContent+=" · '"+x.flags.epithet+"'";});return r;};}
{const old=chipsHTML;chipsHTML=function(c){const h=old.apply(this,arguments);return safe(()=>{const s=typeof scenes!=="undefined"?scenes[sceneIndex]:null;return helpsDream(c,s?String(sceneKey(s)):"")?'<br><span class="dream-tag">★ 꿈에 도움</span>'+h:h;},h);};}
{const old=buildExtraScenes;buildExtraScenes=function(){const r=old.apply(this,arguments);safe(()=>{const x=P();for(const s of [fellowScene(x),x?.age>=16?crisisScene(x):null])if(s&&!scenes.some(k=>k?.key===s.key))scenes.push(s);});return r;};}
{const old=buildYearScenes;buildYearScenes=function(){const r=old.apply(this,arguments);safe(()=>{const s=roadScene(P());if(s&&!scenes.some(k=>k?.key===s.key))scenes.push(s);});return r;};}
{const old=afterDeath;afterDeath=function(){const x=P(),r=old.apply(this,arguments);safe(()=>showRoads(x));return r;};}
{const old=begin;begin=function(){const r=old.apply(this,arguments);safe(()=>{if(born(P()))render();});return r;};}
{const old=adultDreamIds;adultDreamIds=function(){const r=old.apply(this,arguments);return safe(()=>{const id=roadOf(P()?.flags?.road?.id)?.dream;return id&&P().flags.road.follow&&r.includes(id)?[id,...r.filter(k=>k!==id)]:r;},r);};}
safe(setupNote);
})(typeof window!=="undefined"?window:globalThis);
