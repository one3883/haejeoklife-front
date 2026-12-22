/* 원작 인물로 살기 — 2단계: 원작 이정표.
 * 원작 인물로 사는 동안 그 인물의 원작 순간이 오면 "원작대로 / 다른 길"을 고른다.
 * 이정표마다 나이(턴 나이)가 있고, 그 나이부터 2년 안에 한 번 나온다. 고른 길은 P.flags.canonLife.ms[번호]에 "canon"|"if"로 남는다.
 * 지금은 밀짚모자 일당 6명(조로·나미·우솝·로빈·프랑키·징베). 신분은 바꾸지 않고 스탯·기술·추억·플래그만 남긴다.
 * 저장 복원: 키 접두사 cl_ (index.html의 복원 훅). */
(function(root){
"use strict";
const g=n=>typeof root[n]==="function"?root[n]:()=>{};
const sk=(n,v)=>g("sk")(n,v), mem=t=>g("mem")(t), log=t=>g("log")(t);
// m(나이, 제목, 본문, [원작대로 제목, 힌트, 효과, 기록], [다른 길 제목, 힌트, 효과, 기록])
const m=(age,title,body,canon,alt)=>({age,title,body,canon,alt});
const MS={
 zoro:[
  m(9,"계단 위의 약속","도장에서 한 번도 이기지 못한 동갑내기 검사가 사고로 세상을 떠났습니다. 그 아이가 남긴 하얀 칼자루의 검이 사범님 손에 들려 있습니다. 당신은 그 검을 오래 바라봅니다.",
   ["그 몫까지 최강이 되겠다고 맹세한다","길은 정해지지만 마음이 무겁다",P=>{sk("검술",4);P.happiness-=3;mem("하얀 칼자루의 맹세");},"죽은 친구 몫까지 최강의 검사가 되기로 맹세함"],
   ["검보다 사람 곁에 남기로 한다","마음은 편하지만 검이 무뎌진다",P=>{P.relationship+=4;P.happiness+=2;sk("검술",1);},"검 대신 곁의 사람들을 지키기로 함"]),
  m(19,"검을 든 떠돌이","고향을 떠난 지 몇 해, 길을 잃고 헤매는 당신에게 현상금 사냥꾼 일이 들어옵니다. 해적을 베면 돈과 이름이 따라오지만, 몸에는 흉터가 늘어 갑니다. 사범님은 도장을 맡아 달라는 편지를 보냈습니다.",
   ["현상금 사냥꾼으로 바다를 떠돈다","강해지지만 몸이 상한다",P=>{P.combat+=6;P.health-=6;P.reputation+=4;P.money+=60000;},"현상금 사냥꾼으로 이름을 떨침"],
   ["고향 도장을 잇는다","평온하지만 바다는 멀어진다",P=>{P.relationship+=5;P.happiness+=4;sk("검술",3);},"바다 대신 고향 도장을 이음"]),
 ],
 nami:[
  m(10,"마을에 온 어인 해적단","어인 해적단이 마을을 차지하고 사람마다 목숨값을 매겼습니다. 당신을 키워 준 사람이 값을 치르지 못해 쓰러졌습니다. 해적단 선장은 바다를 그리는 당신의 솜씨를 눈여겨봅니다.",
   ["마을을 사들일 돈을 모으겠다고 한다","솜씨는 늘지만 마음을 숨긴다",P=>{sk("항해술",4);sk("장사",2);P.happiness-=6;P.relationship-=2;mem("젖은 해도 위의 눈물");},"마을을 되사기 위해 해적단의 해도를 그리기 시작함"],
   ["마을 어른들과 함께 버틴다","곁에 남지만 위험하다",P=>{P.relationship+=5;P.happiness-=2;P.health-=5;},"마을 사람들과 함께 해적단에 맞서 버팀"]),
  m(18,"해적만 노리는 도둑","당신은 해적선만 골라 보물을 훔치는 법을 익혔습니다. 오늘 항구에 들어온 배는 금고를 갑판 아래에 두었다는 소문입니다. 귤밭에서는 돌아오라는 편지가 왔습니다.",
   ["해적의 보물을 훔쳐 바다를 누빈다","돈이 모이지만 쫓긴다",P=>{P.money+=80000;sk("항해술",3);P.health-=4;},"해적선만 노리는 도둑으로 바다를 누빔"],
   ["귤밭으로 돌아가 지도를 그린다","평온하지만 꿈은 미룬다",P=>{P.knowledge+=4;P.happiness+=5;mem("귤 향기 나는 지도");},"귤밭으로 돌아가 바다 지도를 그림"]),
 ],
 usopp:[
  m(8,"어머니의 병상","병상에 누운 어머니가 바다로 떠난 아버지를 기다립니다. 당신은 창밖의 빈 바다를 보다가 문득 거짓말 하나를 떠올립니다. 이웃 마을에는 솜씨 좋은 의사가 있다는 말도 들었습니다.",
   ["해적선이 왔다고 거짓말한다","어머니는 웃지만 마을은 지친다",P=>{P.relationship+=3;P.happiness+=2;mem("해적이 왔다! 외치던 아침");},"어머니를 웃게 하려고 해적이 왔다고 외침"],
   ["의사를 찾아 이웃 마을로 간다","배우지만 길이 험하다",P=>{P.knowledge+=3;P.health-=3;sk("의술",2);},"어머니를 위해 이웃 마을 의사를 찾아감"]),
  m(17,"언덕 위의 음모","마을 저택의 집사가 해적이었다는 사실을 당신 혼자 엿들었습니다. 아무도 늘 거짓말하던 당신의 말을 믿지 않습니다. 해적들은 내일 아침 해안으로 올라온다고 합니다.",
   ["마을을 지키려 혼자 맞선다","용감하지만 크게 다칠 수 있다",P=>{P.combat+=5;P.health-=8;P.reputation+=5;P.relationship+=3;},"아무도 믿지 않는 마을을 혼자 지켜 냄"],
   ["어른들을 끝까지 설득한다","안전하지만 믿음을 잃는다",P=>{P.knowledge+=2;P.happiness-=3;P.relationship+=1;},"해적의 음모를 어른들에게 끝까지 알림"]),
 ],
 robin:[
  m(8,"현상금이 붙은 아이","섬이 불탄 뒤, 당신의 얼굴이 실린 수배서가 바다 곳곳에 붙었습니다. 당신을 숨겨 준 집 사람들도 수배서를 볼 때마다 눈빛이 달라집니다. 오늘 밤도 어디서 잘지 정해야 합니다.",
   ["이름을 숨기고 숨어 지낸다","살아남지만 마음을 닫는다",P=>{P.knowledge+=4;P.happiness-=6;P.relationship-=3;mem("남의 이름으로 잠든 밤");},"이름을 숨긴 채 바다를 떠돎"],
   ["믿어 줄 어른을 찾아본다","마음을 열지만 배신당할 수 있다",P=>{P.relationship+=4;P.happiness+=2;P.health-=5;},"수배된 몸으로 믿어 줄 어른을 찾아 나섬"]),
  m(22,"사막의 비밀 결사","한 비밀 결사가 당신에게 부사장 자리를 제안합니다. 그들은 당신이 쫓는 역사의 본문 하나를 손에 넣으려 합니다. 거절하면 당신은 다시 혼자 바다를 헤매야 합니다.",
   ["비밀 결사의 부사장이 된다","단서와 돈이 생기지만 손이 더러워진다",P=>{P.knowledge+=5;P.money+=100000;P.happiness-=4;P.reputation-=3;},"비밀 결사의 부사장이 되어 역사의 본문을 쫓음"],
   ["혼자 역사의 본문을 쫓는다","자유롭지만 길이 험하다",P=>{P.knowledge+=4;P.health-=5;P.happiness+=3;},"누구의 손도 빌리지 않고 역사의 본문을 쫓음"]),
 ],
 franky:[
  m(10,"조선 장인의 공방","폐선 더미에서 놀던 당신을 거인 같은 어인 장인이 불러 세웠습니다. 그는 당신이 고친 장난감 배를 보고 공방에 들어오라고 합니다. 공방은 정부의 눈총을 받는 곳이라는 소문도 있습니다.",
   ["장인의 제자로 들어간다","솜씨가 크게 늘지만 고되다",P=>{sk("제작",5);P.relationship+=3;P.health-=2;mem("망치 소리 가득한 공방");},"조선 장인의 제자로 공방에 들어감"],
   ["혼자 폐품으로 배를 만든다","자유롭지만 더디게 배운다",P=>{sk("제작",3);P.happiness+=3;},"스승 없이 폐품을 모아 배를 만듦"]),
  m(20,"바다 열차 앞에서","스승이 당신이 만든 배 때문에 재판을 받게 되었습니다. 스승을 끌고 가는 바다 열차가 지금 다리를 건너려 합니다. 당신의 손에는 공구 하나뿐입니다.",
   ["몸을 던져 열차를 막는다","목숨을 건다. 몸이 크게 상한다",P=>{P.health-=20;sk("제작",6);P.combat+=6;mem("철로 위에 남긴 몸");P.flags.cl_franky_rebuilt=true;},"스승을 실은 바다 열차 앞을 몸으로 막아섬"],
   ["스승의 뜻을 받아들인다","몸은 지키지만 평생 마음에 남는다",P=>{P.happiness-=8;P.knowledge+=3;sk("제작",3);},"스승의 뜻대로 떠나는 열차를 지켜봄"]),
 ],
 jinbe:[
  m(12,"해방된 노예들의 해적단","성지를 습격해 노예를 풀어 준 어인이 해적단을 꾸렸다는 소식이 섬에 퍼졌습니다. 거리의 젊은이들이 하나둘 그 배에 오릅니다. 왕궁 근위대도 새 병사를 뽑는다는 공고를 붙였습니다.",
   ["그 해적단에 들어간다","강해지지만 바다는 거칠다",P=>{P.combat+=5;sk("무투술",3);P.health-=4;mem("태양이 그려진 돛");},"노예를 해방한 어인의 해적단에 들어감"],
   ["왕궁 근위대에 지원한다","안정되지만 바다는 멀다",P=>{P.relationship+=4;sk("무투술",2);P.happiness+=1;},"해적단 대신 왕궁 근위대에 지원함"]),
  m(24,"정부의 제의","세계정부가 당신에게 정부 공인 해적이 되라는 제의를 보냈습니다. 받아들이면 동족을 향한 정부의 태도가 조금 누그러질지도 모릅니다. 동료들 중에는 배신이라며 등을 돌리는 이도 있습니다.",
   ["동족을 위해 제의를 받아들인다","섬은 지키지만 동료를 잃는다",P=>{P.reputation+=6;P.relationship-=3;P.happiness-=3;},"동족을 위해 정부 공인 해적의 자리를 받아들임"],
   ["거절하고 바다에 남는다","떳떳하지만 쫓기는 몸이 된다",P=>{P.happiness+=4;P.reputation-=2;P.combat+=3;},"정부의 제의를 거절하고 바다에 남음"]),
 ],
};
const CL=()=>root.CanonLife;
const cur=()=>typeof p!=="undefined"?p:root.p;
function state(P){const f=P?.flags?.canonLife;if(!f||typeof f!=="object")return null;return f;}
function list(P){const f=state(P);return f&&MS[f.id]||null;}
function blocked(P){return !P||P.story||P.health<=0||P.flags?.pendingDeath||/노예|수감/.test(P.job||"")||P.flags?.impelDown;}
function build(P,i){
 const f=state(P),L=list(P),x=L?.[i];if(!x)return null;
 const key="cl_"+f.id+"_"+i;
 const pick=(c,kind)=>({title:c[0],desc:c[1],run:()=>{const s=state(P);if(!s||(s.ms&&s.ms[i]))return;(s.ms||(s.ms={}))[i]=kind;c[2](P);log((kind==="canon"?"[원작대로] ":"[다른 길] ")+c[3]);}});
 return {key,title:x.title,body:x.body+"\n\n— 원작 이정표: 원작의 그 인물은 앞쪽 길을 걸었습니다. 당신은 어느 길을 걷겠습니까?",
  choices:[pick(x.canon,"canon"),pick(x.alt,"if")],essential:true,major:true,kid:x.age<13,minAge:x.age,cooldown:99,tags:["원작 이정표"]};
}
// 지금 나이에 나올 이정표(나이부터 2년 안, 아직 고르지 않은 것 중 가장 앞)
function due(P){
 if(blocked(P))return null;
 const L=list(P);if(!L)return null;const ms=state(P).ms||{};
 for(let i=0;i<L.length;i++){if(ms[i])continue;const a=L[i].age;if(P.age>=a&&P.age<=a+2)return build(P,i);if(P.age<a)return null;}
 return null;
}
function restore(key){
 const P=cur(),f=state(P);if(!f)return null;
 const mt=/^cl_([a-z]+)_(\d+)$/.exec(String(key||""));if(!mt||mt[1]!==f.id)return null;
 const i=+mt[2];if(f.ms?.[i])return null;return build(P,i);
}
function summary(P){
 const L=list(P);if(!L)return "";const ms=state(P).ms||{};
 const done=Object.keys(ms).length,canon=Object.values(ms).filter(v=>v==="canon").length;
 return "원작 이정표 "+done+"/"+L.length+(done?" (원작대로 "+canon+" · 다른 길 "+(done-canon)+")":"");
}
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{const s=due(cur());if(s&&typeof scenes!=="undefined")scenes.push(s);}catch(e){}return r;};
}
const api={MS,due,build,restore,summary};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.CanonMilestones=api;
})(globalThis);
