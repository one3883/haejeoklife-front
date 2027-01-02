/* 악마의 열매 등급 및 공통 밸런스의 단일 원본. 기존 전용 루트/기술은 각 시스템에 유지한다. */
(function(root){
"use strict";
const grades = {
  "SS": [
    "고무고무 열매",
    "용용 열매 모델 니드호그",
    "어둠어둠 열매"
  ],
  "S": [
    "흔들흔들 열매",
    "물고기물고기 열매 모델 청룡",
    "마그마그마 열매",
    "번쩍번쩍 열매",
    "얼음얼음 열매",
    "힘힘 열매",
    "쿠릉쿠릉 열매",
    "하비하비 열매",
    "수술수술 열매",
    "쿠궁쿠궁 열매"
  ],
  "A": [
    "숲숲 열매",
    "이글이글 열매",
    "모래모래 열매",
    "새새 열매 모델 불사조",
    "개개 열매 모델 오오쿠치노마카미",
    "독독 열매",
    "골드골드 열매",
    "소울소울 열매",
    "나이나이 열매",
    "홀로홀로 열매",
    "찰강찰강 열매",
    "둥실둥실 열매",
    "뱀뱀 열매 모델 야마타노오로치",
    "럭키럭키 열매"
  ],
  "B": [
    "폭폭 열매",
    "눈눈 열매",
    "무기무기 열매",
    "그림자그림자 열매",
    "용용 열매 모델 알로사우루스",
    "용용 열매 모델 브라키오사우루스",
    "가스가스 열매",
    "베리어베리어 열매",
    "용용 열매 모델 스피노사우루스",
    "용용 열매 모델 파키케팔로사우루스",
    "용용 열매 모델 트리케라톱스",
    "부활부활 열매",
    "실실 열매",
    "떡떡 열매",
    "꽃꽃 열매",
    "사람사람 열매 모델 대불",
    "개개 열매 모델 구미호"
  ],
  "C": [
    "고양이고양이 열매 모델 검치호",
    "고양이고양이 열매 모델 표범",
    "싹뚝싹뚝 열매",
    "뭉게뭉게 열매",
    "늪늪 열매",
    "코끼리코끼리 열매",
    "뱀뱀 열매 모델 아나콘다",
    "소소 열매 모델 기린",
    "뱀뱀 열매 모델 킹코브라",
    "사람사람 열매",
    "거미거미 열매 모델 로사미갈레",
    "투명투명 열매",
    "동강동강 열매",
    "문문 열매",
    "시간시간 열매",
    "매료매료 열매",
    "호르몬호르몬 열매",
    "성성 열매"
  ],
  "D": [
    "가시가시 열매",
    "흉내흉내 열매",
    "스프링스프링 열매",
    "느릿느릿 열매",
    "밀랍밀랍 열매",
    "킬로킬로 열매",
    "매끈매끈 열매",
    "소소 열매 모델 바이슨",
    "개개 열매 모델 닥스훈트",
    "새새 열매 모델 팔콘",
    "두더지두더지 열매",
    "개개 열매 모델 자칼",
    "말말 열매",
    "사람사람 열매 모델 원붕이",
    "벌레벌레 열매 모델 장수풍뎅이",
    "벌레벌레 열매 모델 말벌",
    "우걱우걱 열매",
    "대굴대굴 열매",
    "고요고요 열매",
    "벌컥벌컥 열매"
  ]
};
const weights = {
  "SS": 2,
  "S": 8,
  "A": 15,
  "B": 20,
  "C": 25,
  "D": 30
};
const power = {
  "SS": 48,
  "S": 40,
  "A": 30,
  "B": 20,
  "C": 12,
  "D": 8
};
const acquisition = {
  "SS": [
    24,
    34
  ],
  "S": [
    20,
    30
  ],
  "A": [
    14,
    20
  ],
  "B": [
    9,
    14
  ],
  "C": [
    5,
    9
  ],
  "D": [
    3,
    5
  ]
};
const awakening = {
  "SS": 0.18,
  "S": 0.15,
  "A": 0.1,
  "B": 0.05,
  "C": 0,
  "D": -0.02
};
const damage = {
  "SS": 1.35,
  "S": 1.25,
  "A": 1.12,
  "B": 1,
  "C": 0.9,
  "D": 0.82
};
// 매료매료의 발견 등급은 C로 고정하고, 보유자의 미모에 따라 실효 등급과 석화 강도를 계산한다.
// [최소 미모, 실효 등급, 적 행동 위력 감소율] — 기존 미모 사건의 30/50/70 기준과 일치.
const beautyGrades=Object.freeze([[70,"S",0.54],[50,"A",0.46],[30,"B",0.38],[0,"C",0.30]].map(row=>Object.freeze(row)));
const order=Object.freeze(Object.keys(grades));
for(const g of order){Object.freeze(grades[g]);Object.freeze(acquisition[g]);}
const weighted=Object.freeze(order.flatMap(g=>Array(weights[g]).fill(g)));
const gradeOf=Object.freeze(Object.fromEntries(order.flatMap(g=>grades[g].map(f=>[f,g]))));
// The same grade-weighted draw is used by normal mode and scripted discoveries.
function roll(excluded=[],random=Math.random){
 const omit=new Set(excluded),eligible=Object.fromEntries(order.map(g=>[g,grades[g].filter(f=>!omit.has(f))]));
 const pool=weighted.filter(g=>eligible[g].length);
 if(!pool.length)return null;
 const grade=pool[Math.floor(random()*pool.length)],fruits=eligible[grade];
 return fruits[Math.floor(random()*fruits.length)];
}
// 지금 기술로 쓸 수 있는 열매인지. 시간시간은 늘 제외, 부활부활은 한 번 되살아난 뒤부터 쓴다.
const usable=(fruit,player)=>!!fruit&&fruit!=="시간시간 열매"&&(fruit!=="부활부활 열매"||!!player?.flags?.revivalUsed);
const api=Object.freeze({usable,grades:Object.freeze(grades),order,weights:Object.freeze(weights),weighted,gradeOf,roll,beautyGrades,power:Object.freeze(power),acquisition:Object.freeze(acquisition),awakening:Object.freeze(awakening),damage:Object.freeze(damage)});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DevilFruits=api;
})(typeof globalThis!=="undefined"?globalThis:this);
