/* IF — 100년 후 특수 섬. 원작 시대의 인물 대신 새 세대와 변화한 장소를 만난다. */
(function(root){
"use strict";
// Each entry has two choices and small, distinct effects. Values in money are actual berries.
const catalog={
 "리버스 마운틴":{id:"reverse",events:[
  ["네 바다의 공동 선착장","한때 각 바다의 선박이 서로 먼저 물길을 차지하려 다투던 곳에 공동 환승소가 세워졌습니다. 각 바다에서 온 항해사들이 다음 물때를 함께 계산합니다.","물때 계산을 함께 배운다",{knowledge:3,"항해술":2},"초행 여행자의 짐을 옮겨 준다",{relationship:2,happiness:2}],
  ["새로 그려진 해류 지도","레드라인이 무너진 뒤 주변 해류의 방향도 달라졌습니다. 관측대에서는 과거의 해도와 현재의 항로를 비교하고 있습니다.","관측대의 측량을 돕는다",{knowledge:4},"새 항로 안내판을 고친다",{money:45000,health:-1}],
  ["네 바다의 식탁","환승을 기다리는 동안 서로 다른 바다 출신 여행자들이 각자의 음식을 한 식탁에 올립니다.","고향의 요리법을 나눈다",{"요리":2,relationship:2},"여행자들의 이야기를 듣는다",{happiness:4}]
 ]},
 "위스키 피크":{id:"whiskey",events:[
  ["수배서 대신 구조 요청서","옛 현상금 사냥꾼들의 술집에는 이제 조난선과 실종자를 찾는 게시판이 걸려 있습니다. 구조대원들이 낡은 항로 기록을 펼칩니다.","구조 항로를 분석한다",{knowledge:3,reputation:2},"구조선의 보급을 돕는다",{money:70000,health:-2}],
  ["선인장 바위의 이름들","거대한 바위에 과거 이 항구에서 사라진 이름들이 새겨져 있습니다. 주민들은 오래된 기록을 모으는 일을 계속하고 있습니다.","잊힌 이름의 기록을 정리한다",{knowledge:3,reputation:1},"조용히 꽃을 놓고 간다",{happiness:3}],
  ["더 이상 함정이 아닌 환영회","예전에는 낯선 해적을 속이던 연회가 이제 모든 항해자를 환영하는 장터로 바뀌었습니다.","여행자와 항해 정보를 교환한다",{"항해술":3},"장터의 상인 일을 돕는다",{money:65000,"장사":2}]
 ]},
 "리틀 가든":{id:"little",events:[
  ["거인들의 결투 터","오랜 세월 동안 이어졌다고 전해지는 결투의 흔적을 주민들이 보존하고 있습니다. 나무 사이에 거대한 무기가 놓여 있습니다.","결투 기록에서 전사의 자세를 배운다",{"무투술":3,combat:1},"거대한 무기의 유래를 조사한다",{knowledge:4}],
  ["태고 생물 보호구역","섬의 생물들이 남획되지 않도록 새 세대의 탐사대가 안전 통로와 관측 구역을 관리합니다.","탐사대의 발자국 기록을 돕는다",{knowledge:4,health:-1},"보호구역의 망루를 정비한다",{money:65000,health:-2}],
  ["백 년을 견딘 숲","거대한 폭발로 쓰러졌던 나무들 사이에서 어린 숲이 자라고 있습니다. 탐험가들이 오래된 땅의 변화를 연구합니다.","표본 채집을 돕는다",{knowledge:4},"숲의 전망대에서 쉰다",{health:3,happiness:2}]
 ]},
 "에니에스 로비":{id:"enies",events:[
  ["누구에게나 열린 법정","옛 사법섬의 통제 구역에 독립적인 공개 심리를 위한 공간이 마련됐습니다. 항해 중 피해를 입은 사람의 증언을 누구든 들을 수 있습니다.","공개 심리를 방청한다",{knowledge:4},"피해자의 기록 정리를 돕는다",{relationship:3,reputation:2}],
  ["불탄 판결문의 복원","부서진 문서고에서 백 년 전 억울하게 유죄 판결을 받은 사람들의 이름이 발견되었습니다.","기록 복원에 참여한다",{knowledge:4,reputation:1},"추모 공간에 꽃을 둔다",{happiness:3}],
  ["낙차 앞의 안전 장치","위험한 낙차 주변에는 새로 설치된 구조용 표지와 자동 경보 장치가 늘어서 있습니다.","구조 장치 점검을 돕는다",{money:80000,knowledge:2,health:-2},"안전 항로를 익힌다",{"항해술":3}]
 ]},
 "마린포드":{id:"marine",events:[
  ["독립 해군의 구조 훈련","군항의 신병들이 전투 대신 폭풍 속 선박을 구조하는 합동 훈련을 하고 있습니다. 민간 항해자에게도 참가 기회가 주어집니다.","구조 훈련에 참가한다",{combat:2,"항해술":2,health:-2},"응급 처치 요령을 배운다",{knowledge:3,health:1}],
  ["침묵의 기념일","백 년 전 전쟁으로 목숨을 잃은 사람들을 추모하는 날입니다. 이제는 소속을 가리지 않고 유가족들이 같은 꽃을 내려놓습니다.","기념비의 기록을 읽는다",{knowledge:3,happiness:1},"추모 행사 준비를 돕는다",{relationship:3,reputation:2}],
  ["군함에서 평화선으로","퇴역한 군함 한 척이 의료와 재난 구호를 위한 선박으로 개조되고 있습니다.","개조 작업의 일손을 보탠다",{money:90000,health:-2},"새 장비의 사용법을 배운다",{knowledge:4}]
 ]},
 "발라티에":{id:"baratie",events:[
  ["대대로 이어진 한 끼","새 주방장은 돈 없는 표류자에게도 따뜻한 수프를 내어 줍니다. 옛 해상 식당에서 내려온 원칙이라고 합니다.","다음 손님의 식사비를 보탠다",{money:-10000,happiness:5,reputation:1},"주방의 설거지를 돕는다",{health:-1,relationship:3}],
  ["네 바다의 요리 노트","자유롭게 이동할 수 있게 된 요리사들이 서로 다른 바다의 재료를 한 접시에서 조합합니다.","새로운 조리법을 배운다",{"요리":4,knowledge:1},"완성된 요리를 맛본다",{health:3,happiness:2}],
  ["폭풍 속 이동 식당","해상 식당의 작은 구호선이 식량이 부족한 항구로 떠나려 합니다. 조리된 식사를 상자에 나누어 담고 있습니다.","조리와 포장을 돕는다",{money:70000,"요리":2,health:-1},"필요한 음식의 목록을 정리한다",{knowledge:3,relationship:2}]
 ]},
 "스릴러 바크":{id:"thriller",events:[
  ["안개를 밝히는 등대","한때 공포의 대상이던 거대한 배의 지붕에는 지금 안개 속 조난선을 위한 등대가 불을 밝힙니다.","등대의 회전 장치를 손본다",{money:80000,health:-2},"안개 속 항해 요령을 배운다",{"항해술":3,knowledge:1}],
  ["햇빛 아래의 저택","닫혀 있던 저택의 창문이 모두 열렸습니다. 복원관에서는 오래전 그림자를 빼앗겼던 사람들의 증언을 전시합니다.","증언 자료의 정리를 돕는다",{knowledge:4,reputation:1},"밝아진 저택의 정원을 산책한다",{health:2,happiness:3}],
  ["밤을 지키는 구조선","짙은 안개에서 길을 잃은 배가 구조 신호를 보냅니다. 새 시대의 등대지기들이 함께 구조선을 띄우려 합니다.","구조선에서 밧줄을 잡는다",{reputation:3,combat:1,health:-2},"등대에서 안전한 방향을 알린다",{knowledge:3,relationship:2}]
 ]},
 "아마존 릴리":{id:"amazon",events:[
  ["쿠자의 공동 교역항","쿠자 전사들은 섬 안쪽의 관습과 안전을 지키면서 허가받은 외부 방문객을 맞이하는 해안 교역장을 운영하고 있습니다.","교역장에서 물건 운반을 돕는다",{money:70000,relationship:2,health:-1},"쿠자의 항해 관습을 배운다",{knowledge:3,relationship:2}],
  ["새 세대의 활쏘기 수업","해안의 공개 수련장에서 젊은 전사들이 바다 위 움직이는 표적을 맞히는 훈련을 합니다.","허락을 받고 기초 훈련에 참가한다",{combat:2,"무투술":2,health:-2},"전사들의 호흡 조절법을 배운다",{knowledge:3}],
  ["자유를 기리는 벽화","항구의 벽에는 속박에서 벗어나 자신의 삶을 선택한 여성들의 이야기가 그려져 있습니다.","벽화의 보수 작업을 돕는다",{relationship:3,reputation:2},"이야기를 듣고 여행 일지에 남긴다",{happiness:3,knowledge:2}]
 ]},
 "펑크 해저드":{id:"punk",events:[
  ["두 기후 사이의 온실","뜨거운 땅과 얼어붙은 땅의 경계에 그 차이를 이용한 거대한 온실이 세워졌습니다. 연구팀이 작물 재배에 도전합니다.","온도 조절 연구를 돕는다",{knowledge:4,health:-1},"수확한 작물을 분류한다",{money:75000,health:-1}],
  ["위험물 제거 작전","백 년 전의 실험 시설에서 아직 위험한 물질이 발견됩니다. 보호 장비를 갖춘 정화팀이 안전한 작업 구역을 정리하고 있습니다.","안전 구역의 장비 운반을 돕는다",{money:90000,health:-2},"오염 지도를 검토한다",{knowledge:4}],
  ["누구도 실험체가 되지 않는 섬","새로운 연구소의 입구에는 연구 참가자의 동의와 안전을 최우선으로 한다는 규칙이 새겨져 있습니다.","공개 연구 설명회에 참석한다",{knowledge:4},"아이들을 위한 과학 교실을 돕는다",{relationship:3,happiness:2}]
 ]},
 "쿠라이가나 섬":{id:"kurai",events:[
  ["고성의 공개 검술원","과거 홀로 살던 검사의 성은 이제 출신을 묻지 않는 작은 검술원으로 쓰입니다. 새 시대의 문하생들이 실력보다 기본 자세를 먼저 가르칩니다.","목검으로 대련한다",{"검술":4,combat:2,health:-2},"검술 기록을 열람한다",{"검술":2,knowledge:2}],
  ["휴먼드릴의 평화로운 숲","오래된 전쟁터에 숲이 돌아왔습니다. 이곳의 휴먼드릴은 보호구역에서 여전히 사람의 동작을 흉내 냅니다.","안전한 울타리 너머 자세를 관찰한다",{"검술":3,knowledge:1},"보호구역의 길을 정비한다",{money:60000,health:-1}],
  ["부서진 왕국의 기록","성의 지하에 보존된 왕국의 기록을 복원하는 사람들이 있습니다. 전쟁을 겪었던 섬의 과거가 조금씩 드러납니다.","문서의 번역과 분류를 돕는다",{knowledge:4},"폐성에 마련된 쉼터에서 쉰다",{health:3,happiness:2}]
 ]},
 "웨더리아":{id:"weatheria",events:[
  ["모든 바다에 보내는 예보","기상섬의 관측소가 그날의 폭풍과 해류 정보를 대가 없이 여러 바다에 방송합니다.","구름의 이동을 관측한다",{knowledge:4,"항해술":1},"예보 전달 작업을 돕는다",{money:65000,relationship:1}],
  ["폭풍을 약하게 만드는 실험","학자들이 작은 구름 장치를 이용해 위험한 기상 현상을 연구합니다. 실험에 앞서 안전 수칙을 안내합니다.","관측 기록을 정리한다",{knowledge:4},"구름 장치의 부품을 나른다",{money:75000,health:-1}],
  ["하늘섬의 물 나눔","바다에서 가뭄으로 어려움을 겪는 섬에 비구름을 전달할 준비를 하고 있습니다.","물 수송 장치를 준비한다",{reputation:3,health:-1},"강수량 계산을 보조한다",{knowledge:3,happiness:2}]
 ]},
 "카라이 바리 섬":{id:"karai",events:[
  ["사라진 해군 현상금 게시판","옛 크로스 길드의 수배서가 전시관에 보존되어 있습니다. 현재 부두의 새 게시판에는 상선 호위와 실종자 수색 의뢰가 걸려 있습니다.","보급 상자의 운반을 돕는다",{money:100000,health:-2},"옛 의뢰 기록을 조사한다",{knowledge:4}],
  ["용병들의 새 일터","과거 무장 조직의 훈련장에 상선 구조와 경비를 가르치는 학교가 들어섰습니다.","제압과 호위 훈련에 참가한다",{combat:3,health:-2},"현장 안전 수칙을 배운다",{knowledge:3,relationship:1}],
  ["깃발을 내린 항구 시장","바다의 여러 세력이 이용하던 부두가 자유 교역 시장으로 변했습니다. 새로 도착한 상인들이 짐을 풀고 있습니다.","물자 가격을 조사해 거래를 돕는다",{"장사":3,money:65000},"먼 바다의 여행자와 이야기를 나눈다",{relationship:3,happiness:2}]
 ]},
 "에그헤드":{id:"egg",events:[
  ["모두의 연구실","폐허 위에 다시 세운 연구소는 새로운 기술을 공개하고 있습니다. 연구원들이 어린 여행자에게도 쉽게 원리를 설명해 줍니다.","공개 실험에 참여한다",{knowledge:5},"실험용 기구를 정리한다",{money:80000,health:-1}],
  ["오래된 로봇의 수리","백 년 전의 기계가 고장 난 채 발견되었습니다. 연구원이 이를 무기가 아닌 항구의 작업 보조용으로 복원하려 합니다.","부품을 분류하고 수리를 돕는다",{knowledge:3,money:75000},"로봇이 움직이는 모습을 관찰한다",{knowledge:3,happiness:2}],
  ["자유롭게 열리는 지식 도서관","세계 곳곳의 발명과 역사에 대한 자료를 누구든 열람할 수 있는 도서관이 운영됩니다. 바다 너머의 학교에도 같은 자료를 보냅니다.","기술 자료를 읽는다",{knowledge:5},"다른 섬에 보낼 책을 정리한다",{relationship:3,reputation:2}]
 ]}
};
const KEY="toki_future_special_";
const labels={knowledge:"지식",happiness:"행복",health:"건강",combat:"전투력",reputation:"명성",relationship:"관계",money:"베리"};
const has=name=>Object.hasOwn(catalog,name);
const active=()=>root.FutureTimeRoute?.active(p);
const free=()=>active()&&p.age>=16&&p.health>0&&!p.story&&!p.flags.pendingDeath&&!p.flags.impelDown&&!/노예|수감/.test(p.job||"");
const history=()=>p.flags.futureSpecialHistory||{};
const desc=fx=>Object.entries(fx).map(([k,v])=>(labels[k]||k)+" "+(v>0?"+":"")+v.toLocaleString("ko-KR")).join(" · ");
function build(name,idx){
 const island=catalog[name],row=island?.events[idx];if(!row||!free()||p.place?.name!==name)return null;
 const player=p,age=p.age,k=KEY+island.id+"_"+idx;
 const valid=()=>p===player&&free()&&p.age===age&&p.place?.name===name&&history()[name]?.age!==age;
 const choice=(title,fx)=>{
  const cost=Math.max(0,-(fx.money||0));
  return {title,desc:desc(fx),...(cost?{req:{money:cost}}:{}),run:()=>{
   if(!valid()||(cost&&p.money<cost))return;
   const h=p.flags.futureSpecialHistory||={};
   const r=h[name]||={};(r.seen||={})[idx]=age;r.age=age;
   for(const [stat,v] of Object.entries(fx))if(Object.hasOwn(labels,stat))p[stat]=(p[stat]||0)+v;else sk(stat,v);
   log(name+" — "+row[0]+" ("+title+")");
  }};
 };
 return {key:k,title:row[0],body:row[1],specialPlace:name,essential:true,minAge:16,...(name==="웨더리아"?{tags:["Weatheria"]}:{}),callbackValid:valid,choices:[choice(row[2],row[3]),choice(row[4],row[5])]};
}
function offer(){
 const name=p.place?.name;if(!free()||!has(name))return null;
 if(name==="마린포드"&&root.Marineford)return root.Marineford.offer();
 if(history()[name]?.age===p.age)return null;
 const seen=history()[name]?.seen||{},rows=catalog[name].events;
 // Rotate from unseen to least-recently experienced. 3 years of distinct content per stop.
 const idx=rows.map((_,i)=>i).sort((a,b)=>(seen[a]??-Infinity)-(seen[b]??-Infinity))[0];
 return build(name,idx);
}
function restore(key){
 const name=p.place?.name;if(!has(name))return null;
 if(name==="마린포드"&&root.Marineford)return root.Marineford.restore(key);
 const match=key.match(/^toki_future_special_([a-z]+)_(\d+)$/);
 return match&&match[1]===catalog[name].id?build(name,Number(match[2])):null;
}
root.FutureSpecialEvents={catalog,has,offer,restore};
})(typeof globalThis!=="undefined"?globalThis:this);
