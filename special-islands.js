/* 특수 장소: 지역 전용 사건을 우선 배치하되 공통 인생 진행은 유지한다. */
(()=>{
"use strict";
const data={
 "리버스 마운틴":["reverse","산을 거슬러 흐르는 바다","거대한 해류가 산꼭대기를 향해 치솟습니다. 여러 바다에서 온 항해자들이 물살이 잦아들 때를 기다립니다.","항해사에게 해류를 읽는 법을 묻는다","다음 항로를 살핀다"],
 "위스키 피크":["whiskey","선인장처럼 솟은 바위","선인장 모양의 바위가 항구를 둘러싸고 있습니다. 배에서 내린 여행자들은 물과 식량을 챙깁니다.","항구에서 항해 정보를 모은다","배에서 휴식을 취한다"],
 "리틀 가든":["little","태고의 섬","울창한 숲에서 거대한 생물의 울음이 들립니다. 숲 깊숙한 곳에서는 땅이 진동합니다.","해안에서 생물의 흔적을 조사한다","안전한 곳에서 기다린다"],
 "에니에스 로비":["enies","사법섬 외곽의 바다","바다 한가운데 거대한 낙차가 이어집니다. 통제된 수역을 피해 외곽 항로를 확인합니다.","해류와 통행 표지를 기록한다","안전한 항로로 물러난다"],
 "마린포드":["marine","군항의 외곽 항로","군함이 드나들던 거대한 항구의 외곽에 도착합니다. 해상 표지를 따라 통행 가능한 수역을 확인합니다.","항구의 구조를 관찰한다","조용히 배에서 기다린다"],
 "발라티에":["baratie","해상 레스토랑의 식탁","주방에서 주문이 밀려들고 요리사들이 분주하게 움직입니다.","식사 비용을 내고 식사한다","주방의 일손을 돕는다"],
 "스릴러 바크":["thriller","안개 속의 거대한 배","짙은 안개 속에서 기묘한 저택과 움직이는 그림자가 보입니다.","조심스럽게 주변을 살핀다","안전한 선착장으로 물러난다"],
 "아마존 릴리":["amazon","쿠자 전사들의 경계","섬의 경계를 지키는 쿠자 전사들이 외부인의 움직임을 살핍니다.","거리를 두고 통행 허가를 요청한다","해안에서 조용히 기다린다"],
 "펑크 해저드":["punk","위험한 연구섬","극단적인 기후와 버려진 시설 때문에 이동하기 어렵습니다.","안전한 통로를 조사한다","위험 구역을 피한다"],
 "쿠라이가나 섬":["kurai","폐허와 검의 섬","어두운 숲 너머로 오래된 성의 첨탑이 보입니다. 검을 든 휴먼드릴들이 숲속에서 움직입니다.","성으로 향하는 길을 살핀다","해안가에서 쉬어 간다"],
 "웨더리아":["weatheria","하늘에 떠 있는 기상섬","작은 하늘섬의 학자들이 구름과 바람을 관측하고 있습니다. 여행자를 위한 쉼터도 마련되어 있습니다.","학자들에게 섬을 안내받는다","구름 위 풍경을 감상한다"],
 "카라이 바리 섬":["karai","낯선 깃발이 걸린 항구","해안에 정박한 배들과 물자를 옮기는 사람들의 모습이 보입니다. 섬에 머물며 주변 사정을 알아볼 수 있습니다.","항구 사람들과 이야기를 나눈다","해안에서 휴식을 취한다"],
 "에그헤드":["egg","미래섬의 시설","첨단 시설이 늘어선 섬에서 출입이 통제된 구역을 발견합니다.","허용된 구역을 둘러본다","통제 구역에서 물러난다"],
 "라프텔":["raftel","마지막 섬의 해변","파도 소리 말고는 아무것도 들리지 않는 해변입니다. 부두도 등대도 없고, 모래 위에는 당신의 배에서 내린 발자국뿐입니다. 숲 너머로 오래된 돌벽이 살짝 보입니다.","돌벽이 보이는 쪽으로 걷는다","모래밭에 앉아 바다를 본다"]
};
const RAFTEL_ISLE="라프텔";
// 라프텔은 사람이 살지 않는 섬이다. 항구·주민·다른 배가 있어야 하는 사건은 나오지 않는다.
const RAFTEL_BLOCK=/^(?:voyage$|island_|ship_|loan_|corrupt_|alliance_|occupy_|strong_foe$|fr_market|fruit_crew$|jobx_|cel_|cp_witness$|martial_|fam_meet$|npc_(?:stranger|rival_new)|companion_offer_|saga_(?:pa_|big_order|late_treasure)|sea_(?!rise$)|fight_|rokushiki_|job_(?:recruit|raid|treasure|crewwar|alliance|occupy|business|navy))/;
// 이 규칙이 생기기 전에 저장된 해를 복구할 때는 예전처럼 보통 섬으로 다룬다.
const raftelReady=()=>typeof yearTune==="undefined"||yearTune>=7;
// 루피·이무와의 결전이 끝나기 전에는 섬을 떠날 수 없고, 다른 사람의 배를 탄 선원은 혼자 떠나지 못한다.
const raftelHeld=()=>(typeof atRaftel==="function"&&atRaftel())||!!window.CompanionDream?.member(p);
// 신규 출생은 금지하되 기존에 이곳에서 태어난 어린이 저장은 성인이 될 때까지 원래 흐름을 유지한다.
// 보아 핸콕으로 살 때의 아마존 릴리(hancock-life.js)도 같다.
const legacyChild=()=>p?.age<16&&(p?.birthPlace?.name==="쿠라이가나 섬"&&p.place?.name==="쿠라이가나 섬"||!!window.HancockLife?.child(p));
// A newly added travel-only island must never fall into the deny-all filter
// just because its dedicated event catalogue has not been written yet.
const genericTravel=["unmapped","낯선 섬의 풍경","처음 보는 해안과 건물 사이로 여행자들이 오갑니다. 안전한 곳에서 주변을 살피거나 다음 항로를 준비할 수 있습니다.","주변의 항로 정보를 모은다","안전한 곳에서 휴식한다"];
const current=()=>p&&p.place&&!legacyChild()&&(p.place.name!==RAFTEL_ISLE||raftelReady())&&(data[p.place.name]||(p.place.travelOnly===true?genericTravel:null));
const HUB="리버스 마운틴",hubPorts=["위스키 피크","로그타운","꽃의 나라","루브닐 왕국","브리스 왕국"];
const atHub=()=>p?.place?.name===HUB;
const oldFit=fitScene;
// A birthplace restriction is not a life-progression restriction.
// Region-specific scenes still require their own location and ordinary eligibility.
const LIFE_KEYS=/^(?:etn_|dkp_|lst_|yv_|nvh_|nyr_|cnd_|hkn_|srace_|cft_|adm_|elb_|ftr_|cl_|nobr_|fam_|npc_|dialogue_|cm_|companion_|map_reunion_|marriage(?:_|$)|wedding(?:_|$)|birth_|child_|kid_|childhood_|dream_|job_|jobx_|cp_|revo_|cel_|slave_|retire_|fr_|fruit_|hk_|haki_|martial_|sword_|blade_|kamusari|rokushiki|powerpower_|sroute_|darkdark_|nidhogg_|goro_|void_|pika_|pirate_king_|warlord_|crew_policy_|ship_(?:offer|upgrade|job)|loan_|promise_|spared_|stranger_|revenge_|rivalfinal_|race_|life_|seed_back_|cb_|arc_|saga_|imu_|exnoble_|corrupt_|nation_|island_(?:governance$|opportunity_)|annual_extra_|year_minimum_event$|world_|canon_|news_|impact_|sea_rise$|flood_survive$|battle_|fight_|impel_|toki_|strong_foe$|chosen_|fan_letter_|occupy_|alliance_|legend_)/;
function allowedSpecialScene(s,d){
 const k=String(sceneKey(s));
 if(s.specialPlace)return s.specialPlace===p.place.name;
 // Old generic arrival scenes must not replace the dedicated transit events.
 if(/^saga_arr_/.test(k))return false;
 if(d[0]==="raftel"&&RAFTEL_BLOCK.test(k))return false;
 if(k==="voyage"||k==="island_move_offer")return !s.callbackValid||s.callbackValid();
 if(/^arrive_/.test(k))return !!s.islandPlace&&p.worldMap?.voyage?.to===s.islandPlace;
 if(/^(?:hz_|isle_)/.test(k)&&p.worldMap?.voyage)return true;
 if(k.startsWith("special_"))return k.startsWith("special_"+d[0]+"_");
 if(k.startsWith("intervention_"))return k==="intervention_"+d[0]||k.startsWith("intervention_reunion_")||!!s.callbackValid;
 if((s.tags||[]).includes("world-news")||(s.tags||[]).includes("world")||/^세계의 소식/.test(String(s.title||"")))return true;
 // Physical location events from elsewhere must retain a location guard.
 if(/^(?:pl_|pe_|pf_|pk_|arrive_|tragedy_|sea_|hz_|isle_)/.test(k)&&k!=="sea_rise")return !!s.callbackValid&&s.callbackValid();
 if(s.promotion)return true;
 if(k==="첫 직업을 정하다"||k==="자유를 되찾은 뒤"||k==="직업을 바꿀 기회")return true;
 return LIFE_KEYS.test(k);
}
fitScene=function(s){
 if(!s)return null;
 // 엔딩 이후에는 안전한 post-story 사건 풀이 우선이다. 특수 섬의 일반 모드 필터로 항해·가족 사건을 막지 않는다.
 if(p?.flags?.storyFinale?.completed&&!p.flags.storyFinale.terminal)
  return s.specialPlace&&s.specialPlace!==p.place?.name?null:oldFit.apply(this,arguments);
 if(legacyChild())return s.specialPlace&&s.specialPlace!==p.place.name?null:oldFit.apply(this,arguments);
 const d=current(),k=String(sceneKey(s));
 if(/^saga_arr_/.test(k)&&k.endsWith("_"+HUB))return null;
 if(d&&!p.flags?.impelDown&&!allowedSpecialScene(s,d))return null;
 // Prison and other restricted non-travel locations retain their original guard.
 if(p&&p.place&&!birthAllowed(p.place)&&!d&&!p.flags.impelDown&&!/^(impel_|battle_|npc_death_|world_flood$|flood_survive$)/.test(k))return null;
 if(s.specialPlace&&p.place.name!==s.specialPlace)return null;
 return oldFit.apply(this,arguments);
};
const amazonVisits={
 "연인":["amazon_lover","쿠자 전사들의 반가운 인사","해안의 순찰대가 당신을 먼저 알아보고 손을 흔듭니다. 어느 길로 가면 핸콕을 만날 수 있는지 당연하다는 듯 알려 줍니다.","전사들과 안부를 나눈다","약속한 망루로 향한다"],
 // 보아 핸콕으로 살 때: 외부인이 아니라 섬의 가족으로 맞는다
 "본인":["amazon_self","섬이 부르는 이름","해안의 망루에서 뿔나팔이 울립니다. 쿠자 전사들이 일손을 멈추고 당신의 이름을 부릅니다. 커다란 뱀이 물가까지 마중 나와 머리를 숙입니다.","전사들의 안부를 묻는다","뱀의 머리에 기대어 쉰다"],
 "배우자":["amazon_spouse","아마존 릴리의 익숙한 항구","접안 줄을 받아 든 쿠자 전사가 여제의 가족에게 인사합니다. 지난번에 쓰던 잔을 궁전에 그대로 두었다는 말도 전해 줍니다.","항구 사람들에게 인사한다","궁전으로 돌아간다"]
};
const amazonRelationship=()=>window.HancockLife?.is(p)?"본인":window.NpcDialogue?.relationship("hancock")||null;
// 해적왕이 된 뒤의 라프텔
const raftelKingVisit=["raftel_king","해적왕이 된 아침","싸움이 끝난 라프텔에 조용한 아침이 옵니다. 선원들은 모닥불 자리에서 아직 자고 있고, 부러진 검과 찢어진 돛이 해변에 흩어져 있습니다. 이제 이 바다에서 당신을 모르는 사람은 없습니다.","해변에 남은 싸움의 흔적을 치운다","선원들이 깰 때까지 파도를 듣는다"];
const raftelKing=()=>!!p.flags?.pirateKingAchieved;

const extraEvents={
 reverse:[["갈라지는 물길","산 위로 향하는 물살과 바다로 돌아가는 환승 항로를 확인합니다.","해도를 비교한다","항해 준비를 마친다","knowledge",3,"happiness",1]],
 whiskey:[["항구의 낯선 시선","항구의 여행자들이 서로의 배와 짐을 살피고 있습니다.","귀중품을 지킨 채 정보를 모은다","조용히 배로 돌아간다","knowledge",3,"happiness",1]],
 little:[["숲속의 거대한 발자국","해안 근처에서 커다란 발자국과 부러진 나무를 발견합니다.","안전한 거리에서 조사한다","숲을 피해 돌아간다","knowledge",3,"health",-2]],
 enies:[["바다의 거대한 낙차","거센 물살이 항로를 위협합니다. 위험 수역을 표시한 해도가 필요해 보입니다.","위험 구역을 해도에 기록한다","외곽으로 돌아간다","knowledge",3,"health",-1]],
 marine:[["군항의 표지","항구 주변에 설치된 오래된 항로 표지가 눈에 띕니다.","통행 가능한 수역을 확인한다","배에서 대기한다","knowledge",3,"happiness",1]],
 baratie:[
 ["바다 위의 밀린 주문","폭풍을 피해 몰려온 손님들 때문에 주방이 마비될 지경입니다.","설거지와 배식을 돕는다","조용히 식사를 마친다","money",15000,"health",-2],
 ["굶주린 표류자","식당 앞에 굶주린 표류자가 나타났습니다. 식사값을 낼 형편이 아닙니다.","자기 돈으로 식사를 사 준다","요리사에게 사정을 전한다","happiness",5,"money",-10000],
 ["요리사의 손놀림","요리사가 남은 재료로 훌륭한 음식을 만들어 냅니다.","조리법을 배운다","맛을 음미한다","knowledge",4,"health",2]],
 thriller:[
 ["그림자 없는 발자국","안개 속에서 발자국만 남고 그림자는 보이지 않습니다.","흔적을 조사한다","등불을 들고 돌아간다","knowledge",4,"health",-3],
 ["저택의 움직이는 갑옷","낡은 갑옷이 복도를 가로막고 움직이기 시작합니다.","빈틈을 찾아 지나간다","다른 통로로 돌아간다","combat",3,"health",-4],
 ["안개 속 조난선","안개에 갇힌 배에서 구조 신호가 들려옵니다.","밧줄을 던져 돕는다","안전한 항로를 표시한다","reputation",4,"health",-2]],
 amazon:[
 ["쿠자의 활쏘기","멀리서 쿠자 전사들이 활쏘기를 연습합니다. 외부인은 허가 없이 접근할 수 없습니다.","허락을 받아 관찰한다","경계를 존중해 물러난다","knowledge",3,"happiness",-1],
 ["해안의 맹수","해안 가까이에서 거대한 짐승이 모습을 드러냅니다.","멀리서 움직임을 살핀다","즉시 배로 돌아간다","combat",3,"health",-3],
 ["뱀과 함께하는 항해","해안에서 쿠자 전사들이 뱀을 다루는 모습을 봅니다.","안전한 거리에서 기술을 관찰한다","해안의 물길을 조사한다","knowledge",4,"health",-1]],
 amazon_lover:[
 ["망루까지 안내하는 전사","쿠자 전사가 핸콕과 약속한 길을 먼저 비켜 주고, 돌아오는 길에 들러 차 한잔 하라고 권합니다.","전사와 함께 차를 마신다","약속 장소에 먼저 가서 기다린다","relationship",2,"happiness",1],
 ["쿠자와 나란히 활시위를 당기다","지나가던 전사가 연습용 활을 내밉니다. 바닷바람을 읽는 법을 보여 주겠다며 옆자리를 내어 줍니다.","사대에서 한 발 쏘아 본다","바람을 읽는 요령을 듣는다","knowledge",3,"health",-1],
 ["둘이 먹을 저녁거리","부두에서 낚시를 마친 전사가 핸콕과 함께 먹으라며 바구니를 건넵니다.","감사 인사를 하고 손질을 돕는다","핸콕에게 이웃의 안부도 전한다","relationship",2,"happiness",1]],
 amazon_self:[
 ["전사들의 아침 겨루기","투기장에서 젊은 전사들이 새벽부터 땀을 흘리고 있습니다. 당신이 들어서자 모두가 자세를 고쳐 잡고, 누가 먼저 나설지 서로 눈치를 봅니다.","한 사람씩 모두 상대해 준다","전사들의 자세를 말로 고쳐 준다","combat",3,"health",-3,"relationship",2,"몸은 고되지만 단련이 된다","다치지 않고 믿음을 얻는다"],
 ["가장 큰 생선 한 마리","부엌에서 저녁 준비가 한창입니다. 전사들은 당신의 몫으로 가장 큰 생선을 남겨 두었다며 웃고, 곁에서는 아이들이 그 생선을 부러운 눈으로 바라봅니다.","생선을 아이들에게 나누어 준다","모두의 정성을 혼자 다 먹는다","relationship",3,"health",-1,"health",3,"배는 고프지만 웃음이 번진다","든든하게 기운을 차린다"],
 ["섬을 지키는 그림자","섬을 둘러싼 바다에 커다란 그림자가 여럿 지나갑니다. 외부의 배를 막아 주는 해왕류지만, 쿠자의 배도 길을 잘못 들면 무사하지 못합니다.","뱀을 타고 나가 물길을 살핀다","망루에서 그림자의 수를 센다","knowledge",4,"health",-3,"knowledge",2,"위험하지만 길을 알게 된다","멀리서도 배울 것이 있다"]],
 amazon_spouse:[
 ["궁전에 익숙한 찻잔","궁전의 전사들이 당신이 자주 쓰던 잔을 내옵니다. 오후에는 임무를 마친 핸콕도 돌아올 거라고 합니다.","핸콕 몫의 찻물을 올려 둔다","함께 지내는 전사들과 이야기를 나눈다","happiness",2,"relationship",1],
 ["아침 순찰을 마친 사람들","익숙한 얼굴들이 해안 순찰을 끝내고 돌아옵니다. 전사들은 여제의 가족인 당신에게 부두 식탁의 빈자리를 내어 줍니다.","순찰대와 아침을 먹는다","여제에게 전할 항구 소식을 듣는다","relationship",2,"happiness",1],
 ["귀항을 기다리는 부두","낡은 접안 줄을 갈아 매는 모습을 보자 쿠자 전사가 당신이 자주 정박하는 자리라며 새 줄을 내어 줍니다.","전사와 함께 줄을 고정한다","차를 가져와 일손을 보탠 사람들과 나눈다","knowledge",2,"relationship",1]],
 amazon_daily:[
 ["조류가 바뀌는 시각","바다의 물길이 바뀌면서 부두의 작은 짐배가 빙글 돌기 시작합니다. 쿠자 전사가 밧줄 한쪽을 쥐고 손을 흔듭니다.","부두 가장자리에서 밧줄을 받아 당긴다","높은 곳에서 물길을 읽어 전사에게 알려 준다","relationship",3,"health",-2,"knowledge",2],
 ["망루의 젖은 깃발","밤새 내린 비로 망루의 깃발들이 흠뻑 젖었습니다. 수련을 마친 전사들이 햇볕 드는 곳에 깃발을 널고 있습니다.","무거운 깃발을 함께 들어 올린다","깃발마다 다른 신호를 배운다","relationship",3,"health",-1,"knowledge",2],
 ["숲길에 남은 흔적","해안에서 숲으로 이어지는 길에 큰 발자국이 찍혀 있습니다. 지나가던 전사가 발자국 방향을 보고 어느 길이 안전한지 고르고 있습니다.","안전한 거리에서 전사와 흔적을 따라간다","해안 입구의 표지를 고쳐 다른 이에게 알린다","knowledge",3,"health",-2,"relationship",2]],
 raftel:[
 ["글자가 새겨진 돌벽","덩굴을 걷어 내자 사람 키보다 높은 돌벽이 나타납니다. 빼곡한 옛 글자는 읽을 수 없지만, 세계정부가 왜 이 섬을 숨기고 싶어 하는지는 알 것 같습니다.","글자를 종이에 옮겨 그린다","손끝으로 글자를 따라가 본다","knowledge",5,"health",-2,"knowledge",2,"눈이 아프도록 오래 걸린다","뜻은 몰라도 마음에 남는다"],
 ["먼저 다녀간 배의 흔적","풀숲에 오래된 술통과 닻줄이 남아 있습니다. 스무 해도 더 전에 이 섬에 닿은 배는 단 한 척이었다고 합니다. 술통에는 누군가 칼끝으로 새긴 웃는 얼굴이 있습니다.","흔적을 따라 섬 안쪽을 살핀다","빈 술통 옆에서 한 잔 마신다","knowledge",4,"health",-1,"happiness",3,"험한 길이지만 배울 것이 있다","오래된 웃음에 함께 웃는다"],
 ["지도에 없는 숲","숲에는 어느 바다에서도 본 적 없는 나무가 자랍니다. 가지마다 무거운 열매가 달렸지만 길이 없어, 나무뿌리를 밟고 비탈을 올라야 합니다.","비탈을 올라 열매를 딴다","숲 가장자리에서 쉰다","combat",3,"health",-2,"health",3,"몸은 고되지만 단련이 된다","그늘에서 기운을 차린다"],
 ["나침반이 멈춘 밤","밤이 되자 나침반 바늘이 한 바퀴 돌더니 그대로 멈춥니다. 어떤 기록지침도 가리키지 않던 섬에 당신이 서 있습니다. 하늘에는 별이 유난히 낮게 떠 있습니다.","별자리를 보고 해도를 고친다","선원들과 모닥불에 둘러앉는다","knowledge",4,"health",-1,"relationship",3,"밤을 새워야 한다","함께 온 길을 이야기한다"]],
 raftel_king:[
 ["돌아갈 배에 싣는 것","출항하기 전에 선원들이 이 섬에서 무엇을 가져갈지 묻습니다. 누구는 보물을, 누구는 해변의 돌 하나를 들고 있습니다. 배에 실을 자리는 넉넉하지 않습니다.","보물을 골라 싣는다","해변의 돌을 하나씩 나눈다","money",3000000,"health",-3,"relationship",4,"무겁지만 큰돈이 된다","돈은 안 되지만 모두가 웃는다"],
 ["이 섬의 이야기를 남길까","당신은 이 섬에서 본 것을 알고 있습니다. 적어 두면 언젠가 누군가 읽겠지만, 다음 사람이 직접 찾아올 즐거움은 줄어들 것입니다.","본 것을 일지에 자세히 적는다","스스로 와서 보라고만 적는다","knowledge",5,"happiness",-1,"happiness",4,"기록은 남지만 어딘가 아쉽다","다음 사람의 모험을 남겨 둔다"],
 ["왕의 깃발","섬에서 가장 높은 바위 위에 선원들이 당신의 해적 깃발을 세웠습니다. 바람이 거세서 깃대가 금방이라도 넘어질 것 같습니다.","바위를 타고 올라 깃대를 고친다","깃발을 내려 배에 돌려 단다","reputation",4,"health",-4,"relationship",3,"위험하지만 이름이 남는다","선원들과 함께 가져간다"]],
 punk:[
 ["얼어붙은 통로","얼음으로 막힌 연구시설 통로에서 오래된 장비가 보입니다.","안전 장비를 갖추고 회수한다","위험을 피해 돌아간다","knowledge",4,"health",-4],
 ["불타는 대지","뜨거운 지면을 피해 이동할 수 있는 길을 찾아야 합니다.","우회로를 개척한다","기온이 내려갈 때까지 기다린다","combat",3,"health",-3],
 ["폐쇄된 연구실","깨진 관측창 너머로 낡은 연구 기록이 보입니다.","외부에서 기록을 살핀다","시설을 건드리지 않는다","knowledge",5,"health",-2]],
 karai:[
 ["부두에 쌓인 화물","부두의 상인들이 무거운 물자 상자를 옮기고 있습니다. 항로 정보를 얻거나 일손을 보탤 수 있습니다.","화물 운반을 돕는다","상인에게 주변 항로를 묻는다","money",120000,"health",-2,"knowledge",2],
 ["현상금 수배서가 걸린 거리","거리의 게시판 앞에 사람들이 모여 수배서에 관한 소문을 주고받습니다.","수배서와 주변 소문을 살핀다","사람들과 거리를 두고 지나간다","knowledge",3,"happiness",-1],
 ["해안의 검술 수련","한적한 해안에서 검을 다루는 사람들이 연습하고 있습니다.","발놀림과 검의 움직임을 관찰한다","해안 길을 따라 산책한다","combat",2,"health",-2,"happiness",2],
 ["항구의 보급 상점","선원과 여행자들이 다음 항해에 필요한 식량과 물품을 준비합니다.","보급 일을 도와 보수를 받는다","상점 주인에게 섬 이야기를 듣는다","money",80000,"health",-1,"relationship",2]],
 egg:[
 ["미래의 음식","자동 조리 장치가 눈앞에서 음식을 만들어 냅니다.","사용법을 익힌다","완성된 음식을 맛본다","knowledge",4,"health",2],
 ["홀로그램 거리","실물처럼 보이는 영상이 길을 가로막습니다.","영상과 실물을 구별해 본다","안내 표지판을 따라간다","knowledge",4,"happiness",2],
 ["연구시설의 운반 작업","허가된 구역에서 장비 운반을 도울 사람을 찾습니다.","운반 작업을 돕는다","시설 안내를 읽는다","money",20000,"health",-2]]
};
function extraScenes(group,name,valid,isAmazon,restoreKey=null){
 const seen=p.flags.specialEventSeen||(p.flags.specialEventSeen={});
 const rows=id=>(extraEvents[id]||[]).map((r,i)=>({r,id:id+"_"+i}));
 const repeat=isAmazon||group==="karai",cooldown=repeat?2:4;
 const lastSeen=id=>typeof seen[id]==="number"?seen[id]:-Infinity;
 const due=id=>p.age-lastSeen(id)>=cooldown;
 const all=isAmazon?[...rows(group),...rows("amazon_daily")]:rows(group);
 const pool=all.filter(x=>restoreKey?"special_"+x.id===restoreKey:due(x.id));
 const selected=[];
 while(pool.length&&selected.length<(repeat||group.startsWith("raftel")?2:1)){
  const oldest=Math.min(...pool.map(x=>lastSeen(x.id)));
  const pick=restoreKey?pool[0]:rand(pool.filter(x=>lastSeen(x.id)===oldest));
  selected.push(pick);pool.splice(pool.indexOf(pick),1);
 }
 return selected.map(({r,id})=>{
  const ready=()=>valid()&&(p.age-(typeof p.flags.specialEventSeen?.[id]==="number"?p.flags.specialEventSeen[id]:-Infinity)>=cooldown);
  const record=()=>{(p.flags.specialEventSeen||={})[id]=p.age;};
  const cost=r[6]==="money"&&r[7]<0?-r[7]:r[4]==="money"&&r[5]<0?-r[5]:0;
  return {key:"special_"+id,specialPlace:name,essential:true,minAge:16,title:r[0],body:r[1],callbackValid:ready,choices:[
   {title:r[2],desc:cost?cost.toLocaleString()+" 베리 필요":r[10]||"직접 경험한다",...(cost?{req:{money:cost}}:{}),run:()=>{if(!ready()||(cost&&p.money<cost))return;record();p[r[4]]=(p[r[4]]||0)+r[5];p[r[6]]=(p[r[6]]||0)+r[7];log(r[0]+" — "+r[2]);}},
   {title:r[3],...(r[11]?{desc:r[11]}:{}),run:()=>{if(!ready())return;record();const k=r[8]||"happiness";p[k]=(p[k]||0)+(r[9]??1);log(r[0]+" — "+r[3]);}}
  ]};
 });
}

function kuraiScenes(valid) {
 if(p.age<16||p.health<=0||p.flags.pendingDeath||p.job==="노예"||p.status==="천룡인"||/수감/.test(p.job||""))return [];
 const out=[], f=p.flags.specialEventSeen||(p.flags.specialEventSeen={});
 const due=id=>p.age-(typeof p.flags.specialEventSeen?.[id]==="number"?p.flags.specialEventSeen[id]:-Infinity)>=5;
 const mark=id=>{(p.flags.specialEventSeen||={})[id]=p.age;};
 const mihawkAlive=()=>!p.flags.mihawkDead&&!(p.npcs||[]).some(n=>/쥬라큘 미호크|미호크/.test(n.name)&&n.alive===false);
 if(due("kurai_mihawk")&&mihawkAlive()) {
  const ready=()=>valid()&&due("kurai_mihawk")&&mihawkAlive();
  out.push({key:"special_kurai_mihawk",specialPlace:"쿠라이가나 섬",tags:["Mihawk"],essential:true,minAge:16,title:"미호크와의 대화",body:"낡은 성의 문이 열립니다. 미호크가 긴 검을 벽에 세운 채 당신을 바라봅니다. 당신의 검과 꿈에 관한 질문을 해 볼 기회입니다.",callbackValid:ready,choices:[
   {title:"검사의 길에 대해 묻는다",desc:"검술과 지식 상승",run:()=>{if(!ready())return;mark("kurai_mihawk");sk("검술",3);p.knowledge+=2;log("미호크에게 검사의 길에 관한 조언을 들음");}},
   {title:"조용히 차를 마시며 이야기한다",desc:"지식과 행복 상승",run:()=>{if(!ready())return;mark("kurai_mihawk");p.knowledge+=3;p.happiness+=2;log("미호크와 조용히 이야기를 나눔");}},
   {title:"수련을 방해하지 않고 돌아간다",run:()=>{if(!ready())return;mark("kurai_mihawk");log("미호크에게 인사를 건네고 돌아감");}}
  ]});
 }
 if(due("kurai_baboon")) {
  const ready=()=>valid()&&due("kurai_baboon");
  out.push({key:"special_kurai_baboon",specialPlace:"쿠라이가나 섬",essential:true,minAge:16,title:"원숭이 비비와의 전투",body:"인간의 싸움을 흉내 내는 개코원숭이 휴먼드릴들이 검을 들고 앞을 막습니다. 상대의 움직임을 따라 하는 녀석들에게 정면으로 도전할지 다른 길을 찾을지 결정해야 합니다.",callbackValid:ready,choices:[
   {title:"휴먼드릴과 맞서 싸운다",desc:"전투 경험 · 패배 시 부상"+oddsText(0.35),run:()=>{if(!ready())return;mark("kurai_baboon");battle({foe:"휴먼드릴 무리",base:0.35,loseHp:[4,10],nonFatal:true,win:()=>{p.combat+=4;sk("검술",2);},lose:()=>{p.combat+=2;}});}},
   {title:"숲길을 돌아 우회한다",desc:"안전하게 길을 찾음",run:()=>{if(!ready())return;mark("kurai_baboon");p.knowledge+=1;log("휴먼드릴 무리를 피해 우회함");}}
  ]});
 }
 return out;
}
function departureScene(d,restore=null){
 const hub=atHub(),name=p.place.name,key="special_"+d[0]+"_",valid=()=>free()&&p.place.name===name;
 const options=travelPlaces().filter(x=>birthAllowed(x)&&x.name!==name&&x.sea===p.sea);
 const fallback=travelPlaces().filter(x=>birthAllowed(x)&&x.name!==name);
 const routes=window.IslandRoutes;
 const sequential=routes?.applies(p);
 const safe=x=>x&&!/임펠|마리조아|라프텔/.test(x.name);
 const candidates=(options.length?options:fallback).filter(safe);
 const requested=restore?.choices?.filter(t=>t!=="이곳에 더 머문다")||[];
 const restored=candidates.filter(to=>requested.includes(to.name+ro(to.name)+" 떠난다"));
 const raftel=d[0]==="raftel",raftelPorts=["엘바프 항구","꽃의 도읍","드레스로자 왕도"];
 const dests=raftel?raftelPorts.map(n=>travelPlaces().find(x=>x.name===n)).filter(safe):hub?hubPorts.map(n=>travelPlaces().find(x=>x.name===n)).filter(safe):sequential?routes.choices(p,travelPlaces()).map(r=>r.dest).filter(safe):restore?(restored.length?restored:candidates.slice(0,1)):[window.WorldMap?.preferred(candidates)||rand(candidates)].filter(Boolean);
 const preferred=window.WorldMap?.preferred(dests);
 if(preferred)dests.sort((a,b)=>Number(b.name===preferred.name)-Number(a.name===preferred.name));
 const dest=dests[0];
 const future=()=>!!window.FutureTimeRoute?.active(p);
 const currentYearOpen=()=>future()?p.flags.futureSpecialDeparted?.[name]!==p.age:d[0]==="marine"&&window.Marineford?p.flags.marinefordDepartedAge!==p.age:!hub||p.flags.reverseMountainStayAge!==p.age;
 const markDeparture=()=>{if(future())(p.flags.futureSpecialDeparted||={})[name]=p.age;else if(d[0]==="marine"&&window.Marineford)p.flags.marinefordDepartedAge=p.age;};
 const canLeave=d=>valid()&&!(raftel&&raftelHeld())&&window.Marineford?.canEnter(p,d)!==false&&currentYearOpen()&&(hub||!window.WorldMap?.isSettled())&&(hub?hubPorts.includes(d.name):!sequential||routes.allowed(p,travelPlaces(),d))&&!CrewPolicy.longRouteLock(d,!!routes?.king(p));
 const leave={key:key+"leave",minAge:16,specialPlace:name,...(d[0]==="weatheria"?{tags:["Weatheria"]}:{}),essential:true,title:d[0]==="reverse"?"리버스 마운틴 — 다음 바다 선택":name+eul(name)+" 떠날 기회",body:raftel?"섬을 한 바퀴 돌아본 배가 다시 돛을 올릴 준비를 마쳤습니다. 라프텔은 보통 항로로는 닿을 수 없어, 한 번 떠나면 다시 돌아올 수 없습니다.":d[0]==="reverse"?"네 바다로 이어지는 환승 항로 또는 그랜드 라인으로 향하는 물길을 선택합니다.":dest?dest.name+" 등 연결된 항로로 떠날 수 있습니다.":"아직 출항할 배편이 없습니다.",callbackValid:()=>valid()&&(hub||!window.WorldMap?.isSettled())&&dests.some(canLeave),choices:[
 ...dests.map(to=>({title:to.name+ro(to.name)+" 떠난다",desc:to.sea+" · "+(sequential?routes.label(p,travelPlaces(),to):raftel?"우리 배로 간다":"기존 배편"),_routePriority:hub||!!sequential,_lock:()=>canLeave(to)?null:"현재 항로에서는 이동할 수 없습니다",run:()=>{if(canLeave(to)){markDeparture();arrive(to);}}})),
 {title:"이곳에 더 머문다",desc:hub?"올해 환승을 미루고 다른 사건을 진행한다.":"현재 장소 유지",run:()=>{if(!valid()||!currentYearOpen())return;markDeparture();if(hub)p.flags.reverseMountainStayAge=p.age;log(name+"에 머무름");}}
 ]};
 return leave;
}
function dedicated(restore=null){
 const d=current();if(!d||!free())return [];
 const hub=atHub();
 const name=p.place.name, key="special_"+d[0]+"_", valid=()=>free()&&p.place.name===name;
 if(d[0]==="marine"&&window.Marineford){
  if(restore?.key===key+"leave"){
   if(!window.Marineford.canEnter(p,name))return [];
   const leave=departureScene(d,restore);return leave.callbackValid()?[leave]:[];
  }
  const own=restore?window.Marineford.restore(restore.key):window.Marineford.offer();
  if(restore||!window.Marineford.canEnter(p,name))return own?[own]:[];
  const leave=departureScene(d);
  return [...(own?[own]:[]),...(leave.callbackValid()?[leave]:[])];
 }
 const relation=d[0]==="amazon"?amazonRelationship():null;
 const king=d[0]==="raftel"&&raftelKing();
 const visitData=king?raftelKingVisit:amazonVisits[relation]||d;
 // 라프텔의 첫 풍경은 해마다 되풀이하지 않는다
 const visitSeen=visitData[0]+"_visit",visitDue=()=>d[0]!=="raftel"||p.age-(typeof p.flags.specialEventSeen?.[visitSeen]==="number"?p.flags.specialEventSeen[visitSeen]:-Infinity)>=4;
 const markVisit=()=>{if(d[0]==="raftel")(p.flags.specialEventSeen||={})[visitSeen]=p.age;};
 const visitValid=()=>valid()&&(d[0]!=="raftel"||king===raftelKing())&&(d[0]!=="amazon"||relation===amazonRelationship());
 const visit={key:"special_"+visitData[0]+"_visit",minAge:16,specialPlace:name,...(d[0]==="weatheria"?{tags:["Weatheria"]}:{}),essential:true,title:visitData[1],body:visitData[2],callbackValid:()=>visitValid()&&visitDue()&&(!hub||p.flags.reverseMountainVisitAge!==p.age),choices:[
 {title:visitData[3],...(d[0]==="baratie"?{desc:"식사비 10,000 베리",req:{money:10000}}:{}),run:()=>{if(!visit.callbackValid())return;markVisit();if(hub)p.flags.reverseMountainVisitAge=p.age;if(d[0]==="baratie"){if(p.money<10000)return;p.money-=10000;p.health+=2;}else if(relation){p.relationship+=2;}else p.knowledge+=2;log(name+" — "+visitData[3]);}},
 {title:visitData[4],run:()=>{if(!visit.callbackValid())return;markVisit();if(hub)p.flags.reverseMountainVisitAge=p.age;p.happiness+=1;log(name+" — "+visitData[4]);}}
 ]};
 const leave=departureScene(d,restore);
 if(restore){
  if(restore.key===visit.key)return [visit];
  if(restore.key===leave.key)return [leave];
  if(d[0]==="weatheria")return weatheriaEvents().filter(s=>s.key===restore.key);
  return d[0]==="kurai"?kuraiScenes(valid).filter(s=>s.key===restore.key):extraScenes(visitData[0],name,visitValid,d[0]==="amazon",restore.key);
 }
 if(d[0]==="weatheria"){
  const queued=new Set(scenes.filter(s=>s?.key?.startsWith("pl_weatheria_")&&(!s.callbackValid||s.callbackValid())).map(s=>s.key));
  const pool=weatheriaEvents().filter(s=>!queued.has(s.key)&&annualCandidate(s,true));
  const activities=[];
  while(pool.length&&activities.length<Math.max(0,2-queued.size)){
   const pick=rand(pool);activities.push(pick);pool.splice(pool.indexOf(pick),1);
  }
  return [visit,...activities,...(leave.callbackValid()?[leave]:[])];
 }
 return [...(visit.callbackValid()?[visit]:[]),...(d[0]==="kurai"?kuraiScenes(valid):extraScenes(visitData[0],name,visitValid,d[0]==="amazon")),...(leave.callbackValid()?[leave]:[])];
}
function free(){return !!p?.place&&p.age>=16&&p.health>0&&!p.story&&!p.flags?.pendingDeath&&!p.flags?.impelDown&&p.job!=="노예"&&!/수감/.test(p.job||"");}
// Low-impact fallback activities, only used when regular eligible events run out.
const daily=[
 ["휴식할 시간","안전한 곳에서 잠시 쉬어 갑니다.","충분히 쉰다","가볍게 몸을 푼다","health","combat"],
 ["지난 경험을 정리하다","지금까지 경험한 일을 차분히 되돌아봅니다.","기록을 정리한다","생각을 가다듬는다","knowledge","happiness"],
 ["소지품을 점검하다","자주 사용하는 장비를 정리할 시간이 생겼습니다.","장비를 손질한다","짐을 정리한다","knowledge","happiness"],
 ["기초 체력 관리","무리하지 않고 몸을 단련할 수 있습니다.","가볍게 운동한다","스트레칭을 한다","combat","health"],
 ["항로 기록을 읽다","지나온 항로와 여행 기록을 다시 살펴봅니다.","기록을 공부한다","여행을 떠올린다","knowledge","happiness"],
 ["조용한 식사","하루를 마치며 차분히 식사를 합니다.","천천히 식사한다","따뜻한 물을 마신다","health","happiness"],
 ["마음가짐을 다잡다","앞으로의 계획을 생각할 시간이 있습니다.","계획을 세운다","마음을 정리한다","knowledge","happiness"],
 ["장비 보관","다음에 사용할 물건을 점검하고 정리합니다.","필요한 물건을 챙긴다","잠깐 휴식한다","knowledge","health"],
 ["짧은 수련","기초 동작을 반복하며 자세를 가다듬습니다.","기본기를 연습한다","무리하지 않고 쉰다","combat","health"],
 ["오늘의 기록","오늘 있었던 일을 간단히 기록합니다.","배운 것을 적는다","기분을 전환한다","knowledge","happiness"]
];
function supplements(){
 if(!current()||!free())return [];
 const name=p.place.name,valid=()=>free()&&p.place.name===name;
 return daily.map(([title,body,a,b,k1,k2],i)=>({...annualActivity("annual_extra_special_"+i,title,body,[
  annualChoice(a,"소폭 상승",()=>{if(valid())p[k1]=(p[k1]||0)+1;}),
  annualChoice(b,"소폭 상승",()=>{if(valid())p[k2]=(p[k2]||0)+1;})],valid,2),specialPlace:name}));
}
window.SpecialIslands={active:()=>!!current()&&free(),handlesArrival:()=>!!current()&&free(),supplements,restore(d){
 if(!d||d.specialPlace!==p.place?.name||!current()||!free())return null;
 const x=dedicated(d).find(s=>s.key===d.key);
 if(!x||!x.callbackValid?.())return null;
 return x;
}};
// Future mode draws only the approved subset, without the original timeline's named encounters.
window.FutureSpecialIslands=()=>dedicated().filter(x=>/_leave$/.test(x.key)||!/^special_(?:kurai_mihawk|amazon_lover_|amazon_spouse_|amazon_self_|thriller_)/.test(x.key));
// Future annual reservations use the exact same route, settlement and crew locks.
window.SpecialIslands.futureDeparture=()=>{
 const d=current();if(!d||!free()||!window.FutureTimeRoute?.active(p)||window.Marineford?.canEnter(p,p.place)===false)return null;
 const leave=departureScene(d);
 return leave.callbackValid()?leave:null;
};
const oldBuild=buildYearScenes;
buildYearScenes=function(){
 if(!current()||!free())return oldBuild.apply(this,arguments);
 const r=oldBuild.apply(this,arguments);
 // Fatal global events must remain exclusive; no visit/departure can bypass them.
 if(scenes.some(s=>sceneKey(s)==="world_flood")){scenes=scenes.filter(s=>sceneKey(s)==="world_flood");sceneIndex=0;return r;}
 scenes=scenes.map(s=>fitScene(s)).filter(Boolean);
 const own=dedicated();
 const fresh=own.filter(s=>!scenes.some(x=>sceneKey(x)===s.key)&&fitScene(s));
 const leave=fresh.filter(s=>/_leave$/.test(s.key));
 const local=fresh.filter(s=>!/_leave$/.test(s.key));
 // Preserve mandatory/queued life events and put local events before optional scenes.
 const firstOptional=scenes.findIndex(s=>!s.essential&&!s.promotion);
 scenes.splice(firstOptional<0?scenes.length:firstOptional,0,...local);
 scenes.push(...leave);
 sceneIndex=0;return r;
};
// Rescue old saves or direct moves that bypassed the dedicated arrival hook.
function ensureHubExit(){
 if(window.FutureTimeRoute?.active(p)){window.FutureEventFilter?.ensureSpecialYear();return;}
 if(p?.place?.name==="마린포드"&&free()&&window.Marineford&&!p.worldMap?.voyage){
  if(scenes.some(s=>sceneKey(s)==="world_flood"&&!s.applied))return;
  const pending=scenes.slice(Math.max(0,sceneIndex));
  const own=window.Marineford.offer();
  if(own&&fitScene(own)&&!pending.some(s=>sceneKey(s)===own.key&&fitScene(s)))scenes.push(own);
  if(window.Marineford.canEnter(p,p.place)){
   const leave=departureScene(current());
   if(fitScene(leave)&&!pending.some(s=>sceneKey(s)===leave.key&&fitScene(s)))scenes.push(leave);
  }
  return;
 }
 if(!atHub()||!free()||p.flags.tokiFuture||p.worldMap?.voyage||p.flags.reverseMountainStayAge===p.age)return;
 if(scenes.some(s=>sceneKey(s)==="world_flood"&&!s.applied))return;
 if(scenes.slice(Math.max(0,sceneIndex)).some(s=>s.key==="special_reverse_leave"&&s.callbackValid?.()))return;
 const leave=dedicated().find(s=>s.key==="special_reverse_leave"&&s.callbackValid?.());
 if(leave)scenes.push(leave);
}
window.SpecialIslands.ensureHubExit=ensureHubExit;
const oldArrive=arrive;
arrive=function(dest){
 const before=p.place?.name,r=oldArrive.apply(this,arguments);
 if(scenes.some(s=>sceneKey(s)==="world_flood"&&!s.applied))return r;
 if(p.place?.name!==before&&window.FutureTimeRoute?.active(p)){
  window.FutureEventFilter?.ensureSpecialYear(sceneIndex+1);
  return r;
 }
 if(p.place?.name!==before&&current()&&free()&&!p.flags.tokiFuture){
 if(atHub()){delete p.flags.reverseMountainStayAge;if(p.worldMap)p.worldMap.settlementLocked=false;}
 const own=dedicated();
 const encounter=window.NpcDialogue?.encounter();
 if(encounter)own.splice(0,0,encounter);
 own.splice(Math.max(0,own.findIndex(s=>/_leave$/.test(s.key))<0?own.length:own.findIndex(s=>/_leave$/.test(s.key))),0,...(window.NpcDialogue?.parallelEncounters()||[]));
 scenes.splice(sceneIndex+1,0,...own.filter(s=>fitScene(s)&&!scenes.slice(sceneIndex+1).some(x=>sceneKey(x)===s.key&&x.specialPlace===s.specialPlace)));
 }
 return r;
};
})();
