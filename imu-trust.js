/* 이무의 신임 — 신의 기사단·오로성 전용. 연간 상태와 선택 결과는 flags에 저장한다. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ImuTrust=factory();})(globalThis,function(){
"use strict";
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
// 이무 본인으로 살 때는 자기 자신의 신임을 따지지 않는다.
const high=P=>P?.status==="천룡인"&&(P.rankLevel||0)>=3&&P.flags?.canonLife?.id!=="imu";
const active=P=>high(P)&&!P.story&&!P.flags?.imuDefeated&&!P.flags?.deathCause&&!P.flags?.pendingDeath&&!P.flags?.impelDown&&P.health>0;
function state(P){
 if(!P.flags.imuTrust||typeof P.flags.imuTrust!=="object"){
  P.flags.imuTrust={value:70,stage:"normal",nextAge:P.age,lastYear:P.age,dissent:Number(P.flags.nobleDissent)||0,lastChanceUsed:false,history:[]};
 }
 const d=P.flags.imuTrust;
 d.value=clamp(Number.isFinite(d.value)?d.value:70);
 if(!["normal","summons","mission","judgment","lastMission","rebellion"].includes(d.stage))d.stage="normal";
 d.nextAge=Number.isFinite(d.nextAge)?d.nextAge:P.age;
 d.lastYear=Number.isFinite(d.lastYear)?d.lastYear:P.age;
 d.dissent=Number.isFinite(d.dissent)?d.dissent:Number(P.flags.nobleDissent)||0;
 d.history=Array.isArray(d.history)?d.history:[];
 return d;
}
function adjust(P,delta,reason){
 if(!active(P))return 0;
 const d=state(P),before=d.value;d.value=clamp(before+delta);
 if(d.value!==before){d.history.push({age:P.age,delta:d.value-before,reason});if(d.history.length>20)d.history.shift();}
 return d.value-before;
}
function sync(P){
 if(!active(P))return null;
 const d=state(P),n=Number(P.flags.nobleDissent)||0;
 if(n>d.dissent)adjust(P,-Math.min(30,(n-d.dissent)*(P.rankLevel>=5?8:6)),"세계정부 명령에 대한 불복종");
 d.dissent=n;return d;
}
function promoted(P,level){
 if(!active(P))return;
 const d=state(P);if(level===3){d.lastYear=P.age;d.dissent=Number(P.flags.nobleDissent)||0;d.value=Math.max(d.value,60);d.stage="normal";d.nextAge=P.age;delete P.flags.imuPowerLost;}
 else adjust(P,5,"직급 승진");
}
function annual(P){
 const d=sync(P);if(!d||P.age<=d.lastYear)return;
 adjust(P,-Math.min(20,(P.age-d.lastYear)*(P.rankLevel>=5?2:1)),"정기 충성 평가");
 d.lastYear=P.age;
}
function label(v){return v>=80?"깊은 신임":v>=60?"신임받는 부하":v>=40?"평범한 부하":v>=20?"감시 대상":v>0?"숙청 위기":"처형 대상";}
function stageLabel(s){return ({summons:"빈 왕좌 소환 대기",mission:"특별 임무 대기",judgment:"심판 대기",lastMission:"마지막 임무 대기",rebellion:"이무와의 결전"})[s]||"";}
function stage(d,s,P){d.stage=s;d.nextAge=P.age+1;}
function recover(d,P){if(d.value>=40)stage(d,"normal",P);return d.value>=40;}
function fail(P,api,reason){
 P.health=0;P.flags.deathCause={type:"이무에게 처형당함",unavoidable:true,detail:reason};api.log("이무에게 숙청당함");
}
function losePower(P,api,reason){
 P.flags.imuPowerLost=true;
 if(P.age>=100){P.health=0;P.flags.deathCause={type:"불사의 권능 상실",unavoidable:true,detail:"이무에게 부여받았던 불사의 힘을 잃어 자연수명을 넘긴 몸이 생을 마쳤습니다."};api.log("불사의 권능을 잃고 생을 마침");return false;}
 return true;
}
function exile(P,api,reason){
 const d=state(P);stage(d,"normal",P);
 if(!losePower(P,api,reason))return;
 api.exile();P.flags.gorousei=false;P.flags.imuSecret="betray";P.flags.imuExileAge=P.age;P.flags.imuExilePath=null;P.flags.wgHunt=true;
 api.log(reason+" — 불사의 권능과 천룡인의 지위를 잃고 성지에서 벗어남");
}
function demote(P,api){
 const d=state(P);P.rankLevel=Math.max(2,P.rankLevel-1);P.rankTitle=api.rankTitle(P.rankLevel);P.flags.gorousei=false;P.flags.rankPromotionAge=P.age;P.lastPromotionOfferAge=P.age;
 if(P.rankLevel===2&&P.flags.nobleExam)delete P.flags.nobleExam.cel_exam_pass_entry;
 if(P.rankLevel===3&&P.flags.nobleExam)delete P.flags.nobleExam.cel_exam_pass_officer;
 d.value=45;stage(d,"normal",P);
 if(P.rankLevel<3){P.flags.imuSecret=null;losePower(P,api,"기사단에서 제명됨");}
 api.log("이무의 용서를 받아 직급이 강등됨");
}
function scene(P,api){
 if(!active(P)||api.freed())return null;
 const d=sync(P);if(!d||P.age<d.nextAge||d.stage==="rebellion")return null;
 const kind=d.stage==="normal"?(d.value<40?"warning":null):d.stage;
 if(!kind)return null;
 const age=P.age,originalStage=d.stage,valid=()=>api.current()===P&&active(P)&&!api.freed()&&P.age===age&&d.stage===originalStage&&P.age>=d.nextAge&&(kind!=="warning"||d.value<40);
 const opt=(title,desc,fn)=>({title,desc,run:()=>{if(valid())fn();}});
 const S=(title,body,choices)=>({key:"imu_trust_"+kind+"_"+age,title,body:body+"\n\n현재 이무의 신임: "+d.value+"/100 ("+label(d.value)+")",tags:["imu"],essential:true,major:true,callbackValid:valid,choices});
 const elder=P.rankLevel>=5;
 if(kind==="warning")return S("이무의 불만","판게아 성에서 내려온 비밀 전갈이 당신의 행적을 문제 삼습니다. 세계의 주인이 더 이상 실수를 용납하지 않겠다는 뜻입니다.",[
  opt("경고를 받아들이고 충성을 다짐한다","신임 +8 · 회복하지 못하면 다음 해 소환",()=>{adjust(P,8,"경고 수용");if(!recover(d,P))stage(d,"summons",P);api.log("이무의 경고를 받아들임");}),
  opt("자신의 판단을 굽히지 않는다","신임 -8 · 다음 해 소환",()=>{adjust(P,-8,"경고 거부");stage(d,"summons",P);api.log("이무의 경고에도 뜻을 굽히지 않음");})
 ]);
 if(kind==="summons")return S("빈 왕좌의 소환","빈 왕좌 앞에 불려 나왔습니다. 이무는 당신이 왜 아직도 권능을 받을 자격이 있는지 증명하라고 합니다.",[
  opt("과오를 인정하고 직접 책임지겠다고 한다","신임 +5 · 부족하면 특별 임무",()=>{adjust(P,5,"충성 확인");if(!recover(d,P))stage(d,"mission",P);api.log("빈 왕좌에서 충성을 확인받음");}),
  opt("명령에 의문을 제기한다","신임 -10 · 특별 임무",()=>{adjust(P,-10,"소환 중 반발");stage(d,"mission",P);api.log("빈 왕좌 앞에서 명령에 의문을 제기함");})
 ]);
 if(kind==="mission"||kind==="lastMission"){
  const last=kind==="lastMission",foe=elder?"세계정부에 반기를 든 강자":"세계정부 수송로를 위협하는 세력",base=elder?-.38:-.20;
  return S(last?"마지막 충성의 증명":"이무의 특별 명령","세계정부의 적을 제압하고 성지의 통제권을 되찾으라는 명령이 내려왔습니다. 이번 임무는 당신의 생존을 결정합니다.",[
   opt("직접 임무를 수행한다","승리하면 신임 55 이상 회복 · 패배하면 다음 해 심판 "+api.odds(base),()=>{
    const won=api.battle({foe,base,nonFatal:true,loseHp:[12,25],ignoreRaftelAutoWin:true});
    if(won){adjust(P,Math.max(0,55-d.value),"특별 임무 성공");stage(d,"normal",P);api.log("이무의 특별 임무를 완수함");}
    else{adjust(P,elder?-16:-12,"특별 임무 실패");stage(d,"judgment",P);api.log("특별 임무에 실패해 심판을 기다리게 됨");}
   }),
   opt("명령을 거부한다","다음 해 이무의 심판",()=>{adjust(P,-20,"특별 명령 거부");stage(d,"judgment",P);api.log("이무의 특별 명령을 거부함");})
  ]);
 }
 if(kind==="judgment"){
  const mercy=elder?.10:.25;
  const escapeChance=Math.min(.65,.25+Math.max(0,(Number(P.combat)||0)-40)*.004+Math.max(0,(Number(P.knowledge)||0)-30)*.003);
  const choices=[
   opt("용서를 구한다","용서 확률 "+Math.round(mercy*100)+"% · 한 단계 강등"+(P.rankLevel===3&&P.age>=100?" · 권능 상실로 사망":""),()=>{if(api.random()<mercy)demote(P,api);else fail(P,api,"빈 왕좌 앞에서 용서를 구했지만 이무는 당신의 죄를 용서하지 않았습니다.");}),
   ...(!d.lastChanceUsed?[opt("마지막 충성을 맹세한다","평생 1회 · 마지막 특별 임무",()=>{d.lastChanceUsed=true;stage(d,"lastMission",P);api.log("마지막으로 충성을 증명할 기회를 받음");})]:[]),
   opt("이무에게 반기를 든다","극도로 어려운 2단계 결전 · 패배 시 사망",()=>{api.rebel(P,d);}),
   opt("불사의 권능을 버리고 탈출한다","탈출 성공 확률 "+Math.round(escapeChance*100)+"% · 지위 박탈 · 자연수명 초과 시 사망",()=>{if(api.random()<escapeChance)exile(P,api,"이무의 심판에서 탈출함");else fail(P,api,"불사의 권능을 버리고 판게아 성을 빠져나가려 했지만 이무의 추격을 피하지 못했습니다.");}),
   opt("운명을 받아들인다","사망",()=>fail(P,api,"이무가 불사의 권능을 거두었습니다. 세계의 주인에게 버림받아 생을 마쳤습니다."))
  ];
  return S("빈 왕좌 — 이무의 심판","이무가 손을 들어 당신에게 부여했던 권능을 거두려 합니다. 마지막으로 자신의 운명을 결정해야 합니다.",choices);
 }
 return null;
}
function exileScene(P,api){
 const f=P.flags;if(f.imuExileAge==null||f.imuExilePath||P.age<=f.imuExileAge||P.health<=0||P.status==="천룡인"||f.impelDown||f.pendingDeath||f.deathCause)return null;
 const valid=()=>api.current()===P&&P.health>0&&!f.imuExilePath&&P.status!=="천룡인"&&!f.impelDown&&!f.pendingDeath&&!f.deathCause;
 const c=(title,desc,id,fn)=>({title,desc,run:()=>{if(!valid())return;f.imuExilePath=id;fn();}});
 return {key:"imu_exile_future",title:"불사의 끝 — 새로운 인생",body:"한때 세계의 정점에 있던 당신은 이제 평범한 수명을 가진 몸으로 살아갑니다. 성지의 비밀을 알고 있는 당신에게 새로운 삶의 방향을 선택할 기회가 왔습니다.",essential:true,major:true,callbackValid:valid,choices:[
  c("정체를 숨기고 조용히 살아간다","현재 직업 유지","civilian",()=>{api.log("권력 대신 평범한 삶을 선택함");}),
  ...(!api.freed()?[
  c("혁명군에 합류한다","혁명군 전향","revolution",()=>api.revolution()),
  c("세계정부의 비밀을 폭로한다","명성 상승 · 세계정부의 추격","expose",()=>{P.reputation+=12;f.wgHunt=true;api.news(P.name+", 세계정부의 숨겨진 지배자에 대해 폭로");api.log("세계정부의 비밀을 폭로함");}),
  c("이무에게 복수하겠다고 다짐한다","세계정부 타도 꿈 선택","revenge",()=>{f.imuSecret="betray";api.revenge();api.log("이무에게 복수하기로 결심함");})
  ]:[])
 ]};
}
return {high,active,state,adjust,sync,promoted,annual,label,stageLabel,scene,exileScene,exile,fail,losePower};
});
