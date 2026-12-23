/* Family contributions: conservative surplus estimates, independent of player salary buffs.
 * No new save fields required. A missing occupation is not evidence of disposable income. */
(function(root){
  "use strict";
  const poor=n=>!!n&&([n.wealth,n.financialStatus,n.economicStatus,n.familyWealth,n.parentProfile?.wealth].some(v=>typeof v==="string"&&/빈곤|가난|불안정|파산|빈민|무일푼/.test(v))||(typeof n.wealth==="number"&&n.wealth<100000));
  const blocked=p=>!p||p.alive===false||p.health<=0||p.story||p.flags?.storyFinale?.completed||p.flags?.tokiFuture||p.flags?.impelDown||p.flags?.pendingDeath||/노예|수감/.test((p.job||"")+" "+(p.status||""));
  const working=n=>!!n?.alive&&!poor(n)&&Number(n.age)/(Number(n.scale)||1)>=16&&!n.retired&&!n.jailed&&!n.imprisoned&&!/은퇴|무직|일용직|노예|수감|실직|파산|병환|학생|견습|구직|하역|소작농/.test(n.job||"");
  const ranks=["이등병","하사관","소위","중위","대위","소령","대령","준장","중장","대장","원수"];
  const wages={"상인":1100000,"상점 주인":850000,"무역상":1800000,"대형 상단주":3000000,"항구 무역업자":1300000,"조선공":960000,"선박 기술자":960000,"숙련공":680000,"대장장이":720000,"의사":1500000,"요리사":780000,"학자":720000,"교사":650000,"여관 주인":800000,"어선 선주":900000,"대농장주":1300000,"천룡인":6000000,"세계 귀족":6000000,"왕":3000000,"현상금 사냥꾼":850000,"해군 장교":1500000,"해군 장성":3500000,"선원":620000,"상점 직원":480000,"상점 점원":480000,"어부":420000,"농부":360000,"항구 노동자":540000};
  function surplus(n){
    if(!working(n))return 0;
    let salary=Object.hasOwn(wages,n.job)?wages[n.job]:0;
    if(n.job==="해군"||n.job==="해군 하사관"){
      const i=Math.max(0,ranks.indexOf(n.rank||""));
      salary=i<2?520000:Math.round(900000*[1,1,1.2,1.4,1.8,2.3,3,4,5,6,8][i]);
    }
    // No generic pirate windfall or unknown job fallback. Explicit low wealth wins over occupation.
    if(salary<650000)return 0;
    return Math.min(500000,Math.floor(salary*.18/1000)*1000);
  }
  const parentCandidates=p=>!p||poor(p.parentProfile)||/고아원|가난한 가정|노예 가정/.test(p.family||"")?[]:(p.npcs||[]).filter(n=>n.role==="부모"&&working(n)&&!n.estranged&&n.rel>=55);
  function allowanceEligible(p){
    return !blocked(p)&&p.age<16&&["보통","넉넉","부유"].includes(p.parentProfile?.wealth)&&parentCandidates(p).length>0;
  }
  function parentSupport(p,age){
    if(!["보통","넉넉","부유"].includes(p.parentProfile?.wealth))return 0;
    const candidates=parentCandidates(p);
    if(!candidates.length)return 0;
    const tier=p.parentProfile.wealth;
    if(age>=6&&age<=15)return {보통:80,넉넉:250,부유:600}[tier];
    if(age>=20&&age%5===0&&candidates.some(n=>n.rel>=65&&surplus(n)>0))
      return {보통:20000,넉넉:70000,부유:180000}[tier];
    return 0;
  }
  const canonPay={hancock:300000,law:180000,zoro:120000,ace:150000,uta:150000};
  function spouseSupport(p,age){
    if(age<18)return 0;
    const n=(p.npcs||[]).find(n=>n.id===p.spouseId&&n.role==="배우자");
    if(!working(n)||n.estranged||n.rel<55)return 0;
    const id=n.dialogueProfile;
    if(id&&p.flags?.[id+"Dead"])return 0;
    // Nami and Crocodile retain their dedicated household/business system, not a second salary.
    if(id==="nami"||id==="crocodile")return 0;
    if(id==="ace"&&root.AceRoute?.alive?.()===false)return 0;
    if(n.dialogueCanonical||id)return Object.hasOwn(canonPay,id)?canonPay[id]:0;
    return surplus(n);
  }
  const childEligible=n=>n?.role==="자녀"&&(n.indep||n.independent)&&!n.adultCrewJoined&&n.rel>=60&&!n.estranged&&surplus(n)>0;
  function childSupport(p,age){
    if(age<35||age%5!==0)return 0;
    return Math.min(300000,(p.npcs||[]).filter(childEligible).reduce((sum,n)=>sum+Math.floor(surplus(n)*.5/1000)*1000,0));
  }
  function estimate(p,nextYear=false){
    const empty={parentSupport:0,spouseSupport:0,childSupport:0,total:0};
    if(blocked(p))return empty;
    const age=p.age+(nextYear?1:0);
    const parent=parentSupport(p,age),spouse=spouseSupport(p,age),child=childSupport(p,age);
    return {parentSupport:parent,spouseSupport:spouse,childSupport:child,total:parent+spouse+child};
  }
  root.FamilyEconomy={estimate,allowanceEligible,childEligible,surplus,poor};
})(typeof window!=="undefined"?window:globalThis);
