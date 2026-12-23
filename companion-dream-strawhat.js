/* 밀짚모자 해적단 — 다른 누군가의 꿈 전용 프로필. */
(function(root,factory){if(typeof module!=="undefined"&&module.exports)module.exports=factory(require("./companion-dream-core.js"));else root.CompanionDreamStrawhat=factory(root.CompanionDreamCore);})(globalThis,function(Core){
"use strict";
return Core.define("strawhat",({state,news,clip,member,done,living,separated})=>{
const CREW="밀짚모자 해적단";
const readyWorld=P=>news(P,"luffy_departure")&&(!news(P,"sabaody")||news(P,"return"));
const port=P=>legs[phase(P)][0];
const ship=P=>tale(P)!=="enies"&&news(P,"enies")||news(P,"return")?"사우전드 써니호":"고잉 메리호";
const separation=P=>news(P,"sabaody")&&!news(P,"return");
const trainingPlaces=["쿠라이가나 섬","웨더리아","보인 열도","루스카이나","토리노 왕국"];
// Representative stops before the next world-news milestone; never fabricate a completed news event.
const legs={
 loguetown:["로그타운","리버스 마운틴","위스키 피크","리틀 가든","드럼섬","알바나"],
 mock:["모크 타운","엔젤 아일랜드","워터 세븐"],
 water:["워터 세븐","스릴러 바크","샤본디 제도"],
 return:["샤본디 제도","어인섬","펑크 해저드","드레스로자 왕도"],
 zou:["조우","홀케이크 아일랜드"],
 wano:["꽃의 도읍","쿠리"],
 egg:["에그헤드"],
 elbaf:["엘바프"],
 // 배에 타고 겪는 사건이 남아 있는 동안 머무는 곳(aboard)
 alabasta:["알바나"],lobby:["에니에스 로비"],reunion:["샤본디 제도"],dress:["드레스로자 왕도"],cake:["홀케이크 아일랜드"],onigashima:["꽃의 도읍"]
};
/* known: 합류할 때 이미 지나간 소식. 그 뒤의 소식은 배 위에서 직접 겪는다(aboard).
 * 예전 저장은 처음 맞춘 해(onYear)까지의 소식을 지나간 것으로 본다. */
const ERAS=["luffy_departure","crocodile","enies","sabaody","return","dressrosa","totland","wano","egghead"];
const seenEras=P=>ERAS.filter(id=>news(P,id));
const aboard=(P,id)=>{const s=state(P);return !!(member(P)&&s.known&&news(P,id)&&!s.known.includes(id));};
// 다음 소식이 나오기 전까지 한 번 겪는 장면. [id, 다음 소식, 머무는 곳, 같은 일을 다룬 원작 개입]
const TALES=[["crocodile","enies","alabasta","alabasta"],["enies","sabaody","lobby"],["return","dressrosa","reunion"],["dressrosa","totland","dress","dress"]];
const tale=P=>TALES.find(([id,next,,arc])=>aboard(P,id)&&!news(P,next)&&!state(P).tales?.[id]&&!(arc&&P.flags?.canonIntervention?.done?.[arc]))?.[0]||null;
// 탁본 단계(3~5)를 그 자리에서 겪는지. 아니면 지난 탁본을 한꺼번에 이어받는다.
const CLUES={3:["dressrosa","totland","zou"],4:["totland","wano","totland"],5:["wano","egghead","wano"]};
const live=(P,step)=>!!CLUES[step]&&aboard(P,CLUES[step][0])&&!news(P,CLUES[step][1]);
const held=P=>{const t=tale(P),step=state(P)?.step||0;return t?TALES.find(x=>x[0]===t)[2]:live(P,4)&&step<=4?"cake":live(P,5)&&step<=5?"onigashima":null;};
const phase=P=>held(P)||(news(P,"egghead")?"elbaf":news(P,"wano")?"egg":news(P,"totland")?"wano":news(P,"dressrosa")?"zou":news(P,"return")?"return":news(P,"enies")?"water":news(P,"crocodile")?"mock":"loguetown");
const crewDefs=[
 ["luffy","몽키 D. 루피","선장 · 격투",19,100,null],["zoro","롤로노아 조로","검사",21,92,null],["nami","나미","항해사",20,54,null],["usopp","우솝","저격수",19,52,null],["sanji","상디","요리사 · 격투",21,90,null],["chopper","토니토니 쵸파","의사",17,58,"crocodile"],["robin","니코 로빈","고고학자",30,73,"crocodile"],["franky","프랑키","조선공",36,72,"enies"],["brook","브룩","음악가 · 검사",90,70,"sabaody"],["jinbe","징베","조타수 · 무투",46,88,"wano"]
];

/* 나 자신이거나 죽었거나 아직 타지 않은 동료는 글과 선택지에 나오지 않는다. */
const SHORT={luffy:"루피",zoro:"조로",nami:"나미",usopp:"우솝",sanji:"상디",chopper:"쵸파",robin:"로빈",franky:"프랑키",brook:"브룩",jinbe:"징베"};
const self=P=>P.flags?.canonLife?.id||"";
const has=(P,id)=>{const d=crewDefs.find(x=>x[0]===id);return !!d&&self(P)!==id&&(!d[5]||news(P,d[5]))&&!P.flags?.[id+"Dead"]&&!(P.npcs||[]).some(n=>n.alive===false&&(n.canonId===id||n.name===d[1]));};
const mates=P=>{const used=new Set();return (...ids)=>{const id=ids.find(x=>has(P,x)&&!used.has(x))||Object.keys(SHORT).find(x=>x!=="luffy"&&has(P,x)&&!used.has(x))||"luffy";used.add(id);return {id,n:SHORT[id]};};};
const luffy=P=>(P.npcs||[]).find(n=>n.alive!==false&&(n.canonId==="luffy"||n.name==="몽키 D. 루피"));
function greeting(P){
 const role=luffy(P)?.role||"";
 if(["ace","sabo"].includes(self(P))||role==="형제")return "루피가 형제인 당신을 보자마자 팔을 길게 뻗어 끌어안습니다.";
 if(/배우자|연인/.test(role))return "루피가 사랑하는 당신을 보자마자 활짝 웃으며 달려옵니다.";
 if(SHORT[self(P)])return "루피가 당신을 뚫어지게 보더니 꼭 자기 동료로 삼겠다고 우깁니다.";
 if(P.flags?.childhoodLuffy)return "어린 시절을 함께 보낸 루피가 당신을 한눈에 알아보고 손을 흔듭니다.";
 if(P.flags?.strawHat==="enemy")return "한때 당신과 맞섰던 루피가 지난 일은 잊었다는 듯 웃으며 다가옵니다.";
 if(P.flags?.knewLuffy||P.flags?.strawHat==="friend"||role)return "전에 만난 적 있는 루피가 당신의 이름을 부르며 달려옵니다.";
 return "밀짚모자를 쓴 청년 루피가 처음 보는 당신에게 고기를 내밀며 웃습니다.";
}

function isCrewFoe(P,foe){
 const text=String(foe||"").trim().replace(/^밀짚모자 해적단의 /,"").replace(/^삼도류 검사 |^['‘]검은다리['’] /,"");
 return /^(?:루피|몽키 D\.? 루피|밀짚모자 루피|사황 루피|루피와 밀짚모자 해적단|밀짚모자 해적단|조로|롤로노아 조로|로로노아 조로|나미|우솝|상디|빈스모크 상디|쵸파|토니토니 쵸파|로빈|니코 로빈|프랑키|브룩|징베)$/.test(text);
}

const names=["루피와 동료가 되기","일당에서 맡을 역할 정하기","동료와 함께 첫 임무 성공","조우의 로드 포네그리프 단서","토트랜드의 로드 포네그리프 단서","와노쿠니의 로드 포네그리프 단서","마지막 로드 포네그리프 확보 (IF)","라프텔을 향한 최후의 항해 (IF)"];
const gates={3:"dressrosa",4:"totland",5:"wano",6:"egghead",7:"egghead"};
const newsNames={dressrosa:"드레스로자",totland:"토트랜드",wano:"와노쿠니",egghead:"에그헤드"};
const requirement=P=>Math.max(P.combat||0,P.knowledge||0);
function stepMissing(P,s,step){
 const missing=[];
 if(step===6&&requirement(P)<55)missing.push("전투력 또는 지식 55 이상");
 if(step===7){if(s.trust<65)missing.push("선장의 신뢰 "+s.trust+"/65");if(requirement(P)<70)missing.push("전투력 또는 지식 70 이상");if((s.stones||[]).length!==4)missing.push("로드 포네그리프 "+(s.stones||[]).length+"/4");}
 return missing;
}
const captainAlive=P=>!P.flags?.luffyDead&&!(P.npcs||[]).some(n=>n.alive===false&&(n.canonId==="luffy"||n.name==="몽키 D. 루피"));
const rubber=P=>P.fruit==="고무고무 열매"||(P.extraFruits||[]).includes("고무고무 열매")||(P.abilities||[]).some(a=>String(a).startsWith("고무고무 열매"));
const livingIssues=P=>[
 ...(!captainAlive(P)?["루피 생존 (사망했다면 진행 불가)"]:[]),
 ...(rubber(P)?["고무고무 열매 능력 미보유"]:[])
];
return {
 crew:CREW,ending:"해적왕의 동료",totalSteps:8,
 living:P=>livingIssues(P).length===0,livingIssues,
 eligible:P=>livingIssues(P).length===0,
 readyWorld,port,ship,separated:separation,trainingPlaces,trainingFallback:"루스카이나",phase,legs,crewDefs,
 ageOffset:P=>news(P,"return")?0:2,
 rosterGate:(P,id)=>id==="chopper"&&["드럼섬","알바나"].includes(P.place?.name)||id==="brook"&&P.place?.name==="스릴러 바크",
 blockedScenes:/^(?:childhood_luffy_reunion$|sanji_meet$|fan_letter(?:_|$)|sword_zoro_|blade_zoro$)/,
 isCrewFoe,names,gates,newsNames,stepMissing,
 warnings:["루피 생존 · 고무고무 열매 금지."],
 requirements:["루피 출항 이후 합류 (샤본디 재집결 대기).","마지막 단서: 전투력 또는 지식 55 이상. 최종: 전투력 또는 지식 70 이상 · 신뢰 65 이상 · 탁본 4개 · 최종전 승리."],
 selectionHint:"루피 생존 · 고무고무 열매 금지",
 livingHint:"자유로운 신분·생존한 루피·원래 시대",separationHint:"흩어진 일당의 수련 및 샤본디 재집결",
 worldHint:P=>news(P,"luffy_departure")?"밀짚모자 해적단의 귀환 소식":"밀짚모자 루피의 출항 소식",
 joinHint:P=>"전용 합류 사건에서 "+Core.ro(port(P))+" 가세요.",
 guidanceStatus:s=>"선장의 신뢰 "+s.trust+"/100 · 항로 단서 "+(s.stones?.length||0)+"/4",
 joinScene:(p,dest,at)=>({tags:["Be my company","Luffy"],sdId:"luffy",title:"다른 누군가의 꿈 — 밀짚모자를 쓴 선장",
  body:(at?greeting(p):dest+"에 밀짚모자 일당의 배가 닿았다는 소식을 들었습니다. "+(luffy(p)||p.flags?.childhoodLuffy?"당신이 잘 아는 루피가 그 배의 선장입니다.":"선장 루피는 만나는 사람마다 친구로 만든다고 합니다."))+" "
   +(news(p,"wano")?"사황이 된 뒤에도 그의 꿈은 여전히 해적왕입니다.":news(p,"return")?"두 해의 수련을 마친 그는 신세계의 끝을 노리고 있습니다.":"이제 막 바다로 나온 그는 해적왕이 되겠다고 큰소리칩니다.")
   +" 이 배에 오르면 온 바다의 해군이 당신의 뒤까지 쫓게 될 것입니다.",
  accept:at?"루피의 동료가 된다":Core.ro(dest)+" 가서 루피의 동료가 된다",desc:"루피와 항해하고 지금 소속을 떠난다",decline:"이번에는 돌아선다",log:"몽키 D. 루피의 동료가 됨 — 밀짚모자 해적단"}),
 onJoin:q=>{q.flags.knewLuffy=true;q.flags.childhoodLuffyReunited=true;q.flags.strawHat="friend";state(q).known=seenEras(q);},
 onYear:P=>{const s=state(P);if(!s.known)s.known=seenEras(P);},
 separationLog:dest=>"쿠마에 의해 일당과 흩어짐 — "+dest+"에서 재집결을 준비한다",
 reunionLog:"샤본디 재집결 — 밀짚모자 일당과 다시 합류",
 travelLog:(dest,stop)=>"밀짚모자 일당과 "+(stop?dest+"에 기항함":Core.ro(dest)+" 항해함"),
 trainingLimit:8,
 trainingScene:(p,s)=>{const n=s.trainingTurns||0,where=p.place?.name||"낯선 섬";
  if(n===0)return {title:"샤본디에서 흩어진 날",body:"샤본디에서 칠무해 쿠마의 손이 닿을 때마다 동료가 한 명씩 사라졌습니다. 정신을 차린 당신은 "+where+"에 홀로 떨어져 있습니다. 루피가 살아 있다면 반드시 다시 모일 것입니다. 그날까지 무엇을 익힐지 정합니다."};
  return n%2?{title:"홀로 보내는 수련의 해",body:where+"에서 맞는 아침이 어느덧 익숙해졌습니다. 신문에는 일당의 소식이 드문드문 실리지만 다시 모이라는 말은 아직 없습니다. 함께 있을 때 지키지 못한 동료들의 얼굴이 떠오릅니다. 올해도 약해지지 않으려고 몸을 일으킵니다."}
   :{title:"다시 모일 날을 기다리며",body:where+"의 바닷가에 앉아 써니호가 있을 샤본디 쪽을 바라봅니다. 동료들도 저마다 어딘가에서 이를 악물고 있을 것입니다. 이제 이 섬에서 배울 것은 많이 남지 않았습니다. 그래도 하루를 헛되이 보내지 않기로 합니다."};},
 statusText:s=>"선장의 신뢰 "+s.trust+"/100 · 로드 포네그리프 "+s.stones.length+"/4",
 extraScene:P=>(state(P)?.step||0)>=2?tale(P):null,
 stepScene({p,s,step,extra,make,later,task,reward,advance,delay,complete,A}){
  // 지거나 물러난 단계는 again에 적고, 다음에는 달라진 말을 앞에 붙인다.
  const hold=q=>{state(q).again=step;delay(q);},told=(text,body)=>(s.again===step?text+" ":"")+body;
  const hurt=(q,n)=>{q.health=Math.max(1,(q.health||0)-n);},sad=(q,n)=>{q.happiness=clip((q.happiness||0)-n);};
  const wise=(title,desc,k,fn)=>({...task(title,desc,q=>{if((q.knowledge||0)<k){A.log("준비가 모자라 다음 기회로 미룸");hold(q);return;}fn(q);}),req:{knowledge:k}});
  const win=(q,foe,base,trust,token)=>{if(!A.battle(foe,base)){hold(q);return false;}if(!advance(q,step,trust,token))return false;A.standing(4);return true;};
  const retreat=title=>task(title,"몸은 지키지만 신뢰를 잃는다",q=>{reward(q,-2,2,2);A.log("맞서지 않고 물러나 다음 기회를 기다림");hold(q);});
  const pick=mates(p);
  if(extra){
   // 큰 싸움의 결말은 원작대로 흘러가므로 져도 되풀이하지 않는다.
   const end=(q,how,text)=>{const x=state(q);(x.tales||(x.tales={}))[extra]=how;A.log(text);delay(q);};
   const fight=(title,desc,foe,base,yes,no)=>task(title,desc,q=>{const ok=A.battle(foe,base);reward(q,ok?8:3,ok?3:1,0);hurt(q,5);if(ok)A.standing(3);end(q,ok?"won":"hurt",ok?yes:no);});
   const think=(title,desc,k,text)=>({...task(title,desc,q=>{if((q.knowledge||0)<k)return;reward(q,6,0,3);sad(q,6);end(q,"wise",text);}),req:{knowledge:k}});
   if(extra==="crocodile"){const a=pick("zoro","sanji");return make("사막의 왕국을 건 싸움",(self(p)==="vivi"?"당신의 나라 알라바스타의":"알라바스타의")+" 수도 알바나에서 왕국군과 반란군이 맞부딪칩니다. 싸움을 꾸민 칠무해 크로커다일은 루피가 맡기로 했습니다. "+Core.iga(a.n)+" 길을 막는 간부들을 가리키고, 광장 어딘가에서는 숨겨진 폭탄이 터질 때를 기다립니다.",a.id,[
     fight(Core.wa(a.n)+" 간부들을 막는다","길은 열리지만 다칠 수 있다","바로크 워크스의 간부",.05,"알바나에서 바로크 워크스의 간부를 쓰러뜨림","알바나에서 간부에게 밀렸지만 루피가 이김"),
     think("숨겨진 폭탄을 찾아낸다","많은 이를 살리나 마음을 졸인다",35,"알바나 광장에 숨겨진 폭탄을 찾아냄")]);}
   if(extra==="enies"){
    const me=self(p)==="robin",who=me?"당신":has(p,"robin")?"로빈":"프랑키",a=pick(...["zoro","sanji"]);
    return make("에니에스 로비의 종소리",(me?"세계정부에 붙잡힌 당신을 되찾으려고 일당이 에니에스 로비로 쳐들어옵니다.":"세계정부에 끌려간 "+Core.eul(who)+" 되찾으려고 일당이 에니에스 로비로 쳐들어갑니다.")+" 루피는 사법의 탑에 걸린 정부의 깃발을 불태우라고 외칩니다. 부서져 가는 고잉 메리호가 마지막 힘을 다해 바다를 건너옵니다.",me?"luffy":who==="로빈"?"robin":a.id,[
     fight(me?"사슬에 묶인 채 맞서 싸운다":Core.wa(a.n)+" 탑으로 길을 연다","동료를 구하지만 크게 다친다","사이퍼 폴 CP9와 정부의 병사들",-.02,"에니에스 로비에서 길을 열고 고잉 메리호를 떠나보냄","힘에 부쳤지만 메리호가 일당을 구해 냄"),
     me?task("살고 싶다고 외친다","마음을 털어놓고 눈물을 쏟는다",q=>{reward(q,10,0,0);hurt(q,3);end(q,"cry","살고 싶다고 외쳐 일당의 품으로 돌아옴");}):think("사슬을 풀 열쇠를 찾아낸다","빨리 구하지만 홀로 쫓긴다",40,"사슬의 열쇠를 찾아 "+Core.eul(who)+" 풀어 줌")]);
   }
   if(extra==="return"){const a=pick("nami","franky","usopp"),b=pick("zoro","sanji");return make("샤본디에서 다시 모인 날","오랜 수련을 마친 동료들이 저마다 달라진 모습으로 샤본디에 돌아옵니다. 하지만 루피의 이름을 팔고 다니던 가짜 일당 때문에 해군이 섬을 에워쌌습니다. "+Core.eun(a.n)+" 써니호를 띄울 준비를 마치고 당신을 부릅니다.","luffy",[
     fight(Core.wa(b.n)+" 포위망을 뚫는다","실력을 뽐내지만 다칠 수 있다","샤본디를 에워싼 해군",.08,"다시 모인 일당과 해군의 포위망을 뚫음","해군에 밀렸지만 동료들이 끌어올려 줌"),
     task("써니호를 먼저 띄운다","모두 태우지만 숨 돌릴 틈이 없다",q=>{reward(q,6,0,3);hurt(q,3);end(q,"sail","써니호를 띄워 다시 모인 일당을 태움");})]);}
   if(extra==="dressrosa"){const a=pick("zoro","usopp","robin","franky");return make("새장에 갇힌 드레스로자","칠무해 도플라밍고의 실이 드레스로자를 새장처럼 둘러싸고 조금씩 조여 옵니다. 루피가 왕궁 꼭대기로 달려가는 사이 거리에는 달아날 곳 없는 사람들이 몰려듭니다. "+Core.eun(a.n)+" 당신에게 등을 맡기겠다고 합니다.",a.id,[
     fight(Core.wa(a.n)+" 간부들을 막는다","이름을 얻지만 크게 다친다","돈키호테 패밀리의 간부",-.04,"드레스로자에서 돈키호테 패밀리의 간부를 꺾음","간부에게 밀렸지만 루피가 새장을 거둠"),
     think("사람들을 새장 가운데로 이끈다","많은 이를 살리나 공은 놓친다",50,"조여 오는 새장에서 사람들을 살려 냄")]);}
   return null;
  }
  if(step===1){const a=pick("zoro","sanji","jinbe"),b=pick("nami","robin","usopp"),c=pick("sanji","usopp","chopper");
   return make("써 내려가는 나만의 역할","루피는 무엇을 잘하든 상관없다며 배에서 하고 싶은 일을 맡으라고 합니다. "+Core.eun(a.n)+" 연습용 무기를 던져 주고, "+Core.eun(b.n)+" 항로가 적힌 종이를 흔들어 보입니다. 첫 대답이 이 배에서 당신의 자리를 정할 것입니다.","luffy",[
    task(Core.wa(a.n)+" 대련한다","전투를 맡지만 멍이 가시지 않는다",q=>{state(q).role="전투원";reward(q,0,4,0);advance(q,step,10);hurt(q,4);}),
    task(Core.wa(b.n)+" 항로를 살핀다","항해를 맡지만 밤잠을 줄인다",q=>{state(q).role="항해 보조";reward(q,0,0,4);advance(q,step,10);hurt(q,3);}),
    task(Core.wa(c.n)+" 식량을 관리한다","살림을 맡지만 루피를 말려야 한다",q=>{state(q).role="보급 담당";reward(q,0,1,3);advance(q,step,10);sad(q,5);}),later]);}
  if(step===2){const a=pick("zoro","sanji"),b=pick("nami","jinbe","usopp"),king=news(p,"wano");
   return make(king?"사황의 목을 노리는 배":"동료를 지키는 첫 임무",told("지난번에 놓친 해적들이 다시 나타났습니다.",
     (king?"사황이 된 루피의 목을 노리는 해적선이 밤바다에서 일당을 덮칩니다.":"항해하던 일당의 배를 낯선 해적선이 덮칩니다.")+" 루피가 적의 선장에게 날아간 사이 선원들이 갑판으로 넘어옵니다. "+Core.eun(b.n)+" 배를 돌릴 곳을 찾고 있습니다. 당신이 처음으로 맡은 싸움입니다."),a.id,[
    task("갑판에 오른 적을 막는다","신뢰를 얻지만 다칠 수 있다",q=>win(q,"밀짚모자 해적단을 습격한 해적",.18,12)),
    wise(Core.wa(b.n)+" 퇴로를 찾는다","배는 지키지만 공은 작다",35,q=>{if(advance(q,step,10))reward(q,0,0,2);}),retreat("선실로 물러난다")]);}
  if(step>=3&&step<=5&&!live(p,step)){
   // 겪지 못했거나 놓친 탁본은 한 번에 이어받는다.
   let last=step;while(CLUES[last+1]&&news(p,CLUES[last+1][0])&&!live(p,last+1))last++;
   const a=pick("robin","brook","nami"),where={3:"조우",4:"토트랜드",5:"와노쿠니"},names=[];for(let i=step;i<=last;i++)names.push(where[i]);
   const take=(q,trust)=>{const x=state(q);if(x.step!==step)return false;for(let i=step;i<last;i++)if(!x.stones.includes(CLUES[i][2]))x.stones.push(CLUES[i][2]);x.step=last;return advance(q,last,trust,CLUES[last][2]);};
   return make("지난 항해가 남긴 탁본",Core.iga(a.n)+" 일당이 "+names.join(", ")+"에서 얻은 붉은 돌의 탁본을 꺼내 보입니다. 라프텔로 가는 길을 가리키는 네 단서 가운데 일부입니다. 싸움을 함께 겪은 종이는 물에 젖고 귀퉁이가 찢겼습니다. "+Core.eun(a.n)+" 이제 당신도 함께 지켜 달라고 합니다.",a.id,[
    task("흐려진 글자를 옮겨 적는다","배움은 크지만 눈이 상한다",q=>{if(take(q,8)){reward(q,0,0,4);hurt(q,4);}}),
    task("얻은 이야기를 밤새 듣는다","정은 깊어지지만 잠을 못 잔다",q=>{if(take(q,11)){reward(q,0,0,1);hurt(q,3);}}),later]);
  }
  if(step===3){const a=pick("robin","nami"),b=pick("chopper","brook","sanji");return make("조우에서 이어받은 약속",told("숲에 숨은 적들이 아직 물러가지 않았습니다.","걸어 다니는 코끼리 섬 조우는 백수 해적단이 휩쓸고 간 자리로 폐허가 되었습니다. 그래도 밍크족은 끝까지 비밀을 지켜 냈습니다. 고마움의 표시로 그들이 붉은 돌이 있는 곳을 보여 줍니다. 숲에는 아직 적이 남아 있습니다."),a.id,[
    task("숲에 남은 적을 쫓아낸다","믿음을 얻지만 다칠 수 있다",q=>win(q,"숲에 남은 백수 해적단",.04,11,"zou")),
    wise(Core.wa(a.n)+" 돌의 글을 본뜬다","배움은 크지만 눈이 상한다",45,q=>{if(advance(q,step,8,"zou")){reward(q,0,0,4);hurt(q,4);}}),
    task(Core.wa(b.n)+" 다친 이들을 돌본다","모두를 살리나 며칠을 새운다",q=>{if(advance(q,step,7,"zou")){q.relationship=clip((q.relationship||0)+4);hurt(q,6);}})]);}
  if(step===4){const kin=p.family==="샬롯 패밀리"||["katakuri","pudding"].includes(self(p)),a=pick("brook","nami","chopper");return make("과자의 성에서 훔칠 탁본",told("한 번 들킨 뒤로 성의 경비가 두 배로 늘었습니다.",
     (self(p)==="sanji"?"사황 빅맘의 성은 당신을 억지로 앉힌 결혼식 준비로 떠들썩합니다.":has(p,"sanji")?"사황 빅맘의 성은 상디를 억지로 앉힌 결혼식 준비로 떠들썩합니다.":"사황 빅맘의 성은 큰 다과회 준비로 떠들썩합니다.")+" "+Core.eun(a.n)+" 손님들이 북적이는 틈에 보물고 깊숙이 있는 붉은 돌을 본뜨자고 합니다. "+(kin?"당신은 나고 자란 집의 문지기들을 속여야 합니다.":"들키면 토트랜드의 모든 과자 병사가 달려들 것입니다.")),a.id,[
    task("성 앞에서 병사들을 끌어낸다","틈은 벌지만 크게 다칠 수 있다",q=>win(q,"홀케이크 성의 병사들",-.03,12,"totland")),
    wise(Core.wa(a.n)+" 보물고에 숨어든다","탁본은 얻지만 간이 졸아든다",55,q=>{if(advance(q,step,9,"totland")){reward(q,0,0,4);sad(q,8);}}),retreat("숲에 숨어 틈을 엿본다")]);}
  if(step===5){const a=pick("robin","jinbe","franky"),b=pick("zoro","sanji");return make("오니가시마의 붉은 돌","와노쿠니의 운명을 건 전쟁이 오니가시마에서 벌어집니다. 루피는 옥상에서 사황 카이도와 맞서고 성 안에서는 불길이 번집니다. "+Core.eun(a.n)+" 불타는 성 지하에 세 번째 붉은 돌이 있다고 알려 줍니다. 당신이 움직일 차례입니다.",a.id,[
    task(Core.wa(b.n)+" 간부들을 막는다","이름을 떨치지만 크게 다친다",q=>{const ok=A.battle("백수 해적단의 간부",-.08);if(advance(q,step,ok?12:6,"wano")){hurt(q,8);if(ok)A.standing(4);A.log(ok?"오니가시마에서 백수 해적단의 간부를 꺾음":"간부에게 밀렸지만 일당이 전쟁에서 이김");}}),
    wise("불타는 지하에서 돌을 본뜬다","배움은 크지만 연기를 마신다",60,q=>{if(advance(q,step,9,"wano")){reward(q,0,0,4);hurt(q,7);}}),
    task("다친 사무라이들을 옮긴다","목숨을 살리고 공은 놓친다",q=>{if(advance(q,step,7,"wano")){q.relationship=clip((q.relationship||0)+5);hurt(q,3);}})]);}
  if(step===6){const a=pick("robin","nami");
   if(requirement(p)<55)return make("마지막 단서를 향한 준비","네 번째 붉은 돌은 몸에 화상을 입은 남자가 지킨다고 합니다. 그의 배에 다가간 자는 모두 소용돌이에 삼켜졌습니다. "+Core.eun(a.n)+" 지금의 당신에게는 위험한 길이라며 말립니다. 전투력이나 지식을 더 길러야 합니다.",a.id,[later,
     task(Core.wa(a.n)+" 단서를 연구한다","배움은 크지만 한 해가 늦어진다",q=>{reward(q,0,0,5);hold(q);})]);
   return make("IF — 마지막 로드 포네그리프",told("지난번에 밀려난 바다로 다시 나왔습니다.","화상 입은 남자의 검은 배가 엘바프 앞바다에 나타났습니다. 그가 지키는 네 번째 붉은 돌을 노리고 이름난 해적들도 몰려듭니다. 소용돌이가 배들을 하나씩 삼키는 가운데 루피는 신이 나서 뱃머리로 뛰어오릅니다."),a.id,[
     task("일당과 경쟁 해적들을 뚫는다","단서는 얻지만 다칠 수 있다",q=>win(q,"마지막 로드 포네그리프를 노리는 해적 연합",-.15,10,"last")),
     wise("소용돌이를 읽어 앞질러 간다","싸움은 피하나 배가 크게 상한다",75,q=>{if(advance(q,step,8,"last"))hurt(q,10);}),retreat("소용돌이 밖으로 물러난다")]);}
  if(step===7){const a=pick("nami","robin","jinbe");
   if(requirement(p)<70||s.trust<65||s.stones.length!==4)return make("꿈을 앞둔 마지막 준비","네 개의 탁본을 겹치자 마지막 섬의 자리가 드러납니다. 하지만 그 바다에는 가장 강한 해적들만 모여듭니다. 루피는 당신이 힘을 기르고 일당의 믿음을 얻을 때까지 기다리겠다며 고기를 구웁니다.","luffy",[
     task("동료들과 함께 준비한다","고루 늘지만 한 해가 늦어진다",q=>{reward(q,5,3,3);hold(q);}),later]);
   return make("IF — 선장의 꿈을 이루는 날",told("지난번에 막혔던 뱃길로 다시 나섭니다.",Core.iga(a.n)+" 마지막 섬으로 향하는 뱃길을 그려 냈습니다. 써니호가 닻을 올리자 원피스를 노리는 해적 연합이 앞을 막아섭니다. 루피는 밀짚모자를 눌러쓰고 모두 함께 라프텔로 가자고 외칩니다. 이 바다만 넘으면 꿈의 끝입니다."),"luffy",[
     task("루피와 마지막 항로를 뚫는다","꿈을 이루지만 목숨을 걸어야 한다",q=>{if(!A.battle("라프텔을 노리는 해적 연합",-.28)){hold(q);return;}if(!A.arrive("라프텔")){hold(q);return;}if(advance(q,step,15)){complete(q);A.news("IF — 몽키 D. 루피가 해적왕이 되었다. "+Core.eun(q.name)+" 그의 동료로 라프텔에 도달했다.");}}),retreat("뱃머리를 돌려 물러난다")]);}
  return null;
 },
 dailyScene:p=>{const a=mates(p)("usopp","franky","chopper");return {title:ship(p)+"에서 보내는 하루",body:state(p)?.completed?"해적왕의 배가 된 "+ship(p)+"에는 온 바다에서 편지와 도전장이 날아듭니다. 루피는 읽지도 않고 고기부터 찾고, "+Core.eun(a.n)+" 모험담을 잔뜩 부풀려 들려줍니다. 꿈을 이룬 뒤에도 일당은 다음에 갈 섬을 두고 다툽니다."
  :"모처럼 바람이 잔잔해 일당이 갑판에서 저마다 시간을 보냅니다. 루피는 뱃머리에 앉아 다음 섬을 기다리고, "+Core.eun(a.n)+" 새 발명품을 자랑합니다. 싸움이 없는 날의 배는 웃음소리로 시끄럽습니다. 당신은 누구와 하루를 보낼지 고릅니다.",tags:["Luffy"],sdId:"luffy"};},
 duties:({p,finish,choice,guarded,valid})=>{
  const pick=mates(p),a=pick("zoro","sanji","jinbe"),b=pick("nami","robin","brook"),c=pick("sanji","chopper","brook"),d=pick("usopp","chopper","nami");
  const cost=(q,k,n)=>{q[k]=k==="health"?Math.max(1,(q[k]||0)-n):clip((q[k]||0)-n);};
  return [
   choice(Core.wa(a.n)+" 함께 수련한다","강해지지만 멍이 든다",guarded(valid,q=>{finish(q,2,3,0);cost(q,"health",3);})),
   choice(Core.wa(b.n)+" 해도를 정리한다","배움이 크지만 눈이 침침하다",guarded(valid,q=>{finish(q,2,0,3);cost(q,"health",2);})),
   choice(Core.wa(c.n)+" 식탁을 차리고 쉰다","몸은 쉬지만 배우는 것은 없다",guarded(valid,q=>{q.health=clip(q.health+6);finish(q,2,0,0);})),
   choice(Core.wa(d.n)+" 장비를 손본다","고루 늘지만 쉴 틈이 없다",guarded(valid,q=>{finish(q,2,1,2);cost(q,"happiness",4);})),
   choice(state(p)?.completed?"해적왕 루피와 모험을 돌아본다":"루피와 모험 이야기를 나눈다","마음은 통하지만 수련을 거른다",guarded(valid,q=>finish(q,3,0,0))),
   ...(news(p,"enies")&&has(p,"franky")&&!/franky/.test([a,b,c,d].map(x=>x.id).join())?[choice("프랑키와 써니호를 점검한다","배를 익히지만 손을 데기 쉽다",guarded(valid,q=>{finish(q,2,0,3);cost(q,"health",3);}))]:[])
  ];}
};
},{legacy:true});
});
