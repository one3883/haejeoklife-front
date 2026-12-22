/* Future era: reviewed ordinary/local event reuse, never rerun the original canon year generator. */
(function(root){
"use strict";
const LOCAL_TITLES=new Set(`부러진 풍차 날개|앞바다의 큰 그림자|첫 밀가루 나르는 날|오른 방앗간 삯|풍차를 물려줄 손|산돼지 사냥|약초꾼의 길|산에서 한 철 나기|도장 대련 날|무논의 모내기|대장간의 숫돌 소리|광에서 나온 옛 칼|마루 끝의 늙은 문하생|수평선의 낯선 돛|해변 비탈길의 짐 나르기|쓸려 내려간 밭흙|섬을 떠나는 또래들|귤 수확철|귤꽃 피는 봄|말려 드는 귤잎|기지 식당 납품|연병장의 아침 구령|출항 준비 손님들|그랜드 라인행 선원 모집|도장 입문 시험|매화차 장사|새벽 권법 체조|접골원의 밤|얼음 구멍 낚시|폭풍에 갇힌 배|장작 나누기|얼음에 긁힌 선체|한 해 한 번 오는 우편선|탐험선 선원 모집|선조의 항해 일지|왕립 지리원의 지원금|거대 새의 둥지|약초 할머니의 부탁|하늘을 덮은 새떼|이름 없는 생물|교회 무료 진료소|성경 낭독의 밤|다른 바다의 씨감자|의사 수업|눈사태 경보|눈길 너머 왕진|산 아래로 내려갈 겨울|향수 공방의 견습 자리|모래바람 뒤의 대청소|낙타 행렬의 막내 자리|왕실 근위대 모집|궁정 서고 열람 허가|모래에 묻힌 우물|모래폭풍이 다가온다|다시 고인 물|현상금 전단 장사|술집 내기 판|웨이버 타기|구름바다의 물고기|야가라 대여점|바다 열차의 기적 소리|수리 기간의 발 묶임|1번 독의 큰 주문|썰물의 길|목이 긴 짐승 길들이기|천막 옮기는 날|몸통 긴 양의 털깎기|그로브 사이의 비눗방울 택시|유원지의 불빛|비눗방울 공방의 다음 주인|산호 정원 일|물을 다루는 무술 도장|광장의 춤 경연|해바라기 언덕|비에 녹은 지붕|한밤의 과자 주문|불꽃 축제 등불 당번|도장의 문하생 모집|거친 땅의 개간|흘러넘친 마을의 장터|거인 잔치의 심부름|전사의 결투 구경|거목 아래의 하루|거인 서고의 사다리|거인 사냥단의 짐꾼|철교 건너 배달|손바닥만 한 발자국|거목의 그늘|코끼리 다리의 흔들림|코끼리가 뿜은 비|폐성의 무기고|흐린 날의 표류자|전쟁터의 흔적|온천 달걀 장사|지친 선원들의 탕|새 원천을 찾아서|톱니바퀴 기름칠|멈춘 시계의 수리|뿔 달린 짐승 무리|떨어진 뿔의 행방|고장 난 장치 계단|곱슬머리 경연|길쭉한 대나무 숲|얼음 폭풍 경보|버려진 공장의 고철|고향 바다 축제|고향에서 온 편지|새 갱도의 은맥|은 부스러기 한 줌|분홍 무도회|화장 수업|모두의 아침 체조|거인 술통 하역 일당|명예를 건 거인 결투|꿈쩍 않는 거인 저울|무너진 공연장의 악보|녹슨 관악기 손질|어린 가수 우타의 이름|봉인된 악보의 전설|붉은 머리 해적단에 관한 소문|아무도 없는 광장의 꽃|폐허의 울림|박람회 노점 자리|보물이 묻혔다는 소문|거대 짐승의 길목|이상하게 자란 약초|칠성제 등불 달기|봉납 검 대장간|별자리로 읽는 날씨|경주선 개조 의뢰|멈춰 버린 태엽 펌프|손가락 곶 사이의 물길|손바닥 분지의 물 나누기|엄지 끝 등대|귤 수확철 일손|절벽 아래 떠밀려 온 상자|하늘에서 온 배의 잔해|구름 관측회|언덕 활공 대회|해안 꽃밭|조용한 항구|폭풍 밤의 산파 일`.split("|"));
const COMPANION_TITLES=new Set(["쓰러진 날의 등","열병의 밤 곁자리","대신 치른 약값","대신 나선 자리","빈자리를 메운 손","벼랑 끝의 약초","다시 걷는 연습","흉터 앞의 사과","등 뒤의 칼날","동료의 빚 문서","갈림길의 제안","꾸려 둔 보따리"]);
const SCHEDULE=["general","island","life","general","character","island","general","life","island","general","character","general","island","life","general","character","island","general","life","general"];
const OLD_TEXT=/천룡인|오로성|신의 기사단|사이퍼 폴|CP[09]|판게아|이무(?:와|의|에게|를|가|는)|왕하칠무해|칠무해|천상금|천상의 금|세계정부|혁명군|노예(?:를|가|의|에게|로| 생활| 경매| 매매)|버스터 콜|레버리|미호크|핸콕|베가펑크|카이도|빅 ?맘|샹크스|검은수염|아카이누|키자루|후지토라|료쿠규|도플라밍고|크로커다일|아론 일당|아론 해적단|루피|조로|나미|우솝|쵸파|로빈|프랑키|상디|에이스|레일리|가반|쿠잔|가프|오하라의 비극/;
const textOf=s=>[s.title,s.body,...(s.choices||[]).map(c=>c.title+" "+(c.desc||""))].join(" ");
const safeText=s=>!OLD_TEXT.test(textOf(s));
const api={LOCAL_TITLES,COMPANION_TITLES,SCHEDULE,safeText};
if(typeof module!=="undefined"&&module.exports){module.exports=api;return;}
root.FutureEventFilter=api;
const active=()=>root.FutureTimeRoute?.active(p);
const free=()=>active()&&p.health>0&&!p.flags.pendingDeath&&!p.flags.impelDown&&!/노예|수감/.test(p.job||"");
const state=()=>p.flags.tokiFuture;
const specialHere=()=>!!root.FutureSpecialEvents?.has(p.place?.name)||!!root.SpecialIslands?.active();
const departureKey=k=>/^special_.*_leave$/.test(k);
const specialLocalKey=k=>/^toki_future_special_/.test(k);
const key=s=>String(sceneKey(s));
const localDefs=()=>root.__PLACE_EVENTS_DATA?.[p.place?.name]?.events||[];
const localKeys=()=>new Set(localDefs().filter(d=>LOCAL_TITLES.has(d.title)&&!(d.when?.afterCanon||d.when?.beforeCanon||d.when?.minYear!=null||d.when?.maxYear!=null)).map(d=>d.key));
const goodSpecial=k=>k==="special_thriller_leave"||/^special_(?:baratie|amazon(?:_daily)?|kurai|weatheria|egg|punk|karai|unmapped|reverse|whiskey|little|enies|marine)_(?:visit|leave|baboon|\d+)$/.test(k);
const normalKey=k=>/^(?:annual_extra_(?:study|health|training|local_help|work|pirate_plan|service|relationships|fruit)|npc_(?:newfriend|rival_new|stranger|duel_.+|reunion_.+|betray_.+|enemy_.+|help_.+)|fam_(?:conflict|ill_.+|sib_.+|spouse|anniv.*|court_.+|meet|child_.+|advice_.+|danger_.+)|hk_(?:train|ryuo|foresight|coat)|haki_learn|rokushiki_special_training|retire_income_.+|jobx_civ(?:arc)?_.+|job_king_.+|job_recruit|job_treasure|job_navytrain|ship_offer|ship_upgrade_.+|ship_job(?:_\d+)?|crew_policy_.+|companion_offer_.+|fr_(?!logia).+|powerpower_(?:awaken|control|swim)|pl_weatheria_.+|hz_(?:storm|seaking|fog)_.+|desert_.+)$/.test(k);
const namedSafe=new Set(["일과 생활","긴 항해","선상 연회","폭풍 속의 항해","순찰 항해","기지의 하루","동기들과의 저녁","바쁜 계절","평범한 나날","이웃과의 정","지나온 세월","악마의 열매를 발견하다"]);
function approved(s){
 if(!s)return false;const k=key(s);
 if(/^toki_future_|^canon_future_/.test(k))return true;
 if(tokiIncompatibleScene(k))return false;
 if(!safeText(s))return false;
 if(localKeys().has(k)||goodSpecial(k)||normalKey(k)||namedSafe.has(k))return true;
 if(/^cb_/.test(k)&&COMPANION_TITLES.has(s.title))return true;
 return false;
}
function fit(s){
 if(!s||!active())return null;const k=key(s);
 if(!approved(s))return null;
 if(s.specialPlace&&s.specialPlace!==p.place?.name)return null;
 if(s.callbackValid&&!s.callbackValid())return null;
 if(s.valid&&!s.valid())return null;
 // A special island must use its dedicated exit, not a generic cross-sea shortcut.
 if(specialHere()&&/^(?:toki_future_cast_sail|toki_future_reuse_travel)$/.test(k))return null;
 if(root.WorldMap?.isSettled()&&/^(special_.*_leave|toki_future_cast_sail|toki_future_reuse_travel|toki_future_reuse_hazard)$/.test(k))return null;
 if(/^toki_future_|^canon_future_/.test(k))return s;
 if(!free()||!statusFits(s)||!currentSceneEligibility(s))return null;
 if(s.choices&&p.age<(s.minAge??MIN_AGE[k]??13)&&!s.essential)return null;
 if(/^fam_(?:court_|meet$)/.test(k)&&p.spouseId&&npcById(p.spouseId)?.alive)return null;
 if(/^fam_child_/.test(k)&&!canHaveChild(npcById(p.spouseId)))return null;
 if(k==="rokushiki_special_training"&&!rokushikiValid())return null;
 if(k==="ship_offer"&&p.vessel)return null;
 if(k==="job_recruit"&&(p.status!=="해적"||p.rankTitle!=="선장"||!p.vessel))return null;
 if(k==="job_treasure"&&p.status!=="해적")return null;
 if(k==="job_navytrain"&&p.status!=="해군")return null;
 if(/^fr_|^powerpower_/.test(k)&&(!p.fruit||p.fruit==="시간시간 열매"))return null;
 if(/^crew_policy_/.test(k)&&!p.flags.ownCrew)return null;
 if(/^hz_/.test(k)&&!p.vessel)return null;
 if(root.WorldMap?.isSettled()&&/^(special_.*_leave|toki_future_cast_sail|toki_future_local_travel)$/.test(k))return null;
 return s;
}
api.fit=fit;
function scene(id,title,body,choices,extra={}){
 return {key:"toki_future_reuse_"+id,title,body,choices,major:true,callbackValid:free,...extra};
}
const ch=(title,desc,run,req)=>({title,desc,run,...(req?{req}:{})});
const tryScene=f=>{try{return f();}catch(e){console.warn("future reusable event",e);return null;}};
function attach(s,valid){if(!s)return null;const prior=s.callbackValid;return {...s,callbackValid:()=>free()&&valid()&&(!prior||prior.call(s))};}
function local(){
 const here=p.place?.name, keys=localKeys();
 const rows=tryScene(()=>PLACE_EVENTS[here]?.())||[];
 const counts=p.flags.pePlaceCount||{};
 const safe=rows.filter(s=>keys.has(key(s))&&(counts[key(s)]||0)<2&&p.age-(p.seenScenes?.[key(s)]??-Infinity)>=20)
  .map(s=>({...attach(s,()=>p.place?.name===here),specialPlace:here,_annualPlaceCandidate:true}));
 // The new catalogue has its own annual slot; legacy local scenes remain restorable.
 const special=root.FutureSpecialEvents?.has(here)?[]:(tryScene(()=>root.FutureSpecialIslands?.())||[]);
 return [...safe,...special.filter(s=>!departureKey(key(s))&&(goodSpecial(key(s))||/^pl_weatheria_/.test(key(s))))].filter(Boolean);
}
function friend(){
 return scene("friend","새로운 시대의 인연","항구에서 같은 바다를 여행하는 사람과 이야기를 나누게 되었습니다.",[
 ch("친구가 된다","새로운 인연",()=>{const n=makeNpc({role:"친구",age:Math.max(18,realAge()+ri(-5,5)),rel:ri(60,75)});n.home=p.place.name;log(n.name+"와 친구가 됨");p.relationship+=3;}),
 ch("인사만 나눈다","행복 +1",()=>{p.happiness+=1;})]);
}
function companion(){
 return scene("companion","함께할 사람","항구에서 새로운 동료를 찾는 모험가가 당신에게 다가왔습니다.",[
 ch("동료로 맞이한다","새로운 동료",()=>{if(p.vessel&&p.vessel.crew>=p.vessel.cap)return;const n=makeNpc({role:"동료",age:ri(18,40),aff:p.status,job:p.status==="해적"?"해적":"민간인",rel:65,power:ri(20,45)});registerCompanionNpc(n,"미래의 항구에서 만난 인연");}),
 ch("각자의 길을 간다","현재 동료 유지",()=>{})],{callbackValid:()=>free()&&(!p.vessel||p.vessel.crew<p.vessel.cap)});
}
function jobChange(){
 const jobs=["요리사","의사 견습","조선공","상인","어부","목수","농부","광부","연구원","과학자","현상금 사냥꾼"].filter(j=>j!==p.job&&Object.hasOwn(careerLadders,j));
 return scene("career","새로운 직업을 찾아","이 시대의 일터에서는 누구나 자신의 능력에 맞는 길을 선택할 수 있습니다.",[
 ...jobs.map(j=>ch(j+"이(가) 된다","직업 변경",()=>{setCareer(j,"민간인");p.flags.retired=false;log("미래에서 "+j+" 일을 시작함");})),
 ch("현재 직업 유지","변경하지 않음",()=>{})],{callbackValid:()=>free()&&p.status==="민간인"&&!["왕","영주"].includes(p.job)&&!p.flags.retired});
}
function hunter(){
 const c=root.FutureCharacters?.CAST.filter(x=>x.role==="criminal"||x.role==="pirate").find(x=>!state().hunterWins?.[x.id]);
 if(!c)return null;
 return scene("hunt_"+c.id,"현상금 의뢰 — "+c.name,c.group+"의 "+c.name+"에 대한 수배가 내려졌습니다. 독립 해군이 체포에 대한 보상금을 지급합니다.",[
 ch("수배범을 추적한다","성공 시 보상금 120만 베리"+oddsText(c.base),()=>{if(p.job!=="현상금 사냥꾼"||state().hunterWins?.[c.id])return;if(battle({foe:c.name,base:c.base,loseHp:[8,20]})){(state().hunterWins||={})[c.id]=true;p.money+=1200000;p.huntContractsCompleted=(p.huntContractsCompleted||0)+1;p.huntReputation=(p.huntReputation||0)+8;gainStanding(5);}}),
 ch("다른 의뢰를 기다린다","보상 없음",()=>{})],{sdId:c.id,callbackValid:()=>free()&&p.job==="현상금 사냥꾼"&&!state().hunterWins?.[c.id]});
}
function yonko(){
 const cast=root.FutureCharacters?.CAST.filter(x=>x.role==="emperor"&&!state().adventure?.wins?.[x.id])||[];
 return scene("yonko","미래의 사황 산하","새로운 사황 세력이 당신의 해적단과 협력을 맺고자 합니다.",[
 ...cast.map(c=>ch(c.group+"의 산하로 들어간다","사황 산하 · 자신의 해적단 유지",()=>{if(p.flags.emperor||p.flags.pirateKingAchieved||p.flags.yonkoUnder)return;p.flags.yonkoUnder=true;p.flags.yonkoLord=c.name;gainStanding(5);log(c.name+"의 산하 해적단이 됨");})),
 ch("독립을 유지한다","현재 소속 유지",()=>{})],{callbackValid:()=>free()&&p.status==="해적"&&p.flags.ownCrew&&standing()>=60&&!p.flags.emperor&&!p.flags.pirateKingAchieved&&!p.flags.yonkoUnder&&cast.length>0});
}
function nation(){
 if(p.job==="왕"&&p.flags.nationStage===1)return scene("nation_union","세계 연합에 참가하다","새로 세운 나라에 세계 연합의 대표들이 찾아왔습니다. 다른 나라와 동등한 자격으로 협력할 수 있습니다.",[
 ch("세계 연합에 참가한다","명성 +5 · 관계 +3",()=>{p.flags.nationStage=99;p.reputation+=5;p.relationship+=3;log(p.flags.nation+"이 세계 연합에 참가함");}),ch("독립을 유지한다","현재 상태 유지",()=>{p.flags.nationStage=99;})],{callbackValid:()=>free()&&p.job==="왕"&&p.flags.nationStage===1});
 if(!nationFoundEligible())return null;
 return scene("nation","나만의 나라","8천만 베리 이상의 재산을 바탕으로 섬에 새로운 나라를 세울 수 있습니다. 새로운 세계에서는 다른 나라와 동등한 권리를 갖습니다.",[
 ch("자신의 나라 세우기","8천만 베리 지출 · 왕 취임",()=>{if(!nationFoundEligible())return;p.money-=80000000;p.flags.nation=p.name+" 왕국";p.flags.nationStage=1;p.flags.nationAsked=true;setCareer("왕","민간인",NATION_FOUNDING_TOKEN);p.flags.nationRoyalCareer=true;achieve("나라를 세움");addNews("신생국 '"+p.flags.nation+"' 건국");},{money:80000000}),
 ch("지금의 삶을 유지한다","건국하지 않음",()=>{p.flags.nationAsked=true;})],{callbackValid:()=>free()&&nationFoundEligible()});
}
function trade(){
 return scene("trade","항구의 거래 제안","상인이 다른 섬에서 들여온 물건을 함께 팔자고 제안합니다.",[
 ch("30만 베리를 투자한다","성공 시 60만~100만 베리 회수",()=>{if(p.money<300000)return;p.money-=300000;if(Math.random()<.5+p.knowledge/250)p.money+=ri(600000,1000000);sk("장사",2);},{money:300000}),
 ch("시세만 알아본다","지식 +2",()=>{p.knowledge+=2;})]);
}
function trainSword(){
 return scene("sword","검술을 익히는 시간","섬의 도장에서 기본 자세와 검의 움직임을 연습합니다.",[
 ch("목검으로 대련한다","검술 +4 · 전투력 +2 · 건강 -2",()=>{sk("검술",4);p.combat+=2;p.health-=2;}),
 ch("검의 자세를 복습한다","검술 +2",()=>sk("검술",2))],{callbackValid:()=>free()&&!p.flags.retired});
}
function travel(){
 const here=p.place?.name, destinations=travelPlaces().filter(x=>x.name!==here&&x.sea===p.sea&&!/임펠|마리조아/.test(x.name));
 const preferred=root.WorldMap?.preferred(destinations);
 const dests=[...new Set([preferred,...destinations.filter(x=>x!==preferred).sort(()=>Math.random()-.5).slice(0,4)].filter(Boolean))];
 if(!dests.length||root.WorldMap?.isSettled()||specialHere())return null;
 return scene("travel","다른 섬으로 떠날 기회","같은 바다의 여러 섬으로 향하는 배편을 찾았습니다.",[
 ...dests.map(d=>({...ch(d.name+"으로 향한다","섬 이동",()=>{if(!root.WorldMap?.isSettled()&&root.Marineford?.canEnter(p,d)!==false)arrive(d);}),_lock:()=>root.Marineford?.canEnter(p,d)===false?"군항 출입 제한":null})),
 ch("이곳에 머문다","현재 섬 유지",()=>{})],{callbackValid:()=>free()&&p.place?.name===here&&!root.WorldMap?.isSettled()});
}
function hazard(){
 if(!p.vessel||root.WorldMap?.isSettled())return null;
 const original=hazardScene(p.place,2,true);
 if(!original)return null;
 const v=p.vessel,here=p.place?.name;
 return {...original,essential:false,major:true,cooldown:3,callbackValid:()=>free()&&p.vessel===v&&p.place?.name===here&&!root.WorldMap?.isSettled()};
}
function general(){
 const out=annualSupplementPool().filter(s=>key(s).startsWith("annual_extra_"));
 const add=(f,valid=()=>true)=>{if(!valid())return;const s=tryScene(f);if(s)out.push(attach(s,valid));};
 add(dailyLifeScene);add(npcScene);add(familyScene);add(friend);
 add(companion,()=>!p.flags.retired&&(!p.vessel||p.vessel.crew<p.vessel.cap));
 add(trade,()=>p.age>=18);add(trainSword,()=>!p.flags.retired);
 add(hakiLearnScene);add(hakiScene,()=>p.haki?.length>0);add(rokushikiTrainingScene);
 add(retirementScene,()=>p.age>=60&&!p.flags.retired);add(retirementIncomeScene,()=>retirementActive());
 add(jobChange,()=>p.status==="민간인"&&!["왕","영주"].includes(p.job)&&!p.flags.retired);
 add(()=>civilianCareerEvents()?.next(p.job),()=>p.status==="민간인"&&!p.flags.retired);
 add(kingJobScene,()=>p.job==="왕");add(recruitScene,()=>p.status==="해적"&&p.rankTitle==="선장"&&!!p.vessel);
 add(treasureScene,()=>p.status==="해적");add(navyTrainingScene,()=>p.status==="해군");
 add(shipOfferScene,()=>!p.vessel&&p.status!=="해군");add(shipUpgradeScene,()=>canUpgradeShip());
 add(hazard,()=>!!p.vessel&&!root.WorldMap?.isSettled());
 add(travel,()=>!root.WorldMap?.isSettled()&&!specialHere());
 // 시간시간 열매 자체의 비전투 제약과 한 인생 한 번 이동은 유지한다.
 add(fruitScene,()=>!!p.fruit&&!["시간시간 열매","부활부활 열매"].includes(p.fruit));
 if(!p.flags.hiddenFruit&&Math.random()<fruitFindRate())add(devilFruitScene,()=>!p.flags.hiddenFruit);
 const cb=(root.__CALLBACKS||[]).filter(d=>d.pool==="companion"&&COMPANION_TITLES.has(d.title)&&root.__cbFits?.(d));
 if(cb.length){const s=tryScene(()=>root.__cbScene(rand(cb)));if(s&&safeText(s))out.push({...attach(s,()=>!!root.__cbFits?.(cb.find(d=>d.key===s.key))),key:"toki_future_reuse_companion_event_"+s.key});}
 return out.filter(Boolean);
}
function specialProgress(){
 const out=[];
 if(p.job==="현상금 사냥꾼")out.push(hunter());
 if(p.status==="해적"&&p.flags.ownCrew&&standing()>=60&&!p.flags.yonkoUnder&&!p.flags.emperor&&!p.flags.pirateKingAchieved)out.push(yonko());
 if(p.job==="왕"&&p.flags.nationStage===1||nationFoundEligible())out.push(nation());
 return out.filter(Boolean);
}
function choose(pool){const valid=pool.filter(s=>s&&fit(s)&&annualCandidate(s,true));return valid.length?rand(valid):null;}
function addOrdinary(life,cast){
 const s=state();
 const necessary=cast.filter(x=>/toki_future_cast_(?:dream(?:_done)?$|pirate_final$|pirate_career$|fight_(?:pirate|sword)_|train_(?:pirate|sword)$|blade_)/.test(key(x))||(key(x)==="toki_future_cast_sail"&&["future_pirate","world_tour"].includes(p.dream?.id)));
 const optional=cast.filter(x=>!necessary.includes(x));
 const priority=specialProgress();
 // Keep rare irreversible progression offers available independently of the ordinary mix.
 const milestones=priority.filter(x=>/^toki_future_reuse_nation/.test(key(x)));
 scenes.push(...milestones.filter(x=>fit(x)));
 // Birth and goal completion are mandatory progression, not quota events.
 const birth=tryScene(annualChildBirthScene);if(birth&&fit(birth))scenes.push(birth);
 if(p.age>=20&&p.age<=45&&!p.spouseId&&p.dream?.id==="family"&&p.age%2===0){const x=tryScene(courtshipScene);if(x&&fit(x))scenes.push(x);}
 scenes.push(...necessary.filter(x=>fit(x)));
 const buckets={general:general(),island:local(),life,character:[...optional,...priority.filter(x=>!milestones.includes(x))]};
 // Reserve local experience and departure before drawing optional candidates.
 const own=fit(root.FutureSpecialEvents?.offer());
 const leave=fit(root.SpecialIslands?.futureDeparture());
 if(own)scenes.push(own);
 const count=Math.max(annualMinimum(p),3)-Number(!!own)-Number(!!leave);
 let cursor=Number(s.eventMixCursor)||0;
 for(let i=0;i<count;i++){
  const category=SCHEDULE[cursor%SCHEDULE.length];cursor++;
  const fall=[category,...["general","island","life","character"].filter(x=>x!==category)];
  let selected=null;
  for(const name of fall){selected=choose(buckets[name]);if(selected){selected._futureCategory=name;break;}}
  if(selected)scenes.push(selected);
 }
 if(leave)scenes.push(leave);
 s.eventMixCursor=cursor;
}
api.addOrdinary=addOrdinary;
// Called after direct arrival and during resume / finishing a scene. Keep departures
// at the end of the current queue, and never re-offer after a choice in the same year.
api.ensureSpecialYear=function(insertAt=null){
 if(!free()||!specialHere()||p.worldMap?.voyage||scenes.some(s=>key(s)==="world_flood"&&!s.applied))return;
 const here=p.place?.name;
 const queued=predicate=>scenes.slice(Math.max(0,sceneIndex)).some(s=>s&&s.specialPlace===here&&predicate(key(s))&&fit(s));
 if(!queued(specialLocalKey)){
  const own=fit(root.FutureSpecialEvents?.offer());
  if(own){
   const nextExit=scenes.findIndex((s,i)=>i>=Math.max(0,sceneIndex)&&s?.specialPlace===here&&departureKey(key(s))&&fit(s));
   const i=insertAt??(nextExit<0?scenes.length:nextExit);
   scenes.splice(i,0,own);
  }
 }
 if(!queued(departureKey)){
  const leave=fit(root.SpecialIslands?.futureDeparture());
  if(leave)scenes.push(leave);
 }
};
api.supplement=function(life){return choose([...general(),...local(),...life]);};
api.restore=function(k){
 if(!active())return null;
 if(specialLocalKey(k))return root.FutureSpecialEvents?.restore(k)||null;
 if(k==="toki_future_reuse_friend")return friend();
 if(k==="toki_future_reuse_companion")return companion();
 if(k==="toki_future_reuse_career")return jobChange();
 if(k==="toki_future_reuse_trade")return trade();
 if(k==="toki_future_reuse_sword")return trainSword();
 if(k==="toki_future_reuse_yonko")return yonko();
 if(k.startsWith("toki_future_reuse_hunt_"))return hunter();
 if(k==="toki_future_reuse_nation"||k==="toki_future_reuse_nation_union")return nation();
 if(k==="toki_future_reuse_hazard")return hazard();
 if(k==="toki_future_reuse_travel")return travel();
 return null;
};
// Existing battle() queues an immediate result scene; it is safe only for a battle actually played in this era.
// Any reused encounter that asks the shared opponent selector receives only this era's cast.
const oldFoe=canonFoe;
canonFoe=function(kind,minT,maxT){
 if(!active())return oldFoe.apply(this,arguments);
 const cast=root.FutureCharacters?.CAST||[];
 const roles=kind==="navy"?["navy"]:kind==="hunter"?["hunter"]:["criminal","pirate","emperor"];
 const tier=c=>c.role==="emperor"||c.id==="future_marshal"?4:c.role==="navy"||c.role==="pirate"?3:2;
 const pool=cast.filter(c=>roles.includes(c.role)&&tier(c)>=minT&&tier(c)<=maxT&&!(p.flags.tokiFuture.adventure?.wins?.[c.id]));
 const c=pool.length?rand(pool):null;
 return c?{label:c.name,group:c.group,name:c.name,tier:tier(c),base:c.base}:{label:"이 시대의 무법자",group:"무소속",name:"무법자",tier:1,base:.3};
};
const oldBattle=battle;
battle=function(opts){
 const future=active(),from=sceneIndex;
 const result=oldBattle.apply(this,arguments);
 if(future){const sc=scenes.slice(from+1).find(x=>/^battle_/.test(key(x)));if(sc)sc.key="toki_future_reuse_result_"+sc.key;}
 return result;
};
})(typeof globalThis!=="undefined"?globalThis:this);
