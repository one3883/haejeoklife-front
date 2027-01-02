/* 어둠어둠 열매 전용 선장 루트 "검은 돛"(일반 모드, 게임 창작).
 * - 열매를 먹어도 저절로 해적이 되지 않는다. 4단계(EV)를 지나 마지막 밤에 선장이 될지 지금의 삶을 지킬지 고른다.
 * - 지금의 삶을 고르면 6~8년 뒤 검은 돛이 한 번 돌아온다(dkp_return). 이미 선장이면 깃발 사건 하나로 대신한다(dkp_flag).
 * - 선장이 되면(또는 깃발을 물들이면) darkdarkSagaStage 를 1로 올려 기존 어둠어둠 이야기(루피와의 만남부터)로 이어진다.
 * 장면을 고를 때 난수를 쓰지 않는다. 키 접두사 dkp_ 로 복원한다. yearTune 16 미만의 해를 다시 만들 때는 넣지 않는다.
 * 상태: p.flags.darkPath = {step, next, lean, crew, ship, waited, end:"captain"|"stay", back, returned, flagAsked} */
(function(root){
"use strict";
const FRUIT="어둠어둠 열매";
const P=()=>typeof p!=="undefined"?p:null;
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const read=x=>x?.flags?.darkPath||{};
const state=x=>{x.flags||={};return x.flags.darkPath||={step:0,lean:0};};
const group=x=>/해군|사이퍼 폴/.test(x.status||"")?"정부":["해적","혁명군","천룡인"].includes(x.status)?x.status:"민간";
const holy=x=>x.place?.name==="마리조아"||x.place?.name==="성지 마리조아"||/마리조아/.test(x.place?.name||"");
const captain=x=>x.status==="해적"&&(!!x.flags?.ownCrew||x.rankTitle==="선장");
const imu=x=>{try{return !!root.HolyKnights?.isImu?.(x);}catch{return false;}};
const member=x=>{try{return !!root.CompanionDream?.member?.(x);}catch{return false;}};
const free=x=>!!x&&x.fruit===FRUIT&&x.health>0&&x.age>=16&&!x.story&&!x.flags?.storyMode&&!x.flags?.storyFinale?.completed&&!x.flags?.impelDown&&!x.flags?.tokiFuture&&!x.flags?.pendingDeath&&
 !/노예|수감|은퇴자/.test(x.job||"")&&!/노예/.test(x.status||"")&&!x.flags?.retired&&!/라프텔|임펠/.test(x.place?.name||"")&&!x.worldMap?.voyage&&!member(x)&&!imu(x)&&
 (x.flags.darkdarkSagaStage||0)===0;

const unit=()=>{try{return Math.max(300000,Number(annualSalary())||0);}catch{return 600000;}};
const cost=m=>Math.round(unit()*m/1000)*1000;
function apply(e){
 const x=P(),s=state(x);
 if(e.h)x.health+=e.h;if(e.hp)x.happiness+=e.hp;if(e.k)x.knowledge+=e.k;if(e.r)x.reputation+=e.r;if(e.rel)x.relationship+=e.rel;
 if(e.c)x.combat=clamp(x.combat+e.c);if(e.g)gainStanding(e.g);
 if(e.m)x.money=Math.max(0,x.money+cost(e.m));
 if(e.lean)s.lean=(s.lean||0)+e.lean;
 if(e.set)Object.assign(s,e.set);
 if(e.mem)mem(e.mem);
 if(e.log)log(e.log);
 if(e.fight){const win=battle({foe:HUNTERS,base:e.fight.base,loseHp:[8,18]});apply(win?e.fight.win:e.fight.lose);}
 if(e.sail)sail();
 if(e.flag)x.flags.darkdarkSagaStage=1,x.flags.sagaNextAge=x.age+2;
}
const HUNTERS="도망자를 쫓는 사냥꾼 무리";
/* 선장이 된다: 끌어올린 검은 배를 타고, 그늘에서 만난 항해사가 첫 동료가 된다 */
function sail(){
 const x=P(),s=state(x),before=x.vessel;
 if(typeof FactionEnemies!=="undefined"&&FactionEnemies.servingCP(x))root.CipherPol?.defect(false);
 if(becomeCaptain("어둠에 물든 검은 돛 아래 ")===false)return;
 if(s.ship==="raise"&&x.vessel&&x.vessel!==before){x.vessel=makeVessel("캐러벨","검은 돛");x.vessel.crew=3;x.ship=x.vessel.name;}
 if(s.crew){
  const n=makeNpc({role:"동료",age:Math.max(20,Math.min(45,x.age+6)),aff:"해적",job:"항해사",power:38,rel:s.crew>1?76:64});
  registerCompanionNpc(n,"어둠에 숨었던 항해사");log(n.name+ga(n.name)+" 검은 돛의 항해사로 배에 오름");
 }
 s.end="captain";x.flags.darkdarkSagaStage=1;x.flags.sagaNextAge=x.age+2;achieve("검은 돛의 선장");
}

/* 선택지: [제목, 설명, 효과, {chance, e}] · by 는 신분별로 하나 더 붙는 선택지 */
const EV=[
{id:"night",title:"등불을 삼킨 밤",
 body:x=>"잠결에 뻗은 손끝에서 어둠이 흘러나와 "+(holy(x)?"성지의":"거리의")+" 등불을 하나씩 삼킵니다. 담장도 수레도 소리 없이 가라앉습니다. 놀란 사람들이 횃불을 들고 뛰어나오고, 어둠은 배고픈 짐승처럼 당신의 발밑에서 다음 명령을 기다립니다.",
 choices:[
  ["어둠을 끝까지 풀어 본다","힘을 알게 되지만 몸이 상한다",{c:5,h:-7,lean:1,log:"어둠어둠 열매의 어둠을 끝까지 풀어 봄",t:"용기"}],
  ["삼킨 것을 모두 돌려준다","마음을 얻지만 값을 치른다",{rel:6,m:-.1,mem:"어둠이 도로 뱉은 등불",log:"어둠이 삼킨 것을 주인들에게 돌려줌",t:"선량"}]],
 by:{
  해적:["내가 한 일이라고 외친다","이름은 서지만 등을 돌린다",{g:5,r:4,rel:-5,lean:1,log:"거리를 삼킨 어둠이 자기 짓이라고 외침",t:"야심"}],
  정부:["사고였다고 보고한다","자리는 지키지만 마음이 무겁다",{g:5,k:3,hp:-5,log:"어둠이 번진 밤을 사고로 보고함",t:"신중"}],
  혁명군:["어둠을 숨을 곳으로 써 본다","쓸모를 찾지만 밤을 새운다",{g:5,k:3,h:-5,log:"어둠 속에 사람을 숨기는 법을 익힘",t:"신중"}],
  천룡인:["시종들의 입을 막는다","소문은 막지만 두려움을 산다",{g:5,k:2,rel:-5,log:"어둠이 번진 밤을 시종들에게 함구시킴",t:"야심"}],
  민간:["모르는 일이라고 잡아뗀다","조용히 넘어가지만 잠을 설친다",{k:5,hp:-5,log:"어둠이 번진 밤을 모르는 일이라고 함",t:"신중"}]}},
{id:"three",title:"그늘로 찾아든 세 사람",
 body:x=>"어둠의 소문을 듣고 세 사람이 찾아옵니다. 배를 잃은 항해사, 이름을 지운 의사, 주인에게서 도망친 소년입니다. \"어둠은 누구의 얼굴도 묻지 않는다고 들었습니다.\" 등 뒤에서는 사냥꾼들의 발소리가 가까워집니다."+({정부:" 제복을 입은 당신에게는 위험한 부탁입니다.",천룡인:" 소년은 당신의 옷차림을 보고 몸을 떱니다."}[group(x)]||""),
 choices:[
  ["세 사람을 어둠에 숨긴다","모두 살리지만 몸이 버텨야 한다",{rel:6,h:-5,lean:1,set:{crew:3},mem:"어둠 속의 세 숨소리",log:"쫓기던 세 사람을 어둠 속에 숨겨 줌",t:"선량"},{chance:.25,e:{h:-8,log:"어둠을 너무 오래 붙들다 쓰러짐"}}],
  ["사냥꾼들 앞을 막아선다","이기면 이름을 얻지만 위험하다",{lean:1,t:"용기",fight:{base:.15,win:{r:6,c:3,set:{crew:3},log:"세 사람을 쫓던 사냥꾼들을 어둠으로 물리침"},lose:{hp:-4,set:{crew:1},log:"사냥꾼들에게 밀려 항해사만 겨우 지켜 냄"}}}],
  ["여비를 쥐여 떠나보낸다","엮이지 않지만 돈과 잠을 잃는다",{m:-.15,k:4,hp:-3,set:{crew:0},log:"쫓기던 세 사람에게 여비를 주어 보냄",t:"신중"}]]},
{id:"wreck",title:"가라앉은 검은 배",
 body:x=>(read(x).crew?"그늘에 숨었던 항해사가":"여비를 받아 떠났던 항해사가 돌아와")+" "+(holy(x)?"붉은 대륙 아래의":"먼")+" 바다 한 곳을 짚습니다. 폭풍에 가라앉은 검은 배가 잠든 자리입니다. 열매를 먹은 당신은 헤엄칠 수 없지만, 어둠은 바닥까지 내려가 무엇이든 끌어당깁니다. 깊은 물 밑에서 돛대가 삐걱거립니다.",
 choices:[
  ["배를 통째로 끌어올린다","큰 배를 건지지만 크게 앓는다",{c:4,h:-12,lean:1,set:{ship:"raise"},log:"바다 밑의 검은 배를 어둠으로 끌어올림",t:"용기"}],
  ["값나가는 뱃짐만 건진다","한몫 잡지만 항해사가 실망한다",{m:.6,rel:-5,set:{ship:"cargo"},log:"가라앉은 검은 배에서 뱃짐만 건짐",t:"야심"}],
  ["선원들의 유품을 건진다","가족은 울며 웃지만 돈이 든다",{rel:7,m:-.15,h:-3,set:{ship:"rest"},mem:"바다 밑에서 올라온 이름표",log:"가라앉은 배의 유품을 가족들에게 돌려보냄",t:"선량"}]]},
{id:"sail",title:"검은 돛 아래의 빈자리",
 body:x=>{const s=read(x);return (s.ship==="raise"?"끌어올린 검은 배가 말끔히 고쳐져 물가에 떠 있습니다. ":"항해사가 낡은 배 한 척을 구해 물가에 대어 놓았습니다. ")+"키도 밧줄도 잡은 사람이 있는데 뱃머리만 비어 있습니다. 아무도 그 자리를 권하지 않습니다. 당신의 어둠이 먼저 갑판으로 흘러가 돛을 검게 물들입니다. "+
  ({해적:"이 배에 오르면 더는 남의 깃발 아래 있을 수 없습니다.",정부:"이 배에 오르면 제복은 다시 입을 수 없습니다.",혁명군:"동지들은 말없이 당신의 대답을 기다립니다.",천룡인:"이 배에 오르면 성지의 문은 다시 열리지 않습니다.",민간:"이 배에 오르면 평범한 아침은 다시 오지 않습니다."}[group(x)]);},
 choices:x=>[
  ["빈 뱃머리에 올라선다","해적 선장이 되고 지금의 일을 버린다",{sail:true,hp:4,rel:-4,mem:"검게 물든 첫 돛",t:"야심"}],
  ["돛에서 어둠을 거둔다","지금의 삶을 지키고 배를 떠나보낸다",{c:6,hp:-6,set:{end:"stay"},mem:"어둠 없이 떠난 흰 돛",log:"검은 돛에 오르지 않고 어둠을 다스리며 살기로 함",t:"신중"}],
  ...(read(x).waited?[]:[["조금만 더 기다려 달라 한다","생각할 틈을 얻지만 믿음이 깎인다",{k:4,rel:-5,set:{waited:true},log:"검은 돛의 출항을 두 해 미룸",t:"신중"}]])]},
];
const BY=Object.fromEntries(EV.map((e,i)=>[e.id,i]));

// 게임은 run의 글자를 읽어 "결과가 갈림"을 표시하므로, 위험이 있는 선택지만 난수를 쓰는 함수로 만든다
const make=(list,ok,close)=>list.map(([title,desc,e,risk])=>{const go=()=>{const x=P();if(!ok(x))return false;close(x);apply(e);return true;};return {title,desc:desc+(e.fight?oddsText(e.fight.base):""),_pe:{traits:[e.t]},
 ...(e.m<0?{_lock:()=>P().money<-cost(e.m)?"돈이 모자랍니다.":""}:{}),
 run:risk?()=>{if(go()&&Math.random()<risk.chance)apply(risk.e);}:()=>{go();}};});
const wrap=(key,title,body,list,ok,close,more)=>{const g=group(P()),fit=q=>ok(q)&&group(q)===g;return {key,title,body,major:true,cooldown:99,minAge:16,tags:["pirate"],callbackValid:()=>fit(P()),choices:make(list,fit,close),...more};};

const ready=(i,x)=>free(x)&&!captain(x)&&!read(x).end&&(read(x).step||0)===i&&i<EV.length&&x.age>=(read(x).next??16);
function scene(i){
 const x=P(),e=EV[i],base=typeof e.choices==="function"?e.choices(x):e.choices;
 return wrap("dkp_"+e.id,e.title,e.body(x),e.by?[...base,e.by[group(x)]]:base,q=>ready(i,q),q=>{
  const s=state(q),last=e.id==="sail";if(!last)s.step=i+1;
  s.next=q.age+(last?2:1+hash(q.birthYear+"|"+e.id)%2);if(last)s.back=q.age+6+hash(q.birthYear+"|"+q.age)%3;
 },{essential:true,...(i<2?{tags:[]}:{})}); // 전용 루트라 한 해 사건 수 제한에 밀리지 않게 한다(단계는 state로 닫는다)
}
/* 거절한 뒤 6~8년: 떠났던 배가 한 번 돌아온다 */
const backOk=x=>free(x)&&!captain(x)&&read(x).end==="stay"&&!read(x).returned&&x.age>=(read(x).back??Infinity);
const back=()=>wrap("dkp_return","돌아온 검은 돛","오래전 떠나보낸 배가 너덜너덜한 돛을 달고 돌아왔습니다. 세 사람은 여러 바다를 떠돌았지만 끝내 뱃머리를 채우지 못했다고 합니다. 소년은 어느새 어른이 되어 키를 잡고 있습니다. 당신의 그림자가 오랜만에 돛을 향해 길게 늘어납니다.",[
  ["이번에는 뱃머리에 선다","해적 선장이 되고 지금의 일을 버린다",{sail:true,hp:5,rel:-5,mem:"늦게 오른 뱃머리",t:"용기"}],
  ["배를 고쳐 다시 보낸다","마지막 작별이 되고 돈이 든다",{m:-.3,rel:7,hp:4,mem:"멀어지는 흰 돛",log:"돌아온 배를 고쳐 세 사람을 다시 떠나보냄",t:"선량"}],
  ["그들의 항해를 글로 남긴다","배움이 되지만 부러움이 남는다",{k:6,hp:-5,log:"떠돌던 세 사람의 항해를 글로 남김",t:"신중"}]],
 backOk,x=>{state(x).returned=x.age;},{essential:true});
/* 이미 자기 해적단이 있는 선장: 해적단을 다시 만들지 않고, 어둠을 깃발로 삼을지만 고른다 */
const flagOk=x=>free(x)&&captain(x)&&!read(x).flagAsked&&x.age>=(read(x).next??16);
const flag=()=>wrap("dkp_flag","깃발까지 번진 어둠","갑판에서 새어 나온 어둠이 돛대를 타고 올라 "+(P().crew||"해적단")+"의 깃발을 검게 물들입니다. 선원들은 숨을 죽이고 당신을 봅니다. 이 어둠은 다른 이의 능력까지 끌어당깁니다. 손을 뻗으면 바다의 정점까지 닿을 것만 같습니다.",[
  ["어둠을 깃발로 삼는다","남의 힘을 노리지만 선원이 두려워한다",{g:7,rel:-6,flag:true,set:{end:"captain"},log:"어둠을 해적단의 깃발로 삼아 바다의 정점을 노리기로 함",t:"야심"}],
  ["어둠을 배 밑에 가둔다","선원은 안심하지만 야망을 접는다",{rel:7,c:3,hp:-5,set:{end:"stay",returned:true},log:"어둠을 배 밑에 가두고 지금의 항해를 지키기로 함",t:"신중"}]],
 flagOk,x=>{state(x).flagAsked=x.age;},{essential:true});

function offer(x=P()){
 if(!free(x))return null;
 if(flagOk(x))return flag();
 if(backOk(x))return back();
 const i=read(x).step||0;return ready(i,x)?scene(i):null;
}
function restore(key){
 const x=P(),k=String(key).replace(/^dkp_/,"");if(!free(x))return null;
 if(k==="return")return backOk(x)?back():null;
 if(k==="flag")return flagOk(x)?flag():null;
 return Object.hasOwn(BY,k)&&ready(BY[k],x)?scene(BY[k]):null;
}
// 해적이 되지 않고 지금의 삶을 지키기로 고른 사람
const declined=(x=P())=>x?.fruit===FRUIT&&read(x).end==="stay";
function summary(x=P()){
 if(x?.fruit!==FRUIT||x.story)return "";
 const s=read(x),e=s.end;
 if(e)return e==="stay"?"어둠의 길: 어둠을 다스리며 삶":"";
 return s.step?"어둠의 길 "+Math.min(s.step,EV.length)+"/"+EV.length:"";
}
/* ── 선장이 된 뒤의 어둠어둠 이야기(index.html darkDarkSagaScene)를 해적이 아닐 때 읽는 글 ──
 * 이야기는 신분과 상관없이 이어지고 글만 바뀐다. 해적이면 원래 글을 쓴다. 글은 화면에 나올 때의 신분으로 고른다. */
const WIN=" 이긴다면 그 열매의 힘까지 끌어당길 수 있습니다.";
const SAGA={
 darkdark_luffy_meet:{
  정부:{body:"항구를 살피던 중 밀짚모자를 쓴 루피와 마주쳤습니다. 루피는 당신의 차림을 보고도 달아나지 않고 배가 고프다며 웃습니다. 붙잡아야 할 상대인데도 발밑의 어둠은 이상하게 조용합니다. 두 사람의 길은 언젠가 다시 교차할 것 같습니다."},
  혁명군:{body:"사람들 틈에서 소식을 모으던 항구에서 밀짚모자를 쓴 루피와 마주쳤습니다. 루피는 당신이 누구인지 묻지도 않고 배가 고프다며 웃습니다. 거창한 말 없이도 사람을 끌어당기는 웃음입니다. 두 사람의 길은 언젠가 다시 교차할 것 같습니다."},
  천룡인:{body:"하계의 항구를 둘러보던 중 밀짚모자를 쓴 루피와 마주쳤습니다. 루피는 당신의 옷차림을 보고도 고개를 숙이지 않고 배가 고프다며 웃습니다. 수행원들이 술렁이지만 이상하게 화가 나지 않습니다. 두 사람의 길은 언젠가 다시 교차할 것 같습니다."},
  민간:{body:"볼일이 있어 들른 항구에서 밀짚모자를 쓴 루피와 마주쳤습니다. 루피는 오랜 이웃을 만난 것처럼 배가 고프다며 웃고 떠듭니다. 당신이 어둠을 품고 산다는 것은 까맣게 모르는 얼굴입니다. 두 사람의 길은 언젠가 다시 교차할 것 같습니다."}},
 darkdark_ace_battle:{
  정부:{body:"불꽃을 다루는 이글이글 열매 능력자가 당신이 탄 군함의 앞을 막아섭니다. 부하들의 총탄은 불길을 그대로 지나갑니다. 저 불을 삼킬 수 있는 것은 당신의 어둠뿐입니다."+WIN},
  혁명군:{body:"동지들이 숨은 창고로 불길이 번집니다. 불꽃을 다루는 이글이글 열매 능력자가 당신의 어둠을 보고 길을 막았습니다. 동지들이 빠져나갈 시간을 벌려면 누군가 저 불을 삼켜야 합니다."+WIN},
  천룡인:{body:"수행원들이 불길에 놀라 흩어집니다. 불꽃을 다루는 이글이글 열매 능력자가 당신을 똑바로 노려봅니다. 천룡인이라는 이름도 이 불길 앞에서는 방패가 되지 않습니다. 남은 것은 발밑의 어둠뿐입니다."+WIN},
  민간:{body:"어둠을 부리는 사람이 있다는 소문을 듣고 이글이글 열매 능력자가 찾아왔습니다. 그저 평범하게 살고 있다는 말에도 불꽃은 잦아들지 않습니다. 그 어둠을 그냥 지나칠 수 없다고 합니다."+WIN}},
 darkdark_impel_down:{
  정부:{title:"임펠 다운의 폭동",body:"해저 감옥 임펠 다운에서 죄수들이 폭동을 일으켰습니다. 지원을 나온 당신은 무너진 층마다 어둠을 풀어 달아나는 죄수들을 끌어당깁니다. 가장 깊은 층의 죄수들마저 입을 다뭅니다. 당신의 어둠은 철창보다 무거웠습니다.",
   summary:"임펠 다운의 폭동을 어둠으로 진압함",e:{r:10,c:5,g:8,log:"임펠 다운의 폭동을 어둠으로 진압함"},news:x=>x.name+", 임펠 다운 폭동 진압"},
  혁명군:{title:"임펠 다운 구출 작전",body:"혁명군은 해저 감옥 임펠 다운에 갇힌 동지들을 구하기로 합니다. 당신의 어둠이 등불과 감시의 눈을 삼키는 동안 동지들이 하나씩 철창을 빠져나옵니다. 깊은 층의 죄수들이 불렀지만, 그 문은 끝내 열지 않았습니다.",
   summary:"임펠 다운에서 갇힌 동지들을 구해 냄",e:{rel:4,c:5,g:10,log:"임펠 다운에서 갇힌 동지들을 구해 냄"},news:()=>"임펠 다운에서 죄수 여럿이 사라짐"},
  천룡인:{title:"임펠 다운 시찰",body:"당신은 해저 감옥 임펠 다운을 둘러보겠다고 나섭니다. 가장 깊은 층에서 등불이 꺼지자, 오래 갇힌 죄수들이 당신의 어둠을 알아보고 무릎을 꿇습니다. 천룡인의 옷보다 발밑의 그림자를 더 두려워하는 눈입니다.",
   summary:"임펠 다운의 죄수들을 어둠으로 굴복시킴",e:{r:5,c:5,g:8,log:"임펠 다운의 죄수들을 어둠으로 굴복시킴"}},
  민간:{title:"임펠 다운의 보급선",body:"억울하게 끌려간 이웃을 찾아 당신은 해저 감옥 임펠 다운으로 가는 보급선에 숨어듭니다. 어둠이 등불과 발소리를 삼키는 동안 이웃의 손을 잡고 빠져나옵니다. 등 뒤에서는 깊은 층의 죄수들이 당신의 어둠을 부릅니다.",
   summary:"임펠 다운에서 억울한 이웃을 몰래 데려옴",e:{rel:8,c:5,g:5,log:"임펠 다운에서 억울한 이웃을 몰래 데려옴"}}},
 darkdark_whitebeard_battle:{
  정부:{body:"세계를 뒤흔드는 흔들흔들 열매의 능력자가 군함의 앞길을 가로막습니다. 주먹 한 번에 바다가 기울고 부하들이 갑판에 나뒹굽니다. 물러설 곳이 없는 당신은 어둠을 두르고 앞으로 나섭니다."+WIN},
  혁명군:{body:"동지들을 태운 배가 남의 바다를 지나다 멈춰 섭니다. 세계를 뒤흔드는 흔들흔들 열매의 능력자가 허락 없이는 지나갈 수 없다며 앞을 막았습니다. 동지들을 보내려면 당신이 남아야 합니다."+WIN},
  천룡인:{body:"세계를 뒤흔드는 흔들흔들 열매의 능력자가 당신의 호화로운 배를 한 손으로 멈춰 세웁니다. 호위들은 벌써 바다로 달아났습니다. 처음으로 아무도 당신의 앞을 지켜 주지 않습니다. 어둠만이 곁에 남았습니다."+WIN},
  민간:{body:"당신이 탄 여객선이 갑자기 크게 기울어집니다. 세계를 뒤흔드는 흔들흔들 열매의 능력자가 배 안의 어둠을 알아보고 길을 막았습니다. 겁에 질린 승객들이 하나둘 당신의 등 뒤로 숨습니다."+WIN}},
 darkdark_law_battle:{
  정부:{body:"공간을 잘라내는 수술수술 열매 능력자가 군함을 반으로 갈라놓습니다. 부하들은 제자리를 잃고 떠다니고 쏘아 올린 포탄은 되돌아옵니다. 저 공간을 끌어당겨 멈출 수 있는 것은 당신의 어둠뿐입니다."+WIN},
  혁명군:{body:"기밀문서를 찾아 숨어든 건물에서 수술수술 열매 능력자와 마주쳤습니다. 같은 문서를 노리던 그는 공간을 잘라 당신과 동지들을 떼어 놓습니다. 문서도 퇴로도 이제 그의 손안에 있습니다."+WIN},
  천룡인:{body:"천룡인을 곱게 보지 않는 수술수술 열매 능력자가 당신의 길을 막아섭니다. 공간이 잘려 나가고 호위들의 검이 소리 없이 땅에 놓입니다. 그는 당신의 옷이 아니라 어둠을 살핍니다."+WIN},
  민간:{body:"공간을 잘라내는 수술수술 열매 능력자가 한밤중에 당신의 문 앞에 섰습니다. 위험한 어둠을 그냥 둘 수 없다고 합니다. 집 안의 물건들이 하나둘 떠올라 자리를 바꾸고, 도망칠 길마저 사라집니다."+WIN}},
 darkdark_luffy_battle:{
  정부:{body:"밀짚모자 루피가 군함 위로 홀로 뛰어올랐습니다. 붙잡힌 친구를 돌려 달라고 외칩니다. 오래전 항구에서 웃던 얼굴은 어디에도 없습니다. 당신의 어둠이 갑판을 덮고, 부하들은 숨을 죽인 채 물러섭니다."+WIN},
  혁명군:{body:"당신의 어둠에 대한 소문이 밀짚모자 루피에게 닿았습니다. 루피는 남의 힘을 빼앗아 얻는 자유는 싫다며 주먹을 쥡니다. 오래전 항구에서 웃던 얼굴은 어디에도 없고, 동지들은 아무도 끼어들지 못합니다."+WIN},
  천룡인:{body:"밀짚모자 루피가 호위들을 날려 보내고 당신 앞에 섰습니다. 천룡인에게 주먹을 쥐면서도 조금도 망설이지 않는 얼굴입니다. 오래전 항구에서 웃던 모습은 어디에도 없습니다. 발밑의 어둠이 먼저 몸을 일으킵니다."+WIN},
  민간:{body:"밀짚모자 루피가 당신을 찾아왔습니다. 당신의 어둠이 친구를 다치게 했다며 주먹을 쥡니다. 오래전 항구에서 웃던 얼굴은 어디에도 없습니다. 평범하게 살아온 날들이 발밑으로 소리 없이 가라앉습니다."+WIN}},
};
const sagaText=(key,x=P())=>SAGA[key]?.[group(x)]||null;
function dress(s){
 if(!s||!SAGA[s.key])return s;
 const key=s.key,own={title:s.title,body:s.body,summary:s.summary},effect=s.effect;
 for(const k of Object.keys(own))if(own[k])Object.defineProperty(s,k,{configurable:true,enumerable:true,get:()=>sagaText(key)?.[k]||own[k],set:v=>{own[k]=v;}});
 if(effect)s.effect=function(){const x=P(),t=sagaText(key);if(!t?.e)return effect.apply(this,arguments);x.flags.darkdarkSagaStage=4;apply(t.e);if(t.news)addNews(t.news(x));};
 return s;
}
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{const s=typeof yearTune==="undefined"||yearTune>=16?offer():null;if(s&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){console.warn("Dark captain",e);}return r;};
}
root.DarkCaptain={EV,SAGA,sagaText,dress,offer,restore,scene,back,flag,group,free,captain,declined,summary};
})(globalThis);
