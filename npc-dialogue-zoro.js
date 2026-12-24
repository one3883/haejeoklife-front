(() => {
  "use strict";
  const name = "롤로노아 조로", meeting = "dialogue_zoro_meeting", travel = "dialogue_zoro_travel";
  const news = id => canonNewsApplied(id), age = () => canonYear() - 1503;
  const trainingPeriod = () => news("sabaody") && !news("return");
  const trainingIsland = "쿠라이가나 섬";
  const npc = () => (p.npcs || []).find(n => n.dialogueProfile === "zoro") || (p.npcs || []).find(n => n.name === name);
  const lover = (n, P=p) => !!n?.alive && n.role === "연인" && P.saga?.loverId === n.id;
  const married = (n,P=p) => !!n?.alive && n.role === "배우자" && P.spouseId === n.id;
  const bonded = (n,P=p) => lover(n,P) || married(n,P);
  const full = (P,n) => (P.dream?.id === "romance" && P.dream.status !== "포기") || !!window.SideDream?.has("romance",P) || bonded(n,P) || !!n?.dialogue?.visits || !!window.FamilyRoute?.supports("zoro",P);
  const sword = () => skv("검술");
  const rank = () => p.flags.bestSword ? 3 : sword() >= 80 ? 2 : sword() >= 45 ? 1 : 0;
  const swordsman = () => p.flags.bestSword || p.dream?.id === "swordsman" || /검사|검객|검술/.test(p.job || "") || sword() >= 35;
  const mainRoute = () => news("egghead") ? ["엘바프","엘바프 항구"]
    : news("wano") ? ["에그헤드","꽃의 도읍","쿠리","에비스 마을"]
    : news("dressrosa") ? ["조우","꽃의 도읍","쿠리","에비스 마을"] // 조로는 홀케이크 원정에 불참
    : news("return") ? ["샤본디 제도","어인섬","펑크 해저드","드레스로자 왕도","그린 비트"]
    : news("sabaody") ? [trainingIsland] // 수련기는 쿠라이가나 섬에서만
    : news("enies") ? ["워터 세븐","롱 링 롱 랜드","스릴러 바크","샤본디 제도"]
    : news("crocodile") ? ["나노하나","알바나","모크 타운","엔젤 아일랜드","워터 세븐"]
    : news("luffy_departure") ? ["쉘즈 타운","오렌지 마을","시롭 마을","발라티에","코코야시 마을","로그타운","드럼섬","나노하나","알바나"]
    : ["시모츠키 마을","쉘즈 타운"];
  // 주변 섬만 허용한다. 수련기와 엘바프 이후에는 임의로 다른 바다에 출현하지 않는다.
  const stray = () => news("egghead") || (news("sabaody") && !news("return")) ? []
    : news("wano") ? ["그린 비트"]
    : news("dressrosa") ? ["그린 비트","드레스로자 왕도"]
    : news("return") ? ["모크 타운"]
    : news("enies") ? ["스파 아일랜드"]
    : news("crocodile") ? ["유바","롱 링 롱 랜드"]
    : ["시모츠키 마을","후샤 마을"];
  const location = place => mainRoute().includes(place) ? "main" : stray().includes(place) ? "stray" : null;
  const free = P => P.age >= 18 && age() >= 18 && P.status !== "천룡인" && !["노예","수감자"].includes(P.job) && !P.flags?.impelDown && !P.flags?.pendingDeath;
  const alive = n => n?.alive !== false && !p.flags?.zoroDead;
  const trainingHere = P => trainingPeriod() && P.place?.name === trainingIsland;
  const here = (P,n) => (free(P) || (trainingHere(P) && P.age >= 16 && age() >= 18 && P.status !== "천룡인" && !["노예","수감자"].includes(P.job) && !P.flags?.impelDown && !P.flags?.pendingDeath)) && alive(n) && !!location(P.place?.name);
  function present({p:P,n}) {
    if(window.CompanionDream?.member(P))return !!window.CompanionDream.supportReady(P)&&free(P)&&alive(n)&&!(n?.role==="배우자"&&P.spouseId!==n.id);
    if (!here(P,n)) return false;
    if (n?.role === "배우자" && P.spouseId !== n.id) return false;
    if (location(P.place.name)==="main") return true;
    // 길치 조우는 생성 시에만 한 번 굴리고 실제 표시/대화에서 재추첨하지 않는다.
    const hit=P.flags.zoroStrayMeeting;
    return hit?.age===P.age && hit.place===P.place.name;
  }
  const eligible = ({p:P,n}) => {
    const sp=npcById(P.spouseId);
    return full(P,n) && free(P) && alive(n) && !(sp?.alive && sp.role==="배우자" && sp.id!==n?.id) &&
      (!n || (!isBloodRelative(n) && (!n.spouse || n.spouse===P.name)));
  };
  const tags = ({n}) => married(n) ? ["Zoro husband","Zoro"] : lover(n) ? ["Zoro relationship","Zoro"] : ["Zoro"];
  const lines = (a,b,c) => ({n}) => married(n)?c:lover(n)?b:a;
  const gain = (n,r,t) => {n.rel=Math.max(0,Math.min(100,n.rel+r));n.dialogue.trust=Math.max(0,Math.min(100,n.dialogue.trust+t));n.lastSeen=p.age;};
  const record = (n,t) => {npcStory(n,t);log(t);};
  const training = (n,skill) => {sk(skill,skill==="검술"?4:3);gain(n,3,skill==="검술"&&swordsman()?7:4);record(n,"조로와 함께 "+skill+" 수련을 함");};
  const pay = amount => {if(p.money<amount)return false;p.money-=amount;return true;};
  const c = (title,desc,run,req) => ({title,desc,run,...(req?{req}:{})});
  const rivalryLine = () => ["검은 힘으로만 휘두르는 게 아냐. 발부터 봐.","그 검, 제법이군. 다음엔 제대로 겨뤄 보자.",married(npc()) ? "네가 내 배우자라도, 검사로서는 봐주지 않아." : lover(npc()) ? "네가 내 연인인 건 맞지만, 검사로서는 봐주지 않아." : "네 실력은 인정한다. 다음엔 더 강해져서 오겠다.","네가 세계 최고의 검사라면 내 목표는 더 분명해졌군. 반드시 뛰어넘겠다."][rank()];
  function spar(n) {
    // 전용 sparring 모드: 전투 UI와 조로 SD는 그대로 사용하되 승패로 인한 사망·무기·업적·명성 변동은 없음.
    const won=battle({foe:"삼도류 검사 롤로노아 조로",base:rank()===0?-0.20:-0.30,nonFatal:true,sparring:true,loseHp:[1,3]});
    sk(swordsman()?"검술":"무투술",won?4:3);gain(n,3,5);
    record(n,won?"조로와의 대련에서 한 수 앞섬":"조로와의 대련에서 부족한 점을 배움");
    return won;
  }
  function togetherFight(n) {
    const won=battle({foe:"밀짚모자 일당을 노린 해적단",base:-0.08,extra:0.18,nonFatal:true,loseHp:[8,15],allyCanon:"zoro"});
    gain(n,won?6:2,won?8:4);
    const result=scenes[sceneIndex+1];if(result?.key?.startsWith("battle_"))result.body+="\n\n"+(won?"조로가 삼도류로 앞을 가르며 당신에게 고개를 끄덕입니다. “뒤는 맡긴다.”":"조로가 당신을 엄호해 안전한 곳까지 데리고 나옵니다.");
    record(n,won?"조로와 등을 맞대고 해적단을 물리침":"조로와 함께 싸우고 퇴각함");
  }
  function event(ctx,id,title,body,choices,condition=()=>true,cd=8) {
    const {p:P,n}=ctx, place=P.place.name, d=n.dialogue, turn=P.age, role=n.role;
    const ready=()=>p===P && P.age===turn && P.place.name===place && n.alive && n.role===role && !(married(n,P)&&["lost","drink"].includes(id)) && present({p:P,n}) && condition() && P.age-(d.zoroEvents?.[id]??-Infinity)>=cd &&
      (id==="travel" || P.age-(d.zoroLastEvent??-Infinity)>=2);
    if(married(n,P)&&["lost","drink"].includes(id))return null;
    if(!ready())return null;
    return {key:"dialogue_zoro_"+id,title,body,tags:tags({n}),specialPlace:place,minAge:18,cooldown:cd,keep:true,maxPerLife:id==="rival"?99:cd>=30?1:3,callbackValid:ready,
      choices:choices.map(x=>({...x,run:()=>{if(!ready()||(x.req?.money||0)>P.money)return; (d.zoroEvents||={})[id]=P.age;d.zoroLastEvent=P.age;x.run();}}))};
  }
  function general(ctx) {
    const {p:P,n}=ctx,d=n.dialogue;
    return [
      event(ctx,"lost","길을 잃은 조로","항구와 반대 방향으로 걷던 조로가 지도를 거꾸로 듭니다. 약속한 집결지와는 한참 떨어져 있습니다. 당신은 그의 목적지를 알고 있습니다.",[
        c("집결지까지 안내한다","친밀도와 신뢰도 상승",()=>{gain(n,5,6);record(n,"길 잃은 조로를 집결지까지 안내함");}),c("방향만 알려 준다","짧게 인사하고 각자 움직임",()=>{gain(n,2,2);record(n,"조로에게 항구 방향을 알려 줌");})]),
      event(ctx,"training","조로와의 수련","부두 뒤 공터에서 조로가 무거운 역기를 내려놓습니다. 검을 들고 연습할지, 체력을 키울지 당신에게 손짓합니다.",[
        c("검술을 함께 단련한다","검술과 신뢰 상승",()=>training(n,"검술")),c("무투술을 함께 단련한다","무투술과 신뢰 상승",()=>training(n,"무투술"))]),
      event(ctx,"drink","함께 마시는 술 한잔","조로가 술병을 두고 빈 잔을 하나 더 꺼냅니다. 각자 어떤 바다를 보고 왔는지, 앞으로 어디로 갈지 이야기가 길어집니다.",[
        c("술을 나누며 꿈을 말한다","5천 베리 · 친밀도와 신뢰",()=>{if(pay(5000)){gain(n,5,5);record(n,"조로와 술잔을 기울이며 꿈을 이야기함");}},{money:5000}),c("술 대신 차를 마시며 듣는다","신뢰 상승",()=>{gain(n,2,4);record(n,"조로의 모험 이야기를 들어 줌");})]),
      event(ctx,"promise","오래된 약속","조로가 하얀 칼집을 조용히 닦습니다. 오래전 함께 수련했던 쿠이나와 나눈 약속, 세계 최고의 검사가 되겠다는 이유를 당신에게 털어놓습니다.",[
        c("그 약속을 응원한다","신뢰가 크게 상승",()=>{gain(n,4,9);record(n,"쿠이나와의 약속을 듣고 조로의 꿈을 응원함");}),c("나도 꿈을 지키겠다고 말한다","서로의 꿈을 존중",()=>{gain(n,5,6);record(n,"조로와 서로의 꿈을 지키기로 약속함");})],()=>d.trust>=65,99),
      event(ctx,"team","조로와 협공","당신과 조로가 걷는 골목에서 해적들이 길을 막습니다. 조로가 검을 뽑으며 당신이 설 자리를 비웁니다. “뒤쪽, 부탁한다.”",[
        c("조로와 등을 맞대고 싸운다","협공 보정 · 패배 시 부상",()=>togetherFight(n)),c("주민들을 대피시킨다","조로의 전투를 뒤에서 지원",()=>{gain(n,3,5);record(n,"조로와 협력해 주민들을 대피시킴");})],()=>d.trust>=56),
      event(ctx,"spar","조로와의 대련",swordsman()?rivalryLine():"조로가 목검을 건넵니다. 실력을 비교하되 다치게 할 생각은 없다고 말합니다.",[
        c("가볍게 대련한다","비치명적 대련 · 검과 칭호를 걸지 않음",()=>spar(n)),c("자세와 호흡만 배운다","검술 또는 무투술 상승",()=>training(n,swordsman()?"검술":"무투술"))],()=>P.health>=25&&d.trust>=45),
    ].filter(Boolean);
  }
  function relationshipEvents(ctx) {
    const {p:P,n}=ctx,sp=married(n,P),d=n.dialogue;
    if(!bonded(n,P))return [];
    const E=(id,title,body,choices,cond=()=>true,cd=8)=>event(ctx,(sp?"married_":"dating_")+id,title,body,choices,cond,cd);
    const warm=(title,desc,mem,r=4,t=3)=>c(title,desc,()=>{gain(n,r,t);P.happiness+=2;record(n,mem);});
    const affection=E("affection",sp?"부부의 조용한 시간":"조로와 애정행각",sp?"오랜 항해에서 돌아온 조로가 검을 내려놓고 옆자리를 비웁니다. 말없이 당신이 다가오기를 기다립니다.":"조로가 주변을 한번 둘러본 뒤 당신 가까이 앉습니다. 손이 닿아도 이번에는 피하지 않습니다.",[
      ...(sp?[c("조로와 나란히 휴식한다","건강 +12 · 행복 +4",()=>{P.health=clamp(P.health+12);P.happiness=clamp(P.happiness+4);gain(n,3,3);record(n,"조로와 휴식하며 몸을 회복함");}),c("함께 몸을 풀고 기초 체력을 단련한다","무투술 +3 · 건강 +5",()=>{sk("무투술",3);P.health=clamp(P.health+5);gain(n,3,4);record(n,"조로와 가벼운 회복 수련을 함");})]:[warm("손을 잡는다","조용히 마음을 전함","조로와 손을 잡고 시간을 보냄"),warm("포옹한다","친밀도 상승","조로와 서로를 안아 줌"),warm("입맞춘다","친밀도 상승","조로와 입맞춤을 나눔")])]);
    const train=E("train",sp?"부부가 함께 수련하기":"함께하는 수련","동이 트기도 전에 조로가 수련 장소에 나와 있습니다. 당신 몫의 목검과 물병도 이미 놓여 있습니다.",[c("검을 맞대고 단련한다","검술 · 신뢰 상승",()=>training(n,"검술")),c("체력과 무투를 단련한다","무투술 · 신뢰 상승",()=>training(n,"무투술"))]);
    if(sp)return [affection,train,
      E("voyage","부부의 다음 항해","조로가 밀짚모자 일당의 출항 일정을 확인하고 당신의 해도를 펼칩니다. 같은 바다에서 만날 날을 정하려 합니다.",[c("가능한 구간을 함께 여행한다","원작 항로 안에서 동행",()=>{d.zoroTravel="together";n.home=P.place.name;gain(n,4,3);record(n,"조로와 함께 여행할 구간을 정함");}),c("각자의 모험을 이어간다","꿈을 서로 존중",()=>{d.zoroTravel="separate";gain(n,4,3);record(n,"조로와 각자의 항해를 응원함");})]),
      E("team","조로와 부부 협공","부두에서 해적들이 길을 막습니다. 조로는 당신이 자리를 잡는 것을 확인한 뒤 검을 뽑습니다.",[c("조로와 협공한다","협공 보정 · 부상 위험",()=>togetherFight(n)),warm("함께 피난을 돕는다","신뢰 상승","조로와 주민을 피난시킴")],()=>d.trust>=70),
      E("family","가족 꾸리기","조로가 항해를 마치고 돌아올 곳에 관해 이야기합니다. 검을 내려놓을 생각은 없지만 당신과 가족의 미래도 생각하고 있습니다.",[c("함께 돌아갈 집을 정한다","가족 계획을 시작함",()=>{d.zoroFamilyPlan=true;n.home=P.place.name;gain(n,4,5);record(n,"조로와 돌아갈 집과 가족 계획을 정함");}),...(P.gender===n.gender && !d.zoroAdopted && P.age<46 && (P.npcs||[]).filter(x=>x.role==="자녀").length<4 ? [c("돌볼 아이를 가족으로 맞는다","자녀를 입양 · 10만 베리",()=>{if(!pay(100000))return;const child=makeNpc({role:"자녀",age:0,rel:80});child.adopted=true;child.bornPlace=P.place.name;child.bornYear=lifeCalendarYear();P.children=(P.npcs||[]).filter(x=>x.role==="자녀"&&x.alive).length;d.zoroFamilyPlan=true;d.zoroAdopted=true;achieve("부모가 됨");gain(n,4,5);record(n,"조로와 아이를 가족으로 맞이함");},{money:100000})]:[]),warm("지금처럼 모험을 이어간다","자녀 계획은 보류","조로와 지금의 삶을 이어가기로 함")],()=>!d.zoroFamilyPlan||(P.gender===n.gender&&!d.zoroAdopted),12)
    ].filter(Boolean);
    return [affection,train,
      E("lap","조로의 무릎베개","수련을 끝낸 조로가 당신 곁에 앉습니다. 피곤한 듯 눈을 감았다가 조용히 당신의 무릎에 머리를 기댑니다.",[warm("잠들 때까지 머리를 쓰다듬는다","친밀도 상승","조로에게 무릎베개를 해 줌"),warm("옆에 앉아 조용히 쉰다","함께 휴식","조로와 나란히 휴식함")]),
      E("worry","무뚝뚝한 걱정","조로가 당신의 붕대를 발견하고 새 붕대를 건넵니다. 잔소리 대신 먼저 상처를 확인합니다.",[warm("괜찮다며 고맙다고 한다","신뢰 상승","조로에게 걱정해 줘서 고맙다고 말함"),warm("다음엔 함께 움직이자고 한다","서로 의지","조로와 안전하게 움직이기로 약속함")]),
      E("drink","둘만의 술자리","선원들의 소란이 멀어지고 조로가 두 잔만 남겨 둡니다. 한동안 말이 없지만 불편하지 않습니다.",[warm("잔을 부딪치며 웃는다","친밀도 상승","조로와 둘만의 술자리를 가짐"),warm("다음 꿈을 이야기한다","신뢰 상승","조로와 앞으로의 꿈을 이야기함")]),
      E("jealous","조로의 은근한 질투","다른 검사와 오래 이야기한 당신을 보더니 조로가 목검을 내밉니다. “그 녀석이랑도 그렇게 오래 수련했냐?” 시선을 돌리지만 신경이 쓰이는 눈치입니다.",[warm("조로와도 함께 수련하자고 한다","질투를 가볍게 해소","조로와 서로를 신뢰하기로 함"),warm("각자의 친구를 존중하자고 한다","서로의 자유 존중","조로와 각자의 친구를 존중하기로 함")]),
      E("date","길 잃은 데이트","조로가 길을 안내하겠다고 나섰지만 두 사람은 엉뚱한 골목에 도착합니다. 저녁 시장의 불빛이 눈앞에 펼쳐집니다.",[warm("손을 잡고 시장을 구경한다","친밀도 상승","조로와 길을 잃고 시장을 구경함"),warm("함께 지도를 읽고 돌아간다","신뢰 상승","조로와 길을 찾아 항구로 돌아감")])
    ].filter(Boolean);
  }
  function travelScene(ctx) {
    const {p:P,n}=ctx;
    if(!married(n,P)||n.dialogue.zoroTravel)return null;
    return event(ctx,"travel","결혼 후 첫 항해 — 조로","조로가 검을 챙기며 밀짚모자 일당의 출항 일정을 확인합니다. 세계 최고의 검사가 되는 약속도, 당신과의 약속도 지킬 생각입니다.",[
      c("같이 여행할 구간을 정한다","밀짚모자 항로에서만 함께 여행",()=>{n.dialogue.zoroTravel="together";n.dialogue.travel="stay";n.home=P.place.name;window.WorldMap?.setFollowing(n,false);record(n,"조로와 원작 항로가 겹칠 때 함께 여행하기로 함");}),
      c("각자의 모험을 이어간다","원작 항로에서 재회",()=>{n.dialogue.zoroTravel="separate";n.dialogue.travel="stay";n.home=P.place.name;window.WorldMap?.setFollowing(n,false);record(n,"조로와 각자의 꿈을 좇으며 재회하기로 함");})],()=>!n.dialogue.zoroTravel,99);
  }
  function rivalScene() {
    const n=npc();if(!bonded(n)||!present({p,n})||!swordsman()||p.health<25)return null;
    return event({p,n},"rival",p.flags.bestSword?"사랑하는 라이벌의 도전":"사랑하는 라이벌",rivalryLine()+" 조로가 당신 앞에 서서 목검을 듭니다. 이 승부에 검이나 목숨, 세계 최고의 칭호를 걸지는 않습니다.",[
      c("라이벌의 대련을 받아들인다","안전한 대련 · 칭호 유지",()=>spar(n)),c("다음 승부를 약속한다","관계 유지",()=>{gain(n,2,2);record(n,"조로와 다음 대련을 약속함");})],()=>bonded(n)&&swordsman(),4);
  }
  function encounter(ctx) {
    const {p:P,n,restore}=ctx,place=P.place.name,turn=P.age;
    if(window.CompanionDream?.member(P)?!present({p:P,n}):!here(P,n))return null;
    if(!restore && !trainingHere(P) && !full(P,n) && Math.random()>=0.12)return null;
    const aboard=window.CompanionDream?.supportReady(P);
     if(!aboard&&location(place)==="stray") {
      if(restore && P.flags.zoroStrayMeeting?.age!==turn)return null;
      const prior=P.flags.zoroStrayRoll;
      if(prior?.age!==turn||prior.place!==place)P.flags.zoroStrayRoll={age:turn,place,ok:Math.random()<0.09};
      if(!P.flags.zoroStrayRoll.ok)return null;
      P.flags.zoroStrayMeeting={age:turn,place};
    }
    // 대화는 전용 사건과 별개의 연간 접견으로 유지한다.
    const ready=()=>P===p&&P.age===turn&&P.place.name===place&&present({p:P,n});
    return {key:meeting,title:aboard?"선상에서 조로와 대화":trainingHere(P)?"쿠라이가나 섬의 조로":!n?"롤로노아 조로와의 만남":married(n,P)?"조로와 다시 만난 하루":lover(n,P)?"조로와의 재회":"조로와의 만남",body:aboard?"갑판에서 수련을 마친 조로가 당신에게 말을 건다.":trainingHere(P)?"미호크의 성 아래 공터에서 조로가 수련을 마치고 검을 내려놓습니다. 같은 섬에 머무는 동안 다시 만날 기회가 있습니다.":location(place)==="stray"?"엉뚱한 골목에서 초록 머리 검사가 방향을 묻습니다. 길을 잃은 조로입니다.":"수련을 마친 초록 머리 검사가 당신 쪽을 돌아봅니다. 당신에게 잠시 이야기할 시간이 생겼습니다.",tags:tags({n}),specialPlace:place,minAge:trainingHere(P)?16:18,essential:true,callbackValid:ready,choices:[c(aboard?"오늘의 대화를 마친다":"가볍게 인사하고 돌아간다",aboard?"함께 항해를 이어간다":"각자의 모험을 이어간다",()=>{if(ready())log("조로와 인사를 나눔");})]};
  }
  function parallelEncounter(ctx) {
    const {p:P,n}=ctx,d=n?.dialogue;
    if(!free(P)||!full(P,n)||!d?.visits||!present(ctx)||P.age-(d.zoroLastEvent??-Infinity)<2)return null;
    if(!trainingHere(P)&&Math.random()>=0.5)return null;
    const pool=bonded(n,P)?[...relationshipEvents(ctx),...general(ctx),...(!P.flags.bestSword?[rivalScene()].filter(Boolean):[])]:general(ctx);
    return pool.length?pool[Math.floor(Math.random()*pool.length)]:null;
  }
  NpcDialogue.register({id:"zoro",name,scenes:[meeting],storyScenes:[travel,"dialogue_zoro_rival","dialogue_zoro_lost","dialogue_zoro_team"],exclusiveRomance:true,age,present,
    annualInvitation:({p:P,n})=>here(P,n)&&(trainingHere(P)||full(P,n)),initialTrust: 28,rewardCooldown:1,
    relationship:{eligible,allowExistingWithoutDream:true,directMilestones:true,allowEarlyConfession:true,confessLabel:"조로에게 고백한다",proposeLabel:"조로에게 청혼한다",thresholds:()=>({rel:74,trust:85,marryRel:90,marryTrust:90,minYears:2}),
      lines:{reject:"…지금은 아직 아니다. 네 마음을 가볍게 받고 싶진 않아.",accept:"네 등은 믿는다. …그리고 네가 곁에 있는 것도 나쁘지 않아. 같은 마음이다.",wait:"평생을 약속하는 거잖아. 조금 더 시간을 갖자.",marry:"좋아. 내 꿈은 그대로다. 네 꿈도 포기하지 마. 같이 돌아올 곳을 만들자.",repair:"말을 안 해서 미안하다. 이번엔 제대로 듣지.",jealous:"동료는 동료야. 널 믿고 있으니 너도 날 믿어.",separate:"…알았다. 네가 선택한 길을 막진 않겠다."},
      onMarry:ctx=>{delete ctx.data.zoroTravel;ctx.data.travel="stay";ctx.n.home=ctx.p.place.name;window.WorldMap?.setFollowing(ctx.n,false);const e=travelScene(ctx);if(e&&!scenes.slice(sceneIndex+1).some(x=>x.key===e.key))scenes.splice(sceneIndex+1,0,e);},
      onSeparate:({n,data})=>{data.travel="stay";delete data.zoroTravel;delete data.zoroFamilyPlan;window.WorldMap?.setFollowing(n,false);}},
    npc:()=>({name,gender:"남성",race:"인간",role:"지인",personality:"무뚝뚝한",age:age(),aff:news("luffy_departure")?"해적":"민간인",job:news("luffy_departure")?"밀짚모자 해적단 검사":"검사",power:news("return")?92:70,rel:24}),
    artTags:tags,opening:lines("무슨 일이지? 수련 중이었다.","왔군. 옆자리 비워 뒀다.","무사히 돌아왔네. 짐부터 내려놔."),recall:lines("지난번에 했던 얘기는 기억한다.","늦었잖아. …됐어, 무사하면 됐지.","다친 곳은 없나? 항해 얘기는 밥 먹고 하자."),
    onDialogueUpdate:({n})=>{n.dialogueCanonical=true;n.scale=1;n.age=age();if(news("luffy_departure")){n.aff="해적";n.job="밀짚모자 해적단 검사";}},
    actions:{talk:{rel:4,trust:4,reply:lines("짧게 말해. 듣고 있으니까.","네 얘기라면 조금 더 들어 주지.","오늘은 네 얘기부터 듣자.")},
      ask:{options:[{label:"검술에 대해 묻는다",rel:2,trust:4,reply:()=>rivalryLine()},{label:"밀짚모자 동료들의 안부를 묻는다",when:()=>news("luffy_departure"),rel:3,trust:4,reply:"시끄럽기는 해도 믿을 만한 녀석들이지."},{label:"쿠이나와의 약속을 듣는다",when:({data})=>data.trust>=65,rel:4,trust:6,reply:"둘 중 하나는 반드시 세계 최고의 검사가 되기로 했어. 그 약속은 아직 끝나지 않았다."},{label:"서로의 꿈을 응원한다",when:({n})=>bonded(n),rel:4,trust:4,reply:"내가 가는 길도 네가 가는 길도 끝까지 가는 거다."}]},
      train:{when:({p:P})=>P.health>=25,rel:3,trust:4,skill:null,resolve:()=>({skill:[swordsman()?"검술":"무투술",swordsman()?4:3],trust:swordsman()?7:4,reply:rivalryLine()})},
      meal:{label:"함께 술 마시기",cost:5000,when:({p:P})=>P.money>=5000,rel:4,trust:4,reply:lines("한 잔 정도는 괜찮겠지.","네 잔도 채워 뒀어.","오늘은 천천히 마시자.")},
      gift:{when:({p:P})=>P.money>=15000,rel:3,trust:3,reply:"쓸 만하군. 고맙다."},
      dream:{when:({n})=>n.rel>=40,rel:4,trust:6,reply:"네 꿈은 네가 지켜. 누구도 대신 정할 수 없어."},
      date:{label:"조로와 항구를 걷는다",cost:5000,when:({p:P,n,data})=>bonded(n,P)&&P.money>=5000&&data.trust>=65,rel:4,trust:3,reply:lines("길은 이쪽 아닌가?","…손 잡아. 또 길 잃으면 귀찮으니까.","오늘은 네가 길을 골라.")},
      affection:{label:"조로와 애정행각",when:({n})=>bonded(n),options:[{label:"손을 잡는다",rel:3,trust:2,reply:"…그래, 잡아."},{label:"포옹한다",rel:4,trust:2,reply:"잠깐만. 검부터 내려놓고."},{label:"입맞춘다",rel:4,trust:1,reply:"…이쪽으로 와."}]}
    },
    pendingScene:ctx=>ctx.n?.dialogue&&present(ctx)?travelScene(ctx):null,encounter,parallelEncounter
  });
  window.ZoroRoute={npc,age,location,present,bonded,trainingPeriod,trainingHere,routePlaces:mainRoute,rivalScene,friendlySpar:spar,canChallenge:()=>!window.CompanionDream?.member(p)&&age()>=18&&alive(npc()),protectedBond:()=>bonded(npc()),spouseNearby:n=>married(n)&&present({p,n}),onArrival:dest=>{const n=npc();if(married(n)&&n.dialogue?.zoroTravel==="together"&&location(dest.name)==="main"&&alive(n)){n.home=dest.name;n.lastSeen=p.age;log("조로와 밀짚모자 해적단 항로에서 다시 합류함");}},familyAllowed:n=>!!n.dialogue?.zoroFamilyPlan,stage:n=>n.rel>=65&&n.dialogue.trust>=65?"마음을 연 사이":n.rel>=52&&n.dialogue.trust>=56?"등을 맡길 수 있는 사이":n.dialogue.visits>=2?"수련 및 모험을 함께하는 사이":"낯선 사람",_test:{general,relationshipEvents,spar,travelScene,encounter}};
})();
