/* 불사의 삶과 그 끝: 신의 기사단·오로성(이무 본인 포함)이 100세를 넘긴 뒤. 일반 모드 전용.
 * - 100세가 넘어도 한 턴에 1년씩 흐르고 일반 사건도 그대로 나온다. '영원의 시간' 사건(etn_decade_*) 9개는 갈림길까지 몇 해에 하나씩, 한 인생에 한 번만 더해진다.
 * - 사람마다 다른 나이(CROSS, 125~170세)에 '영원의 갈림길'(etn_cross)이 온다. 그 전에도 '영원의 끝을 생각한다'로 앞당길 수 있다.
 * - 길 셋(rest 권능을 내려놓음 · rebel 이무에게 맞섬 · stay 영원히 남음)은 한 턴에 1년씩, 고른 일에 따라 다른 사건이 이어지다가 결말에 닿는다.
 *   길이는 사람마다 다르다(가운데 사건 3~6개).
 * 장면을 고를 때 난수를 쓰지 않는다(해시). YEAR_TUNE 14 이전에 저장된 해를 다시 만들 때는 나서지 않고, 14~17에 저장된 해(한 턴에 10년씩 흐르던 때)는 legacyYear로 다시 만든다.
 * 상태: p.flags.eternal={cross,early,seen:[],at,route,start,step,len,story:[],marks:{},prep,phase}. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const FROM=100,CROSS=[125,170];
const g=(n,...a)=>typeof root[n]==="function"?root[n](...a):undefined;
const tuned=()=>typeof yearTune==="undefined"||yearTune>=14;
const freed=()=>{try{return worldFreed();}catch{return false;}};
const imu=x=>!!root.HolyKnights?.isImu?.(x);
const on=x=>!!x&&x.status==="천룡인"&&(x.rankLevel||0)>=3&&x.age>=FROM&&!x.story&&
 !["impelDown","tokiFuture","pendingDeath","deathCause"].some(k=>x.flags?.[k])&&!x.flags?.storyFinale?.completed;
const hash=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^(h>>>15),2246822507);return (h^(h>>>13))>>>0;};
const seed=x=>x.name+"|"+(x.birthPlace?.name||"")+"|"+x.gender+"|"+(x.history||[]).slice(-3).join("|").slice(0,60);
const read=x=>x?.flags?.eternal||{};
function state(x){
 const f=x.flags||={};
 if(!f.eternal){const s=f.eternal={seed:hash(seed(x))};s.cross=CROSS[0]+s.seed%(CROSS[1]-CROSS[0]+1);}
 const s=f.eternal;s.seen||=[];s.story||=[];s.marks||={};s.prep||=0;return s;
}
const pick=(s,list,salt)=>list[hash(s.seed+"|"+salt)%list.length];
const elder=x=>x.rankLevel>=5;
const word=x=>imu(x)?"왕":elder(x)?"오로성":"기사";

/* 선택지: [제목, 설명, 효과, 기록, 성향]. 효과의 mark는 뒤 사건과 결말의 글을 바꾸고, prep은 이무와의 결전 승산을 올린다. */
const NUM={hap:"happiness",rel:"relationship",know:"knowledge",rep:"reputation",com:"combat"};
function apply(x,e,log){
 for(const k in NUM)if(e[k])x[NUM[k]]=(x[NUM[k]]||0)+e[k];
 if(e.st)g("gainStanding",e.st);
 if(e.tr&&!imu(x)&&!freed())root.ImuTrust?.adjust(x,e.tr,"영원의 시간");
 if(e.pay)x.money=Math.max(0,Math.round((x.money||0)*(1-e.pay)));
 if(e.mem)g("mem",e.mem);
 const s=state(x);if(e.mark)for(const m of [].concat(e.mark)){s.marks[m]=x.age;if(m==="warm"||m==="stone")s[m]=(s[m]||0)+1;}
 if(e.prep)s.prep+=e.prep;
 g("log",log);
}
const c=(title,desc,e,log,trait="신중")=>({title,desc,e,log,trait});

/* ── 100세부터: 10년에 한 사건 ── */
const DECADE={
 left:["남은 의자들","어릴 적부터 알던 사람들의 의자가 하나둘 비었습니다. 식탁을 차리던 시종은 습관처럼 옛 가족의 잔까지 내놓고는 황급히 고개를 숙입니다. 오늘도 닦아 둔 잔에는 먼지 하나 없습니다.",
  c("잔을 그대로 두게 한다","그리움을 매일 마주한다",{rel:4,hap:-4,mem:"주인 없는 잔이 놓인 식탁"},"떠난 이들의 잔을 식탁에 남겨 둠","선량"),
  c("잔을 모두 치우게 한다","마음은 편하지만 식탁이 넓다",{hap:3,rel:-4},"떠난 이들의 잔을 치우게 함")],
 portrait:["늙지 않는 초상","복도에 걸린 커다란 초상화가 색이 바랬습니다. 그림 속의 당신은 희미해졌는데 거울 속의 당신은 그날 그대로입니다. 화가의 손자가 새 초상을 그리겠다며 붓을 들고 아침 일찍 찾아왔습니다.",
  c("옛 초상을 고쳐 달라 한다","화가의 뜻을 잇지만 권위가 준다",{rel:4,st:-3,mem:"색을 되찾은 옛 초상"},"바랜 초상화를 손자에게 고치게 함","선량"),
  c("더 큰 초상을 새로 건다","위엄을 보이지만 옛 그림을 잃는다",{st:4,tr:3,hap:-3},"옛 초상을 내리고 새 초상을 걺","야심")],
 village:["지도에서 지워진 섬","새 해도를 펼치다가 젊은 날 들렀던 섬이 사라진 것을 알아챘습니다. 서기는 그런 섬은 처음부터 없었다고 말합니다. 하지만 당신은 그 항구의 냄새까지 기억합니다. 서기의 손끝이 조금 떨립니다.",
  c("해도에 섬을 다시 그린다","진실을 남기지만 의심을 산다",{know:4,tr:-6,mem:"나만 기억하는 항구의 냄새"},"지워진 섬을 해도에 다시 그려 넣음","용기"),
  c("서기의 말에 고개를 끄덕인다","신임을 지키지만 마음이 무겁다",{tr:5,hap:-4},"지워진 섬을 모르는 척함")],
 young:["젊은 기사의 질문","갓 입단한 기사가 당신에게 물었습니다. \"영원히 산다는 건 어떤 기분입니까?\" 곁에 있던 이들이 숨을 죽입니다. 그의 눈은 오래전 당신이 처음 성지의 계단을 오르던 때와 닮았습니다.",
  c("외로운 일이라고 답한다","솔직하지만 권위가 흔들린다",{rel:5,st:-3},"젊은 기사에게 영원의 외로움을 말해 줌","선량"),
  c("영광스러운 일이라 답한다","위엄은 서지만 거짓이 남는다",{st:4,hap:-3},"젊은 기사에게 영원을 영광이라 말함","야심")],
 clock:["멈춘 탁상시계","선물로 받은 탁상시계가 마침내 멈췄습니다. 만든 장인도, 고칠 줄 아는 제자도 이미 세상에 없습니다. 똑딱이는 소리가 사라지자 방이 낯설 만큼 고요합니다. 책상 위에 작은 공구가 있습니다.",
  c("직접 뜯어 고쳐 본다","손은 배우지만 임무를 미룬다",{know:4,tr:-3,mem:"다시 똑딱이는 탁상시계"},"멈춘 시계를 스스로 고쳐 냄"),
  c("멈춘 채로 책상에 둔다","고요를 얻지만 정이 식는다",{hap:3,rel:-3},"멈춘 시계를 그대로 둠")],
 voice:["잊어버린 목소리","문득 가장 사랑하던 사람의 목소리가 떠오르지 않습니다. 얼굴도 이름도 또렷한데 소리만 감쪽같이 빠져나갔습니다. 서랍 깊은 곳에는 오래된 음성 소라 하나가 먼지를 쓴 채 남아 있습니다.",
  c("소라를 귀에 대 본다","목소리를 찾지만 밤새 운다",{rel:5,hap:-5,mem:"소라 속에 남은 목소리"},"옛 소라에서 잊었던 목소리를 들음","선량"),
  c("서랍을 다시 닫는다","울지 않지만 더 멀어진다",{com:2,hap:2,rel:-4},"옛 목소리를 서랍 속에 묻어 둠")],
 garden:["백 년 된 나무","어린 시절 심은 묘목이 어느새 지붕을 덮는 나무가 되었습니다. 뿌리가 저택의 벽을 밀어내고 있어 늙은 정원사는 베어야 한다고 말합니다. 올려다보니 가지에는 새 둥지가 셋이나 있습니다.",
  c("벽을 헐고 나무를 살린다","정든 나무를 지키지만 돈이 든다",{hap:4,pay:.1,mem:"지붕을 덮은 내 나무"},"저택의 벽을 헐고 나무를 살림","선량"),
  c("나무를 베어 의자를 만든다","집은 멀쩡하지만 새가 떠난다",{st:3,hap:-3},"백 년 된 나무를 베어 의자로 만듦")],
 enemy:["옛 적수의 편지","젊은 날 당신에게 졌던 해적의 손녀가 편지를 보냈습니다. 할아버지가 숨을 거두며 당신과의 싸움을 가장 자랑스러워했다는 내용입니다. 봉투 안에는 천에 싸인 부러진 칼끝이 들어 있습니다.",
  c("칼끝을 벽에 걸어 둔다","적을 기리지만 말이 돈다",{rel:4,rep:3,tr:-4},"옛 적수의 칼끝을 벽에 걺","선량"),
  c("편지를 태워 버린다","의심은 없지만 기억이 준다",{tr:4,hap:-3},"옛 적수의 편지를 불태움")],
 book:["기록 속의 당신","역사서를 읽다가 당신의 이름을 찾았습니다. 하지 않은 일이 업적으로 적혀 있고, 당신이 정말로 한 일은 한 줄도 없습니다. 책을 쓴 학자는 떨리는 손을 모으고 당신의 표정을 살핍니다.",
  c("틀린 곳을 고치게 한다","진실에 가깝지만 명성이 준다",{know:3,rep:-4,hap:2},"역사서의 잘못된 업적을 고치게 함"),
  c("그대로 펴내게 한다","명성은 크지만 내가 흐려진다",{rep:5,hap:-3},"꾸며진 역사서를 그대로 펴내게 함","야심")],
};
const THINK=c("영원의 끝을 생각한다","다음 해, 마지막 길을 고른다",{hap:-1},"끝없는 삶의 끝을 생각하기 시작함");

/* ── 세 갈래 ── alt: [조건, 본문]. need/not: 앞에서 고른 표시 */
const R={};
R.rest={
 start:{id:"begin",title:"권능을 돌려주는 날",
  body:"당신은 끝없는 삶을 돌려주기로 했습니다. 빈 왕좌 앞에서 청할 수도 있고, 아무도 모르게 힘을 놓아 버릴 수도 있습니다. 어느 쪽이든 오늘부터 당신의 시간은 다시 흐르기 시작합니다.",
  alt:[[x=>freed(),"세계정부가 무너지자 당신의 몸을 붙들던 권능도 옅어졌습니다. 손끝이 차가워지고 오래된 흉터가 다시 욱신거립니다. 억지로 붙잡을 수도, 이대로 보내 줄 수도 있습니다. 어느 쪽이든 당신의 시간은 다시 흐릅니다."],
   [x=>imu(x),"당신은 끝없는 삶을 내려놓기로 했습니다. 아무도 앉지 않는다는 의자에서 일어서자 대전의 촛불이 한꺼번에 흔들립니다. 오늘부터 당신의 시간은 다시 흐르기 시작합니다. 이 사실을 누구에게 알릴지만 남았습니다."]],
  a:c("모두에게 뜻을 밝힌다","떳떳하지만 등을 돌리는 이도 있다",{rep:4,rel:-3,mark:"open"},"불사의 권능을 내려놓겠다고 밝힘","용기"),
  b:c("아무도 모르게 내려놓는다","조용하지만 홀로 견뎌야 한다",{hap:3,rel:-2,mark:"secret"},"불사의 권능을 남몰래 내려놓음")},
 mid:[
  {id:"hair",title:"처음 생긴 흰머리",body:"거울 앞에서 흰 머리카락 한 올을 발견했습니다. 백 년 넘게 변하지 않던 얼굴에 옅은 주름도 하나 생겼습니다. 시종은 당황하며 족집게를 찾지만, 당신은 이상하게도 자꾸 웃음이 나옵니다.",
   a:c("그대로 두고 외출한다","마음은 가볍지만 소문이 난다",{hap:5,st:-3,mem:"처음 생긴 흰머리 한 올"},"처음 생긴 흰머리를 자랑스레 드러냄","용기"),
   b:c("검게 물들여 숨긴다","소문은 막지만 마음이 급해진다",{st:2,hap:-3},"흰머리를 물들여 숨김")},
  {id:"cold",title:"오랜만의 감기",body:"열이 오르고 목이 부었습니다. 마지막으로 앓은 것이 언제인지 기억나지 않습니다. 의사는 사흘이면 낫는다면서도 당신의 맥을 짚은 손을 떨고 있습니다. 마침 창밖에는 올해의 첫눈이 내립니다.",
   a:c("이불 속에서 푹 쉰다","몸은 낫지만 해가 저문다",{hap:3,rel:2,rep:-3},"백 년 만의 감기를 앓으며 푹 쉼"),
   b:c("첫눈을 맞으러 나간다","눈을 즐기지만 오래 앓는다",{hap:6,com:-4,mem:"열이 오른 채 맞은 첫눈"},"앓는 몸으로 첫눈을 맞으러 나감","용기")},
  {id:"graves",title:"이름이 바랜 묘비",body:"가족과 벗이 묻힌 언덕을 오랜만에 찾았습니다. 비바람에 닳은 묘비에서는 이름조차 읽기 어렵습니다. 묘지기는 그 옆에 빈자리가 아직 하나 남아 있다고 모자를 벗으며 조심스레 알려 줍니다.",
   a:c("이름을 하나씩 다시 새긴다","정성을 들이지만 손이 부르튼다",{rel:6,com:-3,mem:"다시 새긴 이름들",mark:"names"},"바랜 묘비의 이름을 직접 다시 새김","선량"),
   b:c("빈자리를 미리 사 둔다","갈 곳은 생기지만 쓸쓸하다",{hap:-3,know:3,mark:"plot"},"가족 곁의 빈자리를 자신의 묫자리로 정함")},
  {id:"debt",title:"장부에 남은 이름들",body:"창고에서 저택이 사들인 노예의 장부가 나왔습니다. 이미 세상을 떠난 이름이 대부분이지만, 아직 지하에서 일하는 사람도 있습니다. 당신에게 남은 시간으로 갚을 수 있는 것은 많지 않습니다.",
   a:c("모두 풀어 주고 삯을 준다","빚을 덜지만 재산이 크게 준다",{hap:6,pay:.4,st:-6,mark:"freed"},"저택의 노예를 모두 풀어 주고 삯을 치름","선량"),
   b:c("장부를 불태운다","흔적은 없지만 마음에 남는다",{st:3,hap:-7,mark:"burnt"},"노예의 장부를 불태워 흔적을 지움")},
  {id:"memoir",title:"적지 못한 한 줄",body:"회고록을 쓰다가 손이 멈췄습니다. 성지가 감춰 온 일을 적으면 이 책은 세상에 나올 수 없을지도 모릅니다. 빼고 적으면 당신의 백 년은 거짓말이 됩니다. 촛불이 절반쯤 남았습니다.",
   a:c("본 것을 모두 적는다","진실은 남지만 쫓길 수 있다",{know:5,tr:-10,rel:-2,mark:"truth"},"성지가 감춘 일을 회고록에 모두 적음","용기"),
   b:c("그 한 줄을 비워 둔다","책은 남지만 이야기가 비었다",{rep:4,hap:-3,mark:"blank"},"회고록의 한 줄을 끝내 비워 둠")},
  {id:"pupil",title:"검을 물려줄 사람",body:"손에 쥔 검이 부쩍 무거워졌습니다. 당신을 오래 따른 젊은이는 재능이 모자라고, 재능이 넘치는 젊은이는 당신을 어려워합니다. 물려줄 검은 한 자루뿐이고 두 사람은 나란히 서 있습니다.",
   a:c("오래 따른 이에게 준다","정을 지키지만 검이 울지 않는다",{rel:6,st:-3,mark:"heir"},"오래 따른 젊은이에게 검을 물려줌","선량"),
   b:c("재능 있는 이에게 준다","검은 빛나지만 한 사람이 떠난다",{rep:5,rel:-4,mark:"heir"},"재능 있는 젊은이에게 검을 물려줌","야심")},
  {id:"boat",title:"하계로 가는 배",body:"성지 아래로 내려가는 배에 빈자리가 하나 났습니다. 그곳에서는 아무도 당신을 알아보지 못합니다. 남은 날을 이름 없는 노인으로 보낼 수도, 지금처럼 익숙한 창가에서 보낼 수도 있습니다.",
   a:c("이름을 버리고 배에 탄다","자유롭지만 모든 것을 두고 간다",{hap:7,pay:.5,st:-5,mark:"left"},"남은 날을 보내려 하계로 내려감","용기"),
   b:c("익숙한 창가에 남는다","편안하지만 바다는 멀다",{rel:3,hap:-2,mark:"stayed"},"익숙한 저택에서 남은 날을 보내기로 함")},
  {id:"village",need:"left",title:"바닷가의 작은 집",body:"파도 소리에 잠을 깨는 날이 이어집니다. 옆집 아이는 당신을 이야기 잘하는 할아버지쯤으로 여기고, 장터 사람들은 외상을 줍니다. 어느 저녁 아이가 정말로 백 살이 넘었느냐고 묻습니다.",
   alt:[[x=>x.gender==="여성","파도 소리에 잠을 깨는 날이 이어집니다. 옆집 아이는 당신을 이야기 잘하는 할머니쯤으로 여기고, 장터 사람들은 외상을 줍니다. 어느 저녁 아이가 정말로 백 살이 넘었느냐고 묻습니다."]],
   a:c("옛이야기로 들려준다","아이가 웃지만 비밀이 샌다",{rel:6,tr:-5,mem:"바닷가 집의 저녁 이야기"},"이웃 아이에게 백 년의 이야기를 들려줌","선량"),
   b:c("웃으며 고개를 젓는다","평온을 지키지만 조금 외롭다",{hap:4,rel:-2},"이웃 아이에게 나이를 숨김")},
  {id:"window",need:"stayed",title:"아침마다 여는 창",body:"이제는 정원까지 걷는 데도 한참이 걸립니다. 대신 아침마다 창을 열고 구름 아래의 바다를 봅니다. 시종은 의자를 창가로 옮겨 드리겠다고 하고, 의사는 찬 바람을 꼭 피하라고 합니다.",
   a:c("의자를 창가로 옮긴다","바다를 보지만 기침이 는다",{hap:6,com:-3,mem:"창가에서 본 구름 바다"},"의자를 창가로 옮겨 바다를 바라봄"),
   b:c("따뜻한 난롯가에 앉는다","몸은 편하지만 바다가 안 보인다",{rel:4,hap:-2},"난롯가에서 시종과 이야기를 나눔")},
  {id:"visitor",need:"open",title:"뜻밖의 손님",body:"권능을 내려놓았다는 소문을 듣고 옛 동료가 찾아왔습니다. 그는 늙어 가는 당신의 얼굴을 한참 들여다보다가, 지금이라도 되돌릴 방법이 있다고 속삭입니다. 그의 손은 여전히 매끈합니다.",
   a:c("함께 늙어 보자고 권한다","벗을 흔들지만 미움을 산다",{rel:5,tr:-8,mem:"매끈한 손을 잡은 저녁"},"옛 동료에게 함께 늙어 보자고 권함","용기"),
   b:c("고맙다며 돌려보낸다","뜻을 지키지만 벗과 헤어진다",{hap:3,rel:-4},"되돌리자는 옛 동료를 돌려보냄")},
  {id:"cane",need:"secret",title:"숨겨 온 지팡이",body:"무릎이 아파 몰래 지팡이를 쓴 지 오래입니다. 오늘 계단에서 넘어지는 모습을 어린 시종이 보고 말았습니다. 그는 아무 말 없이 다가와 어깨를 내밀고, 복도 끝에서는 발소리가 가까워집니다.",
   a:c("시종의 어깨를 빌린다","의지할 곳이 생기지만 들킨다",{rel:6,st:-4,mem:"말없이 내민 작은 어깨"},"어린 시종의 어깨를 빌려 걸음","선량"),
   b:c("이를 악물고 혼자 선다","비밀은 지키지만 무릎이 상한다",{st:3,com:-4},"아픈 무릎을 숨기고 혼자 일어섬","용기")},
 ],
 final:{id:"last",title:"마지막 아침",body:"눈을 뜨자 몸이 깃털처럼 가볍습니다. 오늘이 그날이라는 것을 당신은 알고 있습니다. 긴 세월을 함께한 것들이 아침 햇살 속에 가만히 놓여 있습니다. 마지막으로 하고 싶은 일이 하나 있습니다.",
  a:c("창가에서 해를 기다린다","고요히 떠나지만 말은 못 남긴다",{hap:5,rel:-2,mark:"sun"},"창가에서 마지막 해돋이를 맞음"),
  b:c("짧은 편지를 남긴다","마음은 전하지만 해를 놓친다",{rel:5,hap:-2,mark:"letter"},"떠나기 전 짧은 편지를 남김","선량")},
};
R.rebel={
 start:{id:"begin",title:"왕좌 아래의 다짐",body:"당신은 이 끝없는 삶을 준 자에게 칼을 겨누기로 했습니다. 들키는 순간 모든 것이 끝납니다. 오랜 세월 함께한 벗에게 털어놓을지, 홀로 가슴에 묻을지 정해야 합니다. 대전의 촛불이 조용히 타오릅니다.",
  a:c("오랜 벗에게 털어놓는다","힘을 얻지만 비밀이 둘의 것이 된다",{rel:4,tr:-4,prep:1,mark:"ally"},"이무에게 맞설 뜻을 오랜 벗에게 털어놓음","용기"),
  b:c("홀로 가슴에 묻는다","들킬 일은 적지만 도울 이가 없다",{com:4,rel:-4,mark:"alone"},"이무에게 맞설 뜻을 홀로 품음")},
 mid:[
  {id:"archive",title:"봉인된 서고",body:"성 지하에는 오로성도 함부로 열지 못하는 서고가 있습니다. 오늘 밤은 문지기가 바뀌는 시간이 길어 잠시 비어 있습니다. 안쪽에서는 오래된 종이 냄새와 함께 낮은 숨소리 같은 것이 들립니다.",
   a:c("안으로 들어가 읽는다","약점을 찾지만 몸이 상한다",{know:6,com:-3,hap:-3,prep:1,mark:"secretroad"},"봉인된 서고에서 이무의 비밀을 읽음","용기"),
   b:c("문의 구조만 외워 둔다","안전하지만 얻는 것이 적다",{know:2,mark:"secretroad"},"봉인된 서고의 문을 살피고 돌아옴")},
  {id:"shadow",title:"따라붙는 그림자",body:"며칠째 같은 발소리가 뒤를 따릅니다. 이무의 눈이라 불리는 감시자입니다. 그는 당신이 멈추면 멈추고 걸으면 다시 걷습니다. 모퉁이를 돌면 아주 잠시 둘만 남는 좁은 복도가 나옵니다.",
   a:c("복도에서 불러 세운다","두려움을 심지만 의심이 커진다",{com:4,tr:-8,prep:1},"뒤를 밟던 감시자를 불러 세워 돌려보냄","용기"),
   b:c("충성스러운 하루를 보여 준다","의심을 풀지만 한 해를 잃는다",{tr:6,hap:-4},"감시자에게 충성스러운 모습만 보임")},
  {id:"letter",title:"아래에서 온 답장",body:"하계의 혁명군에게 보낸 쪽지에 답이 왔습니다. 날짜와 장소를 알려 주면 성문 앞에서 소란을 일으키겠다고 합니다. 하지만 글씨가 지난번과 조금 다릅니다. 누군가 파 놓은 함정일 수도 있습니다.",
   a:c("믿고 날짜를 알려 준다","밖에서 돕지만 목숨을 건다",{rel:4,tr:-6,prep:1,mark:"army"},"혁명군에게 거사 날짜를 알려 줌","용기"),
   b:c("쪽지를 삼켜 버린다","들키지 않지만 도움도 없다",{know:3,rel:-3},"수상한 답장을 삼켜 흔적을 없앰")},
  {id:"chains",title:"지하의 쇠사슬",body:"거사를 앞두고 지하 감옥을 둘러보았습니다. 쇠사슬에 묶인 이들이 당신을 보고 몸을 웅크립니다. 열쇠는 당신의 허리춤에 있습니다. 지금 풀면 눈에 띄고, 미루면 그날까지 버티지 못할 이도 있습니다.",
   a:c("오늘 밤 모두 풀어 준다","사람을 구하지만 경비가 는다",{hap:6,st:-6,tr:-6,mark:"freed"},"지하 감옥의 쇠사슬을 모두 풀어 줌","선량"),
   b:c("그날 함께 싸우자고 한다","힘은 커지지만 기다림이 잔인하다",{hap:-5,prep:1,mark:"army"},"갇힌 이들과 거사의 날을 약속함","야심")},
  {id:"wound",title:"아물지 않는 상처",body:"이무의 힘을 받은 몸은 상처가 곧 아뭅니다. 그런데 패기를 두른 검에 베인 자리만은 아침까지 피가 멎지 않았습니다. 이것이라면 그에게도 통할지 모릅니다. 확인하려면 스스로를 베어 봐야 합니다.",
   a:c("제 몸으로 거듭 시험한다","방법을 찾지만 몸이 무너진다",{com:5,hap:-6,prep:1},"제 몸을 베어 이무를 벨 방법을 찾음","용기"),
   b:c("허수아비로 검을 익힌다","몸은 지키지만 확신은 없다",{com:3,know:2},"허수아비를 상대로 패기의 검을 익힘")},
  {id:"flower",title:"꽃이 핀 방",body:"이무가 홀로 머문다는 꽃의 방 앞에 섰습니다. 문틈으로 나비 한 마리가 날아 나옵니다. 안에는 오래된 초상이 걸려 있고, 그 앞에 선 뒷모습은 뜻밖에도 작아 보입니다. 아직 당신을 알아채지 못했습니다.",
   a:c("숨죽여 버릇을 살핀다","빈틈을 보지만 마음이 흔들린다",{know:5,hap:-4,prep:1},"꽃의 방에서 이무의 빈틈을 살핌"),
   b:c("문을 두드리고 말을 건다","의심을 덜지만 정체를 엿보인다",{tr:8,rel:2,com:-2},"꽃의 방에서 이무와 짧은 이야기를 나눔","용기")},
  {id:"friend",need:"ally",title:"흔들리는 벗",body:"함께하기로 한 벗이 밤늦게 찾아왔습니다. 두려워서 잠을 이룰 수 없다고 합니다. 그의 손에는 이무에게 올릴 보고서가 들려 있고, 아직 봉하지 않은 채입니다. 촛불 아래에서 그의 눈이 흔들립니다.",
   a:c("빠져도 좋다고 말한다","벗은 지키지만 힘을 잃는다",{rel:6,hap:3,prep:-1},"두려워하는 벗을 거사에서 놓아줌","선량"),
   b:c("끝까지 함께하자고 붙든다","힘은 남지만 벗을 사지로 이끈다",{rel:-4,hap:-3,prep:1},"흔들리는 벗을 끝까지 붙듦","야심")},
  {id:"night",need:"alone",title:"홀로 지새운 밤",body:"아무에게도 말하지 못한 비밀은 날마다 무거워집니다. 거울을 보고 연습한 태연한 얼굴이 이제는 진짜 얼굴 같습니다. 새벽 종이 울리기까지는 아직 멀었습니다. 검은 손 닿는 곳에 있습니다.",
   a:c("새벽까지 검을 휘두른다","검은 날카롭지만 마음이 닳는다",{com:6,hap:-5,prep:1},"홀로 새벽까지 검을 갈고닦음","용기"),
   b:c("유서를 써서 숨겨 둔다","마음은 편하지만 들킬 수 있다",{hap:4,tr:-5,mem:"벽 틈에 숨긴 유서"},"홀로 유서를 써서 벽 틈에 숨김")},
 ],
 gate:{id:"gate",title:"왕좌로 가는 계단",body:"마침내 그날이 왔습니다. 계단 위에는 한때 등을 맞대고 싸운 기사들이 칼을 뽑고 늘어섰습니다. 누군가 당신의 이름을 부르며 지금이라도 돌아서라고 외칩니다. 대전의 문은 그들 뒤에 있습니다."},
 throne:{id:"throne",title:"빈 왕좌의 주인",body:"대전의 문이 열리자 비어 있어야 할 의자에 이무가 앉아 있습니다. 그는 놀라지도 화내지도 않고, 오래 기다렸다는 듯 천천히 일어섭니다. 당신에게 영원을 준 손이 이번에는 거두기 위해 들립니다."},
 free:{id:"free",title:"끝난 영원",body:"무너진 천장 사이로 아침 햇살이 들어옵니다. 백 년 넘게 당신을 붙들던 힘이 모래처럼 빠져나가고 있습니다. 성 아래에서는 사람들의 함성이 들려옵니다. 당신에게는 오늘 하루가 남았습니다.",
  a:c("성문을 직접 열어 준다","세상을 맞지만 남은 힘을 다 쓴다",{rep:8,hap:5,mark:"door"},"무너진 성의 문을 열어 사람들을 맞음","선량"),
  b:c("계단에 앉아 해를 본다","고요를 얻지만 이름은 묻힌다",{hap:8,rep:-3,mark:"sun"},"무너진 계단에 앉아 마지막 해를 바라봄")},
};
R.stay={
 start:{id:"begin",title:"끝없는 맹세",body:"당신은 영원히 이곳에 남기로 했습니다. 이무는 남은 것을 모두 바치라고 말합니다. 이름을 버리면 더는 아무도 당신을 부르지 못합니다. 하나쯤은 남겨 달라고 청할 수도 있지만, 그는 그런 말을 좋아하지 않습니다.",
  alt:[[x=>imu(x),"당신은 영원히 이곳에 남기로 했습니다. 오로성은 세계의 주인에게는 이름도 지난날도 필요 없다고 아룁니다. 모두 지우면 누구도 당신을 부르지 못합니다. 하나쯤은 남겨 두라고 명할 수도 있습니다."]],
  a:c("이름까지 모두 바친다","신임은 깊지만 나를 부를 이가 없다",{tr:12,st:5,rel:-6,mark:"stone"},"영원히 남기 위해 이름을 바침","야심"),
  b:c("추억 하나는 남기겠다 한다","나를 지키지만 눈 밖에 난다",{hap:5,tr:-6,mark:"warm"},"영원히 남되 추억 하나를 지키기로 함","용기")},
 mid:[
  {id:"mask",title:"가면을 만드는 장인",body:"늙지 않는 얼굴이 소문을 부르자 가면을 쓰라는 말이 나왔습니다. 장인은 두 개를 내놓습니다. 하나는 표정이 없는 매끈한 얼굴이고, 다른 하나는 어딘가 젊은 날의 당신과 닮았습니다.",
   a:c("표정 없는 가면을 쓴다","두려움을 사지만 얼굴을 잊는다",{st:5,rel:-5,mark:"stone"},"표정 없는 가면을 쓰기로 함","야심"),
   b:c("나를 닮은 가면을 쓴다","나를 기억하지만 위엄이 준다",{hap:4,st:-3,mark:"warm"},"젊은 날을 닮은 가면을 고름")},
  {id:"heirs",title:"먼 후손의 방문",body:"핏줄이라 주장하는 젊은이가 낡은 가계도를 들고 왔습니다. 맨 위에는 빛바랜 당신의 이름이 있습니다. 그는 도움이 필요하다고 하고, 문지기는 이런 사람이 해마다 온다며 고개를 젓습니다.",
   a:c("안으로 들여 차를 낸다","온기를 얻지만 청이 끝없다",{rel:6,pay:.15,mark:"warm",mem:"낯선 후손과 마신 차"},"먼 후손을 맞아 차를 대접함","선량"),
   b:c("모르는 이름이라 답한다","번거롭지 않지만 핏줄이 끊긴다",{st:3,rel:-6,mark:"stone"},"찾아온 후손을 모르는 사람이라 돌려보냄")},
  {id:"sleep",title:"잠이 사라진 밤",body:"언제부터인가 잠이 오지 않습니다. 몸은 지치지 않는데 꿈을 꾸지 못하니 하루와 하루 사이가 이어 붙은 듯합니다. 의사는 꿈을 돌려주는 차가 있다면서도, 대신 깊은 슬픔까지 돌아온다고 말합니다.",
   a:c("차를 마시고 꿈을 꾼다","그리운 얼굴을 보지만 아프다",{rel:4,hap:-5,mark:"warm",mem:"백 년 만에 꾼 꿈"},"슬픔이 돌아오는 차를 마시고 꿈을 꿈","용기"),
   b:c("잠 없이 일을 한다","공은 쌓이지만 밤이 끝없다",{st:5,know:3,hap:-3,mark:"stone"},"잠을 버리고 밤새 정무를 봄","야심")},
  {id:"rookie",title:"새 기사의 첫 임무",body:"새로 들어온 기사가 첫 임무에서 명령을 어기고 마을 아이를 놓아주었습니다. 규율대로라면 벌은 무겁습니다. 무릎 꿇은 그의 어깨가 떨립니다. 모두가 가장 오래된 당신의 판결을 기다립니다.",
   a:c("규율대로 벌을 내린다","질서는 서지만 마음이 식는다",{st:6,rel:-5,mark:"stone"},"명령을 어긴 새 기사에게 벌을 내림"),
   b:c("내 명령이었다고 말한다","한 사람을 구하지만 의심을 산다",{rel:6,tr:-8,mark:"warm"},"새 기사의 잘못을 자신의 명령이라 감쌈","선량")},
  {id:"box",title:"기억을 담은 상자",body:"젊은 날의 물건을 모아 둔 상자가 나왔습니다. 낡은 단추, 접힌 편지, 말라붙은 꽃. 어떤 것은 누구의 것인지도 떠오르지 않습니다. 상자를 닫으려는데 단추 하나가 바닥으로 굴러떨어집니다.",
   a:c("하나씩 이름표를 단다","기억을 붙들지만 밤이 아프다",{know:3,hap:-3,rel:3,mark:"warm"},"낡은 물건마다 이름표를 달아 둠","선량"),
   b:c("상자째 창고로 보낸다","가벼워지지만 빈자리가 남는다",{hap:3,rel:-5,mark:"stone"},"기억이 담긴 상자를 창고로 보냄")},
  {id:"crowd",title:"성벽 아래의 함성",body:"성지 아래에 사람들이 모였습니다. 굶주린 이들이 빵을 달라고 외치고, 경비대는 당신의 신호만 기다립니다. 백 년 전에도 꼭 같은 광경을 보았습니다. 그때 당신이 어떻게 했는지는 또렷하지 않습니다.",
   a:c("창고를 열어 빵을 내린다","사람을 살리지만 권위가 깎인다",{hap:5,st:-6,pay:.1,mark:"warm"},"성지의 창고를 열어 빵을 내려보냄","선량"),
   b:c("문을 닫고 물러가게 한다","성지는 조용하지만 원망이 남는다",{st:5,hap:-5,mark:"stone"},"성벽 아래의 군중을 돌려보냄")},
  {id:"leaver",title:"떠나기로 한 동료",body:"오래 함께한 동료가 이제 그만 쉬고 싶다고 털어놓았습니다. 내일 새벽 권능을 내려놓겠다며, 마지막 밤을 함께 보내 달라고 합니다. 그의 얼굴은 백 년 만에 처음으로 편안해 보입니다.",
   a:c("새벽까지 곁을 지킨다","벗을 보내지만 더 외로워진다",{rel:6,hap:-6,mark:"warm",mem:"벗을 보낸 새벽"},"영원을 내려놓는 동료의 마지막 밤을 지킴","선량"),
   b:c("약한 소리라며 돌아선다","흔들리지 않지만 인사를 놓친다",{com:3,rel:-6,mark:"stone"},"떠나는 동료에게 인사 없이 돌아섬")},
  {id:"bell",title:"세지 않는 종소리",body:"해마다 울리는 새해의 종을 몇 번이나 들었는지 잊었습니다. 종지기는 자기 증조할아버지도 당신을 위해 종을 쳤다고 자랑합니다. 그는 올해가 마지막이라며 당신에게 낡은 밧줄을 내밉니다.",
   a:c("줄을 잡고 함께 친다","웃음을 얻지만 체면이 깎인다",{hap:6,st:-3,mark:"warm"},"늙은 종지기와 함께 새해의 종을 침","선량"),
   b:c("종을 없애라고 명한다","세월을 잊지만 새해도 사라진다",{tr:4,hap:-4,mark:"stone"},"세월을 알리는 새해의 종을 없앰")},
 ],
 final:{id:"last",title:"시간이 멈춘 홀",body:"더는 해를 세지 않기로 한 날입니다. 이 문을 지나면 성지의 가장 깊은 홀에서 세계가 끝날 때까지 자리를 지키게 됩니다. 밖에서는 이름 모를 새가 웁니다. 마지막으로 뒤를 돌아볼 수 있습니다.",
  a:c("창을 열어 둔 채 들어간다","새소리를 남기지만 그립다",{hap:3,mark:"windowopen"},"창을 열어 둔 채 영원의 홀에 들어감","선량"),
  b:c("문을 안에서 잠근다","흔들림이 없지만 고요뿐이다",{st:5,hap:-3,mark:"locked"},"영원의 홀에 들어가 문을 잠금")},
};
const CROSS_BODY=["영원의 갈림길","셀 수 없는 아침이 지났습니다. 세상은 몇 번이나 바뀌었는데 당신만 그대로입니다. 오늘 밤 당신은 처음으로 스스로에게 묻습니다. 이 삶을 어떻게 끝낼 것인가, 아니면 끝내지 않을 것인가. 대답은 몇 해에 걸친 길이 될 것입니다."];

/* ── 지금 나올 장면 ── */
function stepOf(x){
 const s=read(x),r=R[s.route];if(!r)return null;
 if(!s.story.length)return r.start;
 if(s.phase)return s.phase==="form"?null:r[s.phase];
 if(s.story.length-1<s.len){
  const free=r.mid.filter(m=>!s.story.includes(m.id)&&(!m.need||s.marks[m.need]!=null));
  // 앞에서 고른 일의 뒷이야기는 되도록 빨리 나온다
  const next=free.filter(m=>m.need);
  if(next.length&&s.story.length>1)return pick(s,next,"n"+s.story.length);
  const plain=free.filter(m=>!m.need);if(plain.length)return pick(s,plain,s.route+s.story.length);
 }
 return s.route==="rebel"?r.gate:r.final;
}
const bodyOf=(x,d)=>(d.alt||[]).find(([w])=>w(x))?.[1]||d.body;
const wrap=(x,key,title,body,choices,extra={})=>{
 const valid=()=>P()===x&&on(x);
 return {key,title,body,tags:imu(x)||/^etn_rebel_throne/.test(key)?["imu"]:["Mary Geoise"],essential:true,major:true,minAge:FROM,cooldown:1,callbackValid:valid,_canonOfferTried:true,
  choices:choices.map(o=>({title:o.title,desc:o.desc,_keep:true,...(o.trait?{_pe:{traits:[o.trait]}}:{_noTrait:true}),...(o.chips||o.e?{_chips:o.chips||chips(o.e)}:{}),run:()=>{if(valid())o.go();}})),...extra};
};
function decadeScene(x,id){
 const d=DECADE[id],s=read(x);if(!d||s.route)return null;
 const go=o=>()=>{const q=state(x);q.seen.push(id);q.at=x.age;if(o===THINK)q.early=true;apply(x,o.e,o.log);};
 return wrap(x,"etn_decade_"+id,d[0],d[1],[d[2],d[3],THINK].map(o=>({...o,go:go(o)})));
}
function crossScene(x){
 const s=read(x),take=(route,log)=>()=>{const q=state(x);Object.assign(q,{route,start:x.age,len:3+hash(q.seed+"|len|"+route)%4,story:[],marks:{},prep:0});delete q.phase;g("log",log);};
 const list=[{title:"권능을 내려놓기로 한다",desc:"다시 늙어 가며 마지막을 준비한다",trait:"선량",go:take("rest","불사의 권능을 내려놓기로 마음먹음")}];
 if(!imu(x))list.push({title:"이무에게 맞서기로 한다",desc:"목숨을 걸고 몇 해 동안 준비한다",trait:"용기",go:take("rebel","이무에게 맞서기로 마음먹음")});
 list.push({title:"영원히 성지에 남기로 한다",desc:"사람의 것을 하나씩 바치게 된다",trait:"야심",go:take("stay","영원히 성지에 남기로 마음먹음")});
 if(x.age<s.cross)list.push({title:"조금 더 살아 보기로 한다",desc:"갈림길은 언젠가 다시 온다",go:()=>{delete state(x).early;g("log","갈림길을 뒤로하고 조금 더 살아 보기로 함");}});
 return wrap(x,"etn_cross",CROSS_BODY[0],CROSS_BODY[1],list);
}
/* 결전 승산: 준비(prep)마다 오른다. 두 번 이겨야 한다. */
const finalOdds=x=>Math.min(.75,.4+.06*Math.max(0,read(x).prep||0));
const shown=(base,v)=>" (예상 승률 "+Math.round(Math.min(.9,Math.max(g("winChance",base,{ignoreRaftelAutoWin:true})||0,Math.max(.05,Math.min(.9,v+(g("diff")?.odds||0)))))*100)+"%)";
/* 선택지 아래에 보이는 효과 표시 */
const CHIP={hap:"행복",rel:"관계",know:"지식",rep:"명성",com:"전투력",st:"평판"};
const chips=e=>[...Object.keys(CHIP).filter(k=>e[k]).map(k=>[(e[k]>0?"▲ ":"▼ ")+CHIP[k],e[k]>0?"up":"down"]),...(e.pay?[["▼ 돈","down"]]:[]),...(e.tr&&!imu(P())&&!freed()?[[(e.tr>0?"▲":"▼")+" 이무의 신임",e.tr>0?"up":"down"]]:[]),...(e.prep?[[(e.prep>0?"▲":"▼")+" 결전 준비",e.prep>0?"up":"down"]]:[])];
const title=(x,t)=>{x.flags.eternalTitle=t;};
function end(x,type,detail,name,ever=false){
 title(x,name);x.health=0;x.flags.deathCause={type,detail,unavoidable:true,noRevive:true,...(ever?{eternal:true}:{})};
}
const LOSS=x=>({type:"이무와의 결전",noRevive:true,detail:"오래 준비한 칼은 끝내 왕좌에 닿지 못했습니다. "+(read(x).marks?.freed?"그러나 당신이 풀어 준 사람들은 이미 바다를 건넌 뒤였습니다.":"그러나 그날 왕좌 앞에 섰던 "+word(x)+"의 이야기는 기사들 사이에 몰래 전해졌습니다.")});
function phaseTwo(x){
 const s=read(x);if(s.phase!=="form"||typeof imuPhase2!=="function")return null;
 const chance=finalOdds(x),valid=()=>P()===x&&on(x)&&read(x).phase==="form";
 const q=imuPhase2(-.75,()=>{const t=state(x);t.phase="free";delete x.flags.eternalTitle;x.flags.imuPowerLost=true;x.flags.nobleRetired=true;if(elder(x))g("achieve","이무를 쓰러뜨린 오로성");x.health=Math.max(1,x.health);scenes.splice(sceneIndex+2,0,storyScene(x));},
  {minChance:chance,maxChance:.9,ignoreRaftelAutoWin:true,fatalOnLoss:true,death:LOSS(x)});
 const fight=q.choices[0];
 return {...q,key:"etn_rebel_form",tags:["imu"],callbackValid:valid,_canonOfferTried:true,choices:[{...fight,_keep:true,desc:"물러설 곳이 없다. 지면 생을 마친다"+shown(-.9,chance),_chips:[["⚔ 전투","risk"],["☠ 패배 시 사망","risk"]],run:()=>{if(valid())fight.run();}}]};
}
function storyScene(x){
 const s=read(x);if(s.phase==="form")return phaseTwo(x);
 const d=stepOf(x);if(!d)return null;
 const key="etn_"+s.route+"_"+d.id,done=()=>state(x).story.push(d.id);
 if(d===R.rebel.gate){
  const next=()=>{done();state(x).phase="throne";};
  const fight=()=>{const won=battle({foe:"신의 기사단",base:-.2,minChance:.35,nonFatal:true,loseHp:[15,30],ignoreRaftelAutoWin:true});next();
   if(won){state(x).prep+=2;g("log","왕좌로 가는 계단의 기사들을 물리침");}else{x.happiness-=5;g("log","상처투성이로 왕좌로 가는 계단을 오름");}};
  const quiet=s.marks.secretroad!=null;
  return wrap(x,key,d.title,d.body,[
   {title:"정면으로 계단을 오른다",desc:"이기면 기세가 오르지만 상처를 입는다",trait:"용기",chips:[["⚔ 전투","risk"]],go:fight},
   quiet?{title:"서고의 샛길로 숨어든다",desc:"피를 아끼지만 기세를 얻지 못한다",trait:"신중",go:()=>{next();x.knowledge+=2;x.reputation-=3;g("log","서고의 샛길로 대전에 숨어듦");}}
    :{title:"칼을 내리고 설득한다",desc:"몇은 돌아서지만 원망을 산다",trait:"선량",go:()=>{next();state(x).prep+=x.relationship>=60?1:0;x.relationship-=4;g("log","옛 동료들을 설득해 길을 엶");}}]);
 }
 if(d===R.rebel.throne){
  const chance=finalOdds(x);
  return wrap(x,key,d.title,d.body,[
   {title:"영원을 준 자를 벤다",desc:"지면 생을 마친다"+shown(-.75,chance),trait:"용기",chips:[["⚔ 전투","risk"],["☠ 패배 시 사망","risk"]],go:()=>{
    title(x,"빈 왕좌에 맞선 "+word(x));
    if(battle({foe:"이무",base:-.75,minChance:chance,maxChance:.9,ignoreRaftelAutoWin:true,fatalOnLoss:true,loseHp:[30,60],death:LOSS(x)})){
     done();state(x).phase="form";g("log","빈 왕좌 앞에서 이무를 쓰러뜨림");scenes.splice(sceneIndex+2,0,phaseTwo(x));}
   }},
   {title:"칼을 내려놓고 무릎 꿇는다",desc:"목숨은 건지지만 영원히 묶인다",trait:"신중",go:()=>{
    const q=state(x);Object.assign(q,{route:"stay",len:2,story:["begin"],marks:{stone:x.age,knelt:x.age}});delete q.phase;x.happiness-=10;x.relationship-=8;g("log","왕좌 앞에서 칼을 내려놓고 영원을 맹세함");}}]);
 }
 const last=d===R[s.route].final||d===R.rebel.free;
 const go=o=>()=>{done();apply(x,o.e,o.log);if(last)finish(x);};
 return wrap(x,key,d.title,bodyOf(x,d),[d.a,d.b].map(o=>({...o,go:go(o)})));
}
function finish(x){
 const s=read(x),m=s.marks,has=k=>m[k]!=null;
 if(s.route==="rebel"){
  g("achieve","영원의 사슬을 끊음");
  return end(x,"영원의 끝","불사의 힘이 사라진 몸은 하루를 더 버텼습니다. "+(has("door")?"성문을 열고 들어온 사람들 사이에서, 당신은 웃으며 눈을 감았습니다.":"무너진 계단 위로 해가 다 떠오를 때, 당신은 조용히 눈을 감았습니다."),"영원의 사슬을 끊은 자");
 }
 if(s.route==="rest"){
  const where=has("left")?"파도 소리가 들리는 작은 집에서":"구름이 내려다보이는 창가에서";
  const keep=has("freed")?"풀려난 사람들이 먼 섬에서 당신의 이름을 떠올렸습니다.":has("truth")?"숨겨 둔 회고록은 훗날 누군가의 손에 닿을 것입니다.":has("names")?"다시 새긴 이름들 곁에 당신의 이름도 새겨졌습니다.":has("heir")?"물려준 검은 새 주인의 허리에서 빛났습니다.":"오래 비어 있던 가족 곁의 자리에 당신이 누웠습니다.";
  const who=imu(x)?"빈 왕좌를 떠난 주인":"영원을 내려놓은 "+word(x);
  if(imu(x)&&!freed()){x.flags.cl_imuAbdicated=true;g("achieve","왕좌에서 내려온 세계의 주인");g("addNews","빈 왕좌의 비밀이 밝혀지다 — 세계정부의 지배가 끝남");}
  g("achieve","스스로 영원을 내려놓음");
  return end(x,"평온한 마지막",where+(has("letter")?" 짧은 편지를 베개맡에 두고":" 떠오르는 해를 바라보며")+" 평온하게 눈을 감았습니다. "+keep,who);
 }
 const warm=(s.warm||0)>=(s.stone||0);
 g("achieve","영원히 성지에 남음");
 end(x,"영원한 삶",(has("locked")?"안에서 잠긴 문은 다시 열리지 않았습니다. ":"열어 둔 창으로 해마다 새소리가 들어옵니다. ")+(has("knelt")?"왕좌 앞에 내려놓은 칼은 아직도 그 자리에 놓여 있습니다.":warm?"세월이 아무리 흘러도 당신은 지켜 낸 추억을 하나씩 되뇌며 자리를 지킵니다.":"이름도 얼굴도 잊은 채, 당신은 성지의 돌기둥처럼 자리를 지킵니다."),imu(x)?"영원한 왕좌의 주인":"영원한 "+word(x),true);
}
/* ── 한 해 ── */
function decadeId(x){
 const s=read(x),all=Object.keys(DECADE),fresh=all.filter(k=>!s.seen.includes(k));
 return pick(s,fresh.length?fresh:all.filter(k=>k!==s.seen[s.seen.length-1]),"d"+s.seen.length);
}
// 갈림길까지 남은 세월에 아홉 사건을 고르게 나눈다(3~8년 간격)
const gap=s=>Math.max(3,Math.round((s.cross-FROM)/Object.keys(DECADE).length));
const decadeDue=x=>{const s=read(x);return s.seen.length<Object.keys(DECADE).length&&x.age>=(s.at??FROM-1)+gap(s);};
/* 길을 고르기 전에는 보통 한 해(build)를 그대로 살고, 사건 하나만 더한다. */
function yearScenes(x,build){
 const s=state(x);
 if(!s.route&&freed()){Object.assign(s,{route:"rest",start:x.age,len:3+s.seed%3,story:[],marks:{},prep:0});}
 if(s.route)return [storyScene(x)];
 build();
 const list=scenes.filter(Boolean);
 if(!on(x)||list.some(k=>/^(?:imu_trust_(?!warning)|hkn_imu_final)/.test(k.key||"")))return list; // 이무의 소환·심판과 왕좌의 마지막 싸움이 먼저다
 if(s.early||x.age>=s.cross)list.push(crossScene(x));
 else if(decadeDue(x))list.push(decadeScene(x,decadeId(x)));
 return list;
}
function legacyYear(x){
 const s=state(x);
 if(!s.route&&freed()){Object.assign(s,{route:"rest",start:x.age,len:3+s.seed%3,story:[],marks:{},prep:0});}
 if(s.route)return [storyScene(x)];
 const hand=root.HolyKnights?.finalScene?.(x);if(hand)return [hand];
 const purge=g("imuPurgeScene");if(purge)return [purge];
 return [g("nobleDuelScene"),s.early||x.age>=s.cross?crossScene(x):decadeScene(x,decadeId(x))];
}
function restore(key){
 const x=P();if(!on(x))return null;
 if(key==="etn_cross")return read(x).route?null:crossScene(x);
 const m=/^etn_decade_(\w+)$/.exec(key||"");if(m)return decadeScene(x,m[1]);
 const s=storyScene(x);return s?.key===key?s:null;
}
const ROUTE={rest:"권능을 내려놓는 길",rebel:"이무에게 맞서는 길",stay:"영원히 남는 길"};
function summary(x=P()){
 if(!on(x))return "";const s=read(x);
 return s.route?"영원의 끝: "+ROUTE[s.route]+(s.route==="rebel"?" · 결전 준비 "+Math.max(0,s.prep||0):""):"";
}
/* 한 해를 마칠 때의 안내 */
function nextText(x=P()){
 if(!on(x)||!read(x).cross)return "";const s=read(x);
 return s.route||s.early?"마지막 길이 이어집니다. '다음 장면'을 누르면 다음 해로 넘어갑니다.":"";
}
const api={nextText,on,state,gap,yearScenes,decadeScene,crossScene,storyScene,restore,summary,finalOdds,DECADE,R,THINK,CROSS,FROM};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.EternalLife=api;
if(typeof buildYearScenes==="function"){
 const old=buildYearScenes;
 buildYearScenes=function(){
  if(!tuned()||!on(P()))return old.apply(this,arguments);
  const a=arguments;
  scenes=(typeof yearTune!=="undefined"&&yearTune<18?legacyYear(P()):yearScenes(P(),()=>old.apply(this,a))).filter(Boolean);sceneIndex=0;
 };
}
// 마지막 길을 걷는 동안에는 모자란 사건을 일반 사건으로 채우지 않는다
if(typeof annualMinimum==="function"){const old=annualMinimum;annualMinimum=function(x=P()){return tuned()&&on(x)&&(read(x).route||read(x).cross&&typeof yearTune!=="undefined"&&yearTune<18)?0:old.apply(this,arguments);};}
})(globalThis);
