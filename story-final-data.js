/* Expanded story data. Existing node IDs and indices are never modified.
 * Elbaph: manga-inspired selection (1126–1200, official release cutoff 2026-11-29).
 * Canon-inspired scenes are condensed; explicit IF labels identify game-original outcomes.
 * References: https://www.viz.com/shonenjump/chapters/one-piece
 * https://onepiece.fandom.com/wiki/Elbaph_Arc
 * https://en.wikipedia.org/wiki/List_of_One_Piece_chapters_(1016%E2%80%93current)
 */
(function(root,factory){const data=factory();if(typeof module!=="undefined"&&module.exports)module.exports=data;else root.StoryFinalData=data;})(globalThis,()=>{
"use strict";
const c=(label,effect={},extra={})=>({label,effect,...extra});
const n=(id,chapter,title,body,extra={})=>({id,chapter,title,body,...extra});
const b=(foe,level,win,target,extra={})=>({foe,level,win,target,...extra});
const ev=(key,equals=true)=>({domain:"events",key,equals});
const alive=(id)=>({character:id,field:"alive",equals:true});
const join=(name,id,key)=>c(name+"에게 함께 가자고 한다",{bond:5},{join:name,ifChange:{route:key,outcome:"success",world:{events:{[key]:true},characters:{[id]:{alive:true,crew:"permanent"}},companions:{[id]:{present:true,kind:"permanent"}}}}});
const elbaf=[
n("eb_toy",35,"수상한 장난감 왕국","나미가 낯선 블록의 성에서 눈을 뜬다. 거대한 가구와 장난감 같은 집 사이로 동료들을 찾아 뛰어간다.",{tags:["nami"],choices:[c("나미와 출구를 찾는다",{knowledge:3}),c("동료를 부르며 달린다",{bond:2})]}),
n("eb_lion",35,"장난감 왕국의 맹수","집고양이처럼 보였던 거대한 맹수가 사자의 모습으로 덤벼든다. 조로와 상디가 양옆에서 길을 연다.",{battle:b("거대 사자",88,"맹수를 밀어내고 동료들과 탈출로를 찾았다.",.90,{powerAdjustment:-12})}),
n("eb_road",35,"가짜 태양신 로드","거인 로드가 일당을 자기 장난감 세계에 가두었다. 나미가 번개로 반격하고 당신은 벽을 부숴 밖으로 나간다.",{effect:{knowledge:2,bond:2}}),
n("eb_land",35,"거인의 나라 엘바프","거대한 나무와 구름 위에 펼쳐진 나라가 모습을 드러낸다. 거인 해적단의 고향에 마침내 발을 디딘다.",{effect:{happiness:6}}),
n("eb_loki",35,"저주받은 왕자","지하 세계에 묶인 로키를 만난다. 샹크스 이야기를 꺼내자 거인의 웃음이 멎는다. 그의 죄와 진실은 아직 알 수 없다.",{tags:["loki"],choices:[c("샹크스에 대해 묻는다",{knowledge:3}),c("로키의 사정을 듣는다",{bond:3})]}),
n("eb_feast",35,"거인의 연회와 우솝의 꿈","거인들의 술잔은 배만 하다. 우솝은 오래전 리틀 가든에서 품었던 꿈을 떠올리며 눈을 반짝인다.",{tags:["usopp"],choices:[c("우솝과 함께 건배한다",{happiness:5,bond:3}),c("상디의 요리를 거인들과 나눈다",{health:10,bond:2})]}),
n("eb_saul",35,"로빈과 사우로","사우로가 눈 속에서 쓰러진 척하자 로빈은 어린 시절을 떠올린다. 오래 기다린 재회에 일당은 조용히 자리를 비켜 준다.",{tags:["robin"],effect:{happiness:7,bond:4}}),
n("eb_library",35,"올빼미 도서관","거대한 책들이 빼곡한 도서관에서 오하라의 지식이 살아남았음을 확인한다. 로빈은 책장을 넘기고 프랑키는 놀라움을 감추지 못한다.",{tags:["robin"],effect:{knowledge:6}}),
n("eb_harley",35,"벽화와 할리의 기록","고대의 그림과 할리의 기록에 여러 시대의 흔적이 남아 있다. 로빈은 기록과 전승을 구분하며 해석한다. 아직 모든 뜻이 밝혀진 것은 아니다.",{choices:[c("로빈의 설명을 듣는다",{knowledge:5}),c("벽화의 모습을 기억한다",{knowledge:3,happiness:2})]}),
n("eb_knights_arrive",35,"신의 기사단의 침입","성에 낯선 침입자들이 나타난다. 샴록과 군코는 로키를 끌어들이려 하지만 로키는 거부한다. 섬의 평화에 금이 가기 시작한다.",{tags:["loki"],effect:{health:-2}}),
n("eb_gaban",35,"해적왕의 왼팔","스코퍼 가반이 열쇠를 두고 당신을 시험한다. 도끼의 궤적은 눈으로 따라가기 힘들다. 승부는 서로의 힘을 가늠하기 위한 것이다.",{tags:["gaban"],battle:b("스코퍼 가반",120,"가반의 시험을 통과해 열쇠에 손을 뻗었다.",.45,{nonlethal:true})}),
n("eb_key",35,"열쇠와 오래된 약속","가반이 열쇠를 내어 준다. 조로와 함께 지하 세계로 향하지만, 로키가 어떤 사람인지 확인하기 전까지는 경계를 놓지 않는다.",{effect:{bond:2}}),
n("eb_children",35,"아이들을 향한 협박","신의 기사단이 학교의 아이들을 인질로 삼는다. 킬링엄이 아이들의 공포를 현실로 끌어내고, 소머즈의 가시가 구조를 어렵게 만든다.",{effect:{happiness:-4}}),
n("eb_nightmare",35,"꿈에서 나온 괴물","악몽에서 태어난 괴물이 거인족 아이들에게 다가간다. 우솝과 나미가 아이들을 데리고 물러나는 동안 길을 막는다.",{battle:b("킬링엄의 악몽 괴물",88,"괴물을 밀어내 아이들이 피할 틈을 만들었다.",.75,{powerAdjustment:-29})}),
n("eb_knights",35,"가시와 불사의 기사","신의 기사단의 공격이 거인들의 구조를 가로막는다. 상처가 아물어 버리는 적에게 평범한 타격만으로는 충분하지 않다.",{battle:b("신의 기사단",118,"기사단을 물러서게 해 구조 통로를 열었다.",.50)}),
n("eb_gunko",35,"군코에게 드리운 그림자","군코의 몸을 통해 이무의 힘이 드러난다. 명령에 굴복한 거인들이 서로에게 무기를 겨눈다.",{tags:["imu"],effect:{health:-4}}),
n("eb_reversi",35,"도미 리버시","도리와 브로기가 악마의 모습으로 변한다. 친구를 쓰러뜨리는 대신 조종에서 벗어나게 할 방법을 찾는다.",{battle:b("악마화된 도리와 브로기",115,"거인들의 공격을 저지하고 동료들의 구조를 도왔다.",.55),effect:{bond:3}}),
n("eb_harald",35,"하랄드와 록스의 시대","로키와 거인들의 이야기에서 하랄드와 록스, 세계정부에 얽힌 과거가 이어진다. 하랄드가 나라를 위해 선택했던 길은 결국 끔찍한 대가를 요구했다.",{effect:{knowledge:6}}),
n("eb_truth",35,"왕자의 진실","로키가 아버지의 최후에 얽힌 진실을 밝힌다. 증오만으로 설명할 수 없었던 사건 앞에서 일당은 로키의 말을 다시 생각한다.",{tags:["loki"],effect:{bond:4}}),
n("eb_nidhogg",35,"니드호그의 등장","로키의 구속이 풀리고 거대한 용의 힘이 전장에 나타난다. 라그니르와 용의 힘이 악몽 괴물들을 막아선다.",{tags:["Loki Nidhogg"],effect:{happiness:2}}),
n("eb_imu_first",35,"이무의 그림자","거대한 힘이 일당의 앞을 가로막는다. 기어 5로 맞서지만 상대의 정체와 능력을 모두 이해한 것은 아니다. 동료들이 피할 시간을 벌어야 한다.",{tags:["imu"],battle:b("이무",134,"이무의 공격을 버텨 동료들의 퇴로를 확보했다.",.28)}),
n("eb_coop",35,"로키와 함께","로키와 나란히 서서 군코를 통해 드러난 이무의 힘에 맞선다. 얼음과 고무 주먹을 조합해 동료들에게 숨 돌릴 시간을 벌어 준다.",{tags:["imu","Loki Nidhogg"],battle:b("이무",113,"로키와의 협공으로 공격을 막고 일행을 보호했다.",.58),world:{events:{lokiCooperation:true}}}),
n("eb_imu_descends",35,"끝나지 않은 위기","전장의 위협은 끝나지 않았다. 이무가 직접 모습을 드러내며 엘바프의 싸움은 더욱 거세진다. 로키와 거인들이 나라를 지키려 한다.",{tags:["imu"],effect:{health:-5}}),
n("eb_if_training",35,"IF 연결 장면 — 가반의 가르침","아직 연재 중인 전투의 이후는 게임의 창작이다. 가반이 알려 준 패왕색과 재생하는 적에 대응할 방법을 연습한다.",{tags:["gaban"],choices:[c("패휘감을 집중해서 다듬는다",{king:8,arm:4,martial:3,health:-5}),c("공격의 순간과 호흡을 맞춘다",{martial:6,obs:5,health:-3})]}),
n("eb_if_gear",35,"IF 연결 장면 — 자유의 힘을 되찾다","기어 5의 반동과 제어하기 어려운 힘에 휘청인다. 쵸파의 지시와 동료들의 목소리에 정신을 집중한다. 거인들은 아이들을 안전한 곳으로 옮긴다.",{tags:["luffy"],sdPlayerId:"luffy_gear5",choices:[c("호흡을 가다듬고 힘을 조절한다",{fruitMastery:3,martial:3,health:12}),c("동료들과 힘을 나눈다",{king:4,bond:5,health:10})],world:{alliances:{elbaf:"friendly"},events:{elbafSafe:true}}}),
n("eb_if_depart",35,"IF 연결 장면 — 거인의 작별","로키가 거인들의 앞날을 바라본다. 당신은 바다로 나갈지 그의 선택을 묻는다. 하이루딘과 거인들은 언제든 돕겠다고 약속한다.",{tags:["Loki Free"],choices:[join("로키","loki","loki_join"),c("엘바프에서 다시 만나자고 약속한다",{bond:3})]})
];
const finale=[
n("ff_clue",36,"마지막 붉은 돌의 단서","로빈이 엘바프에서 가져온 사본의 여백을 살핀다. 불의 상처를 가진 남자와 검은 배에 관한 소문을 대조할 단서가 생긴다.",{tags:["robin"],effect:{knowledge:3}}),
n("ff_bonney",36,"보니의 새로운 항해","보니는 아버지를 돌보며 앞으로 어떤 바다를 보고 싶은지 이야기한다. 당신은 그녀에게 함께할 자리를 내어 줄 수 있다.",{tags:["bonney"],choices:[join("보니","bonney","bonney_join"),c("보니와 쿠마의 여행을 응원한다",{bond:3},{world:{companions:{bonney:{present:false}}}})]}),
n("ff_rumor",36,"불의 상처를 가진 남자","항구의 선원들은 검은 배를 보았다고 말하지만 서로 다른 이름을 댄다. 로빈은 증언을 기록하고 나미는 항로를 겹쳐 본다.",{choices:[c("로빈과 증언을 비교한다",{knowledge:5}),c("나미와 해도를 확인한다",{bond:3,knowledge:2})]}),
n("ff_black_ship",36,"검은 배의 그림자","안개 사이로 검은 배가 나타났다가 사라진다. 나미는 파도가 일정하지 않다는 것을 알아차리고 징베에게 키를 맡긴다.",{effect:{knowledge:2}}),
n("ff_whirlpool",36,"거대한 소용돌이","써니호를 삼키려는 해류가 일어난다. 힘으로 바다를 이기기보다 선원들의 호흡으로 빠져나가야 한다.",{choices:[c("징베의 지시에 따라 배를 지킨다",{health:-3,bond:5}),c("나미와 바람을 읽는다",{knowledge:4,health:-2})]}),
n("ff_burned",36,"이름 없는 안내인","검은 배의 인물이 갑판에 나타난다. 불의 상처에 관한 소문을 인정하지만 본명과 과거는 말하지 않는다. 로빈에게 기록을 지킬 의지가 있는지 묻는다.",{effect:{knowledge:3}}),
n("ff_trial",36,"기록을 맡길 자격","안내인은 동료를 지키며 위험한 항로를 통과할 수 있는지 시험한다. 싸움의 목적은 상대의 죽음이 아니라 마지막 기록을 맡길 믿음이다.",{battle:b("검은 배의 시험",88,"일당은 서로를 지키며 시련을 통과했다.",.74,{nonlethal:true,powerAdjustment:-36})}),
n("ff_four",36,"네 개의 좌표","마지막 사본을 확보한 로빈이 네 개의 좌표를 맞춘다. 나미가 그 위치를 해도에 표시한다. 이제 마지막 섬까지의 길을 찾을 수 있다.",{tags:["robin"],world:{events:{fourRoadPoneglyphs:true}},effect:{knowledge:6,bond:3}}),
n("ff_blackbeard_meet",37,"검은수염의 돛","라프텔을 향하는 길에 검은수염의 함대가 모습을 드러낸다. 티치는 같은 목적지를 향하고 있다며 웃는다.",{tags:["blackbeard"]}),
n("ff_fleet_battle",37,"두 해적단의 전면전","검은수염 해적단이 일당의 항로를 막는다. 프랑키와 징베는 써니호를 지키고 조로와 상디는 갑판으로 뛰어든다.",{battle:b("검은수염 해적단",112,"함대의 공격을 막고 동료들의 대결을 위한 공간을 열었다.",.57),tags:["blackbeard"]}),
n("ff_usopp",37,"우솝 VS 반 오거","반 오거가 순간이동하며 사각을 노린다. 우솝은 도망치지 않고 바람과 소리를 읽는다. 당신은 그의 저격을 믿는다.",{tags:["usopp"],choices:[c("엄호할 위치를 알려 준다",{bond:4}),c("우솝을 믿고 기다린다",{happiness:3,bond:2})],world:{events:{usoppDuelWon:true}}}),
n("ff_sanji",37,"상디 VS 지저스 바제스","바제스가 거대한 잔해를 들어 올리자 상디가 발차기로 궤도를 바꾼다. 당신은 식량 창고와 부상자를 지키며 상디의 승부를 지원한다.",{tags:["sanji"],choices:[c("부상자를 안전하게 옮긴다",{health:-2,bond:4}),c("상디에게 전장을 맡긴다",{bond:3})],world:{events:{sanjiDuelWon:true}}}),
n("ff_brook",37,"브룩 VS 라피트","라피트의 움직임이 갑판의 그림자를 스친다. 브룩이 검과 음악의 리듬으로 상대를 압박한다. 동료들이 그의 퇴로를 확보한다.",{tags:["brook"],choices:[c("브룩의 퇴로를 확보한다",{bond:4}),c("브룩의 연주를 신뢰한다",{happiness:3})],world:{events:{brookDuelWon:true}}}),
n("ff_darkness",37,"어둠에 닿은 주먹","티치가 당신을 끌어당기자 고무의 힘이 약해진다. 무투와 패기로 맞설 수 있도록 자세를 바꾼다.",{tags:["blackbeard"],choices:[c("패기를 주먹에 모은다",{arm:5,king:3}),c("열매 없이 싸울 자세를 익힌다",{martial:7,health:-3})]}),
n("ff_teach",37,"검은수염과의 최종 결전","티치의 어둠이 갑판을 뒤덮고 충격이 바다를 흔든다. 열매의 힘만 믿을 수 없다. 패기와 무투로 마지막 항로를 지킨다.",{tags:["blackbeard"],battle:b("검은수염",130,"티치의 공격을 끝내 막아 내고 그의 함대를 전장에서 물러나게 했다.",.43,{darkness:true}),world:{events:{teachDefeated:true}}}),
n("ff_ace_support",37,"IF — 형과 나란히","과거 검은수염의 추격에서 살아 돌아온 에이스가 불꽃으로 퇴로를 연다. 두 형제는 더 이상 복수에 목숨을 걸지 않기로 약속한다.",{requiresWorld:alive("ace"),tags:["ace"],effect:{bond:6,health:6}}),
n("ff_cross",37,"크로스 길드의 선언","버기는 원피스를 차지하겠다고 외친다. 크로커다일과 미호크는 각자의 목적을 위해 같은 배에 올라 있다.",{tags:["Cross Guild","buggy"]}),
n("ff_croc",37,"모래의 해적과 재회","크로커다일이 항해를 방해한다. 알라바스타에서 배운 경험을 잊지 않은 채 패기를 두른 주먹으로 맞선다.",{tags:["crocodile"],battle:b("크로커다일",96,"모래 폭풍을 뚫고 크로스 길드의 공격을 막았다.",.66)}),
n("ff_zoro",37,"조로 VS 미호크","조로가 약속했던 마지막 승부를 청한다. 당신은 두 검사의 싸움에 끼어들지 않는다. 긴 공방 끝에 조로의 검이 미호크의 검을 넘어선다.",{tags:["zoro","mihawk"],choices:[c("조로의 이름을 외친다",{bond:5}),c("조용히 승부를 지켜본다",{knowledge:3,bond:2})],world:{events:{zoroBestSword:true},characters:{zoro:{title:"세계 최강의 검사"}}}}),
n("ff_red",37,"빨간 머리와의 재회","샹크스의 배와 마주한다. 오래전 받은 모자를 쓰고 있는 당신을 본 샹크스가 크게 웃는다. 어느새 같은 바다의 경쟁자가 되었다.",{tags:["shanks"],effect:{happiness:5}}),
n("ff_yasopp",37,"우솝과 야솝","우솝이 긴장한 얼굴로 야솝 앞에 선다. 두 사람은 말보다 먼저 저격수로서의 실력을 보여 주고, 함께 웃는다.",{tags:["usopp"],choices:[c("두 사람에게 자리를 비켜 준다",{bond:4}),c("우솝의 모험담을 듣는다",{happiness:3})]}),
n("ff_shanks",37,"어린 시절의 약속","샹크스가 검을 뽑고 당신은 주먹을 든다. 목숨을 빼앗기 위한 싸움이 아니다. 훌륭한 해적이 되었다는 것을 실력으로 보여 줄 때다.",{tags:["shanks"],battle:b("샹크스",119,"샹크스는 당신의 힘을 인정하고 웃으며 검을 거두었다.",.43,{nonlethal:true})}),
n("ff_hat",37,"밀짚모자의 약속","샹크스가 모자를 바라본다. 당신은 약속을 지켰다고 말한다. 모자를 다시 건네받을지 잠시 맡길지는 서로의 마음에 맡긴다.",{tags:["shanks"],effect:{bond:6,happiness:5}}),
n("ff_shanks_choice",37,"뒤쫓는 그림자","세계정부의 추격선이 샹크스의 배를 노린다는 연락을 받는다. 마지막 섬으로 향하는 길을 늦추더라도 도울 것인가?",{choices:[c("샹크스를 구하러 돌아간다",{bond:4},{ifChange:{route:"shanks_rescue",world:{events:{shanks_rescue:true}}}}),c("샹크스의 실력을 믿고 항해한다",{knowledge:2})]}),
n("ff_shanks_rescue",37,"IF — 은인을 구하다","일당은 추격선을 막으며 샹크스의 배와 합류한다. 샹크스는 언젠가 당신에게 진 빚을 갚겠다고 약속한다.",{requiresWorld:ev("shanks_rescue"),tags:["shanks"],battle:b("세계정부 추격대",98,"샹크스의 배를 안전한 곳으로 호위했다.",.61),world:{alliances:{red_hair:"friendly"},characters:{shanks:{alive:true}},events:{shanksSaved:true}}}),
n("ff_route",38,"마지막 항해","네 개의 좌표를 따라 나미가 방향을 잡는다. 거친 파도를 넘자 로그 포스가 가리키지 않는 바다가 펼쳐진다.",{effect:{knowledge:3}}),
n("ff_raftel",38,"라프텔 상륙","아무도 쉽게 찾지 못했던 마지막 섬에 발을 디딘다. 써니호의 선원들이 서로를 바라보며 이곳까지 온 시간을 되새긴다.",{effect:{happiness:8,bond:3}}),
n("ff_void",38,"공백의 100년","로빈은 남겨진 기록을 읽는다. 세상이 지워 온 시대의 진실을 발견한다.",{tags:["robin"],effect:{knowledge:8}}),
n("ff_joyboy",38,"조이보이의 기록","오래전의 약속과 아직 이루어지지 않은 뜻을 읽는다. 당신은 기록을 어떻게 세상에 전할지 동료들과 의논한다.",{choices:[c("모두에게 알릴 방법을 찾는다",{knowledge:4,bond:3}),c("먼저 동료들과 뜻을 나눈다",{happiness:4,bond:3})]}),
n("ff_onepiece",38,"원피스","마침내 일당은 원피스에 도달한다. 보물의 정체는 아직 공개되지 않은 원작의 영역으로 남겨 둔다. 루피와 동료들은 크게 웃는다.",{effect:{happiness:12},world:{events:{onePieceFound:true}}}),
n("ff_celebrate",38,"꿈을 향해 함께 온 사람들","상디가 잔치를 준비하고 브룩이 노래한다. 모두가 서로의 꿈을 축하한다. 아직 바다에는 함께 해야 할 일이 남아 있다.",{choices:[c("동료들과 크게 건배한다",{health:15,happiness:5}),c("동료 한 사람씩 고맙다고 말한다",{bond:7})]}),
n("ff_king",38,"해적왕의 탄생","마지막 섬에 도달한 해적이라는 소식이 퍼진다. 게임의 IF 세계에서 당신은 해적왕이라 불리며 56억 베리의 현상금과 바다에서 가장 자유로운 사나이라는 칭호를 얻는다.",{pirateKing:true,bounty:5600000000,world:{events:{pirateKing:true}}}),
n("fw_truth",39,"세계에 전해진 진실","로빈의 기록과 베가펑크의 방송을 바탕으로 세계 곳곳에서 오랫동안 숨겨졌던 역사를 묻기 시작한다.",{tags:["robin"],effect:{knowledge:4}}),
n("fw_response",39,"세계정부의 대응","정부는 기록의 유통을 막고 함대를 집결시킨다. 그러나 이미 소식은 섬과 섬 사이로 퍼져 나간다.",{}),
n("fw_vivi",39,"비비와의 재회","알라바스타의 비비가 일당과 연락한다. 함께했던 기억은 변하지 않았다. 왕국과 동료 사이에서 그녀의 결정을 존중해야 한다.",{tags:["vivi"],choices:[join("비비","vivi","vivi_rejoin"),c("알라바스타를 맡아 달라고 부탁한다",{bond:4})]}),
n("fw_vivi_follow",39,"IF — 다시 함께한 비비","비비가 써니호의 갑판에 선다. 왕국과 일당 사이의 연락을 맡으며 함께 싸울 준비를 한다.",{requiresWorld:ev("vivi_rejoin"),tags:["vivi"],effect:{bond:5},world:{alliances:{alabasta:"friendly"}}}),
n("fw_dragon",39,"혁명군의 수장","드래곤과 마주한다. 그는 전쟁 이후에도 사람들이 스스로 삶을 결정할 수 있어야 한다고 말한다. 당신은 아버지보다 동료들의 자유를 먼저 떠올린다.",{tags:["dragon"],choices:[c("혁명군과 협력한다",{bond:5}),c("각자의 방식으로 같은 적에 맞선다",{knowledge:3})],world:{alliances:{revolutionary:"friendly"}}}),
n("fw_sabo",39,"사보의 귀환","사보가 혁명군의 소식을 전한다. 어린 시절 세 형제가 나눈 약속을 기억하며 전장에서도 서로를 지키기로 한다.",{tags:["sabo"],effect:{bond:4,happiness:4}}),
n("fw_ace",39,"IF — 세 형제의 불꽃","생존한 에이스가 사보와 함께 나타난다. 이제 복수가 아니라 사람들을 지키기 위해 싸우기로 한다.",{requiresWorld:alive("ace"),tags:["ace"],effect:{bond:6},world:{alliances:{ace:"friendly"}}}),
n("fw_fleet",39,"밀짚모자 대선단 집결","드레스로자에서 맺은 인연들이 돛을 펼친다. 바르톨로메오와 각 선단의 선장들은 일당의 신호를 기다린다.",{tags:["bartolomeo"],world:{alliances:{grand_fleet:"friendly"}}}),
n("fw_allies",39,"지켜 냈던 나라들의 대답","알라바스타와 드럼섬은 식량과 의료를, 어인섬과 드레스로자는 항로와 구조선을, 와노쿠니는 지원 물자를 보낸다. 모모노스케의 편지가 도착한다.",{choices:[c("의료와 피난을 먼저 지원한다",{health:12,bond:5}),c("항로와 보급을 정비한다",{knowledge:4,bond:3})],world:{alliances:{alabasta:"friendly",drum:"friendly",fishman:"friendly",dressrosa:"friendly",wano:"friendly"}}}),
n("fw_giants",39,"엘바프의 거인들","하이루딘과 거인 해적단이 도착한다. 엘바프에서 맺은 약속대로 거인들은 피난선과 함대를 지킨다.",{world:{alliances:{elbaf:"friendly"}}}),
n("fw_loki_support",39,"IF — 거인의 망치","동료로 합류했던 로키가 라그니르를 들어 연합군의 방어선을 지킨다. 하이루딘과 함께 거인족 피난선을 호위하고 돌아온다.",{requiresWorld:ev("loki_join"),tags:["Loki Free"],effect:{health:5,bond:4},world:{events:{lokiWarSupport:true}}}),
n("fw_bonney_support",39,"IF — 자유로운 미래","동료가 된 보니가 쿠마에게 배운 용기를 떠올린다. 전투에 무리하게 뛰어들기보다 쵸파와 함께 부상자를 구조하고 피난선의 아이들을 안심시킨다.",{requiresWorld:ev("bonney_join"),tags:["bonney"],effect:{health:5,bond:4},world:{events:{bonneyWarSupport:true}}}),
n("fw_shanks",39,"IF — 다시 돌아온 빨간 돛","구출했던 샹크스가 함대를 이끌고 나타난다. 그는 민간인들의 퇴로를 지키겠다며 당신의 어깨를 두드린다.",{requiresWorld:ev("shanksSaved"),tags:["shanks"],effect:{bond:4}}),
n("fw_navy",39,"갈라진 정의","해군 내부에서 민간인을 지키려는 목소리와 정부의 명령을 따르려는 목소리가 충돌한다. 코비가 피난선을 지키기 위해 앞으로 나선다.",{tags:["koby"],effect:{bond:3}}),
n("fw_entry",39,"마리조아 진입","혁명군이 노예와 주민들의 탈출로를 열고 일당은 권력의 중심으로 들어간다. 동료들과 각자의 목표를 확인한다.",{choices:[c("피난로부터 확보한다",{bond:4,health:-2}),c("동료들과 정면 돌파한다",{martial:3,health:-4})]}),
n("fw_knights",39,"신의 기사단과의 결전","불사의 기사들이 진입을 막는다. 엘바프에서 익힌 패기와 협공으로 적의 움직임을 멈추려 한다.",{battle:b("신의 기사단",109,"기사단의 방어선을 무너뜨리고 길을 열었다.",.57)}),
n("fw_akainu",39,"아카이누와의 결전","사카즈키가 길을 가로막는다. 정상전쟁의 기억이 스쳐 지나가지만 이번에는 분노보다 동료를 지키는 데 집중한다.",{tags:["akainu"],battle:b("아카이누",121,"마그마의 공격을 막아 내고 전장을 돌파했다.",.43),world:{events:{akainuDefeated:true}}}),
n("fw_gorosei",39,"오로성의 마지막 방벽","오로성의 재생하는 힘이 일당을 압박한다. 동료와 연합군의 도움으로 그들의 방어선을 하나씩 무너뜨린다.",{battle:b("오로성",126,"다섯 괴물의 공격을 저지하고 이무에게 향할 길을 열었다.",.37)}),
n("fw_rest",39,"전장 한가운데의 약속","쵸파가 상처를 치료한다. 조로와 상디는 마지막 싸움까지 함께 가겠다고 말한다.",{choices:[c("쵸파에게 치료받는다",{health:25}),c("동료들과 마지막 작전을 맞춘다",{health:15,bond:5,king:3})]}),
n("fw_imu",39,"세계의 왕 이무","세계의 자유를 빼앗으려는 이무 앞에 선다. 과거의 인연과 동료들의 힘을 모아, 이 게임의 IF 최종 결전을 시작한다.",{tags:["imu"],sdPlayerId:"luffy_gear5",battle:b("이무",137,"동료들과 힘을 모아 이무의 지배를 끝냈다.",.32),world:{characters:{imu:{alive:false}},events:{imuDefeated:true}}}),
n("fw_collapse",39,"새로운 시대","이무의 지배가 끝나고 세계정부의 기존 체제가 무너진다. 각 나라와 해군, 혁명군은 새로운 질서를 세우기 위해 논의를 시작한다.",{worldFreedom:true,world:{events:{governmentCollapsed:true},characters:{gorosei:{alive:false}}}}),
n("fw_after",39,"전쟁이 끝난 바다","전쟁은 끝났지만 사람들의 삶은 계속된다. 구조선들이 섬으로 돌아가고 당신은 동료들과 살아남은 사람들을 돕는다.",{effect:{health:20,happiness:8}}),
n("ep_memories",40,"모험의 기록","나미가 해도를 펼친다. 로빈은 여행의 기록을 정리하고 우솝은 과장된 이야기를 늘어놓는다. 모두가 여기까지 함께 왔음을 실감한다.",{choices:[c("추억을 이야기한다",{happiness:5,bond:4}),c("기록을 남긴다",{knowledge:4})]}),
n("ep_loki",40,"IF — 거인의 새로운 꿈","동료가 된 로키가 갑판에서 자신의 다음 항로를 이야기한다. 거인족의 인연은 앞으로도 이어진다.",{requiresWorld:ev("loki_join"),tags:["Loki Free"],effect:{bond:4}}),
n("ep_bonney",40,"IF — 보니의 식탁","보니가 상디의 음식을 한가득 받아 든다. 쿠마와 함께 보았던 풍경을 이야기하며 새 모험을 기대한다.",{requiresWorld:ev("bonney_join"),tags:["bonney"],effect:{happiness:4,bond:3}}),
n("ep_dreams",40,"각자의 꿈","조로는 검을 정리하고 상디는 새로운 식재료를 찾는다. 브룩은 라분에게 돌아갈 노래를, 우솝은 다음 세대에게 들려줄 이야기를 생각한다.",{effect:{bond:4}}),
n("ep_feast",40,"마지막이라는 이름 없는 연회","거대한 연회를 열고 누구도 이것을 마지막이라고 부르지 않는다. 새로운 시대의 바다는 여전히 넓다.",{choices:[c("동료들과 웃으며 먹는다",{health:15,happiness:6}),c("앞으로의 항해를 이야기한다",{bond:5})]}),
n("ep_future",40,"해적왕의 남은 인생","이제 어떤 삶을 살지는 누구도 정해 주지 않는다. 동료들의 꿈을 존중하며 자신의 다음 항로를 선택할 때다.",{effect:{health:10}}),
n("ep_ending",40,"새로운 인생의 출항","모험은 끝나지 않았다. 어떤 미래를 선택하든 지금까지의 인생과 인연은 기록으로 남는다.",{choices:[c("끝나지 않는 모험",{happiness:3},{desc:"동료들과 계속해서 바다를 항해한다.",ending:"adventure"}),c("사랑하는 사람과 함께",{},{desc:"친밀한 원작 인물과 사랑을 이루고 새로운 삶을 시작한다.",endingMenu:"love"}),c("다음 시대를 위하여",{knowledge:3},{desc:"은퇴하고 새로운 세대의 스승이 된다. (이대로 게임 종료)",ending:"mentor"}),c("평온한 일상",{},{desc:"원하는 섬에 정착해 남은 삶을 살아간다. (이대로 게임 종료)",endingMenu:"settle"})]})
];
return {elbaf,finale,chapters:["엘바프","IF — 마지막 로드 포네그리프","IF — 해적왕 쟁탈전","IF — 라프텔","IF — 최종전쟁","IF — 에필로그"],locations:["엘바프","엘바프 항구","엘바프 항구","라프텔","성지 마리조아","성지 마리조아"]};
});
