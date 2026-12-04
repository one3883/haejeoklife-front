/* 루피 스토리 모드 — 공용 게임 엔진의 사건 데이터 및 진행 어댑터. */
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
n("merry",3,"고잉 메리호","카야가 고잉 메리호를 선물했다. 우솝도 바다의 용감한 전사가 되기 위해 배에 올랐다.",{join:"우솝",ship:"고잉 메리호"}),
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
return {chapters,story,general,viviSail,aceEscape,aceWarEnd,aceAfter};
})();

function createAdapter(E,A){
  const crewMeta={"조로":{job:"검사",age:19,power:36},"나미":{job:"항해사",age:18,power:10,gender:"여성"},"우솝":{job:"저격수",age:17,power:12},"상디":{job:"요리사",age:19,power:36},"쵸파":{job:"의사",age:15,power:24},"로빈":{job:"고고학자",age:28,power:40,gender:"여성"},"프랑키":{job:"조선공",age:34,power:47},"브룩":{job:"음악가",age:88,power:45},"비비":{job:"공주",age:16,power:14,gender:"여성"}};
  const locations=["후샤 마을","쉘즈 타운","오렌지 마을","시롭 마을","발라티에","코코야시 마을","로그타운","리버스 마운틴","위스키 피크","리틀 가든","드럼섬","나노하나","유바","알바나","모크 타운","엔젤 아일랜드","롱 링 롱 랜드","워터 세븐","에니에스 로비","워터 세븐","스릴러 바크","샤본디 제도","아마존 릴리","임펠다운","마린포드","아마존 릴리","루스카이나","샤본디 제도"];
  function state(P){return P.story;}
  // 진행 커서와 영구 기록을 분리한다. 종료된 IF도 세계 상태와 이력에 남는다.
  const nodeIndex=id=>E.story.findIndex(n=>n.id===id);
  function ensureIF(P){
    const s=state(P);
    if(s.ifHistory&&s.worldState)return;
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
  }
  function recordIF(P,route,event,choice,outcome,characters={},events={},inferred=false){
    const s=state(P),w=s.worldState;
    // 각 사건의 결과는 별도로 보존하고 현재 상태만 갱신한다.
    if(s.ifHistory.some(r=>r.route===route&&r.event===event))return;
    for(const [id,patch] of Object.entries(characters))w.characters[id]={...w.characters[id],...patch};
    Object.assign(w.events,events);
    const changes={characters:Object.fromEntries(Object.keys(characters).map(id=>[id,{...w.characters[id]}])),events:{...events}};
    s.ifHistory.push({route,event,choice,outcome,age:inferred?null:P.age,chapter:E.story[s.index]?.chapter??null,inferred,changes});
  }
  function current(P){
    const s=state(P),base=E.story[s.index];
    if(s.viviStep!==undefined)return E.viviSail[s.viviStep];
    if(s.aceStep!==undefined)return E.aceAfter[s.aceStep];
    if(s.worldState?.events?.aceRescue==="success"){
      if(base?.id==="gl_ace_death")return E.aceEscape;
      if(base?.id==="gl_war_end")return E.aceWarEnd;
    }
    return base;
  }
  function worldCharacter(P,id){ensureIF(P);return state(P).worldState.characters[id]||null;}
  function ifSummary(P){
    ensureIF(P);
    const s=state(P),w=s.worldState;
    const v=w.events.viviBoarding,a=w.events.aceRescue;
    const entries=[];
    if(v)entries.push("비비 승선 제안: "+({accepted:"승선 중",returned:"승선 후 왕국 귀환",declined:"원작대로 작별"}[v]||v));
    if(a)entries.push("에이스 구출: "+({success:"구출 성공 · 생존",failed:"구출 실패",canon:"원작 선택",revenge:"구출 성공 · 검은수염 추적 중",completed:"구출 성공 · 이후 검은수염과의 전투에서 사망",legacy_canon:"원작대로 사망"}[a]||a));
    if(a&&w.characters.ace.alive===false&&a!=="completed")entries[entries.length-1]+=" · "+w.characters.ace.deathCause+"에게 사망";
    return entries.length?"\n\nIF 선택 기록\n"+entries.join("\n"):"";
  }
  function active(P){return (P.npcs||[]).filter(n=>n.alive&&n.storyCrew&&!n.storyAway);}
  function eligible(P){return E.general.filter(g=>(!g.requires||active(P).some(n=>n.name===g.requires))&&(!g.crew||active(P).length>=g.crew));}
  function options(P,g){return g.options.filter(o=>!o.crew||active(P).length>=o.crew);}
  function ready(P){
    const s=state(P),node=current(P);
    if(!node)return null;
    A.place(P,locations[node.chapter]);
    if(node.rest){
      const pool=eligible(P);
      let g=pool.find(x=>x.id===s.pending);
      if(!g){const fresh=pool.filter(x=>!s.seen.includes(x.id));g=A.pick(fresh.length?fresh:pool);s.pending=g.id;}
      return g;
    }
    return node;
  }
  function initialize(P){
    P.story={version:2,index:0,pending:null,seen:[],attempts:0,arrivedChapter:0};
    P.flags.storyMode=true; P.canonId="luffy";
    P.flags.rankingChallenge=false;
    P.age=17;P.ageBand="청소년기";P.name="몽키 D. 루피";P.gender="남성";P.race="인간";
    P.parents="가프·다단의 보호 아래 성장";P.family="해적을 꿈꾸는 소년";
    P.parentProfile={occupation:"혁명가",rank:"혁명군 총사령관",wealth:"미상"};
    P.birthYear=1505;P.canonSeen={};P.money=0;P.health=85;P.happiness=65;P.knowledge=8;P.relationship=35;P.bounty=0;P.bountyIssued=false;
    P.npcs=[];P.fruit=null;P.fruitCount=0;P.abilities=[];P.haki=[];
    A.career(P);A.fruit(P);P.combat=30;P.fruitMastery=8;
    P.crew="밀짚모자 해적단";P.focus="운동";A.ship(P,"작은 배");
    A.place(P,locations[0]);ensureIF(P);
  }
  function valid(P){const s=P?.story;return !!s&&s.version===2&&Number.isInteger(s.index)&&s.index>=0&&s.index<=E.story.length&&Array.isArray(s.seen)&&s.seen.every(id=>E.general.some(g=>g.id===id))&&Number.isInteger(s.attempts)&&s.attempts>=0&&s.attempts<=2&&(s.viviStep===undefined||(E.story[s.index]?.id==="gl_robin_join"&&Number.isInteger(s.viviStep)&&s.viviStep>=0&&s.viviStep<E.viviSail.length))&&(s.aceStep===undefined||(E.story[s.index]?.id==="gl_brothers"&&Number.isInteger(s.aceStep)&&s.aceStep>=0&&s.aceStep<E.aceAfter.length&&["success","revenge"].includes(s.worldState?.events?.aceRescue)))&&(s.ifHistory===undefined&&s.worldState===undefined||Array.isArray(s.ifHistory)&&s.worldState&&typeof s.worldState.characters?.ace?.alive==="boolean"&&typeof s.worldState.characters?.vivi?.alive==="boolean"&&s.worldState.events&&typeof s.worldState.events==="object")&&(s.attempts===0||!!current(P)?.battle)&&(s.pending===null||!!current(P)?.rest&&E.general.some(g=>g.id===s.pending));}
  function effects(P,e={}){
    const caps={health:100,happiness:100,combat:100,knowledge:100,fruitMastery:40,money:1e12,bounty:1e12,relationship:100};
    for(const [k,v] of Object.entries(e)){
      const key=k==="bond"?"relationship":k;
      if(key in caps)P[key]=Math.max(key==="health"?1:0,Math.min(caps[key],(P[key]||0)+v));
      if(k==="bond")for(const n of active(P))n.rel=Math.min(100,(n.rel||0)+v);
      if(k==="bounty"&&P.bounty>0)P.bountyIssued=true;
    }
  }
  function syncCrew(P,node){
    if(node.join&&!P.npcs.some(n=>n.storyCrew&&n.name===node.join))A.join(P,node.join,crewMeta[node.join]);
    for(const n of P.npcs.filter(n=>n.storyCrew)){
      if(node.away?.includes(n.name)){n.storyAway=true;A.away(P,n,node.id);}
      if(node.returning?.includes(n.name)){n.storyAway=false;A.returning(P,n);}
      if(n.name==="나미"&&node.clear==="namiTemporary")n.title="항해사";
    }
    if(node.ship)A.ship(P,node.ship);
    if(node.age && P.age<node.age){const d=node.age-P.age;P.age=node.age;for(const n of P.npcs.filter(n=>n.storyCrew))n.age+=d;}
    if(node.bounty){P.bounty=node.bounty;P.bountyIssued=true;}
    if(node.ability){P.abilities ||= [];if(!P.abilities.includes(node.ability))P.abilities.push(node.ability);}
    if(node.haki){P.haki ||= [];P.hakiLv ||= {};for(const h of node.haki){if(!P.haki.includes(h))P.haki.push(h);P.hakiLv[h]=Math.max(P.hakiLv[h]||0,node.age?30:10);}}
    if(node.age){if(P.story.hakiFocus)P.hakiLv[P.story.hakiFocus]=40;P.canonSeen ||= {};P.canonSeen.newera=P.age;}
    if(node.haki?.includes("패왕색")){P.abilities ||= [];if(!P.abilities.includes("패왕색 패기"))P.abilities.push("패왕색 패기");}
    if(node.canon){P.canonSeen ||= {};P.canonSeen[node.canon]=P.age;}
    if(P.vessel)P.vessel.crew=Math.min(P.vessel.cap||99,1+active(P).length);
  }
  function advance(P,i){
    ensureIF(P);
    const s=state(P),node=current(P);
    if(!node)return false;
    let selected;
    if(node.rest){
      const g=ready(P),o=options(P,g)[i];if(!o)return false;
      effects(P,o.effect);if(g.id==="training"||g.id==="zoro"&&i===0)A.train(P,i===0?3:1);
      s.seen.push(g.id);s.pending=null;A.log(g.title+" — "+o.label);
    }else if(node.battle){
      if(i!==0)return false;
      const b=node.battle;
      if(s.attempts<2){
        // 실제 공용 battle()을 호출하므로 전략 전투, 승패 결과창, 전투력 등이 그대로 적용된다.
        const won=A.battle(P,b);
        if(!won){s.attempts++;effects(P,{health:5,combat:2,fruitMastery:1});P.health=Math.max(25,P.health);delete P.flags.injuredUntil;A.log("다시 일어나 "+b.foe+"에게 도전할 준비를 함");return true;}
      }else{A.log("궁지에서 기회를 잡아 "+b.foe+"을(를) 제압함");}
      effects(P,{combat:2,fruitMastery:1,happiness:2});A.log(b.win);s.attempts=0;
    }else{
      const o=node.choices?.[i];if(node.choices&&!o||!node.choices&&i!==0)return false;
      if(o){selected=o;effects(P,o.effect);if(o.hakiFocus)s.hakiFocus=o.hakiFocus;}effects(P,node.effect);A.log(node.title+(o?" — "+o.label:""));
    }
    if(node.id==="gl_vivi_farewell"){
      const joined=!!selected?.viviSail;
      recordIF(P,"vivi_boarding",node.id,selected.label,joined?"success":"canon",{vivi:{everJoined:joined,crew:joined?"temporary":"none",location:joined?"고잉 메리호":"알라바스타"}},{viviBoarding:joined?"accepted":"declined"});
    }
    if(node.id==="if_vivi_return")recordIF(P,"vivi_boarding",node.id,"왕국 귀환","completed",{vivi:{crew:"former",location:"알바나"}},{viviBoarding:"returned"});
    if(node.id==="gl_ace_freed"){
      const attempted=selected?.aceChoice==="rescue";
      const won=attempted&&A.battle(P,selected.rescueBattle);
      if(attempted&&!won){P.health=Math.max(25,P.health);delete P.flags.injuredUntil;}
      if(won){effects(P,{combat:2,fruitMastery:1});A.log(selected.rescueBattle.win);}
      recordIF(P,"ace_rescue",node.id,selected.label,won?"success":attempted?"failed":"canon",{ace:{alive:true,location:won?"흰수염 해적단 피난선":"마린포드",rescuedAtMarineford:!!won}},{aceRescue:won?"success":attempted?"failed":"canon"});
    }
    if(node.id==="gl_ace_death")recordIF(P,"ace_rescue",node.id,"정상전쟁에서 사망","canon",{ace:{alive:false,location:"마린포드",deathCause:"아카이누",deathEvent:"marineford"}});
    if(node.id==="if_ace_revenge")recordIF(P,"ace_rescue",node.id,"검은수염에게 복수하러 출항","progress",{ace:{location:"검은수염 추적 중"}},{aceRescue:"revenge"});
    if(node.id==="if_ace_blackbeard_death")recordIF(P,"ace_rescue",node.id,"검은수염과의 전투에서 사망","completed",{ace:{alive:false,location:"미상",deathCause:"검은수염",deathEvent:"revenge_battle"}},{aceRescue:"completed"});
    syncCrew(P,selected?.join?{...node,join:selected.join}:node);
    if(s.viviStep!==undefined){if(++s.viviStep>=E.viviSail.length)delete s.viviStep;}
    else if(s.aceStep!==undefined){if(++s.aceStep>=E.aceAfter.length)delete s.aceStep;}
    else {s.index++;if(selected?.viviSail)s.viviStep=0;if(node.id==="gl_war_end"&&s.worldState.events.aceRescue==="success")s.aceStep=0;}
    return true;
  }
  function fixIdentity(P){P.name="몽키 D. 루피";P.gender="남성";P.race="인간";P.canonId="luffy";P.flags.storyMode=true;}
  function needsArrival(P){const node=current(P),s=state(P);if(!node)return false; if(!Number.isInteger(s.arrivedChapter))s.arrivedChapter=Math.max(0,P.place?.name===locations[node.chapter]||node.chapter===4&&P.place?.name==="바라티에"?node.chapter:node.chapter-1); return s.arrivedChapter<node.chapter;}
  function chips(e={}){const labels={health:"건강",happiness:"행복",combat:"전투력",knowledge:"지식",fruitMastery:"열매 숙련도",bond:"관계",money:"돈",bounty:"현상금",martial:"무투술"};return Object.entries(e).filter(([k,v])=>labels[k]&&v).map(([k,v])=>[(v>0?"▲ ":"▼ ")+labels[k],v>0?"up":"down"]);}
  function scene(P){
    ensureIF(P);
    const s=state(P),node=current(P);
    if(!node)return null;
    fixIdentity(P);
    if(needsArrival(P)){
      const x=A.arrival(P,locations[node.chapter]);
      return {...x,storyArrival:true,choices:x.choices.map(c=>({...c,impact:c.impact||[],run:()=>{c.run();s.arrivedChapter=node.chapter;},_romancePriority:true}))};
    }
    const event=ready(P);
    let list;
    if(node.rest)list=options(P,event).map((o,i)=>({title:o.label,desc:"",impact:chips({...o.effect,...(event.id==="training"||event.id==="zoro"&&i===0?{martial:i===0?3:1}:{})})}));
    else if(node.battle)list=[{title:s.attempts>=2?"마지막 기회를 놓치지 않는다":"맞서 싸운다",desc:s.attempts>=2?"원작의 이야기를 이어갑니다.":A.odds(node.battle),impact:s.attempts>=2?chips({combat:2,fruitMastery:1,happiness:2}):[["⚔ 전투","risk"],["🎲 결과가 갈림","risk"]]}];
    else list=node.choices?node.choices.map(o=>({title:o.label,desc:(o.desc||"")+(o.rescueBattle?" "+A.odds(o.rescueBattle):""),impact:[...chips({...node.effect,...o.effect}),...(o.join?[["♥ 동료 합류","rel"]]:[]),...(o.rescueBattle?[["⚔ 전투","risk"],["IF 분기 가능","big"]]:[])]})):[{title:"다음 장면",desc:"",impact:[...chips(node.effect),...(node.join||node.returning?[["♥ 동료 합류","rel"]]:[]),...(node.away?[["동료 일시 이탈","risk"]]:[]),...(node.ship?[["⛵ 선박 변경","big"]]:[])]}];
    const milestones=[...(node.bounty?[["▲ 현상금","up"]]:[]),...(node.age?[["2년 경과","big"]]:[]),...(node.haki?[["▲ 패기","up"]]:[]),...(node.ability?[["▲ "+node.ability,"up"]]:[])];
    if(milestones.length)for(const o of list)o.impact=[...(o.impact||[]),...milestones];
    const tags=node.tags|| (node.id==="dreams"?["The Dreams of Five People"]:node.battle?[node.battle.foe==="해왕류"?"seaking":"battle"]:node.id==="mihawk"?["mihawk"]:node.id==="join_zoro"?["zoro"]:node.id==="sanji"?["sanji"]:["luffy"]);
    return {key:"story_"+node.id,essential:true,tags,title:event.title,body:event.body+(node.battle&&s.attempts>0?"\n\n다시 도전할 준비를 마쳤습니다.":""),choices:list.map((o,i)=>({...o,impact:o.impact?.length?o.impact:[["스토리 진행","big"]],run:()=>advance(P,i),_romancePriority:true}))};
  }
  return {initialize,valid,scene,advance,active,current,eligible,options,ready,fixIdentity,needsArrival,chips,worldCharacter,ifSummary};

}
const STORY_ONLY_PLACES = Object.fromEntries(["리버스 마운틴","위스키 피크","리틀 가든","에니에스 로비","임펠다운","마린포드","루스카이나","스릴러 바크","아마존 릴리","발라티에"].map(name=>[name,{name,country:name,sea:name==="발라티에"?"이스트 블루":"그랜드 라인 전반부",canon:"본편",storyOnly:true}]));
function storyDestination(name){return places.find(x=>x.name===name)||STORY_ONLY_PLACES[name];}
const NativeLuffyStory = createAdapter(LuffyStory,{
  pick:xs=>xs[Math.floor(Math.random()*xs.length)],
  arrival:(P,name)=>{const dest=storyDestination(name);if(!dest)throw Error("스토리 목적지 없음: "+name);const x=arrivalScene(dest);x.tags=["island_"+name];if(["임펠다운","마린포드","루스카이나","아마존 릴리","에니에스 로비"].includes(name)){x.choices=[{title:"이야기를 이어간다",desc:"현재 상황에 맞춰 이동합니다.",impact:[["스토리 진행","big"]],run:()=>arrive(dest)}];return x;}const effects=[[["🎲 결과가 갈림","risk"],["⚔ 전투 가능","risk"]],[["▲ 지식","up"],["▲ 관계","up"]],[["▲ 건강","up"],["▲ 선체","up"]]];x.choices.forEach((c,i)=>c.impact=effects[i]);return x;},
  place:(P,name)=>{
    const dest=storyDestination(name);
    if(!dest)throw Error("스토리 목적지 없음: "+name);
    if(P.place?.name!==dest.name){P.place=dest;P.sea=dest.sea;markSea();log(dest.name+"에 도착함");}
    for(const n of P.npcs||[])if(n.storyCrew&&n.storyAway)n.mapFollow=false;
  },
  career:P=>{setCareer("해적","해적"); P.rankTitle="선장"; P.rankLevel=Math.max(0,careerLadder().indexOf("선장")); for(const e of CANON_EVENTS){P.canonSeen[e.id]=Math.max(0,e.year-P.birthYear);if(e.id==="luffy_departure")break;}},
  fruit:P=>eatFirstFruit("고무고무 열매"),
  ship:(P,name)=>{if(name==="없음"){P.ship=null;P.vessel=null;return;}P.ship=name;P.vessel=makeVessel(name==="사우전드 써니호"?"브리간틴":"소형 범선",name);P.vessel.crew=1;},
  join:(P,name,m)=>{const n=makeNpc({name,role:"동료",title:m.job,job:m.job,age:m.age,gender:m.gender||"남성",power:m.power,rel:65,aff:"해적"});n.storyCrew=true; n.canonId=({조로:"zoro",나미:"nami",우솝:"usopp",상디:"sanji",쵸파:"chopper",로빈:"robin",프랑키:"franky",브룩:"brook",비비:"vivi"})[name];n.mapFollow=true;n.home=P.place.name;registerCompanionNpc(n,"밀짚모자 해적단",false);},
  away:(P,n,id)=>{const scattered={조로:"쿠라이가나 섬",나미:"웨더리아",우솝:"보잉 열도",상디:"카마바카 왕국",쵸파:"토리노 왕국",로빈:"테킬라 울프",프랑키:"발지모아",브룩:"나마쿠라 섬"};n.mapFollow=false;n.home=id==="gl_scatter"?scattered[n.name]:id==="nami_leaves"?"코코야시 마을":id==="if_vivi_return"?"알바나":P.place.name;n.isCrewCompanion=false;P.flags.crewCompanions=(P.flags.crewCompanions||[]).filter(id=>id!==n.id);},
  returning:(P,n)=>{n.mapFollow=true;n.home=P.place.name;n.isCrewCompanion=true;registerCompanionNpc(n,"동료와 재회",false);},
  train:(P,n)=>sk("무투술",n),
  log:line=>log(line),
  odds:b=>`예상 승률 ${Math.round(Math.max(winChance(.55-b.level/75),Math.max(.05,Math.min(.9,.35+diff().odds)))*100)}%`,
  battle:(P,b)=>battle({foe:b.foe,base:.55-b.level/75,nonFatal:true,loseHp:[5,12],minChance:.35})
});
/* 기존 setEvent, showArtFor, 선택 결과, 전투, 인생 정보, 지도, 저장을 사용한다. */
function storyDraw(x,record=true){
  const body=x.body+(!x.storyArrival&&p.ship?"\n\n현재 선박: "+p.ship+". "+p.place.name+"에 머물고 있습니다.":"")+NativeLuffyStory.ifSummary(p);
  setEvent(ageLabel()+" — "+x.title,body,x.choices||null,"스토리 모드",record);
  showArtFor(x);
  const fill=$("yearProgress");if(fill)fill.style.width=(100*p.story.index/LuffyStory.story.length)+"%";
}
function storyPresent(record=true){
  stopClock();if(autoAdvanceTimer){clearInterval(autoAdvanceTimer);autoAdvanceTimer=null;}
  NativeLuffyStory.fixIdentity(p);
  const x=NativeLuffyStory.scene(p);
  if(!x){
    scenes=[];sceneIndex=0;
    setEvent("19세 — 그랜드 라인 전반부 완주","밀짚모자 일당이 다시 모였습니다. 다음 목적지는 어인섬입니다. 이후 스토리는 다음 업데이트에서 이어집니다. 지금까지의 모험은 저장됩니다."+NativeLuffyStory.ifSummary(p),null,"스토리 모드",record);
    showArtFor({tags:["luffy"]});
    if(autoAdvanceTimer){clearInterval(autoAdvanceTimer);autoAdvanceTimer=null;}
    $("continueBtn").disabled=true;const fill=$("yearProgress");if(fill)fill.style.width="100%";paused=true;saveGame(false);return;
  }
  scenes=[x];sceneIndex=0;storyDraw(x,record);saveGame(false);
}
function storyFinish(){
  if(!p?.story)return;
  // battle()이 공용 큐에 추가한 결과 장면만 먼저 보여 준다.
  const following=scenes.slice(sceneIndex+1).find(x=>/^battle_/.test(String(x.key)));
  if(following){scenes=[following];sceneIndex=0;storyDraw(following);saveGame(false);return;}
  storyPresent();
}
if(typeof module!=="undefined"&&module.exports)module.exports={LuffyStory,createAdapter};
