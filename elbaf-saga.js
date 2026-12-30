/* 엘바프 연속 이야기(일반 모드, 게임 창작): 거인 청년 토르빅과의 인연 → 마을과 아이들 지키기 → 쇠사슬에 묶인 로키를 둘러싼 선택.
 * - 엘바프·엘바프 항구에 있을 때 한 해에 한 단계씩 7단계(EV). 신분(해적·해군·혁명군·민간)마다 세 번째 선택지와 결과가 다르다.
 * - 5단계의 선택(fate: free 풀어 줌 · guard 지킴 · trial 재판)이 6·7단계의 글을 바꾼다.
 * - 섬을 떠났으면 토르빅의 배가 두 번까지 데리러 온다(elb_call_1·2). 끝난 뒤 6~10년에 편지가 한 번 온다(elb_letter).
 * - 로키의 죄와 앞날은 원작이 아니라 이 게임의 가상 전개다. 원작 소식과 다른 사건의 로키에는 손대지 않는다.
 * 장면을 고를 때 난수를 쓰지 않는다. 키 접두사 elb_ 로 복원한다.
 * 옛 저장의 올해(yearTune 11 미만)를 다시 만들 때는 넣지 않는다(그해의 난수 순서를 지킴).
 * 상태: p.flags.elbafSaga = {step, last, kids, heard, fate, night, end:{age,fate}, calls, letter}. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const read=x=>x?.flags?.elbafSaga||{};
const state=x=>{x.flags||={};return x.flags.elbafSaga||={step:0};};
const HOME=["엘바프","엘바프 항구"];
const at=x=>HOME.includes(x.place?.name)&&!x.worldMap?.voyage;
const group=x=>["해적","해군","혁명군"].includes(x.status)?x.status:"민간";
const giant=x=>/거인족/.test(x.race||"");
const self=(x,id)=>{try{return !!root.CanonLife?.isSelf?.(x,id);}catch{return false;}};
// 로키의 혈육(고대 거인족·엘바프 왕족)과 로키 자신에게는 맞지 않는 이야기다
const free=x=>!!x&&x.health>0&&x.age>=16&&!x.story&&!x.flags?.storyMode&&!x.flags?.storyFinale?.completed&&!x.flags?.impelDown&&!x.flags?.tokiFuture&&!x.flags?.pendingDeath&&
 !/노예|수감/.test(x.job||"")&&!/노예|천룡인|사이퍼 폴/.test(x.status||"")&&x.race!=="고대 거인족"&&!(x.family==="왕족"&&giant(x))&&!self(x,"loki");

const unit=()=>{try{return Math.max(300000,Number(annualSalary())||0);}catch{return 600000;}};
const cost=m=>Math.round(unit()*m/1000)*1000;
function apply(e){
 const x=P();
 if(e.h)x.health+=e.h;if(e.hp)x.happiness+=e.hp;if(e.k)x.knowledge+=e.k;if(e.r)x.reputation+=e.r;if(e.rel)x.relationship+=e.rel;
 if(e.c)x.combat=clamp(x.combat+e.c);if(e.g)gainStanding(e.g);
 if(e.m)x.money=Math.max(0,x.money+cost(e.m));
 for(const [n,v] of Object.entries(e.s||{}))sk(n,v);
 if(e.set)Object.assign(state(x),e.set);
 if(e.f)x.flags[e.f]=true;
 if(e.mem)mem(e.mem);
 if(e.log)log(e.log);
 const by=e.by?.[group(x)];if(by)apply(by); // 같은 선택도 신분에 따라 결과가 다르다
 if(e.sail)sail();
 if(e.fight)night(battle({foe:HUNTERS,base:e.fight.base,loseHp:[10,24]}),e.fight);
}
const HUNTERS="거인 아이를 노리는 사냥꾼 무리";
function night(win,f){state(P()).night=win?"win":"lose";apply(win?f.win:{hp:-6,rel:-2,log:"사냥꾼들에게 밀려 토르빅이 크게 다침"});}

/* 선택지: [제목, 설명, 효과, {chance, e}] · 효과의 t는 성향 · 네 번째 묶음은 신분별 세 번째 선택지 */
const EV=[
{id:"friend",title:"부러진 노를 안은 거인",
 body:x=>"엘바프의 바닷가에서 젊은 거인 토르빅이 부러진 노를 안고 앉아 있습니다. 첫 항해를 앞두고 겁이 났지만 전사들에게는 차마 말하지 못했다고 합니다. "+(giant(x)?"그는 같은 거인인 당신에게만은":"그는 바깥에서 온 당신에게만은")+" 비밀을 지켜 달라고 고개를 숙입니다.",
 choices:[
  ["노를 함께 고친다","솜씨가 늘지만 손이 부르튼다",{s:{제작:5},rel:3,h:-4,log:"거인 토르빅의 부러진 노를 함께 고침",t:"용기"}],
  ["겁나던 날을 들려준다","마음을 얻지만 체면이 깎인다",{rel:7,r:-3,mem:"거인에게 털어놓은 겁",log:"토르빅에게 자신이 겁나던 날을 들려줌",t:"선량"}]],
 by:{
  해적:["해적의 첫 항해를 들려준다","이름은 서지만 전사들이 싫어한다",{g:5,hp:3,rel:-2,log:"토르빅에게 해적의 첫 항해를 들려줌",t:"야심"}],
  해군:["군함의 항해법을 가르친다","공이 되지만 밤을 새운다",{g:4,k:3,h:-4,log:"토르빅에게 군함의 항해법을 가르침",t:"신중"}],
  혁명군:["바깥의 싸움을 알려 준다","뜻은 통하지만 마음이 무겁다",{g:5,k:2,hp:-4,log:"토르빅에게 바깥세상의 싸움을 알려 줌",t:"신중"}],
  민간:["새 노의 값을 치러 준다","고마워하지만 돈이 든다",{m:-.12,rel:5,hp:3,log:"토르빅에게 새 노를 사 줌",t:"선량"}]}},
{id:"school",title:"바다를 모르는 학당",
 body:()=>"토르빅이 당신을 마을 학당으로 데려갑니다. 창 쓰는 법만 배운 거인 아이들은 수평선 너머에 무엇이 있는지 모릅니다. 선생님은 바깥을 아는 당신에게 하루 수업을 맡깁니다. 스무 쌍의 커다란 눈이 당신을 내려다봅니다.",
 choices:[
  ["바닥에 바다 지도를 그린다","길을 가르치지만 허리가 아프다",{k:4,s:{항해술:4},h:-3,set:{kids:"map"},mem:"학당 바닥의 바다 지도",log:"거인 아이들에게 바다 지도를 그려 줌",t:"신중"}],
  ["아이들의 이야기를 듣는다","가까워지지만 수업은 뒤죽박죽이다",{rel:6,hp:3,r:-3,set:{kids:"talk"},mem:"스무 거인 아이의 수다",log:"거인 아이들의 이야기를 하루 종일 들음",t:"선량"}]],
 by:{
  해적:["해적의 두 얼굴을 말한다","정직하지만 겁먹는 아이도 있다",{r:4,g:3,rel:-3,set:{kids:"pirate"},log:"거인 아이들에게 해적의 두 얼굴을 말해 줌",t:"용기"}],
  해군:["법이 왜 필요한지 묻는다","생각은 깊어지지만 지루해한다",{g:5,k:2,rel:-3,set:{kids:"law"},log:"거인 아이들에게 법이 왜 필요한지 물음",t:"신중"}],
  혁명군:["빼앗긴 마을을 이야기한다","눈을 뜨게 하지만 웃음이 그친다",{g:6,hp:-5,set:{kids:"free"},log:"거인 아이들에게 빼앗긴 마을을 이야기함",t:"용기"}],
  민간:["먹고사는 일을 보여 준다","손재주가 늘지만 몸이 고되다",{s:{제작:4,요리:3},r:2,h:-4,set:{kids:"work"},log:"거인 아이들에게 바깥의 일을 보여 줌",t:"용기"}]}},
{id:"dam",title:"학당 위의 금 간 둑",
 body:x=>"눈이 한꺼번에 녹아 산 위의 둑에 금이 갔습니다. 바로 아래 학당에는 아직 아이들이 있습니다. "+(giant(x)?"어른들은 사냥을 나가 마을이 비었고,":"거인들의 손은 너무 커서 갈라진 틈에 들어가지 않고,")+" 물줄기는 점점 굵어집니다. 토르빅이 하얗게 질린 얼굴로 당신을 돌아봅니다.",
 choices:[
  ["갈라진 틈을 몸으로 막는다","둑은 버티지만 크게 다칠 수 있다",{c:5,r:5,h:-5,f:"f_elb_dam",log:"엘바프의 금 간 둑을 몸으로 막음",t:"용기"},{chance:.3,e:{h:-9,log:"무너진 돌에 어깨를 깔림"}}],
  ["아이들부터 업어 나른다","모두 살지만 학당이 물에 잠긴다",{rel:7,h:-5,hp:-1,mem:"등에 업힌 거인 아이",log:"둑이 터지기 전에 학당 아이들을 옮김",t:"선량"}]],
 by:{
  해적:["닻과 밧줄로 둑을 묶는다","솜씨가 늘지만 장비를 잃는다",{s:{항해술:6},r:4,m:-.12,log:"닻과 밧줄로 엘바프의 둑을 묶어 버팀",t:"야심"}],
  해군:["마을 사람을 줄 세워 이끈다","공이 되지만 원망도 듣는다",{g:7,k:2,rel:-3,log:"마을 사람들을 지휘해 엘바프의 둑을 지킴",t:"신중"}],
  혁명군:["밭 쪽으로 물길을 튼다","아이는 살지만 밭을 잃는다",{g:5,k:4,rel:-4,log:"물길을 밭으로 돌려 엘바프의 학당을 지킴",t:"신중"}],
  민간:["항구의 자루를 몽땅 사 온다","둑은 막히지만 주머니가 빈다",{m:-.3,rel:5,r:4,log:"항구의 자루를 모두 사서 엘바프의 둑을 막음",t:"선량"}]}},
{id:"chain",title:"쇠사슬 아래의 목소리",tags:["Loki"],
 body:()=>"학당 아이 하나가 사라졌습니다. 발자국은 쇠사슬에 묶인 왕자 로키의 앞에서 끝납니다. 아버지인 선왕을 해쳤다는 소문이 따라다니는 이입니다. 아이는 그의 옛이야기를 듣다 잠들었고, 로키는 당신을 보며 낮게 웃습니다.",
 choices:[
  ["로키의 말을 끝까지 듣는다","몰랐던 것을 알지만 잠을 설친다",{k:6,hp:-4,set:{heard:true},log:"쇠사슬에 묶인 로키의 말을 끝까지 들음",t:"신중"}],
  ["잠든 아이를 안고 나온다","아이는 지키지만 답은 못 듣는다",{rel:6,h:-2,mem:"쇠사슬 옆에서 잠든 아이",log:"로키 앞에서 잠든 아이를 데리고 나옴",t:"선량"}]],
 by:{
  해적:["해적으로서 이름을 댄다","배짱은 통하지만 혼쭐이 난다",{g:6,r:4,h:-6,set:{heard:true},log:"쇠사슬에 묶인 로키에게 해적으로서 이름을 댐",t:"용기"}],
  해군:["그의 말을 조서로 남긴다","기록은 남지만 로키가 비웃는다",{g:5,k:4,hp:-4,set:{heard:true},log:"쇠사슬에 묶인 로키의 말을 조서로 남김",t:"신중"}],
  혁명군:["누가 그를 묶었는지 묻는다","실마리를 얻지만 의심받는다",{g:5,k:4,r:-5,set:{heard:true},log:"로키에게 누가 쇠사슬을 채웠는지 물음",t:"용기"}],
  민간:["가진 빵을 나누어 놓는다","조금 웃지만 마을이 수군댄다",{hp:6,rel:3,r:-4,log:"쇠사슬에 묶인 로키에게 빵을 나누어 줌",t:"선량"}]}},
{id:"key",title:"주인을 잃은 열쇠",tags:["Loki"],
 body:x=>"폭풍이 지나간 아침, 쓰러진 보초의 품에서 로키의 쇠사슬 열쇠가 굴러 나옵니다. "+(read(x).heard?"당신은 로키에게 들은 말을 떠올립니다. ":"당신은 로키 앞에서 잠들었던 아이를 떠올립니다. ")+"토르빅은 그가 아이를 해치지 않았다며 흔들리고, 원로는 그를 풀면 나라가 무너진다고 합니다. 열쇠는 당신의 손에 있습니다.",
 choices:[
  ["열쇠를 로키에게 건넨다","한 사람을 풀지만 마을이 등진다",{hp:5,r:-7,set:{fate:"free"},f:"f_elb_loki_free",log:"로키에게 쇠사슬의 열쇠를 건넴",t:"용기",
   by:{해적:{g:6},해군:{g:-9,k:3},혁명군:{g:8,h:-3},민간:{rel:-4,c:4}}}],
  ["열쇠를 원로에게 돌려준다","마을은 안심하지만 벗이 실망한다",{r:6,rel:-5,set:{fate:"guard"},f:"f_elb_loki_guard",log:"로키의 열쇠를 엘바프의 원로에게 돌려줌",t:"신중",
   by:{해적:{g:-3,k:3},해군:{g:7},혁명군:{g:-5,k:4},민간:{m:.15}}}],
  ["마을에 재판을 열자고 한다","모두의 말을 듣지만 오래 시달린다",{k:5,rel:3,hp:-6,h:-3,set:{fate:"trial"},f:"f_elb_loki_trial",log:"엘바프에 로키의 재판을 열자고 설득함",t:"선량",
   by:{해적:{r:4,g:-2},해군:{g:4},혁명군:{g:4},민간:{r:5}}}]]},
{id:"night",title:"등불을 끈 배들",
 body:x=>"달 없는 밤, 등불을 끈 배들이 엘바프의 해안에 닿습니다. 거인 아이를 잡아 팔려는 사냥꾼들입니다. 전사들은 먼바다에 나가 있고 깨어 있는 이는 토르빅과 당신뿐입니다. "+({free:"어둠 저편에서는 풀려난 로키의 발소리가 땅을 울립니다.",guard:"섬 안쪽에서는 로키가 풀어 달라고 쇠사슬을 흔듭니다.",trial:"재판을 기다리던 로키가 말없이 바다 쪽을 봅니다."}[read(x).fate]||""),
 choices:[
  ["토르빅과 해안을 막아선다","이기면 이름을 얻지만 위험하다",{f:"f_elb_night",t:"용기",fight:{base:.32,win:{r:7,c:3,log:"토르빅과 함께 거인 아이를 노린 사냥꾼을 몰아냄"}}}],
  ["아이들을 산으로 숨긴다","아이는 지키지만 마을이 털린다",{rel:7,h:-4,hp:-3,set:{night:"hide"},mem:"숨죽여 넘은 산길",log:"사냥꾼을 피해 거인 아이들을 산에 숨김",t:"선량"}]],
 by:{
  해적:["사냥꾼의 배를 빼앗는다","한몫 잡지만 크게 싸워야 한다",{t:"야심",fight:{base:.22,win:{m:.6,g:8,hp:2,log:"거인 아이를 노린 사냥꾼의 배를 빼앗음"}}}],
  해군:["해군의 이름으로 체포한다","큰 공이 되지만 크게 싸워야 한다",{t:"용기",fight:{base:.22,win:{g:12,r:4,log:"거인 아이를 노린 사냥꾼들을 체포함"}}}],
  혁명군:["배에 갇힌 이들부터 푼다","여럿을 살리지만 들키면 다친다",{g:9,rel:4,h:-5,set:{night:"win"},log:"사냥꾼의 배에 갇힌 사람들을 풀어 줌",t:"선량"},{chance:.35,e:{h:-9,log:"사냥꾼의 칼에 옆구리를 베임"}}],
  민간:["종을 울려 마을을 깨운다","모두 일어나지만 먼저 노려진다",{r:8,rel:4,h:-4,set:{night:"win"},log:"종을 울려 사냥꾼이 온 것을 알림",t:"용기"},{chance:.35,e:{h:-10,log:"종탑으로 날아온 화살에 맞음"}}]}},
{id:"end",title:"IF 쇠사슬의 끝",tags:["Loki"],
 body:x=>{const s=read(x),n={win:"사냥꾼은 물러갔고 아이들은 모두 무사합니다. ",lose:"토르빅의 상처가 아물 무렵 아이들이 웃음을 되찾습니다. ",hide:"산에서 내려온 아이들이 부서진 마을을 함께 고칩니다. "}[s.night]||"아이들은 모두 무사합니다. ";
  return n+({free:"그날 밤 사냥꾼의 배를 부순 것은 로키였습니다. 그는 고맙다는 말 대신 바다를 봅니다. 마을은 그를 다시 묶을지 두고 갈라졌고, 토르빅은 당신의 뜻을 묻습니다.",
   guard:"쇠사슬에 묶인 로키는 자기가 있었다면 아무도 다치지 않았을 거라 말합니다. 원로도 더는 말을 잇지 못합니다. 토르빅은 이대로 두어도 되겠느냐고 당신에게 묻습니다.",
   trial:"마침내 재판이 열립니다. 선왕이 떠난 날을 본 사람은 많지만 말은 모두 다릅니다. 진실은 끝내 가려지지 않았고, 토르빅은 마지막 말을 당신에게 맡깁니다."}[s.fate]||"토르빅은 로키를 어떻게 해야 할지 당신에게 묻습니다.");},
 choices:[
  ["로키의 편에서 말한다","한 사람을 얻고 여럿을 잃는다",{c:5,hp:6,r:-8,set:{verdict:"loki"},mem:"왕자가 건넨 짧은 인사",log:"IF — 엘바프 사람들 앞에서 로키의 편에 섬",t:"용기"}],
  ["마을의 편에서 말한다","고마움을 얻지만 마음에 남는다",{r:8,rel:4,hp:-7,set:{verdict:"town"},mem:"돌아선 왕자의 등",log:"IF — 엘바프 마을의 편에서 로키를 막음",t:"신중"}]],
 by:{
  해적:["바다로 나가 겨루자고 한다","약속은 남지만 한바탕 얻어맞는다",{g:9,r:5,h:-10,set:{verdict:"sea"},log:"IF — 로키에게 언젠가 바다에서 겨루자고 함",t:"야심"}],
  해군:["본부에 알리지 않기로 한다","섬은 조용하지만 의무를 어긴다",{rel:9,hp:5,g:-8,set:{verdict:"silence"},log:"IF — 엘바프의 일을 해군 본부에 알리지 않음",t:"선량"}],
  혁명군:["마을이 스스로 정하게 한다","뜻을 지키지만 원망을 듣는다",{g:9,k:4,r:-6,set:{verdict:"vote"},log:"IF — 로키의 앞날을 엘바프 사람들에게 맡김",t:"선량"}],
  민간:["아이들에게 먼저 묻는다","어른들이 부끄러워하지만 시끄럽다",{rel:8,r:4,h:-5,set:{verdict:"kids"},log:"IF — 로키의 앞날을 아이들에게 먼저 물음",t:"신중"}]}},
];
const BY=Object.fromEntries(EV.map((e,i)=>[e.id,i]));

// 게임은 run의 글자를 읽어 "결과가 갈림"을 표시하므로, 위험이 있는 선택지만 난수를 쓰는 함수로 만든다
const make=(list,ok,close)=>list.map(([title,desc,e,risk])=>{const go=()=>{const x=P();if(!ok(x))return false;close(x);apply(e);return true;};return {title,desc:desc+(e.fight?oddsText(e.fight.base):""),_pe:{traits:e.t?[e.t]:null},
 ...(e.m<0?{_lock:()=>P().money<-cost(e.m)?"돈이 모자랍니다.":""}:{}),
 run:risk?()=>{if(go()&&Math.random()<risk.chance)apply(risk.e);}:()=>{go();}};});
const wrap=(key,title,body,list,ok,close,more)=>({key,title,body,major:true,cooldown:99,minAge:16,callbackValid:()=>ok(P()),choices:make(list,ok,close),...more});

const ready=(i,x)=>free(x)&&at(x)&&(read(x).step||0)===i&&i<EV.length&&(read(x).last===undefined||x.age>read(x).last);
function scene(i){
 const x=P(),e=EV[i],g=group(x),ok=q=>ready(i,q)&&group(q)===g;
 return wrap("elb_"+e.id,e.title,e.body(x),e.by?[...e.choices,e.by[g]]:e.choices,ok,q=>{
  const s=state(q);s.step=i+1;s.last=q.age;if(e.id==="end"){s.end={age:q.age,due:q.age+6+hash(q.birthYear+"|"+q.age)%5};achieve("엘바프의 거인 친구");}
 },{tags:e.tags||[],keep:true});
}
/* 섬을 떠난 뒤 3년: 토르빅의 배가 데리러 온다 */
const canSail=()=>{try{return voyagePlanEligible();}catch{return false;}};
const CALL=[["토르빅의 첫 배","수평선에 집채만 한 돛이 솟더니 토르빅이 손을 흔듭니다. 드디어 첫 항해에 나선 그가 가장 먼저 찾아온 사람이 당신입니다. 아이들이 바깥에서 온 선생님을 기다린다며, 엘바프까지 태워 주겠다고 합니다."],
 ["아이들이 접은 거인 편지","토르빅의 배가 다시 찾아왔습니다. 이불만 한 편지에는 엘바프 아이들의 삐뚤빼뚤한 글씨가 가득합니다. 쇠사슬에 묶인 왕자를 두고 마을이 시끄럽다며, 토르빅은 당신의 생각을 듣고 싶어 합니다."]];
const callNo=x=>(read(x).step||0)>=4?2:1;
const callOk=n=>x=>{const s=read(x);return free(x)&&!at(x)&&canSail()&&s.step>=1&&s.step<EV.length&&callNo(x)===n&&!(s.calls||[]).includes(n)&&x.age-s.last>=3;};
function call(n){
 const d=CALL[n-1];
 return wrap("elb_call_"+n,d[0],d[1],[
  ["토르빅의 배에 오른다","벗을 다시 보지만 뱃멀미가 심하다",{hp:4,h:-3,log:"토르빅의 배를 타고 엘바프로 떠남",sail:true,t:"용기"}],
  ["답장을 써서 들려 보낸다","마음은 전하지만 만나지 못한다",{rel:4,k:2,hp:-3,log:"토르빅에게 답장을 들려 보냄",t:"신중"}]],callOk(n),
  x=>{const s=state(x);s.calls=[...(s.calls||[]),n];},{keep:true,travel:true});
}
function sail(){const d=(typeof travelPlaces==="function"?travelPlaces():places).find(x=>x.name==="엘바프");if(d)arrive(d);}
/* 이야기가 끝나고 6~10년 뒤의 편지: 학당에서 무엇을 가르쳤는지, 로키를 어떻게 했는지가 돌아온다 */
const KIDS={map:"당신이 바닥에 그린 바다 지도는 아직 학당에 남아 있답니다.",talk:"하루 종일 이야기를 들어 준 선생님을 아이들은 아직 기억한답니다.",pirate:"아이들은 깃발보다 그 아래의 사람을 먼저 보게 되었답니다.",
 law:"아이들은 다투다가도 왜 규칙이 있는지 서로 묻는답니다.",free:"아이들은 빼앗긴 마을 이야기를 이제 동생들에게 들려준답니다.",work:"아이들은 당신에게 배운 솜씨로 학당의 지붕을 고쳤답니다."};
const LOKI={free:"풀려난 로키는 가끔 바닷가에 나와 아이들에게 옛이야기를 해 준다고 합니다.",guard:"로키는 아직 쇠사슬 아래 있지만 이제 찾아오는 아이가 끊이지 않는다고 합니다.",trial:"재판은 해마다 다시 열리고, 로키를 돕겠다는 목소리가 조금씩 는다고 합니다."};
const letterOk=x=>free(x)&&!!read(x).end&&!read(x).letter&&x.age>=read(x).end.due;
function letter(){
 const x=P(),s=read(x),g=group(x),ok=q=>letterOk(q)&&group(q)===g;
 return wrap("elb_letter","거인 글씨로 쓴 편지","이불만 한 봉투가 도착했습니다. 토르빅이 엘바프에서 보낸 편지입니다. "+(KIDS[s.kids]||KIDS.talk)+" "+(LOKI[s.fate]||LOKI.trial)+" 마지막 줄에는 도울 일이 있으면 말하라고 적혀 있습니다.",[
  ["자란 아이들을 초대한다","반갑지만 살림이 거덜 난다",{m:-.2,rel:8,hp:5,mem:"훌쩍 자란 거인 아이들",log:"엘바프에서 자란 아이들을 초대함",t:"선량"}],
  ["긴 답장을 직접 쓴다","마음을 다하지만 며칠을 새운다",{hp:7,k:3,h:-4,log:"토르빅에게 이불만 한 답장을 씀",t:"신중"}],
  {해적:["거인의 돛을 빌려 달라 한다","위세를 떨치지만 빚을 진다",{g:8,r:4,rel:-5,log:"토르빅에게 거인의 돛을 빌려 이름을 떨침",t:"야심"}],
   해군:["순찰을 함께 돌자고 한다","공이 되지만 본부가 눈을 흘긴다",{g:8,k:2,r:-5,log:"토르빅의 배와 함께 바다를 순찰함",t:"용기"}],
   혁명군:["피난민의 배를 부탁한다","여럿을 살리지만 벗이 위험해진다",{g:9,r:2,hp:-6,log:"토르빅의 배에 피난민을 태워 보냄",t:"선량"}],
   민간:["거인의 짐배와 장사를 한다","돈이 되지만 벗과 셈을 따진다",{m:.5,s:{장사:5},rel:-5,log:"토르빅의 짐배와 장사를 시작함",t:"야심"}]}[g]],
  ok,q=>{state(q).letter=q.age;},{essential:true});
}

function offer(x=P()){
 if(!free(x))return null;
 if(letterOk(x))return letter();
 const i=read(x).step||0;if(ready(i,x))return scene(i);
 const n=callNo(x);return read(x).step&&callOk(n)(x)?call(n):null;
}
function restore(key){
 const x=P(),k=String(key).replace(/^elb_/,"");if(!free(x))return null;
 if(k==="letter")return letterOk(x)?letter():null;
 const m=/^call_([12])$/.exec(k);if(m)return callOk(+m[1])(x)?call(+m[1]):null;
 return Object.hasOwn(BY,k)&&ready(BY[k],x)?scene(BY[k]):null;
}
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{const s=typeof yearTune==="undefined"||yearTune>=11?offer():null;if(s&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){console.warn("Elbaf saga",e);}return r;};
}
root.ElbafSaga={EV,CALL,KIDS,LOKI,offer,restore,scene,letter,call,group,free};
})(globalThis);
