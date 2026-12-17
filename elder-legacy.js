/* Ongoing general-mode legacy activities. A single guarded event per visit to
   the hub or per project cycle; state lives in the existing life save. */
(function(root){
"use strict";
const cap=(x,max=100)=>Math.max(0,Math.min(max,Number(x)||0));
const num=x=>Number(x)||0;
const cash=x=>Math.max(0,Math.round(num(x))).toLocaleString("ko-KR")+" 베리";
const gauge=x=>"▰".repeat(Math.round(cap(x)/10))+"▱".repeat(10-Math.round(cap(x)/10))+" "+Math.round(cap(x));
const tiers=["독립 해적","그랜드 라인 해적","신세계 선장","사황","해적왕"];
const bounty=[8000000,90000000,650000000,3200000000,5500000000];
const trials=["해적단을 이끌고 그랜드 라인에 도전","신세계의 거친 바다에서 살아남기","강대한 해적 연합을 꺾어 사황의 자리에 오르기","마지막 섬의 단서를 모아 해적왕에 도전"];
const business={
 dojo:{name:"검술 도장",cost:400000,income:160000,people:"수련생"},
 tavern:{name:"술집",cost:300000,income:120000,people:"단골"},
 shipyard:{name:"조선소",cost:950000,income:280000,people:"고객"},
 orphanage:{name:"고아원",cost:240000,income:0,people:"아이들"},
 school:{name:"학교",cost:350000,income:0,people:"학생"}
};
const titleLabels={king:"해적왕",emperor:"사황",sword:"세계 최강의 검사"};
function eligible(P){
 return !!P&&P.age>=60&&!P.story&&!P.flags?.storyMode&&!P.flags?.storyFinale?.completed&&!P.flags?.cpInfiltration&&!P.flags?.cpDispatch&&!P.flags?.pendingDeath&&!P.flags?.impelDown&&!/노예|수감/.test(P.job||"")&&P.health>0&&P.dream?.status!=="진행";
}
function state(P){
 P.flags||={};const s=P.flags.elderLegacy||={v:1,turn:0,nextAge:P.age,focus:null,pupil:null,business:null,crew:null,visited:[],titles:{},defenses:0,record:[]};
 s.visited||=[];s.titles||={};s.record||=[];return s;
}
const alive=(P,id)=>(P.npcs||[]).find(n=>n.id===id&&n.alive!==false);
const currentClaim=(P,key)=>key==="king"?!!(P.flags?.pirateKingAchieved||P.flags?.raftel):key==="emperor"?!!P.flags?.emperor:!!P.flags?.bestSword;
const titleKeys=P=>["king","emperor","sword"].filter(key=>currentClaim(P,key)||P.flags?.elderLegacy?.titles?.[key]?.lost);
function badge(P){
 const t=P.flags?.elderLegacy?.titles;if(!t)return null;
 const active=["king","emperor","sword"].filter(k=>currentClaim(P,k)&&!t[k]?.lost);
 if(active.includes("king"))return "해적왕";
 if(active.length)return active.map(k=>titleLabels[k]).join(" · ");
 const lost=["king","emperor","sword"].find(k=>t[k]?.lost);return lost?"전 "+titleLabels[lost]:null;
}
function setClaim(P,s,key,lost){
 const t=s.titles[key]||={defenses:0};t.lost=lost;
 if(key==="emperor")P.flags.emperor=!lost;
 if(key==="sword")P.flags.bestSword=!lost;
 // Pirate King is a historical achievement (and Raftel discovery); preserve it
 // for the dream/history/score systems. The current public badge is separate.
 if(!lost)t.defenses++;
}
function createAdapter(A={}){
 const rand=()=>A.random?A.random():Math.random();
 const say=(P,s,line,award)=>{
  s.record.push({age:P.age,text:line});if(s.record.length>40)s.record.shift();
  A.log?.(line);A.chron?.(line);if(award)A.achievement?.(award);
 };
 const news=(line)=>A.news?.(line);
 const canLand=P=>!P.worldMap?.voyage&&!/근해|먼 바다|환승/.test(P.place?.name||"")&&P.place?.name!=="리버스 마운틴";
 const canBusiness=P=>canLand(P)&&(P.status==="민간인"||P.job==="은퇴자");
 const candidates=P=>(P.npcs||[]).filter(n=>n.alive!==false&&n.age/(n.scale||1)>=18&&(n.isCrewCompanion===true||(P.flags?.crewCompanions||[]).includes(n.id)||n.role==="동료"&&n.isCrewCompanion!==false)&&(!n.partyName||n.partyName===P.crew)).sort((a,b)=>num(b.rel)-num(a.rel)).slice(0,3);
 const canTransfer=P=>P.status==="해적"&&P.rankTitle==="선장"&&P.flags?.ownCrew&&!!P.crew&&!!P.vessel&&candidates(P).length>0;
 const visitCandidates=(P,s)=>[...new Set(P.visitedPlaces||[])].filter(n=>n&&!(s.visited||[]).includes(n)&&!/근해|먼 바다|리버스 마운틴|미상|임펠다운|라프텔|페어리 바스/.test(n));
 function updatePupil(P,x,n){
  n.elderLegacyPupil=true;n.power=Math.max(num(n.power),cap(x.skill+x.haki*.35));n.rel=cap(n.rel);
  if(x.rank>=0){n.indep=true;n.mapFollow=false;n.isCrewCompanion=false;n.job="해적";n.aff="해적";n.title=tiers[x.rank];n.rank=tiers[x.rank];n.bounty=bounty[x.rank]}
 }
 function crewOutcome(P,s,x,n,bonus=0,result=null){
  const odds=Math.min(.86,.30+x.power*.006);
  if(result===null?rand()<Math.min(.94,odds+bonus):result){
   x.victories++;x.power=cap(x.power+5);x.bounty+=150000000;
   n.bounty=x.bounty;n.title="선장";n.rank=x.victories>=5?"신세계의 강력한 함대":"신세계 선장";
   news(x.name+"이(가) 세력을 넓힘");say(P,s,x.name+"의 새로운 항해가 성공함");
  }else{x.losses++;x.power=cap(x.power+3);say(P,s,x.name+"이(가) 해전에서 물러나 선박을 수리함");}
  x.nextReport=P.age+3;
 }
 function tick(P){
  const s=P?.flags?.elderLegacy,x=s?.crew;
  if(!s||!x||x.closed||!eligible(P)||s.focus==="crew")return;
  const n=alive(P,x.captain);
  if(!n){x.closed=true;say(P,s,x.captainName+"의 생이 끝났다는 소식을 들음");return;}
  if(P.age>=(x.nextReport??P.age+3)){crewOutcome(P,s,x,n);}
  else if(x.nextReport==null)x.nextReport=P.age+3;
 }
 function scene(P){
  if(!eligible(P))return null;
  const s=state(P);if(P.age<s.nextAge)return null;
  const age=P.age,turn=s.turn,focus=s.focus;
  const valid=()=>eligible(P)&&(!A.current||A.current()===P)&&P.flags.elderLegacy===s&&P.age===age&&s.turn===turn&&s.focus===focus&&P.age>=s.nextAge;
  const done=(next=focus,wait=2)=>{s.focus=next;s.turn++;s.nextAge=P.age+wait};
  const choice=(title,desc,run,cost=0,allowed=()=>true)=>({title,desc,...(cost?{req:{money:cost}}:{}),run:()=>{
   if(!valid()||!allowed()||(cost>0&&num(P.money)<cost))return false;
   // No mutations before a shared battle call; tactical combat can suspend and
   // replay the choice. Costs are only used by noncombat choices.
   if(cost)P.money-=cost;
   run();return true;
  }});
  const menu=()=>choice("다른 활동을 살펴본다","진행 중인 기록은 유지한다.",()=>{done(null,1)});
  const ev=(key,title,body,choices,opts={})=>({key:"saga_elder_"+key+"_"+age+"_"+turn,title,body,choices:choices.filter(Boolean),essential:true,major:true,saga:true,minAge:60,valid,callbackValid:valid,...opts});
  const open=key=>{done(key,0);const next=scene(P);if(next&&A.followUp)A.followUp(next);};
  const pupil=s.pupil&&alive(P,s.pupil.npc);
  if(!focus){
   const choices=[choice(pupil?"제자 "+pupil.name+"의 성장 돕기":"다음 세대의 해적왕을 키운다","수련 · 출항 · 성장 소식",()=>open("pupil"))];
   if(titleKeys(P).length)choices.push(choice("전설에게 도전하는 신세대를 만난다","칭호 방어 또는 되찾기",()=>open("legend")));
   if(s.business||canBusiness(P))choices.push(choice(s.business?s.business.name+" 운영":"새로운 사업을 시작한다","사업 성장 · 수입 또는 지역 공헌",()=>open("business")));
   if((s.crew&&!s.crew.closed)||(!s.crew&&canTransfer(P)))choices.push(choice(s.crew?s.crew.name+"의 소식을 확인한다":"해적단의 다음 선장을 정한다","실제 선장직을 넘기고 해적단을 관찰",()=>open("crew")));
   if(visitCandidates(P,s).length||s.returnTo||s.revisitTarget)choices.push(choice("지나온 바다와 인연을 돌아본다","실제로 방문했던 섬과 인연의 후일담",()=>open("revisit")));
   choices.push(choice("지금은 쉬고 싶다","건강 +4 · 3년 뒤 다시 선택",()=>{P.health=cap(num(P.health)+4);done(null,3)}));
   const recent=s.record.slice(-2).map(r=>r.text).join("\n");
   return ev("hub","새로운 삶의 장","이제 남은 세월을 무엇에 쓸지 정할 수 있습니다."+(recent?"\n\n최근 소식\n"+recent:""),choices);
  }
  if(focus==="pupil"){
   if(!pupil){
    const old=(P.npcs||[]).find(n=>n.alive!==false&&n.role==="제자"&&!n.elderLegacyPupil);
    const accept=n=>{
     if(!n)n=A.makePupil?.();if(!n){done(null,2);return;}
     s.pupil={npc:n.id,skill:Math.max(22,Math.min(45,num(n.power))),haki:5,ship:false,rank:-1,losses:0,attempts:0,successes:0,final:false};
     n.role="제자";n.title="제자";n.rel=Math.max(65,num(n.rel));n.discArt="검술";n.elderLegacyPupil=true;n.indep=false;n.pathChosen=true;
     updatePupil(P,s.pupil,n);say(P,s,n.name+"을(를) 다음 세대의 해적으로 지도하기 시작함");done("pupil",1)
    };
    return ev("pupil_meet","다음 세대의 꿈",old?old.name+"이(가) 스승의 도움을 받아 자신만의 항해를 떠나고 싶다고 합니다.":"열여섯 살의 젊은이가 당신을 찾아와 자신도 해적왕이 되겠다는 꿈을 털어놓습니다.",[
     old&&choice(old.name+"의 꿈을 돕는다","기존 제자 기록 유지",()=>accept(old)),
     choice("젊은이를 제자로 받아들인다","새로운 인연을 실제로 맺는다",()=>accept(null)),menu()]);
   }
   const x=s.pupil,n=pupil;
   const stats=n.name+" · "+(x.rank<0?"출항 전":tiers[x.rank])+"\n검술 "+gauge(x.skill)+"\n패기 "+gauge(x.haki)+"\n현상금 "+cash(x.rank<0?0:bounty[x.rank])+" · 도전 "+x.successes+"승 "+x.losses+"패";
   const train=(type,gain)=>{x[type]=cap(x[type]+gain);n.rel=cap(num(n.rel)+3);updatePupil(P,x,n);say(P,s,n.name+"의 "+(type==="haki"?"패기":"검술")+"이(가) 성장함");done("pupil",2)};
   if(x.rank<0)return ev("pupil_train","제자의 출항 준비",stats+"\n\n스스로 바다를 누빌 수 있도록 준비를 돕습니다.",[
    choice("검술의 기초를 가르친다","검술 +14",()=>train("skill",14)),
    choice("패기를 가르친다","패기 +12",()=>train("haki",12)),
    !x.ship&&choice("제자에게 작은 선박을 마련해 준다","출항 시 유리 · 30만 베리",()=>{x.ship=true;say(P,s,n.name+"에게 출항할 배를 마련해 줌");done("pupil",1)},300000),
    x.skill>=35&&choice("제자의 출항을 허락한다",x.ship?"준비한 배로 출항":"동료와 작은 배를 마련하여 출항",()=>{x.rank=0;updatePupil(P,x,n);news(n.name+" 해적단 출항");say(P,s,n.name+"이(가) 독립 해적으로 출항함");done("pupil",2)}),menu()],{dialogueNpcId:n.id});
   if(x.rank===4){
    if(x.final)return ev("pupil_completed","해적왕의 스승",stats+"\n\n이제 제자는 자신의 시대를 살아가고 있습니다.",[choice("제자의 방문을 반갑게 맞는다","행복 +6 · 관계 +6",()=>{P.happiness=cap(num(P.happiness)+6);n.rel=cap(num(n.rel)+6);done(null,4)}),menu()]);
    return ev("pupil_final","꿈을 이룬 제자의 귀환",stats+"\n\n해적왕이 된 제자가 스승에게 마지막 대련을 청합니다.",[
     P.health>=30&&choice("마지막 대련을 받아들인다","비치명적 실전 전투",()=>{const win=A.battle?.(n.name+" (제자)",-.26,true);x.final=true;n.rel=cap(num(n.rel)+6);say(P,s,win?"해적왕이 된 제자와 대련하여 승리함":"해적왕이 된 제자의 성장을 인정함","두 세대의 마지막 승부");done(null,3)}),
     choice("꿈을 이룬 제자를 축하한다","행복 +10 · 관계 +10",()=>{x.final=true;P.happiness=cap(num(P.happiness)+10);n.rel=cap(num(n.rel)+10);say(P,s,"해적왕이 된 제자와 재회함");done(null,3)})],{dialogueNpcId:n.id});
   }
   const target=trials[x.rank],danger=x.failStreak>=2;
   const chance=cap(28+x.skill*.42+x.haki*.25+(x.ship?10:0)-x.rank*13,93)/100;
   const attempt=(bonus=0,result=null)=>{
    const won=result===null?rand()<Math.min(.94,chance+bonus):result;
    x.attempts++;
    if(won){x.successes++;x.failStreak=0;x.rank++;x.skill=cap(x.skill+6);x.haki=cap(x.haki+4);updatePupil(P,x,n);news(n.name+", "+tiers[x.rank]+" 등극 · 현상금 "+cash(n.bounty));say(P,s,n.name+"이(가) "+tiers[x.rank]+"에 도달함",x.rank===4?"해적왕의 스승":x.rank===3?"사황의 스승":null);}
    else{x.losses++;x.failStreak=num(x.failStreak)+1;x.skill=cap(x.skill+5);x.haki=cap(x.haki+3);updatePupil(P,x,n);say(P,s,n.name+"의 도전이 실패함. 동료들과 물러나 다시 준비 중이다.");}
    done("pupil",2);
   };
   return ev("pupil_voyage",danger?"제자에게 닥친 위기":"제자의 항해 소식",stats+"\n\n다음 목표: "+target+"\n예상 성공률: "+Math.round(chance*100)+"%"+(danger?"\n연이은 실패로 선원들이 위험에 처했습니다.":""),
    [choice("편지로 전략을 조언한다","도전 성공률 +12%p",()=>attempt(.12)),
     choice("추가 물자와 선원을 지원한다","성공률 +23%p · 20만 베리",()=>attempt(.23),200000),
     danger&&P.health>=30&&choice("직접 출항해 제자를 돕는다","실제 비치명적 전투 · 승리 시 위기 극복",()=>attempt(0,!!A.battle?.("제자를 위협하는 신세계의 해적 선장",-.18,false))),
     choice("제자의 스스로의 도전을 믿는다","기본 성공률로 도전",()=>attempt()),menu()],{dialogueNpcId:n.id});
  }
  if(focus==="legend"){
   const keys=titleKeys(P),key=s.legendTarget&&keys.includes(s.legendTarget)?s.legendTarget:keys[0];
   if(!key)return ev("legend_none","도전자가 떠난 뒤","현재 지킬 칭호가 없습니다.",[menu()]);
   if(keys.length>1&&!s.legendTarget)return ev("legend_pick","어떤 칭호를 지킬 것인가","세상에는 여러 명예를 노리는 도전자들이 있습니다.",[...keys.map(k=>choice(titleLabels[k],s.titles[k]?.lost?"잃었던 칭호 탈환":"칭호 방어",()=>{s.legendTarget=k;done("legend",0);A.followUp?.(scene(P));})),menu()]);
   const claim=s.titles[key],lost=!!claim?.lost,challenger=key==="sword"?["신예 검사 라울","검호 에단","검사 리안"][s.defenses%3]:["신세대 해적 선장 레온","검은 돛의 선장 카르덴","신세계의 대선단 선장 노아"][s.defenses%3];
   const name=titleLabels[key],finish=win=>{s.defenses++;setClaim(P,s,key,!win);s.legendTarget=null;if(win){P.reputation=cap(num(P.reputation)+4);say(P,s,name+"의 자리를 "+(lost?"되찾음":"지켜냄"),"새 시대의 도전을 막아냄");}else{P.reputation=cap(num(P.reputation)-6);say(P,s,challenger+"에게 패배하여 현역 "+name+" 칭호를 잃음");news(challenger+", "+name+"의 자리를 차지하다");}done(null,4);};
   return ev("legend_duel",lost?"잃어버린 칭호를 되찾을 기회":"전설의 자리를 노리는 자",challenger+"이(가) "+name+"의 자리를 두고 승부를 청합니다.\n\n방어 성공 "+num(claim?.defenses)+"회 · 현재 "+(lost?"칭호 상실":"칭호 보유"),[
    P.health>=25&&choice(lost?"칭호 탈환전을 치른다":"칭호를 걸고 전투한다","승패에 따라 현재 칭호 변경 · 비치명적",()=>finish(!!A.battle?.(challenger,-.24-Math.min(.15,s.defenses*.025),key==="sword"))),
    choice("승부 대신 이야기를 나눈다","건강을 아끼고 다음에 도전",()=>{P.relationship=cap(num(P.relationship)+3);s.legendTarget=null;done(null,4)}),
    !lost&&choice("이제 칭호를 내려놓는다","달성한 꿈과 과거 업적은 보존",()=>{setClaim(P,s,key,true);s.legendTarget=null;say(P,s,name+"의 현역 칭호를 내려놓음");done(null,4)}),menu()]);
  }
  if(focus==="business"){
   if(!s.business){
    if(!canBusiness(P))return ev("business_unavailable","사업의 터전","민간인이나 은퇴자 신분으로 항구에 있을 때 사업을 시작할 수 있습니다.",[menu()]);
    return ev("business_open","은퇴 후 새로운 일","어떤 사업을 시작하고 싶은지 정합니다.",[...Object.entries(business).map(([id,b])=>choice(b.name+"을(를) 연다","창업 비용 "+cash(b.cost),()=>{if(!canBusiness(P)){done(null,1);return;}s.business={id,name:b.name,place:P.place.name,level:1,people:4,profit:0,visits:0,graduates:0};say(P,s,P.place.name+"에서 "+b.name+"을(를) 시작함");done("business",1)},b.cost,()=>canBusiness(P))),menu()]);
   }
   const x=s.business,b=business[x.id],remote=P.place?.name!==x.place;
   const operate=(direct)=>{x.visits++;x.people=Math.min(100,x.people+(direct?4:2)+x.level);if(b.income){const amount=Math.round((b.income*x.level+(x.people*1800))*(direct?1:.55));P.money+=amount;x.profit+=amount;say(P,s,x.name+" 운영 수익 "+cash(amount));}else{P.reputation=cap(num(P.reputation)+(direct?4:2));if(x.people>=10+x.graduates*6){x.graduates++;say(P,s,x.name+"에서 성장한 "+b.people+"이(가) 독립함",x.graduates===3?"다음 세대의 터전":null);}else say(P,s,x.name+"의 "+b.people+"을(를) 돌봄");}P.happiness=cap(num(P.happiness)+2);done("business",2)};
   const upgrade=Math.round(b.cost*(.5+x.level*.3));
   return ev("business_manage",x.name+" 운영 보고",x.place+" · 시설 수준 "+x.level+"/5\n"+b.people+" "+x.people+"명 · "+(b.income?"누적 수익 "+cash(x.profit):"독립한 세대 "+x.graduates+"회")+"\n\n"+(remote?"현지 직원으로부터 운영 보고가 왔습니다.":"가게에 찾아오는 사람들과 새로운 하루가 시작됩니다."),[
    !remote&&canLand(P)&&choice("직접 운영한다",b.income?"운영 수익":"사람들의 성장 · 명성 상승",()=>operate(true)),
    choice("직원에게 운영을 맡긴다",b.income?"관리 비용을 뺀 수익":"현지의 아이들을 계속 지원",()=>operate(false)),
    x.level<5&&choice("시설을 개선한다","시설 +1 · "+cash(upgrade),()=>{x.level++;x.people=Math.min(100,x.people+5);say(P,s,x.name+"의 시설을 개선함");done("business",2)},upgrade),menu()]);
  }
  if(focus==="crew"){
   if(!s.crew){
    if(!canTransfer(P))return ev("crew_unavailable","바다의 다음 선장","자신의 해적단과 살아 있는 성인 동료가 있어야 선장직을 넘길 수 있습니다.",[menu()]);
    return ev("crew_transfer","선장의 자리에서 내려오다",P.crew+"의 다음 선장을 고릅니다. 선박과 소속 선원들이 새 선장을 따라 항해하며, 당신은 실제로 은퇴합니다. 과거의 업적은 유지됩니다.",[
     ...candidates(P).map(n=>choice(n.name+"에게 선장직을 넘긴다","은퇴 · 선박과 해적단 인계",()=>{
      if(!canTransfer(P)||!candidates(P).some(v=>v.id===n.id)){done(null,1);return;}
      s.crew={name:P.crew,ship:P.vessel.name||P.ship,crewCount:num(P.vessel.crew),captain:n.id,captainName:n.name,power:Math.max(35,num(n.power)),victories:0,losses:0,bounty:Math.max(10000000,Math.round(num(n.bounty))),port:P.place.name,territory:P.territory||null,nextReport:P.age+3};
      A.transferCrew?.(P,n,s.crew);say(P,s,s.crew.name+"의 선장직을 "+n.name+"에게 인계함","해적단의 다음 시대");news(s.crew.name+"의 새 선장 "+n.name);done("crew",2)
     })),menu()]);
   }
   const x=s.crew,n=alive(P,x.captain);
   if(!n&&!x.closed)return ev("crew_end","떠나간 선장의 소식",x.captainName+"의 생이 끝났다는 소식을 들었습니다. 해적단의 독립 활동 기록은 남아 있습니다.",[choice("옛 동료들의 앞날을 응원한다","활동 종료",()=>{x.closed=true;done(null,4)}),menu()]);
   if(x.closed)return ev("crew_closed","항해의 기억",x.name+"의 독립 시대에 관한 마지막 기록입니다.",[menu()]);
   const resolve=(bonus,result=null)=>{crewOutcome(P,s,x,n,bonus,result);done("crew",3)};
   return ev("crew_report","옛 해적단의 소식",x.name+" · 새 선장 "+n.name+"\n"+x.ship+" · 현상금 "+cash(x.bounty)+"\n독립 이후 "+x.victories+"승 "+x.losses+"패\n\n새 선장이 적대 해적단과의 승부를 준비 중입니다.",[
    choice("옛 선장으로서 조언한다","해적단 성공률 +12%p",()=>resolve(.12)),
    choice("수리비와 항해 자금을 보낸다","성공률 +22%p · 30만 베리",()=>resolve(.22),300000),
    P.health>=35&&choice("옛 동료들의 전투를 돕는다","실제 비치명적 전투",()=>{const win=A.battle?.("옛 해적단을 위협하는 해적",-.16,false);resolve(0,!!win)}),
    choice("이제 새 선장의 판단에 맡긴다","독립 활동 기본 판정",()=>resolve(0)),menu()]);
  }
  if(focus==="revisit"){
   const choices=visitCandidates(P,s);
   if(s.returnTo&&P.place?.name!==s.returnTo){
    const dest=s.returnTo;
    return ev("return_pending","옛 섬으로 향하는 길",dest+"을(를) 향하는 항해가 아직 끝나지 않았습니다.",[choice("항해를 계속 기다린다","정상 항해 진행",()=>done("revisit",2)),choice("멀리서 그 섬의 소식을 듣는다","여행 대신 소식을 확인",()=>{s.returnTo=null;s.revisitTarget=dest;done("revisit",0);A.followUp?.(scene(P));}),menu()]);
   }
   const dest=s.returnTo||s.revisitTarget;
   if(!dest){
    const known=choices.slice().reverse().slice(0,3);
    if(!known.length)return ev("revisit_end","기억 속의 항로","지금까지 방문했던 섬들의 소식을 모두 확인했습니다.",[menu()]);
    return ev("revisit_pick","내가 걸어온 바다","실제 방문 기록에 남은 섬에 다시 연락하거나 기존 항로를 이용해 찾아갑니다.",[...known.map(name=>choice(name+"의 소식을 살펴본다","이전에 방문했던 장소",()=>{s.revisitTarget=name;done("revisit",0);A.followUp?.(scene(P));})),menu()]);
   }
   const locals=(P.npcs||[]).filter(n=>n.alive!==false&&n.home===dest&&num(n.rel)>=35).sort((a,b)=>num(b.rel)-num(a.rel)).slice(0,2);
   const island=P.flags?.islandActions?.islands?.[dest],here=P.place?.name===dest;
   const body=dest+"은(는) 오래전 당신이 방문했던 섬입니다."+(island?"\n현재 기록: 번영 "+Math.round(num(island.prosperity))+" · 치안 "+Math.round(num(island.security)):"")+(locals.length?"\n그곳에서 지냈던 인연: "+locals.map(n=>n.name).join(", "):"\n오래된 항해의 기억이 되살아납니다.");
   const finish=(line,award)=>{if(!s.visited.includes(dest))s.visited.push(dest);s.returnTo=null;s.revisitTarget=null;say(P,s,line,award);done(null,2)};
   return ev("revisit_memory",here?"다시 찾은 섬":"옛 섬에서 온 편지",body,[
    !here&&A.canTravel?.(dest)&&choice(dest+"으로 다시 항해한다","기존 항로 사용 · 실제 도착 후 재회",()=>{if(A.travel?.(dest)){s.returnTo=dest;s.revisitTarget=null;done("revisit",1)}else done("revisit",1)}),
    choice(here?"옛 인연과 마을을 찾아본다":"편지로 옛 인연의 안부를 묻는다","관계와 행복 증가 · 실제 방문 기록은 그대로",()=>{locals.forEach(n=>{n.rel=cap(num(n.rel)+7)});P.happiness=cap(num(P.happiness)+6);finish(dest+"의 옛 인연과 소식을 나눔",s.visited.length>=2?"지난 바다의 기억":null)}),
    choice("마을에 필요한 물자를 보낸다","15만 베리 · 지역 공헌",()=>{P.reputation=cap(num(P.reputation)+4);if(island)island.prosperity=cap(num(island.prosperity)+2);finish(dest+"의 주민을 위해 물자를 보냄")},150000),menu()]);
  }
  return ev("reset","남은 삶","새로운 활동을 고를 수 있습니다.",[menu()]);
 }
 return {scene,tick};
}
const api={eligible,state,badge,createAdapter};root.ElderLegacy=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
