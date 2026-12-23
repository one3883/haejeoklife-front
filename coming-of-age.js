/* 15세 "어른이 되기 전"의 진로 고르기. 후보(comingOfAge의 전체 목록) 가운데 지금 할 수 있고
 * 어린 시절과 이어진 길만 3~4개 남긴다.
 * - 잠긴 길(수치·재산 부족)은 보이지 않는다. 같은 신분·직업으로 가는 길은 하나만 남긴다(꿈·가업·인연이 먼저).
 * - 순서: 어릴 적 꿈 > 가업 > 어릴 때 맺은 인연 > 기술·수치·놀이의 흔적이 있는 길 > 나머지(MIN개까지만 채움).
 * - 점수는 난수 없이 정한다. 전체 목록은 장면의 _allChoices에 남겨 예전 저장의 선택지도 복원한다. */
(function(root){
"use strict";
const MAX=4,MIN=3,STRONG=36; // 네 번째 자리는 점수가 STRONG 이상인 길만
const P=()=>typeof p!=="undefined"?p:null;
const sv=(x,n)=>Number(x.kid?.skills?.[n])||0;
const DREAM={해군:"navy",해적:"pirate",검사:"adventure",모험가:"adventure",항해사:"sailor",요리사:"cook",장인:"craft",의사:"doctor",학자:"scholar",상인:"trade"};
const TRADE={navy:"navy",pirate:"pirate",charlotte:"pirate",farm:"farm",fish:"fish",trade:"trade",shop:"shop",craft:"craft",clinic:"doctor"};
// 솜씨로 얻는 첫 직업: [기술, 필요한 솜씨, 직업, 갈래]
const JOBS=[["요리",20,"요리사","cook"],["제작",25,"조선공","craft"],["의술",25,"의사 견습","doctor"],["장사",20,"상점 점원","shop"]];
function skillJob(x=P()){
 return x?JOBS.filter(j=>sv(x,j[0])>=j[1]).sort((a,b)=>sv(x,b[0])-sv(x,a[0]))[0]||null:null;
}
/* 일반 진로의 근거: [점수, 이유]. 근거가 없으면 null. */
function reason(path,x){
 const k=x.kid||{},f=x.flags||{},best=l=>l.filter(q=>q[0]>0).sort((a,b)=>b[0]-a[0])[0]||null;
 if(path==="job"){const j=skillJob(x);return j?[30+sv(x,j[0])/2,"손에 익은 "+j[0]+" 솜씨가 있다"]:null;}
 if(path==="scholar"||path==="scientist")return [37+(x.knowledge-50)/2+(path==="scientist"&&sv(x,"제작")>=20?3:0)-(path==="scientist"?1:0),"꾸준히 쌓은 지식이 있다"];
 if(path==="study")return [24+(x.knowledge-30)/3,"집안의 형편과 지식이 받쳐 준다"];
 if(path==="navy")return best([[k.gang==="꼬마 해군대"?48:0,"꼬마 해군대에서 놀던 기억이 있다"],[f.navyPraise||f.navyBlood?46:0,"어릴 때 해군과 닿은 인연이 있다"],[sv(x,"무투술")>=20?28+sv(x,"무투술")/2:0,"몸에 밴 무투술이 있다"],[x.combat>=25?22+x.combat/2:0,"또래보다 힘이 세다"]]);
 if(path==="sailor")return best([[sv(x,"항해술")>=20?28+sv(x,"항해술")/2:0,"손에 익은 항해술이 있다"],[k.gang==="꼬마 탐험대"?42:0,"꼬마 탐험대에서 놀던 기억이 있다"]]);
 if(path==="pirate")return best([[/해적단$/.test(k.gang||"")?47:0,k.gang+"에서 놀던 기억이 있다"],[f.seaDream?20:0,"어릴 때부터 바다를 꿈꾸었다"],[sv(x,"검술")>=20?26+sv(x,"검술")/2:0,"몸에 밴 검술이 있다"],[(k.rep||0)<=-10?36:0,"동네에서는 이미 말썽꾼이다"]]);
 return null;
}
const FILL={job:4,sailor:3,navy:2,pirate:1,study:0,scholar:0,scientist:0};
function rate(c,x){
 const dream=/어릴 적 꿈을 따르는 길/.test(c.desc||"");
 if(dream)return {c,group:DREAM[x.kid?.dream]||"dream",score:300,keep:true};
 if(c._trade)return {c,group:TRADE[c._trade]||c._trade,score:200,keep:true};
 const path=c._path;
 if(!path)return {c,group:/해군/.test(c.title)?"navy":/사냥꾼/.test(c.title)?"hunter":"pirate",score:100+(/해군/.test(c.title)?2:/사냥꾼/.test(c.title)?1:0)}; // 추천서·조수·스카우트
 const why=reason(path,x),j=path==="job"?skillJob(x):null;
 const group=j?j[3]:path==="scientist"?"scholar":path;
 return why?{c:{...c,desc:(j?"배운 솜씨를 살려 "+j[2]+"의 길을 걷는다":String(c.desc||"").replace(/\.$/,""))+" · "+why[1]},group,score:why[0]}:{c,group,score:FILL[path]??0,weak:true};
}
function pick(all,x=P()){
 if(!x||!Array.isArray(all))return all;
 const list=all.filter(c=>!lockReason(c)).map(c=>rate(c,x)).sort((a,b)=>b.score-a.score);
 const out=[],groups=new Set();
 for(const r of list){
  if(out.length>=MAX)break;
  if(!r.keep&&groups.has(r.group))continue;
  if(r.score<STRONG&&out.length>=MIN)continue;
  groups.add(r.group);out.push(r.c);
 }
 return out.length?out:all;
}
/* 꿈은 있는데 아직 그 길의 조건이 모자란가 */
function dreamShort(all){return all.some(c=>/어릴 적 꿈을 따르는 길/.test(c.desc||"")&&lockReason(c));}
root.ComingOfAge={MAX,MIN,pick,rate,reason,skillJob,dreamShort};
})(globalThis);
