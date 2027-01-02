/* 루피 스토리 모드 — 공용 게임 엔진의 사건 데이터 및 진행 어댑터. */
const StoryDevilFruits = typeof module!=="undefined"&&module.exports ? require("./devil-fruits.js") : DevilFruits;
const StoryCompanionGrowth = typeof module!=="undefined"&&module.exports ? require("./companion-growth.js") : CompanionGrowth;
const LuffyStory = (function storyEngine(){
"use strict";
const chapters=["후샤 마을","쉘즈타운","오렌지 마을","시롭 마을","바라티에","코코야시 마을","로그타운","리버스 마운틴","위스키 피크","리틀 가든","드럼섬","나노하나","유바","알바나","모크 타운","엔젤 아일랜드","롱 링 롱 랜드","워터 세븐","에니에스 로비","워터 세븐","스릴러 바크","샤본디 제도","아마존 릴리","임펠다운","마린포드","아마존 릴리","루스카이나","샤본디 제도"];
const n=(id,chapter,title,body,extra={})=>({id,chapter,title,body,...extra});
const rest=(id,chapter)=>n(id,chapter,"잠시 쉬어 가는 항해","다음 여정까지 여유가 생겼다.",{rest:true});
const fight=(foe,level,win,extra={})=>({foe,level,win,...extra});
const story=[
n("departure",0,"바다로 나서는 날","샹크스에게 받은 밀짚모자를 눌러 썼다. 이제 나의 해적단을 만들 차례다."),
n("coast",0,"후샤 마을 앞바다","마을 앞을 지키듯 떠오른 바다의 주인이 작은 배를 향해 달려든다.",{battle:fight("해왕류",18,"고무 주먹으로 바다의 주인을 쫓아냈다.")}),
n("barrel",0,"통 속의 항해","거센 물살에 배를 잃고 통에 몸을 숨겼다. 알비다의 배에 통이 실렸다.",{choices:[{label:"통에서 뛰어나온다",effect:{happiness:2}},{label:"주변 상황부터 살핀다",effect:{knowledge:2}}]}),
n("coby",0,"코비의 꿈","알비다를 두려워하는 코비가 해군이 되고 싶다는 꿈을 털어놓았다."),
n("alvida",0,"알비다와의 대결","코비의 꿈을 비웃는 알비다가 철퇴를 들어 올린다.",{battle:fight("알비다",21,"알비다를 쓰러뜨리고 코비와 함께 떠났다.")}),
rest("rest_0",0),
n("zoro_meet",1,"십자가에 묶인 검사","해군 기지에 묶인 조로를 발견했다. 조로는 어린아이를 지키다 이곳에 갇혔다."),
n("swords",1,"검을 되찾아라","헤르메포의 방에 조로의 검이 있다. 검을 가져와 조로가 싸울 수 있도록 돕는다."),
n("morgan",1,"모건 대령","모건 대령의 해군이 앞을 가로막았다. 조로와 함께 싸울 때다.",{battle:fight("모건",27,"모건이 쓰러지고 기지의 해군들이 자유를 되찾았다.")}),
n("join_zoro",1,"첫 번째 동료","조로는 세계 최고의 검사가 되겠다는 꿈을 품고 당신의 동료가 되었다.",{join:"조로",ship:"작은 배"}),
n("coby_farewell",1,"코비와의 작별","코비가 해군에 들어갈 수 있도록 작별한다. 각자의 꿈을 향해 나아갈 시간이다."),
rest("rest_1",1),
n("nami_meet",2,"도둑 고양이 나미","오렌지 마을에서 해적의 보물을 훔쳐 달아나는 나미와 만났다."),
n("buggy_cage",2,"버기 해적단의 함정","버기에게 붙잡혔다. 나미와 조로가 움직일 틈을 만들어 주고 우리는 탈출한다."),
n("chouchou",2,"슈슈의 보물","가게를 지키던 강아지 슈슈가 모지를 막아섰다. 가게는 불타지만 남은 사료만큼은 되찾을 수 있다.",{choices:[{label:"사료를 되찾아 슈슈에게 건넨다",effect:{bond:3,happiness:2}},{label:"부상당한 주민들을 함께 돕는다",effect:{health:-2,bond:2,knowledge:2}}]}),
n("buggy",2,"동강동강 열매의 버기","칼로 베어도 몸이 다시 붙는 버기를 상대해야 한다.",{battle:fight("버기",34,"나미의 도움으로 버기의 몸을 묶고 멀리 날려 버렸다.")}),
n("nami_temp",2,"임시 항해사","나미가 항해를 돕기로 했다. 아직 그녀의 진짜 사정은 알 수 없다.",{join:"나미",flag:"namiTemporary"}),
rest("rest_2",2),rest("rest_3",2),
n("usopp",3,"거짓말쟁이 우솝","시롭 마을의 우솝이 해적이 온다고 소리친다. 아무도 그의 말을 믿지 않는다."),
n("kuro_plan",3,"집사 크라하들의 비밀","카야의 집사 크라하들이 사실은 캡틴 크로라는 것을 알게 됐다. 새벽에 해적들이 마을을 습격한다."),
n("protect_slope",3,"해안의 언덕","우솝과 함께 해적들을 마을 입구에서 막아선다."),
n("kuro",3,"백계의 크로","빠르게 움직이는 크로가 모두를 공격한다. 더 이상 주민을 다치게 할 수 없다.",{battle:fight("캡틴 크로",39,"크로를 쓰러뜨려 카야와 마을을 지켰다.")}),
n("merry",3,"고잉 메리호","카야가 고잉 메리호를 선물했다. 바다의 용감한 전사를 꿈꾸는 우솝이 짐을 들고 항구로 나온다. 그를 동료로 받아들일까?",{ship:"고잉 메리호",tags:["Put it down","usopp"],choices:[{label:"우솝을 동료로 받아들인다",desc:"원작처럼 함께 항해한다.",join:"우솝"},{label:"[IF] 우솝은 버리고 간다",desc:"메리호만 받고 시롭 마을을 떠난다.",effect:{happiness:-3},ifChange:{route:"usopp_abandoned",world:{characters:{usopp:{alive:true,everJoined:false,location:"시롭 마을",crew:"none"}},companions:{usopp:{kind:"permanent",present:false}},events:{usoppAbandoned:true}}}}]}),
rest("rest_4",3),rest("rest_5",3),
n("baratie",4,"해상 레스토랑 바라티에","바다 한가운데 있는 레스토랑에서 요리사 상디를 만났다. 그는 배고픈 긴에게 음식을 내어 준다."),
n("krieg_arrives",4,"돈 크리크의 함대","도움을 받은 돈 크리크가 오히려 바라티에를 빼앗으려 한다."),
n("mihawk",4,"세계 최고의 검사","미호크와 조로가 맞붙는다. 조로는 크게 다치지만 다시는 패배하지 않겠다는 맹세를 한다.",{effect:{bond:4}}),
n("nami_leaves",4,"나미가 떠나다","나미가 고잉 메리호를 몰고 떠났다. 조로와 우솝 일행이 뒤쫓아 간다.",{away:["나미","조로","우솝"],ship:"바라티에"}),
n("krieg",4,"돈 크리크와 결전","무기와 갑옷을 앞세운 돈 크리크가 바라티에를 공격한다.",{battle:fight("돈 크리크",45,"마지막까지 버틴 끝에 크리크를 쓰러뜨렸다.")}),
n("sanji",4,"올 블루를 향해","제프와의 작별을 마친 상디가 동료로 합류한다. 함께 나미를 찾으러 간다.",{join:"상디",ship:"작은 배"}),
rest("rest_6",4),
n("cocoyashi",5,"코코야시 마을","조로와 우솝을 다시 만났다. 나미가 아론에게 지배당하는 마을을 구하기 위해 돈을 모아 왔다는 사실을 알게 된다.",{returning:["조로","우솝"],ship:"고잉 메리호"}),
n("hat",5,"밀짚모자를 맡기다","나미가 무너져 도움을 요청한다. 당신은 소중한 모자를 나미에게 맡기고 아론 파크로 향한다."),
n("arlong_crew",5,"아론 파크","조로, 상디, 우솝과 함께 어인 해적단을 막아선다."),
n("arlong",5,"아론과의 결전","아론이 나미에게 해도를 그리게 했던 방에서 마지막 승부가 벌어진다.",{battle:fight("아론",54,"아론과 해도실을 무너뜨렸다. 마을이 해방됐다.")}),
n("nami_joins",5,"항해사 나미","나미가 마을 사람들에게 작별을 고하고 정식 동료로 합류한다.",{returning:["나미"],clear:"namiTemporary",effect:{bounty:30000000,bond:4}}),
rest("rest_7",5),rest("rest_8",5),
n("loguetown",6,"시작과 끝의 마을","해적왕이 처형된 로그타운에 도착했다. 다음 바다를 앞두고 필요한 준비를 한다."),
n("scaffold",6,"처형대의 번개","버기에게 붙잡혀 처형대에 올랐지만 번개가 떨어지며 위기를 벗어났다."),
n("smoker",6,"스모커의 추격","연기를 사용하는 스모커를 주먹으로 막기는 어려웠다. 드래곤이 나타나 탈출할 틈이 생겼다."),
n("dreams",6,"다섯 개의 꿈","루피, 조로, 나미, 우솝, 상디가 배 위에서 각자의 꿈을 다짐한다."),
rest("rest_9",6),
n("end",6,"위대한 항로로","리버스 마운틴을 향해 출항한다. 이스트 블루에서의 첫 모험은 끝났지만 해적왕의 꿈은 이제부터다."),
n("gl_mountain",7,"거꾸로 흐르는 바다","나미의 지시에 따라 메리호를 산 위로 흐르는 해류에 올렸다. 정상 너머에서 위대한 항로의 물결이 기다린다.",{"effect":{"knowledge":3}}),
n("gl_laboon",7,"고래 라분","거대한 고래가 배를 삼켰다. 등대지기 크로커스에게 라분이 오래전 헤어진 해적단을 기다린다는 이야기를 들었다.",{}),
n("gl_promise",7,"다시 만날 약속","라분과 다시 승부할 날을 약속하고 머리에 밀짚모자 해적단의 표식을 그렸다.",{"effect":{"happiness":3,"bond":2}}),
n("gl_logpose",7,"새로운 나침반","일반 나침반이 통하지 않는다. 크로커스가 알려 준 로그 포스로 다음 섬을 향한다.",{"effect":{"knowledge":4}}),
rest("gl_rest_logpose",7),
n("gl_welcome",8,"환영의 연회","위스키 피크 주민들이 해적을 반갑게 맞는다. 잔치가 끝난 뒤 조로는 주민들의 정체가 현상금 사냥꾼임을 알아챈다.",{}),
n("gl_bounty_hunters",8,"바로크 워크스","조로가 사냥꾼들을 쓰러뜨렸다. 혼란이 가라앉기도 전에 미스 웬즈데이와 이가람이 추격당한다.",{}),
n("gl_vivi",8,"공주의 정체","미스 웬즈데이는 알라바스타의 공주 비비였다. 크로커다일이 나라를 무너뜨리려 한다는 사실을 듣고 그녀를 데려다주기로 한다.",{"effect":{"bond":3}}),
n("gl_robin_warning",8,"수수께끼의 미스 올 선데이","바로크 워크스의 간부가 배에 나타나 다음 항로에 관한 경고를 남긴다. 일당은 자기 힘으로 항로를 개척하기로 한다.",{}),
rest("gl_rest_robin_warning",8),
n("gl_giants",9,"태고의 섬","공룡이 돌아다니는 섬에서 백 년 동안 결투를 이어 온 거인 도리와 브로기를 만난다.",{}),
n("gl_giant_trap",9,"거인의 명예","Mr.3의 계략으로 거인들의 결투가 망가졌다. 동료들마저 밀랍에 갇히자 당신은 함정을 부수러 뛰어든다.",{}),
n("gl_mr3",9,"밀랍의 함정","Mr.3가 밀랍으로 가짜 모습을 만들고 앞을 막는다.",{"battle":{"foe":"Mr.3","level":56,"win":"밀랍 함정을 부수고 동료들을 구했다."}}),
n("gl_giant_farewell",9,"거인들의 배웅","도리와 브로기가 섬 앞바다의 거대한 물고기를 막아 길을 열어 준다.",{"effect":{"bond":3}}),
rest("gl_rest_giant_farewell",9),
n("gl_nami_fever",9,"갑작스러운 고열","나미가 고열로 쓰러졌다. 비비는 조국으로 가는 길을 늦추더라도 의사가 있는 섬을 찾아야 한다고 말한다.",{"effect":{"happiness":-3}}),
n("gl_winter",10,"눈 덮인 왕국","의사를 찾으러 겨울섬에 왔다. 달튼에게 산꼭대기의 닥터 쿠레하 이야기를 듣는다.",{}),
n("gl_climb",10,"눈보라 속의 등반","나미와 상디를 데리고 드럼 록을 오른다. 손끝이 얼어붙고 바위가 미끄럽다.",{"choices":[{"label":"온 힘을 다해 오른다","effect":{"health":-8,"combat":4}},{"label":"쉬어 갈 발판을 찾으며 오른다","effect":{"health":-3,"knowledge":3}}]}),
n("gl_doctor",10,"순록 의사","닥터 쿠레하와 순록 쵸파가 동료들을 치료했다. 쵸파에게 닥터 히루루크의 이야기를 듣는다.",{"effect":{"health":12}}),
n("gl_wapol",10,"와포루의 귀환","왕국을 버렸던 와포루가 돌아와 히루루크의 깃발까지 짓밟으려 한다.",{"battle":{"foe":"와포루","level":60,"win":"와포루를 날려 버리고 깃발을 지켰다."}}),
n("gl_chopper",10,"눈 위에 피어난 벚꽃","히루루크의 꿈이 드럼섬의 하늘을 분홍빛으로 물들였다. 쵸파는 바다로 나가겠다고 결심한다.",{"join":"쵸파","effect":{"happiness":6,"bond":4}}),
rest("gl_rest_chopper",10),
n("gl_ace",11,"불주먹 에이스","나노하나에서 스모커를 피하다 형 에이스와 재회했다. 에이스는 검은수염을 찾고 있으며, 당신에게 작은 종이를 건네준다.",{"tags":["ace"],"effect":{"happiness":5}}),
n("gl_desert",11,"사막의 여정","동료들과 비비를 따라 사막을 건넌다. 물과 식량을 어떻게 나눌지 결정해야 한다.",{"choices":[{"label":"동료들에게 물을 먼저 나눈다","effect":{"health":-3,"bond":4}},{"label":"그늘을 찾아 쉬며 이동한다","effect":{"health":3,"knowledge":2}}]}),
n("gl_yuba",12,"모래에 묻힌 도시","유바에 남은 토토는 홀로 우물을 파고 있다. 반란군은 이미 이곳을 떠났다.",{}),
n("gl_vivi_argument",12,"비비와의 약속","비비가 모든 사람을 살리고 싶다고 호소한다. 일당도 목숨을 걸고 함께 싸우겠다고 답하고 크로커다일을 막으러 간다.",{"effect":{"bond":5}}),
n("gl_rainbase",12,"레인 베이스의 함정","크로커다일의 함정에 갇혔지만 상디가 빈틈을 만들어 구출한다. 당신은 모래 능력자와 처음 맞서지만 깊은 상처를 입는다.",{"effect":{"health":-15,"combat":3},"tags":["crocodile"]}),
n("gl_water_weakness",12,"모래의 약점","로빈에게 구조된 뒤 물에 젖은 모래라면 주먹이 통한다는 사실을 떠올린다.",{"effect":{"knowledge":5,"fruitMastery":2}}),
n("gl_civilwar",13,"알바나의 내전","왕국군과 반란군이 충돌한다. 비비와 동료들은 폭발물을 찾고 당신은 크로커다일을 쫓는다.",{}),
n("gl_crocodile",13,"왕궁 지하의 결전","물을 빼앗겨도 포기할 수 없다. 피에 젖은 주먹으로 크로커다일에게 마지막 승부를 건다.",{"battle":{"foe":"크로커다일","level":75,"win":"크로커다일을 쓰러뜨렸다. 알라바스타에 다시 비가 내린다."},"bounty":100000000,"canon":"crocodile"}),
n("gl_alabasta_feast",13,"왕궁의 연회","며칠 동안 잠든 뒤 눈을 뜨니 왕궁에 음식이 가득하다. 비비와 주민들은 일당에게 고마움을 전한다.",{"effect":{"health":15,"happiness":6}}),
n("gl_vivi_farewell",13,"비비에게 승선 제안","크로커다일을 쓰러뜨리고 알라바스타를 떠날 시간이 다가왔다. 나라에 남아야 할지, 일당과 함께 바다로 나아갈지 비비가 고민한다.",{tags:["vivi"],choices:[{label:"비비의 결정을 존중하고 작별한다",desc:"팔에 새긴 동료의 표식을 들어 올린다.",effect:{bond:6}},{label:"[IF] 비비에게 다시 한번 승선을 제안한다",desc:"왕국으로 돌아가기 전 마지막 항해를 함께하자고 한다.",effect:{bond:6},viviSail:true,join:"비비"}]}),
n("gl_robin_join",13,"일곱 번째 항해자","배에 숨어 있던 니코 로빈이 동행을 청한다. 살아갈 이유를 찾으려는 고고학자를 받아들인다.",{"join":"로빈"}),
rest("gl_rest_robin_join",13),
n("gl_falling_ship",14,"하늘에서 떨어진 배","하늘에서 오래된 배가 떨어졌다. 로그 포스의 바늘이 하늘을 향하는 이유를 알아내려 자야로 향한다.",{}),
n("gl_bellamy_mock",14,"꿈을 비웃는 마을","베라미 일당이 하늘섬을 믿는 당신과 조로를 비웃는다. 무의미한 싸움은 피한다.",{"effect":{"bond":2}}),
n("gl_cricket",14,"황금향을 찾는 남자","몽블랑 크리켓에게 녹 업 스트림과 황금향 전설을 듣는다.",{"effect":{"knowledge":4}}),
n("gl_bellamy",14,"빼앗긴 황금","베라미가 크리켓의 황금을 빼앗았다. 약속을 지키기 위해 황금을 되찾으러 간다.",{"battle":{"foe":"베라미","level":58,"win":"베라미를 쓰러뜨리고 황금을 돌려주었다."}}),
n("gl_knockup",14,"하늘로 솟는 배","메리호를 개조하고 거대한 해류가 솟구치는 순간 배를 올려 보낸다.",{"effect":{"happiness":3,"knowledge":2}}),
n("gl_cloudsea",15,"구름 위의 바다","하늘섬 주민 코니스와 만났다. 다이얼과 구름으로 이루어진 낯선 문화를 경험한다.",{"effect":{"knowledge":4}}),
n("gl_upperyard",15,"신의 섬 어퍼 야드","일당은 금지된 땅으로 들어간다. 샨디아와 하늘섬 주민의 오랜 갈등에 휘말린다.",{}),
n("gl_ordeals",15,"신관들의 시련","에넬의 신관들이 길을 막는다. 동료들과 각자의 길로 나뉘어 황금향을 찾는다.",{"battle":{"foe":"신관 사토리","level":65,"win":"시련을 돌파하고 동료들과 합류했다."}}),
n("gl_enel_immune",15,"통하지 않는 번개","번개로 모두를 압도한 에넬의 공격이 당신에게는 통하지 않는다. 고무인 몸으로 맞설 기회다.",{"tags":["enel"],"effect":{"fruitMastery":3}}),
n("gl_golden_bell",15,"황금종을 울려라","거대한 황금 구체가 팔에 붙었지만 방주 맥심을 막아야 한다.",{"battle":{"foe":"에넬","level":76,"win":"황금종을 울렸다. 종소리가 아래 바다까지 전해졌다."}}),
n("gl_sky_farewell",15,"구름 아래로","샨디아와 하늘섬 주민이 함께 연회를 연다. 황금을 조금 챙기고 푸른 바다로 돌아간다.",{"effect":{"money":1000000,"happiness":6}}),
rest("gl_rest_sky_farewell",15),
n("gl_foxy",16,"데비 백 파이트","폭시 해적단이 동료를 걸고 승부하자고 한다. 쵸파를 되찾기 위해 마지막 승부에 나선다.",{}),
n("gl_foxy_fight",16,"느릿느릿 광선","폭시의 능력에 걸리면 움직임이 느려진다. 상대의 속임수를 간파해야 한다.",{"battle":{"foe":"폭시","level":63,"win":"동료를 되찾고 승부를 끝냈다."}}),
rest("gl_rest_foxy_fight",16),
n("gl_aokiji",16,"해군 대장 아오키지","로빈의 과거를 아는 아오키지와 마주친다. 동료를 지키려 덤비지만 얼어붙고 만다. 아오키지는 목숨을 거두지 않고 떠난다.",{"tags":["aokiji"],"effect":{"health":-12,"combat":4}}),
n("gl_merry_damage",17,"수리할 수 없는 배","갈레라 컴퍼니의 조선공들은 메리호의 용골이 이미 망가졌다고 말한다.",{}),
n("gl_franky_family",17,"사라진 수리 비용","프랑키 패밀리가 우솝에게서 돈을 빼앗았다. 일당은 우솝을 구하러 프랑키 하우스로 향한다.",{"effect":{"money":-200000,"happiness":-4}}),
n("gl_usopp_duel",17,"동료와의 결투","메리호를 포기할 수 없는 우솝과 선장으로서 결단해야 하는 당신이 맞선다. 결투 끝에 우솝은 해적단을 떠난다.",{"away":["우솝"],"effect":{"happiness":-8}}),
n("gl_robin_depart",17,"로빈의 실종","아이스버그 습격 사건의 배후로 CP9의 정체가 드러났다. 로빈은 동료들을 살리려 자발적으로 떠났다.",{"away":["로빈"]}),
n("gl_lucci_first",17,"CP9의 힘","루치 일행의 육식에 밀려 건물 밖으로 날아갔다. 나미에게 로빈의 진심을 전해 듣고 다시 일어난다.",{"tags":["lucci"],"effect":{"health":-8,"combat":4}}),
n("gl_sea_train",17,"폭풍을 가르는 바다열차","아쿠아 라구나가 덮쳐오지만 로켓맨을 타고 에니에스 로비로 향한다.",{}),
n("gl_justice_island",18,"사법의 섬","정문을 넘어 로빈이 있는 사법의 탑으로 향한다.",{"choices":[{"label":"정면에서 길을 연다","effect":{"combat":3,"health":-4}},{"label":"동료들과 호흡을 맞춘다","effect":{"bond":4}}]}),
n("gl_gear2",18,"기어 2","블루노의 육식에 대응하기 위해 혈류를 가속하는 새 기술을 선보인다.",{"ability":"기어 2","effect":{"fruitMastery":3,"health":-4}}),
n("gl_blueno",18,"철괴를 부수는 주먹","블루노가 철괴로 공격을 버티려 한다.",{"battle":{"foe":"블루노","level":70,"win":"기어 2의 속도로 블루노를 쓰러뜨렸다."}}),
n("gl_flag",18,"세계정부에 대한 선전포고","로빈이 자신을 포기하려 한다. 저격왕이 세계정부 깃발을 불태우자 로빈은 살아가고 싶다는 마음을 드러낸다.",{"effect":{"bond":6}}),
n("gl_keys",18,"수갑의 열쇠","동료들이 CP9와 싸우며 로빈의 해루석 수갑을 열 열쇠를 모은다.",{}),
n("gl_gear3",18,"기어 3","뼈에 공기를 불어넣어 거대한 주먹을 만들어 낸다. 강한 힘에는 반동이 따른다.",{"ability":"기어 3","effect":{"fruitMastery":3}}),
n("gl_lucci",18,"롭 루치와의 결전","루치가 로빈에게 다가가는 길을 막는다. 동료들의 목소리를 들으며 마지막 힘을 모은다.",{"battle":{"foe":"롭 루치","level":85,"win":"루치를 쓰러뜨렸다. 로빈을 구할 길이 열렸다."},"returning":["로빈"]}),
n("gl_buster_call",18,"버스터 콜","군함들의 포격으로 섬이 무너진다. 궁지에서 메리호의 목소리를 듣고 바다로 뛰어든다.",{"effect":{"health":-8}}),
n("gl_merry_goodbye",19,"메리호의 마지막 항해","워터 세븐으로 돌아오는 길에 메리호가 더는 버티지 못한다. 일당은 함께했던 배를 바다로 떠나보낸다.",{"effect":{"happiness":-10,"bond":5},"ship":"없음"}),
n("gl_garp",19,"할아버지 가프","가프가 찾아와 아버지가 혁명가 드래곤이라는 사실을 알려 준다. 코비와 헤르메포도 다시 만난다.",{"tags":["garp"],"effect":{"knowledge":4}}),
n("gl_new_bounty",19,"새로운 수배서","에니에스 로비 사건으로 전원의 수배서가 발행된다. 당신의 현상금은 3억 베리가 되었다.",{"bounty":300000000,"canon":"enies"}),
n("gl_sunny",19,"사우전드 써니호","프랑키와 조선공들이 보물나무 아담으로 만든 새 배를 공개했다. 프랑키도 꿈을 이루기 위해 합류한다.",{"join":"프랑키","ship":"사우전드 써니호","effect":{"happiness":6}}),
n("gl_usopp_return",19,"다시 돌아온 저격수","출항 직전 우솝이 자신의 잘못을 인정하며 사과한다. 일당은 그를 다시 배에 태운다.",{"returning":["우솝"],"effect":{"bond":5}}),
rest("gl_rest_usopp_return",19),
n("gl_brook",20,"말하는 해골","안개 속 유령선에서 음악을 좋아하는 해골 브룩을 만난다. 그림자를 빼앗겨 햇빛에 나설 수 없다고 한다.",{}),
n("gl_zombies",20,"그림자를 빼앗기다","겟코 모리아가 그림자를 훔쳐 좀비를 만든다. 당신의 그림자는 거인 오즈에게 들어갔다.",{}),
n("gl_oars",20,"거인 좀비 오즈","동료들이 힘을 합쳐 오즈를 막는다. 그림자를 받아들인 당신도 전투에 뛰어든다.",{"battle":{"foe":"오즈","level":84,"win":"동료들과 오즈의 움직임을 멈췄다."}}),
n("gl_moria",20,"아침이 오기 전에","모리아가 수많은 그림자를 흡수한다. 해가 뜨기 전에 동료들의 그림자를 되찾아야 한다.",{"battle":{"foe":"겟코 모리아","level":88,"win":"모리아를 쓰러뜨려 그림자들이 주인에게 돌아갔다."}}),
n("gl_kuma",20,"아무 일도 없었다","쿠마가 나타나 쓰러진 당신을 노린다. 조로가 동료를 지키기 위해 대신 고통을 감당한다.",{"tags":["kuma"],"effect":{"bond":6}}),
n("gl_brook_join",20,"라분에게 돌아갈 노래","브룩이 기다리던 고래가 라분이라는 사실을 알게 된다. 브룩은 그 약속을 지키기 위해 동료가 된다.",{"join":"브룩","effect":{"happiness":5}}),
rest("gl_rest_brook_join",20),
n("gl_supernovas",21,"초신성들이 모인 섬","하치와 케이미의 안내로 코팅 장인을 찾는다. 샤본디에는 억대 현상금의 신인 해적들이 모여 있다.",{}),
n("gl_auction",21,"인간 경매장","케이미가 납치되어 경매장에 끌려갔다. 일당은 그녀를 구하러 간다.",{}),
n("gl_punch",21,"천룡인을 때리다","하치가 천룡인에게 총을 맞았다. 당신은 분노를 참지 못하고 천룡인을 주먹으로 날린다.",{"canon":"sabaody","effect":{"bond":3}}),
n("gl_rayleigh",21,"명왕 레일리","레일리가 경매장의 혼란을 정리하고 코팅을 맡아 주겠다고 한다. 해군 대장이 섬으로 오고 있다.",{"tags":["rayleigh"],"effect":{"knowledge":3}}),
n("gl_px",21,"파시피스타의 추격","동료들과 함께 쿠마를 닮은 병기를 막아선다.",{"battle":{"foe":"파시피스타","level":90,"win":"전원이 힘을 합쳐 파시피스타 한 대를 쓰러뜨렸다."}}),
n("gl_scatter",21,"흩어진 밀짚모자 일당","키자루와 또 다른 파시피스타 앞에서 일당은 한계에 달했다. 쿠마가 동료들을 하나씩 다른 곳으로 날려 보낸다.",{"away":["조로","나미","우솝","상디","쵸파","로빈","프랑키","브룩"],"ship":"없음","effect":{"happiness":-18,"health":-10},"tags":["kuma"]}),
n("gl_kuja",22,"여인섬의 이방인","낯선 숲에서 눈을 떴다. 마거릿 일행에게 도움을 받지만 남자가 들어갈 수 없는 섬이었다.",{}),
n("gl_arena",22,"쿠자의 투기장","핸콕의 자매와 싸우던 중 석상이 된 은인들을 지키려 패왕색이 무의식적으로 터져 나온다.",{"effect":{"combat":3},"tags":["hancock"]}),
n("gl_hancock",22,"해적 여제의 비밀","자매의 등에 있는 비밀을 가려 준 덕분에 핸콕이 마음을 연다. 그녀는 당신의 부탁을 들어주기로 한다.",{"tags":["hancock"],"effect":{"health":8}}),
n("gl_ace_news",22,"형의 처형 소식","신문을 통해 에이스가 임펠다운에 수감되었으며 곧 처형된다는 소식을 듣는다. 핸콕에게 도움을 요청한다.",{"canon":"ace_exec","effect":{"happiness":-6}}),
n("gl_prison_entry",23,"대감옥 잠입","핸콕의 도움으로 임펠다운에 들어왔다. 에이스가 있는 최하층을 찾아야 한다.",{}),
n("gl_buggy_alliance",23,"뜻밖의 협력자","버기와 Mr.3를 만났다. 각자의 목적은 다르지만 감옥의 아래층으로 나아간다.",{}),
n("gl_bonclay",23,"다시 만난 봉쿠레","봉쿠레와 재회했다. 추격을 피해 더 깊은 층으로 내려간다.",{"effect":{"happiness":3}}),
n("gl_magellan",23,"독독 열매의 서장","마젤란의 독에 쓰러져 극한지옥에 갇힌다. 봉쿠레는 당신을 포기하지 않는다.",{"tags":["magellan"],"effect":{"health":-25}}),
n("gl_ivankov",23,"기적의 치료","이반코프의 치료를 견뎌 내고 다시 일어선다. 에이스가 이미 마린포드로 이송됐다는 사실을 알게 된다.",{"effect":{"health":20,"combat":3}}),
n("gl_escape_team",23,"탈옥 동맹","징베와 크로커다일을 풀어 주고 함께 출구로 향한다. 새로운 적을 쓰러뜨리는 것보다 탈출이 중요하다.",{}),
n("gl_prison_escape",23,"정의의 문","Mr.3의 밀랍으로 독을 막으며 동료들과 군함을 빼앗는다. 봉쿠레가 남아 정의의 문을 열어 준다.",{"effect":{"happiness":-5,"health":-4}}),
n("gl_war",24,"정상전쟁","흰수염 해적단과 해군의 전쟁 한가운데에 도착했다. 처형대의 에이스를 향해 달린다.",{"tags":["whitebeard"]}),
n("gl_war_push",24,"처형대를 향해","해군의 포위망이 앞을 막는다. 흰수염 산하 해적들이 만든 틈을 타 전진한다.",{"choices":[{"label":"몸을 던져 길을 돌파한다","effect":{"health":-8,"combat":4}},{"label":"동맹의 엄호를 받아 전진한다","effect":{"health":-3,"knowledge":3}}]}),
n("gl_conqueror",24,"터져 나온 패왕색","처형이 시작되려는 순간 무의식적으로 패왕색이 터져 나온다. 주변 병사들이 쓰러진다.",{"effect":{"combat":3},"haki":["패왕색"]}),
n("gl_garp_bridge",24,"가프의 선택","가프가 처형대로 가는 길을 막지만 손자를 차마 막지 못한다. 당신은 발걸음을 멈추지 않는다.",{"tags":["garp"]}),
n("gl_ace_freed",24,"에이스 구출","Mr.3의 도움으로 에이스의 수갑을 풀었다. 아카이누가 퇴로를 막으려 한다. 형을 무사히 전장 밖으로 데려갈 마지막 기회다.",{tags:["ace"],effect:{happiness:6},choices:[{label:"형과 함께 원래 퇴로로 향한다",desc:"원작의 이야기를 이어간다.",aceChoice:"canon"},{label:"[IF] 에이스를 구출한다",desc:"아카이누의 추격을 막아 형과 함께 탈출한다. 패배하면 원작으로 이어진다.",aceChoice:"rescue",rescueBattle:fight("아카이누",90,"에이스와 함께 해군의 포위망을 돌파했다.")}]}),
n("gl_ace_death",24,"형이 남긴 마지막 말","아카이누의 공격으로부터 당신을 지킨 에이스가 치명상을 입었다. 형의 마지막 인사를 들으며 아무것도 할 수 없었다.",{"tags":["ace"],"effect":{"happiness":-30,"health":-10}}),
n("gl_war_end",24,"전쟁의 끝","징베와 동료들이 의식을 잃은 당신을 구하고 로의 잠수함으로 옮긴다. 흰수염이 쓰러지고 샹크스가 전쟁을 끝낸다.",{"canon":"marineford","tags":["law"],"effect":{"health":10}}),
n("gl_brothers",25,"세 형제의 기억","눈을 뜬 뒤 에이스를 잃었다는 사실을 받아들일 수 없다. 어린 시절 사보와 에이스와 나눴던 맹세가 떠오른다.",{"effect":{"happiness":-5}}),
n("gl_jinbe",25,"아직 남아 있는 것","징베가 당신에게 아직 지키고 싶은 것이 남아 있다고 일깨운다. 흩어진 동료들의 얼굴이 떠오른다.",{"effect":{"happiness":10,"bond":5}}),
n("gl_message",25,"3D2Y","레일리의 제안으로 마린포드에 다시 찾아가 종을 울리고 동료들에게 2년 뒤 재회하자는 신호를 보낸다.",{"tags":["rayleigh"]}),
n("gl_training_start",26,"레일리의 수련","루스카이나의 거대한 맹수들 사이에서 패기의 기초를 배운다. 동료를 지킬 힘을 기르기로 결심한다.",{"tags":["rayleigh"]}),
n("gl_training_focus",26,"두 해의 목표","레일리에게서 세 가지 패기의 원리를 배웠다. 남은 시간에 어떤 훈련에 더 집중할까?",{"choices":[{"label":"무장색과 체력을 집중 단련한다","effect":{"combat":8,"health":-5},"hakiFocus":"무장색"},{"label":"견문색과 감각을 집중 단련한다","effect":{"knowledge":6,"health":-3},"hakiFocus":"견문색"}]}),
n("gl_timeskip",26,"2년 후","맹수들과 싸우고 수련을 거듭한 두 해가 지났다. 약속의 날, 당신은 샤본디로 돌아갈 준비를 마쳤다.",{"age":19,"haki":["무장색","견문색","패왕색"],"effect":{"health":20,"combat":8,"fruitMastery":5},"bounty":400000000}),
n("gl_fake_crew",27,"가짜 밀짚모자 일당","샤본디에 돌아오니 밀짚모자 일당을 사칭하는 해적들이 모여 있다. 당신은 그들을 지나 진짜 동료들을 찾아간다.",{}),
n("gl_reunion",27,"다시 모인 밀짚모자 일당","각자의 섬에서 수련을 마친 동료들이 써니호로 돌아온다. 더 강해진 여덟 동료와 다시 만났다.",{"returning":["조로","나미","우솝","상디","쵸파","로빈","프랑키","브룩"],"ship":"사우전드 써니호","canon":"return","effect":{"happiness":15,"bond":8}}),
n("gl_new_px",27,"2년 전과 다른 힘","해군의 파시피스타가 다시 길을 막는다. 이제는 패기를 담은 주먹으로 맞설 수 있다.",{"battle":{"foe":"파시피스타","level":72,"win":"수련의 성과를 보여 주며 파시피스타를 쓰러뜨렸다."}}),
n("gl_fishman_departure",27,"다시 시작하는 항해","코팅을 마친 써니호가 바닷속으로 잠긴다. 다음 목적지는 해저 1만 미터의 어인섬이다.",{"effect":{"happiness":4}})
];
// 신세계 확장: 기존 157개 노드에만 이어 붙인다.
chapters.push("어인섬","펑크 하자드","드레스로자","조우","홀케이크 아일랜드","와노쿠니","에그헤드");
story.push(
{"id":"nw_fishman_dive","chapter":28,"title":"해저 1만 미터","body":"코팅된 써니호가 깊은 바다로 내려갑니다. 해류와 해저 화산을 피해 어인섬으로 향합니다.","choices":[{"label":"나미의 지시에 따른다","effect":{"knowledge":3,"bond":2}},{"label":"배를 보호한다","effect":{"combat":2,"health":-3}}]},
{"id":"nw_fishman_arrive","chapter":28,"title":"어인섬 도착","body":"거대한 거품 속에 자리 잡은 해저 왕국에 들어섭니다. 케이미가 일당을 맞이합니다.","effect":{"happiness":4}},
{"id":"nw_fishman_palace","chapter":28,"title":"용궁성의 초대","body":"넵튠 왕의 초대를 받습니다. 인간 해적을 바라보는 주민들의 시선은 제각각입니다.","choices":[{"label":"왕국의 이야기를 듣는다","effect":{"knowledge":3,"bond":2}},{"label":"왕궁을 둘러본다","effect":{"happiness":3}}]},
{"id":"nw_shirahoshi","chapter":28,"title":"인어 공주 시라호시","body":"경화탑에 갇혀 있던 시라호시는 반더 덱켄을 피해 바깥세상을 보고 싶어 합니다.","tags":["shirahoshi"],"choices":[{"label":"공주를 안심시킨다","effect":{"bond":4}},{"label":"공주를 밖으로 안내한다","effect":{"happiness":3,"health":-2}}]},
{"id":"nw_hody_rebellion","chapter":28,"title":"신어인 해적단의 반란","body":"호디 존스가 넵튠을 붙잡고 인간에 대한 증오를 퍼뜨립니다. 시라호시를 데리고 광장으로 향합니다.","effect":{"happiness":-4}},
{"id":"nw_jinbe_history","chapter":28,"title":"징베가 전하는 과거","body":"징베는 피셔 타이거와 오토히메 왕비가 증오의 사슬을 끊으려 했던 이야기를 들려줍니다.","tags":["jinbe"],"choices":[{"label":"끝까지 이야기를 듣는다","effect":{"knowledge":5}},{"label":"어인섬을 지키겠다고 약속한다","effect":{"bond":5}}]},
{"id":"nw_fishman_rest","chapter":28,"title":"잠시 쉬어 가는 항해","body":"다음 여정을 준비합니다.","rest":true},
{"id":"nw_fishman_square","chapter":28,"title":"기욘코르드 광장","body":"패왕색 패기로 수많은 적을 제압합니다. 동료들이 신어인 해적단 간부들과 맞섭니다.","effect":{"combat":3,"bond":3}},
{"id":"nw_hody","chapter":28,"title":"호디 존스와 결전","body":"에너지 스테로이드로 힘을 키운 호디가 노아 쪽으로 달아납니다. 시라호시를 지키며 호디를 막습니다.","battle":{"foe":"호디 존스","level":75,"win":"호디를 쓰러뜨려 시라호시를 지켰습니다."}},
{"id":"nw_noah","chapter":28,"title":"추락하는 노아","body":"섬을 덮치려는 노아를 부수려는 당신 앞에 시라호시의 부름에 응한 해왕류가 나타나 배를 멈춥니다.","effect":{"health":-12,"combat":3}},
{"id":"nw_jinbe_blood","chapter":28,"title":"이어진 피","body":"피를 잃은 당신에게 징베가 자신의 피를 나눠 줍니다. 어인과 인간 사이의 오래된 금기가 무너집니다.","tags":["jinbe"],"effect":{"health":18,"bond":5}},
{"id":"nw_jinbe_offer","chapter":28,"title":"징베에게 승선 제안","body":"징베는 아직 빅 맘과의 의리를 정리해야 한다며 반드시 함께할 날을 약속합니다.","tags":["jinbe"],"effect":{"bond":4},"world":{"characters":{"jinbe":{"alive":true,"crew":"promised","location":"어인섬"}},"events":{"jinbeInvitation":"promised"}}},
{"id":"nw_big_mom_call","chapter":28,"title":"사황에게 선전포고","body":"빅 맘이 요구한 과자를 당신이 먹었다고 밝히고 어인섬을 지키겠다고 선언합니다. 신세계로 올라갈 시간입니다.","tags":["bigmom"],"effect":{"happiness":3},"world":{"alliances":{"fishman_island":"protected"},"events":{"bigMomChallenge":true}}},
{"id":"nw_punk_signal","chapter":29,"title":"구조 요청","body":"신세계에 들어서자 전보벌레에서 구조 요청이 들려옵니다. 로그 포스가 가리키지 않는 펑크 하자드로 향합니다.","effect":{"knowledge":2}},
{"id":"nw_punk_fire_ice","chapter":29,"title":"불과 얼음의 섬","body":"아카이누와 아오키지의 결투로 기후가 둘로 나뉜 섬입니다. 불타는 땅에서 용이 길을 막습니다.","battle":{"foe":"펑크 하자드의 용","level":68,"win":"용을 쓰러뜨려 연구소로 향합니다."}},
{"id":"nw_kinemon","chapter":29,"title":"몸을 잃은 사무라이","body":"연구소에서 몸이 나뉜 킨에몬을 발견합니다. 그는 아들을 찾고 있습니다.","effect":{"bond":3},"world":{"companions":{"kinemon":{"kind":"temporary","present":true}}}},
{"id":"nw_children","chapter":29,"title":"거대화된 아이들","body":"나미와 쵸파가 실험실에서 아이들을 데리고 나옵니다. 아이들에게 투여한 약물의 비밀을 찾아야 합니다.","choices":[{"label":"아이들을 안전한 곳으로 옮긴다","effect":{"bond":4,"health":-3}},{"label":"실험 기록을 조사한다","effect":{"knowledge":5}}]},
{"id":"nw_law_alliance","chapter":29,"title":"해적 동맹","body":"로가 카이도를 쓰러뜨릴 동맹을 제안합니다. 시저를 붙잡아 인조 악마의 열매 생산을 끊으려 합니다.","tags":["law"],"choices":[{"label":"로의 작전을 듣는다","effect":{"knowledge":4}},{"label":"동료들에게 동맹을 설명한다","effect":{"bond":4}}],"world":{"alliances":{"heart_pirates":"active"},"events":{"pirateAlliance":true}}},
{"id":"nw_caesar_trap","chapter":29,"title":"가스의 함정","body":"시저가 산소를 없애 일행을 쓰러뜨립니다. 동료들의 도움으로 감금에서 벗어납니다.","effect":{"health":-9,"combat":2}},
{"id":"nw_momonosuke","chapter":29,"title":"작은 용 모모노스케","body":"폐기물 저장소에서 굶주린 작은 용을 만납니다. 킨에몬이 찾던 아들 모모노스케입니다.","effect":{"bond":4},"world":{"companions":{"momonosuke":{"kind":"temporary","present":true}}}},
{"id":"nw_punk_rest","chapter":29,"title":"잠시 쉬어 가는 항해","body":"다음 여정을 준비합니다.","rest":true},
{"id":"nw_shinokuni","chapter":29,"title":"시노쿠니의 위협","body":"독가스가 연구소를 삼킵니다. 로와 동료들이 퇴로를 확보하는 동안 시저에게 향합니다.","choices":[{"label":"함께 퇴로를 연다","effect":{"bond":4,"health":-4}},{"label":"가스의 움직임을 살핀다","effect":{"knowledge":3}}]},
{"id":"nw_caesar","chapter":29,"title":"시저 클라운과 결전","body":"아이들에게 약물을 투여한 시저를 막습니다. 가스 능력에 무장색 패기로 맞섭니다.","battle":{"foe":"시저 클라운","level":78,"win":"시저를 쓰러뜨려 붙잡았습니다."}},
{"id":"nw_punk_depart","chapter":29,"title":"드레스로자로","body":"스모커와 타시기에게 아이들을 맡깁니다. 다음 목표는 도플라밍고의 SMILE 공장입니다.","effect":{"health":8},"world":{"events":{"childrenRescued":true},"companions":{"caesar":{"kind":"temporary","present":true}}}},
{"id":"nw_dress_kingdom","chapter":30,"title":"장난감과 인간의 나라","body":"밝은 거리와 움직이는 장난감 뒤에 도플라밍고의 지배가 숨어 있습니다.","choices":[{"label":"현지의 이야기를 조사한다","effect":{"knowledge":4}},{"label":"동료와 작전을 점검한다","effect":{"bond":3}}]},
{"id":"nw_dress_teams","chapter":30,"title":"세 팀의 작전","body":"시저 인도, SMILE 공장 파괴, 써니호 경비로 일행이 나뉩니다. 재회할 장소를 정합니다.","effect":{"knowledge":2}},
{"id":"nw_mmera","chapter":30,"title":"다시 나타난 이글이글 열매","fruitAvatar":"이글이글 열매","body":"콜로세움 우승 상품으로 에이스의 이글이글 열매가 등장합니다. 다른 사람에게 넘어가도록 둘 수 없습니다.","tags":["ace"],"ifVariants":[{"when":{"character":"ace","field":"rescuedAtMarineford","equals":true},"patch":{"body":"정상전쟁에서 구해냈지만 검은수염과의 복수전에서 잃은 형의 이글이글 열매가 우승 상품으로 등장합니다. 그때의 선택이 떠오릅니다."}}],"choices":[{"label":"정체를 숨기고 대회에 참가한다","effect":{"combat":2}},{"label":"동료에게 열매의 의미를 설명한다","effect":{"bond":3}}]},
{"id":"nw_colosseum","chapter":30,"title":"코리다 콜로세움","body":"루시라는 이름으로 출전합니다. 레베카와 수많은 강자들이 우승을 노립니다.","battle":{"foe":"콜로세움의 투사","level":76,"win":"C블록의 승부를 통과했습니다."}},
{"id":"nw_dress_sunny","chapter":30,"title":"조우로 향하는 써니호","body":"빅 맘의 배가 써니호를 위협합니다. 상디·나미·쵸파·브룩은 모모노스케와 시저를 데리고 조우로 먼저 향합니다.","away":["상디","나미","쵸파","브룩"],"awayHome":"조우","world":{"companions":{"momonosuke":{"present":false},"caesar":{"present":false}}}},
{"id":"nw_sabo","chapter":30,"title":"살아 있던 형 사보","body":"어린 시절 잃었다고 생각한 사보와 재회합니다. 사보는 당신 대신 루시로 출전해 에이스의 열매를 지키겠다고 합니다.","tags":["sabo","ace"],"ifVariants":[{"when":{"character":"ace","field":"rescuedAtMarineford","equals":true},"patch":{"body":"사보에게 정상전쟁에서 에이스를 구한 순간과 검은수염을 쫓다가 죽은 이야기를 전합니다. 사보는 형제의 뜻을 함께 이어가자고 합니다."}}],"effect":{"happiness":10,"bond":5}},
{"id":"nw_toys","chapter":30,"title":"장난감의 비밀","body":"퀴로스와 톤타타족을 통해 슈거가 사람을 장난감으로 바꾸고 기억까지 지운다는 비밀을 알게 됩니다.","effect":{"knowledge":5}},
{"id":"nw_sugar","chapter":30,"title":"슈거의 패배","body":"우솝이 슈거를 기절시키자 장난감들이 사람으로 돌아옵니다. 사보는 결승에서 이글이글 열매를 손에 넣습니다.","effect":{"happiness":5},"world":{"characters":{"sabo":{"alive":true,"fruit":"이글이글 열매"}},"events":{"sugarDefeated":true}}},
{"id":"nw_birdcage","chapter":30,"title":"닫혀 오는 새장","body":"도플라밍고가 왕국 전체를 새장으로 가둡니다. 시민과 동료들이 피해를 줄이며 왕궁으로 향합니다.","choices":[{"label":"시민의 퇴로를 확보한다","effect":{"bond":4,"health":-4}},{"label":"로와 함께 전진한다","effect":{"combat":3,"health":-3}}]},
{"id":"nw_dress_rest","chapter":30,"title":"잠시 쉬어 가는 항해","body":"다음 여정을 준비합니다.","rest":true},
{"id":"nw_boundman","chapter":30,"title":"기어 4 바운드맨","body":"수련 중 완성한 기어 4를 꺼냅니다. 근육에 공기를 넣고 무장색 패기를 두릅니다.","ability":"기어 4 바운드맨","effect":{"fruitMastery":4,"combat":4,"health":-6}},
{"id":"nw_doffy","chapter":30,"title":"천야차와의 결전","body":"시민과 동료들이 시간을 벌어 줍니다. 기어 4의 마지막 일격을 도플라밍고에게 날립니다.","tags":["doflamingo"],"battle":{"foe":"도플라밍고","level":88,"win":"도플라밍고가 패배하고 새장이 사라졌습니다."}},
{"id":"nw_dress_free","chapter":30,"title":"세계의 소식 — 도플라밍고 체포","body":"리쿠 왕이 복귀하고 해군은 도플라밍고를 체포합니다. 왕국이 해방되고 당신의 현상금은 5억 베리가 됩니다.","effect":{"health":10,"happiness":6},"news":"dressrosa","bounty":500000000,"world":{"events":{"doflamingo":"arrested","dressrosa":"liberated"}}},
{"id":"nw_grand_fleet","chapter":30,"title":"밀짚모자 대선단","body":"일곱 선단의 대표들이 자발적으로 의형제의 잔을 나눕니다. 당신은 그들의 자유로운 항해를 존중합니다.","effect":{"bond":5},"world":{"alliances":{"straw_hat_grand_fleet":"active"},"events":{"grandFleet":true},"fleet":{"kind":"allied_fleet","captains":["캐번디시","바르톨로메오","사이","이데오","레오","하이루딘","올럼버스"],"ships":7,"members":5640}}},
{"id":"nw_dress_depart","chapter":30,"title":"재회를 향해","body":"바르톨로메오의 배로 해군의 추격을 피합니다. 먼저 출발한 동료들과 만나러 조우로 향합니다.","effect":{"happiness":4}},
{"id":"nw_zou_elephant","chapter":31,"title":"살아 움직이는 섬","body":"거대한 코끼리 즈니샤의 등에 있는 나라로 향합니다. 동료를 만나려면 높은 다리를 올라야 합니다.","choices":[{"label":"동료를 도우며 오른다","effect":{"bond":3,"health":-3}},{"label":"즈니샤의 움직임을 살핀다","effect":{"knowledge":3}}]},
{"id":"nw_zou_reunion","chapter":31,"title":"밍크족과의 재회","body":"밍크족이 일행을 맞이합니다. 나미·쵸파·브룩과 재회하지만 상디는 결혼식으로 떠났습니다.","returning":["나미","쵸파","브룩"],"effect":{"happiness":5},"world":{"companions":{"momonosuke":{"present":true},"caesar":{"present":true}}}},
{"id":"nw_zou_jack","chapter":31,"title":"폐허가 된 모코모 공국","body":"잭의 공격으로 나라가 폐허가 되었습니다. 밍크족은 라이조를 찾는 적에게 끝까지 친구를 배신하지 않았습니다.","tags":["jack"],"choices":[{"label":"부상당한 밍크족을 돕는다","effect":{"bond":5}},{"label":"습격의 흔적을 조사한다","effect":{"knowledge":4}}]},
{"id":"nw_zou_raizo","chapter":31,"title":"라이조의 비밀","body":"이누아라시와 네코마무시는 라이조가 무사하다고 밝힙니다. 밍크족과 사무라이의 약속을 확인합니다.","effect":{"bond":5}},
{"id":"nw_road_poneglyph","chapter":31,"title":"붉은 포네그리프","body":"로빈에게 로드 포네그리프 네 개가 가리키는 곳에 마지막 섬이 있다는 사실을 듣습니다.","effect":{"knowledge":6},"world":{"events":{"roadPoneglyphZou":true}}},
{"id":"nw_zunesha","chapter":31,"title":"즈니샤의 목소리","body":"잭의 함대가 다시 공격합니다. 모모노스케가 즈니샤에게 반격을 명령해 함대를 물리칩니다.","effect":{"knowledge":3}},
{"id":"nw_zou_alliance","chapter":31,"title":"네 세력의 동맹","body":"카이도와 오로치를 쓰러뜨리기 위해 닌자·해적·밍크·사무라이가 힘을 합칩니다.","effect":{"bond":5},"world":{"alliances":{"kozuki":"active","minks":"active","ninja_pirate_mink_samurai":"active"}}},
{"id":"nw_zou_rest","chapter":31,"title":"잠시 쉬어 가는 항해","body":"다음 여정을 준비합니다.","rest":true},
{"id":"nw_sanji_letter","chapter":31,"title":"상디가 남긴 편지","body":"빈스모크 가문의 결혼식으로 떠난 상디를 데려오기로 합니다. 동료들과 구조 계획을 세웁니다.","choices":[{"label":"상디를 믿고 직접 데려온다","effect":{"bond":4}},{"label":"구조 계획을 점검한다","effect":{"knowledge":4}}]},
{"id":"nw_zou_depart","chapter":31,"title":"두 갈래의 항로","body":"조로·로빈·프랑키·우솝은 와노쿠니로 향하고 나미·쵸파·브룩·페드로와 몰래 승선한 캐럿은 홀케이크로 갑니다.","away":["조로","로빈","프랑키","우솝"],"awayHome":"와노쿠니","effect":{"bond":3},"world":{"companions":{"kinemon":{"present":false},"momonosuke":{"present":false},"pedro":{"kind":"temporary","present":true},"carrot":{"kind":"temporary","present":true}}}},
{"id":"nw_totland","chapter":32,"title":"과자의 나라 토트랜드","body":"빅 맘의 영토에 들어서자 섬과 물건들이 살아 움직입니다. 초콜릿 마을로 향합니다.","choices":[{"label":"섬의 규칙을 조사한다","effect":{"knowledge":3}},{"label":"식량을 준비한다","effect":{"health":5,"bond":2}}]},
{"id":"nw_pudding","chapter":32,"title":"샬롯 푸딩","body":"상디의 결혼 상대인 푸딩을 만납니다. 그녀가 알려 준 길로 홀케이크 성을 향합니다.","effect":{"knowledge":2}},
{"id":"nw_cracker","chapter":32,"title":"천 명의 비스킷 병사","body":"크래커의 비스킷 병사를 나미가 비로 무르게 만듭니다. 당신은 기어 4로 맞섭니다.","battle":{"foe":"샬롯 크래커","level":88,"win":"크래커의 병사들을 돌파했습니다."}},
{"id":"nw_sanji_conflict","chapter":32,"title":"상디와의 갈등","body":"동료를 지키려는 상디는 거친 말과 발차기로 당신을 쫓아냅니다. 반격하지 않고 그가 돌아오기를 기다립니다.","tags":["sanji"],"effect":{"health":-12,"happiness":-6}},
{"id":"nw_totland_prison","chapter":32,"title":"분노한 군단","body":"크래커의 패배에 분노한 군단에 나미와 함께 붙잡힙니다. 징베가 나타나 탈출을 돕습니다.","tags":["jinbe"],"effect":{"health":-4,"bond":3}},
{"id":"nw_sanji_return","chapter":32,"title":"돌아온 요리사","body":"상디가 빅 맘의 계획을 알고 돌아옵니다. 가족과 동료를 모두 살리고 싶은 상디의 진심을 받아들입니다.","returning":["상디"],"effect":{"health":10,"bond":6,"happiness":6}},
{"id":"nw_bege_plan","chapter":32,"title":"결혼식 습격 작전","body":"카포네 벳지와 일시 동맹을 맺습니다. 결혼식에서 제르마를 구하고 빅 맘을 기습할 계획입니다.","choices":[{"label":"동료의 역할을 점검한다","effect":{"bond":4}},{"label":"벳지의 계획을 듣는다","effect":{"knowledge":4}}],"world":{"alliances":{"fire_tank_pirates":"temporary"}}},
{"id":"nw_wedding","chapter":32,"title":"무너진 결혼식","body":"푸딩은 상디의 말에 흔들리고 브룩은 사진을 부숩니다. 빅 맘의 폭주로 기습은 실패하지만 제르마를 구합니다.","effect":{"health":-6,"combat":3},"world":{"events":{"weddingDisrupted":true}}},
{"id":"nw_jinbe_quit","chapter":32,"title":"징베의 결단","body":"징베는 빅 맘에게 굴하지 않고 술잔을 돌려줍니다. 밀짚모자 일당과 함께할 뜻을 밝힙니다.","tags":["jinbe"],"effect":{"bond":4},"world":{"characters":{"jinbe":{"crew":"temporary","location":"홀케이크 아일랜드"}},"companions":{"jinbe":{"kind":"temporary","present":true}},"events":{"jinbeLeftBigMom":true}}},
{"id":"nw_pedro","chapter":32,"title":"페드로가 연 길","body":"페드로가 동료들을 탈출시키기 위해 희생합니다. 써니호가 항구를 벗어날 길이 열립니다.","effect":{"happiness":-8},"world":{"characters":{"pedro":{"alive":false,"deathCause":"희생"}},"companions":{"pedro":{"present":false}}}},
{"id":"nw_mirror","chapter":32,"title":"거울 세계의 결투","body":"카타쿠리를 거울 세계로 끌어들입니다. 미래를 읽는 상대를 넘어야 동료가 안전해집니다.","tags":["katakuri"],"effect":{"combat":3,"health":-5}},
{"id":"nw_future","chapter":32,"title":"미래를 보는 견문색","body":"카타쿠리와 싸우며 몇 초 뒤의 움직임을 예측하는 경지를 깨닫습니다.","advanced":{"foresight":45},"effect":{"knowledge":4,"health":-5}},
{"id":"nw_snakeman","chapter":32,"title":"기어 4 스네이크맨","body":"속도를 높인 기어 4로 방향을 바꾸는 연속 공격을 펼칩니다.","ability":"기어 4 스네이크맨","effect":{"fruitMastery":3,"combat":4,"health":-4}},
{"id":"nw_katakuri","chapter":32,"title":"카타쿠리와의 마지막 승부","body":"서로의 의지를 인정하며 마지막 공격을 주고받습니다.","tags":["katakuri"],"battle":{"foe":"샬롯 카타쿠리","level":94,"win":"카타쿠리와의 승부를 끝내고 거울 세계를 벗어났습니다."}},
{"id":"nw_totland_escape","chapter":32,"title":"토트랜드 탈출","body":"제르마와 태양 해적단이 퇴로를 엽니다. 징베는 옛 동료를 돕기 위해 남고 와노쿠니에서 만나기로 합니다.","effect":{"health":8,"bond":4},"world":{"characters":{"jinbe":{"crew":"promised","location":"토트랜드"}},"companions":{"jinbe":{"present":false},"caesar":{"present":false}},"alliances":{"fire_tank_pirates":"ended"}}},
{"id":"nw_fifth_emperor","chapter":32,"title":"세계의 소식 — 토트랜드 대소동","body":"신문은 결혼식 소동을 전합니다. 현상금이 15억 베리로 뛰고 신문은 당신을 다섯 번째 황제라고 부릅니다.","news":"totland","bounty":1500000000,"effect":{"happiness":5}},
{"id":"nw_wano_entry","chapter":33,"title":"와노쿠니의 해류","body":"폭포를 넘어 와노쿠니에 들어서는 중 배와 동료들이 흩어집니다. 혼자 해안으로 떠밀려 옵니다.","away":["나미","쵸파","브룩","상디"],"awayHome":"와노쿠니","effect":{"health":-5}},
{"id":"nw_tama","chapter":33,"title":"오타마와의 약속","body":"오타마가 귀한 밥을 나눠 줍니다. 예전에 에이스가 와노쿠니에 와서 다시 돌아오겠다고 약속했다는 이야기를 듣습니다.","tags":["ace"],"ifVariants":[{"when":{"character":"ace","field":"rescuedAtMarineford","equals":true},"patch":{"body":"오타마에게 정상전쟁에서 에이스를 구했지만 검은수염을 쫓다가 죽었다는 사실을 조심스럽게 전합니다. 오타마는 에이스와의 약속을 기억합니다."}}],"choices":[{"label":"먹을 것을 구해 준다","effect":{"bond":5}},{"label":"에이스와의 추억을 이야기한다","effect":{"happiness":3,"bond":3}}]},
{"id":"nw_wano_reunite","chapter":33,"title":"사무라이의 나라","body":"조로와 재회하고 킨에몬에게 나라의 사정을 듣습니다. 나미와 상디 일행도 합류합니다.","returning":["조로","로빈","프랑키","우솝","나미","상디","쵸파","브룩"],"effect":{"bond":4},"world":{"companions":{"kinemon":{"present":true},"momonosuke":{"present":true}}}},
{"id":"nw_wano_ruin","chapter":33,"title":"분노의 뇌명팔괘","body":"카이도가 동료들이 있던 성터를 공격합니다. 분노해 달려들지만 한 방에 쓰러집니다.","tags":["kaido"],"battle":{"foe":"카이도","level":110,"forcedLoss":true,"lose":"카이도의 뇌명팔괘에 패해 우동에 수감됩니다."},"effect":{"health":-12}},
{"id":"nw_udon","chapter":33,"title":"우동의 죄수","body":"해루석 수갑을 찬 채 감옥에 갇힙니다. 키드와 함께 돌을 나르며 체력을 단련합니다.","away":["조로","로빈","프랑키","우솝","나미","상디","쵸파","브룩"],"awayHome":"와노쿠니","choices":[{"label":"돌을 나르며 단련한다","effect":{"combat":3,"health":-2}},{"label":"효고로를 돕는다","effect":{"bond":4,"health":-3}}]},
{"id":"nw_ryuo","chapter":33,"title":"효고로의 류오 수련","body":"효고로에게 무장색을 밖으로 흘려보내는 기술을 배웁니다. 내부까지 파괴하는 경지에 접근합니다.","advanced":{"ryuo":45},"effect":{"combat":4,"health":-4}},
{"id":"nw_udon_free","chapter":33,"title":"우동 해방","body":"빅 맘의 난입으로 감옥이 혼란에 빠집니다. 죄수들에게 모모노스케의 뜻을 전하고 우동을 해방합니다.","effect":{"health":8,"bond":5},"world":{"events":{"udonLiberated":true}}},
{"id":"nw_oden","chapter":33,"title":"광월 오뎅의 과거","body":"킨에몬이 오뎅의 여행과 개국의 뜻, 카이도와 오로치에게 처형된 이야기를 들려줍니다.","effect":{"knowledge":5,"bond":3}},
{"id":"nw_raid_prepare","chapter":33,"title":"오니가시마 습격 준비","body":"아카자야와 동맹군이 출항합니다. 동료들과 합류해 카이도의 연회장을 향합니다.","returning":["조로","로빈","프랑키","우솝","나미","상디","쵸파","브룩"],"choices":[{"label":"사무라이와 작전을 점검한다","effect":{"knowledge":4}},{"label":"동료들을 격려한다","effect":{"bond":5}}]},
{"id":"nw_reverie","chapter":33,"title":"세계의 소식 — 세계회의","body":"신문은 칠무해 제도 폐지와 코브라 왕 사망, 비비의 실종을 전합니다. 동료들은 섣불리 소문을 믿지 않기로 합니다.","news":"reverie","tags":["Levely","vivi"],"ifVariants":[{"when":{"character":"vivi","field":"everJoined","equals":true},"patch":{"body":"칠무해 폐지와 코브라 왕 사망, 비비의 실종을 전하는 신문이 도착합니다. 나미는 함께 떠났던 마지막 항해를 떠올리며 비비가 무사하길 바랍니다.","effect":{"happiness":-5,"bond":4}}}],"effect":{"happiness":-3},"world":{"characters":{"vivi":{"location":"행방불명","status":"missing"},"cobra":{"alive":false,"deathEvent":"reverie"}},"events":{"warlordsAbolished":true}}},
{"id":"nw_jinbe_join","chapter":33,"title":"바다의 협객 징베","body":"태양 해적단을 도왔던 징베가 돌아옵니다. 밀짚모자 일당의 정식 조타수로 써니호를 이끕니다.","join":"징베","tags":["jinbe"],"effect":{"bond":5,"happiness":5},"world":{"characters":{"jinbe":{"alive":true,"crew":"permanent","location":"사우전드 써니호"}},"companions":{"jinbe":{"kind":"permanent","present":true}},"events":{"jinbeJoined":true}}},
{"id":"nw_onigashima","chapter":33,"title":"오니가시마 상륙","body":"동맹군이 연회장에 진입합니다. 정체를 숨기고 옥상으로 가는 길을 찾습니다.","choices":[{"label":"동료와 길을 연다","effect":{"combat":3,"health":-3}},{"label":"적의 배치를 파악한다","effect":{"knowledge":4}}]},
{"id":"nw_yamato","chapter":33,"title":"카이도의 자식 야마토","body":"야마토는 오뎅의 뜻을 잇고 싶다고 말합니다. 과거 에이스와 맺은 우정도 들려줍니다.","tags":["ace"],"ifVariants":[{"when":{"character":"ace","field":"rescuedAtMarineford","equals":true},"patch":{"body":"야마토가 에이스와 웃었던 날을 이야기합니다. 당신은 정상전쟁에서 구출한 뒤 검은수염과의 복수전에서 형을 다시 잃었다고 털어놓습니다."}}],"effect":{"bond":5}},
{"id":"nw_rooftop","chapter":33,"title":"두 사황을 마주하다","body":"조로·로·키드·킬러와 함께 카이도와 빅 맘에게 맞섭니다. 협공 속에서 두 사황을 떼어 놓으려 합니다.","tags":["kaido","bigmom"],"battle":{"foe":"카이도와 빅 맘의 협공","level":105,"win":"동맹과 협력해 두 사황을 갈라 놓을 기회를 마련합니다."}},
{"id":"nw_conqcoat","chapter":33,"title":"패왕색을 두르는 힘","body":"카이도의 공격에서 패왕색을 몸과 주먹에 두를 수 있다는 사실을 깨닫습니다.","advanced":{"conqCoat":50},"effect":{"combat":5,"health":-4}},
{"id":"nw_kaido_fall","chapter":33,"title":"옥상에서의 패배","body":"카이도와 다시 격돌하다 바다로 떨어집니다. 하트 해적단이 구조하고 모모노스케가 전장으로 데려갑니다.","tags":["kaido"],"battle":{"foe":"카이도","level":110,"forcedLoss":true,"lose":"카이도에게 패했지만 구조됩니다."},"effect":{"health":-8}},
{"id":"nw_big_mom_defeat","chapter":33,"title":"동맹의 승리","body":"로와 키드가 각성한 능력으로 빅 맘을 오니가시마에서 떨어뜨립니다. 카이도에게 다시 도전합니다.","tags":["bigmom"],"effect":{"happiness":3},"world":{"events":{"bigMomDefeated":true}}},
{"id":"nw_nika","chapter":33,"title":"해방의 북소리","body":"CP0의 개입으로 카이도의 일격을 맞습니다. 심장이 다시 뛰며 고무고무 열매의 진짜 이름, 사람사람 열매 환수종 모델 니카의 힘이 깨어납니다.","ability":"기어 5","awaken":true,"effect":{"fruitMastery":5,"health":12,"combat":6},"world":{"events":{"nikaAwakened":true}}},
{"id":"nw_kaido_final","chapter":33,"title":"카이도와 최종 결전","body":"모모노스케가 오니가시마를 옮기는 사이 기어 5와 패기를 모아 마지막 주먹을 내지릅니다.","tags":["kaido","luffy"],"battle":{"foe":"카이도","level":110,"win":"카이도를 쓰러뜨려 와노쿠니의 지배를 끝냈습니다."}},
{"id":"nw_wano_free","chapter":33,"title":"와노쿠니의 새벽","body":"모모노스케가 쇼군이 되고 나라에 웃음이 돌아옵니다. 야마토는 와노쿠니에 남기로 합니다.","effect":{"health":18,"happiness":10},"world":{"alliances":{"heart_pirates":"ended","ninja_pirate_mink_samurai":"completed","kozuki":"friendly","minks":"friendly"},"companions":{"kinemon":{"present":false},"momonosuke":{"present":false},"carrot":{"present":false}},"events":{"wanoLiberated":true}}},
{"id":"nw_yonko","chapter":33,"title":"세계의 소식 — 새로운 사황","body":"신문은 카이도와 빅 맘의 패배, 새로운 사황 루피와 버기의 등극을 전합니다. 당신의 현상금은 30억 베리입니다.","news":"wano","bounty":3000000000,"emperor":true,"effect":{"happiness":6},"world":{"events":{"luffyEmperor":true,"kaidoDefeated":true}}},
{"id":"nw_egghead_arrive","chapter":34,"title":"미래섬의 입구","body":"따뜻한 소용돌이에서 보니를 구하고 기계 상어를 피해 미래섬에 도착합니다.","choices":[{"label":"보니와 함께 섬을 조사한다","effect":{"knowledge":4}},{"label":"동료의 안전을 확인한다","effect":{"bond":3}}]},
{"id":"nw_bonney","chapter":34,"title":"쥬얼리 보니","body":"보니는 아버지 쿠마를 원래대로 돌릴 방법을 찾습니다. 함께 연구소 안쪽으로 향합니다.","effect":{"bond":3},"world":{"companions":{"bonney":{"kind":"temporary","present":true}}}},
{"id":"nw_vegapunk","chapter":34,"title":"천재 과학자 베가펑크","body":"베가펑크와 분신들을 만납니다. 세계정부가 숨겨 온 고대 문명과 연구소의 사정에 대해 듣습니다.","effect":{"knowledge":6}},
{"id":"nw_egg_lucci","chapter":34,"title":"CP0의 침입","body":"루치가 베가펑크를 제거하러 나타납니다. 기어 5로 연구소를 지킵니다.","tags":["lucci"],"battle":{"foe":"롭 루치","level":91,"win":"루치의 추격을 막았습니다."}},
{"id":"nw_seraphim","chapter":34,"title":"폭주하는 세라핌","body":"세라핌이 연구소 사람들을 공격합니다. 루치 일행과 잠시 협력해 배신자 요크의 계략을 밝힙니다.","battle":{"foe":"세라핌 S-베어","level":95,"win":"세라핌을 제압할 시간을 벌었습니다."},"world":{"events":{"yorkBetrayalRevealed":true}}},
{"id":"nw_egg_siege","chapter":34,"title":"해군의 포위","body":"해군 함대가 에그헤드를 둘러쌉니다. 써니호와 베가펑크의 탈출을 준비합니다.","choices":[{"label":"써니호의 퇴로를 확보한다","effect":{"knowledge":4,"bond":2}},{"label":"연구소의 동료를 지킨다","effect":{"combat":3,"health":-3}}]},
{"id":"nw_kizaru","chapter":34,"title":"빛의 대장 키자루","body":"키자루가 베가펑크를 노립니다. 기어 5로 맞서며 동료들이 도망갈 시간을 벌어 줍니다.","tags":["kizaru"],"battle":{"foe":"키자루","level":102,"win":"키자루의 공격을 막아 퇴로를 확보했습니다."}},
{"id":"nw_saturn","chapter":34,"title":"오로성의 등장","body":"새턴 성이 섬에 직접 나타나 보니를 위협합니다. 재생하는 괴물에게 맞섭니다.","effect":{"health":-6}},
{"id":"nw_kuma_past","chapter":34,"title":"쿠마와 보니의 기억","body":"보니가 읽은 쿠마의 기억을 통해 부녀의 사연이 드러납니다. 쿠마가 나타나 딸을 지킵니다.","tags":["kuma"],"effect":{"bond":5,"happiness":-3}},
{"id":"nw_egg_giants","chapter":34,"title":"거인 해적단의 지원","body":"도리와 브로기가 해군의 포위망을 뚫고 나타납니다. 거인들과 함께 보니와 동료들을 탈출시킵니다.","effect":{"bond":5},"world":{"alliances":{"giant_pirates":"friendly"}}},
{"id":"nw_gorosei","chapter":34,"title":"다섯 괴물의 추격","body":"다른 오로성도 나타납니다. 상대를 완전히 쓰러뜨리는 대신 탈출할 길을 엽니다.","battle":{"foe":"오로성의 추격","level":108,"win":"거인들과 협력해 추격을 막았습니다."},"effect":{"health":-5}},
{"id":"nw_broadcast","chapter":34,"title":"베가펑크의 전 세계 방송","body":"베가펑크의 죽음으로 방송이 시작됩니다. 공백의 100년과 해수면 상승의 비밀이 전 세계에 전해집니다.","effect":{"knowledge":6},"world":{"characters":{"vegapunk_stella":{"alive":false,"deathEvent":"egghead"}},"events":{"vegapunkBroadcast":true}}},
{"id":"nw_emeth","chapter":34,"title":"철의 거인 에메트","body":"에메트가 오래전 간직했던 패왕색 패기를 풀어놓습니다. 오로성의 추격이 꺾이고 거인들의 배와 써니호가 떠납니다.","effect":{"health":6,"bond":3}},
{"id":"nw_egg_escape","chapter":34,"title":"세계의 소식 — 에그헤드 사건","body":"버스터 콜과 오로성의 포위를 뚫고 탈출합니다. 베가펑크의 방송과 일당의 탈출 소식이 세계로 퍼집니다.","news":"egghead","effect":{"health":8},"world":{"events":{"eggheadEscaped":true},"companions":{"bonney":{"present":true}}}},
{"id":"nw_vivi_signal","chapter":34,"title":"IF — 비비를 향한 표식","body":"신문에 실린 당신의 팔에서 X 표식을 발견합니다. 알라바스타에서 마지막 항해를 함께한 비비가 보낸 신호일지도 모릅니다. 동료들은 그녀가 무사하기를 바랍니다.","requiresWorld":{"character":"vivi","field":"everJoined","equals":true},"tags":["vivi"],"choices":[{"label":"비비와의 항해를 기억한다","effect":{"bond":5}},{"label":"다음 만남을 약속한다","effect":{"happiness":4}}],"world":{"events":{"viviSignalSeen":true}}},
{"id":"nw_elbaf_depart","chapter":34,"title":"엘바프를 향해","body":"거인 해적단과 함께 엘바프로 향합니다. 베가펑크를 잃은 슬픔과 새 모험에 대한 기대가 교차합니다.","effect":{"happiness":4},"world":{"events":{"elbafDeparture":true}}}
);
// 정사 노드의 배열 순서와 기존 저장 인덱스는 변경하지 않는다.
const viviSail=[
n("if_vivi_board",13,"IF — 비비의 마지막 항해","비비는 이가람과 연락할 수 있는 다음 보급항까지 함께 가기로 한다. 다시 메리호에 오른 비비를 보고 나미가 반갑게 손을 흔든다.",{tags:["vivi"],choices:[{label:"비비와 함께 마지막 항해를 즐긴다",effect:{happiness:3,bond:2}},{label:"비비에게 앞으로의 알라바스타 이야기를 듣는다",effect:{knowledge:4}}]}),
n("if_vivi_pursuit",13,"IF — 바로크 워크스의 잔당","왕국의 공주가 배에 있다는 사실을 눈치챈 바로크 워크스의 잔당이 추격해 온다. 비비도 공작 슬래셔를 꺼내 동료들과 함께 맞선다.",{tags:["vivi","battle"],battle:fight("바로크 워크스 잔당",62,"동료들과 추격선을 물리치고 비비를 지켰다.")}),
n("if_vivi_return",13,"IF — 다시 만날 바다","알라바스타 연안의 작은 보급항에 이가람이 보낸 배가 도착했다. 비비는 왕국 재건을 위해 돌아가기로 한다. 일당은 팔의 표식을 보여 주며 다음 만남을 약속한다.",{tags:["vivi"],away:["비비"],effect:{bond:4,happiness:-2}})
];
// IF 분기 노드: 정사 배열의 인덱스를 변경하지 않는다.
const aceEscape=n("if_ace_escape",24,"IF — 살아서 돌아온 형","아카이누의 추격을 벗어났다. 에이스는 당신과 함께 전장을 빠져나와 흰수염 해적단의 피난선에 오른다. 헤어지기 전 꼭 다시 만나자고 약속한다.",{tags:["ace"],effect:{happiness:12,health:-5}});
const aceWarEnd={...story.find(n=>n.id==="gl_war_end"),body:"징베와 로의 도움으로 전장을 벗어났다. 흰수염은 쓰러졌지만 에이스는 살아남았다. 샹크스가 전쟁을 끝내고 당신은 치료를 위해 아마존 릴리로 향한다."};
const aceAfter=[
n("if_ace_revenge",25,"IF — 검은수염을 쫓는 에이스","치료를 받던 중 소식이 전해졌다. 에이스는 흰수염의 죽음과 동료들을 배신한 검은수염에게 복수하기 위해 다시 바다로 나섰다. 당신의 만류를 전할 방법은 없었다.",{tags:["ace"],effect:{happiness:-4}}),
n("if_ace_blackbeard_death",25,"IF — 돌아오지 못한 형","검은수염 해적단과 맞붙은 에이스가 끝내 목숨을 잃었다는 소식이 전해진다. 정상전쟁에서 구했던 형을 다시 잃고 말았다. 징베가 곁에서 당신을 지켜 준다.",{tags:["ace"],effect:{happiness:-26}})
];
const general=[
{id:"long",title:"긴 항해",body:"물과 식량을 아끼며 항해하다가 마침내 육지가 보였다.",options:[{label:"항해를 돕는다",effect:{knowledge:2,health:-1}},{label:"갑판에서 휴식한다",effect:{health:4}}]},
{id:"feast",title:"선상 연회",body:"큰일을 무사히 넘긴 밤, 동료들과 갑판에서 연회를 열었다.",crew:1,options:[{label:"모두와 연회를 즐긴다",effect:{happiness:4,bond:3}},{label:"식량을 남겨 두고 일찍 쉰다",effect:{health:5}}]},
{id:"storm",title:"폭풍 속의 항해",body:"갑작스러운 폭풍으로 돛이 흔들린다. 배가 안전하도록 도와야 한다.",crew:1,options:[{label:"밧줄을 붙들고 돕는다",effect:{knowledge:3,health:-3,bond:2}},{label:"항해사의 지시에 따른다",effect:{knowledge:1,health:-1,bond:1}}]},
{id:"training",title:"무투 수련",body:"갑판에서 주먹을 휘두르며 체력을 단련할 기회다.",options:[{label:"무투술을 단련한다",effect:{combat:3,health:-3}},{label:"가볍게 몸을 푼다",effect:{combat:1,health:2}}]},
{id:"fruit",title:"열매 능력 수련",body:"고무고무 열매의 힘을 더 정확하게 사용하는 연습을 한다.",options:[{label:"늘어나는 팔의 조준을 연습한다",effect:{fruitMastery:2,combat:1}},{label:"고무 몸의 움직임을 익힌다",effect:{fruitMastery:1,health:2}}]},
{id:"treasure",title:"떠다니는 보물",body:"나무 상자가 파도를 타고 떠내려왔다. 배에서 밧줄을 던질 수 있다.",options:[{label:"고무 팔로 건져 올린다",effect:{money:18000,fruitMastery:1}},{label:"무리하지 않고 지나간다",effect:{health:2}}]},
{id:"fishing",title:"낚시할 시간",body:"갑판에 낚싯대를 드리운다. 배 아래 물고기 떼가 지나간다.",options:[{label:"물고기를 낚아 나누어 먹는다",effect:{health:6,happiness:2}},{label:"동료와 이야기를 나눈다",crew:1,effect:{bond:3,happiness:2}}]},
{id:"zoro",title:"조로와 갑판 수련",body:"조로가 갑판에서 묵묵히 검술을 단련하고 있다.",requires:"조로",options:[{label:"함께 체력 훈련을 한다",effect:{combat:3,bond:2,health:-2}},{label:"각자의 꿈을 이야기한다",effect:{bond:4,happiness:1}}]},
{id:"nami",title:"나미의 항해 수업",body:"나미가 해도와 바람을 읽는 법을 설명해 준다.",requires:"나미",options:[{label:"끝까지 들어 본다",effect:{knowledge:4,bond:2}},{label:"갑판에서 쉬며 기다린다",effect:{health:4}}]},
{id:"usopp",title:"우솝의 이야기",body:"우솝이 자신이 겪었다는 엄청난 모험담을 늘어놓는다.",requires:"우솝",options:[{label:"신나게 맞장구친다",effect:{happiness:4,bond:2}},{label:"다음 모험을 이야기한다",effect:{bond:3}}]},
{id:"sanji",title:"상디의 식사",body:"상디가 남은 재료로 따뜻한 식사를 차렸다.",requires:"상디",options:[{label:"맛있게 먹는다",effect:{health:8,happiness:2}},{label:"동료들의 몫을 먼저 챙긴다",effect:{health:4,bond:3}}]},
{id:"sea",title:"해왕류 출현",body:"먼 바다에서 해왕류가 모습을 드러냈다. 배 위에서 대응해야 한다.",options:[{label:"고무 주먹으로 접근을 막는다",effect:{combat:2,health:-5}},{label:"안전하게 거리를 벌린다",effect:{knowledge:2,health:-1}}]}
];
// Reuse fixed story slots: no existing ID/index is moved.
const patch=(id,changes)=>Object.assign(story.find(n=>n.id===id),changes);
const addOption=(id,option)=>story.find(n=>n.id===id).choices.push(option);
const o=(label,effect,more={})=>({label,effect,...more});
patch("gl_giants",{body:"공룡이 돌아다니는 섬에서 백 년 동안 결투를 이어 온 도리와 브로기를 만난다. 거인들은 거대한 힘을 허투루 쓰지 않는 법을 보여 준다.",choices:[o("거인의 자세를 따라 주먹을 단련한다",{martial:5,combat:2,health:-4}),o("결투를 지켜보며 이야기를 듣는다",{knowledge:3,bond:2})]});
addOption("gl_desert",o("모래 언덕을 넘으며 지구력을 단련한다",{combat:3,martial:2,health:-5}));
patch("gl_upperyard",{body:"어퍼 야드에 들어서자 신관들이 움직이기 전의 공격까지 읽는 듯하다. 맨트라의 정체는 아직 모르지만 그들의 호흡과 움직임을 관찰할 수 있다.",choices:[o("공격의 징후를 읽는 연습을 한다",{martial:4,knowledge:3,health:-2}),o("동료와 함께 안전한 길을 찾는다",{bond:3,health:2})]});
patch("gl_arena",{body:"쿠자의 투기장에서 핸콕의 자매와 맞선다. 패기를 두른 공격이 고무 몸에도 통한다. 은인들을 지키려 패왕색이 무의식적으로 터져 나온다.",choices:[o("쿠자 전사의 공격을 피하며 대련한다",{martial:5,health:-5}),o("상대의 움직임을 관찰하며 버틴다",{knowledge:3,martial:2,health:-2})]});
patch("nw_zou_raizo",{body:"이누아라시와 네코마무시는 라이조가 무사하다고 밝힌다. 밍크족과 사무라이의 약속을 확인한 뒤, 회복한 전사들이 빠른 보법을 보여 준다.",choices:[o("밍크족 전사와 짧게 대련한다",{martial:5,obs:3,health:-5}),o("그들의 보법을 관찰한다",{obs:2,knowledge:3})]});
patch("nw_udon",{choices:[o("해루석 수갑을 찬 채 돌을 나르며 단련한다",{combat:4,martial:4,health:-6}),o("효고로를 도우며 몸의 움직임을 다듬는다",{martial:2,bond:4,health:-2})]});
patch("gl_water_weakness",{effect:{knowledge:2,fruitMastery:1}});
patch("gl_training_start",{title:"2년 수련 1/4 — 패기의 기초",body:"레일리가 루스카이나에서 무장색·견문색·패왕색의 원리를 가르친다. 세 가지 모두 배우되 특히 집중할 분야를 정한다.",haki:["무장색","견문색","패왕색"],hakiLevel:24,choices:[o("무장색에 집중한다",{health:-3},{hakiFocus:"무장색",postTraining:{arm:5,martial:2}}),o("견문색에 집중한다",{health:-3},{hakiFocus:"견문색",postTraining:{obs:5,martial:2}}),o("패왕색을 통제하는 데 집중한다",{health:-3},{hakiFocus:"패왕색",postTraining:{king:5,combat:2}})]});
patch("gl_training_focus",{title:"2년 수련 2/4 — 거대 맹수와 실전",body:"거대한 맹수들과 맞서며 지금까지 배운 패기를 실전에 적용한다. 상처를 입지 않고 버티는 법도 중요하다.",haki:["무장색","견문색","패왕색"],hakiLevel:24,choices:[o("힘과 무투술로 맹수와 맞선다",{health:-6},{postTraining:{combat:4,martial:5,arm:2}}),o("기척과 속도를 읽으며 피한다",{health:-4},{postTraining:{obs:5,martial:3}}),o("고무 몸의 반동과 공격 거리를 연구한다",{health:-5},{postTraining:{fruitMastery:4,combat:2}})]});
const trainingCombo=n("training_combo",26,"2년 수련 3/4 — 열매와 패기의 조합","고무의 탄성과 패기를 함께 쓰는 기술을 개발한다. 완성된 기술은 훗날의 결전에서 드러날 것이다.",{haki:["무장색","견문색","패왕색"],hakiLevel:24,choices:[o("고무의 탄성과 무장색을 조합한다",{fruitMastery:3,health:-4},{postTraining:{arm:4}}),o("빠른 연타와 견문색을 조합한다",{fruitMastery:2,martial:2,health:-4},{postTraining:{obs:4}}),o("반동을 제어하며 안정적인 기술을 만든다",{fruitMastery:2,martial:4,health:-2})]});
patch("gl_timeskip",{title:"2년 수련 4/4 — 혼자서 완성하는 수련",body:"레일리가 섬을 떠난 뒤 남은 반년을 홀로 보낸다. 약속의 날이 다가오고, 스스로 정한 목표에 마지막 힘을 쏟는다.",effect:{health:45,combat:4,fruitMastery:2},choices:[o("체력과 무술의 한계를 넘는다",{health:-5},{postTraining:{combat:4,martial:5}}),o("열매의 응용을 완성한다",{health:-4},{postTraining:{fruitMastery:4,martial:2}}),o("세 가지 패기를 고르게 단련한다",{health:-4},{postTraining:{hakiAll:4}})]});
// Keep milestone effects and choices distinct. Automatic story bonuses are smaller
// than deliberate training so every build has room to grow.
for(const node of story)if(node.effect&&node.id!=="gl_timeskip"){
  if(node.effect.combat>0)node.effect.combat=1;
  if(node.effect.fruitMastery>0)node.effect.fruitMastery=Math.max(1,Math.floor(node.effect.fruitMastery/2));
}
// Routine story decisions grant only a small combat bonus; regional and
// focused training decisions retain their authored rewards.
const growthRegions=new Set(["gl_giants","gl_desert","gl_upperyard","gl_arena","nw_zou_raizo","nw_udon","gl_training_start","gl_training_focus","gl_timeskip"]);
for(const node of story)if(!growthRegions.has(node.id))for(const choice of node.choices||[]){
  if(choice.effect?.combat>0)choice.effect.combat=Math.min(2,choice.effect.combat);
}
// General slots retain their original IDs for old pending/seen saves.
general.push({id:"free_time",title:"항해 중 자유시간",body:"다음 목적지까지 한동안 여유가 생겼다. 갑판에서 무엇을 할까?",options:[]});
// Small decisions during existing scenes; all canon milestones/indices remain intact.
const smallDecisions={
  departure:[o("밀짚모자를 눌러 쓰고 출항한다",{happiness:2}),o("마지막으로 마을을 돌아본다",{happiness:1,knowledge:1})],
  coby:[o("코비의 꿈을 응원한다",{bond:1,happiness:2}),o("해군에 들어갈 방법을 함께 생각한다",{knowledge:2})],
  zoro_meet:[o("조로에게 꿈을 묻는다",{happiness:2}),o("주변 경비를 살핀다",{knowledge:2})],
  nami_meet:[o("나미에게 함께 가자고 한다",{happiness:2}),o("훔친 보물에 대해 묻는다",{knowledge:2})],
  protect_slope:[o("우솝과 힘을 합쳐 언덕을 지킨다",{bond:2}),o("적이 올 길을 살핀다",{knowledge:2})],
  baratie:[o("음식을 맛있게 먹는다",{health:3}),o("상디의 요리에 감탄한다",{happiness:2})],
  mihawk:[o("조로의 맹세를 믿고 응원한다",{bond:2}),o("미호크의 검술을 눈에 새긴다",{knowledge:2})],
  loguetown:[o("항해에 필요한 물건을 살핀다",{knowledge:2}),o("처형대가 있는 광장을 구경한다",{happiness:2})],
  gl_laboon:[o("라분의 이야기를 끝까지 듣는다",{knowledge:2}),o("라분을 안심시키려 말을 건다",{happiness:2})],
  gl_logpose:[o("로그 포스 사용법을 익힌다",{knowledge:2}),o("나미에게 항해를 맡긴다",{bond:2})],
  gl_welcome:[o("연회를 즐긴다",{happiness:2}),o("낯선 주민들의 움직임을 살핀다",{knowledge:2})],
  gl_winter:[o("따뜻한 곳을 찾아본다",{health:3}),o("의사가 있는 곳을 묻는다",{knowledge:2})],
  gl_cricket:[o("크리켓의 꿈을 응원한다",{happiness:2}),o("하늘섬에 가는 방법을 자세히 듣는다",{knowledge:2})],
  gl_merry_damage:[o("메리호를 조용히 쓰다듬는다",{happiness:1}),o("조선공의 설명을 다시 듣는다",{knowledge:2})],
  gl_sea_train:[o("동료들과 서로를 격려한다",{bond:2}),o("바다열차의 움직임을 살핀다",{knowledge:2})],
  gl_merry_goodbye:[o("메리호에게 고맙다고 말한다",{happiness:2}),o("동료들의 곁을 지킨다",{bond:2})],
  gl_brook:[o("브룩의 노래를 듣는다",{happiness:2}),o("그림자에 관한 이야기를 묻는다",{knowledge:2})],
  gl_supernovas:[o("다른 신인 해적들의 소문을 듣는다",{knowledge:2}),o("동료들과 섬을 둘러본다",{bond:2})],
  gl_buggy_alliance:[o("함께 탈출할 길을 의논한다",{knowledge:2}),o("버기와 협력을 약속한다",{happiness:2})],
  gl_war:[o("에이스가 있는 처형대를 바라본다",{happiness:1}),o("흰수염 해적단의 움직임을 살핀다",{knowledge:2})],
  gl_reunion:[o("동료들의 달라진 모습을 살핀다",{bond:2}),o("재회의 기쁨을 나눈다",{happiness:3})],
  nw_fishman_arrive:[o("인어들의 왕국을 구경한다",{happiness:2}),o("케이미에게 섬의 사정을 묻는다",{knowledge:2})],
  nw_momonosuke:[o("모모노스케를 안심시킨다",{happiness:2}),o("밖으로 나갈 길을 살핀다",{knowledge:2})],
  nw_dress_teams:[o("일행의 역할을 다시 확인한다",{knowledge:2}),o("모두 무사히 만나자고 약속한다",{bond:2})],
  nw_sabo:[o("형과 다시 만난 기쁨을 나눈다",{happiness:2}),o("에이스의 뜻을 함께 기억한다",{bond:2})],
  nw_jinbe_offer:[o("징베가 돌아올 날을 기다리겠다고 한다",{bond:2}),o("언젠가 함께 항해하자며 웃는다",{happiness:2})],
  nw_pudding:[o("푸딩에게 상디의 소식을 묻는다",{knowledge:2}),o("초콜릿 마을의 과자를 구경한다",{happiness:2})],
  nw_oden:[o("오뎅의 모험 이야기에 귀를 기울인다",{knowledge:2}),o("사무라이의 약속을 기억한다",{bond:2})],
  nw_bonney:[o("보니의 사정을 차분히 듣는다",{bond:2}),o("연구소로 가는 길을 확인한다",{knowledge:2})],
  nw_vegapunk:[o("미래 기술에 대해 질문한다",{knowledge:2}),o("신기한 발명품을 구경한다",{happiness:2})]
};
for(const [id,choices] of Object.entries(smallDecisions)){
  const node=story.find(n=>n.id===id);
  if(!node||node.choices||node.rest||node.battle)throw Error("Invalid small decision: "+id);
  node.choices=choices;
}
const legacy={chapters:chapters.slice(),story:story.slice(),general,viviSail,aceEscape,aceWarEnd,aceAfter,trainingCombo};
const extra=typeof module!=="undefined"&&module.exports?require("./story-final-data.js"):globalThis.StoryFinalData;
if(!extra)throw Error("스토리 최종장 데이터 누락");
chapters.push(...extra.chapters);story.push(...extra.elbaf,...extra.finale);
return {chapters,story,general,viviSail,aceEscape,aceWarEnd,aceAfter,trainingCombo,legacy,extra,finalSaga:true};
})();

// Story-only enemy scaling. Both the forecast and the native battle use this configuration.
function storyBattleRules(b,P,nodeId){
  const rules={base:(P?.age>=19?.48:.59)-b.level/130,minChance:.18,storyChanceBonus:P?.story&&b.foe==="에넬"&&P.fruit==="고무고무 열매"?.25:0};
  if(P?.story&&Number.isFinite(b.target)){
    // New chapter encounters alone use adjustable difficulty; retain the shared power curve.
    rules.minChance=Math.max(.05,Math.min(.18,b.target-.12));
    if(Number.isFinite(b.maxChance))rules.maxChance=Math.max(.03,Math.min(1,b.maxChance));
    rules.storyNonlethal=!!b.nonlethal;
    rules.storyPowerAdjustment=Number(b.powerAdjustment)||0;
    if(b.darkness){const h=Object.values(P.hakiLv||{}).map(Number),avg=h.length?h.reduce((a,v)=>a+v,0)/h.length:0;
      rules.storyFruitFactor=.5;rules.storyPowerAdjustment+=(P.kid?.skills?.무투술||0)*.12+avg*.10;}
  }
  // Only battles that explicitly depict allies fighting together receive crew support.
  const teamwork={morgan:["zoro"],gl_oars:[],gl_px:[],nw_rooftop:["zoro"],if_vivi_pursuit:[],eb_lion:["zoro","sanji"],eb_coop:["loki"],fw_knights:[],fw_imu:[],early_ace_first_bounty:["ace"],early_ace_banaro:["ace"],early_ace_pw_payback:[],early_ace_pw_rematch:[],early_ace_pw_king:[],early_ace_pw_kaido:[]};
  // 엘바프 우솝 하선 IF: 역할을 재분배한 일당의 협공 보너스. 기존 시롭 IF와 분리한다.
  if(P?.story?.worldState?.events?.usoppElbafAbandoned&&/^(eb_|ff_|fw_)/.test(nodeId||""))rules.storyPowerAdjustment=(rules.storyPowerAdjustment||0)+15;
  if(P?.story&&Object.prototype.hasOwnProperty.call(teamwork,nodeId)){
    const names=teamwork[nodeId];
    rules.storyPowerAdjustment=(rules.storyPowerAdjustment||0)+110*StoryCompanionGrowth.groupBonus(P,{story:true,names:names.length?names:undefined});
  }
  return rules;
}
function createAdapter(E,A){
  const crewMeta={"조로":{job:"검사",age:19,power:36},"나미":{job:"항해사",age:18,power:10,gender:"여성"},"우솝":{job:"저격수",age:17,power:12},"상디":{job:"요리사",age:19,power:36},"쵸파":{job:"의사",age:15,power:24},"로빈":{job:"고고학자",age:28,power:40,gender:"여성"},"프랑키":{job:"조선공",age:34,power:47},"브룩":{job:"음악가",age:88,power:45},"비비":{job:"공주",age:16,power:14,gender:"여성"},"징베":{job:"조타수",age:46,power:80,race:"어인"},"로키":{job:"거인 전사",age:63,power:100,race:"거인족",canonId:"loki"},"보니":{job:"해적",age:12,power:55,gender:"여성",canonId:"bonney"},"우타":{job:"가희",age:21,power:45,gender:"여성",canonId:"uta"}};
  const locations=["후샤 마을","쉘즈 타운","오렌지 마을","시롭 마을","발라티에","코코야시 마을","로그타운","리버스 마운틴","위스키 피크","리틀 가든","드럼섬","나노하나","유바","알바나","모크 타운","엔젤 아일랜드","롱 링 롱 랜드","워터 세븐","에니에스 로비","워터 세븐","스릴러 바크","샤본디 제도","아마존 릴리","임펠다운","마린포드","아마존 릴리","루스카이나","샤본디 제도","어인섬","펑크 해저드","드레스로자 왕도","조우","홀케이크 아일랜드","쿠리","에그헤드"];
  if(E.extra)locations.push(...E.extra.locations);
  function state(P){return P.story;}
  const growthNotice=(n,line)=>A.companionGrowthNotice?A.companionGrowthNotice(n,line):A.log(n.name+" · "+line);

  // A side cursor preserves all original story indices and version-2 saves.
  const childhoodChoice=(label,effect={},bond)=>({label,effect,bond});
  const trainingChoices=(ace=true)=>[
    childhoodChoice(ace?"에이스와 대련한다":"기본 동작을 반복한다",{martial:2,health:-2},ace?["ace",1]:null),
    childhoodChoice("고무고무 열매의 능력을 연습한다",{fruitMastery:1,health:-1}),
    childhoodChoice("산속의 맹수와 싸운다",{combat:2,health:-3}),
    childhoodChoice(ace?"에이스와 함께 시간을 보낸다":"마을에서 쉬며 출항을 생각한다",{happiness:3,health:3},ace?["ace",4]:null)
  ];
  const child=(id,age,place,title,body,extra={})=>({id:"child_"+id,chapter:0,childAge:age,childPlace:place,title,body,...extra});
  const F="후샤 마을",M="콜보산",G="그레이 터미널";
  const utaChild=child("uta",7,F,"샹크스의 딸 우타","붉은 머리 해적단의 음악가 우타가 노래를 들려준다. 당신과 달리기로 내기를 하며 각자의 꿈을 나눈다. 우타는 언젠가 모두를 행복하게 하는 노래를 부르겠다고 말한다.",{tags:["child Uta","Uta","Film Red"],sdId:"uta_child",choices:[{label:"언젠가 다시 만나 서로의 꿈을 들려주자",utaMemory:true,effect:{happiness:3}},{label:"다음 내기에서는 반드시 이기겠다고 한다",effect:{happiness:1}}]});
  const prologue=[
    child("shanks",7,F,"빨간 머리 해적단","후샤 마을의 술집에 샹크스와 동료들이 찾아왔다. 바다 이야기를 듣자 마음이 들떴다.",{tags:["shanks"],meet:["shanks"],choices:[childhoodChoice("모험 이야기를 더 들려달라고 한다",{happiness:2},["shanks",2]),childhoodChoice("해적단의 깃발을 바라본다",{knowledge:1})]}),
    child("request",7,F,"나도 해적이 될 거야","샹크스에게 배에 태워 달라고 부탁하지만 아직 너무 어리다는 답이 돌아왔다. 언젠가 바다로 나가겠다고 다짐한다.",{tags:["shanks"],effect:{happiness:1}}),
    child("fruit",7,F,"고무고무 열매","술집에 놓인 샹크스의 상자에서 기묘한 무늬의 열매를 발견했다. 맛이 궁금하지만 샹크스의 물건이다. 어떻게 할까?",{fruit:true,fruitAvatar:"고무고무 열매",tags:["shanks"],choices:[{label:"고무고무 열매를 먹는다",desc:"원작대로 고무 능력을 얻는다.",effect:{happiness:-2}},{label:"[IF] 열매를 먹지 않는다",desc:"다른 악마의 열매를 만나는 IF 루트.",refuseGomu:true}]}),
    child("higuma",7,F,"산적 히그마","산적 히그마가 샹크스를 모욕한다. 샹크스는 싸우지 않고 웃어넘겼지만 당신은 화가 난다.",{tags:["shanks"],choices:[childhoodChoice("샹크스가 왜 참았는지 묻는다",{knowledge:1},["shanks",2]),childhoodChoice("분한 마음을 드러낸다",{happiness:-2})]}),
    child("sea",7,F,"바다에 빠진 소년","히그마에게 붙잡혀 바다로 끌려간다. 바다의 주인이 나타나고 열매를 먹은 당신은 헤엄치지 못한 채 가라앉는다.",{tags:["seaking"],effect:{health:-8}}),
    child("rescue",7,F,"샹크스가 지켜 준 목숨","샹크스가 바다의 주인으로부터 당신을 구했다. 안도하며 울음을 터뜨리는데 그의 왼팔이 사라져 있었다.",{tags:["Shanks Arm","shanks"],effect:{happiness:-5,health:8},bond:["shanks",6]}),
    child("hat",7,F,"밀짚모자의 약속","후샤 마을을 떠나는 샹크스에게 언젠가 훌륭한 해적이 되어 만나겠다고 약속한다. 샹크스는 자신의 밀짚모자를 당신에게 맡겼다.",{tags:["straw hat","shanks"],hat:true,bond:["shanks",5]}),
    child("dadan",7,M,"가프와 다단의 산적 집","가프는 당신을 콜보산의 다단에게 맡긴다. 해군이 되라는 할아버지의 말에도 해적의 꿈은 바뀌지 않는다.",{tags:["garp"],meet:["garp","dadan"],choices:[childhoodChoice("다단에게 인사한다",{happiness:1},["dadan",3]),childhoodChoice("가프에게 해적이 되겠다고 선언한다",{happiness:1},["garp",2])]}),
    child("ace",7,M,"까칠한 소년 에이스","다단의 집에는 에이스라는 소년이 있었다. 처음에는 말을 걸어도 쌀쌀맞지만 포기하지 않고 그의 뒤를 쫓는다.",{meet:["ace"],sdId:"ace",effect:{health:-2}}),
    child("sabo",7,G,"숨겨 둔 보물","에이스와 사보가 그레이 터미널에 모은 보물을 발견한다. 두 사람은 바다에 나갈 꿈을 숨기고 있다.",{meet:["sabo"],sdId:"sabo",choices:[childhoodChoice("나도 함께 해적이 되겠다고 한다",{happiness:2},["ace",3]),childhoodChoice("사보의 꿈을 듣는다",{knowledge:1},["sabo",4])]}),
    child("porchemy",7,G,"폴셰미의 추궁","폴셰미에게 붙잡혀 보물의 위치를 추궁당한다. 아무것도 말하지 않고 버티자 에이스와 사보가 찾아와 구해 준다.",{sdId:"ace",effect:{health:-9},bond:["ace",5]}),
    child("brothers",7,M,"세 형제의 맹세","세 사람이 잔을 나누고 의형제가 된다. 누구보다 자유롭게 살겠다는 꿈을 서로에게 약속한다.",{sdId:"sabo",effect:{happiness:5,bond:3},brothers:true}),
    child("fire",7,G,"그레이 터미널의 불길","왕국이 쓰레기장을 불태우려 한다. 에이스와 함께 불길에 갇히지만 다단 일행의 도움으로 살아남는다.",{tags:["ace"],effect:{health:-7},bond:["dadan",5]}),
    child("sabo_depart",7,M,"사보의 출항과 비보","사보가 먼저 바다로 나갔다는 소식 뒤에 그의 배가 천룡인의 공격을 받았다는 비보가 전해진다. 에이스와 당신은 형제의 꿈을 잊지 않기로 한다.",{sdId:"sabo",saboMissing:true,effect:{happiness:-8,health:6}}),
    child("training_8",8,M,"형과의 첫 수련","에이스는 어설픈 고무 주먹을 보고 다시 자세를 잡으라고 한다. 오늘은 무엇을 연습할까?",{sdId:"ace",effect:{combat:2,health:4},choices:trainingChoices()}),
    child("rubber_10",10,M,"늘어나는 팔, 빗나가는 주먹","고무 팔을 원하는 곳에 정확히 보내는 데는 시간이 필요했다. 에이스와 연습하며 나만의 싸우는 법을 찾아간다.",{sdId:"ace",effect:{combat:2,fruitMastery:2},choices:trainingChoices()}),
    child("beast_11",11,M,"콜보산의 맹수","수련 도중 맹수가 앞을 가로막는다. 에이스가 지켜보는 가운데 배운 동작으로 맞서 본다.",{battle:{foe:"콜보산의 맹수",level:12,target:.78,nonlethal:true,win:"맹수를 쫓아내고 에이스와 무사히 돌아왔다."},effect:{combat:1}}),
    child("memory_13",13,M,"바다를 바라보는 형제","에이스와 바다가 보이는 언덕에 앉는다. 사보의 꿈을 기억하며 각자의 출항을 기다린다.",{sdId:"ace",effect:{combat:2,health:8},choices:trainingChoices()}),
    child("ace_depart",14,F,"에이스의 출항","17살이 된 에이스가 작은 배를 준비했다. 3년 뒤 출항하기로 했지만 형과 함께 바다로 나가고 싶은 마음이 든다.",{sdId:"ace",aceDepart:true,effect:{happiness:2,combat:1},bond:["ace",4],choices:[{label:"에이스를 배웅한다",desc:"3년 뒤 원작대로 혼자 출항한다."},{label:"[IF] 나도 형과 함께 갈래!",desc:"스페이드 해적단의 모험을 시작한다.",earlyAce:true}]}),
    child("solo_15",15,M,"홀로 이어 가는 수련","에이스가 떠난 뒤에도 콜보산에서 매일 몸을 단련한다. 이제 누구의 도움 없이도 스스로 일어나야 한다.",{effect:{combat:2,health:4},choices:trainingChoices(false)}),
    child("move_16",16,M,"나만의 고무 기술","길게 뻗는 팔과 반동을 이용해 고무고무 피스톨을 비롯한 공격을 다듬는다.",{effect:{combat:2,fruitMastery:2},choices:trainingChoices(false)}),
    child("ready_17",17,F,"출항 준비","17살이 되었다. 다단과 가프, 에이스와 사보, 샹크스와 나눈 약속을 가슴에 품고 작은 배를 준비한다. 이제 해적왕을 향한 항해가 시작된다.",{effect:{health:12,happiness:4},choices:[childhoodChoice("고향 사람들에게 인사한다",{happiness:2},["dadan",2]),childhoodChoice("밀짚모자를 고쳐 쓴다",{happiness:2})]})
  ];
  const prologueMenu=child("start",7,F,"모험의 시작","몽키 D. 루피의 이야기를 어디서 시작할까?",{choices:[{label:"모든 이야기의 시작",desc:"7살부터 유년기 프롤로그를 플레이한다."},{label:"위대한 모험의 시작",desc:"유년기를 건너뛰고 17살부터 출항한다."}]});
  const relatives={
    shanks:{name:"샹크스",role:"스승",job:"해적",aff:"해적",age:27,rel:65,power:90,home:F},
    garp:{name:"몽키 D. 가프",role:"조부모",title:"할아버지",job:"해군",aff:"해군",age:66,rel:65,power:95,home:F},
    dadan:{name:"컬리 다단",role:"보호자",job:"산적",gender:"여성",age:43,rel:55,power:35,home:M},
    ace:{name:"포트거스 D. 에이스",role:"형제",title:"의형",job:"아이",age:10,rel:50,power:20,home:M},
    sabo:{name:"사보",role:"형제",title:"의형",job:"아이",age:10,rel:55,power:18,home:M}
  };
  function relative(P,id){
    let n=(P.npcs||[]).find(n=>n.canonId===id);
    if(n)return n;
    const m=relatives[id],data={gender:"남성",...m,age:m.age+Math.max(0,P.age-7)};
    n=A.relative?.(P,id,data);
    if(!n){n={...data,id:"story-relative-"+id,alive:true,scale:1};(P.npcs||=[]).push(n);}
    n.canonId=id;n.storyRelative=true;n.storyCrew=false;n.mapFollow=false;n.home=m.home;
    return n;
  }
  function childBond(P,pair){if(!pair)return;const n=relative(P,pair[0]);n.rel=Math.min(100,(n.rel||0)+pair[1]);n.lastSeen=P.age;}
  function childAge(P,age){
    const delta=Math.max(0,age-P.age);P.age=age;P.ageBand=age<13?"아동기":"청소년기";
    if(delta)for(const n of P.npcs||[])if(n.storyRelative)n.age+=delta;
  }
  // IF permits high-grade powers without starting the normal-life fruit sagas.
  // Original opponents and encounters are retained even if a power overlaps.
  const ALT_FRUITS=Object.fromEntries(StoryDevilFruits.order.map(g=>[g,StoryDevilFruits.grades[g].filter(f=>f!=="고무고무 열매"&&f!=="부활부활 열매"&&f!=="뱀뱀 열매 모델 야마타노오로치"&&f!=="시간시간 열매")]));
  const altRoute=P=>state(P)?.worldState?.events?.gomuRefused===true;
  function altFruit(P){
    const s=state(P);
    if(!s.altFruitOffer){const grade=A.pick(StoryDevilFruits.weighted);s.altFruitOffer=A.pick(ALT_FRUITS[grade]);}
    return s.altFruitOffer;
  }
  function grantChildFruit(P,fruit="고무고무 열매"){
    if(P.fruit||P.fruitCount>0)return false;
    A.fruit(P,fruit);P.fruitCount=1;return P.fruit===fruit;
  }
  const altText={
    coast:{win:"새로운 능력으로 바다의 주인을 쫓아냈다."},
    gl_enel_immune:{title:"신 에넬의 압도적인 힘",body:"번개가 하늘섬을 뒤흔든다. 당신의 열매로는 에넬의 번개를 무효화할 수 없다. 코니스가 알려 준 다이얼과 동료들이 만든 틈을 이용해 방주 맥심에 접근한다."},
    gl_golden_bell:{body:"와이퍼가 해루석으로 에넬의 움직임을 방해하고, 나미가 다이얼을 건넨다. 방주를 막고 황금종을 울리기 위해 동료들이 만든 기회에 모든 힘을 쏟는다."},
    gl_gear2:{title:"육식의 발놀림",body:"블루노가 순식간에 눈앞에서 사라지는 모습을 보고, 발을 빠르게 내딛는 육식의 원리를 파악한다. 짧은 순간에 거리를 좁히기 위해 몸을 단련한다."},
    gl_blueno:{win:"육식의 발놀림을 응용해 블루노의 빈틈을 파고들어 쓰러뜨렸다."},
    gl_gear3:{title:"육식 습득",body:"CP9와 싸우며 관찰한 움직임을 떠올린다. 몸을 강철처럼 굳히는 철괴, 공중을 박차는 월보, 손가락으로 공격하는 지건 중 하나를 집중적으로 익히기로 한다."},
    nw_boundman:{title:"열매와 무장색의 조합",body:"수련 중 익힌 능력에 무장색 패기를 결합한다. 강한 상대의 방어를 뚫기 위해 새로운 힘을 실전에 적용한다."},
    nw_doffy:{body:"시민과 동료들이 시간을 벌어 준다. 무장색 패기와 열매의 힘을 모아 도플라밍고에게 마지막 공격을 가한다."},
    nw_cracker:{body:"크래커의 비스킷 병사를 나미가 비로 무르게 만든다. 당신은 열매와 패기를 활용해 병사들의 방어를 무너뜨린다."},
    nw_snakeman:{title:"응용 기술의 완성",body:"카타쿠리의 견문색을 넘기 위해 능력의 사용 방식을 바꾼다. 공격의 타이밍을 끊임없이 변화시키며 승부에 나선다."},
    nw_kaido_final:{body:"모모노스케가 오니가시마를 옮기는 사이 열매의 힘과 패기를 모아 마지막 일격을 가한다."},
    nw_egg_lucci:{body:"루치가 베가펑크를 제거하러 나타난다. 열매의 능력과 패기로 연구소를 지킨다."},
    nw_kizaru:{body:"키자루가 베가펑크를 노린다. 열매의 능력과 패기로 맞서며 동료들이 도망갈 시간을 벌어 준다."},
    eb_imu_first:{body:"군코를 통해 드러난 이무의 힘이 일당의 앞을 가로막는다. 당신은 열매와 패기로 맞서며 동료들이 피할 시간을 벌려 한다."},
    eb_coop:{body:"로키와 나란히 서서 군코를 통해 드러난 이무의 힘에 맞선다. 로키의 용의 힘과 자신의 능력을 조합해 동료들이 물러날 틈을 만든다."}
  };
  const altWords=value=>typeof value==="string"?value.replaceAll("고무고무 열매","악마의 열매").replaceAll("고무 몸의 반동","능력의 특성").replaceAll("고무의 탄성","열매의 능력").replaceAll("고무 몸","능력자의 몸").replaceAll("고무 팔","열매 능력").replaceAll("고무 주먹","능력을 활용한 공격").replaceAll("늘어나는 팔의 조준","능력의 정확한 사용"):value;
  const altOption=o=>({...o,label:altWords(o.label),desc:altWords(o.desc)});
  const swordRoute=P=>!!P.flags?.storySwordIF;
  const swordOffer={id:"if_sword_path",chapter:1,title:"검사의 길",body:"조로가 배 위에서 검을 단련합니다. 그의 자세를 지켜보던 당신은 검을 쓰는 법도 배워 볼 만하다고 생각합니다. 조로는 여분의 검을 내밀며 기본 자세부터 알려 주겠다고 합니다.",tags:["zoro"],sdId:"zoro",choices:[{label:"[IF] 조로에게 검술을 배운다",desc:"일반 검 획득 · 검술 +15 · 무기 구입용 준비금 5만 베리 · 지출 상점 개방",swordPath:true,effect:{sword:15,money:50000}},{label:"기존 전투 방식을 유지한다",desc:"원래의 전투 방식을 이어 간다."}]};
  const swordStages={
    mihawk:{bodyAppend:"\n\n미호크의 압도적인 검격과 조로의 맹세를 마음에 새깁니다.",effect:{sword:5}},
    loguetown:{bodyAppend:"\n\n무기점의 잇폰마츠가 당신의 검술을 눈여겨봅니다. 조로와 상의한 뒤 이번에는 당신이 유바시리를 건네받습니다.",effect:{sword:5},grants:["유바시리"]},
    gl_alabasta_feast:{bodyAppend:"\n\n다즈 보네스와 맞선 조로에게서 사물의 호흡에 대한 깨달음을 듣습니다. 자신의 검과 사물의 숨결을 느끼며 만물의 호흡을 익힙니다.",effect:{sword:8},grants:["만물의 호흡"]},
    gl_gear3:{bodyAppend:"\n\n조로의 가르침을 떠올리며 검을 휘둘러 멀리까지 참격을 날리는 법도 익힙니다.",effect:{sword:8},grants:["비참격"]},
    gl_training_focus:{bodyAppend:"\n\n레일리에게 검에 무장색을 두르는 법을 배우고, 맹수와의 실전에서 검격을 단련합니다.",effect:{sword:12},grants:["무장색 검술"]},
    nw_boundman:{bodyAppend:"\n\n열매의 힘과 검술을 조합하는 방법도 완성합니다.",effect:{sword:8},grants:["열매 검술"]},
    nw_ryuo:{bodyAppend:"\n\n효고로의 가르침을 검 끝에 담아 흘려보내는 법을 익힙니다.",effect:{sword:8}},
    nw_conqcoat:{bodyAppend:"\n\n카이도의 공격에서 배운 패왕색의 힘을 검에도 두릅니다.",effect:{sword:8},grants:["패왕색 검격"]}
  };
  function swordNode(P,node){
    if(!node||!swordRoute(P))return node;
    const d=swordStages[node.id];if(!d)return node;
    return {...node,body:node.body+(d.bodyAppend||""),effect:{...node.effect,...d.effect},swordGrants:d.grants||[]};
  }
  function altNode(P,node){
    if(!node||!altRoute(P))return node;
    if(node.id==="child_sea")return {...node,body:"히그마에게 붙잡혀 바다로 내던져졌다. 수영은 할 수 있지만 손이 묶인 채 거센 물살에 휩쓸린다. 바다의 주인이 눈앞에 나타난다."};
    if(node.id==="child_training_8")return {...node,body:"에이스는 어설픈 주먹을 보고 다시 자세를 잡으라고 한다. 아직 능력은 없지만 매일 몸을 단련한다.",choices:node.choices.filter(o=>!o.effect?.fruitMastery)};
    if(node.id==="child_rubber_10"){
      const fruit=altFruit(P);
      return {...node,title:"악마의 열매를 발견하다",body:"에이스와 콜보산에서 수련하던 중 나무 아래 기묘한 무늬의 과일을 발견했다. 어린 시절 샹크스의 상자에서 본 것과 닮았다. 발견한 열매는 "+fruit+"이다.",fruitAvatar:fruit,altFruitDiscovery:true,effect:{combat:2},choices:[{label:fruit+"를 먹는다",desc:"새로운 능력을 얻고 그 힘으로 모험을 이어 간다.",effect:{fruitMastery:2}}]};
    }
    if(node.id==="child_ace_depart")return {...node,choices:node.choices.filter(o=>!o.earlyAce),body:"17살이 된 에이스가 작은 배를 준비했다. 형을 배웅하며 3년 뒤 자신의 깃발을 올리겠다는 약속을 되새긴다."};
    if(node.id==="child_move_16")return {...node,title:"나만의 전투 기술",body:"새로운 열매의 특성과 무투술을 결합해 자신만의 공격법을 다듬는다.",choices:node.choices.map(altOption)};
    if(node.id==="merry")return {...node,choices:node.choices.filter(o=>o.ifChange?.route!=="usopp_abandoned"),body:"카야가 고잉 메리호를 선물했다. 바다의 용감한 전사를 꿈꾸는 우솝이 짐을 들고 항구로 나온다. 이제 함께 바다로 향할 차례다."};
    if(node.id==="nw_nika"){
      const logia=["숲숲 열매","가스가스 열매","이글이글 열매","모래모래 열매","얼음얼음 열매","마그마그마 열매","번쩍번쩍 열매","쿠릉쿠릉 열매","뭉게뭉게 열매","눈눈 열매","늪늪 열매"].includes(P.fruit);
      return {...node,title:"악마의 열매 각성",body:"CP0의 개입으로 카이도의 일격을 맞고 쓰러진다. 동료들의 목소리를 듣고 다시 일어난 당신은 "+P.fruit+"의 "+(logia?"원소 제어의 한계를 넘어 능력을 각성시킨다.":"잠재력을 깨워 새로운 힘을 이끌어 낸다."),ability:undefined,awaken:true,world:{events:{nikaAwakened:false,alternateFruitLimitBreak:true}}};
    }
    if(node.id==="eb_imu_descends")return {...node,title:"IF — 새벽이 오지 않는 바다",body:"이무가 엘바프에 모습을 드러낸다. 로키와 동료들이 함께 싸우지만 그 힘을 막아 내지 못한다. 당신은 동료들을 지키기 위해 마지막까지 맞서지만, 태양의 신으로 각성하지 못한 이 세계에서는 끝내 이무의 공격을 넘지 못한다.",choices:[{label:"동료들을 지키기 위해 맞선다",desc:"이 IF 스토리의 마지막 장면이다."}],effect:undefined,battle:undefined,world:undefined,altFruitDeath:true,gameOver:{type:"이무에게 패배",detail:"엘바프에서 동료들을 지키기 위해 이무와 맞섰으나 끝내 패배하여 목숨을 잃었다.",unavoidable:true}};
    const patch=altText[node.id]||{},out={...node,title:patch.title||altWords(node.title),body:patch.body||altWords(node.body)};
    if(node.choices)out.choices=node.choices.map(altOption);
    if(node.battle)out.battle={...node.battle,win:patch.win||altWords(node.battle.win),lose:altWords(node.battle.lose)};
    if(/^기어 /.test(node.ability||""))delete out.ability;
    if(node.id==="gl_gear2")out.effect={martial:3,health:-3};
    if(node.id==="gl_gear3"){delete out.ability;out.effect={martial:3};out.choices=["철괴","월보","지건"].map(move=>({label:move+" 배우기",rokushikiMove:move}));}
    if(/^luffy_(gear|boundman|snakeman)/.test(node.sdPlayerId||""))delete out.sdPlayerId;
    return out;
  }
  function grantHat(P){if(!P.flags.storyStrawHat){P.flags.storyStrawHat=true;A.log("샹크스의 밀짚모자를 받음");}}
  function launch(P,skip){
    const s=state(P);
    if(skip){
      childAge(P,17);
      for(const id of Object.keys(relatives))relative(P,id);
      for(const [id,rel] of Object.entries({shanks:78,garp:67,dadan:65,ace:82,sabo:76}))relative(P,id).rel=rel;
      grantChildFruit(P);grantHat(P);
      P.health=85;P.happiness=68;P.knowledge=8;P.relationship=35;P.combat=30;P.fruitMastery=8;
      relative(P,"sabo").storyMissing=true;relative(P,"ace").home="바다";
      s.prologueCompleted="skipped";
    }else{
      P.combat=Math.max(30,Math.min(34,P.combat));P.fruitMastery=Math.max(8,Math.min(11,P.fruitMastery||0));
      P.health=Math.max(75,P.health);s.prologueCompleted="played";
    }
    relative(P,"ace").job="해적";
    relative(P,"sabo").storyMissing=true;
    s.worldState.events.childhoodBrothers=true;s.worldState.events.saboPresumedDead=true;
    delete s.prologueStep;s.attempts=0;A.career(P);P.crew="밀짚모자 해적단";P.focus="운동";
    if(!P.ship)A.ship(P,"작은 배");A.place(P,F);
  }
  function prepareChild(P,node){if(!node||node.childAge===undefined)return;childAge(P,node.childAge);A.place(P,node.childPlace);}
  function advanceChild(P,node,i){
    const s=state(P);
    if(s.prologueStep===-1){
      if(i===1){launch(P,true);return true;}
      if(i!==0)return false;s.prologueStep=0;return true;
    }
    const o=node.choices?.[i];
    if(node.choices&&!o||!node.choices&&i!==0)return false;
    prepareChild(P,node);
    if(node.battle){
      if(s.attempts<2&&!A.battle(P,node.battle)){
        if(P.health<=0||P.flags.deathCause?.unavoidable)return true;
        s.attempts++;P.health=Math.max(25,P.health);delete P.flags.injuredUntil;clampGrowth(P);return true;
      }
      A.log(node.battle.win);s.attempts=0;
    }
    for(const id of node.meet||[])relative(P,id);
    if(node.fruit){
      if(o?.refuseGomu){recordIF(P,"alternate_fruit",node.id,o.label,"success",{luffy:{fruit:null}},{gomuRefused:true,nikaAwakened:false,gomuOwner:"shanks"});A.memory?.(P,"샹크스의 열매를 먹지 않기로 함");}
      else{grantChildFruit(P);P.combat=Math.min(P.combat,12);A.log("팔이 길게 늘어나며 고무의 능력을 얻었음을 깨달음");}
    }
    if(node.altFruitDiscovery){const fruit=altFruit(P);if(!grantChildFruit(P,fruit))return false;P.combat=Math.min(P.combat,limits(P).combat);recordIF(P,"alternate_fruit",node.id,fruit+" 섭취","completed",{luffy:{fruit}},{alternateFruit:fruit});}
    if(node.hat){grantHat(P);A.memory?.(P,"샹크스에게 밀짚모자를 맡아 훌륭한 해적이 되기로 약속함");}
    if(node.brothers){childBond(P,["ace",10]);childBond(P,["sabo",10]);s.worldState.events.childhoodBrothers=true;A.memory?.(P,"에이스와 사보와 의형제가 되어 자유로운 바다를 약속함");}
    if(node.saboMissing){relative(P,"sabo").storyMissing=true;s.worldState.events.saboPresumedDead=true;A.memory?.(P,"사보의 비보를 듣고 형제의 꿈을 이어가기로 다짐함");}
    if(node.aceDepart){const ace=relative(P,"ace");ace.job="해적";ace.home="바다";}
    effects(P,node.effect);effects(P,o?.effect);childBond(P,node.bond);childBond(P,o?.bond);
    clampGrowth(P);A.log(node.title+(o?" — "+o.label:""));
    if(node.id==="child_uta"){s.utaChildSeen=true;worldPatch(P,{events:{utaChildMemory:!!o.utaMemory}});return true;}
    if(o?.earlyAce){startEarlyAce(P);return true;}
    if(++s.prologueStep===prologue.length)launch(P,false);
    return true;
  }


  // Early Ace voyage uses its own save cursor; the canonical story indices never move.
  const EA="ace_early_voyage",eaNode=(id,age,place,title,body,extra={})=>({id:"early_ace_"+id,chapter:0,voyageAge:age,voyagePlace:place,title,body,...extra});
  const eaOpt=(label,effect={})=>({label,effect});
  const eaFight=(foe,level,target,win,extra={})=>({foe,level,target,win,...extra});
  const eaTrain=[eaOpt("체력과 무투술을 단련한다",{combat:3,martial:3,health:-3}),eaOpt("고무고무 열매를 수련한다",{fruitMastery:2,martial:1,health:-2}),eaOpt("휴식과 식사를 한다",{health:12,happiness:2}),eaOpt("동료와 시간을 보낸다",{bond:4,happiness:4})];
  const earlyVoyage=[
    eaNode("depart",14,F,"IF — 형제의 출항","에이스는 아직 너무 이르다고 반대하지만 끝내 웃으며 손을 내민다. 다단에게 인사를 남기고 형의 배에 올라탄다.",{sdId:"ace",effect:{happiness:5,bond:3}}),
    eaNode("storm",14,"식시스","무인도 식시스","폭풍에 휩쓸린 작은 배가 무인도에 떠밀려 왔다. 헤엄칠 수 없는 당신과 에이스는 먹을 것부터 찾는다.",{choices:[eaOpt("섬 안쪽을 조사한다",{knowledge:3,health:-3}),eaOpt("형과 뗏목을 만든다",{bond:3,martial:1})]}),
    eaNode("deuce",14,"식시스","가면을 쓴 동료","무인도에서 의사를 꿈꾸던 마스크드 듀스를 만난다. 서로 경계하던 세 사람은 살아서 섬을 벗어나기로 한다.",{join:"마스크드 듀스",sdId:"deuce",effect:{bond:3}}),
    eaNode("fruit",14,"식시스","불꽃을 얻은 형","배고픔에 지친 에이스와 듀스가 열매를 나눠 먹는다. 먼저 한입 먹은 에이스의 몸에서 불꽃이 피어난다. 당신의 고무 능력과 형의 불꽃이 함께할 수 있게 되었다.",{sdId:"ace",aceFruit:true,fruitAvatar:"이글이글 열매",effect:{happiness:4}}),
    eaNode("spade",14,"식시스","스페이드 해적단","듀스가 지은 새 배를 타고 섬을 벗어난다. 에이스가 선장, 듀스가 부선장이 되고 당신은 형과 함께 싸우는 선원이 된다.",{ship:"스페이드호",effect:{bond:4},choices:[eaOpt("형의 선원으로서 꿈을 다짐한다",{happiness:3}),eaOpt("나도 언젠가 선장이 될 거라고 말한다",{combat:2})]}),
    eaNode("loguetown",14,"로그타운","시작과 끝의 마을","해적왕의 처형대 앞에서 에이스의 표정이 굳어진다. 당신은 세상에서 가장 자유로운 사람이 되겠다고 말한다.",{sdId:"ace",effect:{happiness:2,knowledge:2}}),
    eaNode("isuka",14,"로그타운","해군 소위 이스카","스페이드 해적단을 쫓아온 해군 소위 이스카가 항구를 봉쇄한다. 듀스가 배를 돌리는 동안 길을 연다.",{battle:eaFight("이스카",27,.78,"이스카의 추격을 뿌리치고 탈출했다."),bounty:8000000}),
    eaNode("mountain",14,"리버스 마운틴","위대한 항로","거꾸로 흐르는 해류를 따라 바다를 넘어간다. 크로커스에게 로그 포스의 사용법을 배운다.",{effect:{knowledge:4}}),
    eaNode("first_bounty",15,"위스키 피크","형제의 수배서","신문에 에이스와 당신의 수배서가 나란히 실렸다. 현상금 사냥꾼들이 두 사람을 노린다.",{battle:eaFight("현상금 사냥꾼",36,.75,"형과 힘을 합쳐 사냥꾼들을 물리쳤다."),bounty:30000000}),
    eaNode("train1",15,"위스키 피크","스페이드호의 자유시간","에이스가 오늘은 원하는 대로 수련하라고 한다. 형의 능력과 내 능력은 서로 다르다.",{choices:eaTrain}),
    eaNode("sabaody",15,"샤본디 제도","신세계의 문턱","배에 코팅을 하고 신세계에 들어갈 준비를 한다. 에이스는 사황에게 도전하겠다며 웃는다.",{choices:[eaOpt("코팅 기술에 관해 알아본다",{knowledge:4}),eaOpt("형과 대련한다",{martial:3,combat:2,health:-3})]}),
    eaNode("fishman",15,"어인섬","바다 밑의 왕국","해저 왕국을 지나 신세계의 거친 바다로 향한다. 듀스가 새로운 항로를 기록한다.",{effect:{knowledge:3,health:6}}),
    eaNode("tama",15,"쿠리","와노쿠니의 작은 친구","와노쿠니에 표류한 일행을 오타마가 발견한다. 굶주린 마을을 보고 식량을 나누며 언젠가 다시 찾아오겠다고 약속한다.",{choices:[eaOpt("오타마에게 음식을 나눈다",{bond:4,health:-2}),eaOpt("마을에 식량을 운반한다",{bond:3,combat:1})]}),
    eaNode("yamato",15,"오니가시마","오니가시마의 야마토","카이도에게 도전하러 온 에이스와 함께 야마토를 만난다. 오해로 시작된 승부 끝에 서로의 꿈을 알게 된다.",{sdId:"yamato",battle:eaFight("야마토",52,.65,"에이스가 두 사람의 승부를 말리고 함께 이야기를 나눴다.",{nonlethal:true}),effect:{bond:4}}),
    eaNode("promise",15,"쿠리","언젠가 다시 만날 약속","야마토와 오타마에게 다시 오겠다는 약속을 남긴다. 에이스는 흰수염의 이름을 입에 올린다.",{sdId:"ace",effect:{happiness:4}}),
    eaNode("jinbe",15,"모비 딕호 근해","바다의 협객 징베","흰수염을 만나려는 형제 앞을 징베가 막는다. 에이스와 함께 물러서지 않고 승부를 건다.",{sdId:"jinbe",battle:eaFight("징베",63,.62,"긴 승부 끝에 징베와 서로의 실력을 인정했다.",{nonlethal:true}),effect:{martial:2}}),
    eaNode("whitebeard",15,"모비 딕호 근해","세계 최강의 사나이","흰수염이 직접 모습을 드러낸다. 에이스와 함께 덤비지만 압도적인 힘 앞에 두 사람 모두 쓰러진다. 흰수염은 목숨을 빼앗지 않고 배에 태운다.",{sdId:"whitebeard",ship:"모비 딕호",effect:{health:-8,combat:3}}),
    eaNode("challenge",16,"모비 딕호 근해","아버지라는 이름","에이스는 흰수염에게 계속 도전하다가 동료를 아들로 여기는 그의 마음을 이해한다. 듀스와 스페이드 해적단도 흰수염의 가족이 되기로 한다.",{sdId:"whitebeard",effect:{happiness:4,bond:4,health:12}}),
    eaNode("offer",17,"모비 딕호 근해","새로운 가족, 나만의 꿈","에이스는 흰수염의 아들이 되겠다고 선언했다. 이제 17살이 된 당신에게도 흰수염이 자리를 내준다. 형과 함께할 것인가, 나만의 해적단을 만들 것인가?",{sdId:"ace",choices:[{label:"에이스를 따라 흰수염 해적단에 들어간다",whitebeard:true},{label:"나는 나만의 해적단을 만들겠어!",desc:"성장과 인연을 유지한 채 후샤 마을에서 밀짚모자 해적단 루트 시작",independent:true}]}),
    eaNode("moby",17,"모비 딕호 근해","모비 딕호에서의 생활","흰수염 해적단의 깃발 아래 새 생활이 시작된다. 마르코가 선내 규칙을 알려 준다.",{join:"마르코",effect:{health:8,bond:4}}),
    eaNode("marco",17,"모비 딕호 근해","불사조 마르코","마르코가 재생하는 불꽃을 보여 주며 대련을 제안한다. 무작정 돌진하는 대신 상대의 움직임을 살핀다.",{sdId:"marco",battle:eaFight("마르코",58,.70,"마르코와 대련을 마치고 한 수 배웠다.",{nonlethal:true}),effect:{martial:4,combat:2}}),
    eaNode("teach",17,"모비 딕호 근해","검은수염 티치","오랫동안 배에 탄 티치가 꿈 이야기를 꺼낸다. 평범한 선원처럼 웃는 그와 이야기를 나눈다.",{sdId:"blackbeard",choices:[eaOpt("티치의 꿈을 묻는다",{knowledge:3}),eaOpt("에이스와 함께 식사한다",{bond:4,happiness:3})]}),
    eaNode("territory",17,"신세계 근해","사황의 깃발","흰수염의 보호를 받는 섬에 다른 해적들이 침입한다. 형제는 주민들을 지키러 나선다.",{battle:eaFight("영역을 습격한 해적",64,.70,"침입자들을 쫓아내고 섬을 지켰다."),bounty:100000000,effect:{bond:3}}),
    eaNode("haki",17,"모비 딕호 근해","패기의 가르침","비스타와 마르코는 능력에 의존하지 않는 싸움의 기본을 가르친다. 보이지 않는 기척과 의지를 느끼는 법을 배운다.",{sdId:"vista",haki:["무장색","견문색"],hakiLevel:10,effect:{martial:4}}),
    eaNode("train2",17,"모비 딕호 근해","갑판의 수련","한동안 임무가 없다. 형과 함께 다음 전투를 준비한다.",{choices:[...eaTrain,eaOpt("패기를 수련한다",{hakiAll:3,health:-3})]}),
    eaNode("commander",17,"모비 딕호 근해","2번대 대장 에이스","에이스가 2번대 대장으로 임명된다. 당신도 그의 부대에서 임무를 맡는다. 가족을 지키는 것이 새로운 목표가 된다.",{sdId:"ace",effect:{happiness:5,bond:5}}),
    eaNode("thatch",17,"모비 딕호 근해","동료를 죽인 배신자","티치가 어둠어둠 열매를 손에 넣기 위해 삿치를 죽이고 도주했다. 에이스는 형제의 원수를 직접 찾아가겠다고 한다.",{sdId:"blackbeard",betrayal:true,effect:{happiness:-8}}),
    eaNode("pursuit",17,"바나로섬","형제의 추격","흰수염의 만류에도 에이스는 티치를 쫓았다. 당신도 형을 홀로 보내지 않고 함께 바나로섬으로 향한다.",{tags:["Banaro Island"],sdId:"ace",choices:[eaOpt("형과 작전을 상의한다",{knowledge:4,bond:3}),eaOpt("마지막으로 몸을 단련한다",{combat:3,martial:3})]}),
    eaNode("banaro",17,"바나로섬","IF — 검은수염과의 결투","어둠의 힘은 능력자의 힘을 빼앗는다. 에이스와 호흡을 맞춰 티치를 막아야 한다. 이 싸움의 결과가 정상전쟁의 운명을 바꾼다.",{tags:["blackbeard"],sdId:"blackbeard",battle:eaFight("검은수염",105,.10,"형제의 협공으로 검은수염을 쓰러뜨렸다.",{darkness:true,powerAdjustment:-12,maxChance:.10}),decisive:"banaro"}),
    eaNode("victory",17,"모비 딕호 근해","불과 고무의 형제","검은수염을 쓰러뜨리고 무사히 돌아왔다. 에이스의 처형도 정상전쟁도 일어나지 않는다. 흰수염은 두 아들을 맞아 연회를 연다.",{sdId:"ace",end:"victory",effect:{happiness:15,health:12},bounty:250000000}),
    eaNode("capture",17,"샤본디 제도","형을 빼앗긴 날","패배한 당신은 동료들의 구조로 살아남았지만 에이스는 해군에 넘겨졌다. 공개 처형 소식이 바다에 퍼진다.",{sdId:"ace",effect:{happiness:-12,health:12}}),
    eaNode("war_prepare",17,"모비 딕호 근해","아들을 되찾기 위한 출항","흰수염이 에이스를 구하기 위해 모든 산하 해적단을 모은다. 당신도 모비 딕호에 올라 마린포드로 향한다.",{sdId:"whitebeard",choices:[eaOpt("동료들과 구조 계획을 세운다",{knowledge:4,bond:3}),eaOpt("전투를 대비해 수련한다",{combat:3,martial:3,health:5})]}),
    eaNode("war",17,"마린포드","정상전쟁 — 흰수염의 깃발","흰수염 해적단과 해군 본부의 전쟁이 시작된다. 마르코와 동료들이 길을 여는 동안 처형대로 향한다.",{tags:["summit-war"],battle:eaFight("해군 중장",73,.70,"동료들의 도움으로 처형대에 다가갔다."),effect:{combat:2}}),
    eaNode("free",17,"마린포드","형의 수갑","전투가 이어지는 가운데 에이스의 수갑을 풀었다. 하지만 아카이누가 두 사람 앞을 막아선다.",{tags:["summit-war","ace"],sdId:"ace",effect:{bond:4}}),
    eaNode("rescue",17,"마린포드","IF — 에이스를 지켜라","흰수염이 퇴로를 열기 위해 남는다. 아카이누의 공격을 막고 형과 함께 탈출해야 한다. 단 한 번의 승부다.",{tags:["summit-war","akainu"],battle:eaFight("아카이누",96,.52,"동료들의 엄호 속에 에이스와 함께 탈출했다.",{powerAdjustment:18}),decisive:"rescue"}),
    eaNode("rescued",17,"샤본디 제도","새로운 시대의 형제","흰수염은 전장에서 목숨을 잃었지만 에이스와 당신은 살아 돌아왔다. 마르코와 함께 남은 가족을 지키며 새로운 바다로 나아간다.",{sdId:"ace",end:"rescued",effect:{health:15,happiness:10},bounty:300000000}),
    eaNode("lost",17,"샤본디 제도","지켜내지 못한 약속","아카이누의 공격으로 에이스는 당신을 지키고 숨을 거두었다. 흰수염도 돌아오지 못했다. 마르코와 살아남은 가족은 두 사람의 뜻을 기억한다.",{sdId:"ace",end:"lost",effect:{health:12,happiness:-18},bounty:200000000})
,
    // Appended only: original early voyage cursor indices remain stable in old saves.
    eaNode("pw_funeral",18,"신세계 근해","IF — 남겨진 가족","흰수염의 묘 앞에 그의 깃발과 술잔이 놓인다. 돌아온 가족들은 빈자리를 바라본다. 마르코가 남은 사람들을 지켜야 한다고 말한다.",{sdId:"marco",ship:"흰수염 해적단의 새 배",choices:[eaOpt("아버지의 뜻을 이어가겠다고 맹세한다",{bond:5,happiness:3}),eaOpt("다친 가족들을 돌본다",{health:12,bond:3})]}),
    eaNode("pw_island",18,"스핑크스","빼앗기지 않을 고향","흰수염이 남몰래 지켜 온 섬에 약탈자들이 들이닥친다. 마르코와 주민들을 피난시키고 항구를 지킨다.",{battle:eaFight("영역을 습격한 해적단",76,.65,"침입자들을 몰아내고 섬을 지켰다.",{powerAdjustment:8}),effect:{bond:4,combat:2}}),
    eaNode("pw_council",18,"스핑크스","가족들의 회의","대장들이 모였다. 마르코가 당분간 남은 함대를 이끌기로 한다. 당신에게는 새로운 부대를 맡아 달라는 요청이 온다.",{choices:[eaOpt("부대원들의 훈련을 맡는다",{combat:4,martial:3}),eaOpt("산하 해적단과 연락을 맡는다",{knowledge:5,bond:4})],rank:"대장"}),
    eaNode("pw_sabo",18,"신세계 근해","잊고 있던 형제의 이름","혁명군의 사보에게 전쟁 소식이 닿았다. 어린 시절의 기억을 되찾은 사보가 편지를 보낸다. 세 형제의 약속은 여전히 남아 있다.",{sdId:"sabo",effect:{happiness:8,bond:3},world:{characters:{sabo:{alive:true,crew:"혁명군"}},events:{saboMemoryRecovered:true}}}),
    eaNode("pw_training1",18,"신세계 근해","마르코의 특별 수련","마르코가 실전에서 약점을 보완할 시간을 마련한다. 다음에는 가족을 잃지 않겠다는 각오로 훈련한다.",{choices:[eaOpt("무장색으로 몸을 단련한다",{combat:5,martial:5,hakiAll:4,health:-4}),eaOpt("견문색으로 공격을 읽는다",{martial:4,hakiAll:6,health:-3}),eaOpt("충분히 회복하고 동료를 돕는다",{health:18,bond:4})],haki:["무장색","견문색"],hakiLevel:25}),
    eaNode("pw_vista",19,"신세계 근해","비스타와의 대련","비스타가 칼을 거두고 상대의 빈틈을 읽는 법을 보여 준다. 부대의 대련장에 다시 선다.",{battle:eaFight("비스타",84,.70,"대련을 마치고 전투의 호흡을 배웠다.",{nonlethal:true,powerAdjustment:8}),effect:{combat:4,martial:6,health:8}}),
    eaNode("pw_training2",19,"신세계 근해","강해지기 위한 시간","함대가 재정비하는 동안 스스로의 싸움 방식을 다듬는다.",{choices:[eaOpt("무투술과 체력을 집중 단련한다",{combat:6,martial:7,health:-4}),eaOpt("열매의 능력을 단련한다",{fruitMastery:6,combat:3,health:-4}),eaOpt("패기를 집중 단련한다",{hakiAll:7,combat:3,health:-4}),eaOpt("휴식하며 전력을 회복한다",{health:20,happiness:4})],haki:["패왕색"],hakiLevel:20}),
    eaNode("pw_scout",19,"신세계 근해","검은수염의 세력 확장","흰수염의 옛 영역을 검은수염 해적단이 차지하고 있다. 마르코가 정찰선을 보낸다. 이번 전쟁은 영토뿐 아니라 가족의 생존이 걸린 싸움이다.",{sdId:"blackbeard",choices:[eaOpt("정찰로 적의 배치를 확인한다",{knowledge:5,bond:3}),eaOpt("전투를 앞두고 병력을 훈련한다",{combat:4,martial:4})]}),
    eaNode("pw_burgess",19,"신세계 근해","뒤처리 전쟁 — 첫 교전","바제스가 검은수염의 선봉을 이끌고 다가온다. 남은 가족들과 함께 전열을 지킨다.",{battle:eaFight("지저스 바제스",91,.62,"선봉을 밀어내고 함대의 길을 열었다.",{powerAdjustment:14}),effect:{combat:3,hakiAll:3}}),
    eaNode("pw_shiryu",19,"신세계 근해","뒤처리 전쟁 — 보이지 않는 검","시류가 혼란을 틈타 지휘선을 습격한다. 견문색을 집중해 동료들에게 다가오는 위협을 막는다.",{battle:eaFight("시류",99,.52,"시류의 습격을 막아 지휘선을 지켰다.",{powerAdjustment:14}),effect:{martial:4,hakiAll:4}}),
    eaNode("pw_payback",19,"신세계 근해","IF — 뒤처리 전쟁","검은수염과 마주했다. 흰수염의 힘까지 손에 넣은 티치가 함대를 위협한다. 가족의 미래를 건 단 한 번의 승부가 시작된다.",{tags:["blackbeard"],sdId:"blackbeard",battle:eaFight("검은수염",115,.48,"가족들과 힘을 합쳐 검은수염을 물리쳤다.",{darkness:true,powerAdjustment:24,maxChance:.72}),decisive:"payback"}),
    eaNode("pw_won",19,"스핑크스","되찾은 깃발","검은수염을 물리친 함대가 귀환한다. 잃어버린 섬에서 다시 흰수염의 깃발이 올라간다. 마르코는 이제 새로운 세대가 가족을 이끌 때라고 말한다.",{effect:{health:18,happiness:12,bond:5},bounty:1000000000,next:"pw_direction"}),
    eaNode("pw_defeat",19,"스핑크스","부서진 함대","뒤처리 전쟁에서 패배한 가족들은 흩어진다. 마르코가 생존자들을 모은다. 복수만으로는 가족을 지킬 수 없다는 사실을 깨닫는다.",{effect:{health:18,happiness:-10,combat:3},next:"pw_direction"}),
    eaNode("pw_direction",19,"스핑크스","새로운 깃발을 정할 때","가족의 이름을 이어받아 남은 해적단을 재건할 수도, 뜻을 간직한 채 자신의 배로 독립할 수도 있다. 어느 쪽이든 가족을 잊지 않겠다는 마음은 같다.",{choices:[{label:"흰수염 해적단을 재건한다",desc:"가족의 깃발과 동료를 유지한다.",path:"family",effect:{bond:6},next:"pw_rebuild"},{label:"나만의 해적단을 창단한다",desc:"새로운 선장이 되어 항해한다.",path:"independent",effect:{happiness:6},next:"pw_independent"}]}),
    eaNode("pw_rebuild",20,"스핑크스","가족을 다시 모으다","남은 산하 해적단에 연락한다. 돌아온 이들은 각자의 섬을 지키면서 새로운 함대에 협력하기로 한다.",{effect:{bond:5,knowledge:4},next:"pw_protect"}),
    eaNode("pw_independent",20,"신세계 근해","나만의 깃발","마르코는 새 항해를 응원한다. 함께하기를 원하는 동료와 배를 정비하고 자신의 깃발을 세운다.",{ship:"새로운 해적선",effect:{happiness:5,knowledge:4},next:"pw_protect"}),
    eaNode("pw_protect",20,"신세계 근해","사황의 빈자리","신세계의 힘의 균형이 흔들린다. 다른 해적단이 보호를 요청한 섬의 항구를 공격한다. 주민을 지키려면 먼저 바다를 확보해야 한다.",{battle:eaFight("신세계의 적대 해적단",95,.64,"섬을 지켜 내고 새로운 세력으로 인정받았다.",{powerAdjustment:18}),bounty:1500000000,effect:{combat:5,bond:4},world:{events:{postWarTerritory:true}}}),
    eaNode("pw_emperor",20,"신세계 근해","새로운 사황 후보","수많은 섬과 해적들이 당신의 깃발을 주목한다. 신문은 신세계의 새로운 거대한 세력이라고 보도한다.",{effect:{happiness:6,knowledge:3},rank:"선장"}),
    eaNode("pw_promise",20,"쿠리","와노쿠니의 오래된 약속","오타마와 야마토에게 남겼던 약속을 기억하며 와노쿠니로 향한다. 예전보다 더 황폐해진 마을에서 백수 해적단의 지배를 확인한다.",{sdId:"yamato",choices:[eaOpt("굶주린 주민들에게 식량을 나눈다",{bond:4,happiness:3}),eaOpt("백수 해적단의 거점을 조사한다",{knowledge:5,combat:2})]}),
    eaNode("pw_yamato",20,"오니가시마","야마토와의 재회","오래전 만난 야마토가 카이도를 쓰러뜨리고 자유롭게 바다로 나가고 싶다고 말한다. 사무라이들과 함께 작전을 준비한다.",{sdId:"yamato",effect:{bond:5,knowledge:4},world:{alliances:{wano_samurai:"active"}}}),
    eaNode("pw_ryuo",20,"쿠리","류오의 가르침","와노의 무사들이 몸 밖으로 흐르는 패기를 가르쳐 준다. 다가오는 결전을 위해 새로운 기술을 연습한다.",{advanced:{ryuo:45},effect:{martial:5,hakiAll:4,combat:4}}),
    eaNode("pw_king",20,"오니가시마","백수 해적단의 최고 간부","킹이 사무라이들의 진격을 막는다. 야마토와 협력해 불꽃과 검격을 견뎌 낸다.",{battle:eaFight("킹",108,.53,"킹을 격파하고 옥상으로 향하는 길을 열었다.",{powerAdjustment:20}),effect:{combat:4,martial:4,health:7}}),
    eaNode("pw_kaido_first",20,"오니가시마","옥상의 용","카이도와 첫 결전을 치른다. 그가 사용하는 압도적인 패기에서 새로운 힘의 실마리를 찾는다.",{sdId:"kaido",battle:eaFight("카이도",120,.38,"카이도의 공격을 견디고 반격의 실마리를 찾았다.",{powerAdjustment:22}),effect:{combat:4,hakiAll:5}}),
    eaNode("pw_awakening",20,"오니가시마","한계를 넘어서는 의지","모든 동료의 목숨과 와노의 자유가 걸려 있다. 몸과 의지의 한계를 넘어 새로운 힘으로 다시 일어선다.",{advanced:{conqCoat:65},awaken:true,effect:{combat:5,fruitMastery:5,hakiAll:5,health:20}}),
    eaNode("pw_kaido",20,"오니가시마","IF — 와노쿠니 최종 결전","카이도와 마지막으로 맞선다. 가족들과 사무라이가 지켜 낸 길을 끝까지 이어 간다.",{battle:eaFight("카이도",125,.46,"카이도를 쓰러뜨리고 와노쿠니를 해방했다.",{powerAdjustment:28}),effect:{health:15,happiness:12,combat:4},bounty:3000000000,emperor:true,world:{characters:{kaido:{defeated:true}},events:{postWarWanoFreed:true}}}),
    eaNode("pw_wano_free",20,"쿠리","다시 웃는 오타마","마을에 음식이 돌아왔다. 야마토와 오타마는 오래전의 약속이 지켜졌다는 사실을 기뻐한다. 와노의 로드 포네글리프 사본을 얻는다.",{sdId:"yamato",effect:{bond:6,knowledge:7,happiness:6},world:{events:{postWarRoadWano:true}}}),
    eaNode("pw_robin",21,"조우","역사를 읽는 동맹","혁명군의 연결로 고고학자 로빈과 접촉한다. 로빈은 세계의 진실을 찾기 위해 당신들과 협력하기로 한다. 밍크족에게 두 번째 비석의 기록을 받는다.",{sdId:"robin",effect:{knowledge:7,bond:4},world:{alliances:{robin_research:"active",minks:"active"},events:{postWarRoadZou:true}}}),
    eaNode("pw_totland",21,"홀케이크 아일랜드","토트랜드의 붉은 비석","빅맘의 영역에 숨겨진 비석의 사본을 얻기 위해 조용히 섬에 접근한다. 동료들에게 탈출선을 준비시킨다.",{choices:[eaOpt("정보를 모아 침투할 길을 찾는다",{knowledge:5,bond:2}),eaOpt("탈출로를 직접 확보한다",{combat:3,martial:3})]}),
    eaNode("pw_katakuri",21,"홀케이크 아일랜드","카타쿠리의 추격","사본을 들고 떠나려는 순간 카타쿠리가 길을 막는다. 동료들이 배에 오를 시간을 벌어야 한다.",{battle:eaFight("카타쿠리",111,.55,"카타쿠리를 넘어 동료들과 탈출했다.",{powerAdjustment:18}),advanced:{foresight:65},effect:{combat:3,hakiAll:5},world:{events:{postWarRoadTotland:true}}}),
    eaNode("pw_last_road",21,"엘바프 항구","마지막 비석의 단서","거인족의 항해 기록을 통해 불의 상처를 지닌 남자와 마지막 비석의 소문을 확인한다. 로빈과 동료들은 지도 위에 마지막 항로를 그린다.",{choices:[eaOpt("오래된 항해 기록을 조사한다",{knowledge:6}),eaOpt("위험한 해역을 직접 정찰한다",{combat:3,health:-3})],world:{events:{postWarLastRoadClue:true}}}),
    eaNode("pw_guardian",21,"신세계 근해","마지막 로드 포네글리프","오랜 탐색 끝에 숨겨진 비석을 찾았지만 이를 노리는 해적들이 앞을 가로막는다. 마지막 사본을 지켜 내야 한다.",{battle:eaFight("로드 포네글리프를 노린 해적단",108,.60,"비석의 사본을 확보하고 항로를 완성했다.",{powerAdjustment:18}),effect:{knowledge:8,combat:3},world:{events:{postWarRoadLast:true}}}),
    eaNode("pw_rematch_offer",21,"신세계 근해","남은 위협","뒤처리 전쟁에서 이기지 못한 검은수염이 마지막 항로를 뒤쫓고 있다. 더는 가족을 위협하게 둘 수 없다.",{onlyPaybackLoss:true,effect:{health:15},sdId:"blackbeard"}),
    eaNode("pw_rematch",21,"신세계 근해","IF — 검은수염과의 마지막 승부","티치가 마지막 비석을 빼앗으려 한다. 살아남은 가족과 새로운 동료들이 함께 항로를 지킨다.",{onlyPaybackLoss:true,tags:["blackbeard"],battle:eaFight("검은수염",124,.48,"검은수염을 물리치고 마지막 항로를 지켰다.",{darkness:true,powerAdjustment:25}),effect:{combat:3,happiness:8},world:{characters:{blackbeard:{defeated:true}},events:{postWarRematchWon:true}}}),
    eaNode("pw_shanks",21,"신세계 근해","밀짚모자의 약속","샹크스가 당신의 배를 찾아온다. 어린 시절의 약속을 기억하는 그는 이제 당신이 스스로 마지막 바다를 선택할 수 있다고 말한다.",{sdId:"shanks",choices:[eaOpt("언젠가 다시 만나자고 약속한다",{bond:5,happiness:5}),eaOpt("지금까지의 항해를 이야기한다",{knowledge:4,happiness:5})]}),
    eaNode("pw_raftel",22,"라프텔","IF — 마지막 섬","네 개의 기록을 해독해 마지막 섬에 도달한다. 로빈은 남겨진 역사를 읽고 동료들은 오랜 항해의 끝에서 서로의 얼굴을 바라본다.",{effect:{knowledge:10,happiness:12,bond:6},world:{events:{postWarRaftel:true}}}),
    eaNode("pw_pirateking",22,"라프텔","가족과 함께 이룬 꿈","원피스를 찾아낸 소식이 세상에 퍼진다. 누구보다 자유롭게 바다를 항해하겠다는 어린 시절의 꿈을 이룬다.",{pirateKing:true,effect:{happiness:15,bond:6},bounty:5600000000}),
    eaNode("pw_final",22,"엘바프 항구","IF 엔딩 — 가족의 깃발 아래","길었던 항해를 마친 가족들은 다시 한곳에 모인다. 이제 누구의 명령도 아닌 자신의 뜻으로 바다를 항해한다.",{end:"postwar",effect:{health:20,happiness:8}})
  ];
  const earlyIndex=id=>earlyVoyage.findIndex(n=>n.id==="early_ace_"+id);
  const earlyMeta={
    "마스크드 듀스":{job:"선의",age:18,power:26,canonId:"deuce"},
    "마르코":{job:"1번대 대장",age:42,power:90,canonId:"marco"},
    "흰수염":{job:"선장",age:72,power:100,canonId:"whitebeard"}
  };
  function earlyRecruit(P,name){
    if(name==="에이스"){
      const n=relative(P,"ace");n.storyCrew=true;n.storyAway=false;n.job="해적";n.mapFollow=true;n.home=P.place.name;A.returning(P,n);n.isCrewCompanion=true;
    }else{
      const m=earlyMeta[name];let n=P.npcs.find(n=>n.canonId===m.canonId||n.name===name);
      if(!n){A.join(P,name,m);n=P.npcs.find(n=>n.name===name);}
      if(n){n.canonId=m.canonId;n.storyCrew=true;n.storyAway=false;n.mapFollow=true;n.isCrewCompanion=true;worldPatch(P,{characters:{[m.canonId]:{alive:true,crew:P.crew,location:P.place.name}}});}
    }
    for(const n of active(P))n.partyName=P.crew;
    syncCrew(P,{});
  }
  function earlyFaction(P,crew){
    P.crew=crew;P.flags.ownCrew=false;P.flags.yonkoUnder=crew==="흰수염 해적단";
    if(P.flags.yonkoUnder)P.flags.yonkoLord="흰수염";else delete P.flags.yonkoLord;
    P.rankTitle="선원";P.rankLevel=0;
    for(const n of active(P))n.partyName=crew;
  }
  function startEarlyAce(P){
    const s=state(P);delete s.prologueStep;s.prologueCompleted="early_ace";s.earlyAceStep=0;s.attempts=0;s.pending=null;
    (A.earlyCareer||A.career)(P);earlyFaction(P,"스페이드 해적단");A.ship(P,"작은 배");earlyRecruit(P,"에이스");
    recordIF(P,EA,"child_ace_depart","에이스와 함께 출항","success",{ace:{alive:true,location:"바다",crew:"스페이드 해적단"}},{earlyAceVoyage:"spade"});
  }
  function prepareEarlyAce(P,node){
    if(!node)return;
    const delta=Math.max(0,node.voyageAge-P.age);
    if(delta){childAge(P,node.voyageAge);for(const n of P.npcs||[])if(n.alive&&n.storyCrew&&!n.storyRelative)n.age+=delta;}
    if(P.age>=18)P.ageBand="성인기";
    A.place(P,node.voyagePlace);
    for(const n of active(P))n.home=P.place.name;
  }
  function earlyIndependent(P){
    const s=state(P);
    recordIF(P,EA,"early_ace_offer","독립하여 나만의 해적단 창단","completed",{ace:{alive:true,crew:"흰수염 해적단",location:"모비 딕호"}},{earlyAceVoyage:"independent"});
    for(const n of active(P)){n.storyAway=true;n.storyCrew=false;n.mapFollow=false;n.isCrewCompanion=false;A.away(P,n,"early_ace_offer","모비 딕호 근해");worldPatch(P,{companions:{[n.canonId||n.name]:{present:false}}});}
    P.flags.crewCompanions=[];P.flags.yonkoUnder=false;delete P.flags.yonkoLord;
    delete s.earlyAceStep;s.index=0;s.attempts=0;s.pending=null;s.arrivedChapter=0;
    P.combat=Math.max(30,P.combat);P.fruitMastery=Math.max(8,P.fruitMastery||0);P.health=Math.max(75,P.health);A.career(P);P.crew="밀짚모자 해적단";P.flags.ownCrew=true;A.ship(P,"작은 배");A.place(P,F);
  }
  function earlyDeath(P,id,name,cause){
    const n=P.npcs.find(n=>n.canonId===id||n.name===name);
    if(n?.alive){if(A.death)A.death(P,n,cause);else{n.alive=false;n.deathAge=n.age;n.deathCause=cause;}n.storyAway=true;n.mapFollow=false;n.isCrewCompanion=false;A.away(P,n,"early_ace_death",P.place.name);}
    worldPatch(P,{companions:{[id]:{present:false}}});
  }
  function startPostWar(P,outcome){
    const s=state(P);
    s.postWarOutcome=outcome;s.earlyAceStep=earlyIndex("pw_funeral");delete s.earlyAceEnding;
    s.attempts=0;s.pending=null;
    P.flags.yonkoUnder=false;delete P.flags.yonkoLord;
    const ace=(P.npcs||[]).find(n=>n.canonId==="ace");
    if(ace?.alive===false)worldPatch(P,{characters:{ace:{alive:false}}});
    worldPatch(P,{events:{postWarStarted:true}});
  }
  function resumePostWar(P){
    const f=P.flags?.storyFinale,s=P.storyHistory;
    if(P.story||!f?.earlyAce||!f.completed||f.postWarComplete||!["rescued","lost"].includes(f.earlyAceOutcome)||!s?.worldState||P.health<=0||P.flags.pendingDeath||P.flags.deathCause?.unavoidable)return false;
    P.story=s;delete P.storyHistory;delete P.flags.storyFinale;delete P.flags.endingTitle;
    P.flags.storyMode=true;startPostWar(P,f.earlyAceOutcome);return true;
  }
  function postWarNext(P,node,o){
    const s=state(P),target=o?.next||node.next;
    s.earlyAceStep=target?earlyIndex(target):s.earlyAceStep+1;
    while(earlyVoyage[s.earlyAceStep]?.onlyPaybackLoss&&s.worldState.events.postWarPayback!=="lost")s.earlyAceStep++;
  }
  function advanceEarlyAce(P,node,i){
    const s=state(P),o=node.choices?.[i];
    if(node.choices&&!o||!node.choices&&i!==0)return false;
    prepareEarlyAce(P,node);
    if(node.id==="early_ace_war"&&!s.worldState.events.marinefordOccurred){worldPatch(P,{events:{marinefordOccurred:true}});A.earlyNews?.("세계의 소식 — 정상전쟁 발발 (IF)");}
    if(node.battle){
      const postWar=node.id.startsWith("early_ace_pw_");
      const won=!postWar&&s.attempts>=2&&!node.decisive||A.battle(P,node.battle);
      if(P.health<=0||P.flags.deathCause?.unavoidable){
        recordIF(P,EA,node.id,"전투에서 사망","game_over",{luffy:{alive:false,location:node.voyagePlace}},{earlyAceVoyage:"player_dead"});
        P.flags.endingTitle="이루지 못한 꿈";return true;
      }
      if(!won&&!node.decisive){s.attempts=Math.min(2,s.attempts+1);P.health=Math.max(25,P.health);delete P.flags.injuredUntil;effects(P,{health:5});return true;}
      s.attempts=0;
      if(node.decisive){
        const banaro=node.decisive==="banaro";
        if(won){A.log(node.battle.win);effects(P,{happiness:3});}
        else{P.health=Math.max(25,P.health);delete P.flags.injuredUntil;}
        if(node.decisive==="payback"){
          recordIF(P,EA,node.id,won?"뒤처리 전쟁 승리":"뒤처리 전쟁 패배","completed",{blackbeard:{defeated:won}},{postWarPayback:won?"won":"lost"});
          if(!won){
            const vulnerable=active(P).find(n=>n.canonId==="deuce");
            if(vulnerable&&(A.deathRoll||Math.random)()<.12){
              earlyDeath(P,"deuce",vulnerable.name,"뒤처리 전쟁");
              recordIF(P,EA,node.id,"뒤처리 전쟁에서 마스크드 듀스를 잃음","completed",{deuce:{alive:false,deathCause:"뒤처리 전쟁",deathEvent:node.id}},{postWarCompanionLost:"deuce"});
            }
          }
          s.earlyAceStep=earlyIndex(won?"pw_won":"pw_defeat");
        }else if(banaro){
          recordIF(P,EA,node.id,won?"검은수염 격파":"검은수염에게 패배","completed",{ace:{alive:true,location:won?"모비 딕호":"해군 감옥",crew:"흰수염 해적단"},blackbeard:{defeated:won}},{earlyAceVoyage:won?"victory":"captured",marinefordOccurred:false,aceCaptured:!won,meraMeraOwner:"ace"});
          s.earlyAceStep=earlyIndex(won?"victory":"capture");
        }else{
          recordIF(P,EA,node.id,won?"정상전쟁에서 에이스 구출":"정상전쟁에서 에이스를 잃음","completed",{ace:{alive:won,rescuedAtMarineford:won,location:won?"샤본디 제도":"마린포드",deathCause:won?null:"아카이누",deathEvent:won?null:"early_ace_marineford"},whitebeard:{alive:false,deathCause:"정상전쟁",location:"마린포드"}},{earlyAceVoyage:won?"rescued":"lost",marinefordOccurred:true,aceRescue:won?"survived":"failed",meraMeraOwner:won?"ace":null});
          earlyDeath(P,"whitebeard","흰수염","정상전쟁");
          if(!won)earlyDeath(P,"ace","포트거스 D. 에이스","아카이누");
          s.earlyAceStep=earlyIndex(won?"rescued":"lost");
        }
        clampGrowth(P);return true;
      }
      A.log(node.battle.win);
    }
    effects(P,node.effect);effects(P,o?.effect);
    if(node.aceFruit){worldPatch(P,{characters:{ace:{fruit:"이글이글 열매"}},events:{meraMeraOwner:"ace"}});const ace=relative(P,"ace");ace.fruit="이글이글 열매";}
    if(node.join)earlyRecruit(P,node.join);
    if(node.betrayal)worldPatch(P,{characters:{thatch:{alive:false,deathCause:"검은수염"},blackbeard:{fruit:"어둠어둠 열매",crew:"none"}},events:{thatchKilled:true}});
    syncCrew(P,{ship:node.ship,bounty:node.bounty?Math.max(P.bounty||0,node.bounty):undefined,haki:node.haki,hakiLevel:node.hakiLevel,advanced:node.advanced,awaken:node.awaken,emperor:node.emperor,world:node.world});
    if(node.rank)P.rankTitle=node.rank;
    if(o?.path){s.postWarPath=o.path;P.flags.ownCrew=true;P.flags.yonkoUnder=false;delete P.flags.yonkoLord;P.crew=o.path==="family"?"흰수염 해적단":"루피 해적단";P.rankTitle="선장";for(const n of active(P))n.partyName=P.crew;recordIF(P,EA,node.id,o.label,"completed",{}, {postWarPath:o.path});}
    if(node.pirateKing){P.flags.pirateKingAchieved=true;P.flags.pirateKingEndingShown=true;P.flags.pirateKingEndingQueued=false;P.flags.pirateKingSagaStage=10;P.flags.raftel=true;P.flags.onePiece=true;P.rankTitle="해적왕";P._bountyRef=P.bounty;P.dream={id:"pirate_king",since:P.dream?.since??17,status:"달성",newDreamOffered:true};A.king?.(P);}
    if(node.id==="early_ace_pw_protect"){P.territory=P.territory||"스핑크스";}
    if(node.id==="early_ace_pw_kaido")A.earlyNews?.("세계의 소식 — 와노쿠니 해방과 새로운 사황 (IF)");
    StoryCompanionGrowth.storyStep(P,node,growthNotice);
    if(o?.independent){earlyIndependent(P);return true;}
    if(o?.whitebeard){earlyFaction(P,"흰수염 해적단");earlyRecruit(P,"흰수염");worldPatch(P,{characters:{deuce:{crew:"흰수염 해적단"}}});recordIF(P,EA,node.id,"흰수염 해적단 합류","completed",{ace:{crew:"흰수염 해적단",location:"모비 딕호"},whitebeard:{alive:true}},{earlyAceVoyage:"whitebeard"});}
    if(node.id==="early_ace_capture")A.earlyNews?.("세계의 소식 — 에이스 공개 처형 발표 (IF)");
    A.log(node.title+(o?" — "+o.label:""));clampGrowth(P);
    if(["rescued","lost"].includes(node.end)){recordIF(P,EA,node.id,node.title,"completed",{}, {earlyAceVoyage:node.end});startPostWar(P,node.end);return true;}
    if(node.end){s.earlyAceEnding=node.end;recordIF(P,EA,node.id,node.title,"completed",{},node.end==="postwar"?{postWarComplete:true}:{earlyAceVoyage:node.end});return true;}
    postWarNext(P,node,o);return true;
  }
  function finishEarlyAce(P){
    const s=state(P),end=s.earlyAceEnding;
    if(!end||P.health<=0||storyPendingResult(P))return false;
    if(["rescued","lost"].includes(end)){startPostWar(P,end);return false;}
    const titles={victory:"불과 고무의 형제",postwar:"가족의 깃발 아래"};
    s.ending="adventure";P.storyHistory=s;
    P.flags.storyFinale={version:2,ending:"adventure",completed:true,terminal:end==="victory",title:titles[end],earlyAce:true,earlyAceOutcome:s.postWarOutcome||end,postWarComplete:end==="postwar"};
    P.flags.endingTitle=titles[end];P.flags.storyMode=false;P.canonId="luffy";
    if(end!=="victory"){P.flags.yonkoUnder=false;delete P.flags.yonkoLord;}
    if(P.place?.name==="모비 딕호 근해")A.place(P,"샤본디 제도");
    for(const n of active(P)){n.home=P.place.name;n.mapFollow=true;}
    delete P.story;A.earlyFinish?.(P);return true;
  }

  // One free-time slot at most per chapter; other existing rest nodes remain normal events.
  const freeRest=new Set(["rest_0","rest_1","rest_4","rest_6","rest_7","rest_9","gl_rest_logpose","gl_rest_giant_farewell","gl_rest_robin_join","gl_rest_sky_farewell","gl_rest_usopp_return","gl_rest_brook_join","nw_fishman_rest","nw_punk_rest","nw_dress_rest","nw_zou_rest"]);
  const mentors=[
    {name:"조로",label:"조로 — 진지한 대련",desc:"목검을 피하며 자세와 타이밍을 다듬는다.",effect:{martial:4,combat:1,health:-4,bond:1}},
    {name:"상디",label:"상디 — 빠른 발차기 피하기",desc:"연속 발차기의 궤적을 읽고 몸을 움직인다.",effect:{martial:3,combat:2,health:-4,bond:1},haki:{obs:2}},
    {name:"우솝",label:"우솝 — 움직이는 표적 맞히기",desc:"우솝이 던진 움직이는 표적을 고무 팔로 맞힌다.",effect:{fruitMastery:2,martial:3,health:-2,bond:1}},
    {name:"프랑키",label:"프랑키 — 특제 훈련 기구",desc:"프랑키가 만든 저항 장치로 팔과 다리를 단련한다.",effect:{combat:3,martial:3,health:-4,bond:1}},
    {name:"징베",label:"징베 — 무술 지도",desc:"징베에게 중심 이동과 힘의 전달을 배우며 주먹을 다듬는다.",effect:{martial:5,combat:1,health:-4,bond:1},haki:{arm:2}}
  ];
  const insightData={
    crocodile:{foe:/크로커다일/,first:"gl_rainbase",text:"모래가 물에 젖으면 공격이 통한다는 실마리를 얻었다.",effect:{knowledge:3,martial:2}},
    lucci:{foe:/롭 루치|^루치$/,first:"gl_lucci_first",text:"육식의 속도에 맞서려면 공격을 잇는 타이밍과 자세를 개선해야 한다.",effect:{martial:4,fruitMastery:1}},
    magellan:{foe:/마젤란/,first:"gl_magellan",text:"독에 접촉하지 않고 상대의 공격 궤적에서 벗어나는 법을 깨달았다.",effect:{martial:4,knowledge:2}},
    katakuri:{foe:/카타쿠리/,first:"nw_katakuri",text:"감정에 휘둘리지 않고 상대의 기척을 읽는 것이 중요함을 깨달았다.",effect:{obs:4,martial:2}},
    kaido:{foe:/카이도/,first:"nw_wano_ruin",text:"무장색을 몸 안에만 가두지 않고 패왕색의 위력도 제어해야 한다는 실마리를 얻었다.",effect:{arm:3,king:3,martial:2}}
  };
  const scriptedLoss={gl_rainbase:"crocodile",gl_lucci_first:"lucci",gl_magellan:"magellan",nw_wano_ruin:"kaido",nw_kaido_fall:"kaido"};
  function growthState(P){
    const s=state(P);
    if(!s.growth){
      s.growth={mentors:{},insights:{}};
      // Old saves keep earned stats. Past defeats cannot be farmed after migration.
      for(const [id,d] of Object.entries(insightData)){
        const first=nodeIndex(d.first);
        if(first>=0&&(s.index>first||s.index===first&&s.attempts>0))s.growth.insights[id]="legacy";
      }
    }
    s.growth.mentors ||= {};s.growth.insights ||= {};
    return s.growth;
  }
  function limits(P){
    if(state(P).earlyAceStep!==undefined){if(state(P).postWarOutcome)return P.age<19?{combat:80,fruitMastery:34,martial:75,haki:45}:P.age<20?{combat:92,fruitMastery:38,martial:90,haki:65}:{combat:100,fruitMastery:40,martial:100,haki:100};return {combat:P.age<17?44:65,fruitMastery:P.age<17?17:25,martial:P.age<17?28:50,haki:P.age<17?0:25};}
    if(state(P).prologueStep!==undefined)return {combat:P.age<8?12:P.age<11?20:P.age<14?26:34,fruitMastery:P.age<11?5:11,martial:10,haki:0};
    const ch=E.story[state(P).index]?.chapter??34;
    const row=ch<7?[49,19,30,15]:ch<16?[62,26,45,20]:ch<26?[70,30,60,25]:ch<28?[80,34,72,50]:ch<32?[89,37,85,65]:[100,40,100,100];
    return {combat:row[0],fruitMastery:row[1],martial:row[2],haki:row[3]};
  }
  // Central guard for growth from shared game systems, including island exploration.
  function clampGrowth(P){
    if(!P?.story)return;
    const cap=limits(P),limit=(v,max)=>Math.max(0,Math.min(max,Number(v)||0));
    P.combat=limit(P.combat,cap.combat);
    if(P.fruitMastery!=null)P.fruitMastery=limit(P.fruitMastery,cap.fruitMastery);
    if(P.kid?.skills?.무투술!=null)P.kid.skills.무투술=limit(P.kid.skills.무투술,cap.martial);
    if(swordRoute(P)&&P.kid?.skills?.검술!=null)P.kid.skills.검술=limit(P.kid.skills.검술,cap.martial);
    for(const h of Object.keys(P.hakiLv||{}))P.hakiLv[h]=limit(P.hakiLv[h],cap.haki);
  }
  const hakiKeys={arm:"무장색",obs:"견문색",king:"패왕색"};
  function freeOptions(P,onlyMentor=null){
    const crew=active(P),known=P.haki||[],trained=state(P).growth?.mentors||{};
    const list=[
      {label:"체력 단련",desc:"갑판에서 지구력과 근력을 기른다.",effect:{combat:2,health:-3}},
      ...(crew.length?[{label:"동료와 대련",desc:"자세를 교정하며 무투술을 연습한다.",effect:{martial:3,health:-3,bond:1}}]:[]),
      ...(swordRoute(P)?[{label:crew.some(n=>n.name==="조로")?"조로와 검술 대련":"검술 수련",desc:"검격과 자세를 단련한다.",effect:{sword:4,health:-3,...(crew.some(n=>n.name==="조로")?{bond:1}:{})}}]:[]),
      ...(P.fruit?[{label:"악마의 열매 수련",desc:"열매를 정확하게 사용하는 연습을 한다.",effect:{fruitMastery:2,health:-2}}]:[]),
      ...(known.length?[{label:"패기 수련",desc:"이미 익힌 패기만 차분히 단련한다.",effect:{hakiAll:2,health:-3}}]:[]),
      {label:"휴식 및 식사",desc:"식사를 하고 몸을 회복한다.",effect:{health:12,happiness:1}},
      ...(crew.length?[{label:"동료와 시간 보내기",desc:"함께 이야기하며 유대를 쌓는다.",effect:{bond:3,happiness:4}}]:[])
    ];
    for(const m of mentors)if((!onlyMentor||m.name===onlyMentor)&&crew.some(n=>n.name===m.name)&&!trained[m.name]){
      const haki=Object.fromEntries(Object.entries(m.haki||{}).filter(([k])=>known.includes(hakiKeys[k])));
      list.push({label:m.label,desc:m.desc,effect:{...m.effect,...haki},mentor:m.name});
    }
    return list;
  }
  function markMentor(P,o){if(o?.mentor)growthState(P).mentors[o.mentor]=true;}
  function insight(P,id){
    const d=insightData[id],g=growthState(P);
    if(!d||g.insights[id])return "";
    g.insights[id]=true;
    const gains=effects(P,d.effect);
    const message="패배 후 깨달음 — "+d.text+(gains.length?" ("+gains.join(" · ")+")":"");
    A.log(message);return message;
  }
  // Actual lost battles only. Forced canon defeats are narrative scenes.
  function fatalDefeat(P,foe){
    if(!P.story||P.flags.deathCause?.unavoidable)return !!P.flags.deathCause?.unavoidable;
    if(altRoute(P))return false;
    if((A.deathRoll||Math.random)()>=.005)return false;
    P.health=0;
    P.flags.deathCause={type:foe+"와의 전투",detail:foe+"와의 전투에서 패배해 치명상을 입고 목숨을 잃었다.",unavoidable:true};
    A.log(foe+"와의 전투에서 사망");
    return true;
  }
  function defeatInsight(P,foe){
    const id=Object.keys(insightData).find(k=>insightData[k].foe.test(String(foe))&&state(P).index>=nodeIndex(insightData[k].first));
    return id?insight(P,id):"";
  }
  function battleGrowth(P,fp){
    // Single growth payout on victory; ordinary retries grant no training stats.
    const g=growthState(P);g.wins=(g.wins||0)+1;
    const gain={combat:fp>=105||g.wins%3===0?1:0,martial:fp>=110?2:1};
    if(P.fruit&&fp>=70&&(fp>=110||g.wins%3===0))gain.fruitMastery=1;
    if(fp>=70&&P.haki?.length)gain.hakiAll=fp>=105?2:1;
    const actual=effects(P,gain);
    return actual.length?"실전 경험 — "+actual.join(" · "):"실전 경험 — 현재 구간의 성장 한계에 도달했다.";
  }
  // 진행 커서와 영구 기록을 분리한다. 종료된 IF도 세계 상태와 이력에 남는다.
  const nodeIndex=id=>E.story.findIndex(n=>n.id===id);
  function ensureIF(P){
    const s=state(P);
    if(s.prologueStep===undefined)P.flags.storyStrawHat=true;
    if(s.ifHistory&&s.worldState){repairSugarSave(P);extendWorld(P);return;}
    s.ifHistory=[];
    s.worldState={characters:{ace:{alive:true,location:"미상",rescuedAtMarineford:false,deathCause:null,deathEvent:null},vivi:{alive:true,location:"알라바스타",crew:"none",everJoined:false}},events:{}};
    // 기존 비비 IF 저장은 실제 동료 데이터와 진행 커서로 복구한다. 없던 선택을 지어내지 않는다.
    const vivi=(P.npcs||[]).find(n=>n.storyCrew&&n.name==="비비");
    if(vivi||s.viviStep!==undefined){
      const returned=s.viviStep===undefined&&!!vivi?.storyAway;
      recordIF(P,"vivi_boarding","gl_vivi_farewell","승선 제안","success",{vivi:{everJoined:true,crew:"temporary",location:"고잉 메리호"}},{viviBoarding:"accepted"},true);
      if(returned)recordIF(P,"vivi_boarding","if_vivi_return","왕국 귀환","completed",{vivi:{crew:"former",location:"알바나"}},{viviBoarding:"returned"},true);
    }
    if(s.index>nodeIndex("gl_ace_death")){
      recordIF(P,"ace_rescue","gl_ace_death","원작의 에이스 사망","canon",{ace:{alive:false,location:"마린포드",deathCause:"아카이누",deathEvent:"marineford"}},{aceRescue:"legacy_canon"},true);
    }
    extendWorld(P);
  }
  // Repair active saves made with the old, erroneous Usopp-death branch.
  // Completed/archived lives are not reopened or retroactively ended.
  function repairSugarSave(P){
    const s=state(P),w=s.worldState;
    if(!P.flags?.storyMode||!w.events.usoppAbandoned||!w.events.usoppKilledBySugar)return;
    delete w.events.usoppKilledBySugar;
    w.characters.usopp={alive:true,everJoined:false,location:"시롭 마을",crew:"none"};
    w.companions ||= {};
    w.companions.usopp={kind:"permanent",present:false};
    delete w.events.sugarDefeated;
    if(s.index>nodeIndex("nw_sugar")){
      s.index=nodeIndex("nw_sugar");
      s.arrivedChapter=E.story[s.index].chapter;
      s.pending=null;s.attempts=0;
      delete s.pendingBattleResult;
    }
  }
  // A save owns its world state; no global mutable branch data. Merge individual entries.
  function extendWorld(P){
    const w=state(P).worldState;
    w.alliances ||= {};w.companions ||= {};w.unlocks ||= {};
    if(w.characters.ace.rescuedAtMarineford)w.unlocks.aceRescueCallbacks=true;
    // Repair saved rescue/death branches without moving their cursor or replaying events.
    if(w.characters.ace.deathEvent==="revenge_battle"){
      w.characters.blackbeard={...w.characters.blackbeard,possessedFruit:"이글이글 열매"};
      w.events.meraMeraOwner="blackbeard";
      if(state(P).index>nodeIndex("nw_sugar")){
        w.characters.sabo={...w.characters.sabo,fruit:null};
        w.events.saboMissedFruit=true;
      }
      if(state(P).index>nodeIndex("nw_reverie")){
        w.characters.sabo={...w.characters.sabo,alive:false,fruit:null,location:"성지 마리조아",deathCause:"세계정부",deathEvent:"reverie"};
        w.events.saboDiedAtReverie=true;
      }
    }
    if(w.characters.vivi.everJoined)w.unlocks.viviBoardingCallbacks=true;
    for(const n of P.npcs||[])if(n.storyCrew){
      const id=n.canonId||n.name;
      w.companions[id] ||= {kind:n.name==="비비"?"temporary":"permanent",present:!!n.alive&&!n.storyAway};
    }
    return w;
  }
  function worldPatch(P,patch={}){
    const w=extendWorld(P),changes={};
    for(const domain of ["characters","alliances","companions","events","unlocks"]){
      if(!patch[domain])continue;
      changes[domain]={};
      for(const [id,value] of Object.entries(patch[domain])){
        w[domain][id]=value&&typeof value==="object"&&!Array.isArray(value)?{...w[domain][id],...value}:value;
        changes[domain][id]=w[domain][id];
      }
    }
    if(patch.fleet){w.fleet={...w.fleet,...patch.fleet};changes.fleet=w.fleet;}
    return JSON.parse(JSON.stringify(changes));
  }
  function meets(P,rule){
    if(!rule)return true;
    if(Array.isArray(rule))return rule.every(r=>meets(P,r));
    const w=state(P).worldState;
    const val=rule.character?w?.characters?.[rule.character]?.[rule.field]:
      rule.field?w?.[rule.domain]?.[rule.key]?.[rule.field]:w?.[rule.domain]?.[rule.key];
    return val===rule.equals;
  }
  function skipLocked(P){
    const s=state(P);
    if(s.viviStep!==undefined||s.aceStep!==undefined||s.earlyAceStep!==undefined)return;
    while(E.story[s.index]?.requiresWorld&&!meets(P,E.story[s.index].requiresWorld)){s.index++;s.pending=null;s.attempts=0;}
  }
  function recordIF(P,route,event,choice,outcome,characters={},events={},inferred=false,extra={}){
    const s=state(P),w=s.worldState;
    // 각 사건의 결과는 별도로 보존하고 현재 상태만 갱신한다.
    if(s.ifHistory.some(r=>r.route===route&&r.event===event))return;
    const changes=worldPatch(P,{...extra,characters:{...extra.characters,...characters},events:{...extra.events,...events}});
    extendWorld(P);
    s.ifHistory.push({route,event,choice,outcome,age:inferred?null:P.age,chapter:E.story[s.index]?.chapter??null,inferred,changes});
  }
  // Keep node IDs and indices stable; compose independent outcomes after legacy variants.
  const usoppVariants={
    nami_leaves:{body:"나미가 고잉 메리호를 몰고 떠났다. 조로가 그녀를 뒤쫓아 간다."},
    cocoyashi:{body:"조로와 다시 만났다. 나미가 아론에게 지배당하는 마을을 구하기 위해 돈을 모아 왔다는 사실을 알게 된다."},
    arlong_crew:{body:"조로, 상디와 함께 어인 해적단을 막아선다."},
    dreams:{title:"네 개의 꿈",body:"루피, 조로, 나미, 상디가 배 위에서 각자의 꿈을 다짐한다.",tags:["luffy"]},
    gl_franky_family:{body:"프랑키 패밀리가 배 수리 비용을 훔쳤다. 일당은 돈을 되찾으러 프랑키 하우스로 향한다."},
    gl_usopp_duel:{title:"선장의 결단",body:"메리호를 더 이상 수리할 수 없다는 소식을 동료들에게 전한다. 모두 아쉽지만 새 배를 구하기로 한다.",effect:{happiness:-3},sdId:"luffy"},
    gl_flag:{body:"로빈이 자신을 포기하려 한다. 당신의 신호에 상디가 세계정부의 깃발을 불태운다. 로빈은 살아가고 싶다는 마음을 드러낸다."},
    gl_usopp_return:{title:"새로운 배의 출항 준비",body:"동료들이 써니호에 짐을 싣고 다음 항해를 준비한다.",effect:{bond:2}},
    gl_reunion:{body:"각자의 섬에서 수련을 마친 동료들이 써니호로 돌아온다. 더 강해진 일곱 동료와 다시 만났다."},
    nw_zou_depart:{body:"조로·로빈·프랑키는 와노쿠니로 향하고 나미·쵸파·브룩·페드로와 몰래 승선한 캐럿은 홀케이크로 갑니다."},
    eb_feast:{title:"거인들의 연회",body:"거인들의 술잔은 배만 하다. 도리와 브로기가 리틀 가든에서의 모험을 떠올리며 건배한다.",tags:[],choices:[{label:"거인들과 함께 건배한다",effect:{happiness:5,bond:3}},{label:"상디의 요리를 거인들과 나눈다",effect:{health:10,bond:2}}]},
    eb_nightmare:{body:"악몽에서 태어난 괴물이 거인족 아이들에게 다가간다. 나미와 로빈이 아이들을 데리고 물러나는 동안 길을 막는다."},
    ff_usopp:{title:"반 오거의 저격",body:"반 오거가 순간이동하며 사각을 노린다. 프랑키가 엄호 사격을 퍼붓고 조로가 동료들의 퇴로를 지킨다.",tags:["franky"],choices:[{label:"프랑키에게 적의 위치를 알려 준다",effect:{bond:4}},{label:"동료들이 엄호할 틈을 만든다",effect:{happiness:3,bond:2}}],world:{events:{vanAugurRepelled:true}}},
    ff_yasopp:{title:"야솝과의 만남",body:"야솝에게 시롭 마을에서 만났던 아들의 이야기를 전한다.",tags:["shanks"],choices:[{label:"시롭 마을에서의 기억을 전한다",effect:{bond:2}}]},
    ep_memories:{body:"나미가 해도를 펼친다. 로빈은 여행의 기록을 정리하고 브룩이 지난 모험을 노래한다. 모두가 여기까지 함께 왔음을 실감한다."},
    ep_dreams:{body:"조로는 검을 정리하고 상디는 새로운 식재료를 찾는다. 브룩은 라분에게 돌아갈 노래를 생각한다."}
  };
  const elbafUsoppVariants={
    eb_loki:{body:"우솝을 엘바프에 내려 준 뒤 로키를 만난다. 로키는 겁에 질려 소리 지르는 사람이 없어서 대화가 잘 통한다며 웃는다. 샹크스와 거인들의 이야기를 차분히 들을 수 있었다.",effect:{knowledge:4}},
    eb_feast:{title:"IF — 유난히 평화로운 연회",body:"상디가 음식을 차린다. 거짓말 대회도, 괴물 소동도 일어나지 않는다. 나미는 식비를 계산하다가 한 사람 몫의 식량이 남는다는 사실에 미소 짓는다. 일당은 그 어느 때보다 편하게 쉬었다.",tags:["sanji"],choices:[{label:"마음껏 먹고 쉰다",effect:{health:20,happiness:10}},{label:"남은 식량을 다음 항해에 비축한다",effect:{health:12,money:500000,bond:5}}]},
    eb_nightmare:{...usoppVariants.eb_nightmare},
    eb_if_depart:{title:"IF — 저격수 없는 써니호",body:"로키와 거인들에게 작별을 고한다. 우솝은 엘바프에서 거인들과 지내기로 한 채 부두에 남았다. 써니호는 가벼워진 짐과 풍족한 식량 덕분에 순조롭게 출항한다. 로키에게 함께할지 물어본다.",effect:{health:10,happiness:8,bond:3}},
    ff_clue:{title:"IF — 무서울 정도로 순조로운 항해",body:"나미가 놀랄 만큼 정확하게 항로를 잡고 프랑키는 남은 재료로 써니호를 정비했다. 로빈은 엘바프에서 가져온 사본에서 마지막 붉은 돌의 단서를 찾아낸다. 항해가 너무 잘 풀려 모두 어리둥절하다.",effect:{knowledge:8,health:12,happiness:8,money:1000000}},
    ff_usopp:{title:"IF — 프랑키 VS 반 오거",body:"반 오거가 순간이동으로 저격을 시도한다. 프랑키가 준비해 둔 자동 포대의 일제 사격으로 사각을 없애 버리자 반 오거는 순식간에 물러난다. 일당은 별다른 부상 없이 다음 전장으로 향한다.",tags:["franky"],choices:[{label:"프랑키에게 엄지를 들어 보인다",effect:{health:8,happiness:6,bond:5}}],world:{events:{vanAugurRepelled:true}}},
    ff_yasopp:{title:"IF — 야솝에게 전한 소식",body:"야솝이 아들의 행방을 묻는다. 당신은 우솝을 엘바프에 내려 줬다고 대답한다. 야솝은 잠시 멍하니 있다가 아들이 꿈꾸던 거인의 나라에 도착했다며 웃는다. 빨간 머리 해적단과의 연회는 뜻밖에도 화기애애하게 이어진다.",tags:["shanks"],choices:[{label:"엘바프에서 잘 지내고 있을 거라고 말한다",effect:{happiness:5,bond:4}}]},
    ff_king:{body:"우솝을 엘바프에 내려 준 뒤 모든 일이 이상할 만큼 순조로웠다. 마침내 마지막 섬에 도달한 당신은 56억 베리의 현상금과 해적왕의 칭호를 얻는다. 나미는 이번 항해의 결산이 역대 최고라며 웃는다."},
    ep_memories:{body:"나미가 해도를 펼치고 로빈이 여행의 기록을 정리한다. 브룩은 엘바프에서 우솝을 내려 준 뒤 이상하리만큼 잘 풀렸던 항해를 노래한다. 모두 크게 웃는다."},
    ep_dreams:{...usoppVariants.ep_dreams}
  };
  function changedStory(P,node){
    const w=state(P).worldState,abandoned=w?.events?.usoppAbandoned===true;
    const elbafAbandoned=w?.events?.usoppElbafAbandoned===true;
    if(node.id==="eb_land"&&!abandoned&&!elbafAbandoned&&active(P).some(n=>n.name==="우솝")){
      node={...node,body:node.body+" 우솝은 꿈에 그리던 엘바프에 도착했다며 감격한다. 선장인 당신은 갑자기 우솝을 향해 입을 연다.",tags:["Put it down","usopp"],choices:[
        {label:"우솝과 함께 엘바프를 모험한다",desc:"기존 이야기대로 진행한다."},
        {label:"[IF] 뭐하는 거야 우솝? 엘바프 왔잖아, 내려.",desc:"우솝을 엘바프에 남겨 두고 나머지 동료들과 항해한다.",effect:{health:5,happiness:5},ifChange:{route:"usopp_elbaf_abandoned",world:{events:{usoppElbafAbandoned:true},characters:{usopp:{alive:true,everJoined:true,location:"엘바프",crew:"former"}},companions:{usopp:{kind:"former",present:false}}}}}
      ]};
    }
    if(elbafAbandoned&&elbafUsoppVariants[node.id])node={...node,...elbafUsoppVariants[node.id]};
    const stolen=w?.characters?.ace?.deathEvent==="revenge_battle";
    const aceAlive=w?.events?.aceRescue==="survived"&&w?.characters?.ace?.alive===true;
    if(abandoned){
      if(usoppVariants[node.id])node={...node,...usoppVariants[node.id]};
      for(const key of ["away","returning"])if(node[key]?.includes("우솝"))node={...node,[key]:node[key].filter(name=>name!=="우솝")};
      if(node.join==="우솝")node={...node,join:undefined};
    }
    if(stolen||aceAlive){
      if(node.id==="nw_mmera")node={...node,fruitAvatar:null,title:stolen?"검은수염에게 넘어간 이글이글 열매":"콜로세움의 함정",body:stolen?"드레스로자에 도착해 검은수염이 에이스를 죽인 뒤 이글이글 열매까지 빼앗았다는 소식을 확인한다. 콜로세움의 경품에 형의 열매는 없다.":"에이스가 살아 있으므로 이글이글 열매는 콜로세움에 없다. 도플라밍고의 대회는 당신을 붙잡아 두기 위한 함정이다.",choices:[{label:"정체를 숨기고 대회에 참가한다",effect:{combat:2}},{label:"동료들과 작전을 논의한다",effect:{bond:3}}]};
      if(node.id==="nw_sabo")node={...node,body:stolen?"사보와 재회했다. 에이스를 구출했지만 검은수염에게 형과 열매를 빼앗겼다고 전한다. 사보는 열매 없이도 형제의 뜻을 이어가겠다고 말한다.":"사보와 재회했다. 에이스도 살아 있다는 소식을 전한다. 사보는 당신 대신 루시로 출전해 혁명군의 임무를 이어가겠다고 한다."};
    }
    if(node.id==="nw_sugar"&&abandoned){
      // No sniper to stop Sugar. This is a deterministic story ending, not a retryable battle.
      return {...node,title:"IF — 슈거에게 패배",body:"슈거의 능력에 로빈과 톤타타족의 작전이 실패한다. 당신도 슈거의 손에 닿아 장난감으로 변한다. 동료들은 당신의 존재를 잊고, 누구도 슈거를 쓰러뜨리지 못한다. 해적왕을 향한 모험은 여기서 끝났다.",tags:["sugar"],sdId:"sugar",choices:undefined,effect:undefined,world:undefined,gameOver:{type:"슈거의 능력에 의한 패배",detail:"드레스로자에서 슈거의 하비하비 열매 능력으로 장난감이 되었다. 우솝이 동료가 아니었기에 구조되지 못하고 모험이 끝났다.",unavoidable:true}};
    }
    if(node.id==="nw_sugar"&&(stolen||aceAlive)){
      const fruitBody=stolen?"이글이글 열매는 검은수염이 가져갔기에 사보는 끝내 열매를 얻지 못한다.":"이글이글 열매는 생존한 에이스의 것이므로 사보는 열매를 얻지 않는다.";
      node={...node,body:"우솝이 슈거를 기절시키자 장난감들이 사람으로 돌아옵니다. "+fruitBody,world:{...node.world,characters:{...node.world?.characters,sabo:{alive:true,fruit:null},...(stolen?{blackbeard:{possessedFruit:"이글이글 열매"}}:{})},events:{...node.world?.events,...(stolen?{meraMeraOwner:"blackbeard",saboMissedFruit:true}:{meraMeraOwner:"ace"})}}};
    }
    if(stolen&&node.id==="nw_reverie")node={...node,body:node.body+" 추가 보도에 따르면 코브라 왕을 구하려던 사보도 세계정부의 공격으로 사망했다. 이글이글 열매를 빼앗긴 형제의 비보에 당신은 말을 잃는다.",tags:[...new Set([...(node.tags||[]),"sabo"])],newsText:"세계회의 — 사보 사망",effect:{...node.effect,happiness:-18},world:{...node.world,characters:{...node.world?.characters,sabo:{alive:false,fruit:null,location:"성지 마리조아",deathCause:"세계정부",deathEvent:"reverie"}},events:{...node.world?.events,saboDiedAtReverie:true}}};
    if(stolen&&node.id==="fw_sabo")node={...node,title:"사보가 남긴 뜻",body:"혁명군의 코알라가 세계회의에서 숨진 사보의 마지막 뜻을 전한다. 당신은 형의 의지를 기억하며 혁명군과 함께 사람들을 지키기로 한다.",tags:["koala"],effect:{bond:4,happiness:-2}};
    if(aceAlive&&["gl_brothers","nw_tama","nw_yamato"].includes(node.id)){
      const bodies={gl_brothers:"에이스가 살아 돌아왔다는 소식에 안도한다. 어린 시절 사보와 에이스와 나눴던 맹세를 떠올린다.",nw_tama:"오타마에게 에이스가 살아 돌아왔다는 소식을 전한다. 오타마는 언젠가 다시 만날 약속을 기억한다.",nw_yamato:"야마토가 에이스와 웃었던 날을 이야기한다. 당신은 에이스가 검은수염의 추격에서도 살아 돌아왔다고 전한다."};
      node={...node,body:bodies[node.id],effect:node.id==="gl_brothers"?{happiness:5}:node.effect};
    }
    if(state(P).worldState?.events?.childhoodBrothers&&["gl_brothers","nw_sabo"].includes(node.id))node={...node,body:node.body+" 콜보산에서 세 사람이 잔을 나누며 자유로운 바다를 약속했던 날이 다시 떠오른다."};
    return node;
  }
  // Ending submenus keep the original final node and cursor for save compatibility.
  const finaleBack={label:"다른 미래를 선택한다",endingMenu:"main"};
  function loveCandidates(P){
    const npcs=P.npcs||[],sp=npcs.find(n=>n.id===P.spouseId&&n.alive),lv=npcs.find(n=>n.id===P.saga?.loverId&&n.alive&&n.role==="연인");
    const existing=sp||lv;
    return npcs.filter(n=>(n.canonId==="nami"||n.storyCrew&&n.name==="나미")&&n.alive&&n.age/(n.scale||1)>=18&&P.age>=18&&(!existing||existing.id===n.id)&&!n.bloodRelative&&!A.bloodRelative?.(n));
  }
  function hancockEndingAllowed(P){
    const npcs=P.npcs||[],existing=npcs.find(n=>n.id===P.spouseId&&n.alive)||npcs.find(n=>n.id===P.saga?.loverId&&n.alive&&n.role==="연인");
    const n=npcs.find(n=>n.dialogueProfile==="hancock"||n.canonId==="hancock"||n.name==="보아 핸콕");
    return P.age>=18&&state(P).worldState?.characters?.hancock?.alive!==false&&n?.alive!==false&&(!existing||existing===n);
  }
  function settlementPlaces(P){
    return (A.settlements?.(P)||[]).filter(x=>x?.name&&x?.sea);
  }
  function endingNode(P,base){
    const menu=state(P).endingMenu;
    if(menu==="love"){
      const candidates=loveCandidates(P);
      return {...base,title:"사랑하는 사람과 함께",body:"긴 모험을 마친 뒤, 나미와 핸콕 중 누구와 새로운 삶을 시작할까?",choices:[...candidates.map(n=>({label:"나미와 함께한다",desc:"나미와 사랑을 이루고 새로운 삶을 시작한다.",ending:"love",partnerId:n.id,effect:{happiness:8}})),...(hancockEndingAllowed(P)?[{label:"핸콕과 함께한다",desc:"핸콕과 연인이 되어 아마존 릴리에서 새로운 삶을 시작한다.",ending:"love",partnerRoute:"hancock"}]:[]),finaleBack]};
    }
    if(menu==="settle"){
      const seas=[...new Set(settlementPlaces(P).map(x=>x.sea))];
      return {...base,title:"평온한 일상 — 정착할 바다",body:"긴 모험을 마쳤다. 이제 어느 바다에서 남은 삶을 보내고 싶은가?",choices:[...seas.map(sea=>({label:sea,endingMenu:"settle:"+sea})),finaleBack]};
    }
    if(menu?.startsWith("settle:")){
      const sea=menu.slice(7);
      return {...base,title:"평온한 일상 — 정착할 장소",body:sea+"에서 앞으로 살아갈 장소를 선택한다.",choices:[...settlementPlaces(P).filter(x=>x.sea===sea).map(x=>({label:x.name,desc:x.country||sea,ending:"home",settlement:x.name,effect:{health:5}})),{label:"다른 바다를 선택한다",endingMenu:"settle"},finaleBack]};
    }
    return base;
  }
  // Film episodes use a side cursor: never insert nodes into the numbered main-story array.
  const goldCrew=["상디","나미","쵸파","브룩"];
  const goldNodes=[
    {id:"film_gold_arrive",title:"황금으로 빛나는 그랑 테소로",body:"바르톨로메오의 배에서 먼저 떠났던 써니호 일행과 연락이 닿는다. 조우로 가기 전, 모두 거대한 카지노 선박 그랑 테소로에 들른다. 입항을 축하하는 공연과 함께 금가루가 쏟아지고, 접객원 바카라가 VIP 손님으로 맞이한다.",choices:[{label:"카지노를 둘러본다",effect:{happiness:2}},{label:"황금 도시의 분위기를 살핀다",effect:{knowledge:2}}]},
    {id:"film_gold_casino",title:"VIP 카지노의 함정",body:"연이어 승리하던 일당 앞에 길드 테소로가 나타나 주사위 승부를 제안한다. 바카라의 럭키럭키 열매 능력에 행운을 빼앗겨 마지막 판에 패배한다. 테소로는 막대한 빚을 요구하고 조로를 황금으로 구속해 인질로 잡는다.",tags:["Baccarat","Film Gold"],sdId:"tesoro",effect:{happiness:-3}},
    {id:"film_gold_carina",title:"괴도 카리나의 제안",body:"나미의 옛 지인 카리나가 접근한다. 테소로의 금고를 털어 빚을 갚고 조로를 구하자는 계획이다. 도시를 둘러보던 일당은 빚 때문에 자유를 빼앗긴 사람들을 만난다.",tags:["Film Gold","Carina"],choices:[{label:"카리나의 계획에 협력한다",effect:{knowledge:3}},{label:"조로와 시민들을 반드시 구하겠다고 약속한다",effect:{bond:3}}]},
    {id:"film_gold_vault",title:"황금 금고 침입 작전",body:"프랑키와 함께 시설 내부로 잠입하고, 나미와 카리나는 다른 일행을 이끈다. 경비를 따돌리지만 테소로는 이미 일당의 움직임을 알고 있었다. 금고 침입은 그가 준비한 함정이었다.",choices:[{label:"프랑키와 함께 돌파한다",effect:{combat:2,health:-3}},{label:"시설의 구조를 파악하며 이동한다",effect:{knowledge:3}}]},
    {id:"film_gold_prison",title:"황금에 갇힌 사람들",body:"프랑키와 함께 지하에 떨어진다. 도망칠 수 없는 채 갇힌 사람들에게 테소로의 지배와 과거를 듣는다. 금가루를 씻어 내면 능력에서 벗어날 수 있다는 단서를 얻고, 바닷물을 공급하는 통로를 찾아 나선다.",effect:{bond:2,knowledge:2}},
    {id:"film_gold_execution",title:"조로의 공개 처형",body:"테소로는 중앙 무대에서 조로를 처형하려 한다. 카리나가 배신한 것처럼 보이지만, 그것은 테소로의 눈을 속이기 위한 작전이었다. 루피와 프랑키가 바닷물 통로를 열자 분수에서 바닷물이 쏟아져 시민들과 동료들이 황금의 속박에서 풀려난다.",effect:{bond:4}},
    {id:"film_gold_baccarat",title:"럭키럭키 열매 — 바카라",body:"시민들을 구하러 달려가던 당신 앞에 바카라가 나타난다. 손에 닿는 사람의 행운을 빼앗는 능력 탓에 뜻밖의 불운이 잇따른다. 나미와 우솝이 주변의 동전과 카지노 기계를 이용해 바카라의 행운을 소모시키는 동안, 빈틈을 노려 그녀를 제압하자.",tags:["Baccarat","Film Gold"],battle:{foe:"바카라",level:66,target:.68,nonlethal:true,win:"바카라의 행운이 바닥난 순간을 놓치지 않고 그녀를 제압했다."},effect:{combat:2,bond:2},world:{events:{baccaratDefeated:true}}},
    {id:"film_gold_officers",title:"황금 도시의 간부들",body:"일당은 다나카와 다이스에게 맞선다. 조로가 다시 검을 들고, 동료들은 시민들의 퇴로를 연다. 테소로는 거대한 황금 거인을 만들어 직접 나선다.",tags:["Film Gold","Tesoro"],effect:{combat:2}},
    {id:"film_gold_tesoro",title:"황금제 길드 테소로와의 결전",body:"황금 거인이 도시를 뒤흔든다. 테소로의 거대한 팔과 황금 공격을 돌파해 최후의 일격을 날릴 기회를 만들어야 한다.",tags:["Film Gold","Tesoro"],battle:{foe:"길드 테소로",level:87,target:.50,win:"황금 거인의 방어를 뚫고 마지막 필살기를 준비했다."},effect:{combat:2}},
    {id:"film_gold_clash",title:"필살기 충돌 — 황금제의 최후",body:"기어 4의 최후의 일격과 테소로의 거대한 황금 공격이 정면으로 맞부딪힌다. 동료들의 목소리가 들린다. 공격을 밀어붙여 황금의 벽을 부숴라!",tags:["Film Gold","Tesoro"],sdId:"tesoro_giant",sdPlayerId:"luffy_boundman",choices:[{label:"필살기로 맞선다",desc:"10초간 버튼 연타 · 실패하면 다시 도전"}]},
    {id:"film_gold_escape",title:"황금 도시에서의 탈출",body:"테소로는 해군 함대 쪽으로 날아가 체포된다. 카리나는 마지막까지 기지를 발휘해 그랑 테소로와 함께 떠나고, 일당은 무사히 탈출한다. 상디 일행은 예정대로 조우에 먼저 향하고, 당신은 바르톨로메오 일행과 함께 그 뒤를 따른다.",effect:{happiness:6,bond:3,health:8},world:{events:{filmGoldCompleted:true,tesoroDefeated:true}}}
  ].map(n=>({chapter:30,tags:["Film Gold"],...n}));
  function goldNode(P){
    const s=state(P);
    // Preserve the exact current scene of old saves; players not yet past the execution get the new battle.
    if(s.goldVersion!==2&&Number.isInteger(s.goldStep)&&s.goldStep>=0&&s.goldStep<10){if(s.goldStep>=7)s.goldStep++;s.goldVersion=2;}
    const n=goldNodes[s.goldStep];if(!n)return n;
    if(n.id==="film_gold_clash"&&(altRoute(P)||swordRoute(P)))return {...n,sdPlayerId:undefined,body:(swordRoute(P)?"검에 힘을 집중해":"자신의 능력과 무투술을 집중해")+" 테소로의 거대한 황금 공격과 정면으로 맞부딪힌다. 공격을 밀어붙여 황금의 벽을 부숴라!"};
    return altNode(P,n);
  }
  // Separate cursors keep all existing main story and childhood indices unchanged.
  const deadEndOffer={id:"film_dead_end_offer",chapter:13,title:"특수 루트 — 데드 엔드의 모험",body:"알라바스타를 떠난 메리호에 해적들의 비밀 항해 경주 소문이 전해진다. 나미는 상금 3억 베리에 눈을 반짝이고, 로빈은 위험한 경주라는 사실을 알려 준다.",tags:["Dead End Adventure"],choices:[{label:"데드 엔드 레이스에 참가한다",deadEnd:true,desc:"극장판 4기 특별 스토리"},{label:"자야로 향한다",desc:"기존 원작 스토리 진행"}]};
  const deadEndNodes=[
    {id:"film_dead_end_port",title:"해적들의 비밀 항구",body:"해적들이 가득한 항구의 술집에서 경주 참가 신청을 마친다. 전직 해군 장교 가스파데의 이름이 유력한 우승 후보로 오르내린다.",choices:[{label:"로빈에게 경주의 규칙을 듣는다",effect:{knowledge:2}},{label:"나미와 항로를 점검한다",effect:{bond:2}}]},
    {id:"film_dead_end_shuraiya",title:"해적 사냥꾼 슬라이어",body:"술집에서 가스파데의 부하들과 시비가 붙는다. 현상금 사냥꾼 슬라이어도 그들과 맞서고 있다. 가스파데는 나타나 슬라이어에게 자기 배에 타라고 권한다.",tags:["Shuraiya","Dead End Adventure"],battle:{foe:"가스파데 해적단의 부하",level:52,target:.75,nonlethal:true,win:"슬라이어와 함께 부하들을 물리쳤다."}},
    {id:"film_dead_end_start",title:"데드 엔드 레이스 개막",body:"수많은 해적선이 거친 바다로 출항한다. 직접 고잉 메리호를 조종해 암초와 경쟁 해적선을 피하자. 결승점을 향해 달리며 떠다니는 베리도 챙길 수 있다.",deadEndRace:true,choices:[{label:"고잉 메리호로 경주에 출전한다",desc:"3차선 해상 경주 · 좌우 이동 · 선체 3칸",deadEndPrep:1}]},
    {id:"film_dead_end_anaguma",title:"메리호에 나타난 오소리",body:"가스파데의 배에서 일하던 어린 오소리가 일당을 습격하려다 붙잡힌다. 병든 비에라에게 약을 구해 주려고 현상금을 노렸다는 사실을 듣는다.",tags:["Anaguma","Dead End Adventure"],choices:[{label:"쵸파에게 비에라를 도울 방법을 물어본다",effect:{bond:3},deadEndPrep:1},{label:"오소리에게 마음을 털어놓게 한다",effect:{happiness:2,bond:2}}]},
    {id:"film_dead_end_trap",title:"경주에 숨겨진 함정",body:"가스파데가 참가자들에게 거짓 항로를 알려 주었다는 사실을 깨닫는다. 해군의 공격을 피해 빠져나와 가스파데의 증기선을 추격한다.",choices:[{label:"나미와 함께 새로운 항로를 찾는다",effect:{knowledge:3},deadEndPrep:1},{label:"동료들과 힘을 합쳐 돌파한다",effect:{bond:3,health:-3}}]},
    {id:"film_dead_end_revenge",title:"슬라이어의 복수",body:"슬라이어는 과거 가스파데에게 가족을 잃었다고 밝힌다. 가스파데에게 맞섰지만 끈적한 사탕 능력 때문에 공격이 통하지 않는다. 일당은 그를 구하기 위해 나선다.",tags:["Shuraiya","Gasparde","Dead End Adventure"],effect:{bond:2}},
    {id:"film_dead_end_flour",title:"엿엿 열매의 약점",body:"가스파데의 몸에 공격이 닿아도 끈적한 사탕에 붙잡힌다. 상디는 밀가루를 가져와 그 몸을 굳히면 공격이 통할 것이라고 설명한다.",tags:["Gasparde","Dead End Adventure"],choices:[{label:"상디와 함께 밀가루를 충분히 준비한다",effect:{knowledge:2},deadEndPrep:1},{label:"밀가루를 챙겨 곧장 가스파데에게 맞선다",effect:{combat:1}}]},
    {id:"film_dead_end_gasparde",title:"가스파데 장군과의 결전",body:"밀가루로 끈적한 몸을 굳힌 가스파데에게 이제 공격이 통한다. 폭풍 속에서 슬라이어와 오소리, 비에라를 지키며 마지막 승부를 벌인다.",tags:["Gasparde","Dead End Adventure"],gaspardeBattle:true,choices:[{label:"가스파데의 돌진을 맞받아친다",desc:"타이밍 반격 · 두 원이 겹치는 순간 터치"}],world:{events:{gaspardeDefeated:true}}},
    {id:"film_dead_end_reunion",title:"다시 만난 남매",body:"비에라는 오소리가 슬라이어의 잃어버린 여동생 아델이라는 사실을 밝힌다. 남매는 오랜 세월 끝에 재회하고 일당은 그들의 새로운 출발을 축하한다.",tags:["Shuraiya","Anaguma","Dead End Adventure"],effect:{happiness:5,bond:3}},
    {id:"film_dead_end_finish",title:"상금보다 소중한 모험",body:"경주의 마지막까지 살아남은 메리호가 결승점에 다가가지만 해군이 나타난다. 나미는 아쉬워하지만 상금을 포기하고 일당은 무사히 바다로 향한다.",effect:{health:8,happiness:3},world:{events:{deadEndCompleted:true}}}
  ].map(n=>({chapter:13,tags:["Dead End Adventure"],...n}));
  function deadEndNode(P){
    const s=state(P),n=deadEndNodes[s.deadEndStep];if(!n)return n;
    if(n.id==="film_dead_end_gasparde")return {...n,body:n.body+"\n\n가시를 돋운 가스파데가 돌진한다! 두 원이 겹치는 순간 반격하자.\n준비 보너스: "+(s.deadEndPrep||0)+"/4"};
    return n;
  }
  const redOffer={id:"film_red_offer",chapter:33,title:"특수 루트 — 세계 최고의 가희",body:"와노쿠니를 떠나려던 중 우타가 에레지아에서 첫 공개 라이브 공연을 연다는 소식이 전해진다. 어린 시절 샹크스의 배에서 함께 놀았던 우타다. 그녀의 노래를 직접 들으러 갈까?",tags:["Film Red","Uta"],choices:[{label:"에레지아의 공연을 보러 간다",filmRed:true,desc:"극장판 필름 레드 특별 스토리"},{label:"에그헤드로 향한다",desc:"기존 원작 스토리 진행"}]};
  const redNodes=[
    {id:"film_red_arrive",title:"신시대",body:"폐허의 나라 에레지아에 모인 관객들 앞에서 우타가 노래한다. 오랜만에 재회한 그녀는 해적이 된 당신을 보고 놀란다.",tags:["Uta","Film Red"],choices:[{label:"어린 시절 나누었던 꿈을 이야기한다",redTrust:1,effect:{happiness:2}},{label:"노래가 대단하다고 칭찬한다",effect:{happiness:2}}]},
    {id:"film_red_dream",title:"해적이 없는 세상",body:"우타는 해적 때문에 고통받은 사람들의 이야기를 들려주며 당신에게 해적을 그만두라고 요구한다. 노래만으로 모두가 행복해질 수 있다고 믿고 있다.",tags:["Uta","Film Red"],choices:[{label:"우타의 마음은 이해하지만 자유를 빼앗아선 안 된다고 말한다",redTrust:1,effect:{bond:2}},{label:"해적을 그만둘 생각은 없다고 단호하게 말한다",effect:{knowledge:1}}]},
    {id:"film_red_world",title:"우타 월드",body:"관객은 노래를 듣는 순간 의식이 우타의 세계에 갇혔다. 현실의 몸은 잠들어 있다. 브룩과 동료들은 이 세계의 규칙을 파악하고 탈출 방법을 찾는다.",effect:{knowledge:3}},
    {id:"film_red_soldiers",title:"끝나지 않는 공연",body:"우타가 만든 음표 병사들이 일당을 가로막는다. 관객을 다치게 하지 않도록 병사들만 제압해야 한다.",battle:{foe:"우타 월드의 음표 병사",level:76,target:.72,nonlethal:true,win:"음표 병사들을 물리치고 동료들과 합류했다."},effect:{combat:1}},
    {id:"film_red_truth",title:"에레지아의 진실",body:"고든의 이야기를 통해 우타가 어린 시절 토트 무지카를 불러 에레지아가 멸망했으며 샹크스가 그 책임을 대신 짊어졌다는 사실을 알게 된다. 우타 역시 오랫동안 죄책감에 시달리고 있었다.",tags:["Elegia","Uta","Film Red"],choices:[{label:"그날의 잘못을 혼자 짊어지지 않아도 된다고 전한다",redTrust:1,effect:{bond:2}},{label:"관객을 구하는 방법부터 찾는다",effect:{knowledge:3}}]},
    {id:"film_red_shanks",title:"붉은 머리의 등장",body:"현실 세계에 샹크스 해적단이 도착한다. 쵸파는 우타가 먹은 잠들지 않는 버섯의 영향까지 해결해야 한다는 사실을 전해 듣고 치료 방법을 고민한다.",tags:["shanks","Film Red"],effect:{knowledge:2}},
    {id:"film_red_tot",title:"마왕 토트 무지카",body:"우타의 노래가 마왕 토트 무지카를 불러낸다. 두 세계에 걸쳐 존재하는 마왕에게는 한쪽 세계의 공격만으로 결정적인 피해를 줄 수 없다. 우솝과 야솝이 견문색으로 공격 타이밍을 맞춘다.",tags:["Tot Musica","Film Red"],effect:{bond:2}},
    {id:"film_red_sync",title:"두 세계의 공명",body:"",tags:["Tot Musica","Film Red"],redSync:true},
    {id:"film_red_last",title:"마지막 노래",body:"토트 무지카는 쓰러졌지만 관객은 여전히 우타 월드에 갇혀 있다. 우타는 자신의 남은 힘으로 마지막 노래를 부르려 한다. 현실에서는 샹크스가 우타를 지키고 있다.",tags:["Uta","Film Red"],redLast:true},
    {id:"film_red_end",title:"새로운 시대를 향해",body:"",tags:["Uta","Film Red"],redEnd:true}
  ].map(n=>({chapter:33,tags:["Film Red"],...n}));
  // Same saved redStep as the legacy minigame; migrate partial clears without replaying them.
  const RED_PATTERNS=[
    {id:"roar",name:"마왕의 포효",hint:"강력한 포효가 온다. 방어로 견디면 현실 측이 공격을 준비한다."},
    {id:"notes",name:"음표의 폭격",hint:"연속 공격 사이에 빈틈이 보인다. 공격으로 압박하거나 방어하자."},
    {id:"melody",name:"악몽의 선율",hint:"두 세계의 신호가 흐려진다. 견문색으로 공명을 복구하자."},
    {id:"regen",name:"마왕의 재생",hint:"재생을 시작한다. 공격으로 끊어야 한다."},
    {id:"collapse",name:"두 세계의 붕괴",hint:"전장이 흔들린다. 방어하지 않으면 큰 피해를 입는다."}
  ];
  function redFinalState(P){
    const s=state(P);
    if(s.redFinal?.version===1)return s.redFinal;
    const hits=Math.max(0,Math.min(3,Number(s.redHits)||0));
    return s.redFinal={version:1,phase:hits>=2?3:hits>0?2:1,shield:hits>=2?0:hits===1?50:100,sync:hits?65:0,turn:0,failures:0,misses:0,perfect:false,last:""};
  }
  const redPattern=f=>RED_PATTERNS[f.turn>=9&&f.turn%3===0?4:[0,2,1,3,1,0,2,3][f.turn%8]];
  const redReady=f=>f.sync>=60;
  const redCanSave=P=>state(P).redTrust>=Math.max(1,(state(P).worldState?.events?.utaChildMemory?1:2)-(state(P).redFinal?.perfect?1:0));
  // Trust and earlier choices improve the odds, but even a perfect route is not guaranteed.
  function redRescueChance(P){
    const s=state(P);
    return Math.min(90,35+10*Math.max(0,Math.min(3,s.redTrust||0))+
      (s.worldState?.events?.utaChildMemory?10:0)+(s.redFinal?.perfect?15:0));
  }
  function redNode(P){
    const s=state(P),n=redNodes[s.redStep];if(!n)return n;
    if(n.redSync){
      const f=redFinalState(P),pattern=redPattern(f),signal=state(P).worldState?.events?.usoppAbandoned?"프랑키":"우솝";
      if(f.phase===1)return {...n,title:"토트 무지카 — 1단계: 마왕의 압도",body:"두 세계에 걸쳐 존재하는 마왕의 분신이 밀짚모자 일당을 덮친다. 기존 전투 기술로 공격을 버티고 공명의 실마리를 확보하자. 현실에서는 샹크스가 또 하나의 분신을 상대하고 있다."+ (f.last?"\n\n"+f.last:""),battle:{foe:"토트 무지카의 분신",level:98,target:.67,nonlethal:true,powerAdjustment:Math.min(24,f.failures*8),win:"마왕의 공격을 버티며 두 세계의 공명에 성공했다."}};
      if(f.phase===3)return {...n,title:"토트 무지카 — 3단계: 두 세계의 마지막 일격",body:"방어막이 무너졌다. "+signal+"와 야솝이 두 세계의 공격 순간을 연결한다. 샹크스와 동시에 마지막 필살기를 날려야 한다."+(f.last?"\n\n"+f.last:""),choices:[{label:"합동 필살기를 발동한다",desc:"움직이는 게이지를 공명 구간에서 멈춘다.",redFinish:true}]};
      return {...n,title:"토트 무지카 — 2단계: 두 세계의 협공",body:"다음 공격: "+pattern.name+"\n"+pattern.hint+"\n\n"+(redReady(f)?"야솝의 신호가 도착했다. 지금 합동 공격을 할 수 있다!":"현실 세계의 공격 준비가 진행 중이다.")+(f.last?"\n\n지난 턴: "+f.last:""),choices:[
        {label:"전력으로 공격한다",desc:"재생을 끊거나 공격의 빈틈을 노린다",redAction:"attack"},
        {label:"동료들과 방어한다",desc:"강한 공격을 견디고 현실 측의 준비 시간을 번다",redAction:"guard"},
        {label:"견문색으로 신호를 맞춘다",desc:"공명 게이지를 빠르게 충전한다",redAction:"observe"},
        ...(redReady(f)?[{label:"두 세계의 합동 공격",desc:"방어막에 50 피해 · 공명 60 소모",redAction:"sync"}]:[])
      ]};
    }
    if(n.redLast)return {...n,choices:[{label:"우타의 마지막 노래를 지켜본다",desc:"극장판의 결말을 따른다"},...(redCanSave(P)?[{label:"[IF] 우타의 손을 붙잡는다",desc:`쵸파와 샹크스의 도움으로 우타를 구한다 · 성공 확률 ${redRescueChance(P)}%`,redRescue:true}]:[])]};
    if(n.redEnd){
      if(s.worldState.events.utaSaved)return {...n,title:"IF — 새로운 시대를 함께",body:"우타는 현실에서 쵸파의 치료를 받고 의식을 회복했다. 관객도 무사히 깨어났다. 샹크스와 화해한 우타는 이제 스스로 바다를 선택할 수 있게 되었다.",choices:[{label:"우타에게 써니호에 타자고 제안한다",join:"우타",redJoin:true,effect:{bond:3,happiness:5}},{label:"우타가 자신의 길을 찾도록 배웅한다",effect:{happiness:4}}]};
      if(s.worldState.events.utaRescueAttempted)return {...n,title:"IF — 닿지 못한 손",body:"쵸파와 샹크스가 끝까지 우타를 살리려 했지만, 몸은 이미 한계에 이르러 있었다. 관객들은 현실로 돌아왔지만 우타는 끝내 눈을 뜨지 못했다. 일당은 그녀의 노래를 기억하며 에그헤드로 향한다.",effect:{happiness:-4}};
      return {...n,body:"우타의 마지막 노래로 관객들이 현실에 돌아온다. 그러나 그녀는 샹크스의 품에서 돌아오지 못한다. 일당은 노래에 담긴 마음을 기억하며 에그헤드로 항해한다.",effect:{happiness:-4}};
    }
    return n;
  }
  function redAchievement(P,name){P.achievements ||= [];if(!P.achievements.includes(name))P.achievements.push(name);}
  function current(P){
    const s=state(P),base=E.story[s.index];
    if(s.earlyAceStep!==undefined){const node=earlyVoyage[s.earlyAceStep];if(!node)return node;if(node.id==="early_ace_pw_defeat"&&s.worldState?.events?.postWarCompanionLost==="deuce")return {...node,body:node.body+" 마스크드 듀스는 끝내 돌아오지 못했다."};if(node.id==="early_ace_pw_promise"&&s.worldState?.characters?.ace?.alive===false)return {...node,body:"에이스가 오타마와 야마토에게 남겼던 약속을 기억하며 와노쿠니로 향한다. 형 대신 약속을 지키기로 한다."};return node;}
    if(s.prologueStep!==undefined)return s.prologueStep===-1?prologueMenu:s.prologueStep===1&&!s.utaChildSeen?utaChild:altNode(P,prologue[s.prologueStep]);
    if(s.viviStep!==undefined)return altNode(P,E.viviSail[s.viviStep]);
    if(s.aceStep!==undefined){
      const a=E.aceAfter[s.aceStep];
      if(E.finalSaga&&a?.id==="if_ace_blackbeard_death")return {...a,title:"IF — 돌아오지 못한 형",body:"검은수염과 맞붙은 에이스의 소식이 끊겼다. 구조선을 보내 마지막으로 그의 퇴로를 확보할 수 있다. 원래 선택대로라면 에이스는 돌아오지 못한다.",choices:[{label:"구조선을 보내 에이스의 퇴로를 연다",desc:"구조 성공 확률 60% · 성공 여부와 관계없이 건강 -20",effect:{health:-20},aceRescueAttempt:true},{label:"전해진 소식을 받아들인다",effect:{happiness:-20}}]};
      return a;
    }
    if(s.worldState?.events?.aceRescue==="success"){
      if(base?.id==="gl_ace_death")return E.aceEscape;
      if(base?.id==="gl_war_end")return E.aceWarEnd;
    }
    if(s.deadEndStep!==undefined)return deadEndNode(P);
    if(s.goldStep!==undefined)return goldNode(P);
    if(s.redStep!==undefined)return redNode(P);
    if(!base)return base;
    if(E.finalSaga&&base.id==="gl_falling_ship"&&!s.deadEndDecided&&!(s.arrivedChapter>=14))return deadEndOffer;
    if(E.finalSaga&&base.id==="nw_egghead_arrive"&&!s.redDecided&&!(s.arrivedChapter>=34))return redOffer;
    if(E.finalSaga&&base.id==="nw_dress_depart")return {...base,title:"특수 루트 — 다음 항로",body:"드레스로자를 떠나 바르톨로메오의 배로 항해한다. 조우로 곧장 갈 수도 있고, 거대한 황금 카지노 선박 그랑 테소로에 들를 수도 있다.",choices:[{label:"조우로 향한다",desc:"기존 원작 스토리 진행"},{label:"그랑 테소로로 향한다",desc:"극장판 필름 골드 특별 스토리",filmGold:true}]};
    if(base.id==="coby_farewell"&&!s.swordPathChosen&&active(P).some(n=>n.name==="조로"))return swordOffer;
    if(base.id==="ep_ending")return endingNode(P,base);
    if(base.id==="gl_timeskip"&&!s.trainingComboDone)return altNode(P,E.trainingCombo);
    if(["nw_yonko","nw_elbaf_depart"].includes(base.id))return {...base,body:base.body+" 출항을 준비하며 짧은 자유시간이 생겼다.",choices:freeOptions(P,"징베")};
    const variant=base.ifVariants?.find(v=>meets(P,v.when));
    const node=swordNode(P,altNode(P,changedStory(P,variant?{...base,...variant.patch,ifCallback:variant.when}:base)));
    if(node.choices?.some(o=>o.requiresWorld))return {...node,choices:node.choices.filter(o=>meets(P,o.requiresWorld))};
    return node;
  }
  function worldCharacter(P,id){ensureIF(P);return state(P).worldState.characters[id]||null;}
  function ifSummary(P){
    ensureIF(P);
    const s=state(P),w=s.worldState;
    const v=w.events.viviBoarding,a=w.events.aceRescue;
    const entries=[];
    if(w.events.earlyAceVoyage)entries.push("에이스와 함께 출항: "+({spade:"스페이드 해적단",independent:"독립하여 밀짚모자 해적단 창단",whitebeard:"흰수염 해적단",captured:"에이스 체포",victory:"불과 고무의 형제",rescued:"새로운 시대의 형제",lost:"지켜내지 못한 약속",player_dead:"이루지 못한 꿈"}[w.events.earlyAceVoyage]||w.events.earlyAceVoyage));
    if(w.events.gomuRefused)entries.push("고무고무 열매 미섭취"+(w.events.alternateFruit?" · "+w.events.alternateFruit+" 섭취":"")+(w.events.altFruitElbafDeath?" · 엘바프에서 이무에게 패배하여 사망":""));
    if(w.characters.vivi.everJoined&&["accepted","returned"].includes(v))entries.push("비비 승선 제안: "+({accepted:"승선 중",returned:"승선 후 왕국 귀환"}[v]));
    if(w.characters.ace.rescuedAtMarineford&&["success","revenge","completed","survived"].includes(a))entries.push("에이스 구출: "+({success:"구출 성공 · 생존",revenge:"구출 성공 · 검은수염 추적 중",completed:"구출 성공 · 이후 검은수염과의 전투에서 사망",survived:"구출 성공 · 검은수염 추격에서도 생환"}[a]));
    if(w.characters.vivi.everJoined&&w.events.viviSignalSeen)entries.push("비비의 표식 — 후속 사건 확인");
    if(w.events.usoppElbafAbandoned)entries.push("뭐하는 거야 우솝? 엘바프 왔잖아, 내려. — 엘바프에서 하선 · 밀짚모자 일당의 순조로운 항해");
    if(w.events.usoppAbandoned)entries.push("우솝을 버리고 가기: "+(w.events.playerDefeatedBySugar?"드레스로자에서 슈거에게 패배 · 장난감이 되어 모험 종료":"시롭 마을에서 미승선"));
    if(w.characters.ace.deathEvent==="revenge_battle")entries.push("이글이글 열매: 검은수염이 탈취"+(w.events.saboDiedAtReverie?" · 사보 세계회의에서 사망":w.events.saboMissedFruit?" · 사보 미획득":""));
    if(w.events.postWarPayback)entries.push("뒤처리 전쟁: "+(w.events.postWarPayback==="won"?"승리":"패배")+(w.events.postWarRematchWon?" · 재결전 승리":""));
    if(w.events.postWarCompanionLost==="deuce")entries.push("뒤처리 전쟁 — 마스크드 듀스 사망");
    if(w.events.postWarPath)entries.push("새로운 깃발: "+(w.events.postWarPath==="family"?"흰수염 해적단 재건":"독립 해적단 창단"));
    if(w.events.postWarComplete)entries.push("가족의 깃발 아래 — 해적왕 달성");
    if(w.events.swordPath)entries.push("검사의 길 — 조로에게 검술을 배움");
    for(const r of s.ifHistory)if(r.outcome==="success"&&!["vivi_boarding","ace_rescue","usopp_abandoned","usopp_elbaf_abandoned","alternate_fruit","sword_path",EA].includes(r.route))entries.push(r.choice+" — "+r.event);
    const summary=entries.length?"\n\nIF 선택 기록\n"+entries.join("\n"):"";
    return summary+(w.fleet?"\n\n밀짚모자 대선단: "+w.fleet.ships+"개 선단 · "+w.fleet.members.toLocaleString()+"명 (별도 동맹)":"");
  }
  function progress(P){
    ensureIF(P);
    const s=state(P),node=current(P),chapter=node?.chapter??E.chapters.length-1;
    if(s.earlyAceStep!==undefined)return {episode:s.earlyAceStep>=earlyIndex("pw_funeral")?"흰수염 해적단 IF — 새로운 시대":s.earlyAceStep<earlyIndex("moby")?"스페이드 해적단 IF":s.earlyAceStep<earlyIndex("capture")?"흰수염 해적단 IF":"정상전쟁 IF",region:P.place?.sea||"위대한 항로",percent:s.earlyAceEnding?100:Math.round(100*s.earlyAceStep/(earlyVoyage.length-1)),crew:active(P).length,changes:1};
    if(s.redStep!==undefined||node?.id==="film_red_offer")return {episode:"특수 루트 — 필름 레드",region:"신세계",percent:Math.round(100*(s.redStep??0)/redNodes.length),crew:active(P).length,changes:new Set(s.ifHistory.filter(r=>r.outcome==="success").map(r=>r.route)).size};
    if(s.deadEndStep!==undefined||node?.id==="film_dead_end_offer")return {episode:"특수 루트 — 데드 엔드의 모험",region:"그랜드 라인 전반부",percent:Math.round(100*(s.deadEndStep??0)/deadEndNodes.length),crew:active(P).length,changes:new Set(s.ifHistory.filter(r=>r.outcome==="success").map(r=>r.route)).size};
    if(s.goldStep!==undefined)return {episode:"특수 루트 — 필름 골드",region:"신세계",percent:Math.round(100*s.goldStep/goldNodes.length),crew:active(P).length,changes:new Set(s.ifHistory.filter(r=>r.outcome==="success").map(r=>r.route)).size};
    if(s.prologueStep!==undefined)return {episode:"유년기 프롤로그",region:"이스트 블루",percent:Math.round(100*Math.max(0,s.prologueStep)/prologue.length),crew:0,changes:altRoute(P)?1:0};
    const list=E.story.filter(n=>n.chapter===chapter&&(!n.requiresWorld||meets(P,n.requiresWorld)));
    const done=list.filter(n=>nodeIndex(n.id)<s.index).length;
    const changes=new Set(s.ifHistory.filter(r=>r.outcome==="success").map(r=>r.route)).size;
    return {episode:E.chapters[chapter],region:chapter<7?"이스트 블루":chapter<28?"그랜드 라인 전반부":chapter===28?"해저 왕국":"신세계",percent:Math.round(100*done/Math.max(1,list.length)),crew:active(P).length,changes};
  }
  function active(P){return (P.npcs||[]).filter(n=>n.alive&&n.storyCrew&&!n.storyAway);}
  function eligible(P){return E.general.filter(g=>(g.id!=="free_time"||freeRest.has(current(P)?.id)||state(P).pending==="free_time")&&(!g.requires||active(P).some(n=>n.name===g.requires))&&(!g.crew||active(P).length>=g.crew));}
  function options(P,g){const opts=g.id==="free_time"?freeOptions(P):[...g.options.filter(o=>!o.crew||active(P).length>=o.crew),...(swordRoute(P)&&g.id==="zoro"?[{label:"조로와 검술 대련",desc:"검을 맞대어 자세를 다듬는다.",effect:{sword:4,health:-3,bond:1}}]:[])];return altRoute(P)?opts.map(o=>({...altOption(o),...(g.id==="treasure"&&o.effect?.fruitMastery?{label:"밧줄을 던져 건져 올린다",effect:{...o.effect,fruitMastery:0}}:{})})):opts;}
  function ready(P){
    const s=state(P),node=current(P);
    if(!node)return null;
    if(s.earlyAceStep!==undefined){prepareEarlyAce(P,node);return node;}
    if(s.prologueStep!==undefined){prepareChild(P,node);return node;}
    if(node.id!=="film_dead_end_offer")A.place(P,s.deadEndStep!==undefined?"데드 엔드 레이스 항구":s.redStep!==undefined?"에레지아":s.goldStep!==undefined?"그란 테소로":locations[node.chapter]);
    if(node.rest){
      const pool=eligible(P);
      let g=pool.find(x=>x.id===s.pending);
      if(!g){
        if(freeRest.has(node.id))g=pool.find(x=>x.id==="free_time");
        else {const regular=pool.filter(x=>!["free_time","training","fruit","zoro"].includes(x.id));const fresh=regular.filter(x=>!s.seen.includes(x.id));g=A.pick(fresh.length?fresh:regular);}
        s.pending=g.id;
      }
      return altRoute(P)?{...g,body:altWords(g.body)}:g;
    }
    return node;
  }
  function initialize(P,choosePrologue=false){
    P.story={version:2,index:0,pending:null,seen:[],attempts:0,arrivedChapter:0,growth:{mentors:{},insights:{}}};
    P.flags.storyMode=true; P.canonId="luffy";
    P.flags.rankingChallenge=false;
    P.age=17;P.ageBand="청소년기";P.name="몽키 D. 루피";P.gender="남성";P.race="인간";
    P.parents="가프·다단의 보호 아래 성장";P.family="해적을 꿈꾸는 소년";
    P.parentProfile={occupation:"혁명가",rank:"혁명군 총사령관",wealth:"미상"};
    P.birthYear=1505;P.canonSeen={};P.money=0;P.health=85;P.happiness=65;P.knowledge=8;P.relationship=35;P.bounty=0;P.bountyIssued=false;
    P.npcs=[];P.fruit=null;P.fruitCount=0;P.abilities=[];P.haki=[];
    if(choosePrologue)P.story.prologueStep=-1;
    A.place(P,locations[0]);ensureIF(P);
    if(choosePrologue){P.story.prologueStep=-1;P.age=7;P.ageBand="아동기";P.job="아이";P.status="민간인";P.careerTrack=null;P.rankTitle="";P.rankLevel=0;P.combat=6;P.fruitMastery=0;P.hakiLv={};P.crew=null;P.ship=null;P.vessel=null;P.focus="운동";}
    else {A.career(P);A.fruit(P);P.combat=30;P.fruitMastery=8;P.flags.storyStrawHat=true;P.crew="밀짚모자 해적단";P.focus="운동";A.ship(P,"작은 배");}
  }
  function valid(P){const s=P?.story;return !!s&&s.version===2&&Number.isInteger(s.index)&&s.index>=0&&s.index<=E.story.length&&(s.deadEndStep===undefined||(E.finalSaga&&E.story[s.index]?.id==="gl_falling_ship"&&s.deadEndDecided===true&&Number.isInteger(s.deadEndStep)&&s.deadEndStep>=0&&s.deadEndStep<deadEndNodes.length&&Number.isInteger(s.deadEndPrep)&&s.deadEndPrep>=0&&s.deadEndPrep<=4&&s.goldStep===undefined&&s.redStep===undefined&&s.prologueStep===undefined&&s.viviStep===undefined&&s.aceStep===undefined&&s.earlyAceStep===undefined))&&(s.goldStep===undefined||(E.finalSaga&&E.story[s.index]?.id==="nw_dress_depart"&&Number.isInteger(s.goldStep)&&s.goldStep>=0&&s.goldStep<goldNodes.length&&Array.isArray(s.goldAway)&&s.goldAway.every(n=>goldCrew.includes(n))&&Number.isInteger(s.goldAttempts)&&s.goldAttempts>=0&&s.goldAttempts<=4&&s.prologueStep===undefined&&s.viviStep===undefined&&s.aceStep===undefined&&s.earlyAceStep===undefined))&&(s.prologueStep===undefined||s.index===0&&Number.isInteger(s.prologueStep)&&s.prologueStep>=-1&&s.prologueStep<prologue.length&&s.viviStep===undefined&&s.aceStep===undefined)&&(s.earlyAceStep===undefined||(s.index===0&&s.prologueStep===undefined&&s.viviStep===undefined&&s.aceStep===undefined&&Number.isInteger(s.earlyAceStep)&&s.earlyAceStep>=0&&s.earlyAceStep<earlyVoyage.length&&!!s.worldState?.events?.earlyAceVoyage&&(!s.earlyAceEnding||earlyVoyage[s.earlyAceStep].end===s.earlyAceEnding)))&&(s.redStep===undefined||(E.finalSaga&&E.story[s.index]?.id==="nw_egghead_arrive"&&s.redDecided===true&&Number.isInteger(s.redStep)&&s.redStep>=0&&s.redStep<redNodes.length&&Number.isInteger(s.redTrust)&&s.redTrust>=0&&s.redTrust<=3&&Number.isInteger(s.redHits)&&s.redHits>=0&&s.redHits<=3&&Number.isSafeInteger(s.redTurn)&&s.redTurn>=0&&s.goldStep===undefined&&s.prologueStep===undefined&&s.viviStep===undefined&&s.aceStep===undefined&&s.earlyAceStep===undefined))&&Array.isArray(s.seen)&&s.seen.every(id=>E.general.some(g=>g.id===id))&&Number.isInteger(s.attempts)&&s.attempts>=0&&s.attempts<=2&&(s.viviStep===undefined||(E.story[s.index]?.id==="gl_robin_join"&&Number.isInteger(s.viviStep)&&s.viviStep>=0&&s.viviStep<E.viviSail.length))&&(s.aceStep===undefined||(E.story[s.index]?.id==="gl_brothers"&&Number.isInteger(s.aceStep)&&s.aceStep>=0&&s.aceStep<E.aceAfter.length&&["success","revenge"].includes(s.worldState?.events?.aceRescue)))&&(s.ifHistory===undefined&&s.worldState===undefined||Array.isArray(s.ifHistory)&&s.worldState&&typeof s.worldState.characters?.ace?.alive==="boolean"&&typeof s.worldState.characters?.vivi?.alive==="boolean"&&s.worldState.events&&typeof s.worldState.events==="object")&&(s.attempts===0||!!current(P)?.battle)&&(s.pending===null||!!current(P)?.rest&&E.general.some(g=>g.id===s.pending));}
  function effects(P,e={}){
    const cap=limits(P),caps={health:100,happiness:100,combat:cap.combat,knowledge:100,fruitMastery:cap.fruitMastery,money:1e12,bounty:1e12,relationship:100},changes=[];
    const gain=(old,v,max,min=0)=>v>=0?Math.max(old,Math.min(max,old+v)):Math.max(min,old+v);
    const addHaki=(h,v)=>{
      if(!(P.haki||[]).includes(h))return;
      P.hakiLv ||= {};
      const old=P.hakiLv[h]||0;
      P.hakiLv[h]=gain(old,v,cap.haki);
      if(P.hakiLv[h]>old)changes.push(h+" +"+(P.hakiLv[h]-old));
    };
    for(const [k,v] of Object.entries(e)){
      if(k==="sword"){
        const old=P.kid?.skills?.검술||0;const delta=Math.max(0,gain(old,v,cap.martial)-old);
        if(delta){if(A.swordTrain)A.swordTrain(P,delta);else{P.kid ||= {skills:{},memories:[],rep:0};P.kid.skills ||= {};P.kid.skills.검술=old+delta;}changes.push("검술 +"+delta);}continue;
      }
      if(k==="martial"){
        const old=P.kid?.skills?.무투술||0,delta=Math.max(0,gain(old,v,cap.martial)-old);
        if(delta){A.train(P,delta);changes.push("무투술 +"+delta);}
        continue;
      }
      if(k in hakiKeys){addHaki(hakiKeys[k],v);continue;}
      if(k==="hakiAll"){for(const h of P.haki||[])addHaki(h,v);continue;}
      const key=k==="bond"?"relationship":k;
      if(key==="fruitMastery"&&altRoute(P)&&!P.fruit)continue;
      if(key in caps){
        const old=P[key]||0;P[key]=gain(old,v,caps[key],key==="health"?1:0);
        const label={combat:"전투력",fruitMastery:"열매 숙련도",knowledge:"지식"}[key];
        if(label&&P[key]>old)changes.push(label+" +"+(P[key]-old));
      }
      if(k==="bond")for(const n of active(P))n.rel=Math.min(100,(n.rel||0)+v);
      if(k==="bounty"&&P.bounty>0)P.bountyIssued=true;
    }
    return changes;
  }
  function syncCrew(P,node){
    if(node.join&&!(node.join==="우솝"&&state(P).worldState.events.usoppAbandoned)){
      const existing=P.npcs.find(n=>n.storyCrew&&n.name===node.join);
      if(existing?.alive&&existing.storyAway){existing.storyAway=false;A.returning(P,existing);}
      else if(!existing)A.join(P,node.join,crewMeta[node.join]);
    }
    for(const n of P.npcs.filter(n=>n.storyCrew)){
      if(node.away?.includes(n.name)){n.storyAway=true;A.away(P,n,node.id,node.awayHome);}
      if(n.alive&&node.returning?.includes(n.name)&&!(n.name==="우솝"&&state(P).worldState.events.usoppAbandoned)){n.storyAway=false;A.returning(P,n);}
      if(n.name==="나미"&&node.clear==="namiTemporary")n.title="항해사";
    }
    if(node.ship)A.ship(P,node.ship);
    if(node.age && P.age<node.age){const d=node.age-P.age;P.age=node.age;for(const n of P.npcs.filter(n=>n.storyCrew||n.storyRelative))n.age+=d;}
    if(node.bounty){P.bounty=node.bounty;P.bountyIssued=true;}
    if(node.ability){P.abilities ||= [];if(!P.abilities.includes(node.ability))P.abilities.push(node.ability);}
    if(node.haki){P.haki ||= [];P.hakiLv ||= {};for(const h of node.haki){if(!P.haki.includes(h))P.haki.push(h);P.hakiLv[h]=Math.max(P.hakiLv[h]||0,node.hakiLevel??(node.age?30:10));}}
    if(node.age){if(P.story.hakiFocus)P.hakiLv[P.story.hakiFocus]=Math.max(P.hakiLv[P.story.hakiFocus]||0,40);P.canonSeen ||= {};P.canonSeen.newera=P.age;}
    if(node.haki?.includes("패왕색")){P.abilities ||= [];if(!P.abilities.includes("패왕색 패기"))P.abilities.push("패왕색 패기");}
    if(node.canon){P.canonSeen ||= {};P.canonSeen[node.canon]=P.age;}
    if(node.advanced){
      const names={ryuo:["무장색","무장색: 류오"],foresight:["견문색","견문색: 미래 예지"],conqCoat:["패왕색","패휘감"]};
      P.haki ||= [];P.hakiLv ||= {};P.abilities ||= [];
      for(const [flag,level] of Object.entries(node.advanced)){
        const [h,skill]=names[flag];P.flags[flag]=true;
        if(!P.haki.includes(h))P.haki.push(h);
        if(!P.abilities.includes(skill))P.abilities.push(skill);
        P.hakiLv[h]=Math.max(P.hakiLv[h]||0,level);
      }
    }
    if(node.awaken&&P.fruit&&(P.fruit==="고무고무 열매"||altRoute(P))){
      if(!P.flags.awakened){if(A.awaken)A.awaken(P);else{P.flags.awakened=true;if(!P.abilities.includes(P.fruit+" 각성"))P.abilities.push(P.fruit+" 각성");}}
    }
    if(node.emperor&&!P.flags.emperor){P.flags.emperor=true;A.emperor?.(P);}
    if(node.news){
      P.canonSeen ||= {};
      if(P.canonSeen[node.news]===undefined){if(A.news)A.news(P,node.news,node.newsText);P.canonSeen[node.news]=P.age;}
    }
    if(node.world)worldPatch(P,node.world);
    for(const [id,name] of [["sabo","사보"]]){
      const character=node.world?.characters?.[id];
      if(character?.alive!==false)continue;
      for(const n of P.npcs||[])if(n.alive&&(n.canonId===id||n.name===name)){
        if(A.death)A.death(P,n,character.deathCause);else{n.alive=false;n.deathAge=n.age;n.deathCause=character.deathCause;}
        n.storyAway=true;n.mapFollow=false;n.isCrewCompanion=false;
        if(P.flags.crewCompanions)P.flags.crewCompanions=P.flags.crewCompanions.filter(x=>x!==n.id);
      }
    }
    for(const n of P.npcs||[])if(n.storyCrew){
      const id=n.canonId||n.name,kind=n.name==="비비"&&!state(P).worldState.events.vivi_rejoin?"temporary":"permanent";
      worldPatch(P,{companions:{[id]:{kind,present:!!n.alive&&!n.storyAway}}});
    }
    if(P.vessel)P.vessel.crew=Math.min(P.vessel.cap||99,1+active(P).length);
  }
  function advance(P,i){
    ensureIF(P);growthState(P);
    const s=state(P),node=current(P);
    if(!node||P.health<=0||P.flags.deathCause?.unavoidable||storyPendingResult(P))return false;
    if(s.earlyAceStep!==undefined)return s.earlyAceEnding?false:advanceEarlyAce(P,node,i);
    if(s.prologueStep!==undefined)return advanceChild(P,node,i);
    if(node.gameOver){
      if(i!==0)return false;
      if(node.altFruitDeath){
        recordIF(P,"alternate_fruit",node.id,"엘바프에서 이무에게 패배","game_over",{luffy:{alive:false,location:"엘바프",deathCause:"이무",deathEvent:node.id}},{altFruitElbafDeath:true,nikaAwakened:false});
        P.flags.endingTitle="새벽이 오지 않는 바다";P.health=0;P.flags.deathCause={...node.gameOver};delete P.flags.pendingDeath;
        A.log("엘바프에서 이무에게 패배하여 사망");return true;
      }
      recordIF(P,"usopp_abandoned",node.id,"슈거의 능력으로 장난감이 됨","game_over",{luffy:{alive:true,location:"드레스로자 왕도",status:"toy"}},{playerDefeatedBySugar:true});
      P.health=0;
      P.flags.deathCause={...node.gameOver};
      delete P.flags.pendingDeath;
      A.log(node.title+" — 장난감이 되어 모험 종료");
      return true; // do not advance the cursor or grant the canonical victory rewards
    }
    if(node.deadEndRace){
      if(i!==0)return false;
      const result=A.deadEndRace?.(P);
      if(!result||result.won!==true||!Number.isInteger(result.coins)||result.coins<0||result.coins>15||!Number.isInteger(result.hull)||result.hull<1||result.hull>3)return false;
      const reward=result.coins*500;
      effects(P,{money:reward,happiness:2});
      s.worldState.events.deadEndRaceResult={coins:result.coins,hull:result.hull,reward};
      if(result.hull===3)redAchievement(P,"흠집 없는 메리호");
      A.log("데드 엔드 레이스 완주 · 획득 베리 "+reward.toLocaleString()+" · 선체 "+result.hull+"/3");
    }
    if(node.gaspardeBattle){
      if(i!==0)return false;
      const v=A.gaspardeBattle?.(P);
      if(!v||v.won!==true||!["hp","perfect","great","good","miss"].every(k=>Number.isInteger(v[k])&&v[k]>=0))return false;
      const damage=25*v.perfect+15*v.great+5*v.good,total=v.perfect+v.great+v.good+v.miss;
      if(v.miss>3||v.hp!==100-25*v.miss||total<4||total>23||damage<100||damage>120)return false;
      s.worldState.events.gaspardeBattleResult={perfect:v.perfect,great:v.great,good:v.good,miss:v.miss,hp:v.hp};
      effects(P,{happiness:2,health:3});battleGrowth(P,70);s.attempts=0;
      A.log("가스파데의 돌진을 맞받아쳐 쓰러뜨리고 동료들과 함께 증기선에서 탈출했다.");
    }
    if(node.id==="film_dead_end_offer"){
      const o=node.choices?.[i];if(!o)return false;
      s.deadEndDecided=true;
      if(o.deadEnd){s.deadEndStep=0;s.deadEndPrep=0;A.place(P,"데드 엔드 레이스 항구");worldPatch(P,{events:{deadEndVisited:true}});A.log("특수 루트 — 데드 엔드 레이스 참가");}
      return true;
    }
    if(node.id==="film_red_offer"){
      const o=node.choices?.[i];if(!o)return false;
      s.redDecided=true;
      if(o.filmRed){s.redStep=0;s.redTrust=0;s.redHits=0;s.redTurn=0;delete s.redFinal;A.place(P,"에레지아");worldPatch(P,{events:{filmRedVisited:true}});A.log("특수 루트 — 에레지아로 향함");}
      return true;
    }
    if(node.redSync){
      const f=redFinalState(P);
      if(f.phase===1){
        if(i!==0)return false;
        const won=A.battle(P,node.battle);
        if(P.health<=0||P.flags.deathCause?.unavoidable)return true;
        if(!won){f.failures++;f.last="분신의 공격에 밀렸다. 동료들의 지원으로 다시 도전한다.";effects(P,{health:5});delete P.flags.injuredUntil;A.log(f.last);}
        else{f.phase=2;f.sync=30;f.last="분신을 물리쳤다. 이제 현실 세계와 힘을 합쳐 방어막을 파괴해야 한다.";A.log(f.last);}
      }else if(f.phase===2){
        const action=node.choices?.[i]?.redAction;if(!action)return false;
        const pattern=redPattern(f).id;let gain=0,damage=0;
        if(action==="sync"){
          if(!redReady(f))return false;
          f.sync-=60;f.shield=Math.max(0,f.shield-50);damage=pattern==="collapse"?4:0;
          f.last="두 세계의 합동 공격! 방어막 50 감소.";
        }else if(action==="guard"){
          gain=pattern==="roar"||pattern==="collapse"?35:18;
          f.last="동료들과 공격을 막아냈다. 공명 +"+gain;
        }else if(action==="observe"){
          gain=pattern==="melody"?48:32;damage=pattern==="roar"?7:pattern==="collapse"?10:pattern==="notes"?4:0;
          f.last="야솝의 신호를 포착했다. 공명 +"+gain;
        }else if(action==="attack"){
          gain=pattern==="regen"?36:pattern==="notes"?30:15;
          damage=pattern==="roar"?8:pattern==="collapse"?11:pattern==="melody"?4:0;
          f.last=pattern==="regen"?"재생을 저지했다. 공명 +"+gain:"마왕의 빈틈을 노렸다. 공명 +"+gain;
        }else return false;
        if(pattern==="regen"&&action!=="attack"&&action!=="sync"){f.shield=Math.min(100,f.shield+15);f.last+=" · 방어막 15 재생";}
        if(pattern==="melody"&&action!=="observe"&&action!=="sync"){gain=Math.max(0,gain-10);f.last+=" · 선율로 공명 저하";}
        f.sync=Math.max(0,Math.min(100,f.sync+gain));
        if(damage){const before=P.health;P.health=Math.max(Math.min(P.health,25),P.health-damage);const taken=before-P.health;if(taken)f.last+=" · 건강 -"+taken;}
        f.turn++;A.log(f.last);
        if(f.shield===0){f.phase=3;f.last="두 세계의 방어막이 완전히 무너졌다!";}
      }else if(f.phase===3){
        if(i!==0)return false;
        const verdict=A.redClash?.(P);
        if(!["miss","good","perfect"].includes(verdict))return false;
        if(verdict==="miss"){f.misses++;P.health=Math.max(Math.min(P.health,25),P.health-5);f.last="공명이 어긋났다. 신호를 다시 맞춘다. 다음 시도의 성공 구간이 넓어진다.";A.log(f.last);}
        else{f.perfect=verdict==="perfect";f.phase=4;s.redHits=3;
          redAchievement(P,"마왕 토트 무지카 격파");redAchievement(P,"두 사황과 함께한 전투");
          worldPatch(P,{events:{totMusicaDefeated:true,totMusicaPerfect:f.perfect}});
          A.log(f.perfect?"완벽한 공명 — 샹크스와 동시에 최후의 일격을 날려 토트 무지카 격파":"합동 필살기 — 토트 무지카 격파");
          s.redStep++;effects(P,{combat:2,happiness:3});clampGrowth(P);}
      }else return false;
      s.redTurn=(Number(s.redTurn)||0)+1;
      return true;
    }
    if(node.id==="nw_dress_depart"&&node.choices?.[i]?.filmGold){
      s.goldStep=0;s.goldAttempts=0;s.goldVersion=2;
      s.goldAway=(P.npcs||[]).filter(n=>n.alive&&n.storyCrew&&n.storyAway&&goldCrew.includes(n.name)).map(n=>n.name);
      A.place(P,"그란 테소로");syncCrew(P,{id:"film_gold_arrive",returning:s.goldAway});
      worldPatch(P,{events:{filmGoldVisited:true}});A.log("특수 루트 — 그랑 테소로로 향함");return true;
    }
    if(node.id==="film_gold_clash"){
      if(i!==0)return false;
      const won=A.goldClash?A.goldClash(P):true;
      if(won===null||won===undefined)return false;
      if(!won){s.goldAttempts=Math.min(4,s.goldAttempts+1);effects(P,{health:-6});P.health=Math.max(25,P.health);A.log("황금의 공격에 밀려 다시 필살기를 준비함");return true;}
      effects(P,{combat:3,happiness:3});A.log("필살기 충돌 승리 — 길드 테소로 격파");
    }
    if(node.id==="if_sword_path"){
      const o=node.choices?.[i];if(!o||s.swordPathChosen)return false;
      s.swordPathChosen=true;
      if(o.swordPath){P.flags.storySwordIF=true;P.abilities ||= [];if(!P.abilities.includes("일반 검"))P.abilities.push("일반 검");effects(P,o.effect);recordIF(P,"sword_path","검사의 길","조로에게 검술을 배움","success",{}, {swordPath:true});A.log("조로에게 검술을 배우고 검을 획득함");}
      clampGrowth(P);return true;
    }
    if(node.id==="ep_ending"){
      const o=node.choices?.[i];if(!o)return false;
      if(o.endingMenu){
        if(o.endingMenu==="main")delete s.endingMenu;else s.endingMenu=o.endingMenu;
        return true;
      }
      if(o.ending==="love"){
        if(o.partnerRoute==="hancock"){
          if(!hancockEndingAllowed(P))return false;
          s.endingPartnerRoute="hancock";s.endingPartnerName="보아 핸콕";
          const partner=(P.npcs||[]).find(n=>n.alive&&(n.dialogueProfile==="hancock"||n.canonId==="hancock"||n.name==="보아 핸콕"));
          if(partner)s.endingPartnerId=partner.id;
        }else{
          const partner=loveCandidates(P).find(n=>n.id===o.partnerId);
          if(!partner||!A.love?.(P,partner))return false;
          s.endingPartnerId=partner.id;s.endingPartnerName=partner.name;
        }
      }
      if(o.ending==="home"){
        if(!settlementPlaces(P).some(x=>x.name===o.settlement))return false;
        s.endingSettlement=o.settlement;
      }
      delete s.endingMenu;
    }
    let selected;
    if(node.rest){
      const g=ready(P),o=options(P,g)[i];if(!o)return false;
      effects(P,{...o.effect,...(g.id==="training"||g.id==="zoro"&&i===0?{martial:i===0?3:1}:{})});markMentor(P,o);
      StoryCompanionGrowth.storyTrain(P,node,o,growthNotice);
      s.seen.push(g.id);s.pending=null;A.log(g.title+" — "+o.label);
    }else if(node.battle){
      if(i!==0)return false;
      const b=node.battle;
      if(b.forcedLoss){effects(P,node.effect);A.log(b.lose);defeatInsight(P,b.foe);s.attempts=0;}
      else {
      if(s.attempts<2){
        // 실제 공용 battle()을 호출하므로 전략 전투, 승패 결과창, 전투력 등이 그대로 적용된다.
        const won=A.battle(P,b);
        if(!won){if(P.health<=0||P.flags.deathCause?.unavoidable)return true;s.attempts++;defeatInsight(P,b.foe);effects(P,{health:5});P.health=Math.max(25,P.health);delete P.flags.injuredUntil;A.log("다시 일어나 "+b.foe+"에게 도전할 준비를 함");return true;}
      }else{const {base}=storyBattleRules(b,P);battleGrowth(P,60-base*110+(base<=-.2?10+(-base-.2)*100:0));A.log("궁지에서 기회를 잡아 "+b.foe+"을(를) 제압함");}
      effects(P,{happiness:2,health:3});effects(P,node.effect);A.log(b.win);s.attempts=0;
      }
    }else{
      const o=node.choices?.[i];if(node.choices&&!o||!node.choices&&i!==0)return false;
      if(o){selected=o;effects(P,o.effect);markMentor(P,o);if(o.hakiFocus)s.hakiFocus=o.hakiFocus;}effects(P,node.effect);if(scriptedLoss[node.id])insight(P,scriptedLoss[node.id]);A.log(node.title+(o?" — "+o.label:""));
    }
    if(s.deadEndStep!==undefined){
      if(selected?.deadEndPrep)s.deadEndPrep=Math.min(4,(s.deadEndPrep||0)+selected.deadEndPrep);
      if(node.id==="film_dead_end_finish")redAchievement(P,"데드 엔드 레이스의 승자");
    }
    if(s.redStep!==undefined){
      if(selected?.redTrust)s.redTrust+=selected.redTrust;
      if(node.id==="film_red_arrive")redAchievement(P,"신시대를 노래하는 소녀");
      if(node.redLast){
        redAchievement(P,"노래 속 세계에서의 탈출");
        const attempted=!!selected?.redRescue&&redCanSave(P);
        if(attempted){
          const saved=(A.utaRescueRoll||Math.random)()<redRescueChance(P)/100;
          if(saved){
            recordIF(P,"uta_survival",node.id,selected.label,"success",{uta:{alive:true,location:"에레지아",crew:"none",deathCause:null}},{utaSaved:true,utaRescueAttempted:true});
            redAchievement(P,"우타의 목숨을 구함");
            A.log("쵸파의 치료와 샹크스의 도움으로 우타가 모두를 깨우고 살아남음");
          }else{
            recordIF(P,"uta_survival",node.id,selected.label,"failed",{uta:{alive:false,location:"에레지아",crew:"none",deathCause:"마지막 노래"}},{utaSaved:false,utaRescueAttempted:true});
            A.log("쵸파와 샹크스의 치료에도 우타를 구하지 못함");
          }
        }else worldPatch(P,{characters:{uta:{alive:false,location:"에레지아",crew:"none",deathCause:"마지막 노래"}},events:{utaSaved:false,utaRescueAttempted:false}});
      }
      if(node.redEnd&&selected?.redJoin){
        recordIF(P,"uta_join",node.id,selected.label,"success",{uta:{alive:true,location:"사우전드 써니호",crew:"permanent",everJoined:true}},{utaJoined:true});
        redAchievement(P,"밀짚모자 해적단의 가희");
      }
    }
    if(node.id==="gl_vivi_farewell"){
      const joined=!!selected?.viviSail;
      recordIF(P,"vivi_boarding",node.id,selected.label,joined?"success":"canon",{vivi:{everJoined:joined,crew:joined?"temporary":"none",location:joined?"고잉 메리호":"알라바스타"}},{viviBoarding:joined?"accepted":"declined"});
    }
    if(node.id==="if_vivi_return")recordIF(P,"vivi_boarding",node.id,"왕국 귀환","completed",{vivi:{crew:"former",location:"알바나"}},{viviBoarding:"returned"});
    if(node.id==="gl_ace_freed"){
      const attempted=selected?.aceChoice==="rescue";
      const won=attempted&&A.battle(P,selected.rescueBattle);
      if(attempted&&!won){if(P.health<=0||P.flags.deathCause?.unavoidable)return true;P.health=Math.max(25,P.health);delete P.flags.injuredUntil;}
      if(won){effects(P,{combat:2,fruitMastery:1});A.log(selected.rescueBattle.win);}
      recordIF(P,"ace_rescue",node.id,selected.label,won?"success":attempted?"failed":"canon",{ace:{alive:true,location:won?"흰수염 해적단 피난선":"마린포드",rescuedAtMarineford:!!won}},{aceRescue:won?"success":attempted?"failed":"canon"});
    }
    if(node.id==="gl_ace_death")recordIF(P,"ace_rescue",node.id,"정상전쟁에서 사망","canon",{ace:{alive:false,location:"마린포드",deathCause:"아카이누",deathEvent:"marineford"}});
    if(node.id==="if_ace_revenge")recordIF(P,"ace_rescue",node.id,"검은수염에게 복수하러 출항","progress",{ace:{location:"검은수염 추적 중"}},{aceRescue:"revenge"});
    if(node.id==="if_ace_blackbeard_death"){
      const attempted=!!selected?.aceRescueAttempt;
      const saved=attempted&&(A.rescueRoll||Math.random)()<0.60;
      if(saved){recordIF(P,"ace_survival",node.id,selected.label,"success",{ace:{alive:true,location:"구조선",deathCause:null,deathEvent:null}},{aceRescue:"survived",meraMeraOwner:"ace"});effects(P,{bond:4,happiness:18});A.log("구조에 성공하여 에이스가 살아 돌아옴");}
      else {if(attempted){recordIF(P,"ace_survival",node.id,selected.label,"failed");A.log("구조선이 퇴로를 확보하지 못해 에이스를 구하지 못함");}
        recordIF(P,"ace_rescue",node.id,"검은수염과의 전투에서 사망","completed",{ace:{alive:false,location:"미상",deathCause:"검은수염",deathEvent:"revenge_battle"},blackbeard:{possessedFruit:"이글이글 열매"}},{aceRescue:"completed",meraMeraOwner:"blackbeard"});}
    }
    // Data-driven future IF choices can persist any supported world domain and unlock later nodes.
    if(selected?.ifChange){
      const change=selected.ifChange;
      recordIF(P,change.route,node.id,selected.label,change.outcome||"success",{}, {},false,change.world||{});
    }
    if(selected?.ifChange?.route==="usopp_elbaf_abandoned"){
      const n=active(P).find(n=>n.name==="우솝");
      if(n){
        n.storyAway=true;A.away(P,n,node.id,"엘바프");
        n.storyCrew=false;n.isCrewCompanion=false;n.mapFollow=false;n.home="엘바프";n.role="지인";n.storyFormerCrew=true;
        P.flags.crewCompanions=(P.flags.crewCompanions||[]).filter(id=>id!==n.id);
        A.log("우솝을 엘바프에 내려 줌 — 밀짚모자 해적단은 새로운 항해를 준비한다.");
      }
    }
    if(node.id==="gl_gear3"&&altRoute(P)&&["철괴","월보","지건"].includes(selected?.rokushikiMove)){
      P.abilities ||= [];if(!P.abilities.includes(selected.rokushikiMove)&&!P.abilities.includes("육식"))P.abilities.push(selected.rokushikiMove);
      P.flags.rokushikiOfferAge=P.age;
    }
    syncCrew(P,selected?.join?{...node,join:selected.join}:node);
    if(swordRoute(P))for(const skill of node.swordGrants||[]){P.abilities ||= [];if(!P.abilities.includes(skill)){P.abilities.push(skill);A.log(skill+" 습득");}}
    StoryCompanionGrowth.storyTrain(P,node,selected,growthNotice);
    StoryCompanionGrowth.storyStep(P,node,growthNotice);
    for(const id of ["ace","sabo"]){const n=(P.npcs||[]).find(n=>n.storyRelative&&n.canonId===id),w=s.worldState.characters[id];if(n&&w?.alive===false&&n.alive){n.alive=false;n.deathAge=n.age;n.deathCause=w.deathCause||"사망";n.storyMissing=false;}}
    if(node.id==="nw_sabo"){const n=(P.npcs||[]).find(n=>n.storyRelative&&n.canonId==="sabo");if(n){n.storyMissing=false;n.home="혁명군";n.job="혁명군";n.rel=Math.min(100,n.rel+5);}s.worldState.events.saboPresumedDead=false;}
    if(selected?.world)worldPatch(P,selected.world);
    if(node.id==="ff_zoro"){const z=P.npcs.find(n=>n.storyCrew&&n.name==="조로");if(z)z.title="세계 최강의 검사";}
    if(node.pirateKing){
      P.flags.pirateKingAchieved=true;P.flags.pirateKingEndingShown=true;P.flags.pirateKingEndingQueued=false;
      P.flags.pirateKingSagaStage=10;P.flags.raftel=true;P.flags.onePiece=true;P.flags.endingTitle="바다에서 가장 자유로운 사나이";
      P.rankTitle="해적왕";P.crew="밀짚모자 해적단";P.bounty=5600000000;P._bountyRef=P.bounty;P.bountyIssued=true;
      if(P.dream?.status==="달성"&&P.dream.id!=="pirate_king")(P.completedDreams||=[]).push({...P.dream});
      P.dream={id:"pirate_king",since:P.dream?.since??17,status:"달성",newDreamOffered:true};
      A.king?.(P);
    }
    if(node.worldFreedom){P.flags.imuDefeated=true;A.freed?.(P);}
    if(selected?.ending)s.ending=selected.ending;
    if(selected?.postTraining)effects(P,selected.postTraining);
    clampGrowth(P);
    if(node.id==="training_combo"){s.trainingComboDone=true;return true;}
    if(node.ifCallback||node.requiresWorld){
      const rule=node.ifCallback||node.requiresWorld;
      const route=rule.character==="ace"?"ace_rescue":rule.character==="vivi"?"vivi_boarding":"world_followup";
      recordIF(P,route,node.id,selected?.label||node.title,"followup",{}, {},false,{unlocks:{[node.id]:true}});
    }
    if(s.deadEndStep!==undefined){if(++s.deadEndStep>=deadEndNodes.length){delete s.deadEndStep;delete s.deadEndPrep;}}
    else if(s.redStep!==undefined){if(++s.redStep>=redNodes.length){worldPatch(P,{events:{filmRedCompleted:true}});delete s.redStep;delete s.redTrust;delete s.redHits;delete s.redTurn;delete s.redFinal;}}
    else if(s.goldStep!==undefined){if(++s.goldStep>=goldNodes.length){syncCrew(P,{id:"film_gold_escape",away:s.goldAway,awayHome:"조우"});delete s.goldStep;delete s.goldAway;delete s.goldAttempts;delete s.goldVersion;s.index++;}}
    else if(s.viviStep!==undefined){if(++s.viviStep>=E.viviSail.length)delete s.viviStep;}
    else if(s.aceStep!==undefined){if(++s.aceStep>=E.aceAfter.length)delete s.aceStep;}
    else {s.index++;if(selected?.viviSail)s.viviStep=0;if(node.id==="gl_war_end"&&s.worldState.events.aceRescue==="success")s.aceStep=0;}
    skipLocked(P);
    return true;
  }
  function fixIdentity(P){P.name="몽키 D. 루피";P.gender="남성";P.race="인간";P.canonId="luffy";P.flags.storyMode=true;
    // Version-2 IF saves already past Enies Lobby get only the missing ability, not replayed stat rewards.
    const learnedAt=nodeIndex("gl_gear3");
    if(altRoute(P)&&learnedAt>=0&&state(P).index>learnedAt){P.abilities ||= [];if(!["육식","철괴","월보","지건"].some(move=>P.abilities.includes(move)))P.abilities.push("육식");}
    // 기존 IF 저장: 카이도전 각성 장면을 완료한 자연계만 각성 상태 복구. 보상·사건은 반복하지 않는다.
    const awakenedAt=nodeIndex("nw_nika");
    if(altRoute(P)&&P.fruit&&awakenedAt>=0&&state(P).index>awakenedAt&&state(P).worldState.events.alternateFruitLimitBreak&&["숲숲 열매","가스가스 열매","이글이글 열매","모래모래 열매","얼음얼음 열매","마그마그마 열매","번쩍번쩍 열매","쿠릉쿠릉 열매","뭉게뭉게 열매","눈눈 열매","늪늪 열매","찰강찰강 열매"].includes(P.fruit)){
      P.flags.awakened=true;P.abilities ||= [];const skill=P.fruit+" 각성";if(!P.abilities.includes(skill))P.abilities.push(skill);
    }
  }
  function needsArrival(P){const node=current(P),s=state(P);if(!node||s.prologueStep!==undefined||s.earlyAceStep!==undefined||s.goldStep!==undefined||s.redStep!==undefined||s.deadEndStep!==undefined||node.id==="film_red_offer"||node.id==="film_dead_end_offer")return false; if(!Number.isInteger(s.arrivedChapter))s.arrivedChapter=Math.max(0,P.place?.name===locations[node.chapter]||node.chapter===4&&P.place?.name==="바라티에"?node.chapter:node.chapter-1); return s.arrivedChapter<node.chapter;}
  function chips(e={}){const labels={health:"건강",happiness:"행복",combat:"전투력",knowledge:"지식",fruitMastery:"열매 숙련도",bond:"관계",money:"돈",bounty:"현상금",martial:"무투술",sword:"검술",arm:"무장색",obs:"견문색",king:"패왕색",hakiAll:"습득한 패기"};return Object.entries(e).filter(([k,v])=>labels[k]&&v).map(([k,v])=>[(v>0?"▲ ":"▼ ")+labels[k],v>0?"up":"down"]);}
  function scene(P){
    ensureIF(P);growthState(P);skipLocked(P);
    const s=state(P),node=current(P);
    if(!node||P.health<=0||P.flags.deathCause?.unavoidable||storyPendingResult(P))return null;
    fixIdentity(P);
    if(s.prologueStep!==undefined)prepareChild(P,node);
    if(needsArrival(P)){
      const x=A.arrival(P,locations[node.chapter]);
      const arrive=run=>{if(s.arrivedChapter>=node.chapter)return false;run();clampGrowth(P);s.arrivedChapter=node.chapter;return true;};
      return {...x,storyArrival:true,tags:node.chapter===24?["summit-war"]:node.chapter===18?["Enies Lobby",...(x.tags||[]).filter(t=>t!=="Enies Lobby")]:x.tags,choices:x.choices?x.choices.map(c=>({...c,impact:c.impact||[],run:()=>arrive(c.run),_romancePriority:true})):null,autoRun:x.choices?undefined:()=>arrive(x.autoRun)};
    }
    const event=ready(P);
    let list;
    if(node.rest)list=options(P,event).map((o,i)=>({title:o.label,desc:o.desc||"",impact:chips({...o.effect,...(event.id==="training"||event.id==="zoro"&&i===0?{martial:i===0?3:1}:{})})}));
    else if(node.battle?.forcedLoss)list=[{title:"맞서 싸운다",desc:"원작의 필수 패배 장면입니다.",impact:[["원작 패배","risk"],...chips(node.effect)]}];
    else if(node.decisive)list=[{title:node.decisive==="payback"?"가족들과 함께 싸운다":"형과 함께 싸운다",desc:(A.odds?.(node.battle)||"")+" · 단 한 번의 승부 · 패배 시 사망 확률 0.5%",impact:[["⚔ 전투","risk"],["IF 결말 분기","big"]]}];
    else if(node.battle)list=[{title:s.attempts>=2&&!node.id.startsWith("early_ace_pw_")?"마지막 기회를 놓치지 않는다":"맞서 싸운다",desc:s.attempts>=2&&!node.id.startsWith("early_ace_pw_")?"원작의 이야기를 이어갑니다.":(A.odds?.(node.battle)||"")+(node.battle.nonlethal?" · 목숨을 걸지 않는 승부":altRoute(P)?" · 패배 시 재도전":" · 패배 시 사망 확률 0.5%"),impact:s.attempts>=2&&!node.id.startsWith("early_ace_pw_")?chips({combat:1,martial:1,happiness:2}):[["⚔ 전투","risk"],["🎲 결과가 갈림","risk"]]}];
    else list=node.choices?node.choices.map(o=>({title:o.label,desc:(o.desc||"")+(o.rescueBattle?" "+A.odds(o.rescueBattle):""),impact:[...chips({...node.effect,...o.effect,...o.postTraining}),...(o.join?[["♥ 동료 합류","rel"]]:[]),...(o.rescueBattle?[["⚔ 전투","risk"],["IF 분기 가능","big"]]:o.aceRescueAttempt?[[ "🎲 구조 성공 60%","risk"],["IF 분기","big"]]:o.ifChange||o.earlyAce||o.refuseGomu||o.swordPath?[["IF 분기","big"]]:[])]})):null;
    const milestones=[...(node.bounty?[["▲ 현상금","up"]]:[]),...(node.age?[["2년 경과","big"]]:[]),...(node.haki?[["▲ 패기","up"]]:[]),...(node.ability?[["▲ "+node.ability,"up"]]:[]),...(node.advanced?[["▲ 고급 패기","up"]]:[]),...(node.awaken?[["▲ 열매 각성","up"]]:[])];
    if(milestones.length&&list)for(const o of list)o.impact=[...(o.impact||[]),...milestones];
    const lesson=scriptedLoss[node.id]&&!state(P).growth.insights[scriptedLoss[node.id]]?"\n\n패배 후 깨달음: "+insightData[scriptedLoss[node.id]].text:"";
    const tags=node.tags|| (node.id==="dreams"?["The Dreams of Five People"]:node.battle?[node.battle.foe==="해왕류"?"seaking":"battle"]:node.id==="mihawk"?["mihawk"]:node.id==="join_zoro"?["zoro"]:node.id==="sanji"?["sanji"]:[]);
    const cursor=s.index,viviStep=s.viviStep,aceStep=s.aceStep,training=s.trainingComboDone,endingMenu=s.endingMenu,prologueStep=s.prologueStep,earlyAceStep=s.earlyAceStep,redStep=s.redStep,redTurn=s.redTurn,deadEndStep=s.deadEndStep;
    const run=i=>state(P).index===cursor&&state(P).viviStep===viviStep&&state(P).aceStep===aceStep&&state(P).trainingComboDone===training&&state(P).endingMenu===endingMenu&&state(P).prologueStep===prologueStep&&state(P).earlyAceStep===earlyAceStep&&state(P).redStep===redStep&&state(P).redTurn===redTurn&&state(P).deadEndStep===deadEndStep&&current(P)?.id===node.id?advance(P,i):false;
    // SD-only metadata: never change scene image tags, encounter names, state or stats.
    const sdScenes={"film_dead_end_port":"gasparde","film_dead_end_shuraiya":"shuraiya","film_dead_end_anaguma":"anaguma","film_dead_end_revenge":"shuraiya","film_dead_end_flour":"gasparde","film_dead_end_gasparde":"gasparde","film_dead_end_reunion":"anaguma","nw_toys":"sugar","eb_loki":"loki","eb_nidhogg":"loki_nidhogg","eb_truth":"loki","eb_if_depart":"loki","fw_loki_support":"loki","ep_loki":"loki","early_ace_deuce":"deuce","early_ace_haki":"vista","film_gold_arrive":"baccarat","film_red_offer":"uta","film_red_arrive":"uta","film_red_dream":"uta","film_red_world":"uta","film_red_truth":"uta","film_red_tot":"tot_musica","film_red_sync":"tot_musica","film_red_last":"uta","film_red_end":"uta","barrel":"alvida","coby":"koby","coby_farewell":"koby","nami_meet":"nami","buggy_cage":"buggy","nami_temp":"nami","usopp":"usopp","kuro_plan":"kuro","protect_slope":"usopp","merry":"usopp","krieg_arrives":"krieg","nami_leaves":"nami","cocoyashi":"nami","hat":"nami","nami_joins":"nami","scaffold":"buggy","smoker":"smoker","gl_mountain":"nami","gl_vivi":"vivi","gl_robin_warning":"robin","gl_giant_trap":"mr3","gl_nami_fever":"nami","gl_doctor":"chopper","gl_chopper":"chopper","gl_desert":"vivi","gl_vivi_argument":"vivi","gl_water_weakness":"robin","gl_alabasta_feast":"vivi","gl_robin_join":"robin","gl_bellamy_mock":"bellamy","gl_foxy":"foxy","gl_franky_family":"franky","gl_usopp_duel":"usopp","gl_robin_depart":"robin","gl_flag":"robin","gl_sunny":"franky","gl_brook":"brook","gl_zombies":"oars","gl_brook_join":"brook","gl_brothers":"sabo","nw_shirahoshi":"shirahoshi","nw_hody_rebellion":"hody","nw_noah":"shirahoshi","nw_kinemon":"kinemon","nw_children":"chopper","nw_caesar_trap":"caesar","nw_momonosuke":"momonosuke","nw_shinokuni":"caesar","nw_punk_depart":"smoker","nw_sugar":"usopp","nw_grand_fleet":"bartolomeo","nw_dress_depart":"bartolomeo","nw_road_poneglyph":"robin","nw_zou_depart":"carrot","nw_wedding":"brook","nw_wano_reunite":"kinemon","nw_udon":"kid","nw_oden":"kinemon","nw_yamato":"yamato","nw_wano_free":"momonosuke","nw_egghead_arrive":"bonney","nw_bonney":"bonney","nw_vegapunk":"vegapunk","nw_broadcast":"vegapunk","eb_knights_arrive":"shamrock","eb_children":"killingham","eb_gunko":"gunko","early_ace_isuka":"isuka"};
    const sdPlayers={"gl_gear2":"luffy_gear2","gl_blueno":"luffy_gear2","gl_gear3":"luffy_gear3","gl_lucci":"luffy_gear3","nw_boundman":"luffy_boundman","nw_doffy":"luffy_boundman","nw_cracker":"luffy_boundman","nw_snakeman":"luffy_snakeman","nw_katakuri":"luffy_snakeman","nw_nika":"luffy_gear5","nw_kaido_final":"luffy_gear5","nw_egg_lucci":"luffy_gear5","nw_kizaru":"luffy_gear5"};
    const sdFoes={"film_red_sync":"tot_musica","film_gold_tesoro":"tesoro_giant","nw_wano_ruin":"kaido_dragon","nw_rooftop":"kaido_hybrid","nw_kaido_fall":"kaido_hybrid","nw_kaido_final":"kaido_hybrid","nw_egg_lucci":"lucci_awakened","nw_gorosei":"saturn_gyuki","fw_gorosei":"warcury_hoki","eb_knights":"sommers","fw_knights":"shamrock","eb_reversi":"dorry_brogy_demon"};
    const SD=globalThis.CanonSD;
    const sdFoe=node.battle?.foe?(sdFoes[node.id]||SD?.resolve(node.battle.foe)):node.altFruitDeath?"imu":null;
    const sdId=sdFoe||node.sdId||sdScenes[node.id]||SD?.resolve(node.join)||(node.chapter>=35?tags.map(tag=>SD?.resolve(tag)).find(Boolean):null)||null;
    // 등록된 인물/결전 이미지를 우선하고, 전용 이미지가 없는 전투에는 공용 전투 그림을 사용한다.
    // 일반 사건은 태그를 비워 현재 섬 풍경으로 처리한다.
    const battleTag=node.battle?(node.battle.foe==="해왕류"?"seaking":"battle"):null;
    const artTags=battleTag?[...new Set([...tags,battleTag])]:tags;
    const sceneTags=node.chapter===24||node.id==="gl_message"?["summit-war",...artTags.filter(t=>t!=="summit-war"&&t!=="Summit War")]:node.chapter===18?["Enies Lobby",...artTags.filter(t=>t!=="Enies Lobby")]:artTags;
    return {key:"story_"+node.id,essential:true,deadEndRace:!!node.deadEndRace,gaspardeBattle:!!node.gaspardeBattle,goldClash:node.id==="film_gold_clash",redSync:node.redSync?{...redFinalState(P),ready:redReady(redFinalState(P)),pattern:redPattern(redFinalState(P)).name}:null,tags:sceneTags,fruitAvatar:node.fruitAvatar||null,sdId,sdPlayerId:altRoute(P)?null:node.sdPlayerId||sdPlayers[node.id]||null,sdFoe,sdFoeName:node.battle?.foe||(node.altFruitDeath?"이무":null),title:(node.chapter>=36?"IF 최종장 — ":node.chapter===35&&!node.title.startsWith("IF")?"엘바프 — ":"")+event.title,body:event.body+lesson+(node.battle&&s.attempts>0?"\n\n다시 도전할 준비를 마쳤습니다.":""),choices:list?list.map((o,i)=>({...o,impact:o.impact?.length?o.impact:[["스토리 진행","big"]],run:()=>run(i),_romancePriority:true})):null,autoRun:list?undefined:()=>run(0)};
  }
  function finishStory(P){
    const s=state(P);if(s?.earlyAceEnding)return finishEarlyAce(P);
    if(!s||!["adventure","love","home","mentor","disband"].includes(s.ending)||s.index!==E.story.length||!P.flags.imuDefeated||P.health<=0||storyPendingResult(P))return false;
    const ending=s.ending,crew=active(P),terminal=ending==="mentor"||ending==="home";
    let partner=(P.npcs||[]).find(n=>n.id===s.endingPartnerId&&n.alive);
    if(ending==="love"&&s.endingPartnerRoute==="hancock"){
      if(!hancockEndingAllowed(P))return false;
      partner=A.hancockLove(P);
      if(!partner)return false;
      s.endingPartnerId=partner.id;s.endingPartnerName=partner.name;
    }
    const settlement=ending==="home"?(s.endingSettlement||"후샤 마을"):ending==="mentor"?"후샤 마을":ending==="love"?(s.endingPartnerRoute==="hancock"?"아마존 릴리":settlementPlaces(P).find(x=>x.name===partner?.home)?.name||"엘바프 항구"):null;
    const titles={adventure:"끝나지 않는 모험",love:"사랑하는 사람과 함께",mentor:"다음 시대를 위하여",home:"평온한 일상",disband:"각자의 꿈을 향해"};
    P.storyHistory=s;P.flags.storyFinale={version:2,ending,completed:true,terminal,title:titles[ending],settlement,partnerId:partner?.id||null,partnerName:partner?.name||s.endingPartnerName||null};P.flags.storyMode=false;P.canonId="luffy";
    if(s.endingPartnerRoute==="hancock")P.flags.storyHancockRomance=true;
    if(ending!=="adventure"){
      for(const n of crew){n.storyAway=true;n.mapFollow=false;n.isCrewCompanion=false;if(n.role!=="배우자"&&n.role!=="연인")n.role="친구";A.away(P,n,"ep_ending",n.home||P.place?.name);}
      P.flags.crewCompanions=[];P.flags.ownCrew=false;P.crew=null;A.ship(P,"없음");
      P.status="민간인";P.job=terminal?"은퇴자":"모험가";
      P.careerTrack=P.job;P.careerStartAge=P.age;P.rankTitle="해적왕";P.rankLevel=0;P.flags.retired=terminal;
      A.place(P,settlement||"엘바프 항구");
      if(ending==="love"&&partner){partner.home=P.place.name;partner.storyAway=false;partner.mapFollow=false;partner.lastSeen=P.age;}
    }
    if(ending==="adventure"){P.flags.storyFinale.firstVoyage={status:"pending"};P.crew="밀짚모자 해적단";P.flags.ownCrew=true;A.place(P,"엘바프 항구");for(const n of crew){n.home=P.place.name;n.mapFollow=true;}}
    const world=s.worldState;for(const n of P.npcs||[])if(n.storyCrew&&world?.companions?.[n.canonId||n.name])world.companions[n.canonId||n.name].present=!!n.alive&&!n.storyAway&&!!n.isCrewCompanion;
    delete P.story;A.finish?.(P,ending);return true;
  }
  return {initialize,valid,scene,advance,active,current,eligible,options,ready,fixIdentity,needsArrival,chips,worldCharacter,ifSummary,progress,meets,battleGrowth,defeatInsight,fatalDefeat,limits,clampGrowth,finishStory,resumePostWar,prepare:ensureIF};

}
let filmGoldVerdict=null,filmRedVerdict=null,deadEndRaceVerdict=null,gaspardeBattleVerdict=null,rocksChallengeVerdict=null,shanksDuelVerdict=null;
const STORY_ONLY_PLACES = Object.fromEntries(["리버스 마운틴","위스키 피크","리틀 가든","에니에스 로비","임펠다운","마린포드","루스카이나","스릴러 바크","아마존 릴리","발라티에"].map(name=>[name,{name,country:name,sea:name==="발라티에"?"이스트 블루":"그랜드 라인 전반부",canon:"본편",storyOnly:true}]));
for(const name of ["스핑크스","펑크 해저드","에그헤드","엘바프","엘바프 항구","라프텔","성지 마리조아","에레지아"])STORY_ONLY_PLACES[name]={name,country:name,sea:"신세계",canon:"본편",storyOnly:true};
for(const [name,sea] of [["식시스","이스트 블루"],["바나로섬","그랜드 라인 전반부"],["모비 딕호 근해","신세계"],["신세계 근해","신세계"],["오니가시마","신세계"]])STORY_ONLY_PLACES[name]={name,country:name,sea,canon:"IF",storyOnly:true};
for(const [name,sea] of [["갓 밸리","웨스트 블루"],["하치노스","신세계"],["오하라","웨스트 블루"]])STORY_ONLY_PLACES[name]={name,country:name,sea,canon:"본편",storyOnly:true};
function storyDestination(name){return places.find(x=>x.name===name)||STORY_ONLY_PLACES[name];}
const NativeStoryAPI = {
  pick:xs=>xs[Math.floor(Math.random()*xs.length)],
  arrival:(P,name)=>{const dest=storyDestination(name);if(!dest)throw Error("스토리 목적지 없음: "+name);const x=arrivalScene(dest);x.tags=["island_"+name];if(["임펠다운","마린포드","루스카이나","아마존 릴리","에니에스 로비","어인섬","펑크 해저드","드레스로자 왕도","조우","홀케이크 아일랜드","쿠리","에그헤드","엘바프","엘바프 항구","라프텔","성지 마리조아","후샤 마을"].includes(name)){x.choices=null;x.autoRun=()=>arrive(dest);return x;}const effects=[[["🎲 결과가 갈림","risk"],["⚔ 전투 가능","risk"]],[["▲ 지식","up"],["▲ 관계","up"]],[["▲ 건강","up"],["▲ 선체","up"]]];x.choices.forEach((c,i)=>c.impact=effects[i]);return x;},
  place:(P,name)=>{
    const dest=storyDestination(name);
    if(!dest)throw Error("스토리 목적지 없음: "+name);
    if(P.place?.name!==dest.name){P.place=dest;P.sea=dest.sea;markSea();log(dest.name+"에 도착함");}
    for(const n of P.npcs||[])if(n.storyCrew&&n.storyAway)n.mapFollow=false;
  },
  career:P=>{setCareer("해적","해적"); P.rankTitle="선장"; P.rankLevel=Math.max(0,careerLadder().indexOf("선장")); for(const e of CANON_EVENTS){P.canonSeen[e.id]=Math.max(0,e.year-P.birthYear);if(e.id==="luffy_departure")break;}},
  earlyCareer:P=>{setCareer("해적","해적");for(const e of CANON_EVENTS){if(e.id==="luffy_departure"||e.year>P.birthYear+P.age)break;P.canonSeen[e.id]=Math.max(0,e.year-P.birthYear);}},
  earlyNews:title=>addNews(title),
  earlyFinish:P=>{P.flags.canonNewsPending={};P.flags.gomuSagaStage=99;document.body.classList.remove("story-forced");},
  fruit:(P,fruit="고무고무 열매")=>eatFirstFruit(fruit),
  relative:(P,id,m)=>{const n=makeNpc(m);n.canonId=id;n.storyRelative=true;return n;},
  mentor:(P,key,m)=>makeNpc({...m,gender:"남성",aff:"민간인"}),
  mentorDeath:(P,n,cause)=>npcDie(n,cause,false),
  currentPlayer:()=>p,
  achievement:title=>achieve(title),
  storyNews:title=>addNews(title),
  memory:(P,line)=>mem(line),
  ship:(P,name)=>{if(name==="없음"){P.ship=null;P.vessel=null;return;}P.ship=name;P.vessel=makeVessel(name==="사우전드 써니호"?"브리간틴":"소형 범선",name);P.vessel.crew=1;},
  join:(P,name,m)=>{const n=makeNpc({name,role:"동료",title:m.job,job:m.job,age:m.age,gender:m.gender||"남성",race:m.race||"인간",power:m.power,rel:65,aff:"해적"});n.storyCrew=true; if(name==="로키")n.scale=3; n.canonId=m.canonId||({조로:"zoro",나미:"nami",우솝:"usopp",상디:"sanji",쵸파:"chopper",로빈:"robin",프랑키:"franky",브룩:"brook",비비:"vivi",징베:"jinbe",로키:"loki",보니:"bonney"})[name];n.mapFollow=true;n.home=P.place.name;registerCompanionNpc(n,P.crew||"밀짚모자 해적단",false);},
  away:(P,n,id,home)=>{const scattered={조로:"쿠라이가나 섬",나미:"웨더리아",우솝:"보잉 열도",상디:"카마바카 왕국",쵸파:"토리노 왕국",로빈:"테킬라 울프",프랑키:"발지모아",브룩:"나마쿠라 섬"};n.mapFollow=false;n.home=id==="gl_scatter"?scattered[n.name]:id==="nami_leaves"?"코코야시 마을":id==="if_vivi_return"?"알바나":home==="와노쿠니"?"쿠리":home||P.place.name;n.isCrewCompanion=false;P.flags.crewCompanions=(P.flags.crewCompanions||[]).filter(id=>id!==n.id);},
  returning:(P,n)=>{n.mapFollow=true;n.home=P.place.name;n.isCrewCompanion=true;registerCompanionNpc(n,"동료와 재회",false);},
  train:(P,n)=>sk("무투술",n),
  swordTrain:(P,n)=>sk("검술",n),
  awaken:P=>awakenFruit(P.fruit==="고무고무 열매"?"니카의 힘이 깨어나 기어 5에 도달함":P.fruit+"의 능력이 각성함"),
  emperor:P=>{window.Warlord?.sync();achieve("사황");},
  news:(P,id,title)=>{const ev=CANON_EVENTS.find(e=>e.id===id);if(!ev)throw Error("스토리 세계 소식 없음: "+id);applyCanonMilestone(ev);addNews(title||ev.title);},
  death:(P,n,cause)=>npcDie(n,cause),
  log:line=>log(line),
  companionGrowthNotice:(n,line)=>companionGrowthNotice(n,line),
  king:P=>{achieve("원피스를 손에 넣음");achieve("해적왕 달성");achieve("꿈을 이룸: 해적왕이 되기");addNews(P.name+" — 해적왕 등극 (IF 최종장)");},
  freed:P=>{addNews("세계정부의 기존 체제가 무너지고 새로운 시대가 열림 (IF 최종장)");},
  bloodRelative:n=>isBloodRelative(n),
  settlements:()=>places.filter(x=>!x.storyOnly&&!x.special&&x.w>0&&!/플레반스|오하라|마리조아|임펠다운|라프텔|근해|그레이 터미널|콜보산|G-8|바르티고/.test(x.name)),
  hancockLove:P=>{
    let n=(P.npcs||[]).find(n=>n.dialogueProfile==="hancock"||n.canonId==="hancock"||n.name==="보아 핸콕");
    if(n?.alive===false)return null;
    if(!n)n=makeNpc({name:"보아 핸콕",gender:"여성",role:"지인",personality:"자존심이 강한",age:Math.max(18,canonYear()-1493),aff:"해적",job:"아마존 릴리의 황제",power:93,rel:85});
    n.canonId="hancock";n.dialogueProfile="hancock";n.dialogueCanonical=true;
    n.home="아마존 릴리";n.lastSeen=P.age;
    if(n.role==="배우자"&&P.spouseId===n.id)return n;
    const already=n.role==="연인"&&P.saga?.loverId===n.id;
    const d=n.dialogue||={};
    n.rel=Math.max(85,n.rel||0);d.trust=Math.max(80,d.trust||0);
    d.visits=Math.max(1,d.visits||0);d.firstVisitAge??=Math.max(0,P.age-2);
    d.lastVisitAge=P.age;d.stages=Array.isArray(d.stages)?d.stages:[];d.usedAt||={};d.history=Array.isArray(d.history)?d.history:[];
    d.conflicts=0;d.separated=false;delete d.separatedAge;d.hancockBoundariesUnderstood=true;
    if(!already){
      if(n.role!=="연인")(n.bondHist||=[]).push({a:realAge(),from:n.role,to:"연인"});
      n.role="연인";n.title=null;(P.saga||={}).loverId=n.id;P.saga.loverSince=realAge();
      d.datingAge=P.age;d.history.push({age:P.age,kind:"연애",detail:"최종전쟁 이후 핸콕과 서로의 마음을 확인함"});
      d.history=d.history.slice(-24);npcStory(n,"최종전쟁 이후 연인이 됨");log("보아 핸콕과 연인이 됨");
    }
    return n;
  },
  love:(P,n)=>{
    if(P.spouseId===n.id&&n.role==="배우자")return true;
    const role=n.role;
    if(marry(n,{preserveIdentity:true})===false||P.spouseId!==n.id)return false;
    (n.bondHist||=[]).push({a:P.age,from:role,to:"배우자"});
    if(P.saga?.loverId===n.id)P.saga.loverId=null;
    P.flags.canonMarriage=true;
    return true;
  },
  finish:(P,ending)=>{for(const ev of CANON_EVENTS)if(P.canonSeen[ev.id]===undefined)P.canonSeen[ev.id]=P.age;P.flags.canonNewsPending={};P.flags.gomuSagaStage=99;P.flags.storyFinale.completed=true;if(ending==="mentor"){const n=makeNpc({role:"제자",age:15,job:"해적 견습",rel:75,power:20});n.discArt="무예";}document.body.classList.remove("story-forced");},
  redClash:P=>{const v=filmRedVerdict;filmRedVerdict=null;return v?.player===P&&v.step===P.story?.redStep&&v.turn===P.story?.redTurn?v.result:null;},
  deadEndRace:P=>{const v=deadEndRaceVerdict;deadEndRaceVerdict=null;return v?.player===P&&v.story===P.story&&v.step===P.story?.deadEndStep?v.result:null;},
  gaspardeBattle:P=>{const v=gaspardeBattleVerdict;gaspardeBattleVerdict=null;return v?.player===P&&v.story===P.story&&v.step===P.story?.deadEndStep?v.result:null;},
  goldClash:P=>{const v=filmGoldVerdict;filmGoldVerdict=null;return v?.player===P&&v.step===P.story?.goldStep?v.won:null;},
  odds:b=>{const {base,minChance,maxChance=1,storyChanceBonus,storyPowerAdjustment=0,storyFruitFactor=1}=storyBattleRules(b,p,NativeLuffyStory.current(p)?.id);const chance=Math.max(winChance(base,{storyPowerAdjustment,storyFruitFactor}),Math.max(.05,Math.min(.9,minChance+diff().odds)));return "예상 승률 "+Math.round(emperorWinChance(Math.min(maxChance,storyChanceBonus?Math.min(1,.97+yubashiriBonus(),chance+storyChanceBonus):chance),b.foe,p)*100)+"%";},
  battle:(P,b)=>battle({foe:b.foe,...storyBattleRules(b,P,NativeLuffyStory.current(P)?.id),nonFatal:true,loseHp:[5,12]}),
  shanksDuel:(P,config)=>{const v=shanksDuelVerdict;shanksDuelVerdict=null;return v?.player===P&&v.story===P.story&&v.step===P.story?.index&&globalThis.ShanksDuel?.validResult(v.result,config.rounds)?v.result:null;},
  rocksChallenge:(P,kind)=>{const v=rocksChallengeVerdict;rocksChallengeVerdict=null;return v?.player===P&&v.story===P.story&&v.step===P.story?.index&&globalThis.RocksChallenges?.validResult(v.result,kind)?v.result:null;},
  rocksCareer:P=>{setCareer("해적","해적");P.rankTitle="선장";P.rankLevel=Math.max(0,careerLadder().indexOf("선장"));},
  fruits:()=>StoryDevilFruits.order.flatMap(g=>StoryDevilFruits.grades[g]).filter(f=>!["고무고무 열매","부활부활 열매","뱀뱀 열매 모델 야마타노오로치","시간시간 열매","어둠어둠 열매","흔들흔들 열매","물고기물고기 열매 모델 청룡","소울소울 열매"].includes(f)),
  rocksClaim:P=>{P.territory="하치노스";setControl("하치노스","록스 해적단");const s=P.flags.islandActions||={v:1,islands:{},history:[],serial:0};s.governance={place:"하치노스",crew:"록스 해적단",mode:"develop"};achieve("하치노스 점령");},
  rocksFamily:(P,id)=>{if(P.npcs.some(n=>n.canonId===id))return;const eris=id==="eris";const n=makeNpc({name:eris?"에리스":"마샬 D. 티치",role:eris?"지인":"자녀",gender:eris?"여성":"남성",age:eris?Math.max(18,P.age-5):0,rel:90,job:eris?"민간인":"아기",aff:"민간인"});n.canonId=id;n.storyRelative=true;n.home="갓 밸리";if(eris)marry(n,{preserveIdentity:true});else{n.bloodRelative=true;n.bornYear=P.birthYear+P.age;P.children=(P.children||0)+1;npcStory(n,"에리스와 록스 사이에서 태어남");}},
  rocksRescue:P=>{for(const n of P.npcs.filter(n=>n.storyRelative)){n.home="신세계 근해";n.mapFollow=false;}},
  rocksRetire:P=>{P.crew=null;P.ship=null;P.vessel=null;P.flags.ownCrew=false;P.flags.retired=true;P.territory=null;setCareer("은퇴자","민간인");},
  rocksLaughTale:P=>{achieve("마지막 섬 최초 도달 (록스 IF)");},
  rocksKing:P=>{achieve("세계의 왕 달성");addNews("록스 D. 지벡이 세계의 왕이 됨 (IF)");},
  rocksFinish:(P,ending)=>{for(const e of CANON_EVENTS)if(e.year<=P.birthYear+P.age)P.canonSeen[e.id]=Math.max(0,e.year-P.birthYear);P.flags.canonNewsPending={};P.flags.gomuSagaStage=99;document.body.classList.remove("story-forced");}
};
const NativeLuffyStory = typeof SHANKS_PAGE!=="undefined"&&SHANKS_PAGE?globalThis.ShanksStory.createAdapter(NativeStoryAPI):typeof ROCKS_PAGE!=="undefined"&&ROCKS_PAGE?globalThis.RocksStory.createAdapter(NativeStoryAPI):createAdapter(LuffyStory,NativeStoryAPI);
// Standalone cinematic QTE; the ordinary choice handler still owns normalization and saving.
// Play the optional intro clip before creating the timed QTE. No game clock runs here.
function playFilmGoldIntro(button,proceed){
  if(document.getElementById("filmGoldIntroOverlay")||document.getElementById("filmGoldClashOverlay")||!p?.story||NativeLuffyStory.current(p)?.id!=="film_gold_clash")return;
  const player=p,story=p.story,step=story.goldStep;
  const overlay=document.createElement("div");overlay.id="filmGoldIntroOverlay";
  overlay.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#050507;display:grid;place-items:center;padding:12px;box-sizing:border-box";
  overlay.innerHTML='<section role="dialog" aria-modal="true" aria-label="필살기 발동 영상" style="width:min(100%,760px);text-align:center;color:white"><div style="color:#ffe0a0;letter-spacing:.12em;font-weight:bold;margin-bottom:10px">FILM GOLD · FINAL CLASH</div><video data-clip playsinline webkit-playsinline muted preload="auto" style="display:block;width:100%;max-height:68vh;object-fit:contain;background:black;border-radius:8px"></video><button data-skip style="margin-top:12px;min-height:42px;padding:8px 22px;border:1px solid #aaa;background:#27232e;color:white;border-radius:8px;cursor:pointer">영상 건너뛰기</button></section>';
  const video=overlay.querySelector("[data-clip]"),skip=overlay.querySelector("[data-skip]");
  const active=()=>p===player&&p.story===story&&story.goldStep===step&&button.isConnected&&awaiting;
  let done=false,watchdog=null;
  const cleanup=()=>{clearTimeout(watchdog);try{video.pause();video.removeAttribute("src");video.load();}catch(_){}overlay.remove();if(button.isConnected)button.disabled=false;};
  const finish=()=>{if(done)return;done=true;const valid=active();cleanup();if(valid)playFilmGoldClash(button,proceed);};
  // Missing/blocked/stalled media must never prevent the fight.
  const armWatchdog=()=>{clearTimeout(watchdog);watchdog=setTimeout(finish,5000);};
  video.addEventListener("ended",finish,{once:true});
  video.addEventListener("error",finish,{once:true});
  video.addEventListener("playing",()=>{if(!done)armWatchdog();});
  video.addEventListener("timeupdate",()=>{if(!done)armWatchdog();});
  skip.onclick=finish;
  overlay.addEventListener("keydown",e=>{if(e.key==="Escape")finish();});
  document.body.appendChild(overlay);button.disabled=true;skip.focus();
  video.muted=true;video.playsInline=true;video.setAttribute("webkit-playsinline","");
  video.src="film-gold-clash-start.mp4";
  armWatchdog();
  try{const playing=video.play();if(playing&&typeof playing.catch==="function")playing.catch(finish);}catch(_){finish();}
}
function playFilmGoldClash(button,proceed){
  if(document.getElementById("filmGoldClashOverlay")||!p?.story||NativeLuffyStory.current(p)?.id!=="film_gold_clash")return;
  const player=p,step=p.story.goldStep,attempts=p.story.goldAttempts||0;
  const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const sword=!!p.flags.storySwordIF,normal=p.fruit==="고무고무 열매"&&!sword;
  const name=sword?"전력의 검격":normal?"고무고무 레오 렉스 바주카":"전력의 필살기";
  const overlay=document.createElement("div");overlay.id="filmGoldClashOverlay";
  overlay.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#080b15eF;display:grid;place-items:center;padding:16px;box-sizing:border-box";
  overlay.innerHTML=`<style>
#filmGoldClashOverlay button{font:inherit;color:#fff;cursor:pointer}
#filmGoldClashOverlay button:focus-visible{outline:3px solid white;outline-offset:3px}
#filmGoldClashOverlay [data-sprite] canvas{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
#filmGoldClashOverlay [data-arena]{isolation:isolate}
</style><section role="dialog" aria-modal="true" aria-label="필살기 충돌" style="box-sizing:border-box;width:min(100%,440px);max-height:96vh;overflow:auto;background:#101019;border:2px solid #e4b65a;border-radius:15px;padding:12px;color:#fff;text-align:center;box-shadow:0 0 34px #a36e23">
<div style="font-size:10px;letter-spacing:.2em;color:#ffe2a0">FILM GOLD · FINAL CLASH</div><h2 style="margin:4px 0;font-size:23px;color:#fff1c9;text-shadow:0 2px #985511">필살기 충돌!</h2>
<div data-arena style="height:clamp(235px,49vh,390px);position:relative;overflow:hidden;background:#090b18;border:1px solid #9d7437;border-radius:10px">
<svg data-cinema viewBox="0 0 320 410" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;overflow:hidden" aria-hidden="true">
<defs>
<radialGradient id="fgSky"><stop stop-color="#454056"/><stop offset=".46" stop-color="#241c39"/><stop offset="1" stop-color="#080a15"/></radialGradient>
<linearGradient id="fgGold" x1="0" y1="0" x2="1" y2=".45"><stop stop-color="#653109"/><stop offset=".23" stop-color="#c08012"/><stop offset=".42" stop-color="#ffe9a1"/><stop offset=".56" stop-color="#ffc642"/><stop offset=".82" stop-color="#956016"/><stop offset="1" stop-color="#ffdd79"/></linearGradient>
<linearGradient id="fgHaki" x1="0" y1=".2" x2="1" y2=".8"><stop stop-color="#080b18"/><stop offset=".35" stop-color="#292232"/><stop offset=".55" stop-color="#716173"/><stop offset=".65" stop-color="#372c3d"/><stop offset="1" stop-color="#130b18"/></linearGradient>
<linearGradient id="fgSlash" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#1d4f99"/><stop offset=".4" stop-color="#78e7ff"/><stop offset=".65" stop-color="#fff"/><stop offset="1" stop-color="#75c4fb"/></linearGradient>
<radialGradient id="fgBurst"><stop stop-color="#fff"/><stop offset=".2" stop-color="#fff8bf"/><stop offset=".44" stop-color="#ffbe42" stop-opacity=".8"/><stop offset="1" stop-color="#ff8020" stop-opacity="0"/></radialGradient>
<linearGradient id="fgTrailGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffcd3c" stop-opacity=".07"/><stop offset="1" stop-color="#ffe18b" stop-opacity=".85"/></linearGradient>
<linearGradient id="fgTrailRed" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#e54237" stop-opacity=".03"/><stop offset="1" stop-color="#ff624b" stop-opacity=".85"/></linearGradient>
</defs>
<rect width="320" height="410" fill="url(#fgSky)"/>
<g fill="#181426" stroke="#835c2b" stroke-width=".8" opacity=".7"><path d="M0 40H29V156H47V93H69V205H0Z"/><path d="M320 30H289V133H270V82H251V205H320Z"/><path d="M0 298H32V255H47V410H0Z"/><path d="M320 281H289V247H272V410H320Z"/></g>
<g data-speed fill="none" stroke-linecap="round"></g>
<g data-goldTrail fill="none" stroke="url(#fgTrailGold)" stroke-linecap="round"><path d="M95 -180Q65 -65 112 -10" stroke-width="18"/><path d="M225 -180Q249 -70 208 -14" stroke-width="13"/><path d="M132 -180Q103 -71 135 -17" stroke-width="8"/></g>
<g data-redTrail fill="none" stroke="url(#fgTrailRed)" stroke-linecap="round"><path d="M100 185Q64 66 113 7" stroke-width="18"/><path d="M219 185Q253 80 207 9" stroke-width="14"/><path d="M135 185Q110 70 135 20" stroke-width="8"/></g>
<!-- The gold fist has four rounded knuckles, engraved fingers, a thumb and a plated forearm. -->
<g data-goldFist stroke="#5d310c" stroke-width="3" stroke-linejoin="round">
<path d="M119 -240L205 -240L210 -106Q233 -86 234 -62L226 -43Q242 -32 226 -11L213 0L107 0Q88 -6 88 -27L90 -68Q93 -88 115 -103Z" fill="url(#fgGold)"/>
<path d="M118 -143L204 -143L210 -108L115 -108Z" fill="#aa6517"/><path d="M122 -139L201 -139" stroke="#ffe6a5" stroke-width="5"/>
<path d="M108 -75Q90 -68 90 -43Q90 -17 106 -10Q117 -5 127 -15L129 -52Q129 -70 108 -75Z" fill="url(#fgGold)"/>
<path d="M139 -81Q120 -81 120 -56L121 -17Q125 1 143 -2Q157 -5 157 -21L155 -59Q155 -80 139 -81Z" fill="url(#fgGold)"/>
<path d="M171 -79Q153 -82 153 -55L155 -16Q158 2 176 -2Q192 -7 191 -26L189 -58Q187 -77 171 -79Z" fill="url(#fgGold)"/>
<path d="M203 -73Q185 -78 185 -52L190 -16Q199 0 216 -10Q226 -16 225 -36L220 -56Q218 -70 203 -73Z" fill="url(#fgGold)"/>
<path d="M210 -101Q238 -96 241 -76L233 -46Q224 -35 211 -45L199 -65Q194 -81 210 -101Z" fill="url(#fgGold)"/>
<path d="M104 -29L105 -53M137 -23L135 -58M169 -24L169 -55M203 -27L201 -50" stroke="#fff2b7" stroke-width="4" stroke-linecap="round"/>
<path d="M110 -95L124 -101M181 -97L198 -92" stroke="#fff6c9" stroke-width="3"/>
</g>
<!-- Boundman's black armament fist, red haki ridges, thumb and steam. -->
<g data-playerFist stroke="#0d0913" stroke-width="3" stroke-linejoin="round">
<path d="M117 240L204 240L210 108Q233 88 234 63L226 43Q242 32 226 11L213 0L107 0Q88 6 88 27L90 68Q93 88 115 103Z" fill="url(#fgHaki)"/>
<path d="M117 103L210 108L204 139L119 142Z" fill="#9d332b"/>
<path d="M108 75Q90 68 90 43Q90 17 106 10Q117 5 127 15L129 52Q129 70 108 75Z" fill="url(#fgHaki)"/>
<path d="M139 81Q120 81 120 56L121 17Q125 -1 143 2Q157 5 157 21L155 59Q155 80 139 81Z" fill="url(#fgHaki)"/>
<path d="M171 79Q153 82 153 55L155 16Q158 -2 176 2Q192 7 191 26L189 58Q187 77 171 79Z" fill="url(#fgHaki)"/>
<path d="M203 73Q185 78 185 52L190 16Q199 0 216 10Q226 16 225 36L220 56Q218 70 203 73Z" fill="url(#fgHaki)"/>
<path d="M210 101Q238 96 241 76L233 46Q224 35 211 45L199 65Q194 81 210 101Z" fill="url(#fgHaki)"/>
<path d="M99 23L108 15L118 19M127 17L138 9L148 16M161 16L171 9L181 16M194 20L202 15L214 24" stroke="#f05749" stroke-width="4" fill="none"/>
<path d="M105 50L109 58M137 48L138 65M171 47L172 64M201 45L204 56" stroke="#a08a9f" stroke-width="3" stroke-linecap="round"/>
<path d="M111 93Q137 110 166 95T210 94" stroke="#d94a40" stroke-width="4" fill="none"/>
<g fill="none" stroke="#f2e7e5" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M110 119Q73 106 95 92Q71 78 80 59"/><path d="M210 120Q251 106 229 93Q252 77 246 60"/></g>
</g>
<g data-swordAttack style="display:none"><path d="M78 157Q22 77 115 16Q156 -12 237 7Q170 22 129 76Q100 111 78 157Z" fill="#3485b7" opacity=".65"/><path d="M79 143Q43 77 122 20Q167 -9 233 6Q154 35 122 81Q94 119 79 143Z" fill="url(#fgSlash)" stroke="#e8fcff" stroke-width="2"/><path d="M116 129Q99 75 168 34" stroke="#fff" stroke-width="4" fill="none"/></g>
<g data-impact><ellipse rx="125" ry="77" fill="url(#fgBurst)"/><g data-rings fill="none" stroke="#fff1b1"><ellipse rx="48" ry="15" stroke-width="3"/><ellipse rx="77" ry="24" stroke-width="1.8" opacity=".75"/><ellipse rx="110" ry="35" stroke-width="1" opacity=".4"/></g><g data-sparks></g><g data-lightning stroke-linejoin="bevel" stroke-linecap="round" fill="none"></g><path d="M-45 0L-13 -4L-4 -20L2 -7L32 -12L13 1L38 9L7 7L-5 20L-9 6Z" fill="#fff9de"/></g>
</svg>
<div data-enemy style="position:absolute;top:1%;left:3%;display:flex;align-items:center;gap:3px;background:#170d0bbd;border:1px solid #aa773f;border-radius:7px;padding:2px 6px;z-index:1"><div data-sprite data-enemySprite style="width:38px;height:48px"></div><div style="text-align:left"><b style="font-size:12px;color:#ffd86e">길드 테소로</b><div style="font-size:10px;color:#ffecc0">황금제의 일격 ↓</div></div></div>
<div data-player style="position:absolute;bottom:1%;right:3%;display:flex;align-items:center;gap:3px;background:#161020bd;border:1px solid #d84a46;border-radius:7px;padding:2px 6px;z-index:1"><div style="text-align:right"><b style="font-size:12px;color:#ffab95">몽키 D. 루피</b><div data-move style="font-size:10px;color:#fff1d9"></div></div><div data-sprite data-playerSprite style="width:38px;height:48px"></div></div>
<div data-finish style="position:absolute;inset:0;opacity:0;pointer-events:none;background:radial-gradient(ellipse,#fff9d6,#ffbf48 45%,transparent 80%)"></div>
</div>
<div style="display:flex;justify-content:space-between;font-size:12px;margin:7px 0 4px"><span style="color:#ffc0af">루피</span><b data-time style="font-variant-numeric:tabular-nums">10.0초</b><span style="color:#ffd06b">테소로</span></div>
<div role="progressbar" aria-label="필살기 우세도" aria-valuemin="0" aria-valuemax="100" style="height:12px;border:1px solid #f2cb70;border-radius:6px;background:#ae7726;overflow:hidden"><div data-bar style="height:100%;background:linear-gradient(90deg,#9f283b,#ff6044);width:50%"></div></div>
<p data-status aria-live="polite" style="margin:7px 0;min-height:18px;font-size:13px;font-weight:bold">연타해서 황금 주먹을 밀어 올려라!</p><button data-tap style="width:100%;min-height:57px;border:2px solid #ffbb83;border-radius:10px;background:linear-gradient(180deg,#ae352e,#6d1c27);font-size:22px;font-weight:bold;touch-action:manipulation;user-select:none;text-shadow:0 2px #4d1720">연타!!</button><button data-cancel style="margin-top:5px;padding:5px 14px;border:1px solid #777;border-radius:6px;background:#263246;font-size:11px">돌아가기</button></section>`;
  const el=s=>overlay.querySelector(s),tap=el("[data-tap]"),status=el("[data-status]");
  el("[data-move]").textContent=name+" ↑";
  const SD=globalThis.CanonSD;
  for(const [sel,id] of [["[data-enemySprite]","tesoro_giant"],["[data-playerSprite]",normal?"luffy_boundman":"luffy"]]){
    try{const sprite=SD?.copy(id);if(sprite)el(sel).appendChild(sprite);}catch(_){}
  }
  if(sword){el("[data-playerFist]").style.display="none";el("[data-swordAttack]").style.display="";}
  const svgNS="http://www.w3.org/2000/svg";
  const shape=(parent,tag,attrs)=>{const node=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));parent.appendChild(node);return node;};
  const speeds=Array.from({length:28},(_,i)=>shape(el("[data-speed]"),"path",{stroke:i%3===0?"#ffe19b":"#fa7865","stroke-width":i%5===0?2:1,opacity:.4}));
  const sparks=Array.from({length:28},(_,i)=>shape(el("[data-sparks]"),"path",{fill:i%3===0?"#fff9dc":i%3===1?"#ffba41":"#f56436"}));
  const bolts=Array.from({length:8},(_,i)=>shape(el("[data-lightning]"),"path",{stroke:i%2?"#ff674b":"#fff0a3","stroke-width":i%2?2:2.5}));
  let hitAt=-1000;
  document.body.appendChild(overlay);button.disabled=true;tap.focus();
  const arm=Number(p.hakiLv?.무장색)||0;
  // Slightly lower the gain per tap; retain combat, armament and retry bonuses.
  const power=Math.max(2.4,Math.min(4.6,2.6+(Number(p.combat)||0)*.010+arm*.007+attempts*.20));
  let gauge=50,frame=0,start=performance.now(),last=start,done=false;
  const resistance=Math.max(5,10.5-attempts*1.1),duration=10000;
  const active=()=>p===player&&p.story?.goldStep===step&&button.isConnected;
  const paint=now=>{
    const t=reduced?0:(now-start)/1000,hit=reduced?0:Math.max(0,1-(now-hitAt)/160);
    const y=205+(50-gauge)*2.45;
    const shake=reduced?0:Math.sin(t*70)*(1+hit*4);
    const offset=reduced?0:Math.sin(t*28)*2;
    el("[data-goldFist]").setAttribute("transform","translate("+shake+" "+(y-5+offset)+")");
    el("[data-playerFist]").setAttribute("transform","translate("+(-shake)+" "+(y+5-offset)+")");
    el("[data-swordAttack]").setAttribute("transform","translate("+(-shake)+" "+(y+3)+")");
    el("[data-goldTrail]").setAttribute("transform","translate(0 "+y+")");
    el("[data-redTrail]").setAttribute("transform","translate(0 "+y+")");
    el("[data-impact]").setAttribute("transform","translate(160 "+y+") scale("+(1+hit*.22)+")");
    el("[data-rings]").setAttribute("transform","scale("+(1+(reduced?0:(t*2%1)*.45))+")");
    for(let i=0;i<speeds.length;i++){
      const x=(i*73)%320,yy=(i*61+t*180*(i%2?1:-1)+41000)%410,dy=i%2?1:-1;
      speeds[i].setAttribute("d","M"+x+" "+yy+"l"+((160-x)*.08)+" "+(dy*(20+i%4*12)));
    }
    for(let i=0;i<sparks.length;i++){
      const a=i*2.39996,r=15+((i*11+t*115)%126),x=Math.cos(a)*r,z=Math.sin(a)*r*.5;
      const s=2+i%4;sparks[i].setAttribute("d","M"+x+" "+z+"l"+(s*2)+" -"+s+"l-"+s+" "+(s*2)+"Z");
      sparks[i].setAttribute("opacity",String(1-r/155));
    }
    for(let i=0;i<bolts.length;i++){
      const side=i%2?1:-1,reach=38+i*7+Math.sin(t*25+i)*9,dy=(i-3.5)*9;
      bolts[i].setAttribute("d","M"+(side*12)+" 0l"+(side*15)+" "+dy+"l"+(side*-5)+" "+(dy*.4)+"l"+(side*reach)+" "+(-dy*.3));
    }
    el("[data-bar]").style.width=gauge+"%";
    el('[role="progressbar"]').setAttribute("aria-valuenow",String(Math.round(gauge)));el("[data-time]").textContent=Math.max(0,(duration-(now-start))/1000).toFixed(1)+"초";
  };
  const close=()=>{cancelAnimationFrame(frame);overlay.remove();if(button.isConnected){button.disabled=false;button.focus();}};
  const cancel=()=>{if(done)return;done=true;close();};
  const resolve=won=>{if(done)return;done=true;cancelAnimationFrame(frame);tap.disabled=true;el("[data-cancel]").disabled=true;status.textContent=won?"승리! 황금의 벽을 부쉈다!":"패배! 다시 일어서라!";if(!reduced){const flash=el("[data-finish]");flash.style.background=won?"radial-gradient(ellipse,#fff9d6,#ffbf48 45%,transparent 80%)":"radial-gradient(ellipse,#ffe1b1,#b53121 50%,transparent 80%)";flash.animate?.([{opacity:.85},{opacity:.15}],{duration:520,fill:"forwards"});const loser=el(won?"[data-goldFist]":sword?"[data-swordAttack]":"[data-playerFist]");loser.animate?.([{transform:"translateY("+(205+(50-gauge)*2.45)+"px)"},{transform:"translateY("+(won?-160:510)+"px)",opacity:0}],{duration:500,fill:"forwards",easing:"ease-out"});}setTimeout(()=>{const valid=active();close();if(valid&&awaiting){filmGoldVerdict={player,step,won};proceed.call(button);}},reduced?0:550);};
  const tick=now=>{if(done)return;if(!active()){cancel();return;}gauge=Math.max(0,gauge-resistance*Math.max(0,now-last)/1000);last=now;paint(now);if(gauge<=0||now-start>=duration){resolve(false);return;}frame=requestAnimationFrame(tick);};
  tap.addEventListener("click",()=>{if(done||!active())return;const now=performance.now();if(now-start>=duration){resolve(false);return;}gauge=Math.max(0,gauge-resistance*Math.max(0,now-last)/1000);last=now;hitAt=now;gauge=Math.min(100,gauge+power);paint(now);if(gauge>=100)resolve(true);});
  tap.addEventListener("keydown",e=>{if(e.repeat)e.preventDefault();});
  el("[data-cancel]").onclick=()=>{if(performance.now()-start<400)return;cancel();};
  overlay.addEventListener("keydown",e=>{if(e.key==="Escape"&&performance.now()-start>=400)cancel();});
  paint(start);frame=requestAnimationFrame(tick);
}
/* Film Red: two simultaneous pixel stages, independent of the choice/clock system. */
function filmRedArena(f){
  const root=document.createElement("div");root.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:6px;color:white";
  for(const side of [0,1]){
    const pane=document.createElement("div");pane.style.cssText="position:relative;overflow:hidden;min-width:0;border:1px solid #84739c;border-radius:8px;text-align:center;background:"+(side?"linear-gradient(#172b47,#567681)":"linear-gradient(#30203e,#774567)");
    const title=document.createElement("b");title.textContent=side?"현실 세계":"우타 월드";title.style.cssText="display:block;font-size:12px;padding:5px";
    const art=document.createElement("div");art.style.cssText="position:relative;height:clamp(85px,20vw,150px);display:flex;justify-content:center;align-items:flex-end;gap:0";
    const boss=window.CanonSD?.copy("tot_musica"),hero=side?window.CanonSD?.copy("shanks"):window.drawBattleSD?.(p.name,true);
    const ally=side?null:window.CanonSD?.copy(p.story?.worldState?.events?.usoppAbandoned?"franky":"usopp");
    if(boss){boss.dataset.redBoss="";boss.style.cssText="position:absolute;left:50%;top:0;transform:translateX(-50%);width:65%;height:78%;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 0 5px #bb78cc)";art.append(boss);}
    if(hero){hero.dataset.redHero="";hero.style.cssText="position:relative;width:47%;height:55%;object-fit:contain;image-rendering:pixelated;z-index:1";art.append(hero);}
    if(!side&&ally){ally.style.cssText="position:relative;width:34%;height:45%;object-fit:contain;image-rendering:pixelated";art.append(ally);}
    const sub=document.createElement("small");sub.style.cssText="display:block;padding:4px;font-size:11px";sub.textContent=side?(f.ready||f.phase===3?"붉은 머리 · 공격 준비 완료":"붉은 머리 · 공격 준비 중"):"밀짚모자 일당";
    pane.append(title,art,sub);root.append(pane);
  }
  return root;
}
function playFilmRedFinal(button,proceed){
  if(document.getElementById("filmRedFinalOverlay")||!p?.story||p.story.redFinal?.phase!==3)return;
  const player=p,story=p.story,step=story.redStep,turn=story.redTurn,misses=story.redFinal.misses||0;
  const overlay=document.createElement("div");overlay.id="filmRedFinalOverlay";
  overlay.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#0d0a18ef;display:grid;place-items:center;padding:12px;box-sizing:border-box";
  overlay.innerHTML='<section role="dialog" aria-modal="true" aria-label="두 세계의 마지막 일격" style="width:min(100%,490px);max-height:95vh;overflow:auto;box-sizing:border-box;background:#20192d;border:1px solid #b78bd5;border-radius:14px;padding:14px;color:white;text-align:center"><div style="font-size:11px;letter-spacing:.14em;color:#d9b5f3">FILM RED · FINAL RESONANCE</div><h2 style="font-size:22px;margin:8px 0">두 세계의 마지막 일격</h2><div data-arena></div><p data-status aria-live="polite">금색 구간에서 공격! 중앙 초록 구간은 완벽한 공명.</p><div data-track style="position:relative;height:24px;background:#51465d;border-radius:6px;overflow:hidden"><div data-good style="position:absolute;top:0;height:100%;background:#be9650"></div><div style="position:absolute;left:45%;width:10%;height:100%;background:#61b788"></div><div data-needle style="position:absolute;top:0;height:100%;width:4px;background:white;box-shadow:0 0 6px white"></div></div><button data-hit type="button" style="font:inherit;font-weight:bold;margin:16px 0 6px;width:100%;min-height:48px;color:white;background:#8a3c70;border:1px solid #d89bd0;border-radius:8px">합동 필살기!</button><button data-cancel type="button" style="font:inherit;color:#ddd;background:transparent;border:0;padding:8px">돌아가기</button></section>';
  const arena=overlay.querySelector("[data-arena]");arena.append(filmRedArena({phase:3,ready:true}));
  const hit=overlay.querySelector("[data-hit]"),cancel=overlay.querySelector("[data-cancel]"),needle=overlay.querySelector("[data-needle]"),status=overlay.querySelector("[data-status]"),good=overlay.querySelector("[data-good]");
  const half=Math.min(35,13+misses*5),period=Math.min(2800,1450+misses*220);good.style.left=(50-half)+"%";good.style.width=2*half+"%";
  let raf=0,done=false,committed=false;const start=performance.now();
  const active=()=>p===player&&p.story===story&&story.redStep===step&&story.redTurn===turn&&button.isConnected&&awaiting;
  const position=now=>{const q=((now-start)/period)%2;return (q<=1?q:2-q)*100;};
  const cleanup=()=>{cancelAnimationFrame(raf);overlay.remove();if(button.isConnected)button.disabled=false;};
  const abort=()=>{if(done)return;done=true;cleanup();};
  const tick=now=>{if(!active()){abort();return;}needle.style.left="calc("+position(now)+"% - 2px)";raf=requestAnimationFrame(tick);};
  const finish=()=>{if(done||!active())return;done=true;cancelAnimationFrame(raf);hit.disabled=true;cancel.disabled=true;
    const distance=Math.abs(position(performance.now())-50),result=distance<=5?"perfect":distance<=half?"good":"miss";
    status.textContent=result==="perfect"?"PERFECT! 두 세계의 완벽한 공명":result==="good"?"GOOD! 합동 필살기 성공":"MISS! 공격 타이밍이 어긋났다";
    needle.style.left="calc("+position(performance.now())+"% - 2px)";
    if(result!=="miss"){
      for(const c of arena.querySelectorAll("[data-redHero]"))c.animate?.([{transform:"translateY(0)"},{transform:"translateY(-40%)"},{transform:"translateY(0)"}],{duration:480});
      for(const c of arena.querySelectorAll("[data-redBoss]"))c.animate?.([{opacity:1},{opacity:.2,filter:"brightness(3)"},{opacity:0}],{duration:650,fill:"forwards"});
      for(const [side,pane] of Array.from(arena.firstElementChild.children).entries()){window.CanonSD?.playEffect(pane,side?"haki":sideSword(player)?"slash":player.fruit==="고무고무 열매"?"rubber":"haki",1);}
    }
    setTimeout(()=>{if(committed)return;committed=true;const valid=active();cleanup();if(valid){filmRedVerdict={player,step,turn,result};proceed();}},result==="miss"?350:750);
  };
  function sideSword(P){return !!P.flags?.storySwordIF;}
  hit.onclick=finish;cancel.onclick=abort;overlay.addEventListener("keydown",e=>{if(e.key==="Escape")abort();});
  document.body.append(overlay);button.disabled=true;hit.focus();raf=requestAnimationFrame(tick);
}
// Render the shared-scale race inside the current story event. setEvent clears
// the previous chart, so it never leaks into a non-IF event or a reloaded scene.
function showSwordRace(host,race){
  if(!host||!race)return;
  const el=(tag,text,style)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(style)n.style.cssText=style;return n;};
  const panel=el("section",null,"margin:0 0 14px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--panel2);white-space:normal;display:grid;gap:10px");
  panel.setAttribute("aria-label","세계 최강의 검사 명성 경쟁");
  panel.append(el("strong","⚔ 세계 최강의 검사 · 명성 경쟁","font-size:14px"));
  for(const [label,score,color] of [["샹크스",race.player,"#ca454c"],["미호크",race.rival,"#5477c4"]]){
    const group=el("div",null,"display:grid;gap:4px");
    const head=el("div",null,"display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700");
    head.append(el("span",label),el("span",score+" / "+race.max,"font-variant-numeric:tabular-nums"));
    const track=el("div",null,"position:relative;height:15px;overflow:hidden;background:var(--bg);border:1px solid var(--line);border-radius:6px");
    track.setAttribute("role","progressbar");track.setAttribute("aria-label",label+"의 검사 명성");track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax",String(race.max));track.setAttribute("aria-valuenow",String(score));
    track.append(el("div",null,"height:100%;width:"+Math.max(0,Math.min(100,score/race.max*100))+"%;background:"+color+";border-radius:5px"));
    group.append(head,track);panel.append(group);
  }
  const diff=race.player-race.rival;
  const label=race.status==="champion"?"세계 최강의 검사 달성":race.status==="ended"?"경쟁 종료 · 미호크 칭호 유지":race.qualified?"칭호전 진출 조건 달성":"칭호전 조건: 명성 80+, 다른 검사 2승+, 결전 승리 시 추월";
  panel.append(el("div",diff===0?"동률":(diff>0?"샹크스":"미호크")+" "+Math.abs(diff)+"점 앞섬","font-size:12px;font-weight:700"));
  panel.append(el("div","검사 상대 전적 "+race.wins+"승 "+race.losses+"패 · "+label,"font-size:12px;line-height:1.5"));
  if(race.latest){const v=race.latest;panel.append(el("div",v.name+" · "+v.outcome+" | 샹크스 +"+v.player+"점 / 미호크 +"+v.rival+"점","font-size:12px;color:var(--muted);line-height:1.5"));}
  host.prepend(panel);
}
/* 기존 setEvent, showArtFor, 선택 결과, 전투, 인생 정보, 지도, 저장을 사용한다. */
function storyDraw(x,record=true){
  const info=NativeLuffyStory.progress(p);
  // Keep the narrative independent of the episode/ship/IF status.
  const meta={...info,ship:p.ship||null,place:p.place?.name||null,ifSummary:NativeLuffyStory.ifSummary(p).trim()};
  setEvent(ageLabel()+" — "+x.title,x.body,x.choices||null,"스토리 모드",record,meta,x.fruitAvatar||null);
  showArtFor(x);
  if(x.swordRace)showSwordRace($("scene"),x.swordRace);
  if(x.shanksDuel){
    const btn=$("choices")?.querySelector("button");
    if(btn){
      const proceed=btn.onclick,config=x.shanksDuel;
      btn.onclick=()=>{
        if(!awaiting||btn.disabled||!p?.story)return;
        if(!globalThis.ShanksDuel){(globalThis.GameDialog?.tell||alert)("결투를 불러오지 못했습니다. 새로고침 후 다시 시도해주세요.");return;}
        const player=p,story=p.story,step=story.index;
        const active=()=>p===player&&p.story===story&&story.index===step&&btn.isConnected&&awaiting&&!finished;
        const restore=()=>{if(btn.isConnected){btn.disabled=false;btn.focus();}};
        btn.disabled=true;
        const opened=globalThis.ShanksDuel.open({...config,active,onClose:restore,onFinish:result=>{
          if(active()&&globalThis.ShanksDuel.validResult(result,config.rounds)){
            shanksDuelVerdict={player,story,step,result};btn.disabled=false;proceed.call(btn);
          }else restore();
        }});
        if(!opened)restore();
      };
    }
  }
  if(x.rocksChallenges&&globalThis.RocksChallenges){
    const buttons=[...$("choices").querySelectorAll("button")];
    x.rocksChallenges.forEach((challenge,i)=>{const btn=buttons[i];if(!challenge||!btn)return;const proceed=btn.onclick;btn.onclick=()=>{
      if(!awaiting||btn.disabled||!p?.story)return;
      const player=p,story=p.story,step=story.index;
      const active=()=>p===player&&p.story===story&&story.index===step&&btn.isConnected&&awaiting&&!finished;
      const restore=()=>{if(btn.isConnected){btn.disabled=false;btn.focus();}};
      btn.disabled=true;
      const opened=globalThis.RocksChallenges.open({...challenge,active,onClose:restore,onFinish:result=>{
        if(active()&&globalThis.RocksChallenges.validResult(result,challenge.kind)){rocksChallengeVerdict={player,story,step,result};btn.disabled=false;proceed.call(btn);}else restore();
      }});
      if(!opened)restore();
    };});
  }
  if(x.rocksGrid&&globalThis.IslandDevelopment){
    const host=document.createElement("div");host.style.cssText="margin:10px 0;padding:8px;border:1px solid var(--line);border-radius:10px";$( "scene").prepend(host);
    const owner=p,story=p.story,D=globalThis.IslandDevelopment,island=p.flags.islandActions?.islands?.["하치노스"]||{prosperity:50,security:50,approval:50,buildings:{}};
    D.mount(host,{island,name:"하치노스",budget:p.money,enabled:true,commit:commands=>{if(p!==owner||p.story!==story||!NativeLuffyStory.grid(p,commands,D))return false;normalize();render();saveGame(false);host.replaceChildren();host.textContent="하치노스 발전 계획이 확정되었습니다. 다음 사건으로 진행하세요.";return true;}});
  }
  if(x.redSync){
    const f=x.redSync,panel=document.createElement("div");
    panel.style.cssText="margin:12px 0;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--panel2);white-space:normal";
    panel.appendChild(filmRedArena(f));
    const label=document.createElement("div");label.style.cssText="font-weight:800;margin-top:8px";
    label.textContent=f.phase===1?"1/3 · 분신 제압":f.phase===2?"2/3 · 방어막 파괴":"3/3 · 마지막 합동 필살기";panel.appendChild(label);
    for(const [name,value,color] of [["방어막",f.shield,"#c15378"],["두 세계의 공명",f.sync,"#dfb862"]]){
      const line=document.createElement("div");line.textContent=name+" "+value+"%";line.style.marginTop="5px";
      const bar=document.createElement("progress");bar.max=100;bar.value=value;bar.setAttribute("aria-label",name);bar.style.cssText="width:100%;accent-color:"+color;panel.append(line,bar);
    }
    $("scene").prepend(panel);
    if(f.phase===3){const btn=$("choices")?.querySelector("button");if(btn){const proceed=btn.onclick;btn.onclick=()=>{if(awaiting&&!btn.disabled)playFilmRedFinal(btn,proceed);};}}
  }
  if(x.deadEndRace){
    const btn=$("choices")?.querySelector("button");
    if(btn){const proceed=btn.onclick;btn.onclick=()=>{
      if(!awaiting||btn.disabled||!p?.story||typeof globalThis.DeadEndRace?.open!=="function")return;
      const player=p,story=p.story,step=story.deadEndStep;
      const active=()=>p===player&&p.story===story&&story.deadEndStep===step&&btn.isConnected&&awaiting&&!finished;
      btn.disabled=true;
      const opened=globalThis.DeadEndRace.open({active,onClose:()=>{if(btn.isConnected){btn.disabled=false;btn.focus();}},onFinish:result=>{if(active()){deadEndRaceVerdict={player,story,step,result};proceed.call(btn);}}});
      if(!opened)btn.disabled=false;
    };}
  }
  if(x.gaspardeBattle){
    const btn=$("choices")?.querySelector("button");
    if(btn){const proceed=btn.onclick;btn.onclick=()=>{
      if(!awaiting||btn.disabled||!p?.story||typeof globalThis.GaspardeBattle?.open!=="function")return;
      const player=p,story=p.story,step=story.deadEndStep;
      const active=()=>p===player&&p.story===story&&story.deadEndStep===step&&btn.isConnected&&awaiting&&!finished;
      btn.disabled=true;
      const restore=()=>{if(btn.isConnected){btn.disabled=false;btn.focus();}};
      const opened=globalThis.GaspardeBattle.open({active,prep:story.deadEndPrep,onClose:restore,onFinish:result=>{
        if(active()&&globalThis.GaspardeBattle.validResult(result)&&result.won){gaspardeBattleVerdict={player,story,step,result};btn.disabled=false;proceed.call(btn);}else restore();
      }});
      if(!opened)restore();
    };}
  }
  if(x.goldClash){
    const btn=$("choices")?.querySelector("button");
    if(btn){const proceed=btn.onclick;btn.onclick=()=>{if(awaiting&&!btn.disabled)playFilmGoldIntro(btn,proceed);};}
  }
  const fill=$("yearProgress");if(fill)fill.style.width=info.percent+"%";
  const bar=$("yearBar");if(bar)bar.setAttribute("aria-valuenow",String(info.percent));
}
// Result snapshots contain display-only data, never a callable effect or a pending reward.
function storyPendingResult(P){
  const x=P?.story?.pendingBattleResult;
  return x&&typeof x.key==="string"&&x.key.startsWith("battle_")&&typeof x.title==="string"&&typeof x.body==="string"?x:null;
}
function storyRememberResult(P,x,selectionText=""){
  if(!P?.story||!x||!String(x.key).startsWith("battle_"))return null;
  const result={key:x.key,title:String(x.title),body:String(x.body),essential:true,choices:null,applied:true,
    tags:Array.isArray(x.tags)?x.tags.filter(t=>typeof t==="string"):[],
    selectionText:String(selectionText||"")};
  for(const k of ["sdId","sdPlayerId","sdFoe","sdFoeName"])if(typeof x[k]==="string")result[k]=x[k];
  P.story.pendingBattleResult=result;
  return result;
}
function storyShowPending(record=false){
  const x=storyPendingResult(p);if(!x)return false;
  scenes=[x];sceneIndex=0;storyDraw(x,record);
  const el=$("lastResult");
  if(!record&&el){el.textContent=x.selectionText||"";el.style.whiteSpace="pre-line";el.style.display=x.selectionText?"":"none";}
  return true;
}
// Successful retirement is not death; retain the completed save for viewing.
// Shanks' finale is a saved, explicit result screen. A living ending can
// enter free life only through its own button; the sacrifice is terminal.
function showShanksFinale(finale){
  if(!finale.shanksEnding)return false;
  stopClock();if(autoAdvanceTimer){clearInterval(autoAdvanceTimer);autoAdvanceTimer=null;}
  scenes=[];sceneIndex=0;awaiting=false;paused=true;
  if(!finished)saveGame(false);
  finished=true;
  const dead=finale.shanksEnding==="sacrifice",owner=p;
  const body=finale.endingBody||"빨간 머리 샹크스의 항해가 끝났습니다.";
  setEvent("엔딩 — "+finale.title,body,null,"샹크스 스토리 완결",false);
  showArtFor({tags:[finale.endingArt||"Shanks","Shanks"],sdPlayerId:"shanks"});
  const host=$("scene"),el=(tag,txt,style)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(style)n.style.cssText=style;return n;};
  const panel=el("section",null,"margin:16px 0 4px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel2);white-space:normal");
  panel.setAttribute("aria-label","샹크스 최종 인생 기록");
  panel.append(el("div","샹크스의 항해 기록","font-size:13px;font-weight:800;color:var(--muted);margin-bottom:8px"));
  const grid=el("div",null,"display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px");
  const t=finale.endingTitleFlags||{},titles=[t.king&&"해적왕",t.emperor&&"사황",t.sword&&"세계 최강의 검사"].filter(Boolean).join(" · ")||"해적";
  const rival=finale.endingRival||{};
  for(const [label,value] of [["마지막 나이",(finale.endingAge??p.age)+"세"],["최종 현상금",Number(finale.endingBounty??p.bounty??0).toLocaleString("ko-KR")+" 베리"],["최종 칭호",titles],["미호크 결투",(rival.w||0)+"승 "+(rival.loss||0)+"패 "+(rival.draw||0)+"무"],["루피",finale.endingLuffy||"해적"],["우타",finale.endingUta||"미확인"],["샹크스의 생사",dead?"사망 · 루피 생존":"생존"]]){
    const tile=el("div",null,"padding:9px 10px;border:1px solid var(--line);border-radius:9px;min-width:0");
    tile.append(el("div",label,"font-size:11px;color:var(--muted);margin-bottom:4px"),el("div",value,"font-size:14px;font-weight:800;overflow-wrap:anywhere"));grid.append(tile);
  }
  panel.append(grid);host?.append(panel);
  $("continueBtn").disabled=true;$("hint").textContent=dead?"샹크스가 루피를 지키고 희생했습니다. 이 인생은 여기서 완결됩니다.":"샹크스 스토리 모드가 완결되었습니다.";
  const add=(label,run)=>{const b=document.createElement("button");b.type="button";b.className="choice";b.textContent=label;b.onclick=run;$("choices").appendChild(b);};
  if(!dead)add("빨간 머리 해적단과 자유 인생을 이어간다",()=>{
    if(p!==owner||p.flags.storyFinale!==finale||!finale.summaryPending||finale.terminal)return;
    finale.summaryPending=false;finished=false;paused=false;awaiting=false;scenes=[];sceneIndex=0;
    $("continueBtn").disabled=false;saveGame(false);newYear();
  });
  add("타이틀로 돌아가기",()=>location.reload());
  const fill=$("yearProgress");if(fill)fill.style.width="100%";
  const bar=$("yearBar");if(bar)bar.setAttribute("aria-valuenow","100");
  return true;
}
function showStoryEnding(){
  const finale=p.flags.storyFinale;
  if(finale?.shanks&&finale.shanksEnding&&(finale.terminal||finale.summaryPending))return showShanksFinale(finale);
  if(!finale?.terminal)return false;
  stopClock();if(autoAdvanceTimer){clearInterval(autoAdvanceTimer);autoAdvanceTimer=null;}
  scenes=[];sceneIndex=0;awaiting=false;paused=true;
  if(!finished)saveGame(false);
  finished=true;
  const place=finale.settlement||p.place?.name||"후샤 마을";
  if(finale.rocks){setEvent("엔딩 — "+finale.title,(finale.ending==="king"?"이무를 쓰러뜨리고 세계의 왕이 되었다. 오랜 야망의 끝에서 새로운 시대가 시작된다.":"세계의 왕이라는 꿈을 내려놓고 에리스와 티치, 가족을 지키는 삶을 선택했다.")+NativeLuffyStory.ifSummary({...p,story:p.storyHistory}),null,"록스 스토리 완결",false);showArtFor({tags:["rocks"],sdPlayerId:"rocks"});$("continueBtn").disabled=true;$("hint").textContent="록스 스토리 엔딩을 달성했습니다.";const btn=document.createElement("button");btn.className="choice";btn.textContent="타이틀로 돌아가기";btn.onclick=()=>location.reload();$("choices").appendChild(btn);const fill=$("yearProgress");if(fill)fill.style.width="100%";return true;}
  const body=finale.earlyAce&&finale.earlyAceOutcome==="victory"?"검은수염을 쓰러뜨린 두 형제는 흰수염과 동료들의 품으로 무사히 돌아왔다. 에이스의 공개 처형도 정상전쟁도 일어나지 않았다. 가족을 지켜 낸 불꽃과 고무의 모험은 여기서 막을 내린다.":finale.ending==="mentor"?"해적왕은 바다에서 물러나 "+place+"에서 새로운 세대의 스승이 되었다. 수많은 모험의 경험과 자유를 향한 의지는 제자들에게 이어진다.":"해적왕은 "+place+"에 정착했다. 거센 바다에서의 모험을 추억하며 남은 삶을 평온하게 살아간다.";
  setEvent("엔딩 — "+finale.title,body+"\n\n"+(finale.earlyAce?"에이스 IF 루트가 완결되었습니다.":"해적왕의 모험이 완결되었습니다.")+"\n"+NativeLuffyStory.ifSummary({...p,story:p.storyHistory}),null,"스토리 완결",false);
  showArtFor({tags:finale.earlyAce?["ace"]:["luffy"]});
  $("continueBtn").disabled=true;$("hint").textContent="스토리 엔딩을 달성했습니다.";
  const button=document.createElement("button");button.className="choice";button.type="button";button.textContent="타이틀로 돌아가기";button.onclick=()=>location.reload();$("choices").appendChild(button);
  const fill=$("yearProgress");if(fill)fill.style.width="100%";
  const bar=$("yearBar");if(bar)bar.setAttribute("aria-valuenow","100");
  return true;
}
function storyPresent(record=true){
  stopClock();if(autoAdvanceTimer){clearInterval(autoAdvanceTimer);autoAdvanceTimer=null;}
  if(p.story)NativeLuffyStory.prepare(p);
  if(storyShowPending(false))return;
  if(p.health<=0||p.flags.deathCause?.unavoidable){die();return;}
  if(NativeLuffyStory.finishStory?.(p)){
    if(showStoryEnding())return;
    const finale=p.flags.storyFinale;
    const body=finale.shanks?"빨간 머리 해적단과 자유롭게 항해합니다.\n"+NativeLuffyStory.ifSummary(p):finale.rocks?"록스의 모험은 끝나지 않았다. 지금까지의 선택과 인연을 안고 자유롭게 살아갑니다.":finale.postWarComplete?"가족들과 함께 마지막 섬에 도달해 해적왕의 꿈을 이뤘습니다. 이제 새로운 바다에서 자유롭게 살아갑니다.":finale.earlyAce?({victory:"에이스와 함께 흰수염 해적단의 새로운 항해를 시작합니다.",rescued:"에이스와 남은 가족을 지키며 새로운 바다로 나아갑니다.",lost:"에이스와 흰수염의 뜻을 기억하며 살아남은 동료들과 항해합니다."}[finale.earlyAceOutcome]):finale.ending==="love"?(p.flags.storyHancockRomance?"아마존 릴리에서 보아 핸콕과 서로의 마음을 확인합니다. 두 사람은 새로운 삶을 함께 시작합니다.":finale.partnerName+"와 함께 "+finale.settlement+"에서 새로운 삶을 시작합니다. 이제 사랑하는 사람과 한 해씩 살아갑니다."):"동료들과 계속해서 새로운 바다를 항해합니다. 지금까지의 모험과 인연은 기록으로 남았습니다.";
    scenes=[];sceneIndex=0;setEvent("엔딩 — "+(finale.title||"새로운 시대"),body,null,"자유 인생");showArtFor({tags:[finale.shanks?"shanks":finale.rocks?"rocks":"luffy"],sdPlayerId:finale.shanks?"shanks":finale.rocks?"rocks":null});saveGame(false);return;
  }
  NativeLuffyStory.fixIdentity(p);
  const x=NativeLuffyStory.scene(p);
  if(!x){
    scenes=[];sceneIndex=0;
    setEvent("스토리 완료","지금까지의 모험은 저장됩니다."+NativeLuffyStory.ifSummary(p),null,"스토리 모드",record);
    showArtFor({tags:[p.flags.rocksStory?"rocks":"luffy"],sdPlayerId:p.flags.rocksStory?"rocks":null});
    if(autoAdvanceTimer){clearInterval(autoAdvanceTimer);autoAdvanceTimer=null;}
    $("continueBtn").disabled=true;const fill=$("yearProgress");if(fill)fill.style.width="100%";paused=true;saveGame(false);return;
  }
  scenes=[x];sceneIndex=0;storyDraw(x,record);saveGame(false);
}
function storyFinish(){
  if(!p?.story||finished||awaiting)return;
  if(storyPendingResult(p)){
    delete p.story.pendingBattleResult;
    scenes=[];sceneIndex=0;
    if(p.health<=0||p.flags.deathCause?.unavoidable){die();return;}
    storyPresent();return;
  }
  // Choice-free scenes advance only via the existing Continue control/auto timer.
  // Persist the cursor only after applying their effects; rendering/reloading does not pay twice.
  const previous=scenes[sceneIndex];
  if(previous?.autoRun&&!previous.applied){
    previous.applied=true;
    previous.autoRun();
    normalize();
    render();
  }
  // battle()이 공용 큐에 추가한 결과 장면만 먼저 보여 준다.
  const following=scenes.slice(sceneIndex+1).find(x=>/^battle_/.test(String(x.key)));
  if(following){storyRememberResult(p,following,$("lastResult")?.innerText||"");storyShowPending(true);saveGame(false);return;}
  if(p.health<=0||p.flags.deathCause?.unavoidable){die();return;}
  storyPresent();
}

/* The first free voyage belongs to a living, present Straw Hat. The plan is save data,
   not a rerolled scene: loading or repainting cannot change the proposed destination. */
function firstPostStoryVoyagePlan(P,places,visited=[],pick=xs=>xs[0]){
  const f=P?.flags?.storyFinale,v=f?.firstVoyage;
  if(!f?.completed||f.terminal||f.earlyAce||f.ending!=="adventure"||v?.status!=="pending")return null;
  if(v.plan)return v.plan;
  const crew=(P.npcs||[]).filter(n=>n.alive&&n.storyCrew&&!n.storyAway&&n.isCrewCompanion!==false);
  const priorities=["나미","로빈","징베","우솝","상디","쵸파","프랑키","브룩","조로","비비"];
  const companion=priorities.map(name=>crew.find(n=>n.name===name)).find(Boolean)||crew[0];
  if(!companion){v.status="skipped";return null;}
  const here=P.place?.name,sea=P.sea||P.place?.sea;
  const pool=places.filter(x=>x.name&&x.name!==here&&x.sea===sea&&x.w>0&&!x.special&&!x.storyOnly&&!/마리조아|임펠다운|라프텔|플레반스|오하라|바르티고|근해/.test(x.name+" "+x.country));
  const seen=new Set([...visited,here]),countries=new Set([P.place?.country,...places.filter(x=>seen.has(x.name)).map(x=>x.country)].filter(Boolean));
  const novel=pool.filter(x=>!seen.has(x.name)&&!countries.has(x.country));
  const unvisited=pool.filter(x=>!seen.has(x.name));
  const rank=xs=>{const canon=xs.filter(x=>x.canon==="본편");return canon.length?canon:xs;};
  const candidates=novel.length?novel:unvisited.length?unvisited:pool;
  const dest=candidates.length?pick(rank(candidates)):null;
  if(!dest){v.status="skipped";return null;}
  const remaining=pool.filter(x=>x.name!==dest.name);
  const familiar=remaining.filter(x=>seen.has(x.name));
  const usual=(familiar.length?pick(familiar):remaining.length?pick(remaining):null);
  v.plan={companionId:companion.id,companionName:companion.name,destination:dest.name,usualDestination:usual?.name||null,unexplored:!seen.has(dest.name),newIsland:!countries.has(dest.country)};
  return v.plan;
}
function completeFirstPostStoryVoyage(P,choice,places,move){
  const v=P?.flags?.storyFinale?.firstVoyage;
  if(v?.status!=="pending"||!v.plan||!["investigate","continue"].includes(choice))return false;
  const plan=v.plan,name=choice==="investigate"?plan.destination:plan.usualDestination;
  const dest=places.find(x=>x.name===name);
  if(dest)move(dest);
  if(choice==="investigate"){
    P.knowledge=Math.min(100,(P.knowledge||0)+4);P.happiness=Math.min(100,(P.happiness||0)+3);P.relationship=Math.min(100,(P.relationship||0)+3);
    const n=(P.npcs||[]).find(n=>n.id===plan.companionId&&n.alive&&!n.storyAway);
    if(n)n.rel=Math.min(100,(n.rel||0)+5);
  }else P.knowledge=Math.min(100,(P.knowledge||0)+2);
  v.status="done";v.choice=choice;v.resolvedAge=P.age;v.actualDestination=dest?.name||null;
  return true;
}

if(typeof module!=="undefined"&&module.exports)module.exports={LuffyStory,createAdapter,storyBattleRules,storyPendingResult,storyRememberResult,firstPostStoryVoyagePlan,completeFirstPostStoryVoyage};
