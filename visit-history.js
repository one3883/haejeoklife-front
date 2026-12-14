/* One source of truth for confirmed island and sea visits. */
(function(root){
"use strict";
const SEAS=["이스트 블루","웨스트 블루","노스 블루","사우스 블루","그랜드 라인 전반부","신세계"];
const seaSet=new Set(SEAS);
const names=a=>[...new Set((Array.isArray(a)?a:[]).filter(x=>typeof x==="string"&&x.trim()))];
const isRemoved=n=>/^(오마츠리성|오마츠리 성|오마츠리 섬|오마츠리섬)$/.test(n);
const alias=n=>n==="임펠 다운"?"임펠다운":n;
function seaOf(place){return place?.name!=="리버스 마운틴"&&!/^(페어리 바스|달|먼 바다|미상|위치 미상)$/.test(place?.name||"")&&seaSet.has(place?.sea)?place.sea:null;}
function record(P,place){
 if(!P||!place?.name||typeof place.name!=="string"||/^(먼 바다|미상|위치 미상)$/.test(place.name))return false;
 const name=alias(place.name);
 P.visitedPlaces=names(P.visitedPlaces).map(alias);if(!P.visitedPlaces.includes(name))P.visitedPlaces.push(name);
 const sea=seaOf(place);P.visitedSeas=names(P.visitedSeas).filter(s=>seaSet.has(s));
 if(sea&&!P.visitedSeas.includes(sea))P.visitedSeas.push(sea);
 if(sea){P.visitSeaByPlace=P.visitSeaByPlace||{};P.visitSeaByPlace[name]=sea;}
 return true;
}
function historyPlaces(history,catalog){
 const candidates=[...catalog].filter(x=>x?.name).sort((a,b)=>b.name.length-a.name.length),out=[];
 for(const line of history||[]){
  if(typeof line!=="string")continue;
  // Match only completed player movement log endings. The longest island name wins.
  const body=line.replace(/^\d+세\s*·\s*/,"").trim();
  const match=candidates.find(x=>["에 도착함","에 기항함","에 표류함","으로 이동함","로 이동함","(으)로 이동함","으로 이주함","로 이주함","(으)로 이주함","으로 처음 이주함","로 처음 이주함","으로 다시 이주함","로 다시 이주함","으로 여행을 다녀옴","로 여행을 다녀옴"].some(end=>body.endsWith(x.name+end)));
  if(match)out.push(match.name);
 }
 return names(out);
}
function sync(P,catalog=[]){
 if(!P)return [];
 const lookup=new Map(catalog.filter(x=>x?.name).map(x=>[alias(x.name),x]));
 for(const x of [P.birthPlace,P.place])if(x?.name)lookup.set(alias(x.name),x);
 const had=Array.isArray(P.visitedPlaces),oldSeas=names(P.visitedSeas);
 const route=(P.worldMap?.route||[]).filter(x=>x&&typeof x.to==="string"&&!isRemoved(x.to)&&!isRemoved(x.from)&&!["출항","예정","항해 중"].includes(x.kind));
 const confirmed=names([...(had?P.visitedPlaces:historyPlaces(P.history,catalog)),...(P.saga?.trips||[]),...route.map(x=>x.to),P.birthPlace?.name,P.place?.name].map(alias)).filter(n=>!/^(먼 바다|미상|위치 미상)$/.test(n));
 P.visitedPlaces=confirmed;
 const saved=P.visitSeaByPlace||{},map={};
 for(const n of confirmed){
  const place=lookup.get(n);
  const sea=place?seaOf(place):isRemoved(n)?"그랜드 라인 전반부":seaSet.has(saved[n])?saved[n]:null;
  if(sea)map[n]=sea;
 }
 P.visitSeaByPlace=map;
 const supported=new Set(Object.values(map));
 // Retain the old sea order, but do not count a sea unsupported by an arrived island.
 P.visitedSeas=names([...oldSeas.filter(s=>supported.has(s)),...supported]);
 const legacy=names([...(P.legacyUnverifiedSeas||[]),...oldSeas.filter(s=>seaSet.has(s)&&!supported.has(s))]).filter(s=>!supported.has(s));
 if(legacy.length)P.legacyUnverifiedSeas=legacy;else delete P.legacyUnverifiedSeas;
 return P.visitedPlaces;
}
function driftCandidates(origin,pool,nearby){
 const valid=pool.filter(x=>x?.name&&x.name!==origin?.name&&x.sea===origin?.sea&&!x.travelOnly&&!x.storyOnly&&!x.special&&!/리버스 마운틴|마리조아|임펠\s*다운|근해|해역|스카이피아|엔젤 아일랜드|웨더리아|어퍼 야드|어인섬|용궁|라프텔/.test(x.name));
 if(!valid.length)return [];
 const near=typeof nearby==="function"?nearby(origin,valid,pool):valid;
 return near.length?near:valid;
}
root.VisitHistory={SEAS,record,sync,historyPlaces,seaOf,driftCandidates,isRemoved};
if(typeof module!=="undefined"&&module.exports)module.exports=root.VisitHistory;
})(typeof window!=="undefined"?window:globalThis);
