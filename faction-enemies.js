/* 일반 조우 소속 판정. 명시적인 배신·대련·승급 시험은 전용 사건에서 처리한다. */
(function(root){
"use strict";
const government=new Set(["해군","사이퍼 폴","천룡인","신의 기사단","오로성"]);
const governmentSide=x=>government.has(typeof x==="string"?x:x?.status);
const servingCP=p=>p?.status==="사이퍼 폴"&&p?.job==="사이퍼 폴";
const enemyKind=(p,kind)=>governmentSide(p)&&["cp","navy"].includes(kind)?"pirate":kind;
const governmentFoe=name=>!/탈주|배신|잔당|전 해군|전직|시험관|교관|대련|시험 상대/.test(String(name||""))&&/해군|사이퍼 폴|CP[0-9]|세계정부|오로성|신의 기사단|이무|롭 루치|블루노|카쿠|키자루|아카이누|아오키지|후지토라|료쿠규|사카즈키|센고쿠|타시기|스모커|센토마루/.test(String(name||""));
const normalEnemyAllowed=(p,name)=>!governmentSide(p)||!governmentFoe(name);
const opposed=(a,b)=>(governmentSide(a)&&["해적","혁명군"].includes(b))||(governmentSide(b)&&["해적","혁명군"].includes(a))||(a==="현상금 사냥꾼"&&b==="해적")||(b==="현상금 사냥꾼"&&a==="해적");
const interventionSide=(p,foe)=>governmentSide(p)&&governmentFoe(foe)?"government":"neutral";
const routeConflict=(id,stage)=>id==="고무고무 열매"&&[0,2].includes(stage)||id==="흔들흔들 열매"&&stage===2||id==="마그마그마 열매"&&[1,2].includes(stage)||id==="번쩍번쩍 열매"&&[1,2].includes(stage)||id==="얼음얼음 열매"&&[1,2].includes(stage);
const api=Object.freeze({governmentSide,servingCP,enemyKind,governmentFoe,normalEnemyAllowed,opposed,interventionSide,routeConflict});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.FactionEnemies=api;
})(typeof globalThis!=="undefined"?globalThis:this);
