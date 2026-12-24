(() => {
  "use strict";
  const name = "트라팔가 로";
  const meetingKey = "dialogue_law_meeting";
  const casualKey = "dialogue_law_casual";
  const travelKey = "dialogue_law_travel";
  const affectionKey = "dialogue_law_affection";
  const teamUpKey = "dialogue_law_team_up";
  const age = () => canonYear() - 1498;
  const news = id => canonNewsApplied(id);
  const earlyPorts = ["미니언 섬", "루브닐 왕국", "드럼섬", "나노하나", "모크 타운", "워터 세븐", "샤본디 제도"];
  function route(place) {
    const here = place?.name;
    if (!here) return false;
    if (news("egghead")) return ["펑크 해저드", "드레스로자 왕도", "그린 비트"].includes(here);
    if (news("wano")) return ["드레스로자 왕도", "그린 비트"].includes(here);
    if (news("totland")) return ["꽃의 도읍", "에비스 마을", "쿠리", "조우"].includes(here);
    if (news("dressrosa")) return ["드레스로자 왕도", "그린 비트", "조우"].includes(here);
    if (news("return")) return ["펑크 해저드", "드레스로자 왕도", "그린 비트"].includes(here);
    if (news("sabaody") && !news("marineford")) return here === "샤본디 제도";
    if (news("marineford")) return ["샤본디 제도", "드럼섬", "워터 세븐"].includes(here);
    return earlyPorts.includes(here);
  }
  const romanceDream = p => (p.dream?.id === "romance" && p.dream.status !== "포기") || !!window.SideDream?.has("romance",p);
  const activeBond = (p,n) => !!n?.alive && ((n.role === "연인" && p.saga?.loverId === n.id) || (n.role === "배우자" && p.spouseId === n.id));
  const fullDialogue = (p,n) => romanceDream(p) || activeBond(p,n) || !!window.FamilyRoute?.supports("law",p);
  function eligible({p,n}) {
    const sp = npcById(p.spouseId);
    return fullDialogue(p,n) &&
      !(sp?.alive && sp.role === "배우자" && sp.id !== n?.id) &&
      (!n || (!isBloodRelative(n) && (!n.spouse || n.spouse === p.name)));
  }
  function present({p,n}) {
    if (p.age < 18 || age() < 18 || n?.alive === false ||
        p.status === "천룡인" || ["노예","수감자"].includes(p.job) ||
        p.flags?.impelDown || p.flags?.pendingDeath) return false;
    if (n?.role === "배우자" && p.spouseId !== n.id) return false;
    if (n?.role === "배우자" && n.dialogue?.travel === "together")
      return window.WorldMap?.present(n) ?? true;
    return route(p.place);
  }
  const annualInvitation = ctx => present(ctx) && (!!ctx.n?.dialogue?.visits || (news("egghead") && route(ctx.p.place)));
  const lines = (guest, lover, spouse) => ({n}) => n.role === "배우자" ? spouse : n.role === "연인" ? lover : guest;
  const eventGap = d => p.age - Math.max(d?.lawLastEvent??-Infinity,d?.lawTeamAge??-Infinity,d?.lawAffectionAge??-Infinity) >= 2;
  const artTags = ({n}) => [n?.role === "배우자" ? "Law husband" : n?.role === "연인" ? "Law relationship" : "Law"];
  const gain = (n,r,t) => { n.rel = Math.min(100,n.rel+r); n.dialogue.trust = Math.min(100,n.dialogue.trust+t); };
  function memory(n,t) { npcStory(n,t); log(t); }
  function travelScene({p,n}) {
    const place = p.place?.name;
    const ready = () => n?.role === "배우자" && p.spouseId === n.id && present({p,n}) && p.place?.name === place && !n.dialogue?.travel;
    if (!ready()) return null;
    const decide = mode => {
      if (!ready()) return;
      n.dialogue.travel = mode; n.home = place;
      window.WorldMap?.setFollowing(n, mode === "together");
      memory(n, mode === "together" ? "로와 함께 항해하기로 약속함" : "로와 각자의 항해를 이어가기로 약속함");
    };
    return {key:travelKey,specialPlace:place,tags:artTags({n}),essential:true,callbackValid:ready,
      title:"결혼 후 첫 항해 — 트라팔가 로",
      body:"폴라 탱 호의 출항 준비가 끝났습니다. 로가 항해도를 접습니다. “네가 가려는 바다도 있겠지. 같이 갈지, 각자 갈지 정하자.”",
      choices:[{title:"로와 함께 항해한다",run:()=>decide("together")},{title:"각자의 항해를 이어간다",run:()=>decide("stay")}]};
  }
  function teamUp({p,n}) {
    const place = p.place?.name, d = n?.dialogue;
    const ready = () => !!d?.visits && present({p,n}) && p.place?.name === place &&
      ["지인","연인","배우자"].includes(n.role) && d.trust >= 58 &&
      eventGap(d) && p.age-(d.lawTeamAge ?? -Infinity)>=8;
    if (!ready()) return null;
    return {key:teamUpKey,specialPlace:place,tags:artTags({n}),essential:true,callbackValid:ready,
      title:"트라팔가 로와 협공",body:"하트 해적단을 노리는 해적들이 길을 막았습니다. 로가 키코쿠를 뽑고 손을 펼칩니다. “ROOM. 뒤쪽은 맡겨도 되겠지?”",
      choices:[{title:"로와 협공한다",desc:"수술수술 열매의 엄호로 승률이 오릅니다.",run:()=>{
        if (!ready()) return;
        d.lawTeamAge=p.age;d.lawLastEvent=p.age;
        const won=battle({foe:"하트 해적단을 노린 해적단",base:-0.08,extra:0.18,loseHp:[9,17],nonFatal:true});
        if(won)gain(n,7,10);
        const aftermath=won?"로가 샴블즈로 적의 위치를 바꾸고 키코쿠로 퇴로를 막았습니다. “제법이군. 다음에도 부탁하지.”":"로가 샴블즈로 당신을 빼내고 상처를 살폈습니다.";
        const result=scenes[sceneIndex+1]; if(result?.key?.startsWith("battle_"))result.body+="\n\n"+aftermath;
        memory(n,won?"로와 협공해 해적단을 물리침":"로에게 부상을 치료받음");
      }},{title:"부상자와 주민을 대피시킨다",run:()=>{if(!ready())return;d.lawTeamAge=p.age;d.lawLastEvent=p.age;gain(n,3,5);memory(n,"로가 싸우는 동안 부상자를 대피시킴");}}]};
  }
  function affection({p,n}) {
    const place=p.place.name,d=n.dialogue;
    const ready=()=>present({p,n})&&p.place?.name===place&&["연인","배우자"].includes(n.role)&&eventGap(d)&&p.age-(d.lawAffectionAge??d.datingAge??p.age)>=5;
    if(!ready())return null;
    const finish=(t,r,tr)=>{if(!ready())return;d.lawAffectionAge=p.age;d.lawLastEvent=p.age;gain(n,r,tr);p.happiness+=2;memory(n,t);};
    return {key:affectionKey,specialPlace:place,tags:artTags({n}),essential:true,callbackValid:ready,
      title:n.role==="배우자"?"로와 보내는 부부의 저녁":"로와 둘만의 저녁",
      body:"로가 의학서를 덮고 옆자리를 비웁니다. “오늘은 환자도 없고 베포도 잠들었어. 조금 쉬어도 되겠지.”",
      choices:n.role==="배우자"?[{title:"로에게 몸 상태를 진찰받는다",desc:"건강 +20 · 행복 +2",run:()=>{if(!ready())return;p.health=clamp(p.health+20);finish("로에게 진찰과 치료를 받음",3,2);}}, {title:"로에게 응급 처치법을 배운다",desc:"의술 +4 · 건강 +8",run:()=>{if(!ready())return;sk("의술",4);p.health=clamp(p.health+8);finish("로에게 응급 처치와 자가 관리법을 배움",2,4);}}]:[{title:"손을 잡고 곁에 앉는다",run:()=>finish("로와 조용한 저녁을 보냄",3,2)},
        {title:"가볍게 입맞춘다",run:()=>finish("로와 입맞춤을 나눔",4,1)},
        {title:"다음 항해 계획을 함께 이야기한다",run:()=>finish("로와 다음 항해를 의논함",2,4)}]};
  }
  window.LawRoute = { route };
  NpcDialogue.register({
    id:"law",name,scenes:[meetingKey],storyScenes:[travelKey,affectionKey,teamUpKey],
    exclusiveRomance:true,age,present,annualInvitation,initialTrust: 26,rewardCooldown:1,
    relationship:{
      eligible,allowExistingWithoutDream:true,ineligibleReason:()=>"현재 관계에서는 로에게 고백할 수 없습니다.",
      directMilestones:true,allowEarlyConfession:true,confessLabel:"로에게 고백한다",proposeLabel:"로에게 청혼한다",
      thresholds:()=>({rel:75,trust:82,marryRel:90,marryTrust:92,minYears:2}),
      lines:{reject:"네 마음은 알겠어. 하지만 아직 내 등을 맡길 정도는 아니야.",
        accept:"…귀찮게 하는 녀석이라고 생각했는데. 네가 없는 게 더 신경 쓰이더군. 나도 같은 마음이다.",
        wait:"서두르지 마. 평생이라는 말은 가볍게 할 수 없어.",
        marry:"좋아. 서로의 항해를 포기할 필요는 없어. 돌아올 곳을 같이 정하자.",
        repair:"혼자 결론 내리지 마. 어디서부터 잘못됐는지 말해 봐.",
        jealous:"내 동료는 내 동료다. 너도 믿고 있으니 그런 말은 하지 마.",
        separate:"…알겠다. 네가 정한 항로라면 막지 않겠어."},
      onMarry:ctx=>{delete ctx.data.travel;const s=travelScene(ctx);if(s&&!scenes.slice(sceneIndex+1).some(x=>x.key===travelKey))scenes.splice(sceneIndex+1,0,s);},
      onSeparate:({n,data})=>{data.travel="stay";window.WorldMap?.setFollowing(n,false);}
    },
    npc:()=>({name,gender:"남성",role:"지인",personality:"냉정한",age:age(),aff:"해적",job:"하트 해적단 선장",power:90,rel:23}),
    artTags,
    opening:lines("하트 해적단에 무슨 용건이지? 짧게 말해.","왔나. 네 몫의 차도 준비해 뒀어.","돌아왔군. 먼저 앉아. 다친 데는 없나?"),
    recall:({n,data})=>n.role==="배우자"?"무사히 돌아왔군. 항해 이야기는 천천히 들어주지.":n.role==="연인"?"기다린 건 아니야. …늦었으니 앉아.":data.trust>=65?"너라면 이야기해도 괜찮겠지.": "약속을 지켰군. 무슨 일이 있었지?",
    actions:{
      talk:{rel:3,trust:3,reply:lines("쓸데없는 이야기는 싫지만 네 이야기는 들어주지.","네 목소리를 듣는 것도 나쁘지 않군.","오늘은 선장이 아니라 네 배우자로 듣고 있겠다.")},
      ask:{options:[
        {label:"베포와 선원들의 안부를 묻는다",rel:2,trust:4,reply:"베포 녀석은 여전해. 다들 무사하면 됐지."},
        {label:"의학과 응급처치에 대해 묻는다",rel:2,trust:4,reply:"상처를 먼저 확인해. 겉만 보고 판단하면 안 된다."},
        {label:"코라손의 이야기를 듣는다",when:({data})=>data.trust>=65,rel:3,trust:5,reply:"날 살리려고 모든 걸 걸었던 사람이야. 로시난테라는 이름은 잊지 않을 거다."},
        {label:"과거를 억지로 캐묻는다",when:({data})=>data.trust<60,rel:-5,trust:-8,reply:"그 이야기는 여기까지다."},
        {label:"서로의 다음 항해를 의논한다",when:({n})=>["연인","배우자"].includes(n.role),rel:3,trust:4,reply:"네 계획도 존중하지. 위험한 바다라면 미리 알려 줘."}
      ]},
      meal:{when:({p,data})=>data.trust>=52&&p.money>=5000,rel:4,trust:3,reply:lines("빵은 빼 줘.","네가 고른 메뉴라면 먹어 보지.","오늘은 내가 준비했어. 식기 전에 먹어.")},
      train:{when:({p,data})=>data.trust>=52&&p.health>=25,rel:2,trust:5,reply:"키코쿠의 궤적만 보지 마. 상대가 움직이기 전의 발을 봐."},
      gift:{when:({p,data})=>data.trust>=55&&p.money>=15000,rel:4,trust:2,reply:lines("쓸 만한 물건이군. 고맙다.","내 취향까지 기억했나.","잘 쓸게. 네 선물은 함부로 두지 않아.")},
      dream:{when:({n})=>n.rel>=45,rel:2,trust:4,reply:"네가 정한 꿈이라면 끝까지 가 봐. 필요하면 도와주지."},
      date:{label:"로와 항구를 산책한다",when:({p,n,data})=>n.rel>=65&&data.trust>=65&&p.money>=5000,cost:5000,rel:4,trust:4,reply:lines("조용한 길로 가자.","손을 잡고 싶으면 잡아. 굳이 물을 필요 없어.","오늘은 조금 더 걷자. 출항은 내일이다.")}
    },
    stages:[
      {id:"supplies",label:"하트 해적단의 부상자와 의료품을 돕는다",when:()=>true,rel:5,trust:7,memory:{id:"law_supplies",text:"하트 해적단의 부상자 치료를 도움"},reply:"선원들을 도와준 일은 기억해 두지."},
      {id:"promise",label:"선원들의 비밀과 약속을 지킨다",when:({data})=>data.trust>=54,rel:4,trust:7,memory:{id:"law_promise",text:"로와 하트 해적단의 비밀을 지킴"},reply:"입이 무거운 녀석은 믿을 만하지."},
      {id:"corazon",label:"코라손에 관한 이야기를 조용히 들어준다",when:({data})=>data.trust>=65,rel:5,trust:7,memory:{id:"law_corazon",text:"코라손과 플레반스에 관한 로의 이야기를 들음"},reply:"그 사람이 없었다면 지금의 나는 없었겠지. …들어줘서 고맙다."}
    ],
    pendingScene:travelScene,parallelEncounter:ctx=>{const n=ctx.n;return fullDialogue(ctx.p,n)&&n?.dialogue?.visits&&eventGap(n.dialogue)?affection(ctx)||teamUp(ctx):null;},
    encounter:ctx=>{
      const {p,n,restore}=ctx,place=p.place?.name;
      const full=fullDialogue(p,n), gap=(news("egghead")||n||window.FamilyRoute?.priority()==="law")?1:4;
      const turn=p.age;
      let shown=!!restore?.applied;
      const ready=()=>present({p,n})&&p.age===turn&&p.place?.name===place&&fullDialogue(p,n)===full&&(shown||p.age-(p.seenScenes?.lawAudience??-Infinity)>=gap);
      if(!ready())return null;
      // After Egghead, the two ports are the main meeting route (85% per eligible encounter attempt).
      if(!restore && news("egghead") && route(p.place) && window.FamilyRoute?.priority()!=="law" && Math.random()>=0.85)return null;
      const mark=()=>{shown=true;(p.seenScenes||={}).lawAudience=p.age;};
      if(!full)return {key:casualKey,specialPlace:place,tags:artTags({n}),essential:true,minAge:18,callbackValid:ready,
        title:"트라팔가 로와의 만남",body:"항구에서 하트 해적단의 선장 트라팔가 로와 마주쳤습니다. 로가 키코쿠를 어깨에 걸친 채 당신을 살핍니다.",
        effect:mark,
        choices:[{title:"싸우기",desc:"수술수술 열매의 능력자와 맞선다.",run:()=>{
          if(!ready())return;mark();
          battle({foe:"트라팔가 로",base:-0.26,nonFatal:true,loseHp:[12,22],
            win:()=>{p.reputation+=6;log("트라팔가 로와의 승부에서 이김");},
            lose:()=>log("트라팔가 로와의 승부에서 패배함")});
        }},{title:"가벼운 대화만 하기",run:()=>{if(!ready())return;mark();p.knowledge+=2;log("트라팔가 로와 항구에서 가볍게 이야기를 나눔");}}]};
      return {key:meetingKey,specialPlace:place,tags:artTags({n}),essential:true,minAge:18,callbackValid:ready,
        title:!n?"하트 해적단과의 만남":n.role==="배우자"?"로와 다시 만난 하루":n.role==="연인"?"로와의 항구 데이트":"하트 해적단과의 재회",
        body:!n?"정박지에서 의료품을 옮기는 베포와 마주쳤습니다. 그 뒤에서 얼룩무늬 모자를 쓴 선장이 당신을 살핍니다.":"로가 잠시 선원들에게 일을 맡기고 당신을 향해 다가옵니다.",
        effect:mark,
        choices:[{title:"인사를 건네고 돌아간다",run:()=>log("하트 해적단에 인사를 건넴")}]};
    }
  });
})();
