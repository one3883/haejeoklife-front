/* FruitAvatar — 32×44 integer-pixel artwork, no image assets or random draws.
   Each row has its own silhouette, palette, surface motif, stem and design note.
   Published design references: One Piece manga/anime/Magazine; One Piece Wiki,
   Category:Shown Devil Fruits. Unverified details are artist interpretations.
   Add a row here when FRUIT_GRADES gains a fruit; tools/test-fruit-avatar.cjs checks coverage. */
(function(root){
"use strict";
const W=32,H=44,INK="#24232c";
const tiers=typeof module!=="undefined"&&module.exports?require("./devil-fruits.js"):root.DevilFruits;
// name | silhouette (x,y pairs) | light/base/shade/deep | surface | stem | design note | reference
const rows=[
["흔들흔들 열매","14,11 18,11 20,15 21,20 26,24 29,30 27,35 23,38 10,38 5,35 3,30 6,24 11,20 12,15","b6e8f3 70b8dc 447ba9 29496f","crack","hook","푸른 배, 아래쪽의 균열","공개 외형 참고"],
["고무고무 열매","12,12 19,12 25,15 28,20 29,27 26,33 22,37 10,37 5,34 3,28 3,21 7,15","d6adf2 a77cce 7753a2 493261","melon","double","보랏빛 멜론, S자 나선","공개 외형 참고"],
["물고기물고기 열매 모델 청룡","11,11 20,11 24,14 27,18 29,24 27,30 23,35 16,39 9,35 5,30 3,24 5,18 8,14","b6e9f8 6da7dc 3e609e 253b70","scale","horn","청색 비늘이 겹친 타원형","공개 외형 참고"],
["마그마그마 열매","8,17 11,12 14,17 18,10 20,16 24,14 25,21 28,25 29,32 25,37 19,39 10,38 4,33 3,26","ffb65b e66a32 a1362a 55252b","lava","char","용암이 갈라진 검붉은 화산형","창작"],
["번쩍번쩍 열매","16,10 20,15 24,13 25,20 30,23 26,28 27,33 21,34 16,39 11,35 5,35 6,28 2,23 7,20 8,14 13,16","fff7b5 f0d056 c48b35 79572c","rays","gold","빛을 모은 별 모양","창작"],
["얼음얼음 열매","13,10 19,12 22,16 26,18 28,26 25,33 19,39 14,38 8,35 4,29 5,21 9,17","effcff a4e2ee 65afcc 3d6d98","ice","frost","각진 얼음 결정 배","창작"],
["용용 열매 모델 니드호그","11,12 16,10 22,13 24,10 26,17 28,23 28,30 24,35 19,40 12,38 7,34 3,28 4,21 7,15","b5a6d7 77708e 4c425e 292338","thornscale","thorn","용의 거친 비늘과 뿌리형 줄기","공개 확인 불충분 · 창작 해석"],
["힘힘 열매","9,14 16,12 23,14 28,19 29,26 26,32 21,36 11,37 5,33 3,27 4,20","f9b98b d58050 a34b37 62332b","muscle","thick","근육처럼 갈라진 단단한 호박","창작"],
["찰강찰강 열매","12,11 20,11 22,14 26,14 26,18 29,21 27,25 29,30 25,34 22,37 17,39 10,37 6,34 3,30 5,25 3,21 6,18 6,14 10,14","d0d7d4 84968f 505f62 303b46","gasha","steel","기어처럼 돌출된 금속빛 과실과 리벳·나선 무늬","게임 창작"],
["어둠어둠 열매","10,12 15,13 20,11 25,14 25,18 28,19 29,24 27,27 29,30 25,35 22,35 19,39 13,38 10,35 6,36 3,31 4,27 2,23 5,19 5,15","d6b4ec a77acb 72539c 422e65","cluster","leaf","보라색 송이, 넓은 초록 잎","공개 외형 참고"],
["하비하비 열매","8,13 23,13 28,17 28,21 23,23 23,29 28,31 28,35 23,38 8,38 4,35 4,31 9,29 9,23 4,21 4,17","f6af94 db5d58 a83e4e 65303d","yoyo","windkey","붉은 요요 외피, 연노란 나선 코어와 태엽 손잡이","공개 외형 참고"],
["쿠릉쿠릉 열매","13,11 20,11 23,16 28,18 29,24 25,29 27,32 22,37 15,38 8,35 3,30 4,24 7,20 8,15","fcf1a6 e5be55 ae833b 64502b","bolt","zig","번개 줄기와 뇌운형 돌기","공개 외형 참고 · 세부 해석"],
["쿠궁쿠궁 열매","9,15 23,15 27,19 29,24 28,31 23,37 9,37 3,31 3,23 6,18","c3b8e4 9181bd 67568f 3d315d","orbit","ring","중력의 고리, 눌린 원반형","창작"],
["수술수술 열매","16,17 12,13 7,13 3,17 2,23 5,29 10,34 16,40 22,34 27,29 30,23 29,17 25,13 20,13","ffaaa1 e55b60 b93649 712b3d","heart","tee","붉은 하트와 T자 녹색 줄기","공개 외형 참고"],
["이글이글 열매","4,22 7,16 8,21 13,11 15,18 20,12 22,19 26,16 29,24 28,31 25,35 19,38 10,38 5,34 2,28","ffdd81 f49a35 c94b2b 84362b","flame","curl","황금빛 불꽃 돌기가 모인 열매","공개 외형 참고"],
["모래모래 열매","12,14 20,14 24,19 26,12 29,12 30,20 27,25 28,30 24,35 18,38 12,38 6,35 3,29 4,24 2,20 3,12 6,12 8,19","f6dfa2 d5ae68 a58248 715b38","sand","leaf","황갈색 둥근 선인장과 위쪽 두 팔","공개 외형 참고"],
["실실 열매","14,11 18,11 20,17 20,21 25,25 27,31 25,36 20,39 11,39 6,36 4,31 6,25 11,21 12,16","f6e7ff d5b8df a28ab9 725d93","thread","pink","옅은 라일락 배와 자홍색 줄기","공개 외형 참고"],
["떡떡 열매","10,16 14,12 19,13 23,17 27,20 29,26 27,32 22,36 10,36 5,33 3,27 5,20","fff9ea e1d8cb b7a8a4 786b77","mochi","soft","희고 부드럽게 둥근 찹쌀 덩어리","공개 외형 참고"],
["새새 열매 모델 불사조","12,12 20,12 24,16 27,22 28,29 25,35 20,39 12,39 7,35 4,29 5,22 8,16","d5e690 8bbd69 527e54 305843","pine","crown","녹색 파인애플, 돌기마다 나선","공개 외형 참고"],
["개개 열매 모델 오오쿠치노마카미","12,12 20,12 26,16 29,23 28,30 23,35 16,38 9,36 4,31 3,24 6,17","ffca83 e49c4e b76b38 77482e","topcurl","tanleaf","주황색 둥근 열매, 윗부분 소용돌이와 갈색 잎","공개 외형 참고"],
["독독 열매","8,15 15,11 21,13 26,18 28,23 26,28 29,32 25,37 19,35 16,39 11,37 7,39 3,33 5,28 3,23","e3a4ed a75ebc 713f94 47305e","drip","crooked","보라색 독액이 맺힌 외피","창작"],
["고양이고양이 열매 모델 표범","5,12 11,16 16,14 22,16 27,12 28,20 29,26 25,34 20,38 11,38 5,33 3,26 4,20","ffe39a dba94e a87535 624029","rosette","short","고양이 귀와 표범 반점","공개 외형 참고"],
["폭폭 열매","12,14 20,14 25,17 28,23 28,31 23,37 9,37 4,32 3,25 6,18","c5a2e5 7954a6 493674 302442","bomb","fuse","짙은 보라 사과와 분홍 나선, 도화선","공개 외형 참고"],
["싹뚝싹뚝 열매","13,11 18,11 20,18 24,16 27,10 29,15 29,23 27,31 22,37 17,39 12,38 7,34 4,28 3,19 5,13 8,17 11,22","e9e3b3 c3c7a1 879a9b 53677a","blades","steel","칼날을 닮은 바나나 송이","공개 외형 참고 · 채색 해석"],
["뭉게뭉게 열매","8,17 11,12 17,12 21,16 26,15 29,20 28,24 30,28 27,33 22,34 19,38 13,37 9,34 4,35 2,29 4,25 3,21","f1eee9 c4c4c8 9295a5 5d6375","cloud","crooked","회색 연기 뭉치, 비틀린 줄기","공개 외형 참고"],
["눈눈 열매","16,11 21,14 23,18 28,20 27,25 30,29 25,32 23,36 17,39 11,37 6,33 2,28 5,23 5,19 10,17","fffdf1 d6edf1 9dbecf 64869f","snow","frost","눈꽃처럼 여섯 갈래로 퍼진 과실","창작"],
["늪늪 열매","12,13 21,12 25,18 26,24 29,30 27,36 22,38 17,36 12,39 8,36 4,37 2,32 5,25 6,18","bdc985 879652 596b3e 3c4931","mud","reed","축축한 늪의 물방울과 진흙띠","창작"],
["무기무기 열매","13,11 19,11 23,16 23,20 28,24 28,30 22,36 16,40 10,36 4,30 4,24 9,20 9,16","e4d9c8 a5a4a5 6f7683 404b5b","rivet","steel","장갑판과 리벳이 있는 철제 과실","창작"],
["홀로홀로 열매","13,12 19,12 20,18 24,16 25,11 28,14 29,22 27,30 24,35 20,37 16,38 12,37 8,35 4,30 3,22 4,14 7,11 8,16 12,18","fff3cb e8d599 c1ad7c 8b8063","phantoms","tee","연노란 바나나 다섯 갈래와 유령 눈 무늬","공개 외형 참고"],
["그림자그림자 열매","12,12 20,12 26,16 28,23 28,29 24,35 18,38 12,38 6,35 3,29 4,21 7,16","77707e 4b4659 35323f 25232e","shadow","leafwrap","검은 구체와 감싸는 녹색 잎","공개 외형 참고"],
["꽃꽃 열매","16,10 21,13 25,12 28,17 27,21 30,26 26,31 27,35 21,38 16,36 10,39 5,35 6,31 2,26 5,21 4,17 9,13 13,15","ffc0cf e78da8 b95484 80395b","petal","leaf","분홍 꽃잎과 노란 중심","공개 외형 참고"],
["문문 열매","10,12 22,12 25,15 25,20 29,23 28,33 23,37 9,37 4,33 3,23 7,20 7,15","cda779 ad794d 80543c 4d3830","door","hinge","각진 문짝과 나무 테두리","창작"],
["소소 열매 모델 기린","12,11 18,11 20,17 25,13 27,16 28,23 25,31 20,37 15,39 9,36 5,31 3,25 4,17 7,14 10,20","ffe1a1 dcb471 a6733b 6a4b2f","banana","short","기린빛 바나나 송이, 굽은 분절과 나선","공개 외형 참고 · 채색 해석"],
["용용 열매 모델 알로사우루스","13,11 19,13 23,12 25,17 29,20 28,25 25,31 21,37 12,39 6,34 4,27 6,21 8,15","e8c48d c19a58 8a663e 503d32","claw","claw","톱니형 능선과 발톱 무늬","창작"],
["용용 열매 모델 브라키오사우루스","13,10 18,10 20,13 20,23 25,26 28,32 25,36 19,39 9,38 4,34 5,29 11,24 11,14","d9dca0 a4b373 6e8955 405740","neck","long","긴 목 같은 윗부분과 큰 몸통","창작"],
["고양이고양이 열매 모델 검치호","6,13 12,16 20,16 26,12 28,19 29,27 25,34 21,34 19,40 16,36 13,40 11,34 7,34 3,27 4,19","f9c395 d99457 a76540 633b32","tiger","fang","굵은 줄무늬와 두 송곳니형 돌기","창작"],
["가시가시 열매","16,11 19,16 24,12 24,18 29,17 27,23 30,27 26,30 29,35 22,34 19,39 15,36 10,39 9,34 3,35 6,29 2,25 6,22 4,17 10,18 10,12","bad595 83a75f 52733e 334b32","spike","thorn","가시투성이의 선인장형 열매","창작"],
["흉내흉내 열매","6,12 11,12 13,16 11,20 14,24 16,26 18,24 21,20 19,16 21,12 26,12 29,17 27,21 30,27 29,33 25,38 19,38 16,34 13,38 7,38 3,33 2,27 5,21 3,17","f5d0ac d9a07b a76b57 754745","mirror","twin","연결된 두 개의 박과 열매, 대칭 소용돌이","공개 외형 참고 · 채색 해석"],
["스프링스프링 열매","12,11 21,11 24,15 22,19 26,22 23,26 27,30 24,35 20,38 11,38 7,34 9,30 5,26 8,22 5,18 8,14","e0c9a9 bc9970 87694e 594437","coil","spring","나선 스프링처럼 층이 겹친 과실","창작"],
["투명투명 열매","12,12 20,12 25,16 27,21 28,27 24,34 20,37 12,37 7,33 4,27 5,21 8,16","f2f6f0 d6e2de 9eafb4 637b87","glass","clear","옅은 유리빛 반투명 느낌","창작"],
["느릿느릿 열매","10,15 21,14 25,18 26,22 29,26 26,32 22,36 16,37 10,35 5,33 3,28 5,23 6,19","f6b8d4 d58dbd 9f5799 6e3f78","time","loop","느린 파동과 달팽이 같은 곡선","창작"],
["밀랍밀랍 열매","14,12 18,12 20,15 24,15 26,20 25,25 24,31 20,39 13,39 8,35 6,29 5,22 7,16 11,16","fff8dc e4ddc3 bbb3a0 81786d","wax","drip","녹아내리는 윗부분과 흰 파파야","공개 외형 참고"],
["킬로킬로 열매","11,11 21,11 23,17 25,20 29,32 26,37 6,37 3,32 7,20 9,17","ffc5de e58bad b75b8a 743e64","weight","handle","분홍 추 모양의 단단한 과실","공개 외형 참고 · 세부 해석"],
["동강동강 열매","12,11 20,11 24,15 26,21 26,30 23,35 19,39 12,39 8,35 5,30 5,21 8,15","dcb3f0 b189d3 8562b0 543d77","slice","leaf","세로 타원형 보라 과실과 분절 무늬","공개 외형 참고"],
["매끈매끈 열매","13,12 19,12 24,15 28,21 27,28 23,33 17,38 11,36 6,32 3,26 5,19 9,15","ffdbdc eea6b8 c87e99 8e506a","gloss","curly","분홍 복숭아와 짙은 나선, 녹색 줄기","공개 외형 참고"],
["소소 열매 모델 바이슨","7,14 12,12 16,15 20,12 25,14 28,20 27,26 23,32 16,39 10,34 5,28 3,21","938995 655c6a 443e4c 2e2937","fur","bull","검은 딸기형 과실과 흰 들소 뿔","공개 외형 참고"],
["개개 열매 모델 닥스훈트","5,19 8,15 14,14 21,15 26,17 29,22 28,28 24,32 19,35 10,35 4,31 2,26","eac28e c58c50 875b3b 523a2d","longfur","tail","가로로 긴 닥스훈트형 과실","창작"],
["새새 열매 모델 팔콘","16,11 20,15 25,16 28,21 26,29 22,34 16,39 10,34 6,29 4,22 7,17 12,15","f0d8a8 b9a082 82736d 4e4b52","feather","beak","매의 깃털처럼 내려가는 층","창작"],
["두더지두더지 열매","9,17 13,12 19,12 23,17 27,21 29,28 25,34 20,37 12,37 7,34 3,28 5,21","c4b3a3 998077 685b5b 443c46","burrow","root","흙빛 뿌리형 과실과 굴 무늬","창작"],
["개개 열매 모델 자칼","7,12 11,16 16,13 21,16 25,12 26,20 29,24 26,32 21,36 16,39 11,36 6,32 3,24 6,20","e8c49a b98b5e 856149 503b34","jackal","ears","뾰족한 귀와 사막색 얼굴선","창작"],
["말말 열매","12,11 20,11 23,15 25,20 26,28 24,34 19,39 11,38 7,34 5,27 7,20 9,15","dcb69c b2836d 805a53 513b3d","mane","mane","말갈기 능선과 길쭉한 자두","창작"],
["코끼리코끼리 열매","10,15 16,12 22,15 27,15 30,20 29,28 24,34 21,35 18,39 14,39 11,35 8,34 3,28 2,20 5,15","c7cbd7 9b9eb4 6b718a 43495d","ear","trunk","넓은 귀 모양 엽과 말린 코 줄기","창작"],
["뱀뱀 열매 모델 아나콘다","10,12 20,13 26,18 28,24 27,29 23,33 19,36 12,39 6,36 4,31 5,25 9,22 12,18 10,16","d1da91 8eae64 5f8247 3b5634","snake","coil","굵게 말린 뱀과 타원 반점","창작"],
["뱀뱀 열매 모델 킹코브라","13,12 19,12 25,15 29,21 28,26 23,30 20,33 19,39 13,39 12,33 9,30 4,26 3,21 7,15","ead095 c7a45f 887442 584632","cobra","fang","코브라 후드처럼 넓고 아래가 좁은 열매","창작"],
["사람사람 열매","12,12 20,12 26,16 29,22 28,26 20,27 20,34 23,38 9,38 12,34 12,27 4,26 3,22 6,16","ffb1a3 d95f63 a13e49 632e3a","mushroom","mush","붉은 버섯 갓과 밝은 자루","공개 외형 참고"],
["사람사람 열매 모델 원붕이","9,14 16,11 23,14 27,14 29,19 27,24 28,29 23,35 16,38 9,35 4,29 5,24 3,19 5,14","efcf96 c89d60 8e623f 563b32","monkey","tail","둥근 귀와 원숭이 꼬리 줄기","게임 창작"],
["용용 열매 모델 스피노사우루스","11,13 14,10 17,14 20,10 23,15 26,18 29,24 26,31 20,36 13,39 7,34 3,28 5,22 8,17","c9b5d6 8f80af 66578c 403858","sail","sail","등의 돛을 닮은 긴 능선","창작"],
["용용 열매 모델 파키케팔로사우루스","9,12 15,10 22,12 27,17 29,23 27,29 24,34 18,37 12,37 6,33 3,27 3,21 5,16","e9bd9d c4916c 93654f 5e433b","dome","knob","두꺼운 둥근 머리와 울퉁불퉁한 돌기","창작"],
["용용 열매 모델 트리케라톱스","7,14 13,16 16,11 19,16 25,14 28,19 30,25 26,32 21,36 16,39 11,36 6,32 2,25 4,19","e4c18a bfa167 857646 524c36","frill","threehorn","세 뿔과 방패 같은 프릴","창작"],
["벌레벌레 열매 모델 장수풍뎅이","12,13 20,13 25,16 27,21 27,29 23,36 17,39 11,37 6,33 4,27 5,20 8,16","c3a38c 8f6858 624845 3f3338","shell","beetle","딱지날개와 Y자 뿔 줄기","창작"],
["벌레벌레 열매 모델 말벌","11,12 21,12 25,17 26,22 23,26 25,30 21,36 16,40 11,36 7,30 9,26 6,22 7,17","ffe595 e8b94e b27d38 664a2c","wasp","antenna","잘록한 허리와 검은 띠","창작"],
["거미거미 열매 모델 로사미갈레","8,16 12,12 20,12 24,16 27,20 29,25 27,31 22,35 18,39 14,38 10,35 5,31 3,25 5,20","d3b0a6 9d777b 6b505f 423447","web","spider","거미줄 격자와 갈라진 줄기","창작"],
["숲숲 열매","16,11 20,14 24,12 29,18 27,23 30,27 26,32 25,36 19,39 15,36 10,39 5,34 6,29 2,24 5,19 9,16 12,12","cde89a 85b862 527b42 354d34","forest","foreststem","층층이 솟은 수관과 나뭇결, 갈라진 가지","게임 창작"],
["우걱우걱 열매","8,13 23,13 28,17 29,23 26,26 29,29 26,35 20,39 11,38 5,35 3,29 6,26 3,23 4,17","edc5ad bc867a 83535c 503442","jaw","steel","두툼한 턱, 톱니 같은 이빨과 나선","게임 창작"],
["매료매료 열매","16,14 12,11 8,12 4,15 2,20 3,25 6,29 11,32 14,38 16,40 19,36 22,32 27,28 30,23 29,18 26,14 22,11 18,12","ffd1df e58ca9 b95483 723457","merogem","bow","장밋빛 꽃잎을 닮은 과실과 작은 보석 모양 나선","게임 창작"],
["둥실둥실 열매","16,11 21,12 24,15 28,16 30,21 27,25 29,29 24,33 22,37 16,40 10,37 8,33 3,29 5,25 2,21 4,17 9,15 12,12","e8f8e5 9ccfc7 599b99 37666e","floatcloud","floatstem","둥근 구름처럼 봉긋한 청록색 과실, 떠오르는 나선과 날개형 줄기","게임 창작"],
["골드골드 열매","12,11 20,11 26,15 29,21 29,30 25,36 19,39 12,39 6,35 3,29 3,21 7,15","fff0a6 e4bb54 b58436 735026","goldbars","crownstem","각진 금빛 과실, 금괴 문양과 왕관형 줄기","게임 창작"],
["베리어베리어 열매","16,11 25,15 29,21 27,30 22,36 16,39 10,36 5,30 3,21 7,15","d9fff3 9cd9d1 579d9f 365b71","barrier","crossstem","방패형 외피와 투명 육각 장벽 문양","게임 창작"],
["가스가스 열매","9,16 13,11 19,12 22,16 27,14 29,20 27,24 30,28 27,34 22,36 16,39 10,36 5,36 2,30 5,25 3,20","eee0f5 b5afd7 797fae 494a79","gas","crooked","구름처럼 갈라진 몸통과 기체의 흐름","게임 창작"],
["대굴대굴 열매","11,12 21,12 26,16 29,22 29,29 26,35 21,38 11,38 6,35 3,29 3,22 6,16","f1d2ad c89261 8c624c 513b38","wheel","axlestem","바퀴형 과실, 바퀴살과 회전 나선","게임 창작"],
["고요고요 열매","12,13 20,12 25,15 28,20 29,27 26,33 21,37 15,39 9,37 5,32 3,26 5,19 8,15","dbe4ee a5b7cc 6d819e 41526e","hush","hushstem","번지다 잦아드는 물결 무늬와 잔잔한 수평선","게임 창작"],
["호르몬호르몬 열매","12,12 20,12 25,15 28,21 28,28 25,34 20,38 12,38 7,34 4,28 4,21 7,15","ffd9e8 f29dbf c45f8f 7d3a64","hormone","needlestem","주사 바늘 꼭지와 서로 섞이는 두 빛깔의 물방울 무늬","공개 외형 참고"],
["사람사람 열매 모델 대불","13,11 19,11 21,14 26,18 28,24 29,31 26,36 20,39 12,39 6,36 3,31 4,24 6,18 11,14","fff3b0 eec351 b98430 6d4820","buddha","lotus","솟은 정수리와 소라 모양 곱슬, 이마의 점을 새긴 금빛 과실","게임 창작"],
["성성 열매","5,14 10,14 10,18 14,18 14,14 18,14 18,18 22,18 22,14 27,14 28,30 25,37 19,39 13,39 7,37 4,30","e6e0d6 b9ad9d 82776d 4a4347","castle","flagstem","성가퀴처럼 솟은 윗면과 벽돌, 아치 성문","게임 창작"],
["벌컥벌컥 열매","13,12 19,12 20,18 25,22 28,28 27,34 22,39 10,39 5,34 4,28 7,22 12,18","ffd9a0 d98d4a a3553a 5d2f33","booze","cork","목이 좁은 술병 모양과 출렁이는 술, 거품","게임 창작"],
["소울소울 열매","16,10 21,15 25,13 29,19 27,24 29,29 26,35 21,37 16,40 11,37 5,35 3,29 5,24 3,19 8,13 12,15","f8d3ee d68bc1 915d9f 59376c","soul","flamestem","영혼 불꽃형 과실과 작은 호미즈 얼굴","게임 창작"],
["나이나이 열매","10,12 16,14 22,12 27,16 29,22 26,27 28,33 23,38 16,40 8,37 4,32 6,26 3,21 5,16","fce0b0 eca068 c96686 86436a","time","loop","분홍빛과 황금빛이 섞인 모래시계형 과실과 시간 나선","게임 창작"],
["시간시간 열매","10,12 22,12 26,16 24,22 20,25 24,28 27,34 23,39 9,39 5,34 8,28 12,25 8,22 6,16","daf4e5 76cbb5 3f908d 355866","time","loop","청록색 모래시계형 과실과 시간 나선","게임 창작"],
["뱀뱀 열매 모델 야마타노오로치","9,13 13,11 16,13 19,11 23,13 28,18 27,24 30,29 26,34 23,39 18,37 14,40 9,37 5,34 2,29 5,24 4,18","e6c3f0 a877c4 6d4691 41285c","scale","eightheads","보랏빛 비늘과 여덟 갈래 뱀 머리 줄기","창작"],
["부활부활 열매","13,11 19,11 25,15 28,21 27,28 23,32 22,38 10,38 9,32 5,28 4,21 7,15","f8e3a4 e0af54 a87a41 66503e","shadow","curl","황금빛 영혼과 해골을 연상시키는 과실","게임 창작"],
["스마일 (인조 열매)","12,12 20,12 24,15 27,20 28,26 25,33 21,37 11,37 7,34 4,28 4,21 8,15","f5b4a3 df786c a84e5c 6a3547","rings","short","동그란 고리 무늬 인조 열매","공개 외형 참고"]
];
const data=new Map(rows.map(([name,shape,palette,motif,stem,note,reference])=>[name,Object.freeze({name,grade:tiers.gradeOf[name]||"특수",shape,palette,motif,stem,note,reference})]));
const names=Object.freeze([...data.keys()]);
const colors=new Map();
function rgba(hex){if(!colors.has(hex)){const s=hex.replace("#","");colors.set(hex,[parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16),255]);}return colors.get(hex);}
function points(s){return s.split(" ").map(p=>p.split(",").map(Number));}
function inside(x,y,pts){let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
function raster(name){
 const d=data.get(name);if(!d)return null;
 const bytes=new Uint8ClampedArray(W*H*4),mask=new Uint8Array(W*H),poly=points(d.shape);
 const [hi,base,shade,deep]=d.palette.split(" ").map(s=>"#"+s);
 const P=(x,y,c,clip=false)=>{x=Math.round(x);y=Math.round(y);if(x<0||x>=W||y<0||y>=H||clip&&!mask[y*W+x])return;bytes.set(rgba(c),(y*W+x)*4);};
 const line=(x,y,X,Y,c,clip=true)=>{x=Math.round(x);y=Math.round(y);X=Math.round(X);Y=Math.round(Y);let dx=Math.abs(X-x),dy=-Math.abs(Y-y),sx=x<X?1:-1,sy=y<Y?1:-1,e=dx+dy;for(;;){P(x,y,c,clip);if(x===X&&y===Y)break;const v=e*2;if(v>=dy){e+=dy;x+=sx;}if(v<=dx){e+=dx;y+=sy;}}};
 const path=(s,c,clip=true)=>{const q=typeof s==="string"?points(s):s;for(let i=1;i<q.length;i++)line(...q[i-1],...q[i],c,clip);};
 const fill=(s,c,clip=true)=>{const pts=typeof s==="string"?points(s):s;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(inside(x+.5,y+.5,pts))P(x,y,c,clip);};
 const ellipse=(cx,cy,rx,ry,c,clip=true)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)P(x,y,c,clip);};
 const curl=(x,y,r,c,flip=1)=>{const pts=[];for(let a=0;a<=Math.PI*2.05;a+=.28){const k=r*(1-a/7.5);pts.push([x+Math.cos(a)*k*flip,y+Math.sin(a)*k]);}path(pts,c);};
 const swirls=(coords,c=deep,r=3)=>coords.forEach(([x,y,f])=>curl(x,y,r,c,f||1));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(inside(x+.5,y+.5,poly))mask[y*W+x]=1;
 const m=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&mask[y*W+x];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m(x,y)){
   const edge=!m(x-1,y)||!m(x+1,y)||!m(x,y-1)||!m(x,y+1);
   const light=((x-11)/16)**2+((y-20)/19)**2;
   P(x,y,edge?INK:light<.31?hi:light<.8?base:light<1.34?shade:deep);
 }
 const grid=[[10,19],[20,19,-1],[15,27],[8,33,-1],[23,32]];
 const motifs={
  merogem(){for(const [x,y] of [[9,20],[23,20],[16,28],[12,33],[20,33]]){path([[x,y-4],[x+4,y],[x,y+4],[x-4,y],[x,y-4]],deep);curl(x,y,2,shade);P(x-1,y-2,hi,true);}path("6,21 10,17 13,19",hi);path("19,19 22,17 26,21",hi);},
  floatcloud(){for(const [x,y] of [[9,21],[21,21],[16,30]]){ellipse(x,y,5,4,shade);ellipse(x-1,y-1,4,3,hi);curl(x,y,3,deep);path([[x-3,y+5],[x,y+4],[x+3,y+5]],shade);}},
  forest(){path("16,14 16,38",deep);for(const [x,y,f] of [[8,19,1],[23,19,-1],[10,27,-1],[22,29,1],[8,34,1]]){path([[16,y+5],[x,y],[x-2,y-3]],deep);curl(x,y,3,shade,f);path([[x-2,y-2],[x,y-4],[x+2,y-2]],hi);}},
  jaw(){fill("5,23 12,20 20,20 27,23 27,30 20,33 12,33 5,30",deep);for(let x=7;x<27;x+=4){fill([[x,23],[x+3,23],[x+1,27]],hi);fill([[x,31],[x+3,31],[x+1,27]],hi);}swirls([[10,17],[21,17,-1],[16,35]],shade,3);},
  gasha(){for(const [x,y] of [[11,19],[21,19],[8,28],[19,28],[15,35]]){ellipse(x,y,4,4,deep);ellipse(x,y,3,3,hi);ellipse(x,y,2,2,shade);curl(x,y,2,deep);for(const [dx,dy] of [[0,-4],[4,0],[0,4],[-4,0]])P(x+dx,y+dy,hi,true);}},
  goldbars(){for(const [x,y] of [[11,19],[21,19],[8,28],[18,28],[24,34],[13,35]]){fill([[x-4,y],[x-2,y-3],[x+4,y-3],[x+3,y+3],[x-4,y+3]],shade);path([[x-4,y],[x-2,y-3],[x+4,y-3],[x+2,y]],hi);path([[x-4,y],[x+2,y],[x+3,y+3]],deep);curl(x,y,2,base);}},
  barrier(){for(const [x,y] of [[16,19],[9,24],[23,24],[16,29],[9,34],[23,34]]){path([[x-4,y-2],[x,y-4],[x+4,y-2],[x+4,y+2],[x,y+4],[x-4,y+2],[x-4,y-2]],deep);path([[x-3,y-2],[x,y-3],[x+3,y-2]],hi);curl(x,y,2,shade);}},
  gas(){for(const [x,y] of [[8,20],[19,17],[24,25],[12,27],[20,34]]){ellipse(x,y,5,4,shade);ellipse(x-1,y-1,4,3,base);curl(x,y,4,deep);path([[x-3,y-2],[x-1,y-3],[x+1,y-2]],hi);}},
  wheel(){ellipse(16,25,12,12,deep);ellipse(16,25,10,10,shade);ellipse(16,25,8,8,base);for(const q of [[16,15],[23,18],[26,25],[23,32],[16,35],[9,32],[6,25],[9,18]])line(16,25,...q,deep);ellipse(16,25,4,4,hi);curl(16,25,3,deep);},
  hush(){ellipse(8,25,2,2,deep);P(7,24,hi,true);for(const [r,h,c] of [[5,3,deep],[9,6,deep],[13,9,hi]])path([[8+r-2,25-h],[8+r,25],[8+r-2,25+h]],c);path("6,33 11,32 16,33 21,32 26,33",shade);path("7,17 12,16 18,18",hi);},
  hormone(){for(const [x,y,c] of [[10,21,"deep"],[21,22,"shade"],[12,32,"shade"],[22,32,"deep"]]){const k=c==="deep"?deep:shade;fill([[x,y-4],[x+3,y],[x+2,y+3],[x-2,y+3],[x-3,y]],k);P(x-1,y,hi,true);}path("8,27 12,25 16,27 20,25 24,27",hi);},
  buddha(){for(const [x,y] of [[16,14],[11,18],[16,19],[21,18],[7,22],[25,22]])curl(x,y,2,deep);ellipse(16,24,1,1,"#c9493c");path("9,28 11,29 13,28",deep);path("19,28 21,29 23,28",deep);path("16,28 16,31",shade);path("13,34 16,35 19,34",deep);path("6,25 5,30 6,34",hi);path("26,25 27,30 26,34",shade);},
  castle(){for(let y=21;y<39;y+=4){path([[4,y],[28,y]],deep);for(let x=6+(y%8===1?0:3);x<28;x+=6)line(x,y,x,y+4,deep);}fill("12,39 12,31 14,28 18,28 20,31 20,39",deep);path("16,29 16,38",shade);path("13,33 19,33",shade);curl(8,26,2,hi);curl(24,26,2,hi);},
  booze(){path("13,17 19,17",hi);path("6,27 10,25 14,27 18,25 22,27 26,25",hi);path("6,28 10,26 14,28 18,26 22,28 26,26",deep);swirls([[11,33],[21,32,-1]],deep,3);for(const [x,y] of [[16,31],[8,30],[24,31],[16,36]]){ellipse(x,y,1,1,hi);}path("14,20 14,23",hi);},
  soul(){for(const [x,y] of [[9,22],[22,22],[16,32]]){fill([[x-4,y+4],[x-5,y],[x-2,y-3],[x,y-7],[x+1,y-2],[x+4,y-4],[x+5,y+2],[x+3,y+5]],shade);ellipse(x,y+1,3,3,hi);P(x-1,y,deep,true);P(x+1,y,deep,true);path([[x-1,y+2],[x,y+3],[x+1,y+2]],deep);curl(x,y-3,2,deep);}},

  melon(){swirls([[9,19],[20,17,-1],[14,25,-1],[24,26],[9,32],[19,34,-1]],deep,4);},
  crack(){swirls([[13,16],[19,23]],shade,3);path("4,29 9,28 12,32 15,30 18,35 23,29 28,30",deep);path("12,32 10,37 7,38",deep);path("18,35 19,39",deep);path("23,29 21,25 25,22",deep);path("6,30 9,29 12,33",hi);},
  scale(){for(let y=15;y<39;y+=6)for(let x=(y%12===3?7:10);x<30;x+=7){path([[x-3,y],[x-3,y+2],[x,y+5],[x+3,y+2],[x+3,y]],deep);curl(x,y+2,2,shade);}},
  lava(){fill("4,23 11,17 14,23 11,29 15,33 10,39 3,33",deep);fill("22,17 27,24 23,29 27,35 20,39 17,32 21,26",deep);path("7,24 12,23 15,29 19,26 24,28",hi);path("15,29 13,35 18,38",hi);swirls([[16,20],[22,33]],shade);},
  rays(){for(const q of [[16,14],[24,19],[26,27],[20,35],[11,35],[6,26],[9,18]])line(16,25,...q,shade);ellipse(16,25,5,5,hi);curl(16,25,4,deep);},
  ice(){path("13,12 10,23 15,29 14,38",shade);path("20,14 21,24 16,29 24,35",deep);path("5,22 10,23 21,24 28,26",shade);swirls([[15,18],[11,30],[22,29]],base,2);},
  thornscale(){for(let y=15;y<39;y+=7)for(let x=8+(y%2)*3;x<28;x+=8){fill([[x-4,y+4],[x,y-2],[x+4,y+4],[x,y+7]],shade);path([[x-3,y+4],[x,y-1],[x+3,y+4]],deep);curl(x,y+3,2,hi);}},
  muscle(){path("7,16 12,21 12,31 8,35",deep);path("25,16 20,21 20,31 24,35",deep);path("16,13 16,20 18,25 16,33 16,37",shade);swirls([[8,24],[23,24],[16,31]],deep,3);},
  cluster(){for(const [x,y] of [[10,17],[20,17],[6,24],[15,24],[25,24],[10,32],[21,32],[16,36]]){ellipse(x,y,4,4,shade);ellipse(x-1,y-1,3,3,base);curl(x,y,3,deep);}},
  yoyo(){ellipse(16,19,9,4,"#f4d99c");curl(16,19,3,deep);ellipse(16,33,9,4,"#f4d99c");curl(16,33,3,deep);path("8,23 23,23",deep);path("8,29 23,29",deep);swirls([[7,17],[25,17],[7,35],[25,35]],deep,2);},
  phantoms(){for(let x=6;x<=26;x+=5){path([[x-2,15],[x-1,23],[x,30],[16,36]],shade);curl(x,25,2,deep);P(x-1,21,deep,true);P(x+1,21,deep,true);}},
  blades(){for(const [x,y] of [[7,20],[13,19],[19,20],[25,20]]){path([[x,y-5],[x-2,y+4],[x+2,y+12],[16,38]],deep);path([[x+1,y],[x,y+5],[x+3,y+10]],hi);curl(x,y+3,2,shade);}},
  banana(){for(const [x,y] of [[8,20],[14,17],[20,20],[25,19]]){path([[x,y-5],[x-2,y+3],[x+1,y+9],[16,38]],deep);curl(x,y+5,3,shade);path([[x+1,y],[x+1,y+3]],hi);}},
  toy(){path("8,21 24,21",deep);path("5,29 27,29",shade);for(const x of [10,16,22]){ellipse(x,25,2,2,hi);P(x,25,deep,true);}swirls([[12,17],[20,17],[10,33],[22,33]],deep,2);},
  bolt(){path("18,13 12,23 19,23 13,34 24,21 18,21 23,15",deep);path("17,14 13,22 20,22 15,31",hi);swirls([[8,22],[24,28],[16,35]],shade,3);},
  orbit(){for(let y=18;y<36;y+=5){path([[5,y],[12,y+2],[20,y+2],[27,y-1]],deep);path([[6,y-1],[14,y+1],[21,y+1]],hi);}curl(16,25,3,shade);},
  heart(){swirls([[8,20],[23,20,-1],[12,28],[20,29,-1],[16,34]],deep,4);path("5,17 9,15 12,16",hi);path("21,15 24,15 27,18",hi);},
  flame(){for(const [x,y] of [[9,26],[18,22],[23,30],[14,34]]){path([[x-4,y+2],[x-3,y-3],[x,y-6],[x+1,y-2],[x+3,y-4],[x+4,y+2]],deep);curl(x,y,3,shade);path([[x-2,y-1],[x,y-4]],hi);}},
  sand(){for(let y=16;y<39;y+=5)path([[4,y],[9,y-1],[14,y+1],[20,y],[26,y+1]],shade);for(let y=14;y<38;y+=3)for(let x=5;x<28;x+=3)if((x+y)%4===0)P(x,y,hi,true);swirls([[10,21],[20,27],[15,34]],deep,3);},
  thread(){for(let x=8;x<26;x+=4)path([[16,12],[x,23],[x-1,32],[16,38]],shade);swirls([[12,25],[20,28],[16,34]],deep,3);},
  mochi(){ellipse(11,23,6,5,hi);ellipse(20,27,6,6,base);path("5,30 10,33 15,32 20,34 25,31",shade);swirls([[11,20],[21,22],[15,30]],shade,3);},
  pine(){for(let y=16;y<40;y+=6)for(let x=8+(Math.floor(y/6)%2)*4;x<28;x+=8){path([[x,y-3],[x+4,y],[x,y+3],[x-4,y],[x,y-3]],deep);curl(x,y,2,hi);}},
  topcurl(){swirls([[9,18],[16,16,-1],[23,18],[11,23,-1],[21,23]],deep,3);path("6,29 11,34 17,36",hi);},
  drip(){for(const [x,y] of [[9,20],[16,17],[23,22],[13,30],[22,32]]){ellipse(x,y,3,3,deep);ellipse(x-1,y-1,2,2,shade);line(x,y+2,x,y+6,deep);P(x-1,y-1,hi,true);curl(x,y,2,base);}},
  rosette(){for(const [x,y] of [[8,21],[17,19],[24,23],[12,29],[22,32],[7,33]]){path([[x-2,y],[x-1,y-2],[x+2,y-2],[x+3,y],[x+1,y+2],[x-1,y+1]],deep);P(x,y,shade,true);}swirls([[16,26],[15,35]],deep,3);},
  bomb(){swirls([[10,19],[22,20,-1],[16,27],[8,32],[23,32]],"#d58ab6",4);},
  blade(){for(const x of [10,16,22]){path([[x,14],[x-3,22],[x+2,29],[x-1,37]],deep);path([[x+1,15],[x-2,22],[x+3,29]],hi);}swirls([[13,25],[20,32]],shade,2);},
  cloud(){for(const [x,y] of [[12,17],[21,20],[7,26],[16,27],[25,30],[15,34]]){ellipse(x,y,4,3,base);curl(x,y,3,shade);}},
  snow(){for(const [x,y] of [[16,20],[10,30],[22,31]]){for(const [dx,dy] of [[0,4],[4,0],[3,3],[3,-3]])line(x-dx,y-dy,x+dx,y+dy,hi);P(x,y,shade,true);}swirls([[9,21],[23,22],[16,35]],shade,2);},
  mud(){for(let y=18;y<38;y+=6)path([[3,y],[10,y+2],[18,y],[25,y+2],[29,y]],deep);swirls([[10,22],[20,29],[13,34]],shade,4);for(const [x,y] of [[8,18],[22,21],[7,30],[25,33]])ellipse(x,y,2,1,hi);},
  rivet(){path("16,13 16,38",deep);path("5,24 27,24",deep);path("7,30 25,30",shade);for(const [x,y] of [[11,18],[21,18],[9,27],[22,27],[14,34],[19,34]]){ellipse(x,y,2,2,deep);P(x-1,y-1,hi,true);}curl(16,22,3,shade);},
  ghost(){swirls([[10,19],[20,20],[15,28],[23,31]],shade,4);path("5,29 9,34 12,30 16,35 21,31 24,34",hi);},
  shadow(){swirls([[10,18],[22,20],[16,27],[8,32],[23,33]],"#91849e",3);fill("3,23 6,18 12,34 8,36", "#60835d");fill("28,22 26,18 20,34 24,36","#46694c");},
  petal(){for(const [x,y] of [[16,14],[8,18],[24,18],[7,29],[25,29],[16,34]]){ellipse(x,y,4,4,base);curl(x,y,3,deep);}ellipse(16,25,6,5,"#eab951");curl(16,25,4,"#ab723e");},
  door(){path("9,17 23,17 23,34 9,34 9,17",deep);path("11,19 21,19 21,32 11,32 11,19",hi);ellipse(19,26,2,2,deep);swirls([[15,22],[15,30]],shade,2);},
  giraffe(){for(const [x,y] of [[15,16],[17,23],[10,30],[20,30],[15,35]]){fill([[x-3,y-1],[x,y-3],[x+3,y-1],[x+2,y+3],[x-2,y+3]],deep);curl(x,y,2,base);}},
  claw(){for(const [x,y] of [[10,20],[16,23],[22,26],[13,32]])path([[x-2,y+4],[x,y],[x+2,y-3]],deep);swirls([[18,17],[8,28],[20,34]],shade,3);},
  neck(){path("15,11 15,24 8,30 8,35",shade);path("19,18 19,25 25,32",deep);swirls([[15,17],[12,28],[21,32],[14,35]],deep,3);},
  tiger(){for(let y=19;y<35;y+=5){fill([[4,y],[11,y+2],[5,y+3]],deep);fill([[28,y],[21,y+2],[27,y+3]],deep);}swirls([[16,21],[16,29]],shade,3);fill("10,32 14,33 13,39","#fff0cf");fill("18,33 22,32 19,39","#fff0cf");},
  spike(){for(const [x,y] of [[10,21],[22,21],[16,28],[9,32],[23,32]]){fill([[x-3,y+2],[x,y-4],[x+3,y+2]],shade);path([[x-3,y+2],[x,y-4],[x+3,y+2]],deep);}swirls([[16,17],[16,34]],hi,2);},
  mirror(){path("16,15 16,38",deep);swirls([[10,20],[22,20,-1],[10,30,-1],[22,30]],deep,4);path("15,17 15,36",hi);},
  coil(){for(let y=15;y<39;y+=5){path([[7,y],[13,y+2],[20,y+2],[26,y]],deep);path([[7,y-1],[15,y+1],[22,y]],hi);}curl(16,26,3,shade);},
  glass(){path("8,18 12,15 19,15",hi);path("6,22 6,27 9,32",hi);path("22,18 25,23 24,29",shade);swirls([[12,21],[20,26],[13,33]],shade,3);},
  time(){for(const [x,y,r] of [[16,25,9],[16,25,6],[16,25,3]]){curl(x,y,r,deep);}path("6,32 12,35 21,35 25,32",hi);},
  wax(){fill("6,17 9,14 14,16 17,13 22,15 25,17 23,26 20,22 18,29 14,23 10,27 9,21 6,25",hi);swirls([[12,28],[20,30],[15,35]],shade,3);},
  weight(){path("8,24 24,24 27,33 5,33 8,24",deep);path("8,32 24,32",hi);swirls([[16,19],[12,28],[20,28]],shade,3);},
  slice(){for(let y=20;y<=34;y+=7){path([[5,y],[12,y+1],[20,y+1],[26,y]],deep);path([[6,y+1],[13,y+2],[20,y+2],[25,y+1]],hi);}swirls([[13,16],[20,25],[13,31]],shade,3);},
  gloss(){ellipse(10,21,3,5,hi);path("8,17 11,15 15,15",hi);path("16,16 18,24 17,34",shade);swirls([[21,22],[11,29],[21,31]],shade,3);},
  fur(){for(let y=17;y<37;y+=4)for(let x=7;x<27;x+=5)path([[x-1,y],[x,y+2],[x+1,y]],shade);swirls([[10,20],[21,25],[15,34]],deep,3);},
  longfur(){path("5,24 12,20 20,20 27,23",deep);path("5,30 13,32 23,31",shade);swirls([[9,25],[17,25],[24,27]],deep,3);},
  feather(){for(let y=18;y<37;y+=5){path([[7,y],[16,y+5],[25,y]],deep);path([[9,y],[16,y+3],[23,y]],hi);}swirls([[16,16],[16,31]],shade,2);},
  burrow(){for(let y=20;y<37;y+=5)path([[4,y],[11,y+1],[18,y-1],[27,y]],shade);swirls([[10,21],[21,24],[15,33]],deep,4);},
  jackal(){fill("5,19 11,17 15,26 9,32 4,26",deep);fill("27,19 21,17 17,26 23,32 28,26",deep);swirls([[16,19],[16,29],[16,35]],shade,3);},
  mane(){for(const x of [10,13,16,19,22])path([[x,13],[x-3,20],[x+2,26],[x,35]],shade);swirls([[10,25],[20,30],[15,35]],deep,3);},
  ear(){ellipse(7,23,5,7,shade);ellipse(24,23,5,7,shade);swirls([[7,23],[24,23,-1],[16,21],[16,32]],deep,4);},
  snake(){path("12,15 21,17 24,23 20,28 11,29 8,34 15,37",deep);for(const [x,y] of [[18,19],[22,24],[15,28],[11,34]])ellipse(x,y,3,2,shade);swirls([[11,19],[16,24],[19,34]],deep,3);},
  cobra(){for(const x of [8,24]){ellipse(x,22,4,6,deep);ellipse(x,22,2,3,hi);curl(x,22,2,shade);}path("16,13 16,38",shade);swirls([[16,19],[16,30]],deep,3);},
  mushroom(){fill("11,27 21,27 21,37 10,37","#e3c3a0");swirls([[8,19],[16,16],[24,20],[14,23]],"#f3d3bb",3);path("12,28 12,36", "#b28c75");},
  monkey(){ellipse(5,20,3,4,shade);ellipse(27,20,3,4,shade);ellipse(16,26,8,8,base);swirls([[10,20],[22,20],[16,29]],deep,3);},
  sail(){for(let x=8;x<27;x+=4)path([[x,15],[x-1,23],[x+1,29]],deep);path("5,28 16,33 26,28",shade);swirls([[11,28],[21,30],[15,35]],deep,3);},
  dome(){ellipse(16,18,10,6,shade);for(const [x,y] of [[9,17],[15,13],[22,17]])ellipse(x,y,2,2,hi);swirls([[10,25],[21,25],[16,33]],deep,3);},
  frill(){path("5,22 10,17 16,21 22,17 27,22",deep);path("5,27 10,23 16,26 22,23 27,27",shade);swirls([[9,29],[23,29],[16,34]],deep,3);},
  shell(){path("16,14 16,39",deep);path("8,19 6,25 9,32 13,36",hi);path("24,19 26,25 23,32 19,36",shade);swirls([[11,23],[21,23],[11,31],[21,31]],deep,3);},
  wasp(){for(let y=19;y<38;y+=7)fill([[5,y],[27,y],[26,y+3],[6,y+3]],deep);swirls([[12,17],[20,17],[16,26],[16,34]],shade,3);},
  web(){for(const q of [[16,13],[25,18],[28,25],[23,34],[16,39],[8,34],[3,25],[7,18]])line(16,26,...q,deep);for(const r of [4,8])path([[16,26-r],[16+r,26-r/2],[16+r,26+r/2],[16,26+r],[16-r,26+r/2],[16-r,26-r/2],[16,26-r]],shade);curl(16,26,3,hi);},
  rings(){for(const [x,y] of [[10,19],[22,19],[16,26],[9,32],[23,32]]){ellipse(x,y,3,3,deep);ellipse(x,y,2,2,base);ellipse(x,y,1,1,hi);}}
 };
 (motifs[d.motif]||(()=>swirls(grid)))();
 // Restore single-pixel black contour after clipped patterns.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m(x,y)&&(!m(x-1,y)||!m(x+1,y)||!m(x,y-1)||!m(x,y+1)))P(x,y,INK);
 const green="#719756",greenHi="#a9c36c",greenDark="#354c38",gold="#d9ad59";
 const stalk=(s,c=green)=>{const q=points(s);for(const [x,y] of q){P(x-1,y,INK);P(x+1,y,INK);}path(q,INK,false);for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i];line(a[0]-1,a[1],b[0]-1,b[1],INK,false);line(a[0]+1,a[1],b[0]+1,b[1],INK,false);}path(q,c,false);};
 const leaf=(s,c=green)=>{fill(s,INK,false);const q=points(s),cx=q.reduce((a,p)=>a+p[0],0)/q.length,cy=q.reduce((a,p)=>a+p[1],0)/q.length;fill(q.map(([x,y])=>[cx+(x-cx)*.73,cy+(y-cy)*.73]),c,false);};
 const stems={
  floatstem:()=>{stalk("16,14 16,8 19,5 23,5 24,7");leaf("16,9 10,4 5,5 7,9 12,11",greenHi);leaf("17,9 24,3 28,5 26,9 20,11",greenHi);},
  foreststem:()=>{stalk("16,15 16,7 13,4","#776146");stalk("16,9 21,5 25,6","#527b42");stalk("16,10 10,7 7,8","#527b42");},
  crownstem:()=>{stalk("16,14 16,7 20,4",gold);stalk("12,13 9,7 7,5",gold);stalk("20,13 23,7 26,5",gold);},
  crossstem:()=>{stalk("14,14 19,5 23,4","#74a89e");stalk("18,14 13,5 9,4","#74a89e");},
  axlestem:()=>{stalk("16,14 16,7","#87694e");stalk("10,7 22,7","#87694e");},
  hushstem:()=>{stalk("16,14 16,8 19,5","#7d8aa0");leaf("16,10 10,6 8,8 11,12 15,12","#a9b6c9");},
  needlestem:()=>{stalk("16,14 16,6","#8c8fa3");stalk("13,8 19,8","#8c8fa3");stalk("16,6 16,2","#c9ccd8");},
  lotus:()=>{stalk("16,13 16,8",gold);leaf("16,10 8,3 7,8 13,12","#e9a3b4");leaf("16,10 24,3 25,8 19,12","#e9a3b4");leaf("16,10 12,3 16,1 20,3","#f7cdd5");},
  flagstem:()=>{stalk("16,18 16,4","#87694e");leaf("17,3 26,5 26,8 17,11","#b8433f");},
  cork:()=>{stalk("16,14 16,9","#a87a4b");leaf("12,9 20,9 20,5 12,5","#c89a66");},
  flamestem:()=>{stalk("16,14 13,9 16,4 19,8 22,5","#a45d91");},

  hook:()=>stalk("16,13 16,8 19,5 23,5 24,8 21,9"),
  double:()=>{stalk("16,14 16,9 12,6 8,7 8,10 11,11");stalk("16,9 20,5 24,5 25,7 22,8");},
  horn:()=>{stalk("16,13 16,8 20,5 24,6 25,9",gold);leaf("14,13 6,9 5,5 10,7 17,12");},
  char:()=>stalk("16,14 17,10 15,7 19,5 22,8","#94583d"),
  gold:()=>stalk("16,13 16,9 20,5 24,7 22,9",gold),
  frost:()=>stalk("16,13 16,8 13,5 9,6 9,9","#92c5d9"),
  thorn:()=>{stalk("16,14 17,8 15,4 12,5","#72705d");leaf("16,10 21,5 24,6 20,11",greenDark);},
  thick:()=>stalk("16,14 15,9 18,6 22,7",gold),
  leaf:()=>{stalk("16,14 16,8 20,5 23,7");leaf("16,12 7,7 3,9 7,14 14,15");leaf("16,12 24,7 29,9 25,14 18,15",greenHi);},
  windkey:()=>{stalk("16,14 16,7",gold);leaf("16,7 10,4 8,5 8,8 11,10 16,8",gold);leaf("16,7 22,4 24,5 24,8 21,10 16,8",gold);},
  twin:()=>{stalk("8,13 8,9 12,6 16,8 20,6 24,9 24,13");stalk("16,8 16,4 20,3");},
  bow:()=>{stalk("16,14 16,8 20,6 22,8","#b477ad");leaf("16,10 7,5 6,10 15,13","#bb7ca4");leaf("16,10 25,5 26,10 17,13","#d49bc2");},
  zig:()=>stalk("16,14 18,10 14,7 21,5 19,3",gold),
  ring:()=>stalk("16,16 16,10 12,8 12,5 17,4 21,7 18,10","#9275ad"),
  tee:()=>{stalk("16,18 16,8");stalk("9,8 12,7 16,8 20,7 23,8");},
  curl:()=>stalk("16,14 17,9 20,5 25,6 26,9 23,10 21,8"),
  dry:()=>stalk("16,14 15,10 19,7 22,8","#aa8658"),
  pink:()=>stalk("16,13 16,9 20,6 24,7 24,10 21,11","#d85f9f"),
  soft:()=>stalk("16,14 16,9 13,7 10,9","#97a56b"),
  crown:()=>{leaf("16,15 7,5 12,8 14,3 17,10 21,3 22,9 27,6 22,15",green);stalk("16,15 16,9 19,6",greenHi);},
  tanleaf:()=>{stalk("16,14 16,8 19,5 23,6",gold);leaf("16,11 6,7 4,10 8,14 15,15","#9f7449");},
  crooked:()=>stalk("16,14 14,10 18,7 22,8 24,5",greenDark),
  short:()=>stalk("16,15 16,9 20,7"),
  fuse:()=>{stalk("16,14 16,9 20,6 23,7 23,4",gold);P(22,3,"#ffdd74");P(24,3,"#e87540");P(23,2,"#fff2a1");},
  steel:()=>stalk("16,14 16,9 20,6 23,7","#94aabd"),
  reed:()=>{stalk("16,15 16,8 12,5 10,7");leaf("16,12 23,5 25,7 22,12",greenDark);},
  leafwrap:()=>{stalk("16,14 16,8 20,5");leaf("9,24 4,10 8,9 15,16 13,24");leaf("23,24 28,10 24,9 17,16 19,24",greenDark);},
  hinge:()=>stalk("16,14 16,8 20,8 20,5",gold),
  ossicone:()=>{stalk("14,13 13,6 10,5",gold);stalk("18,13 19,6 22,5",gold);},
  claw:()=>stalk("16,14 17,9 22,5 25,7 24,10",gold),
  long:()=>stalk("16,13 16,6 20,3 24,5"),
  fang:()=>stalk("16,17 16,9 20,6 22,8",gold),
  spring:()=>stalk("16,14 12,11 20,8 12,5 17,3","#b9a28a"),
  clear:()=>stalk("16,14 16,9 20,5 24,7","#a7c0b6"),
  loop:()=>stalk("16,15 16,9 12,6 13,4 19,4 20,7 17,8","#ad789e"),
  drip:()=>stalk("16,14 16,9 20,5 23,7","#c8c09c"),
  handle:()=>stalk("13,13 12,7 16,5 20,7 19,13","#c080a6"),
  curly:()=>stalk("16,14 15,9 19,6 23,7 21,10"),
  bull:()=>{stalk("13,15 9,9 6,6 5,3","#eee2cd");stalk("19,15 23,9 26,6 27,3","#eee2cd");stalk("16,15 16,8");},
  tail:()=>stalk("16,16 17,11 23,7 26,8 26,11 23,12","#9e754e"),
  beak:()=>stalk("16,14 16,8 20,5 23,7 20,9",gold),
  root:()=>{stalk("16,14 15,8 10,5","#9d8056");stalk("15,8 20,4 23,5","#9d8056");},
  ears:()=>stalk("16,15 16,8 20,5 23,7","#a68b56"),
  mane:()=>{stalk("16,13 15,7 20,4 24,6","#99705c");leaf("15,10 8,5 6,7 10,13","#8a6852");},
  trunk:()=>stalk("16,15 16,8 21,5 25,7 25,10 22,11","#9ba1b6"),
  eightheads:()=>{for(const s of ["15,14 9,12 4,9","15,14 9,9 6,5","15,14 12,8 11,3","17,14 20,8 21,3","17,14 23,9 26,5","17,14 23,12 28,9"])stalk(s,"#a877c4");stalk("15,14 15,6","#c99ade");stalk("17,14 17,4","#c99ade");for(const [x,y] of [[4,9],[6,5],[11,3],[15,6],[17,4],[21,3],[26,5],[28,9]])P(x,y,"#ffdd74");},
  coil:()=>stalk("16,14 17,9 21,6 25,7 26,10 23,12 20,10"),
  mush:()=>stalk("16,14 16,9 19,6 23,7"),
  sail:()=>stalk("16,14 15,8 20,4 24,5","#8d80a7"),
  knob:()=>{stalk("16,13 16,7",gold);ellipse(16,6,3,2,INK,false);ellipse(16,5,2,1,gold,false);},
  threehorn:()=>{stalk("16,15 16,5",gold);stalk("12,16 8,9 5,7",gold);stalk("20,16 24,9 27,7",gold);},
  beetle:()=>{stalk("16,14 16,7 12,4","#75554b");stalk("16,7 20,4","#75554b");},
  antenna:()=>{stalk("15,14 12,8 8,5",gold);stalk("17,14 20,8 24,5",gold);},
  spider:()=>{stalk("16,14 16,8 12,4","#8d6666");stalk("16,8 20,4","#8d6666");}
 };
 (stems[d.stem]||stems.hook)();
 return bytes;
}
const cache=new Map();
function render(name,doc=typeof document!=="undefined"?document:null){
 if(!data.has(name)||!doc)return null;
 let canvas=cache.get(name);if(canvas)return canvas;
 canvas=doc.createElement("canvas");canvas.width=W;canvas.height=H;const ctx=canvas.getContext("2d");if(!ctx)return null;
 ctx.imageSmoothingEnabled=false;const image=ctx.createImageData(W,H);image.data.set(raster(name));ctx.putImageData(image,0,0);cache.set(name,canvas);return canvas;
}
function copy(name,doc=typeof document!=="undefined"?document:null){const src=render(name,doc);if(!src)return null;const c=doc.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(src,0,0);c.className="fruit-avatar";c.setAttribute("role","img");c.setAttribute("aria-label",name);return c;}
function catalog(){return names.map(n=>data.get(n));}
function check(registered=names.filter(n=>data.get(n).grade!=="특수")){
 const missing=registered.filter(n=>!data.has(n)),extra=names.filter(n=>!registered.includes(n)&&data.get(n).grade!=="특수");
 const duplicates=[],errors=[],seen=new Map(),shapes=new Map(),duplicateSilhouettes=[];
 for(const n of names){try{const b=raster(n);let count=0,x0=W,y0=H,x1=0,y1=0;const pixels=[],alpha=[];
 for(let i=0;i<b.length;i+=4){const a=b[i+3];alpha.push(a);pixels.push(b[i],b[i+1],b[i+2],a);if(a){const x=(i/4)%W,y=Math.floor(i/4/W);count++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}
 if(count<100||x0===0||y0===0||x1===W-1||y1===H-1||b[3]!==0)errors.push(n+": 범위 또는 투명도");
 const key=pixels.join(","),shape=alpha.join(",");if(seen.has(key))duplicates.push([seen.get(key),n]);else seen.set(key,n);if(shapes.has(shape))duplicateSilhouettes.push([shapes.get(shape),n]);else shapes.set(shape,n);
 }catch(e){errors.push(n+": "+e.message);}}
 return {count:names.length,registered:registered.length,missing,extra,duplicates,duplicateSilhouettes,errors};
}
const api=Object.freeze({width:W,height:H,names,catalog,has:n=>data.has(n),raster,render,copy,check});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.FruitAvatar=api;
})(typeof globalThis!=="undefined"?globalThis:this);
