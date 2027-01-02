/* 원작 인물로 살기 — 1단계: 캐릭터 프로필로 일반 인생을 시작한다.
 * 고른 인물의 이름·성별·종족·출생지·가정환경으로 태어나고, 어릴 때부터 그 인물다운 솜씨와 성향을 조금 갖고 시작한다.
 * 모든 인물은 대해적시대(해원력 1500년 무렵)에 태어난다. 원작보다 나이가 많은 인물도 이 시대에 다시 태어난 것으로 본다.
 * 내가 그 인물이면 그 인물은 조우·영입·연애 대화에 따로 나오지 않는다(isSelf).
 * 저장: P.flags.canonLife = {v:1, id}. 없어도 동작한다. */
(function(root){
"use strict";
// id는 CanonSD·영입 명단·대화 프로필과 같은 원작 인물 id다.
const C=(id,name,group,gender,race,place,family,year,intro,skills,trait,extra={})=>({id,name,group,gender,race,place,family,year,intro,skills,trait,...extra});
const CAST=[
 C("zoro","롤로노아 조로","밀짚모자 일당","남성","인간","시모츠키 마을","고아원",1503,"도장에서 자라 세계 최강의 검사를 꿈꾸는 검객",{검술:5},"용기",{combat:3}),
 C("nami","나미","밀짚모자 일당","여성","인간","코코야시 마을","가난한 가정",1504,"귤밭 마을에서 자란 항해사",{항해술:5,장사:2},"야심"),
 C("usopp","우솝","밀짚모자 일당","남성","인간","시롭 마을","해적 가족",1505,"해적 아버지를 기다리며 자란 거짓말쟁이 저격수",{제작:5},"신중"),
 C("robin","니코 로빈","밀짚모자 일당","여성","인간","오하라","평범한 가정",1500,"학자의 섬에서 자란 고고학자",{},"신중",{knowledge:5,survive:["오하라 버스터 콜"]}),
 C("franky","프랑키","밀짚모자 일당","남성","인간","워터 세븐","고아원",1500,"조선소 거리에서 자란 배 목수",{제작:5},"용기"),
 C("jinbe","징베","밀짚모자 일당","남성","어인","어인섬","가난한 가정",1500,"어인 거리에서 자란 어인 가라테의 달인",{무투술:4,항해술:2},"선량"),
 C("sabo","사보","혁명군과 해적","남성","인간","고아 왕국 중심가","귀족 가문",1502,"귀족의 집을 뛰쳐나가고 싶은 소년",{무투술:4},"선량"),
 C("law","트라팔가 로","혁명군과 해적","남성","인간","플레반스","넉넉한 가정",1500,"백색 도시 의사 집안의 아이",{의술:5,검술:2},"신중",{survive:["플레반스 멸망","백연병"]}),
 C("bonney","쥬얼리 보니","혁명군과 해적","여성","인간","소르베 왕국","평범한 가정",1500,"남쪽 바다 왕국에서 자란 대식가",{무투술:3,요리:2},"용기"),
 C("katakuri","샬롯 카타쿠리","혁명군과 해적","남성","인간","홀케이크 아일랜드","샬롯 패밀리",1500,"사황의 아들로 태어난 무인",{무투술:5},"신중",{combat:3}),
 C("yamato","야마토","혁명군과 해적","여성","인간","꽃의 도읍","해적 가족",1500,"와노쿠니에서 자란 사황의 딸",{무투술:5},"용기",{combat:3}),
 C("koby","코비","해군","남성","인간","시모츠키 마을","평범한 가정",1506,"겁 많지만 해군을 동경하는 소년",{무투술:3},"선량"),
 C("smoker","스모커","해군","남성","인간","로그타운","평범한 가정",1500,"시작과 끝의 마을에서 자란 고집쟁이",{무투술:4},"신중"),
 C("garp","몽키 D. 가프","해군","남성","인간","후샤 마을","평범한 가정",1500,"이스트 블루의 시골 마을에서 자란 장사",{무투술:5},"용기",{combat:3}),
 C("vivi","네펠타리 비비","왕족과 섬사람","여성","인간","알바나","왕족",1506,"사막 왕국의 공주",{장사:2},"선량",{knowledge:3}),
 C("shirahoshi","시라호시","왕족과 섬사람","여성","인어","어인섬","왕족",1508,"바다 밑 왕궁의 인어 공주",{미모:5},"선량"),
 C("wapol","와포루","왕족과 섬사람","남성","인간","드럼섬","왕족",1500,"눈 덮인 왕국의 철없는 왕자",{요리:3},"야심"),
 C("uta","우타","왕족과 섬사람","여성","인간","에레지아","해적 가족",1503,"음악의 섬에서 노래하는 소녀",{미모:3},"선량"),
 C("carrot","캐럿","왕족과 섬사람","여성","밍크족","조우","평범한 가정",1509,"코끼리 등 위의 숲에서 자란 토끼 밍크",{무투술:3},"용기"),
 C("kinemon","킨에몬","왕족과 섬사람","남성","인간","꽃의 도읍","평범한 가정",1500,"와노쿠니의 사무라이 집안 아이",{검술:5},"용기",{combat:2}),
 // 3단계: C등급(프로필만) 20명
 C("sanji","상디","밀짚모자 일당","남성","인간","루브닐 왕국","왕족",1503,"제르마 왕국의 셋째 왕자이면서 요리사를 꿈꾸는 소년",{요리:5,무투술:2},"선량"),
 C("tashigi","타시기","해군","여성","인간","시모츠키 마을","평범한 가정",1501,"명검을 모으는 검사",{검술:4},"신중"),
 C("helmeppo","헬메포","해군","남성","인간","쉘즈 타운","해군 가족",1505,"해군 대령의 응석받이 아들",{검술:2},"야심"),
 C("pudding","샬롯 푸딩","혁명군과 해적","여성","삼안족","홀케이크 아일랜드","샬롯 패밀리",1507,"세 번째 눈을 감춘 과자 장인",{요리:4},"야심"),
 C("hachi","하치","혁명군과 해적","남성","어인","어인섬","가난한 가정",1500,"여섯 팔로 칼을 쓰는 문어 어인",{검술:3,요리:2},"선량"),
 C("dadan","다단","혁명군과 해적","여성","인간","콜보산","가난한 가정",1500,"산속 산적 일가의 우두머리",{무투술:3},"야심"),
 C("kaya","카야","왕족과 섬사람","여성","인간","시롭 마을","넉넉한 가정",1505,"병약하지만 의사를 꿈꾸는 저택의 아가씨",{의술:3},"선량",{knowledge:3}),
 C("nojiko","노지코","왕족과 섬사람","여성","인간","코코야시 마을","가난한 가정",1502,"귤밭을 지키는 씩씩한 언니",{장사:2},"용기"),
 C("makino","마키노","왕족과 섬사람","여성","인간","후샤 마을","평범한 가정",1500,"시골 마을 술집의 주인",{요리:3,장사:2},"선량"),
 C("rebecca","레베카","왕족과 섬사람","여성","인간","드레스로자 왕도","왕족",1508,"투기장에 선 몰락한 왕가의 딸",{검술:3},"용기"),
 C("momonosuke","코즈키 모모노스케","왕족과 섬사람","남성","인간","꽃의 도읍","왕족",1508,"와노쿠니 쇼군 가문의 후계자",{검술:2},"신중"),
 C("hiyori","코즈키 히요리","왕족과 섬사람","여성","인간","꽃의 도읍","왕족",1500,"숨어 사는 쇼군 가문의 딸",{미모:4},"신중"),
 C("inuarashi","이누아라시","왕족과 섬사람","남성","밍크족","조우","평범한 가정",1500,"낮의 도시를 다스리는 개 밍크",{검술:4},"용기"),
 C("nekomamushi","네코마무시","왕족과 섬사람","남성","밍크족","조우","평범한 가정",1500,"밤의 숲을 다스리는 고양이 밍크",{무투술:4},"용기"),
 C("iceburg","아이스버그","왕족과 섬사람","남성","인간","워터 세븐","고아원",1500,"조선소 거리의 냉철한 일꾼",{제작:4},"신중",{knowledge:2}),
 C("keimi","케이미","왕족과 섬사람","여성","인어","어인섬","평범한 가정",1506,"디자이너를 꿈꾸는 인어",{제작:2},"선량"),
 C("dorry","도리","왕족과 섬사람","남성","거인족","엘바프","평범한 가정",1500,"전사의 나라에서 자란 거인 전사",{무투술:3},"용기",{combat:2}),
 C("brogy","브로기","왕족과 섬사람","남성","거인족","엘바프","평범한 가정",1500,"도끼를 든 거인 전사",{무투술:3},"용기",{combat:2}),
 C("pell","페르","왕족과 섬사람","남성","인간","알바나","평범한 가정",1500,"사막 왕국의 호위 무사",{무투술:3},"신중"),
 C("conis","코니스","왕족과 섬사람","여성","스카이피안","엔젤 아일랜드","평범한 가정",1504,"구름 위 섬에서 자란 소녀",{항해술:2},"선량"),
 // 추가: 미호크·도플라밍고·로키(A), 아카이누·에이스·크로커다일(B)
 C("mihawk","쥬라큘 미호크","혁명군과 해적","남성","인간","쿠라이가나 섬","평범한 가정",1500,"검 한 자루로 세계 최강을 꿈꾸는 소년",{검술:6},"신중",{combat:3}),
 C("doflamingo","돈키호테 도플라밍고","혁명군과 해적","남성","인간","성지 마리조아","천룡인 가문",1500,"성지에서 태어난 천룡인의 아들",{},"야심",{combat:2}),
 C("loki","로키","왕족과 섬사람","남성","고대 거인족","엘바프","왕족",1500,"전사의 나라에서 저주받은 아이라 불린 왕자",{무투술:4},"용기",{combat:3}),
 C("akainu","사카즈키","해군","남성","인간","미니언 섬","평범한 가정",1500,"악을 뿌리째 없애겠다는 소년",{무투술:4},"신중",{combat:2}),
 C("ace","포트거스 D. 에이스","혁명군과 해적","남성","인간","바테리라","해적 가족",1500,"아버지의 이름을 짊어지고 태어난 아이",{무투술:4},"용기",{combat:2}),
 C("crocodile","크로커다일","혁명군과 해적","남성","인간","브리스 왕국","평범한 가정",1500,"사막처럼 메마른 야심을 품은 소년",{장사:3,무투술:2},"야심"),
 // 핸콕은 아마존 릴리에서 태어난다(hancock-life.js). crew는 선장이 됐을 때의 해적단 이름.
 C("hancock","보아 핸콕","혁명군과 해적","여성","인간","아마존 릴리","평범한 가정",1500,"여자들만 사는 섬에서 두 동생과 자라는 소녀",{미모:40,무투술:3},"야심",{combat:3,crew:"쿠자 해적단"}),
 // 신의 기사단과 이무(holy-knights.js). 이무는 원작에서 성별이 밝혀지지 않아 시작 화면에서 고른 성별을 따른다.
 C("garling","피거랜드 갈링","신의 기사단과 이무","남성","인간","성지 마리조아","천룡인 가문",1500,"성지의 법을 검으로 지키는 피거랜드 가문의 아이",{검술:6},"신중",{combat:3}),
 C("shamrock","피거랜드 샴록","신의 기사단과 이무","남성","인간","성지 마리조아","천룡인 가문",1500,"사라진 쌍둥이 형제를 둔 기사단장의 아들",{검술:5},"신중",{combat:3}),
 C("gunko","만마이어 군코","신의 기사단과 이무","여성","인간","성지 마리조아","천룡인 가문",1500,"기억에 없는 노래가 귓가에 맴도는 천룡인 소녀",{무투술:4},"용기",{combat:2}),
 C("sommers","셰퍼드 소머즈","신의 기사단과 이무","남성","인간","성지 마리조아","천룡인 가문",1500,"가시덤불을 손끝으로 부리는 셰퍼드 가문의 아이",{무투술:3},"야심",{combat:2}),
 C("killingham","리모시프 킬링엄","신의 기사단과 이무","남성","인간","성지 마리조아","천룡인 가문",1500,"꿈에서 본 짐승을 불러내는 늦잠꾸러기",{무투술:2},"야심",{combat:2}),
 C("imu","이무","신의 기사단과 이무","","인간","성지 마리조아","천룡인 가문",1500,"아무도 앉지 않는다는 왕좌의 숨은 주인",{},"신중",{combat:5,knowledge:5}),
];
const BY=new Map(CAST.map(c=>[c.id,c]));
// 등급: A 이정표 8개 이상 + 전용 엔딩, B 이정표 2~3개, C 프로필만(canon-milestones.js가 이정표를 가진다)
function grade(id){const n=root.CanonMilestones?.MS?.[id]?.length||0;return n>=8?"A":n>=2?"B":"C";}
const GROUPS=[...new Set(CAST.map(c=>c.group))];
let pending=null;
const flag=P=>P?.flags?.canonLife&&typeof P.flags.canonLife==="object"?P.flags.canonLife:null;
const current=P=>{const f=flag(P);return f&&BY.has(f.id)?BY.get(f.id):null;};
// 이름·칭호·변신 이름도 CanonSD가 같은 사람으로 묶어 준다.
function idOf(x){
 if(!x)return null;
 const s=String(x);
 if(BY.has(s))return s;
 const byName=CAST.find(c=>c.name===s);if(byName)return byName.id;
 const sd=root.CanonSD;
 return sd?.encounterId?.(s)||sd?.resolve?.(s)||s;
}
function isSelf(P,x){const c=current(P);return !!c&&!!x&&idOf(x)===c.id;}
// 원작에서 살아남은 비극(tragedyResolve의 type)이면 true.
function survivor(P,type){return !!current(P)?.survive?.includes(type);}
function birthYear(c){return Math.max(1500,Math.min(1510,c.year));}
// 예전 저장: 종족이 바로잡힌 인물(푸딩·로키·코니스)은 다음 해에 새 종족으로 맞춘다.
function syncRace(P){const c=current(P);if(c&&!P.story&&P.race!==c.race)P.race=c.race;}
function setPending(id){pending=BY.get(id)||null;return pending;}
function takePending(){const c=pending;pending=null;return c;}
// begin()이 출생지·가정환경을 바꾼 뒤 부른다. 어릴 때 솜씨와 성향은 조금만 준다(그 뒤는 평소 인생처럼 쌓는다).
function apply(P,c){
 if(!P||!c)return;
 (P.flags||(P.flags={})).canonLife={v:1,id:c.id};
 const k=P.kid;
 if(k?.skills)for(const [s,v] of Object.entries(c.skills||{}))k.skills[s]=(k.skills[s]||0)+v;
 const T=P.traits||(P.traits={용기:0,신중:0,선량:0,야심:0});
 T[c.trait]=(T[c.trait]||0)+2;
 if(c.combat)P.combat+=c.combat;
 if(c.knowledge)P.knowledge+=c.knowledge;
}
function birthLine(P){
 const c=current(P);if(!c)return "";
 return "\n\n당신은 원작 인물 '"+c.name+"'의 인생을 삽니다. "+c.intro+"로 자라날 아이입니다. 앞으로의 인생은 당신이 정합니다.";
}
/* 선택 화면: 게임 모드 메뉴의 '원작 인물로 살기'가 연다. */
function esc(s){return String(s).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));}
function openPicker(){
 const doc=root.document;if(!doc)return null;
 let box=doc.getElementById("canonLifePicker");
 if(!box){
  box=doc.createElement("div");box.id="canonLifePicker";box.setAttribute("role","dialog");box.setAttribute("aria-label","원작 인물 고르기");
  box.className="canon-life-picker";
  box.innerHTML='<div class="canon-life-card"><div class="canon-life-head"><strong>원작 인물로 살기</strong><button type="button" class="canon-life-close" aria-label="닫기">✕</button></div>'+
   '<p class="small muted">고른 인물로 태어나 처음부터 인생을 삽니다. 출생지·가정환경·성별·종족은 그 인물을 따르고, 어릴 때부터 그 인물다운 솜씨를 조금 갖고 시작합니다. 모든 인물은 대해적시대(해원력 1500년 무렵)에 태어나며, 원작대로 살지는 당신이 정합니다. 자유 인생과 같은 저장을 씁니다.</p><p class="small muted">등급 — <b>A</b>: 원작 이정표 8개 이상과 전용 엔딩 · <b>B</b>: 원작 이정표 2개 · <b>C</b>: 그 인물의 조건으로 시작하는 자유 인생</p>'+
   GROUPS.map(g=>'<h3>'+esc(g)+'</h3><div class="canon-life-grid">'+CAST.filter(c=>c.group===g).map(c=>'<button type="button" class="canon-life-pick" data-id="'+c.id+'"><b>'+esc(c.name)+' <em class="canon-life-grade g'+grade(c.id)+'">'+grade(c.id)+'</em></b><span>'+esc(c.place)+' · '+esc(c.race)+'</span><small>'+esc(c.intro)+'</small></button>').join("")+'</div>').join("")+
   '</div>';
  doc.body.appendChild(box);
  box.addEventListener("click",e=>{
   if(e.target===box||e.target.closest(".canon-life-close")){box.hidden=true;return;}
   const b=e.target.closest(".canon-life-pick");if(!b)return;
   const start=()=>{
    if(!setPending(b.dataset.id))return;
    box.hidden=true;
    if(typeof root.begin==="function")root.begin();
    if(pending)pending=null; // 시작을 취소했으면 다음 일반 인생에 남지 않게
   };
   if(typeof root.askNewLife==="function")root.askNewLife(start);else start();
  });
 }
 box.hidden=false;
 return box;
}
// 게임 모드 메뉴의 버튼은 같은 화면에서 선택 창을 연다. 주소에 ?mode=canon이 있으면(다른 모드 화면에서 넘어옴) 불러온 뒤 연다.
if(root.document&&root.addEventListener){
 root.addEventListener("load",()=>{
  const link=root.document.getElementById("canonLifeLink");
  const story=/^(story|rocks|shanks)$/.test(new URLSearchParams(root.location.search).get("mode")||"");
  if(link&&!story)link.addEventListener("click",e=>{e.preventDefault();openPicker();});
  if(new URLSearchParams(root.location.search).get("mode")==="canon")openPicker();
 });
}
const api={grade,CAST,GROUPS,current,isSelf,survivor,idOf,birthYear,syncRace,setPending,takePending,apply,birthLine,openPicker};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.CanonLife=api;
})(globalThis);
