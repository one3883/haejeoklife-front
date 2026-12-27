/* 원작 왕가로 태어나기(일반 모드): 알바나의 왕족은 네펠타리, 드레스로자 왕도는 리쿠, 꽃의 도읍은 코즈키.
 * - birth: 태어날 때만 p.flags.royalHouse를 붙이고 성·출생 연도·함께 사는 가족을 맞춘다. 직접 지은 이름은 그대로 둔다.
 *   예전 저장과 원작 인물로 살기에는 붙지 않는다.
 * - cast/sync: 원작 가족(코브라·비비 / 리쿠 돌드 3세·비올라 / 히요리·모모노스케). dialogueCanonical이라 일반 가족 사건·무작위 사망에서 빠지고
 *   나이는 내 나이와 함께, 처지는 세계의 소식에 맞춘다.
 * - 전용 사건 EV: 한 인생에 한 번씩, 난수 없음. 키 nobr_h_ (복원은 noble-royal.js의 restore가 넘겨준다).
 * 왕위 계승·왕좌 되찾기는 noble-royal.js의 HOUSE 표가 다룬다. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const HOUSES={
 nefertari:{seat:"알바나",sur:"네펠타리",label:"네펠타리 왕가",years:[1500,1505],parents:"아버지와 함께",
  born:"당신은 사막의 나라 알라바스타를 다스리는 네펠타리 왕가의 아이입니다. 아버지는 네펠타리 코브라 왕입니다."},
 riku:{seat:"드레스로자 왕도",sur:"리쿠",label:"리쿠 왕가",years:[1500,1506],parents:"아버지와 함께",
  born:"당신은 드레스로자를 다스리는 리쿠 왕가의 아이입니다. 아버지는 전쟁을 멀리해 온 리쿠 돌드 3세입니다."},
 kozuki:{seat:"꽃의 도읍",sur:"코즈키",label:"코즈키 가문",years:[1504,1504],parents:"보호자와 함께",
  born:"당신은 코즈키 오뎅의 막내로 태어났습니다. 오뎅이 처형된 바로 그해입니다. 부모님을 모두 잃은 당신을 옛 신하가 품에 안고 숨었습니다."},
};
const seen=id=>{try{return seenCanon(id);}catch{return false;}};
// 가족의 나이는 내 나이와 함께 흐른다. 세계의 소식은 인생마다 다른 때에 나오므로 canonYear를 쓰지 않는다.
const year=()=>{try{return lifeCalendarYear();}catch{return 0;}};
const houseOf=x=>x&&!x.flags?.canonLife?HOUSES[x.flags?.royalHouse]||null:null;
const is=(x,id)=>!!houseOf(x)&&(!id||x.flags.royalHouse===id);
const seatHouse=name=>Object.keys(HOUSES).find(k=>HOUSES[k].seat===name)||null;

/* ── 출생 ── */
function birth(x,ownName,names){
 const id=x?.family==="왕족"&&x.race==="인간"&&!x.story&&!x.flags?.canonLife?seatHouse(x.birthPlace?.name):null;
 if(!id)return false;
 const h=HOUSES[id];
 x.flags.royalHouse=id;x.parents=h.parents;
 x.birthYear=Math.max(h.years[0],Math.min(h.years[1],x.birthYear));
 x.parentProfile={occupation:id==="kozuki"?"처형된 다이묘":"국왕",rank:"왕족",wealth:"부유"};
 if(!ownName){
  const list=(names||[]).filter(n=>!["비비","코브라","비올라","레베카","히요리","모모노스케","오뎅"].includes(n));
  x.name=h.sur+" "+(list.length?list[Math.floor(Math.random()*list.length)]:"루카");
 }
 return true;
}
const birthLine=x=>houseOf(x)?.born||"";

/* ── 가족 ── */
const older=(x,g)=>g==="남성"?(x.gender==="남성"?"형":"오빠"):(x.gender==="남성"?"누나":"언니");
function add(x,k,o){
 if((x.npcs||[]).some(n=>n.royalKin===k))return null;
 const age=Math.max(o.born!=null?0:1,o.born!=null?year()-o.born:o.age);
 const n=makeNpc({role:o.role,title:o.title,name:o.name,gender:o.gender,race:"인간",age,job:o.job,power:o.power,rel:o.rel});
 n.royalKin=k;n.dialogueCanonical=true;n.scale=1;
 if(o.born!=null)n.royalBorn=o.born;
 if(root.CanonSD?.list?.some(q=>q.id===k))n.canonId=k;
 return n;
}
function cast(x){
 const id=x.flags.royalHouse;
 if(id==="nefertari")add(x,"cobra",{role:"부모",title:"아버지",name:"네펠타리 코브라",gender:"남성",born:1474,job:"알라바스타 국왕",power:12,rel:85});
 if(id==="riku"){
  add(x,"dold",{role:"부모",title:"아버지",name:"리쿠 돌드 3세",gender:"남성",born:1464,job:"드레스로자 국왕",power:20,rel:82});
  add(x,"viola",{role:"형제",title:older(x,"여성"),name:"비올라",gender:"여성",born:1495,job:"드레스로자 공주",power:15,rel:72});
 }
 if(id==="kozuki"){
  // 보호자는 원작 인물이 아니라 보통 가족처럼 나이 들고 사건에도 나온다
  makeNpc({role:"부모",title:"보호자",gender:"남성",age:38,race:"인간",job:"코즈키 가문의 옛 신하",power:35,rel:80});
  add(x,"hiyori",{role:"형제",title:older(x,"여성"),name:"코즈키 히요리",gender:"여성",born:1498,job:"숨어 사는 공주",power:8,rel:75});
 }
 sync(x);
}
const kin=(x,k)=>(x.npcs||[]).find(n=>n.royalKin===k&&n.alive);
function sync(x=P()){
 const id=houseOf(x)&&x.flags.royalHouse;if(!id||!x.npcs)return;
 const crowned=!!x.flags.nobleRoyal?.royal?.crowned,job=(k,v)=>{const n=kin(x,k);if(n)n.job=v;};
 if(id==="nefertari"){
  if(year()>=1506)add(x,"vivi",{role:"형제",title:"여동생",name:"네펠타리 비비",gender:"여성",born:1506,job:"알라바스타 공주",power:10,rel:78});
  if(seen("reverie")){
   const n=kin(x,"cobra");if(n)npcDie(n,"세계회의 기간 중 성지 마리조아에서 사망",false);
   job("vivi","행방을 알 수 없음");
  }else if(crowned)job("cobra","알라바스타의 선왕");
 }
 if(id==="riku"){
  const free=seen("dressrosa"),lost=seen("dressrosa_rule");
  job("dold",crowned?"드레스로자의 선왕":free?"드레스로자 국왕":lost?"숨어 지내는 옛 국왕":"드레스로자 국왕");
  job("viola",free?"드레스로자 공주":lost?"소식이 끊긴 공주":"드레스로자 공주");
 }
 if(id==="kozuki"&&seen("wano")){
  job("hiyori","와노쿠니의 공주");
  add(x,"momonosuke",{role:"형제",title:older(x,"남성"),name:"코즈키 모모노스케",gender:"남성",born:1496,job:"와노쿠니 쇼군",power:45,rel:62});
  job("momonosuke",crowned?"코즈키 가문의 무사":"와노쿠니 쇼군");
 }
 for(const n of x.npcs)if(n.alive&&n.royalBorn!=null){n.age=Math.max(0,year()-n.royalBorn);if(n.age>=95)npcDie(n,"노환");}
}

/* ── 전용 사건 ── */
const bond=(k,n)=>{const q=kin(P(),k);if(q)q.rel=Math.max(-100,Math.min(100,q.rel+n));};
const pay=(x,n)=>{x.money-=Math.min(Math.max(0,x.money),n);};
const crownedNow=x=>!!x.flags.nobleRoyal?.royal?.crowned;
const doneKey=(x,k)=>!!x.flags.royalHouseDone?.[k];
const recent=(x,id)=>seen(id)&&x.age-(x.canonSeen?.[id]??-99)<=3;
const E=(id,house,title,body,when,choices)=>({key:"nobr_h_"+id,house,title,body,when,choices});
const EV=[
E("wall","nefertari","왕궁 담 너머의 아이들",
 "알바나 왕궁의 담 너머에서 아이들이 모래 언덕을 미끄러지며 놉니다. 아버지 코브라 왕은 백성이 곧 나라라고 늘 말씀하셨습니다. 근위대장 이가람은 목청을 가다듬으며 당신 뒤를 바짝 따라다니고, 담장 아래에는 작은 개구멍이 하나 있습니다.",
 x=>x.age>=6&&x.age<=11&&x.place?.name==="알바나",[
 ["개구멍으로 몰래 나간다","친구가 생기지만 무릎이 까진다",x=>{x.relationship+=5;x.health-=3;return ["모래투성이가 된 왕실 옷","왕궁 담을 넘어 아이들과 모래 언덕에서 놂"];}],
 ["아이들을 왕궁으로 부른다","모두 신나지만 이가람이 쓰러진다",x=>{x.happiness+=5;x.knowledge-=1;bond("cobra",4);return ["분수대에 뛰어든 아이들","알바나의 아이들을 왕궁 정원으로 부름"];}],
 ["아버지 곁에서 청원을 듣는다","나랏일을 배우지만 놀지 못한다",x=>{x.knowledge+=4;x.happiness-=3;bond("cobra",6);return ["아버지 무릎 옆의 작은 의자","코브라 왕 곁에서 백성의 청원을 들음"];}]]),
E("drought","nefertari","비를 훔친 왕이라는 소문",
 "수도에만 비가 내리자 왕이 비를 훔쳤다는 소문이 퍼졌습니다. 왕궁 창고에서는 아무도 들인 적 없는 댄스 파우더가 나왔습니다. 아버지는 변명하지 않았고, 성문 앞에는 빈 물동이를 든 사람들이 모여듭니다. 그들이 왕가의 핏줄인 당신을 노려봅니다.",
 x=>x.place?.country==="알라바스타 왕국"&&recent(x,"alabasta_drought")&&!seen("crocodile")&&!crownedNow(x),[
 ["왕궁의 물을 나누어 준다","목은 축이지만 왕궁이 마른다",x=>{x.relationship+=6;x.health-=5;return ["빈 물동이에 부은 물","가뭄에 왕궁의 물을 백성에게 나누어 줌"];}],
 ["소문의 출처를 캐고 다닌다","단서를 얻지만 위험해진다",x=>{x.knowledge+=5;x.health-=7;return ["카지노로 이어진 발자국","왕이 비를 훔쳤다는 소문의 출처를 캠"];}],
 ["아버지의 결백을 외친다","왕가를 지키지만 돌을 맞는다",x=>{x.reputation+=5;x.happiness-=5;bond("cobra",8);return ["이마를 스친 작은 돌","성문 앞에서 코브라 왕의 결백을 외침"];}]]),
E("cobra","nefertari","돌아오지 않은 아버지",
 x=>"성지 마리조아에서 검은 띠를 두른 전보가 왔습니다. "+(crownedNow(x)?"당신을 대신해 ":"")+"세계회의에 간 아버지 코브라 왕이 돌아가셨고, 동생 비비는 행방을 모른다고 합니다. 신문은 혁명군의 짓이라고 하지만 앞뒤가 맞지 않습니다. 알라바스타의 신하들이 당신의 대답을 기다립니다.",
 x=>recent(x,"reverie"),[
 ["아버지의 죽음을 파헤친다","진실에 다가서지만 눈총을 산다",x=>{x.knowledge+=6;x.reputation-=5;x.happiness-=6;x.flags.f_cobra_truth=true;return ["앞뒤가 안 맞는 신문","코브라 왕의 죽음에 얽힌 의문을 파헤침"];}],
 ["비비를 찾을 배를 보낸다","희망을 품지만 큰돈이 든다",x=>{x.relationship+=5;x.happiness-=4;pay(x,300000);bond("vivi",10);return ["동생의 이름을 쓴 돛","행방을 모르는 비비를 찾으러 배를 보냄"];}],
 ["백성들 앞에 담담히 선다","나라는 버티지만 홀로 운다",x=>{x.reputation+=6;x.happiness-=9;return ["광장에 울린 조종 소리","아버지를 잃은 알라바스타 백성 앞에 섬"];}]]),
E("night","riku","왕궁을 빼앗긴 밤",
 "아버지 리쿠 왕이 갑자기 백성들에게 칼을 휘둘렀습니다. 아버지는 울면서 자신을 막아 달라고 외쳤지만, 몸은 실에 매달린 인형처럼 움직였습니다. 그 불길 속으로 도플라밍고가 영웅처럼 내려왔습니다. 이제 백성들은 리쿠라는 이름을 저주합니다.",
 x=>x.place?.country==="드레스로자"&&recent(x,"dressrosa_rule")&&!seen("dressrosa")&&!doneKey(x,"nobr_h_far"),[
 ["아버지의 손을 잡고 달아난다","함께 살아남지만 크게 다친다",x=>{x.health-=8;x.relationship+=4;bond("dold",12);return ["불길 속에서 잡은 손","왕궁을 빼앗긴 밤 아버지와 함께 달아남"];}],
 ["실이 보였다고 소리친다","진실을 말하지만 아무도 안 믿는다",x=>{x.knowledge+=4;x.happiness-=8;x.flags.f_riku_threads=true;return ["달빛에 반짝인 실 한 가닥","아버지를 조종한 실을 보았다고 외침"];}],
 ["왕가의 옷을 벗고 숨는다","몸은 지키지만 마음이 무너진다",x=>{x.combat+=2;x.happiness-=6;pay(x,Math.round(Math.max(0,x.money)*.4));return ["화덕에 던진 왕가의 옷","왕가의 옷을 버리고 드레스로자 뒷골목에 숨음"];}]]),
E("far","riku","멀리서 본 고향의 불길",
 "신문 한 귀퉁이에서 고향 드레스로자의 이름을 발견했습니다. 아버지 리쿠 왕이 하룻밤 사이에 미쳐 백성을 베었고, 도플라밍고가 나라를 구해 새 왕이 되었다고 합니다. 전쟁을 그토록 싫어하던 아버지가 그랬을 리 없습니다. 이제 돌아갈 왕궁은 없습니다.",
 x=>x.place?.country!=="드레스로자"&&recent(x,"dressrosa_rule")&&!seen("dressrosa")&&!doneKey(x,"nobr_h_night"),[
 ["신문이 거짓이라고 외친다","아버지를 믿지만 손가락질받는다",x=>{x.reputation-=4;x.combat+=3;bond("dold",10);return ["구겨 쥔 신문 한 장","아버지가 미쳤다는 신문 기사는 거짓이라고 외침"];}],
 ["성을 숨기고 살기로 한다","몸은 지키지만 마음이 무너진다",x=>{x.knowledge+=4;x.happiness-=7;return ["지워 버린 성 두 글자","고향의 소식을 듣고 리쿠라는 성을 숨김"];}],
 ["가족에게 몰래 돈을 보낸다","아버지를 돕지만 빈털터리가 된다",x=>{pay(x,Math.round(Math.max(0,x.money)*.4));x.relationship+=4;x.happiness-=3;bond("dold",12);return ["받는 이를 비운 봉투","숨어 지내는 아버지에게 몰래 돈을 보냄"];}]]),
E("toy","riku","저녁이면 돌아가는 장난감",
 "드레스로자의 저녁, 종이 울리자 말하는 장난감들이 사람들과 떨어져 저마다 집으로 돌아갑니다. 그런데 외다리 병정 하나가 당신 앞에 멈춰 섭니다. 그는 당신의 얼굴을 한참 보더니, 리쿠 왕은 결코 그런 분이 아니었다고 작게 말합니다.",
 x=>x.age>=20&&x.place?.country==="드레스로자"&&seen("dressrosa_rule")&&!seen("dressrosa")&&!crownedNow(x),[
 ["병정에게 진짜 이름을 말한다","벗이 생기지만 들킬 수 있다",x=>{x.relationship+=6;x.happiness-=2;return ["양철 병정의 경례","외다리 병정에게 리쿠라는 이름을 밝힘"];}],
 ["장난감들의 뒤를 밟는다","비밀을 엿보지만 쫓기다 다친다",x=>{x.knowledge+=5;x.health-=7;return ["지하로 이어진 작은 발자국","드레스로자 장난감들의 비밀을 뒤쫓음"];}],
 ["사람을 잘못 봤다고 한다","안전하지만 가슴이 저린다",x=>{x.combat+=2;x.happiness-=5;return ["절뚝이며 멀어진 발소리","외다리 병정 앞에서 이름을 숨김"];}]]),
E("flag","riku","다시 걸린 왕가의 깃발",
 "도플라밍고가 쓰러지고 새장이 걷혔습니다. 백성들은 그날 밤의 진실을 알고 무릎을 꿇었고, 아버지 리쿠 돌드 3세가 다시 왕이 되었습니다. 소식이 끊겼던 비올라도 살아 돌아왔습니다. 이제 당신도 숨기던 성을 다시 쓸 수 있습니다.",
 x=>recent(x,"dressrosa")&&!crownedNow(x),[
 ["사과하는 이들을 일으킨다","응어리가 풀리지만 눈물이 난다",x=>{x.relationship+=7;x.happiness-=2;(x.flags.f_riku_threads)&&(x.reputation+=3);return ["서로 붙든 흙 묻은 손","용서를 비는 드레스로자 백성을 일으켜 세움"];}],
 ["무너진 집부터 함께 짓는다","거리가 살아나지만 몸이 고되다",x=>{x.reputation+=6;x.health-=6;bond("dold",6);return ["벽돌에 새긴 리쿠 문양","새장에 무너진 드레스로자의 집을 다시 지음"];}],
 ["비올라와 밤새 이야기한다","정을 되찾지만 잠을 못 잔다",x=>{x.happiness+=7;x.health-=3;bond("viola",15);return ["창가에 식은 차 두 잔","돌아온 비올라와 밤새 이야기를 나눔"];}]]),
E("name","kozuki","말하면 안 되는 이름",
 "당신을 키운 옛 신하가 등불을 끄고 속삭입니다. 당신의 성은 코즈키이고, 아버지 오뎅은 끓는 가마솥에서 신하들을 어깨로 받치고 버틴 분이라고 합니다. 쇼군 오로치의 부하들은 지금도 그 핏줄을 찾습니다. 밖에서 발소리가 들립니다.",
 x=>x.age>=6&&x.age<=11&&x.place?.country==="와노쿠니"&&!seen("wano"),[
 ["숨을 죽이고 이름을 삼킨다","들키지 않지만 가슴이 답답하다",x=>{x.knowledge+=4;x.happiness-=4;return ["마루 밑에서 센 발소리","코즈키라는 성을 숨기고 살기로 함"];}],
 ["아버지의 검술을 조른다","힘이 붙지만 손에 물집이 잡힌다",x=>{x.combat+=4;x.health-=5;try{sk("검술",5);}catch{}return ["나무칼 두 자루의 무게","옛 신하에게 오뎅의 쌍검술을 배우기 시작함"];}],
 ["히요리의 손을 꼭 잡는다","의지가 되지만 둘 다 운다",x=>{x.relationship+=5;x.happiness-=2;bond("hiyori",12);return ["어둠 속의 샤미센 소리","히요리와 서로 의지하며 숨어 지냄"];}]]),
E("moon","kozuki","거꾸로 뜬 초승달",
 "장터에서 받은 쪽지에 거꾸로 뜬 초승달과 뱀 두 마리가 그려져 있습니다. 발목에 같은 문신을 한 사람들이 스쳐 가며 눈짓을 합니다. 언젠가 아홉 무사가 돌아오면 함께 일어서자는 약속의 표시입니다. 순찰꾼이 이쪽으로 걸어옵니다.",
 x=>x.age>=20&&x.place?.country==="와노쿠니"&&!seen("wano")&&!crownedNow(x),[
 ["쪽지를 삼키고 시치미를 뗀다","약속은 지키지만 배탈이 난다",x=>{x.relationship+=5;x.health-=5;return ["먹물 맛이 나던 쪽지","거꾸로 뜬 초승달 쪽지를 삼켜 동지를 지킴"];}],
 ["쪽지를 베껴 밤새 돌린다","동지가 늘지만 몸이 상한다",x=>{x.reputation+=5;x.health-=7;return ["손끝에 밴 먹물","거꾸로 뜬 초승달 쪽지를 밤새 돌림"];}],
 ["발목에 같은 문신을 새긴다","각오를 다지지만 숨길 것이 는다",x=>{x.combat+=4;x.happiness-=4;return ["발목의 작은 초승달","발목에 약속의 초승달 문신을 새김"];}]]),
E("brother","kozuki","세월을 건너온 형제",
 "카이도와 오로치가 쓰러진 아침, 코즈키 모모노스케가 당신을 찾아왔습니다. 어머니 토키의 힘으로 긴 세월을 건너온 그는 몸만 훌쩍 자랐을 뿐 말투는 아직 아이입니다. 새 쇼군이 된 그가 처음 보는 막내인 당신에게 머뭇머뭇 손을 내밉니다.",
 x=>recent(x,"wano")&&!crownedNow(x),[
 ["달려가 힘껏 끌어안는다","가족을 되찾지만 눈물이 난다",x=>{x.happiness+=8;x.health-=2;bond("momonosuke",15);return ["어깨를 적신 쇼군의 눈물","세월을 건너온 모모노스케를 끌어안음"];}],
 ["숨어 산 세월을 들려준다","백성을 알리지만 가슴이 아프다",x=>{x.knowledge+=4;x.relationship+=3;x.happiness-=3;bond("momonosuke",8);return ["밤새 들려준 숨은 세월","모모노스케에게 와노쿠니에서 숨어 산 세월을 들려줌"];}],
 ["무릎을 꿇고 검을 바친다","든든한 신하가 되지만 서먹하다",x=>{x.reputation+=6;x.relationship-=3;bond("momonosuke",3);return ["두 손으로 받친 칼집","새 쇼군 모모노스케에게 검을 바침"];}]]),
];
const free=x=>!!x&&x.health>0&&!x.story&&!x.flags?.storyMode&&!x.flags?.pendingDeath&&!x.flags?.impelDown&&!x.flags?.tokiFuture&&!/노예|수감/.test(x.job||"")&&x.status!=="천룡인";
const done=(x,e)=>!!x.flags.royalHouseDone?.[e.key];
const ok=(e,x=P())=>{try{return is(x,e.house)&&free(x)&&!done(x,e)&&!!e.when(x);}catch{return false;}};
function scene(e){
 const x=P(),s={key:e.key,title:e.title,body:typeof e.body==="function"?e.body(x):e.body,major:true,essential:true,cooldown:99,minAge:0,tags:["kingdom"],callbackValid:()=>ok(e)};
 if(x.age<16)s.kid=true;
 s.choices=e.choices.map(([title,desc,run])=>({title,desc,run:()=>{
  const x=P();if(!ok(e,x))return;
  (x.flags.royalHouseDone||={})[e.key]=x.age;
  const [m,l]=run(x);mem(m);log(l);
 }}));
 return s;
}
const offer=(x=P())=>{const e=is(x)&&EV.find(e=>ok(e,x));return e?scene(e):null;};
const restore=key=>{const e=EV.find(e=>e.key===key);return e&&ok(e)?scene(e):null;};
// 세계의 소식이 실제로 표시된 직후: 그 소식에 얽힌 왕가 사건을 바로 다음 장면에 넣는다
const NEWS={alabasta_drought:"nobr_h_drought",reverie:"nobr_h_cobra",dressrosa_rule:"nobr_h_night|nobr_h_far",dressrosa:"nobr_h_flag",wano:"nobr_h_brother"};
function onNews(id){
 if(!is(P())||!NEWS[id])return;
 sync();const s=NEWS[id].split("|").map(restore).find(Boolean);
 if(s&&!scenes.slice(sceneIndex+1).some(q=>q?.key===s.key))scenes.splice(sceneIndex+1,0,s);
}

if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{if(is(P())){sync();const s=offer();if(s&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}}catch(e){console.warn("Royal houses",e);}return r;};
}
root.RoyalHouses={HOUSES,EV,is,houseOf,seatHouse,birth,birthLine,cast,sync,kin,onNews,offer,restore};
})(globalThis);
