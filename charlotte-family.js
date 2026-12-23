/* 가정환경 '샬롯 패밀리'(일반 모드). 사황 샬롯 링링의 아이로 홀케이크 아일랜드에서 태어난다.
 * - 거인족·고대 거인족·루나리아족·버커니어족은 이 집안에 없다(raceOk). 무작위로는 홀케이크 아일랜드 출생의 5%.
 * - 가족(cast): 어머니 샬롯 링링, 형제 페로스페로·카타쿠리·스무디. 아버지는 태어나자마자 쫓겨나 없다.
 *   원작 인물이라 dialogueCanonical로 두어 일반 가족 사건·무작위 사망에서 빼고, 나이는 해마다 sync로 맞춘다.
 *   와노쿠니 소식 뒤 어머니는 행방을 모른다.
 * - 전용 사건(EV): 1~15세는 홀케이크 아일랜드에 살 때, 16세부터는 어디서나 2년 이상 간격. 한 인생에 한 번씩.
 * - 가족은 적으로 만나지 않고(canEncounter) 외부인용 토트랜드 사건(OUTSIDER)도 나오지 않는다.
 * 상태: p.flags.charlotte={done:{사건:나이},last}. 장면을 고를 때 난수를 쓰지 않는다. 키 접두사 cft_ 로 복원한다. */
(function(root){
"use strict";
const FAMILY="샬롯 패밀리",HOME="홀케이크 아일랜드",CHANCE=.05;
const NOT=["거인족","고대 거인족","루나리아족","버커니어족"];
const P=()=>typeof p!=="undefined"?p:null;
const raceOk=r=>!NOT.includes(r);
const is=x=>!!x&&x.family===FAMILY;
const read=x=>x?.flags?.charlotte||{};
const state=x=>{x.flags||={};const s=x.flags.charlotte||={};s.done||={};return s;};
const seen=id=>{try{return seenCanon(id);}catch{return false;}};
const gone=()=>seen("wano"); // 와노쿠니 소식 뒤: 어머니의 행방을 모른다
const free=x=>!!x&&x.health>0&&!x.story&&!x.flags?.storyMode&&!x.flags?.storyFinale?.completed&&!x.flags?.impelDown&&!x.flags?.tokiFuture&&!x.flags?.pendingDeath&&!x.flags?.canonLife&&!/노예|수감/.test(x.job||"")&&x.status!=="천룡인";
const single=x=>{try{return !npcById(x.spouseId)?.alive&&!window.NpcDialogue?.exclusiveLover?.();}catch{return false;}};

/* ── 가족 ── */
const KIN=[
 ["bigmom","샬롯 링링","여성",1456,"빅맘 해적단 선장",99],
 ["perospero","샬롯 페로스페로","남성",1474,"빅맘 해적단 간부",78],
 ["katakuri","샬롯 카타쿠리","남성",1476,"빅맘 해적단 장군",92],
 ["smoothie","샬롯 스무디","여성",1489,"빅맘 해적단 장군",84],
];
function cast(x){
 x.parents="어머니와 함께";
 for(const [id,name,gender,born,job,power] of KIN){
  if(window.CanonLife?.isSelf?.(x,name))continue;
  const mother=id==="bigmom";
  const n=makeNpc({role:mother?"부모":"형제",title:mother?"어머니":gender==="남성"?(x.gender==="남성"?"형":"오빠"):(x.gender==="남성"?"누나":"언니"),
   name,gender,race:"인간",age:Math.max(1,x.birthYear-born),job:job,aff:"해적",power,rel:mother?55:68});
  n.canonId=id;n.dialogueCanonical=true;n.scale=1;n.charlotte=born;n.home=HOME;
 }
 sync(x);
}
function sync(x=P()){
 if(!x)return;
 for(const n of x.npcs||[])if(n.charlotte&&n.alive){
  try{n.age=Math.max(1,canonYear()-n.charlotte);}catch{}
  if(n.canonId==="bigmom"){if(gone()){n.job="행방을 알 수 없음";n.home="알 수 없음";n.power=0;}}
  else if(n.age>=95)npcDie(n,"노환");
 }
}
const kin=(x,id)=>(x.npcs||[]).find(n=>n.charlotte&&n.canonId===id&&n.alive);
const near=(id,n)=>()=>{const q=kin(P(),id);if(q)q.rel=Math.max(-100,Math.min(100,q.rel+n));};

/* ── 효과 ── special-races.js와 같은 짧은 이름을 쓴다 */
function apply(e){
 const x=P();
 if(e.h)x.health+=e.h;if(e.hp)x.happiness+=e.hp;if(e.k)x.knowledge+=e.k;if(e.r)x.reputation+=e.r;if(e.rel)x.relationship+=e.rel;
 if(e.c)x.combat=clamp(x.combat+e.c);if(e.m)x.money=Math.max(0,x.money+e.m);
 for(const [n,v] of Object.entries(e.s||{}))sk(n,v);
 if(e.lr)lrep(e.lr);if(e.f)state(x)[e.f]=x.age;
 if(e.mem)mem(e.mem);if(e.log)log(e.log);
 if(e.fn)e.fn(x);
}
const wed=x=>{const n=makeNpc({role:"연인",age:x.age+2,job:"왕국의 귀족",rel:55,race:"인간"});npcStory(n,"어머니가 고른 혼처로 만남");marry(n);};
const father=x=>{if((x.npcs||[]).some(n=>n.charlotteFather))return;const s=lifeScale(x.race);const n=makeNpc({role:"부모",title:"아버지",gender:"남성",age:(x.age+27)*s,job:"상점 주인",rel:55});n.charlotteFather=true;n.home=x.place?.name;npcStory(n,"오래전 토트랜드에서 쫓겨난 뒤 당신과 다시 만남");};

const E=(id,min,max,title,body,choices,o={})=>({id,min,max,title,body,choices,kid:max<16,...o});
const EV=[
E("cradle",1,1,"막내의 과자 요람","당신의 요람은 구운 과자로 만들어졌습니다. 셀 수 없이 많은 형제자매가 차례로 들여다보고 갑니다. 말하는 촛대가 자장가를 부르고, 문 너머에서는 어머니의 웃음소리에 성 전체가 흔들립니다. 많은 얼굴 가운데 아버지만 보이지 않습니다.",
 {rel:3,hp:-1,mem:"과자로 만든 요람",log:"샬롯 패밀리의 아이로 홀케이크 성에서 자라기 시작함"}),
E("tea",3,5,"세 시의 간식","시계가 세 번 울리면 온 가족이 긴 식탁에 모입니다. 접시와 찻주전자가 노래를 부르며 줄을 섭니다. 당신 앞에는 커다란 케이크 한 조각이 놓였는데, 어머니의 눈이 자꾸 그 위의 딸기로 향합니다.",[
 ["딸기를 어머니께 드린다","귀여움을 받지만 아쉽다",{rel:4,hp:-3,mem:"어머니께 드린 딸기",log:"간식 시간에 어머니께 딸기를 드림",t:"선량",fn:near("bigmom",6)}],
 ["얼른 입에 넣어 버린다","달콤하지만 어머니가 노려본다",{hp:5,rel:-4,mem:"볼에 숨긴 딸기",log:"간식 시간에 딸기를 먼저 먹음",t:"용기",fn:near("bigmom",-4)}],
 ["접시와 함께 노래를 부른다","모두 웃지만 케이크를 놓친다",{hp:2,rel:2,h:-2,s:{요리:3},mem:"접시들과 부른 노래",log:"노래하는 접시들과 간식 시간을 보냄"}]]),
E("father",5,7,"아버지의 빈 액자","성의 긴 복도에는 형제들의 초상화가 걸려 있습니다. 어머니의 초상화도 있습니다. 그런데 아버지의 자리에는 빈 액자만 있습니다. 어머니는 아이가 태어나면 남편을 내보냈다고 합니다. 형제들은 아무도 그 이야기를 하지 않습니다.",[
 ["어머니께 직접 묻는다","사실을 듣지만 가슴이 시리다",{k:4,hp:-5,mem:"남이라고 한 대답",log:"어머니에게 아버지가 어디 있는지 물음",t:"용기",fn:near("bigmom",-3)}],
 ["액자에 얼굴을 그려 넣는다","마음이 놓이지만 꾸중을 듣는다",{hp:4,rel:-3,s:{제작:3},f:"fatherFace",mem:"내가 그린 아버지 얼굴",log:"빈 액자에 아버지의 얼굴을 그려 넣음"}],
 ["나이 많은 형제에게 묻는다","형제와 가까워지지만 비밀이 생긴다",{rel:4,k:1,hp:-3,f:"fatherClue",mem:"귓속말로 들은 이름",log:"형제에게 아버지의 이름을 들음",t:"신중",fn:near("smoothie",5)}]]),
E("craving",6,9,"어머니의 식탐","성이 크게 흔들립니다. 어머니가 갑자기 어떤 과자를 떠올렸고, 그것이 입에 들어올 때까지 멈추지 않는다고 합니다. 벽이 무너지고 병사들이 달아납니다. 어머니는 앞에 선 사람이 자식인지도 알아보지 못합니다.",[
 ["어린 동생들을 데리고 숨는다","모두 무사하지만 무릎을 다친다",{rel:6,h:-5,mem:"식탁 밑의 작은 손들",log:"식탐에 빠진 어머니를 피해 동생들을 숨김",t:"선량"}],
 ["주방에서 함께 과자를 굽는다","솜씨를 배우지만 손을 덴다",{k:2,h:-3,hp:-2,s:{요리:7},mem:"눈물로 저은 반죽",log:"어머니의 식탐을 달랠 과자를 구움"}],
 ["과자를 들고 앞으로 뛰어간다","이름이 나지만 크게 부딪힌다",{c:3,r:3,h:-8,mem:"어머니 입에 던진 과자",log:"식탐에 빠진 어머니에게 과자를 던져 넣음",t:"용기",fn:near("bigmom",6)}]],{must:true,when:()=>!gone()}),
E("candy",7,10,"맏이의 사탕 다리","맏이 페로스페로가 혀를 날름거리며 사탕으로 다리를 만들었습니다. 다리는 성의 탑과 탑 사이에 걸려 있고, 아래는 까마득합니다. 떨어지지 않고 건너면 사탕 지팡이를 주겠다고 합니다. 그 웃음이 어쩐지 짓궂습니다.",[
 ["단숨에 달려서 건넌다","배짱을 인정받지만 발목을 삔다",{c:3,h:-5,mem:"발밑에서 금 간 사탕",log:"맏이가 만든 사탕 다리를 달려서 건넘",t:"용기",fn:near("perospero",5)}],
 ["사탕의 두께부터 살핀다","이치를 배우지만 겁쟁이라 불린다",{k:5,r:-1,hp:-2,s:{제작:4},mem:"두드려 본 사탕 난간",log:"사탕 다리의 만듦새를 살핀 뒤 건넘",t:"신중"}],
 ["다리를 조금 떼어 먹는다","모두 웃지만 맏이가 화낸다",{hp:6,rel:-3,mem:"달콤했던 다리 한 조각",log:"맏이의 사탕 다리를 떼어 먹음",fn:near("perospero",-5)}]],{when:x=>!!kin(x,"perospero")}),
E("katakuri",8,12,"카타쿠리의 훈련장","형제 가운데 가장 강한 카타쿠리가 훈련장에 서 있습니다. 목도리로 입을 가린 그는 한 번도 등을 땅에 댄 적이 없다고 합니다. 당신이 문틈으로 훔쳐보자 카타쿠리는 돌아보지도 않고, 거기 있을 거면 들어오라고 말합니다.",[
 ["있는 힘껏 덤벼 본다","싸움을 배우지만 온몸이 멍든다",{c:4,h:-6,s:{무투술:5},mem:"한 손으로 막힌 주먹",log:"카타쿠리에게 덤벼 싸움을 배움",t:"용기",fn:near("katakuri",6)}],
 ["그의 움직임을 읽어 본다","눈이 트이지만 머리가 아프다",{k:4,c:1,h:-3,mem:"한발 먼저 움직이던 어깨",log:"카타쿠리의 움직임을 보며 배움",t:"신중",fn:near("katakuri",3)}],
 ["도넛을 문 앞에 두고 간다","정을 쌓지만 훈련은 못 한다",{rel:5,c:-1,hp:2,mem:"빈 접시와 쪽지 한 장",log:"훈련하는 카타쿠리에게 도넛을 두고 감",t:"선량",fn:near("katakuri",10)}]],{must:true,sd:"katakuri",when:x=>!!kin(x,"katakuri")}),
E("homie",9,12,"말을 거는 찻잔","당신의 찻잔이 어느 날부터 말을 겁니다. 어머니가 사람들의 수명을 떼어 물건에 넣어 준 것이라고 합니다. 찻잔은 자기가 원래 누구였는지 모르겠다며 작은 목소리로 웁니다. 창밖에는 수명을 바치러 온 줄이 길게 서 있습니다.",[
 ["찻잔에게 이름을 지어 준다","벗이 생기지만 마음이 무겁다",{rel:4,hp:-3,k:1,f:"cup",mem:"이름을 받은 찻잔",log:"말하는 찻잔에게 이름을 지어 줌",t:"선량"}],
 ["줄 선 사람들의 이름을 적는다","사정을 알지만 잠을 못 이룬다",{k:5,h:-3,f:"ledger",mem:"몰래 적은 이름들",log:"수명을 바치는 사람들의 이름을 몰래 적음",t:"신중"}],
 ["그런 이야기는 듣기 싫다 한다","마음은 편하지만 찻잔이 입을 닫는다",{hp:4,rel:-4,mem:"다시 조용해진 찻잔",log:"말하는 찻잔의 이야기를 외면함"}]],{when:()=>!gone()}),
E("town",10,13,"성 밖의 과자 가게","성을 몰래 빠져나와 거리의 과자 가게에 들어갔습니다. 웃고 떠들던 손님들이 당신의 얼굴을 보자 한꺼번에 조용해집니다. 주인은 떨리는 손으로 가장 비싼 과자를 내밀며 돈은 받지 않겠다고 합니다.",[
 ["제값을 치르고 인사한다","믿음을 얻지만 용돈이 준다",{rel:5,lr:5,m:-300,mem:"거스름돈을 쥔 떨린 손",log:"성 밖 가게에서 제값을 치르고 과자를 삼",t:"선량"}],
 ["과자를 한 아름 받아 온다","배는 부르지만 눈총을 받는다",{hp:5,m:200,rel:-4,lr:-4,mem:"공짜로 받은 과자 자루",log:"성 밖 가게에서 공짜 과자를 받아 옴",t:"야심"}],
 ["주방 일을 거들겠다고 한다","솜씨를 배우지만 성에서 혼난다",{k:2,h:-3,s:{요리:6},mem:"밀가루 묻은 소매",log:"성 밖 과자 가게에서 일을 거듦"}]]),
E("blood",11,14,"닮지 않은 형제들","오늘은 형제들의 키를 재는 날입니다. 목이 긴 아이, 지느러미가 달린 아이, 이마에 눈이 있는 아이가 나란히 섰습니다. 어머니의 꿈은 모든 종족이 한 식탁에 앉는 나라입니다. 그런데 어린 동생이 자기만 이상하게 생겼다며 웁니다.",[
 ["동생을 어깨에 태워 준다","동생이 웃지만 허리가 아프다",{rel:6,h:-4,mem:"어깨 위의 가벼운 동생",log:"생김새 때문에 우는 동생을 달램",t:"선량"}],
 ["종족마다 다른 점을 적어 준다","세상을 배우지만 밤을 새운다",{k:5,h:-3,hp:-1,mem:"형제들을 그린 공책",log:"형제들의 종족을 하나씩 조사함"}],
 ["강해지면 그만이라고 한다","마음은 단단해지지만 동생이 토라진다",{c:3,hp:1,rel:-4,mem:"벽에 새긴 키 자국",log:"우는 동생에게 강해지라고 말함",t:"야심"}]]),
E("rank",13,15,"식탁의 앉는 순서","열다섯이 가까워지자 긴 식탁에서 당신의 자리가 바뀌었습니다. 쓸모를 보인 자식은 어머니 가까이, 그렇지 못한 자식은 문 옆에 앉습니다. 형제들이 말없이 당신이 어느 의자를 당기는지 지켜봅니다.",[
 ["어머니 가까운 자리에 앉는다","기대를 받지만 형제가 시샘한다",{r:4,c:1,rel:-5,f:"ambition",mem:"삐걱대던 높은 의자",log:"가족 식탁에서 어머니 가까운 자리에 앉음",t:"야심",fn:near("bigmom",8)}],
 ["문 옆의 형제들과 앉는다","형제를 얻지만 어머니가 실망한다",{rel:6,r:-2,mem:"문 옆의 떠들썩한 저녁",log:"가족 식탁에서 문 옆의 형제들과 앉음",t:"선량",fn:near("bigmom",-6)}],
 ["서서 먹고 일찍 나간다","홀가분하지만 눈치가 보인다",{k:4,hp:-3,f:"outside",mem:"서서 먹은 마지막 간식",log:"가족 식탁을 떠나 혼자 바다를 봄",t:"용기"}]],{must:true,when:()=>!gone()}),

/* ── 16세부터 ── */
E("isle",16,22,"어머니가 맡긴 섬","어머니의 전령이 두루마리를 들고 찾아왔습니다. 토트랜드의 작은 섬 하나를 다스리고, 때가 되면 과자 재료를 바치라는 명령입니다. 형제들은 저마다 이런 섬을 하나씩 맡고 있습니다. 전령은 대답을 듣기 전에는 돌아가지 못한다고 합니다.",[
 ["섬을 맡겠다고 한다","살림이 늘지만 어깨가 무겁다",{m:400000,r:3,hp:-5,f:"isle",mem:"두루마리에 찍은 지장",log:"어머니에게서 토트랜드의 작은 섬을 맡음",t:"야심",fn:near("bigmom",8)}],
 ["바칠 양을 줄여 달라 한다","섬사람을 돕지만 미움을 산다",{rel:6,k:2,hp:-3,f:"isleKind",mem:"다시 쓴 두루마리",log:"맡은 섬의 과자 재료를 줄여 달라고 청함",t:"선량",fn:near("bigmom",-8)}],
 ["내 길을 가겠다고 전한다","자유롭지만 도움이 끊긴다",{hp:6,c:2,m:-20000,rel:-3,f:"outside",mem:"빈손으로 돌아간 전령",log:"섬을 맡으라는 어머니의 명령을 사양함",t:"용기",fn:near("bigmom",-12)}]],{when:x=>!gone()&&x.status!=="해군"&&x.status!=="사이퍼 폴",must:true}),
E("match",18,24,"어머니가 고른 혼처","설탕 봉투에 든 편지가 왔습니다. 어머니가 먼 왕국과 손을 잡으려고 당신의 혼처를 정했다고 합니다. 상대의 얼굴 그림과 식을 올릴 날짜까지 적혀 있습니다. 이 집안에서 어머니가 정한 결혼을 거스른 사람은 많지 않습니다.",[
 ["어머니의 뜻대로 결혼한다","새 식구를 얻지만 고른 것이 아니다",{m:300000,rel:5,hp:-6,f:"wed",mem:"처음 본 날의 결혼식",log:"어머니가 정한 상대와 혼인하기로 함",fn:x=>{near("bigmom",10)();wed(x);}}],
 ["식이 열리기 전에 달아난다","마음을 지키지만 쫓기며 다친다",{hp:6,c:2,h:-7,rel:-3,f:"runaway",mem:"벗어 던진 예복",log:"어머니가 정한 결혼을 피해 달아남",t:"용기",fn:near("bigmom",-25)}],
 ["상대와 짜고 식을 미룬다","벗이 생기지만 거짓말이 는다",{k:4,rel:3,hp:-4,f:"delay",mem:"둘이서 쓴 거짓 편지",log:"혼처의 상대와 짜고 결혼을 미룸",t:"신중"}]],{when:x=>!gone()&&single(x)}),
E("letter",18,45,"카타쿠리의 짧은 편지","경비를 뚫고 짧은 편지가 도착했습니다. 어릴 적 훈련장에서 보던 카타쿠리의 글씨입니다. 당신은 이제 어머니와 맞설 수도 있는 자리에 있습니다. 그런데도 편지에는 나무라는 말도, 돌아오라는 말도 없습니다. 싸움터에서 마주치지 않기를 바란다는 말과 도넛 그림 하나가 전부입니다.",[
 ["답장에 안부를 적어 보낸다","형제를 지키지만 의심을 산다",{rel:6,r:-4,mem:"도넛 그림을 그린 답장",log:"카타쿠리의 편지에 몰래 답장함",t:"선량",fn:near("katakuri",12)}],
 ["읽고 곧바로 태운다","의심을 피하지만 가슴이 아프다",{r:3,k:1,hp:-6,mem:"재가 된 도넛 그림",log:"카타쿠리의 편지를 태워 없앰",t:"신중"}],
 ["품에 넣고 더 강해진다","힘이 나지만 몸을 혹사한다",{c:4,h:-5,mem:"품에서 닳은 편지",log:"카타쿠리의 편지를 품고 훈련에 매달림",t:"용기"}]],{when:x=>["해군","사이퍼 폴","혁명군"].includes(x.status)&&!!kin(x,"katakuri")}),
E("missing",16,99,"돌아오지 않는 어머니","와노쿠니에서 어머니가 쓰러졌다는 소식이 왔습니다. 땅 밑 깊은 곳으로 떨어진 뒤 아무도 모습을 보지 못했다고 합니다. 말하던 찻잔들은 겁에 질려 떨고 있습니다. 형제들의 이름이 적힌 편지가 하루에도 몇 통씩 날아옵니다.",[
 ["형제들과 나라를 지킨다","가족이 뭉치지만 몸이 고되다",{rel:7,r:2,h:-6,f:"guard",mem:"빈 의자 앞의 맹세",log:"어머니가 사라진 토트랜드를 형제들과 지킴",t:"선량",fn:()=>{near("katakuri",8)();near("perospero",8)();near("smoothie",8)();}}],
 ["어머니의 흔적을 찾는다","단서를 모으지만 큰돈이 든다",{k:6,m:-100000,hp:-3,f:"search",mem:"식은 땅의 큰 구멍",log:"사라진 어머니의 흔적을 찾아 나섬",t:"용기"}],
 ["혼자 조용히 하루를 보낸다","짐을 내려놓지만 허전하다",{hp:5,rel:-4,mem:"세 시에 비운 찻잔",log:"어머니의 소식을 듣고 홀로 하루를 보냄",t:"신중"}]],{must:true,urgent:true,when:gone}),
E("dad",20,45,"빈 액자의 주인","낯선 마을의 작은 가게에서 주인이 당신을 보고 그릇을 떨어뜨렸습니다. 눈매가 당신과 똑같습니다. 그는 오래전 토트랜드에서 아이의 얼굴 한 번 보고 쫓겨났다고 합니다. 서랍에서 낡은 아기 양말 한 짝을 꺼냅니다.",[
 ["아버지라고 불러 본다","가족을 찾지만 눈물이 멎지 않는다",{hp:7,rel:4,h:-4,f:"dad",mem:"서랍 속의 아기 양말",log:"어릴 때 헤어진 아버지를 다시 만남",t:"선량",fn:father}],
 ["왜 찾지 않았느냐고 따진다","응어리를 풀지만 서먹해진다",{c:2,k:3,rel:-4,f:"dad",mem:"고개 숙인 아버지",log:"다시 만난 아버지에게 지난 일을 따짐",t:"용기",fn:x=>{father(x);const n=x.npcs.find(n=>n.charlotteFather);if(n)n.rel=35;}}],
 ["모르는 척 물건만 산다","평온을 지키지만 발이 무겁다",{r:2,hp:-5,k:2,mem:"봉투에 든 양말 한 짝",log:"아버지로 보이는 사람을 모른 척함",t:"신중"}]],{when:x=>x.place?.name!==HOME}),
E("council",24,70,"형제들의 긴 회의","어머니가 없는 긴 식탁에 형제들이 모였습니다. 맏이는 어머니의 방식을 지키자고 하고, 다른 형제들은 수명을 거두는 일부터 멈추자고 합니다. 목소리가 높아지고 접시들이 식탁 밑으로 숨습니다. 모두가 당신을 돌아봅니다.",[
 ["수명을 거두지 말자고 한다","백성이 반기지만 맏이와 멀어진다",{rel:6,r:4,hp:-4,f:"reform",mem:"멈춘 수명의 줄",log:"형제 회의에서 수명을 거두지 말자고 함",t:"선량",fn:near("perospero",-15)}],
 ["어머니의 방식을 지키자 한다","나라는 단단하지만 원망을 산다",{m:500000,c:2,rel:-6,f:"keep",mem:"그대로 둔 빈 의자",log:"형제 회의에서 어머니의 방식을 지키자고 함",t:"야심",fn:near("perospero",12)}],
 ["하루씩 돌아가며 맡자 한다","다툼은 멎지만 일이 끝이 없다",{k:5,rel:2,h:-5,f:"share",mem:"식탁에 그린 당번표",log:"형제 회의에서 나랏일을 나눠 맡자고 함",t:"신중"}]],{when:x=>gone()&&read(x).done?.missing!=null&&x.status!=="해군"&&x.status!=="사이퍼 폴"}),
E("recipe",45,95,"세 시의 식탁","조카들이 당신의 집에 모여 옛이야기를 조릅니다. 과자로 지은 성, 노래하던 접시, 무섭고도 외로웠던 어머니. 시계가 세 번 울리자 아이들이 간식을 기다리며 당신의 얼굴을 봅니다. 벽에는 이제 빈 액자가 없습니다.",[
 ["어머니의 이야기를 들려준다","마음이 풀리지만 목이 멘다",{rel:5,k:2,hp:-2,mem:"조카들이 들은 옛이야기",log:"조카들에게 샬롯 링링의 이야기를 들려줌"}],
 ["함께 큰 케이크를 굽는다","웃음이 넘치지만 허리가 쑤신다",{hp:7,h:-4,s:{요리:5},mem:"밀가루투성이 조카들",log:"조카들과 세 시의 케이크를 구움",t:"선량"}],
 ["가족의 역사를 글로 남긴다","이름이 남지만 밤을 새운다",{r:4,k:4,h:-5,mem:"형제 모두를 적은 책",log:"샬롯 패밀리의 역사를 책으로 남김",t:"신중"}]]),
];
const BY=Object.fromEntries(EV.map(e=>[e.id,e]));

/* ── 장면 ── */
function ok(e,x=P()){
 if(!is(x)||!free(x)||read(x).done?.[e.id]!=null||x.age<e.min||x.age>e.max)return false;
 if(e.kid&&x.place?.name!==HOME)return false;
 try{return !e.when||!!e.when(x);}catch{return false;}
}
function scene(e){
 const finish=()=>{const s=state(P());s.done[e.id]=P().age;s.last=P().age;};
 const base={key:"cft_"+e.id,title:e.title,body:e.body,major:true,essential:true,cooldown:99,minAge:0,callbackValid:()=>ok(e,P())};
 if(e.kid)base.kid=true;if(e.sd)base.sdId=e.sd;
 if(!Array.isArray(e.choices))return {...base,choices:null,summary:e.choices.log,effect:()=>{finish();const {log:_,...f}=e.choices;apply(f);}};
 base.choices=e.choices.map(([title,desc,f])=>{
  const c={title,desc,run:()=>{if(!ok(e,P()))return;finish();apply(f);}};
  if(f.t)c._pe={traits:[f.t]};
  if(f.f==="wed")c._generalRomance={npc:()=>null,kind:"결혼"};
  return c;});
 return base;
}
function offer(x=P()){
 if(!is(x)||!free(x))return null;
 const list=EV.filter(e=>ok(e,x)).sort((a,b)=>(b.urgent?1:0)-(a.urgent?1:0)||(b.must?1:0)-(a.must?1:0)||a.max-b.max);
 const e=list[0];if(!e)return null;
 if(!e.urgent&&x.age>=16&&x.age-(read(x).last??-9)<2)return null;
 return scene(e);
}
function restore(key){const e=BY[String(key).replace(/^cft_/,"")];return e&&ok(e,P())?scene(e):null;}

/* ── 연결 ── */
// 바깥 사람의 눈으로 쓴 토트랜드 사건과 빅맘 해적단이 데리러 오는 사건
const OUTSIDER=/^(?:pl_wci_tea|pe_p33_[cdf]|srace_t2_tea)$/;
const kinName=n=>/빅 ?맘|샬롯|링링|카타쿠리|크래커|스무디|페로스페로/.test(String(n||""));
const hostile=(x,name)=>is(x)&&!x.story&&kinName(name);
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{sync();const s=offer();if(s&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){console.warn("Charlotte family",e);}return r;};
}
if(typeof fitScene==="function"){
 const old=fitScene;
 fitScene=function(s){return s&&is(P())&&OUTSIDER.test(String(sceneKey(s)))?null:old.apply(this,arguments);};
}
const api={FAMILY,HOME,CHANCE,KIN,EV,BY,OUTSIDER,raceOk,is,cast,sync,kin,ok,scene,offer,restore,hostile,gone};
root.CharlotteFamily=api;
})(globalThis);
