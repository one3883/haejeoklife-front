/* 원작 인물로 살기 — 신의 기사단과 이무.
 * 이정표 자체는 canon-milestones.js에 있고, 여기서는 기사단 직급을 주는 일과 '이무 본인'의 전용 사건·결말을 맡는다.
 * 이무로 살면 이무가 남으로 나오는 장면은 나오지 않는다(isImu).
 * 저장: P.flags.cl_imuThrone(왕좌에 앉음), cl_imuFlood(바다를 높임), cl_imuReign(손님을 물리친 나이), cl_imuAbdicated(왕좌에서 내려옴).
 * 저장 복원: 키 접두사 hkn_. 장면 선택에 난수를 쓰지 않는다. */
(function(root){
"use strict";
const g=(n,...a)=>typeof root[n]==="function"?root[n](...a):undefined;
const isImu=P=>P?.flags?.canonLife?.id==="imu";
const throne=P=>isImu(P)&&!!P.flags.cl_imuThrone&&!P.flags.cl_imuAbdicated&&P.status==="천룡인";
const freed=()=>!!g("worldFreed");
const alive=P=>!!P&&!P.story&&P.health>0&&!P.flags?.pendingDeath&&!P.flags?.deathCause;
// 천룡인 직급을 올린다(신의 기사단 견습 2 · 기사단 3 · 간부 4 · 오로성 5). 이미 더 높으면 그대로 둔다.
function promote(P,level,title){
 if(!P||P.status!=="천룡인"||(P.rankLevel||0)>=level)return false;
 if(!P.careerTrack)g("setCareer","천룡인","천룡인");
 const f=P.flags,exam=f.nobleExam||={};
 P.rankLevel=level;P.rankTitle=title||g("careerLadder")?.[level]||"신의 기사단";
 f.rankPromotionAge=P.age;P.lastPromotionOfferAge=P.age;f.knightTrack=true;
 if(level>=3)exam.cel_exam_pass_entry=true;
 if(level>=4)exam.cel_exam_pass_officer=true;
 if(isImu(P)){f.cl_imuThrone=true;g("achieve","빈 왕좌의 주인");return true;}
 if(level>=5){f.gorousei=true;g("achieve","오로성 취임");}else if(level>=3)g("achieve","신의 기사단 입단");
 if(level>=3)root.ImuTrust?.promoted(P,level);
 return true;
}
/* 이무의 전용 사건: 왕좌에 앉은 뒤 두 해마다 하나씩, 오래 안 나온 것부터. [번호 고정] */
const c=(title,desc,run,log)=>({title,desc,run,log});
const st=n=>g("gainStanding",n),world=(k,n)=>g("shiftWorld",k,n);
const DUTY=[
 ["빈 왕좌의 아침","아무도 없는 넓은 대전에 아침 햇살이 길게 비칩니다. 세계는 이 의자가 비어 있다고 믿습니다. 문밖에서는 오로성이 오늘의 보고를 들고 서서 당신의 허락이 떨어지기만 기다리고 있습니다.",
  c("보고를 하나씩 듣는다","세상을 알지만 지친다",P=>{P.knowledge+=4;P.happiness-=1;st(2);},"빈 왕좌에서 오로성의 보고를 들음"),
  c("모두 물리고 홀로 앉는다","마음은 쉬지만 소식이 늦다",P=>{P.happiness+=4;st(-1);},"오로성을 물리고 홀로 왕좌를 지킴")],
 ["새 기사의 맹세","신의 기사단에 새로 들어올 젊은이가 어둠 속에 무릎을 꿇었습니다. 그는 당신의 얼굴을 보지 못한 채 가늘게 떨고 있습니다. 당신이 힘을 나누어 주면 그는 쉽게 죽지 않는 몸이 됩니다.",
  c("그에게 힘을 나누어 준다","따르는 칼이 늘지만 고되다",P=>{st(5);P.health-=4;},"새 기사에게 죽지 않는 힘을 나누어 줌"),
  c("아직 이르다며 돌려보낸다","힘을 아끼지만 원망을 산다",P=>{P.combat+=2;P.relationship-=2;},"새 기사의 맹세를 뒤로 미룸")],
 ["지워진 이름의 책","판게아 성 깊은 서고에는 역사에서 지워진 나라들의 책이 잠들어 있습니다. 관리인은 책이 너무 낡아 곧 읽을 수 없게 된다고 말합니다. 온 세상에서 오직 당신만이 그 책을 펼칠 수 있습니다.",
  c("지워진 역사를 다시 읽는다","아는 것이 늘지만 무겁다",P=>{P.knowledge+=6;P.happiness-=3;},"지워진 나라들의 책을 다시 읽음"),
  c("책을 모두 불태우라 한다","비밀은 지키지만 잃는다",P=>{st(4);P.knowledge-=2;},"지워진 나라들의 책을 불태우게 함")],
 ["하늘을 가린 갈매기","아침 신문에 해적들의 이름이 크게 실렸습니다. 사람들은 정부보다 해적의 소식을 더 반긴다고 합니다. 오로성은 신문사를 눌러야 한다고 말합니다. 신문을 나르는 새들이 성벽 위를 맴돕니다.",
  c("기사를 막으라고 명한다","소문은 줄지만 불만이 큰다",P=>{st(4);world("unrest",1);},"해적 소식을 실은 신문을 막게 함"),
  c("마음껏 떠들게 내버려 둔다","세상은 숨 쉬지만 얕보인다",P=>{world("unrest",-1);st(-3);},"해적 소식을 그대로 두게 함")],
 ["성벽을 넘은 발소리","한밤중에 낯선 발소리가 성안에 울립니다. 혁명군의 첩자가 길을 잃고 대전 앞까지 들어왔습니다. 그는 비어 있어야 할 의자에 앉은 당신을 보고 숨도 쉬지 못한 채 그대로 굳었습니다.",
  c("그 자리에서 기억을 거둔다","비밀은 지키지만 피곤하다",P=>{st(3);P.health-=3;P.combat+=2;},"왕좌를 본 첩자의 기억을 거둠"),
  c("말없이 문을 가리킨다","한 사람을 살리지만 샌다",P=>{P.relationship+=4;st(-4);},"왕좌를 본 첩자를 살려 보냄")],
 ["천상금을 못 낸 나라","가난한 나라가 몇 해째 천상금을 바치지 못했습니다. 관리들은 본보기로 나라의 이름을 지도에서 빼자고 합니다. 그 나라의 어린 왕이 보낸 편지가 아직 뜯기지 않은 채 탁자 위에 놓여 있습니다.",
  c("지도에서 이름을 빼게 한다","질서는 서지만 원한이 남는다",P=>{st(5);world("unrest",1);P.happiness-=2;},"천상금을 못 낸 나라의 이름을 지우게 함"),
  c("올해의 천상금을 거둬 준다","사람을 살리지만 말이 돈다",P=>{P.happiness+=4;st(-3);world("unrest",-1);},"가난한 나라의 천상금을 거둬 줌")],
 ["얼어붙은 밀짚모자","성 가장 깊은 얼음 방에는 커다란 밀짚모자가 잠들어 있습니다. 오래전 이 의자를 흔들었던 사람의 것입니다. 얼음에 비친 당신의 얼굴은 그날 그 순간과 조금도 달라지지 않았습니다. 숨이 하얗게 흩어집니다.",
  c("그날의 싸움을 떠올린다","날이 서지만 마음이 탄다",P=>{P.combat+=5;P.happiness-=4;},"얼음 방에서 옛 싸움을 떠올림"),
  c("조용히 문을 닫고 나온다","평온하지만 답은 없다",P=>{P.happiness+=3;P.combat-=1;},"얼음 방의 문을 조용히 닫음")],
 ["꽃밭에 앉은 나비","성안의 꽃밭에 나비들이 날아듭니다. 이곳에는 오로성도 들어오지 못합니다. 흙냄새를 맡고 있으면 당신이 세계를 다스린다는 사실이 멀게 느껴집니다. 구석에 시든 꽃 하나가 눈에 띕니다.",
  c("시든 꽃을 손수 돌본다","마음이 풀리지만 일이 밀린다",P=>{P.happiness+=5;P.health+=3;st(-1);},"꽃밭의 시든 꽃을 손수 돌봄"),
  c("시든 꽃을 뽑아 버린다","단호하지만 쓸쓸하다",P=>{st(2);P.happiness-=2;},"꽃밭의 시든 꽃을 뽑아 버림")],
 ["다섯 의자의 다툼","오로성 다섯 사람이 해군의 새 작전을 두고 크게 다투었습니다. 한쪽은 해적을 모조리 치자고 하고, 다른 쪽은 때를 기다리자고 합니다. 모두가 고개를 숙인 채 당신의 한마디를 기다립니다.",
  c("군함을 모두 띄우라 명한다","해적이 줄지만 바다가 거칠다",P=>{world("piratePower",-1);world("marineAlert",1);P.happiness-=1;},"해군의 군함을 모두 띄우게 함"),
  c("때를 기다리라고 명한다","힘을 아끼지만 해적이 큰다",P=>{P.knowledge+=3;world("piratePower",1);},"해군에게 때를 기다리게 함")],
 ["거울 속의 시간","거울 속의 얼굴은 늙지 않습니다. 당신을 모시던 시종은 어느새 허리가 굽었고, 오늘로 일을 그만두겠다고 말합니다. 그는 평생 당신의 이름을 단 한 번도 소리 내어 부르지 못했습니다.",
  c("그에게 이름을 부르게 한다","온기를 얻지만 정이 남는다",P=>{P.relationship+=5;P.happiness+=2;st(-2);},"늙은 시종에게 처음으로 이름을 부르게 함"),
  c("새 시종을 데려오라 한다","변함없지만 마음이 식는다",P=>{st(2);P.relationship-=3;},"늙은 시종을 보내고 새 시종을 들임")],
];
const GAP=2;
function dutyScene(P,i){
 const d=DUTY[i];if(!d)return null;const age=P.age;
 const valid=()=>root.HolyKnights.current()===P&&throne(P)&&alive(P)&&P.age===age&&!freed();
 return {key:"hkn_imu_"+i,title:d[0],body:d[1],tags:["imu"],essential:true,major:true,minAge:16,cooldown:GAP,callbackValid:valid,
  choices:[d[2],d[3]].map(x=>({title:x.title,desc:x.desc,run:()=>{if(!valid())return;P.flags.hkNext=P.age+GAP;x.run(P);g("log",x.log);}}))};
}
function duty(P){
 if(!throne(P)||!alive(P)||freed())return null;
 const last=finalScene(P);if(last)return last;
 if(P.age<(P.flags.hkNext??0))return null;
 const seen=i=>P.seenScenes?.["hkn_imu_"+i]??-1;
 let best=0;for(let i=1;i<DUTY.length;i++)if(seen(i)<seen(best))best=i;
 return dutyScene(P,best);
}
/* 마지막 손님: 밀짚모자 일당이 왕좌까지 온다(45세부터 에그헤드 소식 뒤, 소식이 늦으면 밀짚모자가 돌아온 뒤 60세부터). 물리치면 다시 오지 않는다. */
const FOE="밀짚모자 루피",BASE=-.35;
function finalReady(P){
 return throne(P)&&P.age>=45&&P.flags.cl_imuReign==null&&P.age>=(P.flags.hkFinalNext??0)&&!freed()&&!!(g("seenCanon","egghead")||P.age>=60&&g("seenCanon","return"))&&root.CanonSD?.canEncounter?.(P,FOE)!==false;
}
function abdicate(P){
 const f=P.flags;f.cl_imuAbdicated=true;f.cl_imuFlood=false;f.nobleRetired=true;
 g("renounceNoble");
 Object.assign(P,{job:"은퇴자",rankTitle:"은퇴",rankLevel:0,careerTrack:null,careerStartAge:null});f.retired=true;
 g("achieve","왕좌에서 내려온 세계의 주인");g("addNews","빈 왕좌의 비밀이 밝혀지다 — 세계정부의 지배가 끝남");g("log","왕좌에서 내려와 세계를 풀어 줌");
}
function finalScene(P){
 if(!finalReady(P)||!alive(P))return null;const age=P.age;
 const valid=()=>root.HolyKnights.current()===P&&P.age===age&&finalReady(P)&&alive(P);
 const o=(title,desc,run)=>({title,desc,run:()=>{if(valid())run();}});
 return {key:"hkn_imu_final",title:"왕좌 앞의 밀짚모자",tags:["imu"],essential:true,major:true,minAge:16,cooldown:1,callbackValid:valid,
  body:"판게아 성의 문이 부서졌습니다. 밀짚모자를 쓴 사내와 동료들이 오로성을 넘어 대전까지 들어왔습니다. 그는 비어 있어야 할 의자에 앉은 당신을 보고, 네가 제일 높은 녀석이냐고 묻습니다. 오래 이어진 지배가 오늘 끝날지도 모릅니다.",
  choices:[
   o("왕좌에서 일어나 맞선다","패배하면 생을 마친다."+(g("oddsText",BASE)||""),()=>{
    if(g("battle",{foe:FOE,base:BASE,fatalOnLoss:true,ignoreRaftelAutoWin:true,loseHp:[30,60],death:{type:"왕좌 앞의 결전",detail:"밀짚모자를 쓴 사내의 마지막 주먹이 왕좌를 부수었습니다. 아무도 앉지 않는다던 의자의 주인은 그날 처음으로 세상에 알려졌습니다."}})){
     P.flags.cl_imuReign=P.age;P.flags.hkNext=P.age+GAP;st(20);world("unrest",2);
     g("achieve","빈 왕좌를 지켜 낸 세계의 주인");g("addNews","밀짚모자 해적단, 성지에서 물러나다 — 정부는 침묵");g("log","왕좌까지 온 밀짚모자 일당을 물리침");
    }}),
   o("기사단을 앞세워 시간을 번다","몸은 지키지만 권세를 잃는다",()=>{P.flags.hkFinalNext=P.age+5;P.flags.hkNext=P.age+GAP;st(-12);P.happiness-=5;g("log","기사단을 앞세워 밀짚모자 일당을 잠시 물러나게 함");}),
   o("왕좌에서 내려와 세계를 푼다","세계는 풀리고 불사를 잃는다",()=>abdicate(P)),
  ]};
}
function restore(key){
 const P=root.HolyKnights.current();if(!throne(P)||freed())return null;
 if(key==="hkn_imu_final")return finalScene(P);
 const m=/^hkn_imu_(\d+)$/.exec(String(key||""));return m?dutyScene(P,+m[1]):null;
}
// 성지에 있는 이무에게는(왕좌에 앉기 전에도) 직업·신분을 바꾸는 다른 제안(해적단 창설·취직 등)을 하지 않는다. 내려오는 일은 전용 장면에서만.
const LEAVE=/setCareer|joinPirates|becomeCaptain|joinRevolution|renounceNoble|makeSlave/;
function offThrone(P,key,s){return isImu(P)&&P.status==="천룡인"&&!P.story&&!/^(?:hkn_|cl_)/.test(key)&&(/^(?:fruit_crew|toki_departure)$/.test(key)||(s?.choices||[]).some(x=>LEAVE.test(String(x.run)+String(x.after||""))));}
const api={offThrone,current:()=>typeof p!=="undefined"?p:root.p,isImu,throne,promote,duty,restore,abdicate,finalScene,DUTY};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.HolyKnights=api;
})(globalThis);
