/* 열매 막타 효과 — 전략 전투에서 열매 기술로 마지막 일격을 넣어 이긴 이름난 상대에게 열매의 힘이 계속 남는다.
 * 대상: 하비하비(장난감), 나이나이(어려짐), 수술수술(심장), 소울소울(수명), 호르몬호르몬(성별).
 * 핵심 인물(밀짚모자 일당·사황·삼대장·오로성 등), 동료·연애 상대, 이름 없는 적, 스토리 모드는 제외한다.
 * 순수 규칙(model)은 Node에서 테스트하고, 장면 연결은 브라우저에서만 설치한다.
 * 저장: P.flags.fruitFinisher = {marks:{id:{fruit,kind,age,name}}, soulYears, pending, toyAge}. 없어도 동작한다. */
(function(){
"use strict";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const num=x=>Number.isFinite(Number(x))?Number(x):0;
const hash=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0)/4294967296;};
const batchim=w=>{const c=String(w||"").trim().slice(-1).charCodeAt(0);return c>=0xac00&&c<=0xd7a3?(c-0xac00)%28!==0:false;};
const josa=(w,a,b)=>batchim(w)?a:b;
const ga=w=>josa(w,"이","가"),eun=w=>josa(w,"은","는"),eul=w=>josa(w,"을","를"),wa=w=>josa(w,"과","와");

const FRUITS=Object.freeze({
 "하비하비 열매":"toy",
 "나이나이 열매":"young",
 "수술수술 열매":"heart",
 "소울소울 열매":"soul",
 "호르몬호르몬 열매":"hormone"
});
/* 핵심 인물: 이야기의 축이거나 다른 시스템이 따로 다루는 인물. CanonSD.encounterId 기준(변신·칭호는 하나로 묶인다). */
const CORE=new Set(("luffy zoro nami usopp sanji chopper chopper_monster robin franky brook jinbe "+
 "shanks kaido bigmom whitebeard teach buggy buggy_child mihawk crocodile law hancock ace ace_child sabo sabo_child "+
 "akainu kizaru aokiji fujitora ryokugyu sengoku garp garp_young kuma imu dragon roger roger_young rayleigh rayleigh_young "+
 "doflamingo arlong lucci enel katakuri kid yamato marco vegapunk garling shamrock rocks harald shiki "+
 "loki uta uta_child vivi shirahoshi koby momonosuke kinemon miru ren varga gasparde shuraiya anaguma").split(" "));
const CORE_RE=/^(?:future_|saturn|mars|warcury|nusjuro|jupeter|imu)/;
const isCore=id=>!id||CORE.has(id)||CORE_RE.test(id);
const SOUL_STEP=5,SOUL_CAP=20;

function state(P){
 const f=P.flags||(P.flags={});
 const s=f.fruitFinisher&&typeof f.fruitFinisher==="object"?f.fruitFinisher:(f.fruitFinisher={});
 if(!s.marks||typeof s.marks!=="object")s.marks={};
 s.soulYears=num(s.soulYears);
 return s;
}
const read=P=>P?.flags?.fruitFinisher||null;
const markOf=(P,id)=>id?read(P)?.marks?.[id]||null:null;
const isToy=(P,id)=>markOf(P,id)?.kind==="toy";
const hasHeart=(P,id)=>{const m=markOf(P,id);return m?.kind==="heart"&&!m.lost;};

/* 막타 효과를 걸 수 있는 상대인지. ids: {id,name} — 게임에서는 CanonSD로 구한다. 아니면 null. */
function eligible(P,fruit,who){
 const kind=FRUITS[fruit];
 if(!P||!kind||P.story||P.flags?.storyMode)return null;
 if(!who||!who.id||isCore(who.id))return null;
 if(markOf(P,who.id))return null;
 // 이미 인연이 있는 인물(동료·연인·배우자·영입한 동료)은 건드리지 않는다.
 if((P.npcs||[]).some(n=>n&&(n.canonId===who.id||n.namedRecruit===who.id)))return null;
 return {id:who.id,name:who.name||who.id,fruit,kind,age:P.age};
}

/* 능력을 썼을 때의 결과. 모든 선택에는 대가가 있다. 반환: 결과 문장과 기록. */
function apply(P,pend){
 const s=state(P),k=pend.kind,n=pend.name;
 s.marks[pend.id]={fruit:pend.fruit,kind:k,age:P.age,name:n};
 if(k==="toy"){P.happiness=clamp(num(P.happiness)-3,0,100);
  return {log:n+eul(n)+" 장난감으로 만듦",body:"쓰러진 "+n+"의 몸이 빛에 감싸이더니 손바닥만 한 태엽 인형으로 바뀌었습니다. 그 순간 주변 사람들의 얼굴에서 "+n+"의 기억이 지워집니다. 이 세상에서 "+n+eul(n)+" 기억하는 사람은 이제 당신뿐입니다.\n\n앞으로 "+n+wa(n)+" 맞설 일은 없지만, 마음 한구석이 무겁습니다. (행복 -3)"};}
 if(k==="young"){P.health=clamp(num(P.health)-3,0,100);
  return {log:n+eul(n)+" 어린 모습으로 되돌림",body:"나이나이 열매의 힘이 "+n+"의 몸에 스며들자 키가 줄고 목소리가 높아집니다. 연기가 걷히자 그 자리에는 앳된 얼굴의 "+n+ga(n)+" 서 있습니다.\n\n다시 만나도 예전만큼 강하지 않겠지만, 능력을 무리하게 끌어낸 탓에 몸이 지쳤습니다. (건강 -3 · 이후 이 상대와의 승률 +12%)"};}
 if(k==="heart"){P.reputation=num(P.reputation)-2;
  return {log:n+"의 심장을 빼앗음",body:"작은 방 안에서 당신의 손이 "+n+"의 가슴을 지나갑니다. 상처 하나 없이 꺼낸 심장이 네모난 막에 싸여 손바닥 위에서 뛰고 있습니다. "+n+"의 얼굴이 하얗게 질립니다.\n\n심장을 쥐고 있는 한 "+n+eun(n)+" 당신 앞에서 함부로 움직이지 못합니다. 다만 잔혹하다는 소문이 퍼졌습니다. (명성 -2 · 이후 이 상대를 만나면 싸우지 않고 물러나게 할 수 있음)",standing:3};}
 if(k==="soul"){const got=Math.min(SOUL_STEP,SOUL_CAP-s.soulYears);s.soulYears+=got;P.happiness=clamp(num(P.happiness)-3,0,100);
  return {log:n+"의 수명 "+got+"년을 빼앗음",body:"당신의 손이 "+n+"의 가슴에 닿자 희미한 빛이 빠져나와 당신에게 스며듭니다. "+n+"의 머리카락이 순식간에 하얗게 셉니다.\n\n빼앗은 수명은 노년에 당신을 지켜 주겠지만, 남의 목숨을 손에 쥔 감촉이 쉽게 잊히지 않습니다. (행복 -3 · 빼앗은 수명 "+got+"년, 모두 "+s.soulYears+"년 · 이후 이 상대와의 승률 +8%)"};}
 if(k==="hormone"){P.happiness=clamp(num(P.happiness)+2,0,100);P.reputation=num(P.reputation)-1;
  return {log:n+"의 성별을 바꿈",body:"손끝의 주사가 "+n+"의 목덜미에 꽂힙니다. 분홍빛 연기가 피어오르고, 뼈마디가 뒤틀리는 소리와 함께 비명이 울려 퍼집니다.\n\n연기가 걷히자 "+n+"의 모습이 완전히 달라져 있습니다. 어깨선도, 목소리도, 얼굴도 전혀 다른 사람이 되어 자기 손을 내려다보며 멍하니 서 있습니다. 지켜보던 사람들 사이에서 웃음과 비명이 함께 터집니다.\n\n당신은 꽤 통쾌했지만, 사람들 사이에서 짓궂다는 말이 돌기 시작했습니다. (행복 +2 · 명성 -1)"};}
 return {log:"",body:""};
}

/* 다시 만났을 때 승률 보정. 장난감은 애초에 나타나지 않는다. */
function chanceBonus(P,id){
 const m=markOf(P,id);if(!m||P?.story)return 0;
 return {young:.12,soul:.08,heart:m.lost?0:.10,toy:.3,hormone:0}[m.kind]||0;
}
/* 다시 만났을 때 장면 앞에 붙는 한 줄. */
function encounterNote(P,id){
 const m=markOf(P,id);if(!m)return "";
 const n=m.name;
 if(m.kind==="young")return "["+n+"] 당신의 열매 능력으로 어려진 모습 그대로입니다. 작아진 몸으로 당신을 노려봅니다.";
 if(m.kind==="soul")return "["+n+"] 당신에게 수명을 빼앗겨 하얗게 센 머리로 나타났습니다. 숨이 예전보다 가쁩니다.";
 if(m.kind==="hormone")return "["+n+"] 당신 때문에 성별이 바뀐 모습입니다. 당신을 알아보자마자 얼굴이 붉어집니다.";
 if(m.kind==="heart")return m.lost?"["+n+"] 당신에게서 되찾은 심장을 가슴에 품고 나타났습니다.":"["+n+"] 당신이 아직 심장을 쥐고 있어 함부로 덤벼들지 못합니다.";
 return "";
}
/* 노년 사망 위험 배율: 빼앗은 수명 1년마다 4%씩 낮춘다(최대 45%). */
const deathFactor=P=>num(P?.age)>=60?Math.max(.55,1-.04*num(read(P)?.soulYears)):1;
/* 올해 장난감 장면을 보여 줄 인물. 연 1회, 5년 간격, 장난감이 된 지 3년이 지나야 한다. */
function toyDue(P){
 const s=read(P);if(!s||P.story)return null;
 if(num(P.age)-num(s.toyAge??-99)<5)return null;
 const ids=Object.keys(s.marks||{}).filter(id=>s.marks[id].kind==="toy"&&num(P.age)-num(s.marks[id].age)>=3).sort();
 return ids.find(id=>hash(id+":toy:"+P.age)<.3)||null;
}
function release(P,id){const s=state(P);delete s.marks[id];}

const model={FRUITS,CORE,isCore,eligible,apply,chanceBonus,encounterNote,deathFactor,toyDue,release,markOf,isToy,hasHeart,state,hash,SOUL_STEP,SOUL_CAP};
if(typeof module!=="undefined"&&module.exports){module.exports=model;return;}

/* ── 브라우저 연결 ─────────────────────────────────── */
const cur=()=>typeof p==="undefined"?null:p;
const CSD=()=>globalThis.CanonSD;
const whoOf=name=>{const C=CSD();if(!C||!name)return null;const id=C.encounterId(name);if(!id)return null;return {id,name:C.combatName(name)||String(name)};};
const queue=s=>{if(!s||typeof scenes==="undefined")return;if(scenes.slice(sceneIndex+1).some(x=>x?.key===s.key))return;scenes.splice(Math.min(sceneIndex+1,scenes.length),0,s);};
const say=t=>{if(typeof log==="function"&&t)log(t);};
const result=(key,title,body)=>({key,title,body,choices:null,essential:true,effect:()=>{},summary:null});
const TITLES={toy:"장난감이 될 운명",young:"되감기는 시간",heart:"손끝의 심장",soul:"거둘 수 있는 수명",hormone:"호르몬 주사"};
const PROMPT={
 toy:n=>"마지막 일격을 넣은 순간 하비하비 열매의 힘이 "+n+"에게 스며듭니다. 쓰러진 몸이 장난감으로 변하려 합니다. 이대로 두면 세상 사람들은 "+n+"의 이름을 영영 잊게 됩니다.",
 young:n=>"마지막 일격과 함께 나이나이 열매의 힘이 "+n+"에게 닿았습니다. 조금만 더 힘을 흘려 넣으면 "+n+"의 몸을 어린 시절로 되돌릴 수 있습니다.",
 heart:n=>"마지막 일격을 넣은 자리에 아직 당신의 방이 펼쳐져 있습니다. 쓰러진 "+n+"의 가슴에 손을 넣으면 상처 없이 심장을 꺼낼 수 있습니다.",
 soul:n=>"마지막 일격과 함께 당신의 손이 "+n+"의 가슴에 닿았습니다. 소울소울 열매의 힘으로 남은 수명을 거두어 들일 수 있습니다.",
 hormone:n=>"마지막 일격으로 꽂은 주사기에 아직 호르몬이 남아 있습니다. 이것을 "+n+"에게 흘려 넣으면 성별을 바꿔 버릴 수 있습니다."
};
const USE={toy:"장난감으로 만든다",young:"어린 모습으로 되돌린다",heart:"심장을 꺼낸다",soul:"수명을 거둔다",hormone:"호르몬을 흘려 넣는다"};
const USE_DESC={toy:"다시는 앞을 막지 못하지만 마음이 무겁다",young:"이후 상대가 약해지지만 몸이 지친다",heart:"상대를 손에 쥐지만 잔혹하다는 소문이 난다",soul:"노년의 수명을 늘리지만 마음이 무겁다",hormone:"통쾌하지만 짓궂다는 말을 듣는다"};
const HOLD="능력을 거두고 물러난다";

function finisherScene(P,pend){
 const turn=P.age,key="ff_"+pend.id+"_"+turn,n=pend.name;
 const valid=()=>cur()===P&&P.age===turn&&read(P)?.pending?.id===pend.id&&P.health>0;
 const done=()=>{const s=state(P);delete s.pending;};
 return {key,essential:true,title:TITLES[pend.kind]+" — "+n,body:PROMPT[pend.kind](n),callbackValid:valid,sdFoeName:n,
  choices:[
   {title:USE[pend.kind],desc:USE_DESC[pend.kind],run:()=>{if(!valid())return;done();const r=apply(P,pend);if(pend.kind==="toy")globalThis.CelestialEvents?.forget?.(P,n);if(r.standing&&typeof gainStanding==="function")gainStanding(r.standing);say(r.log);queue(result("ff_result_"+pend.id+"_"+turn,TITLES[pend.kind]+" — "+n,r.body));}},
   {title:HOLD,desc:"아무것도 잃지 않지만 언젠가 다시 맞설 수 있다",run:()=>{if(!valid())return;done();P.happiness=clamp(num(P.happiness)+1,0,100);say(n+"에게 열매 능력을 쓰지 않고 물러남");}}
  ]};
}
function toyScene(P,id){
 const turn=P.age,m=markOf(P,id);if(!m)return null;const n=m.name;
 const valid=()=>cur()===P&&P.age===turn&&isToy(P,id);
 return {key:"ff_toy_"+id+"_"+turn,essential:true,title:"선반 위의 "+n,callbackValid:valid,
  body:"선반 위의 작은 태엽 인형이 오늘도 당신을 바라봅니다. 세상은 "+n+eul(n)+" 까맣게 잊었지만, 당신만은 그 인형이 누구였는지 기억합니다. 인형의 팔이 무언가를 호소하듯 덜컥 움직입니다.",
  choices:[
   {title:"곁에 두고 지켜본다",desc:"앞을 막는 자는 없지만 마음이 무겁다",run:()=>{if(!valid())return;state(P).toyAge=turn;P.happiness=clamp(num(P.happiness)-2,0,100);say("장난감이 된 "+n+eul(n)+" 곁에 둠");}},
   {title:"능력을 풀어 원래대로 되돌린다",desc:"마음은 가벼워지지만 다시 적이 될 수 있다",run:()=>{if(!valid())return;state(P).toyAge=turn;release(P,id);P.happiness=clamp(num(P.happiness)+3,0,100);P.reputation=num(P.reputation)+2;say(n+eul(n)+" 장난감에서 원래 모습으로 되돌림");
    queue(result("ff_result_toy_"+id+"_"+turn,"돌아온 "+n,"인형이 빛에 싸이더니 "+n+ga(n)+" 원래 모습으로 바닥에 주저앉습니다. 그와 동시에 세상 사람들의 기억 속에 "+n+"의 이름이 돌아옵니다. "+n+eun(n)+" 한참 동안 당신을 노려보다가 말없이 떠나갑니다.\n\n"+gainText("(행복 +3 · 명성 +2)")));}}
  ]};
}

/* 전투가 끝난 직후(battle 안, 결과 장면을 넣기 직전) 부른다. 막타 장면은 결과 장면 바로 뒤에 온다. */
function afterBattle(foe,res){
 const P=cur();
 if(!P||!res||!res.won||!res.fruitFinish||!(P.health>0))return null;
 const pend=eligible(P,res.fruitFinish,whoOf(res.foe||foe));
 if(!pend)return null;
 state(P).pending=pend;
 const s=finisherScene(P,pend);queue(s);return s;
}
function battleBonus(foe){const P=cur();const w=whoOf(foe);return P&&w?chanceBonus(P,w.id):0;}

const HEART_TITLE="쥐고 있는 심장으로 물러나게 한다";
function foeOf(s){return whoOf(s?.randomFoe||s?.sdFoeName);}
function addHeart(s,w){
 const P=cur();
 if(!Array.isArray(s.choices)||s.choices.some(c=>c.title===HEART_TITLE))return;
 const turn=P.age;
 s.choices=[...s.choices,{title:HEART_TITLE,desc:"싸우지 않고 끝내지만 심장을 빼앗길 수도 있다",run:()=>{
  if(cur()!==P||P.age!==turn||!hasHeart(P,w.id))return;
  const m=markOf(P,w.id),n=m.name;
  if(hash(w.id+":heart:"+turn)<.25){m.lost=true;say(n+"에게 심장을 도로 빼앗김");queue(result("ff_result_heart_"+w.id+"_"+turn,"빼앗긴 심장","심장을 꺼내 들자 "+n+ga(n)+" 눈빛을 바꾸고 순식간에 거리를 좁힙니다. 정신을 차렸을 때 손바닥 위의 심장은 사라지고 없었습니다. "+n+eun(n)+" 자기 가슴을 움켜쥐고 웃으며 물러갑니다.\n\n이제 "+n+"의 심장은 당신 손에 없습니다."));}
  else{P.reputation=num(P.reputation)+1;say(n+"의 심장을 쥐고 물러나게 함");queue(result("ff_result_heart_"+w.id+"_"+turn,"손끝의 심장","당신이 네모난 막에 싸인 심장을 들어 올리자 "+n+"의 얼굴이 굳어집니다. 손에 조금 힘을 주는 시늉만으로도 "+n+eun(n)+" 이를 갈며 물러납니다.\n\n"+gainText("(명성 +1)")));}
 }}];
}
function decorate(s){
 const P=cur();
 if(!s||!P||P.story||s._ffDec||!Array.isArray(s.choices)||/^(?:ff_|battle_)/.test(String(s.key||"")))return s;
 const w=foeOf(s);const m=w&&markOf(P,w.id);
 if(!m)return s;
 if(m.kind==="toy")return s.essential?s:null;
 s._ffDec=true;
 const note=encounterNote(P,w.id);
 if(note&&!String(s.body||"").includes(note))s.body=note+"\n\n"+(s.body||"");
 if(m.kind==="heart"&&!m.lost)addHeart(s,w);
 return s;
}

const oldFit=fitScene;
fitScene=function(s){const x=oldFit.apply(this,arguments);return x?decorate(x):x;};
const oldResume=resumeSceneFromDescriptor;
resumeSceneFromDescriptor=function(x,d){
 if(x&&d&&Array.isArray(d.choices)&&d.choices.includes(HEART_TITLE)){const w=whoOf(x.randomFoe||x.sdFoeName||d.randomFoe);if(w&&hasHeart(cur(),w.id))addHeart(x,w);}
 return oldResume.apply(this,arguments);
};
const oldExtra=buildExtraScenes;
buildExtraScenes=function(){const r=oldExtra.apply(this,arguments);const P=cur();const id=P&&toyDue(P);const s=id&&toyScene(P,id);if(s)scenes.push(s);return r;};
const oldDeath=deathRiskBase;
deathRiskBase=function(){const b=oldDeath.apply(this,arguments);try{return b*deathFactor(cur());}catch{return b;}};

function restore(d){
 const P=cur(),key=String(d?.key||d||"");let m;
 if(!P)return null;
 if(key.startsWith("ff_result_"))return result(key,d.title,d.body);
 if((m=key.match(/^ff_toy_(.+)_(\d+)$/))){if(P.age!==Number(m[2]))return null;return toyScene(P,m[1]);}
 if((m=key.match(/^ff_(.+)_(\d+)$/))){const pend=read(P)?.pending;if(!pend||pend.id!==m[1]||P.age!==Number(m[2]))return null;return finisherScene(P,pend);}
 return null;
}
window.FruitFinisher={model,afterBattle,battleBonus,decorate,restore,finisherScene,toyScene,HEART_TITLE};
})();
