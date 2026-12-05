/* Civilian careers: 40 standalone choices + 25 linked chapters. No global player mutations when generating candidates. */
(function(root) {
  "use strict";
  const jobs = {
    "요리사": {id:"cook",skill:"요리",events:[
      ["새벽 식당의 빈 접시","마감 후, 어린 밀항자가 빈 접시를 꼭 쥐고 주방 문을 두드립니다. 선원들이 아이를 찾고 있습니다.",
       ["따뜻한 음식을 내어 준다","먹고 쉬도록 자리를 내준다.",{cost:.01,happiness:4,relationship:3,standing:2}],
       ["식재료를 손질하는 일자리를 준다","일한 만큼 정당한 품삯을 준다.",{cost:.015,knowledge:2,skill:3,standing:2}]],
      ["백 명분의 식사","해군 보급 담당자가 내일 출항할 함대의 식사를 주문합니다. 평소 주문량의 몇 배입니다.",
       ["밤새 대량 주문을 준비한다","요리 실력에 따라 성공한다.",{minSkill:20,chance:.55,reward:.35,skill:4,health:-5,standing:4,fail:{health:-7,happiness:-3}}],
       ["감당할 수 있는 양만 계약한다","수익은 작지만 무리하지 않는다.",{reward:.08,skill:2}],{government:true}],
      ["해왕류의 한 점","어시장에서 보기 드문 해왕류 고기가 나왔습니다. 잘못 손질하면 식재료를 망칠 수도 있습니다.",
       ["희귀 식재료로 신메뉴를 개발한다","재료비와 요리 실력이 필요하다.",{cost:.07,minSkill:25,chance:.5,reward:.24,skill:5,reputation:4,fail:{skill:2,happiness:-3}}],
       ["어부에게 손질법을 배운다","돈을 아끼고 경험을 쌓는다.",{skill:3,knowledge:2}]],
      ["심사위원의 빈 접시","지역 요리 축제에서 심사위원들이 어려운 재료를 공개합니다. 다른 참가자들은 화려한 요리를 준비합니다.",
       ["재료의 맛으로 승부한다","요리 숙련도가 높을수록 좋은 평가를 받는다.",{minSkill:30,chance:.45,reward:.45,skill:4,standing:5,fail:{skill:2,happiness:-3}}],
       ["익숙한 메뉴로 참가한다","소소한 상금과 경험.",{reward:.07,skill:2,happiness:2}]],
      ["해적 선장의 지정석","이름난 해적 선장이 식당의 특정 자리를 매번 예약합니다. 단골 주민들이 그 자리를 불편해합니다.",
       ["누구나 같은 손님으로 대한다","매출은 늘지만 소문이 따라온다.",{reward:.18,relationship:-2,reputation:3}],
       ["정중하게 예약을 거절한다","주민들의 신뢰를 지킨다.",{standing:4,happiness:2}]]
    ]},
    "의사 견습": {id:"doctor",skill:"의술",events:[
      ["수배서와 진료 기록","신원을 숨긴 환자가 찾아왔습니다. 약을 가지러 나온 간호사가 환자의 얼굴이 수배서와 같다고 말합니다.",
       ["신분과 상관없이 치료한다","환자의 생명을 먼저 생각한다.",{minSkill:15,skill:4,standing:2,happiness:3}],
       ["치료 후 당국에 인계한다","응급 처치는 끝까지 마친다.",{skill:2,standing:3,relationship:-2}],{government:true}],
      ["격리 병동의 마지막 침대","감염병 환자가 밀려들어 병동이 가득 찼습니다. 감염 경로를 찾아야 합니다.",
       ["환자 기록을 조사하고 격리한다","의술과 지식으로 확산을 막는다.",{minSkill:25,chance:.5,skill:5,knowledge:4,standing:5,fail:{health:-8,skill:2}}],
       ["다른 의료진과 역할을 나눈다","안전하게 환자들을 돌본다.",{skill:2,relationship:3}]],
      ["치료비를 낼 수 없는 가족","환자의 가족이 돈 대신 낡은 시계를 내밉니다. 진료소의 약품도 넉넉하지 않습니다.",
       ["치료비를 받지 않는다","약품 비용은 자신이 부담한다.",{cost:.025,happiness:5,standing:4,skill:2}],
       ["분납할 수 있도록 돕는다","진료소도 운영해야 한다.",{reward:.015,relationship:2,skill:2}]],
      ["서명 없는 연구 제안","낯선 연구소가 출처를 설명하지 않은 실험 약물을 보내며 사례비를 약속합니다.",
       ["검증되지 않은 제안을 거절한다","자료만 검토하고 윤리를 지킨다.",{knowledge:3,standing:3}],
       ["자료를 받아 정식 검증만 한다","환자에게 투여하지 않고 연구한다.",{minSkill:35,knowledge:5,skill:4,cost:.03}]],
      ["새벽의 난수술","여러 의사가 손을 놓은 환자가 실려 왔습니다. 경험 많은 의료진도 선뜻 수술을 맡지 못합니다.",
       ["의료진과 수술을 집도한다","높은 의술이 필요하다.",{minRank:2,minSkill:55,chance:.52,skill:6,reward:.25,standing:6,fail:{happiness:-7,skill:2}}],
       ["전문 병원으로 이송을 준비한다","무리한 수술보다 환자의 안전을 택한다.",{cost:.01,relationship:3,skill:2}]]
    ]},
    "조선공": {id:"shipwright",skill:"제작",events:[
      ["아담 목재의 결","선주가 보물나무 아담으로 만든다는 작은 목재를 맡기며 부품 제작을 의뢰합니다.",
       ["결을 살려 부품을 가공한다","제작 실력이 필요하다.",{minSkill:30,chance:.52,skill:5,reward:.24,reputation:4,fail:{skill:2,happiness:-3}}],
       ["숙련된 장인과 공동 제작한다","수익을 나누고 기술을 배운다.",{skill:3,reward:.05,relationship:2}]],
      ["깃발 없는 배의 주문","수상한 선주가 국적 표식 없는 빠른 배를 주문합니다. 해적선일 가능성이 있습니다.",
       ["민간선 기준으로 계약한다","위험한 무장은 맡지 않는다.",{minSkill:20,skill:3,reward:.18}],
       ["계약을 거절한다","조선소의 평판을 지킨다.",{standing:3,happiness:2}]],
      ["갈라진 용골","귀항한 상선의 용골에 큰 균열이 생겼습니다. 선주는 수리를 서둘러 달라고 합니다.",
       ["정밀 수리를 맡는다","제작 실력에 따라 성공한다.",{minSkill:25,chance:.55,skill:5,reward:.28,health:-3,fail:{skill:2,happiness:-4}}],
       ["안전한 임시 수리만 맡는다","정비 기간을 확보한다.",{skill:2,reward:.06}]],
      ["군함의 설계 공모","해군 보급부가 내구성이 좋은 군함의 설계를 모집합니다.",
       ["설계안을 제출한다","선정되면 계약금을 받는다.",{minRank:2,minSkill:40,chance:.45,skill:5,reward:.5,standing:4,fail:{knowledge:2,skill:2}}],
       ["민간 선박 연구를 계속한다","의뢰의 성격을 스스로 결정한다.",{skill:3,knowledge:2}],{government:true}],
      ["마지막 못 하나","오래 일한 조선소에서 자신의 이름을 새길 수 있는 특별한 선박을 맡깁니다.",
       ["공임보다 완성도를 우선한다","제작 숙련도가 크게 오른다.",{minRank:2,minSkill:45,cost:.06,skill:6,reputation:5,standing:4}],
       ["정해진 공정으로 완성한다","안정적으로 공임을 받는다.",{reward:.15,skill:3}]]
    ]},
    "상인": {id:"merchant",skill:"장사",events:[
      ["기묘한 무늬의 과일","지방 상인이 악마의 열매라고 주장하는 과일을 내놓았습니다. 감정서가 없습니다.",
       ["감정 비용을 지불한다","운이 좋으면 진짜 열매를 발견한다.",{cost:.06,minSkill:25,skill:3,fruitChance:.08}],
       ["거래를 보류한다","시장을 조사하고 위험을 피한다.",{knowledge:2,skill:2}],{fruit:true}],
      ["봉인된 거래 제안","출처를 밝히지 않는 중개인이 큰 이익을 보장한다며 거래를 제안합니다.",
       ["출처가 확인되는 물품만 계약한다","이익은 적지만 안전하게 거래한다.",{minSkill:20,reward:.13,skill:3}],
       ["정식 거래처에 집중한다","상단의 신뢰를 얻는다.",{standing:3,skill:2}]],
      ["전쟁터에서 온 주문서","충돌이 길어지며 식량과 약품의 수요가 치솟았습니다. 민간인들은 가격 상승으로 고통받습니다.",
       ["정상 가격으로 긴급 물자를 공급한다","주민들의 신뢰를 얻는다.",{cost:.04,standing:5,relationship:2}],
       ["위험 수당을 포함한 계약을 맺는다","수입은 늘지만 신망은 줄어든다.",{minSkill:25,reward:.3,standing:-2,skill:2}]],
      ["성지의 사치품 주문","천룡인의 대리인이 귀한 물품을 대량 주문합니다. 거래 조건이 일방적입니다.",
       ["계약을 신중하게 검토해 수락한다","거래 성패는 장사 실력에 달렸다.",{minRank:2,minSkill:40,chance:.55,reward:.55,skill:4,fail:{happiness:-5,cost:.04}}],
       ["다른 거래처를 선택한다","돈보다 독립적인 거래를 택한다.",{skill:2,happiness:2}],{government:true}],
      ["문 닫는 상단","경쟁 상단의 창고가 매물로 나왔습니다. 주인은 부채를 갚을 길을 찾고 있습니다.",
       ["창고를 인수해 사업을 넓힌다","자본과 장사 실력이 필요하다.",{minRank:2,minSkill:35,cost:.3,skill:6,mod:1.08,standing:3}],
       ["거래를 소개해 재기를 돕는다","당장의 수익 대신 신뢰를 쌓는다.",{standing:4,relationship:4,skill:2}]]
    ]},
    "농부": {id:"farmer",skill:"제작",events:[
      ["마을 공동 창고","해적들이 주변 농가에 식량을 요구한다는 소식에 주민들이 공동 창고를 마련합니다.",
       ["식량을 공동 비축한다","비용을 부담해 주민을 돕는다.",{cost:.04,standing:5,relationship:3}],
       ["가족 몫만 안전하게 확보한다","무리하지 않고 농사를 지킨다.",{knowledge:2,happiness:1}]],
      ["계절이 뒤바뀐 밭","계절 변화에 맞지 않아 작물이 시들고 있습니다. 다른 섬에서 들여온 종자를 시험할 수 있습니다.",
       ["소규모 시험 재배를 한다","지식이 높을수록 수확에 성공한다.",{minKnowledge:20,chance:.58,cost:.04,reward:.18,knowledge:4,fail:{knowledge:2}}],
       ["기존 작물을 보호한다","안정적인 수확을 우선한다.",{reward:.04,knowledge:2}]],
      ["먼 섬에서 온 씨앗","여행자가 추위에 강하다는 씨앗을 나눠 줍니다. 마을 기후에 맞는지 알 수 없습니다.",
       ["여러 해에 걸쳐 품종을 시험한다","재배 경험과 지식을 얻는다.",{cost:.025,knowledge:5,standing:2}],
       ["농업 조합에 씨앗을 넘긴다","공동으로 연구하도록 맡긴다.",{relationship:3,reward:.02}]],
      ["비어 있는 곡식 창고","흉년이 든 이웃 마을에서 식량을 요청합니다. 당신의 수확은 다행히 충분합니다.",
       ["일부를 무료로 보낸다","수입은 줄지만 신뢰를 쌓는다.",{cost:.06,standing:5,happiness:4}],
       ["정상 가격에 공급한다","농장의 운영비를 확보한다.",{reward:.1,standing:1}]],
      ["돌담 너머의 농지","이웃이 은퇴하면서 농지를 매물로 내놓았습니다. 확장하면 더 많은 사람을 고용할 수 있습니다.",
       ["농지를 사들여 확장한다","농장 운영 경력과 자금이 필요하다.",{minRank:2,cost:.5,mod:1.1,knowledge:3,standing:4}],
       ["지금의 농장을 가꾼다","가족과 보내는 시간을 지킨다.",{happiness:4,relationship:2}]]
    ]},
    "어부": {id:"fisher",skill:"항해술",events:[
      ["수평선 밑의 거대한 등","그물을 거두는 순간 커다란 해왕류의 등이 수면 위로 드러납니다. 배가 작은 물결에도 흔들립니다.",
       ["그물을 끊고 안전하게 돌아간다","장비를 잃지만 위험을 피한다.",{cost:.025,skill:2}],
       ["다른 어선과 협력해 어장을 옮긴다","항해 경험을 활용한다.",{minSkill:25,skill:4,relationship:3,health:-3}]],
      ["그물에 걸린 궤짝","고기를 올리던 그물에 작은 나무 상자가 걸렸습니다. 안에서 금속 소리가 납니다.",
       ["항구 관리인과 함께 확인한다","유실물 신고 후 보상금을 받을 수 있다.",{chance:.45,reward:.12,standing:3,fail:{knowledge:1}}],
       ["유실물로 인계한다","물건보다 안전을 택한다.",{standing:3,happiness:2}]],
      ["파도 위의 손","나무 조각을 붙든 표류자가 멀리 보입니다. 지금은 귀항해야 할 시간입니다.",
       ["안전한 거리에서 구조한다","구조 장비와 항해술이 필요하다.",{minSkill:15,health:-3,standing:5,happiness:4,skill:3}],
       ["가까운 구조선에 위치를 알린다","다른 배와 협력한다.",{standing:2,relationship:2}]],
      ["은빛 비늘의 전설","노련한 어부가 오랫동안 잡히지 않는 은빛 물고기의 이야기를 들려줍니다.",
       ["날씨가 좋은 날 어장을 조사한다","무리하지 않고 기록을 남긴다.",{minSkill:20,skill:4,knowledge:2}],
       ["장비를 정비하며 다음 기회를 기다린다","안전한 조업을 이어간다.",{skill:2,health:2}]],
      ["물결에 떠밀린 과일","부유물 사이에 기묘한 소용돌이 무늬의 과일이 떠 있습니다.",
       ["뜰채로 건져 올린다","운이 좋으면 진짜 악마의 열매일 수도 있다.",{skill:2,fruitChance:.12}],
       ["그대로 지나친다","조업을 계속한다.",{reward:.02}],{fruit:true}]
    ]},
    "항구 노동자": {id:"dock",skill:"제작",events:[
      ["행선지가 다른 상자","창고에 적힌 행선지와 실제 선적 명단이 다릅니다. 동료는 그냥 싣자고 합니다.",
       ["선적을 멈추고 관리자에게 확인한다","사고를 예방한다.",{standing:4,knowledge:2}],
       ["서류를 다시 정리해 오류를 바로잡는다","추가 업무를 맡는다.",{health:-2,skill:3,reward:.06}]],
      ["야간 하역의 제안","정식 작업 명단에 없는 화물의 하역을 부탁받았습니다. 상대는 높은 품삯을 내밉니다.",
       ["정식 작업 등록을 요구한다","안전한 계약만 받는다.",{standing:3,relationship:1}],
       ["제안을 거절하고 동료에게 알린다","위험한 일에 엮이지 않는다.",{standing:2,happiness:2}]],
      ["안전 장비를 둘러싼 회의","낡은 도르래 때문에 사고가 이어져 동료들이 개선을 요구합니다. 회사는 비용을 이유로 미룹니다.",
       ["동료들과 개선안을 제출한다","노동 환경을 개선한다.",{knowledge:3,relationship:4,standing:3}],
       ["자신의 장비부터 점검한다","당장 할 수 있는 일을 한다.",{skill:3,health:2}]],
      ["창고에서 나온 손님","탈출한 노예가 빈 창고에 숨어 물을 요청합니다. 순찰대가 항구를 살피고 있습니다.",
       ["믿을 수 있는 구호 단체에 연락한다","위험을 감수하고 사람을 돕는다.",{happiness:4,relationship:3,standing:2}],
       ["물을 건네고 직접 개입하지 않는다","가능한 범위에서 돕는다.",{happiness:2,relationship:1}],{government:true}],
      ["피난민으로 가득한 부두","해적단의 습격 소식에 주민들이 부두로 몰려들었습니다. 배에 오르는 순서를 두고 혼란이 벌어집니다.",
       ["구조선의 승선 안내를 돕는다","주민들의 신뢰를 얻는다.",{health:-3,standing:5,relationship:3}],
       ["동료들과 안전한 장소로 피신한다","자신과 동료의 안전을 우선한다.",{relationship:2,happiness:1}]]
    ]},
    "상점 점원": {id:"clerk",skill:"장사",events:[
      ["낯선 손님의 담보물","손님이 정체를 알 수 없는 오래된 장신구를 담보로 물건을 사려 합니다.",
       ["감정을 의뢰해 정당한 가격을 제시한다","장사 경험으로 거래한다.",{minSkill:15,skill:4,reward:.07}],
       ["담보 거래를 정중히 거절한다","불확실한 거래를 피한다.",{knowledge:2}]],
      ["외상 장부 속 해적","며칠 전 떠난 손님이 해적이었다는 사실을 알았습니다. 아직 외상값이 남아 있습니다.",
       ["가게 주인과 손실을 정리한다","무리한 추심을 하지 않는다.",{knowledge:2,skill:3}],
       ["외상 규칙을 개선하자고 제안한다","같은 손실을 줄인다.",{skill:3,standing:2}]],
      ["두 개의 가격표","가게 주인이 외지인에게 더 비싼 가격표를 붙이라고 지시합니다.",
       ["모든 손님에게 같은 가격을 제안한다","동네의 신뢰를 쌓는다.",{standing:4,relationship:2}],
       ["다른 판매 방식을 연구한다","정당한 방법으로 수익을 높인다.",{skill:3,knowledge:2}]],
      ["주인이 건넨 열쇠","오랜 세월 일한 가게의 주인이 은퇴를 고민합니다. 운영 일부를 맡아 볼 기회입니다.",
       ["운영을 맡아 경험을 쌓는다","숙련 점원 이상이어야 한다.",{minRank:2,minSkill:25,cost:.08,skill:5,mod:1.08,standing:4}],
       ["지금처럼 점원으로 일한다","무리한 책임을 지지 않는다.",{happiness:3,skill:2}]],
      ["빵을 숨긴 아이","어린아이가 빵을 주머니에 넣는 것을 보았습니다. 배가 고파 보입니다.",
       ["값을 대신 내고 이유를 듣는다","작은 비용으로 아이를 돕는다.",{cost:.005,happiness:4,standing:2}],
       ["물건을 돌려놓도록 타이른다","잘못을 설명하고 돌려보낸다.",{relationship:2,knowledge:1}]]
    ]}
  };

  // Every stage has a distinct narrative, two viable approaches and an explicit postponement.
  // Costs and payouts are expressed as a fraction of annual income; long projects do not force a job change.
  const arcs = {
    "요리사": {title:"바다에서 가장 유명한 식당",award:"바다에 이름난 식당",stages:[
      ["빈 식당의 간판","작은 식당의 빈 주방을 맡을 기회가 생겼습니다. 자신만의 메뉴를 선보일 첫 무대입니다.","주방을 꾸며 대표 메뉴를 만든다","공동 주방에서 작게 시작한다",.12,.04,20,1],
      ["소문난 한 접시","유명한 항해자가 당신의 음식을 맛보러 왔습니다. 어떤 요리로 기억되고 싶습니까?","새로운 대표 요리를 연구한다","오랫동안 다듬어 온 요리를 대접한다",.06,.025,30,1],
      ["섬을 넘어 퍼진 소문","다른 섬에서도 손님이 찾아오기 시작했습니다. 주방을 늘릴지, 지금의 품질을 지킬지 결정해야 합니다.","주방과 인력을 확충한다","예약제로 품질을 지킨다",.16,.04,40,2],
      ["바다의 요리 축제","여러 섬의 요리사들이 참가하는 축제에 초대받았습니다. 식당의 이름을 걸고 승부할 때입니다.","독창적인 코스 요리로 도전한다","대표 메뉴를 완성해 심사받는다",.08,.035,55,2],
      ["전설의 식당","오랜 항해를 마친 선원들이 당신의 식당을 목적지로 삼기 시작했습니다. 마지막으로 식당의 운영 철학을 정합니다.","누구나 찾아올 수 있는 식당으로 만든다","최고의 맛을 지키는 식당으로 만든다",.18,.07,65,3]
    ]},
    "의사 견습": {title:"불치병에 도전하다",award:"난치병 치료법 개발",stages:[
      ["치료법이 없는 환자","오랫동안 같은 병으로 고통받던 환자가 찾아옵니다. 알려진 치료법은 증상을 완화할 뿐입니다.","장기 진료를 맡고 기록을 쌓는다","다른 전문의와 공동 진료를 시작한다",.05,.02,20,1],
      ["서로 다른 증상","환자 기록을 비교하자 공통된 특징이 나타납니다. 성급한 결론보다 정확한 연구가 필요합니다.","의학 문헌과 검사 자료를 연구한다","여러 진료소에 협력 연구를 요청한다",.07,.03,30,1],
      ["첫 치료의 실패","기존 치료를 개선했지만 환자의 증상은 다시 악화되었습니다. 실패를 인정하고 새로운 접근을 준비합니다.","실패 원인을 분석한다","전문의들과 연구 계획을 다시 세운다",.06,.02,40,2],
      ["새로운 치료법","장기간의 검증을 거친 연구 결과가 나왔습니다. 전문가들과 함께 안전성과 효과를 확인할 차례입니다.","공동 검증을 이끌어 치료법을 완성한다","연구 결과를 공개하고 검증을 요청한다",.12,.04,55,2],
      ["되찾은 일상","오랜 치료를 마친 환자가 일상으로 돌아왔습니다. 연구 결과를 어떻게 남길지 결정해야 합니다.","치료법을 무료로 널리 보급한다","의료진을 교육하고 치료 체계를 만든다",.1,.05,65,3]
    ]},
    "조선공": {title:"전설의 배를 만드는 자",award:"전설의 명선 건조",stages:[
      ["미완성 설계도","오래 보관해 온 설계도에 자신만의 선박을 그려 넣습니다. 거친 바다에도 견딜 배가 목표입니다.","새로운 구조를 설계한다","검증된 선형을 발전시킨다",.06,.025,20,1],
      ["보물나무 아담의 조각","공인된 목재 상인이 아담의 목재를 제공할 수 있다고 합니다. 적지 않은 자금이 필요합니다.","필요한 목재를 직접 확보한다","선주와 비용을 나눠 확보한다",.3,.12,30,1],
      ["뼈대가 모습을 드러내다","동료들과 선박의 뼈대를 세웠습니다. 작은 오차도 오랜 항해에서는 치명적일 수 있습니다.","정밀 검사를 거쳐 건조한다","숙련 장인과 함께 공정을 진행한다",.15,.06,40,2],
      ["첫 시험 항해","완성 직전의 배를 바다에 띄웠습니다. 여러 차례 시험 운항에서 발견한 문제를 해결해야 합니다.","내구성 개선에 투자한다","선원들의 의견을 반영해 수정한다",.1,.04,55,2],
      ["바다에 남을 이름","선주와 선원들이 완성된 배 앞에 섰습니다. 오랜 작업이 마침내 결실을 맺습니다.","최고의 완성도를 확인하고 인도한다","장인들의 이름을 함께 새겨 인도한다",.08,.035,65,3]
    ]},
    "상인": {title:"바다를 잇는 거대 상단",award:"바다를 잇는 무역상단",stages:[
      ["작은 거래 장부","자신의 이름으로 작은 거래를 시작할 기회가 생겼습니다. 위험을 감당할 만큼의 자금이 필요합니다.","상품을 매입해 첫 거래를 시작한다","동업자와 자본을 나눠 시작한다",.2,.08,20,1],
      ["새로운 무역로","두 섬의 물가와 필요한 물자가 다릅니다. 운송 비용과 위험을 계산해야 합니다.","새 거래처와 직접 계약한다","기존 상선과 운송 계약을 맺는다",.15,.05,30,1],
      ["경쟁 상단의 도전","경쟁 상단이 더 싼 운송료를 내세워 거래처를 빼앗으려 합니다.","서비스 개선에 투자한다","장기 계약과 신뢰로 대응한다",.2,.06,40,2],
      ["상단의 첫 정기 항로","여러 거래처가 모여 정기 운송을 제안합니다. 이제 조직적인 운영이 필요합니다.","창고와 운송망을 확충한다","협력 상인들과 공동 운영한다",.3,.12,55,2],
      ["바다를 잇는 이름","오랜 거래 끝에 당신의 상단이 여러 섬의 생활 물자를 책임지게 되었습니다.","안정적인 물자 공급망을 완성한다","동업자와 수익을 공유하는 상단을 만든다",.25,.1,65,3]
    ]},
    "어부": {title:"평생의 숙적",award:"전설의 물고기를 낚은 어부",stages:[
      ["거대한 은빛 지느러미","조업 중 전설로만 듣던 은빛 물고기가 모습을 드러냈습니다. 그날의 모습을 기록합니다.","어장과 이동 시기를 기록한다","노련한 어부들에게 이야기를 듣는다",.04,.015,20,1],
      ["끊어진 낚싯줄","마침내 물고기가 낚싯줄에 걸렸지만 장비가 견디지 못했습니다. 실패를 발판으로 삼습니다.","장비의 문제를 분석한다","동료 어부와 실패 원인을 연구한다",.06,.02,30,1],
      ["오래 준비한 장비","기록을 검토하고 강한 장비와 안전한 작업 계획을 준비합니다.","장비를 직접 마련한다","어업 조합과 장비를 공동 준비한다",.14,.05,40,2],
      ["다시 나타난 은빛 물고기","좋은 날씨에 물고기가 다시 나타났습니다. 오랜 경험과 동료들의 협력이 필요한 순간입니다.","준비한 장비로 도전한다","동료들과 함께 포획에 도전한다",.08,.03,55,2],
      ["평생의 숙적을 넘어서다","오랜 도전 끝에 전설의 물고기를 안전하게 배 가까이 끌어왔습니다. 이제 그 물고기의 운명을 정합니다.","기록을 남기고 물고기를 놓아준다","어업 조합과 함께 포획 기록을 인증한다",.025,.01,65,3]
    ]}
  };

  function create(api) {
    const P=()=>api.player();
    const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
    const valid=(job,p=P())=>!!p && p.alive!==false && p.age>=18 &&
      p.status==="민간인" && p.job===job && !p.story && !p.flags?.retired && !p.flags?.impelDown && !p.flags?.storyFinale?.completed;
    const state=(p,job,make=false)=>{
      const f=p.flags;
      if(!make) return f?.civilianCareerArcs?.[job] || {stage:0,next:0};
      p.flags=p.flags||{}; const all=p.flags.civilianCareerArcs||(p.flags.civilianCareerArcs={});
      return all[job]||(all[job]={stage:0,next:0});
    };
    const amount=(fraction)=>Math.max(0,Math.round(clamp(Number(api.salary())||420000,200000,5000000)*fraction/1000)*1000);
    const reqFor=(job,e)=>({...(e.cost?{money:amount(e.cost)}:{}),...(e.minSkill?{skill:{[jobs[job].skill]:e.minSkill}}:{}),...(e.minKnowledge?{knowledge:e.minKnowledge}:{})});
    const requirements=(job,e,p)=>valid(job,p) && (p.rankLevel||0)>=(e.minRank||0) &&
      api.skill(jobs[job].skill)>=(e.minSkill||0) && (p.knowledge||0)>=(e.minKnowledge||0);
    const available=(s,p)=>p.seenScenes?.[s.key]==null || p.age-p.seenScenes[s.key]>=s.cooldown;
    function effects(job,e,paid=0) {
      const p=P();
      if(paid) p.money=Math.max(0,p.money-paid);
      if(e.cost && !paid) p.money=Math.max(0,p.money-amount(e.cost));
      if(e.reward) p.money+=amount(e.reward);
      for(const k of ["health","happiness","knowledge","relationship","reputation"])
        if(e[k]) p[k]=(Number(p[k])||0)+e[k];
      if(e.skill) api.grow(jobs[job].skill,e.skill);
      if(e.standing) api.standing(e.standing);
      if(e.mod) api.mod({id:"civilian_job_"+jobs[job].id,label:"직업 활동 성과",until:api.year()+5,mult:e.mod,jobs:[job],statuses:["민간인"]});
      if(e.fruitChance){
        const ok=!p.fruit && !(p.fruitCount>0) && !p.flags?.hiddenFruit && p.age-(p.flags?.civilianFruitAge??-99)>=10;
        if(ok && api.random()<e.fruitChance) {
          p.flags=p.flags||{};p.flags.civilianFruitAge=p.age;
          api.fruit(job);
          api.log("일하는 중 진짜 악마의 열매를 발견함");
        } else api.log("감정 결과 악마의 열매가 아닌 것으로 밝혀짐");
      }
    }
    function ordinary(job,row,i) {
      const p=P(), def=jobs[job], rule=row[4]||{};
      if(!valid(job,p)||rule.government&&api.freed()||rule.fruit&&(p.fruit||p.fruitCount>0||p.flags?.hiddenFruit||p.age-(p.flags?.civilianFruitAge??-99)<10))return null;
      const key="jobx_civil_"+def.id+"_"+(i+1);
      const validNow=()=>P()===p&&valid(job,p)&&(!rule.government||!api.freed())&&(!rule.fruit||(!p.fruit&&!(p.fruitCount>0)&&!p.flags?.hiddenFruit&&p.age-(p.flags?.civilianFruitAge??-99)>=10));
      const choices=[row[2],row[3]].filter(x=>!x[2].minRank||(p.rankLevel||0)>=x[2].minRank).map(([title,desc,e])=>{
        const req=reqFor(job,e),cost=req.money||0;
        return {title,desc:desc+(cost?" · 필요 자금 "+cost.toLocaleString()+" 베리":""),req,run:()=>{
          if(!validNow()||!requirements(job,e,p)||p.money<cost)return;
          const success=e.chance==null||api.random()<clamp(e.chance+api.skill(def.skill)/250+(p.knowledge||0)/500,.05,.9);
          if(cost)p.money-=cost;
          if(success)effects(job,{...e,cost:0});
          else effects(job,{...(e.fail||{happiness:-3}),cost:0});
          api.log(row[0]+" — "+title+(success?"":" (실패)"));
        }};
      });
      return {key,title:row[0],body:row[1],minAge:18,cooldown:8,choices,callbackValid:validNow};
    }
    function arc(job) {
      const p=P(),def=jobs[job],a=arcs[job];
      if(!a||!valid(job,p))return null;
      const s=state(p,job),n=s.stage||0;
      if(n>=a.stages.length||p.age<(s.next||0))return null;
      const row=a.stages[n], [title,body,main,alt,mainCost,altCost,skill,rank]=row;
      if(api.skill(def.skill)<skill||(p.rankLevel||0)<rank)return null;
      const validNow=()=>P()===p&&valid(job,p)&&(state(p,job).stage||0)===n&&p.age>=(state(p,job).next||0)&&api.skill(def.skill)>=skill&&(p.rankLevel||0)>=rank;
      const choose=(label,fraction,collab)=>{
        const cost=amount(fraction);
        return {title:label,desc:"프로젝트 진행 · 필요 자금 "+cost.toLocaleString()+" 베리 · "+(collab?"동료의 협력과 안정적인 진행":"직접 투자하고 경험을 쌓음"),req:{money:cost,skill:{[def.skill]:skill}},run:()=>{
          if(!validNow()||p.money<cost)return;
          p.money-=cost;
          const rec=state(p,job,true);
          rec.next=p.age+3;
          const risky=(job==="어부"&&n===3)||(job==="요리사"&&n===3);
          const chance=clamp(.55+api.skill(def.skill)/250+(collab?.06:0),.55,.95);
          if(risky&&api.random()>=chance){
            api.grow(def.skill,3);p.happiness-=3;api.log(title+" — 이번 도전은 실패했지만 경험을 쌓음");return;
          }
          rec.stage=n+1;
          api.grow(def.skill,collab?3:5);
          if(collab)p.relationship+=3;else p.knowledge+=2;
          api.standing(n===4?6:3);
          if(n===4){
            rec.completedAge=p.age;
            p.happiness+=8;p.reputation+=6;
            api.achieve(a.award);
            api.mod({id:"civilian_arc_"+def.id,label:a.award,until:api.year()+12,mult:1.15,jobs:[job],statuses:["민간인"]});
            api.log(a.title+" — 완결");
          }else api.log(a.title+" — "+title+" 완료 ("+rec.stage+"/5)");
        }};
      };
      return {key:"jobx_civarc_"+def.id+"_"+n,title:a.title+" — "+title,body:body+"\n\n직업 서사 "+(n+1)+"/5",minAge:18,major:true,keep:true,cooldown:4,callbackValid:validNow,choices:[
        choose(main,mainCost,false),choose(alt,altCost,true),
        {title:"다음 기회를 기다린다",desc:"현재까지의 진행을 유지한다.",run:()=>{if(validNow()){state(p,job,true).next=p.age+4;api.log(a.title+" — 준비를 미룸");}}}
      ]};
    }
    function candidates(job) {
      const p=P();
      if(!jobs[job]||!valid(job,p))return [];
      return jobs[job].events.map((row,i)=>ordinary(job,row,i)).filter(s=>s&&available(s,p));
    }
    function next(job,old=[]) {
      const p=P();
      if(!jobs[job]||!valid(job,p))return null;
      const a=arc(job);
      if(a&&available(a,p)&&api.random()<.65)return a;
      const all=[...candidates(job),...old];
      const fresh=all.filter(s=>p.seenScenes?.[s.key]==null);
      const pool=fresh.length?fresh:all;
      if(!pool.length)return a&&available(a,p)?a:null;
      return pool[Math.floor(api.random()*pool.length)];
    }
    function hint(){
      const p=P(),job=p?.job,a=arcs[job];
      if(!a||!valid(job,p))return "";
      const s=state(p,job),n=s.stage||0;
      if(n>=5)return a.title+" — 완결";
      const row=a.stages[n];
      return a.title+" "+n+"/5 · 다음 단계: "+row[0]+" · "+jobs[job].skill+" "+row[7]+" 이상 · "+(api.rankName?.(row[8]) || "직급 단계 "+row[8])+" 이상";
    }
    return {next,candidates,arc,hint};
  }
  const exported={create,jobs,arcs};
  if(typeof module!=="undefined"&&module.exports)module.exports=exported;
  else root.CivilianCareerEvents=exported;
})(typeof window!=="undefined"?window:globalThis);
