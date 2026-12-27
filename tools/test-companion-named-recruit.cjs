/* node tools/test-companion-named-recruit.cjs — 네임드 조우 영입·데비백파이트·결혼·꿈 이탈 규칙 검증(순수 모델) */
"use strict";
const assert=require("node:assert/strict");
const M=require("../named-recruit.js");
const C=M.CONST;
const player=(o={})=>({age:30,health:100,reputation:20,combat:60,knowledge:50,status:"해적",bounty:400000000,money:1000000,vessel:true,
 flags:{ownCrew:true,crewPolicy:{id:"recruit"}},traits:{용기:0,신중:0,선량:0,야심:0},npcs:[],dream:{id:"pirate_king",status:"진행"},...o});
const env=(o={})=>({gov:s=>["해군","사이퍼 폴"].includes(s),opposed:(a,b)=>(a==="해적"&&b==="해군")||(a==="해군"&&b==="해적"),news:()=>false,capacity:()=>true,
 stats:()=>({knowledge:50,combat:60,nav:40}),crewSize:()=>2,blocks:()=>null,...o});
const cand=id=>M.BYID.get(id);
const rng=v=>()=>v;

// 1) 명단 무결성: 전용 연애 루트 인물과 선장급은 영입·승부 모두 불가
{
 assert.equal(new Set(M.ROSTER.map(c=>c.id)).size,M.ROSTER.length);
 for(const c of M.ROSTER){assert(M.CREWS[c.crew],c.id);assert(["남성","여성"].includes(c.gender));}
 for(const id of ["nami","zoro","law","hancock","ace","crocodile"]){const c=cand(id);if(c)assert.equal(c.lock,"romance",id);}
 for(const k of Object.keys(M.CREWS)){if(k==="baroque")continue;/* 크로커다일은 연애 루트 인물이라 명단에 넣지 않는다 */if(M.CREWS[k].aff==="해적")assert(M.memberOf(k).some(c=>c.lock==="captain"),k+" captain");}
 const P=player();
 for(const c of M.ROSTER.filter(c=>c.lock)){assert(M.lockReason(P,c,env()),c.id+" talk lock");assert(M.dbfLock(P,c,env()),c.id+" dbf lock");}
 assert.match(M.lockReason(P,cand("shanks"),env()),/선장급/);
 assert.match(M.lockReason(P,cand("marco"),env()),/스토리/);
 assert.match(M.lockReason(P,cand("ace"),env()),/연애 루트/);
}

// 1-1) 세뇨르 핑크·봉쿠레·징베·우솝: 만날 수 있는 시기와 부르는 이름
{
 const P=player({reputation:30}),at=(year,...seen)=>env({year:()=>year,news:id=>seen.includes(id)}),free=(id,...a)=>M.lockReason(P,cand(id),at(...a));
 assert.equal(free("senorpink",1515),null);assert.match(free("senorpink",1525,"dressrosa"),/흩어졌음/);
 assert.equal(free("bonclay",1518),null);assert.match(free("bonclay",1505),/아직/);assert.match(free("bonclay",1522,"crocodile"),/흩어졌음/);
 assert.match(free("jinbe",1505),/아직/);assert.equal(free("jinbe",1515,"tiger"),null);assert.equal(free("jinbe",1530,"tiger","wano"),null);
 assert.match(free("usopp",1515),/아직/);assert.equal(free("usopp",1522,"luffy_departure"),null);
 for(const id of ["senorpink","bonclay","jinbe","usopp"]){const v=M.recruitChance(player({reputation:20,combat:80}),cand(id));assert(v>=.35&&v<=.6,id+" "+v);}
 assert.equal(M.crewNameOf({canonSeen:{}},cand("jinbe")),"태양 해적단");assert.equal(M.crewNameOf({canonSeen:{wano:30}},cand("jinbe")),"밀짚모자 해적단");
 assert.equal(M.ageOf(cand("usopp"),1524),19);assert.equal(M.ageOf(cand("usopp"),1540),35);assert.equal(M.ageOf(cand("vista"),1540),44);
 assert.match(M.lockReason(player({npcs:[{id:"z",canonId:"usopp",alive:true}]}),cand("usopp"),{...at(1522,"luffy_departure")}),/이미 인연/);
 assert.equal(M.crewOfLabel("바로크 워크스의 미스터 1"),"baroque");
}

// 2) 조우 이름표 → 세력
{
 assert.equal(M.crewOfLabel("흰수염 해적단의 비스타"),"whitebeard");
 assert.equal(M.crewOfLabel("돈키호테 패밀리의 디아만테"),"donquixote");
 assert.equal(M.crewOfLabel("해군 153지부의 지부 대령"),"navy");
 assert.equal(M.crewOfLabel("G-5 지부의 스모커 중장"),"navy");
 assert.equal(M.crewOfLabel("CP0의 카쿠"),"cp");
 assert.equal(M.crewOfLabel("이름 모를 해적"),null);
 assert.equal(M.crewOfLabel(""),null);
}

// 3) 확률: 명성↑ 확률↑, 격↑ 확률↓, 실패 스택은 상한까지, 3~85% 범위
{
 const c=cand("vista"),low=player({reputation:-20}),high=player({reputation:40});
 assert(M.recruitChance(high,c)>M.recruitChance(low,c));
 assert(M.recruitChance(high,cand("tashigi"))>M.recruitChance(high,cand("vista")));
 const P=player();const base=M.recruitChance(P,c);
 M.state(P).fails[c.id]=2;assert(Math.abs(M.recruitChance(P,c)-base-2*C.PITY_STEP)<1e-9);
 M.state(P).fails[c.id]=99;assert(Math.abs(M.recruitChance(P,c)-base-C.MAX_PITY)<1e-9);
 // 사황급도 명성 70·전투력 80이면 해 볼 만하되(1/3 남짓) 거저 되지는 않는다
 const mid=player({reputation:20,combat:80});
 for(const [id,lo,hi] of [["yasopp",.33,.41],["killer",.36,.45],["king",.28,.38]]){const v=M.recruitChance(mid,cand(id));assert(v>=lo&&v<=hi,id+" "+v);}
 assert(M.recruitChance(player({reputation:50,combat:100}),cand("yasopp"))<=.62);
 const kind=player({traits:{용기:0,신중:0,선량:5,야심:0}});assert(M.recruitChance(kind,c)>M.recruitChance(player(),c)); // 정의감 ↔ 선량
 const extremeLow=player({reputation:-50,combat:0});assert(M.recruitChance(extremeLow,cand("jozu"))>=.03);
 const extremeHigh=player({reputation:50,combat:100});assert(M.recruitChance(extremeHigh,cand("tashigi"),{rel:100})<=.85);
 assert(M.recruitChance(player(),c,{rel:90})>M.recruitChance(player(),c,{rel:10}));
}

// 4) 시도: 실패→스택·쿨타임·연 2회 제한, 성공→기록 초기화
{
 const P=player(),c=cand("yasopp"),e=env();
 let r=M.attempt(P,c,e,rng(.999));
 assert.equal(r.ok,false);assert.equal(M.read(P).fails.yasopp,1);assert.equal(M.read(P).until.yasopp,P.age+C.FAIL_COOLDOWN);
 assert.match(M.lockReason(P,c,e),/2년 뒤/);
 r=M.attempt(P,c,e,rng(0));assert.equal(r.blocked,true,"cooldown blocks even a lucky roll");
 P.age+=1;assert.match(M.lockReason(P,c,e),/1년 뒤/);P.age+=1;r=M.attempt(P,c,e,rng(0));assert.equal(r.ok,true);assert.equal(M.read(P).fails.yasopp,undefined);
 // 한 해 2회 제한
 const Q=player();
 M.attempt(Q,cand("roux"),e,rng(.999));M.attempt(Q,cand("vista"),e,rng(.999));
 assert.equal(M.attemptsThisYear(Q),2);
 const third=M.attempt(Q,cand("jozu"),e,rng(0));assert.equal(third.blocked,true);assert.match(third.reason,/올해/);
 Q.age+=1;assert.equal(M.attemptsThisYear(Q),0);
}

// 5) 예외: 이미 영입, 시대, 소속 적대, 명성 부족, 플레이어 조건
{
 const P=player(),e=env();
 P.npcs.push({id:"x1",namedRecruit:"vista",alive:true});
 assert.match(M.lockReason(P,cand("vista"),e),/이미 인연/);assert.match(M.dbfLock(P,cand("vista"),e),/이미 인연/);
 assert.match(M.lockReason(P,cand("jozu"),env({news:id=>id==="marineford"})),/흩어졌음/);
 assert.match(M.lockReason(P,cand("king"),env({news:()=>false})),/아직 만날 수 없는/);
 assert.equal(M.lockReason(P,cand("king"),env({news:id=>id==="oden"})),null);
 assert.match(M.lockReason(P,cand("tashigi"),e),/적대/);
 const navy=player({status:"해군",flags:{}});assert.equal(M.lockReason(navy,cand("tashigi"),e),null);
 assert.match(M.lockReason(navy,cand("vista"),e),/적대|소속/);
 assert.match(M.lockReason(player({reputation:-30}),cand("vista"),e),/명성이 부족/);
 assert.match(M.playerGate(player({story:true}),env()),/일반 모드/);
 assert.match(M.playerGate(player({age:12}),env()),/상황/);
 assert.match(M.playerGate(player(),env({capacity:()=>false})),/정원/);
 assert.match(M.playerGate(player(),env({rivalCrew:()=>true})),/다른 선장/);
 assert.equal(M.playerGate(player(),env()),null);
}

// 6) 데비백파이트: 선장·배·현상금·정부 세력·연전 제한·판정·패널티
{
 const e=env(),c=cand("cracker");
 assert.equal(M.dbfLock(player(),c,e),null);
 assert.match(M.dbfLock(player({flags:{}}),c,e),/선장/);
 assert.match(M.dbfLock(player({vessel:null}),c,e),/배가/);
 assert.match(M.dbfLock(player({bounty:1000}),c,e),/현상금이 부족/);
 assert.match(M.dbfLock(player({status:"해군",flags:{}}),cand("tashigi"),e),/선장|정부/);
 assert.match(M.dbfLock(player(),cand("tashigi"),e),/정부/);
 const P=player();
 const res=M.dbfPlay(P,c,e,rng(0));assert.equal(res.won,true);assert.equal(res.wins,3);
 assert.equal(M.read(P).dbf.wins,1);assert.equal(M.read(P).crewLock.bigmom,P.age+C.CREW_LOCK_WIN);
 assert.match(M.dbfLock(P,cand("cracker"),e),/같은 세력/);        // 동일 세력 연전 제한
 const other=M.dbfLock(P,cand("killer"),e);assert.match(other,/최근에 이미/);   // 연 1회·2년 간격
 P.age+=C.DBF_GAP;assert.equal(M.dbfLock(P,cand("killer"),e),null);
 assert.match(M.dbfLock(P,cand("cracker"),e),/같은 세력/);        // 세력 잠금은 5년
 P.age+=C.CREW_LOCK_WIN;assert.equal(M.dbfLock(P,cand("cracker"),e),null);
 const L=M.dbfPlay(player(),c,e,rng(.9999));assert.equal(L.won,false);assert.equal(L.wins,0);
 const Q=player();M.dbfPlay(Q,c,e,rng(.9999));assert.equal(M.read(Q).dbf.losses,1);assert.equal(M.read(Q).crewLock.bigmom,Q.age+C.CREW_LOCK_LOSS);
 // 판정: 3판 중 2승
 let seq=[0,.9999,0],i=0;const two=M.dbfPlay(player(),c,e,()=>seq[i++]);assert.equal(two.won,true);assert.equal(two.wins,2);
 seq=[.9999,0,.9999];i=0;assert.equal(M.dbfPlay(player(),c,e,()=>seq[i++]).won,false);
 for(const r of M.dbfRounds(player(),c,e)){assert(r.chance>=.15&&r.chance<=.85);}
 // 패배 패널티
 const flag=M.dbfPenalty(player({money:1000000,bounty:100000000}),c,"flag");
 assert.equal(flag.kind,"flag");assert(flag.money<0&&flag.money>=-1000000);assert(flag.bounty<0);assert(flag.reputation<0);
 const poor=M.dbfPenalty(player({money:500}),c,"flag");assert.equal(poor.money,-500,"cannot lose more than owned");
 const mate=M.dbfPenalty(player(),c,"n9");assert.equal(mate.kind,"companion");assert.equal(mate.companionId,"n9");
 assert(M.dbfPenalty(player(),cand("cracker"),"flag").reputation<M.dbfPenalty(player(),cand("killer"),"flag").reputation+1);
}

// 7) 꿈 궤도·경고·이탈·재회
{
 const P=player(),n={id:"n1",name:"울티",gender:"여성",age:24,scale:1,alive:true,rel:80,namedRecruit:"ulti",role:"동료"};
 const b=M.ensureBond(n,P);
 const off=M.signalsOf(P,{progress:.3});const on=age=>M.signalsOf(P,{progress:.3+(age-30)*.05});
 // 승선 직후 2년은 유예
 assert.equal(M.orbitTick(b,off,30),"ok");assert.equal(M.orbitTick(b,off,31),"ok");assert.equal(b.drift,0);
 // 진행이 없으면 stall이 쌓여 궤도에서 이탈
 let age=32;const seen=[];
 for(;age<50&&!M.wantsDeparture(b);age++){M.orbitTick(b,off,age);if(M.wantsWarning(b)&&!b.warn){seen.push("warn@"+age);b.warn=1;}}
 assert(seen.length===1,"warning comes before departure: "+seen);
 assert(M.wantsDeparture(b),"departs after warning and sustained drift");
 assert.equal(M.orbitTick(b,off,age-1),b.orbit,"same-age tick is idempotent");
 // 포기한 꿈은 더 빨리 멀어진다
 const n2={id:"n2",alive:true};const b2=M.ensureBond(n2,{age:10});
 const aband=M.signalsOf({dream:{id:"x",status:"포기"}},{});
 M.orbitTick(b2,aband,20);M.orbitTick(b2,aband,21);assert(b2.drift>=4);
 // 달성은 항상 궤도
 const done=M.signalsOf({dream:{id:"x",status:"달성"}},{});assert.equal(done.done,true);
 const b3=M.ensureBond({id:"n3"},{age:10});b3.drift=3;M.orbitTick(b3,done,20);assert.equal(b3.drift,2);
 // 동행 꿈에서 선장 곁을 떠나면 궤도 이탈
 assert.equal(M.signalsOf({dream:{id:"someone_else",status:"진행"}},{member:false}).companionOff,true);
 assert.equal(M.signalsOf({dream:{id:"someone_else",status:"진행"}},{member:true}).companionOff,false);
 assert.equal(M.signalsOf({},{}).abandoned,true);
 // 붙잡기 확률 범위
 assert(M.leaveChance({trust:0},{rel:0})>=.1&&M.leaveChance({trust:100},{rel:100})<=.6);
 // 이탈 → 재회 조건
 const q=player({age:40}),m={id:"m1",alive:true,rel:50};const bq=M.ensureBond(m,q);
 bq.state="departed";bq.departedAge=40;bq.departures=1;
 assert.match(M.reunionGate(q,m,{}),/시간/);q.age=43;assert.match(M.reunionGate(q,m,{}),/궤도/);
 M.orbitTick(bq,on(43),43);M.orbitTick(bq,on(44),44);assert.equal(bq.okStreak,2);
 q.age=44;assert.equal(M.reunionGate(q,m,{}),null);
 bq.departures=C.MAX_DEPARTURES;assert.match(M.reunionGate(q,m,{}),/정리/,"no reunion after the second departure");
 bq.departures=C.MAX_DEPARTURES-1;assert.equal(M.reunionGate(q,m,{}),null);
 bq.departures=3;assert.match(M.reunionGate(q,m,{}),/정리/);
 bq.departures=1;bq.state="closed";assert(M.reunionGate(q,m,{}));
 m.alive=false;bq.state="departed";assert(M.reunionGate(q,m,{}));
}

// 7-1) 약속을 어기면 50% 확률로 떠난다
{
 const mk=()=>{const b=M.ensureBond({id:"p1",alive:true},{age:30});b.promiseAge=31;b.drift=C.DRIFT_WARN;b.warn=0;return b;};
 let b=mk();assert.equal(M.promiseCheck(b,.49),"leave");assert.equal(b.promiseBroken,true);assert.equal(b.warn,1);assert.equal(b.promiseAge,undefined);
 assert(M.wantsDeparture(b),"broken promise leads to departure before drift reaches the leave line");
 b=mk();assert.equal(M.promiseCheck(b,.5),"warn");assert.equal(b.warn,0);assert.equal(b.promiseAge,undefined);
 assert(M.wantsWarning(b),"spared once: plain warning again");assert.equal(M.promiseCheck(b,0),null,"a promise is judged only once");
 b=mk();b.drift=1;assert.equal(M.promiseCheck(b,0),null,"not broken while still near the dream");
 b=M.ensureBond({id:"p2",alive:true},{age:30});b.drift=C.DRIFT_WARN;assert.equal(M.promiseCheck(b,0),null,"no promise, no check");
 assert.equal(C.BROKEN_LEAVE,.5);
 // 결정론적 굴림으로 대략 절반이 떠난다
 let left=0;for(let i=0;i<2000;i++){const x=mk();if(M.promiseCheck(x,M.pickYear("n"+i+":promise:40"))==="leave")left++;}
 assert(left>850&&left<1150,"about half leave: "+left);
}

// 7-2) 죽은 인물은 다시 영입·승부 대상이 되지 않는다
{
 const P=player({npcs:[{id:"d1",namedRecruit:"vista",alive:false}]});
 assert.match(M.lockReason(P,cand("vista"),env()),/세상을 떠난/);
 const Q=player({npcs:[{id:"d2",namedRecruit:"cracker",alive:false}]});
 assert.match(M.dbfLock(Q,cand("cracker"),env()),/세상을 떠난/);
 const R=player({npcs:[{id:"d3",namedRecruit:"vista",alive:true}]});
 assert.match(M.lockReason(R,cand("vista"),env()),/이미 인연/);
}

// 8) 결혼 해금 — 연애 루트와 충돌하지 않는다
{
 const P=player({age:36,gender:"남성"}),mk=(o={})=>{const n={id:"w1",name:"블랙마리아",gender:"여성",age:33,scale:1,alive:true,rel:85,namedRecruit:"blackmaria",role:"동료",...o};const b=M.ensureBond(n,P);b.joinedAge=30;b.shared=2;b.trust=75;return n;};
 let n=mk();assert.equal(M.marriageGate(P,n,env()),null);
 assert.match(M.marriageGate(P,mk({gender:"남성"}),env()),/해당하지/);
 assert.match(M.marriageGate(P,Object.assign(mk(),{namedRecruit:"sugar"}),env()),/해당하지/,"no-marriage flag");
 n=mk();n.nrBond.joinedAge=34;assert.match(M.marriageGate(P,n,env()),/시간/);
 n=mk();n.nrBond.shared=1;assert.match(M.marriageGate(P,n,env()),/사건/);
 n=mk();n.nrBond.trust=60;assert.match(M.marriageGate(P,n,env()),/신뢰/);
 n=mk({rel:60});assert.match(M.marriageGate(P,n,env()),/호감/);
 n=mk();n.nrBond.drift=1;assert.match(M.marriageGate(P,n,env()),/궤도/);
 n=mk();n.nrBond.warn=1;assert.match(M.marriageGate(P,n,env()),/궤도/);
 n=mk();n.nrBond.state="departed";assert.match(M.marriageGate(P,n,env()),/승선/);
 n=mk({role:"배우자"});assert.match(M.marriageGate(P,n,env()),/이미 결혼/);
 n=mk({age:15});assert.match(M.marriageGate(P,n,env()),/어림/);
 n=mk();n.nrBond.proposalLock=P.age+1;assert.match(M.marriageGate(P,n,env()),/청혼을 미뤘/);
 n=mk();assert.equal(M.marriageGate(P,n,env({blocks:()=>"연모하는 대상이 있는 동안은 보류됨"})),"연모하는 대상이 있는 동안은 보류됨");
 assert.equal(M.marriageGate(P,{id:"z",alive:true,gender:"여성"},env()),"영입한 동료가 아님");
}

// 8-1) 여성 주인공은 남성 동료와 결혼할 수 있고, 같은 성별이면 청혼이 열리지 않는다
{
 const F=player({age:36,gender:"여성"}),mk=(o={})=>{const n={id:"h1",name:"킬러",gender:"남성",age:27,scale:1,alive:true,rel:85,namedRecruit:"killer",role:"동료",...o};const b=M.ensureBond(n,F);b.joinedAge=30;b.shared=2;b.trust=75;return n;};
 assert.equal(M.marriageGate(F,mk(),env()),null);
 assert.match(M.marriageGate(F,mk({gender:"여성",namedRecruit:"blackmaria"}),env()),/해당하지/);
 assert.equal(M.spouseGender(F),"여성"===F.gender?"남성":"여성");
 assert.equal(M.spouseGender({gender:"남성"}),"여성");
 const Mm=player({age:36,gender:"남성"});
 assert.match(M.marriageGate(Mm,mk(),env()),/해당하지/,"male player cannot marry a male companion");
}

// 8-2) '인재를 모으는 해적단' 방침의 선장만 영입할 수 있다
{
 assert.equal(M.playerGate(player(),env()),null);
 for(const o of [{flags:{ownCrew:true}},{flags:{ownCrew:true,crewPolicy:{id:"infamy"}}},{status:"해군",flags:{}},{status:"민간인",flags:{crewPolicy:{id:"recruit"}}},{crew:"남의 해적단",flags:{ownCrew:true,crewPolicy:{id:"recruit",crew:"내 해적단"}}}])
  assert.match(M.playerGate(player(o),env())||"",/인재를 모으는 해적단/,JSON.stringify(o));
 const c=cand("vista"),base=M.chanceParts(player(),c);assert.equal(base.scout,0);
 const scout=player({flags:{ownCrew:true,crewPolicy:{id:"recruit",scoutUntil:31,contacts:true}}});
 assert.equal(Math.round(M.chanceParts(scout,c).scout*100),10);
 assert(M.recruitChance(scout,c)>M.recruitChance(player(),c));
 assert.equal(M.chanceParts(player({flags:{ownCrew:true,crewPolicy:{id:"infamy",scoutUntil:99,contacts:true}}}),c).scout,0);
 const blocked=M.attempt(player({flags:{ownCrew:true,crewPolicy:{id:"family"}}}),c,env(),()=>0);assert.equal(blocked.blocked,true);
}

// 9) 저장 호환: 옛 저장(필드 없음)에서도 동작하고 JSON 왕복 후 같은 결과
{
 const old={age:30,reputation:0,combat:50,status:"해적",npcs:[]};
 assert.equal(M.read(old),null);assert.doesNotThrow(()=>M.recruitChance(old,cand("vista")));
 assert.equal(old.flags,undefined,"reading must not create save fields");
 M.state(old);assert.equal(old.flags.namedRecruit.v,1);
 M.attempt(old,cand("yasopp"),env(),rng(.999));
 const copy=JSON.parse(JSON.stringify(old));assert.deepEqual(M.read(copy),M.read(old));
 assert.equal(M.lockReason(copy,cand("yasopp"),env()),M.lockReason(old,cand("yasopp"),env()));
 const n=JSON.parse(JSON.stringify({id:"a",alive:true,age:20}));M.ensureBond(n,old);assert.equal(JSON.parse(JSON.stringify(n)).nrBond.v,1);
 // 연간 선택은 결정론적이다(저장 복원이 같은 장면을 다시 만든다)
 assert.equal(M.pickYear("a:30"),M.pickYear("a:30"));assert(M.pickYear("a:30")!==M.pickYear("a:31"));
}
console.log("PASS: named recruit — roster locks, odds & pity stack, davy back fight, marriage gate, dream-drift state machine, save compatibility");
