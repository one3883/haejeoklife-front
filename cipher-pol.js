/* 사이퍼 폴 전용 진로, 충성도, 임무 및 승급 관리 */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.createCipherPol=factory;})(globalThis,function factory(api){
"use strict";
const JOB="사이퍼 폴", RANKS=["후보생","CP1~CP3","CP4~CP6","CP7~CP8","CP9","CP0","CP0 가면 요원"];
const RULES=[null,[25,30,0,0,45,1],[40,45,20,3,50,2],[55,55,40,6,60,2],[70,65,60,10,70,3],[90,75,85,15,80,3],[100,85,95,20,90,4]];
const p=api.player, f=()=>p().flags, rank=()=>p().rankLevel||0, cp=q=>q?.status===JOB&&q.job===JOB;
const free=()=>!!p()&&!p().story&&!p().flags.storyFinale?.completed&&!p().flags.impelDown&&!p().flags.retired&&!p().flags.pendingDeath&&p().health>0&&!/노예|수감/.test(p().job||"")&&!api.freed();
const active=()=>free()&&cp(p());
const eligible=()=>free()&&!globalThis.SpecialRaces?.noGov(p())&&["민간인","해군"].includes(p().status)&&!["왕","영주","은퇴자"].includes(p().job)&&!p().bountyIssued&&!f().cpFormer;
// Witnessing an agent is tied to populated ports and government activity.
 // These are candidate-event roll rates, not guaranteed annual appearance rates.
const WITNESS_CHANCES=new Map([
 ...["워터 세븐","샤본디 제도","고아 왕국 중심가","로그타운"].map(name=>[name,.25]),
 ...["쉘즈 타운","이르시아 왕국","꽃의 나라","루브닐 왕국","소르베 왕국","브리스 왕국","알바나","나노하나","드레스로자 왕도","프로덴스 왕국"].map(name=>[name,.12]),
 ...["그레이 터미널","모크 타운","스파이더 마일즈","그란 테소로"].map(name=>[name,.05])
]);
const witnessChance=()=>WITNESS_CHANCES.get(p()?.place?.name)||0;
const witnessEligible=()=>eligible()&&p().age>=8&&p().age<=55&&f().cpInterest===undefined&&witnessChance()>0;
const clamp=x=>Math.max(0,Math.min(100,x));
const loyalty=()=>f().cpLoyalty??50;
const missions=()=>f().cpMissionWins||0;
// Old saves have lifetime failures only; they cannot establish a recent streak.
const streak=()=>Math.max(0,f().cpFailureStreak||0);
const trustCrisis=()=>loyalty()<35||(streak()>=3&&loyalty()<60);
const trustedSenior=()=>rank()>=5&&loyalty()>=75&&!trustCrisis();
const crisisReady=()=>active()&&p().age>=18&&trustCrisis()&&gap("cpTrustReviewAge",5);
const change=(k,n)=>p()[k]=clamp((p()[k]||0)+n);
const loyal=n=>f().cpLoyalty=clamp(loyalty()+n);
const gap=(k,n)=>p().age-(f()[k]??-999)>=n;
const mark=k=>f()[k]=p().age;
const years=q=>q.age-(q.careerStartAge??q.age);
function scene(key,title,body,ready,options,minAge=18){
const sdIds={witness:"cp_agent",scout:"cp_agent",promotion:"cp_agent",training:"cp_instructor",mission_contact:"cp_agent",mission_traitor:"cp_defector",mission_guard:"cp_masked",mission_fruit:"cp_fruit_target",final:"cp_masked",infiltration_0:"cp_agent",infiltration_3:"cp_agent",exit:"cp_agent",trust_recovery:"cp_agent",mission_classified:"cp_masked",mission_mentor:"cp_instructor",canon_enies:"cp_raider",canon_egghead:"cp_armed"};
const sdId=key==="canon_training"?(globalThis.CanonSD?.resolve(title.replace(/의 실전 지도$/,""))||"cp_instructor"):sdIds[key];
return {key:"cp_"+key,title,body,tags:["cp_art_"+key],...(sdId?{sdId}:{}),essential:true,major:true,minAge,specialPlace:p().place.name,callbackValid:ready,choices:options.map(([title,desc,run])=>({title,desc,run:()=>{if(ready())run();}}))};
}
function witness(){
const place=p().place.name,ready=()=>witnessEligible()&&p().place?.name===place;
return scene("witness","골목에서 목격한 비밀 요원","어두운 골목에서 검은 정장을 입은 비밀 요원처럼 보이는 사람이 누군가를 쓰러뜨렸습니다. 상대는 더 이상 움직이지 않습니다. 요원은 시신을 끌고 사라집니다. 세계정부의 명령을 수행하는 사람이라는 소문이 떠오릅니다. 당신은 어떤 생각이 드나요?",ready,[
["멋지다. 나도 세계정부의 권한으로 사람을 없애는 요원이 되고 싶다.","사이퍼 폴에 대한 관심 · 이후 비밀 영입 가능",()=>{f().cpInterest=true;mark("cpWitnessAge");api.log("비밀 요원의 모습을 보고 사이퍼 폴에 관심을 갖게 됨");}],
["무섭다. 조용히 자리를 뜬다.","사이퍼 폴 영입 루트가 열리지 않는다.",()=>{f().cpInterest=false;mark("cpWitnessAge");api.log("비밀 요원을 목격하고 조용히 자리를 떠남");}]
],8);
}
// A saved, already-rolled witness event must not be re-rolled or moved to another island.
function restoreWitness(d){
 if(!d||d.key!=="cp_witness"||!witnessEligible()||d.specialPlace!==p().place?.name)return null;
 return witness();
}
function qualified(){
const q=p();if(q.age<12||q.age>60)return false;
if(q.age<18)return q.combat>=15||q.knowledge>=30;
return q.combat>=35||q.knowledge>=60||(q.status==="해군"&&years(q)>=5&&api.merit()>=30);
}
function scout(){
const ready=()=>eligible()&&f().cpInterest===true&&gap("cpWitnessAge",1)&&gap("cpScoutAge",2)&&qualified();
return scene("scout","세계정부의 비밀 제안","검은 정장을 입은 사람이 접근합니다. 당신이 비밀 요원에 관심을 보였고 자질도 갖추었다는 이야기를 들었다고 합니다. 신분을 숨기고 세계정부를 위해 일할 것인지 묻습니다.",ready,[
["사이퍼 폴의 제안을 받아들인다",api.hasCareer?.()?"이전 사이퍼 폴 직급과 경력을 되찾는다.":"기존 직업을 떠나 후보생으로 입문한다.",()=>{mark("cpScoutAge");const restored=api.join()?.restored;if(!restored){resetCP();api.log("사이퍼 폴 후보생으로 영입됨");api.achieve("사이퍼 폴에 입문함");}else{f().cpLoyalty??=60;f().cpMissionWins??=0;f().cpFailures??=0;f().cpFailureStreak??=0;if(rank()===0)api.log("사이퍼 폴 후보생으로 복귀함");}}],
["지금은 거절한다","2년 뒤 다시 영입 제안 가능",()=>mark("cpScoutAge")],
["그 길은 포기한다","이후 스카우트 차단",()=>{f().cpInterest=false;mark("cpScoutAge");}]
],12);
}
function requirements(q,merit){
const n=(q.rankLevel||0)+1,r=RULES[n];if(!r)return null;
const missing=[],need=(k,v,t)=>{if((v||0)<t)missing.push(k+" "+Math.floor(v||0)+"/"+t);};
need("나이",q.age,18);need("전투력",q.combat,r[0]);need("지식",q.knowledge,r[1]);need("공적",merit,r[2]);need("성공 임무",q.flags.cpMissionWins,r[3]);need("충성도",q.flags.cpLoyalty,r[4]);need("현 직급 경력",q.age-(q.flags.rankPromotionAge??q.careerStartAge??q.age),r[5]);
if(n>=4&&!api.moves(q).length)missing.push("육식 기술 1종 이상");
if(n>=5)need("무장색 패기",q.hakiLv?.무장색,n===5?30:60);
return {next:n,name:RANKS[n],missing,senior:n>=4};
}
function promotion(){
const q=requirements(p(),api.merit());if(!q||q.missing.length||!gap("cpPromotionOfferAge",2))return null;
const ready=()=>active()&&rank()===q.next-1&&!requirements(p(),api.merit())?.missing.length&&gap("cpPromotionOfferAge",2);
return scene("promotion","사이퍼 폴 인사 심사","지금까지의 비밀 임무 실적을 심사한다. 다음 소속은 "+q.name+"이다.",ready,[
["정식 심사를 받는다","모든 자격 충족 시 승급",()=>{mark("cpPromotionOfferAge");if(api.promote()){api.log("사이퍼 폴 "+q.name+"로 승급함");api.achieve(q.name+" 도달");}}],
["지금 자리를 지킨다","다음 기회에 도전",()=>mark("cpPromotionOfferAge")]
]);
}
function training(){
const ready=()=>active()&&gap("cpTrainingAge",1);
return scene("training","사이퍼 폴 특별 훈련","비밀 기관의 교관이 전투와 정보 분석 능력을 평가합니다.",ready,[
["전투 훈련을 받는다","전투력 +4 · 무투술 +3 · 건강 -2",()=>{mark("cpTrainingAge");change("combat",4);change("health",-2);api.skill("무투술",3);}],
["정보 분석을 훈련한다","지식 +5",()=>{mark("cpTrainingAge");change("knowledge",5);}],
...api.learnable().map(move=>["육식 · "+move+" 수련","기존 육식 습득 조건 적용",()=>{mark("cpTrainingAge");api.learn(move);}])
],12);
}
const pool=[
["contact","비밀 요원과의 접선","연락 요원에게서 비밀 지령이 도착했다.","정보를 확인하고 전달한다",0,false],
["intel","혁명군의 동향","혁명군과 관련된 보고서의 진위를 확인하라는 명령을 받았다.","보고서를 분석한다",1,false],
["document","기밀문서 회수","행방이 묘연해진 기밀문서의 소재를 확인해야 한다.","문서를 회수한다",2,false],
["research","금지된 연구","정부는 금지된 연구에 연관된 학자의 정보를 요청했다.","상부에 조사 결과를 보고한다",2,false],
["fruit","악마의 열매 회수","정부가 찾고 있는 능력자와 충돌할 가능성이 있다.","능력자를 추적하는 작전에 참여한다",3,true],
["traitor","배신자의 최후","조직을 떠난 무장 요원과 마주쳤다.","상부의 체포 명령을 수행한다",4,true],
["guard","천룡인 호위","세계귀족의 호위 임무가 내려왔다.","호위 임무를 수행한다",5,true],
["elders","오로성의 명령","오로성 직속 기밀 임무의 명령서가 도착했다.","기밀 임무를 수행한다",5,true],
["classified","봉인된 기밀 문서","상부가 오직 신뢰받는 요원에게만 맡기는 기밀 보고서의 검토를 요청했습니다.","보고서를 검토하고 봉인한다",5,false],
["mentor","후배 요원 교육","새로 배치된 요원들이 당신의 경험을 배우기 위해 모였습니다.","임무 수행과 정보 판단을 가르친다",5,false]];
const seniorIds=new Set(["guard","elders","classified","mentor"]);
const missionAllowed=row=>rank()>=Math.max(1,row[4])&&(!["classified","mentor"].includes(row[0])||trustedSenior());
const missionChance=()=>Math.min(.97,.45+(p().knowledge||0)*.005+(rank()>=5?.07:rank()>=4?.03:0));
const missionBattleBonus=()=>rank()>=5?Math.min(.12,.05+(p().combat||0)*.0005+(p().knowledge||0)*.00025):0;
function reward(n=1){f().cpMissionWins=missions()+n;f().cpFailureStreak=0;loyal(5);api.gainMerit(5);p().money+=70000+rank()*40000;change("knowledge",2);api.log("비밀 임무 성공");}
function fail(){f().cpFailures=(f().cpFailures||0)+1;f().cpFailureStreak=streak()+1;loyal(-8);api.log("비밀 임무 실패");}
function mission(row){
const [id,title,body,action,min,fight]=row,ready=()=>active()&&p().age>=18&&missionAllowed(row)&&gap("cpMissionAge",1)&&gap("cpMission_"+id,3);
const sc=scene("mission_"+id,title,body,ready,[
[action,"성공 시 공적·충성도·임무 실적",()=>{let won=fight?api.battle({foe:id==="traitor"?"사이퍼 폴 탈주 요원":id==="fruit"?"정부가 추적하는 능력자":"정부 임무 방해 세력",base:rank()>=5?-.18:.12,extra:missionBattleBonus(),loseHp:[8,22],nonFatal:true}):api.random()<missionChance();mark("cpMissionAge");mark("cpMission_"+id);if(won)reward();else fail();}],
["명령의 정당성을 의심하고 거부한다","충성도 -10",()=>{mark("cpMissionAge");mark("cpMission_"+id);loyal(-10);change("happiness",2);api.log("비밀 임무를 거부함");}]
]);
if(id==="classified")sc.tags=["cp_art_mission_elders"];if(id==="mentor")sc.tags=["cp_art_training"];return sc;
}
// Short overseas dispatches use the ordinary CP mission rewards and travel engine.
const DISPATCH_PORTS=new Set(["후샤 마을","오렌지 마을","시롭 마을","코코야시 마을","쉘즈 타운","로그타운","군함섬","태엽섬","왕관섬","메카 섬","루루카 섬","이르시아 왕국","꽃의 나라","미니언 섬","루브닐 왕국","토리노 왕국","바테리라","소르베 왕국","브리스 왕국","드럼섬","나노하나","모크 타운","워터 세븐","롱 링 롱 랜드","샤본디 제도","G-8 나바론","스파 아일랜드","리틀 이스트 블루","핸드 아일랜드","드레스로자 왕도","프로덴스 왕국","델타 섬","아스카 섬"]);
const BLUES=new Set(["이스트 블루","웨스트 블루","노스 블루","사우스 블루"]);
const DISPATCH=[
 {id:"contact",min:1,title:"현지 연락 요원과 접선",body:"현지 연락 요원이 본부에 전달할 보고서를 가지고 기다리고 있습니다.",action:"연락 요원의 보고서를 인수한다",art:"mission_contact"},
 {id:"intel",min:1,title:"현지 첩보 조사",body:"섬의 최근 동향을 조사하고 본부에 보고하라는 명령입니다.",action:"현지 상황을 조사하고 보고한다",art:"mission_intel"},
 {id:"document",min:2,title:"기밀문서 회수",body:"현지에서 행방이 묘연해진 정부의 기밀문서를 찾아야 합니다.",action:"기밀문서를 회수한다",art:"mission_document"},
 {id:"research",min:2,title:"수상한 연구 조사",body:"현지 연구 시설에 관한 보고가 들어왔습니다. 조사 결과를 본부에 전달해야 합니다.",action:"연구 시설을 조사한다",art:"mission_research"},
 {id:"fruit",min:3,title:"악마의 열매 회수",body:"정부가 찾던 능력자가 이 섬에 나타났다는 보고입니다.",action:"능력자와 맞선다",foe:"정부가 추적하는 능력자",art:"mission_fruit"},
 {id:"traitor",min:4,title:"탈주 요원 추적",body:"조직에서 도주한 요원이 이 섬에 나타났다는 보고가 들어왔습니다.",action:"탈주 요원과 맞선다",foe:"사이퍼 폴 탈주 요원",art:"mission_traitor"},
 {id:"guard",min:5,title:"세계귀족 호위",body:"세계귀족의 방문을 앞두고 현지 경비를 지원하라는 명령을 받았습니다.",action:"호위 임무를 수행한다",foe:"세계귀족 호위를 방해하는 무장 세력",art:"mission_guard"},
 {id:"elders",min:5,title:"오로성 직속 기밀 임무",body:"오로성 직속의 기밀 보고서를 회수하라는 명령이 내려왔습니다.",action:"기밀 보고서를 회수한다",art:"mission_elders"}
];
const dispatchPending=()=>f().cpDispatch;
const dispatchPorts=()=> (api.places?.()||[]).filter(x=>DISPATCH_PORTS.has(x.name));
function dispatchDestinations(){
 const q=p(),here=q.place;
 if(!here)return [];
 const sea=q.sea||here.sea,front="그랜드 라인 전반부";
 return dispatchPorts().filter(x=>{
  if(x.name===here.name||(x.country&&here.country&&x.country===here.country))return false;
  if(x.sea===sea)return true;
  if(rank()>=5)return BLUES.has(x.sea)||x.sea===front||x.sea==="신세계";
  if(rank()<3)return false;
  return (BLUES.has(sea)&&x.sea===front)||(sea===front&&(BLUES.has(x.sea)||x.sea==="신세계"))||(sea==="신세계"&&x.sea===front);
 });
}
const dispatchEligible=()=>active()&&p().age>=18&&rank()>=1&&!f().cpInfiltration;
function dispatchCurrent(stage){
 const m=dispatchPending();
 return dispatchEligible()&&!!m&&m.stage===stage&&m.career===p().careerStartAge&&m.dest===p().place?.name&&DISPATCH.some(d=>d.id===m.kind);
}
function dispatchScene(key,title,body,ready,options,art){
 const sc=scene("dispatch_"+key,title,body,ready,options);sc.tags=["cp_art_"+art];return sc;
}
function dispatchReturn(){
 if(!dispatchCurrent("return"))return null;
 const {origin,dest,kind}=dispatchPending();
 const ready=()=>dispatchCurrent("return")&&dispatchPending().dest===dest&&dispatchPending().origin===origin&&dispatchPending().kind===kind;
 return dispatchScene("return","사이퍼 폴 — 파견 임무 종료",dest+"에서 임무를 마쳤습니다. 정부 연락선이 "+origin+"으로 돌아갈 준비를 하고 있습니다.",ready,[
 ["연락선을 타고 "+origin+"으로 복귀한다","원래 근무지로 복귀 · 개인 비용 없음",()=>{
   if(api.settled()||!api.travel(origin)){api.log("이동할 수 없어 "+dest+"에 남음");}
   else api.log("정부 연락선을 타고 "+origin+"으로 복귀함");
   delete f().cpDispatch;
 }],
 ["이 섬에 남아 근무한다","현재 섬에서 사이퍼 폴 복무 계속",()=>{delete f().cpDispatch;api.log(dest+"에 남아 사이퍼 폴 복무를 이어감");}]
 ],"infiltration_0");
}
function dispatchMission(){
 if(!dispatchCurrent("mission"))return null;
 const {origin,dest,kind}=dispatchPending(),d=DISPATCH.find(x=>x.id===kind);
 const ready=()=>dispatchCurrent("mission")&&dispatchPending().dest===dest&&dispatchPending().origin===origin&&dispatchPending().kind===kind;
 const finish=mode=>{
  const won=mode==="main"?(d.foe?api.battle({foe:d.foe,base:kind==="guard"?-.18:kind==="traitor"?-.08:.12,extra:missionBattleBonus(),loseHp:[8,22],nonFatal:true}):api.random()<missionChance()):false;
  if(mode==="main"){if(won)reward();else fail();api.log(dest+" 파견 — "+d.title+(won?" 성공":" 실패"));}
  else if(mode==="support"){change("knowledge",2);loyal(1);api.gainMerit(2);api.log(dest+" 파견 — 지원 임무 완료");}
  else{loyal(-5);api.log(dest+" 파견 — 임무 중단");}
  mark("cpMissionAge");mark("cpMission_"+kind);
  dispatchPending().stage="return";api.insert?.(dispatchReturn());
 };
 return dispatchScene("mission",dest+" — "+d.title,d.body,ready,[
 [d.action,"성공 시 기존 CP 임무 보상 · "+(d.foe?"전투 발생":"지식에 따른 성공률"),()=>finish("main")],
 ["현지 요원의 지원 업무를 맡는다","전투 없음 · 공적 +2 · 지식 +2 · 충성도 +1",()=>finish("support")],
 ["임무를 중단한다","충성도 -5 · 복귀 또는 현지 체류",()=>finish("abort")]
 ],d.art);
}
function restoreDispatch(key){
 return key==="cp_dispatch_mission"?dispatchMission():key==="cp_dispatch_return"?dispatchReturn():null;
}
function dispatchOffer(){
 if(dispatchPending()){
  const next=restoreDispatch("cp_dispatch_"+dispatchPending().stage);
  if(next)return next;
  delete f().cpDispatch;
 }
 if(!dispatchEligible()||api.settled()||!api.insert||!gap("cpDispatchOfferAge",3)||!gap("cpMissionAge",1)||trustCrisis())return null;
 const dests=dispatchDestinations(),types=DISPATCH.filter(d=>rank()>=d.min&&gap("cpMission_"+d.id,3));
 if(!dests.length||!types.length||api.random()>=.38)return null;
 const origin=p().place.name,career=p().careerStartAge;
 const pick=xs=>xs[Math.min(xs.length-1,Math.floor(api.random()*xs.length))];
 const selected=[];
 for(let i=0;i<(rank()>=5?3:rank()>=3?2:1);i++){
  const ds=dests.filter(x=>!selected.some(o=>o.dest===x.name)),ts=types.filter(x=>!selected.some(o=>o.kind===x.id));
  if(!ds.length||!ts.length)break;
  selected.push({dest:pick(ds).name,kind:pick(ts).id});
 }
 const ready=()=>dispatchEligible()&&!api.settled()&&!dispatchPending()&&p().place?.name===origin&&p().careerStartAge===career&&gap("cpDispatchOfferAge",3)&&gap("cpMissionAge",1)&&!trustCrisis();
 return dispatchScene("offer","사이퍼 폴 — 다른 섬으로 파견",rank()>=5?"여러 섬에서 기밀 임무 요청이 들어왔습니다. 어느 작전을 맡을지 결정할 수 있습니다.":"상부로부터 다른 섬에 파견될 기밀 지령을 받았습니다. 정부 연락선을 이용할 수 있습니다.",ready,[
 ...selected.map(({dest,kind})=>[dest+" — "+DISPATCH.find(x=>x.id===kind).title,"정부 연락선 이용 · 개인 선박과 여비 불필요",()=>{
  if(!dispatchDestinations().some(x=>x.name===dest)||!api.travel(dest))return;
  mark("cpDispatchOfferAge");mark("cpMissionAge");
  f().cpDispatch={kind,dest,origin,career,stage:"mission"};
  api.log("정부 연락선을 타고 "+dest+"으로 파견됨");api.insert(dispatchMission());
 }]),
 ["현재 섬에서 복무한다","이번 파견을 사양한다.",()=>mark("cpDispatchOfferAge")]
 ],"infiltration_0");
}
function infiltration(){
const arc=f().cpInfiltration;const stage=arc?.stage||0;
const ready=()=>active()&&!dispatchPending()&&rank()>=4&&gap("cpInfiltrationAge",1)&&(stage===0?!f().cpInfiltration&&!api.seen("enies")&&(p().place.name==="워터 세븐"||!api.settled()):f().cpInfiltration?.stage===stage&&p().place.name==="워터 세븐");
if(!stage)return scene("infiltration_0","워터 세븐 잠입 명령","조선소에서 일하는 척하며 정부가 찾는 자료의 행방을 알아내라는 명령이다. 기존 신분은 비밀로 유지된다.",ready,[
["위장 임무를 맡는다","장기 임무 시작",()=>{if(p().place.name!=="워터 세븐"&&!api.travel("워터 세븐"))return;mark("cpInfiltrationAge");f().cpInfiltration={stage:1};api.log("워터 세븐 장기 잠입 임무를 시작함");}],
["다른 임무를 요청한다","충성도 -3",()=>{mark("cpInfiltrationAge");loyal(-3);}]]);
if(stage<3)return scene("infiltration_"+stage,stage===1?"위장 생활의 동료":"흔들리는 마음",stage===1?"조선공들과 함께 일하며 그들의 삶을 알게 되었다. 특히 조선공 리노는 서툰 당신에게 공구를 다루는 법을 가르쳐 주고, 일이 끝나면 함께 식사를 하자고 불렀다.":"당신이 조사하던 사람들이 어느새 소중한 동료가 되었다. 리노가 오래된 망치를 건네며 말했다. \"언젠가 돌아오면 또 같이 일하자고.\"",ready,[
["임무에 집중한다","지식 +3 · 충성도 +3",()=>{mark("cpInfiltrationAge");change("knowledge",3);loyal(3);f().cpInfiltration.stage++;}],
["동료들과 시간을 보낸다","관계 +5 · 충성도 -3",()=>{mark("cpInfiltrationAge");change("relationship",5);loyal(-3);f().cpInfiltration.stage++;}]]);
return scene("infiltration_3","잠입 임무의 마지막 명령","상부가 이제 위장 생활을 끝내고 명령을 수행하라고 한다. 당신은 조직과 동료 사이에서 선택해야 한다.",ready,[
["임무를 끝까지 수행한다","주요 임무 실적 +3",()=>{finishInfiltration("orders");delete f().cpInfiltration;reward(3);}],
["동료를 지키고 조직을 떠난다","탈퇴 · 세계정부 수배",()=>{finishInfiltration("protected");api.defect(false);}]]);
}
// Only the explicit final choice creates the memory; do not guess older saves.
function finishInfiltration(outcome){
 mark("cpInfiltrationAge");
 f().cpInfiltrationDone=true;
 f().cpShipwrightMemory={outcome,age:p().age,voyages:f().voyages||0,reunited:false};
}
function shipwrightReunionReady(){
 const q=p(),m=q?.flags?.cpShipwrightMemory;
 if(!m||m.reunited||!["protected","orders"].includes(m.outcome))return false;
 if(q.story||q.flags.storyFinale?.completed||q.flags.impelDown||q.flags.retired||q.flags.pendingDeath||q.health<=0||/노예|수감|은퇴자/.test(q.job||"")||q.status==="천룡인")return false;
 // Two recorded arrivals after the mission mean a departure and a return.
 if(q.place?.name!=="워터 세븐"||q.age<=m.age||(q.flags.voyages||0)<m.voyages+2)return false;
 return m.outcome!=="protected"||(q.status==="민간인"&&q.job!=="왕");
}
function shipwrightReunion(){
 const m=f().cpShipwrightMemory;
 const ready=()=>shipwrightReunionReady()&&f().cpShipwrightMemory===m;
 const finish=(result)=>{m.reunited=true;m.reunionAge=p().age;api.log(result);};
 if(m.outcome==="protected"){
 const already=p().job==="조선공";
 const sc=scene("shipwright_reunion","워터 세븐 — 다시 내민 손",
 "오랜만에 워터 세븐의 조선소 앞을 지나던 중, 익숙한 목소리가 당신을 부릅니다. 리노입니다. 그는 예전에 건네주었던 망치를 떠올리며 웃습니다. \"그때 우리를 지키려고 모든 걸 버렸잖아. 여기 네 자리가 있어. 조선소에 견습 자리를 소개해 줄게.\"",
 ready,[
 [already?"함께 일하던 시절을 이야기한다":"조선소 견습 자리를 받아들인다",already?"현재 조선공 직급 유지":"조선공 견습으로 취직 · 수배 상태 유지",()=>{
 if(p().job!=="조선공")api.shipwrightJob();
 finish("리노와 재회하고 조선소에서 다시 일하게 됨");
 }],
 ["고맙지만 지금의 삶을 이어간다","현재 직업 유지",()=>finish("리노와 재회하고 조선소 견습 제안을 정중히 거절함")]
 ]);
 sc.tags=["cp_art_infiltration_1"];return sc;
 }
 const sc=scene("shipwright_reunion","워터 세븐 — 닫힌 조선소의 문",
 "워터 세븐에 돌아온 당신은 타고 온 배의 수리를 부탁하려 조선소를 찾았습니다. 작업대에 있던 리노가 당신을 알아보고 망치를 내려놓습니다. \"그날 우리는 네가 동료라고 믿었어. 다른 조선소를 찾아가.\" 그는 돌아서서 문을 닫습니다.",
 ready,[
 ["아무 말 없이 물러난다","리노에게 수리를 부탁할 수 없었다",()=>finish("잠입 임무에서 동료를 저버린 일로 리노에게 배 수리를 거절당함")],
 ["그때의 일을 사과한다","사과를 전하지만 수리 거절은 바뀌지 않는다",()=>finish("리노에게 과거의 일을 사과했지만 배 수리를 거절당함")]
 ]);
 sc.tags=["cp_art_infiltration_return"];return sc;
}
function recoveryScene(){
 const ready=crisisReady;
 const failed=streak()>=3;
 const sc=scene("trust_recovery","상부가 내린 마지막 기회",failed?"연이은 임무 실패로 상부의 평가가 나빠졌습니다. 지금까지의 공적을 고려한 상부는 실력을 다시 증명할 기회를 주기로 했습니다.":"최근 당신의 충성도에 대한 상부의 우려가 커졌습니다. 조직은 신뢰를 회복할 기회를 제안합니다.",ready,[
 ["특별 임무를 수행한다","성공 시 충성도 +20 · 연속 실패 초기화 · 공적 +5 / 실패 시 충성도 -8",()=>{
  mark("cpTrustReviewAge");mark("cpExitOfferAge");mark("cpMissionAge");
  const chance=Math.min(.95,.50+(p().knowledge||0)*.003+(p().combat||0)*.0015+(rank()>=5?.05:0));
  if(api.random()<chance){reward();loyal(15);api.log("특별 임무를 완수해 조직의 신뢰를 회복함");}
  else{fail();api.log("신뢰 회복 임무에 실패함. 향후 다시 평가받을 수 있음");}
 }],
 ["재교육을 받는다","전투력 +3 · 지식 +5 · 충성도 +10 · 연속 실패 초기화",()=>{
  mark("cpTrustReviewAge");mark("cpExitOfferAge");mark("cpTrainingAge");change("combat",3);change("knowledge",5);loyal(10);f().cpFailureStreak=0;api.log("재교육을 받아 다시 임무에 복귀함");
 }],
 ["조직을 떠나 민간인이 된다","세계정부 수배",()=>api.defect(false)],
 ["혁명군으로 전향한다","세계정부 수배 · 혁명군 합류",()=>api.defect(true)]
 ]);
 sc.tags=["cp_art_exit"];return sc;
}
function exitScene(){
 const ready=()=>active()&&p().age>=18&&!trustCrisis()&&!trustedSenior()&&gap("cpExitOfferAge",8);
 return scene("exit","정의에 대한 의문","당신은 세계정부의 명령과 자신의 신념 사이에서 갈등합니다. 조직을 떠난다면 추격을 받을 수 있습니다.",ready,[
 ["명령을 수행하며 조직에 남는다","충성도 +5",()=>{mark("cpExitOfferAge");loyal(5);}],
 ["조직을 떠나 민간인이 된다","세계정부 수배",()=>api.defect(false)],
 ["혁명군으로 전향한다","세계정부 수배 · 혁명군 합류",()=>api.defect(true)]]);
}
function finalMission(){
const ready=()=>active()&&rank()===6&&p().combat>=100&&p().knowledge>=85&&loyalty()>=90&&!f().cpFinalWon&&gap("cpFinalAge",3);
return scene("final","세계정부 최정예 요원 — 최종 시험","가면 요원 중에서도 가장 강한 자를 선별하는 비공개 모의 작전이다. 최정예 교관을 넘어 자신의 실력을 증명해야 한다.",ready,[
["최정예 교관과 맞선다","고난도 전투 · 승리 시 최종 임무 성공",()=>{const won=api.battle({foe:"CP0 최정예 가면 요원",base:-.3,nonFatal:true,loseHp:[12,30]});mark("cpFinalAge");if(won){f().cpFinalWon=true;reward();api.achieve("세계정부 최정예 요원");}}],
["다음 기회를 기다린다","3년 후 재도전",()=>mark("cpFinalAge")]]);
}
// Cross-faction undercover career. Kept separate from the Water Seven mission.
const REVO="혁명군";
const cpCareerKeys=["cpLoyalty","cpMissionWins","cpFailures","cpFailureStreak","cpFinalWon"];
function resetCP(){
 f().cpLoyalty=60;f().cpMissionWins=0;f().cpFailures=0;f().cpFailureStreak=0;delete f().cpFinalWon;
 p().standing||={};p().standing[JOB]=0;
}
function captureCover(cover){
 const prior={standing:p().standing?.[cover],cp:{}};
 if(cover===JOB)for(const k of cpCareerKeys)if(f()[k]!==undefined)prior.cp[k]=f()[k];
 return prior;
}
function restoreCover(x){
 const prior=x.coverPrevious;if(!prior)return;
 p().standing||={};
 if(prior.standing===undefined)delete p().standing[x.cover];else p().standing[x.cover]=prior.standing;
 if(x.cover===JOB)for(const k of cpCareerKeys){
  if(prior.cp?.[k]===undefined)delete f()[k];else f()[k]=prior.cp[k];
 }
}
const spy=()=>f().doubleAgent;
const spyActive=()=>!!spy()&&p().status===spy().cover&&p().job===spy().cover;
const spyFree=()=>free()&&p().age>=18;
const snapshot=()=>({job:p().job,status:p().status,track:p().careerTrack,rank:p().rankLevel||0,title:p().rankTitle,start:p().careerStartAge,promotion:f().rankPromotionAge,bounty:p().bounty||0,wanted:!!p().bountyIssued});
const finishSpy=(outcome)=>{
 const x=spy();if(!x)return;
 f().doubleAgentResult={origin:x.origin,cover:x.cover,outcome,age:p().age,intel:x.intel};
 if(outcome!=="betrayed")restoreCover(x);
 delete f().doubleAgent;
};
function syncSpy(){
 if(!p()?.flags?.doubleAgent)return;
 if(!spyActive()||!free()||(spy().cover===JOB&&p().bountyIssued)){
  finishSpy("interrupted");api.log("이중 신분 잠입 임무가 중단됨");
 }
}
function beginSpy(origin,cover,original,coverPrevious){
 f().doubleAgentOffered=true;
 f().doubleAgent={origin,cover,original,coverPrevious,trust:60,risk:15,intel:0,lastAge:p().age};
 api.log(origin+" 소속의 비밀 요원으로 "+cover+"에 잠입함");
}
function returnSpy(success){
 const x=spy();if(!x)return;
 const old=x.original;
 // Restore the original career, not the rank earned in the cover organization.
 finishSpy(success?"success":"exposed");
 api.restoreCareer(old);
 if(x.origin===JOB){
  p().bounty=old.bounty;p().bountyIssued=old.wanted;
  f().cpFormer=false;f().cpInterest=true;
  if(success){f().cpMissionWins=missions()+2;f().cpFailureStreak=0;loyal(10);}
 }else if(!success){
  p().bounty=Math.max(p().bounty||0,30000000);p().bountyIssued=true;
 }
 if(x.origin===REVO&&x.cover===JOB){f().cpFormer=true;f().cpInterest=false;delete f().cpInfiltration;}
 if(success){api.gainMerit(Math.min(20,8+x.intel*2));api.achieve("이중 신분 잠입 임무 완수");}
 api.log(success?"기밀을 전달하고 "+x.origin+"에 복귀함":"정체가 발각되어 "+x.origin+"에 복귀함");
}
function capturedSpy(){
 const x=spy();if(!x)return;finishSpy("captured");api.restoreCareer(x.original);
 if(x.origin===REVO){f().cpFormer=true;f().cpInterest=false;p().bounty=Math.max(p().bounty||0,30000000);p().bountyIssued=true;api.captureSpy();}
 else{p().bounty=x.original.bounty;p().bountyIssued=x.original.wanted;change("health",-10);loyal(-15);api.log("혁명군에 붙잡혔으나 세계정부의 구출로 복귀함. 잠입 임무는 실패함");}
}
function spyOffer(){
 const q=p(),from=q.status;
 const ready=()=>spyFree()&&!dispatchPending()&&!f().doubleAgentOffered&&!spy()&&!f().cpInfiltration&&p().status===from&&p().job===from&&
  (from===REVO?!p().bountyIssued&&!f().cpFormer&&(p().combat>=25||p().knowledge>=35):from===JOB&&rank()>=1);
 if(!ready())return null;
 // Existing age/reputation prerequisites make this a career event, not an automatic entry.
 if(api.random()>=.12)return null;
 const decline=()=>{f().doubleAgentOffered=true;api.log("이중 신분 제안을 거절함");};
 if(from===REVO)return scene("spy_offer_revo","혁명군의 비밀 임무","혁명군 간부가 당신을 부릅니다. 아직 세계정부의 수배를 받지 않은 당신에게 사이퍼 폴 내부에 잠입할 임무를 제안합니다.",ready,[
 ["세계정부 요원으로 위장한다","실제 소속 혁명군 · CP 후보생으로 시작",()=>{
  const old=snapshot(),prior=captureCover(JOB);api.join(true);f().cpInterest=true;resetCP();
  beginSpy(REVO,JOB,old,prior);
 }],["위험한 임무를 거절한다","현재 직업 유지",decline]]);
 return scene("spy_offer_cp","어둠 속에서 건네진 손","임무를 마치고 돌아오던 당신에게 혁명군 연락원이 접근합니다. 그는 세계정부의 명령에 의문을 품은 적이 없는지 묻고, 혁명군에 함께할 것을 제안합니다.",ready,[
 ["합류하는 척하고 혁명군에 잠입한다","실제 소속 세계정부 · 혁명군 대원으로 위장",()=>{
  const old=snapshot(),prior=captureCover(REVO);api.joinRevoCover();p().standing||={};p().standing[REVO]=0;beginSpy(JOB,REVO,old,prior);
 }],
 ["혁명군의 뜻에 공감하고 CP에 남아 정보를 전한다","실제 소속 혁명군 · 기존 CP 직급 유지",()=>{
  const old={job:REVO,status:REVO,track:REVO,rank:0,start:p().age,promotion:p().age,bounty:0,wanted:false};
  beginSpy(REVO,JOB,old);
 }],
 ["혁명군으로 완전히 전향한다","세계정부 수배 · 정식 혁명군 합류",()=>{f().doubleAgentOffered=true;api.defect(true);}],
 ["제안을 거절한다","현재 직업 유지",decline]]);
}
function spyScene(){
 const x=spy();if(!spyActive()||!spyFree()||p().age-x.lastAge<1)return null;
 const ready=()=>spyFree()&&spyActive()&&spy()?.origin===x.origin&&spy()?.cover===x.cover&&p().age-spy().lastAge>=1;
 const step=(trust,risk,intel=0)=>{
  const state=spy();state.lastAge=p().age;state.trust=clamp(state.trust+trust);state.risk=clamp(state.risk+risk);state.intel+=intel;
 };
 const cover=x.cover,origin=x.origin===JOB?"세계정부":x.origin;
 const make=(id,title,body,choices)=>{
  const sc=scene("spy_"+id,title,body,ready,choices);sc.tags=["cp_art_mission_intel"];return sc;
 };
 if(x.risk>=75||x.trust<=15||(cover===JOB&&p().bountyIssued))return make("exposed","정체 발각","위장 조직이 당신의 정체를 밝혀냈습니다. 무장한 추격자들이 퇴로를 막습니다.",[
 ["추격자를 물리치고 본래 조직으로 돌아간다","전투 · 패배 시 부상 또는 체포",()=>{
  const won=api.battle({foe:cover===JOB?"사이퍼 폴 추격 요원":"혁명군 추격 부대",base:-.12,nonFatal:true,loseHp:[15,30]});
  if(won)returnSpy(false);else capturedSpy();
 }],
 ["투항한다",cover===JOB?"잠입 실패 · 임펠다운 수감":"잠입 실패 · 구출 후 복귀",capturedSpy]
 ]);
 if(x.intel>=3)return make("decision","잠입 임무의 갈림길","충분한 기밀을 모았습니다. "+origin+"에서는 복귀를 허락하지만, 더 깊은 기밀을 얻기 위해 남을 수도 있습니다.",[
 ["기밀을 전달하고 본래 조직으로 복귀한다","원래 직급 복원 · 공적 보상",()=>returnSpy(true)],
 ["이중 신분을 유지한다","발각 위험 +12 · 추가 잠입 가능",()=>step(0,12,-2)],
 ["위장했던 조직에 진심으로 충성한다","현재 직급 유지 · 잠입 종료",()=>{finishSpy("betrayed");if(cover===REVO){f().cpFormer=true;f().cpInterest=false;p().bounty=Math.max(p().bounty||0,100000000);p().bountyIssued=true;}api.log(origin+"을 배신하고 "+cover+"에 정식으로 남음");}]
 ]);
 const n=(x.lastAge+x.intel)%4;
 if(n===0)return make("documents","기밀 문서","위장 조직의 작전 보고서를 열람할 기회가 생겼습니다.",[
 ["기밀 정보를 확보한다","정보 +1~2 · 위험 +18",()=>{step(-3,18,(p().rankLevel||0)>=4?2:1);api.log(origin+"에 전달할 기밀을 확보함");}],
 ["의심받지 않도록 평소처럼 일한다","신뢰 +10 · 위험 -12",()=>step(10,-12)]
 ]);
 if(n===1)return make("contact","비밀 접선","본래 조직의 연락원이 약속 장소에서 기다리고 있습니다.",[
 ["수집한 정보를 전달한다","정보 +1 · 위험 +12",()=>{step(-2,12,1);api.log(origin+"의 연락원에게 정보를 전달함");}],
 ["이번 접선을 취소한다","신뢰 +5 · 위험 -15",()=>step(5,-15)]
 ]);
 if(n===2)return make("loyalty","충성심 시험","위장 조직의 동료가 당신에게 중요한 임무를 맡기며 충성을 확인하려 합니다.",[
 ["임무를 수행해 신뢰를 얻는다","신뢰 +15 · 위험 -12",()=>{step(15,-12);if(cover===JOB)loyal(5);else api.gainMerit(3);}],
 ["본래 조직에 작전 내용을 알린다","정보 +1 · 위험 +20 · 신뢰 -10",()=>step(-10,20,1)]
 ]);
 return make("suspicion","동료의 의심","최근의 행동을 수상하게 여긴 동료가 당신에게 해명을 요구합니다.",[
 ["신뢰를 회복한다","성공 여부는 지식에 따라 결정",()=>{const ok=api.random()<.45+(p().knowledge||0)*.004;step(ok?12:-12,ok?-18:20);api.log(ok?"동료의 의심을 누그러뜨림":"동료의 의심이 깊어짐");}],
 ["본래 조직에 거짓 작전 정보를 흘릴 기회를 요청한다","정보 +1 · 위험 +15",()=>step(-5,15,1)]
 ]);
}
const spyLabel=()=>spyActive()?" · 실제 소속 "+(spy().origin===JOB?"세계정부":spy().origin)+" (스파이) · 위장 신뢰 "+spy().trust+"/100 · 발각 위험 "+spy().risk+"/100 · 기밀 "+spy().intel+"건":"";
function next(){
syncSpy();
if(dispatchPending()&&!dispatchCurrent(dispatchPending().stage))delete f().cpDispatch;
const double=spyActive()?spyScene():spyOffer();
if(shipwrightReunionReady())return [shipwrightReunion(),...(double?[double]:[])];
if(!free())return [];
if(!cp(p())){
 if(!eligible())return double?[double]:[];
 if(witnessEligible()&&api.random()<witnessChance())return [witness()];
 if(f().cpInterest===true&&gap("cpWitnessAge",1)&&gap("cpScoutAge",2)&&qualified())return [scout()];
 return [];
}
const out=double?[double]:[],pr=promotion();if(pr)out.push(pr);
if(gap("cpTrainingAge",1)&&rank()<6)out.push(training());
const dispatch=dispatchOffer();if(dispatch)out.push(dispatch);
if(!dispatch&&rank()>=1&&p().age>=18&&gap("cpMissionAge",1)){
const rows=pool.filter(r=>missionAllowed(r)&&gap("cpMission_"+r[0],3));
const senior=trustedSenior()?rows.filter(r=>seniorIds.has(r[0])):[];
const choices=senior.length&&api.random()<.7?senior:rows;
if(choices.length)out.push(mission(choices[Math.floor(api.random()*choices.length)]));
}
if(f().cpInfiltration&&p().place.name!=="워터 세븐"&&gap("cpInfiltrationAge",1)&&!api.settled()){
 const ready=()=>active()&&!!f().cpInfiltration&&p().place.name!=="워터 세븐"&&!api.settled();
 out.push(scene("infiltration_return","잠입 임무 복귀","잠입 임무가 아직 끝나지 않았다. 워터 세븐으로 돌아가야 한다.",ready,[["워터 세븐으로 돌아간다","위장 임무 재개",()=>{if(api.travel("워터 세븐"))mark("cpInfiltrationAge");}],["잠입 임무를 중단한다","충성도 -5",()=>{delete f().cpInfiltration;loyal(-5);mark("cpInfiltrationAge");}]]));
}
if(!dispatch&& !spyActive()&&rank()>=4&&!f().cpInfiltrationDone&&gap("cpInfiltrationAge",1)&&(f().cpInfiltration||(!api.seen("enies")&&(p().place.name==="워터 세븐"||!api.settled())&&api.random()<.35)))out.push(infiltration());
if(rank()===6&&p().combat>=100&&p().knowledge>=85&&loyalty()>=90&&!f().cpFinalWon&&gap("cpFinalAge",3))out.push(finalMission());
if(rank()>=3&&p().age>=18&&gap("cpCanonTrainingAge",4)&&api.random()<.35){
 const name=api.canonMentor();
 if(name){const ready=()=>active()&&rank()>=3&&gap("cpCanonTrainingAge",4)&&api.canonMentor()===name;
 out.push(scene("canon_training",name+"의 실전 지도","같은 조직의 요원 "+name+"와 합동 훈련을 할 기회가 생겼다.",ready,[
 ["대련을 신청한다","전투 경험 · 무투술 +3",()=>{mark("cpCanonTrainingAge");api.skill("무투술",3);change("combat",3);change("health",-2);}],
 ["임무 경험을 듣는다","지식 +4",()=>{mark("cpCanonTrainingAge");change("knowledge",4);}]
 ]));}
}
if(!dispatchPending()&&!spyActive()&&crisisReady())out.unshift(recoveryScene());
else if(!dispatchPending()&&!spyActive()&&p().age>=18&&!trustCrisis()&&!trustedSenior()&&gap("cpExitOfferAge",8)&&api.random()<.04)out.push(exitScene());
const canonOp=rank()>=5&&api.seen("wano")&&!api.seen("egghead")?"egghead":rank()>=4&&api.seen("crocodile")&&!api.seen("enies")?"enies":null;
if(canonOp&&!f()["cpCanon_"+canonOp]&&p().age>=18){
 const place=canonOp==="egghead"?"에그헤드":"워터 세븐";
 const ready=()=>active()&&!dispatchPending()&&!f()["cpCanon_"+canonOp]&&(canonOp==="egghead"?rank()>=5&&api.seen("wano")&&!api.seen("egghead"):rank()>=4&&api.seen("crocodile")&&!api.seen("enies"))&&(p().place.name===place||!api.settled());
 if(ready())out.push(scene("canon_"+canonOp,canonOp==="egghead"?"에그헤드 — 정부의 기밀 지령":"에니에스 로비 — 기밀 작전 지원","원작 사건을 앞두고 조직의 별도 지원 임무가 내려왔다. 원작 사건의 결말 자체는 바꾸지 않는다.",ready,[
 ["지원 임무에 참가한다","현지로 이동 · 성공 시 임무 실적",()=>{if(!api.travel(place))return;const won=api.battle({foe:canonOp==="egghead"?"기밀 작전을 방해하는 무장 세력":"정부 호송선을 습격한 해적단",base:-.08,nonFatal:true,loseHp:[8,22]});f()["cpCanon_"+canonOp]=true;if(won)reward();else fail();}],
 ["지원 명령을 거절한다","충성도 -5",()=>{f()["cpCanon_"+canonOp]=true;loyal(-5);}]
 ]));
}
return out;
}
function progress(){return !cp(p())?(f().cpInterest===true ? .05 : 0):Math.min(1,rank()/6*.55+Math.min(1,p().combat/100)*.15+Math.min(1,p().knowledge/85)*.10+Math.min(1,loyalty()/90)*.10+(f().cpFinalWon ? .10 : 0));}
const done=()=>cp(p())&&rank()===6&&p().combat>=100&&p().knowledge>=85&&loyalty()>=90&&!!f().cpFinalWon;
return {next,requirements,active,cp,loyalty,missions,progress,done,RANKS,qualified,spyActive,spyLabel,syncSpy,restoreWitness,restoreDispatch,dispatchDestinations,defect:revo=>{if(active())api.defect(revo);}};
});

if(typeof window!=="undefined"&&window.createCipherPol){
 window.CipherPol=window.createCipherPol({
 player:()=>p,freed:()=>worldFreed(),random:()=>Math.random(),merit:()=>standing(),gainMerit:n=>gainStanding(n),
 log:t=>log(t),achieve:t=>achieve(t),skill:(k,n)=>sk(k,n),moves:q=>knownRokushiki(q.abilities||[]),
 learnable:()=>rokushikiValid()&&p.flags.rokushikiOfferAge!==p.age?ROKUSHIKI_MOVES.filter(m=>!knownRokushiki().includes(m)):[],
 learn:m=>learnRokushiki(m),promote:()=>advanceCareerRank(),battle:o=>battle(o),seen:id=>canonNewsApplied(id),
 settled:()=>!!window.WorldMap?.isSettled(),
 places:()=>travelPlaces(),
 insert:sc=>{if(!sc)return;let at=sceneIndex+1;if(sc.key==="cp_dispatch_return")while(at<scenes.length&&/^battle_/.test(String(sceneKey(scenes[at]))))at++;scenes.splice(at,0,sc);},
 travel:name=>{if(p.place.name===name)return true;if(window.WorldMap?.isSettled())return false;const d=travelPlaces().find(x=>x.name===name);if(!d)return false;arrive(d);return true;},
 canonMentor:()=>{const candidates=CANON_FOES.filter(x=>x.k==="cp"&&canonFoeActive(x)&&((p.rankLevel>=5&&x.g==="CP0")||(p.rankLevel===4&&x.g==="CP9")));return candidates[0]?.n||null;},
 shipwrightJob:()=>setCareer("조선공","민간인"),
 joinRevoCover:()=>setCareer("혁명군","혁명군",undefined,{fresh:true}),
 restoreCareer:old=>{setCareer(old.job,old.status,undefined,{fresh:true,skipRemember:true});p.careerTrack=old.track||old.job;p.rankLevel=old.rank;if(old.title)p.rankTitle=old.title;p.careerStartAge=old.start??p.age;p.flags.rankPromotionAge=old.promotion??p.age;},
 captureSpy:()=>window.ImpelDownCapture("사이퍼 폴 추격 요원"),
 hasCareer:()=>!!p.careerMemory?.["사이퍼 폴"],
 join:fresh=>setCareer("사이퍼 폴","사이퍼 폴",undefined,{fresh:!!fresh}),
 defect:revo=>{
  p.flags.cpFormer=true;p.flags.cpInterest=false;delete p.flags.cpInfiltration;delete p.flags.cpDispatch;
  if(revo)joinRevolution();else setCareer("구직 준비생","민간인");
  p.bounty=Math.max(p.bounty||0,100000000);p.bountyIssued=true;
  log("사이퍼 폴을 배신해 세계정부의 수배 대상이 됨");addNews("세계정부, 전 사이퍼 폴 요원 "+p.name+"의 추적을 명령");
 }
 });
}

/* CP 전용 장면: Canvas 192×60, 원본 파일 없이 기존 ART 태그 경로에 등록. */
function registerCipherArt(art,doc) {
  const keys=["witness","scout","promotion","training","mission_contact","mission_intel","mission_document","mission_research","mission_fruit","mission_traitor","mission_guard","mission_elders","infiltration_0","infiltration_1","infiltration_2","infiltration_3","infiltration_return","exit","final","canon_training","canon_enies","canon_egghead"];
  const cache=new Map();
  function draw(key) {
    if(cache.has(key))return cache.get(key);
    const c=doc.createElement("canvas");c.width=192;c.height=60;
    const g=c.getContext("2d");g.imageSmoothingEnabled=false;
    const p=(x,y,w,h,col)=>{if(w>0&&h>0){g.fillStyle=col;g.fillRect(x,y,w,h);}};
    const line=(x,y,x2,y2,col,w=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){p(x,y,w,w,col);if(x===x2&&y===y2)break;const z=2*e;if(z>=dy){e+=dy;x+=sx;}if(z<=dx){e+=dx;y+=sy;}}};
    const block=(x,y,w,h,col,edge="#1a202c")=>{p(x,y,w,h,edge);p(x+1,y+1,w-2,h-2,col);};
    function sky(night=true){p(0,0,192,60,night?"#182638":"#7cbbc6");p(0,18,192,22,night?"#25374a":"#b3d8d8");p(0,37,192,23,night?"#354151":"#64999e");if(night){p(139,6,9,9,"#e5d9ab");p(143,4,8,8,"#182638");for(let i=0;i<15;i++)p((i*47+11)%192,(i*13+2)%18,1,1,"#768c9e");}}
    function floor(y=43,col="#343b49"){p(0,y,192,60-y,col);for(let i=0;i<9;i++)line(96, y,i*28-15,59,"#252b37");for(let j=y+4;j<60;j+=5)p(0,j,192,1,"#48505c");}
    function room(col="#404d61",light="#78899a"){p(0,0,192,60,col);p(0,0,192,4,"#222b3a");p(0,35,192,5,"#283545");for(let x=8;x<192;x+=44){p(x,4,3,36,"#273444");p(x+3,5,1,30,light);}floor();}
    function window(x,y,w=28,h=25){block(x,y,w,h,"#26394b");p(x+3,y+3,w-6,h-6,"#668b9f");p(x+Math.floor(w/2),y,2,h,"#243546");p(x,y+Math.floor(h/2),w,2,"#243546");}
    function lamp(x,y){p(x,y,2,12,"#a4a4a0");p(x-5,y+11,12,3,"#e9c780");p(x-3,y+14,8,1,"#fff0b3");}
    function agent(x,y,white=false,mask=false,pose=0){const suit=white?"#e6e5d9":"#20242e",shade=white?"#a2b0b6":"#3e4656",skin="#ca9a77";p(x-5,y-2,12,2,"#171e2a");p(x-4,y-8,4,7,suit);p(x+2,y-8,4,7,suit);p(x-5,y-19,11,13,suit);p(x-4,y-18,2,10,shade);p(x+4,y-18,2,10,shade);p(x-1,y-19,4,6,white?"#3b4350":"#eee9dc");p(x,y-17,1,5,"#a04442");p(x-4,y-28,9,9,mask?"#eee8d9":skin);p(x-5,y-29,11,3,mask?"#c5c6c4":"#171d28");p(x-3,y-25,2,1,"#252b36");p(x+2,y-25,2,1,"#252b36");if(mask){p(x,y-22,1,2,"#b58c78");p(x-4,y-20,8,1,"#b5b4b0");}else{p(x-3,y-32,8,4,suit);p(x-6,y-29,14,1,shade);}if(pose===1){p(x+6,y-18,8,3,suit);p(x+13,y-18,2,3,skin);}else{p(x-7,y-18,2,10,suit);p(x+6,y-18,2,10,suit);}}
    function crate(x,y,w=18,h=13){block(x,y,w,h,"#8c684e","#4b3a33");line(x+2,y+2,x+w-3,y+h-3,"#b18a5b");line(x+w-3,y+2,x+2,y+h-3,"#624936");}
    function desk(x,y,w=54){p(x,y,w,5,"#805e48");p(x,y,w,1,"#bc9a73");p(x+3,y+5,4,14,"#493b39");p(x+w-7,y+5,4,14,"#493b39");}
    function paper(x,y,w=14){p(x,y,w,9,"#f0dfba");for(let i=0;i<3;i++)p(x+2,y+2+i*2,w-4-(i%2)*3,1,"#8c8479");}
    function folder(x,y){block(x,y,19,12,"#caa56b","#634b3e");p(x+2,y-2,8,3,"#caa56b");p(x+6,y+5,8,3,"#ac4d47");}
    function emblem(x,y,s=1){const co="#e5ddc8";p(x-10*s,y-1*s,21*s,3*s,co);p(x-1*s,y-10*s,3*s,21*s,co);for(const [a,b] of [[0,0],[-10,0],[10,0],[0,-10],[0,10]])p(x+a*s-2*s,y+b*s-2*s,5*s,5*s,co);}
    function alley(){sky();for(const [x,w,h] of [[0,41,49],[43,20,36],[144,22,40],[168,24,53]]){p(x,43-h,w,h,"#26313e");p(x+2,43-h,w-4,2,"#546170");for(let i=0;i<h-9;i+=10){p(x+6,46-h+i,7,5,"#b88a5c");p(x+w-13,46-h+i,7,5,"#5b7589");}}floor();lamp(38,9);}
    function dock(night=false){sky(night);p(0,32,192,28,night?"#294b60":"#438da3");for(let i=0;i<9;i++)p((i*37)%185,34+i*3,12+(i%3)*5,1,"#82b4b7");p(0,44,192,16,"#705746");for(let i=0;i<192;i+=14)p(i,44,1,16,"#423c3a");}
    function ship(x,y){p(x,y,54,7,"#4a3d3c");p(x+4,y+7,46,4,"#332e34");p(x+24,y-25,2,25,"#554e46");p(x+27,y-23,19,17,"#e0d9b8");p(x+3,y-17,18,13,"#c7c4ad");p(x+26,y-28,11,5,"#a44e4a");}
    function lab(){room("#384f62","#728c9a");for(const x of [14,152]){block(x,9,24,29,"#42647a");p(x+4,14,16,14,"#74b9b8");p(x+7,17,10,8,"#b1dbd2");p(x+6,33,12,2,"#d3d2a6");}desk(69,36,54);}
    switch(key){
      case "witness":alley();agent(133,42,false,false,1);p(147,39,16,4,"#77645e");p(163,38,4,5,"#bc9275");p(145,38,5,3,"#4d5865");break;
      case "scout":alley();agent(129,42);p(137,25,9,6,"#ddcfaa");p(139,27,5,1,"#a74845");break;
      case "promotion":room("#566071");emblem(96,17);desk(73,37,58);paper(85,31,17);agent(139,43,true);agent(53,43);break;
      case "training":room("#4c515d");for(const x of [24,154]){p(x,8,2,10,"#252831");block(x-5,18,12,22,"#987255");p(x-3,23,8,2,"#d3ae79");}p(60,44,72,10,"#694e4c");agent(140,43,false,false,1);break;
      case "mission_contact":alley();agent(143,42);crate(14,32);p(130,25,10,6,"#d8c8a1");break;
      case "mission_intel":room("#4c5869");block(66,6,60,25,"#777c69");for(let i=0;i<6;i++){const x=72+(i*19)%47,y=10+(i*7)%16;p(x,y,5,4,"#d8c7a1");line(x+2,y+2,97,20,"#a34f4a");}desk(68,36,59);paper(80,30);break;
      case "mission_document":room("#414654");for(const x of [12,141]){block(x,6,34,36,"#6d5144");for(let j=10;j<39;j+=8){p(x+2,j,30,6,"#303541");for(let k=3;k<30;k+=5)p(x+k,j+1,3,4,["#b29976","#93645d","#70808b"][k%3]);}}desk(70,37);folder(89,27);break;
      case "mission_research":lab();paper(78,29);p(109,23,3,12,"#e6d6af");p(105,24,10,3,"#849da8");p(111,33,8,3,"#e0ba77");break;
      case "mission_fruit":lab();block(87,15,18,20,"#304e5e","#86b9bd");p(91,23,10,9,"#9b629e");p(92,21,8,3,"#bd89b8");p(96,18,2,5,"#6b966b");p(93,25,2,2,"#d3a1d2");p(98,28,2,2,"#d3a1d2");break;
      case "mission_traitor":alley();crate(153,31);agent(140,43,false,false,1);p(137,14,12,2,"#8d434a");break;
      case "mission_guard":room("#696e7c","#b1a595");p(78,36,36,24,"#8d424e");for(const x of [25,161]){p(x,0,8,42,"#e3d9bf");p(x-3,0,14,3,"#c4b48c");}agent(140,43,true,true);agent(52,43,true);p(91,12,10,10,"#d6e6df");p(89,15,14,12,"#b6d0cc");p(92,20,8,6,"#c49e82");p(89,27,14,14,"#ece4cc");break;
      case "mission_elders":room("#373849","#656171");emblem(96,13);desk(50,35,92);for(let i=0;i<5;i++){const x=62+i*17;p(x,23,7,7,"#b5aaa0");p(x-2,29,11,7,"#252936");}folder(91,36);break;
      case "infiltration_0":dock(true);ship(129,36);crate(16,33);agent(127,43);break;
      case "infiltration_1":dock();for(const x of [10,138]){p(x,7,3,36,"#6e6251");p(x,7,36,3,"#8d795d");line(x+3,10,x+28,30,"#8d795d");}crate(14,31);crate(155,30);p(120,34,22,3,"#ba9869");break;
      case "infiltration_2":dock(true);p(0,20,55,22,"#41495a");window(12,23,18,13);p(137,17,55,27,"#444b59");window(150,23,18,13);p(58,42,76,4,"#917359");agent(135,43);break;
      case "infiltration_3":room("#3b4050");window(15,8,36,28);desk(72,36);folder(88,27);agent(143,43);p(90,8,12,3,"#a95750");break;
      case "infiltration_return":dock();ship(112,37);p(14,11,42,30,"#a29477");for(let i=0;i<3;i++)window(18+i*12,16,9,17);p(14,10,42,3,"#786454");break;
      case "exit":alley();p(86,7,20,34,"#161e2b");p(88,9,16,29,"#6d7881");agent(137,43);p(94,32,2,2,"#d0b579");break;
      case "final":room("#292e3e","#536377");emblem(96,15);p(45,42,102,2,"#a2a8a2");p(45,55,102,2,"#a2a8a2");p(45,44,2,11,"#a2a8a2");p(145,44,2,11,"#a2a8a2");agent(143,43,true,true,1);break;
      case "canon_training":room("#55576a");p(62,42,68,11,"#6c5051");for(const x of [16,169]){p(x,9,2,14,"#a4a39e");block(x-4,23,10,18,"#8b674c");}emblem(96,14);break;
      case "canon_enies":sky(false);p(0,35,192,25,"#75a5ae");for(const x of [18,63,114,157]){p(x,10,17,32,"#dfdfd0");p(x-3,7,23,4,"#b6c3c4");p(x+6,17,5,14,"#7895a2");}p(35,25,120,17,"#c5d0ce");p(69,17,54,24,"#e6e3d4");emblem(96,27);p(0,44,192,16,"#82999b");break;
      case "canon_egghead":sky(false);for(const [x,y,w,h] of [[10,16,43,26],[139,12,43,30],[74,8,44,34]]){block(x,y,w,h,"#d3e3df","#688da2");p(x+4,y+5,w-8,4,"#7ec9c9");p(x+7,y+15,w-14,3,"#a4bdc3");}p(0,43,192,17,"#6b9dad");p(12,46,168,2,"#c5e1dd");p(89,3,14,4,"#e7cda1");break;
    }
    const uri=c.toDataURL("image/png");
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 60" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block;image-rendering:pixelated"><image href="'+uri+'" width="192" height="60" style="image-rendering:pixelated"/></svg>';
    cache.set(key,svg);return svg;
  }
  for(const key of keys)art["cp_art_"+key]=()=>draw(key);
  return keys;
}
if(typeof window!=="undefined"&&typeof ART!=="undefined")registerCipherArt(ART,document);
