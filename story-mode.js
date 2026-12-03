/* 루피 스토리 모드 — 공용 게임 엔진의 사건 데이터 및 진행 어댑터. */
const LuffyStory = (function storyEngine(){
"use strict";
const chapters=["후샤 마을","쉘즈타운","오렌지 마을","시롭 마을","바라티에","코코야시 마을","로그타운"];
const n=(id,chapter,title,body,extra={})=>({id,chapter,title,body,...extra});
const rest=(id,chapter)=>n(id,chapter,"잠시 쉬어 가는 항해","다음 여정까지 여유가 생겼다.",{rest:true});
const fight=(foe,level,win,extra={})=>({foe,level,win,...extra});
const story=[
n("departure",0,"바다로 나서는 날","샹크스에게 받은 밀짚모자를 눌러 썼다. 이제 나의 해적단을 만들 차례다."),
n("coast",0,"후샤 마을 앞바다","마을 앞을 지키듯 떠오른 바다의 주인이 작은 배를 향해 달려든다.",{battle:fight("해왕류",18,"고무 주먹으로 바다의 주인을 쫓아냈다.")}),
n("barrel",0,"통 속의 항해","거센 물살에 배를 잃고 통에 몸을 숨겼다. 알비다의 배에 통이 실렸다.",{choices:[{label:"통에서 뛰어나온다",effect:{happiness:2}},{label:"주변 상황부터 살핀다",effect:{knowledge:2}}]}),
n("coby",0,"코비의 꿈","알비다를 두려워하는 코비가 해군이 되고 싶다는 꿈을 털어놓았다."),
n("alvida",0,"알비다와의 대결","코비의 꿈을 비웃는 알비다가 철퇴를 들어 올린다.",{battle:fight("알비다",21,"알비다를 쓰러뜨리고 코비와 함께 떠났다.")}),
rest("rest_0",0),
n("zoro_meet",1,"십자가에 묶인 검사","해군 기지에 묶인 조로를 발견했다. 조로는 어린아이를 지키다 이곳에 갇혔다."),
n("swords",1,"검을 되찾아라","헤르메포의 방에 조로의 검이 있다. 검을 가져와 조로가 싸울 수 있도록 돕는다."),
n("morgan",1,"모건 대령","모건 대령의 해군이 앞을 가로막았다. 조로와 함께 싸울 때다.",{battle:fight("모건",27,"모건이 쓰러지고 기지의 해군들이 자유를 되찾았다.")}),
n("join_zoro",1,"첫 번째 동료","조로는 세계 최고의 검사가 되겠다는 꿈을 품고 당신의 동료가 되었다.",{join:"조로",ship:"작은 배"}),
n("coby_farewell",1,"코비와의 작별","코비가 해군에 들어갈 수 있도록 작별한다. 각자의 꿈을 향해 나아갈 시간이다."),
rest("rest_1",1),
n("nami_meet",2,"도둑 고양이 나미","오렌지 마을에서 해적의 보물을 훔쳐 달아나는 나미와 만났다."),
n("buggy_cage",2,"버기 해적단의 함정","버기에게 붙잡혔다. 나미와 조로가 움직일 틈을 만들어 주고 우리는 탈출한다."),
n("chouchou",2,"슈슈의 보물","가게를 지키던 강아지 슈슈가 모지를 막아섰다. 가게는 불타지만 남은 사료만큼은 되찾을 수 있다.",{choices:[{label:"사료를 되찾아 슈슈에게 건넨다",effect:{bond:3,happiness:2}},{label:"부상당한 주민들을 함께 돕는다",effect:{health:-2,bond:2,knowledge:2}}]}),
n("buggy",2,"동강동강 열매의 버기","칼로 베어도 몸이 다시 붙는 버기를 상대해야 한다.",{battle:fight("버기",34,"나미의 도움으로 버기의 몸을 묶고 멀리 날려 버렸다.")}),
n("nami_temp",2,"임시 항해사","나미가 항해를 돕기로 했다. 아직 그녀의 진짜 사정은 알 수 없다.",{join:"나미",flag:"namiTemporary"}),
rest("rest_2",2),rest("rest_3",2),
n("usopp",3,"거짓말쟁이 우솝","시롭 마을의 우솝이 해적이 온다고 소리친다. 아무도 그의 말을 믿지 않는다."),
n("kuro_plan",3,"집사 크라하들의 비밀","카야의 집사 크라하들이 사실은 캡틴 크로라는 것을 알게 됐다. 새벽에 해적들이 마을을 습격한다."),
n("protect_slope",3,"해안의 언덕","우솝과 함께 해적들을 마을 입구에서 막아선다."),
n("kuro",3,"백계의 크로","빠르게 움직이는 크로가 모두를 공격한다. 더 이상 주민을 다치게 할 수 없다.",{battle:fight("캡틴 크로",39,"크로를 쓰러뜨려 카야와 마을을 지켰다.")}),
n("merry",3,"고잉 메리호","카야가 고잉 메리호를 선물했다. 우솝도 바다의 용감한 전사가 되기 위해 배에 올랐다.",{join:"우솝",ship:"고잉 메리호"}),
rest("rest_4",3),rest("rest_5",3),
n("baratie",4,"해상 레스토랑 바라티에","바다 한가운데 있는 레스토랑에서 요리사 상디를 만났다. 그는 배고픈 긴에게 음식을 내어 준다."),
n("krieg_arrives",4,"돈 크리크의 함대","도움을 받은 돈 크리크가 오히려 바라티에를 빼앗으려 한다."),
n("mihawk",4,"세계 최고의 검사","미호크와 조로가 맞붙는다. 조로는 크게 다치지만 다시는 패배하지 않겠다는 맹세를 한다.",{effect:{bond:4}}),
n("nami_leaves",4,"나미가 떠나다","나미가 고잉 메리호를 몰고 떠났다. 조로와 우솝 일행이 뒤쫓아 간다.",{away:["나미","조로","우솝"],ship:"바라티에"}),
n("krieg",4,"돈 크리크와 결전","무기와 갑옷을 앞세운 돈 크리크가 바라티에를 공격한다.",{battle:fight("돈 크리크",45,"마지막까지 버틴 끝에 크리크를 쓰러뜨렸다.")}),
n("sanji",4,"올 블루를 향해","제프와의 작별을 마친 상디가 동료로 합류한다. 함께 나미를 찾으러 간다.",{join:"상디",ship:"작은 배"}),
rest("rest_6",4),
n("cocoyashi",5,"코코야시 마을","조로와 우솝을 다시 만났다. 나미가 아론에게 지배당하는 마을을 구하기 위해 돈을 모아 왔다는 사실을 알게 된다.",{returning:["조로","우솝"],ship:"고잉 메리호"}),
n("hat",5,"밀짚모자를 맡기다","나미가 무너져 도움을 요청한다. 당신은 소중한 모자를 나미에게 맡기고 아론 파크로 향한다."),
n("arlong_crew",5,"아론 파크","조로, 상디, 우솝과 함께 어인 해적단을 막아선다."),
n("arlong",5,"아론과의 결전","아론이 나미에게 해도를 그리게 했던 방에서 마지막 승부가 벌어진다.",{battle:fight("아론",54,"아론과 해도실을 무너뜨렸다. 마을이 해방됐다.")}),
n("nami_joins",5,"항해사 나미","나미가 마을 사람들에게 작별을 고하고 정식 동료로 합류한다.",{returning:["나미"],clear:"namiTemporary",effect:{bounty:30000000,bond:4}}),
rest("rest_7",5),rest("rest_8",5),
n("loguetown",6,"시작과 끝의 마을","해적왕이 처형된 로그타운에 도착했다. 다음 바다를 앞두고 필요한 준비를 한다."),
n("scaffold",6,"처형대의 번개","버기에게 붙잡혀 처형대에 올랐지만 번개가 떨어지며 위기를 벗어났다."),
n("smoker",6,"스모커의 추격","연기를 사용하는 스모커를 주먹으로 막기는 어려웠다. 드래곤이 나타나 탈출할 틈이 생겼다."),
n("dreams",6,"다섯 개의 꿈","루피, 조로, 나미, 우솝, 상디가 배 위에서 각자의 꿈을 다짐한다."),
rest("rest_9",6),
n("end",6,"위대한 항로로","리버스 마운틴을 향해 출항한다. 이스트 블루에서의 첫 모험은 끝났지만 해적왕의 꿈은 이제부터다.")
];
const general=[
{id:"long",title:"긴 항해",body:"물과 식량을 아끼며 항해하다가 마침내 육지가 보였다.",options:[{label:"항해를 돕는다",effect:{knowledge:2,health:-1}},{label:"갑판에서 휴식한다",effect:{health:4}}]},
{id:"feast",title:"선상 연회",body:"큰일을 무사히 넘긴 밤, 동료들과 갑판에서 연회를 열었다.",crew:1,options:[{label:"모두와 연회를 즐긴다",effect:{happiness:4,bond:3}},{label:"식량을 남겨 두고 일찍 쉰다",effect:{health:5}}]},
{id:"storm",title:"폭풍 속의 항해",body:"갑작스러운 폭풍으로 돛이 흔들린다. 배가 안전하도록 도와야 한다.",crew:1,options:[{label:"밧줄을 붙들고 돕는다",effect:{knowledge:3,health:-3,bond:2}},{label:"항해사의 지시에 따른다",effect:{knowledge:1,health:-1,bond:1}}]},
{id:"training",title:"무투 수련",body:"갑판에서 주먹을 휘두르며 체력을 단련할 기회다.",options:[{label:"무투술을 단련한다",effect:{combat:3,health:-3}},{label:"가볍게 몸을 푼다",effect:{combat:1,health:2}}]},
{id:"fruit",title:"열매 능력 수련",body:"고무고무 열매의 힘을 더 정확하게 사용하는 연습을 한다.",options:[{label:"늘어나는 팔의 조준을 연습한다",effect:{fruitMastery:2,combat:1}},{label:"고무 몸의 움직임을 익힌다",effect:{fruitMastery:1,health:2}}]},
{id:"treasure",title:"떠다니는 보물",body:"나무 상자가 파도를 타고 떠내려왔다. 배에서 밧줄을 던질 수 있다.",options:[{label:"고무 팔로 건져 올린다",effect:{money:18000,fruitMastery:1}},{label:"무리하지 않고 지나간다",effect:{health:2}}]},
{id:"fishing",title:"낚시할 시간",body:"갑판에 낚싯대를 드리운다. 배 아래 물고기 떼가 지나간다.",options:[{label:"물고기를 낚아 나누어 먹는다",effect:{health:6,happiness:2}},{label:"동료와 이야기를 나눈다",crew:1,effect:{bond:3,happiness:2}}]},
{id:"zoro",title:"조로와 갑판 수련",body:"조로가 갑판에서 묵묵히 검술을 단련하고 있다.",requires:"조로",options:[{label:"함께 체력 훈련을 한다",effect:{combat:3,bond:2,health:-2}},{label:"각자의 꿈을 이야기한다",effect:{bond:4,happiness:1}}]},
{id:"nami",title:"나미의 항해 수업",body:"나미가 해도와 바람을 읽는 법을 설명해 준다.",requires:"나미",options:[{label:"끝까지 들어 본다",effect:{knowledge:4,bond:2}},{label:"갑판에서 쉬며 기다린다",effect:{health:4}}]},
{id:"usopp",title:"우솝의 이야기",body:"우솝이 자신이 겪었다는 엄청난 모험담을 늘어놓는다.",requires:"우솝",options:[{label:"신나게 맞장구친다",effect:{happiness:4,bond:2}},{label:"다음 모험을 이야기한다",effect:{bond:3}}]},
{id:"sanji",title:"상디의 식사",body:"상디가 남은 재료로 따뜻한 식사를 차렸다.",requires:"상디",options:[{label:"맛있게 먹는다",effect:{health:8,happiness:2}},{label:"동료들의 몫을 먼저 챙긴다",effect:{health:4,bond:3}}]},
{id:"sea",title:"해왕류 출현",body:"먼 바다에서 해왕류가 모습을 드러냈다. 배 위에서 대응해야 한다.",options:[{label:"고무 주먹으로 접근을 막는다",effect:{combat:2,health:-5}},{label:"안전하게 거리를 벌린다",effect:{knowledge:2,health:-1}}]}
];
return {chapters,story,general};
})();

const NativeLuffyStory = (function createAdapter(E,A){
  const crewMeta={"조로":{job:"검사",age:19,power:36},"나미":{job:"항해사",age:18,power:10,gender:"여성"},"우솝":{job:"저격수",age:17,power:12},"상디":{job:"요리사",age:19,power:36}};
  const locations=["후샤 마을","쉘즈 타운","오렌지 마을","시롭 마을","바라티에","코코야시 마을","로그타운"];
  function state(P){return P.story;}
  function current(P){return E.story[state(P).index];}
  function active(P){return (P.npcs||[]).filter(n=>n.alive&&n.storyCrew&&!n.storyAway);}
  function eligible(P){return E.general.filter(g=>(!g.requires||active(P).some(n=>n.name===g.requires))&&(!g.crew||active(P).length>=g.crew));}
  function options(P,g){return g.options.filter(o=>!o.crew||active(P).length>=o.crew);}
  function ready(P){
    const s=state(P),node=current(P);
    if(!node)return null;
    A.place(P,locations[node.chapter]);
    if(node.rest){
      const pool=eligible(P);
      let g=pool.find(x=>x.id===s.pending);
      if(!g){const fresh=pool.filter(x=>!s.seen.includes(x.id));g=A.pick(fresh.length?fresh:pool);s.pending=g.id;}
      return g;
    }
    return node;
  }
  function initialize(P){
    P.story={version:2,index:0,pending:null,seen:[],attempts:0};
    P.flags.storyMode=true;
    P.flags.rankingChallenge=false;
    P.age=17;P.ageBand="청소년기";P.name="몽키 D. 루피";P.gender="남성";P.race="인간";
    P.parents="가프·다단의 보호 아래 성장";P.family="해적을 꿈꾸는 소년";
    P.parentProfile={occupation:"혁명가",rank:"혁명군 총사령관",wealth:"미상"};
    P.birthYear=1505;P.canonSeen={};P.money=0;P.health=85;P.happiness=65;P.knowledge=8;P.relationship=35;P.bounty=0;P.bountyIssued=false;
    P.npcs=[];P.fruit=null;P.fruitCount=0;P.abilities=[];P.haki=[];
    A.career(P);A.fruit(P);P.combat=30;P.fruitMastery=8;
    P.crew="밀짚모자 해적단";P.focus="운동";A.ship(P,"작은 배");
    A.place(P,locations[0]);
  }
  function valid(P){const s=P?.story;return !!s&&s.version===2&&Number.isInteger(s.index)&&s.index>=0&&s.index<=E.story.length&&Array.isArray(s.seen)&&s.seen.every(id=>E.general.some(g=>g.id===id))&&Number.isInteger(s.attempts)&&s.attempts>=0&&s.attempts<=2&&(s.attempts===0||!!E.story[s.index]?.battle)&&(s.pending===null||!!E.story[s.index]?.rest&&E.general.some(g=>g.id===s.pending));}
  function effects(P,e={}){
    const caps={health:100,happiness:100,combat:100,knowledge:100,fruitMastery:40,money:1e12,bounty:1e12,relationship:100};
    for(const [k,v] of Object.entries(e)){
      const key=k==="bond"?"relationship":k;
      if(key in caps)P[key]=Math.max(key==="health"?1:0,Math.min(caps[key],(P[key]||0)+v));
      if(k==="bond")for(const n of active(P))n.rel=Math.min(100,(n.rel||0)+v);
      if(k==="bounty"&&P.bounty>0)P.bountyIssued=true;
    }
  }
  function syncCrew(P,node){
    if(node.join&&!P.npcs.some(n=>n.storyCrew&&n.name===node.join))A.join(P,node.join,crewMeta[node.join]);
    for(const n of P.npcs.filter(n=>n.storyCrew)){
      if(node.away?.includes(n.name)){n.storyAway=true;A.away(P,n);}
      if(node.returning?.includes(n.name)){n.storyAway=false;A.returning(P,n);}
      if(n.name==="나미"&&node.clear==="namiTemporary")n.title="항해사";
    }
    if(node.ship)A.ship(P,node.ship);
    if(P.vessel)P.vessel.crew=Math.min(P.vessel.cap||99,1+active(P).length);
  }
  function advance(P,i){
    const s=state(P),node=current(P);
    if(!node)return false;
    if(node.rest){
      const g=ready(P),o=options(P,g)[i];if(!o)return false;
      effects(P,o.effect);if(g.id==="training"||g.id==="zoro"&&i===0)A.train(P,i===0?3:1);
      s.seen.push(g.id);s.pending=null;A.log(g.title+" — "+o.label);
    }else if(node.battle){
      if(i!==0)return false;
      const b=node.battle;
      if(s.attempts<2){
        // 실제 공용 battle()을 호출하므로 전략 전투, 승패 결과창, 전투력 등이 그대로 적용된다.
        const won=A.battle(P,b);
        if(!won){s.attempts++;effects(P,{health:5,combat:2,fruitMastery:1});P.health=Math.max(25,P.health);delete P.flags.injuredUntil;A.log("다시 일어나 "+b.foe+"에게 도전할 준비를 함");return true;}
      }else{A.log("궁지에서 기회를 잡아 "+b.foe+"을(를) 제압함");}
      effects(P,{combat:2,fruitMastery:1,happiness:2});A.log(b.win);s.attempts=0;
    }else{
      const o=node.choices?.[i];if(node.choices&&!o||!node.choices&&i!==0)return false;
      if(o)effects(P,o.effect);effects(P,node.effect);A.log(node.title+(o?" — "+o.label:""));
    }
    syncCrew(P,node);s.index++;return true;
  }
  function scene(P){
    const s=state(P),node=current(P);
    if(!node)return null;
    const event=ready(P);
    let list;
    if(node.rest)list=options(P,event).map(o=>({title:o.label,desc:""}));
    else if(node.battle)list=[{title:s.attempts>=2?"마지막 기회를 놓치지 않는다":"맞서 싸운다",desc:s.attempts>=2?"이스트 블루의 이야기를 이어갑니다.":A.odds(node.battle)}];
    else list=node.choices?node.choices.map(o=>({title:o.label,desc:""})):[{title:"다음 장면",desc:""}];
    const tags=node.battle?[node.battle.foe==="해왕류"?"seaking":"battle"]:node.id==="mihawk"?["mihawk"]:node.id==="join_zoro"?["zoro"]:node.id==="sanji"?["sanji"]:["luffy"];
    return {key:"story_"+node.id,essential:true,tags,title:event.title,body:event.body+(node.battle&&s.attempts>0?"\n\n다시 도전할 준비를 마쳤습니다.":""),choices:list.map((o,i)=>({...o,run:()=>advance(P,i),_romancePriority:true}))};
  }
  return {initialize,valid,scene,advance,active,current,eligible,options,ready};
})(LuffyStory,{
  pick:xs=>xs[Math.floor(Math.random()*xs.length)],
  place:(P,name)=>{
    const dest=places.find(x=>x.name===name)||(name==="바라티에"?{name:"바라티에",country:"이스트 블루 해상",sea:"이스트 블루",canon:"본편"}:null);
    if(!dest)throw Error("스토리 목적지 없음: "+name);
    if(P.place?.name!==dest.name){P.place=dest;P.sea=dest.sea;markSea();log(dest.name+"에 도착함");}
    for(const n of P.npcs||[])if(n.storyCrew&&n.storyAway){n.home="코코야시 마을";n.mapFollow=false;}
  },
  career:P=>{setCareer("해적","해적"); P.rankTitle="선장"; P.rankLevel=Math.max(0,careerLadder().indexOf("선장")); for(const e of CANON_EVENTS){P.canonSeen[e.id]=Math.max(0,e.year-P.birthYear);if(e.id==="luffy_departure")break;}},
  fruit:P=>eatFirstFruit("고무고무 열매"),
  ship:(P,name)=>{P.ship=name;P.vessel=makeVessel("소형 범선",name);P.vessel.crew=1;},
  join:(P,name,m)=>{const n=makeNpc({name,role:"동료",title:m.job,job:m.job,age:m.age,gender:m.gender||"남성",power:m.power,rel:65,aff:"해적"});n.storyCrew=true;registerCompanionNpc(n,"밀짚모자 해적단",false);},
  away:(P,n)=>{n.mapFollow=false;n.home="코코야시 마을";n.isCrewCompanion=false;P.flags.crewCompanions=(P.flags.crewCompanions||[]).filter(id=>id!==n.id);},
  returning:(P,n)=>{n.isCrewCompanion=true;registerCompanionNpc(n,"동료와 재회",false);},
  train:(P,n)=>sk("무투술",n),
  log:line=>log(line),
  odds:b=>`예상 승률 ${Math.round(Math.max(winChance(.55-b.level/75),Math.max(.05,Math.min(.9,.35+diff().odds)))*100)}%`,
  battle:(P,b)=>battle({foe:b.foe,base:.55-b.level/75,nonFatal:true,loseHp:[5,12],minChance:.35})
});
/* 기존 setEvent, showArtFor, 선택 결과, 전투, 인생 정보, 지도, 저장을 사용한다. */
function storyDraw(x,record=true){
  const body=x.body+(p.ship?"\n\n현재 선박: "+p.ship+". "+p.place.name+"에 머물고 있습니다.":"");
  setEvent(ageLabel()+" — "+x.title,body,x.choices||null,"스토리 모드",record);
  showArtFor(x);
  const fill=$("yearProgress");if(fill)fill.style.width=(100*p.story.index/LuffyStory.story.length)+"%";
}
function storyPresent(record=true){
  stopClock();if(autoAdvanceTimer){clearInterval(autoAdvanceTimer);autoAdvanceTimer=null;}
  const x=NativeLuffyStory.scene(p);
  if(!x){
    scenes=[];sceneIndex=0;
    setEvent("17세 — 이스트 블루 완주","동료들과 위대한 항로로 향합니다. 다음 사가는 추후 추가됩니다. 지금까지의 모험은 저장됩니다.",null,"스토리 모드",record);
    showArtFor({tags:["luffy"]});
    if(autoAdvanceTimer){clearInterval(autoAdvanceTimer);autoAdvanceTimer=null;}
    $("continueBtn").disabled=true;const fill=$("yearProgress");if(fill)fill.style.width="100%";paused=true;saveGame(false);return;
  }
  scenes=[x];sceneIndex=0;storyDraw(x,record);saveGame(false);
}
function storyFinish(){
  if(!p?.story)return;
  // battle()이 공용 큐에 추가한 결과 장면만 먼저 보여 준다.
  const following=scenes.slice(sceneIndex+1).find(x=>/^battle_/.test(String(x.key)));
  if(following){scenes=[following];sceneIndex=0;storyDraw(following);saveGame(false);return;}
  storyPresent();
}
if(typeof module!=="undefined"&&module.exports)module.exports={LuffyStory,createAdapter:(function createAdapter(E,A){
  const crewMeta={"조로":{job:"검사",age:19,power:36},"나미":{job:"항해사",age:18,power:10,gender:"여성"},"우솝":{job:"저격수",age:17,power:12},"상디":{job:"요리사",age:19,power:36}};
  const locations=["후샤 마을","쉘즈 타운","오렌지 마을","시롭 마을","바라티에","코코야시 마을","로그타운"];
  function state(P){return P.story;}
  function current(P){return E.story[state(P).index];}
  function active(P){return (P.npcs||[]).filter(n=>n.alive&&n.storyCrew&&!n.storyAway);}
  function eligible(P){return E.general.filter(g=>(!g.requires||active(P).some(n=>n.name===g.requires))&&(!g.crew||active(P).length>=g.crew));}
  function options(P,g){return g.options.filter(o=>!o.crew||active(P).length>=o.crew);}
  function ready(P){
    const s=state(P),node=current(P);
    if(!node)return null;
    A.place(P,locations[node.chapter]);
    if(node.rest){
      const pool=eligible(P);
      let g=pool.find(x=>x.id===s.pending);
      if(!g){const fresh=pool.filter(x=>!s.seen.includes(x.id));g=A.pick(fresh.length?fresh:pool);s.pending=g.id;}
      return g;
    }
    return node;
  }
  function initialize(P){
    P.story={version:2,index:0,pending:null,seen:[],attempts:0};
    P.flags.storyMode=true;
    P.flags.rankingChallenge=false;
    P.age=17;P.ageBand="청소년기";P.name="몽키 D. 루피";P.gender="남성";P.race="인간";
    P.parents="가프·다단의 보호 아래 성장";P.family="해적을 꿈꾸는 소년";
    P.parentProfile={occupation:"혁명가",rank:"혁명군 총사령관",wealth:"미상"};
    P.birthYear=1505;P.canonSeen={};P.money=0;P.health=85;P.happiness=65;P.knowledge=8;P.relationship=35;P.bounty=0;P.bountyIssued=false;
    P.npcs=[];P.fruit=null;P.fruitCount=0;P.abilities=[];P.haki=[];
    A.career(P);A.fruit(P);P.combat=30;P.fruitMastery=8;
    P.crew="밀짚모자 해적단";P.focus="운동";A.ship(P,"작은 배");
    A.place(P,locations[0]);
  }
  function valid(P){const s=P?.story;return !!s&&s.version===2&&Number.isInteger(s.index)&&s.index>=0&&s.index<=E.story.length&&Array.isArray(s.seen)&&s.seen.every(id=>E.general.some(g=>g.id===id))&&Number.isInteger(s.attempts)&&s.attempts>=0&&s.attempts<=2&&(s.attempts===0||!!E.story[s.index]?.battle)&&(s.pending===null||!!E.story[s.index]?.rest&&E.general.some(g=>g.id===s.pending));}
  function effects(P,e={}){
    const caps={health:100,happiness:100,combat:100,knowledge:100,fruitMastery:40,money:1e12,bounty:1e12,relationship:100};
    for(const [k,v] of Object.entries(e)){
      const key=k==="bond"?"relationship":k;
      if(key in caps)P[key]=Math.max(key==="health"?1:0,Math.min(caps[key],(P[key]||0)+v));
      if(k==="bond")for(const n of active(P))n.rel=Math.min(100,(n.rel||0)+v);
      if(k==="bounty"&&P.bounty>0)P.bountyIssued=true;
    }
  }
  function syncCrew(P,node){
    if(node.join&&!P.npcs.some(n=>n.storyCrew&&n.name===node.join))A.join(P,node.join,crewMeta[node.join]);
    for(const n of P.npcs.filter(n=>n.storyCrew)){
      if(node.away?.includes(n.name)){n.storyAway=true;A.away(P,n);}
      if(node.returning?.includes(n.name)){n.storyAway=false;A.returning(P,n);}
      if(n.name==="나미"&&node.clear==="namiTemporary")n.title="항해사";
    }
    if(node.ship)A.ship(P,node.ship);
    if(P.vessel)P.vessel.crew=Math.min(P.vessel.cap||99,1+active(P).length);
  }
  function advance(P,i){
    const s=state(P),node=current(P);
    if(!node)return false;
    if(node.rest){
      const g=ready(P),o=options(P,g)[i];if(!o)return false;
      effects(P,o.effect);if(g.id==="training"||g.id==="zoro"&&i===0)A.train(P,i===0?3:1);
      s.seen.push(g.id);s.pending=null;A.log(g.title+" — "+o.label);
    }else if(node.battle){
      if(i!==0)return false;
      const b=node.battle;
      if(s.attempts<2){
        // 실제 공용 battle()을 호출하므로 전략 전투, 승패 결과창, 전투력 등이 그대로 적용된다.
        const won=A.battle(P,b);
        if(!won){s.attempts++;effects(P,{health:5,combat:2,fruitMastery:1});P.health=Math.max(25,P.health);delete P.flags.injuredUntil;A.log("다시 일어나 "+b.foe+"에게 도전할 준비를 함");return true;}
      }else{A.log("궁지에서 기회를 잡아 "+b.foe+"을(를) 제압함");}
      effects(P,{combat:2,fruitMastery:1,happiness:2});A.log(b.win);s.attempts=0;
    }else{
      const o=node.choices?.[i];if(node.choices&&!o||!node.choices&&i!==0)return false;
      if(o)effects(P,o.effect);effects(P,node.effect);A.log(node.title+(o?" — "+o.label:""));
    }
    syncCrew(P,node);s.index++;return true;
  }
  function scene(P){
    const s=state(P),node=current(P);
    if(!node)return null;
    const event=ready(P);
    let list;
    if(node.rest)list=options(P,event).map(o=>({title:o.label,desc:""}));
    else if(node.battle)list=[{title:s.attempts>=2?"마지막 기회를 놓치지 않는다":"맞서 싸운다",desc:s.attempts>=2?"이스트 블루의 이야기를 이어갑니다.":A.odds(node.battle)}];
    else list=node.choices?node.choices.map(o=>({title:o.label,desc:""})):[{title:"다음 장면",desc:""}];
    const tags=node.battle?[node.battle.foe==="해왕류"?"seaking":"battle"]:node.id==="mihawk"?["mihawk"]:node.id==="join_zoro"?["zoro"]:node.id==="sanji"?["sanji"]:["luffy"];
    return {key:"story_"+node.id,essential:true,tags,title:event.title,body:event.body+(node.battle&&s.attempts>0?"\n\n다시 도전할 준비를 마쳤습니다.":""),choices:list.map((o,i)=>({...o,run:()=>advance(P,i),_romancePriority:true}))};
  }
  return {initialize,valid,scene,advance,active,current,eligible,options,ready};
})};
