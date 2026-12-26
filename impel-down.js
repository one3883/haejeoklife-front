/* 임펠다운: 수감 상태는 p.flags.impelDown에 저장. 일반 사건과 분리한다.
 * 수감은 길어도 3년(TERM)이다. 그 안에 탈옥하지 못하면 마지막 해에 "처형대 앞의 세 갈래"에서 탈옥·거래·처형 중 하나로 끝난다.
 * 그 전에는 환경만으로 죽지 않는다(건강 5 아래로 내려가지 않고 사망 판정도 없다. 75세 이상 노환은 예외). */
(() => {
"use strict";
const prison=()=>p && p.flags && p.flags.impelDown;
const place={name:"임펠다운",country:"세계정부",sea:"그랜드라인"};
const names=["","홍련지옥","맹수지옥","기아지옥","초열지옥","극한지옥","무한지옥"];
const hazards=["","칼날 나무 사이의 노동","맹수의 울음","물 한 모금","끓어오르는 열기","얼어붙은 감방","빛 없는 독방"];
const fields=["job","status","careerTrack","careerStartAge","rankTitle","rankLevel","place","sea","ship","crew","focus"];
const event=(key,title,body,choices)=>({key:"impel_"+key,essential:true,tags:[["arrival","escaped"].includes(key)?"Impel Down":"prison"],title,body,choices});
const choice=(title,desc,run)=>({title,desc,run});
const note=(key,title,body)=>event(key,title,body,null);
const TERM=3;
const hp=n=>{p.health=n<0?Math.max(Math.min(p.health,5),p.health+n):p.health+n;};
const happy=n=>{p.happiness+=n;};
const active=()=>!!prison();
function level(){
 const b=p.bounty||0;
 return p.flags.emperor||b>=500000000||p.combat>=90?6:b>=100000000||p.combat>=75?5:b>=50000000?4:b>=30000000?3:b>=10000000?2:1;
}
function enter(foe){
 const old={};for(const k of fields)old[k]=p[k]??null;
 const s={old,level:level(),age:p.age,plan:0,allies:0,hidden:false,seen:{},foe,savedBounty:p.bounty||0,savedBountyIssued:!!p.bountyIssued};
 p.flags.impelDown=s;
 p.bounty=0;p.bountyIssued=false;
 p.job=p.status=p.rankTitle="수감자";p.careerTrack=null;p.rankLevel=0;p.careerStartAge=null;
 p.place={...place};p.sea=place.sea;p.ship=null;p.crew=null;p.focus="감옥에서 단련";
 p.health=Math.max(12,p.health);delete p.flags.deathCause;
 scenes.splice(sceneIndex+2);
 scenes.push(note("arrival","임펠다운 수감 — LEVEL "+s.level,foe+"에게 붙잡혀 "+names[s.level]+"에 수감되었습니다. 동료와 이전 경력은 보존됩니다. 처형까지 남은 시간은 길어야 "+TERM+"년입니다. 그 안에 협력자를 모으고 탈옥을 준비해야 합니다."));
 log("임펠다운 LEVEL "+s.level+"에 수감됨");
}
function release(){
 const s=prison();if(!s)return null;
 for(const k of fields)p[k]=s.old[k];
 if(p.place) p.place=places.find(x=>x.name===p.place.name)||p.place;
 p.bounty=s.savedBounty??p.bounty??0;p.bountyIssued=s.savedBountyIssued??(p.bounty>0);
 delete p.flags.impelDown;
 return s;
}
function escape(route){
 const s=release();if(!s)return;
 achieve("임펠다운 탈옥");log(route+"로 임펠다운 탈옥");
 const reunionHint=window.WorldMap?.hancockReunionHint?.(npcById(p.spouseId));
 scenes.splice(sceneIndex+1, scenes.length, note("escaped","임펠다운 탈옥 성공","자유를 되찾았습니다. 기존 직업과 소속으로 돌아가며 수감 전 현상금이 복구되었습니다."+(reunionHint?"\n\n"+reunionHint:"")));
 const fellow=window.LifeStakes?.escaped(s.level);if(fellow)scenes.push(fellow);
}
const chanceOf=(s,bonus)=>Math.max(.05,Math.min(.85,.38-s.level*.055+p.combat*.003+s.plan*.055+s.allies*.035+bonus));
function attempt(route,bonus){
 const s=prison();if(Math.random()<chanceOf(s,bonus)){escape(route);return;}
 hp(-8-s.level*3);happy(-5);s.plan=Math.max(0,s.plan-2);
 scenes.splice(sceneIndex+1,0,note("failed","탈옥 실패","간수에게 발각되어 다시 감방으로 끌려왔습니다."));
 log("임펠다운 탈옥 실패");
}
window.ImpelDownCapture=foe=>{if(!active())enter(foe);};
window.attemptSignalEscape=()=>{if(active())attempt("동료와의 암호 탈옥",.24);};
const oldBattle=battle;
battle=function(info){
 const eligible=p&&!active()&&(["해적","혁명군"].includes(p.status)||(p.status==="민간인"&&hasIssuedBounty(p)))&&!worldFreed()&&!info.nonFatal;
 const foe=String(info.foe||"");
 const arrest=/해군|세계정부|현상금 사냥꾼|사이퍼 폴|CP[0-9]|아카이누|키자루|후지토라|아오키지|센고쿠|스모커|롭 루치|사카즈키|볼사리노|잇쇼/.test(foe)||/해군·정부/.test(info.death?.type||"");
 const won=oldBattle.apply(this,arguments);
 if(eligible&&arrest&&won===false&&["해적","혁명군"].includes(p.status)&&p.health>0&&Math.random()<.6)enter(foe);
 return won;
};
function pool(s){
 const n=s.level, list=[
 event("training","감방에서의 단련","좁은 감방에서도 몸을 단련하는 죄수들이 있습니다.",[
 choice("몸을 단련한다","전투력과 무투술 증가 · 건강 감소",()=>{p.combat+=2;sk("무투술",3);hp(-3-n);}),
 choice("휴식을 취한다","건강 회복 · 탈옥 준비 지연",()=>{hp(5);s.plan=Math.max(0,s.plan-1);})]),
 event("inmate","죄수들의 다툼","배급을 두고 죄수들이 싸움을 벌입니다.",[
 choice("맞서 싸운다","전투 경험 · 부상 위험",()=>{hp(-3-n);if(Math.random()<.35+p.combat*.004){p.combat+=3;s.allies++;}else hp(-8);}),
 choice("중재한다","동료 확보 · 식량을 나눔",()=>{s.allies++;hp(-4);}),
 choice("물러난다","안전하지만 행복 감소",()=>happy(-4))]),
 event("guard","간수의 횡포","간수가 죄수들에게 가혹한 노동을 명령합니다.",[
 choice("저항한다","탈옥 의지 · 큰 부상",()=>{s.plan++;hp(-7-n);}),
 choice("조용히 따른다","건강 감소 · 간수의 의심을 피함",()=>{hp(-3);happy(-2);})]),
 event("level"+n,hazards[n],"LEVEL "+n+" "+names[n]+"의 혹독한 환경을 견뎌야 합니다.",[
 choice("다른 죄수와 서로 돕는다","인연 증가 · 체력 소모",()=>{s.allies++;hp(-n-2);}),
 choice("혼자 버틴다","체력 보존 · 행복 감소",()=>{hp(-Math.ceil(n/2));happy(-n);})]),
 event("plan","감옥 밖을 향한 꿈","오랜 수감 생활 끝에 탈옥을 고민합니다.",[
 choice("탈옥을 준비한다","준비도 증가 · 건강 감소",()=>{s.plan=Math.min(8,s.plan+2);hp(-3);}),
 choice("죄수들을 설득한다","협력자 증가 · 발각 위험",()=>{s.allies=Math.min(8,s.allies+2);if(Math.random()<.3)hp(-7);}),
 choice("때를 기다린다","건강 회복 · 준비 기회 포기",()=>hp(3))])
 ];
 if(n===6 && p.flags.doffyArrestNews && !p.flags.doffyPrisonMet)list.push(event("doffy","죄수 동기 도플라밍고","무한지옥의 맞은편 감방에서 웃음소리가 들립니다. 드레스로자에서 체포된 돈키호테 도플라밍고가 쇠사슬에 묶인 채 당신에게 말을 겁니다. 그는 바깥세상의 권력과 비밀에 관한 이야기를 꺼냅니다.",[
 choice("그의 이야기를 듣는다","견문 증가 · 행복 감소",()=>{p.flags.doffyPrisonMet=true;p.knowledge+=5;happy(-2);log("도플라밍고와 세계의 권력에 대해 이야기함");}),
 choice("탈옥에 관해 물어본다","탈옥 준비도 증가",()=>{p.flags.doffyPrisonMet=true;s.plan=Math.min(8,s.plan+1);log("도플라밍고와 감옥의 경비에 대해 이야기함");}),
 choice("대화를 거절한다","위험 회피",()=>{p.flags.doffyPrisonMet=true;log("도플라밍고의 말을 무시함");})]));
 if(s.plan>=2)list.push(event("solo","홀로 탈옥할 기회","감옥의 혼란 속에서 자유를 되찾을 기회가 찾아왔습니다.",[
 choice("혼자 탈옥한다","실패 시 부상",()=>attempt("개인 탈옥",0)),choice("기회를 미룬다","준비도 증가 · 행복 감소",()=>{s.plan=Math.min(8,s.plan+1);happy(-2);})]));
 if(s.allies>=2)list.push(event("group","죄수들의 집단 탈옥","뜻을 함께하는 죄수들이 탈옥을 제안합니다.",[
 choice("함께 탈옥한다","협력 보정 · 실패 시 부상",()=>attempt("집단 탈옥",.12)),choice("거절한다","협력자 감소 · 안전",()=>{s.allies--;happy(2);})]));
 if(s.old.crew||s.old.status==="혁명군")list.push(event("rescue",s.old.status==="혁명군"?"혁명군의 구출":"동료의 구출","감옥 밖에서 당신을 구하려는 움직임이 포착됩니다.",[
 choice("구출에 응한다","성공률 증가 · 실패 시 부상",()=>attempt("동료의 구출",.22)),choice("동료의 안전을 우선한다","구출 포기 · 행복 감소",()=>{happy(-4);s.plan++;})]));
 if(n>=4&&!s.hidden)list.push(event("newkama","뉴커머 랜드 발견","감옥 깊은 곳에서 숨겨진 LEVEL 5.5의 존재를 알게 됩니다.",[
 choice("뉴커머 랜드에 합류한다","건강 회복 · 탈옥 준비",()=>{s.hidden=true;hp(10);s.plan+=2;s.allies++;happy(-2);}),
 choice("감방으로 돌아간다","기회 포기 · 건강 감소",()=>hp(-3))]));
 if(n>=5&&p.age-s.age>=4&&!s.executionSeen&&Math.random()<.035)list.push(event("execution","사형 선고","세계정부가 당신의 처형을 결정했습니다.",[
 choice("마지막 탈옥을 시도한다","실패하면 사형",()=>{attempt("사형 직전 탈옥",.1);if(active()){p.health=0;p.flags.deathCause={type:"임펠다운에서 처형",detail:"탈옥에 실패하여 처형되었습니다."};}}),
 choice("운명을 받아들인다","사망",()=>{p.health=0;p.flags.deathCause={type:"임펠다운에서 처형",detail:"세계정부의 사형 선고가 집행되었습니다."};})]));
 return list;
}
/* 거래: 풀려나지만 재산·현상금·동료의 믿음을 잃고, 팔아넘긴 사람이 원수로 남는다 */
function deal(){
 const s=release();if(!s)return;
 const paid=Math.round((p.money||0)*.5);p.money-=paid;p.bounty=Math.round((p.bounty||0)*.5);p.reputation-=10;happy(-6);
 for(const n of p.npcs||[])if(n.alive&&["동료","단짝"].includes(n.role))n.rel=Math.max(0,(n.rel||0)-12);
 const foe=makeNpc({role:"원수",age:Math.max(20,p.age+3),job:"당신에게 팔린 옛 죄수",power:Math.max(35,Math.min(85,Math.round(p.combat)+5)),rel:3});
 log("정보를 넘기고 임펠다운에서 풀려남");
 scenes.splice(sceneIndex+1,scenes.length,note("dealt","값을 치른 자유","당신이 넘긴 이름들 덕에 감옥 문이 열렸습니다. 재산 "+paid.toLocaleString()+" 베리와 현상금 절반이 사라지고, 기존 직업과 소속으로 돌아갑니다. 감방 안쪽에서 "+foe.name+"의 눈이 끝까지 당신을 좇았습니다. 언젠가 셈을 치르러 올 것입니다."));
}
function finalScene(s){
 const c=chanceOf(s,.18);
 return event("final","처형대 앞의 세 갈래","수감 "+(p.age-s.age)+"년째, 세계정부가 당신의 처형일을 정했습니다. 간수장이 쇠창살 너머로 서류를 흔듭니다. 아는 이름을 모두 적으면 살려 주겠다고 합니다. 복도 끝에서는 그동안 눈여겨본 빈틈이 마지막으로 열리고 있습니다. 내일이면 어느 문도 남지 않습니다.",[
 choice("마지막 탈옥에 모두 건다","승산 "+Math.round(c*100)+"% · 실패하면 처형된다",()=>{attempt("처형 전날의 탈옥",.18);if(active()){p.health=0;p.flags.deathCause={type:"임펠다운에서 처형",detail:"처형 전날의 탈옥이 발각되어 이튿날 형이 집행되었습니다."};}}),
 choice("아는 이름을 넘기고 나간다","풀려나지만 재산 절반과 믿음을 잃고 원수를 만든다",deal),
 choice("고개를 들고 처형대에 오른다","아무도 팔지 않고 생을 마친다",()=>{p.reputation+=15;p.health=0;p.flags.deathCause={type:"임펠다운에서 처형",detail:"끝까지 아무 이름도 말하지 않은 채 처형대에 올랐습니다."};})]);
}
/* 저장 복원: 효과 없는 알림은 글만, 선택 사건은 지금 상태로 다시 만든다 */
window.ImpelDown={TERM,restore(d){
 if(d.choices===null)return note(String(d.key).slice(6),d.title,d.body);
 const s=prison();if(!s)return null;
 return d.key==="impel_final"?finalScene(s):pool(s).concat(prisonInterventions()).find(x=>x.key===d.key)||null;
}};
function prisonInterventions(){
 // 처형 준비 뉴스가 실제로 적용된 이후에만 루피와 티치가 침입한다.
 if(!active()||!canonNewsApplied("ace_exec")||canonNewsApplied("marineford"))return [];
 const out=[];
 if(!p.flags.impelLuffySeen){
 const e=event("luffy","밀짚모자 루피의 침입","에이스를 구하려는 루피의 침입으로 임펠다운이 혼란에 빠졌습니다.",[
 choice("혼란을 틈타 탈옥한다","특별 탈옥 기회",()=>attempt("루피의 침입",.42)),choice("감방에 남는다","안전 · 기회 포기",()=>happy(-3))]);
 e.effect=()=>{p.flags.impelLuffySeen=true;};out.push(e);
 }
 if(!p.flags.impelTeachSeen){
 const e=event("teach","검은수염의 방문","검은수염 해적단이 임펠다운에 나타났습니다. LEVEL 6의 죄수들 사이에서 소동이 일어납니다.",[
 choice("소동을 이용한다","탈옥 기회 · 부상 위험",()=>attempt("검은수염의 방문",.25)),choice("몸을 숨긴다","안전 · 행복 감소",()=>happy(-2))]);
 e.effect=()=>{p.flags.impelTeachSeen=true;};out.push(e);
 }
 return out;
}
window.ImpelDownCanon={forMilestone:id=>id==="marineford"?prisonInterventions():[]};
const oldBuild=buildYearScenes;
buildYearScenes=function(){
 const s=prison();if(!s)return oldBuild.apply(this,arguments);
 scenes=[];sceneIndex=0;
 // World news is now reserved by the common scene-completion scheduler.
 // Prison participation remains possible after Ace’s announcement until the Summit War news.
 if(canonNewsApplied("ace_exec")&&!canonNewsApplied("marineford"))
  scenes.push(...prisonInterventions());
 if(canonNewsApplied("dressrosa"))p.flags.doffyArrestNews=true;
 const signal=p.arcs?.signal;
 if(signal && !signal.done && signal.node==="song" && npcById(signal.npc)?.alive){
   const knock=window.__arcScene(window.__ARCS.signal,signal);
   knock.key="impel_arc_signal";scenes.push(knock);
 }
 s.seen=s.seen||{};
 const candidates=pool(s).filter(x=>x.key!==s.last&&(s.seen[x.key]===undefined||p.age-s.seen[x.key]>=4));
 // 후보 뽑기(난수)는 마지막 해에도 그대로 거쳐 예전 저장의 복원 순서를 지킨다.
 const last=p.age-s.age>=TERM,put=e=>{if(!last)scenes.push(e);};
 if(candidates.length){const e=candidates[Math.floor(Math.random()*candidates.length)];s.last=e.key;s.seen[e.key]=p.age;if(e.key==="impel_execution")s.executionSeen=true;put(e);}
 else put(note("quiet_"+p.age,"수감 "+(p.age-s.age)+"년째","당신은 감방에서 배급을 기다리며 하루하루를 견딥니다."));
 if(last)scenes.push(finalScene(s));
 else{
  // 3년 안에 준비하고 시도할 수 있게 한 장면을 더 둔다: 탈옥 기회가 있으면 그것, 없으면 준비(난수 없음)
  const have=scenes.map(x=>x.key),more=pool({...s,executionSeen:true}).filter(x=>!have.includes(x.key));
  const e=["impel_rescue","impel_group","impel_solo"].map(k=>p.age-s.age>=2&&more.find(x=>x.key===k)).find(Boolean)||more.find(x=>x.key==="impel_plan")||more[p.age%more.length];
  if(e){s.seen[e.key]??=p.age;scenes.push(e);}
 }
};
const oldRisk=deathRisk;
deathRisk=function(){return active()&&p.age<75?0:oldRisk.apply(this,arguments);};
const oldFit=fitScene;
fitScene=function(s){if(active())return s&&(/^(impel_|battle_)/.test(String(s.key))||(/^canon_/.test(String(s.key))&&!s.choices&&/^세계의 소식/.test(s.title||"")))?s:null;return oldFit.apply(this,arguments);};
const oldDrift=annualDrift;
annualDrift=function(){if(!active())return oldDrift.apply(this,arguments);hp(-Math.max(2,3+prison().level-(prison().hidden?2:0)-(p.focus==="휴식"?1:0)));if(p.focus==="감옥에서 단련"){p.combat+=1;hp(-1);}happy(-2);normalize();};
const oldFocus=focusOptions;
focusOptions=function(){if(!active())return oldFocus.apply(this,arguments);return {"감옥에서 단련":{desc:"감옥 사건에서 단련",effect:()=>{}},"휴식":{desc:"감옥에서 휴식",effect:()=>{}}};};
const oldSalary=annualSalary;
annualSalary=function(job=p.job){return job==="수감자"?0:oldSalary.apply(this,arguments);};
})();
