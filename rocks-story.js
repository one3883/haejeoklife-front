/* 록스 D. 지벡 전용 스토리. 원작 기반 연대 및 게임 창작 IF. */
(function(root,factory){const value=factory();if(typeof module!=="undefined"&&module.exports)module.exports=value;else root.RocksStory=value;})(globalThis,function factory(){
"use strict";
const c=(label,effect={},extra={})=>({label,effect,...extra});
const n=(id,age,place,title,body,extra={})=>({id:"rocks_"+id,age,place,title,body,...extra});
const b=(foe,level,target=.55)=>({foe,level,target,nonlethal:true});
const H="하치노스",G="갓 밸리",E="엘바프",M="성지 마리조아",S="신세계 근해";
const cast={
whitebeard:{name:"에드워드 뉴게이트",age:20,power:96,job:"해적",canonId:"whitebeard"},
shiki:{name:"시키",age:23,power:91,job:"해적",canonId:"shiki"},
ochoku:{name:"왕직",age:26,power:78,job:"해적",canonId:"ochoku"},
john:{name:"캡틴 존",age:25,power:76,job:"해적",canonId:"john"},
silveraxe:{name:"은부",age:25,power:78,job:"해적",canonId:"silveraxe"},
bigmom:{name:"샬롯 링링",age:21,power:95,job:"해적",gender:"여성",canonId:"bigmom"},
kaido:{name:"카이도",age:15,power:86,job:"해적",canonId:"kaido"},
harald:{name:"하랄드",age:100,power:110,job:"엘바프의 왕",race:"거인족",canonId:"harald"},
loki:{name:"로키",age:28,power:105,job:"해적",race:"거인족",canonId:"loki"}
};
const train=[c("이클립스를 휘두르며 검술을 단련한다",{sword:8,combat:5,health:-3}),c("패기의 흐름을 가다듬는다",{arm:6,obs:4,king:6,combat:3}),c("동료와 휴식한다",{health:15,bond:4,unity:3})];
const nodes=[
n("child",7,G,"데비 일족의 아이","바다를 바라보며 가족에게 일족의 이름을 함부로 드러내지 말라는 가르침을 듣는다. 어린 시절은 게임에서 창작한 이야기다.",{choices:[c("검을 잡고 강해지기로 한다",{sword:5,combat:4}),c("일족의 이야기를 더 듣는다",{knowledge:5,will:5})]}),
n("child_training",10,G,"목검을 쥔 아이","또래 아이들과 겨루며 힘을 기른다.",{choices:[c("매일 검을 휘두른다",{sword:5,combat:3,health:-2}),c("달리기와 맨손 수련을 한다",{martial:5,combat:4}),c("어른들의 항해 이야기를 듣는다",{knowledge:5,will:3})]}),
n("dream",12,G,"세계의 왕","누구도 자신의 운명을 정하지 못할 세상을 꿈꾼다.",{choices:[c("세계의 왕이 되겠다고 맹세한다",{will:10,king:3}),c("가족부터 지킬 힘을 얻겠다",{family:10,combat:5})]}),
n("teen_training",15,G,"섬을 떠날 준비","거친 바다에서 살아남을 힘이 필요하다.",{choices:[c("검술을 다듬는다",{sword:6,combat:4}),c("기척을 느끼는 수련을 한다",{obs:5,combat:3}),c("몸을 단련한다",{martial:6,combat:4,health:5})]}),
n("departure",18,S,"록스 D. 지벡","데비라는 이름을 숨기고 록스 D. 지벡으로 바다에 나선다.",{career:true,effect:{combat:16,sword:16,arm:15,obs:10,king:15,money:1500000}}),
n("sword",19,S,"검사 록스","검과 패기를 하나로 다듬는다. 이클립스는 당신의 상징이다.",{choices:train}),
n("first_raid",19,S,"첫 번째 약탈","작은 해적선이 항로를 막는다. 이제는 이름 없는 해적이 아니다.",{battle:b("신참 해적 선장",37,.72),optional:true,win:"해적선을 제압해 보물과 항해 물자를 확보했다.",effect:{money:600000,bounty:1800000,combat:4}}),
n("fruit",20,S,"기묘한 열매","해적에게서 빼앗은 악마의 열매가 눈앞에 놓여 있다. 원작과 다른 힘을 선택할 수도 있다.",{choices:[c("검과 패기만으로 나아간다",{sword:6,king:4}),c("[IF] 악마의 열매를 먹는다",{fruitMastery:8},{fruit:true,if:"악마의 열매 능력자가 됨"})]}),
n("storm",21,S,"폭풍을 가르는 항해","거센 바람 속에서 돛이 찢어지고 배가 흔들린다.",{choices:[c("직접 돛을 붙잡고 항해한다",{combat:3,health:-5,will:4}),c("안전한 항로를 찾는다",{knowledge:5,obs:3}),c("항구에서 배를 수리한다",{money:-150000,health:10})]}),
n("pirate_tavern",21,S,"항구의 술집","떠돌이 해적과 선원들이 술집에 모여 보물 소문을 나눈다.",{choices:[c("보물 소문을 사들인다",{money:-80000,knowledge:4},{flag:"treasureClue"}),c("해적들과 주먹을 겨룬다",{combat:4,martial:4,health:-3}),c("하룻밤 푹 쉰다",{health:12,happiness:4})]}),
n("treasure",22,S,"해적의 보물 지도","항구에서 들은 이야기와 오래된 지도를 대조한다.",{choices:[c("직접 보물을 찾는다",{health:-3},{treasure:true}),c("지도를 다른 해적에게 판다",{money:220000,knowledge:2})]}),
n("early_navy",22,S,"해군 순찰선과의 조우","당신을 쫓는 해군 장교가 앞을 막는다.",{battle:b("해군 대위",49,.68),optional:true,win:"순찰선을 따돌리고 이름을 알렸다.",effect:{combat:4,bounty:6000000,money:350000}}),
n("early_haki",23,S,"패기의 벽","강자를 상대하려면 힘만으로는 부족하다.",{choices:[c("무장색과 검술을 단련한다",{arm:8,sword:6,combat:4,health:-3}),c("견문색과 패왕색을 단련한다",{obs:7,king:6,combat:3}),c("실전 감각을 기른다",{combat:6,martial:4,health:-4})]}),
n("early_supply",23,S,"다음 항해를 위한 준비","해군과 세계정부의 동향을 듣는다. 성지로 향하기 전 준비를 한다.",{choices:[c("식량과 약을 준비한다",{money:-200000,health:15}),c("정보를 수집한다",{knowledge:6,will:3}),c("마지막 검술 수련을 한다",{combat:4,sword:4,king:3})]}),
n("reverie",24,M,"레벨리의 침입자","세계회의가 열리는 성지에 침입한다. 해군의 최고 전력이 길을 가로막는다.",{battle:b("해군 대장",76,.72),win:"해군 대장을 제압하고 성지 깊숙이 들어갔다.",effect:{combat:9,bounty:300000000}}),
n("harald",24,M,"거대한 왕과의 만남","엘바프의 왕 하랄드와 검을 맞댄 뒤 서로의 야망을 알게 된다.",{choices:[c("그를 동등한 친구로 대한다",{harald:25,bond:4}),c("거인의 힘을 탐낸다",{harald:10,will:5})]}),
n("imu_first",24,M,"꽃의 방에 있는 왕","텅 빈 옥좌 뒤에 숨겨진 존재와 마주한다. 세계의 왕이 되겠다는 도전을 남긴다.",{tags:["imu"],choices:[c("데비 존스의 이름을 언급한다",{will:10,knowledge:8}),c("살아 돌아갈 길부터 확보한다",{health:10,knowledge:5})]}),
n("tribute",25,S,"세계정부의 적","천상금을 운반하는 함대가 나타났다.",{battle:b("천상금 호위 함대",65,.75),win:"함대를 격퇴하고 군자금을 확보했다.",effect:{money:9000000,bounty:250000000}}),
n("davy_intro",26,S,"데비 백 파이트","강자들이 모이는 해적의 승부를 이용해 실력 있는 선원을 영입하기로 한다.",{effect:{will:4,unity:5}}),
n("davy_whitebeard",26,S,"흰수염과의 승부","뉴게이트와 승부를 벌인다. 이기면 그를 동료로 맞이한다.",{battle:b("에드워드 뉴게이트",77,.65),recruit:"whitebeard",optional:true,win:"뉴게이트가 록스 해적단에 합류한다."}),
n("davy_games",26,S,"데비 백 파이트 — 해적의 승부","해상 경주와 깃발 쟁탈전으로 상대 해적단과 기선을 겨룬다. 승부의 결과는 이후 결투에도 영향을 준다.",{choices:[c("해상 경주와 깃발 쟁탈전에 도전한다",{},{challenge:"davy"}),c("미니게임 대신 결투를 준비한다",{sword:3,combat:2})]}),
n("davy_shiki",27,S,"금사자 시키","하늘을 지배하려는 검사 시키와 데비 백 파이트를 벌인다.",{battle:b("시키",79,.62),recruit:"shiki",optional:true,win:"시키가 승부의 결과를 받아들였다."}),
n("davy_ochoku",27,S,"왕직의 선택","왕직이 당신의 야망과 보물을 저울질한다.",{choices:[c("약탈품의 지분을 약속한다",{money:-1000000,unity:5},{join:"ochoku"}),c("힘으로 복종시킨다",{unity:-5,will:5},{join:"ochoku"})]}),
n("davy_john",28,S,"보물을 탐하는 해적","캡틴 존과 은부가 새로운 기회를 노리고 다가온다.",{choices:[c("캡틴 존을 맞이한다",{unity:3},{join:"john"}),c("은부를 맞이한다",{combat:3},{join:"silveraxe"})]}),
n("davy_second",28,S,"남은 강자의 제안","캡틴 존과 은부 중 아직 동료가 되지 않은 해적에게도 자리를 내어 줄 수 있다.",{choices:[c("남은 강자도 영입한다",{unity:3},{remainingRecruit:true}),c("지금의 동료들과 출항한다",{will:3})]}),
n("hachinosu",28,H,"해적섬 하치노스","해적들이 지배하는 섬의 보물과 거점을 차지하기 위한 전투에 나선다.",{battle:b("하치노스의 해적 연합",82,.68),win:"해적섬을 차지하고 록스 해적단의 깃발을 올렸다.",claim:true,effect:{money:12000000,bounty:400000000,unity:8}}),
n("ship",28,H,"록스의 분노호","본거지와 기함이 생겼다. 이제 해적단의 이름이 바다에 울려 퍼진다.",{effect:{health:15,unity:5},ship:true}),
n("development",29,H,"해적섬 건설","앞으로의 전쟁에 대비해 하치노스를 발전시킨다. 기존 섬 건설 보드에서 시설을 배치하거나 이번 기회를 넘길 수 있다.",{grid:true,choices:[c("섬의 발전 계획을 마치고 출항한다",{health:8})]}),
n("base_upgrade",29,H,"해적섬의 세 가지 계획","하치노스에 록스 해적단만의 특별 시설을 마련할 수 있다.",{choices:[c("해적단 본부를 건설한다",{money:-1200000,unity:8},{facility:"headquarters",cost:1200000}),c("보물 창고를 건설한다",{money:-900000},{facility:"vault",cost:900000}),c("정보 거래소를 건설한다",{money:-1000000,knowledge:6},{facility:"intel",cost:1000000}),c("자금을 아껴 둔다",{})]}),
n("harald_drink",30,E,"두 왕의 술잔","하랄드와 술을 마시며 서로의 꿈을 이야기한다.",{tags:["Harald"],choices:[c("하랄드의 백성을 지키겠다는 뜻을 존중한다",{harald:12,bond:4},{flag:"haraldRespect"}),c("세계의 왕이 되겠다는 야망을 이야기한다",{harald:5,will:6})]}),
n("harald_spar",30,E,"거인의 검과 이클립스","하랄드와 서로의 패기를 겨루는 대련을 한다.",{tags:["Harald"],choices:[c("패왕색을 두른 검을 겨룬다",{harald:8,sword:6,king:6,combat:3,health:-4}),c("서로의 검술을 가르쳐 준다",{harald:10,sword:5,arm:4})]}),
n("harald_offer",30,E,"엘바프의 왕에게","하랄드에게 함께 세계를 뒤집자고 제안한다. 그는 백성들의 미래를 생각하고 있다.",{choices:[c("친구로서 그의 뜻을 존중한다",{harald:20}),c("[IF] 엘바프와의 동맹을 설득한다",{harald:10},{haraldOffer:true})]}),
n("loki_child",31,E,"왕자 로키","어린 로키가 당신을 동경한다. 아직 그에게 해적의 자리를 줄 수는 없다.",{choices:[c("강해져서 다시 만나자고 한다",{loki:25,will:4}),c("왕국을 소중히 여기라고 말한다",{loki:10,harald:5})]}),
n("loki_training",31,E,"작은 거인의 도전","로키가 당신의 검을 따라 하려 한다. 아직 어린 왕자에게 힘의 의미를 알려준다.",{choices:[c("강함은 지키기 위한 것이라고 가르친다",{loki:12,harald:5,bond:3}),c("넘어질 때마다 일어서게 한다",{loki:10,will:3})]}),
n("bigmom",32,H,"샬롯 링링","링링이 강대한 해적단에 관심을 보인다.",{choices:[c("서로의 야망을 인정한다",{unity:8},{join:"bigmom"}),c("선장에게 복종할 것을 요구한다",{unity:-8},{join:"bigmom"})]}),
n("kaido",33,H,"젊은 카이도","전쟁터를 전전하던 젊은 카이도가 해적단에 들어온다.",{choices:[c("힘을 인정하고 동료로 맞는다",{unity:5},{join:"kaido"}),c("더 강해지라고 시험한다",{combat:5,unity:1},{join:"kaido"})]}),
n("whitebeard_conflict",33,H,"흰수염의 반발","뉴게이트는 무고한 사람들의 마을을 약탈하자는 제안에 반대한다.",{requiresCrew:"whitebeard",tags:["whitebeard"],choices:[c("그의 뜻을 존중하고 다른 목표를 찾는다",{unity:4},{crew:"whitebeard",loyalty:18}),c("선장의 명령을 따르라고 한다",{unity:-8,will:4},{crew:"whitebeard",loyalty:-35,leaveAt:35})]}),
n("shiki_conflict",33,H,"금사자의 야망","시키는 자신이 더 많은 함선을 지휘해야 한다고 요구한다.",{requiresCrew:"shiki",tags:["shiki"],choices:[c("함대 일부의 지휘권을 맡긴다",{unity:4},{crew:"shiki",loyalty:15}),c("검을 겨뤄 위계를 정한다",{combat:3,sword:3,unity:-3},{crew:"shiki",loyalty:-18,leaveAt:30})]}),
n("john_conflict",34,H,"사라진 보물","캡틴 존이 약탈품 일부를 숨겼다는 소문이 돈다.",{requiresCrew:"john",choices:[c("정당한 몫을 정하고 장부를 관리한다",{unity:5},{crew:"john",loyalty:10}),c("보물을 회수하고 공개적으로 경고한다",{money:400000,unity:-4},{crew:"john",loyalty:-30,leaveAt:35})]}),
n("ochoku_conflict",34,H,"해적섬의 지배권","왕직은 하치노스에서 독자적인 권한을 달라고 요구한다.",{requiresCrew:"ochoku",choices:[c("항구와 방어를 맡긴다",{unity:6},{crew:"ochoku",loyalty:15}),c("모든 권한을 선장에게 집중한다",{unity:-5,will:4},{crew:"ochoku",loyalty:-30,leaveAt:35})]}),
n("quarrel",34,H,"최강이 모인 갑판","강자들이 모였지만 약탈품과 서열을 두고 다툼이 끊이지 않는다.",{tags:["Rocks Pirates","island_"+H],choices:[c("힘으로 질서를 잡는다",{combat:4,unity:-5,will:6}),c("보물을 나누고 각자의 목표를 존중한다",{money:-1500000,unity:18}),c("공동의 적을 제시한다",{unity:10,knowledge:4})]}),
n("kaido_spar",35,H,"카이도의 도전","젊은 카이도가 선장의 실력을 확인하고 싶다며 대련을 신청한다.",{requiresCrew:"kaido",tags:["kaido"],choices:[c("패왕색을 겨루며 가르쳐 준다",{combat:4,king:5,health:-4},{crew:"kaido",loyalty:15}),c("실전에서 증명하라고 돌려보낸다",{unity:-3},{crew:"kaido",loyalty:-18,leaveAt:35})]}),
n("bigmom_conflict",35,H,"링링의 왕국","링링은 언젠가 자신의 나라를 건설하겠다고 이야기한다.",{requiresCrew:"bigmom",tags:["bigmom"],choices:[c("각자의 야망을 인정한다",{unity:5},{crew:"bigmom",loyalty:15}),c("독립은 허용할 수 없다고 한다",{unity:-6,will:4},{crew:"bigmom",loyalty:-35,leaveAt:35})]}),
n("training",35,H,"해적왕 이전의 강자","록스의 검과 패기가 절정으로 향한다.",{choices:train}),
n("shakky",38,H,"샤쿠야쿠의 술집","쿠자 해적단을 떠난 샤쿠야쿠가 하치노스에서 술집을 연다.",{choices:[c("술집 건설을 돕는다",{money:-650000,unity:12,bond:5},{cost:650000}),c("동료들이 쉴 장소로 남겨 둔다",{happiness:10,unity:5})]}),
n("base_patrol",38,H,"발전한 해적섬","하치노스에서 준비한 시설을 점검한다. 훈련장, 조선소, 방어시설과 특별 시설이 앞으로의 항해에 도움이 된다.",{choices:[c("전력과 물자를 점검한다",{},{baseReview:true}),c("동료들과 축배를 든다",{health:8,happiness:5,unity:5},{baseReview:true})]}),
n("roger",38,S,"로저 해적단과의 충돌","골 D. 로저의 해적단과 마주친다. 서로 양보할 뜻이 없다.",{battle:b("골 D. 로저",101,.49),optional:true,win:"로저와 치열한 승부를 벌여 우위를 점했다.",effect:{combat:5,sword:5}}),
n("fruit_search",39,H,"두 열매의 단서","세계정부에 맞설 힘을 얻기 위해 전설적인 열매의 행방을 찾는다.",{choices:[c("전설의 기록을 조사한다",{knowledge:10,will:5}),c("강대한 동료를 더 단련시킨다",{unity:8,combat:5})]}),
n("fruit_clues",39,H,"전설의 기록","특별한 열매 두 개와 역사에 관한 단서를 더 조사한다.",{choices:[c("정보상과 고대 기록을 조사한다",{knowledge:5},{clue:true}),c("동료들의 전력을 우선한다",{unity:5,combat:3})]}),
n("eris",40,G,"아내 에리스","세상의 눈을 피해 에리스와 가족을 이룬다.",{familyNpc:"eris",choices:[c("가족과 함께할 시간을 만든다",{family:20,happiness:10}),c("가족을 숨기기 위한 준비를 한다",{family:12,knowledge:5})]}),
n("eris_day",40,G,"해적이 아닌 남편","에리스와 잠시 조용한 일상을 보낸다. 가족과 함께할 때만큼은 해적단의 선장이 아니다.",{choices:[c("함께 식사를 준비한다",{family:8,happiness:6}),c("가족의 안전을 위한 자금을 남긴다",{family:5,money:-300000},{flag:"familyFunds",cost:300000})]}),
n("teach",40,G,"아들 티치","작은 아이가 태어났다. 데비 일족의 피를 잇는 아들을 지키기로 한다.",{tags:["Rocks Family","island_"+G],familyNpc:"teach",effect:{family:12,happiness:8}}),
n("teach_promise",41,G,"아버지의 약속","작은 티치가 당신의 손가락을 잡는다. 다음 항해에서도 돌아오겠다고 약속한다.",{tags:["Rocks Family","island_"+G],choices:[c("가족에게 반드시 돌아오겠다고 약속한다",{family:8,will:4},{flag:"familyPromise"}),c("데비 일족의 이름을 기억하라고 이야기한다",{family:5,knowledge:4})]}),
n("hideout",41,G,"가족의 은신처","세계정부의 감시가 심해진다. 가족이 피할 곳과 탈출선을 마련할 수 있다.",{choices:[c("은신처와 탈출선에 투자한다",{money:-1200000,family:8},{flag:"hideout",cost:1200000}),c("믿을 만한 동료에게 가족을 부탁한다",{family:5},{flag:"familyEscort"}),c("직접 지키겠다고 한다",{will:6})]}),
n("harald_duel",41,E,"왕의 선택","세계정부와 엘바프 사이의 문제로 하랄드와 대립한다.",{choices:[c("친구의 결정을 받아들인다",{harald:12}),c("[IF] 세계정부의 속셈을 함께 밝혀낸다",{harald:15,knowledge:8},{haraldOffer:true}),c("검으로 결판을 내자고 한다",{harald:-18,combat:6})]}),
n("kidnap",41,H,"사라진 샤쿠야쿠","샤쿠야쿠가 납치되고 해적섬의 보물까지 사라졌다. 해적단은 격분한다.",{effect:{unity:8,happiness:-8}}),
n("secret",42,E,"데비의 피","에리스와 티치가 갓 밸리에 숨어 있다. 세계정부가 그곳을 노리고 있다는 사실을 하랄드에게 털어놓는다.",{choices:[c("가족 구출을 최우선으로 한다",{family:20,harald:5}),c("이무를 쓰러뜨릴 계획까지 세운다",{will:15,knowledge:5})]}),
n("harald_valley",42,E,"친구에게 보내는 마지막 부탁","갓 밸리로 출항하기 전 하랄드에게 도움을 요청할 수 있다.",{tags:["Harald"],choices:[c("하랄드에게 함께 가자고 부탁한다",{},{haraldAssist:true}),c("엘바프와 백성을 지켜 달라고 한다",{harald:6,will:4})]}),
n("valley",42,G,"갓 밸리로","해적단은 보물을 노리지만 당신의 진짜 목적은 가족을 구하는 것이다.",{choices:[c("가족을 먼저 찾아 나선다",{family:18,unity:-4}),c("선원들을 조직해 함께 움직인다",{unity:14,family:6})]}),
n("valley_plan",42,G,"갓 밸리 — 선원들의 작전","가족, 보물, 동료 중 무엇을 먼저 지킬지 결정한다. 한정된 시간에 모든 것을 확보하기는 어렵다.",{choices:[c("가족의 퇴로를 먼저 확보한다",{family:8},{flag:"valleyRescue"}),c("보물을 확보해 군자금을 마련한다",{money:1800000},{flag:"valleyTreasure"}),c("동료들의 힘을 한곳에 모은다",{unity:6},{flag:"valleyCrew"})]}),
n("valley_support",42,G,"록스 해적단의 선택","함께한 시간과 갈등의 결과가 드러난다. 신뢰하는 선원은 마지막까지 곁에 남는다.",{tags:["Rocks Pirates","island_"+G],choices:[c("동료들에게 협공을 요청한다",{},{rally:true}),c("동료들을 탈출시키고 혼자 나선다",{will:7},{flag:"soloValley"})]}),
n("knights",42,G,"신의 기사단","가족이 있는 방향을 신의 기사단이 가로막는다.",{battle:b("신의 기사단",108,.55),win:"기사단의 포위망을 돌파했다.",effect:{combat:5,health:6}}),
n("rescue",42,G,"에리스와 티치","혼란 속에 가족을 발견한다. 안전한 곳으로 보낼 기회가 찾아온다.",{tags:["Rocks Family","island_"+G],choices:[c("가족을 먼저 탈출시킨다",{family:25,health:-6},{rescue:true}),c("가족을 지키며 이무에게 향한다",{family:8,will:10},{rescue:true})]}),
n("rescue_second",42,G,"가족의 행방","첫 구출 시도에서 가족을 안전한 곳으로 옮기지 못했다. 마지막 기회다.",{when:"familyMissing",choices:[c("믿을 수 있는 동료와 다시 찾아 나선다",{health:-5,family:4},{rescue:true,secondRescue:true}),c("가족이 스스로 피신하기를 바라며 길을 연다",{will:5})]}),
n("garling",42,G,"피거랜드 갈링","갈링이 데비 일족을 추격한다. 그의 앞을 가로막는다.",{battle:b("피거랜드 갈링",112,.46),optional:true,win:"갈링을 물러서게 해 가족의 퇴로를 확보했다.",effect:{family:12,will:5}}),
n("reversi",42,G,"도미 리버시","새턴을 통해 나타난 이무가 당신의 의지를 뒤집으려 한다.",{tags:["imu"],choices:[c("원작대로 악마화에 휩쓸린다",{}, {demon:true}),c("[IF] 패왕색으로 자아를 지킨다",{}, {resist:true})]}),
n("demon",42,G,"악마가 된 록스","자신의 의지와 무관하게 몸이 움직인다. 로저와 가프가 당신을 막아선다.",{when:"demon",battle:b("로저와 가프",127,.30),optional:true,win:"두 사람을 밀어내고 정신을 되찾으려 버텼다.",demonFight:true}),
n("last",42,G,"마지막 의지","조종에서 벗어났지만 몸은 움직이기 어렵다. 갈링 일행이 접근한다.",{when:"demon",choices:[c("원작의 운명을 받아들인다",{}, {death:true}),c("[IF] 마지막 힘으로 탈출한다",{}, {escape:true})]}),
n("alliance",42,G,"공동의 적","자아를 지켜낸 당신 앞에 로저와 가프가 있다. 잠시 싸움을 멈추고 이무에게 맞설 수 있다.",{when:"resisted",choices:[c("[IF] 로저와 가프에게 협력을 제안한다",{will:10},{alliance:true}),c("자신의 힘으로 이무에게 맞선다",{combat:6})]}),
n("imu_valley",42,G,"이무의 지배를 거부하다","마지막 힘을 모아 이무의 영향에서 벗어나려 한다.",{when:"resisted",battle:b("이무",126,.32),optional:true,win:"이무의 힘을 밀어내고 탈출할 틈을 만들었다.",imuFight:true}),
n("reunite",42,S,"생존자들의 소식","갓 밸리를 벗어난 후, 가족의 행방을 확인한다.",{when:"survived",choices:[c("가족이 있는 곳을 찾는다",{family:5},{reunite:true}),c("살아남은 동료들을 먼저 모은다",{unity:6},{reunite:true})]}),
n("survive",42,S,"살아남은 록스","갓 밸리에서 살아남았다. 세계정부는 당신을 죽은 사람으로 기록하려 한다. 이 이후는 게임 창작 IF다.",{when:"survived",choices:[c("가족과 조용히 살아간다",{family:20},{retire:true}),c("해적단을 재결성한다",{unity:12},{if:"록스 해적단 재건"}),c("새로운 동료를 찾아 홀로 출항한다",{will:12},{disband:true,if:"독자적인 재출항"})]}),
n("rebuild",43,H,"부활한 해적단","하치노스에 돌아와 남은 동료와 새로운 세력을 모은다.",{when:"survived",unless:"soloDeparture",choices:[c("옛 동료를 설득한다",{unity:20,money:5000000},{rebuild:true}),c("새로운 함대를 꾸린다",{unity:8,money:8000000})]}),
n("crew_future",43,H,"각자의 시대","갓 밸리 이후 선원들은 자신의 미래를 결정하려 한다.",{when:"survived",unless:"soloDeparture",choices:[c("충성하는 동료들과 연합을 유지한다",{unity:6},{crewFuture:"union"}),c("각자의 해적단을 인정하고 동맹을 맺는다",{will:4},{crewFuture:"independent"})]}),
n("harald_future",44,E,"끝나지 않은 우정","하랄드가 세계정부와 다시 협상하려 한다. 그의 운명에 개입할 기회가 생겼다.",{when:"survived",choices:[c("세계정부와의 거래를 말린다",{harald:20},{haraldOffer:true}),c("친구의 선택을 존중한다",{harald:8})]}),
n("harald_fate",45,E,"왕을 향한 검은 손","세계정부와의 거래가 하랄드의 자유를 위협한다. 친구를 지키려면 지금 결단해야 한다.",{when:"survived",tags:["Harald"],choices:[c("[IF] 하랄드와 함께 세계정부의 거래를 끊는다",{will:5},{haraldSave:true}),c("엘바프의 결정에 개입하지 않는다",{harald:-3},{flag:"haraldIndependent"})]}),
n("road_search",50,S,"마지막 섬의 단서","새로 모은 동료들과 마지막 섬의 항로를 찾는다.",{when:"survived",choices:[c("고대 문자와 항로의 기록을 모은다",{knowledge:8},{clue:true}),c("군자금을 사용해 정보망을 확장한다",{money:-1500000,knowledge:5},{clue:true,cost:1500000}),c("세력 확장에 집중한다",{combat:4,unity:4})]}),
n("roger_rival",54,S,"마지막 섬을 향한 경쟁","로저가 마지막 섬을 향해 나아간다. 세계의 왕이라는 꿈을 향해 당신도 움직인다.",{when:"survived",battle:b("골 D. 로저",120,.43),optional:true,win:"로저와의 경쟁에서 우위를 점했다.",effect:{knowledge:8,combat:4}}),
n("laugh_tale",55,S,"IF — 마지막 섬을 향한 도전","로저보다 먼저 마지막 섬에 도달할 수 있는 기회가 왔다. 지금까지 모은 단서와 지식이 필요하다.",{when:"survived",choices:[c("모은 단서를 이용해 마지막 섬을 찾는다",{},{laughTale:true}),c("로저와의 경쟁을 포기하고 자신의 길을 간다",{will:4})]}),
n("roger_era",56,H,"대해적시대의 개막","로저의 마지막 말이 전 세계를 흔든다. 새로운 해적들이 바다로 나선다.",{when:"survived",news:"로저의 시대가 끝나고 대해적시대가 열리다 (록스 생존 IF)",choices:[c("해적들을 자신의 깃발 아래 모은다",{unity:15,bounty:500000000},{emperor:true}),c("세상의 변화부터 지켜본다",{knowledge:10})]}),
n("emperor_world",57,H,"달라진 바다의 세력도","록스와 옛 선원들의 독립 여부에 따라 바다의 세력 구도가 변한다.",{when:"survived",choices:[c("해적들의 새 질서를 확인한다",{},{worldReport:true})]}),
n("ohara",58,"오하라","오하라의 위기","학자들의 연구를 세계정부가 막으려 한다는 소식을 들었다.",{when:"survived",choices:[c("[IF] 학자들의 탈출을 돕는다",{knowledge:12,family:8},{if:"오하라 피난 지원"}),c("세계정부의 함대 움직임만 기록한다",{knowledge:8})]}),
n("teach_adult",60,H,"성장한 아들","성장한 티치는 아버지와는 다른 야망을 품고 있다.",{when:"survived",choices:[c("아들과 함께 항해한다",{family:15,unity:8},{teachCrew:true}),c("자신의 꿈을 찾도록 보내 준다",{family:5})]}),
n("teach_choice",62,H,"아버지와 아들의 야망","티치는 자신의 해적단과 특별한 힘을 원한다. 두 사람의 야망이 충돌할 수도 있다.",{when:"survived",choices:[c("티치와 함께 항해하며 야망을 조율한다",{family:5},{teachFuture:"ally"}),c("아들의 독립을 인정한다",{will:4},{teachFuture:"independent"}),c("아들의 위험한 계획을 막는다",{combat:3},{teachFuture:"rival"})]}),
n("teach_rival",62,H,"IF — 아버지에게 도전하는 티치","티치가 아버지의 뜻에 반발해 독자적인 세력을 만들고 도전한다.",{when:"teachRival",tags:["Teach"],battle:b("마샬 D. 티치",115,.45),optional:true,win:"아들의 도전을 받아내고 해적단의 분열을 막았다.",effect:{combat:3,family:6},teachDuel:true}),
n("loki_adult",63,E,"성장한 로키","거인이 된 로키는 자신의 힘과 왕국의 운명 사이에서 갈등한다.",{when:"survived",choices:[c("[IF] 로키에게 동료가 되자고 한다",{loki:10},{lokiOffer:true}),c("엘바프의 미래를 맡긴다",{harald:8})]}),
n("elbaf_news",64,E,"변화한 엘바프","하랄드와 로키의 선택이 엘바프의 미래를 바꾼다.",{when:"survived",choices:[c("엘바프의 미래를 확인한다",{},{elbafReport:true})]}),
n("luffy",78,S,"새 시대의 해적","밀짚모자를 쓴 젊은 해적이 새로운 바람을 일으킨다.",{when:"survived",choices:[c("새 세대가 갈 길을 지켜본다",{knowledge:10}),c("세계정부를 무너뜨릴 마지막 준비를 한다",{will:12,combat:5})]}),
n("luffy_encounter",78,S,"IF — 새로운 세대의 도전","밀짚모자를 쓴 젊은 해적 루피가 옛 시대의 전설을 만나러 온다.",{when:"survived",choices:[c("새 세대와 뜻을 나누고 세계정부에 맞선다",{will:5},{flag:"luffyAlliance"}),c("그의 강함을 직접 확인한다",{},{flag:"luffyDuel"})]}),
n("luffy_duel",78,S,"록스 대 루피","두 시대를 대표하는 해적들이 서로의 실력을 겨룬다.",{when:"luffyDuel",tags:["Luffy Battle"],battle:b("몽키 D. 루피",122,.42),optional:true,win:"새 시대의 해적과 겨루며 자신의 힘을 확인했다.",effect:{combat:3,king:5}}),
n("final_choice",80,H,"세계의 왕인가, 가족인가","수십 년 동안 품어 온 야망의 끝에서 남은 삶을 선택한다.",{when:"survived",choices:[c("마리조아에 마지막으로 도전한다",{will:8},{final:true}),c("가족과 함께 은퇴한다",{family:12},{retire:true}),c("끝나지 않은 항해를 계속한다",{}, {free:true})]}),
n("final_knights",80,M,"성지의 마지막 방어선","남은 동료들과 신의 기사단의 방어선을 돌파한다.",{when:"final",battle:b("신의 기사단",125,.46),win:"성지의 방어선을 돌파했다.",effect:{health:8,will:5}}),
n("final_imu",80,M,"세계의 왕을 건 최후의 결전","이무와 다시 만났다. 오랜 야망의 결말을 직접 결정할 마지막 승부다.",{when:"final",battle:b("이무",145,.25),optional:true,win:"이무의 지배를 끝내고 세계의 왕이라는 꿈을 이루었다.",finalBattle:true}),
n("ending",80,M,"새로운 세계","이무의 지배가 무너졌다. 새로운 질서의 첫날이 밝는다.",{when:"king",choices:[c("세계의 왕으로서 시대를 연다",{}, {king:true})]})
];
const LEGACY_IDS=["rocks_child","rocks_dream","rocks_departure","rocks_sword","rocks_fruit","rocks_reverie","rocks_harald","rocks_imu_first","rocks_tribute","rocks_davy_intro","rocks_davy_whitebeard","rocks_davy_shiki","rocks_davy_ochoku","rocks_davy_john","rocks_davy_second","rocks_hachinosu","rocks_ship","rocks_development","rocks_harald_offer","rocks_loki_child","rocks_bigmom","rocks_kaido","rocks_quarrel","rocks_training","rocks_shakky","rocks_roger","rocks_fruit_search","rocks_eris","rocks_teach","rocks_harald_duel","rocks_kidnap","rocks_secret","rocks_valley","rocks_knights","rocks_rescue","rocks_garling","rocks_reversi","rocks_demon","rocks_last","rocks_alliance","rocks_imu_valley","rocks_survive","rocks_rebuild","rocks_harald_future","rocks_roger_rival","rocks_roger_era","rocks_ohara","rocks_teach_adult","rocks_loki_adult","rocks_luffy","rocks_final_choice","rocks_final_knights","rocks_final_imu","rocks_ending"];
const ROUTE_REVISION=2;
const clamp=(x,a=0,z=100)=>Math.max(a,Math.min(z,Number(x)||0));
function createAdapter(A){
 const state=P=>P.story, active=P=>(P.npcs||[]).filter(x=>x.alive&&x.storyCrew&&!x.storyAway);
 function migrate(P){const s=state(P);if(!s||s.mode!=="rocks"||s.routeRevision===ROUTE_REVISION)return;if(!Number.isInteger(s.index)||s.index<0||s.index>LEGACY_IDS.length)return;const id=LEGACY_IDS[s.index];s.index=id?nodes.findIndex(n=>n.id===id):nodes.length;s.routeRevision=ROUTE_REVISION;}
 const cur=P=>{migrate(P);return nodes[state(P)?.index]||null;};
 const allowed=(s,node)=>(!node.when||!!s.worldState.events[node.when])&&(!node.unless||!s.worldState.events[node.unless])&&(!node.requiresCrew||s.worldState.companions[node.requiresCrew]?.present===true);
 const present=(P,id)=>active(P).find(x=>x.canonId===id);
 const loyalty=(P,id)=>state(P).worldState.companions[id]?.loyalty??65;
 function leave(P,id,reason){const x=present(P,id);if(!x)return false;x.storyAway=true;x.mapFollow=false;A.away?.(P,x,"rocks_disband",H);const d=state(P).worldState.companions[id]||={};d.present=false;d.independent=true;record(P,x.name+" — "+reason);sync(P);return true;}
 function facilities(P){const island=P.flags.islandActions?.islands?.[H]||{},tiles=island.grid?.tiles||Object.keys(island.buildings||{});const count=k=>tiles.filter(t=>t===k).length;const w=state(P).worldState.events;return {training:count("training"),guard:count("guard")+count("fortress"),shipyard:count("shipyard"),tavern:count("tavern")+(w.shakkyTavern?1:0),headquarters:w.facility==="headquarters",vault:w.facility==="vault",intel:w.facility==="intel"};}
 function support(P,node){const s=state(P),w=s.worldState.events,f=facilities(P),loyal=active(P).filter(x=>loyalty(P,x.canonId)>=70).length;let base=active(P).length*2+Math.round(s.unity/12)+(s.alliance?12:0)+(s.haraldJoined||w.haraldAssist?5:0);if(node?.id?.startsWith("rocks_davy"))base+=w.davyWon?7:w.davyLost?-3:0;if(node?.place===G||node?.place===M)base+=Math.min(5,f.guard*2+f.shipyard)+(w.valleyCrew?4:0)+(w.rallied?Math.min(8,loyal*2):0)+(w.luffyAlliance&&node.id.startsWith("rocks_final")?5:0)+(w.haraldSaved&&node.id.startsWith("rocks_final")?4:0);return clamp(w.soloValley&&node?.place===G?Math.round(base*.5):base,0,32);}
 function rescueOdds(P,second=false){const s=state(P),w=s.worldState.events;return clamp(.35+s.family*.004+(w.hideout?.14:0)+(w.familyFunds?.05:0)+(w.familyEscort?.06:0)+(w.valleyRescue?.10:0)+(w.haraldAssist?.06:0)+(w.rallied?.06:0)+(second?.12:0),.35,.97);}
 function news(P,message){A.earlyNews?.(message);record(P,message);}
 function rememberWorld(P){const s=state(P),w=s.worldState.events;P.flags.rocksWorld={...(P.flags.rocksWorld||{}),haraldSaved:!!w.haraldSaved,laughTale:!!w.laughTale,teachRival:!!w.teachRival,teachAlly:!!w.teachAlly,emperorRoster:w.emperorRoster||[],familySafe:!!w.familySafe,crewPolicy:w.crewPolicy||null,independent:Object.keys(s.worldState.companions).filter(id=>s.worldState.companions[id].independent)};}
 function costOf(o){return Math.max(0,o?.cost??-(o?.effect?.money||0));}
 function eligible(P,o){return P.money>=costOf(o); }
 function prepare(P){const s=state(P);if(!s||s.pendingBattleResult)return;while(cur(P)&&!allowed(s,cur(P)))s.index++;const node=cur(P);if(!node||s.ending)return;const d=Math.max(0,node.age-P.age);if(d){P.age=node.age;for(const x of P.npcs||[])x.age+=d;P.health=clamp(P.health+Math.min(12,d*3),1);}if(P.place?.name!==node.place)A.place(P,node.place);P.ageBand=P.age<13?"아동기":P.age<17?"청소년기":P.age<40?"성인기":P.age<65?"중년기":"노년기";}
 function fixIdentity(P){for(const k of ["family","parents"])if(typeof P[k]==="string")P[k]=P[k].replaceAll("데이비","데비");P.name="록스 D. 지벡";P.canonId="rocks";P.race="인간";P.gender="남성";}
 function initialize(P){P.flags||={};P.story={version:2,routeRevision:ROUTE_REVISION,mode:"rocks",index:0,attempts:0,unity:50,harald:0,loki:0,family:0,will:30,ifHistory:[],worldState:{events:{},characters:{},companions:{}}};fixIdentity(P);P.flags.storyMode=true;P.flags.rocksStory=true;P.flags.rankingChallenge=false;P.flags.storySwordIF=false;P.birthYear=1444;P.age=7;P.ageBand="아동기";P.family="데비 일족";P.parents="데비 일족의 보호 아래 성장";P.parentProfile={occupation:"미상",rank:"미상",wealth:"미상"};Object.assign(P,{status:"민간인",job:"아이",careerTrack:null,rankTitle:"",rankLevel:0,focus:"운동",health:90,happiness:65,knowledge:10,relationship:35,combat:8,money:0,bounty:0,bountyIssued:false,fruit:null,fruitCount:0,fruitMastery:0,npcs:[],haki:["무장색","견문색","패왕색"],hakiLv:{"무장색":0,"견문색":0,"패왕색":0},abilities:["패왕색 패기"],canonSeen:{},crew:null,ship:null,vessel:null});P.kid||={skills:{},memories:[]};P.kid.skills||={};P.kid.skills.검술=0;A.place(P,G);P.birthPlace=P.place;}
 function valid(P){migrate(P);const s=state(P);if(s?.mode==="rocks")for(const k of ["family","parents"])if(typeof P[k]==="string")P[k]=P[k].replaceAll("데이비","데비");return !!s&&s.version===2&&s.mode==="rocks"&&P.canonId==="rocks"&&Number.isInteger(s.index)&&s.index>=0&&s.index<=nodes.length&&Number.isInteger(s.attempts)&&s.attempts>=0&&s.attempts<=2&&Array.isArray(s.ifHistory)&&!!s.worldState?.events&&["unity","harald","loki","family","will"].every(k=>Number.isFinite(s[k])&&s[k]>=0&&s[k]<=100);}
 function effects(P,e={}){const s=state(P);for(const [k,v] of Object.entries(e)){if(["unity","harald","loki","family","will"].includes(k)){s[k]=clamp(s[k]+v);continue;}if(k==="sword"){P.kid.skills.검술=clamp((P.kid.skills.검술||0)+v);continue;}if(k==="martial"){P.kid.skills.무투술=clamp((P.kid.skills.무투술||0)+v);continue;}if(["arm","obs","king"].includes(k)){const h={arm:"무장색",obs:"견문색",king:"패왕색"}[k];P.hakiLv[h]=clamp((P.hakiLv[h]||0)+v);continue;}const key=k==="bond"?"relationship":k;P[key]=clamp((P[key]||0)+v,key==="health"?1:0,["money","bounty"].includes(key)?1e12:100);if(k==="bond")for(const x of active(P))x.rel=clamp(x.rel+v);if(k==="bounty")P.bountyIssued=true;}}
 function unlock(P){const add=x=>{if(!P.abilities.includes(x))P.abilities.push(x);};const sword=P.kid?.skills?.검술||0,h=P.hakiLv||{};if(sword>=20)add("비참격");if(sword>=35&&h.무장색>=20)add("무장색 검술");if(h.무장색>=40){P.flags.ryuo=true;add("무장색: 류오");}if(h.견문색>=40){P.flags.foresight=true;add("견문색: 미래 예지");}if(h.패왕색>=35&&sword>=35){P.flags.conqCoat=true;add("패휘감");add("패왕색 검격");}if(P.fruit&&sword>=35)add("열매 검술");}
 function record(P,t){state(P).ifHistory.push(t);A.log?.(t);}
 function sync(P){if(P.vessel)P.vessel.crew=Math.min(P.vessel.cap||99,1+active(P).length);}
 function join(P,id){const m=cast[id];if(!m)return;const old=P.npcs.find(x=>x.canonId===id);if(old){if(!old.alive)return;old.storyCrew=true;old.storyAway=false;old.mapFollow=true;A.returning?.(P,old);}else A.join(P,m.name,m);state(P).worldState.companions[id]={...state(P).worldState.companions[id],present:true,independent:false,loyalty:Math.max(55,loyalty(P,id))};sync(P);}
 function disband(P,keep=false){const s=state(P);for(const x of active(P)){if(keep&&["harald","loki"].includes(x.canonId))continue;x.storyAway=true;A.away?.(P,x,"rocks_disband",H);if(s.worldState.companions[x.canonId])s.worldState.companions[x.canonId].present=false;}sync(P);}
 function survive(P){const s=state(P);if(!s.worldState.events.survived){s.worldState.events.survived=true;if(s.unity<65){for(const x of active(P))if(!["harald","loki"].includes(x.canonId)&&loyalty(P,x.canonId)<70)leave(P,x.canonId,"갓 밸리 이후 독립");}A.log?.("갓 밸리에서 생존함");record(P,"갓 밸리 생존");}P.health=Math.max(20,P.health);}
 function end(P,ending){state(P).ending=ending;state(P).index=nodes.length;}
 function death(P,cause){P.flags.deathCause={type:cause,detail:cause+" — 갓 밸리의 마지막 전투",unavoidable:true};P.health=0;state(P).ending="death";state(P).index=nodes.length;}
 function roll(){return A.random?A.random():Math.random();}
 function chance(P){const s=state(P),w=s.worldState.events;return clamp(.12+(P.hakiLv["패왕색"]||0)*.004+s.will*.003+s.family*.0015+(s.haraldJoined||w.haraldAssist?.08:0)+(w.familyPromise?.03:0)+(w.rallied?.03:0),.12,.82);}
 function option(P,o,node,verdict){const s=state(P),w=s.worldState.events;effects(P,o.effect);
 if(o.flag)w[o.flag]=true;
 if(o.treasure){const amount=w.treasureClue?700000:roll()<.55?450000:50000;effects(P,{money:amount,knowledge:2});A.log?.("보물 탐색 수익 "+amount.toLocaleString()+" 베리");}
 if(o.facility){w.facility=o.facility;record(P,"하치노스 특별 시설 건설: "+({headquarters:"해적단 본부",vault:"보물 창고",intel:"정보 거래소"}[o.facility]));}
 if(o.baseReview){const f=facilities(P);effects(P,{combat:Math.min(6,f.training*3),king:Math.min(5,f.training*2),health:f.shipyard?10:0,unity:Math.min(10,f.tavern*3+(f.headquarters?5:0)),money:f.vault?1800000:0,knowledge:f.intel?5:0});if(f.intel)w.clues=(w.clues||0)+1;A.log?.("하치노스의 시설 효과를 반영함");}
 if(o.clue){w.clues=(w.clues||0)+1+(facilities(P).intel?1:0);A.log?.("마지막 섬의 단서 "+w.clues+"개 확보");}
 if(o.crew&&present(P,o.crew)){const d=s.worldState.companions[o.crew];d.loyalty=clamp(loyalty(P,o.crew)+o.loyalty);const x=present(P,o.crew);x.rel=clamp((x.rel||65)+o.loyalty);if(o.leaveAt&&d.loyalty<=o.leaveAt)leave(P,o.crew,"선장과의 갈등으로 독립");}
 if(o.challenge==="davy"){if(verdict?.won){w.davyWon=true;effects(P,{unity:5,money:450000});record(P,"데비 백 파이트 해상 경기 승리");}else{w.davyLost=true;effects(P,{unity:-5});const x=active(P).find(x=>!["harald","loki"].includes(x.canonId));if(x)leave(P,x.canonId,"데비 백 파이트 패배로 이적");else effects(P,{money:-Math.min(P.money,200000)});record(P,"데비 백 파이트 해상 경기 패배");}}
 if(o.haraldAssist){if(s.harald>=60&&w.haraldRespect){w.haraldAssist=true;record(P,"하랄드가 갓 밸리 구출 작전에 합류");}else A.log?.("하랄드는 엘바프를 떠나지 못했다.");}
 if(o.rally){const loyal=active(P).filter(x=>loyalty(P,x.canonId)>=65);for(const x of active(P))if(loyalty(P,x.canonId)<35||s.unity<25)leave(P,x.canonId,"갓 밸리에서 명령 거부");w.rallied=loyal.length>0;A.log?.("협공에 나선 선원: "+(loyal.map(x=>x.name).join(", ")||"없음"));}
 if(o.reunite&&w.familyMissing&&!w.familySafe){w.familySafe=true;w.familyMissing=false;A.rocksRescue?.(P);record(P,"피신했던 에리스와 티치의 소식을 찾아 재회");}
 if(o.crewFuture){w.crewPolicy=o.crewFuture;for(const x of active(P).slice())if(["whitebeard","bigmom","kaido","shiki","ochoku","john","silveraxe"].includes(x.canonId)&&(o.crewFuture==="independent"||loyalty(P,x.canonId)<65))leave(P,x.canonId,"자신의 해적단을 이끌기 위해 독립");}
 if(o.haraldSave){if(s.harald>=65&&(w.haraldRespect||s.haraldJoined||w.haraldAssist)){w.haraldSaved=true;news(P,"IF — 하랄드가 세계정부의 구속에서 벗어나 엘바프를 지킨다");}else news(P,"IF — 하랄드를 설득하지 못해 엘바프에 긴장이 남는다");}
 if(o.laughTale){if((w.clues||0)>=2&&P.knowledge>=40&&w.rogerWon){w.laughTale=true;P.flags.rocksLaughTale=true;A.place(P,"라프텔");A.rocksLaughTale?.(P);effects(P,{bounty:500000000});news(P,"IF — 록스 해적단이 로저보다 먼저 마지막 섬에 도달했다");}else A.log?.("마지막 섬에 도달하지 못했다. 로저와의 경쟁, 항로 단서 2개와 지식 40 이상이 필요하다.");}
 if(o.worldReport){const names=["흰수염","빅맘","카이도"];const ids=["whitebeard","bigmom","kaido"];w.emperorRoster=["록스",...ids.filter(id=>!present(P,id)).map(id=>names[ids.indexOf(id)])];news(P,"IF — 바다의 주요 세력: "+w.emperorRoster.join(" · ")+(w.crewPolicy==="independent"?" (옛 선원들은 독립 세력)":" (남은 동료들은 록스 산하)"));}
 if(o.teachFuture){const x=P.npcs.find(x=>x.canonId==="teach"&&x.alive);if(x){if(o.teachFuture==="ally"&&s.family>=55){w.teachAlly=true;x.storyCrew=true;x.storyAway=false;x.mapFollow=true;A.returning?.(P,x);sync(P);record(P,"티치와 공동 항해");}else{w.teachRival=o.teachFuture==="rival"||(o.teachFuture==="ally"&&s.family<55);x.storyCrew=false;x.storyAway=true;x.mapFollow=false;A.away?.(P,x,"rocks_disband",H);sync(P);news(P,w.teachRival?"IF — 티치가 아버지에게 도전한다":"IF — 티치가 자신의 해적단을 결성한다");}}}
 if(o.elbafReport)news(P,w.haraldSaved?"IF — 하랄드가 살아남아 로키와 엘바프의 미래를 결정한다":"IF — 엘바프는 세계정부와의 갈등 속에서 새로운 길을 모색한다");
 rememberWorld(P);if(o.if)record(P,o.if);if(o.join)join(P,o.join);if(o.remainingRecruit)for(const id of ["john","silveraxe"])if(!P.npcs.some(x=>x.canonId===id))join(P,id);
 if(o.fruit){const fruits=A.fruits?.()||[];if(fruits.length&&!P.fruit){A.fruit(P,A.pick?A.pick(fruits):fruits[0]);P.fruitMastery=8;}}
 if(o.haraldOffer){if(s.harald>=55&&!s.haraldJoined){s.haraldJoined=true;join(P,"harald");record(P,"하랄드와 동맹을 맺음");}else if(!s.haraldJoined)A.log?.("하랄드는 아직 엘바프를 떠날 수 없다고 답했다.");}
 if(o.lokiOffer){if(s.loki>=25){join(P,"loki");record(P,"성장한 로키 영입");}else A.log?.("로키는 제안을 거절했다.");}
 if(o.rescue){if(roll()<rescueOdds(P,!!o.secondRescue)){w.familySafe=true;w.familyMissing=false;A.rocksRescue?.(P);record(P,"갓 밸리에서 가족 구출 성공");}else{w.familyMissing=true;w.familySafe=false;A.log?.("가족의 퇴로가 막혔다. 다시 구조할 기회를 찾아야 한다.");}rememberWorld(P);}
 if(o.demon)w.demon=true;
 if(o.resist){if(verdict?.won){w.resisted=true;record(P,"도미 리버시 저항 성공");}else{w.demon=true;A.log?.("도미 리버시에 저항하지 못했다.");}}
 if(o.death){death(P,"피거랜드 갈링 일행에게 살해당함");return;}
 if(o.escape){if(roll()<clamp(.1+s.family*.002+s.will*.002+(s.demonVictory?.18:0)+(s.haraldJoined||w.haraldAssist?.10:0)+(w.familySafe?.08:0)+(w.rallied?.06:0),.1,.75))survive(P);else{death(P,"갓 밸리 탈출 실패");return;}}
 if(o.alliance){s.alliance=true;record(P,"로저·가프와 일시적 동맹");}
 if(o.retire){disband(P);A.rocksRetire?.(P);end(P,"retire");return;}
 if(o.disband){w.soloDeparture=true;disband(P);for(const d of Object.values(s.worldState.companions))if(!d.present)d.independent=true;}
 if(o.rebuild){for(const id of Object.keys(s.worldState.companions))if(s.unity>=65&&id!=="harald"&&!s.worldState.companions[id].independent)join(P,id);}
 if(o.emperor){P.flags.emperor=true;P.bounty=Math.max(3000000000,P.bounty);A.emperor?.(P);}
 if(o.teachCrew){const x=P.npcs.find(x=>x.canonId==="teach");if(x?.alive){x.storyCrew=true;x.storyAway=false;x.mapFollow=true;A.returning?.(P,x);sync(P);}}
 if(o.final)w.final=true;
 if(o.free){end(P,"free");return;}
 if(o.king){end(P,"king");return;}
 }
 function advance(P,i=0){const s=state(P),node=cur(P);if(!node||s.ending||P.health<=0||!allowed(s,node))return false;if(node.choices&&!node.choices[i])return false;
 const chosen=node.choices?.[i];if(chosen&&!eligible(P,chosen))return false;
 const kind=chosen?.resist?"reversi":chosen?.challenge;let verdict=null;
 if(kind){verdict=A.rocksChallenge?A.rocksChallenge(P,kind):{won:roll()<(kind==="reversi"?chance(P):.65)};if(!verdict||typeof verdict.won!=="boolean")return false;}
 if(node.battle){const spec={...node.battle,powerAdjustment:support(P,node)+s.attempts*9};const ok=!!A.battle(P,spec);if(ok){effects(P,node.effect);A.log?.(node.win);if(node.recruit)join(P,node.recruit);if(node.claim)A.rocksClaim?.(P);if(node.demonFight)s.demonVictory=true;if(node.id==="rocks_roger_rival")s.worldState.events.rogerWon=true;if(node.teachDuel){s.worldState.events.teachRival=false;record(P,"티치와의 결투에서 승리");}}else{P.health=Math.max(8,P.health);effects(P,{combat:2,sword:2,health:5});if(!node.optional&&s.attempts<2){s.attempts++;return true;}if(!node.optional){if(node.claim){A.rocksClaim?.(P);effects(P,{money:4000000,unity:-10});}A.log?.("부상을 입고 동료의 도움으로 다음 장면에 도달했다.");}}
 if(node.imuFight){const w=s.worldState.events;const escape=clamp(.18+(w.familySafe?.16:0)+(w.rallied?.10:0)+(s.alliance?.18:0)+(s.haraldJoined||w.haraldAssist?.14:0)+support(P,node)*.006,.18,.85);if(ok||roll()<escape)survive(P);else{death(P,"이무에게 패배하여 사망");return true;}}
 if(node.finalBattle){if(ok){s.worldState.events.king=true;P.flags.imuDefeated=true;A.rocksKing?.(P);}else{P.flags.deathCause={type:"이무에게 패배하여 사망",detail:"세계의 왕을 향한 최종 결전에서 쓰러짐",unavoidable:true};P.health=0;end(P,"death");return true;}}
 }else{effects(P,node.effect);if(node.career){A.rocksCareer?.(P);P.crew="록스 해적단";P.flags.ownCrew=true;P.flags.storySwordIF=true;P.abilities.push("이클립스");A.ship?.(P,"록스의 분노호");if(P.vessel){P.vessel.cap=Math.max(12,P.vessel.cap||0);}}if(node.ship){A.ship?.(P,"록스의 분노호");if(P.vessel)P.vessel.cap=Math.max(12,P.vessel.cap||0);sync(P);}if(node.familyNpc)A.rocksFamily?.(P,node.familyNpc);if(node.news)A.earlyNews?.(node.id==="rocks_roger_era"&&s.worldState.events.laughTale?"IF — 록스가 먼저 찾아낸 마지막 섬의 소문이 퍼져 새로운 해적의 시대가 열림":node.news);if(node.id==="rocks_shakky"&&i===0)s.worldState.events.shakkyTavern=true;if(node.choices)option(P,node.choices[i],node,verdict);}
 unlock(P);
 if(!s.ending){s.index++;s.attempts=0;while(cur(P)&&!allowed(s,cur(P)))s.index++;if(!cur(P))end(P,s.worldState.events.survived?"free":"death");}
 if(s.unity<25&&active(P).length>1&&!s.worldState.events.survived){const x=active(P).filter(x=>x.canonId!=="harald").sort((a,b)=>loyalty(P,a.canonId)-loyalty(P,b.canonId))[0];if(x)leave(P,x.canonId,"낮은 결속력으로 이탈");}
 rememberWorld(P);
 return true;}
 function summary(P){const s=state(P);return s?.ifHistory?.length?"\n\nIF 선택 기록\n"+s.ifHistory.join("\n"):"";}
 function progress(P){const s=state(P),node=cur(P);return {episode:node?.place||"록스의 시대",region:P.place?.sea||"위대한 항로",percent:Math.round(100*(s?.index||0)/nodes.length),crew:active(P).length,changes:s?.ifHistory?.length||0};}
 function scene(P){const s=state(P);if(!s||s.ending||P.health<=0||s.pendingBattleResult)return null;prepare(P);const node=cur(P);if(!node)return null;const index=s.index,attempts=s.attempts,run=i=>P.story===s&&s.index===index&&s.attempts===attempts&&!s.ending?advance(P,i):false;const chip={combat:"전투력",sword:"검술",health:"건강",happiness:"행복",knowledge:"지식",money:"재산",bounty:"현상금",bond:"관계",unity:"결속력",will:"의지",family:"가족",harald:"하랄드와의 우정",loki:"로키와의 인연",arm:"무장색",obs:"견문색",king:"패왕색"};const options=node.battle?[{label:s.attempts?"다시 맞선다":"맞서 싸운다",desc:(A.odds?.({...node.battle,powerAdjustment:support(P,node)+s.attempts*9})||"")+" · "+(node.optional?"승패에 따라 분기":"최대 3회 도전"),impact:[["⚔ 전투","risk"]]}]:node.choices;
 const hints=node.id==="rocks_rescue"||node.id==="rocks_rescue_second"?"\n가족 구출 예상 성공률: "+Math.round(rescueOdds(P,node.id==="rocks_rescue_second")*100)+"%":node.id==="rocks_laugh_tale"?"\n항로 단서: "+(s.worldState.events.clues||0)+"/2 · 지식 "+P.knowledge+"/40 · 로저와의 경쟁 "+(s.worldState.events.rogerWon?"승리":"미달"):node.id==="rocks_harald_valley"?"\n하랄드의 우정 60 및 꿈을 존중했던 선택 필요":node.id==="rocks_valley_support"?"\n협공 가능 선원: "+active(P).filter(x=>loyalty(P,x.canonId)>=65).map(x=>x.name).join(", "):"";
 const narrative=node.id==="rocks_roger_era"&&s.worldState.events.laughTale?"록스가 먼저 마지막 섬에 도달했다는 소문이 바다를 뒤흔든다. 로저의 시대와는 다른 새로운 해적의 시대가 시작된다.":node.body;
 const body=narrative+hints+"\n\n해적단 결속력 "+s.unity+" · 하랄드와의 우정 "+s.harald+" · 가족 유대 "+s.family+" · 의지 "+s.will;
 return {key:"story_"+node.id,essential:true,title:node.title,body,tags:node.tags||(/^rocks_harald(?:_|$)/.test(node.id)||node.id==="rocks_secret"?["Harald","island_"+node.place]:node.id==="rocks_reverie"?["Levely","Marijoa","battle"]:node.battle?([G,H,M].includes(node.place)?["island_"+node.place,"battle"]:["battle"]):["island_"+node.place]),rocksGrid:!!node.grid&&!s.gridBuilt,rocksChallenges:options?.map(o=>o.resist?{kind:"reversi",strength:chance(P)}:o.challenge?{kind:o.challenge,strength:.55}:null),sdPlayerId:"rocks",sdId:({rocks_loki_child:"loki_child",rocks_loki_training:"loki_child",rocks_bigmom:"bigmom_young",rocks_kaido:"kaido_young",rocks_whitebeard_conflict:"whitebeard_young",rocks_kaido_spar:"kaido_young",rocks_bigmom_conflict:"bigmom_young",rocks_shakky:"shakky",rocks_kidnap:"shakky",rocks_teach:"teach_child",rocks_teach_promise:"teach_child",rocks_rescue:"teach_child",rocks_secret:"harald",rocks_alliance:"roger_garp",rocks_teach_adult:"teach",rocks_teach_choice:"teach",rocks_loki_adult:"loki"})[node.id]||null,sdFoe:node.battle?(({rocks_davy_whitebeard:"whitebeard_young",rocks_roger:"roger_young",rocks_demon:"roger_garp"})[node.id]||globalThis.CanonSD?.resolve(node.battle.foe)):null,sdFoeName:node.battle?.foe||null,choices:options?options.map((o,i)=>({title:o.label,desc:o.resist?"타이밍 미니게임 · 패기와 의지로 판정 보정":costOf(o)?costOf(o).toLocaleString()+" 베리 필요":o.desc||"",req:costOf(o)?{money:costOf(o)}:undefined,impact:o.impact||Object.entries(o.effect||{}).filter(([k,v])=>chip[k]&&v).map(([k,v])=>[(v>0?"▲ ":"▼ ")+chip[k],v>0?"up":"down"]).concat(o.join?[["동료 합류","rel"]]:[],[["스토리 진행","big"]]),run:()=>run(i),_romancePriority:true})):null,autoRun:options?undefined:()=>run(0)};}
 function finishStory(P){const s=state(P);if(!s?.ending||s.ending==="death"||P.health<=0||s.pendingBattleResult)return false;rememberWorld(P);P.storyHistory=s;P.flags.storyMode=false;P.flags.storyFinale={version:2,rocks:true,completed:true,ending:s.ending,terminal:s.ending!=="free",title:{king:"세계의 왕",retire:"가족과 함께",free:"끝나지 않은 항해"}[s.ending],settlement:P.place?.name};P.flags.endingTitle=P.flags.storyFinale.title;delete P.story;A.rocksFinish?.(P,s.ending);return true;}
 function grid(P,commands,D){const s=state(P);if(!s||cur(P)?.id!=="rocks_development"||s.gridBuilt||!D||P.place?.name!==H||P.health<=0)return false;const flags=P.flags.islandActions||={v:1,islands:{},history:[],serial:0};const island=flags.islands[H]||={prosperity:50,security:50,approval:50,raids:0,buildings:{}};const plan=D.validate(island,H,commands,P.money);if(!plan)return false;P.money-=plan.cost;island.grid={v:2,tier:D.tierOf(island),tiles:plan.tiles};island.buildings||={};for(const {k} of plan.added)island.buildings[k]={age:P.age,by:P.name};for(const [k,v] of Object.entries(plan.effects))island[k]=clamp((island[k]||0)+v);D.upgrade(island);s.gridBuilt=true;effects(P,{unity:Math.min(12,plan.added.length*2),will:Math.min(6,plan.added.length)});A.log?.("하치노스에 시설 "+plan.added.length+"개 건설");return true;}
 return {initialize,valid,prepare,current:cur,fixIdentity,scene,advance,active,ifSummary:summary,progress,finishStory,grid,resumePostWar:()=>false,clampGrowth:()=>{},battleGrowth:(P)=>{effects(P,{combat:2,sword:2});return "전투 경험: 전투력 +2 · 검술 +2";},defeatInsight:()=>"",fatalDefeat:()=>false};
}
return {nodes,createAdapter};
});
