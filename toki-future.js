/* 시간시간 열매: 100년 뒤의 IF 세계. 원작 미공개 결말을 단정하지 않는다.
 * 일반 인생 모드 전용. 기존 원작 뉴스와 별도로 관리하며 저장 데이터는 flags.tokiFuture에 둔다. */
(function(root){
  "use strict";
  const FRUIT = "시간시간 열매", YEARS = 100, MASTERY = 30;
  // 미래 도착 시점에 이미 일어난 역사와 지금 일어나는 뉴스를 분리한다.
  const HISTORY = [
    ["nobles","천룡인 제도의 폐지","한때 신을 자처했던 천룡인은 모든 특권을 잃었다. 성지에서 태어난 사람도 평범한 시민과 같은 법의 적용을 받는다."],
    ["navy","해군의 독립","옛 세계정부의 지휘권에서 벗어난 해군은 독립 헌장을 채택했다. 군함에는 특정 귀족이 아닌 바다의 시민을 지킨다는 맹세가 새겨져 있다."],
    ["slavery","노예제의 폐지","세계 연합의 협약으로 모든 국가에서 노예 매매가 금지되었다. 샤본디 제도의 옛 경매장은 해방 기념관으로 바뀌었다."],
    ["void","되찾은 공백의 100년","니코 로빈의 기록을 바탕으로 한 역사 교과서가 세대를 이어 출간되고 있다. 한때 목숨을 걸고 읽어야 했던 문자가 이제 교실 칠판에 적힌다."],
    ["redline","이어진 네 바다","레드라인의 일부가 무너진 자리에 새로운 항로가 열렸다. 항해사들은 옛 해도의 거대한 장벽을 보며 그때의 항해가 얼마나 힘들었는지 이야기한다."],
    ["fishmen","태양 아래의 어인족","어인섬에서 지상으로 이주한 이들의 후손이 항구와 학교에서 인간과 함께 살아가고 있다. 오랜 차별을 없애기 위한 노력은 여전히 이어진다."],
    ["allblue","올 블루","네 바다의 어종이 모이는 해역에는 세계 곳곳에서 요리사들이 찾아온다. 항구의 오래된 식당은 검은 다리 상디의 이름을 기리고 있다."],
    ["marijoa","마리조아의 폐허","옛 성지의 일부가 보존 구역으로 지정되었다. 무너진 궁전과 빈 옥좌는 누구도 세계 위에 군림해서는 안 된다는 역사의 증거가 되었다."],
    ["buster","버스터 콜의 폐지","섬 전체를 지우는 군사 작전이 금지되었다. 해군 사관학교에서는 오하라의 비극을 시민 보호 교육의 첫 사례로 가르친다."],
    ["union","새로운 세계 연합","각국 대표가 한자리에 모이는 회의에서 작은 섬나라에도 발언권과 투표권이 주어진다. 그곳에는 비어 있는 왕좌조차 마련되지 않는다."],
    ["revolution","혁명군의 해산","오래전 혁명군은 지배 체제가 무너진 뒤 조직을 해산했다. 옛 단원들의 후손은 해방 운동과 구호 활동의 역사를 보존하고 있다."],
    ["free_seas","자유로운 항해의 시대","신분과 출신에 따른 항로 제한이 철폐되었다. 허가 없이 바다에 나서는 것 자체로 범죄자가 되는 일은 더 이상 없다."],
    ["prison","임펠다운의 개혁","임펠다운의 고문 시설이 폐쇄되었다. 수감자에게도 재판과 기본적인 처우를 보장해야 한다는 원칙이 마련되었다."],
    ["tax","사라진 천상의 금","과거 천룡인에게 바치던 공물이 사라진 뒤 여러 섬에 병원과 학교가 들어섰다. 주민들은 자신들의 세금이 어디에 쓰이는지 공개하라고 요구한다."],
    ["ohara","오하라의 재건","불타 버렸던 오하라에 역사 연구 도시가 들어섰다. 새 도서관에는 살아남은 책과 세계 각지에서 모은 사료가 보관되어 있다."],
    ["luffy","자유의 날","몽키 D. 루피가 세계를 뒤바꾼 날을 기념하는 축제가 열렸다. 시민들은 왕관이나 군기 대신 제각기 다른 깃발을 들고 거리에서 춤을 춘다."],
    ["foosha","해적왕의 고향","후샤 마을을 찾는 여행객들이 끊이지 않는다. 주민들은 영웅의 동상보다 밀짚모자를 쓰고 웃던 소년의 이야기를 더 좋아한다."],
    ["zoro","전설의 삼도류","롤로노아 조로의 검술을 연구하는 도장이 여러 바다에 생겼다. 세 자루의 검을 제대로 다루는 사람은 여전히 극히 드물다."],
    ["nami","완성된 세계지도","나미가 남긴 세계지도를 보존한 해도 박물관이 개관했다. 현대의 항해사들은 바뀐 항로를 그 위에 덧그리며 미지의 바다를 찾아 나선다."],
    ["usopp","바다의 용감한 전사","우솝의 모험담이 새로운 어린이책으로 출간되었다. 학자들은 사실과 허풍을 구별하려 하지만 아이들은 어느 쪽이든 즐거워한다."],
    ["chopper","모두를 위한 의학","토니토니 쵸파가 남긴 연구를 계승한 의사들이 희귀 질환 치료법을 공개했다. 돈이나 종족 때문에 치료를 거절하지 않는 것이 이들의 원칙이다."],
    ["robin","역사를 되찾은 여인","니코 로빈의 역사 자료가 세계 공동 유산으로 등록되었다. 연구자들은 과거를 지우려는 권력은 다시 나타날 수 있다고 경고한다."],
    ["franky","꿈의 배","사우전드 써니호의 설계 사상을 계승한 조선소들이 새로운 배를 공개했다. 조선공들은 무엇보다 배가 선원들의 꿈을 지켜야 한다고 말한다."],
    ["brook","100년을 노래하는 해골","소울 킹 브룩의 세계 순회공연 일정이 발표되었다. 해골 가수는 여전히 살아 있는 전설이며, 무대에 오를 때마다 옛 동료들을 위한 노래를 부른다."],
    ["jinbe","바다의 기사","징베의 이름을 딴 인종 화합 장학금이 확대되었다. 어린 어인과 인간이 한 배에서 항해술을 배운다."]
  ];
  const CURRENT = [
    ["remnants","구세계정부의 잔당","옛 특권을 되찾으려는 비밀 결사가 적발되었다. 해군은 출신 가문이 아니라 실제 범죄를 기준으로 조사하겠다고 발표했다."],
    ["wealth","새로운 특권층 논란","거대 상단들이 가난한 섬의 항구를 독점하고 있다는 보도가 나왔다. 시민들은 새로운 천룡인이 생겨서는 안 된다며 시위를 열었다."],
    ["pirates","해적은 무엇인가","자유롭게 항해할 수 있는 시대에도 해적 깃발을 드는 이들이 있다. 모험가와 약탈자를 구별하는 새로운 해상법을 두고 논쟁이 벌어지고 있다."],
    ["justice","해군 내부의 정의 논쟁","강경한 진압을 요구하는 장교들과 시민의 자유를 우선하는 장교들이 공개 토론에 나섰다. 독립 해군이 스스로 권력을 견제할 수 있는지가 시험대에 올랐다."],
    ["challenger","전설을 넘어서는 자","새로운 해적이 몽키 D. 루피보다 더 자유로운 사람이 되겠다고 선언했다. 사람들은 그가 과연 무엇을 해낼지 지켜보고 있다."]
  ];
  const state = player => player?.flags?.tokiFuture || null;
  const active = player => state(player)?.version === 1;
  const owns = player => player?.fruit === FRUIT || (player?.extraFruits || []).includes(FRUIT);
  const eligible = player => !!player && owns(player) && !active(player) &&
    !player.story && !player.flags?.storyMode && !player.flags?.storyFinale?.completed &&
    !player.flags?.pendingDeath && !player.flags?.impelDown && player.health > 0 && player.age >= 16;
  const ready = player => eligible(player) && Number(player.fruitMastery) >= MASTERY;
  const makeState = (player,year) => ({
    version:1, age:player.age, year:year+YEARS, arrivalShown:false, seen:{},
    past:{job:player.job,status:player.status,rank:player.rankTitle,crew:player.crew,
      bounty:Number(player.bounty)||0, spouse:player.spouseId||null,
      achievements:[...(player.achievements||[])], pirateKing:!!player.flags?.pirateKingAchieved},
  });
  const nextNews = (s) => {
    const h=HISTORY.find(row=>!s.seen[row[0]]), c=CURRENT.find(row=>!s.seen[row[0]]);
    const count=Object.keys(s.seen).length;
    return (count>=3 && count%3===0 && c) || h || c || null;
  };
  const api={FRUIT,YEARS,MASTERY,HISTORY,CURRENT,active,owns,eligible,ready,makeState,nextNews};
  if(typeof module!=="undefined"&&module.exports){module.exports=api;return;}
  root.FutureTimeRoute=api;
  const isFuture=()=>active(p);
  const futureKey=x=>/^(toki_future_|canon_future_)/.test(String(x?.key||""));
  const valid=()=>isFuture() && p.health>0 && !p.flags.pendingDeath;
  const opt=(title,desc,run)=>({title,desc,run});
  const auto=(key,title,body,effect)=>({key,title,body,choices:null,essential:true,callbackValid:valid,effect,summary:title});
  const scene=(key,title,body,choices)=>({key:"toki_future_"+key,title,body,choices,essential:true,callbackValid:valid});
  function travel(){
    if(!ready(p))return false;
    const year=canonYear(), s=makeState(p,year);
    p.flags.tokiFuture=s;
    // 원래의 세계 뉴스 기록은 역사로 보존한다. 미표시 예약은 폐기한다.
    p.flags.canonNewsPending={};p.flags.canonNewsGap=0;
    p.delayed=[];p.newsQueue=[];p.mods=[];
    for(const n of p.npcs||[]){
      if(!n.alive)continue;
      n.age=(Number(n.age)||0)+YEARS;
      const canonical=!!(n.dialogueCanonical||n.canonId||n.canonicalId||n.canonical);
      const brook=canonical&&/브룩/.test(n.name||"");
      const giant=n.race==="거인족"||n.race==="고대 거인족"||(canonical&&/도리|브로기|하이루딘|로키/.test(n.name||""));
      const scale=giant?Math.max(3,Number(n.scale)||1):Math.max(1,Number(n.scale)||1);
      if(giant)n.scale=scale;
      if(!brook && (n.age/scale>=90 || (canonical && scale<=1))){
        n.alive=false;n.deathAge=n.age;n.deathCause="100년의 세월";
      }
      // 살아남은 장수 종족도 옛 조직 소속 그대로 자동 복귀하지 않는다.
      if(n.alive){n.lastSeen=p.age-1;}
    }
    if(p.spouseId && !(p.npcs||[]).some(n=>n.id===p.spouseId&&n.alive)){p.spouseId=null;p.partner=null;}
    p.bounty=0;p.bountyIssued=false;p.standing={};p.territory=null;
    // 이전 소속, 직급, 현역 칭호 및 조직 전용 보정만 제거한다.
    setCareer("구직 준비생","민간인");
    p.crew=null;p.vessel=null;p.ship=null;p.sRoute=null;p.saga=null;
    delete p.flags.navyDistinguishedWins;delete p.flags.navyFleetAdmiralIF;
    if(p.flags.slaveMark){p.flags.slaveMark=false;p.flags.capturedByNobles=false;}
    p.focus="휴식";
    p.flags.ownCrew=false;p.flags.yonkoUnder=false;p.flags.warlord=false;
    p.flags.alliance=false;p.flags.pirateKingAchieved=false;p.flags.pirateKingEndingQueued=false;
    p.flags.raftel=false;p.flags.onePiece=false;p.flags.emperor=false;p.flags.bestSword=false;
    p.flags.navyCommandVictories=0;
    p.flags.crewCompanions=[];for(const n of p.npcs||[]){n.isCrewCompanion=false;n.companionShipCounted=false;delete n.partyName;}
    if(p.dream?.status==="달성"){(p.completedDreams||=[]).push({...p.dream});p.dream=null;}
    delete p.flags.canonMarriage;
    delete p.flags.yonkoLord;delete p.flags.endingTitle;delete p.flags.slaveFrom;
    delete p.flags.cpInfiltration;delete p.flags.nation;delete p.flags.nationStage;
    delete p.flags.nationAsked;delete p.flags.nationRoyalCareer;delete p.flags.nationNext;
    delete p.flags.familyInterest;delete p.flags.familyChildPlan;
    delete p.flags.retired;delete p.flags.retirementCareer;
    if(p.worldMap){p.worldMap.residence=null;}
    if(p.worldMap){p.worldMap.voyage=null;}
    // 해방은 플레이어 자신의 이무 격파 업적과 구별한다. 기존 달성 업적은 보존한다.
    p.worldState={marineAlert:0,piratePower:0,unrest:0,trade:0,tech:0,epidemic:0};
    p.world={control:{}};
    window.SideDream?.leave(p);if(p.dream?.status==="진행"){s.past.dream=p.dream.id;p.dream.status="포기";}
    p.happiness-=5;
    achieve("시간의 여행자");log("시간시간 열매로 100년 후의 미래에 도착함");
    return true;
  }
  function arrival(){
    return auto("toki_future_arrival","신이 없는 세상",
      "화려한 옷을 입은 사람이 길을 지나갑니다. 당신은 무의식적으로 길을 비키려 했지만 주변 사람들은 아무렇지도 않게 걸어갑니다.\n\n‘천룡인인데 엎드리지 않아도 되는 건가요?’\n‘천룡인? 아, 역사책에서 봤어요. 옛날에 그런 사람들이 있었다면서요?’\n\n신문을 펼쳐 보니 날짜는 정확히 100년 뒤입니다. 해적왕 몽키 D. 루피가 바꾸어 놓은 세계에서는 천룡인의 특권과 노예제가 사라졌고, 해군은 독립했습니다. 당신이 알던 시대는 이미 역사가 되었습니다. (게임 IF 미래)",()=>{state(p).arrivalShown=true;});
  }
  function news(row){
    if(!row)return null;
    const [id,title,body]=row, historical=HISTORY.includes(row);
    return auto("canon_future_"+id,"세계의 소식 — "+title,
      (historical?"[100년 뒤 돌아보는 역사] ":"[미래의 소식] ")+body,()=>{
        const s=state(p);if(!Object.hasOwn(s.seen,id))s.seen[id]=p.age;
      });
  }
  function train(){
    return {key:"toki_practice",title:"미래를 향하는 능력",body:"시간시간 열매의 힘을 익히고 있습니다. 과거로 갈 수는 없지만 자신의 몸을 미래로 보낼 수 있다는 사실을 깨닫습니다.",
      essential:true,minAge:16,callbackValid:()=>eligible(p)&&!ready(p),choices:[
        opt("시간의 흐름을 집중해서 느낀다","열매 숙련도 +4",()=>{if(eligible(p))p.fruitMastery=Math.min(40,(Number(p.fruitMastery)||0)+4);}),
        opt("무리하지 않고 조금씩 익힌다","열매 숙련도 +2",()=>{if(eligible(p))p.fruitMastery=Math.min(40,(Number(p.fruitMastery)||0)+2);})
      ]};
  }
  function offer(){
    let jumped=false;
    return {key:"toki_departure",title:"100년 너머의 세계",body:"당신은 100년 후의 미래에 자신을 보낼 수 있습니다. 나이와 능력, 소지금은 유지되지만 현재의 인연은 세월의 영향을 받고 조직과 직급을 잃게 됩니다. 과거로 돌아갈 수 없으며 한 인생에 한 번만 사용할 수 있습니다.",
      essential:true,major:true,minAge:16,callbackValid:()=>ready(p),choices:[
        {...opt("100년 후의 미래로 떠난다","돌아올 수 없는 선택 · 미래 IF 세계 시작",()=>{jumped=travel();}),
          after:()=>{if(jumped){buildResumableYear();showScene();}else finishScene();}},
        opt("아직 이 시대에 남는다","2년 뒤 다시 선택할 수 있다",()=>{p.flags.tokiOfferAfter=p.age+2;})
      ]};
  }
  const LIFE=[
    ["school","교실의 역사책","아이들이 공백의 100년을 배우고 있습니다. 예전에는 읽는 것만으로 목숨을 잃을 수 있었던 역사입니다.","당시의 이야기를 들려준다","지식 +4 · 관계 +2",()=>{p.knowledge+=4;p.relationship+=2;}],
    ["auction","경매장의 마지막 문","샤본디의 옛 노예 경매장 사진이 해방 기념관의 순회 전시회에 걸렸습니다. 관람객들은 사진 속 쇠사슬을 보고 말을 잃습니다.","전시를 천천히 둘러본다","지식 +3 · 행복 +2",()=>{p.knowledge+=3;p.happiness+=2;}],
    ["mixed","한 배에 오른 사람들","인간과 어인, 거인족 선원들이 함께 배를 수리하고 있습니다. 당신이 살던 시대와는 사뭇 다른 풍경입니다.","수리를 돕는다","관계 +4 · 건강 -1",()=>{p.relationship+=4;p.health-=1;}],
    ["map","달라진 항로","낡은 해도를 들고 있자 항해사가 웃으며 새로운 지도를 펼칩니다. 옛날에는 지나갈 수 없었던 길이 표시되어 있습니다.","새 항로를 배운다","항해술 +4",()=>{sk("항해술",4);}],
    ["medicine","작은 섬의 진료소","쵸파의 의학을 계승했다는 무료 진료소에서 여행객도 치료받을 수 있다고 합니다.","진료를 받는다","건강 +5",()=>{p.health+=5;}],
    ["festival","밀짚모자 축제","사람들은 오래전 해적왕을 기억하며 웃고 노래합니다. 아이들이 손으로 만든 밀짚모자를 나누어 줍니다.","축제에 함께한다","행복 +5 · 관계 +2",()=>{p.happiness+=5;p.relationship+=2;}],
    ["guards","시민과 해군","독립 해군의 순찰대가 항구의 실종자를 찾고 있습니다. 지나가던 시민들도 수색에 참여합니다.","수색을 돕는다","명성 +3 · 건강 -2",()=>{p.reputation+=3;p.health-=2;}],
    ["labor","항구의 일거리","새로운 시대의 상선이 짐을 싣고 있습니다. 항구의 인부가 하루 동안 함께 일할 사람을 찾습니다.","짐을 옮기고 품삯을 받는다","12만 베리 · 건강 -2",()=>{p.money+=120000;p.health-=2;}],
    ["training","새로운 시대의 도장","검술과 무투술을 함께 가르치는 도장입니다. 이곳의 사범은 오래된 기술도 새로운 시대의 기술도 존중합니다.","대련을 신청한다","전투력 +2 · 무투술 +3",()=>{p.combat+=2;sk("무투술",3);}],
    ["rest","바다가 보이는 벤치","한 세기가 흘렀어도 파도 소리는 달라지지 않았습니다. 잠시 바다를 바라볼 여유가 생겼습니다.","편히 쉰다","건강 +3 · 행복 +3",()=>{p.health+=3;p.happiness+=3;}]
  ];
  function life(row){
    const [id,title,body,action,desc,run]=row;
    return scene("life_"+id,title,body,[opt(action,desc,run),opt("조용히 지나간다","행복 +1",()=>{p.happiness+=1;})]);
  }
  function career(){
    return scene("career","새로운 시대에서의 첫 직업","과거의 경력은 오래된 기록으로 남았습니다. 새로운 시대에서 어떤 삶을 시작할지 결정해야 합니다.",[
      opt("독립 해군에 지원한다","해군 신입으로 시작",()=>{setCareer("해군","해군");log("독립 해군에 입대함");}),
      opt("모험가로 살아간다","민간 모험가로 시작",()=>{setCareer("모험가","민간인");}),
      opt("상인으로 살아간다","민간 상인으로 시작",()=>{setCareer("상인","민간인");}),
      ...(root.FutureCharacters?[root.FutureCharacters.careerExtra()]:[]),
      opt("아직 결정하지 않는다","내년에도 진로를 선택할 수 있다",()=>{})
    ]);
  }
  function promotion(){
    return scene("promotion","새 시대의 승진 심사","지금까지 쌓아 온 실적과 능력을 평가받을 기회입니다.",[
      opt("승진 심사에 응한다","기존 승진 자격을 만족하면 다음 직급으로 진급",()=>{if(advanceCareerRank())log("미래에서 "+p.rankTitle+"으로 승진함");}),
      opt("지금의 자리에 머문다","현재 직급 유지",()=>{})
    ]);
  }
  function personal(){
    const s=state(p),old=s.past;
    if(!s.personalShown && (old.bounty||old.crew||old.pirateKing||old.achievements.length)){
      return auto("toki_future_personal","100년 전의 기록",
        old.bounty>0?"골동품 상점에 100년 전의 현상수배서가 걸려 있습니다. 이름도 얼굴도 당신과 같습니다. 마지막 현상금은 "+old.bounty.toLocaleString("ko-KR")+"베리였습니다.":old.crew?"오래된 항해 기록에서 과거에 몸담았던 해적단의 이름, "+old.crew+"을 발견했습니다.": "도서관에서 오래전 시대의 기록을 읽으며 당신이 직접 살았던 순간들을 떠올립니다.",
        ()=>{s.personalShown=true;});
    }
    if(!s.familyShown && old.spouse){
      const n=(p.npcs||[]).find(x=>x.id===old.spouse);
      if(n&&!n.alive)return auto("toki_future_family","그리운 사람의 이름","오래된 기록에서 배우자 "+n.name+"의 이름을 발견했습니다. 당신에게는 얼마 전까지 함께했던 사람이지만, 이곳에서는 한 세기의 시간이 흘렀습니다.",()=>{s.familyShown=true;p.happiness-=4;});
    }
    return null;
  }
  function buildFuture(){
    const s=state(p);
    scenes=[];sceneIndex=0;
    if(!s.arrivalShown)scenes.push(arrival());
    const memory=personal();if(memory)scenes.push(memory);
    if(p.job==="구직 준비생")scenes.push(career());
    // 직업 심사는 기존 자격 검사와 승진 로직을 이용한다.
    if(p.job!=="구직 준비생" && p.age>=18 && promotionReady())scenes.push(promotion());
    const cast=root.FutureCharacters?.yearly()||[];
    if(root.FutureEventFilter){root.FutureEventFilter.addOrdinary(LIFE.map(life),cast);return;}
    scenes.push(...cast);
    const start=((p.age-s.age)*3)%LIFE.length;
    const count=Math.max(annualMinimum(p),3);
    for(let i=0;i<count;i++)scenes.push(life(LIFE[(start+i)%LIFE.length]));
  }
  api.restore=function(key){
    // Time-fruit offers can be pending in a save from before the jump.
    if(!isFuture()){
      if(key==="toki_practice"&&eligible(p)&&!ready(p))return train();
      if(key==="toki_departure"&&ready(p)&&p.age>=(p.flags.tokiOfferAfter||0))return offer();
      return null;
    }
    if(key==="toki_future_personal"||key==="toki_future_family"){
      const x=personal();
      return x?.key===key?x:null;
    }
    if(key.startsWith("toki_future_reuse_")||key.startsWith("toki_future_special_"))return root.FutureEventFilter?.restore(key)||null;
    if(key.startsWith("toki_future_cast_"))return root.FutureCharacters?.restore(key)||null;
    if(key==="toki_future_arrival")return arrival();
    if(key==="toki_future_career")return career();
    if(key==="toki_future_promotion")return promotion();
    if(key.startsWith("canon_future_"))return news([...HISTORY,...CURRENT].find(row=>"canon_future_"+row[0]===key));
    if(key.startsWith("toki_future_life_")){const row=LIFE.find(row=>"toki_future_life_"+row[0]===key);return row?life(row):null;}
    return null;
  };
  const oldBuild=buildYearScenes;
  buildYearScenes=function(){
    if(isFuture()){buildFuture();return;}
    const result=oldBuild.apply(this,arguments);
    if(eligible(p)){
      if(!ready(p))scenes.unshift(train());
      else if(p.age>=(p.flags.tokiOfferAfter||0))scenes.unshift(offer());
    }
    return result;
  };
  const oldCanonScenes=canonScenes;
  canonScenes=function(force){
    if(!isFuture())return oldCanonScenes.apply(this,arguments);
    if(force||!shouldShowCanonNews(p))return [];
    const row=nextNews(state(p));
    if(!row||scenes.some(x=>x?.key==="canon_future_"+row[0]))return [];
    return [news(row)];
  };
  const oldCanonYear=canonYear;
  canonYear=function(turnAge=p.age){return isFuture()?state(p).year+Math.max(0,turnAge-state(p).age):oldCanonYear.apply(this,arguments);};
  const oldLifeYear=lifeCalendarYear;
  lifeCalendarYear=function(){return oldLifeYear.apply(this,arguments)+(isFuture()?YEARS:0);};
  const oldEra=canonEraLabel;
  canonEraLabel=function(){return isFuture()?"IF — 100년 후의 자유로운 세계":oldEra.apply(this,arguments);};
  const oldFreed=worldFreed;
  worldFreed=function(){return isFuture()||oldFreed.apply(this,arguments);};
  const oldMilestone=nextCanonMilestone;
  nextCanonMilestone=function(){return isFuture()?null:oldMilestone.apply(this,arguments);};
  const oldMod=canonModActive;
  canonModActive=function(){return !isFuture()&&oldMod.apply(this,arguments);};
  const oldFit=fitScene;
  fitScene=function(x){return isFuture()?(root.FutureEventFilter?root.FutureEventFilter.fit(x):(futureKey(x)&&(!x.callbackValid||x.callbackValid())?x:null)):oldFit.apply(this,arguments);};
  const oldSupplement=nextAnnualSupplement;
  nextAnnualSupplement=function(){if(!isFuture())return oldSupplement.apply(this,arguments);if(root.FutureEventFilter)return root.FutureEventFilter.supplement(LIFE.map(life));const row=LIFE.find(r=>!scenes.some(x=>x?.key==="toki_future_life_"+r[0]));return row?life(row):null;};
})(typeof globalThis!=="undefined"?globalThis:this);
