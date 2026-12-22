/* 귀족 가문·왕족 출신 성인 사건과 왕위 계승 루트.
 * - 귀족 가문(민간인): 17 사교계 데뷔·20 기울어진 가문 재정·23 영지의 청원·27 당주 자리·31 왕궁의 부름(당주일 때). 2년 간격.
 * - 해적·혁명군이 된 귀족: "가문의 의절장". 바다로 나간 왕족: "고국에서 온 사절"(돌아오면 계승 루트로 복귀).
 * - 왕족(민간인) 계승 루트: 16 계승 서열 → 19 세계회의 수행 → 22 왕궁의 역모 → 25 선왕의 병상(즉위하면 직업 '왕').
 *   단계 사이 최소 2년. 왕관을 넘기거나 포기하면 루트가 끝난다(royal.renounced).
 * - 즉위한 왕: 3년마다 왕국 일(세계회의 초대장·국경의 해적·후계자 지명).
 * 상태: p.flags.nobleRoyal = {last, royal:{stage, next, kingdom, seat, crowned, renounced, support}}.
 * 난수를 쓰지 않는다(연도 복원 때 같은 장면). 장면 키 접두사 nobr_ 로 복원한다. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const KINGDOM={"고아 왕국 중심가":"고아 왕국","알바나":"알라바스타 왕국","드럼섬":"드럼 왕국","드레스로자 왕도":"드레스로자",
 "꽃의 도읍":"와노쿠니","어인섬":"류구 왕국","엘바프":"엘바프","조우":"모코모 공국","그린 비트":"톤타타 왕국","엔젤 아일랜드":"스카이피아"};
const kingdomOf=pl=>KINGDOM[pl?.name]||pl?.country||pl?.name||"왕국";
const sal=()=>{try{return Math.max(400000,typeof annualSalary==="function"?annualSalary():0);}catch{return 400000;}};
const L=t=>{try{log(t);}catch{}};
const M=t=>{try{mem(t);}catch{}};
const stand=n=>{try{gainStanding(n);}catch{}};
const ro=w=>{const c=String(w).slice(-1).charCodeAt(0)-0xac00,b=c>=0&&c<11172?c%28:0;return b&&b!==8?"으로":"로";};
const seen=(x,k)=>x.seenScenes?.[k]!==undefined;
function st(x){x.flags||={};return x.flags.nobleRoyal||={last:-99};}
function free(x){
 return !!x&&!x.story&&!x.flags?.storyMode&&x.health>0&&!x.flags?.pendingDeath&&!x.flags?.impelDown&&
  !/노예|수감/.test(x.job||"")&&x.status!=="천룡인"&&x.status!=="천룡인 소유 노예"&&!window.CompanionDream?.member?.(x);
}
const civ=x=>x.status==="민간인"&&x.job!=="은퇴자";
const outlaw=x=>["해적","혁명군"].includes(x.status);
function royal(x){
 const s=st(x);
 if(!s.royal){const pl=x.birthPlace||x.place;s.royal={stage:0,next:16,kingdom:kingdomOf(pl),seat:pl?.name||null,support:0};}
 return s.royal;
}
const sc=(key,title,body,choices,o={})=>({key,title,body,choices,major:true,cooldown:99,tags:o.tags||["kingdom"],essential:!!o.essential,callbackValid:o.valid});

/* ── 귀족 가문 ── */
const NOBLE=[
 {key:"nobr_n_debut",age:17,title:"사교계 데뷔 무도회",
  body:x=>"열일곱의 봄, 당신은 가문의 이름을 걸고 처음으로 사교계 무도회에 나섭니다. 이름난 가문의 자제들이 당신의 춤 솜씨와 말솜씨를 저울질하고, 어머니는 오늘 밤 사귀어 둘 사람의 명단을 쥐여 주었습니다.",
  choices:x=>[
   {title:"명단의 사람들과 인사를 나눈다",desc:"인맥이 생기지만 피곤하다",run:()=>{x.relationship+=4;x.happiness-=2;x.flags.f_noble_network=true;L("사교계 무도회에서 명문가 사람들과 인맥을 쌓음");}},
   {title:"악단 옆에서 연주자들과 어울린다",desc:"즐겁지만 가문의 체면이 깎인다",run:()=>{x.happiness+=5;x.reputation-=3;M("무도회 밤의 악단 대기실");L("무도회 대신 악단 연주자들과 어울림");}},
   {title:"서재로 숨어 책을 읽는다",desc:"조용하지만 소문이 난다",run:()=>{x.knowledge+=3;x.relationship-=2;L("무도회를 빠져나와 저택 서재에서 책을 읽음");}}]},
 {key:"nobr_n_debt",age:20,title:"기울어진 가문 재정",
  body:x=>"늙은 집사가 장부를 들고 조용히 찾아왔습니다. 몇 해 동안 이어진 무역 실패로 가문의 재정이 크게 기울었다고 합니다. 겉으로는 아무도 모르지만, 이대로라면 몇 년 안에 저택을 내놓아야 합니다.",
  choices:x=>{const m=Math.round(sal()*.6);return [
   {title:"영지의 땅 일부를 판다",desc:"당장 숨통이 트이지만 이름이 깎인다",run:()=>{x.money+=m;x.reputation-=4;L("가문의 빚을 갚으려 영지의 땅 일부를 팖");}},
   {title:"직접 상단을 꾸려 본다",desc:"솜씨가 늘지만 밑천을 걸어야 한다",req:{money:Math.round(m/2)},run:()=>{if(x.money<Math.round(m/2))return;x.money-=Math.round(m/2);try{sk("장사",6);}catch{}x.flags.f_noble_trader=true;M("집사와 밤새 맞춘 장부");L("기울어진 가문을 살리려 직접 상단을 꾸림");}},
   {title:"영지의 세금을 올린다",desc:"돈은 들어오지만 원망이 쌓인다",run:()=>{x.money+=Math.round(m*.8);x.relationship-=5;x.flags.f_noble_taxed=true;L("가문의 빚을 메우려 영지의 세금을 올림");}}];}},
 {key:"nobr_n_petition",age:23,title:"영지의 청원",
  body:x=>(x.flags.f_noble_taxed?"세금을 올린 뒤로 영지 분위기가 험악합니다. ":"")+"흉작이 든 해, 영지의 농민 대표들이 저택 앞에 모여 올해 소작료를 덜어 달라고 청원합니다. 다른 귀족들은 한 번 봐주면 버릇이 된다며 고개를 젓습니다.",
  choices:x=>{const m=Math.round(sal()*.4);return [
   {title:"소작료를 절반으로 줄인다",desc:"신망을 얻지만 가문 수입이 준다",req:{money:m},run:()=>{if(x.money<m)return;x.money-=m;x.relationship+=5;stand(5);x.flags.f_noble_kind_lord=true;L("흉작에 영지의 소작료를 절반으로 줄여 줌");}},
   {title:"직접 마을을 돌며 사정을 듣는다",desc:"사정은 알게 되지만 몸이 고되다",run:()=>{x.knowledge+=2;x.relationship+=3;x.health-=4;M("흙먼지 날리던 영지 마을");L("영지 마을을 돌며 농민들의 사정을 들음");}},
   {title:"청원을 물리친다",desc:"수입은 지키지만 불씨가 남는다",run:()=>{x.money+=Math.round(m/2);x.relationship-=4;if(x.flags.f_noble_taxed){x.health-=8;L("청원을 물리쳤다가 성난 농민들에게 돌을 맞음");}else L("영지 농민들의 청원을 물리침");}}];}},
 {key:"nobr_n_heir",age:27,title:"당주의 자리",
  body:x=>"부모님이 기력이 쇠해 가문의 당주 자리를 물려주겠다고 합니다. 당주가 되면 영지와 재산을 다스리지만, 평생 가문의 이름에 묶이게 됩니다. 형제들은 저마다 그 자리를 탐내는 눈치입니다.",
  choices:x=>[
   {title:"당주 자리를 물려받는다",desc:"재산과 책임을 함께 진다",run:()=>{x.money+=Math.round(sal()*2);x.happiness-=4;stand(6);x.flags.nobleHead=true;achieve("가문의 당주가 됨");L("가문의 당주 자리를 물려받음");}},
   {title:"형제에게 자리를 양보한다",desc:"자유롭지만 몫이 줄어든다",run:()=>{x.happiness+=6;x.relationship+=3;x.money+=Math.round(sal()*.3);L("가문의 당주 자리를 형제에게 양보함");}}]},
 {key:"nobr_n_court",age:31,need:x=>!!x.flags.nobleHead,title:"왕궁의 부름",
  body:x=>"당주가 된 지 몇 해, 왕궁에서 사자가 찾아왔습니다. 왕이 당신을 대신으로 불러 나라 살림 한 자리를 맡기고 싶어 한다고 합니다. 왕궁 일은 명예롭지만 궁정 귀족들의 시기와 음모도 따라옵니다.",
  choices:x=>[
   {title:"대신 자리를 받아들인다",desc:"이름이 나지만 몸과 마음이 지친다",run:()=>{x.reputation+=6;x.knowledge+=3;x.health-=5;x.flags.f_noble_minister=true;achieve("왕궁의 대신이 됨");L("왕의 부름을 받아 왕궁의 대신이 됨");}},
   {title:"영지에 남겠다고 사양한다",desc:"영지는 지키지만 왕의 눈 밖에 난다",run:()=>{x.relationship+=3;x.reputation-=2;L("왕궁의 부름을 사양하고 영지에 남음");}}]},
];
const NOBLE_OUT={key:"nobr_n_disown",title:"가문의 의절장",
 body:x=>"가문의 문장이 찍힌 편지가 당신을 찾아왔습니다. "+(x.status==="해적"?"해적이 된":"혁명군에 들어간")+" 자식을 더는 가문의 사람으로 둘 수 없다는 의절장입니다. 편지 끝에는 어머니의 떨리는 글씨로 한 줄이 덧붙어 있습니다.",
 choices:x=>[
  {title:"가문의 이름을 버린다",desc:"홀가분하지만 돌아갈 곳이 사라진다",run:()=>{x.happiness-=4;x.combat+=2;x.flags.f_noble_disowned=true;M("불 속에 던진 가문의 문장");L("가문의 의절장을 받고 가문의 이름을 버림");}},
  {title:"어머니에게 몰래 답장을 보낸다",desc:"끈은 남지만 들킬 수 있다",run:()=>{x.relationship+=4;x.money+=Math.round(sal()*.2);x.flags.f_noble_secret_letter=true;L("의절장을 받고도 어머니와 몰래 편지를 주고받음");}}]};

/* ── 왕족 계승 루트 ── */
function royalStage(x,r){
 const K=r.kingdom;
 if(r.stage===0)return sc("nobr_r_1","왕위 계승 서열",
  "열여섯 생일 밤, 왕이 당신을 집무실로 불렀습니다. "+K+"의 다음 왕관을 누구에게 물려줄지 슬슬 정해야 한다고 합니다. 계승 서열을 두고 사촌과 형제들이 벌써 대신들을 줄 세우고 있습니다.",
  [{title:"계승자로 나서겠다고 답한다",desc:"길이 열리지만 견제가 시작된다",run:()=>{if(r.stage!==0)return;r.stage=1;r.next=x.age+3;x.knowledge+=3;x.happiness-=2;L(K+"의 왕위 계승자로 나서겠다고 답함");}},
   {title:"왕관 대신 넓은 세상을 원한다",desc:"자유롭지만 왕위를 놓는다",run:()=>{if(r.stage!==0)return;r.renounced=true;x.happiness+=6;x.relationship-=3;M("집무실 창밖의 수평선");L(K+"의 왕위 계승을 사양함");}}],{essential:true});
 if(r.stage===1)return sc("nobr_r_2","세계회의 수행",
  "왕을 수행해 성지 마리조아의 세계회의에 따라갑니다. 천룡인들의 행렬 앞에서 각국 왕들이 고개를 숙이고, 회의장에서는 가맹국의 천상금 문제가 오갑니다. 왕은 오늘만큼은 입을 다물고 지켜보라고 일렀습니다.",
  [{title:"끝까지 지켜보며 배운다",desc:"안전하게 견문을 넓힌다",run:()=>{if(r.stage!==1)return;r.stage=2;r.next=x.age+3;x.knowledge+=5;M("성지의 붉은 흙길");L("세계회의를 수행하며 각국의 정치를 배움");}},
   {title:"천상금을 줄여 달라고 발언한다",desc:"백성이 반기지만 정부의 눈총을 산다",run:()=>{if(r.stage!==1)return;r.stage=2;r.next=x.age+3;r.support+=2;x.reputation+=6;x.happiness-=3;x.flags.f_royal_spoke=true;L("세계회의에서 천상금을 줄여 달라고 발언함");}}],{essential:true});
 if(r.stage===2)return sc("nobr_r_3","왕궁의 역모",
  "한밤중, 근위병 하나가 숨을 헐떡이며 달려왔습니다. 계승 서열에서 밀려난 친척이 대신 몇과 손잡고 왕궁을 장악하려 한다고 합니다. 반란군은 이미 성문 근처까지 와 있습니다.",
  [{title:"근위대를 이끌고 맞선다",desc:"목숨을 걸지만 힘을 보여 준다",run:()=>{if(r.stage!==2)return;r.stage=3;r.next=x.age+3;r.support+=1;x.combat+=5;x.health-=14;x.reputation+=4;M("성문 앞의 횃불");L("근위대를 이끌고 왕궁의 역모를 진압함");}},
   {title:"친척을 찾아가 담판을 짓는다",desc:"피는 막지만 빚을 진다",run:()=>{if(r.stage!==2)return;r.stage=3;r.next=x.age+3;r.support+=1;x.relationship+=5;x.money-=Math.min(x.money,Math.round(sal()*.5));L("역모를 꾸민 친척과 담판을 지어 피를 막음");}},
   {title:"왕을 모시고 몸을 피한다",desc:"살아남지만 백성이 실망한다",run:()=>{if(r.stage!==2)return;r.stage=3;r.next=x.age+3;r.support-=1;x.happiness-=5;L("역모를 피해 왕을 모시고 왕궁을 빠져나감");}}],{essential:true});
 if(r.stage===3)return sc("nobr_r_4","선왕의 병상",
  "늙은 왕이 병상에서 당신의 손을 잡습니다. 이제 "+K+"의 왕관을 당신에게 넘기겠다고 합니다. "+(r.support>=2?"광장에는 당신의 즉위를 바라는 백성들이 모여 있습니다.":"대신들 사이에서는 당신이 아직 이르다는 말도 나옵니다.")+" 왕관을 쓰면 평생 이 나라를 떠날 수 없습니다.",
  [{title:"왕관을 쓴다",desc:"직업이 왕이 되고 나라를 다스린다",run:()=>crown(x,r)},
   {title:"왕관을 형제에게 넘긴다",desc:"자유롭지만 왕위는 끝이다",run:()=>{if(r.stage!==3)return;r.stage=4;r.renounced=true;x.happiness+=4;x.money+=Math.round(sal());L(K+"의 왕관을 형제에게 넘김");}}],{essential:true,valid:()=>r.stage===3&&civ(x)&&!x.worldMap?.voyage});
 return null;
}
function crown(x,r){
 if(r.stage!==3||!civ(x)||x.worldMap?.voyage)return;
 const seat=typeof places!=="undefined"?places.find(q=>q.name===r.seat):null;
 if(seat&&x.place?.name!==seat.name){x.place=seat;x.sea=seat.sea;}
 r.crowning=true;
 let ok=false;try{ok=setCareer("왕","민간인",NATION_FOUNDING_TOKEN)!==false;}catch{}
 delete r.crowning;
 if(!ok)return;
 r.stage=4;r.crowned=true;r.crownAge=x.age;
 x.reputation+=8;x.happiness+=6;
 achieve(r.kingdom+"의 왕이 됨");
 try{addNews(r.kingdom+"에 새 왕 즉위 — "+x.name);}catch{}
 M("즉위식 날의 종소리");
 L(r.kingdom+"의 왕관을 쓰고 왕이 됨");
}
const ROYAL_OUT=(x,r)=>sc("nobr_r_envoy","고국에서 온 사절",
 r.kingdom+"의 왕실 사절이 먼 길을 돌아 당신을 찾아왔습니다. 왕이 늙어 가니 이제 그만 "+(x.status==="해군"?"군복을 벗고":"바다를 접고")+" 돌아와 계승 준비를 하라는 전갈입니다. 사절은 대답을 듣기 전에는 돌아갈 수 없다고 합니다.",
 [{title:"고국으로 돌아간다",desc:"계승의 길로 돌아오지만 지금 길을 접는다",run:()=>{if(r.renounced||r.stage>=4||!["해적","혁명군","해군"].includes(x.status))return;try{setCareer("무직","민간인");}catch{}if(x.status!=="민간인")return;const seat=typeof places!=="undefined"?places.find(q=>q.name===r.seat):null;if(seat&&!x.worldMap?.voyage){x.place=seat;x.sea=seat.sea;}r.next=Math.max(r.next,x.age+1);x.happiness-=3;L("왕실 사절을 따라 "+r.kingdom+ro(r.kingdom)+" 돌아감");}},
  {title:"이 길을 계속 가겠다고 답한다",desc:"지금을 지키지만 왕위를 놓는다",run:()=>{r.renounced=true;x.relationship-=3;x.combat+=2;M("돌아가는 사절의 뒷모습");L("왕실 사절을 돌려보내고 왕위 계승을 포기함");}}],{essential:true});

/* ── 즉위한 왕 ── */
const KING=[
 {key:"nobr_k_council",gap:3,title:"세계회의 초대장",
  body:(x,r)=>"이번에는 당신이 "+r.kingdom+"의 왕으로서 세계회의에 초대받았습니다. 다른 나라 왕들은 해적 문제와 천상금을 두고 서로의 눈치를 봅니다. 당신의 한마디가 동맹을 만들 수도, 적을 만들 수도 있습니다.",
  choices:(x,r)=>[
   {title:"이웃 나라들과 동맹을 맺는다",desc:"나라가 든든해지지만 빚을 진다",run:()=>{x.relationship+=5;x.money-=Math.min(x.money,Math.round(sal()*.3));L("세계회의에서 이웃 나라들과 동맹을 맺음");}},
   {title:"정부에 맞서 목소리를 낸다",desc:"이름이 나지만 표적이 된다",run:()=>{x.reputation+=6;x.happiness-=3;x.flags.f_king_defiant=true;L("세계회의에서 세계정부에 맞서 발언함");}}]},
 {key:"nobr_k_pirates",gap:3,title:"국경의 해적",
  body:(x,r)=>"해적단 하나가 "+r.kingdom+"의 항구 마을을 노리고 있다는 보고가 올라왔습니다. 해군 지부는 멀고, 왕국 병사들은 실전 경험이 적습니다. 대신들은 해적에게 돈을 주고 돌려보내자고 합니다.",
  choices:(x,r)=>[
   {title:"직접 병사들을 이끌고 나간다",desc:"백성을 지키지만 다칠 수 있다",run:()=>{x.combat+=4;x.health-=10;x.reputation+=5;L("직접 병사들을 이끌고 해적을 몰아냄");}},
   {title:"해적에게 돈을 주고 돌려보낸다",desc:"피는 막지만 얕보인다",run:()=>{x.money-=Math.min(x.money,Math.round(sal()*.5));x.reputation-=4;L("해적에게 돈을 주어 왕국에서 돌려보냄");}}]},
 {key:"nobr_k_heir",gap:3,min:45,title:"후계자 지명",
  body:(x,r)=>"왕관을 쓴 지 여러 해가 흘렀습니다. 대신들이 이제 후계자를 정해 두라고 조릅니다. "+((x.children||[]).length?"당신의 아이들 가운데 누구를 세울지, 아니면 나라를 가장 잘 이끌 사람을 따로 고를지 정해야 합니다.":"당신에게는 아이가 없어, 왕족 친척 가운데서 고르거나 나라를 가장 잘 이끌 사람을 세워야 합니다."),
  choices:(x,r)=>[
   {title:"핏줄로 후계를 잇는다",desc:"왕가는 안정되지만 반발이 남는다",run:()=>{x.relationship+=3;x.happiness+=3;x.flags.f_king_heir="blood";L("핏줄로 "+r.kingdom+"의 후계를 정함");}},
   {title:"가장 뛰어난 사람을 고른다",desc:"나라는 반기지만 왕가가 술렁인다",run:()=>{x.reputation+=6;x.relationship-=3;x.flags.f_king_heir="merit";L("핏줄 대신 뛰어난 인재를 후계자로 지명함");}}]},
];

function offer(){
 const x=P();if(!free(x)||x.age<16)return null;
 const s=st(x),fam=x.family;
 if(fam==="귀족 가문"){
  if(outlaw(x)&&x.age>=18&&!seen(x,NOBLE_OUT.key)&&!x.flags.f_noble_disowned)return mk(x,NOBLE_OUT);
  if(!civ(x)||x.age-s.last<2)return null;
  const e=NOBLE.find(e=>x.age>=e.age&&!seen(x,e.key)&&(!e.need||e.need(x)));
  if(!e)return null;s.last=x.age;return mk(x,e);
 }
 if(fam==="왕족"){
  const r=royal(x);
  if(r.crowned){
   if(x.job!=="왕"||x.age-s.last<3)return null;
   const e=KING.find(e=>x.age>=(e.min||0)&&x.age>=r.crownAge+2&&!seen(x,e.key));
   if(!e)return null;s.last=x.age;return mk(x,e,r);
  }
  if(r.renounced||r.stage>=4)return null;
  if(["해적","혁명군","해군"].includes(x.status)){
   if(r.stage>=0&&x.age>=18&&x.age<=40&&!seen(x,"nobr_r_envoy"))return ROYAL_OUT(x,r);
   return null;
  }
  if(!civ(x)||x.age<r.next)return null;
  return royalStage(x,r);
 }
 return null;
}
function mk(x,e,r){return sc(e.key,e.title,e.body(x,r),e.choices(x,r));}
function restore(key){
 const x=P();if(!x||!/^nobr_/.test(String(key)))return null;
 const all=[...NOBLE,NOBLE_OUT,...KING].find(e=>e.key===key);
 if(all)return x.family==="왕족"?mk(x,all,royal(x)):mk(x,all);
 if(x.family!=="왕족")return null;
 const r=royal(x);
 if(key==="nobr_r_envoy")return r.renounced?null:ROYAL_OUT(x,r);
 const s=royalStage(x,r);return s&&s.key===key?s:null;
}
function summary(x){
 x=x||P();if(!x||x.family!=="왕족"||!x.flags?.nobleRoyal?.royal)return "";
 const r=x.flags.nobleRoyal.royal;
 if(r.crowned)return r.kingdom+"의 왕";
 if(r.renounced)return r.kingdom+" 왕위 계승 포기";
 return r.kingdom+" 왕위 계승 "+r.stage+"/4";
}
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const res=old.apply(this,arguments);try{const s=offer();if(s&&typeof scenes!=="undefined"&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){}return res;};
}
const api={offer,restore,summary,crown,KINGDOM,NOBLE,KING};
root.NobleRoyal=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
