/* 가업 잇기(일반 모드). 15세 "어른이 되기 전"에 가정환경·부모의 직업에 맞는 선택지 하나를 더하고(options),
 * 5년 뒤 "가업의 갈림길"(ftr_fork)에서 키울지, 떠날지, 가족과 나눌지 고른다.
 * - 고아원·가난한 가정·천룡인·숨어 사는 가정은 물려받을 일이 없고, 귀족·왕족은 계승 루트가 따로 있다(noble-royal.js).
 *   원작 인물로 살기에서는 이정표가 진로를 다루므로 나오지 않는다.
 * - 물려받으면 행복이 줄고, 어린 시절에 집안일을 도운 해(helped)가 많을수록 덜 준다.
 * 상태: p.flags.familyTrade={id,job,age,fork}. 장면을 고를 때 난수를 쓰지 않는다. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const GAP=5,CREW="빅맘 해적단",LOST=["오하라","플레반스"];
const free=x=>!!x&&x.health>0&&!x.story&&!x.flags?.storyMode&&!x.flags?.impelDown&&!x.flags?.tokiFuture&&!x.flags?.pendingDeath&&!x.flags?.canonLife&&!/노예|수감|은퇴/.test(x.job||"")&&x.status!=="천룡인";
const motherGone=()=>{try{return seenCanon("wano");}catch{return false;}};

/* land: 고향의 땅·가게라서 다른 섬에 있으면 고향으로 돌아간다. */
const T={
 farm:{job:"농부",skill:"제작",land:true,title:"집안의 밭을 물려받는다",desc:"익숙한 흙이지만 꿈은 미룬다",log:"집안의 밭을 물려받아 농부가 됨",mem:"손에 쥔 집안의 낫"},
 fish:{job:"어부",skill:"항해술",land:true,title:"집안의 고깃배를 물려받는다",desc:"손에 익은 배지만 꿈은 미룬다",log:"집안의 고깃배를 물려받아 어부가 됨",mem:"이름을 새로 쓴 고깃배"},
 trade:{job:"상인",skill:"장사",land:true,title:"가문의 장사를 잇는다",desc:"벌이는 좋지만 꿈은 미룬다",log:"가문의 장사를 이어 상인이 됨",mem:"물려받은 두꺼운 장부"},
 shop:{job:"상점 점원",skill:"장사",land:true,title:"집안의 가게 일을 잇는다",desc:"마음은 편하지만 꿈은 미룬다",log:"집안의 가게 일을 이어받음",mem:"내 이름이 적힌 앞치마"},
 craft:{job:"조선공",skill:"제작",land:true,title:"집안의 공방을 잇는다",desc:"손재주는 늘지만 꿈은 미룬다",log:"집안의 공방을 이어 조선공이 됨",mem:"손때 묻은 집안의 망치"},
 clinic:{job:"의사 견습",skill:"의술",land:true,title:"집안의 진료소를 잇는다",desc:"보람은 있지만 꿈은 미룬다",log:"집안의 진료소에서 의사 견습이 됨",mem:"물려받은 청진기"},
 navy:{job:"해군 후보생",status:"해군",skill:"무투술",title:"가족을 따라 해군에 들어간다",desc:"가족이 기뻐하지만 기대가 무겁다",log:"가족의 뒤를 따라 해군 후보생이 됨",mem:"가족이 다려 준 제복"},
 pirate:{job:"해적",status:"해적",skill:"항해술",title:"가족의 배에 오른다",desc:"든든한 배지만 고향을 떠난다",log:"가족의 뒤를 이어 해적이 됨",mem:"갑판에서 받은 두건"},
 charlotte:{job:"해적",status:"해적",skill:"무투술",title:"어머니의 배에 오른다",desc:"이름은 높지만 기대가 무겁다",log:"어머니의 배에 올라 "+CREW+"의 일원이 됨",mem:"과자 냄새 나는 갑판"},
};
const BY_FAMILY={"농가":"farm","어부 가정":"fish","상인 가문":"trade","평범한 가정":"shop","넉넉한 가정":"shop","해군 가족":"navy","해적 가족":"pirate","샬롯 패밀리":"charlotte"};
// 평범한·넉넉한 가정은 부모의 실제 직업을 따른다.
const BY_JOB={"어부":"fish","숙련공":"craft","선박 기술자":"craft","의사":"clinic"};
function kind(x=P()){
 if(!x)return null;
 const id=BY_FAMILY[x.family];if(!id)return null;
 if(id==="charlotte"&&motherGone())return null;
 return id==="shop"?BY_JOB[x.parentProfile?.occupation]||id:id;
}
const helped=(x=P())=>(Number(x?.flags?.familyWorkYears)||0)+(Number(x?.flags?.familyHelpYears)||0)+(x?.flags?.f_school_family_work?1:0)+
 (Array.isArray(x?.history)?x.history.filter(h=>/집안일을 도와|가업을 열심히/.test(String(h))).length:0);
const cost=x=>helped(x)>=4?3:helped(x)>=2?5:8;
const kin=(x,n)=>{for(const q of x.npcs||[])if(q.alive&&(q.role==="부모"||q.role==="형제"))q.rel=Math.max(-100,Math.min(100,(q.rel||0)+n));};
const home=x=>x.birthPlace&&!LOST.includes(x.birthPlace.name)?x.birthPlace:null;

function inherit(id){
 const x=P(),t=T[id];if(!x||!t||x.flags.familyTrade||kind(x)!==id)return false;
 const minus=cost(x),hardy=helped(x)>=2;
 if(id==="pirate"){joinPirates();}
 else{
  setCareer(t.job,t.status||"민간인");
  if(t.land&&home(x)&&x.place!==x.birthPlace){x.place=x.birthPlace;x.sea=x.place.sea;markSea();log("가업을 이으려 고향 "+x.place.name+"에 돌아옴");}
  if(id==="charlotte"){
   x.crew=CREW;x.vessel=makeVessel("브리간틴",CREW+"의 과자 배");x.ship=x.vessel.name;x.vessel.crew=Math.min(x.vessel.cap,12);
   if(!hasIssuedBounty()){x.bounty=0;x.bountyIssued=false;}
  }
 }
 if(x.job!==t.job)return false;
 sk(t.skill,hardy?8:5);if(id==="navy"||id==="charlotte")x.combat=clamp(x.combat+3);
 x.relationship+=5;x.happiness-=minus;kin(x,8);
 x.flags.familyTrade={id,job:t.job,age:x.age};x.flags.f_family_trade=true;
 mem(t.mem);log(t.log);
 return true;
}
function options(){
 const x=P(),id=free(x)&&!x.flags.familyTrade?kind(x):null;if(!id)return [];
 const t=T[id];
 return [{_trade:id,title:t.title,desc:t.desc,_pe:{traits:["선량"]},run:()=>inherit(id)}];
}

/* ── 5년 뒤: 가업의 갈림길 ── */
const LAND={
 farm:["밭을 넓힌다","이웃 밭의 주인이 땅을 팔고 섬을 떠나겠다고 합니다","형제와 이웃에게 밭을 나눈다"],
 fish:["더 큰 배를 짓는다","조선소에서 더 먼 바다까지 나갈 배를 지어 주겠다고 합니다","이웃 어부들과 배를 나눈다"],
 trade:["새 항로에 돈을 건다","먼 섬의 상단이 새 항로를 함께 열자고 합니다","일꾼들에게 장사를 나눠 맡긴다"],
 shop:["가게를 넓힌다","옆 가게가 문을 닫으면서 벽을 터서 쓰라고 합니다","일꾼들에게 가게를 나눠 맡긴다"],
 craft:["공방을 넓힌다","큰 배의 수리를 맡기겠다는 손님이 찾아왔습니다","제자들에게 일을 나눠 맡긴다"],
 clinic:["병상을 늘린다","이웃 섬의 환자들까지 배를 타고 찾아오기 시작했습니다","다른 의사와 진료를 나눈다"],
};
const salary=()=>{try{return Math.max(100000,annualSalary());}catch{return 400000;}};
function valid(x=P()){
 const s=x?.flags?.familyTrade;
 return free(x)&&!!s&&!!T[s.id]&&!s.fork&&x.age-s.age>=GAP&&x.age<=40&&(T[s.id].status||"민간인")===x.status&&
  (T[s.id].status?!x.flags.ownCrew&&(s.id!=="charlotte"||x.crew===CREW):x.job===s.job);
}
function leave(x,say){setCareer("모험가","민간인");travelToRandom();x.happiness+=9;x.knowledge+=3;x.relationship-=5;kin(x,-8);x.flags.f_trade_left=true;mem("돌아보지 않은 고향 길");log(say);}
function fork(){
 const x=P();if(!valid(x))return null;
 const s=x.flags.familyTrade,id=s.id,L=LAND[id];
 const end=(v,f)=>()=>{if(!valid(P()))return;f(P());P().flags.familyTrade.fork=v;};
 let title="가업의 갈림길",body,choices;
 if(L){
  const pay=Math.round(salary()*.4/1000)*1000;
  body=`집안의 일을 이어받은 지도 여러 해가 지났습니다. ${L[1]}. 일은 손에 익었지만, 항구에서 들려오는 뱃고동 소리에 자꾸 손이 멈춥니다. 가족은 어떤 길을 고르든 말리지 않겠다고 합니다.`;
  choices=[
   {title:L[0],desc:"이름이 나지만 큰돈과 땀이 든다",req:{money:pay},_pe:{traits:["야심"]},run:end("grow",x=>{x.money-=pay;x.health-=4;x.reputation+=5;gainStanding(8);sk(T[id].skill,6);x.flags.f_trade_grown=true;mem("넓어진 집안의 일터");log("이어받은 가업을 크게 키움");})},
   {title:"가업을 두고 길을 떠난다",desc:"가슴이 뛰지만 가족이 서운하다",_pe:{traits:["용기"]},run:end("leave",x=>leave(x,"이어받은 가업을 두고 새로운 길을 떠남"))},
   {title:L[2],desc:"짐을 덜지만 내 몫이 줄어든다",_pe:{traits:["선량"]},run:end("share",x=>{x.money=Math.max(0,x.money-Math.round(pay*.3));x.happiness+=4;x.relationship+=6;gainStanding(-2);kin(x,4);x.flags.f_trade_shared=true;mem("함께 나눈 집안의 일");log("이어받은 가업을 주변 사람들과 나눔");})}];
 }else if(id==="navy"){
  title="가족의 이름과 제복";
  body="해군이 된 지도 여러 해가 지났습니다. 상관들은 아직도 당신을 이름이 아니라 누구네 집 아이로 부릅니다. 새 임무의 명단을 짜던 상관이 가족의 이름 덕을 볼 생각이 있느냐고 슬쩍 묻습니다. 동기들이 당신의 대답을 지켜봅니다.";
  choices=[
   {title:"가족의 이름을 내세운다",desc:"공적은 쌓이지만 동기와 멀어진다",_pe:{traits:["야심"]},run:end("grow",x=>{gainStanding(8);x.reputation+=3;x.relationship-=5;mem("이름 덕에 앞선 자리");log("해군에서 가족의 이름을 내세움");})},
   {title:"가장 험한 임무를 자원한다",desc:"실력을 보이지만 몸을 다친다",_pe:{traits:["용기"]},run:end("prove",x=>{x.combat=clamp(x.combat+5);x.health-=9;x.happiness+=3;gainStanding(3);mem("내 이름으로 불린 날");log("가족의 이름 대신 험한 임무를 자원함");})},
   {title:"제복을 벗고 길을 떠난다",desc:"홀가분하지만 가족이 실망한다",_pe:{traits:["선량"]},run:end("leave",x=>leave(x,"가족이 물려준 해군의 길을 떠남"))}];
 }else{
  const big=id==="charlotte";
  title=big?"어머니의 깃발 아래":"가족의 깃발 아래";
  body=(big?"어머니의 배에 오른 지도 여러 해가 지났습니다. 선원들은 당신이 지나가면 말을 멈추고 길을 비킵니다. ":"가족의 뒤를 이어 바다에 나온 지도 여러 해가 지났습니다. 늙은 선원들은 아직도 당신을 꼬마라고 부릅니다. ")+
   "오늘 밤, 약탈한 마을의 불빛이 멀어지는 갑판에서 한 선원이 묻습니다. 이 깃발은 네가 고른 것이냐, 물려받은 것이냐.";
  choices=[
   {title:"이제는 내 깃발이라고 답한다",desc:"악명이 오르지만 짐이 무거워진다",_pe:{traits:["야심"]},run:end("grow",x=>{gainStanding(8);x.combat=clamp(x.combat+3);x.happiness-=5;mem("바람에 펄럭인 깃발");log("물려받은 깃발을 자기 것으로 받아들임");})},
   {title:"마을에 빼앗은 것을 돌려준다",desc:"마음은 놓이지만 싸움이 난다",_pe:{traits:["선량"]},run:end("share",x=>{x.happiness+=5;x.relationship+=4;x.health-=6;gainStanding(-4);mem("새벽에 돌려준 자루");log("약탈한 물건을 몰래 마을에 돌려줌");})},
   {title:"배에서 내려 길을 떠난다",desc:"자유롭지만 가족과 멀어진다",_pe:{traits:["용기"]},run:end("leave",x=>leave(x,"가족의 배에서 내려 새로운 길을 떠남"))}];
 }
 return {key:"ftr_fork",title,body,major:true,essential:true,cooldown:99,minAge:16,callbackValid:()=>valid(P()),choices};
}
const restore=key=>key==="ftr_fork"?fork():null;

if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{const s=fork();if(s&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){console.warn("Family trade",e);}return r;};
}
// 어머니의 해적단에서는 선장이 될 수 없다(간부까지). 자기 해적단을 세우는 길은 그대로다.
const capped=(x=P())=>!!x&&x.status==="해적"&&x.crew===CREW&&(x.rankLevel||0)>=3;
root.FamilyTrade={T,BY_FAMILY,BY_JOB,CREW,kind,helped,cost,options,inherit,fork,restore,capped,valid};
})(globalThis);
