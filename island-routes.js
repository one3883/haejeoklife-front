(function routeModule(root){
"use strict";
// Game topology, not canonical geographical distances. Only places in the supplied catalog are usable.
const BLUE=["이스트 블루","웨스트 블루","노스 블루","사우스 블루"],GL="그랜드 라인 전반부",NW="신세계";
const paths=[
["후샤 마을","쉘즈 타운","오렌지 마을","시롭 마을","발라티에","코코야시 마을","로그타운"],
["후샤 마을","그레이 터미널","콜보산","고아 왕국 중심가","쉘즈 타운"],
["쉘즈 타운","시모츠키 마을","시롭 마을"],
["후샤 마을","워십 아일랜드","군함섬 근해","오렌지 마을"],
["오렌지 마을","태엽섬","왕관섬","시롭 마을"],
["시롭 마을","메카 섬","루루카 섬","코코야시 마을"],
["코코야시 마을","고사 마을","코코야시 마을 외곽","로그타운"],
["이르시아 왕국","꽃의 나라"],
["미니언 섬","루브닐 왕국"],
["토리노 왕국","바테리라","소르베 왕국","브리스 왕국"],
["리버스 마운틴","위스키 피크","리틀 가든","드럼섬","나노하나","모크 타운","롱 링 롱 랜드","워터 세븐","스릴러 바크","샤본디 제도","어인섬","펑크 해저드","드레스로자 왕도"],
["나노하나","알바나","유바","모크 타운"],
["드럼섬","오마츠리성","데드 엔드 레이스 항구","기계 섬","모크 타운"],
["드럼섬","아프로 섬","핸드 아일랜드","롱 링 롱 랜드"],
["모크 타운","G-8 나바론","리틀 이스트 블루","워터 세븐"],
["롱 링 롱 랜드","스파이더 마일즈","스파 아일랜드","워터 세븐"],
["워터 세븐","실버 마인","샤본디 제도"],
["드레스로자 왕도","그린 비트","프로덴스 왕국","조우","홀케이크 아일랜드","쿠리","꽃의 도읍","에그헤드","엘바프","엘바프 항구"],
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
const HUB="리버스 마운틴";
const isHub=x=>name(x)===HUB;
const isExpanded=x=>EXPANDED.has(name(x));
const name=x=>typeof x==="string"?x:x?.name;
const price=300000;
function applies(P){return !!P?.place&&!P.story&&!P.flags?.impelDown&&!P.flags?.cpInfiltration&&P.status!=="해군"&&P.status!=="사이퍼 폴"&&P.status!=="천룡인"&&P.job!=="노예"&&!/수감/.test(P.job||"")&&(!SPECIAL.has(name(P.place))||isExpanded(P.place));}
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
 // At most three forward branches; if a route ends, permit the adjacent reverse leg even for a new birth/save.
 const result=(isHub(here)?forward:forward.slice(0,3)).map(n=>({dest:g.by.get(n),kind:isHub(here)?"hub":"forward"}));
 const last=[...(P.worldMap?.route||[])].reverse().find(e=>e.to===here&&e.from&&seen.has(e.from))?.from;
 const reverse=previous.find(n=>n===last&&seen.has(n))||previous.find(n=>seen.has(n))||(!result.length?previous[0]:null);
 if(reverse&&!result.some(r=>r.dest.name===reverse))result.push({dest:g.by.get(reverse),kind:"back"});
 // Arbitrary birthplace/old save at an isolated node can still depart locally.
 if(!result.length){const local=[...g.by.values()].filter(x=>x.name!==here&&x.sea===P.sea).sort((a,b)=>a.name.localeCompare(b.name,"ko"));if(local[0])result.push({dest:local[0],kind:"local"});}
 return result;
}
function alternate(P,all){
 if(!applies(P)||isExpanded(P.place)||P.worldMap?.settlementLocked||![GL,NW].includes(P.sea)||king(P))return null;
 const g=graph(all),here=name(P.place),regular=new Set(choices(P,all).map(r=>r.dest.name)),seen=new Set(P.visitedPlaces||[]);
 // Eternal Pose is a destination-specific, paid direct passage within the current sea.
 return [...g.by.values()].filter(x=>x.sea===P.sea&&x.name!==here&&!regular.has(x.name)&&!seen.has(x.name)&&!SPECIAL.has(x.name)&&!isExpanded(x)&&!["어인섬","샤본디 제도"].includes(x.name)).sort((a,b)=>a.name.localeCompare(b.name,"ko"))[0]||null;
}
function allowed(P,all,dest){return choices(P,all).some(r=>r.dest.name===name(dest));}
function label(P,all,dest){const r=choices(P,all).find(x=>x.dest.name===name(dest));return r?.kind==="hub"?"리버스 마운틴 환승":r?.kind==="back"?"이전 항로":r?.kind==="local"?"근처 항구":r?"다음 항로":"";}
function edges(all){const g=graph(all);return [...g.out].flatMap(([from,ns])=>ns.map(to=>({from,to})));}
root.IslandRoutes={applies,king,choices,alternate,allowed,label,edges,price,isHub,isExpanded};
})(typeof window!=="undefined"?window:globalThis);
