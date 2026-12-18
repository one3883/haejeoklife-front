(function routeModule(root){
"use strict";
// Game topology, not canonical geographical distances. Only places in the supplied catalog are usable.
const BLUE=["이스트 블루","웨스트 블루","노스 블루","사우스 블루"],GL="그랜드 라인 전반부",NW="신세계";
const paths=[
["후샤 마을","쉘즈 타운","오렌지 마을","시롭 마을","발라티에","코코야시 마을","로그타운"],
["후샤 마을","그레이 터미널","콜보산","고아 왕국 중심가","쉘즈 타운"],
["쉘즈 타운","시모츠키 마을","시롭 마을"],
["후샤 마을","군함섬","오렌지 마을"],
["오렌지 마을","태엽섬","왕관섬","시롭 마을"],
["시롭 마을","메카 섬","루루카 섬","코코야시 마을"],
["코코야시 마을","고사 마을","코코야시 마을 외곽","로그타운"],
["이르시아 왕국","꽃의 나라"],
["미니언 섬","루브닐 왕국"],
["토리노 왕국","바테리라","소르베 왕국","브리스 왕국"],
["리버스 마운틴","위스키 피크","리틀 가든","드럼섬","나노하나","모크 타운","롱 링 롱 랜드","워터 세븐","스릴러 바크","샤본디 제도","어인섬","펑크 해저드","드레스로자 왕도"],
["나노하나","알바나","유바","모크 타운"],
["드럼섬","데드 엔드 레이스 항구","기계 섬","모크 타운"],
["드럼섬","아프로 섬","핸드 아일랜드","롱 링 롱 랜드"],
["모크 타운","G-8 나바론","리틀 이스트 블루","워터 세븐"],
["롱 링 롱 랜드","스파이더 마일즈","스파 아일랜드","워터 세븐"],
["워터 세븐","실버 마인","샤본디 제도"],
["드레스로자 왕도","그린 비트","프로덴스 왕국","조우","홀케이크 아일랜드","쿠리","꽃의 도읍","에그헤드","엘바프","엘바프 항구"],
["드레스로자 왕도","카라이 바리 섬","프로덴스 왕국"],
["드레스로자 왕도","에레지아","델타 섬","조우"],
["드레스로자 왕도","메르베유","아스카 섬","그란 테소로","홀케이크 아일랜드"],
["프로덴스 왕국","뉴하프만 왕국","바르티고","홀케이크 아일랜드"],
["쿠리","에비스 마을","꽃의 도읍"],
["로그타운","리버스 마운틴"],["꽃의 나라","리버스 마운틴"],["루브닐 왕국","리버스 마운틴"],["브리스 왕국","리버스 마운틴"],
["위스키 피크","리버스 마운틴"],["리버스 마운틴","로그타운"],["리버스 마운틴","꽃의 나라"],["리버스 마운틴","루브닐 왕국"],["리버스 마운틴","브리스 왕국"],
["워터 세븐","에니에스 로비","스릴러 바크"],["샤본디 제도","마린포드","어인섬"],["샤본디 제도","아마존 릴리","어인섬"],
["모크 타운","엔젤 아일랜드"],["롱 링 롱 랜드","웨더리아"],["워터 세븐","쿠라이가나 섬"]
];
const SPECIAL=new Set(["발라티에","스릴러 바크","아마존 릴리","펑크 해저드","에그헤드","쿠라이가나 섬","웨더리아","엔젤 아일랜드","임펠다운","임펠 다운","성지 마리조아","라프텔","오하라","플레반스"]);
const SIDE=new Set(["엔젤 아일랜드","웨더리아","쿠라이가나 섬"]);
const EXPANDED=new Set(["발라티에","리버스 마운틴","위스키 피크","리틀 가든","스릴러 바크","에니에스 로비","마린포드","아마존 릴리","펑크 해저드","에그헤드"]);
// Raftel is outside the regular graph. Its fallback departures must not
// use either travel-only special islands or the special locations on the world map.
const RAFTEL_SPECIAL=new Set([...SPECIAL,...EXPANDED,"카라이 바리 섬","어인섬","스카이피아","어퍼 야드","페어리 바스","나만의 하늘섬","마리조아"]);
function raftelDepartureAllowed(P,dest){
 const from=name(P?.place),to=name(dest);
 return from!=="라프텔"||to===from||!(RAFTEL_SPECIAL.has(to)||dest?.travelOnly||dest?.special||dest?.storyOnly||dest?.country==="스카이피아"||dest?.sea==="특수 장소");
}
const HUB="리버스 마운틴";
const isHub=x=>name(x)===HUB;
const isExpanded=x=>EXPANDED.has(name(x));
const name=x=>typeof x==="string"?x:x?.name;
const price=300000, passagePrice=500000;
const passagePorts={"이스트 블루":"로그타운","웨스트 블루":"꽃의 나라","노스 블루":"루브닐 왕국","사우스 블루":"브리스 왕국",[GL]:"위스키 피크",[NW]:"드레스로자 왕도"};
function applies(P){return !!P?.place&&!P.story&&!P.flags?.impelDown&&!P.flags?.cpInfiltration&&P.status!=="해군"&&P.status!=="사이퍼 폴"&&P.status!=="천룡인"&&P.job!=="노예"&&!/수감/.test(P.job||"")&&(!SPECIAL.has(name(P.place))||isExpanded(P.place)||SIDE.has(name(P.place)));}
function king(P){return P?.dream?.id==="pirate_king"&&P.dream.status==="진행"&&P.status==="해적"&&P.rankTitle==="선장"&&(P.flags?.pirateKingSagaStage||0)>=5&&(P.flags?.pirateKingSagaStage||0)<10;}
function graph(all){
 const by=new Map((all||[]).filter(x=>x?.name&&(!SPECIAL.has(x.name)||SIDE.has(x.name)||isExpanded(x))).map(x=>[x.name,x])), out=new Map(), back=new Map();
 const add=(a,b)=>{if(a===b||!by.has(a)||!by.has(b))return;if(!out.has(a))out.set(a,[]);if(!back.has(b))back.set(b,[]);if(!out.get(a).includes(b)){out.get(a).push(b);back.get(b).push(a);}};
 for(const path of paths){const live=path.filter(n=>by.has(n));for(let i=1;i<live.length;i++)add(live[i-1],live[i]);}
 // Newly added ordinary islands have a local connection rather than becoming unreachable.
 const unlinked=[...by.values()].filter(x=>!out.has(x.name)&&!back.has(x.name)).sort((a,b)=>a.name.localeCompare(b.name,"ko"));
 for(const x of unlinked){const local=[...by.values()].filter(y=>y.name!==x.name&&y.sea===x.sea).sort((a,b)=>Number(!out.has(a.name)&&!back.has(a.name))-Number(!out.has(b.name)&&!back.has(b.name))||a.name.localeCompare(b.name,"ko"));if(local[0]){add(local[0].name,x.name);add(x.name,local[0].name);}}
 return {by,out,back};
}
function choices(P,all,{sameSea=false}={}){
 if(!applies(P)||P.worldMap?.settlementLocked)return [];
 const g=graph(all),here=name(P.place),seen=new Set([...(P.visitedPlaces||[]),name(P.birthPlace),here]), valid=n=>g.by.has(n)&&n!==here&&(!sameSea||g.by.get(n).sea===P.sea);
 let forward=(g.out.get(here)||[]).filter(valid),previous=(g.back.get(here)||[]).filter(valid);
 forward.sort((a,b)=>Number(seen.has(a))-Number(seen.has(b)));
 // Ordinary routes are bidirectional, independent of birthplace or visit history.
 // Keep the established forward order, then offer every adjacent reverse leg.
 const result=forward.map(n=>({dest:g.by.get(n),kind:isHub(here)?"hub":"forward"}));
 const last=[...(P.worldMap?.route||[])].reverse().find(e=>e.to===here&&e.from)?.from;
 previous.sort((a,b)=>Number(b===last)-Number(a===last)||Number(seen.has(a))-Number(seen.has(b)));
 for(const n of previous){
   if(!result.some(r=>r.dest.name===n))result.push({dest:g.by.get(n),kind:isHub(here)?"hub":"back"});
 }
 // Arbitrary birthplace/old save at an isolated node can still depart locally.
 if(!result.length){const local=[...g.by.values()].filter(x=>x.name!==here&&x.sea===P.sea).sort((a,b)=>a.name.localeCompare(b.name,"ko"));if(local[0])result.push({dest:local[0],kind:"local"});}
 return result;
}
function alternate(P,all){
 if(!applies(P)||SIDE.has(name(P.place))||isHub(P.place)||P.worldMap?.settlementLocked||![GL,NW].includes(P.sea)||king(P))return null;
 const g=graph(all),here=name(P.place),regular=new Set(choices(P,all).map(r=>r.dest.name)),seen=new Set(P.visitedPlaces||[]);
 // Eternal Pose is a destination-specific, paid direct passage within the current sea.
 return [...g.by.values()].filter(x=>x.sea===P.sea&&x.name!==here&&!regular.has(x.name)&&!seen.has(x.name)&&!SPECIAL.has(x.name)&&!isExpanded(x)&&!["어인섬","샤본디 제도"].includes(x.name)).sort((a,b)=>a.name.localeCompare(b.name,"ko"))[0]||null;
}
// Paid game-only passage: at most one offer per generated travel event.
// Prefer Reverse Mountain (60% when eligible), preserving the existing cross-sea gateways.
// No story, special-island, prisoner, settlement or Pirate King saga bypass.
function passageCandidates(P,all){
 if(!applies(P)||SIDE.has(name(P.place))||P.age<16||P.worldMap?.settlementLocked||king(P)||isHub(P.place))return [];
 const g=graph(all),regular=new Set(choices(P,all).map(r=>r.dest.name)),here=name(P.place);
 const ports=Object.entries(passagePorts).filter(([sea])=>sea!==P.sea).map(([sea,n])=>g.by.get(n)).filter(x=>x&&x.sea!==P.sea&&x.name!==here&&!regular.has(x.name));
 const hub=g.by.get(HUB);
 // The hub is useful even from the first half of the Grand Line.
 if(hub&&hub.name!==here&&!regular.has(hub.name))ports.unshift(hub);
 return ports;
}
function passages(P,all,random=Math.random){
 const candidates=passageCandidates(P,all);
 if(!candidates.length)return [];
 const hub=candidates.find(isHub),others=candidates.filter(x=>!isHub(x));
 if(hub&&(!others.length||random()<0.6))return [hub];
 return [others[Math.floor(random()*others.length)]];
}
// Revalidate eligibility without rerolling the destination already offered by the event.
function passageAllowed(P,all,dest){return passageCandidates(P,all).some(x=>x.name===name(dest));}
function allowed(P,all,dest){return choices(P,all).some(r=>r.dest.name===name(dest));}
function label(P,all,dest){const r=choices(P,all).find(x=>x.dest.name===name(dest));return r?.kind==="hub"?"리버스 마운틴 환승":r?.kind==="back"?"이전 항로":r?.kind==="local"?"근처 항구":r?"다음 항로":"";}
function edges(all){const g=graph(all),list=[...g.out].flatMap(([from,ns])=>ns.map(to=>({from,to})));for(const e of [...list])if(!SIDE.has(e.to)&&!SIDE.has(e.from)&&!list.some(x=>x.from===e.to&&x.to===e.from))list.push({from:e.to,to:e.from});return list;}
root.IslandRoutes={raftelDepartureAllowed,applies,king,choices,alternate,allowed,label,edges,price,passages,passageAllowed,passagePrice,isHub,isExpanded,isSide:x=>SIDE.has(name(x))};
})(typeof window!=="undefined"?window:globalThis);
