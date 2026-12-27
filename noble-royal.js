/* 귀족 가문·왕족 출신 성인 사건과 왕위·작위 계승 루트.
 * - 귀족 가문(민간인): 17 사교계 데뷔·20 기울어진 가문 재정·23 영지의 청원·31 왕궁의 부름(당주일 때). 2년 간격.
 * - 귀족 작위 계승 루트: 18 후계자 지명 → 21 영지를 맡은 한 해 → 24 두 장의 유언장 → 27 작위 수여식(직업 '영주', 직급 남작~공작).
 *   영지 평판(support + 앞 사건의 플래그)으로 받는 작위가 정해지고, 영주가 된 뒤 공로 3마다 승작 칙서가 온다(4년 간격).
 *   해군·몰래 편지를 주고받은 해적·혁명군에게는 "집사가 들고 온 반지"(돌아오면 루트로 복귀).
 * - 해적·혁명군이 된 귀족: "가문의 의절장". 바다로 나간 왕족: "고국에서 온 사절"(돌아오면 계승 루트로 복귀).
 * - 왕족(민간인) 계승 루트: 16 계승 서열 → 19 세계회의 수행 → 22 왕궁의 역모 → 25 선왕의 병상(즉위하면 직업 '왕').
 *   단계 사이 최소 2년. 왕관을 넘기거나 포기하면 루트가 끝난다(royal.renounced).
 * - 즉위한 왕: 3년마다 왕국 일(세계회의 초대장·국경의 해적·후계자 지명).
 * 상태: p.flags.nobleRoyal = {last, royal:{stage, next, kingdom, seat, crowned, renounced, support},
 *   title:{stage, next, seat, base, support, merit, head, invested, investAge, rose, renounced, content}}.
 * 난수를 쓰지 않는다(연도 복원 때 같은 장면). 장면 키 접두사 nobr_ 로 복원한다. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const KINGDOM={"고아 왕국 중심가":"고아 왕국","알바나":"알라바스타 왕국","드럼섬":"드럼 왕국","드레스로자 왕도":"드레스로자",
 "꽃의 도읍":"와노쿠니","어인섬":"류구 왕국","엘바프":"엘바프","조우":"모코모 공국","그린 비트":"톤타타 왕국","엔젤 아일랜드":"스카이피아"};
/* 원작 인물로 사는 왕족·귀족의 사정(canon-life.js). 이름이 없으면 보통 왕족·귀족과 같다.
 * fallen 나라를 빼앗긴 왕가(왕좌를 되찾는 4단계) · away 어릴 때 집을 떠남(사절을 따라 돌아와야 계승 시작) · own 왕좌를 이정표가 다룸 */
const CANON={
 sanji:{kingdom:"제르마 왕국",away:()=>true},
 sabo:{away:x=>x.flags.canonLife.ms?.[0]==="canon"},
 loki:{own:true},wapol:{ownFrom:2},
 rebecca:{fallen:true},momonosuke:{fallen:true,shogun:true},hiyori:{fallen:true,shogun:true},
 vivi:{council:1,hide:6},
};
/* 원작 왕가로 태어난 왕족(royal-houses.js). lost 이 소식 뒤로 나라를 빼앗김 · back 이 소식 뒤로 나라를 되찾음 */
const HOUSE={nefertari:{cobra:true},riku:{fallen:true,lost:"dressrosa_rule",back:"dressrosa"},kozuki:{fallen:true,shogun:true,back:"wano"}};
const canon=x=>(x?.flags?.canonLife?CANON[x.flags.canonLife.id]:HOUSE[x?.flags?.royalHouse])||{};
const news=id=>{try{return !!id&&canonNewsApplied(id);}catch{return false;}};
const back=x=>news(canon(x).back); // 왕가가 이미 나라를 되찾았다
const waiting=(x,r)=>!!canon(x).back&&r.stage===2&&!back(x)&&x.age<45;
const kingGone=x=>(x?.flags?.canonLife?.id==="vivi"||!!canon(x).cobra)&&news("reverie");
const crownWord=r=>r.shogun?"쇼군":"왕";
const kingdomOf=pl=>KINGDOM[pl?.name]||pl?.country||pl?.name||"왕국";
const sal=()=>{try{return Math.max(400000,typeof annualSalary==="function"?annualSalary():0);}catch{return 400000;}};
const L=t=>{try{log(t);}catch{}};
const M=t=>{try{mem(t);}catch{}};
const stand=n=>{try{gainStanding(n);}catch{}};
const ro=w=>{const c=String(w).slice(-1).charCodeAt(0)-0xac00,b=c>=0&&c<11172?c%28:0;return b&&b!==8?"으로":"로";};
const eul=w=>{const c=String(w).slice(-1).charCodeAt(0)-0xac00;return c>=0&&c<11172&&c%28?"을":"를";};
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
 if(!s.royal){const pl=x.birthPlace||x.place;s.royal={stage:0,next:16,kingdom:canon(x).kingdom||kingdomOf(pl),seat:pl?.name||null,support:0};if(canon(x).shogun)s.royal.shogun=true;}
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
 {key:"nobr_n_court",age:31,need:x=>!!x.flags.nobleHead&&x.age>=(st(x).title?.investAge??-99)+2,title:"왕궁의 부름",
  body:x=>"당주가 된 지 몇 해, 왕궁에서 사자가 찾아왔습니다. 왕이 당신을 대신으로 불러 나라 살림 한 자리를 맡기고 싶어 한다고 합니다. 왕궁 일은 명예롭지만 궁정 귀족들의 시기와 음모도 따라옵니다.",
  choices:x=>[
   {title:"대신 자리를 받아들인다",desc:"이름이 나지만 몸과 마음이 지친다",run:()=>{x.reputation+=6;x.knowledge+=3;x.health-=5;x.flags.f_noble_minister=true;achieve("왕궁의 대신이 됨");L("왕의 부름을 받아 왕궁의 대신이 됨");}},
   {title:"영지에 남겠다고 사양한다",desc:"영지는 지키지만 왕의 눈 밖에 난다",run:()=>{x.relationship+=3;x.reputation-=2;L("왕궁의 부름을 사양하고 영지에 남음");}}]},
];
/* 작위 계승 루트가 생기기 전의 장면. 새로 나오지 않고 그 장면에서 멈춘 저장만 복원한다. */
const OLD_HEIR={key:"nobr_n_heir",age:27,title:"당주의 자리",
  body:x=>"부모님이 기력이 쇠해 가문의 당주 자리를 물려주겠다고 합니다. 당주가 되면 영지와 재산을 다스리지만, 평생 가문의 이름에 묶이게 됩니다. 형제들은 저마다 그 자리를 탐내는 눈치입니다.",
  choices:x=>[
   {title:"당주 자리를 물려받는다",desc:"재산과 책임을 함께 진다",run:()=>{x.money+=Math.round(sal()*2);x.happiness-=4;stand(6);x.flags.nobleHead=true;achieve("가문의 당주가 됨");L("가문의 당주 자리를 물려받음");}},
   {title:"형제에게 자리를 양보한다",desc:"자유롭지만 몫이 줄어든다",run:()=>{x.happiness+=6;x.relationship+=3;x.money+=Math.round(sal()*.3);L("가문의 당주 자리를 형제에게 양보함");}}]};
const NOBLE_OUT={key:"nobr_n_disown",title:"가문의 의절장",
 body:x=>"가문의 문장이 찍힌 편지가 당신을 찾아왔습니다. "+(x.status==="해적"?"해적이 된":"혁명군에 들어간")+" 자식을 더는 가문의 사람으로 둘 수 없다는 의절장입니다. 편지 끝에는 어머니의 떨리는 글씨로 한 줄이 덧붙어 있습니다.",
 choices:x=>[
  {title:"가문의 이름을 버린다",desc:"홀가분하지만 돌아갈 곳이 사라진다",run:()=>{x.happiness-=4;x.combat+=2;x.flags.f_noble_disowned=true;M("불 속에 던진 가문의 문장");L("가문의 의절장을 받고 가문의 이름을 버림");}},
  {title:"어머니에게 몰래 답장을 보낸다",desc:"끈은 남지만 들킬 수 있다",run:()=>{x.relationship+=4;x.money+=Math.round(sal()*.2);x.flags.f_noble_secret_letter=true;L("의절장을 받고도 어머니와 몰래 편지를 주고받음");}}]};

/* ── 귀족 작위 계승 루트 ── */
const RANKS=["남작","자작","백작","후작","공작"],LOST=["오하라","플레반스"],MERIT=3;
const hash=t=>{let h=7;for(const c of String(t))h=(h*31+c.charCodeAt(0))>>>0;return h;};
function title(x){
 const s=st(x);
 if(!s.title){
  const b=x.birthPlace&&!LOST.includes(x.birthPlace.name)?x.birthPlace:x.place;
  const head=!!x.flags.nobleHead; // 이 루트가 생기기 전에 당주가 된 저장은 수여식만 남는다
  s.title={stage:head?3:0,next:head?x.age+1:18,seat:b?.name||null,base:hash(x.name+"|"+(b?.name||""))%3,support:0,merit:0};
  if(head)s.title.head=true;
  else if(seen(x,"nobr_n_heir"))s.title.renounced=true;
 }
 return s.title;
}
const lord=(x,t)=>!!t.invested&&x.job==="영주"&&x.status==="민간인";
const land=t=>t.seat||"고향";
function favor(x,t){const f=x.flags;return t.support+(f.f_noble_kind_lord?1:0)+(f.f_noble_network?1:0)+(f.f_noble_trader?1:0)-(f.f_noble_taxed?1:0);}
function grantLevel(x,t){const v=favor(x,t);return Math.max(0,Math.min(RANKS.length-2,t.base+(v>=4?1:0)-(v<=0?1:0)));}
function titleStage(x,t){
 const D=land(t),R=RANKS[t.base],step=n=>{if(t.stage!==n)return false;t.stage=n+1;t.next=x.age+3;return true;};
 if(t.stage===0)return sc("nobr_t_1","가문의 후계자 지명",
  "늙은 당주가 친척들을 모두 불러 모았습니다. "+D+"의 영지와 "+R+" 작위를 누구에게 물려줄지 정하겠다고 합니다. 사촌은 이미 제 자리인 듯 앉아 있고, 숙부는 말없이 당신의 얼굴을 살핍니다.",
  [{title:"후계자로 나서겠다고 말한다",desc:"길이 열리지만 친척과 멀어진다",run:()=>{if(!step(0))return;x.knowledge+=3;x.relationship-=3;L("가문의 "+R+" 작위를 이을 후계자로 나섬");}},
   {title:"작위 없이 살겠다고 말한다",desc:"홀가분하지만 작위를 놓는다",run:()=>{if(t.stage!==0)return;t.renounced=true;x.happiness+=5;x.reputation-=2;M("문장 없는 새 외투");L("가문의 "+R+" 작위 계승을 사양함");}}],{essential:true});
 if(t.stage===1)return sc("nobr_t_2","영지를 맡은 한 해",
  "당주가 영지의 인장을 당신에게 맡겼습니다. 한 해 동안 "+D+"의 살림을 꾸려 보라는 시험입니다. 창고는 반쯤 비었고 둑은 금이 갔는데, 숙부가 보낸 서기가 당신의 모든 지출을 받아 적고 있습니다.",
  [{title:"둑부터 고친다",desc:"주민이 반기지만 사비가 든다",req:{money:Math.round(sal()*.4)},run:()=>{const m=Math.round(sal()*.4);if(x.money<m||!step(1))return;x.money-=m;t.support+=2;x.relationship+=3;M("새 둑에 찍힌 내 손자국");L("사비를 들여 영지의 금 간 둑을 고침");}},
   {title:"장부를 파고들어 새는 돈을 막는다",desc:"살림은 펴지만 원한을 산다",run:()=>{if(!step(1))return;t.support+=1;x.knowledge+=5;x.relationship-=4;x.flags.f_noble_uncle_grudge=true;L("영지 장부에서 숙부가 빼돌린 돈을 찾아냄");}},
   {title:"창고의 곡식을 내다 판다",desc:"주머니는 차지만 민심을 잃는다",run:()=>{if(!step(1))return;t.support-=1;x.money+=Math.round(sal()*.6);x.reputation-=4;L("영지 창고의 곡식을 팔아 돈을 마련함");}}],{essential:true});
 if(t.stage===2)return sc("nobr_t_3","두 장의 유언장",
  "당주가 쓰러지자 숙부가 처음 보는 유언장을 내밀었습니다. "+R+" 작위를 자신에게 넘긴다는 내용입니다. "+(x.flags.f_noble_uncle_grudge?"장부 일로 앙심을 품은 숙부는 물러설 기색이 없습니다. ":"")+"인장은 진짜처럼 보이지만, 늙은 집사가 당신에게 조용히 고개를 젓습니다.",
  [{title:"숙부에게 결투를 청한다",desc:"단번에 끝나지만 크게 다친다",run:()=>{if(!step(2))return;t.support+=1;x.combat+=5;x.health-=14;x.reputation+=4;M("새벽 안뜰의 칼 두 자루");L("작위를 걸고 숙부와 결투해 이김");}},
   {title:"필체를 대조해 왕궁에 고발한다",desc:"떳떳하지만 집안 망신이 퍼진다",run:()=>{if(!step(2))return;t.support+=2;x.knowledge+=4;x.reputation-=5;x.flags.f_noble_uncle_jailed=true;L("위조된 유언장을 왕궁에 고발함");}},
   {title:"땅을 떼어 주고 입을 막는다",desc:"조용하지만 영지가 줄어든다",run:()=>{if(!step(2))return;t.support-=1;x.money-=Math.min(x.money,Math.round(sal()*.5));x.relationship+=4;L("숙부에게 땅을 떼어 주고 유언장을 거두게 함");}}],{essential:true});
 if(t.stage===3){
  const v=favor(x,t),G=RANKS[grantLevel(x,t)];
  return sc("nobr_t_4","작위 수여식",
   (t.head?"당주가 된 당신에게 왕궁의 칙사가 찾아왔습니다. 미뤄 둔 작위를 이제 정식으로 내리겠다고 합니다. ":"늙은 당주가 당신의 손에 가문의 반지를 쥐여 주고, 왕궁의 칙사가 수여장을 펼칩니다. ")+
   (v>=4?D+"의 주민들이 뜰을 메우고 당신의 이름을 외칩니다. ":v<=0?"칙사는 영지의 평판이 나쁘다며 못마땅한 얼굴입니다. ":"친척들은 숨을 죽이고 칙사의 입만 바라봅니다. ")+
   "수여장에 적힌 작위는 "+G+"입니다. 받아들이면 평생 이 땅을 돌봐야 합니다.",
   [{title:"무릎을 꿇고 작위를 받는다",desc:"직업이 영주가 되고 땅에 묶인다",run:()=>invest(x,t)},
    {title:"반지를 사촌에게 건넨다",desc:"자유롭지만 작위는 끝이다",run:()=>{if(t.stage!==3)return;t.stage=4;t.renounced=true;delete x.flags.nobleHead;x.happiness+=5;x.relationship+=3;x.money+=Math.round(sal()*.3);M("사촌의 손에 끼워 준 반지");L("가문의 작위를 사촌에게 넘김");}}],{essential:true,valid:()=>t.stage===3&&civ(x)&&!x.worldMap?.voyage});
 }
 return null;
}
function invest(x,t){
 if(t.stage!==3||t.renounced||!civ(x)||x.worldMap?.voyage)return;
 const lv=grantLevel(x,t),pay=t.head?0:Math.round(sal());
 t.investing=true;
 let ok=false;try{ok=setCareer("영주","민간인",undefined,{fresh:true})!==false;}catch{}
 delete t.investing;
 if(!ok)return;
 goHome(x,t);
 minimumCareerRank(lv);
 t.stage=4;t.invested=true;t.investAge=x.age;t.rose=x.age;x.flags.nobleHead=true;
 x.money+=pay;x.reputation+=6;x.happiness-=4;stand(6);
 achieve("가문의 작위를 계승함");
 try{addNews(land(t)+"의 새 "+RANKS[lv]+" — "+x.name);}catch{}
 M("가문의 반지가 끼워지던 날");
 L("작위 수여식에서 "+RANKS[lv]+" 작위를 계승하고 영주가 됨");
}
function goHome(x,t){
 if(x.worldMap?.voyage||x.place?.name===t.seat)return;
 let list=[];try{list=travelPlaces();}catch{}
 const seat=list.find(q=>q.name===t.seat);
 if(seat){x.place=seat;x.sea=seat.sea;}
}
const TITLE_ENVOY=(x,t)=>sc("nobr_t_envoy","집사가 들고 온 반지",
 "가문의 늙은 집사가 수소문 끝에 당신을 찾아왔습니다. 품에서 꺼낸 것은 당주의 반지입니다. "+(x.status==="해군"?"군복을 벗고 ":"의절장은 없던 일로 할 테니 ")+"집으로 돌아와 작위를 이을 준비를 해 달라고 합니다. 집사의 구두는 다 해져 있습니다.",
 [{title:"집사와 함께 돌아간다",desc:"계승의 길이 열리지만 지금 길을 접는다",run:()=>{if(t.renounced||t.stage>=4||!["해적","혁명군","해군"].includes(x.status))return;try{setCareer("무직","민간인");}catch{}if(x.status!=="민간인")return;goHome(x,t);t.home=true;t.next=Math.max(t.next,x.age+1);x.happiness-=3;L("집사를 따라 "+land(t)+"의 저택으로 돌아감");}},
  {title:"반지를 돌려보낸다",desc:"지금을 지키지만 작위를 놓는다",run:()=>{t.renounced=true;x.relationship-=3;x.combat+=2;M("집사의 해진 구두");L("집사를 돌려보내고 작위 계승을 포기함");}}],{essential:true});
const merit=(t,n)=>{t.merit=(t.merit||0)+n;};
/* 작위를 받은 뒤: 영지의 큰일(3년 간격)과 승작 */
const LORD=[
 {key:"nobr_l_levy",title:"왕궁의 소집령",
  body:(x,t)=>"해적단이 해안을 휩쓸자 왕궁이 영주들에게 병사를 내라고 명합니다. "+land(t)+"에서 창을 쥘 만한 이들은 대부분 수확을 앞둔 농부입니다. 칙사는 사흘 안에 답을 달라며 대문 앞에 천막을 쳤습니다.",
  choices:(x,t)=>[
   {title:"직접 앞장서 싸우러 간다",desc:"큰 공을 세우지만 크게 다친다",run:()=>{merit(t,2);x.combat+=4;x.health-=12;M("해안에 꽂은 가문의 깃발");L("영지의 병사들을 이끌고 해안의 해적을 막음");}},
   {title:"병사 대신 군자금을 낸다",desc:"농부는 지키지만 돈이 든다",req:{money:Math.round(sal()*.5)},run:()=>{const m=Math.round(sal()*.5);if(x.money<m)return;x.money-=m;merit(t,1);x.relationship+=4;L("소집령에 병사 대신 군자금을 냄");}},
   {title:"수확이 끝날 때까지 버틴다",desc:"주민은 반기지만 왕궁이 노한다",run:()=>{x.relationship+=5;x.reputation-=5;x.flags.f_lord_defied_levy=true;L("수확을 이유로 왕궁의 소집령을 미룸");}}]},
 {key:"nobr_l_border",title:"옮겨진 경계석",
  body:(x,t)=>"밤사이 이웃 영주가 경계석을 숲 안쪽까지 옮겨 놓았습니다. 그 숲은 "+land(t)+" 주민들이 겨울 땔감을 줍는 곳입니다. 이웃 영주는 옛 지도를 흔들며 원래 자기 땅이었다고 우깁니다.",
  choices:(x,t)=>[
   {title:"밤에 경계석을 되돌려 놓는다",desc:"통쾌하지만 다툼이 길어진다",run:()=>{x.happiness+=5;x.health-=5;x.flags.f_lord_border_feud=true;M("한밤에 굴린 경계석");L("이웃 영주가 옮긴 경계석을 밤에 되돌려 놓음");}},
   {title:"옛 문서를 뒤져 재판을 연다",desc:"공이 되지만 오래 시달린다",run:()=>{merit(t,1);x.knowledge+=4;x.happiness-=4;L("옛 문서를 찾아 숲의 소유권 재판에서 이김");}},
   {title:"숲을 함께 쓰자고 제안한다",desc:"사이는 좋아지지만 얕보인다",run:()=>{x.relationship+=5;x.reputation-=3;L("이웃 영주와 숲을 함께 쓰기로 약속함");}}]},
 {key:"nobr_l_school",title:"저택의 빈 별채",
  body:(x,t)=>"저택 별채가 몇 해째 비어 있습니다. 마을 교사는 아이들 학교로 내어 달라 하고, 상인은 비싼 값에 빌려 창고로 쓰겠다고 합니다. 별채 벽에는 어린 당신이 키를 재던 금이 아직 남아 있습니다.",
  choices:(x,t)=>[
   {title:"아이들의 학교로 내준다",desc:"공이 되지만 고칠 돈이 든다",req:{money:Math.round(sal()*.4)},run:()=>{const m=Math.round(sal()*.4);if(x.money<m)return;x.money-=m;merit(t,1);x.relationship+=4;x.flags.f_lord_school=true;M("키를 재던 금 옆의 칠판");L("저택 별채를 고쳐 영지의 학교로 내줌");}},
   {title:"상인에게 창고로 빌려준다",desc:"돈이 들어오지만 원망을 듣는다",run:()=>{x.money+=Math.round(sal()*.5);x.relationship-=4;L("저택 별채를 상인의 창고로 빌려줌");}},
   {title:"추억의 방으로 남겨 둔다",desc:"마음은 놓이지만 인색해 보인다",run:()=>{x.happiness+=5;x.reputation-=3;M("별채 벽에 남은 키 재기 금");L("저택 별채를 어릴 때 모습 그대로 남겨 둠");}}]},
 {key:"nobr_l_heir",min:45,title:"반지를 이을 사람",
  body:(x,t)=>"가문의 반지가 손가락에서 자꾸 헐거워집니다. 친척들은 이제 다음 "+(x.rankTitle||"남작")+"을 정해 두라고 성화입니다. "+((x.children||[]).length?"당신의 아이는 영지 일보다 바깥세상에 더 눈을 빛냅니다.":"당신에게는 아이가 없어 먼 조카의 이름이 오르내립니다.")+" 영지를 가장 잘 아는 사람은 집사의 딸입니다.",
  choices:(x,t)=>[
   {title:"핏줄에게 물려주기로 한다",desc:"집안은 조용하지만 영지가 불안하다",run:()=>{x.happiness+=4;x.reputation-=3;x.flags.f_lord_heir="blood";L("핏줄에게 작위를 물려주기로 정함");}},
   {title:"집사의 딸을 양녀로 들인다",desc:"영지는 든든하지만 친척이 등 돌린다",run:()=>{merit(t,1);x.reputation+=4;x.relationship-=5;x.flags.f_lord_heir="merit";L("집사의 딸을 양녀로 들여 후계자로 정함");}}]},
];
function riseScene(x,t){
 const lv=Math.min(RANKS.length-1,(x.rankLevel||0)+1),N=RANKS[lv];
 return sc("nobr_l_rise_"+lv,N+" 승작 칙서",
  ["","영지를 돌본 공이 왕궁에까지 전해졌습니다. ","두 번째 금박 봉투가 저택에 도착했습니다. 왕이 당신의 공로를 직접 읽었다고 합니다. ","왕궁의 큰 문이 당신을 위해 열렸습니다. 이제 왕의 곁에 앉는 자리입니다. ","왕국에 몇 없는 가장 높은 작위가 당신 앞에 놓였습니다. "][lv]+
  "왕은 당신을 "+N+"으로 올리겠다고 합니다. 작위가 오르면 영지의 수입이 늘지만 왕궁에 바칠 예물과 불려 다닐 일도 함께 늘어납니다.",
  [{title:"예물을 갖춰 칙서를 받는다",desc:"작위가 오르지만 돈과 기력이 든다",run:()=>{if(!lord(x,t)||(x.rankLevel||0)!==lv-1||(t.merit||0)<MERIT)return;t.merit-=MERIT;t.rose=x.age;x.money-=Math.min(x.money,Math.round(sal()*.3));x.health-=3;x.reputation+=5;minimumCareerRank(lv);if(lv===RANKS.length-1){achieve("공작의 자리에 오름");try{addNews(land(t)+"의 영주 "+x.name+", 공작에 오르다");}catch{}}L("왕궁의 칙서를 받고 "+N+"으로 승작함");}},
   {title:"지금 작위로 충분하다고 답한다",desc:"영지에 전념하지만 승작은 끝난다",run:()=>{t.content=true;x.relationship+=5;x.happiness+=3;M("돌려보낸 금박 칙서");L(N+" 승작을 사양하고 영지에 남음");}}],{valid:()=>lord(x,t)&&(x.rankLevel||0)===lv-1});
}
/* 영주의 평소 일: jobScene()이 부른다. 한 번씩만 나온다 */
const LORD_JOB=[
 {key:"nobr_j_court",title:"영주의 재판",
  body:(x,t)=>"매달 첫날, 저택 마루는 재판정이 됩니다. 오늘은 빵을 훔친 소년과 도둑맞은 빵집 주인이 섰습니다. 소년은 동생들이 굶었다고 하고, 주인은 벌써 세 번째라고 합니다.",
  choices:(x,t)=>[
   {title:"빵값을 대신 치르고 돌려보낸다",desc:"마음은 편하지만 말이 나온다",run:()=>{x.money-=Math.min(x.money,Math.round(sal()*.03));x.happiness+=3;x.reputation-=2;L("빵을 훔친 소년의 빵값을 대신 치름");}},
   {title:"빵집에서 일해 갚게 한다",desc:"공정하지만 품이 많이 든다",run:()=>{merit(t,1);x.knowledge+=2;x.health-=3;x.flags.f_lord_bread_boy=true;L("빵을 훔친 소년을 빵집에서 일하게 함");}}]},
 {key:"nobr_j_tax",title:"세금 걷는 날",
  body:(x,t)=>"세금을 걷는 날, "+land(t)+"의 주민들이 저택 앞에 줄을 섰습니다. 돈 대신 달걀과 털실을 든 이들도 많습니다. 세리는 물건은 받지 말자고 하고, 줄 끝의 노인은 빈손을 비비고 있습니다.",
  choices:(x,t)=>[
   {title:"달걀과 털실도 받아 준다",desc:"고맙단 말은 듣지만 수입이 준다",run:()=>{x.money-=Math.min(x.money,Math.round(sal()*.05));x.relationship+=4;M("세금으로 받은 달걀 바구니");L("세금 대신 달걀과 털실을 받아 줌");}},
   {title:"정해진 돈만 받는다",desc:"곳간은 차지만 인심을 잃는다",run:()=>{x.money+=Math.round(sal()*.1);merit(t,1);x.relationship-=3;L("영지의 세금을 정해진 대로 걷음");}}]},
 {key:"nobr_j_feast",title:"풍년제의 첫 잔",
  body:(x,t)=>"풍년제의 밤, 첫 잔은 영주가 들어야 잔치가 시작됩니다. 그런데 하필 왕궁 관리가 장부를 보자며 찾아와 응접실에서 기다립니다. 창밖에서는 북소리가 벌써 울리기 시작했습니다.",
  choices:(x,t)=>[
   {title:"관리를 잔치 자리로 끌고 간다",desc:"신나지만 관리가 얼굴을 찌푸린다",run:()=>{x.happiness+=5;x.reputation-=3;M("북소리 속에 든 첫 잔");L("왕궁 관리를 풍년제 잔치에 끌고 감");}},
   {title:"첫 잔만 들고 장부를 편다",desc:"일은 끝내지만 잔치를 놓친다",run:()=>{merit(t,1);x.knowledge+=2;x.happiness-=3;L("풍년제 첫 잔만 들고 밤새 장부를 맞춤");}}]},
];
function lordJobScene(){
 const x=P();if(!x||!x.flags?.nobleRoyal?.title)return null;
 const t=title(x);if(!lord(x,t))return null;
 const e=LORD_JOB.find(e=>!seen(x,e.key));
 return e?mk(x,e,t):null;
}

/* ── 나라를 빼앗긴 왕가(레베카·모모노스케·히요리): 왕좌를 되찾는 4단계 ── */
function fallenStage(x,r){
 const K=r.kingdom,S=r.shogun?"쇼군 자리":"왕좌",B=back(x),step=n=>{if(r.stage!==n)return false;r.stage=n+1;r.next=x.age+3;return true;};
 if(r.stage===0)return sc("nobr_r_1","숨겨 온 이름",
  B?"나라는 제 주인을 되찾았지만, 오래 떠나 있던 당신은 아직 숨겨 온 이름으로 살고 있습니다. 오늘 왕가를 섬기는 늙은 신하가 찾아와 무릎을 꿇습니다. 그는 돌아와 "+K+"의 "+S+"를 이을 준비를 해 달라며 가문의 문장이 새겨진 단검을 내밉니다.":
  "나라의 주인이 바뀐 뒤로 당신은 진짜 이름을 숨기고 살았습니다. 오늘 낡은 옷을 입은 노인이 당신 앞에 무릎을 꿇습니다. 옛 왕가를 섬기던 신하입니다. 그는 "+K+"의 "+S+"를 되찾자며 가문의 문장이 새겨진 단검을 내밉니다.",
  [{title:"단검을 받고 이름을 밝힌다",desc:"길이 열리지만 숨어 살 수 없다",run:()=>{if(!step(0))return;x.combat+=3;x.happiness-=3;M("문장이 새겨진 낡은 단검");L("숨겨 온 이름을 밝히고 "+K+"의 "+S+"를 "+(B?"잇기로":"되찾기로")+" 함");}},
   {title:"사람을 잘못 봤다고 말한다",desc:"평온하지만 가문의 이름을 묻는다",run:()=>{if(r.stage!==0)return;r.renounced=true;x.happiness+=5;x.relationship-=3;M("돌아서던 노인의 굽은 등");L("옛 신하를 돌려보내고 이름 없이 살기로 함");}}],{essential:true});
 if(r.stage===1)return sc("nobr_r_2","흩어진 신하들",
  (B?"나라를 되찾았어도 옛 신하들은 아직 뿔뿔이 흩어져 있습니다. 누구는 국수를 팔고 누구는 짐을 나르며, 왕가가 돌아온 줄도 모릅니다. 옛 지배자의 잔당도 어딘가에 숨어 있습니다. 겨울이 오기 전에 신하들을 불러 모을 방법을 정해야 합니다.":"옛 신하들은 뿔뿔이 흩어져 저마다 다른 이름으로 살고 있습니다. 누구는 국수를 팔고 누구는 짐을 나릅니다. 모두 당신을 만나고 싶어 하지만, 한꺼번에 모이면 눈에 띕니다. 겨울이 오기 전에 방법을 정해야 합니다."),
  [{title:"한 사람씩 몰래 찾아다닌다",desc:"믿음을 얻지만 몸이 지친다",run:()=>{if(!step(1))return;r.support+=1;x.relationship+=5;x.health-=6;M("국숫집 뒷방의 등불");L("흩어진 옛 신하들을 한 사람씩 찾아다님");}},
   {title:"장터에서 가문의 노래를 부른다",desc:"소문이 퍼지지만 쫓기게 된다",run:()=>{if(!step(1))return;r.support+=2;x.reputation+=6;x.happiness-=4;x.flags.f_royal_song=true;L("장터에서 옛 왕가의 노래를 불러 신하들을 모음");}}],{essential:true});
 if(r.stage===2)return sc("nobr_r_3","왕궁의 옆문",
  B?"옛 지배자의 잔당이 한밤중에 왕궁을 차지했습니다. 당신은 신하들과 왕궁 근처까지 왔지만 정문에는 창이 빽빽합니다. 안에는 아직 빠져나오지 못한 가족이 있습니다. 부엌에서 일하는 아이가 옆문 열쇠를 갖고 있다고 합니다. 날이 밝기까지 두 시간이 남았습니다.":
  "신하들과 함께 왕궁 근처까지 왔습니다. "+S+"를 노리는 무리가 안에서 버티고 있고, 정문에는 창이 빽빽합니다. 부엌에서 일하는 아이 하나가 옆문 열쇠를 갖고 있다고 합니다. 날이 밝기까지 두 시간이 남았습니다.",
  [{title:"앞장서서 정문을 두드린다",desc:"모두가 따르지만 크게 다친다",run:()=>{if(!step(2))return;r.support+=2;x.combat+=5;x.health-=14;M("새벽 정문 앞의 함성");L("앞장서서 왕궁 정문으로 쳐들어감");}},
   {title:"아이의 열쇠로 옆문을 연다",desc:"피는 적지만 뒷말이 남는다",run:()=>{if(!step(2))return;r.support+=1;x.knowledge+=4;x.reputation-=3;L("옆문으로 숨어들어 왕궁을 되찾음");}},
   {title:"무리와 협상해 내보낸다",desc:"아무도 안 다치지만 돈이 든다",run:()=>{if(!step(2))return;x.relationship+=4;x.money-=Math.min(x.money,Math.round(sal()*.6));x.happiness-=2;L("돈을 주고 왕궁을 차지한 무리를 내보냄");}}],{essential:true});
 if(r.stage===3)return sc("nobr_r_4",B?(r.shogun?"모모노스케의 부탁":"아버지가 벗은 왕관"):"되찾은 왕궁",
  B?(r.shogun?"쇼군 모모노스케가 당신을 조용히 불렀습니다. 몸은 어른이어도 마음은 아직 소년인 그는, 이 나라에서 숨어 살며 백성과 함께 굶은 당신이 쇼군에 더 어울린다고 합니다. ":"늙은 아버지 리쿠 돌드 3세가 왕관을 벗어 당신 앞에 놓았습니다. 다시는 이 나라가 칼에 기대지 않게 해 달라고 합니다. ")+(r.support>=3?"광장에서는 사람들이 당신의 이름을 부릅니다. ":"신하들은 아직 서로 눈치를 봅니다. ")+"그 자리에 앉으면 평생 이 나라를 떠날 수 없습니다.":
  "왕궁의 먼지 쌓인 방에서 어린 날의 장난감을 찾았습니다. 신하들은 비어 있던 "+S+"를 닦아 놓고 당신을 기다립니다. "+(r.support>=3?"광장에서는 사람들이 옛 왕가의 노래를 부릅니다. ":"광장 사람들은 당신이 누구인지 아직 수군거립니다. ")+"그 자리에 앉으면 다시는 이름을 숨기고 떠날 수 없습니다.",
  [{title:S+"에 앉는다",desc:B?"나라를 이끌지만 떠날 수 없다":"왕이 되지만 텅 빈 곳간을 떠안는다",run:()=>crown(x,r)},
   {title:B?"가족에게 나라를 맡긴다":"신하들에게 나라를 맡긴다",desc:"자유롭지만 그 자리는 끝이다",run:()=>{if(r.stage!==3)return;r.stage=4;r.renounced=true;x.happiness+=6;x.reputation-=3;M("되찾은 방의 낡은 장난감");L("되찾은 "+K+eul(K)+(B?" 가족":" 신하들")+"에게 맡기고 떠남");}}],{essential:true,valid:()=>r.stage===3&&civ(x)&&!x.worldMap?.voyage});
 return null;
}

/* ── 왕족 계승 루트 ── */
function royalStage(x,r){
 if(canon(x).fallen)return fallenStage(x,r);
 const K=r.kingdom;
 if(r.stage===0)return sc("nobr_r_1","왕위 계승 서열",
  (x.age<=16?"열여섯 생일 밤":"어느 늦은 밤")+(kingGone(x)?", 대신들이 당신을 비어 있는 집무실로 모셨습니다. ":", 왕이 당신을 집무실로 불렀습니다. ")+K+"의 다음 왕관을 누구에게 물려줄지 슬슬 정해야 한다고 합니다. 계승 서열을 두고 친척들이 벌써 대신들을 줄 세우고 있습니다.",
  [{title:"계승자로 나서겠다고 답한다",desc:"길이 열리지만 견제가 시작된다",run:()=>{if(r.stage!==0)return;r.stage=1;r.next=x.age+3;x.knowledge+=3;x.happiness-=2;L(K+"의 왕위 계승자로 나서겠다고 답함");}},
   {title:"왕관 대신 넓은 세상을 원한다",desc:"자유롭지만 왕위를 놓는다",run:()=>{if(r.stage!==0)return;r.renounced=true;x.happiness+=6;x.relationship-=3;M("집무실 창밖의 수평선");L(K+"의 왕위 계승을 사양함");}}],{essential:true});
 if(r.stage===1)return sc("nobr_r_2","세계회의 수행",
  kingGone(x)?"왕이 돌아오지 못한 자리를 대신해, 대신들과 함께 성지 마리조아의 회의에 나섭니다. 천룡인들의 행렬 앞에서 각국 왕들이 고개를 숙이고, 회의장에서는 천상금 문제가 오갑니다. 늙은 대신은 오늘만큼은 입을 다물고 지켜보자고 속삭입니다.":
  "왕을 수행해 성지 마리조아의 세계회의에 따라갑니다. 천룡인들의 행렬 앞에서 각국 왕들이 고개를 숙이고, 회의장에서는 가맹국의 천상금 문제가 오갑니다. 왕은 오늘만큼은 입을 다물고 지켜보라고 일렀습니다.",
  [{title:"끝까지 지켜보며 배운다",desc:"안전하게 견문을 넓힌다",run:()=>{if(r.stage!==1)return;r.stage=2;r.next=x.age+3;x.knowledge+=5;M("성지의 붉은 흙길");L("세계회의를 수행하며 각국의 정치를 배움");}},
   {title:"천상금을 줄여 달라고 발언한다",desc:"백성이 반기지만 정부의 눈총을 산다",run:()=>{if(r.stage!==1)return;r.stage=2;r.next=x.age+3;r.support+=2;x.reputation+=6;x.happiness-=3;x.flags.f_royal_spoke=true;L("세계회의에서 천상금을 줄여 달라고 발언함");}}],{essential:true});
 if(r.stage===2)return sc("nobr_r_3","왕궁의 역모",
  "한밤중, 근위병 하나가 숨을 헐떡이며 달려왔습니다. 계승 서열에서 밀려난 친척이 대신 몇과 손잡고 왕궁을 장악하려 한다고 합니다. 반란군은 이미 성문 근처까지 와 있습니다.",
  [{title:"근위대를 이끌고 맞선다",desc:"목숨을 걸지만 힘을 보여 준다",run:()=>{if(r.stage!==2)return;r.stage=3;r.next=x.age+3;r.support+=1;x.combat+=5;x.health-=14;x.reputation+=4;M("성문 앞의 횃불");L("근위대를 이끌고 왕궁의 역모를 진압함");}},
   {title:"친척을 찾아가 담판을 짓는다",desc:"피는 막지만 빚을 진다",run:()=>{if(r.stage!==2)return;r.stage=3;r.next=x.age+3;r.support+=1;x.relationship+=5;x.money-=Math.min(x.money,Math.round(sal()*.5));L("역모를 꾸민 친척과 담판을 지어 피를 막음");}},
   {title:kingGone(x)?"대신들과 함께 몸을 피한다":"왕을 모시고 몸을 피한다",desc:"살아남지만 백성이 실망한다",run:()=>{if(r.stage!==2)return;r.stage=3;r.next=x.age+3;r.support-=1;x.happiness-=5;L(kingGone(x)?"역모를 피해 대신들과 왕궁을 빠져나감":"역모를 피해 왕을 모시고 왕궁을 빠져나감");}}],{essential:true});
 if(r.stage===3)return sc("nobr_r_4",kingGone(x)?"주인 없는 왕관":"선왕의 병상",
  (kingGone(x)?"아버지가 돌아오지 못한 뒤로 "+K+"의 왕좌는 비어 있습니다. 대신들이 왕관을 들고 당신을 찾아왔습니다. ":"늙은 왕이 병상에서 당신의 손을 잡습니다. 이제 "+K+"의 왕관을 당신에게 넘기겠다고 합니다. ")+(r.support>=2?"광장에는 당신의 즉위를 바라는 백성들이 모여 있습니다.":"대신들 사이에서는 당신이 아직 이르다는 말도 나옵니다.")+" 왕관을 쓰면 평생 이 나라를 떠날 수 없습니다.",
  [{title:"왕관을 쓴다",desc:"직업이 왕이 되고 나라를 다스린다",run:()=>crown(x,r)},
   {title:"왕관을 친척에게 넘긴다",desc:"자유롭지만 왕위는 끝이다",run:()=>{if(r.stage!==3)return;r.stage=4;r.renounced=true;x.happiness+=4;x.money+=Math.round(sal());L(K+"의 왕관을 친척에게 넘김");}}],{essential:true,valid:()=>r.stage===3&&civ(x)&&!x.worldMap?.voyage});
 return null;
}
// 원작 이정표(와포루·로키)가 부르는 즉위: 남은 계승 단계를 건너뛴다.
function canAscend(x){
 if(!free(x)||x.age<16||x.family!=="왕족"||x.worldMap?.voyage||x.job==="은퇴자"||x.status==="사이퍼 폴")return false;
 const r=x.flags.nobleRoyal?.royal;return !r?.crowned&&!r?.renounced;
}
function ascend(x){
 if(!canAscend(x))return false;
 const r=royal(x);
 if(x.status!=="민간인"){try{setCareer("무직","민간인");}catch{}if(x.status!=="민간인")return false;}
 r.stage=3;crown(x,r,true);return !!r.crowned;
}
function crown(x,r,quiet){
 if(r.stage!==3||!civ(x)||x.worldMap?.voyage)return;
 const seat=typeof places!=="undefined"?places.find(q=>q.name===r.seat):null;
 if(seat&&x.place?.name!==seat.name){x.place=seat;x.sea=seat.sea;}
 r.crowning=true;
 let ok=false;try{ok=setCareer("왕","민간인",NATION_FOUNDING_TOKEN)!==false;}catch{}
 delete r.crowning;
 if(!ok)return;
 r.stage=4;r.crowned=true;r.crownAge=x.age;
 const W=crownWord(r);
 if(!quiet){x.reputation+=8;if(canon(x).fallen&&!back(x)){x.happiness-=4;x.money-=Math.min(x.money,Math.round(sal()*.6));}else x.happiness+=6;}
 achieve(r.kingdom+"의 "+W+"이 됨");
 try{addNews(r.kingdom+"에 새 "+W+" 즉위 — "+x.name);}catch{}
 M("즉위식 날의 종소리");
 if(!quiet)L(r.shogun?r.kingdom+"의 쇼군 자리에 오름":canon(x).fallen&&!back(x)?r.kingdom+"의 왕좌를 되찾아 왕이 됨":r.kingdom+"의 왕관을 쓰고 왕이 됨");
}
const ROYAL_OUT=(x,r)=>sc("nobr_r_envoy","고국에서 온 사절",
 r.kingdom+"의 왕실 사절이 먼 길을 돌아 당신을 찾아왔습니다. "+(canon(x).fallen&&back(x)?"나라가 제자리를 찾았으니":canon(x).fallen?"나라를 되찾을 때가 되었으니":kingGone(x)?"왕좌가 비어 있으니":"왕이 늙어 가니")+" 이제 그만 "+(x.status==="해군"?"군복을 벗고":"바다를 접고")+" 돌아와 계승 준비를 하라는 전갈입니다. 사절은 대답을 듣기 전에는 돌아갈 수 없다고 합니다.",
 [{title:"고국으로 돌아간다",desc:"계승의 길로 돌아오지만 지금 길을 접는다",run:()=>{if(r.renounced||r.stage>=4||!["해적","혁명군","해군"].includes(x.status))return;try{setCareer("무직","민간인");}catch{}if(x.status!=="민간인")return;const seat=typeof places!=="undefined"?places.find(q=>q.name===r.seat):null;if(seat&&!x.worldMap?.voyage){x.place=seat;x.sea=seat.sea;}r.home=true;r.next=Math.max(r.next,x.age+1);x.happiness-=3;L("왕실 사절을 따라 "+r.kingdom+ro(r.kingdom)+" 돌아감");}},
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
   {title:"직접 병사들을 이끌고 나간다",desc:"백성을 지키지만 다칠 수 있다",run:()=>{x.combat+=4;x.health-=10;x.reputation+=5;M("항구 마을에 꽂은 왕국의 깃발");L("직접 병사들을 이끌고 해적을 몰아냄");}},
   {title:"해적에게 돈을 주고 돌려보낸다",desc:"피는 막지만 얕보인다",run:()=>{x.money-=Math.min(x.money,Math.round(sal()*.5));x.reputation-=4;x.flags.f_king_paid_pirates=true;L("해적에게 돈을 주어 왕국에서 돌려보냄");}}]},
 {key:"nobr_k_heir",gap:3,min:45,title:"후계자 지명",
  body:(x,r)=>"왕관을 쓴 지 여러 해가 흘렀습니다. 대신들이 이제 후계자를 정해 두라고 조릅니다. "+((x.children||[]).length?"당신의 아이들 가운데 누구를 세울지, 아니면 나라를 가장 잘 이끌 사람을 따로 고를지 정해야 합니다.":"당신에게는 아이가 없어, 왕족 친척 가운데서 고르거나 나라를 가장 잘 이끌 사람을 세워야 합니다."),
  choices:(x,r)=>[
   {title:"핏줄로 후계를 잇는다",desc:"왕가는 안정되지만 반발이 남는다",run:()=>{x.relationship+=3;x.happiness+=3;x.flags.f_king_heir="blood";L("핏줄로 "+r.kingdom+"의 후계를 정함");}},
   {title:"가장 뛰어난 사람을 고른다",desc:"나라는 반기지만 왕가가 술렁인다",run:()=>{x.reputation+=6;x.relationship-=3;x.flags.f_king_heir="merit";L("핏줄 대신 뛰어난 인재를 후계자로 지명함");}}]},
];

function offer(){
 const x=P();if(!free(x)||x.age<16)return null;
 const s=st(x),fam=x.family;
 const cn=canon(x);
 if(fam==="귀족 가문"){
  if(cn.away?.(x)&&civ(x)&&!s.title?.home)return null; // 집을 떠난 귀족(사보)
  if(outlaw(x)&&x.age>=18&&!seen(x,NOBLE_OUT.key)&&!x.flags.f_noble_disowned)return mk(x,NOBLE_OUT);
  const t=title(x);
  if(!t.renounced&&t.stage<4){
   if(x.flags.f_noble_disowned)t.renounced=true;
   else if(civ(x)){if(x.age>=t.next&&!x.worldMap?.voyage)return titleStage(x,t);}
   else if(x.age>=18&&x.age<=40&&!seen(x,"nobr_t_envoy")&&(x.status==="해군"||outlaw(x)&&x.flags.f_noble_secret_letter&&x.age-(x.seenScenes?.[NOBLE_OUT.key]??x.age)>=3))return TITLE_ENVOY(x,t);
  }
  if(lord(x,t)&&!t.content&&(t.merit||0)>=MERIT&&(x.rankLevel||0)<RANKS.length-1&&x.age-t.rose>=4)return riseScene(x,t);
  if(!civ(x)||x.age-s.last<2)return null;
  if(lord(x,t)&&x.age-s.last>=3&&x.age>=t.investAge+2){
   const e=LORD.find(e=>x.age>=(e.min||0)&&!seen(x,e.key));
   if(e){s.last=x.age;return mk(x,e,t);}
  }
  const e=NOBLE.find(e=>x.age>=e.age&&!seen(x,e.key)&&(!e.need||e.need(x)));
  if(!e)return null;s.last=x.age;return mk(x,e);
 }
 if(fam==="왕족"){
  if(cn.own&&!s.royal?.crowned)return null; // 왕좌는 원작 이정표가 다룬다(로키)
  const r=royal(x);
  if(r.crowned){
   if(x.job!=="왕"||x.age-s.last<3)return null;
   const e=KING.find(e=>x.age>=(e.min||0)&&x.age>=r.crownAge+2&&!seen(x,e.key)&&!(r.shogun&&e.key==="nobr_k_council"));
   if(!e)return null;s.last=x.age;return mk(x,e,r);
  }
  if(r.renounced||r.stage>=4)return null;
  if(["해적","혁명군","해군"].includes(x.status)){
   if(r.stage>=0&&x.age>=18&&x.age<=40&&!seen(x,"nobr_r_envoy"))return ROYAL_OUT(x,r);
   return null;
  }
  // 리쿠·코즈키(royal-houses.js): 왕궁은 해방 소식이 난 뒤에 되찾는다. 소식이 너무 늦으면(45세) 기다리지 않는다
  if(waiting(x,r))return null;
  if(!civ(x)||x.age<(cn.back&&r.stage===2&&back(x)?Math.min(r.next,(x.canonSeen?.[cn.back]??0)+1):r.next))return null;
  if(cn.away?.(x)&&!r.home)return null;
  if(cn.ownFrom<=r.stage)return null; // 이 단계부터는 이정표가 왕좌를 다룬다(와포루)
  const ms=x.flags.canonLife?.ms||{};
  if(cn.hide&&ms[cn.hide]==="canon"&&x.age<26)return null; // 비비: 모습을 감춘 동안
  if(cn.council&&r.stage===1&&ms[cn.council]){ // 비비: '왕들의 모임' 이정표가 세계회의 수행을 대신한다
   r.stage=2;r.next=Math.max(x.age+1,22);if(ms[cn.council]==="canon")r.support+=2;return null;
  }
  return royalStage(x,r);
 }
 return null;
}
function mk(x,e,r){return sc(e.key,e.title,e.body(x,r),e.choices(x,r));}
function restore(key){
 const x=P();if(!x||!/^nobr_/.test(String(key)))return null;
 if(/^nobr_h_/.test(key))return root.RoyalHouses?.restore(key)||null;
 const all=[...NOBLE,OLD_HEIR,NOBLE_OUT,...KING,...LORD,...LORD_JOB].find(e=>e.key===key);
 if(all)return x.family==="왕족"?mk(x,all,royal(x)):/^nobr_[lj]_/.test(key)?mk(x,all,title(x)):mk(x,all);
 if(x.family==="귀족 가문"){
  const t=title(x);
  if(key==="nobr_t_envoy")return t.renounced?null:TITLE_ENVOY(x,t);
  const q=/^nobr_l_rise_/.test(key)?(lord(x,t)?riseScene(x,t):null):t.renounced?null:titleStage(x,t);
  return q&&q.key===key?q:null;
 }
 if(x.family!=="왕족")return null;
 const r=royal(x);
 if(key==="nobr_r_envoy")return r.renounced?null:ROYAL_OUT(x,r);
 const s=royalStage(x,r);return s&&s.key===key?s:null;
}
function summary(x){
 x=x||P();
 const h=root.RoyalHouses?.houseOf?.(x),t=royalSummary(x);
 return h?h.label+(t?" · "+t:""):t;
}
function royalSummary(x){
 if(x?.family==="귀족 가문"&&x.flags?.nobleRoyal?.title){
  const t=x.flags.nobleRoyal.title;
  if(lord(x,t))return land(t)+"의 "+x.rankTitle+(t.content||(x.rankLevel||0)>=RANKS.length-1?"":" · 승작 공로 "+Math.min(MERIT,t.merit||0)+"/"+MERIT);
  if(t.invested)return land(t)+"의 작위를 내려놓음";
  if(t.renounced)return "가문의 작위 계승 포기";
  return x.age<16?"":RANKS[t.base]+" 작위 계승 "+t.stage+"/4";
 }
 if(!x||x.family!=="왕족"||!x.flags?.nobleRoyal?.royal)return "";
 const r=x.flags.nobleRoyal.royal;
 if(r.crowned)return r.kingdom+"의 "+crownWord(r);
 if(!r.renounced&&canon(x).away&&!r.home)return r.kingdom+eul(r.kingdom)+" 떠난 왕족";
 if(!r.renounced&&canon(x).fallen)return r.kingdom+" "+(r.shogun?"쇼군 자리":"왕좌")+(back(x)?" 잇기 ":" 되찾기 ")+r.stage+"/4"+(waiting(x,r)&&x.age>=r.next?" (때를 기다림)":"");
 if(r.renounced)return r.kingdom+" 왕위 계승 포기";
 return r.kingdom+" 왕위 계승 "+r.stage+"/4";
}
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const res=old.apply(this,arguments);try{const s=offer();if(s&&typeof scenes!=="undefined"&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){}return res;};
}
// 어린 시절 왕궁·저택 사건이 어울리는가(6~15세). 나라를 빼앗겼거나 집을 떠난 원작 인물에게는 아니다.
function palaceChild(x){const c=canon(x);return !(c.fallen&&(!c.lost||news(c.lost))||c.away&&(x.flags.canonLife.id==="sanji"?x.age>=8:c.away(x)));}
const api={palaceChild,canAscend,ascend,offer,restore,summary,crown,invest,lordJobScene,KINGDOM,NOBLE,KING,RANKS,LORD,LORD_JOB};
root.NobleRoyal=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
