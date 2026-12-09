/* 사이퍼 폴 전용 진로, 충성도, 임무 및 승급 관리 */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.createCipherPol=factory;})(globalThis,function factory(api){
"use strict";
const JOB="사이퍼 폴", RANKS=["후보생","CP1~CP3","CP4~CP6","CP7~CP8","CP9","CP0","CP0 가면 요원"];
const RULES=[null,[25,30,0,0,45,1],[40,45,20,3,50,2],[55,55,40,6,60,2],[70,65,60,10,70,3],[90,75,85,15,80,3],[100,85,95,20,90,4]];
const p=api.player, f=()=>p().flags, rank=()=>p().rankLevel||0, cp=q=>q?.status===JOB&&q.job===JOB;
const free=()=>!!p()&&!p().story&&!p().flags.storyFinale?.completed&&!p().flags.impelDown&&!p().flags.retired&&!p().flags.pendingDeath&&p().health>0&&!/노예|수감/.test(p().job||"")&&!api.freed();
const active=()=>free()&&cp(p());
const eligible=()=>free()&&["민간인","해군"].includes(p().status)&&!["왕","은퇴자"].includes(p().job)&&!p().bountyIssued&&!f().cpFormer;
const clamp=x=>Math.max(0,Math.min(100,x));
const loyalty=()=>f().cpLoyalty??50;
const missions=()=>f().cpMissionWins||0;
const change=(k,n)=>p()[k]=clamp((p()[k]||0)+n);
const loyal=n=>f().cpLoyalty=clamp(loyalty()+n);
const gap=(k,n)=>p().age-(f()[k]??-999)>=n;
const mark=k=>f()[k]=p().age;
const years=q=>q.age-(q.careerStartAge??q.age);
function scene(key,title,body,ready,options,minAge=18){
return {key:"cp_"+key,title,body,essential:true,major:true,minAge,specialPlace:p().place.name,callbackValid:ready,choices:options.map(([title,desc,run])=>({title,desc,run:()=>{if(ready())run();}}))};
}
function witness(){
const ready=()=>eligible()&&p().age>=8&&p().age<=55&&f().cpInterest===undefined;
return scene("witness","골목에서 목격한 비밀 요원","어두운 골목에서 검은 정장을 입은 비밀 요원처럼 보이는 사람이 누군가를 쓰러뜨렸습니다. 상대는 더 이상 움직이지 않습니다. 요원은 시신을 끌고 사라집니다. 세계정부의 명령을 수행하는 사람이라는 소문이 떠오릅니다. 당신은 어떤 생각이 드나요?",ready,[
["멋지다. 나도 세계정부의 권한으로 사람을 없애는 요원이 되고 싶다.","사이퍼 폴에 대한 관심 · 이후 비밀 영입 가능",()=>{f().cpInterest=true;mark("cpWitnessAge");api.log("비밀 요원의 모습을 보고 사이퍼 폴에 관심을 갖게 됨");}],
["무섭다. 조용히 자리를 뜬다.","사이퍼 폴 영입 루트가 열리지 않는다.",()=>{f().cpInterest=false;mark("cpWitnessAge");api.log("비밀 요원을 목격하고 조용히 자리를 떠남");}]
],8);
}
function qualified(){
const q=p();if(q.age<12||q.age>60)return false;
if(q.age<18)return q.combat>=15||q.knowledge>=30;
return q.combat>=35||q.knowledge>=60||(q.status==="해군"&&years(q)>=5&&api.merit()>=30);
}
function scout(){
const ready=()=>eligible()&&f().cpInterest===true&&gap("cpWitnessAge",1)&&gap("cpScoutAge",2)&&qualified();
return scene("scout","세계정부의 비밀 제안","검은 정장을 입은 사람이 접근합니다. 당신이 비밀 요원에 관심을 보였고 자질도 갖추었다는 이야기를 들었다고 합니다. 신분을 숨기고 세계정부를 위해 일할 것인지 묻습니다.",ready,[
["사이퍼 폴의 제안을 받아들인다","기존 직업을 떠나 후보생으로 입문한다.",()=>{mark("cpScoutAge");api.join();f().cpLoyalty=60;f().cpMissionWins=0;f().cpFailures=0;api.log("사이퍼 폴 후보생으로 영입됨");api.achieve("사이퍼 폴에 입문함");}],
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
["elders","오로성의 명령","오로성 직속 기밀 임무의 명령서가 도착했다.","기밀 임무를 수행한다",5,true]];
function reward(n=1){f().cpMissionWins=missions()+n;loyal(5);api.gainMerit(5);p().money+=70000+rank()*40000;change("knowledge",2);api.log("비밀 임무 성공");}
function fail(){f().cpFailures=(f().cpFailures||0)+1;loyal(-8);api.log("비밀 임무 실패");}
function mission(row){
const [id,title,body,action,min,fight]=row,ready=()=>active()&&p().age>=18&&rank()>=Math.max(1,min)&&gap("cpMissionAge",1)&&gap("cpMission_"+id,3);
return scene("mission_"+id,title,body,ready,[
[action,"성공 시 공적·충성도·임무 실적",()=>{let won=fight?api.battle({foe:id==="traitor"?"사이퍼 폴 탈주 요원":id==="fruit"?"정부가 추적하는 능력자":"정부 임무 방해 세력",base:rank()>=5?-.18:.12,loseHp:[8,22],nonFatal:true}):api.random()<Math.min(.95,.45+p().knowledge*.005);mark("cpMissionAge");mark("cpMission_"+id);if(won)reward();else fail();}],
["명령의 정당성을 의심하고 거부한다","충성도 -10",()=>{mark("cpMissionAge");mark("cpMission_"+id);loyal(-10);change("happiness",2);api.log("비밀 임무를 거부함");}]
]);
}
function infiltration(){
const arc=f().cpInfiltration;const stage=arc?.stage||0;
const ready=()=>active()&&rank()>=4&&gap("cpInfiltrationAge",1)&&(stage===0?!f().cpInfiltration&&!api.seen("enies")&&(p().place.name==="워터 세븐"||!api.settled()):f().cpInfiltration?.stage===stage&&p().place.name==="워터 세븐");
if(!stage)return scene("infiltration_0","워터 세븐 잠입 명령","조선소에서 일하는 척하며 정부가 찾는 자료의 행방을 알아내라는 명령이다. 기존 신분은 비밀로 유지된다.",ready,[
["위장 임무를 맡는다","장기 임무 시작",()=>{if(p().place.name!=="워터 세븐"&&!api.travel("워터 세븐"))return;mark("cpInfiltrationAge");f().cpInfiltration={stage:1};api.log("워터 세븐 장기 잠입 임무를 시작함");}],
["다른 임무를 요청한다","충성도 -3",()=>{mark("cpInfiltrationAge");loyal(-3);}]]);
if(stage<3)return scene("infiltration_"+stage,stage===1?"위장 생활의 동료":"흔들리는 마음",stage===1?"조선공들과 함께 일하며 그들의 삶을 알게 되었다.":"당신이 조사하던 사람들이 어느새 소중한 동료가 되었다.",ready,[
["임무에 집중한다","지식 +3 · 충성도 +3",()=>{mark("cpInfiltrationAge");change("knowledge",3);loyal(3);f().cpInfiltration.stage++;}],
["동료들과 시간을 보낸다","관계 +5 · 충성도 -3",()=>{mark("cpInfiltrationAge");change("relationship",5);loyal(-3);f().cpInfiltration.stage++;}]]);
return scene("infiltration_3","잠입 임무의 마지막 명령","상부가 이제 위장 생활을 끝내고 명령을 수행하라고 한다. 당신은 조직과 동료 사이에서 선택해야 한다.",ready,[
["임무를 끝까지 수행한다","주요 임무 실적 +3",()=>{mark("cpInfiltrationAge");delete f().cpInfiltration;f().cpInfiltrationDone=true;reward(3);}],
["동료를 지키고 조직을 떠난다","탈퇴 · 세계정부 수배",()=>{api.defect(false);}]]);
}
function exitScene(){
const ready=()=>active()&&gap("cpExitOfferAge",3);
return scene("exit",f().cpFailures>=3?"버려진 요원":"정의에 대한 의문",f().cpFailures>=3?"반복된 임무 실패로 조직의 신뢰를 잃었다. 상부가 당신을 버릴 수도 있다는 소문이 돌고 있다. 계속 복무할지, 조직을 떠날지 결정해야 한다.":"당신은 세계정부의 명령과 자신의 신념 사이에서 갈등한다. 조직을 떠난다면 추격을 받을 수 있다.",ready,[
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
function next(){
if(!free())return [];
if(!cp(p())){
 if(!eligible())return [];
 if(f().cpInterest===undefined&&p().age>=8&&p().age<=55&&api.random()<.18)return [witness()];
 if(f().cpInterest===true&&gap("cpWitnessAge",1)&&gap("cpScoutAge",2)&&qualified())return [scout()];
 return [];
}
const out=[],pr=promotion();if(pr)out.push(pr);
if(gap("cpTrainingAge",1)&&rank()<6)out.push(training());
if(rank()>=1&&p().age>=18&&gap("cpMissionAge",1)){
const rows=pool.filter(r=>rank()>=r[4]&&gap("cpMission_"+r[0],3));if(rows.length)out.push(mission(rows[Math.floor(api.random()*rows.length)]));
}
if(f().cpInfiltration&&p().place.name!=="워터 세븐"&&gap("cpInfiltrationAge",1)&&!api.settled()){
 const ready=()=>active()&&!!f().cpInfiltration&&p().place.name!=="워터 세븐"&&!api.settled();
 out.push(scene("infiltration_return","잠입 임무 복귀","잠입 임무가 아직 끝나지 않았다. 워터 세븐으로 돌아가야 한다.",ready,[["워터 세븐으로 돌아간다","위장 임무 재개",()=>{if(api.travel("워터 세븐"))mark("cpInfiltrationAge");}],["잠입 임무를 중단한다","충성도 -5",()=>{delete f().cpInfiltration;loyal(-5);mark("cpInfiltrationAge");}]]));
}
if(rank()>=4&&!f().cpInfiltrationDone&&gap("cpInfiltrationAge",1)&&(f().cpInfiltration||(!api.seen("enies")&&(p().place.name==="워터 세븐"||!api.settled())&&api.random()<.35)))out.push(infiltration());
if(rank()===6&&p().combat>=100&&p().knowledge>=85&&loyalty()>=90&&!f().cpFinalWon&&gap("cpFinalAge",3))out.push(finalMission());
if(rank()>=3&&p().age>=18&&gap("cpCanonTrainingAge",4)&&api.random()<.35){
 const name=api.canonMentor();
 if(name){const ready=()=>active()&&rank()>=3&&gap("cpCanonTrainingAge",4)&&api.canonMentor()===name;
 out.push(scene("canon_training",name+"의 실전 지도","같은 조직의 요원 "+name+"와 합동 훈련을 할 기회가 생겼다.",ready,[
 ["대련을 신청한다","전투 경험 · 무투술 +3",()=>{mark("cpCanonTrainingAge");api.skill("무투술",3);change("combat",3);change("health",-2);}],
 ["임무 경험을 듣는다","지식 +4",()=>{mark("cpCanonTrainingAge");change("knowledge",4);}]
 ]));}
}
if(p().age>=18&&gap("cpExitOfferAge",3)&&(loyalty()<35||f().cpFailures>=3||api.random()<.08))out.push(exitScene());
const canonOp=rank()>=5&&api.seen("wano")&&!api.seen("egghead")?"egghead":rank()>=4&&api.seen("crocodile")&&!api.seen("enies")?"enies":null;
if(canonOp&&!f()["cpCanon_"+canonOp]&&p().age>=18){
 const place=canonOp==="egghead"?"에그헤드":"워터 세븐";
 const ready=()=>active()&&!f()["cpCanon_"+canonOp]&&(canonOp==="egghead"?rank()>=5&&api.seen("wano")&&!api.seen("egghead"):rank()>=4&&api.seen("crocodile")&&!api.seen("enies"))&&(p().place.name===place||!api.settled());
 if(ready())out.push(scene("canon_"+canonOp,canonOp==="egghead"?"에그헤드 — 정부의 기밀 지령":"에니에스 로비 — 기밀 작전 지원","원작 사건을 앞두고 조직의 별도 지원 임무가 내려왔다. 원작 사건의 결말 자체는 바꾸지 않는다.",ready,[
 ["지원 임무에 참가한다","현지로 이동 · 성공 시 임무 실적",()=>{if(!api.travel(place))return;const won=api.battle({foe:canonOp==="egghead"?"기밀 작전을 방해하는 무장 세력":"정부 호송선을 습격한 해적단",base:-.08,nonFatal:true,loseHp:[8,22]});f()["cpCanon_"+canonOp]=true;if(won)reward();else fail();}],
 ["지원 명령을 거절한다","충성도 -5",()=>{f()["cpCanon_"+canonOp]=true;loyal(-5);}]
 ]));
}
return out;
}
function progress(){return !cp(p())?(f().cpInterest===true ? .05 : 0):Math.min(1,rank()/6*.55+Math.min(1,p().combat/100)*.15+Math.min(1,p().knowledge/85)*.10+Math.min(1,loyalty()/90)*.10+(f().cpFinalWon ? .10 : 0));}
const done=()=>cp(p())&&rank()===6&&p().combat>=100&&p().knowledge>=85&&loyalty()>=90&&!!f().cpFinalWon;
return {next,requirements,active,cp,loyalty,missions,progress,done,RANKS,qualified};
});

if(typeof window!=="undefined"&&window.createCipherPol){
 window.CipherPol=window.createCipherPol({
 player:()=>p,freed:()=>worldFreed(),random:()=>Math.random(),merit:()=>standing(),gainMerit:n=>gainStanding(n),
 log:t=>log(t),achieve:t=>achieve(t),skill:(k,n)=>sk(k,n),moves:q=>knownRokushiki(q.abilities||[]),
 learnable:()=>rokushikiValid()&&p.flags.rokushikiOfferAge!==p.age?ROKUSHIKI_MOVES.filter(m=>!knownRokushiki().includes(m)):[],
 learn:m=>learnRokushiki(m),promote:()=>advanceCareerRank(),battle:o=>battle(o),seen:id=>canonNewsApplied(id),
 settled:()=>!!window.WorldMap?.isSettled(),
 travel:name=>{if(p.place.name===name)return true;if(window.WorldMap?.isSettled())return false;const d=travelPlaces().find(x=>x.name===name);if(!d)return false;arrive(d);return true;},
 canonMentor:()=>{const candidates=CANON_FOES.filter(x=>x.k==="cp"&&canonFoeActive(x)&&((p.rankLevel>=5&&x.g==="CP0")||(p.rankLevel===4&&x.g==="CP9")));return candidates[0]?.n||null;},
 join:()=>{setCareer("사이퍼 폴","사이퍼 폴");p.rankLevel=0;p.rankTitle="후보생";p.careerStartAge=p.age;p.flags.rankPromotionAge=p.age;p.standing||={};p.standing["사이퍼 폴"]=0;},
 defect:revo=>{
  p.flags.cpFormer=true;p.flags.cpInterest=false;delete p.flags.cpInfiltration;
  if(revo)joinRevolution();else setCareer("구직 준비생","민간인");
  p.bounty=Math.max(p.bounty||0,100000000);p.bountyIssued=true;
  log("사이퍼 폴을 배신해 세계정부의 수배 대상이 됨");addNews("세계정부, 전 사이퍼 폴 요원 "+p.name+"의 추적을 명령");
 }
 });
}
