(function canonSD(){
"use strict";
const D=[
["beckman","벤 베크맨",["베크맨","벤 벡맨","Benn Beckman","Ben Beckman"],"소총 사격","laser"],
["yasopp","야솝",["야소프","Yasopp"],"원거리 저격","laser"],
["roux","럭키 루",["럭키루","럭키 럭","Lucky Roux"],"돌진 타격","shock"],
["hongo","혼고",["Hongo"],"봉술 타격","staff"],
["limejuice","라임주스",["라임 주스","Limejuice"],"전격 봉술","thunder"],
["building_snake","빌딩 스네이크",["빌딩스네이크","Building Snake"],"쌍검 공격","dual"],
["bonk_punch","본크 펀치",["봉크 펀치","본크펀치","Bonk Punch"],"묵직한 주먹","shock"],
["miru","미루",["샹크스의 제자 미루"],"주먹","shock"],
["ren","렌",["샹크스의 제자 렌"],"목검 참격","slash"],
["varga","전 사황 바르가",["바르가","Varga"],"거검 참격","greatslash"],
["shanks_baby","아기 샹크스",["샹크스 아기","Baby Shanks"],"","shock"],
["shanks_child","어린 샹크스",["견습 선원 샹크스","Child Shanks"],"목검 참격","slash"],
["shanks_young","젊은 샹크스",["양팔의 샹크스","청년 샹크스","Young Shanks"],"그리폰의 참격","haki"],
["buggy_child","어린 버기",["견습 선원 버기","Child Buggy"],"단검 공격","blade"],
["mihawk_young","젊은 미호크",["청년 미호크","Young Mihawk"],"검술 참격","greatslash"],
["rayleigh_young","젊은 레일리",["청년 레일리","Young Rayleigh"],"검술 참격","slash"],
["gaban_young","젊은 가반",["젊은 스코퍼 가반","Young Gaban"],"쌍도끼 공격","axes"],
["ace_child","어린 에이스",["소년 에이스","Child Ace"],"쇠파이프 일격","shock"],
["sabo_child","어린 사보",["소년 사보","Child Sabo"],"쇠파이프 일격","shock"],
["uta","우타",["Uta","세계 최고의 가희 우타","가희 우타"],"노래의 힘","wave"],
["uta_child","어린 우타",["child Uta","Uta child","샹크스의 딸 우타","유년기 우타"],"노래","wave"],
["tot_musica","토트 무지카",["Tot Musica","마왕 토트 무지카","토트 무지카의 분신"],"마왕의 파동","shadow"],
["loki","로키",["Loki","저주받은 왕자 로키","엘바프의 왕자 로키"],"라그니르","clubthunder"],
["loki_nidhogg","로키 니드호그 형태",["Loki Nidhogg","로키 용 형태","로키 니드호그","니드호그 로키","로키의 용 형태","니드호그의 등장"],"검은 뇌격","clubthunder"],
["baccarat","바카라",["Baccarat","럭키럭키 열매 — 바카라"],"행운 빼앗기","shock"],
["vista","비스타",["Vista","화검 비스타","꽃검 비스타"],"쌍검 참격","dual"],
["burgess","지저스 바제스",["Jesus Burgess","Burgess","바제스","지저스 버제스","챔피언 바제스"],"파동 엘보","shock"],
["deuce","마스크드 듀스",["Masked Deuce","Deuce","듀스","마스크드 데우스"],"주먹","shock"],
["sugar","슈거",["Sugar","슈가","돈키호테 슈거"],"장난감 변환","shock"],
["kaku","카쿠",["Kaku","CP9 카쿠","CP0 카쿠","각성한 카쿠"],"람각","slash"],
["sentomaru","센토마루",["Sentomaru","센토마루 부대장"],"아시가라 도코이","shock"],
["drake","X 드레이크",["X Drake","엑스 드레이크","드레이크","디에스 드레이크","X·드레이크"],"쌍무기 참격","dual"],
["tashigi","타시기",["Tashigi","타시기 대령","타시기 소위"],"시구레 참격","slash"],
["future_vale","벨 D. 카이런",[],"파도 가르기","slash"],
["future_red","레온 발렌",[],"홍련의 참격","haki"],
["future_beast","그롬 바르칸",[],"산맥 붕괴","clubthunder"],
["future_toto","마들렌 로제",[],"사탕폭풍","thunder"],
["future_abyss","노크 드레이븐",[],"심해의 압력","dark"],
["future_blade","이사라 렌",[],"백야 일섬","greatslash"],
["future_steel","카르도 벤",[],"철벽 절단","blade"],
["future_wander","세츠 나기",[],"쌍월","dual"],
["future_storm","시온 아르크",[],"회오리 베기","greatslash"],
["future_marshal","아델 크로스",[],"해원의 철권","shock"],
["future_amber","황섬 리오넬",[],"황금 섬광","laser"],
["future_tide","청류 마레",[],"조류 격진","wave"],
["future_wind","백풍 노아",[],"백풍 난격","slash"],
["future_retired","오르반 케일",[],"낙조의 일격","haki"],
["future_raider","가르트 멜",[],"송곳니 돌진","saw"],
["future_remnant","세베르 로크",[],"철쇄 압박","shock"],
["future_hunter","미라 벨트",[],"은빛 올가미","dual"],
["future_guard","에릭 도른",[],"방파제 타격","shock"],
["cp_agent","사이퍼 폴 비밀 요원",["사이퍼 폴 연락 요원"],"지건","finger"],
["cp_instructor","사이퍼 폴 교관",[],"철괴","shock"],
["cp_masked","CP0 최정예 가면 요원",["CP0 가면 요원"],"지건","finger"],
["cp_defector","사이퍼 폴 탈주 요원",[],"지건","finger"],
["cp_fruit_target","정부가 추적하는 능력자",[],"강력한 일격","shock"],
["cp_obstruction","정부 임무 방해 세력",[],"강력한 일격","shock"],
["cp_raider","정부 호송선을 습격한 해적단",[],"강력한 일격","shock"],
["cp_armed","기밀 작전을 방해하는 무장 세력",[],"강력한 일격","shock"],
["rocks","록스 D. 지벡",["록스","데이비 D. 지벡","Rocks D. Xebec"],"이클립스 참격","greatslash"],
["harald","하랄드",["엘바프의 왕 하랄드"],"거인의 참격","greatslash"],
["shiki","시키",["금사자 시키"],"쌍검 참격","dual"],
["ochoku","왕직",["왕 직"],"강력한 참격","slash"],
["john","캡틴 존",["존 선장"],"검술 참격","slash"],
["silveraxe","은부",["실버 액스"],"도끼 강타","axes"],
["eris","에리스",[],"","shock"],
["luffy","루피",["몽키 D. 루피","밀짚모자 루피","루피와 밀짚모자 해적단"],"고무고무 피스톨","rubber"],
["luffy_marine","해군 루피",["해군 대위 루피","해군 신병 루피","Marine Luffy"],"철권","shock"],
["zoro","조로",["롤로노아 조로","삼도류 검사 롤로노아 조로"],"삼도류 참격","triple"],
["shanks","샹크스",["붉은 머리 샹크스","빨간 머리 샹크스","샹크스와 빨간 머리 해적단","사황 붉은 머리 샹크스"],"패왕색을 두른 일격","haki"],
["kaido","카이도",["백수의 카이도","카이도우","카이도와 백수 해적단"],"뇌명팔괘","clubthunder"],
["bigmom","빅맘",["빅 맘","샬롯 링링","링링","빅맘과 빅맘 해적단"],"프로메테우스","fire"],
["teach","검은수염",["blackbeard","검은 수염","마샬 D. 티치","마셜 D. 티치","티치","검은수염과 검은수염 해적단","검은수염 해적단의 마샬 D. 티치"],"흡인 — 블랙 홀","dark"],
["mihawk","미호크",["쥬라큘 미호크","쥬라큘·미호크","세계 최강의 검사 쥬라큘 미호크","세계 최강의 검사 미호크","매의 눈 미호크"],"흑도 요루의 참격","greatslash"],
["crocodile","크로커다일",["사 크로커다일","사막의 왕 크로커다일"],"사블레스","sand"],
["akainu","아카이누",["사카즈키","사카즈키(아카이누)","해군 대장 아카이누","아카이누 대장","해군 원수 아카이누"],"명구 — 마그마 주먹","magma"],
["kizaru","키자루",["볼사리노","볼사리노(키자루)","해군 키자루","키자루 대장"],"빛의 연탄","laser"],
["arlong","아론",["톱상어 아론"],"키리바치 톱날 검","saw"],
["imu","이무",["변신한 이무","변신한 이무와 신의 기사단"],"그림자 잠식","shadow"],
["ace","에이스",["포트거스 D. 에이스","이글이글 열매 능력자 포트거스 D. 에이스","불주먹 에이스"],"불주먹","fire"],
["whitebeard","흰수염",["흰 수염","에드워드 뉴게이트","뉴게이트","흔들흔들 열매 능력자 에드워드 뉴게이트"],"진동 — 해진","quake"],
["law","트라팔가 로",["트라팔가 D. 워텔 로","수술수술 열매 능력자 트라팔가 로","죽음의 외과의 트라팔가 로","로"],"룸 — 감마 나이프","room"],
["sanji","상디",["검은다리 상디","빈스모크 상디","검은 다리 상디"],"디아블 잠브","kick"],
["garp","가프",["몽키 D. 가프","해군 영웅 몽키 D. 가프","해군 영웅 가프"],"주먹 뼈 충돌","shock"],
["kuma","쿠마",["바솔로뮤 쿠마","폭군 바솔로뮤 쿠마"],"우르수스 쇼크","paw"],
["lucci","롭 루치",["루치","CP0 롭 루치","CP9 롭 루치"],"지건","finger"],
["jack","잭",["가뭄 잭","가뭄의 잭","백수 해적단 대간판 가뭄의 잭"],"쌍검 참격","dual"],
["ryuma","좀비 류마",["류마","시모츠키 류마","검호 류마"],"슈스이 참격","slash"],
["daz","다즈 보네스",["다즈 보니스","강철 인간 다즈 보네스","Mr. 1","Mr.1","미스터 1"],"스파스파 팔 칼날","blade"],
["aokiji","아오키지",["쿠잔","쿠잔(아오키지)","아오키지 대장","해군 대장 아오키지"],"아이스 타임","ice"],
["bullet","더글라스 불릿",["불릿","귀신의 후계자 더글라스 불릿","Douglas Bullet","더글라스 불리트"],"합체 — 강철 갑옷","shock"],
["bullet_armor","더글라스 불릿 갑옷 합체형",["불릿 갑옷 합체형","불릿 갑옷 합체","Union Armado","Unión Armado"],"강철 주먹","shock"],
["bullet_awakened","더글라스 불릿 각성 거대형",["거대 불릿","불릿 각성 거대형","불릿 각성형","각성한 더글라스 불릿"],"거대한 주먹","shock"],
["tesoro","길드 테소로",["길드 테조로","황금제 길드 테소로","테소로","Gild Tesoro"],"황금 주먹","goldfist"],
["tesoro_giant","테소로 황금 거인",["황금 거인 테소로","길드 테소로 황금 거인"],"황금제의 일격","goldfist"],
["doflamingo","도플라밍고",["돈키호테 도플라밍고","천야차 도플라밍고"],"새장 — 조여드는 실","thread"],
["rayleigh","실버즈 레일리",["레일리","명왕 레일리","명왕 실버즈 레일리","해적왕의 오른팔 레일리","Silvers Rayleigh","패휘감을 쓰는 전설적인 강자"],"검술 참격","slash"],
["gaban","스코퍼 가반",["가반","스코퍼·가반","스코퍼 가반(노년)","해적왕의 왼팔 스코퍼 가반","산을 먹는 자 가반","Scopper Gaban","쌍도끼를 쓰는 전설적인 강자"],"쌍도끼 연속 공격","axes"],
["hancock","보아 핸콕",["핸콕","보아 행콕","해적 여제 보아 핸콕","여제 핸콕","Boa Hancock"],"메로메로 멜로우","hearts"],
["fujitora","후지토라",["잇쇼","잇쇼(후지토라)","후지토라 대장","해군 대장 후지토라","후지토라 잇쇼 대장","해군 본부의 후지토라 잇쇼 대장","Fujitora"],"중력도","gravity"],
["ryokugyu","료쿠규",["료쿠규우","료쿠규 대장","아라마키","아라마키(료쿠규)","해군 대장 료쿠규","Ryokugyu"],"숲의 흡수","vines"],
["magellan","마젤란",["마젤란 서장","임펠다운 서장 마젤란","임펠다운의 마젤란","독독 열매 능력자 마젤란","Magellan"],"독룡 히드라","hydra"],
["enel","에넬",["갓 에넬","신 에넬","번개번개 열매 능력자 에넬","Enel"],"번개 공격","bluebolt"],
["katakuri","카타쿠리",["샬롯 카타쿠리","샤롯 카타쿠리","장성 카타쿠리","샬롯·카타쿠리","빅맘 해적단의 샬롯 카타쿠리","Charlotte Katakuri"],"떡떡 열매 거대한 주먹","mochi"],
["moria","겟코 모리아",["겟코모리아","게코 모리아","모리아","스릴러 바크의 지배자 겟코 모리아","Gecko Moria"],"그림자 빼앗기","scissors"],
["wani","S-와니",["S와니","세라핌 크로커다일","S-와니 (세라핌 크로커다일)","S-Crocodile","S-Wani"],"독룡 히드라","hydra"],
["jinbe","징베",["바다의 협객 징베","조타수 징베","Jinbe","Jimbei","Jinbei"],"어인 가라테·오천장 기와정권","wave"],
["seaking","해왕류",["해왕류 출현","거대한 해왕류","초대형 해왕류","해왕류의 습격","Sea King"],"물어뜯기","bite"],
["nami","나미",["도둑고양이 나미","Nami"],"클리마 택트","bluebolt"],
["usopp","우솝",["저격왕 우솝","갓 우솝","Usopp"],"필살 초록성","vines"],
["chopper","쵸파",["토니토니 쵸파","토니 토니 쵸파","초파","Chopper"],"각력 강화","shock"],
["robin","니코 로빈",["로빈","악마의 아이 니코 로빈","Nico Robin"],"밀 플루르","shadowcut"],
["franky","프랑키",["사이보그 프랑키","Franky"],"라디컬 빔","laser"],
["brook","브룩",["소울 킹 브룩","Brook"],"소울 솔리드","ice"],
["vivi","네펠타리 비비",["비비","알라바스타의 공주 비비","Nefertari Vivi"],"공작 슬래셔","slash"],
["buggy","버기",["광대 버기","천냥광대 버기","Buggy"],"동강동강 포","blade"],
["alvida","알비다",["철퇴 알비다","철퇴의 알비다","Alvida","금속 곤봉 알비다"],"철퇴 일격","club"],
["morgan","모건",["도끼손 모건","도끼 손 모건","모건 대령","해군 대령 모건","Morgan","도끼손 모건 대령"],"도끼 팔","slash"],
["kuro","캡틴 크로",["크로","백계의 크로","Kuro","캡틴 쿠로","캡틴 크로","쿠로"],"고양이 발톱","blade"],
["krieg","돈 크리크",["크리크","Don Krieg","수수께끼의 해적 돈 크리크","돈 클리크","클리크","돈 크리크"],"대전창","shock"],
["mr3","Mr.3",["Mr. 3","미스터 3","갤디노","Galdino"],"캔들 록","mochi"],
["senorpink","세뇨르 핑크",["세뇨르핑크","Senor Pink","Señor Pink"],"베이비 버스터","shock"],
["bonclay","봉쿠레",["Mr. 2 봉쿠레","Mr.2","미스터 2","미스터 2 봉쿠레","벤담","Bon Clay","Bentham"],"백조 아라베스크","heel"],
["wapol","와포루",["와폴","Wapol"],"먹기먹기 공장","bite"],
["bellamy","베라미",["하이에나 베라미","Bellamy"],"스프링 호퍼","shock"],
["foxy","폭시",["은여우 폭시","Foxy"],"느릿느릿 빔","laser"],
["blueno","블루노",["CP9 블루노","Blueno"],"철괴","shock"],
["oars","오즈",["마인 오즈","거대 좀비 오즈","Oars"],"거인의 주먹","shock"],
["hody","호디 존스",["호디","호디·존스","Hody Jones"],"야부사메","wave"],
["caesar","시저 클라운",["시저","시저 크라운","Caesar Clown"],"가스 로브","poison"],
["cracker","샬롯 크래커",["크래커","장성 크래커","Charlotte Cracker"],"프레첼","slash"],
["satori","신관 사토리",["사토리","Satori"],"구슬의 시련","shock"],
["sabo","사보",["혁명군 참모총장 사보","Sabo"],"용조권","fire"],
["smoker","스모커",["스모커 중장","스모커 대령","하얀 사냥꾼 스모커","Smoker","흰 사냥개 스모커 대령","흰 사냥개 스모커","스모커 준장"],"화이트 블로","shock"],
["dragon","몽키 D. 드래곤",["드래곤","혁명군 드래곤","Monkey D. Dragon"],"돌풍","wave"],
["roger","골 D. 로저",["골드 로저","골드 D. 로저","로저","해적왕 골 D. 로저","Gol D. Roger"],"카무사리","slash"],
["kid","유스타스 키드",["키드","유스타스 캡틴 키드","Eustass Kid","Eustass Kidd","캡틴 유스타스 키드"],"펑크 깁슨","shock"],
["yamato","야마토",["카이도의 자식 야마토","Yamato"],"뇌명팔괘","clubthunder"],
["marco","마르코",["불사조 마르코","Marco"],"불사조의 발차기","bluebolt"],
["sengoku","센고쿠",["부처 센고쿠","해군 원수 센고쿠","Sengoku"],"충격파","shock"],
["bonney","쥬얼리 보니",["보니","주얼리 보니","Jewelry Bonney","대식가 쥬엘리 보니","쥬엘리 보니","쥬얼리 보니"],"토시토시","shock"],
["koby","코비",["해군 대령 코비","코비 대령","Koby","Coby"],"어니스트 임팩트","shock"],
["shirahoshi","시라호시",["시라호시 공주","인어공주 시라호시","Shirahoshi"],"해왕류의 목소리","wave"],
["king","킹",["화재의 킹","화재 킹","킹(알베르)","알베르","King"],"화룡황","fire"],
["queen","퀸",["역재의 퀸","역재 퀸","Queen","역병 퀸"],"브라키오 빔","laser"],
["shiryu","시류",["비의 시류","시류우","Shiryu"],"뇌우 참격","slash"],
["killer","킬러",["살육 무인 킬러","Killer"],"소닉 사이드","dual"],
["bartolomeo","바르톨로메오",["식인종 바르톨로메오","Bartolomeo"],"배리어 크래시","shock"],
["kinemon","킨에몬",["여우불 킨에몬","Kinemon"],"여우불류","fire"],
["momonosuke","모모노스케",["코즈키 모모노스케","광월 모모노스케","Momonosuke"],"용의 기세","shock"],
["carrot","캐럿",["캐롯","Carrot"],"일렉트로","bluebolt"],
["vegapunk","베가펑크",["닥터 베가펑크","Dr. 베가펑크","스텔라","Vegapunk","vegapunk_stella"],"과학 장비","laser"],
["sbear","S-베어",["S베어","세라핌 S-베어","세라핌 쿠마","S-Bear","s_bear","세라핌 S 베어"],"우르수스 쇼크","paw"],
["luffy_gear2","루피 기어 2",["기어 2","기어2","루피 기어2"],"JET 피스톨","rubber"],
["luffy_gear3","루피 기어 3",["기어 3","기어3","루피 기어3"],"기간트 피스톨","rubber"],
["luffy_boundman","루피 기어 4 바운드맨",["기어 4 바운드맨","기어4 바운드맨","바운드맨"],"콩 건","rubber"],
["luffy_snakeman","루피 기어 4 스네이크맨",["기어 4 스네이크맨","기어4 스네이크맨","스네이크맨"],"블랙 맘바","rubber"],
["luffy_gear5","루피 기어 5",["기어 5","기어5","루피 기어5","니카 루피"],"바즈랑 건","rubber"],
["kaido_dragon","카이도 용 형태",["카이도 용형","청룡 카이도","용 카이도"],"보로 브레스","fire"],
["kaido_hybrid","카이도 인수형",["인수형 카이도","카이도의 인수형","카이도와 빅 맘의 협공"],"항삼세 라그나라크","clubthunder"],
["lucci_awakened","롭 루치 각성 형태",["롭 루치 각성형","루치 각성","각성 루치","각성한 롭 루치"],"수건","leopard"],
["chopper_monster","쵸파 몬스터 포인트",["몬스터 포인트","몬스터포인트","몬스터 포인트 쵸파"],"괴물의 일격","shock"],
["pacifista","파시피스타",["PX","PX-1","파시피스타의 추격","파시피스타 PX-1","해군 파시피스타","파시피스타 부대"],"레이저","laser"],
["punk_dragon","펑크 하자드의 용",["드래곤 13호","드래곤 13","펑크하자드의 용"],"화염 숨결","fire"],
["isuka","이스카",["해군 소위 이스카","Isuka"],"레이피어 참격","slash"],
["saturn","제이가르시아 새턴",["새턴","새턴 성","제이가르시아 새턴 성"],"지팡이 일격","shock"],
["mars","마커스 마즈",["마즈","마즈 성","마커스 마스","마커스 마즈 성"],"패왕색 위압","haki"],
["warcury","톱맨 워큐리",["워큐리","워큐리 성","톱맨 워큐리 성"],"패왕색 포효","haki"],
["nusjuro","에단바론 V. 나스쥬로",["나스쥬로","나스주로","나스寿郎","에단바론 V. 나스쥬로 성","에단바론 V. 나스주로 성"],"초대 귀철","slash"],
["jupeter","셰퍼드 주 피터",["주 피터","주피터","주 피터 성","셰퍼드 주 피터 성"],"흡입","wave"],
["saturn_gyuki","새턴 우귀 형태",["우귀","새턴 변신","규키"],"독 구체","poison"],
["mars_itsumade","마즈 이츠마데 형태",["이츠마데","마즈 변신"],"화염 숨결","fire"],
["warcury_hoki","워큐리 봉희 형태",["봉희","호키","워큐리 변신"],"돌진","shock"],
["nusjuro_bakotsu","나스쥬로 마골 형태",["마골","바코츠","나스쥬로 변신"],"얼음 참격","ice"],
["jupeter_worm","주 피터 샌드웜 형태",["샌드웜","주 피터 변신"],"흡입","sand"],
["garling","피거랜드 갈링",["갈링","갈링 성","피거랜드 갈링 성"],"검술 참격","slash"],
["shamrock","피거랜드 샴록",["샴록","샴록 성","피거랜드 샴록 성"],"케르베로스 참격","slash"],
["gunko","군코",["만마이어 군코","만마이어 군코 성"],"화살 공격","blade"],
["sommers","셰퍼드 소머즈",["소머즈","소머즈 성","셰퍼드 소머즈 성"],"가시 공격","vines"],
["killingham","리모시프 킬링엄",["킬링엄","킬링엄 성","리모시프 킬링엄 성"],"악몽 소환","shadow"],
["dorry","도리",["청귀 도리"],"거인의 검","greatslash"],
["brogy","브로기",["적귀 브로기"],"거인의 도끼","axes"],
["dorry_demon","악마화된 도리",["도리 악마화"],"악마의 참격","greatslash"],
["brogy_demon","악마화된 브로기",["브로기 악마화"],"악마의 도끼","axes"],
["dorry_brogy_demon","악마화된 도리와 브로기",["도미 리버시 도리와 브로기"],"거인의 협공","shock"],
["giant_lion","거대 사자",["장난감 왕국의 맹수"],"발톱 공격","slash"],
["nightmare","킬링엄의 악몽 괴물",["악몽 괴물"],"악몽의 습격","shadow"],
["colbo_beast","콜보산의 맹수",["콜보산 맹수"],"물어뜯기","bite"],
["humandrill","휴먼드릴",["휴먼드릴 무리","원숭이 비비","비비 원숭이","개코원숭이 휴먼드릴","Humandrill","개코원숭이 무리","원숭이 비비 무리","휴먼 드릴 무리"],"모방 검술","slash"],
["bege","카포네 벳지",["벳지","카포네 베지","베지","Capone Bege","갱 벳지","카포네 갱 벳지","카포네 '갱' 벳지"],"성의 포격","shock"],
["hawkins","바질 호킨스",["호킨스","Basil Hawkins","마술사 호킨스"],"짚 인형","shadow"],
["cavendish","캐번디시",["캐번디쉬","Cavendish","백마의 캐번디시","백마 캐번디시"],"듀랜달","slash"],
["caribou","카리브",["Caribou","젖은 머리 카리브"],"늪의 흡수","shadow"],
["ulti","울티",["Ulti","울티짱"],"울 두즈","shock"],
["page_one","페이지원",["페이지 원","Page One","PageOne"],"공룡의 일격","bite"],
["whos_who","후즈 후",["후즈후","후즈·후","Who's Who","Who’s Who"],"아건","finger"],
["sasaki","사사키",["Sasaki"],"헬리케라톱스","shock"],
["black_maria","블랙마리아",["블랙 마리아","Black Maria"],"화염과 거미줄","thread"],
["lafitte","라피트",["라피테","Lafitte","Laffitte","악마 보안관 라피트"],"지팡이 검","slash"],
["van_auger","반 오거",["반오거","반 오가","Van Augur","Van Auger","음월 반 오거"],"저격","laser"],
["trebol","트레볼",["Trebol","트레보루"],"끈끈이 사슬","mochi"],
["diamante","디아만테",["Diamante"],"반월 글레이브","slash"],
["jozu","죠즈",["조즈","다이아몬드 죠즈","다이아몬드 조즈","Jozu"],"브릴리언트 펑크","shock"],
["whitebeard_young","젊은 흰수염",["젊은 뉴게이트","젊은 에드워드 뉴게이트","Young Whitebeard"],"무라쿠모기리","greatslash"],
["kaido_young","젊은 카이도",["Young Kaido","어린 카이도"],"곤봉 강타","club"],
["bigmom_young","젊은 빅맘",["젊은 샬롯 링링","젊은 링링","Young Big Mom"],"검술 참격","slash"],
["garp_young","젊은 가프",["젊은 몽키 D. 가프","Young Garp"],"주먹 뼈 충돌","shock"],
["roger_young","젊은 로저",["젊은 골 D. 로저","Young Roger"],"카무사리","slash"],
["shakky","샤쿠야쿠",["샤키","샤쿠야쿠의 술집","Shakuyaku","Shakky"],"주먹","shock"],
["teach_child","어린 티치",["어린 마샬 D. 티치","아들 티치","Child Teach"],"주먹","shock"],
["loki_child","어린 로키",["어린 왕자 로키","왕자 로키","Child Loki"],"거인의 일격","club"],
["roger_garp","로저·가프 협공",["로저와 가프","로저·가프","로저와 가프의 협공","Roger and Garp"],"패기의 협공","haki"],
["nezumi","네즈미",["네즈미 대령","해군 네즈미","Nezumi"],"권총","shock"],
["hina","히나",["히나 대령","검은 감옥 히나","Hina"],"검은 감옥","blade"],
["momousagi","모모우사기",["모모우사기 기온","기온","Momousagi","Gion","해군 중장 모모우사기"],"곤피라 참격","slash"],
["onigumo","오니구모",["오니구모 중장","Onigumo"],"다도류 참격","triple"],
["doberman","도베르만",["도베르만 중장","Doberman"],"검술 참격","slash"],
["gasparde","가스파데",["가스파데 장군","가스파데 장군과의 결전","Gasparde"],"엿엿 열매 돌진","mochi"],
["shuraiya","슬라이어",["슈라이야","슬라이야","슈라이야 바스쿠드","슬라이어 바스쿠드","Shuraiya","Shuraiya Bascud"],"체술 연타","shock"],
["anaguma","오소리",["아나구마","아델","아델 바스쿠드","Anaguma","Adelle Bascud"],"주먹","shock"],
["helmeppo","헬메포",["Helmeppo","헬메포 소령","헬메포 소좌"],"쿠크리 난무","dual"],
["pudding","샬롯 푸딩",["푸딩","Charlotte Pudding"],"과도 투척","blade"],
["hachi","하치",["하찌","핫짱","Hatchan","Hachi"],"육도류 참격","triple"],
["dadan","다단",["컬리 다단","Curly Dadan","Dadan"],"도끼 휘두르기","axes"],
["kaya","카야",["Kaya","시롭 마을의 카야"],"의료 가방","shock"],
["nojiko","노지코",["Nojiko"],"주먹","shock"],
["makino","마키노",["Makino"],"술통 굴리기","shock"],
["rebecca","레베카",["Rebecca","무패의 여인 레베카"],"배수의 검무","slash"],
["hiyori","코즈키 히요리",["히요리","코무라사키","Hiyori","Komurasaki"],"샤미센 음파","wave"],
["inuarashi","이누아라시",["이누아라시 공작","Inuarashi","Duke Dogstorm"],"검술 참격","slash"],
["nekomamushi","네코마무시",["네코마무시 나리","Nekomamushi","Cat Viper"],"삼지창 찌르기","trident"],
["iceburg","아이스버그",["아이스버그 시장","Iceburg"],"주먹","shock"],
["keimi","케이미",["Camie","Keimi"],"꼬리 치기","tail"],
["pell","페르",["송골매 페르","Pell"],"비조 참격","slash"],
["conis","코니스",["Conis"],"번 바주카","fire"],
["docq","독Q",["독 Q","독큐","닥터 Q","Doc Q","사신 독Q"],"폭발 사과","fire"],
["vasco","바스코 샷",["바스코","Vasco Shot","술고래 바스코 샷"],"술기운 화염","fire"],
["devon","카타리나 데본",["데본","Catarina Devon","초승달 사냥꾼 카타리나 데본"],"머리 사냥의 창","slash"],
["pizarro","아발로 피사로",["피사로","Avalo Pizarro","악정왕 아발로 피사로"],"섬의 주먹","shock"],
["wolf","산후안 울프",["산 후안 울프","San Juan Wolf","Sanjuan Wolf","거대전함 산후안 울프"],"거함의 발구르기","shock"]
];
const normalize=v=>String(v??"").normalize("NFKC").toLowerCase().replace(/[.'’‘"“”·・\s()[\]_-]/g,"");
const ids=new Map(),aliases=new Map();
for(const [id,name,alt,move,effect] of D){const d=Object.freeze({id,name,aliases:Object.freeze(alt),move,effect});ids.set(id,d);for(const a of [name,...alt])aliases.set(normalize(a),id);}
// A unit, subordinate or crew is not the named leader. Explicit scripted
// leader-and-crew battles still include the real character.
const leaderBattles=new Set(["루피와 밀짚모자 해적단","샹크스와 빨간 머리 해적단","카이도와 백수 해적단","빅맘과 빅맘 해적단","검은수염과 검은수염 해적단","변신한 이무와 신의 기사단"].map(normalize));
const genericVisual=id=>!!id&&(/^cp_/.test(id)||["pacifista","seaking"].includes(id));
function isCollective(name){
 const n=normalize(name);
 if(!n||leaderBattles.has(n))return false;
 // Finish on the role/group, so e.g. "빅맘 해적단의 카타쿠리" and "센토마루 부대장" remain individuals.
 return /(?:부대|부대원|대원|산하|산하해적|해적단|해적|함대|선단|일당|패밀리|세력|잔당|군단|추격대|습격대|경비대|호위대|수비대|요원|병사|병력|부하|수하|선원|전투원|간부|선장|동료|무리|조직|공작조|정예병|추종자|지부|기사단|의부대장|의대장|의중장|의검객|의검사|의호위|의친위대)(?:들)?$/.test(n)
   && !(aliases.has(n)&&!genericVisual(aliases.get(n))&&!/(?:해적단|부대|함대|군단|잔당|기사단)$/.test(n));
}
function resolve(name){
 const n=normalize(name);if(!n)return null;
 if(isCollective(name))return genericVisual(aliases.get(n))?aliases.get(n):null;
 if(aliases.has(n))return aliases.get(n);
 if(n==="오로성의추격"||n==="오로성")return "saturn_gyuki";
 if(n==="신의기사단")return "sommers";
 const direct=String(name??"").toLowerCase();if(ids.has(direct))return direct;
 // Only actual faction names can introduce a named canonical opponent; generic crews stay generic.
 const crewName=String(name??"").match(/^(?:검은 고양이 해적단|파이어 탱크 해적단|드레이크 해적단|돈키호테 패밀리|검은수염 해적단|해군 153지부|쿠로네코 해적단|신 어인 해적단|밀짚모자 해적단|알비다 해적단|크리크 해적단|호킨스 해적단|베라미 해적단|바로크 워크스|흰수염 해적단|해군 16지부|로그타운 해군|클리크 해적단|버기 해적단|하트 해적단|키드 해적단|보니 해적단|폭시 해적단|백수 해적단|빅맘 해적단|록스 해적단|가스파데 해적단|G-5 지부|바르토 클럽|로저 해적단|쿠자 해적단|스릴러 바크|크로스 길드|신의 기사단|아론 일당|해군 본부|SWORD|임펠다운|CP9|CP0|혁명군|오로성)의\s+(.+)$/i);if(crewName){const found=resolve(crewName[1]);if(found)return found;}
 const epithet=String(name??"").trim().match(/^['‘’"“”][^'‘’"“”]+['‘’"“”]\s+(.+)$/);if(epithet){const found=resolve(epithet[1]);if(found)return found;}
 if(/^(?:s와니|swani|scrocodile|세라핌크로커다일)/.test(n))return "wani";
 if(/^(?:거대한|초대형|대형)?해왕류(?:출현|의습격|와의전투)?$/.test(n))return "seaking";
 // Only recognized titles, never arbitrary substring matches or generic crew names.
 const title=/^(?:해적여제|여제|명왕|해적왕의오른팔|해적왕의왼팔|임펠다운서장|임펠다운의|서장|부서장|장성|왕하칠무해|칠무해|해군본부의|해군본부|해군영웅|해군대장|해군원수|해군중장|해군|사황|선장|대장|중장|원수|cp[09]|세계최강의검사|삼도류검사|밀짚모자|붉은머리|빨간머리|죽음의외과의|검은다리|불주먹|톱상어|가뭄의|백수의|천야차|폭군|강철인간)/;
 let short=n;for(let i=0;i<4;i++)short=short.replace(title,"");
 short=short.replace(/(?:대장|중장|준장|대령|중령|소령|대위|중위|소위|원수|선장|서장|부서장|노년|성)$/,"");
 return aliases.get(short)||null;
}
function shanksPlayerId(p){
 const age=Number(p?.age);
 if(age<3)return "shanks_baby";
 if(age<17)return "shanks_child";
 const flags=p?.flags||{},events=(p?.story||p?.storyHistory)?.worldState?.events||{};
 const twoArms=flags.shanksGomuIF||events.shanksGomuIF||flags.shanksLostArm===false;
 const lost=!twoArms&&(flags.shanksLostArm===true||(flags.shanksLostArm==null&&age>=28));
 return lost?"shanks":"shanks_young";
}
// Use the opponent's actual identity, not the faction in front of the name.
function combatName(name){
 if(isCollective(name))return "";
 return ids.get(resolve(name))?.name||(normalize(name)==="세계최강의검사"?"세계 최강의 검사":"");
}
const DEFEAT_COOLDOWN=5;
function encounterId(name){
 if(isCollective(name))return null;
 const id=resolve(name);
 if(!id||/^cp_/.test(id)||["pacifista","seaking","roger_garp","tot_musica"].includes(id))return null;
 // Different titles and transformations of the same person share the timer.
 if(/^luffy_/.test(id))return "luffy";
 if(/^shanks_/.test(id))return "shanks";
 if(/^kaido_/.test(id))return "kaido";
 if(/^bigmom_/.test(id))return "bigmom";
 if(/^whitebeard_/.test(id))return "whitebeard";
 if(/^mihawk_/.test(id))return "mihawk";
 if(/^lucci_/.test(id))return "lucci";
 if(/^teach_/.test(id))return "teach";
 if(/^loki_/.test(id))return "loki";
 return id;
}
function defeatLedger(P){
 if(!P)return {};
 const flags=P.flags||(P.flags={});
 if(flags.namedEnemyDefeats&&typeof flags.namedEnemyDefeats==="object"&&!Array.isArray(flags.namedEnemyDefeats))return flags.namedEnemyDefeats;
 const ledger=flags.namedEnemyDefeats={};
 // Old saves contain actual victory logs, with race-scaled display ages.
 const scale=P.race==="거인족"||P.race==="고대 거인족"?3:P.race==="소인족"?1.5:1;
 for(const line of P.history||[]){
  const m=String(line).match(/^(\d+)세 · (.+?)(?:와|과) 싸워 승리함 \(승률 \d+%\)$/);
  if(!m)continue;
  const id=encounterId(m[2]),age=Math.ceil(Number(m[1])/scale);
  if(id&&Number.isFinite(P.age)&&age<=P.age&&P.age-age<DEFEAT_COOLDOWN)ledger[id]=Math.max(ledger[id]??-Infinity,age);
 }
 return ledger;
}
function canEncounter(P,name){
 if(!P||P.story)return true;
 // 원작 인물로 살기: 내가 그 인물이면 따로 마주치지 않는다(CanonSD에 없는 인물은 이름으로).
 if(globalThis.CanonLife?.isSelf?.(P,name))return false;
 // 샬롯 패밀리로 태어났으면 어머니와 형제들을 적으로 만나지 않는다.
 if(globalThis.CharlotteFamily?.hostile?.(P,name))return false;
 // 사황의 산하 해적단은 모시는 해적단과 우연히 싸우지 않는다.
 if(globalThis.YonkoVassal?.hostile?.(P,name))return false;
 // 천룡인이 노예로 잡아 둔 사람과 장난감이 된 사람은 밖에서 마주치지 않는다.
 const held=globalThis.CelestialEvents?.tuned?.()!==false;
 if(held&&globalThis.CelestialEvents?.holds?.(P,name))return false;
 const id=encounterId(name);
 if(!id)return true;
 if(held&&globalThis.FruitFinisher?.model?.isToy?.(P,id))return false;
 if(globalThis.CanonLife?.isSelf?.(P,id))return false;
 const age=defeatLedger(P)[id];
 return !Number.isFinite(age)||P.age-age>=DEFEAT_COOLDOWN;
}
function recordDefeat(P,name){
 if(!P||P.story||!Number.isFinite(P.age))return false;
 const id=encounterId(name);if(!id)return false;
 defeatLedger(P)[id]=P.age;return true;
}
function npcId(n){
 if(!n)return null;
 if(n.shanksMarineLuffy&&n.canonId==="luffy")return "luffy_marine";
 if(n.shanksMentor==="m")return "miru";
 if(n.shanksMentor==="r")return "ren";
 const explicit=String(n.canonId||n.canonicalId||n.dialogueProfile||n.namedRecruit||"").toLowerCase();
 if(ids.has(explicit)){
  const age=Number(n.age);
  if(Number.isFinite(age)&&n.age!=null){
   if(explicit==="buggy"&&age<16)return "buggy_child";
   if(explicit==="ace"&&age<16)return "ace_child";
   if(explicit==="sabo"&&age<16)return "sabo_child";
   if(explicit==="mihawk"&&age<30)return "mihawk_young";
   if(explicit==="rayleigh"&&age<55)return "rayleigh_young";
   if(explicit==="gaban"&&age<55)return "gaban_young";
  }
  if(n.storyRelative&&explicit==="teach"&&age<16)return "teach_child";
  if(n.storyCrew&&Number.isFinite(age)){if(explicit==="whitebeard"&&age<50)return "whitebeard_young";if(explicit==="kaido"&&age<40)return "kaido_young";if(explicit==="bigmom"&&age<45)return "bigmom_young";}
  return explicit;
 }
 if(explicit&&resolve(explicit))return resolve(explicit);
 const id=resolve(n.canonName||n.name);
 if(!id)return null;
 if(id==="miru"||id==="ren")return null;
 if(n.dialogueCanonical||n.canonical||n.isCanon||n.canonName||n.canonId||n.canonicalId||n.storyCrew)return id;
 // Full names are reliable in existing named NPC records; don't hijack random short names.
 const full=normalize(n.name);
 return (wave2.has(id)||wave3.has(id)||wave4.has(id))?(full.length>=4&&[ids.get(id).name,...ids.get(id).aliases].some(a=>normalize(a)===full&&normalize(a).length>=4)?id:null):(full.length>=5&&ids.get(id).aliases.some(a=>normalize(a)===full&&normalize(a).length>=5)?id:null);
}
const W=32,H=44,INK="#202027",SK="#edbc94",SH="#b97959",WHITE="#f6f3df",GOLD="#e9b747",BLACK="#27262e";
const cache=new Map();
const wave3=new Set(["nami","usopp","chopper","robin","franky","brook","vivi","buggy","alvida","morgan","kuro","krieg","mr3","wapol","bellamy","foxy","blueno","oars","caesar","cracker","sabo","smoker","dragon","roger","kid","yamato","marco","sengoku","bonney","koby","shirahoshi","king","queen","shiryu","killer","bartolomeo","kinemon","momonosuke","carrot","vegapunk","sbear","luffy_gear2","luffy_gear3","luffy_snakeman","luffy_gear5","kaido_dragon","kaido_hybrid","lucci_awakened","chopper_monster"]);
const wave2=new Set(["rayleigh","gaban","hancock","fujitora","ryokugyu","magellan","enel","katakuri","moria","wani","seaking"]);
const seaForms=Object.freeze(["snake","croc","shark","eel","monster"]);
const variants=id=>["shanks_young","shanks_child"].includes(id)?["","nohat"]:["miru","ren"].includes(id)?["","grown"]:id==="rocks"?["","child","demon"]:id==="seaking"?seaForms.flatMap(v=>[v,v+":bite",v+":tail"]):id==="lucci"?["","cp9","leopard"]:id==="ryokugyu"?["","forest"]:id==="magellan"?["","hydra","venom"]:id==="enel"?["","amaru"]:id==="moria"?["","doppel","asgard"]:id==="wani"?["","poison","flameoff","poisonoff"]:id==="katakuri"?["","mochi"]:[""];
function renderWave3(id,blink=false,breath=false,variant="",doc=document){
 const W=32,H=44,I="#202027",S="#edbc94",D="#b97959",B="#27262e",G="#e9b747",F="#f6f3df",M="#a6b6c4",C="#517cab",RED="#b73d40";
 const c=doc.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 const P=(x,y,w,h,col)=>{if(w<=0||h<=0)return;if(![x,y,w,h].every(Number.isInteger)||x<1||y<2||x+w>31||y+h>43||!col)throw Error(id+" bounds "+[x,y,w,h,col]);g.fillStyle=col;g.fillRect(x,y-(breath?1:0),w,h);};
 const R=(x,y,w,h,col,edge=I)=>{P(x,y,w,h,edge);if(w>2&&h>2)P(x+1,y+1,w-2,h-2,col);};
 const L=(x,y,x2,y2,col,width=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){P(x,y,width,width,col);if(x===x2&&y===y2)break;const v=2*e;if(v>=dy){e+=dy;x+=sx;}if(v<=dx){e+=dx;y+=sy;}}};
 const poly=(pts,col)=>{for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y++){let hit=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))hit.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}hit.sort((a,b)=>a-b);for(let i=0;i+1<hit.length;i+=2){const x=Math.ceil(hit[i]),end=Math.floor(hit[i+1]);if(end>=x)P(x,y,end-x+1,1,col);}}};
 const E=(x,y,rx,ry,col)=>{for(let j=-ry;j<=ry;j++){let a=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));P(x-a,y+j,2*a+1,1,col);}};
 const sword=(x,y,x2,y2,col=F)=>{L(x,y,x2,y2,I,2);L(x,y,x2,y2,col);P(x-1,y-1,4,2,G);P(x,y+1,2,3,"#654a39");};
 const pole=(x,y,x2,y2,col=M)=>{L(x,y,x2,y2,I,2);L(x,y,x2,y2,col);};
 const hat=(col,band,y=12)=>{R(10,y,12,6,col);P(8,y+5,16,2,I);P(9,y+5,14,1,col);P(11,y+4,10,1,band);};
 const glasses=(y,col=I)=>{R(10,y,5,4,col);R(17,y,5,4,col);P(15,y+1,2,1,I);};
 const wings=(col="#272832",hi="#555263",y=18)=>{poly([[12,y],[3,y-8],[2,y+10],[6,y+6],[5,y+15],[13,y+10]],I);poly([[20,y],[29,y-8],[30,y+10],[26,y+6],[27,y+15],[19,y+10]],I);poly([[11,y+1],[4,y-5],[4,y+7],[7,y+4],[7,y+12],[12,y+8]],col);poly([[21,y+1],[28,y-5],[28,y+7],[25,y+4],[25,y+12],[20,y+8]],col);L(5,y,10,y+5,hi);L(26,y,21,y+5,hi);};
 const flame=(x,y,col="#ef7337",hi="#ffe18a")=>{poly([[x-3,y+9],[x-2,y+3],[x,y+5],[x+2,y],[x+4,y+5],[x+3,y+10]],col);poly([[x-1,y+8],[x+1,y+4],[x+2,y+7],[x+2,y+9]],hi);};
 const cloud=(x,y,col=F,shade="#b9bdce")=>{E(x,y,3,2,shade);E(x+3,y+1,3,2,shade);P(x-2,y-1,4,2,col);P(x+1,y,4,2,col);};
 const horns=(y,col=F)=>{L(11,y,6,y-5,I,2);L(11,y,6,y-5,col);L(20,y,25,y-5,I,2);L(20,y,25,y-5,col);};
 const coat=(col,y=25,edge=I)=>{R(7,y,5,41-y,col,edge);R(20,y,5,41-y,col,edge);P(9,y,14,2,col);};
 const navy=(y=25)=>{coat(F,y,"#8f959b");P(7,y,5,2,G);P(20,y,5,2,G);};
 const long=(col,y=13)=>{R(9,y,14,23,col);P(8,y+5,3,15,col);P(21,y+5,3,15,col);};
 const eye=(y,col=I)=>{P(12,y,2,blink?1:2,col);P(18,y,2,blink?1:2,col);};
 const club=(x,y,col="#6b626c")=>{pole(x,y,x-4,y-16,col);R(x-6,y-20,6,12,col);for(let j=0;j<3;j++){P(x-7,y-18+j*4,2,2,M);P(x,y-17+j*4,2,2,M);}};
 const antlers=y=>{for(const s of [-1,1]){const x=16+s*5;L(x,y,x+s*5,y-9,"#6d4936",2);L(x+s*3,y-5,x+s*6,y-6,"#9c7450",2);L(x+s*3,y-5,x+s*2,y-10,"#9c7450",2);}};
 const spec={
 nami:[12,18,"#5dad70","#3974ad","#df7935"],usopp:[12,18,"#e3b64c","#b39254","#3a2a28","#ba8057"],robin:[12,17,"#416baf","#b34369",B],franky:[20,13,"#c34342","#3a3747","#54b8db"],brook:[10,16,"#30323c","#292630",B,F],vivi:[12,18,"#eadbdc","#805baf","#70c9e8"],buggy:[14,17,"#bb423b","#e6cd72","#548fc2"],alvida:[20,13,"#af4778","#803348",B],morgan:[16,15,"#e6e5da","#405b83","#e5c65a"],kuro:[12,17,"#292c35","#292c35",B],krieg:[20,14,"#c89c3a","#6f5b3b","#bd884c"],mr3:[12,18,"#e8ddc9","#9a563a",B],wapol:[20,14,"#7b517b","#4f6289","#72513e"],bellamy:[14,16,"#ddac44","#6c7f98","#e5c851"],foxy:[14,17,"#884c81","#b8a3c3",B],blueno:[16,15,"#45414a","#33313a",B],oars:[22,12,"#cda756","#8d5c3c","#e9c16b","#ba584f"],hody:[18,15,"#7c5a46","#494854","#e8dfda","#dbd9c7"],caesar:[12,17,"#f3e4dc","#a8a2c3","#784e9b","#e5d6c4"],cracker:[20,13,"#b98b48","#a96d40","#e9c17c"],satori:[20,17,"#e8e0c5","#b26155","#78563d"],sabo:[12,17,"#48699c","#292f3a","#e8c654"],smoker:[16,16,"#cbdcd9","#546077","#e0e3dc"],dragon:[16,16,"#486851","#424648",B],roger:[16,15,"#b94344","#704d39",B],kid:[16,15,"#b04b43","#55454a","#d44b40"],yamato:[14,15,"#edece1","#bf3d48",F],marco:[12,17,"#7955a2","#b5a98b","#e7c346"],sengoku:[16,15,"#e8e7db","#607289",B],bonney:[12,18,"#b85c83","#534657","#e587a5"],koby:[12,18,"#e4e5da","#37658b","#e98cae"],shirahoshi:[14,12,"#eab944","#ed8c9e","#efa4c6"],king:[16,14,"#262833","#30313c",B],queen:[22,13,"#d8c4a5","#73565d","#deb945"],shiryu:[14,16,"#a45142","#35343f","#24252b"],killer:[14,16,"#537d9f","#343a43","#e3cf79"],bartolomeo:[14,16,"#694d83","#3f4051","#50ac58"],kinemon:[16,15,"#cda548","#494c57",B],momonosuke:[10,22,"#e8a3ae","#d46c95",B],carrot:[12,17,"#84a859","#c69b55","#e6cb72","#f6efdf"],vegapunk:[14,16,"#f4f1e4","#ac7167",F],sbear:[20,13,"#e7e9e8","#e8ebea",F,"#9a654c"],luffy_gear2:[12,18,RED,C,B,"#dc8176"],luffy_gear3:[14,16,RED,C,B],luffy_boundman:[22,12,RED,C,B],luffy_snakeman:[16,14,RED,C,B],luffy_gear5:[14,16,F,F,F],kaido_hybrid:[22,12,"#777298","#51435e",B,"#769eb3"],lucci_awakened:[18,14,"#f1e8d9","#49424e","#bb914c","#c9a05f"],chopper_monster:[20,13,"#be8260","#745341","#b48056","#c49876"]
 };
 if(id==="kaido_dragon"){
   for(const [a,b,x,y] of [[8,35,24,35],[24,35,26,27],[26,27,22,22],[22,22,9,23],[9,23,6,16],[6,16,12,12]]){L(a,b,x,y,I,5);L(a+1,b+1,x+1,y+1,"#397caa",3);}
   for(let x=10;x<=24;x+=3){P(x,37,2,2,"#e7bc74");P(x,24,2,2,"#6eb3cf");}E(16,13,9,6,I);E(16,13,8,5,"#478fb9");horns(10,"#e3c486");R(11,14,12,5,"#b6d7d7");P(12,11,3,2,G);P(19,11,3,2,G);P(13,11,1,2,I);P(20,11,1,2,I);P(13,16,2,1,I);P(19,16,2,1,I);L(9,16,2,10,"#e6bb75");L(23,16,29,10,"#e6bb75");L(12,18,8,25,B,2);L(21,18,24,25,B,2);P(14,18,4,2,F);P(12,6,8,2,B);
 }else if(id==="chopper"){
   antlers(22);R(10,27,12,11,"#9b6b4c");R(10,37,5,5,"#805b43");R(17,37,5,5,"#805b43");E(16,25,8,7,I);E(16,25,7,6,"#d6a077");R(8,15,16,9,"#d97fa4");P(7,22,18,2,I);P(8,22,16,1,"#ed9bb8");P(15,17,2,5,F);P(13,19,6,1,F);eye(25);P(14,28,4,2,"#528ab5");P(12,32,8,3,"#ebc8a2");R(7,32,4,5,"#9c6848");R(21,32,4,5,"#9c6848");
 }else{
 const [tw,h,shirt,pants,hair,skin=S]=spec[id],tx=16-tw/2,by=h+8;
 if(["nami","vivi","robin","bonney","shirahoshi","yamato","killer"].includes(id))long(hair,h-4);
 if(["buggy","roger","dragon","shiryu","sabo"].includes(id))coat({buggy:RED,roger:RED,dragon:"#43664e",shiryu:"#a35243",sabo:"#415779"}[id]);
 if(["king","sbear"].includes(id)){wings();flame(24,6);}
 if(id==="marco"){wings("#53b7d5","#a5eff1",19);flame(5,10,"#44a9da","#e0e67d");flame(25,10,"#44a9da","#e0e67d");}
 if(id==="caesar")for(let i=0;i<5;i++){cloud(5+i%2*2,24+i*3,"#dcc5e9","#9e77ae");cloud(23-i%2*2,24+i*3,"#dcc5e9","#9e77ae");}
 if(id==="lucci_awakened"){pole(22,33,28,25,"#b99154");P(27,23,3,3,B);}
 if(!["shirahoshi","caesar","satori","luffy_boundman"].includes(id)){let lw=tw>=18?6:4;R(15-lw,35,lw,7,pants);R(17,35,lw,7,pants);}
 if(id==="shirahoshi"){poly([[11,31],[21,31],[23,35],[19,38],[26,38],[30,35],[28,41],[24,42],[17,40],[12,37]],I);poly([[12,32],[20,32],[22,35],[18,38],[24,39],[28,37],[27,40],[24,41],[17,39],[13,37]],"#e78ca3");P(15,34,4,1,"#f8c2ce");R(10,by,12,11,shirt);}
 else if(id==="caesar")poly([[10,31],[22,31],[24,36],[28,39],[21,41],[9,39],[4,36]],"#bea8d6");
 else if(id==="satori"){E(16,31,12,9,I);E(16,31,11,8,shirt);R(8,39,6,3,pants);R(18,39,6,3,pants);}
 else if(id==="luffy_boundman"){R(10,36,5,5,pants);R(17,36,5,5,pants);}
 else R(tx,by,tw,35-by,shirt);
 if(!["satori","shirahoshi"].includes(id)){const arm=tw>=18?3:2;R(tx-arm,by+1,arm,Math.max(4,35-by-1),skin);R(tx+tw,by+1,arm,Math.max(4,35-by-1),skin);}
 R(11,h,10,8,skin);P(12,h+1,8,1,D);P(10,h-2,12,3,hair);P(12,h-3,8,1,hair);P(10,h+1,2,3,hair);P(20,h+1,2,2,hair);eye(h+4);P(15,h+6,2,1,D);
 switch(id){
 case "nami":P(11,15,5,4,"#e88c43");P(10,23,2,7,hair);P(20,22,3,8,hair);P(13,26,6,6,skin);P(11,26,10,2,shirt);P(11,29,10,1,shirt);P(11,34,10,2,G);pole(25,34,28,13,"#65b5d5");R(26,11,4,4,"#66b5d6");break;
 case "usopp":hat("#b6a06c","#6c573f");glasses(15,"#8fbbcf");P(15,24,8,2,skin);P(21,24,2,1,D);P(11,26,2,9,"#795b3b");P(19,26,2,9,"#795b3b");pole(25,34,25,23,"#8b6747");L(25,25,21,20,"#805937",2);L(25,25,29,20,"#805937",2);L(22,21,29,21,"#e5ce98");break;
 case "robin":P(11,14,10,3,B);P(9,19,3,12,B);P(20,19,3,12,B);P(13,25,6,5,skin);P(13,25,1,8,F);P(18,25,1,8,F);P(10,33,12,2,"#b04e78");P(11,37,4,3,pants);P(17,37,4,3,pants);P(9,24,1,2,G);P(22,24,1,2,G);break;
 case "franky":P(11,8,11,5,hair);P(19,6,3,4,hair);R(2,23,9,13,"#6db1ca");R(21,23,9,13,"#6db1ca");for(const x of [3,22]){P(x,25,7,3,"#d8e3dd");P(x+2,30,3,3,"#327f9d");P(x,34,7,1,RED);}P(14,23,4,9,skin);P(9,35,14,2,B);break;
 case "brook":E(16,13,9,8,B);R(11,17,10,9,F);P(12,19,3,3,B);P(17,19,3,3,B);P(15,22,2,2,B);P(12,24,8,1,B);for(let x=13;x<20;x+=3)P(x,25,1,1,B);P(13,27,6,4,G);P(15,30,2,5,F);pole(26,40,26,16,"#c2b2a3");P(24,16,4,2,G);break;
 case "vivi":P(13,14,7,3,"#92def1");P(10,23,2,10,hair);P(20,22,3,10,hair);P(13,25,6,4,"#dfaf7a");P(10,30,12,2,G);poly([[10,32],[22,32],[25,40],[7,40]],"#ede0e6");P(12,36,8,1,"#c197c5");pole(25,32,28,24,G);E(28,22,2,2,"#d4e2e4");break;
 case "buggy":hat(RED,G,10);P(8,16,4,7,hair);P(21,16,4,7,hair);P(11,21,10,4,F);eye(21);E(16,22,2,2,"#d83a40");P(13,25,6,1,RED);P(12,26,8,7,"#e8cd87");for(let y=27;y<34;y+=3)P(12,y,8,1,RED);P(7,26,4,2,G);P(21,26,4,2,G);break;
 case "alvida":hat("#b76c85",F,8);P(9,15,3,10,B);P(20,15,3,10,B);P(13,25,6,5,"#d49883");P(8,32,16,2,G);club(27,36);break;
 case "morgan":P(12,12,9,3,hair);R(11,20,10,5,M);P(13,21,6,2,"#dce3dc");P(14,23,4,1,I);navy(24);R(24,24,5,10,M);poly([[23,22],[29,18],[30,29],[24,31]],"#bdc8ce");break;
 case "kuro":glasses(20,"#d7e4e2");P(13,25,6,7,F);P(15,25,2,5,RED);for(const x of [5,7,9,22,24,26]){L(x,31,x-2,20,M);P(x,31,2,2,B);}break;
 case "krieg":R(7,22,18,12,"#bf913a");R(5,21,6,5,G);R(21,21,6,5,G);R(12,25,8,6,"#e3bc55");P(15,25,2,6,"#8b6a32");P(11,18,10,2,"#a47d36");pole(27,39,27,7,"#c89c4a");poly([[24,7],[27,3],[30,7],[27,12]],M);break;
 case "mr3":L(15,14,20,14,B,2);L(20,14,20,10,B,2);L(20,10,15,10,B,2);L(20,10,20,6,B,2);L(20,6,15,6,B,2);glasses(21,"#dce8e7");P(11,28,10,2,"#856246");P(11,32,10,2,"#856246");R(24,25,5,9,F);P(26,23,2,3,F);P(24,34,5,2,"#c0aa9d");break;
 case "wapol":hat("#8b6b97",G,7);R(10,18,12,7,M);P(11,20,10,3,I);for(let x=12;x<=20;x+=3)P(x,20,2,2,F);P(6,24,5,9,"#ae7fa7");P(21,24,5,9,"#ae7fa7");P(12,26,8,7,F);P(15,27,2,6,G);break;
 case "bellamy":for(let x=10;x<22;x+=3)P(x,11+x%2,2,4,hair);P(12,23,8,1,I);P(14,25,4,7,skin);for(const x of [10,18]){R(x,34,5,8,M);for(let y=35;y<=40;y+=2)L(x,y,x+4,y+1,"#4d5e6f");}break;
 case "foxy":poly([[10,16],[7,7],[13,10],[16,15],[19,10],[25,7],[22,17]],B);P(15,22,6,2,skin);P(20,22,2,1,D);P(12,25,8,1,B);P(12,27,8,6,"#e3d4e5");P(15,26,2,8,"#a855a4");P(24,29,4,3,skin);break;
 case "blueno":poly([[10,15],[6,7],[9,5],[12,13],[20,13],[23,5],[26,7],[22,15]],B);P(13,23,6,1,B);P(13,24,6,8,F);P(15,25,2,8,"#6f6579");P(8,25,4,9,B);P(20,25,4,9,B);break;
 case "oars":horns(12,F);P(10,8,12,4,hair);R(2,20,8,17,skin);R(22,20,8,17,skin);P(6,24,20,8,skin);P(12,25,8,1,"#d89877");P(11,33,10,2,"#a77846");P(12,18,8,2,I);P(12,18,2,3,F);P(18,18,2,3,F);break;
 case "caesar":horns(16,"#e5d5d0");P(8,15,3,10,hair);P(21,15,3,10,hair);P(13,24,6,2,"#72568f");P(10,25,12,2,F);P(15,26,2,8,"#b49bc4");P(12,29,2,4,"#d393c3");P(18,29,2,4,"#d393c3");break;
 case "cracker":R(9,9,14,11,"#bd9256");P(10,11,12,2,"#e5c38b");P(12,15,8,3,I);P(13,16,2,1,F);P(18,16,2,1,F);R(5,21,7,8,"#d1a15e");R(20,21,7,8,"#d1a15e");R(10,23,12,11,shirt);for(const y of [25,29,32])P(13,y,6,1,G);E(6,31,4,6,I);E(6,31,3,5,"#d8ae70");sword(26,34,29,10);break;
 case "sabo":hat("#344356","#7295bd",8);glasses(12,"#91c9df");P(10,18,2,3,hair);P(19,20,2,3,D);P(13,25,6,6,F);P(15,25,2,7,"#8bb1d1");pole(27,38,27,10,"#7d858b");P(24,10,5,2,M);break;
 case "smoker":navy(24);P(12,13,8,3,F);P(12,22,5,1,"#8a624b");P(17,23,7,1,"#8b5a39");P(19,25,7,1,"#8b5a39");P(23,23,1,1,RED);P(25,25,1,1,RED);P(13,25,6,7,skin);pole(26,39,26,10,M);P(23,10,7,2,F);cloud(23,19,"#d6dddc","#a3b7bc");break;
 case "dragon":poly([[8,17],[10,9],[16,7],[22,9],[24,17],[22,25],[9,25]],"#48634d");R(11,16,10,8,S);eye(20);for(let j=0;j<3;j++){L(12,17+j*2,15,19+j*2,RED);L(15,17+j*2,12,19+j*2,RED);}P(14,24,4,10,"#303b34");P(8,27,5,9,"#53745c");P(19,27,5,9,"#53745c");break;
 case "roger":hat(RED,G,7);P(10,15,12,2,B);L(15,21,9,19,B,2);L(16,21,22,19,B,2);P(13,23,6,1,F);P(8,25,5,2,G);P(19,25,5,2,G);P(14,25,4,7,F);P(11,32,10,2,G);sword(26,34,29,11);break;
 case "kid":for(let x=10;x<=21;x+=2)P(x,8+x%3,2,6,hair);glasses(13,"#8eabba");P(19,18,2,5,D);P(13,23,6,8,skin);R(2,22,9,15,"#677482");R(3,24,7,6,M);for(let y=26;y<36;y+=3)P(4,y,5,1,"#3c4652");P(4,35,2,3,M);P(8,35,2,3,M);break;
 case "yamato":horns(13,RED);P(8,21,4,12,"#80c7c8");P(20,21,4,12,"#80c7c8");P(12,23,8,6,F);P(12,27,2,5,RED);P(18,27,2,5,RED);P(8,31,16,3,"#8b5e9e");P(10,35,12,1,F);club(27,36);break;
 case "marco":P(14,8,4,7,hair);P(11,11,10,3,"#f1d376");P(12,21,2,1,B);P(18,21,2,1,B);P(13,25,6,7,skin);P(15,27,2,4,"#547b99");P(13,29,6,1,"#547b99");flame(5,25,"#4eabda","#c6f0e5");flame(25,25,"#4eabda","#c6f0e5");break;
 case "sengoku":E(16,11,8,5,B);hat(F,"#6b83a0",8);P(13,5,6,3,F);P(11,6,3,1,F);P(18,6,4,1,F);P(19,7,2,1,G);glasses(19,"#cfdee3");P(15,22,2,5,B);navy(24);P(14,25,4,8,RED);break;
 case "bonney":hat("#d78d9f","#e2d2b4",10);P(10,18,3,10,hair);P(20,18,3,10,hair);P(13,23,6,4,skin);P(12,29,8,4,"#ece0bd");P(11,33,10,2,"#a76a45");P(24,27,5,4,"#c48c4a");P(25,27,3,1,"#e8c784");break;
 case "koby":P(11,14,10,4,hair);glasses(16,"#9cc0d2");navy(26);P(13,27,6,6,"#3c6b98");P(15,27,2,5,F);P(12,34,8,1,G);break;
 case "shirahoshi":P(9,8,14,4,hair);P(11,10,10,1,G);P(15,6,2,4,G);P(9,17,3,9,hair);P(20,17,3,9,hair);P(11,20,10,2,skin);P(11,23,10,4,G);P(13,27,6,4,skin);P(8,26,3,6,skin);P(21,26,3,6,skin);P(11,18,1,2,G);P(20,18,1,2,G);break;
 case "king":R(10,12,12,11,"#292b33");P(11,16,10,1,"#777783");P(12,17,2,1,RED);P(18,17,2,1,RED);P(15,20,2,2,M);P(11,23,10,1,M);for(const x of [9,12,18,21])P(x,25,1,6,"#747782");sword(26,36,29,15);break;
 case "queen":P(14,7,4,8,hair);P(13,6,6,2,"#e7cb67");glasses(17,"#3b4451");P(13,20,6,2,"#ce995b");P(12,23,8,9,skin);P(8,23,3,12,"#ded5c5");P(21,23,3,12,"#ded5c5");R(2,22,7,13,M);P(3,25,5,2,"#5f788e");P(24,26,4,9,skin);P(10,34,12,2,"#9b6847");break;
 case "shiryu":hat("#3d3541",RED,9);P(13,14,6,2,G);P(19,20,6,1,"#855942");P(24,20,1,1,RED);P(8,24,5,2,G);P(19,24,5,2,G);P(14,25,4,7,RED);sword(26,34,29,8);break;
 case "killer":R(10,13,12,12,"#d7dfdf");for(let x=12;x<=20;x+=3)P(x,14,1,9,"#48668c");P(11,18,10,1,"#4f6586");P(9,18,2,10,hair);P(21,18,2,10,hair);for(const s of [-1,1]){let x=16+s*10;pole(x,36,x,22,M);poly([[x,22],[x+s*4,18],[x+s*4,22],[x,26]],F);}break;
 case "bartolomeo":for(let x=9;x<=22;x+=2)P(x,8+x%3,2,7,hair);R(11,21,10,4,I);for(let x=12;x<=19;x+=2)P(x,21,1,2,F);P(13,25,6,7,skin);P(8,24,4,10,"#7b5d9b");P(20,24,4,10,"#7b5d9b");P(23,26,5,10,"#6dafa5");P(24,27,3,8,"#a7d6c4");break;
 case "kinemon":P(15,7,3,6,B);P(10,13,12,2,B);P(13,20,6,1,B);for(let y=24;y<35;y+=3)P(9,y,14,1,"#8a653c");L(11,24,20,32,F);L(20,24,13,30,F);P(8,33,16,2,"#6a4a39");sword(26,35,29,12);break;
 case "momonosuke":P(14,15,4,5,B);P(14,19,4,1,"#d98da7");P(12,20,8,2,S);P(10,22,2,3,B);P(20,22,2,3,B);P(11,31,10,1,F);P(12,33,8,2,"#b94f73");P(12,35,8,2,"#f5b8c6");break;
 case "carrot":R(10,5,5,12,F);R(18,4,5,13,F);P(12,7,1,7,"#e8acac");P(20,6,1,8,"#e8acac");P(12,14,8,4,hair);P(15,23,2,2,"#c68c86");E(24,33,3,3,F);P(12,26,8,3,"#a9c375");P(7,29,4,4,F);P(21,29,4,4,F);break;
 case "vegapunk":E(16,13,8,5,F);P(13,8,6,2,"#b7c1be");E(16,6,3,3,"#c94e4c");P(16,2,1,2,"#5a824b");P(11,18,3,2,F);P(18,18,3,2,F);P(11,22,10,2,F);P(15,24,3,5,"#df8e94");P(13,26,6,6,"#e1ba72");P(14,31,4,2,"#7b6676");P(9,26,2,8,F);P(21,26,2,8,F);break;
 case "sbear":P(10,9,12,4,F);P(12,7,3,3,F);P(19,7,3,3,F);P(12,17,2,2,"#c6d8e3");P(18,17,2,2,"#c6d8e3");P(13,17,1,1,F);P(19,17,1,1,F);R(3,23,7,11,"#e6e7e8");R(22,23,7,11,"#e6e7e8");E(6,29,2,2,"#d3a8a6");E(25,29,2,2,"#d3a8a6");P(12,23,8,2,B);P(15,25,2,8,B);P(12,31,8,1,"#9a9da6");break;
 case "luffy_gear2":case "luffy_gear3":case "luffy_snakeman":case "luffy_gear5":{
 const f=id;if(f==="luffy_gear5"){for(let j=0;j<5;j++)E(10+j*3,12+j%2*2,3,3,F);P(11,15,11,2,"#e3e6ec");P(13,25,6,6,S);P(12,33,8,2,"#a58ac3");cloud(6,24);cloud(23,24);cloud(9,28);cloud(22,29);}
 else{P(9,h-3,14,2,"#e5c477");P(10,h-2,12,1,RED);P(13,by,6,Math.min(7,35-by),skin);P(11,34,10,2,G);P(12,h+6,2,1,"#965951");}
 if(f==="luffy_gear2"){cloud(5,20,"#f1d4d6","#c89eae");cloud(24,23,"#f1d4d6","#c89eae");cloud(5,32,"#f1d4d6","#c89eae");P(12,23,8,1,"#e88e88");}
 if(f==="luffy_gear3"){R(20,17,10,15,skin);P(22,18,7,3,"#f3c9a6");for(let y=22;y<30;y+=3)P(25,y,4,1,D);P(21,30,8,3,skin);}
 if(f==="luffy_snakeman"){for(let j=0;j<5;j++)P(10+j*2,8+j%2,2,6,B);R(4,23,7,12,"#402b36");R(21,23,7,12,"#402b36");P(6,25,3,7,"#9b4148");P(23,25,3,7,"#9b4148");cloud(5,18);cloud(24,18);cloud(12,32);}break;}
 case "kaido_hybrid":horns(12,F);P(9,9,14,4,B);P(7,15,3,14,B);P(22,15,3,14,B);L(12,18,8,24,B,2);L(19,18,23,24,B,2);P(9,23,14,10,skin);for(let y=24;y<32;y+=3)for(let x=9;x<23;x+=4)P(x+y%2,y,2,1,"#b5c5cc");P(11,33,10,2,"#8b669e");club(27,36);break;
 case "lucci_awakened":E(11,12,3,3,"#bc9456");E(21,12,3,3,"#bc9456");P(12,19,8,3,"#ead6a2");P(15,19,2,2,B);P(12,21,2,1,B);P(18,21,2,1,B);for(const [x,y] of [[10,14],[20,14],[8,25],[22,26],[11,29],[19,30],[8,32],[23,31]])P(x,y,2,2,"#58412f");P(13,23,6,10,F);P(12,17,2,1,I);P(18,17,2,1,I);P(12,18,1,1,"#e1c870");P(19,18,1,1,"#e1c870");cloud(5,19,B,"#544250");cloud(24,20,B,"#544250");cloud(10,28,B,"#544250");break;
 case "chopper_monster":antlers(14);P(8,11,16,4,"#bd7597");P(15,11,2,4,F);P(13,12,6,1,F);R(3,21,8,19,"#a97655");R(21,21,8,19,"#a97655");P(10,20,12,13,"#ba8a65");P(12,24,8,8,"#d4b190");P(11,19,10,2,I);P(12,19,2,2,F);P(18,19,2,2,F);P(14,17,4,2,"#5188b1");P(4,37,6,3,B);P(22,37,6,3,B);break;
 }
 }
 const img=g.getImageData(0,0,W,H),data=img.data,solid=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&data[(y*W+x)*4+3]>200,mark=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(data[(y*W+x)*4+3]===0&&(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)))mark.push((y*W+x)*4);
 for(const i of mark){data[i]=18;data[i+1]=20;data[i+2]=28;data[i+3]=110;}g.putImageData(img,0,0);
 let headTop=43;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(data[(y*W+x)*4+3]>200)headTop=Math.min(headTop,y);
 return {c,headTop,hw:10,tw:16,aw:3};
}
// Wave 4: individually authored 32x44 story enemy sprites.
const wave4=new Set(["satori","shiki","hody","doflamingo","luffy_boundman","harald","ochoku","john","silveraxe","eris","senorpink","bonclay","beckman","yasopp","roux","hongo","limejuice","building_snake","bonk_punch","miru","ren","varga","shanks_baby","shanks_child","shanks_young","buggy_child","mihawk_young","rayleigh_young","gaban_young","ace_child","sabo_child","rocks","bege","hawkins","cavendish","caribou","ulti","page_one","whos_who","sasaki","black_maria","lafitte","van_auger","trebol","diamante","jozu","whitebeard_young","kaido_young","bigmom_young","garp_young","roger_young","shakky","teach_child","loki_child","roger_garp","nezumi","hina","momousagi","onigumo","doberman","gasparde","shuraiya","anaguma"].concat(["uta","uta_child","tot_musica","loki","loki_nidhogg","baccarat","vista","burgess","deuce","sugar","kaku","sentomaru","drake","tashigi","bullet","bullet_armor","bullet_awakened","tesoro","tesoro_giant","pacifista","punk_dragon","isuka","saturn","mars","warcury","nusjuro","jupeter","saturn_gyuki","mars_itsumade","warcury_hoki","nusjuro_bakotsu","jupeter_worm","garling","shamrock","gunko","sommers","killingham","dorry","brogy","dorry_demon","brogy_demon","dorry_brogy_demon","giant_lion","nightmare","colbo_beast","humandrill","helmeppo","pudding","hachi","dadan","kaya","nojiko","makino","rebecca","hiyori","inuarashi","nekomamushi","iceburg","keimi","pell","conis","docq","vasco","devon","pizarro","wolf"]));
function renderWave4(id,blink=false,breath=false,variant=""){
 const c=document.createElement("canvas");c.width=32;c.height=44;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 const I="#202027",B="#34323d",F="#efeadc",S="#edbc94",D="#a66c53",G="#d7a54a",M="#b7c6cc",R0="#b44245";
 const P=(x,y,w,h,col)=>{if(w<=0||h<=0)return;if(![x,y,w,h].every(Number.isInteger)||x<1||y<2||x+w>31||y+h>43||!col)throw Error(id+" bounds "+[x,y,w,h,col]);g.fillStyle=col;g.fillRect(x,y-(breath?1:0),w,h);};
 const R=(x,y,w,h,col,edge=I)=>{P(x,y,w,h,edge);if(w>2&&h>2)P(x+1,y+1,w-2,h-2,col);};
 const L=(x,y,x2,y2,col,w=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){P(x,y,w,w,col);if(x===x2&&y===y2)break;const v=2*e;if(v>=dy){e+=dy;x+=sx;}if(v<=dx){e+=dx;y+=sy;}}};
 const E=(x,y,rx,ry,col)=>{for(let j=-ry;j<=ry;j++){const a=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));P(x-a,y+j,a*2+1,1,col);}};
 const poly=(pts,col)=>{for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y++){let hits=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))hits.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}hits.sort((a,b)=>a-b);for(let i=0;i+1<hits.length;i+=2){const x=Math.ceil(hits[i]),z=Math.floor(hits[i+1]);if(z>=x)P(x,y,z-x+1,1,col);}}};
 const eyes=(x,y,gap=6,col=I)=>{P(x,y,2,blink?1:2,col);P(x+gap,y,2,blink?1:2,col);};
 const horns=(y,col=F)=>{L(11,y,8,y-6,I,3);L(11,y,8,y-6,col,2);L(21,y,24,y-6,I,3);L(21,y,24,y-6,col,2);};
 const sword=(x,y,tx,ty)=>{L(x,y,tx,ty,I,2);L(x,y,tx,ty,M);P(x-2,y-1,5,2,G);P(x,y+1,2,3,"#745044");};
 const coat=(col)=>{poly([[8,24],[24,24],[27,40],[5,40]],I);poly([[9,25],[23,25],[25,39],[7,39]],col);};
 const person=(hair,shirt,pants=B,skin=S,wide=false)=>{const w=wide?18:12,x=16-w/2;R(10,35,5,7,pants);R(17,35,5,7,pants);R(x,25,w,11,shirt);R(x-3,25,3,10,shirt);R(x+w,25,3,10,shirt);P(x-2,34,2,2,skin);P(x+w,34,2,2,skin);R(10,15,12,10,skin);P(11,16,10,1,D);if(hair){P(9,13,14,4,hair);P(10,11,12,3,hair);P(10,16,2,3,hair);P(20,16,2,3,hair);}eyes(12,19);P(15,22,3,1,D);};
 const suit=(hair,beard,shirt="#363c4a",wide=false)=>{person(hair,shirt,B,S,wide);P(13,25,6,6,F);poly([[14,25],[18,25],[16,32]],"#858c9b");P(15,26,2,6,"#653d44");if(beard){P(11,22,10,4,beard);P(13,26,6,4,beard);}};
 const wings=(col,hi)=>{poly([[11,20],[2,10],[2,27],[6,24],[5,34],[12,28]],I);poly([[21,20],[30,10],[30,27],[26,24],[27,34],[20,28]],I);poly([[10,21],[3,13],[3,25],[7,23],[7,31],[11,27]],col);poly([[22,21],[29,13],[29,25],[25,23],[25,31],[21,27]],col);L(4,17,10,25,hi);L(28,17,22,25,hi);};
 const giant=(axe,demon)=>{if(demon)wings("#443240","#79505e");person(axe?"#d4a04e":"#774c35",axe?"#a34d39":"#4c7390","#604b3c",demon?"#98747a":S,true);P(7,24,18,2,"#a78b61");R(8,11,16,5,M);horns(16,demon?"#bd5960":F);P(10,21,12,5,axe?"#d4a04e":"#774c35");P(13,26,6,6,axe?"#d4a04e":"#774c35");if(demon){P(12,19,2,2,"#f16464");P(18,19,2,2,"#f16464");}if(axe){L(27,38,27,13,"#704e36",2);poly([[20,12],[29,9],[30,20],[23,21]],M);P(25,13,4,4,F);}else sword(26,36,28,8);};

 // Individually drawn additional canon cast; no external images.
 const hat=(color,band=G,y=9)=>{R(10,y,12,6,color);P(7,y+5,18,2,I);P(8,y+5,16,1,color);P(11,y+4,10,1,band);};
 const navy=()=>{P(6,25,5,2,G);P(21,25,5,2,G);P(6,27,3,9,F);P(23,27,3,9,F);};
 const tie=(col)=>{P(13,25,6,7,F);P(15,26,2,6,col);};
 const mane=(col)=>{poly([[9,13],[7,19],[6,30],[10,33],[12,19],[20,19],[22,34],[26,31],[24,17],[22,12]],I);poly([[10,14],[8,20],[7,29],[9,30],[12,18],[20,18],[23,31],[25,29],[23,17],[21,13]],col);};
 const shades=(col=B)=>{R(10,18,6,4,col);R(17,18,6,4,col);P(15,19,2,1,I);};
 const sash=(col=G)=>{P(10,33,12,2,col);P(18,35,3,3,col);};
 const rifle=(col="#745445")=>{L(5,34,28,12,I,3);L(5,34,28,12,col,2);L(16,23,28,12,M);P(5,31,5,5,col);P(21,15,4,2,B);};
 const child=(hair,shirt,pants=B)=>{R(11,37,4,5,pants);R(17,37,4,5,pants);R(11,32,10,6,shirt);R(8,32,3,5,shirt);R(21,32,3,5,shirt);R(9,22,14,10,S);P(10,21,12,3,hair);P(11,19,10,3,hair);P(9,24,2,4,hair);P(21,24,2,3,hair);eyes(12,26);P(14,29,4,1,D);};
 const two=draw=>{for(const m of [0,1])draw((x,y,w,h,col)=>P(m?32-x-w:x,y,w,h,col));};
 const leg=(x,col,hi,boot,w=5)=>{R(x,33,w,8,col);P(x+1,34,1,5,hi);P(x,39,w,4,I);P(x+1,39,w-2,3,boot);};
 const blade=(x,y,tx,ty)=>{L(x,y,tx,ty,I,2);L(x,y,tx,ty,"#e9f3f7");P(x-2,y-1,5,2,I);P(x-1,y-1,3,1,G);P(x,y+1,2,4,"#5b3d45");};
 switch(id){
 // Red Hair crew, original pupils and age-specific story sprites.
 case "beckman":{
   coat("#353846");person("#b1b4b2","#343947","#565c5c",S,true);
   poly([[8,17],[9,10],[14,11],[18,8],[23,10],[24,16],[20,18],[18,14],[11,17]],I);
   poly([[10,15],[10,11],[14,13],[18,10],[22,11],[22,15],[20,16],[18,13]],"#b8bab8");
   P(11,13,5,1,"#f0eee4");P(10,17,2,5,"#969b9e");P(12,22,8,1,I);P(18,22,6,1,F);P(23,22,1,1,"#d17c45");
   P(10,26,12,2,"#a6a5a3");P(13,28,6,5,S);P(9,33,14,2,"#77756e");rifle("#694c37");break;
 }
 case "yasopp":{
   person("#87633a","#d5a966","#465b77", "#be8654");
   for(const [x,y] of [[10,10],[14,8],[18,9],[22,11],[8,14],[23,15]]){E(x,y,2,2,I);E(x,y,1,1,"#ba945b");}
   P(9,14,14,3,"#a93b41");P(10,15,12,1,"#e1a45c");P(21,17,3,7,"#ad4648");
   P(11,22,10,1,I);P(13,22,6,1,F);P(8,25,4,9,"#695242");P(20,25,4,9,"#695242");
   P(12,29,8,2,"#efe4ba");P(10,34,12,2,"#9f5939");rifle("#a27347");break;
 }
 case "roux":{
   // Round belly, striped shirt, goggles, bandana and a roast.
   R(7,35,7,7,"#354b59");R(18,35,7,7,"#354b59");E(16,30,12,10,I);E(16,30,11,9,"#729a62");
   for(let y=24;y<=36;y+=4)P(y===24||y===36?8:6,y,y===24||y===36?16:20,2,"#ece9d4");
   R(3,27,5,8,S);R(24,27,5,8,S);E(16,17,9,8,I);E(16,17,8,7,S);
   P(8,10,16,5,"#72a66b");P(10,10,12,1,"#a3c68a");P(7,13,18,3,"#d9d5b2");
   R(8,15,8,5,"#35464b");R(16,15,8,5,"#35464b");P(10,16,4,2,"#a8c5c2");P(18,16,4,2,"#a8c5c2");
   P(11,21,10,2,I);P(13,21,6,1,F);R(24,24,5,9,"#9d5133");E(26,24,3,3,"#c27c42");P(26,31,2,5,F);break;
 }
 case "hongo":{
   person("#9e805a","#d6c4a0","#5f6256");
   P(8,12,15,4,"#b99a65");P(10,10,11,2,"#d4b77a");L(11,15,13,11,"#e5c99b");L(16,15,19,11,"#e5c99b");
   P(9,17,3,5,"#9b815f");P(20,17,3,6,"#9b815f");P(12,21,8,1,D);
   P(10,25,12,2,"#8e6651");P(14,26,4,5,S);P(10,33,12,2,"#575441");
   R(4,28,7,8,"#8a6346");P(6,26,3,3,I);P(5,31,5,1,F);P(7,29,1,5,F);L(27,40,27,10,"#775640",2);P(26,10,4,2,G);break;
 }
 case "limejuice":{
   coat("#465c65");person("#e2bc69","#464f59","#414b62");
   poly([[8,15],[7,9],[11,11],[14,6],[17,10],[21,8],[25,12],[23,17]],I);
   poly([[9,14],[9,11],[12,13],[14,8],[17,12],[21,10],[23,13],[22,15]],"#e6c676");P(11,13,8,1,"#f6e0a5");
   shades("#627482");P(12,22,8,1,D);P(9,25,14,2,"#c29a48");P(13,26,6,6,"#8d5d42");P(10,33,12,2,G);
   L(27,40,27,8,I,3);L(28,40,28,8,"#949ba3");P(25,8,5,3,"#c8dce0");P(26,10,3,2,G);break;
 }
 case "building_snake":{
   person("#b9bec4","#343e49","#554551",S,true);
   P(9,11,14,4,"#b5bcc5");P(11,9,9,3,"#dce0df");L(10,15,14,11,"#e9e9e5");P(9,17,2,5,"#aab6be");P(21,17,2,5,"#aab6be");
   shades("#848f9b");P(11,23,10,2,"#34323d");P(7,25,5,9,"#5e7385");P(20,25,5,9,"#5e7385");
   P(13,26,6,7,S);L(13,26,18,31,"#a26756");P(9,33,14,2,"#8e534d");
   sword(5,36,3,10);sword(26,36,29,10);break;
 }
 case "bonk_punch":{
   person("#332c2b","#c69e6d","#544b59", "#c18a63",true);
   poly([[8,15],[8,9],[11,7],[14,11],[17,7],[20,10],[24,9],[24,17]],I);
   P(9,12,14,4,"#71533e");P(10,13,12,2,"#d3ad70");P(11,20,10,1,I);P(12,22,8,2,I);P(13,22,6,1,F);
   P(8,25,16,3,"#4a5265");P(12,28,8,5,S);P(8,33,16,2,"#985c49");
   R(3,27,8,9,"#ae7352");R(21,27,8,9,"#ae7352");P(5,29,4,2,"#e0a87b");P(23,29,4,2,"#e0a87b");P(4,34,6,2,"#563b38");P(22,34,6,2,"#563b38");break;
 }
 case "miru":{
   const grown=variant==="grown", hair="#5d4536",shirt="#457d87";
   if(grown)person(hair,shirt,"#625345");else child(hair,shirt,"#625345");
   const y=grown?13:21, top=grown?25:32;
   P(9,y,14,2,"#a87345");P(8,y+2,16,2,I);P(9,y+2,14,1,"#c58e55");P(11,y-2,10,2,"#b87b48");
   P(10,top,12,2,"#e0cf9f");P(14,top+2,4,2,"#b87252");R(23,top+1,6,6,"#cabc96");P(24,top+2,4,1,"#649e9e");P(25,top+4,3,1,"#649e9e");break;
 }
 case "ren":{
   const grown=variant==="grown",hair="#33414c",shirt="#a15e46";
   if(grown)person(hair,shirt,"#364857");else child(hair,shirt,"#364857");
   const y=grown?13:21, top=grown?25:32;
   poly([[9,y+3],[9,y-2],[13,y-4],[17,y-2],[20,y-4],[23,y],[22,y+4]],I);
   P(10,y,12,3,"#495667");P(9,y+4,3,2,"#8caa9b");P(20,y+4,3,2,"#8caa9b");
   P(10,top,12,2,"#d7bb89");P(15,top+2,2,3,"#684d3a");
   L(26,38,28,grown?9:19,I,2);L(26,38,28,grown?9:19,"#c49a64");P(25,33,5,2,G);break;
 }
 case "varga":{
   // Original ex-emperor: broad crimson armour, charcoal beard, huge chipped sword.
   coat("#713f4a");person("#59565c","#66616b","#353746","#c28c68",true);
   poly([[7,17],[6,10],[9,7],[12,12],[16,7],[20,12],[24,7],[26,12],[24,18]],I);
   poly([[8,15],[8,10],[10,10],[13,14],[16,9],[20,14],[24,10],[24,15]],"#92909a");
   P(10,16,12,2,"#62565b");L(12,16,14,21,"#b1484c");P(10,22,12,3,"#56535a");P(12,25,8,3,"#56535a");
   P(6,25,6,4,"#c3a064");P(20,25,6,4,"#c3a064");R(10,27,12,6,"#795b61");P(15,28,2,5,G);P(9,34,14,2,"#d6ab69");
   poly([[24,34],[25,9],[28,3],[30,8],[30,28],[28,28],[29,34]],I);
   poly([[25,32],[26,10],[28,5],[29,9],[29,27],[27,28],[28,32]],"#b8c3c7");P(27,10,1,17,F);P(24,33,6,2,G);P(26,35,2,5,"#5d4036");break;
 }
 case "shanks_baby":{
   E(16,34,9,8,I);E(16,34,8,7,"#e0c7a2");
   poly([[9,31],[16,27],[24,31],[20,39],[16,41],[11,38]],"#eee3ce");L(9,31,19,38,"#ad967b",2);P(13,38,7,1,"#bba384");
   E(16,25,7,6,I);E(16,25,6,5,S);P(11,20,11,3,"#bd4247");P(13,18,6,3,"#bd4247");P(14,19,4,1,"#ee7165");
   eyes(12,24);P(15,27,2,1,D);P(10,27,2,1,"#d79278");P(20,27,2,1,"#d79278");break;
 }
 case "shanks_child":{
   child("#b33c43",F,"#715146");
   P(9,19,14,4,"#b73b45");P(12,17,8,3,"#b73b45");P(11,20,5,1,"#eb645b");P(9,23,3,3,"#b03b42");
   // Roger's straw hat and a small practice sword; both arms visible.
   if(variant!=="nohat"){R(10,13,12,5,"#d8b56b");P(11,14,10,1,"#f1d48b");P(10,16,12,2,"#a93c45");P(7,18,18,2,I);P(8,18,16,1,"#e0bc6a");}
   P(14,32,4,3,S);P(10,35,12,2,"#a44442");P(9,35,2,2,S);P(21,35,2,2,S);L(26,38,28,21,I,2);L(26,38,28,21,"#b89559");break;
 }
 case "shanks_young":{
   coat("#2f303a");person("#b73b42",F,"#806a52");
   P(9,11,14,5,"#b23d47");P(10,9,12,3,"#b23d47");P(11,12,6,1,"#e26362");P(9,16,3,6,"#b23d47");P(20,16,3,5,"#b23d47");
   P(13,25,6,7,S);P(10,33,12,2,"#ab454b");P(10,36,12,1,"#bfab8e");P(11,38,2,2,"#ad977b");P(19,38,2,2,"#ad977b");
   if(variant!=="nohat"){R(10,5,12,5,"#d6b36d");P(11,6,10,1,"#f0d297");P(10,8,12,2,"#9c3940");P(7,10,18,2,I);P(8,10,16,1,"#deb76a");}
   if(variant==="nohat"){L(19,16,19,21,"#a75e56");L(21,16,21,21,"#a75e56");}
   sword(26,36,29,8);break;
 }
 case "buggy_child":{
   child("#5089bb","#e6dcd2","#85544d");
   P(9,20,14,4,"#68a0c9");P(8,15,16,4,"#ba5347");P(10,14,12,3,"#ddd4b9");P(7,19,18,2,I);P(8,19,16,1,"#b44e48");
   P(9,24,2,5,"#5e94bf");P(21,24,2,5,"#5e94bf");E(16,28,2,2,"#b93642");P(14,30,4,1,D);P(10,33,12,2,"#b44e47");P(10,36,12,1,"#b44e47");
   L(25,36,28,25,I,2);L(25,36,28,25,M);P(24,35,4,2,G);break;
 }
 case "mihawk_young":{
   coat("#54323e");person("#2c2b32","#7b3544","#403943");
   poly([[9,16],[8,10],[12,8],[16,11],[21,9],[24,12],[23,17]],I);
   P(10,12,12,3,"#4a4142");P(8,9,16,3,"#302c36");P(10,5,12,5,"#34313a");P(7,11,18,2,I);P(8,11,16,1,"#5c454b");
   P(11,19,3,2,G);P(18,19,3,2,G);P(12,19,1,2,I);P(19,19,1,2,I);P(14,22,4,1,I);
   P(13,25,6,5,S);P(15,27,2,6,G);P(13,29,6,1,G);sword(26,36,29,4);P(22,34,8,2,"#b18d50");break;
 }
 case "rayleigh_young":{
   person("#e0c57e","#d7b884","#665541");
   poly([[8,17],[7,11],[11,7],[15,10],[20,7],[25,11],[24,18],[20,16],[18,13],[13,16]],I);
   poly([[9,16],[9,11],[12,9],[15,12],[20,9],[23,12],[23,16],[20,15],[18,12],[13,15]],"#e7cd86");
   L(11,12,14,10,"#f3dfb1");P(9,16,3,8,"#d9bb77");P(20,16,3,7,"#d9bb77");
   R(10,18,6,4,"#705b4f");R(16,18,6,4,"#705b4f");P(11,19,4,2,S);P(17,19,4,2,S);P(12,19,1,blink?1:2,I);P(19,19,1,blink?1:2,I);
   P(14,23,4,1,"#876443");P(13,25,6,7,S);P(10,33,12,2,"#a25347");sword(26,36,29,9);break;
 }
 case "gaban_young":{
   person("#493b32","#8d9e6b","#584b3f",S,true);
   poly([[8,18],[7,12],[10,8],[14,9],[16,7],[20,9],[24,8],[25,13],[23,19]],I);
   P(9,12,14,5,"#553f32");P(10,13,12,1,"#8c6849");P(9,16,3,9,"#553f32");P(20,16,3,8,"#553f32");
   shades("#494b4d");P(11,23,10,1,"#523c31");P(13,25,6,7,S);P(8,33,16,2,"#a06d43");
   for(const x of [4,27]){L(x,40,x,10,"#815c43",2);R(x===4?2:24,8,6,9,M);P(x===4?3:25,9,4,2,F);}break;
 }
 case "ace_child":{
   child("#343139","#bf5a4b","#514b3e");
   poly([[8,23],[8,17],[11,14],[14,17],[17,13],[20,16],[23,14],[24,20],[22,24]],I);
   P(10,19,12,4,"#39343a");P(11,19,5,1,"#64514a");P(10,25,2,4,"#39343a");P(20,25,2,4,"#39343a");
   for(const x of [11,13,18,20])P(x,28,1,1,"#a2755c");P(14,29,4,1,D);P(13,33,6,3,S);L(26,38,28,17,I,2);L(26,38,28,17,M);P(27,17,3,2,"#6e7179");break;
 }
 case "sabo_child":{
   child("#d3b363","#527d9f","#66563f");
   P(10,20,12,3,"#d6b665");P(9,24,3,5,"#ddc27d");P(20,24,3,4,"#ddc27d");R(9,11,14,10,"#3c414a");P(10,12,12,1,"#64616b");P(7,20,18,2,I);P(8,20,16,1,"#454651");
   P(10,16,12,4,"#927e67");R(11,16,5,4,"#769caa");R(16,16,5,4,"#769caa");P(12,17,3,1,"#c4dee0");P(17,17,3,1,"#c4dee0");P(14,32,4,4,F);L(26,38,28,17,I,2);L(26,38,28,17,M);break;
 }
 case "rocks":{
   const childForm=variant==="child", demon=variant==="demon", dark="#252331", pale="#e8e8df", red="#a82d43", edge="#171720";
   if(childForm){child(dark,"#7d394e","#3f3e4c");poly([[9,23],[8,16],[12,18],[13,12],[16,16],[19,13],[20,18],[25,15],[23,24]],dark);poly([[15,16],[18,13],[19,20],[16,24]],pale);P(11,25,3,1,I);P(18,25,3,1,I);P(13,29,6,1,I);P(14,29,4,1,F);break;}
   if(demon){wings("#372638","#805162");poly([[10,14],[8,4],[13,9],[14,14]],edge);poly([[22,14],[24,4],[19,9],[18,14]],edge);}
   // Long captain coat, broad shoulders, swept black-and-white hair and angular grin.
   poly([[7,24],[25,24],[28,40],[21,42],[17,35],[12,42],[4,40]],edge);
   poly([[8,25],[24,25],[26,39],[22,40],[17,33],[11,40],[6,39]],demon?"#352537":"#553043");
   person(dark,demon?"#42303f":"#633044","#302d3c",demon?"#9b7582":S,true);
   poly([[7,25],[12,25],[15,33],[10,31],[7,35]],red);poly([[25,25],[20,25],[17,33],[22,31],[25,35]],red);
   P(7,24,5,2,G);P(20,24,5,2,G);P(13,25,6,7,demon?"#9b7582":S);P(15,28,2,2,D);sash("#b78b4a");
   poly([[9,19],[7,12],[8,8],[11,12],[12,5],[15,9],[17,3],[19,9],[22,5],[23,12],[26,8],[24,17],[22,20],[20,14],[12,14]],edge);
   poly([[9,16],[9,11],[12,15],[13,8],[16,12],[17,5],[19,12],[22,8],[23,14],[24,12],[23,17],[20,15],[12,15]],dark);
   poly([[16,13],[17,5],[19,12],[20,15],[17,19],[16,16]],pale);P(18,11,1,3,"#a6a9b2");P(9,16,2,6,dark);P(21,16,2,6,dark);
   L(11,17,14,18,I);L(18,18,21,17,I);eyes(12,19,6,demon?"#ff4f62":I);
   P(13,22,6,2,I);P(14,22,4,1,F);P(11,21,2,1,D);P(19,21,2,1,D);
   sword(26,36,29,7);P(25,36,4,2,"#aa7a44");if(demon){P(9,15,2,2,"#a64b5c");P(21,15,2,2,"#a64b5c");L(5,19,3,10,"#a54b62");L(26,19,29,10,"#a54b62");}break;
 }
 case "bege":coat("#30343b");suit(B,null,"#3c424b",true);hat("#35323b","#a87b52",8);P(10,17,12,1,I);P(18,22,7,1,"#93613c");P(24,22,1,1,"#df7845");P(12,22,2,2,B);P(9,25,3,8,"#555662");P(20,25,3,8,"#555662");P(14,29,4,3,G);R(4,29,5,4,M);break;
 case "hawkins":mane("#d9b95e");coat("#a98675");person("#d9b95e","#e4d7c5","#513f46");P(9,14,3,13,"#d9b95e");P(20,14,3,13,"#d9b95e");for(const x of [11,14,17,20])P(x,16,1,2,I);P(13,25,6,7,"#754554");sash("#a07e58");sword(26,36,28,10);R(3,23,4,9,"#b4955d");P(4,21,2,2,"#d2b97c");break;
 case "cavendish":mane("#f2d37d");coat("#4882a3");person("#f2d37d",F,"#4a718b");hat("#3b779b",F,8);P(19,6,3,5,F);P(22,4,2,4,"#d0e6e5");P(9,16,3,11,"#f2d37d");P(20,16,3,11,"#f2d37d");P(11,25,10,2,G);P(14,26,4,6,"#bbdbe0");sword(26,36,29,8);break;
 case "caribou":mane("#373b44");person("#373b44","#8d8566","#343a3f");P(9,16,3,15,B);P(20,16,3,15,B);P(12,20,2,1,I);P(18,20,2,1,I);P(14,22,4,1,I);P(15,23,2,3,"#bf7778");P(9,27,14,2,"#d7d4bf");for(let y=29;y<35;y+=3)P(9,y,14,1,"#d7d4bf");poly([[3,36],[8,31],[12,36],[18,32],[28,36],[29,41],[3,41]],"#575447");break;
 case "ulti":mane("#68aaca");person("#68aaca","#f2eddf","#ab5b81");horns(13,F);P(10,13,4,5,"#6babc9");P(19,13,3,5,"#e58fb3");P(10,22,12,4,"#e8d3ca");P(12,23,8,1,"#a88c9f");P(10,25,12,2,"#6a93b5");P(12,28,8,5,"#81b3c6");P(12,34,8,3,"#d68db1");break;
 case "page_one":person("#a575b4","#697d56","#523e64");horns(13,F);P(9,13,14,4,"#a575b4");P(11,15,10,3,"#55516a");P(10,21,12,5,"#43475b");P(11,23,10,1,"#8f9da4");P(9,25,14,2,"#d5cfb7");P(14,27,4,7,"#405043");P(11,35,10,1,G);break;
 case "whos_who":mane("#b85d88");person("#b85d88","#b7414d","#572e40",S,true);poly([[9,16],[6,8],[11,10],[14,15],[18,15],[21,10],[26,8],[23,16]],I);P(10,14,12,5,"#bc4e5d");P(11,17,4,2,I);P(17,17,4,2,I);P(12,23,8,2,F);P(12,26,8,6,S);P(15,27,2,2,D);sash(G);break;
 case "sasaki":person("#71a79a","#638e80","#584b66",S,true);hat("#526e71",G,8);horns(15,F);P(9,16,4,5,"#71a79a");P(19,16,4,5,"#71a79a");P(10,22,12,4,I);for(let x=11;x<22;x+=3)P(x,22,2,2,F);P(12,25,8,6,S);P(7,25,5,2,G);P(20,25,5,2,G);sash("#aa564e");sword(26,36,29,10);break;
 case "black_maria":mane("#e5c36b");person("#e5c36b","#743b62","#663c61");poly([[8,16],[6,6],[11,9],[13,15]],R0);poly([[24,16],[26,6],[21,9],[19,15]],R0);P(8,16,3,17,"#e5c36b");P(21,16,3,17,"#e5c36b");P(10,12,12,3,"#e4c27b");P(11,24,10,2,"#c27eaa");poly([[10,28],[22,28],[26,40],[6,40]],"#79456a");P(10,32,12,3,"#cc9d67");for(const x of [8,13,19,24])P(x,37,2,2,"#e0a6c4");L(27,36,27,15,"#624449",2);E(27,13,3,3,"#b25848");break;
 case "lafitte":coat("#f4e8d2");person(B,F,B,"#ebd4bd");hat(B,"#923f4c",7);P(9,16,3,8,B);P(20,16,3,8,B);P(13,22,6,1,"#a33d4e");P(12,26,8,2,"#a63e4c");P(14,28,4,6,"#ad444c");L(26,38,26,12,"#765b49",2);E(26,10,2,2,G);break;
 case "van_auger":coat("#343344");person("#725946","#403f4e","#3c3848");hat("#343344","#a49a87",8);P(9,16,3,10,"#715846");P(20,16,3,10,"#715846");R(17,18,5,4,"#b9c2be");P(19,19,1,2,I);P(12,22,8,1,D);rifle();break;
 case "trebol":poly([[7,13],[25,13],[28,39],[4,39]],"#5a534e");person("#4c4136","#8f765c","#66615e",S,true);hat("#635447","#b5a17a",8);shades("#5c5145");P(11,23,10,2,I);P(12,23,8,1,F);P(15,21,2,5,"#d6cfa8");P(6,26,4,11,"#a49c76");P(22,26,4,11,"#a49c76");for(let y=27;y<37;y+=3){P(8,y,2,2,"#d2c7a4");P(22,y,2,2,"#d2c7a4");}L(28,37,28,17,"#89694c",2);E(28,15,2,2,G);break;
 case "diamante":coat("#a74447");person("#a96b43","#cb8e43","#73534e");hat("#7d433c",G,7);P(12,17,2,5,"#ba6f45");P(18,17,2,5,"#ba6f45");P(13,22,6,1,I);P(11,25,10,2,F);for(let y=28;y<34;y+=2)P(11,y,10,1,"#f3d07a");poly([[5,26],[9,25],[7,39],[3,41]],"#b14c4d");poly([[23,25],[27,26],[29,41],[25,39]],"#b14c4d");sword(26,36,29,7);break;
 case "jozu":person(B,"#39494c","#4b3a42",S,true);P(10,10,12,5,B);P(11,22,10,2,B);P(9,25,14,2,"#b69c72");R(3,24,9,13,"#a7d8e4");poly([[4,26],[8,25],[10,31],[7,35],[4,32]],"#e0f6f5");L(4,29,10,29,"#f2ffff");L(7,26,7,35,"#6599b9");P(13,28,6,5,S);sash("#b47452");break;
 case "whitebeard_young":mane("#e2c26b");coat("#a84845");person("#e2c26b",S,"#d7d6c8",S,true);P(8,13,4,13,"#e2c26b");P(20,13,4,13,"#e2c26b");P(11,14,10,2,"#f1d18a");poly([[8,20],[12,22],[16,23],[20,22],[24,20],[22,24],[16,26],[10,24]],F);P(7,25,5,2,G);P(20,25,5,2,G);sash("#9b5548");L(27,40,27,9,"#815840",2);poly([[27,6],[29,7],[30,12],[27,15],[25,13],[27,11]],M);break;
 case "kaido_young":mane(B);person(B,S,"#66516e",S,true);horns(13,F);P(9,13,3,17,B);P(21,13,3,17,B);P(11,16,10,1,B);P(12,22,8,1,D);P(7,25,4,8,"#524052");P(21,25,4,8,"#524052");P(14,26,4,3,D);sash("#a18c71");L(26,36,28,15,"#6e6465",2);R(25,10,5,13,"#6e6465");for(let y=12;y<=20;y+=4)P(24,y,2,2,M);break;
 case "bigmom_young":mane("#e89db9");coat("#b6547d");person("#e89db9","#e8b1c5","#9b416b");P(9,14,3,15,"#e89db9");P(20,14,3,15,"#e89db9");hat("#b9527b",G,8);P(15,10,2,2,F);P(12,22,8,1,"#a94e65");poly([[10,28],[22,28],[25,40],[7,40]],"#bc527e");P(10,31,12,3,"#edbd86");sword(26,36,29,12);break;
 case "garp_young":coat("#e4e6dc");person(B,"#628da7","#4a536a",S,true);P(10,11,12,4,B);P(11,22,10,1,I);P(13,23,6,1,F);navy();tie("#6b3c46");R(3,28,7,8,S);P(4,29,5,2,"#f2cca5");break;
 case "roger_young":coat("#a93d41");person(B,"#a33d42","#79513d",S,true);hat("#a13b40",G,8);P(12,12,8,2,F);P(15,10,2,5,F);P(10,17,2,4,B);P(20,17,2,4,B);L(15,22,9,20,B,2);L(17,22,22,20,B,2);P(13,23,6,1,F);P(7,25,5,2,G);P(20,25,5,2,G);P(13,26,6,7,F);sword(26,36,29,8);break;
 case "shakky":person(B,"#8b5375","#4a4959");P(9,12,14,4,B);P(9,16,3,8,B);P(20,16,3,8,B);P(11,15,5,2,"#42414c");P(14,22,4,1,"#ad586d");P(18,22,7,1,F);P(24,22,1,1,"#e48351");P(11,25,10,2,"#dc9fbb");P(14,26,4,5,S);P(10,33,12,2,"#4c4355");break;
 case "teach_child":child(B,"#b65747","#655243");for(const x of [9,12,15,18,21])P(x,19-(x%2),2,4,B);P(12,29,8,2,I);P(13,29,2,1,F);P(17,29,2,1,F);P(10,33,12,1,"#d8a158");break;
 case "loki_child":child("#d7b666","#9a6d49","#725a62");P(9,21,3,12,"#d7b666");P(21,21,3,12,"#d7b666");L(10,22,5,14,I,2);L(10,22,5,14,F);L(22,22,27,14,I,2);L(22,22,27,14,F);P(10,25,12,3,"#8c6e79");P(11,26,10,1,"#b9a6a1");P(11,33,10,2,G);break;
 case "roger_garp":{
   for(const [x,roger] of [[8,true],[23,false]]){const col=roger?"#a63c43":"#648ca2";R(x-4,33,4,8,"#47434a");R(x+1,33,4,8,"#47434a");poly([[x-5,23],[x+5,23],[x+7,40],[x-7,40]],roger?"#763643":F);R(x-5,24,10,11,col);R(x-4,15,9,9,S);P(x-4,13,9,4,B);P(x-2,19,1,blink?1:2,I);P(x+2,19,1,blink?1:2,I);P(x-4,24,3,2,G);P(x+2,24,3,2,G);if(roger){R(x-4,9,9,5,R0);P(x-6,13,13,2,R0);P(x-3,12,7,1,G);L(x-1,22,x-4,21,B);L(x+1,22,x+4,21,B);L(3,34,5,5,M,2);P(2,30,4,2,G);}else{P(x-3,22,6,1,F);R(26,26,4,7,S);P(27,27,2,2,"#f5cba7");}}break;
 }
 case "nezumi":coat("#e2e4df");person("#746b65","#f3ebd7","#40536a");hat(F,"#6382a2",9);E(9,12,2,2,"#a4978c");E(23,12,2,2,"#a4978c");P(10,21,3,1,B);P(19,21,3,1,B);L(12,22,8,23,B);L(20,22,24,23,B);P(15,23,2,2,D);navy();tie("#5781a2");R(24,29,5,3,M);break;
 case "hina":mane("#df91b3");coat(F);person("#df91b3","#963f64","#674b66");P(9,16,3,13,"#df91b3");P(20,16,3,13,"#df91b3");shades("#6b4961");P(19,22,6,1,F);P(24,22,1,1,"#d5784a");navy();tie("#b7567b");for(let x=3;x<9;x+=2)P(x,26,1,13,"#44404b");break;
 case "momousagi":mane(B);coat(F);person(B,"#d77d9f","#79576e");P(9,16,3,13,B);P(20,16,3,13,B);P(11,13,10,2,B);P(12,22,8,1,"#a64d68");navy();P(14,25,4,6,S);P(11,33,10,2,G);sword(26,36,29,7);break;
 case "onigumo":mane(B);coat(F);person(B,"#5b4c60","#3c3c48",S,true);hat("#394352",F,8);P(10,20,12,1,I);P(18,22,7,1,"#95694f");navy();tie("#775565");for(const [x,y,xx,yy] of [[6,30,2,11],[8,32,4,18],[24,32,29,15],[26,34,29,7]]){L(x,y,xx,yy,I,2);L(x,y,xx,yy,M);P(x-1,y,3,1,G);}break;
 case "doberman":coat(F);person("#674d3d","#745461","#3d4051",S,true);P(9,11,14,4,"#674d3d");P(11,22,10,4,"#674d3d");L(11,15,14,20,"#985a55");L(17,16,20,22,"#985a55");P(13,23,6,1,F);navy();tie("#795666");sword(26,36,29,8);break;
 case "gasparde":coat("#c7b496");person("#8eaa72","#c7b496","#443e3c",S,true);P(9,10,14,5,"#8eaa72");P(10,9,12,2,"#acc08b");P(10,16,3,5,"#8eaa72");P(19,16,3,5,"#8eaa72");P(11,21,10,2,I);P(13,22,6,1,F);P(7,25,5,2,G);P(20,25,5,2,G);P(13,25,6,7,"#54464b");P(15,26,2,6,G);sash("#76594b");R(24,27,5,9,"#80b968");P(25,28,3,2,"#c4df9a");break;
 case "shuraiya":person("#7d4b37","#95443d","#524e54");poly([[9,17],[8,9],[12,12],[14,7],[17,11],[20,8],[23,12],[24,17]],"#7d4b37");P(11,14,10,2,"#b67d56");P(12,22,8,1,D);P(13,25,6,7,S);P(10,25,3,8,"#97473b");P(19,25,3,8,"#97473b");R(5,29,5,6,"#705449");R(22,29,5,6,"#705449");sash("#c59c6c");break;
 case "anaguma":child("#8d6848","#a28a61","#665346");R(9,17,14,6,"#b79b6e");P(7,22,18,2,I);P(8,22,16,1,"#c4a77a");P(10,24,12,1,"#8d6848");P(12,32,8,2,"#c6b18d");P(10,35,12,1,"#786044");break;

 case "uta":case "uta_child":{
   const child=id==="uta_child", red="#b83d58", light="#f3eae5", pink="#e98baa", dark="#64466d", y=child?22:15, top=y+10;
   // Split red/white hair, looped high ponytails, large gold headphones.
   for(const [x,col] of [[8,red],[23,light]]){L(x,y+2,x,y-9,I,3);L(x+1,y+1,x+1,y-8,col,2);E(x,y-8,3,3,I);E(x,y-8,2,2,col);L(x,y-7,x+(x<16?3:-3),y-3,col,2);}
   R(11,37,4,5,child?"#aa657f":"#e6dbe8");R(17,37,4,5,child?"#aa657f":"#e6dbe8");
   poly([[11,top],[21,top],[child?23:25,38],[child?9:7,38]],I);
   poly([[12,top+1],[20,top+1],[child?21:23,37],[child?11:9,37]],child?pink:light);
   R(8,top,3,Math.min(7,39-top),child?pink:"#e6dbe8");R(21,top,3,Math.min(7,39-top),child?pink:"#e6dbe8");
   P(9,Math.min(top+6,38),2,2,S);P(22,Math.min(top+6,38),2,2,S);P(13,top+1,6,2,red);
   if(!child){P(10,34,12,2,"#dca6ce");P(12,36,8,1,"#9c75b5");L(25,34,27,23,I,2);R(25,20,5,5,"#aab1c8");P(26,21,3,2,light);}
   R(10,y,12,10,S);P(11,y-2,10,3,red);P(16,y-2,6,5,light);P(10,y,5,3,red);P(16,y,6,3,light);P(10,y+2,2,7,red);P(20,y+2,2,7,light);
   P(13,y+4,2,blink?1:2,dark);P(18,y+4,2,blink?1:2,dark);P(15,y+7,3,1,"#b65e75");
   R(7,y+1,4,7,G);R(21,y+1,4,7,G);P(8,y+3,2,3,dark);P(22,y+3,2,3,dark);
   P(12,y-3,4,1,"#e87987");P(17,y-3,4,1,F);break;
 }
 case "tot_musica":{
   // Three-part crown, skeletal mask, enormous asymmetric clawed arms and black musical robes.
   const purple="#633a78", dark="#35263e", red="#a64656", pale="#e7d3a8";
   poly([[13,19],[3,9],[2,25],[7,23],[4,34],[13,30]],I);poly([[19,19],[28,8],[30,25],[25,23],[28,34],[19,30]],I);
   poly([[12,20],[4,12],[4,23],[9,21],[7,30],[12,27]],purple);poly([[20,20],[27,12],[28,23],[23,21],[25,30],[20,27]],purple);
   poly([[10,23],[22,23],[25,41],[7,41]],I);poly([[12,24],[20,24],[23,40],[9,40]],dark);
   for(const x of [10,15,20])L(x,28,x-2,39,red,2);
   R(3,25,7,9,red);R(22,25,7,9,red);for(const x of [3,6,9,22,25,28])P(x,33,2,4,pale);
   poly([[9,12],[7,5],[13,9],[16,3],[19,9],[25,5],[23,13]],I);poly([[10,11],[9,7],[14,10],[16,5],[18,10],[23,7],[22,11]],G);
   E(16,17,8,7,I);E(16,17,7,6,pale);P(10,15,5,3,dark);P(17,15,5,3,dark);P(12,16,2,1,"#f75a68");P(18,16,2,1,"#f75a68");P(15,19,2,2,I);R(11,21,10,4,I);for(let x=12;x<21;x+=2)P(x,21,1,2,pale);
   R(13,25,6,5,G);P(15,26,2,3,red);for(const [x,y] of [[3,5],[26,4],[4,38],[27,37]]){P(x,y,1,4,G);P(x+1,y,2,1,G);P(x-1,y+3,2,2,G);}break;
 }
 case "loki":{
   const hair="#d6a94e", shadow="#98713d", fur="#bc9a6d";
   poly([[9,13],[23,13],[25,33],[19,39],[9,34],[6,25]],I);poly([[10,14],[22,14],[23,32],[19,37],[10,33],[8,25]],shadow);
   person(hair,"#534653","#705c45",S,true);P(7,24,18,3,fur);P(8,27,3,8,fur);P(21,27,3,8,fur);
   R(9,10,14,5,"#6f747d");P(10,11,12,2,M);horns(15,"#e5d6b1");
   P(9,15,3,12,hair);P(20,15,3,12,hair);P(10,15,1,10,"#f0cc73");P(21,16,1,11,"#f0cc73");
   R(11,18,10,4,"#ded8c9");P(12,19,8,1,"#a59b90");P(13,23,6,2,D);P(15,25,2,4,hair);
   P(12,27,8,6,S);L(11,27,20,33,"#8e6a51",2);P(8,34,16,2,"#a77d41");R(14,33,4,4,G);
   L(26,39,26,9,I,3);L(27,39,27,9,"#8c7155");R(22,5,8,8,"#757881");P(23,6,6,2,M);P(24,9,4,2,G);break;
 }
 case "loki_nidhogg":{
   const scale="#353849", hi="#68647d", belly="#9a8c9c", horn="#d6c4a1";
   wings("#4b455b","#8b7697");L(11,32,4,38,I,5);L(11,32,4,38,scale,3);L(4,38,11,40,I,3);L(4,38,11,40,hi);
   E(16,29,9,9,I);E(16,29,8,8,scale);E(17,30,5,7,belly);
   for(let y=26;y<37;y+=3)P(14,y,6,1,hi);
   for(const x of [8,20]){R(x,34,5,7,scale);P(x+1,39,3,2,horn);}
   L(16,25,19,13,I,7);L(17,25,20,13,scale,5);E(19,14,7,6,I);E(19,14,6,5,scale);
   poly([[13,13],[9,7],[12,8],[16,12]],horn);poly([[21,10],[25,3],[27,5],[24,13]],horn);
   poly([[12,11],[11,5],[15,8],[17,11]],hi);R(19,15,11,5,scale);P(20,16,8,1,hi);P(23,18,6,1,I);P(23,19,1,2,horn);P(27,19,1,2,horn);
   P(19,12,4,2,"#e5bb55");P(21,12,1,2,I);P(27,16,1,1,I);
   for(const [x,y] of [[12,19],[11,22],[9,25]])P(x,y,3,1,hi);
   L(3,12,7,17,"#b89acb",2);L(7,17,4,20,"#b89acb");L(27,24,25,28,"#b89acb",2);L(25,28,29,32,"#b89acb");break;
 }
 case "baccarat":{
   const hair="#a73b4e", dress="#3e263e";poly([[9,12],[23,12],[25,32],[19,36],[8,30]],I);poly([[10,13],[22,13],[23,31],[19,34],[9,29]],hair);
   person(hair,dress,"#302b38",S);P(9,14,4,12,hair);P(20,13,3,13,hair);P(11,12,9,2,"#ce6570");L(14,13,11,17,hair,2);P(12,19,2,1,"#5e7b75");P(18,19,2,1,"#5e7b75");P(15,22,3,1,"#a34255");
   poly([[12,25],[20,25],[24,40],[8,40]],I);poly([[13,26],[19,26],[22,39],[10,39]],dress);poly([[17,32],[20,33],[20,39],[17,39]],S);P(12,25,8,2,S);P(15,27,2,2,G);P(10,30,2,6,"#75516b");P(21,30,2,6,"#75516b");P(10,23,1,2,G);P(21,23,1,2,G);
   R(24,30,5,5,G);P(25,31,3,3,"#f0d280");P(26,32,1,1,"#a37839");break;
 }
 case "vista":{
   coat("#30496c");person(B,"#4b6382","#33394a",S,true);R(9,8,14,8,B);P(7,15,18,2,I);P(10,13,12,2,"#aa694c");P(11,10,10,1,"#59606c");
   L(15,22,9,20,I,2);L(17,22,23,20,I,2);P(14,23,4,2,I);P(12,25,8,8,S);P(8,25,4,2,G);P(20,25,4,2,G);P(8,34,16,2,"#9b4e48");
   sword(6,35,3,10);sword(26,35,29,10);P(12,29,1,3,G);P(19,29,1,3,G);break;
 }
 case "burgess":{
   const skin="#d0a078", mask="#704e60";
   person("#714835","#80505f","#565669",skin,true);
   R(2,24,7,13,skin);R(23,24,7,13,skin);R(3,31,6,6,"#8b573e");R(23,31,6,6,"#8b573e");
   P(9,25,14,8,skin);P(13,27,6,1,D);P(15,28,2,5,D);
   R(10,13,12,11,mask);P(11,14,10,2,"#bd925b");P(12,18,3,2,F);P(17,18,3,2,F);P(13,18,1,2,I);P(18,18,1,2,I);P(13,21,6,2,skin);P(14,22,4,1,I);
   R(7,33,18,3,"#aa965c");R(13,32,6,5,G);P(15,34,2,1,I);P(9,39,5,2,B);P(18,39,5,2,B);break;
 }
 case "deuce":{
   const hair="#4c80aa", mask="#34425d", coatCol="#7d6d50";
   coat(coatCol);person(hair,"#e1cfab","#394959",S);poly([[9,15],[10,10],[13,12],[16,9],[19,12],[23,10],[22,16]],hair);P(11,13,9,1,"#7ca6c3");
   R(10,18,12,5,mask);P(12,19,3,2,F);P(17,19,3,2,F);P(13,19,1,blink?1:2,I);P(18,19,1,blink?1:2,I);P(14,23,4,1,D);
   P(9,25,3,10,coatCol);P(20,25,3,10,coatCol);L(12,25,19,32,"#655a48");P(12,33,8,2,"#9a694b");R(24,27,5,8,"#936c4f");P(25,28,3,6,F);P(25,29,2,1,"#797b76");break;
 }
 case "sugar":{
   const hair="#74bcb6", hood="#a43d59", dress="#d994ab";
   R(11,37,4,5,"#c48caa");R(17,37,4,5,"#c48caa");poly([[11,30],[21,30],[24,38],[8,38]],I);poly([[12,31],[20,31],[22,37],[10,37]],dress);R(8,30,3,6,hood);R(21,30,3,6,hood);
   E(16,24,9,9,I);E(16,24,8,8,hood);R(10,21,12,10,S);P(10,20,12,3,hair);P(10,22,3,8,hair);P(19,22,3,8,hair);P(13,21,5,3,hair);eyes(12,25,6,"#344454");R(17,24,5,4,"#d7d9de");P(18,25,3,2,"#a2c8cb");P(19,25,1,1,I);P(15,29,2,1,D);P(12,32,8,2,F);
   for(const [x,y] of [[25,32],[27,33],[24,34],[26,35]])E(x,y,1,1,"#8b466a");P(26,30,1,2,"#668a50");break;
 }
 case "kaku":{
   person("#c9ae71","#383b42","#343740",S);R(10,10,12,6,"#e6e1d5");P(8,15,17,2,I);P(9,15,15,1,"#dad7ce");P(12,11,8,1,F);
   R(15,20,11,3,S);P(17,21,8,1,D);P(12,19,2,blink?1:2,I);P(18,19,2,blink?1:2,I);
   P(12,25,8,4,"#e6e4da");P(15,26,2,8,"#24252d");L(9,25,14,30,"#6d7480");L(22,25,18,30,"#6d7480");
   sword(5,35,3,12);sword(26,35,29,11);break;
 }
 case "sentomaru":{
   person(B,"#a64047","#eee4d3",S,true);P(9,12,14,6,B);P(9,17,3,6,B);P(20,17,3,6,B);P(12,15,8,1,"#56505a");
   L(11,18,14,22,"#a15d53");P(12,20,2,blink?1:2,I);P(18,19,2,blink?1:2,I);
   P(9,25,14,10,"#c54b4b");P(13,25,6,6,S);P(10,29,12,2,"#e5c9a5");P(8,33,16,2,"#ecdfc5");P(12,34,3,5,"#e8e1cb");P(17,34,3,5,"#e8e1cb");
   L(26,39,26,8,I,3);L(27,39,27,8,"#8c6547");poly([[19,7],[29,5],[30,18],[22,19],[19,15]],I);poly([[20,8],[28,7],[29,17],[23,18],[20,14]],M);P(22,9,5,2,F);break;
 }
 case "drake":{
   coat("#354b72");person("#a4483e","#45628a","#34415b",S,true);R(9,9,14,7,"#344760");P(7,15,18,2,I);P(10,13,12,2,"#aa6448");P(14,10,4,2,G);
   R(11,18,10,3,"#343342");P(12,19,2,1,F);P(18,19,2,1,F);P(15,22,3,1,D);P(12,25,8,9,S);L(13,26,19,32,"#9c6254");L(19,26,13,32,"#9c6254");P(8,25,4,2,G);P(20,25,4,2,G);
   sword(5,36,3,10);L(26,38,26,12,I,3);L(27,38,27,12,"#907352");poly([[23,10],[29,8],[30,15],[25,19],[23,15]],M);P(25,11,3,3,F);break;
 }
 case "tashigi":{
   coat("#e4e6e5");person("#344353","#e6a4b4","#405673",S);P(9,12,14,5,"#344353");P(9,16,3,10,"#344353");P(20,16,3,10,"#344353");P(11,12,8,2,"#596c85");
   R(10,18,6,5,"#b95060");R(16,18,6,5,"#b95060");P(11,19,4,3,"#e3d9d2");P(17,19,4,3,"#e3d9d2");P(12,20,2,blink?1:2,I);P(18,20,2,blink?1:2,I);P(15,20,2,1,"#b95060");
   P(8,25,4,2,G);P(20,25,4,2,G);P(13,26,6,6,"#e2a0ab");P(15,26,2,6,F);P(9,30,2,9,F);P(21,30,2,9,F);sword(26,36,29,10);P(24,35,4,2,"#6b485c");break;
 }

 // Stampede: base Bullet is resolved by the existing named foe. The two constructs
 // are independent render IDs, intentionally not wired to transformationFor.
 case "bullet":{
   const uniform="#34475a",light="#526e85",shadow="#25303d",gold="#d6a54c",skin="#e0a67b",shade="#ad6a50",hair="#e4c477";
   // Swept-back blond crest and low ponytail, broad shoulders, military boots.
   poly([[19,12],[25,14],[26,23],[23,27],[20,24],[19,17]],I);
   poly([[20,14],[24,16],[25,22],[23,25],[21,23]],"#bc954a");
   R(9,35,6,7,shadow);R(17,35,6,7,shadow);P(9,40,6,2,I);P(17,40,6,2,I);
   R(5,22,22,14,uniform);R(2,23,7,12,uniform);R(23,23,7,12,uniform);
   P(4,24,4,2,light);P(24,24,4,2,light);P(6,22,5,2,gold);P(21,22,5,2,gold);
   poly([[10,23],[15,27],[16,34],[11,32]],light);poly([[22,23],[17,27],[16,34],[21,32]],light);
   P(14,24,4,8,skin);P(15,28,2,1,shade);P(12,29,1,3,gold);P(19,29,1,3,gold);
   R(3,31,6,6,skin);R(23,31,6,6,skin);P(4,33,4,2,"#493f42");P(24,33,4,2,"#493f42");
   P(8,34,16,2,shadow);R(14,33,4,4,gold);P(15,34,2,2,shadow);P(10,37,4,1,light);P(18,37,4,1,light);
   R(9,13,14,11,skin);P(10,14,12,2,shade);P(10,12,12,4,hair);P(9,12,2,5,hair);P(21,12,2,5,hair);
   poly([[9,13],[10,10],[14,8],[17,9],[19,6],[23,8],[22,12],[19,15]],"#a77e3d");
   poly([[10,12],[13,10],[17,10],[20,7],[22,8],[21,11],[18,13]],hair);
   L(12,12,19,9,"#f7dfa2");P(11,15,3,1,hair);P(18,15,3,1,hair);
   L(11,17,14,18,I);L(20,17,17,18,I);P(12,19,3,blink?1:2,"#e8e6d2");P(17,19,3,blink?1:2,"#e8e6d2");
   if(!blink){P(13,19,1,2,"#387a80");P(18,19,1,2,"#387a80");}
   P(15,20,2,1,shade);L(19,15,20,19,"#a15a49");P(13,22,6,1,I);P(14,22,4,1,F);break;
 }
 case "bullet_armor":{
   const edge="#25282a",metal="#62675a",hi="#94978a",dark="#3e4640",blue="#414d62",blueHi="#63728a",red="#bd3e3b";
   // Catapult / Union Armado: gear shoulders, layered metal arms, red 9, small legs.
   poly([[14,27],[20,29],[22,34],[21,39],[25,41],[20,41],[17,36]],edge);
   P(18,31,2,7,metal);P(21,38,3,2,hi);
   for(const x of [10,18]){R(x,31,4,8,metal,edge);R(x-2,39,6,3,dark,edge);P(x-1,39,4,1,hi);}
   R(12,28,8,8,dark,edge);P(13,29,6,2,hi);P(14,33,4,2,metal);
   for(const x of [8,24]){E(x,16,5,7,edge);E(x,16,4,6,metal);E(x,16,2,4,dark);P(x-1,11,2,2,hi);P(x-1,19,2,2,hi);for(let j=0;j<3;j++)P(x-1,13+j*3,1,1,I);}
   poly([[4,13],[5,8],[7,13]],hi);poly([[8,10],[9,6],[11,11]],hi);
   poly([[21,11],[23,6],[24,11]],hi);poly([[25,13],[27,8],[28,13]],hi);
   for(const x of [3,23]){R(x,19,6,9,metal,edge);for(let y=21;y<27;y+=2){P(x+1,y,4,1,hi);P(x+1,y+1,4,1,dark);}R(x-1,27,8,8,blue,edge);P(x,28,6,1,blueHi);P(x,31,6,1,blueHi);P(x,33,6,1,dark);R(x-1,35,8,6,metal,edge);P(x,36,6,1,hi);for(let i=0;i<3;i++)P(x+1+i*2,38,1,2,dark);}
   R(9,13,14,15,blue,edge);P(10,14,12,1,blueHi);P(10,26,12,1,dark);
   for(let x=11;x<22;x+=2){P(x,15,1,1,"#a5c8c8");P(x,25,1,1,"#a5c8c8");}
   for(let y=17;y<25;y+=3){P(10,y,1,1,hi);P(21,y,1,1,hi);}
   P(13,17,6,1,red);P(13,18,1,3,red);P(18,18,1,6,red);P(13,21,6,1,red);P(14,24,5,1,red);
   E(16,9,5,5,edge);E(16,9,4,4,metal);R(13,6,6,6,dark,edge);P(14,7,4,1,hi);P(14,9,4,1,"#d2d4cd");P(15,3,2,3,metal);P(14,2,4,1,hi);break;
 }
 case "bullet_awakened":{
   const edge="#202332",dark="#303446",steel="#505b72",light="#7b8799",purple="#655274",violet="#9b7caa",red="#e65c55";
   // Island-scale awakened colossus: compact demon-like SD silhouette,
   // ship hulls, broken masonry and armor plates layered into massive limbs.
   poly([[8,14],[3,10],[2,16],[6,23],[10,22]],edge);poly([[24,14],[28,9],[30,16],[26,23],[22,22]],edge);
   poly([[6,14],[4,12],[3,16],[7,21],[9,19]],steel);poly([[26,14],[28,12],[29,16],[25,21],[23,19]],steel);
   for(const x of [8,18]){R(x,33,6,9,dark,edge);P(x+1,34,4,3,steel);P(x+1,38,4,1,light);P(x-1,40,8,2,edge);P(x,40,5,1,steel);}
   poly([[8,18],[24,18],[27,25],[23,34],[9,34],[5,25]],edge);
   poly([[9,19],[23,19],[25,25],[22,33],[10,33],[7,25]],steel);
   poly([[8,20],[15,24],[12,29],[7,26]],light);poly([[24,20],[17,24],[20,29],[25,26]],light);
   R(13,23,6,10,dark,edge);P(15,24,2,7,purple);P(11,30,10,1,light);P(12,32,8,1,violet);
   for(const x of [2,23]){
     R(x,19,7,11,steel,edge);P(x+1,20,5,2,light);P(x+2,24,3,2,dark);P(x+1,27,5,1,purple);
     R(x-1,28,8,10,dark,edge);P(x,29,6,2,steel);P(x,32,6,1,violet);P(x,35,6,2,steel);
     for(let i=0;i<3;i++)P(x+1+i*2,36,1,2,light);
   }
   poly([[9,13],[7,5],[11,8],[13,13]],edge);poly([[23,13],[25,5],[21,8],[19,13]],edge);
   L(9,7,12,13,light);L(23,7,20,13,light);
   poly([[10,9],[16,3],[22,9],[24,17],[20,21],[12,21],[8,17]],edge);
   poly([[11,10],[16,5],[21,10],[22,16],[19,20],[13,20],[10,16]],dark);
   P(14,8,4,3,steel);P(11,11,10,2,purple);L(11,13,14,14,light);L(20,13,17,14,light);
   P(11,15,4,blink?1:2,red);P(17,15,4,blink?1:2,red);P(12,15,2,1,"#ffc3a0");P(18,15,2,1,"#ffc3a0");
   P(15,16,2,2,steel);R(12,18,8,3,edge);for(let x=13;x<20;x+=2)P(x,18,1,2,light);
   for(const [x,y] of [[4,16],[26,16],[5,23],[25,23],[10,26],[20,26],[9,35],[21,35]]){P(x,y,2,1,violet);P(x,y+1,1,1,edge);}break;
 }
 case "tesoro":{const pink="#b93465",light="#f2769b",hair="#83a99c";person(hair,pink,pink,S,true);P(9,12,14,3,"#54796d");P(10,10,12,3,hair);P(13,9,9,2,"#b9cfc1");P(10,13,3,4,hair);P(19,12,3,4,hair);P(10,17,12,1,G);R(10,17,6,4,"#754347");R(17,17,6,4,"#754347");P(15,18,2,1,G);P(12,18,3,1,"#d58a76");P(18,18,3,1,"#d58a76");P(13,22,6,1,F);P(14,23,4,1,"#914f48");poly([[8,25],[13,25],[16,33],[19,25],[24,25],[22,34],[10,34]],"#f3e1bb");poly([[9,25],[13,25],[15,33],[11,30]],light);poly([[23,25],[19,25],[17,33],[21,30]],light);P(14,26,4,7,S);P(15,27,2,2,G);P(10,34,12,2,"#71334d");P(5,33,3,2,G);P(24,33,3,2,G);P(5,35,3,1,"#ffe5a2");P(24,35,3,1,"#ffe5a2");P(11,39,3,2,"#f5adcc");P(18,39,3,2,"#f5adcc");break;}
 case "tesoro_giant":{const edge="#654019",dark="#996017",gold="#d8a32c",hi="#ffe39a",white="#fff4c8";R(8,34,7,8,dark,edge);R(17,34,7,8,dark,edge);R(6,20,20,17,gold,edge);R(2,20,8,15,gold,edge);R(22,20,8,15,gold,edge);R(2,29,9,8,gold,edge);R(21,29,9,8,gold,edge);poly([[6,22],[10,18],[16,23],[22,18],[26,22],[22,29],[16,33],[10,29]],hi);poly([[10,25],[16,29],[22,25],[20,34],[12,34]],dark);P(15,27,2,6,hi);R(8,10,16,13,gold,edge);poly([[8,12],[7,7],[12,9],[16,5],[20,9],[25,7],[24,12]],gold);P(11,10,10,2,hi);P(10,14,12,2,dark);P(11,15,4,2,white);P(17,15,4,2,white);P(14,17,4,3,hi);R(11,20,10,3,dark,edge);P(12,20,8,1,white);for(const x of [3,23]){P(x,22,5,2,hi);P(x,30,6,2,hi);P(x+1,33,1,3,dark);P(x+3,33,1,3,dark);}P(10,36,4,2,hi);P(18,36,4,2,hi);break;}
 case "pacifista":person(B,"#252b37","#bcc7c7",S,true);R(9,10,14,7,"#d4d9d3");E(10,11,2,2,"#d4d9d3");E(22,11,2,2,"#d4d9d3");P(12,19,8,3,"#414751");P(13,19,2,2,"#e8b650");P(18,19,2,2,"#e8b650");P(12,24,8,2,F);P(15,26,2,9,F);P(9,28,3,2,F);P(20,28,3,2,F);R(3,26,5,10,"#5a646a");R(24,26,5,10,"#5a646a");P(4,29,3,3,G);P(25,29,3,3,G);break;
 case "isuka":coat("#d5dce0");person("#c97639","#edf0e9","#344e6c");P(9,13,3,12,"#c97639");P(20,13,3,13,"#c97639");P(13,13,7,3,"#df934f");P(9,25,4,2,G);P(19,25,4,2,G);P(15,26,2,7,"#355a82");sword(26,36,29,12);break;
 case "saturn":suit("#d4d1c8",F,"#30343c",true);R(8,8,16,7,B);P(7,13,18,2,I);P(11,22,10,4,F);P(12,26,8,4,F);P(16,30,3,3,F);L(26,37,26,16,"#725041",2);P(24,16,5,2,G);P(12,18,2,1,D);break;
 case "warcury":suit(null,null,"#47454f",true);P(10,14,12,3,S);poly([[9,21],[14,22],[16,23],[13,25],[8,24]],F);poly([[23,21],[18,22],[16,23],[19,25],[24,24]],F);P(13,16,2,1,D);break;
 case "nusjuro":person(null,F,"#ded9c9");P(11,14,10,4,S);R(11,18,5,4,M);R(17,18,5,4,M);P(15,19,2,1,I);L(10,26,20,32,"#a9a9a1");L(22,25,14,31,"#a9a9a1");P(10,34,12,2,B);sword(26,36,28,7);break;
 case "jupeter":suit("#d8b85e",null,"#465968");P(11,11,10,4,"#d8b85e");P(10,15,3,3,"#d8b85e");P(13,24,6,3,"#d3ac58");P(13,27,6,2,F);break;
 case "garling":coat(B);suit(F,F,"#343741");poly([[9,16],[6,6],[11,10],[16,13],[21,10],[26,6],[23,16]],F);P(13,24,6,5,F);sword(26,36,29,9);break;
 case "shamrock":coat("#e6e5e0");person("#a63239","#30333d");P(9,12,4,10,"#a63239");P(20,12,3,9,"#a63239");P(10,25,4,2,G);P(19,25,4,2,G);P(15,26,2,9,F);sword(26,36,28,8);P(24,29,6,2,G);break;
 case "gunko":person("#c6c0a6","#eeeeea","#49434e");R(9,10,14,7,"#3b424b");P(7,16,18,2,B);P(11,22,10,3,F);P(11,24,10,1,"#a5a6a2");P(12,19,2,2,"#659cb7");P(18,19,2,2,"#b58b63");L(4,31,9,25,M,2);L(23,31,29,22,M,2);poly([[25,22],[30,19],[29,25]],F);break;
 case "sommers":coat("#eee7de");person("#ddd7c9","#8d5964",B,S,true);P(9,12,14,4,F);P(12,21,8,4,F);P(14,25,4,4,F);R(10,18,5,3,B);R(17,18,5,3,B);for(const x of [4,25]){L(x,22,x+2,38,"#536b49",2);for(let y=24;y<38;y+=4)poly([[x,y],[x+4,y-2],[x+2,y+2]],"#72945b");}break;
 case "killingham":coat("#dedee0");person("#d8e4d1","#374b5a",B,"#78aa8c",true);E(16,15,7,8,I);E(16,15,6,7,"#8fbe9c");horns(16,G);R(12,18,8,5,"#c4d2b1");eyes(12,15,6,"#e9b64e");P(14,19,4,1,I);P(10,26,12,2,F);break;
 case "dorry":giant(false,false);break;case "brogy":giant(true,false);break;case "dorry_demon":giant(false,true);break;case "brogy_demon":giant(true,true);break;
 case "dorry_brogy_demon":for(const [x,axe] of [[8,false],[23,true]]){const col=axe?"#b77746":"#80583e";poly([[x-3,20],[x-7,13],[x-7,27],[x-2,24]],"#493845");poly([[x+3,20],[x+7,13],[x+7,27],[x+2,24]],"#493845");R(x-4,29,4,10,"#66505b");R(x+1,29,4,10,"#66505b");R(x-5,20,11,12,axe?"#954342":"#435c79");R(x-4,12,9,10,"#91737d");P(x-4,11,9,3,M);L(x-3,12,x-5,7,F);L(x+3,12,x+5,7,F);P(x-2,16,1,2,"#fb6363");P(x+2,16,1,2,"#fb6363");P(x-3,19,7,5,col);if(axe){L(x+5,32,x+5,19,G);P(x+3,18,4,5,M);}else{L(x-5,32,x-6,15,M,2);P(x-7,29,4,1,G);}}break;
 case "punk_dragon":wings("#8d343b","#cf6855");L(12,34,4,38,I,4);L(12,34,4,38,"#a8413e",2);E(16,29,10,8,I);E(16,29,9,7,"#b84c40");R(8,34,5,7,"#8e3936");R(20,34,5,7,"#8e3936");E(19,17,9,7,I);E(19,17,8,6,"#c65b49");horns(13,"#e3cb9e");R(18,18,11,6,"#dc9770");P(21,21,6,1,I);P(20,15,3,2,G);P(21,15,1,2,I);for(let x=11;x<22;x+=3)P(x,30,2,1,"#e3a76c");break;
 case "saturn_gyuki":for(let i=0;i<4;i++){L(10,25+i*3,3,18+i*6,I,3);L(21,25+i*3,28,18+i*6,I,3);L(10,25+i*3,3,18+i*6,"#65556b");L(21,25+i*3,28,18+i*6,"#65556b");}E(16,29,10,10,I);E(16,29,9,9,"#514554");E(16,15,8,8,"#9d837b");horns(13,F);eyes(12,14,6,"#f0635e");P(11,20,10,4,F);P(13,24,6,4,F);break;
 case "mars_itsumade":wings("#493e4b","#9b737d");L(15,33,7,39,I,4);L(15,33,7,39,"#67526b",2);E(16,27,7,11,I);E(16,27,6,10,"#635364");L(16,21,21,12,"#8c7579",5);E(21,11,5,5,"#977e7d");poly([[23,10],[30,13],[24,16]],"#dbb975");P(21,10,2,2,R0);L(18,35,20,40,G,2);L(12,35,10,40,G,2);break;
 case "warcury_hoki":E(16,29,12,11,I);E(16,29,11,10,"#625062");for(const x of [7,12,19,24])R(x,34,4,7,"#544454");E(16,19,11,9,I);E(16,19,10,8,"#82717a");poly([[7,16],[3,9],[4,17],[10,21]],"#b9a1a3");poly([[25,16],[29,9],[28,17],[22,21]],"#b9a1a3");E(16,23,6,4,"#b2989b");P(13,22,2,2,I);P(17,22,2,2,I);eyes(10,16,10,R0);for(const x of [5,9,22,26])L(x,28,x+(x<16?2:-2),20,F,2);break;
 case "jupeter_worm":for(const [x,y,rx,ry] of [[9,35,6,5],[16,32,8,6],[21,25,8,8],[18,17,10,11]]){E(x,y,rx,ry,I);E(x,y,rx-1,ry-1,"#b89470");}E(18,16,9,10,"#7f5e50");E(18,16,7,8,I);for(let i=0;i<8;i++){const a=i*Math.PI/4;P(Math.round(18+6*Math.cos(a)),Math.round(16+7*Math.sin(a)),2,2,F);}E(18,16,4,5,"#573843");P(8,25,4,1,"#d3b08a");P(11,31,4,1,"#d3b08a");break;
 case "giant_lion":case "colbo_beast":{const lion=id==="giant_lion",fur=lion?"#cfa25a":"#9b6749",mane=lion?"#91603b":"#624636";L(9,34,3,26,mane,2);E(3,25,2,2,mane);E(16,30,10,8,I);E(16,30,9,7,fur);for(const x of [7,12,19,24])R(x,33,4,8,fur);E(18,18,11,11,I);E(18,18,10,10,mane);E(13,11,3,3,mane);E(23,11,3,3,mane);E(18,18,7,7,fur);eyes(13,16,8,I);E(18,21,5,3,"#ead0a1");P(16,19,4,2,I);P(15,23,6,1,I);if(!lion)for(let x=11;x<24;x+=4)P(x,29,2,5,"#604337");break;}
 case "nightmare":wings("#4e365b","#95639c");E(16,28,10,10,I);E(16,28,9,9,"#65466e");R(6,24,4,14,"#56415d");R(22,24,4,14,"#56415d");E(16,16,8,9,"#7b5881");horns(13,"#b5a0ba");eyes(11,14,8,"#ed8180");R(11,20,10,5,I);for(let x=12;x<21;x+=2)P(x,20,1,3,F);P(12,35,3,6,B);P(19,35,3,6,B);break;
 case "humandrill":{const fur="#695447";R(7,26,6,13,fur);R(20,26,6,13,fur);R(11,34,5,8,fur);R(17,34,5,8,fur);E(16,28,9,9,fur);E(16,29,6,7,"#9f8063");E(10,16,3,3,fur);E(22,16,3,3,fur);E(16,18,8,8,I);E(16,18,7,7,fur);P(11,14,10,3,"#9a7b63");eyes(12,17,6,I);E(16,21,5,4,"#b08775");P(12,19,2,5,"#6689ad");P(18,19,2,5,"#6689ad");P(15,19,2,4,"#b94f57");P(14,24,4,1,I);P(9,31,14,2,"#665448");sword(25,36,28,9);break;}
 // 원작 인물로 살기 15명(canon-life.js): 전용 그림이 없던 인물의 도트.
 case "helmeppo":{ // 긴 금발·바이저·해군 코트·쿠크리 두 자루
   poly([[9,13],[7,20],[7,31],[12,31],[12,18],[20,18],[20,31],[25,31],[25,20],[23,13]],I);poly([[10,14],[8,21],[8,30],[11,30],[12,18],[20,18],[21,30],[24,30],[24,21],[22,14]],"#e3c15c");
   person("#ecd074","#5b6c9c","#39405a");P(11,12,9,1,"#f7e6a4");
   R(9,17,14,4,"#3d3a58");P(10,18,12,1,"#8f7fc0");P(11,18,3,1,"#d6cdf0");
   P(14,22,4,1,D);P(15,24,1,1,D);P(16,24,1,1,D);P(13,25,6,5,S);P(12,25,1,6,"#7f90bd");P(19,25,1,6,"#7f90bd");navy();P(10,33,12,2,"#6a4a39");P(15,33,2,2,G);
   for(const m of [0,1]){const q=(x,w)=>m?32-x-w:x,K=(x,y,w,h,c)=>P(q(x,w),y,w,h,c);K(4,34,3,4,I);K(5,34,1,4,"#8a5f45");K(3,29,4,5,I);K(1,23,4,7,I);K(2,21,3,3,I);K(4,29,2,4,"#dfe9ec");K(2,24,2,5,"#dfe9ec");K(3,22,1,2,"#dfe9ec");K(2,25,1,3,M);}break;
 }
 case "pudding":{ // 갈색 곱슬 양갈래·앞머리 아래 세 번째 눈·과자 무늬 드레스
   const h="#6b3f35",hi="#94604e";
   for(const x of [7,25]){E(x,18,3,3,I);E(x,18,2,2,h);E(x,23,3,3,I);E(x,23,2,2,h);E(x,28,2,3,I);E(x,28,1,2,h);P(x-1,17,1,2,hi);P(x-1,22,1,2,hi);}
   person(null,"#e78fae","#f3e3d3");P(9,12,14,5,I);P(10,11,12,6,h);P(12,10,8,1,h);P(10,17,3,1,h);P(19,17,3,1,h);P(12,12,6,1,hi);
   R(14,15,4,3,F);P(15,16,2,1,"#a95a88");
   P(9,9,6,3,"#d95b80");P(17,9,6,3,"#d95b80");P(15,9,2,3,"#f5c4d2");P(11,21,2,1,"#ee9d98");P(19,21,2,1,"#ee9d98");P(15,22,3,1,"#c9585e");
   poly([[11,30],[21,30],[26,40],[6,40]],I);poly([[12,30],[20,30],[24,39],[8,39]],"#e78fae");P(10,37,13,1,"#fae0e6");for(const [x,y] of [[12,33],[18,34],[14,36]]){P(x,y,2,1,"#7a4639");}
   P(12,25,8,2,F);P(14,27,4,3,"#c95f83");P(10,30,12,1,"#7a4639");P(7,25,3,3,"#f6cad7");P(22,25,3,3,"#f6cad7");P(7,29,3,5,S);P(22,29,3,5,S);break;
 }
 case "hachi":{ // 문어 어인: 여섯 팔과 여섯 자루의 칼
   const sk="#e58f8c",sd="#b7605f";
   for(const m of [0,1]){const R2=(x,y,w,h,c)=>P(m?32-x-w:x,y,w,h,c);
    for(const [x,y,w,h] of [[3,19,4,4],[4,22,5,4],[2,27,7,4],[3,32,6,4]])R2(x,y,w,h,I);
    for(const [x,y,w,h] of [[4,20,2,4],[5,23,4,2],[3,28,6,2],[4,33,5,2]])R2(x,y,w,h,sk);
    R2(3,8,3,11,I);R2(4,9,1,10,F);R2(3,19,4,1,G);R2(1,17,2,10,I);R2(1,18,1,9,M);R2(1,27,3,1,G);R2(1,31,3,2,I);R2(1,36,3,6,I);R2(2,35,1,6,F);R2(2,34,3,1,G);}
   person(null,"#4d79a6","#c9b57c",sk);P(7,25,3,3,"#4d79a6");P(22,25,3,3,"#4d79a6");P(7,28,3,7,sk);P(22,28,3,7,sk);
   poly([[8,17],[7,11],[11,12],[12,6],[16,10],[20,6],[21,12],[25,11],[24,17]],I);poly([[9,16],[9,13],[12,14],[13,8],[16,12],[19,8],[20,14],[23,13],[23,16]],"#c9ced8");P(13,12,1,3,"#eff1f3");P(18,12,1,3,"#eff1f3");
   P(15,15,2,3,R0);P(14,16,4,1,R0);P(12,21,8,3,sd);P(13,21,6,1,"#f3aaa4");P(14,22,4,1,I);P(13,25,6,8,sk);P(13,27,6,1,sd);P(13,30,6,1,sd);P(10,33,12,2,"#e4d9b1");
   break;
 }
 // 검은수염 해적단
 case "docq":{ // 털가죽 외투·검은 모자·창백한 긴 머리·폭탄 사과
   const fur="#5b4438",hi="#7b6050",sk="#d9cfbd",hair="#bfc4aa",hd="#8e957d";
   R(11,37,4,5,"#3b3a45");R(17,37,4,5,"#3b3a45");
   poly([[7,22],[25,22],[29,30],[28,39],[4,39],[3,30]],I);poly([[8,23],[24,23],[28,30],[27,38],[5,38],[4,30]],fur);
   for(const [x,y] of [[6,27],[9,25],[22,25],[25,28],[5,32],[8,31],[11,34],[20,34],[24,32],[26,35],[7,36],[14,36],[18,37],[23,36]]){P(x,y,1,2,hi);P(x+1,y+1,1,2,"#443229");}
   R(10,13,12,11,sk);P(8,14,3,14,hair);P(21,14,3,14,hair);P(9,17,1,12,hd);P(22,17,1,12,hd);P(7,20,1,7,hair);P(24,20,1,7,hair);P(11,14,2,4,hair);P(19,14,2,4,hair);
   P(12,18,3,3,"#8f7f86");P(17,18,3,3,"#8f7f86");P(12,19,2,blink?1:2,I);P(18,19,2,blink?1:2,I);P(14,22,5,1,D);P(18,23,1,2,R0);
   E(16,10,6,4,I);E(16,10,5,3,B);P(8,13,16,2,I);P(9,13,14,1,"#4d4a57");
   P(13,26,6,6,"#cfc6b4");P(15,26,2,6,"#8c8375");P(5,35,3,2,sk);R(23,29,6,6,"#c83c3c");P(24,30,1,2,"#f0a090");P(26,27,1,3,"#5b4a2f");P(23,34,2,2,sk);break;
 }
 case "vasco":{ // 뿔처럼 솟은 머리·분홍빛 큰 몸·줄무늬 죄수복·술통
   const sk="#e79a8a",sd="#c06f66",pants="#34323d";
   R(8,36,6,6,pants);R(18,36,6,6,pants);E(16,29,13,9,I);E(16,29,12,8,F);
   for(const [x,y,w] of [[8,23,16],[5,27,22],[4,31,24],[8,35,16]])P(x,y,w,2,"#2d2c35");
   P(15,22,1,14,"#a5793f");P(16,24,1,12,"#a5793f");P(14,36,4,2,"#34323d");
   R(8,12,16,12,sk);P(9,21,14,2,sd);P(10,20,12,1,"#f2b3a4");
   P(9,11,14,3,I);P(8,12,2,4,I);P(22,12,2,4,I);poly([[8,12],[6,4],[13,11]],I);poly([[24,12],[26,4],[19,11]],I);P(8,8,1,3,"#5a5764");P(23,8,1,3,"#5a5764");
   P(11,15,3,1,I);P(18,15,3,1,I);P(11,16,3,blink?1:2,F);P(18,16,3,blink?1:2,F);P(12,16,1,blink?1:2,I);P(19,16,1,blink?1:2,I);E(16,18,1,1,"#d46a62");
   P(11,20,10,1,I);P(12,21,8,1,F);P(16,21,3,4,"#d8434f");P(17,22,1,2,"#f08a8c");
   R(1,28,8,10,"#8a5a37");P(2,30,6,1,M);P(2,35,6,1,M);P(4,29,1,8,"#a9764b");P(7,32,3,3,sk);P(25,32,3,3,sk);break;
 }
 case "devon":{ // 해적 모자·보랏빛 긴 머리·붉은 망토·분홍 코르셋·창
   const sk="#d9aebf",hair="#8d5a9b",hi="#b581c0",cape="#8f2c49";
   poly([[8,22],[24,22],[28,41],[4,41]],I);poly([[9,23],[23,23],[27,40],[5,40]],cape);P(6,34,1,6,"#b4486a");P(25,34,1,6,"#b4486a");
   P(7,14,4,17,hair);P(21,14,4,17,hair);P(8,18,1,11,hi);P(23,18,1,11,hi);P(6,20,1,9,hair);P(25,20,1,9,hair);
   R(12,35,4,7,"#5b3764");R(17,35,4,7,"#5b3764");R(10,24,12,7,F);R(7,25,4,8,F);R(21,25,4,8,F);R(11,30,10,6,"#dd7a9c");P(15,31,1,4,F);P(17,31,1,4,F);P(13,24,6,3,G);P(14,27,4,2,"#f0c65a");
   R(10,14,12,10,sk);P(10,14,12,2,hair);P(10,16,1,4,hair);P(21,16,1,4,hair);P(12,17,3,1,I);P(18,17,3,1,I);P(12,18,2,blink?1:2,"#d8c04e");P(18,18,2,blink?1:2,"#d8c04e");P(13,18,1,blink?1:2,I);P(18,18,1,blink?1:2,I);
   P(15,19,2,2,"#b98299");P(12,21,8,1,"#b3263d");P(13,22,6,1,F);P(14,23,4,1,"#b3263d");
   poly([[5,13],[9,6],[16,8],[23,6],[27,13]],I);poly([[7,12],[10,7],[16,9],[22,7],[25,12]],F);P(6,13,21,1,"#d98aa8");R(14,8,5,4,I,I);P(15,8,3,2,F);P(15,10,1,1,F);P(17,10,1,1,F);
   P(7,32,3,2,sk);P(22,32,3,2,sk);L(28,41,28,13,I,2);L(28,40,28,13,"#8b6444");poly([[26,14],[29,5],[31,14]],I);poly([[27,13],[29,7],[30,13]],M);break;
 }
 case "pizarro":{ // 뿔 달린 머리띠·물빛 긴 머리와 수염·얼룩무늬 외투
   const sk="#a9714d",hair="#7fb2c4",hi="#abd3dc",coatCol="#eadfc6",spot="#4b3327",fur="#dd9440";
   R(10,36,5,6,"#34323d");R(17,36,5,6,"#34323d");poly([[7,23],[25,23],[29,40],[3,40]],I);poly([[8,24],[24,24],[28,39],[4,39]],coatCol);
   for(const [x,y,w,h] of [[6,29,2,2],[9,32,2,3],[5,34,3,2],[8,37,2,2],[24,29,2,2],[21,32,2,3],[25,34,2,3],[22,37,3,2],[6,26,1,1],[25,26,1,1]])P(x,y,w,h,spot);
   P(12,24,8,12,"#2f2d36");P(13,24,6,6,sk);P(15,27,2,3,D);
   poly([[8,10],[24,10],[27,30],[21,28],[20,14],[12,14],[11,28],[5,30]],I);poly([[9,11],[23,11],[25,28],[22,27],[21,14],[11,14],[10,27],[7,28]],hair);L(8,18,7,26,hi);L(23,18,24,26,hi);
   R(11,13,10,10,sk);P(11,17,4,1,I);P(17,17,4,1,I);P(12,18,2,blink?1:2,F);P(18,18,2,blink?1:2,F);P(13,18,1,blink?1:2,I);P(18,18,1,blink?1:2,I);P(15,19,2,2,"#8b563a");
   poly([[11,20],[21,20],[21,26],[16,30],[11,26]],hair);P(13,21,6,1,hi);P(14,22,4,1,I);P(15,24,1,4,hi);
   for(let x=11;x<=20;x+=2)P(x,27,1,1,F);
   P(9,9,14,5,hair);P(11,8,10,2,hair);P(12,9,6,1,hi);P(9,12,14,2,G);horns(12);for(const x of [5,7,9,23,25,27])E(x,26,2,2,I);for(const x of [5,7,9,23,25,27])E(x,26,1,1,fur);P(3,36,2,2,sk);P(27,36,2,2,sk);break;
 }
 case "wolf":{ // 하늘을 가리는 거인: 삐죽 머리·콧수염·두툼한 입술·발치의 구름
   const sk="#a89a94",sd="#7e716e",hair="#4c4652",cloth="#5f6a63";
   poly([[1,27],[5,22],[27,22],[30,27],[30,41],[1,41]],I);poly([[2,28],[6,23],[26,23],[29,28],[29,40],[2,40]],cloth);P(8,28,1,12,"#4a534e");P(23,28,1,12,"#4a534e");P(3,30,3,8,"#738077");P(25,30,3,8,"#738077");P(12,24,8,3,"#cbbf9f");
   poly([[4,14],[2,9],[7,10],[6,4],[12,7],[16,2],[20,7],[26,4],[25,10],[30,9],[28,14]],I);poly([[5,13],[4,10],[8,11],[8,6],[12,9],[16,4],[20,9],[24,6],[24,11],[28,10],[27,13]],hair);
   R(4,11,24,14,sk);P(5,11,22,2,hair);P(5,22,22,2,sd);
   P(7,14,6,1,I);P(19,14,6,1,I);P(8,15,4,blink?1:3,F);P(20,15,4,blink?1:3,F);P(10,16,1,blink?1:1,I);P(21,16,1,blink?1:1,I);P(14,15,4,4,sd);P(15,15,2,3,"#bdaea6");
   P(9,18,5,1,hair);P(18,18,5,1,hair);P(8,19,2,1,hair);P(22,19,2,1,hair);
   R(7,20,18,4,"#8e6a72");P(9,21,14,2,F);for(const x of [11,14,17,20])P(x,21,1,2,sd);
   for(const [x,y,r] of [[4,40,2],[10,41,2],[16,40,3],[23,41,2],[28,40,2]])E(x,Math.min(y,42-r),r,r,"#dfe6ea");P(6,41,4,1,"#b9c6ce");P(19,41,4,1,"#b9c6ce");break;
 }
 case "dadan":{ // 풍성한 주황 곱슬머리·담배·구슬 목걸이·체크 바지
   const h="#d9783a",hi="#efa463";
   for(const [x,y,r] of [[8,15,4],[24,15,4],[7,21,4],[25,21,4],[12,10,4],[20,10,4],[16,9,4]]){E(x,y,r,r,I);}
   for(const [x,y,r] of [[8,15,3],[24,15,3],[7,21,3],[25,21,3],[12,10,3],[20,10,3],[16,9,3]]){E(x,y,r,r,h);P(x-1,y-2,2,1,hi);}
   person(null,"#eee8d6","#597a66",S,true);R(9,14,14,11,S);P(13,11,7,2,h);P(9,13,14,3,h);P(8,15,2,8,h);P(22,15,2,8,h);
   P(11,17,4,1,h);P(17,17,4,1,h);P(12,19,2,blink?1:2,I);P(18,19,2,blink?1:2,I);P(15,20,3,2,"#d18f71");P(12,23,8,1,"#a34743");P(18,23,6,1,F);P(24,23,1,1,"#e4683e");P(24,20,1,2,"#c3c7c8");
   P(11,22,1,1,D);P(20,22,1,1,D);for(let x=10;x<23;x+=3)P(x,26+(x>12&&x<19?1:0),2,2,"#b84f49");
   P(8,33,16,2,"#6e4937");P(15,33,2,2,G);for(const x of [11,18]){P(x,37,3,1,"#9db59c");P(x+1,36,1,5,"#9db59c");}P(4,25,3,3,"#eee8d6");P(5,28,1,6,S);P(26,28,1,6,S);break;
 }
 case "kaya":{ // 짧은 금발·긴 원피스와 숄·의사 가방
   person(null,"#d6e2cf","#e9d9cf","#f4cfb0");
   poly([[9,24],[8,15],[11,10],[21,10],[24,15],[23,24],[20,24],[20,16],[12,16],[12,24]],I);poly([[10,23],[9,15],[12,11],[20,11],[23,15],[22,23],[21,23],[20,16],[12,16],[11,23]],"#ecd27c");P(12,12,7,1,"#fbecb4");P(12,16,2,2,"#ecd27c");P(16,16,1,1,"#ecd27c");P(18,16,2,2,"#ecd27c");
   P(11,21,2,1,"#eba38f");P(19,21,2,1,"#eba38f");P(15,22,2,1,"#c86f66");
   poly([[11,29],[21,29],[25,41],[7,41]],I);poly([[12,29],[20,29],[23,40],[9,40]],"#d6e2cf");L(13,32,11,39,"#acc2a7");L(18,32,20,39,"#acc2a7");
   P(8,25,16,3,"#8fb59b");P(9,28,3,3,"#8fb59b");P(20,28,3,3,"#8fb59b");P(14,25,4,2,"#f4cfb0");P(15,27,2,2,"#e9b55c");P(7,29,3,5,"#d6e2cf");P(22,29,3,5,"#d6e2cf");
   R(23,34,7,6,"#855a41");P(25,33,3,1,I);P(26,35,1,4,F);P(25,36,3,1,F);break;
 }
 case "nojiko":{ // 푸른 단발·머리띠·가슴과 팔의 문신·귤 바구니
   const sk="#c98c5f";person("#93b4da","#e6dfc4","#4b6a94",sk);
   poly([[9,22],[8,15],[11,10],[21,10],[24,15],[23,22],[20,22],[20,16],[12,16],[12,22]],I);poly([[10,21],[9,15],[12,11],[20,11],[23,15],[22,21],[21,21],[20,16],[12,16],[11,21]],"#93b4da");P(9,14,14,2,"#c9484a");P(10,14,12,1,"#e8736c");P(12,12,6,1,"#c5dbef");
   P(15,22,3,1,"#8f4c3e");P(12,25,8,3,sk);P(13,26,2,1,"#3c5f9a");P(17,26,2,1,"#3c5f9a");P(15,27,2,1,"#3c5f9a");
   P(7,25,3,9,sk);P(22,25,3,9,sk);P(23,27,1,1,"#3c5f9a");P(22,28,2,1,"#3c5f9a");P(23,29,1,3,"#3c5f9a");P(11,32,10,2,"#7d5640");P(15,32,2,2,G);
   R(2,33,9,6,"#a9783f");P(3,35,7,1,"#d2a35d");P(3,37,7,1,"#d2a35d");for(const x of [4,8]){E(x,32,1,1,"#ef9434");P(x,31,1,1,"#5d8f46");}E(6,31,1,1,"#f6ab4b");break;
 }
 case "makino":{ // 짙은 녹색 머리·노란 두건·앞치마·맥주잔
   const h="#2f4a3f",hi="#53776a";person(null,"#f0ead9","#6a4a5b");
   E(16,14,8,6,I);E(16,14,7,5,h);P(9,15,3,9,h);P(20,15,3,9,h);P(10,16,1,7,hi);R(11,16,10,9,S);P(11,16,10,1,h);P(11,17,3,1,h);P(18,17,3,1,h);
   P(9,11,14,3,"#e4b84d");P(10,10,12,1,"#f4d683");P(12,9,8,1,"#e4b84d");P(22,13,3,2,"#e4b84d");P(23,15,2,3,"#c7963a");
   eyes(12,19);P(12,21,1,1,"#e79f8a");P(19,21,1,1,"#e79f8a");P(14,22,4,1,"#b8574f");
   poly([[11,31],[21,31],[25,41],[7,41]],I);poly([[12,31],[20,31],[23,40],[9,40]],"#8c5571");P(12,31,8,8,"#f6f1e2");P(12,38,8,1,"#cfc4ad");P(13,25,6,2,S);P(15,27,2,2,"#e4b84d");P(10,31,12,1,"#cfc4ad");
   R(23,28,7,8,"#e2a73f");P(24,27,5,2,F);P(25,26,3,1,F);P(25,30,1,5,"#f7d583");P(29,30,1,4,"#caa06b");break;
 }
 case "rebecca":{ // 분홍 땋은 머리·황금 투구와 깃·검투사 갑옷과 흰 망토·무딘 검
   const h="#ea9fb8",hi="#f8cbd8";poly([[9,25],[23,25],[26,39],[5,39]],I);poly([[10,26],[22,26],[24,38],[7,38]],"#eee7dc");
   person(null,G,"#f0c9a5");P(9,14,3,11,h);P(20,14,3,11,h);P(9,16,1,8,hi);
   for(let y=24;y<38;y+=4){R(4,y,5,5,h);P(5,y+1,2,1,hi);}P(5,38,3,2,"#c9484a");
   P(12,16,3,2,h);P(17,16,3,2,h);poly([[9,16],[9,10],[12,7],[20,7],[23,10],[23,16]],I);poly([[10,15],[10,11],[13,8],[19,8],[22,11],[22,15]],"#e3b64c");P(12,9,5,1,"#f8df94");P(9,14,14,1,"#a9762f");P(15,10,2,5,"#a9762f");
   poly([[9,13],[4,4],[4,11],[7,15]],I);poly([[23,13],[28,4],[28,11],[25,15]],I);poly([[8,12],[5,7],[5,11],[7,13]],F);poly([[24,12],[27,7],[27,11],[25,13]],F);
   P(15,22,3,1,"#b8574f");R(10,25,12,7,"#e3b64c");P(12,26,3,2,"#f8df94");P(17,26,3,2,"#f8df94");P(15,26,2,5,"#a9762f");P(10,31,12,2,"#8c4a3c");for(let x=10;x<22;x+=3)R(x,32,3,6,"#c96a55");
   P(8,25,2,3,"#e3b64c");P(22,25,3,3,"#e3b64c");P(22,28,3,6,S);P(22,31,3,2,"#e3b64c");P(11,39,3,2,"#a9762f");P(18,39,3,2,"#a9762f");sword(26,35,28,14);break;
 }
 case "hiyori":{ // 옥빛 긴 머리·금 비녀·꽃무늬 기모노·샤미센
   const h="#74c4bd",hi="#b0e5dc",k="#efe3ec";
   poly([[9,11],[6,18],[5,38],[11,40],[21,40],[27,38],[26,18],[23,11]],I);poly([[10,12],[7,19],[6,37],[11,39],[21,39],[26,37],[25,19],[22,12]],h);L(8,20,7,35,hi);L(24,20,25,35,"#4f9f9b");
   person(null,k,k,"#f6d8c2");E(16,9,5,4,I);E(16,9,4,3,h);P(13,8,4,1,hi);P(9,12,14,4,h);P(10,16,3,2,h);P(19,16,3,2,h);P(9,16,2,10,h);P(21,16,2,10,h);P(12,12,6,1,hi);
   L(7,8,12,10,G);L(24,8,20,10,G);E(22,12,1,1,"#e4637f");P(24,12,1,4,G);P(15,22,2,1,"#c23f4e");
   poly([[10,30],[22,30],[24,41],[8,41]],I);poly([[11,30],[21,30],[23,40],[9,40]],k);L(13,25,16,30,"#c68bb0");L(19,25,16,30,"#c68bb0");P(14,25,4,2,"#f6d8c2");
   R(9,29,14,5,"#8f4d86");P(10,31,12,1,G);for(const [x,y] of [[11,36],[19,38],[13,39],[18,35]]){P(x,y,2,2,"#e889a4");P(x,y,1,1,"#fbe08d");}
   R(5,27,5,10,k);R(22,27,5,10,k);P(6,34,3,2,"#e889a4");P(23,34,3,2,"#e889a4");
   L(8,38,27,21,I,2);L(8,38,27,21,"#8a5a3d");P(26,19,3,3,"#6a4030");R(6,34,8,7,"#b0713f");P(8,36,4,3,"#f2e4c4");break;
 }
 case "inuarashi":{ // 개 밍크 공작: 늘어진 귀·깃 달린 모자·총사 망토·의족·레이피어
   const f="#e4cfa4",fd="#b08a5c";coat("#3f5686");
   R(7,25,18,12,"#4b6aa3");R(9,36,6,6,"#e9e2d0");L(20,36,20,40,I,3);L(20,36,20,40,"#8a5f3e",2);R(4,26,4,10,"#4b6aa3");R(24,26,4,10,"#4b6aa3");P(5,33,3,3,f);P(25,33,3,3,f);
   P(12,25,8,8,F);P(13,27,6,1,"#cfcab9");P(14,29,4,1,"#cfcab9");P(13,31,6,1,"#cfcab9");P(8,34,16,2,"#6b4a37");P(15,34,3,2,G);
   E(16,18,8,7,I);E(16,18,7,6,f);poly([[9,13],[4,16],[4,26],[8,26],[10,19]],I);poly([[23,13],[28,16],[28,26],[24,26],[22,19]],I);poly([[9,14],[5,17],[5,25],[7,25],[9,19]],fd);poly([[23,14],[27,17],[27,25],[25,25],[23,19]],fd);
   P(11,20,10,4,F);P(13,19,6,1,F);P(14,19,4,2,I);P(15,19,1,1,"#8a8890");P(15,21,2,1,I);P(12,22,3,1,I);P(17,22,3,1,I);P(15,23,2,1,"#d98078");
   P(11,16,2,blink?1:2,I);P(19,16,2,blink?1:2,I);P(10,14,4,1,fd);P(18,14,4,1,fd);
   poly([[5,12],[9,9],[11,4],[21,4],[23,9],[27,12]],I);poly([[8,11],[10,9],[12,5],[20,5],[22,9],[24,11]],"#394f7e");P(10,9,12,1,G);L(21,9,27,4,F,2);P(27,5,2,2,"#d9d4c4");
   L(27,35,29,13,I,2);L(27,35,29,13,"#e5eef0");P(25,33,5,1,G);break;
 }
 case "nekomamushi":{ // 고양이 밍크: 줄무늬 털·삿갓 끈·겉옷·뭉툭한 삼지창
   const f="#e6a552",fd="#a75a30";L(7,37,3,29,I,3);L(7,37,3,29,f,2);P(3,31,2,1,fd);
   E(16,31,11,8,I);E(16,31,10,7,f);R(8,36,6,6,f);R(18,36,6,6,f);P(9,40,4,1,F);P(19,40,4,1,F);E(16,32,5,5,"#f5e2b8");
   poly([[9,24],[5,27],[5,37],[10,38],[13,25]],I);poly([[23,24],[27,27],[27,37],[22,38],[19,25]],I);poly([[9,25],[6,28],[6,36],[9,37],[12,26]],"#8f3440");poly([[23,25],[26,28],[26,36],[23,37],[20,26]],"#8f3440");P(9,34,14,2,"#38406a");P(14,34,4,3,"#5a659b");
   poly([[7,17],[7,6],[14,11]],I);poly([[25,17],[25,6],[18,11]],I);poly([[8,15],[8,8],[12,11]],f);poly([[24,15],[24,8],[20,11]],f);P(9,11,2,2,"#e9a59a");P(22,11,2,2,"#e9a59a");
   E(16,17,9,7,I);E(16,17,8,6,f);for(const x of [13,16,19])P(x,11,1,3,fd);P(8,17,3,1,fd);P(21,17,3,1,fd);P(8,19,2,1,fd);P(22,19,2,1,fd);E(16,20,4,2,F);P(15,18,2,1,"#b34e4e");P(13,21,6,1,I);P(14,21,1,2,F);P(17,21,1,2,F);
   P(11,15,3,blink?1:3,"#f6e071");P(18,15,3,blink?1:3,"#f6e071");P(12,15,1,blink?1:3,I);P(19,15,1,blink?1:3,I);L(9,20,5,19,F);L(22,20,26,19,F);
   L(28,40,28,12,I,2);L(28,40,28,12,"#8b5b3a");P(24,12,7,3,I);P(25,12,5,1,M);for(const x of [25,27,29]){P(x-1,x===27?3:5,x===29?2:3,x===27?9:7,I);}for(const x of [25,27,29])P(x,x===27?4:6,1,x===27?8:6,"#e1e9ec");R(24,30,5,4,f);break;
 }
 case "iceburg":{ // 뒤로 넘긴 푸른 머리·수염 자국·줄무늬 정장·주머니 속 생쥐
   suit("#5b6ca0",null,"#46506e");P(9,13,14,3,"#5b6ca0");P(10,10,12,4,"#5b6ca0");P(12,9,9,1,"#5b6ca0");for(let x=11;x<21;x+=3)L(x,14,x+2,10,"#8c9dcb");P(10,16,1,5,"#5b6ca0");P(21,16,1,5,"#5b6ca0");
   P(12,18,3,1,"#3e4a74");P(17,18,3,1,"#3e4a74");P(11,22,10,2,"#c9a58f");P(14,22,4,1,"#5d6fa6");P(12,24,8,1,"#8d93ad");P(15,24,2,1,"#5b6ca0");
   for(const x of [8,11,20,23])P(x,26,1,8,"#727ea3");P(15,26,2,6,"#c6794c");P(10,25,3,5,"#5c6890");P(19,25,3,5,"#5c6890");
   R(18,30,5,4,"#38415c");P(19,28,3,3,"#efe9dd");P(18,27,2,2,"#efe9dd");P(21,27,2,2,"#efe9dd");P(19,29,1,1,I);P(21,29,1,1,I);
   R(2,29,7,9,"#e6dcc0");for(let y=31;y<36;y+=2)P(4,y,4,1,"#6e87b4");break;
 }
 case "keimi":{ // 녹색 단발 인어: 분홍 꼬리·별 무늬 윗옷·불가사리 파파구
   const h="#63b46b",hi="#9bd891",t="#ee8fa8";
   poly([[9,31],[23,31],[24,36],[27,36],[27,33],[25,29],[28,30],[30,28],[30,33],[29,39],[25,42],[14,42],[9,38]],I);poly([[11,32],[21,32],[22,37],[26,38],[28,34],[28,38],[24,41],[15,41],[11,37]],t);P(26,30,2,3,"#f9c3cd");P(28,30,1,3,"#f9c3cd");P(27,33,2,2,t);for(const [x,y] of [[13,34],[17,35],[14,37],[19,33],[18,39],[23,39]])P(x,y,2,1,"#f9c3cd");
   R(10,25,12,8,"#f0c14c");R(7,25,3,4,"#f0c14c");R(22,25,3,4,"#f0c14c");P(7,29,3,5,S);P(22,29,3,5,S);P(13,28,6,2,"#c4553f");P(12,32,8,1,S);
   R(10,15,12,10,S);poly([[9,24],[7,16],[10,9],[22,9],[25,16],[23,24],[20,24],[20,17],[12,17],[12,24]],I);poly([[10,23],[8,16],[11,10],[21,10],[24,16],[22,23],[21,23],[20,17],[12,17],[11,23]],h);P(12,17,3,1,h);P(17,17,3,1,h);P(12,11,6,1,hi);
   P(9,13,14,2,"#f3e6bf");P(20,12,3,4,"#ee7f9c");eyes(12,19);P(11,21,2,1,"#f19c8d");P(19,21,2,1,"#f19c8d");P(14,22,4,1,"#b84f50");P(15,23,2,1,"#e98582");
   poly([[4,24],[6,29],[10,29],[7,32],[9,37],[5,34],[1,37],[2,32],[1,29],[3,29]].map(([x,y])=>[Math.min(9,Math.max(1,x)),y]),"#e88b3f");P(3,30,1,1,I);P(6,30,1,1,I);P(4,32,2,1,"#a94b2c");break;
 }
 case "pell":{ // 매매 열매 모델 팰콘: 갈색 날개·흰 두건·눈가의 문양·호위 무사 옷
   wings("#855c3c","#c59a67");for(const [x,y] of [[4,24],[6,28],[8,25]]){P(x,y,2,2,"#e7d2a3");P(30-x,y,2,2,"#e7d2a3");}
   person(null,"#efe8d6","#efe8d6","#d2a077");poly([[8,25],[8,13],[11,8],[21,8],[24,13],[24,25],[20,25],[20,16],[12,16],[12,25]],I);poly([[9,24],[9,13],[12,9],[20,9],[23,13],[23,24],[21,24],[21,16],[11,16],[11,24]],"#f4efdf");for(const y of [18,21])for(const x of [9,21])P(x,y,2,1,"#7a5a98");
   P(10,14,12,2,"#7a5a98");P(15,12,2,4,G);P(15,13,2,1,"#4aa39a");
   P(12,21,1,3,"#7a5a98");P(19,21,1,3,"#7a5a98");P(15,22,3,1,"#8d5a43");
   P(10,25,12,2,"#7a5a98");L(11,27,19,33,"#7a5a98",2);P(10,33,12,2,G);P(14,35,4,5,"#7a5a98");P(15,35,2,4,"#a688c4");P(7,31,3,3,G);P(22,31,3,3,G);break;
 }
 case "conis":{ // 하늘섬 주민: 더듬이 같은 땋은 금발·작은 흰 날개·수(구름여우)
   const h="#eccd70",hi="#fbeab0";for(const s of [0,1]){const q=(x,w)=>s?32-x-w:x;P(q(3,6),24,6,3,F);P(q(2,6),21,6,3,F);P(q(3,3),19,3,2,F);P(q(4,5),27,5,2,"#cfd8e0");P(q(3,4),23,4,1,"#cfd8e0");}
   person(null,"#f0a9b4","#f0a9b4");P(9,12,14,5,h);P(11,10,10,2,h);P(12,11,6,1,hi);P(10,17,2,2,h);P(20,17,2,2,h);P(15,17,2,1,h);
   for(const s of [0,1]){const q=(x,w)=>s?32-x-w:x;P(q(11,2),7,2,4,h);P(q(8,4),6,4,2,h);P(q(7,2),7,2,3,hi);P(q(8,3),17,3,4,h);P(q(8,2),21,2,2,"#d06f7f");P(q(7,3),23,3,6,h);P(q(8,1),24,1,4,hi);}
   P(11,21,2,1,"#ee9c8c");P(19,21,2,1,"#ee9c8c");P(14,22,4,1,"#b7584f");
   poly([[11,30],[21,30],[24,40],[8,40]],I);poly([[12,30],[20,30],[22,39],[10,39]],"#f0a9b4");P(10,37,12,1,"#fbdcdc");P(13,25,6,2,S);P(10,30,12,2,F);P(15,30,2,4,"#d06f7f");P(7,30,3,4,S);P(22,30,3,4,S);
   P(22,33,9,9,I);P(23,30,7,4,I);P(23,29,2,2,I);P(28,29,2,2,I);P(24,30,1,2,F);P(28,30,1,2,F);P(24,31,5,3,F);P(23,34,7,7,F);P(25,32,1,1,I);P(27,32,1,1,I);P(26,33,1,1,"#d06f7f");P(24,36,2,2,"#cfd8e0");P(27,38,2,2,"#cfd8e0");P(23,40,7,1,"#cfd8e0");break;
 }
 case "senorpink":{ // 프릴 보닛·선글라스·공갈젖꼭지·턱받이·기저귀·털 난 근육질 팔다리와 딸랑이
   const sk="#dfa577",sd="#b0744f",w="#f7f3ea",wd="#cfcad0",pk="#f3a9bf",hair="#2c2a33";
   for(const x of [9,17]){R(x,34,6,8,sk);P(x+1,36,1,2,sd);P(x+4,37,1,2,sd);P(x,39,6,3,I);P(x+1,39,4,1,w);P(x+1,40,4,1,pk);}
   R(3,24,6,11,sk);R(23,24,6,11,sk);R(7,24,18,11,sk);P(8,25,1,8,sk);P(23,25,1,8,sk);
   for(const [x,y] of [[4,29],[6,31],[5,27],[26,28],[25,31],[27,30],[9,30],[22,30],[9,28],[22,28]])P(x,y,1,1,sd);
   poly([[8,31],[24,31],[24,34],[19,38],[13,38],[8,34]],I);poly([[9,32],[23,32],[23,34],[18,37],[14,37],[9,34]],w);P(9,32,14,1,wd);P(10,33,2,1,pk);P(20,33,2,1,pk);
   poly([[10,24],[22,24],[23,29],[20,32],[12,32],[9,29]],I);poly([[11,24],[21,24],[22,29],[19,31],[13,31],[10,29]],w);for(let x=11;x<21;x+=2)P(x,30,1,1,pk);P(15,27,1,1,pk);P(17,27,1,1,pk);P(15,28,3,1,pk);P(16,29,1,1,pk);
   poly([[9,23],[6,20],[5,14],[8,8],[12,5],[20,5],[24,8],[27,14],[26,20],[23,23]],I);
   poly([[9,22],[7,19],[6,14],[9,9],[12,6],[20,6],[23,9],[26,14],[25,19],[23,22]],w);
   P(12,7,7,1,"#ffffff");P(9,10,14,1,pk);P(8,11,16,1,pk);P(11,10,10,1,"#f8c6d4");
   for(let y=13;y<21;y+=2){P(7,y,1,1,pk);P(24,y,1,1,pk);}P(8,12,1,9,wd);P(23,12,1,9,wd);
   R(9,12,14,12,sk);P(10,13,12,1,"#eebd92");P(14,13,4,1,hair);P(16,14,2,1,hair);P(15,15,1,1,hair);
   P(11,16,3,1,hair);P(18,16,3,1,hair);R(10,17,6,4,"#33364a");R(17,17,5,4,"#33364a");P(9,18,14,1,I);P(11,18,2,1,"#a9b2d6");P(18,18,2,1,"#a9b2d6");P(12,19,1,1,"#6c7599");P(19,19,1,1,"#6c7599");
   P(10,21,3,2,"#c58d64");P(19,21,3,2,"#c58d64");P(13,21,6,3,I);P(14,21,4,2,pk);P(15,21,2,1,"#ffe0e8");P(15,23,2,1,G);
   P(11,24,3,2,pk);P(18,24,3,2,pk);P(14,24,4,1,"#d97b99");
   L(27,35,27,27,I,2);L(27,35,27,28,w);E(27,24,3,3,I);E(27,24,2,2,pk);P(26,23,2,1,"#ffe0e8");P(25,33,4,2,sk);break;
 }
 case "bonclay":{ // 분홍 백조 외투·어깨의 백조 두 마리·짙은 화장·갈라진 턱·하늘색 발레복과 줄무늬 타이츠
   const pk="#ef9db0",pd="#c96b84",w="#f8f5ee",bl="#8ecbe6",bd="#5b96bd",sk="#f0c6a0",hair="#26252e";
   poly([[8,24],[24,24],[28,40],[4,40]],I);poly([[9,25],[23,25],[27,39],[5,39]],pk);P(5,37,22,2,w);P(6,37,1,1,pd);P(25,37,1,1,pd);
   for(const s of [0,1]){const q=(x,ww)=>s?32-x-ww:x;
    P(q(2,5),7,5,5,I);P(q(1,2),9,2,3,I);P(q(3,4),11,4,12,I);P(q(3,8),21,8,5,I);
    P(q(3,3),8,3,3,w);P(q(4,2),11,2,11,w);P(q(4,6),22,6,3,w);P(q(1,2),10,2,1,"#f0a13c");P(q(4,1),9,1,1,I);P(q(5,1),12,1,9,"#d5d4dc");}
   for(const x of [11,17]){R(x,34,4,8,w);for(let y=35;y<39;y+=2)P(x+1,y,2,1,"#e2718c");P(x,39,4,3,I);P(x+1,39,2,2,"#f3a9bf");}
   R(10,24,12,8,bl);P(11,25,2,5,"#c0e6f3");P(12,25,8,1,"#f2cf5e");P(15,26,2,5,bd);P(15,27,2,1,"#f2cf5e");P(15,29,2,1,"#f2cf5e");
   poly([[10,30],[22,30],[26,35],[6,35]],I);poly([[10,31],[22,31],[25,34],[7,34]],w);for(let x=9;x<24;x+=3)P(x,33,1,1,bl);P(10,30,12,1,"#f2cf5e");
   R(6,25,4,9,pk);R(22,25,4,9,pk);P(6,31,4,1,w);P(22,31,4,1,w);P(7,32,2,2,sk);P(23,32,2,2,sk);
   R(10,12,12,12,sk);P(9,9,14,6,I);P(10,10,12,3,hair);P(10,13,3,2,hair);P(19,13,3,2,hair);P(12,10,5,1,"#5a5b70");P(10,15,1,3,hair);P(21,15,1,3,hair);
   P(13,8,6,3,I);P(14,8,4,2,"#f2cf5e");P(15,6,2,3,"#f2cf5e");P(15,8,2,1,"#d84d66");
   P(11,15,4,1,I);P(17,15,4,1,I);P(11,16,4,1,"#4f9ed0");P(17,16,4,1,"#4f9ed0");
   if(blink){P(11,18,4,1,I);P(17,18,4,1,I);}else{P(11,17,4,2,w);P(17,17,4,2,w);P(13,17,1,2,I);P(18,17,1,2,I);P(11,19,1,1,I);P(20,19,1,1,I);}
   P(11,20,2,1,"#ee8a94");P(19,20,2,1,"#ee8a94");P(15,19,2,1,"#c98d6c");P(13,21,6,1,"#c62f4c");P(14,22,4,1,"#e4596f");P(15,21,2,1,w);P(15,23,2,1,"#b97a5c");break;
 }
 // 다시 그린 12명. two()는 좌우 대칭, leg()는 신발까지 있는 다리 한 쪽.
 case "satori":{ // 공 같은 몸·둥근 안경·귀덮개 모자·작은 날개·놀람구름 두 개
   const w="#f6edd6",sd="#d9c6a2",dk="#b89d76",br="#9a5a3c",cl="#ffffff",cs="#c3d3e6";
   two(q=>{q(1,12,7,4,I);q(2,15,6,4,I);q(4,18,4,4,I);q(2,13,6,2,cl);q(3,16,5,2,cl);q(5,19,3,2,cl);q(2,14,2,1,cs);q(3,17,2,1,cs);q(5,20,2,1,cs);});
   two(q=>{q(8,38,7,5,I);q(9,39,5,3,br);q(9,39,4,1,"#c98259");});
   E(16,30,12,10,I);E(16,30,11,9,sd);E(15,29,10,8,w);P(9,23,4,1,cl);P(7,25,2,3,cl);
   L(11,24,9,37,sd);L(20,24,23,36,dk);P(16,24,1,8,dk);P(15,26,1,1,br);P(15,29,1,1,br);
   P(5,32,23,3,"#b8453f");P(6,32,20,1,"#e0766a");P(14,31,5,5,I);P(15,32,3,3,G);P(16,33,1,1,"#7d5426");
   E(16,14,9,8,I);E(16,14,8,7,S);P(9,18,14,1,"#d99d78");P(11,20,10,1,"#d99d78");
   poly([[8,13],[9,8],[13,5],[19,5],[23,8],[24,13]],br);P(11,7,6,1,"#c98259");P(10,8,3,2,"#c98259");P(8,11,16,2,w);P(8,12,16,1,sd);P(15,4,3,2,G);
   two(q=>{q(7,12,2,7,br);q(7,13,1,4,"#c98259");q(8,18,2,2,sd);});
   two(q=>{q(9,13,7,6,I);q(10,14,5,4,blink?"#9fb9cc":"#d3ebf2");if(!blink)q(12,15,2,2,I);});P(11,14,2,1,cl);P(17,14,2,1,cl);P(15,15,2,1,I);
   P(15,18,2,1,"#c98259");P(11,19,4,1,"#4a3530");P(17,19,4,1,"#4a3530");P(12,20,8,1,I);P(13,20,6,1,cl);P(14,21,4,1,"#a9574d");
   for(const [x,y] of [[5,27],[26,26]]){E(x,y,4,4,I);E(x,y,3,3,cs);E(x,y-1,2,2,cl);P(x-1,y+1,2,1,"#92abc8");}
   P(3,31,5,3,I);P(4,31,3,2,cl);P(24,30,5,3,I);P(25,30,3,2,cl);break;
 }
 case "shiki":{ // 젊은 금사자 — 갈기 머리·시가·불꽃 무늬 하오리·쌍검
   const g1="#f4c842",g2="#c98a22",g3="#ffe894",h="#6d2f4d",h2="#944668",hk="#2f3142";
   poly([[16,3],[9,5],[6,10],[5,18],[4,25],[8,24],[9,29],[22,29],[23,24],[27,25],[26,18],[25,10],[22,5]],I);
   poly([[16,4],[10,6],[7,11],[6,18],[6,23],[9,22],[10,28],[21,28],[22,22],[25,23],[25,18],[24,11],[21,6]],g2);
   poly([[16,4],[10,7],[8,12],[7,20],[10,23],[21,23],[24,20],[23,12],[21,7]],g1);
   L(9,10,7,19,g3);L(23,11,24,20,g2);
   leg(10,hk,"#4a4d66","#8a6a45");leg(17,hk,"#4a4d66","#8a6a45");
   R(9,24,14,12,h);P(13,24,6,7,S);P(14,26,1,3,D);P(15,24,2,6,"#f7d3ae");L(12,24,15,31,g3);L(19,24,16,31,g3);
   P(9,32,14,3,I);P(10,32,12,2,g2);P(10,32,12,1,g1);P(15,32,3,4,"#e4ddc9");
   two(q=>{q(5,24,5,11,I);q(6,25,3,8,h);q(6,25,1,7,h2);q(5,31,4,1,g1);q(6,30,1,1,g1);q(8,30,1,1,g1);q(6,33,3,2,S);});
   P(10,34,2,1,g1);P(20,34,2,1,g1);
   R(10,11,12,12,S);P(11,20,10,2,"#d59f7a");P(12,14,8,1,"#f7d3ae");
   poly([[9,13],[10,8],[15,6],[22,7],[23,14],[20,11],[18,13],[16,10],[13,13],[12,10]],g1);P(11,8,6,1,g3);P(9,12,2,8,g1);P(21,12,2,8,g2);
   P(11,15,4,1,g2);P(17,15,4,1,g2);P(11,14,2,1,g2);P(19,14,2,1,g2);eyes(12,16,6);P(15,18,2,1,D);
   P(12,20,8,2,I);P(13,20,6,1,"#fff8e6");P(17,21,7,2,I);P(18,21,4,1,"#8b5a37");P(22,21,1,1,"#ff7a3d");P(23,18,1,2,"#eef1f3");P(24,16,1,2,"#eef1f3");
   blade(5,34,2,11);blade(25,34,28,11);two(q=>q(6,33,3,2,S));break;
 }
 case "hody":{ // 백상아리 어인 — 등지느러미·톱니 이빨·검은 곱슬머리·근육
   const a="#a9bccb",b="#7e93a7",e="#d3e0e7",h="#2b2b3a",h2="#51516b",v="#3c3346",v2="#5e4f6c";
   
   poly([[8,8],[5,14],[4,22],[5,27],[10,29],[22,29],[26,26],[26,20],[25,13],[23,8]],I);poly([[9,9],[6,15],[5,22],[7,26],[11,28],[21,28],[24,25],[25,20],[24,14],[22,9]],h);
   poly([[22,24],[24,12],[30,4],[30,14],[29,26]],I);poly([[24,22],[25,13],[29,6],[29,14],[28,23]],b);L(28,8,26,15,e);L(28,14,27,20,a);
   two(q=>{q(7,14,1,3,h2);q(6,19,1,3,h2);q(8,23,1,3,h2);});
   leg(9,"#46506a","#65718f","#20222c",6);leg(17,"#46506a","#65718f","#20222c",6);
   poly([[6,24],[26,24],[24,36],[8,36]],I);poly([[7,25],[25,25],[23,35],[9,35]],a);
   P(11,26,4,3,e);P(17,26,4,3,e);P(11,29,4,1,b);P(17,29,4,1,b);P(15,26,2,8,b);P(12,31,3,1,b);P(17,31,3,1,b);P(12,30,3,1,e);P(17,30,3,1,e);
   two(q=>{q(8,24,3,11,v);q(8,24,1,10,v2);q(1,24,7,12,I);q(2,25,5,9,a);q(2,25,2,4,e);q(5,29,2,4,b);q(3,34,4,1,e);q(1,28,1,5,I);});
   P(3,28,3,3,"#a83643");P(4,29,1,1,F);P(9,34,14,3,I);P(10,34,12,2,"#c79a45");P(14,34,4,2,"#8a5e2c");
   R(9,10,14,14,a);P(10,20,12,3,e);P(11,12,6,1,e);P(21,14,1,6,b);
   poly([[8,14],[9,8],[15,6],[22,8],[24,15],[20,12],[17,14],[14,11],[11,14]],h);P(12,8,5,1,h2);P(9,13,2,5,h);P(21,13,2,5,h);
   P(11,15,4,1,I);P(17,15,4,1,I);P(12,16,3,1,I);P(17,16,3,1,I);
   if(blink){P(12,17,3,1,I);P(17,17,3,1,I);}else{P(12,17,3,2,"#fbf4d9");P(17,17,3,2,"#fbf4d9");P(13,17,1,2,"#d3202f");P(18,17,1,2,"#d3202f");}
   P(15,18,2,1,b);P(10,19,12,3,I);for(let x=11;x<21;x+=2){P(x,19,1,2,"#fffdf0");P(x+1,20,1,1,"#fffdf0");}P(10,22,12,2,a);P(12,23,8,1,b);P(11,24,10,1,b);
   P(9,17,1,1,b);P(9,19,1,1,b);break;
 }
 case "mars":{ // 키 큰 노인 — 곧은 긴 백발·가슴까지 오는 수염·검은 정장
   const w="#f4f1e8",s="#c5c6cb",k="#2b2d38",k2="#4b4f61",sk="#e2b592";
   poly([[10,4],[7,8],[6,26],[8,31],[24,31],[26,26],[25,8],[22,4]],I);poly([[11,5],[8,9],[7,25],[9,30],[23,30],[25,25],[24,9],[21,5]],s);
   leg(11,"#262832","#454959","#17181f",4);leg(17,"#262832","#454959","#17181f",4);
   poly([[10,22],[22,22],[23,38],[9,38]],I);poly([[11,23],[21,23],[22,37],[10,37]],k);P(16,30,1,7,I);P(11,30,1,6,k2);P(12,36,3,1,k2);P(18,36,3,1,k2);
   P(13,22,6,6,"#fbfaf4");P(12,22,1,8,k2);P(19,22,1,8,k2);P(17,31,1,1,G);P(17,34,1,1,G);P(19,28,2,1,w);
   two(q=>{q(6,23,5,14,I);q(7,24,3,11,k);q(7,24,1,10,k2);q(7,34,3,1,"#fbfaf4");q(7,35,3,2,sk);});
   two(q=>{q(8,8,3,20,w);q(8,9,1,18,"#ffffff");q(10,14,1,13,s);q(8,28,2,2,s);});
   R(10,8,12,12,sk);P(11,17,10,2,"#c6936f");P(12,10,8,1,"#f3cfb0");P(13,11,2,1,"#c6936f");P(17,11,2,1,"#c6936f");
   poly([[9,11],[10,5],[16,3],[22,5],[23,11],[20,8],[16,7],[12,8]],w);P(16,4,1,3,s);P(11,5,3,1,"#ffffff");
   P(11,12,4,1,s);P(17,12,4,1,s);P(11,13,1,1,s);P(20,13,1,1,s);eyes(12,13,6);P(11,15,2,1,"#c6936f");P(19,15,2,1,"#c6936f");P(15,14,2,3,"#d3a07b");
   P(12,17,8,1,w);P(11,18,3,2,w);P(18,18,3,2,w);P(14,18,4,1,"#8b5a4a");
   poly([[13,19],[19,19],[19,25],[17,31],[15,31],[13,25]],I);poly([[13,19],[18,19],[18,25],[16,30],[14,25]],w);P(17,20,1,6,s);P(15,22,1,5,s);break;
 }
 case "doflamingo":{ // 분홍 깃털 외투·흰 테 선글라스·크게 벌린 웃음·손끝의 실
   const p1="#f28db6",p2="#d95a92",p3="#ffc4da",p4="#a53a70",y="#f3cf4b",w="#fbf6ee";
   poly([[10,18],[22,18],[29,23],[30,37],[26,40],[6,40],[2,37],[3,23]],I);poly([[10,19],[22,19],[28,24],[29,36],[25,39],[7,39],[3,36],[4,24]],p2);
   two(q=>{for(const [x,yy] of [[6,20],[3,23],[7,24],[3,27],[6,28],[3,31],[7,32],[3,35],[6,36]]){q(x,yy,4,3,p1);q(x,yy,2,1,p3);q(x+1,yy+3,2,1,p4);}});
   two(q=>{q(8,17,5,3,I);q(9,17,4,2,p1);q(9,17,2,1,p3);});
   for(const x of [12,17]){R(x,31,4,8,"#e98f4e");P(x+1,32,1,5,"#ffc07c");P(x,34,4,1,"#7f3f62");P(x+1,37,2,2,S);P(x-(x<16?2:0),39,6,3,I);P(x-(x<16?1:0),39,4,2,"#4a3040");}
   R(11,21,10,12,w);P(14,21,4,9,S);P(15,22,1,6,"#f7d3ae");P(14,25,4,1,"#cf9670");P(15,28,2,1,"#cf9670");P(13,22,1,9,"#d6cfc6");P(18,22,1,9,"#d6cfc6");P(11,31,10,2,"#7f3f62");P(15,31,2,1,G);
   R(10,8,12,13,S);P(11,18,10,2,"#d59f7a");P(12,10,8,1,"#f7d3ae");
   poly([[9,11],[9,6],[11,7],[12,3],[14,5],[16,3],[18,5],[20,3],[21,7],[23,6],[23,11]],I);poly([[10,10],[10,8],[12,8],[12,5],[14,7],[16,5],[18,7],[20,5],[20,8],[22,8],[22,10]],y);P(12,8,4,1,"#fff0a0");P(10,10,1,3,y);P(21,10,1,3,"#c99a2d");
   P(8,12,3,1,w);P(21,12,3,1,w);R(9,11,7,5,w);R(16,11,7,5,w);poly([[10,12],[15,13],[14,15],[11,15]],"#7b2a6b");poly([[22,12],[17,13],[18,15],[21,15]],"#7b2a6b");P(11,13,2,1,"#d77cc0");P(19,13,2,1,"#d77cc0");
   if(blink){P(12,13,1,1,"#ffffff");P(20,13,1,1,"#ffffff");}
   P(11,17,10,3,I);P(12,17,8,2,w);P(14,17,1,2,"#cfc7bf");P(17,17,1,2,"#cfc7bf");P(13,19,6,1,"#a6344b");P(22,16,1,2,G);
   two(q=>{q(5,28,5,3,I);q(5,28,4,2,S);q(4,26,1,3,S);q(6,26,1,2,S);q(8,26,1,2,S);});
   L(4,25,2,13,"#ffffff");L(6,25,6,14,"#e8f2ff");L(27,25,29,13,"#ffffff");L(25,25,25,14,"#e8f2ff");break;
 }
 case "luffy_boundman":{ // 부푼 상체·무장색 불꽃 무늬 팔·눈가 무늬·증기 띠·짧은 다리
   const r="#d9825f",r2="#f2ab82",r3="#a94f40",k="#33202e",k2="#6f3a50",k3="#b0637a",w="#ffffff",cs="#c5d2e6";
   two(q=>{q(9,35,6,4,I);q(10,35,4,3,"#3f6fae");q(10,35,3,1,"#6b9ad4");q(9,38,6,5,I);q(10,38,4,2,r);q(9,40,5,2,k2);q(10,40,3,1,k3);});
   E(16,26,11,10,I);E(16,26,10,9,r);P(9,20,5,4,r2);P(18,20,5,4,r2);P(10,24,5,1,r3);P(17,24,5,1,r3);P(15,20,2,13,r3);
   for(const yy of [27,30]){P(11,yy,4,2,r2);P(17,yy,4,2,r2);P(11,yy+2,4,1,r3);P(17,yy+2,4,1,r3);}
   L(12,21,19,28,"#8b3036",1);L(19,21,12,28,"#8b3036",1);
   P(8,33,16,3,I);P(9,33,14,2,"#f0c04c");P(9,33,14,1,"#ffe28c");P(19,34,3,4,"#f0c04c");
   for(const x of [6,25]){const o=x<16?-1:1;E(x,28,5,10,I);E(x,28,4,9,k);E(x,24,4,5,k2);E(x-o,22,3,2,k3);P(x-1,20,2,1,"#d596a2");
    for(const [f,t] of [[-3,30],[-1,32],[1,30],[3,31]])P(x+f,27,1,t-27,k2);P(x-3,33,7,1,k2);for(const f of [-2,0,2])P(x+f,34,1,3,I);P(x-3,34,1,2,k3);}
   R(10,9,12,12,S);P(11,18,10,2,"#d59f7a");P(12,12,8,1,"#f7d3ae");
   poly([[8,13],[8,8],[10,7],[11,3],[14,5],[17,2],[19,5],[22,3],[23,8],[24,13],[21,11],[19,13],[17,10],[14,13],[12,10],[10,13]],"#22222d");P(12,6,3,1,"#565b78");P(18,5,2,1,"#565b78");
   two(q=>{q(11,13,4,1,I);q(11,17,1,2,k2);q(10,15,1,3,k2);q(12,18,1,1,k2);});if(blink){P(12,16,2,1,I);P(18,16,2,1,I);}else{P(12,14,3,3,w);P(17,14,3,3,w);P(13,15,1,2,I);P(18,15,1,2,I);}
   P(13,18,6,2,I);P(14,18,4,1,w);P(12,17,1,1,"#a34845");
   for(const [x,yy,z] of [[4,17,3],[8,20,2],[24,20,2],[27,17,3]]){E(x,yy,z,2,cs);E(x,yy-1,z-1,1,w);}P(10,21,12,2,cs);P(10,21,12,1,w);
   P(2,11,2,2,w);P(4,9,1,1,cs);P(28,11,2,2,w);P(27,9,1,1,cs);break;
 }
 case "nusjuro_bakotsu":{ // 뼈만 남은 말 — 푸른 냉기 갈기와 꼬리·갈비뼈·등에 멘 초대 귀철
   const w="#f5f0df",s="#c9c0a8",d="#8f866f",i1="#4fa3cf",i2="#9bdcf2",i3="#e8fbff",k="#2b2736";
   poly([[8,24],[4,20],[1,24],[3,29],[1,35],[5,33],[6,39],[9,31]],i1);poly([[8,25],[4,22],[4,28],[3,32],[6,31],[7,35],[9,30]],i2);P(5,25,1,4,i3);
   for(const [x,f] of [[10,0],[25,1]]){P(x-1,31,4,5,I);P(x,31,2,4,s);P(x-1+f,35,3,6,I);P(x+f,35,1,4,s);}
   E(16,28,10,6,I);E(16,28,9,5,k);P(8,23,16,2,s);for(let x=9;x<24;x+=3)P(x,22,2,1,w);
   for(let x=10;x<=22;x+=3){P(x,24,2,2,w);P(x-1,26,2,4,w);P(x,30,2,2,s);P(x+1,26,1,4,"#4d6582");}P(11,32,11,1,s);
   for(const [x,f] of [[7,-1],[20,1]]){P(x-1,28,6,5,I);P(x,28,4,4,w);P(x,31,4,1,s);P(x+f,32,4,8,I);P(x+f+1,32,2,3,w);P(x+f,35,4,2,s);P(x+f+1,37,2,3,w);P(x+f-1,39,6,4,I);P(x+f,40,4,2,d);P(x+f,40,2,1,s);P(x+f-1,38,2,1,i2);}
   poly([[17,26],[17,15],[21,11],[26,18],[26,25]],I);poly([[19,24],[19,16],[21,13],[24,18],[24,24]],k);for(let y=14;y<25;y+=3){P(21,y,3,2,w);P(21,y+2,3,1,d);}
   poly([[20,6],[15,3],[16,8],[11,8],[14,12],[9,15],[14,17],[10,21],[15,22],[14,26],[20,23],[22,12]],i1);poly([[20,8],[17,6],[17,10],[14,10],[17,14],[13,16],[17,18],[14,20],[19,22],[20,15]],i2);P(18,10,1,4,i3);P(17,16,1,3,i3);
   P(20,4,2,5,I);P(23,4,2,5,I);P(20,5,1,4,w);P(23,5,1,4,s);
   poly([[19,9],[22,7],[26,8],[30,16],[30,21],[25,21],[19,16]],I);poly([[20,10],[22,8],[25,9],[29,16],[29,18],[25,18],[20,15]],w);P(20,14,5,1,s);P(24,16,4,1,s);
   P(22,11,3,3,I);P(23,blink?12:11,1,blink?1:2,"#59d4ff");P(28,16,1,1,I);P(24,18,6,1,I);for(let x=24;x<30;x+=2)P(x,18,1,1,w);P(23,19,6,1,s);
   P(26,19,5,3,I);P(26,20,4,1,"#7b4a63");P(26,22,5,2,I);P(26,22,4,1,G);P(27,24,4,19,I);P(28,24,2,17,"#dff4fb");P(28,24,1,18,"#ffffff");P(29,28,1,2,i1);P(29,34,1,2,i1);P(2,17,1,2,i2);break;
 }
 case "harald":{ // 거인왕 — 큰 뿔투구·땋은 금빛 수염·털 망토·관자놀이 두 줄 문신
   const h="#e3b758",h2="#a87430",h3="#ffe29a",m="#b9c6cf",m2="#75838f",c1="#9b2f36",c2="#65202b",f1="#efe4cb",f2="#b9a683";
   poly([[5,20],[27,20],[30,40],[2,40]],I);poly([[6,21],[26,21],[29,39],[3,39]],c2);P(4,30,1,8,c1);P(27,30,1,8,c1);
   leg(8,"#5b4436","#7f6249","#3b2a24",7);leg(17,"#5b4436","#7f6249","#3b2a24",7);two(q=>{q(8,36,7,2,f1);q(8,37,7,1,f2);});
   R(7,21,18,15,"#56646f");P(8,22,2,12,m2);P(9,28,14,1,m);P(9,31,14,1,m2);P(8,33,16,3,I);P(8,33,16,2,"#7a4b2d");P(13,32,6,4,I);P(14,33,4,2,G);P(15,33,1,1,h3);
   two(q=>{q(3,24,6,12,I);q(4,25,4,9,S);q(4,25,1,7,"#f7d3ae");q(4,30,4,3,G);q(4,30,4,1,h3);q(4,34,3,1,S);});
   two(q=>{q(3,20,8,6,I);q(4,20,7,4,f1);q(4,23,2,2,f2);q(7,23,2,2,f2);q(9,22,1,2,f2);q(4,20,3,1,"#ffffff");});
   two(q=>{q(8,13,3,11,I);q(8,13,2,10,h);q(9,16,1,7,h2);});
   R(9,10,14,11,S);P(11,12,10,1,"#f7d3ae");
   two(q=>{q(4,8,6,4,I);q(2,3,4,8,I);q(3,2,2,2,I);q(5,9,5,2,f1);q(3,5,2,5,f1);q(4,9,2,1,f2);q(3,3,1,2,"#ffffff");q(7,10,2,1,f2);});
   poly([[8,12],[9,6],[13,3],[19,3],[23,6],[24,12]],I);poly([[9,11],[10,7],[13,4],[18,4],[22,7],[23,11]],m2);poly([[10,10],[11,7],[14,5],[16,5],[15,10]],m);P(15,4,2,7,G);P(15,4,1,6,h3);P(9,10,14,2,G);P(9,10,14,1,h3);P(15,10,2,2,c1);
   P(11,13,2,1,h2);P(12,14,3,1,h2);P(19,13,2,1,h2);P(17,14,3,1,h2);eyes(12,15,6);P(21,13,1,4,"#476b9c");P(22,14,1,3,"#476b9c");P(15,15,2,3,"#d59f7a");
   poly([[9,17],[13,17],[16,18],[19,17],[23,17],[22,25],[19,28],[13,28],[10,25]],I);poly([[10,18],[13,18],[16,19],[19,18],[21,18],[21,24],[18,27],[13,27],[10,23]],h);
   P(14,19,4,1,"#7a3f39");P(11,20,1,4,h3);P(14,21,1,5,h3);P(17,21,1,6,h2);P(20,20,1,4,h2);R(14,26,4,3,G);P(14,29,4,3,I);P(15,29,2,2,h);
   P(26,8,4,25,I);P(27,8,2,24,m);P(27,8,1,24,"#f2f8fa");P(27,6,2,2,I);P(27,7,1,1,m);P(24,32,7,3,I);P(25,32,5,2,G);P(26,35,4,7,I);P(27,35,2,4,"#745044");P(27,40,2,1,G);P(25,35,2,2,S);break;
 }
 case "ochoku":{ // 해적섬의 지배자 — 금관·늘어진 콧수염·용 무늬 장포·언월 대도
   const g1="#23685f",g2="#3f9484",g3="#14443f",y="#e4b64f",y2="#fff0a8",h="#25242f",h2="#4c4a63";
   P(8,14,3,17,I);P(21,14,3,17,I);P(9,14,1,16,h2);P(22,14,1,16,h);
   poly([[10,23],[22,23],[25,40],[7,40]],I);poly([[11,24],[21,24],[24,39],[8,39]],g1);P(9,33,1,6,g2);P(22,33,1,6,g3);P(16,34,1,6,I);P(8,38,16,1,y);
   P(10,40,5,3,I);P(17,40,5,3,I);P(11,40,3,1,"#77413d");P(18,40,3,1,"#77413d");
   L(12,24,17,30,y);L(20,24,17,28,y);P(14,24,4,2,"#f0e7d2");
   P(11,27,2,1,y);P(12,28,3,1,y);P(14,29,1,2,y);P(12,31,3,1,y);P(11,30,1,2,y2);P(19,30,2,1,y);P(18,31,1,1,y);
   P(9,32,14,3,I);P(10,32,12,2,"#a63a3c");P(10,32,12,1,"#d86a57");P(14,32,4,3,y);P(15,33,2,1,g3);P(12,35,2,4,"#a63a3c");
   two(q=>{q(4,24,7,11,I);q(5,25,5,8,g1);q(5,25,2,6,g2);q(4,31,6,3,y);q(4,33,6,1,"#a9782e");q(6,34,3,2,S);});
   R(10,12,12,12,S);P(11,21,10,2,"#d59f7a");P(12,15,8,1,"#f7d3ae");
   P(9,10,14,5,I);P(10,10,12,4,h);P(10,13,2,5,h);P(20,13,2,5,h);P(12,10,6,1,h2);P(15,14,2,1,h);
   P(12,5,8,6,I);P(13,6,6,4,y);P(13,6,3,1,y2);P(14,3,4,3,I);P(15,4,2,2,h);P(15,7,2,2,"#c23c3f");P(9,8,3,1,y);P(20,8,3,1,y);
   P(11,16,4,1,h);P(17,16,4,1,h);P(11,15,1,1,h);P(20,15,1,1,h);eyes(12,17,6);P(15,19,2,1,"#cf9670");
   P(13,20,6,1,h);P(12,21,1,6,h);P(19,21,1,6,h);P(11,26,1,2,h);P(20,26,1,2,h);P(14,21,4,1,"#8f4b40");P(15,23,2,4,h);
   P(26,16,2,26,I);P(27,16,1,25,"#a2643b");poly([[25,17],[24,10],[27,3],[29,3],[30,10],[29,17]],I);poly([[26,16],[26,10],[28,5],[30,6],[29,12],[28,16]],M);L(29,5,29,11,"#ffffff");P(25,17,5,2,y);P(28,19,2,4,"#c23c3f");P(25,34,3,2,S);break;
 }
 case "john":{ // 술에 취한 보물광 — 해골 이각모·덥수룩한 수염·배·술병·칼 두 자루
   const n="#2f456e",n2="#4f6da0",n3="#1f2d4a",y="#e2b34a",h="#8a5a35",h2="#5f3a26",h3="#b98250";
   L(4,30,2,40,I,3);L(5,31,3,40,"#c3d0d8");L(7,29,5,40,I,2);P(4,29,4,2,y);
   poly([[8,23],[24,23],[28,41],[4,41]],I);poly([[9,24],[23,24],[27,40],[5,40]],n);P(6,36,1,4,n2);P(25,36,1,4,n3);P(5,39,22,1,y);
   leg(9,"#8b3a3a","#b75a50","#2c2530",6);leg(17,"#8b3a3a","#b75a50","#2c2530",6);
   E(16,29,8,7,I);E(16,29,7,6,"#efe5cc");P(11,26,3,1,"#ffffff");for(let y0=25;y0<34;y0+=3)P(10,y0,12,1,"#c06055");P(16,24,1,10,"#b3a283");
   P(9,33,14,3,I);P(9,33,14,2,"#6d432c");P(14,32,5,4,I);P(15,33,3,2,y);
   two(q=>{q(4,24,6,11,I);q(5,25,4,8,n);q(5,25,1,7,n2);q(8,24,2,12,n);q(9,25,1,10,y);q(4,23,6,3,I);q(4,23,6,2,y);q(4,25,1,1,y);q(6,25,1,1,y);q(4,32,5,2,"#efe5cc");q(5,34,3,2,S);});P(24,31,4,2,"#ffdc67");
   R(9,12,14,11,S);P(11,14,10,1,"#f7d3ae");
   poly([[9,17],[14,18],[18,18],[23,17],[24,23],[20,28],[16,30],[12,28],[8,23]],I);poly([[10,18],[13,19],[19,19],[22,18],[22,23],[19,27],[16,28],[12,27],[9,22]],h);
   P(11,21,1,3,h3);P(14,23,1,4,h3);P(18,23,1,3,h2);P(20,21,1,4,h2);P(13,20,6,1,I);P(14,20,2,1,"#fff8e6");P(17,20,1,1,y);P(8,13,2,8,h);P(22,13,2,8,h2);
   P(11,14,4,1,h2);P(17,14,4,1,h2);eyes(12,15,6);P(12,15,2,1,"#d59f7a");P(18,15,2,1,"#d59f7a");P(12,16,2,1,I);P(18,16,2,1,I);P(10,17,3,1,"#e58b76");P(19,17,3,1,"#e58b76");P(15,16,3,3,"#d8705e");P(15,16,1,1,"#ffb09a");
   poly([[4,13],[3,9],[8,6],[12,3],[20,3],[24,6],[29,9],[28,13]],I);poly([[5,12],[5,9],[9,7],[13,4],[19,4],[23,7],[27,9],[27,12]],"#34303e");P(5,11,22,1,y);P(6,9,2,1,"#625b72");P(12,5,4,1,"#625b72");
   P(14,6,4,3,F);P(15,9,2,1,F);P(14,7,1,1,I);P(17,7,1,1,I);P(12,9,2,1,F);P(18,9,2,1,F);
   P(25,25,5,10,I);P(26,26,3,8,"#3f7d4e");P(26,26,1,7,"#82c07f");P(26,20,3,6,I);P(27,21,1,5,"#3f7d4e");P(27,20,1,1,"#c08a55");P(26,29,3,3,"#f1e2b0");P(27,30,1,1,"#a13d3d");P(25,33,4,2,S);break;
 }
 case "silveraxe":{ // 짧게 넘긴 머리의 과묵한 자객 — 한쪽 어깨를 드러낸 옷·복대·외날 은도끼
   const h="#2a2c38",h2="#5a6078",k="#39465c",k2="#5b6d8a",k3="#232c3c",w="#f3eee0",s="#c9c2b0",m="#d7e2e8",m2="#91a3b0";
   leg(9,k3,"#46546c","#a98656",6);leg(17,k3,"#46546c","#a98656",6);
   R(9,23,14,13,S);P(10,24,5,3,"#f7d3ae");P(10,27,5,1,"#cf9670");P(17,27,4,1,"#cf9670");P(15,24,1,5,"#cf9670");L(12,24,16,28,"#a45a4b");
   P(9,29,14,6,I);P(10,29,12,5,w);P(10,31,12,1,s);P(10,33,12,1,s);
   poly([[17,23],[24,23],[24,36],[17,36],[20,30]],I);poly([[19,24],[23,24],[23,35],[19,35],[21,30]],k);P(22,25,1,9,k2);P(8,34,16,3,I);P(9,34,14,2,"#8c3340");P(9,34,14,1,"#bd5a5c");P(12,35,2,5,"#8c3340");
   P(4,23,6,12,I);P(5,24,4,9,S);P(5,24,1,7,"#f7d3ae");P(5,25,4,1,"#3d6c91");P(6,26,3,2,"#3d6c91");P(5,28,2,1,"#3d6c91");P(6,29,2,1,"#b2444c");P(6,33,3,2,S);
   P(22,23,6,12,I);P(23,24,4,9,k);P(26,25,1,7,k2);P(23,31,4,1,w);P(23,33,3,2,S);
   R(10,11,12,12,S);P(11,20,10,2,"#d59f7a");P(12,14,8,1,"#f7d3ae");
   poly([[9,14],[9,9],[12,6],[19,5],[23,8],[23,14],[20,12],[13,11]],I);poly([[10,12],[10,9],[13,7],[19,6],[22,9],[22,12],[13,10]],h);P(12,8,6,1,h2);P(14,9,6,1,h2);P(10,12,1,6,h);P(21,12,1,6,h);P(11,16,1,3,h);P(20,16,1,3,h);
   P(12,15,3,1,h);P(17,15,3,1,h);eyes(12,16,6);P(15,18,2,1,"#cf9670");P(14,20,4,1,"#7a3f39");P(19,18,1,3,"#b35f50");P(18,19,1,1,"#b35f50");
   L(3,40,8,6,I,3);L(4,41,9,6,"#7b5137",1);L(4,41,8,13,"#a8754c",1);
   poly([[8,13],[7,4],[4,2],[2,6],[1,11],[2,17],[5,20],[7,17]],I);poly([[7,13],[6,5],[4,4],[3,7],[2,11],[3,16],[5,18],[6,16]],m2);poly([[5,15],[5,6],[4,5],[3,8],[2,11],[3,15]],m);P(3,7,1,8,"#ffffff");P(9,3,2,5,m2);P(9,3,1,4,m);P(5,33,3,2,S);break;
 }
 case "eris":{ // 이마를 덮은 연한 긴 머리·프릴 상의·검은 반바지와 장화
   const h="#f0dfc0",h2="#c7a987",h3="#fff8e4",w="#fbf4f0",w2="#d9c7d3",k="#33303f",k2="#59546b",v="#8a6a9c";
   poly([[11,6],[7,9],[6,18],[5,31],[9,35],[23,35],[27,31],[26,18],[25,9],[21,6]],I);poly([[11,7],[8,10],[7,18],[6,30],[9,34],[22,34],[25,30],[25,18],[24,10],[20,7]],h2);
   two(q=>{q(7,17,2,14,h);q(9,28,1,5,h);});P(7,18,1,10,h3);
   two(q=>{q(11,34,4,9,I);q(12,34,2,4,S);q(11,37,4,5,k2);q(12,38,2,3,k);q(11,37,4,1,"#8f86a3");});
   R(11,23,10,9,w);P(12,24,1,7,"#ffffff");P(19,24,1,7,w2);two(q=>{q(12,25,2,1,w2);q(13,27,2,1,w2);q(12,29,2,1,w2);});P(16,25,1,6,w2);
   P(10,31,12,5,I);P(11,32,10,3,k);P(11,32,3,1,k2);P(15,34,2,2,I);P(10,30,12,1,w);for(let x=10;x<22;x+=2)P(x,31,1,1,w2);P(11,32,10,1,"#a87a4d");P(15,32,2,1,G);
   two(q=>{q(7,24,4,5,I);q(8,24,3,4,w);q(7,27,4,1,w2);q(8,28,3,6,I);q(8,29,2,4,S);q(8,29,1,3,"#f7d3ae");q(9,23,3,1,w);});
   P(12,22,8,3,I);P(12,23,8,1,w);for(let x=12;x<20;x+=2)P(x,24,1,1,w);P(14,22,4,1,"#cf9670");P(15,24,2,2,v);P(14,24,1,1,v);P(17,24,1,1,v);P(15,24,1,1,"#c6a4d4");
   R(10,11,12,12,S);P(11,21,10,1,"#d59f7a");
   poly([[8,16],[8,10],[12,7],[20,7],[24,10],[24,16],[22,15],[21,17],[19,13],[17,16],[15,13],[12,17],[10,15]],h);P(11,9,6,1,h3);P(10,10,3,1,h3);P(15,8,1,5,h2);P(19,11,1,3,h2);P(8,14,3,9,h);P(21,14,3,9,h);P(8,15,1,6,h3);P(10,18,1,4,h2);P(21,18,1,4,h2);
   if(blink){P(12,18,3,1,I);P(17,18,3,1,I);}else{P(11,16,4,1,I);P(17,16,4,1,I);P(12,17,2,2,v);P(18,17,2,2,v);P(12,17,1,1,"#ffffff");P(18,17,1,1,"#ffffff");P(11,17,1,1,I);P(20,17,1,1,I);}
   P(11,20,2,1,"#eda08f");P(19,20,2,1,"#eda08f");P(15,20,2,1,"#b4524f");break;
 }
 }
 const img=g.getImageData(0,0,32,44),d=img.data,solid=(x,y)=>x>=0&&x<32&&y>=0&&y<44&&d[(y*32+x)*4+3]>200,mark=[];let headTop=43;
 for(let y=0;y<44;y++)for(let x=0;x<32;x++){if(solid(x,y))headTop=Math.min(headTop,y);else if(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1))mark.push((y*32+x)*4);}
 for(const i of mark){d[i]=18;d[i+1]=20;d[i+2]=28;d[i+3]=110;}g.putImageData(img,0,0);return {c,headTop,hw:10,tw:20,aw:3};
}
function renderCipherSprite(id,blink,breath,doc) {
  const c=doc.createElement("canvas");c.width=32;c.height=44;const g=c.getContext("2d");
  const p=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const white=id==="cp_masked",defect=id==="cp_defector",instructor=id==="cp_instructor",fruit=id==="cp_fruit_target",obstruction=id==="cp_obstruction",raider=id==="cp_raider",armed=id==="cp_armed";
  const suit=white?"#e9e8dc":defect?"#575154":fruit?"#77527a":obstruction?"#57654e":raider?"#87504c":armed?"#45586b":"#262b36",edge="#161b27",highlight=white?"#b0bac0":"#555c6a",skin="#d9a27c";
  const h=17-(breath?1:0),b=h+10;
  p(10,35,5,7,edge);p(17,35,5,7,edge);p(11,35,3,5,suit);p(18,35,3,5,suit);p(9,40,6,2,edge);p(17,40,6,2,edge);
  p(8,b,16,10,edge);p(9,b+1,14,8,suit);p(6,b+1,3,9,suit);p(23,b+1,3,9,suit);p(6,b+8,3,2,skin);p(23,b+8,3,2,skin);
  p(10,b+1,2,6,highlight);p(20,b+1,2,6,highlight);p(13,b,6,5,white?"#404a56":"#e5ddcc");p(15,b+2,2,6,white?"#a04448":defect?"#786654":"#222633");
  p(9,h-1,14,10,edge);p(10,h,12,8,white?"#f0e7d3":skin);p(10,h,12,2,white?"#c3c5c0":"#30333b");p(12,h+3,2,blink?1:2,edge);p(18,h+3,2,blink?1:2,edge);
  if(white){p(12,h+6,8,1,"#b6a18d");p(15,h+4,2,3,"#b9b1a5");p(10,h+2,1,5,"#d1b7a4");p(21,h+2,1,5,"#d1b7a4");p(11,h-5,10,4,"#e9e8dc");p(8,h-2,16,2,"#b5bcc1");}
  else if(instructor){p(11,h-3,10,3,"#8c9294");p(10,h+5,2,3,"#7b8386");p(20,h+5,2,3,"#7b8386");p(13,h+7,6,2,"#7b8386");}
  else if(defect){p(10,h-3,12,4,"#5a4035");p(17,h+1,1,5,"#a46b61");p(9,b+6,6,2,"#a6957e");}
  else if(fruit){p(10,h-3,12,3,"#9b835b");p(9,h-1,3,5,"#9b835b");p(22,b+5,5,4,"#8d6eab");}
  else if(raider){p(9,h-3,14,3,"#953f48");p(22,h-2,3,3,"#953f48");p(11,b+7,10,1,"#d2ad6b");}
  else if(obstruction||armed){p(9,h-3,14,3,highlight);p(11,h+2,10,1,edge);p(11,b+6,10,2,"#9a8d73");}
  else {p(10,h-5,12,4,edge);p(7,h-2,18,2,edge);p(10,h-2,12,1,"#616877");}
  return {c,headTop:h-5,hw:14,tw:16,aw:3};
}
const FUTURE_ART={"future_vale":["#994f44","#d2b479","scarf","검"],"future_red":["#923e48","#c64e38","cape","검"],"future_beast":["#665d73","#514451","horn","곤봉"],"future_toto":["#aa75a0","#eed1c1","crown","지팡이"],"future_abyss":["#343c57","#292733","coat","갈고리"],"future_blade":["#e5dcca","#b8c0cc","long","대검"],"future_steel":["#717b80","#463d32","armor","검"],"future_wander":["#507a70","#2e4548","hat","쌍검"],"future_storm":["#506a98","#d6bb74","scarf","검"],"future_marshal":["#e5e7db","#a7a5a1","uniform","주먹"],"future_amber":["#e3c975","#634d38","uniform","지팡이"],"future_tide":["#4d90ad","#254e72","uniform","창"],"future_wind":["#b9d0cc","#b3b1aa","uniform","검"],"future_retired":["#79664d","#e1d8c8","beard","검"],"future_raider":["#765445","#4c3b30","mask","도끼"],"future_remnant":["#77586b","#c5b49d","mask","검"],"future_hunter":["#659186","#61384a","hat","쌍검"],"future_guard":["#667f9d","#78543e","uniform","창"]};
function renderFuture(id,blink=false,breath=false){
 const [coat,hair,style,weapon]=FUTURE_ART[id], c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 const dy=breath?1:0, P=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y-dy,w,h);};
 const R=(x,y,w,h,col)=>{P(x,y,w,h,INK);P(x+1,y+1,w-2,h-2,col);};
 const L=(x,y,x2,y2,col,w=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){P(x,y,w,w,col);if(x===x2&&y===y2)break;let v=2*e;if(v>=dy){e+=dy;x+=sx;}if(v<=dx){e+=dx;y+=sy;}}};
 const big=style==="horn",h=big?12:17,t=big?20:12,x=16-t/2,skin=style==="horn"?"#b58c77":id==="future_tide"?"#79b4bc":SK;
 if(["cape","coat","long","uniform"].includes(style)){R(7,24,18,13,style==="uniform"?WHITE:coat);P(8,31,2,6,coat);P(22,31,2,6,coat);}
 R(11,35,5,7,"#303842");R(17,35,5,7,"#303842");R(x,h+9,t,35-(h+9),coat);
 R(x-3,h+10,3,8,skin);R(x+t,h+10,3,8,skin);
 R(10,h,12,9,skin);P(10,h-2,12,3,hair);P(12,h-3,8,1,hair);P(10,h+2,2,3,hair);P(20,h+2,2,3,hair);
 P(12,h+4,2,blink?1:2,INK);P(18,h+4,2,blink?1:2,INK);P(15,h+7,2,1,SH);
 P(13,33,6,2,GOLD);P(15,27,2,6,style==="uniform"?"#63849b":GOLD);
 switch(style){
 case "scarf":P(10,h+8,12,3,coat);P(7,h+10,5,3,coat);break;
 case "cape":P(6,25,4,12,coat);P(23,25,4,12,coat);P(13,h+1,1,5,"#78323a");break;
 case "horn":L(10,h,5,h-5,WHITE,2);L(21,h,25,h-5,WHITE,2);P(12,h+7,8,2,hair);break;
 case "crown":R(10,h-5,12,5,GOLD);P(10,h-7,2,3,GOLD);P(15,h-7,2,3,GOLD);P(20,h-7,2,3,GOLD);break;
 case "coat":P(11,h+7,10,3,hair);P(9,24,4,10,"#55526c");P(19,24,4,10,"#55526c");break;
 case "long":P(9,h+2,3,11,hair);P(21,h+2,3,11,hair);P(11,31,10,1,"#a7aaa7");break;
 case "armor":R(8,25,6,6,"#b7c6cc");R(18,25,6,6,"#b7c6cc");P(14,27,4,5,"#b7c6cc");break;
 case "hat":R(9,h-4,14,4,coat);P(7,h,18,2,INK);P(8,h,16,1,coat);break;
 case "uniform":R(10,h-4,12,4,WHITE);P(9,h,14,2,coat);P(7,25,4,2,GOLD);P(21,25,4,2,GOLD);break;
 case "beard":P(11,h+6,10,5,hair);P(13,h+10,6,3,hair);break;
 case "mask":P(11,h+3,10,4,coat);P(12,h+4,2,1,WHITE);P(18,h+4,2,1,WHITE);break;
 }
 if(weapon.includes("검")){L(25,34,28,10,INK,2);L(26,32,29,11,"#e4e9e7");P(23,32,6,2,GOLD);if(weapon==="쌍검"){L(7,34,4,13,INK,2);L(8,32,5,14,"#e4e9e7");P(4,32,6,2,GOLD);}}
 else if(weapon==="곤봉"||weapon==="도끼"){L(25,35,27,12,"#665246",3);R(23,10,7,10,"#949397");if(weapon==="도끼")P(22,10,2,6,"#d8e0e1");}
 else if(weapon==="지팡이"||weapon==="창"){L(26,39,26,10,"#907448",2);P(25,9,4,4,weapon==="창"?"#cbd6db":GOLD);}
 else if(weapon==="갈고리"){R(24,28,5,6,"#aab4bd");P(27,27,2,3,"#aab4bd");}
 else {R(5,29,5,5,coat);R(22,29,5,5,coat);}
 return {c,headTop:h-5,hw:12,tw:t,aw:3};
}
// 원작 인물로 살기 어린이(4~15세) 도트 42명. render(id,…,"kid")로 부르고, 에이스·사보·우타·로키는 원래 있던 어린 시절 그림을 쓴다.
const KID_OLD={ace:"ace_child",sabo:"sabo_child",uta:"uta_child",loki:"loki_child"};
const KIDS=new Set("zoro nami usopp robin franky jinbe law bonney katakuri yamato koby smoker garp vivi shirahoshi wapol carrot kinemon sanji tashigi helmeppo pudding hachi dadan kaya nojiko makino rebecca momonosuke hiyori inuarashi nekomamushi iceburg keimi dorry brogy pell conis mihawk doflamingo akainu crocodile garling shamrock gunko sommers killingham imu hancock".split(" "));
function kidForm(id){return KID_OLD[id]?{id:KID_OLD[id],variant:""}:KIDS.has(id)?{id,variant:"kid"}:null;}
function renderKid(id,blink=false,breath=false){
 const c=document.createElement("canvas");c.width=32;c.height=44;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 const I="#202027",B="#34323d",F="#f3eee0",S="#f0c29b",D="#b0765a",G="#dfae4c",M="#b9c7cd",R0="#c0474a",W="#77543c";
 let skinNow=S;
 const P=(x,y,w,h,col)=>{if(w<=0||h<=0)return;if(![x,y,w,h].every(Number.isInteger)||x<1||y<2||x+w>31||y+h>43||!col)throw Error(id+" kid bounds "+[x,y,w,h,col]);g.fillStyle=col;g.fillRect(x,y-(breath?1:0),w,h);};
 const Q=(x,y,w,h,col)=>{P(x,y,w,h,col);P(32-x-w,y,w,h,col);}; // 좌우 대칭
 const R=(x,y,w,h,col,edge=I)=>{P(x,y,w,h,edge);if(w>2&&h>2)P(x+1,y+1,w-2,h-2,col);};
 const RQ=(x,y,w,h,col)=>{R(x,y,w,h,col);R(32-x-w,y,w,h,col);};
 const L=(x,y,x2,y2,col,w=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){P(x,y,w,w,col);if(x===x2&&y===y2)break;const v=2*e;if(v>=dy){e+=dy;x+=sx;}if(v<=dx){e+=dx;y+=sy;}}};
 const E=(x,y,rx,ry,col)=>{for(let j=-ry;j<=ry;j++){const a=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));P(x-a,y+j,a*2+1,1,col);}};
 // 뒷머리(몸보다 먼저): 길이 end까지
 const back=(h,end,x=7)=>{P(x,21,32-2*x,end-21,I);P(x+1,21,30-2*x,end-22,h);};
 const body=(shirt,pants,skin=S,sleeve=shirt)=>{RQ(11,37,5,5,pants);RQ(8,32,3,6,sleeve);Q(8,36,2,2,skin);R(11,32,10,6,shirt);};
 const dress=(col,trim,skin=S)=>{Q(12,40,3,2,I);Q(13,39,2,2,skin);RQ(8,32,3,6,col);Q(8,36,2,2,skin);P(11,32,10,3,I);P(10,35,12,2,I);P(9,37,14,4,I);P(12,32,8,3,col);P(11,35,10,2,col);P(10,37,12,3,col);P(10,39,12,1,trim);};
 const face=(skin=S,eye=I)=>{P(10,22,12,10,I);P(9,23,14,8,I);P(10,23,12,8,skin);Q(12,26,2,blink?1:2,eye);if(blink)Q(12,27,2,1,skin);P(15,29,2,1,D);};
 const blush=(col="#eb9c86")=>Q(10,28,2,1,col);
 const smile=(col="#a8534a")=>{P(14,29,4,1,col);};
 // 앞머리와 윗머리
 const cap=(h,hi,top=18)=>{P(11,top-1,10,1,I);P(9,top,14,2,I);P(8,top+1,16,7,I);P(11,top,10,1,h);P(9,top+1,14,22-top,h);Q(9,23,1,3,h);P(11,top+1,6,1,hi);if(top<18)P(9,top+3,14,2,h);P(10,23,12,8,skinNow);P(10,22,12,1,h);};
 const bangs=(h,k)=>{if(k==="part"){P(10,23,5,1,h);P(10,24,2,1,h);P(18,23,4,1,h);P(20,24,2,1,h);}else if(k==="full"){P(10,23,12,2,h);}else if(k==="side"){P(10,23,8,1,h);P(10,24,5,1,h);P(10,25,2,1,h);}else if(k==="jag"){for(const x of [10,13,16,19])P(x,23,2,2,h);P(20,23,2,1,h);}};
 const bob=(h,end=30)=>{Q(7,21,3,end-20,I);Q(8,21,2,end-21,h);};
 const spikes=(pts,h)=>{for(const [x,y,w] of pts){P(x-1,y-1,w+2,20-y,I);}for(const [x,y,w] of pts)P(x,y,w,21-y,h);};
 const head=(h,hi,k,skin=S,eye=I)=>{skinNow=skin;face(skin,eye);cap(h,hi);P(10,23,12,3,skin);Q(12,26,2,blink?1:2,eye);if(k)bangs(h,k);};
 const glasses=(col=I,lens="#cfe3e6")=>{Q(9,24,6,5,col);Q(10,25,4,3,lens);P(15,26,2,1,col);Q(12,26,2,blink?1:2,I);};
 const wood=(x,y,x2,y2,col="#c08d54")=>{L(x,y,x2,y2,I,3);L(x,y,x2,y2,col,2);};
 switch(id){
 case "zoro": // 흰 도장 옷과 목검 두 자루
  body(F,"#3b4a52");head("#5fa562","#93cf8c","jag");spikes([[11,16,2],[15,15,2],[19,16,2]],"#5fa562");P(9,19,14,3,"#5fa562");P(11,19,6,1,"#93cf8c");
  Q(12,24,2,1,"#3c6b41");L(13,33,16,36,"#b9b4a4");L(18,33,16,35,"#b9b4a4");P(11,36,10,1,"#4f8a56");
  wood(5,38,3,20);wood(26,38,28,20);P(4,34,4,1,W);P(25,34,4,1,W);break;
 case "nami": // 주황 단발·물방울 원피스·귤
  bob("#e58a3c",30);dress("#6fb5cf","#f3eee0");head("#e58a3c","#f8b877","side");bob("#e58a3c",30);blush();smile();
  for(const [x,y] of [[13,33],[17,34],[12,37],[16,38],[19,36]])P(x,y,1,1,F);E(25,35,3,3,I);E(25,35,2,2,"#f0963a");P(24,34,1,1,"#ffd08a");P(25,32,2,1,"#5f9a4a");break;
 case "usopp": // 곱슬머리·긴 코·새총
  {const sk="#c08a5e";body("#8d6b48","#c9a868",sk,sk);head(B,"#5b5360",null,sk);for(const [x,y] of [[10,18],[14,16],[18,16],[22,18],[8,22],[24,22]]){E(x,y,2,2,I);}for(const [x,y] of [[10,18],[14,16],[18,16],[22,18],[8,22],[24,22]])E(x,y,1,1,"#4a4150");
  P(9,20,14,3,"#d8c270");P(10,20,12,1,"#f0e09a");P(15,27,2,2,sk);P(15,28,7,1,"#e0ad7d");P(21,27,2,2,"#e0ad7d");P(13,30,5,1,"#7a3f36");L(12,33,19,37,"#e8d9a8");
  P(25,32,2,7,W);P(23,28,2,5,W);P(28,28,2,5,W);P(24,32,5,1,W);P(24,28,5,1,"#e9dcc2");break;}
 case "hancock": // 긴 검은 머리·붉은 쿠자 옷·금 뱀 귀걸이
  back(B,39);dress("#b8324a","#dfae4c");head(B,"#57525f","side");bob(B,38);Q(8,24,1,12,"#57525f");Q(8,27,2,2,G);Q(7,29,1,2,G);Q(9,31,1,1,G);blush();smile();P(11,35,10,2,"#7c2f48");P(15,35,2,2,G);L(19,37,22,40,G);P(12,39,2,1,"#e9bd63");P(17,40,2,1,"#e9bd63");break;
 case "robin": // 검은 단발·보라 원피스·두꺼운 책
  bob(B,31);dress("#7a5a94","#c9b2d6");head(B,"#5e5a70","full");bob(B,31);P(14,29,3,1,"#a55b55");
  P(14,33,4,1,F);R(11,33,10,7,"#a6533f");P(13,35,6,1,G);P(13,37,6,1,G);P(12,34,1,5,"#d3806a");Q(10,35,2,2,S);break;
 case "franky": // 파란 뻗친 머리·꽃무늬 셔츠·렌치
  body("#d9594b","#3f6fa8");head("#58b4d8","#a4dff0",null);spikes([[13,12,2],[16,10,3],[20,14,2]],"#58b4d8");P(9,19,14,3,"#58b4d8");P(16,12,1,6,"#a4dff0");
  RQ(10,20,5,4,"#33323f");P(12,21,1,1,M);P(18,21,1,1,M);smile();for(const [x,y] of [[12,33],[18,34],[13,36]])P(x,y,2,1,"#f6d66b");P(15,32,2,5,S);
  P(26,24,2,14,I);P(27,25,1,12,M);R(24,20,6,5,M);P(26,20,2,2,I);break;
 case "jinbe": // 푸른 살결 어인·작은 엄니·도복
  {const sk="#6f9fca";body("#c98a43","#3b3f55",sk);head(B,"#575267",null,sk);E(16,15,4,3,I);E(16,15,3,2,B);P(15,18,2,2,G);P(10,23,3,1,G);P(19,23,3,1,G);P(13,29,6,1,I);P(12,28,1,2,F);P(19,28,1,2,F);Q(6,25,3,3,I);Q(7,25,2,2,"#a4c9e4");
  L(13,32,16,35,F);L(18,32,16,34,F);P(11,36,10,1,"#5b3a33");for(const x of [12,18])P(x,34,1,1,"#f0c77d");break;}
 case "law": // 흰 점박이 털모자·노란 셔츠
  body("#efc64d","#4a5a7a");head(B,"#524e5e","part");P(9,15,14,7,I);P(10,14,12,2,I);P(10,15,12,5,F);P(7,20,18,3,I);P(8,20,16,2,"#ddd6c6");for(const [x,y] of [[11,16],[15,18],[19,16],[13,20],[18,20],[21,18]])P(x,y,2,1,"#6b5a50");
  Q(12,28,2,1,"#c3937c");P(11,33,10,1,"#4c4640");E(16,35,1,1,"#4c4640");R(23,31,6,8,F);P(25,34,2,3,R0);P(24,35,4,1,R0);break;
 case "bonney": // 분홍 머리·모자·피자 조각
  back("#e88aa9",36);dress("#f0e4d2","#d15a63");head("#e88aa9","#fbc0d0","side");bob("#e88aa9",33);P(9,16,14,5,I);P(10,16,12,4,"#6aa26a");P(7,20,18,2,I);P(8,20,16,1,"#8cc387");blush();P(12,27,1,1,"#8c5bb0");smile();
  P(11,34,10,1,"#d15a63");P(23,31,8,2,I);P(24,31,6,1,W);P(24,32,6,2,"#f1c65a");P(25,34,4,2,"#f1c65a");P(26,36,2,2,"#f1c65a");P(25,33,1,1,R0);P(27,34,1,1,R0);break;
 case "katakuri": // 큰 입을 감춘 목도리·도넛
  body("#4a4354","#33323d",S,S);head("#a83a4c","#d5697a",null);spikes([[10,16,2],[14,14,2],[18,15,2],[21,17,1]],"#a83a4c");P(9,19,14,3,"#a83a4c");P(11,19,5,1,"#d5697a");
  P(8,28,16,5,I);P(9,28,14,4,F);P(9,30,14,1,"#cfc7b8");P(20,32,4,6,I);P(21,32,2,5,F);Q(12,25,2,1,"#7c2c3b");E(6,35,3,3,I);E(6,35,2,2,"#d78aa0");P(6,35,1,1,I);P(5,33,2,1,F);break;
 case "yamato": // 흰 머리에 청록 끝·붉은 뿔·수갑
  back("#e9ecec",37);P(8,33,16,3,"#7cc7c4");body(F,R0);head("#eef0ee","#ffffff","jag");bob("#eef0ee",32);Q(8,29,2,2,"#7cc7c4");
  L(10,18,6,11,I,3);L(21,18,24,11,I,3);L(10,18,7,12,"#d5533f",2);L(21,18,24,12,"#d5533f",2);smile();P(12,34,8,1,R0);P(11,36,10,1,"#7cc7c4");Q(8,35,3,2,"#83878f");P(6,38,2,1,"#83878f");P(24,38,2,1,"#83878f");break;
 case "koby": // 분홍 머리·동그란 안경·청소 솔
  body(F,"#5a7fa5");head("#ef9cb4","#fbc9d4","part");glasses("#5b4a4a");P(14,30,4,1,"#a8534a");P(13,32,6,2,"#5a90bb");P(15,34,2,2,"#5a90bb");
  L(26,23,26,36,I,3);L(27,24,27,36,W);R(23,36,8,4,"#d9b56a");for(const x of [24,26,28])P(x,38,1,4,"#d9b56a");break;
 case "smoker": // 흰 짧은 머리·막대 사탕·십수
  body("#7e93a8","#46506b");head("#d9e0dd","#ffffff",null);spikes([[11,17,3],[16,16,3],[20,17,2]],"#d9e0dd");P(9,19,14,3,"#d9e0dd");Q(12,24,2,1,"#8e9793");P(14,29,4,1,"#a5614f");P(15,32,2,6,F);
  P(26,20,2,18,I);P(26,21,1,12,M);P(28,26,2,5,I);P(28,27,1,3,M);P(25,33,3,5,"#3f5c80");break;
 case "garp": // 검은 뻗친 머리·반창고·큰 주먹
  body("#e6dcc0","#54708d",S,S);head(B,"#5b5868","jag");spikes([[10,17,2],[14,15,3],[19,16,2]],B);P(9,19,14,3,B);P(11,19,5,1,"#5b5868");P(13,29,6,2,I);P(14,29,4,1,F);P(18,28,3,1,"#efe0bd");Q(12,24,2,1,B);
  RQ(4,33,6,6,S);Q(5,36,4,1,D);P(12,34,8,1,"#54708d");break;
 case "vivi": // 하늘색 묶은 머리·왕국 옷
  dress("#f1ead9",G);head("#6fc3e2","#b7e8f6","part");E(22,15,4,3,I);E(22,15,3,2,"#6fc3e2");P(24,16,4,14,I);P(25,16,2,13,"#6fc3e2");P(25,17,1,9,"#b7e8f6");P(20,17,3,2,G);
  blush();smile();P(12,32,8,1,G);P(15,33,2,2,"#4aa5a0");P(11,35,10,1,"#5a8fb8");P(13,22,6,1,G);P(15,22,2,2,"#d1574e");break;
 case "shirahoshi": // 분홍 긴 머리 인어 공주
  back("#f2a0bd",38,6);P(10,32,12,6,I);P(11,37,13,5,I);P(22,33,3,7,I);P(25,30,5,5,I);P(20,30,4,4,I);RQ(8,32,3,6,S);P(11,32,10,3,"#8cc6d8");P(12,35,8,3,"#ef8b7c");P(12,38,11,3,"#ef8b7c");P(22,35,2,4,"#ef8b7c");P(21,31,3,3,"#f7b6a6");P(25,31,4,3,"#f7b6a6");for(const [x,y] of [[13,36],[17,37],[15,39],[19,39]])P(x,y,2,1,"#f7b6a6");
  head("#f2a0bd","#ffd0de","part");bob("#f2a0bd",34);P(12,15,8,3,I);P(12,14,1,3,G);P(15,13,2,4,G);P(19,14,1,3,G);P(12,16,8,1,G);blush();smile();P(11,28,1,1,"#8ed0ea");break;
 case "wapol": // 통통한 왕자·털 망토·양철 턱
  Q(5,31,5,9,I);Q(6,32,4,7,"#7a5d94");Q(5,30,6,3,F);body("#d9c14e","#5d5870");E(16,35,6,3,I);E(16,35,5,2,"#d9c14e");P(15,33,2,4,"#a5852f");
  head("#6a5a70","#94829c",null);R(10,27,12,5,M);P(12,29,8,1,I);for(const x of [12,15,18])P(x,29,1,1,F);P(10,17,12,4,I);P(11,17,10,3,G);for(const x of [11,15,19]){P(x-1,13,4,4,I);P(x,14,2,4,G);}P(15,18,2,1,R0);break;
 case "carrot": // 토끼 밍크·긴 귀·당근
  Q(9,4,6,16,I);Q(10,5,4,15,F);Q(11,7,2,11,"#f0b0b0");dress("#8cba62","#f0d56a",F);head("#f0d076","#fbeaae","part",F);blush("#f0b0a8");P(15,28,2,1,"#d27f7f");P(14,29,4,1,B);P(15,30,2,1,F);E(8,38,2,2,F);
  P(24,30,5,3,I);P(25,31,3,3,"#ea8a3c");P(24,33,5,4,I);P(25,33,3,3,"#ea8a3c");P(25,36,3,4,I);P(26,36,1,3,"#ea8a3c");P(25,27,1,4,"#5f9a4a");P(27,28,2,3,"#5f9a4a");break;
 case "kinemon": // 상투·남색 하오리·목도
  body("#b45a3f","#3f4560");head(B,"#57525f",null);P(14,12,4,7,I);P(15,13,2,6,B);P(14,17,4,1,F);P(12,21,8,3,S);Q(12,24,3,1,I);P(15,30,2,1,D);L(13,32,16,35,F);L(18,32,16,34,F);Q(11,33,1,4,"#e0a34d");P(11,36,10,1,"#e8dcc0");wood(26,39,28,21);P(25,34,5,1,G);break;
 case "sanji": // 한쪽 눈을 덮은 금발·말린 눈썹·앞치마와 냄비
  body("#6f93bd","#3c4256");head("#edcb5f","#fbe9a4","side");P(17,23,5,1,"#edcb5f");P(18,24,4,4,"#edcb5f");P(20,28,2,2,"#edcb5f");P(12,24,3,1,"#9b7430");P(14,23,1,1,"#9b7430");smile();P(12,33,8,5,F);P(14,32,1,2,F);P(17,32,1,2,F);P(14,35,4,1,"#cfc6b0");
  R(23,32,7,5,"#8d98a0");P(23,31,7,1,I);P(24,33,1,2,F);P(25,28,1,2,F);P(27,26,1,3,F);break;
 case "tashigi": // 남색 단발·붉은 안경·끌어안은 검
  bob("#34435f",30);body("#d98aa0","#4f5f86");head("#34435f","#5f7599","full");bob("#34435f",30);glasses(R0,"#e4f1f0");P(14,30,4,1,"#a8534a");
  L(8,39,24,29,I,3);L(8,39,24,29,"#53659a",2);P(21,29,3,4,G);P(24,28,3,2,F);P(11,35,2,2,S);P(18,34,2,2,S);break;
 case "helmeppo": // 버섯 머리·보라 정장·나비넥타이
  bob("#ecd06c",27);body("#8b6bb0","#5e4a7c");head("#ecd06c","#fbeeb0","full");P(8,18,16,6,"#ecd06c");P(10,18,8,1,"#fbeeb0");P(7,19,1,5,I);P(24,19,1,5,I);Q(12,25,2,1,"#a7822f");P(13,29,5,1,"#a8534a");P(15,30,2,1,D);
  P(14,32,4,5,F);P(12,32,3,2,R0);P(17,32,3,2,R0);P(15,32,2,2,"#e88078");P(12,35,1,1,G);P(19,35,1,1,G);break;
 case "pudding": // 갈색 양갈래·가린 이마·초콜릿
  {const h="#70453a";for(const x of [6,25]){E(x,23,3,3,I);E(x,28,3,3,I);E(x,23,2,2,h);E(x,28,2,2,h);P(x-1,22,1,1,"#9a6a58");}dress("#f2a5bc","#fbe3e8");head(h,"#9a6a58","full");P(14,23,4,2,"#70453a");P(15,24,2,1,"#c98aa8");Q(8,18,4,3,"#dd5f83");blush();smile();
  P(13,33,6,1,F);R(22,32,7,7,"#6a3d2e");P(25,33,1,5,"#8f5a44");P(23,35,5,1,"#8f5a44");P(22,36,7,3,"#e8c35a");break;}
 case "hachi": // 여섯 팔 문어 어인·타코야키
  {const sk="#ee9d96";for(const [x,y] of [[4,30],[3,34],[5,38]]){Q(x,y,6,3,I);Q(x+1,y+1,5,1,sk);Q(x,y-1,2,2,I);}body("#5a8abd","#d6c386",sk,sk);head("#ccd2dc","#ffffff",null,sk);spikes([[10,15,2],[15,13,2],[20,15,2]],"#ccd2dc");P(9,19,14,3,"#ccd2dc");P(15,23,2,2,R0);P(14,24,4,1,R0);P(13,28,6,3,"#d9746f");P(14,28,4,1,"#f7bdb6");P(14,29,4,1,I);P(15,32,2,5,sk);
  P(1,22,7,7,I);P(2,23,5,5,"#c47a3a");P(2,23,3,1,"#e8a860");P(3,25,3,1,"#6b3b22");P(4,24,1,1,"#6fa55a");break;}
 case "dadan": // 부풀린 주황 곱슬·체크 셔츠·막대기
  {const h="#e0833f",a=[[8,22],[24,22],[9,17],[23,17],[13,14],[19,14],[7,27],[25,27]];for(const [x,y] of a)E(x,y,4,4,I);for(const [x,y] of a){E(x,y,3,3,h);P(x-1,y-2,2,1,"#f4b077");}body("#c4574c","#5f7d68");skinNow=S;face();P(10,18,12,5,h);P(10,23,3,1,h);P(16,23,4,1,h);Q(12,25,2,1,"#8e4b22");P(13,29,6,1,"#a34743");P(17,28,1,1,D);Q(10,28,1,1,D);
  for(const x of [13,17])P(x,32,1,5,"#f0c9a0");P(12,34,8,1,"#f0c9a0");wood(26,39,27,28,W);break;}
 case "kaya": // 옅은 금발·잠옷 원피스·꽃
  bob("#f0da8f",30);dress("#dfead8","#a9c8a4","#f8dcc4");head("#f0da8f","#fff3c6","part","#f8dcc4");bob("#f0da8f",30);blush("#f1b3a2");P(14,29,3,1,"#c27c6c");P(14,32,4,2,"#8fb59b");P(15,34,2,1,"#8fb59b");
  P(25,33,1,6,"#5f9a4a");P(24,29,3,3,"#fbfbf0");P(23,30,5,1,"#fbfbf0");P(25,30,1,1,G);P(26,36,2,1,"#5f9a4a");break;
 case "nojiko": // 푸른 머리·머리띠·그을린 살결·귤 상자
  {const sk="#d49a6b";bob("#9dbfe0",29);body("#f0d98a","#6f86a8",sk,sk);head("#9dbfe0","#d3e6f5","side",sk);bob("#9dbfe0",29);P(9,20,14,2,R0);P(10,20,12,1,"#e57c74");smile();
  R(9,34,14,7,"#a9783f");P(10,37,12,1,"#d2a35d");for(const x of [11,15,19]){P(x,32,3,3,"#f0963a");P(x+1,32,1,1,"#ffd08a");}Q(8,36,2,2,sk);break;}
 case "makino": // 짙은 녹색 머리·노란 두건·쟁반
  bob("#355446",29);dress("#d98d6a",F);P(12,34,8,6,F);head("#355446","#5f8a76","part");bob("#355446",29);P(10,17,12,1,I);P(9,18,14,3,"#eac05a");P(10,18,8,1,"#fbe19a");P(23,19,3,4,I);P(23,20,2,2,"#eac05a");blush();smile();
  P(21,33,9,2,I);P(22,33,7,1,W);R(23,28,5,5,"#e6a944");P(24,28,3,1,F);break;
 case "rebecca": // 분홍 땋은 머리·장난감 병정
  dress("#f5efe4","#e3b64c");head("#f0a6bd","#ffd2de","full");for(const y of [27,31,35]){Q(6,y,4,4,I);Q(7,y,2,3,"#f0a6bd");Q(7,y,1,1,"#ffd2de");}Q(7,38,2,2,R0);blush();smile();P(11,35,10,1,"#c96a55");
  P(13,33,6,8,I);P(14,33,4,1,B);P(14,34,4,2,F);P(14,34,1,1,I);P(17,34,1,1,I);P(14,36,4,4,R0);P(15,36,2,3,G);Q(10,36,3,1,S);break;
 case "momonosuke": // 앞머리를 민 상투·분홍 기모노
  body("#ef9db0","#ef9db0");P(10,37,12,4,I);P(11,37,10,3,"#ef9db0");head(B,"#57525f",null);P(12,20,8,4,S);P(14,13,4,8,I);P(15,14,2,7,B);P(14,18,4,1,"#d9677f");Q(12,24,2,1,I);blush();P(15,29,2,1,"#a8534a");L(13,32,16,35,F);L(18,32,16,34,F);P(11,36,10,2,"#b8486c");P(12,39,2,1,F);P(18,39,2,1,F);
  P(3,29,5,5,I);P(4,30,3,3,"#74b28a");P(2,33,2,5,I);P(3,31,1,1,F);P(4,34,2,4,"#74b28a");break;
 case "hiyori": // 옥빛 단발·꽃 비녀·꽃무늬 기모노
  bob("#7accc4",31);dress("#f6e6ef","#c77ba6");head("#7accc4","#c0f0e6","full");bob("#7accc4",31);E(9,19,2,2,"#ea6f8e");P(9,19,1,1,"#fbe08d");P(20,17,5,1,G);P(24,17,1,4,G);blush();P(15,29,2,1,R0);
  P(11,35,10,2,"#93528c");P(14,35,4,1,G);L(13,32,16,34,"#c77ba6");L(18,32,16,34,"#c77ba6");for(const [x,y] of [[11,38],[19,38],[15,37]])P(x,y,2,1,"#ea6f8e");RQ(6,32,4,7,"#f6e6ef");Q(7,37,2,1,"#ea6f8e");break;
 case "inuarashi": // 강아지 밍크·늘어진 귀·파란 망토
  {const f="#ecd9b0",d="#b38d5f";body("#4f70ab","#e6dcc4",f);Q(7,31,3,8,"#38517f");skinNow=f;face(f);P(11,18,10,1,I);P(9,19,14,4,I);P(10,19,12,4,f);Q(6,19,4,12,I);Q(7,20,2,10,d);P(9,23,3,1,f);P(11,20,4,1,"#fbf0d4");P(19,23,3,6,"#d5b483");Q(12,26,2,blink?1:2,I);P(13,27,6,4,F);P(15,27,2,2,I);P(13,30,6,1,I);P(15,30,2,2,"#dd7d78");P(13,32,6,2,F);P(15,34,2,1,F);wood(26,39,28,25);break;}
 case "nekomamushi": // 새끼 고양이 밍크·줄무늬·생선
  {const f="#eeb05e",d="#ad6034";L(7,39,3,31,I,3);L(7,39,3,31,f,2);body("#a03c46","#46507a",f);P(14,32,4,5,"#f8e6bf");skinNow=f;face(f,"#5b8a3a");P(9,19,14,4,I);P(10,19,12,4,f);Q(9,13,2,7,I);Q(11,14,1,5,I);Q(12,15,1,4,I);Q(13,17,1,2,I);Q(10,15,1,5,f);Q(11,16,1,4,"#efa9a0");Q(12,18,1,2,f);for(const x of [13,15,17,19])P(x-1,19,1,3,d);Q(10,27,2,1,d);P(13,28,6,3,F);P(15,28,2,1,"#c65f5f");P(13,30,6,1,I);L(8,28,4,27,F);L(23,28,27,27,F);
  P(24,31,6,4,I);P(25,32,4,2,"#8fb7cc");P(26,35,3,3,I);P(27,34,1,3,"#8fb7cc");P(26,32,1,1,I);break;}
 case "iceburg": // 푸른 머리·멜빵 작업복·망치와 생쥐
  body(F,"#5a6a94");head("#6b7db5","#a5b4dd","side");P(11,17,9,2,"#6b7db5");P(11,16,9,1,I);Q(12,24,2,1,"#46558a");P(14,29,4,1,"#7a86b8");Q(12,32,2,6,"#5a6a94");P(12,35,8,3,"#5a6a94");P(17,33,3,2,F);P(17,33,1,1,I);P(19,33,1,1,I);
  P(26,28,2,11,I);P(26,29,1,9,"#b78a55");R(23,24,8,5,"#8d98a0");P(24,25,5,1,F);break;
 case "keimi": // 녹색 단발 인어·불가사리 머리핀
  bob("#6cc074",30);P(10,32,12,6,I);P(11,37,13,5,I);P(22,33,3,7,I);P(25,30,5,5,I);P(20,30,4,4,I);RQ(8,32,3,6,S);P(11,32,10,3,"#f4c957");P(12,35,8,3,"#f09ab0");P(12,38,11,3,"#f09ab0");P(22,35,2,4,"#f09ab0");P(21,31,3,3,"#fbc9d3");P(25,31,4,3,"#fbc9d3");for(const [x,y] of [[13,37],[17,36],[15,39],[19,39]])P(x,y,2,1,"#fbc9d3");
  head("#6cc074","#aee6a6","full");bob("#6cc074",30);blush();P(13,29,6,1,"#a8534a");P(14,30,4,1,"#e98582");P(20,17,1,5,"#ee8b3e");P(18,19,5,1,"#ee8b3e");P(19,20,3,1,"#ee8b3e");break;
 case "dorry": // 뿔투구 거인 아이·갈색 머리·나무 칼
  bob("#8a5636",31);body("#547ea0","#6a5642");Q(7,31,4,3,"#a8895f");head("#8a5636","#b98460","part");bob("#8a5636",31);P(9,16,14,5,I);P(10,15,12,2,I);P(10,16,12,4,M);P(15,16,2,5,"#7e8b92");P(8,20,16,2,I);P(9,20,14,1,G);Q(5,11,3,8,I);Q(6,17,4,3,I);Q(6,12,1,6,F);Q(7,17,3,1,F);smile();P(11,36,10,1,"#4a3529");
  wood(26,39,27,22);P(24,34,6,1,W);break;
 case "brogy": // 뿔투구 거인 아이·노란 머리·나무 도끼
  bob("#e2b154",31);body("#b35241","#6a5642");Q(7,31,4,3,"#a8895f");head("#e2b154","#f8dc96","jag");bob("#e2b154",31);P(10,14,12,2,I);P(9,15,14,6,I);P(10,15,12,5,"#a9b4ba");P(11,15,5,1,F);P(8,20,16,2,I);P(9,20,14,1,"#8a6a45");Q(4,14,5,3,I);Q(4,11,3,4,I);Q(5,12,1,4,F);Q(5,15,4,1,F);P(13,29,6,2,I);P(14,29,4,1,F);P(11,36,10,1,"#4a3529");
  P(26,24,2,16,I);P(27,25,1,14,W);P(23,21,8,8,I);P(24,22,6,6,M);P(24,22,1,6,F);break;
 case "pell": // 흰 두건·눈가 문양·작은 매 날개
  {const sk="#dba980";for(const [x,y,h] of [[2,28,7],[4,27,10],[6,29,8]]){Q(x,y,3,h,I);Q(x,y+1,2,h-2,"#8f6543");Q(x,y+h-3,2,1,"#e7d2a3");}body(F,F,sk);skinNow=sk;face(sk);P(10,16,12,1,I);P(8,17,16,6,I);P(9,17,14,6,"#f8f4e6");Q(7,22,3,11,I);Q(8,22,2,10,"#f8f4e6");P(9,21,14,2,"#8565a5");P(15,20,2,3,G);Q(12,28,1,2,"#8565a5");P(15,29,2,1,"#8d5a43");P(11,36,10,1,G);L(12,33,18,35,"#8565a5");break;}
 case "conis": // 더듬이 땋은 머리·작은 흰 날개·하프
  {const h="#f0d47c";Q(3,30,6,5,F);Q(2,28,5,4,F);Q(3,34,4,1,"#cfd8e0");dress("#f7bcc4","#fff1ef");head(h,"#fff0bd","part");Q(11,12,2,7,h);Q(8,11,4,2,h);Q(7,12,2,3,"#fff0bd");Q(7,25,3,8,I);Q(8,25,2,7,h);Q(8,31,2,1,"#d9728a");blush();smile();
  P(22,31,2,8,I);P(23,31,1,7,G);P(23,37,6,2,G);L(23,31,29,33,G);P(28,33,2,5,G);for(const x of [25,27])P(x,33,1,4,F);break;}
 case "mihawk": // 날카로운 노란 눈·깃 모자·작은 십자 목걸이
  body("#7a2f3d",B);head(B,"#524e5e","part",S,"#d8a928");Q(13,26,1,blink?1:2,I);Q(11,25,3,1,I);P(10,14,12,6,I);P(11,14,10,5,"#33303c");P(6,19,20,3,I);P(7,20,18,1,"#4a4555");P(11,18,10,1,"#7a2f3d");P(21,11,3,5,F);P(23,9,3,4,F);P(23,13,1,2,"#cfc9ba");P(15,30,2,1,D);P(14,32,4,3,F);P(15,33,2,4,G);P(14,34,4,1,G);
  wood(26,39,28,22,"#4b4556");P(24,34,6,1,G);break;
 case "doflamingo": // 짧은 금발·뾰족한 색안경·흰 셔츠
  body(F,"#7f8fa8");head("#efd06a","#fdedaa",null);spikes([[11,16,2],[14,15,2],[17,15,2],[20,16,2]],"#efd06a");P(9,19,14,3,"#efd06a");P(11,19,6,1,"#fdedaa");P(9,25,14,1,I);Q(10,25,5,4,I);Q(11,26,3,2,"#b8465c");Q(11,26,1,1,"#f0a0a8");P(13,30,6,1,"#8a3f3f");P(15,32,2,5,"#d9d0bf");Q(8,33,2,1,"#f2a3bb");P(14,32,4,1,"#f2a3bb");L(22,37,29,31,"#ffffff");L(22,38,29,36,"#ffffff");break;
 case "akainu": // 검은 짧은 머리·굳은 눈썹·붉은 셔츠와 모자
  body(R0,"#5f5a52");head(B,"#57525f",null);P(10,16,12,4,I);P(11,15,10,2,I);P(11,16,10,3,F);P(8,19,16,3,I);P(9,20,15,1,"#d9d3c4");P(11,19,10,1,"#3f5c80");L(11,24,14,25,I);L(20,24,17,25,I);P(14,30,4,1,I);Q(12,32,2,5,"#dc6a5c");P(15,32,2,3,S);for(const x of [12,18])P(x,35,2,1,F);E(26,37,2,2,"#6f6a66");P(25,36,2,1,"#a19a92");break;
 case "crocodile": // 뒤로 넘긴 검은 머리·조끼와 스카프·새끼 악어
  body("#e8a64a","#43424f",S,F);head(B,"#5f5b6b",null);P(9,18,14,3,B);for(const x of [11,14,17,20])P(x,18,1,4,"#5f5b6b");Q(9,22,1,7,B);Q(12,24,2,1,I);P(13,29,5,1,"#8d5a43");P(13,32,6,2,"#4f8f8a");P(15,34,2,2,"#4f8f8a");Q(12,35,1,2,"#a9682e");
  P(22,35,9,5,I);P(24,33,3,3,I);P(23,36,7,2,"#6f9f58");P(24,34,2,2,"#6f9f58");P(25,34,1,1,I);P(23,38,6,1,F);P(28,36,1,1,"#4d7a3e");break;
 case "garling": // 초승달처럼 솟은 옅은 머리·흰 예복·긴 칼
  Q(8,31,4,9,"#d8d4c8");body("#343741","#4a4354",S,"#343741");head("#e2d9ba","#f7f1da",null);L(11,18,8,12,I,3);L(20,18,23,12,I,3);L(11,18,9,12,"#e2d9ba",2);L(21,18,23,12,"#e2d9ba",2);P(9,19,14,3,"#e2d9ba");P(15,20,2,4,"#e2d9ba");Q(12,24,2,1,I);P(14,30,4,1,"#8d5a43");P(12,32,8,2,G);P(15,34,2,3,G);
  L(26,40,26,17,I,3);L(27,39,27,18,M);P(24,34,6,1,G);break;
 case "shamrock": // 붉은 긴 머리·흰 망토·세 머리 개가 새겨진 검
  back("#a63239",36);Q(7,31,4,9,F);body("#30333d","#4a4354",S,F);head("#a63239","#d65f60","part");bob("#a63239",33);P(14,30,4,1,"#a5614f");Q(11,32,3,2,F);P(15,33,2,2,G);P(11,36,10,1,G);
  L(26,39,26,20,I,3);L(27,38,27,21,"#7c8794");R(24,33,6,4,B);for(const x of [25,27])P(x,34,1,1,R0);break;
 case "gunko": // 창백한 머리·선글라스 띠·몸에 감은 붕대
  bob("#c6c0a6",31);body("#49434e","#49434e",F,F);head("#c6c0a6","#e8e3cc","full",F);bob("#c6c0a6",31);P(9,18,14,3,I);P(10,18,12,2,"#3b424b");Q(12,26,2,blink?1:2,"#5b8fa8");P(15,30,2,1,"#b58b63");for(const y of [33,35])P(11,y,10,1,M);
  L(23,36,28,31,I,2);P(26,29,4,2,F);P(28,31,2,3,F);L(23,36,28,31,F);break;
 case "sommers": // 회갈색 곱슬머리·보라 셔츠·가시덩굴
  body("#8d5964",B,S,F);head("#cfc7b2","#ece6d4","jag");for(const x of [10,14,18,22]){E(x,18,2,2,I);}for(const x of [10,14,18,22])E(x,18,1,1,"#cfc7b2");P(13,30,6,1,I);P(14,30,4,1,F);P(13,32,6,2,F);
  for(const x of [4,26]){L(x,40,x+1,23,I,3);L(x,40,x+1,23,"#536b49",2);for(let y=25;y<39;y+=4){P(x-1,y,1,1,"#8fae7c");P(x+3,y+2,1,1,"#8fae7c");}}break;
 case "killingham": // 초록빛 살결·작은 뿔·졸린 눈·베개
  {const sk="#a9d0b0";body("#dedee0","#374b5a",sk);head("#374b5a","#5d7787","side",sk,"#c98f2e");L(10,18,8,13,I,2);L(21,18,23,13,I,2);P(8,13,1,4,G);P(23,13,1,4,G);Q(12,26,2,1,"#6d9d7c");P(14,30,4,1,"#5f8a6c");P(20,29,2,2,"#cfe6ee");P(11,33,10,1,G);
  R(20,33,10,7,F);P(21,38,8,1,"#cfc7b8");P(24,35,2,1,"#b7c4d6");break;}
 case "imu": // 높은 관 같은 그림자·붉은 눈·바닥에 끌리는 검은 옷
  {const N="#17131f",V="#2f263a";for(const [x,y] of [[10,14],[15,11],[20,14]]){P(x,y,2,8,"#24202d");}P(9,19,14,4,"#24202d");E(16,26,7,6,V);E(16,26,6,5,N);for(let y=31;y<42;y++){const h=Math.min(9,5+Math.floor((y-31)/2));P(16-h,y,2*h,1,y%4===0?"#272032":N);}
  Q(11,33,1,8,V);Q(12,26,2,blink?1:2,"#fa4451");if(!blink)Q(13,26,1,1,"#f8878a");P(23,30,3,2,"#e6c35a");P(24,29,1,1,"#e6c35a");break;}
 }
 const img=g.getImageData(0,0,32,44),d=img.data,solid=(x,y)=>x>=0&&x<32&&y>=0&&y<44&&d[(y*32+x)*4+3]>200,mark=[];let headTop=43;
 for(let y=0;y<44;y++)for(let x=0;x<32;x++){if(solid(x,y))headTop=Math.min(headTop,y);else if(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1))mark.push((y*32+x)*4);}
 for(const i of mark){d[i]=18;d[i+1]=20;d[i+2]=28;d[i+3]=110;}g.putImageData(img,0,0);return {c,headTop,hw:7,tw:14,aw:3};
}
function render(id,blink=false,breath=false,variant=""){
 if(variant==="kid"){if(!KIDS.has(id))return null;const key=[id,+blink,+breath,variant].join("|");if(cache.has(key))return cache.get(key);const result=renderKid(id,blink,breath);if(cache.size>=128)cache.clear();cache.set(key,result);return result;}
 if(FUTURE_ART[id])return renderFuture(id,blink,breath);
 if(!ids.has(id))return null;
 if(id.startsWith("cp_")){const key=[id,+blink,+breath].join("|");if(cache.has(key))return cache.get(key);const result=renderCipherSprite(id,blink,breath,document);if(cache.size>=128)cache.clear();cache.set(key,result);return result;}
 if(wave4.has(id)){const key=[id,+blink,+breath,variant].join("|");if(cache.has(key))return cache.get(key);const result=renderWave4(id,blink,breath,variant);if(cache.size>=128)cache.clear();cache.set(key,result);return result;}
 if(wave3.has(id)){const key=[id,+blink,+breath].join("|");if(cache.has(key))return cache.get(key);const result=renderWave3(id,blink,breath,variant);if(cache.size>=128)cache.clear();cache.set(key,result);return result;}
 if(wave2.has(id))return renderExtra(id,blink,breath,variant);
 const key=[id,+blink,+breath,variant].join("|");if(cache.has(key))return cache.get(key);
 const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 const P=(x,y,w,h,col)=>{if(!col||w<=0||h<=0)return;if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||y<1||x+w>31||y+h>43)throw Error(id+" pixel bounds: "+[x,y,w,h]);g.fillStyle=col;g.fillRect(x,y,w,h);};
 const R=(x,y,w,h,col,edge=INK)=>{P(x,y,w,h,edge);if(w>2&&h>2)P(x+1,y+1,w-2,h-2,col);};
 const L=(x,y,x2,y2,col,width=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){P(x,y,width,width,col);if(x===x2&&y===y2)break;let v=2*e;if(v>=dy){e+=dy;x+=sx;}if(v<=dx){e+=dx;y+=sy;}}};
 if(id==="luffy_marine"){
  const head=18-(breath?1:0),body=head+8,bt=35;
  R(10,head,12,8,SK);P(10,head-2,12,3,BLACK);P(10,head+1,2,3,BLACK);P(20,head+1,2,3,BLACK);P(12,head+4,2,blink?1:2,INK);P(18,head+4,2,blink?1:2,INK);P(12,head+6,2,1,"#915749");P(15,head+6,2,1,SH);
  R(10,head-6,12,5,WHITE);P(9,head-2,14,2,INK);P(11,head-2,10,1,"#39638e");P(15,head-5,2,2,"#39638e");
  R(10,body,12,bt-body,WHITE);R(7,body+1,3,bt-body-1,WHITE);R(22,body+1,3,bt-body-1,WHITE);P(8,bt-1,2,2,SK);P(23,bt-1,2,2,SK);
  P(12,body+1,8,1,"#39638e");P(13,body+2,2,2,"#39638e");P(17,body+2,2,2,"#39638e");P(15,body+4,2,3,"#39638e");P(11,body,2,1,GOLD);P(19,body,2,1,GOLD);P(11,bt-1,10,1,"#26384e");
  R(10,bt,6,6,"#344d69");R(17,bt,5,6,"#344d69");P(9,41,7,1,BLACK);P(17,41,7,1,BLACK);
  const result={c,headTop:head-6,hw:12,tw:12,aw:3};if(cache.size>=256)cache.clear();cache.set(key,result);return result;
 }
 if(id==="luffy"&&/^(child|teen)(-nohat)?$/.test(variant)){
  const teen=variant.startsWith("teen"),head=(teen?19:24)-(breath?1:0),body=head+8,bt=teen?35:36;
  R(10,head,12,8,SK);P(11,head+1,10,1,SH);P(10,head-2,12,3,BLACK);P(12,head-3,8,1,BLACK);P(10,head+1,2,3,BLACK);P(20,head+1,2,3,BLACK);P(12,head+4,2,blink?1:2,INK);P(18,head+4,2,blink?1:2,INK);P(12,head+6,2,1,"#915749");P(15,head+6,2,1,SH);
  if(!variant.endsWith("-nohat")){R(11,head-5,10,5,"#e5c477");P(8,head-1,16,2,INK);P(9,head-1,14,1,"#e5c477");P(12,head-2,8,1,"#bd302f");}
  const top=teen?body:head+7;
  R(11,top,10,bt-top,"#cf3d39");P(14,top+1,4,Math.max(1,bt-top-2),SK);R(8,top+1,3,Math.max(2,bt-top-1),SK);R(21,top+1,3,Math.max(2,bt-top-1),SK);
  R(11,bt,5,4,"#3876bc");R(17,bt,5,4,"#3876bc");P(12,40,3,1,SK);P(18,40,3,1,SK);P(11,41,5,1,"#a07b41");P(17,41,5,1,"#a07b41");
  const result={c,headTop:head-(variant.endsWith("-nohat")?3:5),hw:12,tw:10,aw:3};if(cache.size>=256)cache.clear();cache.set(key,result);return result;
 }
 const large=["kaido","bigmom","whitebeard","kuma","jack","jinbe"].includes(id),wide=large||id==="teach"||id==="garp"||id==="daz";
 const cx=16,head=(large?12:19)-(breath?1:0),body=head+8,bt=35,tw=large?20:wide?16:12,tx=cx-tw/2,arm=large?3:2,skin=id==="jinbe"?"#539bc8":id==="arlong"?"#78a8cf":id==="ryuma"?"#d3d3b5":SK;
 const shirt={luffy:"#cf3d39",zoro:"#326145",shanks:WHITE,kaido:skin,bigmom:"#e882b2",teach:"#a83e37",mihawk:"#382831",crocodile:"#254c43",akainu:"#b72d37",kizaru:"#e7c04f",arlong:"#dfc365",imu:"#15121e",ace:skin,whitebeard:skin,law:"#30323b",sanji:"#262b37",garp:"#a3c6d9",kuma:"#252831",lucci:variant==="cp9"?"#252630":WHITE,jack:"#8f6b4b",ryuma:"#e8e4dd",daz:"#37564c",aokiji:"#5782a9",doflamingo:"#be536a",jinbe:"#df9d45"}[id];
 const pants={luffy:"#3876bc",zoro:"#212c2e",shanks:"#7f7565",kaido:"#4c405f",bigmom:"#ba4e84",teach:"#51413b",mihawk:"#34333d",crocodile:"#353c38",akainu:"#a12530",kizaru:"#d5a735",ace:"#292b33",whitebeard:"#e8e3d9",sanji:"#252b37",lucci:variant==="cp9"?"#252630":WHITE,aokiji:"#e4e5dd",doflamingo:"#bd6070",jinbe:"#c47e3a"}[id]||"#383743";
 const hair={luffy:BLACK,zoro:"#4b984e",shanks:"#b62e39",kaido:"#201d26",bigmom:"#e78dbb",teach:"#252029",mihawk:BLACK,crocodile:BLACK,akainu:"#22252b",kizaru:"#352a23",arlong:"#252e3d",imu:"#15121e",ace:BLACK,whitebeard:"#f4f1df",law:BLACK,sanji:"#ebc94b",garp:"#d7d8d5",kuma:BLACK,lucci:variant==="leopard"?"#c79a49":BLACK,jack:"#e1b54d",ryuma:"#bcbfbb",daz:skin,aokiji:"#272b37",doflamingo:"#ebc74c",jinbe:"#252833"}[id];
 const coat=(col,edge="#8e9299",end=40)=>{P(tx-1,body,tw+2,2,edge);R(tx-2,body+1,4,end-body-1,col,edge);R(tx+tw-2,body+1,4,end-body-1,col,edge);};
 const sword=(x,y,dx,dy,col="#d9e3e5",handle="#523732")=>{L(x,y,x+dx,y+dy,INK,2);L(x,y,x+dx,y+dy,col);P(x-1,y-1,4,2,GOLD);P(x,y+1,2,3,handle);};
 const face=()=>{R(11,head,10,8,skin);P(12,head+1,8,1,SH);P(12,head+4,2,blink?1:2,INK);P(18,head+4,2,blink?1:2,INK);P(15,head+6,2,1,SH);};
 const hairBase=()=>{P(10,head-2,12,3,hair);P(10,head+1,2,3,hair);P(20,head+1,2,2,hair);P(12,head-3,8,1,hair);};
 const hat=(col,band,wide=14)=>{const x=16-wide/2;R(11,head-5,10,5,col);P(x,head-1,wide,2,INK);P(x+1,head-1,wide-2,1,col);P(12,head-2,8,1,band);};
 const navy=()=>{coat(WHITE,"#a4a9ae");P(tx-2,body,4,2,GOLD);P(tx+tw-2,body,4,2,GOLD);P(tx-1,body+2,2,2,"#b9823f");P(tx+tw-1,body+2,2,2,"#b9823f");};
 const legs=()=>{const lw=large?6:wide?5:4;R(16-lw-1,bt,lw,7,pants);R(17,bt,lw,7,pants);P(15-lw,41,lw+1,1,INK);P(17,41,lw+1,1,INK);};
 if(id==="kaido"){P(9,head-2,14,24,hair);P(7,head+3,3,23,hair);P(22,head+3,3,23,hair);}
 if(id==="bigmom"){R(7,head-4,18,23,"#e885b6","#a64c87");}
 if(id==="shanks")coat("#25252c","#171822",42);
 if(id==="mihawk")coat("#742d46","#3a2334",42);
 if(id==="crocodile")coat("#66503a","#352c28",42);
 if(["akainu","kizaru","garp","whitebeard"].includes(id))navy();
 if(id==="imu"){
  // Tall crown and flowing, almost featureless silhouette.
  P(11,5,2,10,"#24202d");P(15,2,2,14,"#24202d");P(19,5,2,10,"#24202d");P(10,11,12,4,"#24202d");
  R(11,14,10,10,"#14111d","#3b2e46");P(13,18,2,1,blink?"#6d2430":"#fa4451");P(18,18,2,1,blink?"#6d2430":"#fa4451");if(!blink){P(14,19,1,1,"#f8878a");P(18,19,1,1,"#f8878a");}
  for(let y=24;y<42;y++){const h=Math.min(13,5+Math.floor((y-24)/2));P(16-h,y,2*h,1,y%4===0?"#272032":"#17131f");}
  P(9,27,2,13,"#2f263a");P(21,29,2,12,"#2f263a");
 }else{
  legs();
  R(tx,body,tw,bt-body,shirt);
  const sleeves=["sanji","akainu","kizaru","law","lucci","aokiji","crocodile","mihawk","kuma","daz","jack","ryuma","doflamingo"].includes(id);
  const drawArm=(x)=>{R(x,body+2,arm,Math.max(4,bt-body-2),sleeves?shirt:skin);P(x,bt-3,arm,2,skin);};
  drawArm(tx-arm);if(id!=="shanks")drawArm(tx+tw);
  if(["akainu","kizaru","garp","whitebeard"].includes(id)){P(tx,body+1,2,bt-body+3,WHITE);P(tx+tw-2,body+1,2,bt-body+3,WHITE);}
  face();if(id!=="daz")hairBase();
  switch(id){
   case "luffy":
    hat("#e5c477","#bd302f",16);P(12,head+6,2,1,"#915749");P(12,body+1,2,9,"#b52b2d");P(18,body+1,2,9,"#b52b2d");P(14,body+1,4,8,skin);L(14,body+4,17,body+7,"#a66052");P(11,34,10,2,"#d8b24c");P(11,39,4,2,skin);P(17,39,4,2,skin);P(11,41,4,1,"#a07b41");P(17,41,4,1,"#a07b41");break;
   case "zoro":
    for(let i=0;i<4;i++)P(11+i*3,head-3+(i%2),2,2,"#62b355");
    L(19,head+2,19,head+6,"#b87970");P(18,head+4,2,1,INK);P(10,head+5,1,3,GOLD);P(12,body+1,8,1,"#b5c3a9");P(11,32,10,2,"#852e3c");P(12,34,8,1,"#d1bd62");
    sword(7,32,-3,-8,"#dae5d9","#d9e1d2");sword(24,32,5,-9,"#b7c2d0","#3f3c51");P(9,head+6,14,1,"#d8e0e2");P(19,head+5,2,2,GOLD);P(21,head+6,4,1,"#3d3c4e");break;
   case "shanks":
    P(10,head-2,5,3,"#b62e39");P(18,head-2,4,3,"#b62e39");for(let i=0;i<3;i++)L(18+i,head+2,18+i,head+5,"#982e39");
    P(12,body+2,8,6,skin);P(11,body,2,8,WHITE);P(19,body,2,7,WHITE);P(22,body,3,bt-body-1,"#25252c");P(11,34,10,2,"#a92e37");sword(7,34,-3,-13,"#d9d7c3","#934336");break;
   case "kaido":
    L(10,head-1,5,head-7,"#eadcc2",2);L(20,head-1,25,head-7,"#eadcc2",2);P(4,head-8,2,2,"#e3d2b6");P(26,head-8,2,2,"#e3d2b6");
    P(10,head+6,3,3,BLACK);P(19,head+6,3,3,BLACK);P(14,head+7,4,4,BLACK);P(8,body+2,5,3,"#743749");P(7,body+5,4,2,"#9b4853");P(9,body+7,3,3,"#743749");P(13,body+4,6,1,SH);P(12,body+8,8,1,SH);P(7,33,18,3,"#765099");P(11,33,10,1,"#d6c0a6");
    R(26,7,4,18,"#544d56");P(25,8,1,2,"#a5a8ae");P(25,13,1,2,"#a5a8ae");P(30,11,1,2,"#a5a8ae");P(30,17,1,2,"#a5a8ae");P(27,25,2,7,"#49372f");break;
   case "bigmom":
    R(9,head-6,14,6,"#a74482");P(11,head-5,10,1,"#f0b74e");P(14,head-4,4,2,WHITE);P(15,head-3,2,1,INK);P(8,head+2,3,6,"#ef9ec8");P(21,head+2,3,6,"#ef9ec8");P(12,head+5,2,1,"#b82e56");P(18,head+5,2,1,"#b82e56");P(13,head+6,6,2,"#9e2850");P(14,head+6,4,1,WHITE);
    for(let y=body+1;y<41;y++){const half=Math.min(12,9+Math.floor((y-body)/7));P(16-half,y,half*2,1,y%6===0?"#bd4b85":"#e882b2");if(y%4===1)for(let x=8;x<=24;x+=5)P(x,y,2,2,"#f8c4d9");}
    sword(27,33,1,-18,"#ece7d0","#6c2949");P(26,15,4,3,"#edc555");P(27,16,2,1,INK);break;
   case "teach":
    hat("#27252b","#dbb24d",18);P(13,head-5,6,2,WHITE);P(15,head-4,2,1,INK);P(10,head+5,3,5,BLACK);P(19,head+5,3,5,BLACK);P(12,head+7,8,4,BLACK);P(12,head+10,2,2,BLACK);P(18,head+10,2,2,BLACK);P(13,head+6,6,1,"#f1e1b6");P(15,head+6,1,1,INK);P(13,body+4,6,6,skin);P(10,body+3,2,7,"#a83e37");P(20,body,2,10,"#a83e37");P(11,32,10,2,GOLD);P(8,32,2,2,GOLD);P(22,32,2,2,GOLD);break;
   case "mihawk":
    hat("#211e25","#a42d46",22);L(21,head-4,26,head-9,WHITE,2);P(13,head+4,2,1,GOLD);P(18,head+4,2,1,GOLD);P(14,head+6,4,2,BLACK);
    P(13,body+1,6,7,skin);P(15,body+2,2,7,GOLD);P(13,body+4,6,1,GOLD);for(let i=0;i<4;i++){P(10,body+i*2,1,1,"#e7a2b5");P(21,body+i*2,1,1,"#e7a2b5");}
    L(26,34,28,4,INK,2);L(26,34,28,4,"#56535d");P(23,31,7,2,GOLD);P(26,33,2,5,"#543e42");P(27,6,2,1,"#b7b9c0");break;
   case "crocodile":
    P(11,head-3,10,3,"#22212a");P(11,head+1,2,2,"#22212a");L(12,head+5,20,head+5,"#ac5d56");P(12,head+6,4,1,"#855547");P(11,head+6,2,1,"#e2dac4");P(10,head+6,1,1,"#d98844");
    P(8,body,5,3,"#d3b58c");P(19,body,5,3,"#d3b58c");P(13,body+2,6,2,"#d2b15a");P(23,30,3,5,GOLD);P(25,28,3,2,GOLD);P(27,30,2,3,GOLD);P(25,33,2,1,GOLD);break;
   case "akainu":hat(WHITE,"#263a54",14);P(13,head-4,6,1,"#2d6290");P(14,body+1,4,3,"#f1a08b");P(15,body+3,2,5,"#771c30");P(13,body+3,2,2,"#e7a6aa");break;
   case "kizaru":P(12,head+3,3,2,"#694e38");P(17,head+3,3,2,"#694e38");P(15,head+3,2,1,"#694e38");for(let x=13;x<=19;x+=2)P(x,body+1,1,bt-body-2,"#a97d32");P(15,body+1,2,4,"#eee7dc");P(15,body+3,1,4,"#655445");break;
   case "arlong":
    P(12,head-5,5,4,"#405d79");P(14,head-7,2,3,"#405d79");P(10,head+5,12,3,"#354d68");P(10,head+5,6,2,"#78a8cf");P(6,head+4,9,2,"#93c5e3");for(let i=0;i<4;i++)P(6+i*2,head+6,1,1,"#e7eef2");for(let i=0;i<4;i++)P(13+i*2,head+7,1,1,WHITE);
    for(let i=0;i<5;i++)P(11+i*2,body+2+i%2*3,1,2,"#355a6b");P(19,body+4,4,3,"#5686b0");R(26,12,3,20,"#b6c6cf");for(let y=12;y<30;y+=3)P(29,y,2,1,"#c5d3d7");P(26,32,2,4,"#745439");break;
   case "ace":
    hat("#e2943b","#ae402f",18);P(12,head-4,3,2,"#56a0d1");P(17,head-4,3,2,"#56a0d1");P(12,head-3,1,1,INK);P(18,head-3,1,1,INK);P(12,head+5,1,1,"#a66b55");P(19,head+5,1,1,"#a66b55");for(let x=12;x<=19;x+=2)P(x,body+1+(x===12||x===18?0:1),2,2,"#ac2c3f");P(8,body+2,2,5,"#66504e");P(11,34,10,2,"#d18c45");P(12,38,3,3,skin);P(18,38,3,3,skin);break;
   case "whitebeard":
    P(10,head-3,12,3,"#342f34");P(7,head+3,2,2,WHITE);P(9,head+5,3,2,WHITE);P(12,head+6,8,2,WHITE);P(20,head+5,3,2,WHITE);P(23,head+3,2,2,WHITE);P(13,head+8,6,1,WHITE);P(13,body+5,6,1,SH);P(11,body+10,10,1,SH);P(7,34,18,2,"#a8343c");
    P(27,9,2,31,"#8e6b44");P(25,3,5,3,"#e3e6dc");P(24,5,6,3,"#e3e6dc");P(25,8,3,2,"#a8b5b7");P(29,3,1,3,WHITE);break;
   case "law":
    hat("#edebd9","#424147",16);for(const [x,y] of [[12,head-4],[16,head-4],[19,head-3],[10,head-1],[20,head-1]])P(x,y,2,1,"#41434a");P(14,head+6,4,2,BLACK);P(15,body+3,2,4,GOLD);P(13,body+4,6,1,GOLD);P(8,32,2,1,"#463943");P(22,32,2,1,"#463943");sword(25,33,3,-21,"#bec4ce","#a13c4c");for(let y=17;y<29;y+=3)P(28,y,1,1,"#e1d7c9");break;
   case "jinbe":
    // Blue whale-shark fishman, curled sideburns, topknot, tusks and patterned kimono.
    R(13,head-7,6,4,"#252833");P(15,head-9,2,2,"#252833");P(10,head-4,12,3,"#252833");
    P(9,head-1,3,6,"#252833");P(20,head-1,3,6,"#252833");
    P(8,head+1,3,3,"#252833");P(21,head+1,3,3,"#252833");P(9,head+1,1,1,"#d9d6c6");P(22,head+1,1,1,"#d9d6c6");
    L(12,head+2,14,head+3,"#152b3c");L(18,head+3,20,head+2,"#152b3c");
    P(14,head+5,4,2,"#3579a6");P(12,head+7,8,1,"#27333a");P(12,head+5,1,3,WHITE);P(19,head+5,1,3,WHITE);
    P(14,head+8,4,2,"#252833");P(15,head+10,2,2,"#252833");
    P(8,body+1,16,12,"#df9d45");L(8,body+1,16,body+7,"#592f2d",2);L(23,body+1,16,body+7,"#592f2d",2);
    P(14,body+1,4,4,skin);P(14,body+3,4,1,"#34749b");
    for(let yy=body+6;yy<32;yy+=4){for(let xx=9;xx<=21;xx+=6){P(xx,yy,2,2,"#a94c39");P(xx+2,yy+1,1,1,"#f4d07b");}}
    P(7,32,18,3,"#714331");P(13,32,6,2,"#e0c082");P(4,29,3,4,skin);P(25,29,3,4,skin);P(10,39,5,2,skin);P(17,39,5,2,skin);P(10,41,5,1,"#4c382e");P(17,41,5,1,"#4c382e");break;
   case "sanji":
    P(11,head-3,10,3,"#ebc94b");P(18,head,4,6,"#e9c648");P(17,head+1,2,4,"#e9c648");P(12,head+2,3,1,"#75532b");P(14,head+1,1,1,"#75532b");P(12,head+3,1,1,"#75532b");P(14,head+6,3,1,"#a17254");P(14,body+1,4,4,"#dae9ec");P(15,body+2,2,6,"#3f5c82");P(12,body+3,2,1,"#434652");P(18,body+3,2,1,"#434652");break;
   case "garp":
    P(11,head-3,10,3,"#d9dddc");P(10,head+5,3,3,"#e7e9e3");P(19,head+5,3,3,"#e7e9e3");P(13,head+7,6,2,"#e7e9e3");P(14,body+1,4,5,WHITE);P(15,body+2,2,5,"#38719a");P(7,30,4,4,skin);P(21,30,4,4,skin);break;
   case "kuma":
    R(10,head-4,12,5,"#ece9dc");R(8,head-6,4,4,"#ece9dc");R(20,head-6,4,4,"#ece9dc");P(10,head-4,2,1,BLACK);P(20,head-4,2,1,BLACK);P(12,head+3,3,2,"#d9e5e9");P(17,head+3,3,2,"#d9e5e9");P(15,head+3,2,1,BLACK);P(13,body+3,6,7,WHITE);P(15,body+1,2,11,WHITE);P(10,body+5,12,2,WHITE);R(21,29,7,9,"#67428d");P(23,30,2,5,GOLD);P(22,32,5,1,GOLD);P(26,35,1,2,WHITE);break;
   case "lucci":
    if(variant==="leopard"){P(10,head-5,3,3,"#c79a49");P(19,head-5,3,3,"#c79a49");P(11,head+1,10,6,"#c79a49");P(13,head+4,2,1,INK);P(18,head+4,2,1,INK);P(14,head+6,4,2,"#e7d2a1");for(let y=body+1;y<35;y+=3){P(12,y,2,1,"#ad813a");P(18,y+1,2,1,"#ad813a");}P(22,33,4,2,"#c79a49");P(25,31,2,3,"#c79a49");}
    else{P(11,head-3,10,3,BLACK);P(14,head+6,4,3,BLACK);P(16,head+5,1,1,BLACK);}
    P(14,body+1,4,2,variant==="cp9"?WHITE:"#34343e");P(15,body+3,2,5,"#983b44");R(22,body-4,5,5,"#eeeade","#747981");P(25,body-5,3,2,"#eeeade");P(27,body-4,1,1,"#b35d36");P(24,body,1,2,"#c38c4e");break;
   case "jack":
    L(10,head-1,4,head-6,"#e5d4b4",2);L(21,head-1,26,head-6,"#e5d4b4",2);P(8,head+1,3,15,"#d5ab4b");P(21,head+1,3,15,"#d5ab4b");R(11,head+5,10,5,"#a2a4a8","#4d515a");for(let x=12;x<=19;x+=2)P(x,head+6,1,3,"#595e65");P(7,body,4,2,"#776047");P(21,body,4,2,"#776047");P(13,body+4,6,3,skin);sword(4,34,-2,-14,"#c6d3d6","#625449");sword(27,34,2,-14,"#c6d3d6","#625449");break;
   case "ryuma":
    for(let y=head+1;y<head+8;y+=2){P(11,y,10,1,"#a4a797");}P(12,head+4,2,2,INK);P(18,head+4,2,2,INK);P(15,head+6,2,1,INK);P(12,body+1,7,2,"#4e5356");P(14,body+2,2,7,"#6e7171");P(11,33,10,2,"#65566e");P(18,body+4,4,3,INK);P(19,body+5,1,1,WHITE);P(21,body+5,1,1,WHITE);P(19,body+7,2,1,INK);sword(25,33,3,-15,"#51495d","#932c42");P(27,18,2,1,"#b24054");break;
   case "daz":
    P(11,head-2,10,3,skin);P(12,head+2,8,1,"#b27a5e");P(12,body+1,8,2,"#c6b989");P(10,body+4,12,1,"#a39b73");P(10,32,12,2,"#c7b785");L(7,30,2,20,"#c4d0d7",2);L(24,30,29,20,"#c4d0d7",2);P(5,28,3,3,"#e6e8e4");P(24,28,3,3,"#e6e8e4");break;
   case "aokiji":
    for(let x=10;x<=21;x+=3){P(x,head-4+(x%2),3,3,"#272b37");}P(10,head-1,2,3,"#272b37");P(20,head-1,2,3,"#272b37");R(11,head-3,10,3,"#79a1a7","#33434b");P(14,body+1,4,4,"#e9e9e0");P(15,body+2,2,6,"#324d6c");P(12,body+6,8,1,"#35546c");break;
  }
 }
 // Same 1-pixel soft outline as the existing procedural engine.
 const img=g.getImageData(0,0,W,H),data=img.data,solid=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&data[(y*W+x)*4+3]>200,mark=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(data[(y*W+x)*4+3]===0&&(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)))mark.push((y*W+x)*4);
 for(const i of mark){data[i]=18;data[i+1]=20;data[i+2]=28;data[i+3]=110;}g.putImageData(img,0,0);
 const result={c,headTop:id==="imu"?2:head-3,hw:10,tw,aw:arm};if(cache.size>=128)cache.clear();cache.set(key,result);return result;
}
// Wave 2: integer-pixel silhouettes with the original soft outline and bounded cache.
// Sea Kings use an independent wide surface, not a human body template.
function renderExtra(id,blink,breath,variant){
 if(id==="seaking"&&!variants(id).includes(variant))variant="snake";
 if(!variants(id).includes(variant))variant=variants(id)[0];
 const key=[id,+blink,+breath,variant].join("|");if(cache.has(key))return cache.get(key);
 const c=document.createElement("canvas");c.width=id==="seaking"?58:W;c.height=H;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 const w=c.width,h=c.height;
 const P=(x,y,a,b,col)=>{if(!col||a<=0||b<=0)return;if(![x,y,a,b].every(Number.isInteger)||x<1||y<1||x+a>=w||y+b>=h)throw Error(id+" pixel bounds: "+[x,y,a,b]);g.fillStyle=col;g.fillRect(x,y,a,b);};
 const R=(x,y,a,b,col,edge=INK)=>{P(x,y,a,b,edge);if(a>2&&b>2)P(x+1,y+1,a-2,b-2,col);};
 const L=(x,y,x2,y2,col,a=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){P(x,y,a,a,col);if(x===x2&&y===y2)break;const q=2*e;if(q>=dy){e+=dy;x+=sx;}if(q<=dx){e+=dx;y+=sy;}}};
 const poly=(pts,col)=>{const ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));for(let y=ymin;y<ymax;y++){const hits=[];for(let j=0;j<pts.length;j++){const a=pts[j],b=pts[(j+1)%pts.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))hits.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}hits.sort((a,b)=>a-b);for(let j=0;j+1<hits.length;j+=2){const x=Math.ceil(hits[j]),end=Math.floor(hits[j+1]);if(end>=x)P(x,y,end-x+1,1,col);}}};
 const ellipse=(x,y,rx,ry,col)=>{for(let j=-ry;j<=ry;j++){const a=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));P(x-a,y+j,2*a+1,1,col);}};
 const sword=(x,y,x2,y2,metal="#e0e4e5",grip="#69483c")=>{L(x,y,x2,y2,INK,2);L(x,y,x2,y2,metal);P(x-1,y-1,4,2,GOLD);P(x,y+1,2,3,grip);};
 const wings=(x,y,col="#22232c",light="#474352")=>{poly([[x,y],[3,y-8],[2,y+7],[7,y+4],[5,y+13],[12,y+9]],col);poly([[32-x,y],[29,y-8],[30,y+7],[25,y+4],[27,y+13],[20,y+9]],col);L(4,y-4,10,y+3,light);L(27,y-4,21,y+3,light);};
 const flame=(x,y)=>{poly([[x,y+10],[x-3,y+5],[x-1,y],[x+1,y+4],[x+3,y-3],[x+5,y+5],[x+4,y+10]],"#b83b2b");poly([[x,y+8],[x,y+3],[x+2,y+5],[x+3,y],[x+4,y+8]],"#ffc34b");P(x+1,y+6,2,3,"#fff1a4");};
 if(id==="seaking"){
  const palettes={snake:["#386f49","#70a16c","#d1c681"],croc:["#416856","#8db87d","#b9bc86"],shark:["#475b7b","#8299ac","#c5d5d4"],eel:["#6b5488","#ab82aa","#e5c0a0"],monster:["#8c513c","#c28257","#edce91"]};
  const [form,pose]=variant.split(":");
  const [dark,base,belly]=palettes[form],dy=pose==="bite"?-1:breath?1:0;
  // Two body loops disappearing into the waves. The right-facing head is larger than a human.
  if(form==="snake"||form==="eel"){
   ellipse(13,31,10,10,INK);ellipse(13,31,8,8,dark);ellipse(13,32,5,5,"#487c8e");
   L(19,32,28,17,INK,9);L(20,31,29,17,base,7);L(22,30,30,19,belly,3);
   ellipse(36,16+dy,13,11,INK);ellipse(36,16+dy,12,10,base);
   if(form==="eel"){poly([[23,13],[27,3],[39,4],[48,11]],dark);P(26,10,16,2,"#c2a2cd");L(28,22,21,29,dark,2);}
   else{poly([[26,9],[28,3],[32,7],[35,2],[38,7],[43,4],[45,11]],dark);for(let i=0;i<5;i++)P(27+i*3,11+(i%2)*3,2,2,dark);}
  }else if(form==="croc"){
   ellipse(20,31,18,9,INK);ellipse(20,31,17,8,base);for(let i=0;i<5;i++)poly([[5+i*5,24],[8+i*5,19-(i%2)*2],[11+i*5,24]],dark);
   ellipse(33,19+dy,12,10,INK);ellipse(33,19+dy,11,9,base);R(37,18+dy,17,9,base);P(38,21+dy,14,3,belly);P(47,19+dy,3,2,dark);
  }else if(form==="shark"){
   ellipse(29,25+dy,23,13,INK);ellipse(29,25+dy,22,12,base);ellipse(32,30+dy,18,7,belly);
   poly([[17,15],[24,3],[32,16]],INK);poly([[19,14],[24,6],[29,15]],dark);poly([[10,24],[3,11],[4,31],[10,38]],dark);poly([[28,31],[18,41],[36,36]],dark);
   for(let i=0;i<3;i++)L(21+i*3,20,21+i*3,26,dark);
  }else{
   ellipse(21,31,18,10,INK);ellipse(21,31,17,9,dark);ellipse(35,18+dy,17,15,INK);ellipse(35,18+dy,16,14,base);
   poly([[20,14],[20,4],[27,8],[31,2],[35,7],[42,3],[45,12]],belly);poly([[16,24],[3,18],[8,33],[17,32]],dark);poly([[29,30],[20,41],[39,36]],dark);
   for(let i=0;i<5;i++)P(23+i*5,12+(i%2)*3,3,2,dark);
  }
  const eyeX=form==="shark"?43:39,ey=form==="croc"?14+dy:13+dy;
  R(eyeX,ey,5,4,blink?dark:"#f2ce54");P(eyeX+3,ey+1,1,2,INK);
  const mouthY=form==="shark"?28:23+dy;
  if(pose==="bite"){
   R(38,mouthY-1,17,7,"#653945");P(40,mouthY+3,13,1,"#a86268");
   for(let i=0;i<6;i++){P(40+i*2,mouthY,1,2,WHITE);P(40+i*2,mouthY+4,1,1,WHITE);}
  }else{P(39,mouthY,15,3,INK);for(let i=0;i<6;i++)P(40+i*2,mouthY,1,2,WHITE);for(let i=0;i<4;i++)P(42+i*2,mouthY+2,1,1,belly);}
  if(pose==="tail"){poly([[5,34],[3,21],[10,16],[17,19],[15,23],[9,25],[12,34]],INK);poly([[6,32],[5,22],[10,18],[15,19],[12,22],[8,24],[11,32]],base);P(8,21,4,1,belly);}
  for(let i=0;i<9;i++){const x=5+i*5,y=32+(i%3);if(x<49)P(x,y,2,1,belly);}
  // Waterline intentionally hides the rest of the creature; all solid pixels remain inside canvas.
  P(2,36,54,6,"#366d89");for(let i=0;i<10;i++){const x=3+i*5,y=36+(i%2);P(x,y,4,1,"#9dd8df");P(x+1,y+3,3,1,"#639eae");}
 }else{
  const big=["magellan","katakuri","moria"].includes(id);
  const head=(big?10:17)-(breath?1:0),body=head+8;
  const skin=id==="wani"?"#a86745":id==="moria"?"#dbd8de":SK,sh=id==="wani"?"#79452f":id==="moria"?"#9c96a7":SH;
  const face=(x=11,y=head,ww=10,hh=8)=>{R(x,y,ww,hh,skin);P(x+1,y+1,ww-2,1,sh);P(x+2,y+4,2,blink?1:2,INK);P(x+ww-4,y+4,2,blink?1:2,INK);P(x+Math.floor(ww/2)-1,y+6,2,1,sh);};
  const hair=(col,yy=head)=>{P(10,yy-2,12,3,col);P(12,yy-3,8,1,col);P(10,yy+1,2,3,col);P(20,yy+1,2,3,col);};
  const legs=(col,x=11,ww=4)=>{R(x,35,ww,7,col);R(32-x-ww,35,ww,7,col);P(x-1,41,ww+1,1,INK);P(32-x-ww,41,ww+1,1,INK);};
  const torso=(x,y,ww,hh,col,armcol=skin,aw=3)=>{R(x,y,ww,hh,col);R(x-aw,y+2,aw,Math.max(3,hh-2),armcol);R(x+ww,y+2,aw,Math.max(3,hh-2),armcol);P(x-aw,y+hh-2,aw,2,skin);P(x+ww,y+hh-2,aw,2,skin);};
  const cape=(x,y,end,col,trim)=>{poly([[x,y],[32-x,y],[30,end],[2,end]],INK);poly([[x+1,y+1],[31-x,y+1],[29,end-1],[3,end-1]],col);L(x+1,y+2,5,end-2,trim);L(30-x,y+2,26,end-2,trim);};
  const navy=()=>{cape(8,body,41,WHITE,"#a9b2b8");R(6,body,6,3,GOLD);R(20,body,6,3,GOLD);P(7,body+2,4,1,"#b17b33");P(21,body+2,4,1,"#b17b33");};
  const glasses=(col="#41414a")=>{R(11,head+3,5,3,col);R(17,head+3,5,3,col);P(16,head+4,1,1,INK);};
  switch(id){
   case "rayleigh":
    cape(9,body,41,"#e7e1d3","#aaa6a3");P(8,head-1,16,14,"#c7c8c5");P(9,head+4,4,16,"#e5e5df");P(19,head+4,4,16,"#f3f1e7");
    legs("#84756a");torso(10,body,12,10,"#d3b489",skin);face();hair("#efeee4");P(10,head+1,2,7,"#d6d6cc");P(20,head+1,2,7,"#d6d6cc");
    glasses("#dce2d9");P(13,head+4,1,1,INK);P(19,head+4,1,1,INK);L(19,head+1,19,head+6,"#a85e58");
    P(12,head+6,8,2,"#e7e5da");P(13,head+8,6,2,"#e7e5da");P(14,head+6,4,1,sh);P(11,33,10,2,"#705342");sword(26,32,28,9);break;
   case "gaban":
    P(8,head-1,16,16,"#dad6ce");P(8,head+3,4,16,"#b7b7b6");P(20,head+3,4,16,"#deddd7");legs("#4e5560");torso(10,body,12,10,"#a07a52","#8e6b4a");face();hair("#dedbd2");glasses("#292934");P(12,head+6,8,1,"#9c7764");P(12,head+7,8,3,"#e0ded4");P(13,head+10,2,3,"#c8c5c2");P(17,head+10,2,3,"#e0ded4");P(13,body+4,6,4,"#d9c1a4");P(10,head-5,12,3,"#d2cec6");P(12,head-6,8,1,"#ede9e0");
    for(const [x,side] of [[4,-1],[26,1]]){L(x+1,35,x+1,9,"#744c33",2);R(x,32,3,4,"#5b382d");poly([[x+1,10],[side<0?2:30,7],[side<0?2:30,18],[x+1,16]],INK);P(side<0?2:28,10,2,5,"#cbd5db");P(x,11,3,4,"#b9bfc6");}break;
   case "hancock":
    P(8,head-2,16,20,BLACK);P(7,head+3,5,21,"#24222c");P(20,head+3,5,21,"#28242d");P(9,head+3,1,20,"#46414b");P(22,head+3,1,20,"#46414b");
    legs("#e2ae87",12,3);poly([[11,body],[21,body],[20,31],[24,40],[8,40],[12,31]],INK);poly([[12,body+1],[20,body+1],[19,31],[23,39],[9,39],[13,31]],"#ae253d");R(7,body+1,4,9,"#b92d48");R(21,body+1,4,9,"#b92d48");P(8,body+8,2,3,skin);P(22,body+8,2,3,skin);face();hair(BLACK);P(12,head-1,8,1,"#42404a");P(13,head+6,6,1,"#9d394d");L(10,head+5,8,head+8,GOLD,2);L(8,head+8,10,head+10,GOLD);L(21,head+5,23,head+8,GOLD,2);L(23,head+8,21,head+10,GOLD);P(12,body,8,2,GOLD);L(12,body+2,19,body+7,GOLD);P(11,32,10,2,"#793047");L(20,34,22,39,GOLD);P(11,37,3,1,"#e4bb59");P(12,36,1,3,"#e4bb59");P(17,35,3,1,"#55714c");P(18,34,1,3,"#55714c");P(12,41,4,1,BLACK);P(18,41,3,1,BLACK);break;
   case "fujitora":
    navy();legs("#574067");torso(9,body,14,10,"#7951a1","#7951a1");face();hair("#3a3330");P(12,head+4,3,2,skin);P(17,head+4,3,2,skin);L(12,head+4,14,head+4,INK);L(17,head+4,19,head+4,INK);L(12,head+1,14,head+7,"#9a584b");L(19,head+1,17,head+7,"#9a584b");L(13,body,18,body+6,"#bc9fd2",2);L(19,body,15,body+4,"#4e356d");P(10,33,12,2,"#4e356d");L(27,40,27,11,"#5b3e35",2);P(26,12,4,2,"#c4aa6e");P(27,9,2,3,"#bea56b");break;
   case "ryokugyu":
    navy();legs("#40454a",10,5);torso(10,body,12,10,skin,skin);face();hair("#365a3c");for(let i=0;i<5;i++)P(10+i*2,head-4+(i%2),2,3,"#50854a");glasses("#26282c");P(13,body+2,6,1,sh);P(15,body+5,2,4,sh);for(let i=0;i<4;i++){P(11,body+1+i*2,2,1,"#456749");P(12,body+2+i*2,1,1,"#456749");}P(10,41,5,1,"#93b16b");
    if(variant==="forest"){for(let i=0;i<5;i++){L(5+i*5,39,3+i*6,9+(i%2)*3,"#574637",2);L(5+i*5,29,3+i*6,20,"#7f9f4d",2);ellipse(5+i*5,12+(i%2)*3,3,4,"#578348");}face();hair("#365a3c");glasses("#26282c");}break;
   case "magellan":
    wings(9,body,"#24222e","#665568");legs("#2d2934",7,8);torso(7,body,18,17,"#25242d","#25242d",4);face();hair("#3c3437");
    poly([[10,head],[6,head-7],[9,head-5],[13,head+1]],BLACK);poly([[20,head],[25,head-7],[25,head-2],[19,head+2]],BLACK);P(14,head+6,4,3,"#372735");P(9,body+1,14,2,"#683445");P(14,body+3,4,11,"#7c3440");for(let i=0;i<4;i++){P(11,body+4+i*3,1,1,GOLD);P(20,body+4+i*3,1,1,GOLD);}
    if(variant==="hydra"||variant==="venom"){const col=variant==="venom"?"#bd253e":"#7745a4",lite=variant==="venom"?"#ff6971":"#bd7ee0";for(let i=0;i<3;i++){const x=5+i*10;L(x,35,x+1,9+(i%2)*4,col,4);ellipse(x+1,8+(i%2)*4,4,4,col);P(x,7+(i%2)*4,3,1,lite);}P(10,28,12,2,lite);}break;
   case "enel":
    // Four individual drums with tomoe marks and connecting ring.
    for(const [x,y] of [[6,14],[12,6],[21,6],[26,14]]){ellipse(x,y,4,4,"#7b573d");ellipse(x,y,3,3,"#e8d5a4");P(x-1,y-1,2,1,INK);P(x,y,1,2,INK);P(x+1,y-2,1,1,INK);}
    L(6,18,12,22,"#9c9c9c");L(26,18,20,22,"#9c9c9c");legs("#cc8935");torso(10,body,12,10,skin,skin);face();hair(WHITE);P(10,head-1,12,3,WHITE);P(11,head+2,2,1,"#d8d7d4");P(9,head+4,2,11,skin);P(21,head+4,2,11,skin);P(9,head+13,2,3,GOLD);P(21,head+13,2,3,GOLD);P(12,body+3,8,1,sh);P(11,32,10,2,"#745186");L(28,39,28,10,GOLD,2);P(27,9,3,2,"#f8dd80");
    if(variant==="amaru"){ellipse(16,23,13,17,"#79c7f1");ellipse(16,23,10,15,"#d0f5ff");R(10,10,12,9,"#eafcff","#3a8ed9");P(12,14,2,2,"#2e6db9");P(18,14,2,2,"#2e6db9");for(let i=0;i<4;i++){L(5+i*6,8,3+i*7,20,"#eefeff");L(3+i*7,20,6+i*6,35,"#589fe6");}}break;
   case "katakuri":
    legs("#30303a",8,7);torso(7,body,18,17,skin,skin,4);face();hair("#923440");for(let i=0;i<5;i++)P(10+i*2,head-4+(i%2),2,3,"#b43b4b");
    R(8,head+5,16,6,"#ece5d7","#aaa4ab");P(9,head+7,14,1,"#d1c7bd");P(9,body+3,2,11,BLACK);P(21,body+3,2,11,BLACK);P(12,body+5,8,1,sh);P(13,body+8,6,1,sh);P(7,33,18,2,"#35343a");for(let i=0;i<6;i++)P(8+i*3,33,1,1,"#c2b3a2");L(28,40,28,4,"#653e39",2);P(26,3,1,6,"#cbd4d7");P(28,2,1,7,"#e0e7e4");P(30,3,1,6,"#cbd4d7");P(26,8,5,1,GOLD);if(variant==="mochi"){ellipse(7,26,6,6,"#ddd7c9");P(3,23,7,2,"#f4efe4");for(let i=0;i<4;i++)P(3+i*2,26,1,3,"#b4aca3");}break;
   case "moria":{
    // Oversized pear-shaped torso, extended neck, pointy ears and stitched grin.
    legs("#373344",7,7);poly([[11,20],[21,20],[29,29],[29,37],[22,41],[10,41],[3,37],[3,29]],INK);poly([[12,21],[20,21],[28,30],[27,37],[22,39],[10,39],[5,37],[4,30]],"#403443");P(10,30,12,9,"#c57931");for(let j=0;j<2;j++)for(let i=0;i<3;i++)R(10+i*4,30+j*4,4,4,"#edc565","#9d5729");P(11,24,10,6,"#d5d2e5");for(let i=0;i<3;i++)P(11+i*3,26+(i%2),3,2,"#afa9c6");P(9,29,14,2,"#4f424b");R(14,28,4,4,GOLD);
    poly([[12,18],[20,18],[25,20],[24,25],[16,22],[8,25],[7,20]],"#26212e");R(13,12,6,11,skin);face(11,7,10,8);poly([[11,9],[7,8],[9,13],[12,13]],skin);poly([[20,9],[25,8],[23,13],[20,13]],skin);
    poly([[9,8],[10,3],[13,6],[16,2],[18,6],[22,3],[23,8]],"#61345c");P(12,5,2,4,"#ede1d5");P(19,5,2,4,"#ede1d5");P(13,13,6,2,INK);for(let i=0;i<3;i++)P(13+i*2,13,1,1,WHITE);
    L(24,31,23,8,"#aeb8c0",2);L(24,31,29,10,"#d8d9d9",2);R(21,31,5,5,"#665064");R(26,31,5,5,"#665064");P(24,29,2,2,GOLD);P(15,19,2,2,GOLD);P(15,15,1,5,"#947b85");for(let i=0;i<3;i++)P(14,15+i*2,3,1,"#816b74");
    if(variant==="doppel"){const img=g.getImageData(0,0,w,h);for(let i=0;i<img.data.length;i+=4)if(img.data[i+3]){img.data[i]=27;img.data[i+1]=20;img.data[i+2]=35;}g.putImageData(img,0,0);P(13,11,2,1,"#ad98ca");P(18,11,2,1,"#ad98ca");}
    if(variant==="asgard"){ellipse(16,30,14,11,"#3b2b49");ellipse(16,30,12,9,"#65435c");P(8,24,16,2,"#986879");P(11,30,10,2,"#ab5268");P(12,34,8,4,"#e2c8c7");}break;}
   case "wani":
    wings(9,body,"#212029","#464252");if(!["flameoff","poisonoff"].includes(variant))flame(22,13);
    legs("#393741",11,4);torso(10,body,12,10,"#e8e3d8","#e8e3d8");face();hair("#f3eee6");P(12,head-3,8,1,"#e0ded9");P(12,head+4,3,2,"#f4e7be");P(17,head+4,3,2,"#f4e7be");for(const x of [13,18]){P(x,head+3,1,3,INK);P(x-1,head+4,3,1,INK);P(x,head+4,1,1,"#e5c75e");}L(12,head+6,20,head+6,"#7f4535");P(11,body+1,10,2,"#b7bcc1");P(15,body+3,2,4,"#4b515a");P(23,body+4,2,5,"#56b38a");P(23,body+5,1,3,"#a7edbb");
    if(variant==="poison"||variant==="poisonoff"){for(let i=0;i<4;i++){ellipse(5+i*7,30+(i%2)*3,3,4,"#7847aa");P(4+i*7,29+(i%2)*3,3,1,"#c29aec");}}break;
  }
 }
 const img=g.getImageData(0,0,w,h),d=img.data,solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>200,mark=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!d[(y*w+x)*4+3]&&(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)))mark.push((y*w+x)*4);
 for(const i of mark){d[i]=18;d[i+1]=20;d[i+2]=28;d[i+3]=110;}g.putImageData(img,0,0);
 const result={c,headTop:4,hw:10,tw:id==="seaking"?48:20,aw:3};if(cache.size>=256)cache.clear();cache.set(key,result);return result;
}

function copy(id,variant=""){const sp=render(id,false,false,variant);if(!sp)return null;const c=document.createElement("canvas");c.width=sp.c.width;c.height=sp.c.height;c.getContext("2d").drawImage(sp.c,0,0);c.setAttribute("aria-label",ids.get(id).name);return c;}
function variantFor(id,name,age){return ["miru","ren"].includes(id)&&age>=16?"grown":id==="lucci"&&/CP9/i.test(String(name))?"cp9":id==="seaking"?"snake":"";}
const rules={
 tot_musica:[[/포효|선율|재생|붕괴/,"shadow"],[/음표/,"wave"]],
 loki:[[/라그니르|철뢰|뇌격|번개/,"clubthunder"]],loki_nidhogg:[[/뇌격|번개|포효/,"clubthunder"]],vista:[[/쌍검|참격|검술/,"dual"]],burgess:[[/주먹|엘보|파동/,"shock"]],kaku:[[/람각|참격|검술/,"slash"]],sentomaru:[[/아시가라|충격|패기/,"shock"]],drake:[[/참격|쌍무기/,"dual"]],tashigi:[[/시구레|참격|검술/,"slash"]],
 luffy:[[/고무고무|바즈랑건|니카|개틀링|피스톨/,"rubber"]],
 luffy_marine:[[/철권/,"shock"]],
 zoro:[[/삼도류|귀기|아수라|오니기리/,"triple"]],
 shanks:[[/패왕색|카무사리|신피/,"haki"],[/신속의 검/,"slash"]],
 kaido:[[/뇌명팔괘|뇌격/,"clubthunder"],[/곤봉|철퇴/,"club"],[/열식|불꽃 숨결/,"fire"]],
 bigmom:[[/프로메테우스|불꽃/,"fire"],[/제우스|헤라|번개/,"thunder"],[/나폴레옹|위국/,"greatslash"]],
 teach:[[/진동|해진/,"quake"],[/블랙 홀|블랙홀|어둠|흡인/,"dark"]],
 mihawk:[[/요루|참격|검격/,"greatslash"]],
 crocodile:[[/사블레스|모래|침식윤회/,"sand"]],
 akainu:[[/명구|마그마|용암|대분화/,"magma"]],
 kizaru:[[/빛의 연탄|레이저|팔척경|섬광/,"laser"]],
 arlong:[[/키리바치|톱날|톱검/,"saw"]],
 imu:[[/흑전|그림자|검은 불꽃|대재앙|세계의 지배|변신한 이무/,"shadow"]],
 ace:[[/불주먹|불꽃|염제|이글이글/,"fire"]],
 whitebeard:[[/진동|해진/,"quake"],[/총운|무라쿠모기리/,"slash"]],
 law:[[/룸|room|감마 나이프|K룸|샴블즈/i,"room"],[/키코쿠|참격/,"slash"]],
 sanji:[[/디아블|이프리트|불꽃 발차기/,"kick"]],
 garp:[[/주먹 뼈|갤럭시|충격파/,"shock"]],
 kuma:[[/우르수스|파동|발바닥|압력포/,"paw"]],
 lucci:[[/표범|수형 변신|인수형/,"leopard"],[/지건|육왕총/,"finger"]],
 jack:[[/쌍검|쌍도/,"dual"]],
 ryuma:[[/슈스이|참격|검술/,"slash"]],
 daz:[[/스파스파|싹둑|칼날/,"blade"]],
 aokiji:[[/아이스|빙결|얼음|냉기/,"ice"]],
 bullet:[[/합체|강철 갑옷/,"shock"]],
 tesoro:[[/황금|골드|테소로/,"goldfist"]],tesoro_giant:[[/황금|골드|테소로/,"goldfist"]],
 doflamingo:[[/새장|실실|스레드|실 공격|오버히트/,"thread"]],
 rayleigh:[[/패왕색|무장색|패기/,"haki"],[/검술|참격|검격/,"slash"]],
 gaban:[[/패왕색|무장색|패기/,"haki"],[/충격파/,"shock"],[/쌍도끼|도끼|마사카리/,"axes"]],
 hancock:[[/석화|퍼퓸 페무르|퍼퓸페무르/,"stone"],[/메로메로|매료|슬레이브 애로우|피스톨 키스/,"hearts"],[/발차기|킥/,"heel"]],
 fujitora:[[/운석/,"meteor"],[/중력/,"gravity"],[/지팡이 검|참격|검술/,"slash"]],
 ryokugyu:[[/숲의 흡수|숲숲|숲의 힘|덩굴|뿌리|나무/,"vines"]],
 magellan:[[/베놈 데몬|베놈데몬/,"venom"],[/독룡|히드라/,"hydra"],[/독독|맹독|독 공격/,"poison"]],
 enel:[[/뇌신|아마루/,"amaru"],[/번개|볼트|엘 토르|뇌조|뇌수|뇌룡/,"bluebolt"],[/황금 지팡이|지팡이 공격/,"staff"]],
 katakuri:[[/미래 예지|미래예지|견문색 회피/,"foresight"],[/모구라|삼지창/,"trident"],[/떡떡|떡 주먹|무쌍 도넛|떡 공격/,"mochi"]],
 moria:[[/도플맨|도플갱어|그림자 분신/,"doppel"],[/브릭 배트|브릭배트/,"bats"],[/그림자 집합지|섀도우즈 아스가르드/,"asgard"],[/그림자 빼앗기/,"shadowcut"],[/가위/,"scissors"],[/그림자그림자|그림자 공격/,"shadow"]],
 wani:[[/독룡|히드라/,"hydra"],[/고속 독격|독독|맹독|독 공격/,"poison"],[/루나리아의 불꽃 방어/,"flameguard"],[/레이저|섬광/,"laser"]],
 seaking:[[/물어뜯기|물어뜯는다|이빨/,"bite"],[/꼬리|몸통/,"tail"],[/파도|물보라/,"wave"]]
};
function effectFor(id,action){const a=String(action?.name||action||"");return (rules[id]||[]).find(([re])=>re.test(a))?.[1]||((wave3.has(id)||wave4.has(id)||FUTURE_ART[id])&&ids.get(id)?.move===a?ids.get(id).effect:null);}
const extraSamples={kaido:["곤봉 휘두르기","열식 — 불꽃 숨결"],bigmom:["제우스 — 천상의 번개"],teach:["진동 — 해진"],shanks:["신속의 검"],whitebeard:["총운 휘두르기"],lucci:["표범 변신"],rayleigh:["무장색 패기","패왕색 패기"],gaban:["강력한 패기","충격파"],hancock:["석화","발차기"],fujitora:["지팡이 검 참격","운석 낙하"],ryokugyu:["덩굴 공격","뿌리와 나무","숲숲 열매 변신"],magellan:["독독 열매 공격","베놈 데몬"],enel:["황금 지팡이 공격","2억 볼트 뇌신"],katakuri:["삼지창 모구라","미래 예지"],moria:["거대한 가위","그림자 공격","도플맨","브릭 배트","그림자 집합지"],wani:["불꽃 소멸 — 고속 독격","루나리아의 불꽃 방어","레이저"],seaking:["꼬리 공격","거대한 파도"]};
function moves(id){const d=ids.get(id);return d?[d.move,...(extraSamples[id]||[])]:[];}
function paintEffect(ctx,type,t,dir=1){
 // 128x64 logical pixels. All effects are local pixel primitives, no network or RNG.
 const x0=dir===1?28:99,x1=dir===1?99:28,mid=64,y=35,life=Math.max(0,Math.min(1,t)),fade=Math.min(1,(1-life)*3);
 ctx.clearRect(0,0,128,64);ctx.globalAlpha=fade;
 const P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
 const L=(x,y,x2,y2,c,w=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){P(x,y,w,w,c);if(x===x2&&y===y2)break;const a=2*e;if(a>=dy){e+=dy;x+=sx;}if(a<=dx){e+=dx;y+=sy;}}};
 const ring=(cx,cy,rx,ry,col,w=1)=>{for(let i=0;i<64;i++){const a=i*Math.PI/32;P(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,w,w,col);}};
 const projectile=(col,core,sz=9)=>{const x=x0+(x1-x0)*Math.min(1,life*1.7);for(let i=0;i<10;i++){const xx=x-dir*i*3,yy=y+Math.sin(i*2.4+life*12)*5;P(xx,yy,Math.max(2,sz-i/2|0),Math.max(2,sz-i/2|0),col);}P(x-3,y-3,7,7,core);};
 const slash=(col,wide=2,count=1)=>{for(let k=0;k<count;k++){const dy=(k-(count-1)/2)*8;for(let i=0;i<34;i++){const xx=x0+(x1-x0)*i/33,yy=y+dy-Math.sin(i/33*Math.PI)*18+i/33*10;P(xx,yy,wide,wide,col);if(wide>2)P(xx,yy+1,1,1,"#f4f8e9");}}};
 const lightning=(col,core)=>{for(let k=0;k<4;k++){let x=mid+(k-1.5)*12,yy=6;for(let i=0;i<5;i++){const nx=x+(i%2?9:-6)*dir,ny=yy+9;L(x,yy,nx,ny,col,3);L(x,yy,nx,ny,core);x=nx;yy=ny;}}};
 switch(type){
 case "rubber":{const x=Math.round(x0+(x1-x0)*Math.sin(Math.PI*Math.min(1,life*1.2)));L(x0,y,x,y-5,"#a86b53",5);L(x0,y-1,x,y-6,"#edbc94",4);P(x-4,y-10,10,10,"#dca17c");P(x-2,y-9,6,3,"#f7d1a4");break;}
 case "triple":slash("#b6f8d5",3,3);break;
 case "dual":slash("#d3edff",3,2);break;
 case "slash":slash("#dce7ed",3);break;
 case "greatslash":slash("#80f5bb",6);ring(x1,y,12+life*12,19,"#bcffe5",2);break;
 case "saw":slash("#d7e5e8",4);for(let i=0;i<9;i++)P(mid-18+i*4,y-9+(i%2)*3,3,4,"#c1d0d5");break;
 case "blade":for(let i=0;i<5;i++){L(x0,y-9+i*4,x1,y-14+i*6,"#b9d5e3",2);L(x0,y-9+i*4,x1,y-14+i*6,"#f5ffff");}break;
 case "haki":lightning("#19141f","#f44151");ring(mid,y,12+life*28,8+life*19,"#ad253d",2);break;
 case "clubthunder":L(x0,y-14,x1,y+4,"#514752",7);L(x0,y-14,x1,y+4,"#a596ab",2);lightning("#7752c6","#ffef9e");P(x1-5,y-4,10,8,"#fff9cb");break;
 case "thunder":lightning("#7752c6","#ffef9e");P(x1-5,y-4,10,8,"#fff9cb");break;
 case "club":L(x0,y-15,x1,y+4,"#524654",7);L(x0,y-15,x1,y+4,"#9c899b",2);ring(x1,y,10,8,"#f0dcc1",2);break;
 case "fire":projectile("#f26329","#ffed89",12);break;
 case "magma":projectile("#a51e26","#ffb338",14);for(let i=0;i<6;i++)P(x1-10+i*4,48+(i%2)*3,4,3,"#ff6924");break;
 case "laser":L(x0,y-6,x1,y-6,"#f7c942",7);L(x0,y-4,x1,y-4,"#fffde0",3);ring(x1,y,10+life*8,12,"#fff19d",2);break;
 case "dark":case "shadow":for(let k=0;k<5;k++)for(let i=0;i<25;i++){const a=i*.29+k*1.26+life*5,r=2+i*.8;P(x1+Math.cos(a)*r,y+Math.sin(a)*r*.8,3,3,type==="shadow"?"#3e294d":"#24202e");}ring(x1,y,19,14,"#8462a7");break;
 case "sand":for(let i=0;i<70;i++){const x=x0+(x1-x0)*((i*37%100)/100),yy=y+Math.sin(i*1.7+life*14)*(7+i%15);P(x,yy,2+(i%3),2,i%3?"#d7ac6a":"#f7e0a4");}break;
 case "quake":for(let k=0;k<7;k++){const a=k*Math.PI*2/7;let x=x1,y0=y;for(let j=1;j<=4;j++){const nx=Math.round(x1+Math.cos(a)*j*7+(j%2)*3),ny=Math.round(y+Math.sin(a)*j*6);L(x,y0,nx,ny,"#a7ddf0",3);L(x,y0,nx,ny,"#f9ffff");x=nx;y0=ny;}}break;
 case "room":ring(mid,y,48,26,"#6ee5ff",2);ring(mid,y,46,24,"#c8fbff");slash("#b8f8ff",2);break;
 case "kick":L(x0,y+15,x1,y-7,"#e95029",5);projectile("#f47528","#ffe48a",7);break;
 case "goldfist":projectile("#ae6b13","#ffe58a",13);for(let i=0;i<5;i++)P(x1-8+i*4, y-10+(i%2)*4,3,3,"#fff2b5");ring(x1,y,10+life*13,7+life*8,"#d7a13c",2);break;
 case "shock":for(let k=0;k<3;k++)ring(x1,y,8+life*20+k*5,5+life*12+k*3,"#eff7ee",2);L(x0,y,x1,y,"#d6bd83",5);break;
 case "paw":{const x=x0+(x1-x0)*Math.min(1,life*1.6);ring(x,y+5,10,8,"#f6e5db",3);for(let i=0;i<4;i++)ring(x-9+i*6,y-7-(i%2)*3,3,4,"#fff6ed",2);break;}
 case "finger":L(x0,y-5,x1,y-5,"#e9c09c",2);ring(x1,y-5,8,6,"#f4e8d2",2);break;
 case "leopard":ring(x0,y,15,22,"#e7b44f",3);for(let i=0;i<12;i++)P(x0+Math.cos(i)*15,y+Math.sin(i)*20,3,3,"#654127");break;
 case "ice":for(let i=0;i<11;i++){const xx=x0+(x1-x0)*i/10,hh=7+i%4*5;L(Math.round(xx),y+8,Math.round(xx)+dir*3,y+8-hh,"#9fe8fa",4);L(Math.round(xx),y+8,Math.round(xx)+dir*3,y+8-hh,"#e7ffff");}break;
 case "thread":for(let i=0;i<10;i++)L(x0,y-18+i*4,x1,y+18-i*4,i%2?"#f3e8ee":"#e4a7cd");break;
 case "axes":slash("#e5e9e9",5,2);for(let i=0;i<2;i++)ring(x1,y-5+i*12,8,7,"#9bb6d0",2);break;
 case "hearts":for(let i=0;i<6;i++){const x=x0+(x1-x0)*(i+1)/6,yy=y-9+Math.sin(i*2+life*9)*12;P(x-5,yy,4,4,"#ef568e");P(x+1,yy,4,4,"#ef568e");P(x-5,yy+3,10,3,"#f37eaa");P(x-3,yy+6,6,2,"#f37eaa");P(x-1,yy+8,2,2,"#f8acc8");}break;
 case "stone":for(let i=0;i<8;i++){const xx=x1-12+(i%4)*6,yy=20+Math.floor(i/4)*10;P(xx,yy,6,10,"#92989d");L(xx,yy,xx+5,yy+8,"#555966");P(xx,yy,3,1,"#d5d6d5");}ring(x1,y,18,23,"#b3b5bf",2);break;
 case "heel":slash("#debed3",4);ring(x1,y,10,8,"#ffccda",3);break;
 case "gravity":for(let k=0;k<4;k++)ring(x1,48,8+k*9,4+k*3,k%2?"#bca2f0":"#7446b9",2);for(let i=0;i<9;i++)L(x1-16+i*4,8,x1-16+i*4,44,"#8659ca");break;
 case "meteor":{const xx=x1-dir*(1-life)*22,yy=6+life*32;for(let i=0;i<9;i++)P(xx-dir*i,yy-i*2,8,5,"#e87e48");P(xx-6,yy-4,14,12,"#765253");P(xx-3,yy-3,7,6,"#ac8273");ring(x1,48,12+life*8,5,"#f4b28b",2);break;}
 case "vines":for(let k=0;k<6;k++){let xx=x0,yy=44-k*4;for(let i=1;i<12;i++){let nx=Math.round(x0+(x1-x0)*i/11),ny=Math.round(44-k*4+Math.sin(i*.8+k)*7);L(xx,yy,nx,ny,"#3e6943",3);P(nx,ny-3,5,3,"#7ba951");xx=nx;yy=ny;}}break;
 case "hydra":case "venom":case "poison":{const col=type==="venom"?"#c32644":"#7744a8",lite=type==="venom"?"#ff6b78":"#c48ee9";for(let k=0;k<(type==="hydra"?3:5);k++){let xx=x0,yy=35;for(let i=1;i<=12;i++){const nx=Math.round(x0+(x1-x0)*i/12),ny=Math.round(y+Math.sin(i*.5+k)*9+(k-2)*4);L(xx,yy,nx,ny,col,4);xx=nx;yy=ny;}P(xx-3,yy-3,8,7,col);P(xx+dir*2,yy-2,2,2,lite);}for(let i=0;i<12;i++)P(x1-12+(i*7)%25,45+i%5,2,3,lite);break;}
 case "bluebolt":case "amaru":lightning("#429fee","#f0fcff");if(type==="amaru"){ring(x0,y,16,23,"#c6f7ff",3);ring(x0,y,19,25,"#4288d8",2);}break;
 case "staff":L(x0,y+10,x1,y-12,"#c08f39",4);L(x0,y+10,x1,y-12,"#ffdf79",2);break;
 case "mochi":{const x=Math.round(x0+(x1-x0)*life);L(x0,y,x,y,"#d9cbb8",8);P(x-7,y-8,15,15,"#f1e9d9");for(let i=0;i<4;i++)P(x-6+i*4,y-7,1,6,"#b4a995");break;}
 case "trident":L(x0,y+6,x1,y-6,"#9b664b",3);for(let i=-1;i<=1;i++)L(x1-dir*12,y-6+i*5,x1,y-6+i*5,"#e8e5e2",2);break;
 case "foresight":for(let i=0;i<3;i++){ring(x0-dir*i*8,y,7,14,"#dd596b",2);L(x0-dir*i*8-7,y,x0-dir*i*8+7,y,"#f4b3b7");}break;
 case "shadowcut":for(let i=0;i<9;i++){const x=x1+(x0-x1)*i/8,yy=y+11+Math.sin(i*.8)*5;P(x,yy,5,3,"#31233e");}ring(x1,y+9,12,5,"#725581",2);
 case "scissors":L(x0,y+12,x1,y-14,"#c7cdd5",4);L(x0,y-14,x1,y+12,"#e9edf1",4);ring(mid,y,5,5,"#8c7598",2);break;
 case "doppel":{const sp=render("moria",false,false,"doppel").c;ctx.drawImage(sp,Math.round(x0+(x1-x0)*life)-16,12);break;}
 case "bats":for(let i=0;i<12;i++){const xx=Math.round(x0+(x1-x0)*((i*31%100)/100)),yy=Math.round(y+Math.sin(i*1.7+life*12)*18);P(xx-4,yy-2,3,2,"#282037");P(xx+1,yy-2,3,2,"#282037");P(xx-2,yy,4,3,"#282037");P(xx-1,yy-1,2,1,"#a48aa8");}break;
 case "asgard":for(let i=0;i<10;i++){const a=i*Math.PI/5;L(Math.round(x0+Math.cos(a)*23),Math.round(y+Math.sin(a)*24),x0,y,"#33243f",3);}ring(x0,y,17,25,"#826096",2);break;
 case "flameguard":ring(x0,y,16,23,"#f78c44",3);ring(x0,y,14,21,"#ffe1a0",2);break;
 case "bite":{const xx=x1;for(let i=0;i<8;i++){P(xx-16+i*4,y-12,3,7,"#e7e4d1");P(xx-16+i*4,y+7,3,7,"#e7e4d1");}ring(xx,y,20,15,"#3a5861",3);break;}
 case "tail":slash("#6bafc1",6);ring(x1,y+8,12,7,"#b6e4e9",3);break;
 case "wave":for(let i=0;i<30;i++){const xx=x0+(x1-x0)*i/29,yy=y+Math.sin(i*.4+life*6)*10;P(xx,yy,4,13,"#397f9f");P(xx,yy-2,4,3,"#b1e5e9");}break;
 default:break;
 }
 ctx.globalAlpha=1;
}
function playEffect(host,type,dir=1){
 if(!type||!host)return;
 const c=document.createElement("canvas");c.width=128;c.height=64;c.className="canon-sd-fx";c.setAttribute("aria-hidden","true");
 c.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:4";
 host.append(c);const g=c.getContext("2d"),reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(reduced){paintEffect(g,type,.45,dir);setTimeout(()=>c.remove(),280);return;}
 const start=performance.now();function frame(now){if(!c.isConnected)return;const t=(now-start)/420;if(t>=1){c.remove();return;}paintEffect(g,type,t,dir);requestAnimationFrame(frame);}requestAnimationFrame(frame);
}
function transformationFor(id,effect){const map={lucci:{leopard:"leopard"},ryokugyu:{vines:"forest"},magellan:{hydra:"hydra",venom:"venom"},enel:{amaru:"amaru"},moria:{asgard:"asgard"},wani:{hydra:"poison",poison:"poison"},katakuri:{mochi:"mochi"}};return map[id]?.[effect]||null;}
function seaVariant(){const a=new Uint32Array(1);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(a);else a[0]=Date.now()>>>0;return seaForms[a[0]%seaForms.length];}
globalThis.CanonSD=Object.freeze({list:Object.freeze([...ids.values()]),resolve,isCollective,combatName,encounterId,canEncounter,recordDefeat,DEFEAT_COOLDOWN,npcId,shanksPlayerId,kidForm,render,copy,variantFor,variants,seaForms,seaVariant,transformationFor,effectFor,moves,paintEffect,playEffect,width:W,height:H});
})();
