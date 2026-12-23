/* 마린포드 — 시대와 소속에 따라 달라지는 군항. 이동 허가는 모든 경로에서 공유한다. */
(function(root){
"use strict";
const NAME="마린포드";
const name=x=>typeof x==="string"?x:x?.name;
function role(P){
 if(!P||P.flags?.retired||P.job==="은퇴자"||P.job==="노예"||/수감/.test(P.job||""))return null;
 if(P.status==="해군")return "navy";
 if(P.status==="해적")return "pirate";
 if(P.status==="사이퍼 폴")return "cp";
 if(P.status==="혁명군")return "revo";
 if(P.job==="현상금 사냥꾼")return "hunter";
 return null;
}
function canEnter(P,dest){return name(dest)!==NAME||!!P?.story||!!(P&&P.age>=16&&role(P)&&!P.flags?.impelDown);}
function phase(P){
 if(P.flags?.tokiFuture?.version===1)return "future";
 const seen=id=>P.canonSeen?.[id]!=null;
 if(seen("newera")||(P.birthYear||0)>=1523)return "post";
 if(seen("marineford"))return "aftermath";
 if(seen("ace_exec"))return "war";
 return "hq";
}
const ERA={
 hq:"해군 본부의 군항입니다. 군함과 본부 교관, 지휘부가 집결해 있습니다.",
 war:"정상전쟁을 앞두고 군항이 전시 체제로 바뀌었습니다.",
 aftermath:"전쟁으로 무너진 군항에 구조대와 복구 인력이 모여듭니다.",
 post:"본부가 신세계로 이전한 뒤에도 이곳은 그랜드 라인의 중요한 군사·보급 거점으로 남았습니다.",
 future:"백 년 뒤, 독립 해군은 이곳을 항로 보호와 재난 대응을 위한 군항으로 운영합니다."
};
const isHere=()=>p?.place?.name===NAME;
const free=()=>isHere()&&p.age>=16&&p.health>0&&!p.story&&!p.flags?.pendingDeath&&!p.flags?.impelDown&&p.job!=="노예"&&!/수감/.test(p.job||"");
const history=()=>p.flags.marinefordHistory||{};
const prefix=()=>phase(p)==="future"?"toki_future_special_marine_":"special_marine_";
const ch=(title,desc,run)=>({title,desc,run});
const rest=()=>ch("상황을 지켜보며 휴식한다","건강 +2",()=>{p.health+=2;});
const stats=(title,desc,run)=>ch(title,desc,run);
function addBounty(n){
 p.bountyIssued=true;p.bounty=Math.max(0,p.bounty||0)+n;
 gainStanding(5);p.reputation+=5;
 log("마린포드 교전으로 현상금 "+n.toLocaleString("ko-KR")+" 베리 상승");
}
function fight(foe,base,win,lose,crew=false){
 return battle({foe,base,crewCombat:crew,ignoreRaftelAutoWin:true,loseHp:[12,28],nonFatal:true,win,lose});
}
function raidScale(){
 const n=p.bounty||0;
 return n>=1000000000?{level:3,foe:"군항 지휘관",base:.10,reward:100000000}:
 n>=100000000?{level:2,foe:"군항 소속 중장",base:.22,reward:45000000}:
 {level:1,foe:"군항 해군 경비대",base:.40,reward:12000000};
}
const rows={
 navy:[
 {id:"drill",title:"군항의 합동 전투 훈련",body:"정예 교관들이 실전 대응을 위한 집중 훈련을 엽니다.",choices:()=>[
  ch("정예 교관과 끝까지 훈련한다","전투력 +5 · 무투술 +3 · 건강 -3 · 공적 +3",()=>{p.combat+=5;sk("무투술",3);p.health-=3;gainStanding(3);}),rest()]},
 {id:"rokushiki",title:"육식 전문 교관",body:"특수 체술을 지도하는 교관이 자세와 호흡을 교정해 줍니다.",choices:()=>[
  ...(rokushikiCooldownReady()?["철괴","월보","지건"].filter(m=>!knownRokushiki().includes(m)).map(m=>ch(m+" 배우기","기존 육식 습득 조건 적용",()=>{if(rokushikiCooldownReady())learnRokushiki(m);})):[]),
  ch("기초 체술을 반복한다","무투술 +4 · 전투력 +2 · 건강 -2",()=>{sk("무투술",4);p.combat+=2;p.health-=2;}),rest()]},
 {id:"haki",title:"패기 집중 훈련",body:"숙련된 교관들이 감각과 무장색의 제어를 지도합니다. 기초가 부족한 병사는 기본부터 다시 시작합니다.",choices:()=>{
  const known=(p.haki||[]).filter(h=>["견문색","무장색"].includes(h)&&(p.hakiLv?.[h]||0)<100);
  return [...known.map(h=>ch(h+" 패기 집중 수련","숙련도 +4 · 건강 -3",()=>{if(!(p.haki||[]).includes(h))return;p.hakiLv||={};p.hakiLv[h]=Math.min(100,(p.hakiLv[h]||0)+4);p.health-=3;})),
   ch("기초 감각과 체력을 단련한다","전투력 +3 · 지식 +2 · 건강 -2",()=>{p.combat+=3;p.knowledge+=2;p.health-=2;}),rest()];}},
 {id:"command",title:"함대 지휘 및 특별 임무",body:"군함의 항로 보호 작전에서 지휘를 보조할 사람이 필요합니다. 출항 전 훈련을 마친 뒤 적대 선박의 위협에 대응합니다.",choices:()=>[
  ch("호위 임무에 참가한다","승리 시 공적 +7 · 명성 +4 · 100만 베리"+oddsText(.33),()=>{fight("항로 약탈 해적단",.33,()=>{gainStanding(7);p.reputation+=4;p.money+=1000000;},()=>{gainStanding(-1);},!!p.vessel);}),
  ch("함대 지휘 훈련에 집중한다","항해술 +3 · 지식 +3 · 공적 +2",()=>{sk("항해술",3);p.knowledge+=3;gainStanding(2);}),rest()]},
 {id:"review",title:"군항의 특별 인사 심사",body:"임무 보고와 훈련 성과를 평가하는 인사관이 다가옵니다. 실제 승진에는 기존의 계급·연령·전투력·공적 요건이 필요합니다.",choices:()=>[
  ...(promotionReady()&&p.lastPromotionOfferAge!==p.age?[ch("정식 승진 심사에 도전한다","기존 심사 및 성공 확률 적용",()=>{if(promotionReady()&&p.lastPromotionOfferAge!==p.age)promotionScene().choices[0].run();})]:[]),
  ch("임무 기록을 정리하고 다음 심사를 준비한다","공적 +4 · 지식 +3",()=>{gainStanding(4);p.knowledge+=3;}),rest()]}
 ],
 // 대장·원수: 훈련과 심사를 받는 쪽이 아니라 여는 쪽이다
 admiral:[
 {id:"drill",title:"군항의 합동 전투 훈련",body:"정예 교관들이 실전 훈련을 준비해 두고 당신의 지시를 기다립니다. 병사들은 장성이 직접 나선다는 소문에 잔뜩 굳어 있습니다.",choices:()=>[
  ch("병사들과 직접 대련한다","전투력 +4 · 무투술 +3 · 건강 -3 · 공적 +3",()=>{p.combat+=4;sk("무투술",3);p.health-=3;gainStanding(3);}),
  ch("훈련 방식을 새로 짠다","지식 +4 · 공적 +2",()=>{p.knowledge+=4;gainStanding(2);}),rest()]},
 {id:"rokushiki",title:"대장의 개인 수련장",body:"군항 깊은 곳에 장성만 쓰는 수련장이 있습니다. 육식에 능한 교관이 문 앞에서 기다리다가 함께 몸을 풀겠느냐고 묻습니다.",choices:()=>[
  ...(rokushikiCooldownReady()?["철괴","월보","지건"].filter(m=>!knownRokushiki().includes(m)).map(m=>ch(m+" 배우기","기존 육식 습득 조건 적용",()=>{if(rokushikiCooldownReady())learnRokushiki(m);})):[]),
  ch("홀로 체술을 가다듬는다","무투술 +4 · 전투력 +2 · 건강 -2",()=>{sk("무투술",4);p.combat+=2;p.health-=2;}),rest()]},
 {id:"haki",title:"장성들의 패기 수련",body:"중장들이 모여 패기를 겨루는 자리에 당신이 초대되었습니다. 모두가 당신의 한 수를 보려고 숨을 죽입니다.",choices:()=>{
  const known=(p.haki||[]).filter(h=>["견문색","무장색"].includes(h)&&(p.hakiLv?.[h]||0)<100);
  return [...known.map(h=>ch(h+" 패기를 겨룬다","숙련도 +4 · 건강 -3",()=>{if(!(p.haki||[]).includes(h))return;p.hakiLv||={};p.hakiLv[h]=Math.min(100,(p.hakiLv[h]||0)+4);p.health-=3;})),
   ch("중장들의 움직임을 짚어 준다","지식 +3 · 관계 +2",()=>{p.knowledge+=3;p.relationship+=2;}),rest()];}},
 {id:"command",title:"군항 함대의 출항",body:"항로를 어지럽히는 해적 함대가 나타나 군항의 군함들이 출항을 준비합니다. 함장들은 당신이 기함에 오를지 묻고 있습니다.",choices:()=>[
  ch("기함에 올라 직접 지휘한다","승리 시 공적 +7 · 명성 +4 · 100만 베리"+oddsText(.33),()=>{fight("항로 약탈 해적단",.33,()=>{gainStanding(7);p.reputation+=4;p.money+=1000000;},()=>{gainStanding(-1);},!!p.vessel);}),
  ch("함장들에게 작전을 맡긴다","항해술 +2 · 지식 +3 · 공적 +2",()=>{sk("항해술",2);p.knowledge+=3;gainStanding(2);}),rest()]},
 {id:"review",title:"군항의 인사 서류",body:"승진 심사를 앞둔 장교들의 서류가 책상에 쌓였습니다. 인사관은 마지막 추천 한 자리를 당신에게 맡기겠다고 합니다.",choices:()=>[
  ...(promotionReady()&&p.lastPromotionOfferAge!==p.age?[ch("정식 승진 심사에 도전한다","기존 심사 및 성공 확률 적용",()=>{if(promotionReady()&&p.lastPromotionOfferAge!==p.age)promotionScene().choices[0].run();})]:[]),
  ch("공을 세운 장교를 추천한다","공적 +3 · 명성 +2",()=>{gainStanding(3);p.reputation+=2;}),
  ch("이름 없는 병사를 추천한다","관계 +4 · 행복 +2",()=>{p.relationship+=4;p.happiness+=2;}),rest()]}
 ],
 pirate:[
 {id:"infiltration",title:"군항의 검문",body:"해적이라는 신분 때문에 자유롭게 항구를 이용할 수 없습니다. 해안에서 경계선과 감시를 확인합니다.",choices:()=>[
  ch("위험을 감수하고 보급품을 확보한다","교전 승리 시 300만 베리와 현상금 상승"+oddsText(.43),()=>fight("군항 해군 경비대",.43,()=>{p.money+=3000000;addBounty(8000000);},null,!!p.vessel)),
  ch("교전을 피하고 항로 정보를 모은다","항해술 +2 · 지식 +2",()=>{sk("항해술",2);p.knowledge+=2;})]},
 {id:"rescue",title:"붙잡힌 선원들의 구출 요청",body:"군항의 임시 구금 시설에 이웃 해적단 선원들이 잡혀 있다는 연락을 받았습니다. 당신에게 도움을 요청합니다.",choices:()=>[
  ch("해군 경비대에 맞서 선원들을 구한다","승리 시 명성 +6 · 악명 증가"+oddsText(.31),()=>fight("군항 해군 구금시설 경비대",.31,()=>{p.reputation+=6;p.relationship+=4;addBounty(12000000);log("군항에 붙잡힌 해적 선원들을 구출함");},null,!!p.vessel)),
  ch("무리한 구조를 피한다","건강 +1",()=>{p.health+=1;})]},
 {id:"duel",title:"군항의 강자와 결전",body:"당신의 소문을 들은 군항 지휘부가 해안을 경계하고 있습니다. 현상금이 높으면 더 강한 지휘관이 나섭니다.",choices:()=>{
  const r=raidScale();
  return [ch(r.foe+"와 싸운다","승리 시 현상금 "+r.reward.toLocaleString("ko-KR")+" 베리 상승"+oddsText(r.base),()=>fight(r.foe,r.base,()=>{addBounty(r.reward);p.combat+=2;},null,!!p.vessel)),
   ch("선원들과 안전한 해역을 살핀다","지식 +2 · 건강 +2",()=>{p.knowledge+=2;p.health+=2;})];}},
 {id:"challenge",title:"군항에 선전포고",body:"강대한 해적에게 군항은 악명을 드높일 위험한 기회입니다. 충분히 성장했다면 경비 함대와 정면으로 맞설 수 있습니다.",choices:()=>{
  const r=raidScale();return [
   ...((p.bounty||0)>=100000000&&p.vessel?[ch("군항 경비 함대에 도전한다","승리 시 현상금 "+(r.reward*2).toLocaleString("ko-KR")+" 베리 · 전리품 800만 베리"+oddsText(Math.max(.04,r.base-.1)),()=>{if((p.bounty||0)<100000000||!p.vessel)return;fight("마린포드 경비 함대",Math.max(.04,r.base-.1),()=>{p.money+=8000000;addBounty(r.reward*2);p.reputation+=5;},null,true);})]:[]),
   ch("지금은 세력을 키우는 데 집중한다","항해술 +2 · 지식 +2",()=>{sk("항해술",2);p.knowledge+=2;})];}}
 ],
 hunter:[
 {id:"contract",title:"군항의 고액 현상금 의뢰",body:"군항의 현상금 접수처에는 일반 항구보다 위험한 범죄자에 대한 의뢰가 모입니다. 사냥꾼의 등급에 맞는 의뢰를 선택할 수 있습니다.",choices:()=>{
  const tier=hunterRankLevel(p),target={name:tier>=4?"군항 고액 수배 해적 선장":tier>=2?"군항 수배 밀수단 두목":"군항 수배 약탈자",crew:"군항 수배범",tier:Math.min(3,tier),rewardOverride:tier>=4?15000000:tier>=2?3000000:700000},base=tier>=4?.15:tier>=2?.28:.44;
  const reward=hunterRewardQuote(p,target).amount;
  return [ch("수배범을 추적해 체포한다","성공 시 "+reward.toLocaleString("ko-KR")+" 베리 · 기존 사냥꾼 공적"+oddsText(base),()=>{fight(target.name,base,()=>{hunterRewardPay(p,target);hunterComplete(p,target);gainStanding(4);p.reputation+=3;},()=>hunterFailed(p));}),
   ch("의뢰 목록과 체포 요령을 공부한다","지식 +3",()=>{p.knowledge+=3;})];}},
 {id:"escort",title:"수배범 호송 의뢰",body:"체포된 범죄자를 안전한 곳으로 인계하는 운송 업무에 숙련된 현상금 사냥꾼이 필요합니다.",choices:()=>[
  ch("호송 업무를 맡는다","성공 시 150만 베리 · 명성 +3"+oddsText(.42),()=>fight("호송을 방해하는 무법자 무리",.42,()=>{p.money+=1500000;p.reputation+=3;gainStanding(3);},null)),
  ch("다른 사냥꾼과 정보를 교환한다","지식 +3 · 관계 +2",()=>{p.knowledge+=3;p.relationship+=2;})]}
 ],
 cp:[
 {id:"dispatch",title:"군항 특별 연락 임무",body:"당신의 소속에 맞춰 제한된 연락 업무와 문서 인계가 주어집니다.",choices:()=>[
  ch("보안 업무를 맡는다","공적 +4 · 전투력 +2 · 건강 -2",()=>{gainStanding(4);p.combat+=2;p.health-=2;}),
  ch("문서의 정합성을 검토한다","지식 +4 · 공적 +2",()=>{p.knowledge+=4;gainStanding(2);})]},
 {id:"inspect",title:"군항 내부 감찰",body:"물자와 임무 보고서의 내용이 일치하지 않습니다. 내부 감사에 협력해 누락된 기록을 확인합니다.",choices:()=>[
  ch("장부를 대조해 문제를 찾아낸다","지식 +4 · 공적 +4",()=>{p.knowledge+=4;gainStanding(4);}),
  ch("현장 경계 근무를 지원한다","전투력 +3 · 건강 -2 · 공적 +2",()=>{p.combat+=3;p.health-=2;gainStanding(2);})]}
 ],
 revo:[
 {id:"intel",title:"군항의 정보와 구조 요청",body:"군항의 외부 연락망에서 민간 선박과 구금자에 관한 정보가 들어왔습니다. 아군을 위험에 빠뜨리지 않고 상황을 확인하려 합니다.",choices:()=>[
  ch("연락망의 보고를 검증한다","지식 +4 · 공적 +3",()=>{p.knowledge+=4;gainStanding(3);}),
  ch("도움이 필요한 이들의 안부를 확인한다","관계 +3 · 행복 +2",()=>{p.relationship+=3;p.happiness+=2;})]},
 {id:"rescue",title:"군항 주변 구호 활동",body:"갈등을 피해 떠나는 사람들을 도울 지원팀이 필요합니다. 구조 활동의 성공이 새로운 협력으로 이어집니다.",choices:()=>[
  ch("구호 물자를 전달한다","공적 +4 · 명성 +2 · 건강 -2",()=>{gainStanding(4);p.reputation+=2;p.health-=2;}),
  ch("안전한 이동 경로를 정리한다","항해술 +3 · 지식 +2",()=>{sk("항해술",3);p.knowledge+=2;})]}
 ]
};
// The actual war itself remains the existing one-time world-news intervention.
// These local events complement it, rather than restarting the war every year.
const war={
 navy:{id:"prepare",title:"정상전쟁 — 군항의 비상 소집",body:"모든 부대에 비상 소집령이 내려왔습니다. 전쟁을 앞두고 보급과 부상자 후송을 준비합니다.",choices:()=>[ch("전투 준비와 보급에 참여한다","전투력 +3 · 공적 +4",()=>{p.combat+=3;gainStanding(4);}),ch("의무대의 후송 준비를 돕는다","관계 +4 · 공적 +2",()=>{p.relationship+=4;gainStanding(2);})]},
 pirate:{id:"prepare",title:"정상전쟁 — 결전을 앞둔 바다",body:"군항 주변으로 해군과 해적의 배들이 모여듭니다. 본격적인 전쟁이 벌어지기 전에 동료들과 앞으로의 결정을 나눕니다.",choices:()=>[ch("동료들과 전투를 준비한다","전투력 +3 · 관계 +3",()=>{p.combat+=3;p.relationship+=3;}),ch("먼 바다의 퇴로를 확인한다","항해술 +3 · 지식 +2",()=>{sk("항해술",3);p.knowledge+=2;})]},
 hunter:{id:"prepare",title:"정상전쟁 — 군항의 피난 준비",body:"예정된 현상금 인도 업무가 일시 중지됐습니다. 항구의 혼란 속에서 부상자를 도울지 안전한 곳에서 대기할지 결정합니다.",choices:()=>[ch("피난을 지원한다","명성 +3 · 관계 +3",()=>{p.reputation+=3;p.relationship+=3;}),rest()]},
 cp:{id:"prepare",title:"정상전쟁 — 비상 연락망",body:"전시 연락망을 유지하라는 요청이 내려왔습니다.",choices:()=>[ch("부대 연락을 지원한다","공적 +4 · 지식 +2",()=>{gainStanding(4);p.knowledge+=2;}),rest()]},
 revo:{id:"prepare",title:"정상전쟁 — 바다의 피난민",body:"전쟁의 소식에 군항 근처를 떠나려는 사람들을 만납니다.",choices:()=>[ch("피난민을 돕는다","명성 +3 · 공적 +3",()=>{p.reputation+=3;gainStanding(3);}),rest()]}
};
const aftermath={id:"memorial",title:"무너진 마린포드",body:"군항의 무너진 시설 앞에 전쟁의 희생자를 기억하는 꽃들이 놓였습니다. 생존자들은 부상자를 돌보고 부서진 시설을 치우고 있습니다.",choices:()=>[ch("복구와 부상자 지원에 참여한다","명성 +3 · 관계 +3 · 건강 -2",()=>{p.reputation+=3;p.relationship+=3;p.health-=2;}),ch("희생자들을 추모한다","행복 +2 · 지식 +2",()=>{p.happiness+=2;p.knowledge+=2;})]};
const futureNavy={id:"rescuefleet",title:"독립 해군의 재난 구조 임무",body:"새 시대의 해군은 폭풍 피해 선박을 돕는 훈련을 실시합니다. 위험한 항로에서 시민을 보호할 구조대를 모집합니다.",choices:()=>[ch("구조대 훈련에 참가한다","항해술 +4 · 전투력 +2 · 공적 +4 · 건강 -2",()=>{sk("항해술",4);p.combat+=2;gainStanding(4);p.health-=2;}),ch("구조 기록과 응급 절차를 익힌다","지식 +4 · 공적 +2",()=>{p.knowledge+=4;gainStanding(2);})]};
const futureRevo={id:"cooperate",title:"새 시대의 항로 보호 협력",body:"독립 해군과 여러 민간 구호 조직 사이에서 피난민의 안전을 보장하는 협의가 진행되고 있습니다.",choices:()=>[ch("구호 활동을 조율한다","관계 +4 · 명성 +3",()=>{p.relationship+=4;p.reputation+=3;}),rest()]};
const futureHunter={id:"rescuecontract",title:"독립 해군의 수색 의뢰",body:"군항의 실종 선박 수색과 범죄자 체포 의뢰는 구분되어 있습니다. 현상금 사냥꾼에게 안전한 수색 지원 요청이 도착합니다.",choices:()=>[ch("수색 업무를 지원한다","80만 베리 · 항해술 +2 · 건강 -2",()=>{p.money+=800000;sk("항해술",2);p.health-=2;}),ch("사건 기록을 검토한다","지식 +3",()=>{p.knowledge+=3;})]};
function list(r,e){
 if(!r)return [];
 const top=r==="navy"&&typeof isAdmiral==="function"&&isAdmiral()?rows.admiral:rows[r];
 if(e==="war")return [war[r]];
 if(e==="aftermath")return [aftermath,...top.filter(x=>!["challenge","review","command"].includes(x.id))];
 if(e==="future"){
  if(r==="navy")return [futureNavy,...top];
  if(r==="hunter")return [futureHunter,...rows.hunter];
  if(r==="revo"||r==="cp")return [futureRevo,...(r==="revo"?rows.revo:[])];
 }
 return top;
}
function eviction(){
 if(!free()||canEnter(p,NAME))return null;
 const owner=p,age=p.age,k=prefix()+"evict";
 const valid=()=>p===owner&&p.age===age&&free()&&!canEnter(p,NAME);
 return {key:k,title:"마린포드 — 군항 출입 제한",body:"마린포드는 민간인 직업으로 체류할 수 없는 군사 구역입니다. 신분이 바뀌었거나 이전 저장에서 이곳에 머문 경우 가까운 민간 항구로 나갈 수 있습니다.",specialPlace:NAME,essential:true,minAge:16,callbackValid:valid,choices:[
  ch("샤본디 제도로 이동한다","무료 이동 · 기존 인생과 소지품 유지",()=>{
   if(!valid())return;
   const dest=travelPlaces().find(x=>x.name==="샤본디 제도");if(!dest)return;
   if(p.worldMap){p.worldMap.settlementLocked=false;p.worldMap.voyage=null;p.worldMap.preferred=null;}
   arrive(dest);
  })
 ]};
}
function build(row,r,e){
 if(!row||!free()||!canEnter(p,NAME))return null;
 const owner=p,age=p.age,id=e+"_"+r+"_"+row.id,k=prefix()+id;
 const valid=()=>p===owner&&p.age===age&&free()&&role(p)===r&&phase(p)===e&&history().age!==age&&
  (e!=="war"||history().seen?.[id]==null);
 const choices=row.choices().map(c=>({...c,run:()=>{
  if(!valid())return;
  const h=p.flags.marinefordHistory||={};h.age=age;(h.seen||={})[id]=age;
  c.run();log("마린포드 — "+row.title+" ("+c.title+")");
 }}));
 return {key:k,title:row.title,body:ERA[e]+"\n\n"+row.body,essential:true,minAge:16,specialPlace:NAME,callbackValid:valid,choices};
}
function offer(){
 if(!free())return null;
 if(!canEnter(p,NAME))return eviction();
 if(history().age===p.age)return null;
 const r=role(p),e=phase(p),seen=history().seen||{};
 const items=list(r,e).filter(row=>e!=="war"||seen[e+"_"+r+"_"+row.id]==null);
 items.sort((a,b)=>(seen[e+"_"+r+"_"+a.id]??-Infinity)-(seen[e+"_"+r+"_"+b.id]??-Infinity));
 return build(items[0],r,e);
}
function restore(k){
 if(!free()||!k.startsWith(prefix()))return null;
 if(k===prefix()+"evict")return eviction();
 const r=role(p),e=phase(p);
 return build(list(r,e).find(row=>prefix()+e+"_"+r+"_"+row.id===k),r,e);
}
root.Marineford={NAME,role,canEnter,phase,offer,restore};
})(typeof globalThis!=="undefined"?globalThis:this);
