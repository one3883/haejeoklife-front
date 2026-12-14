/* Persistent diplomacy, campaigns and independent organizations for general mode. */
(function(root){
"use strict";
const N=x=>Number.isFinite(Number(x))?Number(x):0, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const F=P=>P?.flags||{}, D=P=>F(P).factionBoard;
const TYPES={
 hunter:{label:"현상금 사냥꾼 길드",suffix:"현상금 사냥꾼 길드",price:2000000,merit:20,rate:80000,project:"현상금 토벌 의뢰",fee:250000,war:true},
 trade:{label:"상단",suffix:"상단",price:3000000,merit:15,rate:95000,project:"섬 간 교역 계약",fee:350000,war:false},
 dojo:{label:"검술 도장",suffix:"검술 도장",price:1500000,merit:15,rate:65000,project:"제자 육성 및 검술 대회",fee:180000,war:false},
 nation:{label:"독립 국가",suffix:"왕국",price:80000000,merit:0,rate:100000,project:"왕국 기반 시설 건설",fee:500000,war:true},
 revolution:{label:"독자 혁명 조직",suffix:"혁명 조직",price:2500000,merit:25,rate:30000,project:"해방 지원 및 주민 조직",fee:350000,war:true},
 mercenary:{label:"용병단",suffix:"용병단",price:2000000,merit:20,rate:85000,project:"호위·용병 의뢰",fee:250000,war:true}
};
const ORDERS=2, MAX_WARS=1;
const SPECIAL=new Set(["성지 마리조아","마린포드","에니에스 로비","임펠다운","임펠 다운","라프텔","리버스 마운틴","G-8 나바론","에레지아","오하라","플레반스","어인섬","엘바프","엘바프 항구","조우","웨더리아","엔젤 아일랜드","에그헤드","펑크 해저드","쿠라이가나 섬","아마존 릴리","스릴러 바크"]);
function state(P){
 const f=P.flags||(P.flags={}),s=f.factionBoard||(f.factionBoard={v:1,serial:0,owners:{},history:[],organization:null});
 s.owners=s.owners||{};s.history=Array.isArray(s.history)?s.history:[];s.serial=N(s.serial);return s;
}
function eligible(P){return !!P&&!P.story&&!F(P).storyFinale?.completed&&!F(P).tokiFuture&&!F(P).impelDown&&!F(P).cpInfiltration&&!F(P).cpDispatch&&
 P.age>=16&&N(P.health)>0&&!F(P).pendingDeath&&P.job!=="노예"&&!/수감|노예/.test(P.job||"")&&!P.worldMap?.voyage;}
function civilian(P){return P.status==="민간인"&&!["학생","구직 준비생","노예"].includes(P.job);}
function compatible(P,o){
 if(!eligible(P)||!o||!TYPES[o.type])return false;
 if(o.type==="nation")return P.job==="왕"&&F(P).nation===o.name;
 if(o.type==="revolution")return P.status==="혁명군"||civilian(P)&&P.job!=="왕";
 return civilian(P)&&P.job!=="왕";
}
function captain(P){return P.status==="해적"&&P.rankTitle==="선장"&&!!P.crew&&(F(P).ownCrew||P.crew===P.name+" 해적단")&&!F(P).retired;}
function owner(P){
 if(!eligible(P))return null;
 const o=D(P)?.organization, rank=N(P.rankLevel);
 if(P.job==="왕"&&F(P).nation)return {id:"nation:"+F(P).nation,name:F(P).nation,kind:"nation",war:true};
 if(captain(P))return {id:"crew:"+P.crew,name:P.crew,kind:"pirate",war:!F(P).yonkoUnder&&!F(P).warlord};
 if(compatible(P,o))return {id:"org:"+o.id,name:o.name,kind:o.type,war:TYPES[o.type].war};
 if(F(P).retired||P.job==="은퇴자")return null;
 if(P.status==="해군"&&rank>=8)return {id:"navy:"+P.careerStartAge,name:"해군 "+P.rankTitle+" "+P.name+" 지휘부",kind:"navy",war:rank>=10};
 if(P.status==="혁명군"&&rank>=4)return {id:"revo:"+P.careerStartAge,name:"혁명군 "+P.name+" 지휘부",kind:"revolution",war:true};
 if(P.status==="천룡인"&&rank>=5)return {id:"gov:"+P.careerStartAge,name:"세계정부 "+P.name+" 지휘부",kind:"government",war:true};
 return null;
}
function ledger(P,create=false){
 const a=owner(P);if(!a)return null;
 const s=create?state(P):D(P),existing=s?.owners?.[a.id];
 if(existing)return existing;
 if(!create)return null;
 return s.owners[a.id]={name:a.name,kind:a.kind,relations:{},wars:{},usedAge:null,used:0};
}
function left(P){const l=ledger(P);return !l||l.usedAge!==P.age?ORDERS:Math.max(0,ORDERS-N(l.used));}
function use(P,l){if(l.usedAge!==P.age){l.usedAge=P.age;l.used=0;}l.used++;}
function organizationLeft(P){const s=D(P);return s?.orgUsedAge===P.age?Math.max(0,ORDERS-N(s.orgUsed)):ORDERS;}
function useOrg(P){const s=state(P);if(s.orgUsedAge!==P.age){s.orgUsedAge=P.age;s.orgUsed=0;}s.orgUsed++;}
function relationDefault(a,t){
 if(a.kind==="pirate"&&["navy","government"].includes(t.kind))return 25;
 if(a.kind==="revolution"&&["navy","government"].includes(t.kind))return 15;
 if(["navy","government","hunter"].includes(a.kind)&&t.kind==="pirate")return 25;
 return 50;
}
function relation(P,t,create=false){
 const a=owner(P);if(!a)return null;
 const l=ledger(P,create),r=l?.relations?.[t.id];
 if(r){if(r.legacy&&P.flags?.alliance!==t.name){r.legacy=false;r.pact=null;r.score=Math.min(r.score,40);}return r;}
 const legacy=P.status==="해적"&&P.flags?.alliance===t.name;
 const v={name:t.name,kind:t.kind,score:legacy?80:relationDefault(a,t),pact:legacy?"alliance":null,legacy,truceUntil:0,lastAge:null};
 if(create)l.relations[t.id]=v;
 return v;
}
function status(r,w,age){return w?.state==="war"?"전쟁 중":r.pact==="alliance"?"동맹":N(r.truceUntil)>age?"휴전":r.score>=65?"우호":r.score<=30?"적대":"중립";}
function allowedTarget(a,t,P){
 if(!a||!t||a.name===t.name||P.crew===t.name||F(P).nation===t.name)return false;
 if(["navy","government"].includes(a.kind)&&["navy","government"].includes(t.kind))return false;
 if(a.kind==="revolution"&&t.kind==="revolution")return false;
 const lord=F(P).yonkoUnder&&F(P).yonkoLord;
 if(lord&&({카이도:"백수 해적단",빅맘:"빅맘 해적단",샹크스:"빨간 머리 해적단",검은수염:"검은수염 해적단",흰수염:"흰수염 해적단",버기:"크로스 길드",루피:"밀짚모자 해적단"}[lord]===t.name))return false;
 return true;
}
function canPact(a,t){
 if(["navy","government","hunter"].includes(a.kind)&&t.kind==="pirate")return false;
 if(a.kind==="pirate"&&["navy","government"].includes(t.kind))return false;
 if(a.kind==="revolution"&&["navy","government"].includes(t.kind))return false;
 if(["navy","government"].includes(a.kind)&&t.kind==="revolution")return false;
 return true;
}
function strength(P,a){
 const o=D(P)?.organization, crew=P.vessel?.crew||0;
 let n=20+N(P.combat)*.35+N(P.reputation)*.10;
 if(a.kind==="pirate")n+=Math.min(45,crew*1.6)+(F(P).emperor?22:0)+(F(P).pirateKingAchieved?15:0);
 else if(compatible(P,o))n+=Math.min(55,N(o.members)*.8)+N(o.training)*.25+N(o.level)*5;
 else if(a.kind==="nation")n+=25;
 else n+=N(P.rankLevel)*4;
 return clamp(n,20,155);
}
function projected(P){
 const o=D(P)?.organization;if(!compatible(P,o))return 0;
 const gross=Math.round(N(o.members)*TYPES[o.type].rate*(.5+N(o.morale)/200)*(1+.12*(N(o.level)-1)));
 return gross-N(o.members)*45000-N(o.level)*90000;
}
function orgCap(o){return 15+N(o.level)*15;}
function canFound(P,type,merit,nationOK=false,sword=0){
 const t=TYPES[type];if(!eligible(P)||!t||D(P)?.organization||P.age<18)return false;
 if(type==="nation")return !!nationOK&&N(P.money)>=t.price;
 if(!civilian(P)&&!(type==="revolution"&&P.status==="혁명군"))return false;
 if(P.job==="왕"||F(P).retired||P.job==="은퇴자"||N(P.money)<t.price||N(merit)<t.merit)return false;
 if(type==="dojo"&&(N(P.combat)<45||N(sword)<20))return false;
 if(["hunter","mercenary","revolution"].includes(type)&&N(P.combat)<35)return false;
 return true;
}
function createOrg(P,type,name){const s=state(P);return s.organization={id:++s.serial,type,name,place:P.place.name,since:P.age,members:8,level:1,morale:65,training:25,project:null,completed:0};}
function activeWars(l){return Object.values(l?.wars||{}).filter(w=>w.state==="war");}
function support(P,foe){
 const a=owner(P),l=ledger(P);if(!a||!l)return 0;
 let count=0;
 for(const [id,r] of Object.entries(l.relations)){
  if(r.pact!=="alliance"||r.legacy&&P.flags?.alliance!==r.name||r.score<65||activeWars(l).some(w=>w.target===id)||r.name===P.flags?.alliance||String(foe||"").includes(r.name))continue;
  // A pact is bilateral, not a universal buff; allies join wars against their common enemy.
  if(activeWars(l).some(w=>String(foe||"").includes(w.name)&&w.allyIds?.includes(id)))count++;
 }
 return Math.min(.08,count*.04);
}
function create(api){
 const player=()=>api.player(), rnd=()=>api.random?api.random():Math.random();
 const catalog=()=>api.targets().filter(t=>allowedTarget(owner(player()),t,player()));
 const target=id=>catalog().find(t=>t.id===id);
 const money=n=>Math.round(n).toLocaleString()+" 베리";
 const announce=(P,title,body)=>{
  const s=state(P);s.history.push({age:P.age,title,body});s.history=s.history.slice(-60);
  api.log(title+" — "+body);api.news(title+" — "+body);
 };
 function syncNation(P){
  if(eligible(P)&&P.job==="왕"&&F(P).nation&&!D(P)?.organization)createOrg(P,"nation",F(P).nation);
 }
 function pay(P,n){if(N(P.money)<n)return false;P.money-=n;return true;}
 function founder(type){
  const P=player();
  if(!canFound(P,type,api.merit(),api.nationOK(),api.sword()))return false;
  if(type==="nation"){
   if(!api.foundNation())return false;
   syncNation(P);return true;
  }
  const t=TYPES[type];if(!pay(P,t.price))return false;
  const o=createOrg(P,type,P.name+" "+t.suffix);
  useOrg(P);api.achieve(t.label+" 창설");
  announce(P,o.name+" 창설",P.place.name+"에 새로운 "+t.label+"이(가) 생겼습니다.");
  return true;
 }
 function orgAction(id){
  const P=player(),o=D(P)?.organization;if(!eligible(P)||!o||organizationLeft(P)<=0)return false;
  if(id==="dissolve"){
   if(o.type==="nation"||activeWars(ledger(P)).length)return false;
   const l=D(P)?.owners?.["org:"+o.id];
   if(activeWars(l).length)return false;
   announce(P,o.name+" 해산","조직원들이 각자의 길로 떠났습니다.");state(P).organization=null;useOrg(P);return true;
  }
  if(!compatible(P,o))return false;
  if(id==="recruit"){if(o.members>=orgCap(o)||!pay(P,300000))return false;o.members=Math.min(orgCap(o),o.members+5);o.morale=clamp(o.morale+3,0,100);}
  else if(id==="train"){if(o.training>=100||!pay(P,200000))return false;o.training=clamp(o.training+12,0,100);o.morale=clamp(o.morale+3,0,100);}
  else if(id==="upgrade"){if(o.level>=4||!pay(P,1000000*o.level))return false;o.level++;o.morale=clamp(o.morale+5,0,100);}
  else if(id==="welfare"){if(o.morale>=100||!pay(P,200000))return false;o.morale=clamp(o.morale+18,0,100);}
  else if(id==="project"){if(o.project||!pay(P,TYPES[o.type].fee))return false;o.project={due:P.age+1,type:o.type,place:o.place};}
  else return false;
  useOrg(P);api.log(o.name+" 운영 명령: "+id);return true;
 }
 function changeLegacy(P,t,r){
  if(P.flags?.alliance===t.name&&r.pact!=="alliance")P.flags.alliance=false;
 }
 function diplomacy(id,action){
  const P=player(),a=owner(P),t=target(id);
  if(!a||!t||left(P)<=0)return false;
  const l=ledger(P,true),r=relation(P,t,true),w=l.wars[id],war=w?.state==="war";
  if(r.lastAge===P.age)return false;
  if(action==="gift"){
   if(war||r.score>=100||!pay(P,200000))return false;
   r.score=clamp(r.score+15,0,100);
  }else if(action==="pact"){
   if(war||r.pact||r.score<70||!canPact(a,t)||Object.values(l.relations).filter(x=>x.pact==="alliance").length>=3||!pay(P,300000))return false;
   r.pact="alliance";r.legacy=false;r.score=clamp(r.score+8,0,100);
   announce(P,"동맹 체결",a.name+"과 "+t.name+"이(가) 상호 지원 협정을 맺었습니다.");
  }else if(action==="break"){
   if(!r.pact||war)return false;r.pact=null;r.score=clamp(r.score-35,0,100);changeLegacy(P,t,r);
   announce(P,"동맹 파기",a.name+"과 "+t.name+"의 동맹이 끝났습니다.");
  }else if(action==="war"){
   if(!a.war||war||r.pact||r.truceUntil>P.age||activeWars(l).length>=MAX_WARS||!pay(P,500000))return false;
   const allies=Object.keys(l.relations).filter(k=>k!==id&&l.relations[k].pact==="alliance"&&l.relations[k].score>=65&&!!target(k));
   l.wars[id]={target:id,name:t.name,kind:t.kind,power:t.power,state:"war",score:0,since:P.age,rounds:0,strategy:"balanced",allyIds:allies};
   r.score=0;api.shift("unrest",1);
   announce(P,"전쟁 선포",a.name+"이(가) "+t.name+"에 전쟁을 선포했습니다.");
  }else if(action==="peace"){
   if(!war||!pay(P,w.score<0?Math.round(300000+Math.abs(w.score)*7000):0))return false;
   w.state="peace";w.ended=P.age;r.truceUntil=P.age+4;r.score=45;api.shift("unrest",-1);
   announce(P,"휴전 협정",a.name+"과 "+t.name+"이(가) 전쟁을 중단하고 4년간 휴전에 합의했습니다.");
  }else return false;
  r.lastAge=P.age;use(P,l);return true;
 }
 function strategy(id,mode){
  const P=player(),l=ledger(P),w=l?.wars?.[id];
  if(!w||w.state!=="war"||!["offense","defense","balanced"].includes(mode))return false;
  w.strategy=mode;return true;
 }
 function settle(P,a,l,w,result){
  const r=l.relations[w.target];w.state=result;w.ended=P.age;r.pact=null;r.truceUntil=P.age+4;r.score=result==="victory"?30:40;
  const name=w.name;
  if(result==="victory"){
   P.money=N(P.money)+Math.round(Math.min(2000000,500000+w.power*9000));api.gain(5);api.shift("unrest",-1);
   if(w.kind==="pirate")api.shift("piratePower",-1);
   if(["navy","government"].includes(w.kind))api.shift("marineAlert",-1);
   if(["navy","government","revolution"].includes(a.kind)){
    const f=a.kind==="revolution"?"혁명군":"세계정부";
    const island=Object.keys(P.world?.control||{}).find(n=>!SPECIAL.has(n)&&P.world.control[n]===name);
    if(island)api.control(island,f);
   }
  }else if(result==="defeat"){
   P.money=N(P.money)-Math.min(Math.max(0,N(P.money)),400000);
   api.gain(-3);api.shift("unrest",1);
   if(a.kind==="pirate"){
    const island=Object.keys(P.world?.control||{}).find(n=>!SPECIAL.has(n)&&P.world.control[n]===P.crew);
    if(island){const next=w.kind==="navy"||w.kind==="government"?"세계정부":name;api.control(island,next);
     if(P.territory===island){P.territory=null;api.removeMod("territory");}
     announce(P,"전쟁 중 영토 상실",island+"의 지배권이 "+next+"으로 넘어갔습니다.");}
   }
  }
  announce(P,"전쟁 "+(result==="victory"?"승리":result==="defeat"?"패배":"종결"),a.name+"과 "+name+"의 전쟁이 끝났습니다. 최종 전황 "+(w.score>=0?"+":"")+w.score+".");
 }
 function annual(){
  const P=player();if(!eligible(P))return 0;
  syncNation(P);
  const s=D(P);if(!s)return 0;
  if(s.lastAnnual===P.age)return 0;
  s.lastAnnual=P.age;const before=N(P.money),o=s.organization;
  if(compatible(P,o)){
   const net=projected(P);P.money=N(P.money)+net;
   if(net<0&&P.money<0){o.morale=clamp(o.morale-9,0,100);o.members=Math.max(1,o.members-2);}
   else o.morale=clamp(o.morale+1,0,100);
   if(o.project&&o.project.due<=P.age){
    const success=rnd()<clamp(.25+o.training*.004+o.morale*.003+o.level*.04,.25,.9);
    if(success){
     o.completed++;o.morale=clamp(o.morale+7,0,100);api.gain(2);
     const reward={hunter:650000,trade:800000,dojo:420000,nation:700000,revolution:200000,mercenary:700000}[o.type];P.money+=reward;
     if(o.type==="dojo"){P.combat=clamp(N(P.combat)+1,0,100);api.swordGrowth();}
     if(["trade","nation"].includes(o.type))api.shift("trade",1);
     if(o.type==="revolution")api.shift("unrest",1);
     if(o.type==="hunter")api.shift("piratePower",-1);
     announce(P,o.name+"의 활동 성공",TYPES[o.type].project+"을(를) 완료했습니다.");
    }else{o.morale=clamp(o.morale-8,0,100);o.members=Math.max(1,o.members-1);api.log(o.name+"의 활동 실패");}
    o.project=null;
   }
  }
  const a=owner(P),l=ledger(P);
  // Former commands do not keep fighting after the player has left that faction.
  for(const [key,old] of Object.entries(s.owners))if(key!==a?.id)for(const w of activeWars(old)){
   w.state="withdrawn";w.ended=P.age;const r=old.relations[w.target];if(r){r.truceUntil=P.age+4;r.score=40;}
   announce(P,"지휘권 상실로 전쟁 중단",old.name+"의 작전 지휘권을 떠나 더 이상 전쟁에 개입하지 않습니다.");
  }
  if(!a||!l)return N(P.money)-before;
  const available=new Map(catalog().map(t=>[t.id,t]));
  for(const [id,r] of Object.entries(l.relations)){
   if(!available.has(id)){
    if(r.pact){r.pact=null;changeLegacy(P,{name:r.name},r);}
    const w=l.wars[id];if(w?.state==="war"){w.state="withdrawn";w.ended=P.age;announce(P,"전쟁 종료",r.name+"의 시대 또는 세력 상황이 바뀌어 전쟁을 종료했습니다.");}
    continue;
   }
   if(r.legacy&&r.name!==P.flags?.alliance){r.legacy=false;r.pact=null;r.score=Math.min(r.score,40);}
   if(r.pact==="alliance"){
    if(r.name===P.flags?.alliance)continue; // legacy betrayal scene owns this pact
    r.score=clamp(r.score-(activeWars(l).length?2:1),0,100);
    if(r.score<65||rnd()<(r.score<75?.07:.015)){
     r.pact=null;r.score=clamp(r.score-25,0,100);
     announce(P,"동맹 이탈",r.name+"이(가) "+a.name+"과의 협정을 파기했습니다.");
    }
   }
  }
  for(const w of activeWars(l)){
   if(w.since>=P.age)continue;
   if(!a.war){settle(P,a,l,w,"peace");continue;}
   const t=available.get(w.target);if(!t)continue;
   const allies=w.allyIds.filter(id=>available.has(id)&&l.relations[id]?.pact==="alliance"&&l.relations[id].score>=65);
   const cost=w.strategy==="offense"?450000:w.strategy==="defense"?180000:300000;
   const funded=pay(P,cost);
   const power=strength(P,a)+allies.length*12+(w.strategy==="offense"?12:w.strategy==="defense"?-5:0);
   const odds=clamp(.5+(power-t.power)/180+(funded?0:-.25),.12,.88),won=rnd()<odds;
   const change=w.strategy==="offense"?34:w.strategy==="defense"?20:27;
   w.score=clamp(w.score+(won?change:-(w.strategy==="defense"?16:change)),-100,100);w.rounds++;
   if(compatible(P,o)&&!won){o.members=Math.max(1,o.members-(w.strategy==="offense"?3:1));o.morale=clamp(o.morale-6,0,100);}
   announce(P,"전황 보고 — "+w.name,(won?"전선에서 우세를 확보":"전선에서 밀려남")+(funded?"":" · 보급 부족")+(allies.length?" · 동맹 "+allies.length+"곳 지원":"")+" · 전황 "+(w.score>=0?"+":"")+w.score+".");
   if(w.score>=75||w.score<=-75||w.rounds>=5)settle(P,a,l,w,w.score>=35?"victory":w.score<=-35?"defeat":"peace");
  }
  return N(P.money)-before;
 }
 return {catalog,founder,orgAction,diplomacy,strategy,annual,syncNation};
}
root.FactionBoardCore={create,TYPES,eligible,owner,ledger,relation,status,left,organizationLeft,compatible,canFound,projected,orgCap,activeWars,support,canPact,strength};
if(typeof module!=="undefined"&&module.exports)module.exports=root.FactionBoardCore;
})(typeof window!=="undefined"?window:globalThis);
