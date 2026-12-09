/* 해군 전함 이동 및 임무 — 기존 전투/공적/도착/저장 엔진을 사용한다. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NavyWarshipMissions=api;})(globalThis,function factory(){
  "use strict";
  const PORTS=new Set(["후샤 마을","오렌지 마을","시롭 마을","코코야시 마을","쉘즈 타운","로그타운","워십 아일랜드","군함섬 근해","태엽섬","왕관섬","메카 섬","루루카 섬","이르시아 왕국","꽃의 나라","미니언 섬","루브닐 왕국","토리노 왕국","바테리라","소르베 왕국","브리스 왕국","드럼섬","나노하나","모크 타운","워터 세븐","롱 링 롱 랜드","샤본디 제도","G-8 나바론","스파 아일랜드","리틀 이스트 블루","핸드 아일랜드","드레스로자 왕도","프로덴스 왕국","델타 섬","아스카 섬"]);
  const BASES=new Set(["쉘즈 타운","로그타운","G-8 나바론"]);
  const BLUES=["이스트 블루","웨스트 블루","노스 블루","사우스 블루"];
  const CONFIG=Object.freeze({interval:2,chance:.48,officer:3,commander:8});
  const MISSIONS=Object.freeze({
    patrol:{title:"순찰 임무",brief:"항구와 인근 해역의 안전을 확인하는 순찰이다.",action:"수상 선박을 검문한다",safe:"항로를 조사하고 보고한다",merit:3},
    transfer:{title:"해군 기지 전속",brief:"해군 기지에 인력이 부족하다는 보고가 들어왔다.",action:"새 부대의 훈련과 인수인계를 맡는다",safe:"보급과 문서 정리를 돕는다",merit:2},
    raid:{title:"해적 토벌 작전",brief:"근해에서 해적선의 습격이 잇따르고 있다.",action:"해적선을 나포한다",safe:"민간 선박을 대피시킨다",merit:5,battle:true},
    rescue:{title:"민간인 구출 작전",brief:"해적의 위협에 노출된 주민들이 구조를 요청했다.",action:"해적을 막고 주민을 구출한다",safe:"후방에서 주민의 탈출을 돕는다",merit:5,battle:true},
    hq:{title:"해군 본부 연락 임무",brief:"본부로부터 기밀 지시가 도착했다. 지정 항구의 연락 장교와 접선해야 한다.",action:"본부 지시를 인수하고 지역 상황을 보고한다",safe:"연락선의 보급을 지원한다",merit:3},
    escort:{title:"군수 수송선 호위",brief:"군수물자를 실은 수송선이 다음 항구까지 보호를 요청했다.",action:"전방을 경계하며 수송선을 호위한다",safe:"선박의 안전 점검을 맡는다",merit:4,battle:true},
    prisoner:{title:"범죄자 호송 임무",brief:"체포한 해적을 지정 항구에서 임펠다운행 호송선에 인계해야 한다.",action:"죄수 인계와 경계를 맡는다",safe:"후방의 경비와 명단 확인을 돕는다",merit:3},
    fleet:{title:"대규모 함대 작전",brief:"여러 전함이 합동으로 근해의 해적 함대를 소탕한다.",action:"선봉 전함을 지휘한다",safe:"후방 지원 함대를 지휘한다",merit:7,battle:true,command:true},
    leave:{title:"전함 편승 휴가",brief:"정기 보급 항해에 편승해 다른 섬에서 휴가를 보낼 기회다.",action:"섬에서 휴가를 보낸다",safe:"항구에서 휴식한다",merit:0}
  });
  const eligible=p=>!!p&&p.age>=16&&p.status==="해군"&&p.job==="해군"&&!p.story&&!p.flags?.storyFinale?.completed&&!p.flags?.retired&&!p.flags?.impelDown&&p.health>0;
  function create(api){
    const player=api.player, rank=p=>Number(p.rankLevel)||0;
    const locked=()=>!!api.settled();
    const valid=()=>eligible(player())&&!api.freed();
    const all=()=>api.places().filter(x=>PORTS.has(x.name));
    function resolve(name){return all().find(x=>x.name===name);}
    function destinations(p){
      const r=rank(p),here=p.place||{};
      return all().filter(x=>{
        if(x.name===here.name||(x.country&&here.country&&x.country===here.country))return false;
        if(x.sea===p.sea)return true;
        if(r>=CONFIG.commander)return BLUES.includes(x.sea)||x.sea==="그랜드 라인 전반부"||x.sea==="신세계";
        if(r<CONFIG.officer)return false;
        return (BLUES.includes(p.sea)&&x.sea==="그랜드 라인 전반부")||
          (p.sea==="그랜드 라인 전반부"&&(BLUES.includes(x.sea)||x.sea==="신세계"))||
          (p.sea==="신세계"&&x.sea==="그랜드 라인 전반부");
      });
    }
    const pending=()=>player()?.flags?.navyWarshipMission;
    function active(stage){
      const p=player(),m=pending();
      return valid()&&!!m&&m.stage===stage&&m.career===p.careerStartAge&&p.place?.name===m.dest&&!!resolve(m.dest)&&!!MISSIONS[m.kind];
    }
    function addNext(s){if(s)api.insert(s);}
    function gain(m,amount){if(amount>0)api.merit(amount);api.log(m);}
    function finish(m){
      m.stage="return";
      addNext(restore("job_navy_warship_return"));
    }
    function outcome(){
      if(!active("mission"))return null;
      const p=player(),m=pending(),kind=MISSIONS[m.kind],origin=m.origin,dest=m.dest;
      const isCurrent=()=>active("mission")&&pending().kind===m.kind&&pending().dest===dest&&pending().origin===origin;
      const run=main=>{
        if(!isCurrent())return;
        const q=player(),current=pending();
        let won=true;
        if(main&&kind.battle){
          // Keep the foe deterministic when the existing tactical engine replays the choice.
          const base=m.kind==="fleet"?-.12:q.sea==="신세계"?.05:.35;
          won=api.battle({foe:dest+(m.kind==="fleet"?" 근해 해적 연합 함대":" 근해 해적단"),base,loseHp:[8,20],nonFatal:true});
        }
        if(won){
          const reward=main?kind.merit:Math.min(2,kind.merit);
          gain(kind.title+(main?" 완료":" 후방 지원 완료"),reward);
          q.knowledge=Math.min(100,(q.knowledge||0)+(main?2:1));
          if(m.kind==="leave"){q.happiness=Math.min(100,(q.happiness||0)+4);q.health=Math.min(100,q.health+3);}
          if(main&&m.kind==="rescue")q.relationship=Math.min(100,(q.relationship||0)+3);
          if(main&&kind.command&&rank(q)>=CONFIG.commander&&q.flags.navyLastCommandVictoryAge!==q.age){
            q.flags.navyLastCommandVictoryAge=q.age;
            q.flags.navyCommandVictories=(q.flags.navyCommandVictories||0)+1;
          }
        } else api.log(kind.title+" 실패 — 부대가 후퇴함");
        finish(current);
      };
      const headquarters=api.seen("newera")?"신해군 본부":api.seen("marineford")?"전후 해군 본부":"마린포드 해군 본부";
      return {key:"job_navy_warship_mission",title:dest+" — "+kind.title,body:kind.brief+(m.kind==="hq"?" "+headquarters+"의 연락 장교가 기다리고 있다.":""),essential:true,minAge:16,specialPlace:dest,callbackValid:isCurrent,choices:[
        {title:kind.action,desc:kind.battle?"전투에 승리하면 공적을 얻는다.":kind.merit?"임무를 완수하고 공적을 얻는다.":"휴식으로 건강과 행복을 회복한다.",run:()=>run(true)},
        {title:kind.safe,desc:"위험을 줄이고 지원 업무를 맡는다.",run:()=>run(false)}
      ]};
    }
    function returnScene(){
      if(!active("return"))return null;
      const m=pending(),origin=m.origin,dest=m.dest;
      const isCurrent=()=>active("return")&&pending().origin===origin&&pending().dest===dest;
      const end=back=>{
        if(!isCurrent())return;
        const q=player();
        if(back&&!locked()){
          const place=resolve(origin)||api.places().find(x=>x.name===origin);
          if(place){api.arrive(place);api.log("해군 전함을 타고 "+origin+"으로 복귀함");}
        }else api.log(dest+"에 남아 해군 복무를 이어감");
        delete q.flags.navyWarshipMission;
      };
      return {key:"job_navy_warship_return",title:"해군 전함 — 임무 종료",body:dest+"에서 임무를 마쳤다. 전함은 "+origin+"으로 돌아갈 준비를 하고 있다.",essential:true,minAge:16,specialPlace:dest,callbackValid:isCurrent,choices:[
        {title:"전함을 타고 "+origin+"으로 복귀한다",desc:"원래 근무하던 섬으로 돌아간다. 정착 중이면 이동하지 않는다.",run:()=>end(true)},
        {title:"이곳에 남는다",desc:"현지 근무를 신청한다. 이후 이 섬의 사건을 경험한다.",run:()=>end(false)}
      ]};
    }
    function restore(key){return key==="job_navy_warship_mission"?outcome():key==="job_navy_warship_return"?returnScene():null;}
    function offer(){
      const p=player();
      if(!valid())return null;
      if(pending()){
        const s=restore("job_navy_warship_"+pending().stage);
        if(s)return s;
        delete p.flags.navyWarshipMission;
      }
      if(locked()||!p.place||p.age-(p.flags.navyWarshipOfferAge??-99)<CONFIG.interval)return null;
      const dests=destinations(p);
      if(!dests.length||api.random()>=CONFIG.chance)return null;
      const r=rank(p),origin=p.place.name,career=p.careerStartAge;
      const pool=Object.keys(MISSIONS).filter(k=>k!=="fleet"||r>=CONFIG.commander);
      const pick=xs=>xs[Math.min(xs.length-1,Math.floor(api.random()*xs.length))];
      const selected=[];
      for(let i=0;i<(r>=CONFIG.commander?3:r>=CONFIG.officer?2:1);i++){
        const types=pool.filter(k=>!selected.some(o=>o.kind===k)&&(k!=="transfer"||dests.some(x=>BASES.has(x.name))));
        if(!types.length)break;
        const kind=pick(types);
        let candidates=dests.filter(x=>!selected.some(o=>o.dest===x.name)&&(kind!=="transfer"||BASES.has(x.name)));
        if(!candidates.length)candidates=dests.filter(x=>kind!=="transfer"||BASES.has(x.name));
        if(!candidates.length)continue;
        selected.push({kind,dest:pick(candidates).name});
      }
      if(!selected.length)return null;
      const ready=()=>valid()&&!locked()&&!pending()&&player().place?.name===origin&&player().careerStartAge===career&&player().age-(player().flags.navyWarshipOfferAge??-99)>=CONFIG.interval;
      return {key:"job_navy_warship_offer",title:r>=CONFIG.commander?"해군 전함 — 작전 해역 결정":"해군 전함의 출항",body:r>=CONFIG.commander?"지휘관으로서 전함의 다음 작전을 결정할 차례다.":r>=CONFIG.officer?"여러 해역에서 임무 요청이 들어왔다. 어느 전함에 탑승할까?":"다른 섬으로 출동할 전함의 배치 명령이 내려왔다.",minAge:16,major:true,essential:true,specialPlace:origin,callbackValid:ready,choices:[
        ...selected.map(({kind,dest})=>({title:dest+" — "+MISSIONS[kind].title,desc:"해군 전함 이용 · 개인 비용 및 개인 선박 불필요",run:()=>{
          if(!ready())return;
          const q=player(),target=resolve(dest);
          if(!target||!destinations(q).some(x=>x.name===dest))return;
          q.flags.navyWarshipOfferAge=q.age;
          q.flags.navyWarshipMission={kind,dest,origin,career,stage:"mission"};
          api.arrive(target);
          api.log("해군 전함을 타고 "+dest+"으로 출동함");
          addNext(outcome());
        }})),
        {title:"현재 섬에서 복무를 계속한다",desc:"이번 출동을 사양한다.",run:()=>{if(ready())player().flags.navyWarshipOfferAge=player().age;}}
      ]};
    }
    return {offer,restore,destinations};
  }
  return {create,eligible,CONFIG,MISSIONS};
});
