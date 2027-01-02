/* Named companion growth. Save data lives on each NPC; no player-stat inflation. */
const CompanionGrowth = (function companionGrowthFactory(){
  "use strict";
  const tiers=[
    ["평범함",55,.55],["재능 있음",68,.65],["뛰어난 재능",80,.75],["천재",90,.85],["시대의 재능",97,.9]
  ];
  const canon={
    zoro:[36,43,52,61,76,82,90,94,98],
    nami:[10,16,23,30,43,49,57,60,63],
    usopp:[12,18,25,33,45,52,58,62,65],
    sanji:[36,43,51,60,75,81,89,92,95],
    chopper:[24,24,34,43,56,62,70,73,76],
    robin:[40,40,40,47,60,65,73,76,79],
    franky:[47,47,47,47,62,68,75,78,81],
    brook:[45,45,45,45,60,65,72,75,78],
    vivi:[14,16,21,25,32,37,42,44,46],
    jinbe:[80,80,80,80,80,82,87,90,92],
    loki:[100,100,100,100,100,100,100,100,100],
    bonney:[55,55,55,55,55,55,60,65,68],
    ace:[45,52,60,68,76,82,88,90,92],
    deuce:[26,30,36,42,48,53,58,60,62],
    marco:[90,90,90,90,90,90,91,92,93],
    whitebeard:[100,100,100,100,100,100,100,100,100]
  };
  const names={조로:"zoro",나미:"nami",우솝:"usopp",상디:"sanji",쵸파:"chopper",로빈:"robin",프랑키:"franky",브룩:"brook",비비:"vivi",징베:"jinbe",로키:"loki",보니:"bonney",에이스:"ace","포트거스 D. 에이스":"ace","마스크드 듀스":"deuce",마르코:"marco",흰수염:"whitebeard"};
  const canonKey=n=>canon[n.canonId]?n.canonId:names[n.name];
  const fruit={chopper:"사람사람 열매",robin:"꽃꽃 열매",brook:"부활부활 열매",bonney:"나이나이 열매",marco:"새새 열매 모델 불사조",whitebeard:"흔들흔들 열매"};
  const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
  const power=n=>Math.max(0,Math.min(100,num(n.power)));
  const member=(P,n)=>!!n?.alive&&!n.dialogueCanonical&&!n.storyAway&&n.isCrewCompanion!==false&&(!!n.storyCrew||!!n.isCrewCompanion||(P.flags?.crewCompanions||[]).includes(n.id)||(n.role==="동료"&&n.mapFollow===true));
  function active(P,n,present){
    if(!member(P,n)||P.flags?.impelDown||P.flags?.retired||P.job==="노예"||P.job==="은퇴자")return false;
    if(P.story)return !!n.storyCrew;
    if(P.flags?.storyFinale?.completed&&P.flags.storyFinale.ending!=="adventure")return false;
    if(n.partyName&&n.partyName!==(P.status==="해적"?(P.crew||"해적단"):"모험 파티"))return false;
    if(P.status==="해적"&&!P.vessel)return false;
    return !present||present(n);
  }
  function init(P,n,rng=Math.random){
    if(n.companionGrowth?.version===1)return n.companionGrowth;
    const k=n.storyCrew?canonKey(n):null;
    const roll=canon[k]?0:rng(),t=roll<.5?0:roll<.8?1:roll<.95?2:roll<.995?3:4;
    const cap=canon[k]?100:Math.min(100,Math.max(power(n)+5,tiers[t][1]));
    const g=n.companionGrowth={version:1,talent:canon[k]?null:t,cap,base:power(n),martial:Math.round(power(n)*.55),haki:{},fruitMastery:n.fruit?5:0,years:0,stage:-1,lastAnnual:null,lastBattle:null,lastTraining:null,storyTraining:0};
    if(canon[k]&&fruit[k]&&!n.fruit)n.fruit=fruit[k];
    if(n.fruit)g.fruitMastery=Math.max(g.fruitMastery,5);
    return g;
  }
  function grow(n,g,amount,ceiling=g.cap){
    const old=power(n),next=Math.max(old,Math.min(100,ceiling,old+Math.max(0,amount)));
    n.power=next;
    const gained=next-old;
    if(gained>0){
      g.martial=Math.min(100,g.martial+gained);
      if(n.fruit)g.fruitMastery=Math.min(40,g.fruitMastery+Math.max(1,Math.floor(gained/2)));
      for(const h of Object.keys(g.haki))g.haki[h]=Math.min(100,g.haki[h]+gained);
    }
    return gained;
  }
  const band=v=>v>=90?"전설급":v>=80?"최상위 간부급":v>=65?"강자":v>=45?"숙련자":v>=25?"전투원":"신참";
  const policy=P=>P.flags?.crewPolicy?.crew===P.crew?P.flags.crewPolicy.id:null;
  function annual(P,n,notify=()=>{},rng=Math.random,together=true){
    const g=init(P,n,rng);
    if(g.lastAnnual===P.age)return 0;
    g.lastAnnual=P.age;g.years++;
    const age=num(n.age)/(n.scale||1),old=power(n);
    if(age>=65&&canonKey(n)!=="brook"){n.power=Math.max(3,old-1);return -1;}
    if(age<16||age>=55)return 0;
    const talent=g.talent??2,rate=(tiers[talent][2]+(together&&policy(P)==="infamy"?.08:0))*(together?1:.45);
    if(rng()>=rate)return 0;
    const amount=(talent>=2&&rng()<.45?2:1)+(talent===4&&rng()<.2?1:0);
    const delta=grow(n,g,old>=g.cap-8?1:amount);
    if(!n.storyCrew&&old>=48&&g.years>=5&&talent>=1&&rng()<.035&&!g.haki["견문색"]) {g.haki["견문색"]=8;notify(n,"견문색 패기에 눈을 뜸");}
    else if(!n.storyCrew&&old>=58&&g.years>=7&&talent>=2&&rng()<.025&&!g.haki["무장색"]) {g.haki["무장색"]=8;notify(n,"무장색 패기를 터득함");}
    if(delta&&band(old)!==band(power(n)))notify(n,`오랜 수련으로 ${band(power(n))} 단계에 도달함 (전투력 ${power(n)})`);
    return delta;
  }
  function groupBonus(P,{story=false,present,names}={}){
    const strongest=(P.npcs||[]).filter(n=>active(P,n,present)&&(!names||names.includes(canonKey(n)||n.canonId||n.name))).map(n=>power(n)*(.5+.5*Math.max(0,Math.min(100,num(n.rel,50)))/100)).sort((a,b)=>b-a).slice(0,3);
    const sum=strongest.reduce((a,v,i)=>a+v*[1,.55,.3][i],0);
    return Math.min(story?.03:.04,sum/185*(story?.03:.04));
  }
  function battle(P,notify=()=>{},present){
    if(P.flags?.companionBattleGrowthAge===P.age)return 0;
    const n=(P.npcs||[]).filter(n=>active(P,n,present)&&n.age/(n.scale||1)>=16&&n.age/(n.scale||1)<55).sort((a,b)=>power(b)-power(a)).find(n=>power(n)<(n.companionGrowth?.cap??100)&&n.companionGrowth?.lastBattle!==P.age);
    if(!n)return 0;
    const g=init(P,n);g.lastBattle=P.age;
    // Shared annual budget: a group victory only improves a single named member per year.
    (P.flags||={}).companionBattleGrowthAge=P.age;
    const delta=grow(n,g,1);
    if(delta)notify(n,`해적단 전투에서 실전 경험을 쌓음 (전투력 +${delta})`);
    return delta;
  }
  function training(P,n,notify=()=>{},present){
    if(!active(P,n,present)||n.age/(n.scale||1)<16||n.age/(n.scale||1)>=55)return 0;
    const g=init(P,n);
    if(g.lastTraining!=null&&P.age-g.lastTraining<4)return 0;
    g.lastTraining=P.age;
    const delta=grow(n,g,2);
    if(delta)notify(n,`당신과 대련하여 전투력 +${delta}`);
    return delta;
  }
  const stage=ch=>ch>=39?8:ch>=35?7:ch>=33?6:ch>=31?5:ch>=27?4:ch>=19?3:ch>=14?2:ch>=7?1:0;
  function storyStep(P,node,notify=()=>{}){
    if(!P.story||!node)return;
    const early=P.story.earlyAceStep!==undefined;
    const ch=early?(P.story.earlyAceStep>=12?19:P.story.earlyAceStep>=6?14:7):node.chapter;
    if(!Number.isFinite(ch))return;
    const s=stage(ch);
    for(const n of P.npcs||[]){
      if(!active(P,n))continue;
      const id=canonKey(n),row=canon[id];if(!row)continue;
      const g=init(P,n,()=>0);
      if(s<=g.stage)continue;
      g.stage=s;
      const delta=grow(n,g,Math.max(0,row[s]+g.storyTraining-power(n)),Math.min(100,row[s]+g.storyTraining));
      if(s>=4&&["zoro","sanji","jinbe","marco","whitebeard","ace"].includes(id)){
        g.haki["무장색"]=Math.max(g.haki["무장색"]||0,s>=6?40:20);
        g.haki["견문색"]=Math.max(g.haki["견문색"]||0,s>=6?40:20);
      }
      if(s>=5&&id==="usopp")g.haki["견문색"]=Math.max(g.haki["견문색"]||0,10);
      if(s>=6&&id==="zoro")g.haki["패왕색"]=Math.max(g.haki["패왕색"]||0,20);
      if(delta>=5)notify(n,`새로운 모험을 거치며 전투력 +${delta} (현재 ${power(n)})`);
    }
  }
  function storyTrain(P,node,option,notify=()=>{}){
    if(!P.story||!node||!option||!(option.mentor||option.label==="동료와 대련"))return 0;
    const eligible=(P.npcs||[]).filter(n=>active(P,n)&&canon[canonKey(n)]&&(n.companionGrowth?.storyTraining||0)<3&&(!option.mentor||n.name===option.mentor));
    const n=eligible.find(n=>n.companionGrowth?.lastStoryTraining!==node.chapter);
    if(!n)return 0;
    const g=init(P,n,()=>0);
    if(g.storyTraining>=3)return 0;
    g.lastStoryTraining=node.chapter;g.storyTraining++;
    const delta=grow(n,g,1,Math.min(100,canon[canonKey(n)][stage(node.chapter)]+g.storyTraining));
    if(delta)notify(n,`함께한 대련으로 전투력 +${delta}`);
    return delta;
  }
  function describe(n){
    const g=n.companionGrowth;
    const info=` · 전투력 ${Math.round(power(n))}`;
    if(!g)return info;
    return info+(g.talent!==null&&g.years>=5?` · 재능 ${tiers[g.talent]?.[0]||"미확인"}`:"")+` · 무투 ${g.martial}`+(Object.keys(g.haki).length?` · 패기 ${Object.entries(g.haki).map(([k,v])=>k+" "+v).join(", ")}`:"")+(n.fruit?` · ${n.fruit} 숙련 ${g.fruitMastery}`:globalThis.NpcFruits?.of(n)?.fruit?` · ${NpcFruits.of(n).fruit} 능력자`:"");
  }
  return {member,active,init,annual,groupBonus,battle,training,storyStep,storyTrain,describe,band};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CompanionGrowth;
