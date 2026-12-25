/* 꿈 '모든 명검 모으기': 다음에 쫓을 검을 직접 고르고, 조건이 차면 운 없이 그 검의 주인을 만난다.
 * p.flags.bladeQuest={target,nextAge} · 손에 넣었는지는 언제나 p.abilities로 본다. */
(()=>{
"use strict";
const HUNTS={
 kikoku:{blades:["키코쿠"],base:.15,where:"무기상에게서 사거나 겨뤄서 얻는다"},
 shigure:{blades:["시구레"],base:.05,where:"수집가에게서 사거나 겨뤄서 얻는다"},
 yubashiri:{blades:["유바시리"],base:-.05,where:"이름난 무기상에게 값이나 솜씨를 보인다"},
 ryuma:{blades:["명도•슈스이"],combat:55,where:"유령선의 검호 류마를 쓰러뜨린다"},
 zoro:{blades:["화도 일문자","엔마"],combat:70,age:22,where:"롤로노아 조로와 검을 걸고 겨룬다"},
 grave:{blades:["무라쿠모기리"],where:"신세계에 있는 흰수염의 무덤을 찾는다"}
};
const LABEL={ryuma:"슈스이",zoro:"화도 일문자와 엔마"};
const label=id=>LABEL[id]||HUNTS[id].blades[0];
const eul=w=>{const c=w.charCodeAt(w.length-1)-0xac00;return w+(c>=0&&c<11172&&c%28?"을":"를");};
const cur=()=>typeof p==="undefined"?null:p;
const on=(P=cur())=>P?.dream?.id==="blades"&&P.dream.status==="진행";
const owned=(id,P=cur())=>HUNTS[id].blades.every(x=>P.abilities.includes(x));
const free=P=>on(P)&&!P.story&&P.age>=18&&P.health>0&&!P.flags.pendingDeath&&!P.flags.impelDown&&P.status!=="천룡인"&&P.status!=="천룡인 소유 노예"&&!/노예|수감/.test(P.job||"")&&!P.worldMap?.voyage;
const quest=(P=cur())=>P.flags.bladeQuest||={};
const target=(P=cur())=>{const t=P?.flags?.bladeQuest?.target;return on(P)&&HUNTS[t]&&!owned(t,P)?t:null;};
const wait=n=>{quest().nextAge=cur().age+n;};
const price=id=>SHOP_SWORDS.find(x=>x.name===HUNTS[id].blades[0]);
const count=(P=cur())=>MEIKEN.filter(x=>P.abilities.includes(x)).length;
function gain(names,text){
 for(const n of names)addAbility(n);log(text+" (명검 "+count()+"/"+MEIKEN.length+"자루)");wait(1);
}
/* 조로와 맞설 수 없는 사정: 나 자신이거나 연인·부부거나 이미 떠났거나 아직 어리다 */
function zoroState(P=cur()){
 const Z=window.ZoroRoute;
 if(window.CanonLife?.isSelf?.(P,"zoro"))return "self";
 if(Z?.protectedBond?.())return "bond";
 if(Z?.canChallenge?.())return "duel";
 return Z&&Z.age()<18?"young":"gone";
}
/* 못 가는 이유. 비어 있으면 지금 찾아갈 수 있다. */
function missing(id,P=cur()){
 const h=HUNTS[id],out=[];
 if(P.age<Math.max(18,h.age||0))out.push("나이 "+P.age+"/"+Math.max(18,h.age||0));
 const z=id==="zoro"?zoroState(P):null;
 if(z==="young")out.push("조로가 어른이 된 뒤");
 if(h.combat&&(!z||z==="duel"||z==="young")&&P.combat<h.combat)out.push("전투력 "+Math.floor(P.combat)+"/"+h.combat);
 if(id==="grave"){
  if(!canonNewsApplied("marineford"))out.push("정상전쟁 소식 이후");
  if((P.place?.sea||P.sea)!=="신세계")out.push("신세계로 가기");
 }
 return out;
}
const locked=(id,P=cur())=>id==="grave"&&!canonNewsApplied("marineford")?"정상전쟁이 끝난 뒤에 열립니다":id==="zoro"&&zoroState(P)==="young"?"조로가 아직 어립니다":null;
const make=(key,title,body,choices,extra={})=>{const P=cur(),turn=P.age,place=P.place?.name;return {key:"blade_"+key,essential:true,major:true,minAge:18,title,body,choices,callbackValid:()=>cur()===P&&P.age===turn&&P.place?.name===place&&free(P),...extra};};
const change=()=>({title:"다른 검을 쫓는다",desc:"목표를 다시 고른다",run:()=>{delete quest().target;wait(0);const s=choose();if(s)scenes.splice(sceneIndex+1,0,s);}});
const later=(text,n=2)=>({title:"다음 기회를 기다린다",desc:"준비할 시간을 번다",run:()=>{wait(n);log(text);}});

/* 지금 고를 수 있는 사냥. 때가 되기를 기다리는 검만 남으면 해마다 묻지 않는다. */
const open=(P=cur())=>Object.keys(HUNTS).filter(id=>!owned(id,P)&&!locked(id,P));

/* ── 목표 고르기 ── */
function choose(){
 const P=cur();if(!free(P))return null;const left=Object.keys(HUNTS).filter(id=>!owned(id,P));if(!left.length)return null;
 return make("choose","다음에 쫓을 명검",
  "벽에 걸어 둔 검걸이 일곱 개 가운데 "+(count(P)?"채워진 것은 아직 "+count(P)+"개입니다. ":"채워진 것은 아직 하나도 없습니다. ")+"당신은 그동안 모은 소문과 낡은 지도를 바닥에 펼쳐 놓습니다. 검마다 있는 곳도, 손에 넣는 방법도 다릅니다. 한꺼번에 쫓을 수는 없습니다. 이번에는 어느 검의 뒤를 밟을까요?",
  [...left.map(id=>({title:eul(label(id))+" 쫓는다",desc:HUNTS[id].where,_blade:id,_lock:()=>locked(id),run:()=>{if(locked(id))return;quest().target=id;wait(1);log("다음에 쫓을 명검을 정함: "+label(id));}})),
   {title:"올해는 쉬어 간다",desc:"마음은 편하지만 검걸이가 빈다",run:()=>{wait(2);log("명검을 쫓는 일을 잠시 쉼");}}]);
}

/* ── 무기상·수집가 ── */
const SHOP_TEXT={
 kikoku:["요사스러운 긴 칼","뒷골목 무기상이 어른 키만 한 칼을 꺼내 놓습니다. 십자 무늬 칼집에 든 키코쿠입니다. 주인을 가린다는 소문 탓에 아무도 사 가지 않았다고 합니다. 무기상은 값을 치르거나, 가게를 지키는 검객을 이겨 보라고 말했습니다."],
 shigure:["푸른 칼날의 주인","이름난 수집가의 저택에 시구레가 걸려 있습니다. 칼날은 비 갠 하늘처럼 푸르스름하게 빛납니다. 수집가는 당신의 손바닥 굳은살을 한참 들여다보더니, 큰돈을 내거나 자기 호위와 겨뤄 이기면 검을 내주겠다고 했습니다."],
 yubashiri:["눈처럼 가벼운 검","항구에서 가장 큰 무기점의 주인이 안쪽 방에서 유바시리를 들고 나옵니다. 쥐어 보니 무게가 거의 느껴지지 않습니다. 그는 집안의 보물이라며 비싼 값을 부르다가, 솜씨가 진짜라면 그냥 넘길 수도 있다고 말했습니다."]
};
function shop(id){
 const w=price(id),name=w.name,[title,body]=SHOP_TEXT[id],foe="명검을 지키는 호위 검객",base=HUNTS[id].base;
 const take=text=>{if(owned(id))return;gain([name],text);w.buy();achieve(eul(name)+" 손에 넣음");};
 return make("shop_"+id,title,body,[
  {title:"값을 치르고 산다",desc:money(w.price)+"가 든다",req:{money:w.price},run:()=>{if(cur().money<w.price||owned(id))return;cur().money-=w.price;take(name+" 값을 치르고 사들임");}},
  {title:"검객과 겨뤄 얻는다",desc:"지면 다치고 다시 찾아와야 한다"+oddsText(base),run:()=>{wait(2);if(battle({foe,base,nonFatal:true,loseHp:[8,18]}))take("호위 검객을 꺾고 "+eul(name)+" 얻음");}},
  change(),later(name+" 앞에서 발길을 돌림")]);
}

/* ── 류마 ── */
function ryuma(){
 return make("ryuma","좀비 류마와의 전투","안개 낀 유령선의 갑판 위에, 와노쿠니의 전설적인 검호 류마의 시체가 남의 그림자를 얻어 서 있습니다. 허리에는 검은 칼날의 명도 슈스이가 걸려 있습니다. 텅 빈 눈이 당신의 검을 향했습니다. 이 검을 얻으려면 그를 쓰러뜨려야 합니다.",[
  {title:"전설의 검호에게 도전한다",desc:"이기면 슈스이, 지면 목숨이 위험하다"+oddsText(-.2),run:()=>{wait(2);if(battle({foe:"좀비 류마",base:-.2,loseHp:[18,35]})&&!owned("ryuma")){gain(["명도•슈스이"],"좀비 류마를 쓰러뜨리고 명도 슈스이를 손에 넣음");sk("검술",15);achieve("명도 슈스이를 손에 넣음");}}},
  change(),later("좀비 류마와의 승부를 미룸")],{tags:["Ryuma"]});
}

/* ── 조로 ── */
const ZORO_TEXT={
 bond:["맡겨진 두 자루","당신이 검을 모은다는 것을 조로는 오래전부터 알고 있었습니다. 어느 저녁 그가 화도 일문자와 엔마를 풀어 당신 앞에 놓습니다. \"빌려주는 거다. 네 벽에 걸어 둬도 내 검인 건 변하지 않아.\" 무뚝뚝한 말끝에 귀가 조금 붉었습니다.","검을 맡아 둔다","믿음은 깊어지나 책임이 무겁다","조로에게서 화도 일문자와 엔마를 맡음"],
 gone:["주인을 잃은 두 자루","롤로노아 조로가 세상을 떠난 뒤, 화도 일문자와 엔마는 시모츠키 마을의 낡은 도장에 돌아와 있었습니다. 도장을 지키는 노인은 당신이 검을 모으는 까닭을 끝까지 들었습니다. 그리고 벽에서 검 두 자루를 조심스럽게 내렸습니다.","검을 이어받는다","검은 얻지만 마음이 무거워진다","주인을 잃은 화도 일문자와 엔마를 이어받음"],
 self:["내 허리의 두 자루","남의 검을 쫓던 어느 밤, 당신은 문득 자기 허리를 내려다봅니다. 약속이 담긴 화도 일문자와, 쥐는 이의 기운을 삼키는 엔마가 그 자리에 있습니다. 모아야 할 명검 가운데 두 자루는 처음부터 당신이 갈고닦아야 할 검이었습니다.","두 자루를 제대로 길들인다","검은 손에 붙지만 몸이 축난다","화도 일문자와 엔마를 온전히 다루게 됨"]
};
function zoro(){
 const st=zoroState(),names=HUNTS.zoro.blades;
 if(st!=="duel"){
  const [title,body,t,d,note]=ZORO_TEXT[st]||[];if(!title)return null;
  return make("zoro_"+st,title,body,[{title:t,desc:d,run:()=>{if(zoroState()!==st)return;gain(names,note);if(st==="self")cur().health=clamp(cur().health-4);else if(st==="gone")cur().happiness=clamp(cur().happiness-3);}},change(),later("화도 일문자와 엔마를 그대로 둠")],{tags:["Zoro"]});
 }
 const base=make("zoro","롤로노아 조로와의 결투","세 자루의 검을 찬 초록 머리의 검사, 롤로노아 조로가 당신을 기다리고 있습니다. 하얀 칼집의 화도 일문자와 검은 칼집의 엔마가 그의 허리에서 달그락거립니다. \"내 검이 탐난다고? 좋아. 이기면 가져가 봐라.\" 그가 두건을 묶었습니다.",[
  {title:"검을 걸고 결투한다",desc:"이기면 두 자루, 져도 목숨은 건진다"+oddsText(-.3),run:()=>{if(zoroState()!=="duel")return;wait(2);if(battle({foe:"삼도류 검사 롤로노아 조로",base:-.3,loseHp:[18,38],nonFatal:true})&&!owned("zoro")){gain(names,"롤로노아 조로를 꺾고 화도 일문자와 엔마를 손에 넣음");sk("검술",20);achieve("조로에게서 화도 일문자와 엔마를 얻음");}}},
  change(),later("롤로노아 조로와의 결투를 미룸")],{tags:["Zoro"]}),ok=base.callbackValid;
 base.callbackValid=()=>ok()&&zoroState()==="duel";return base;
}

/* ── 아직 모자랄 때: 수련과 뱃길 ── */
function train(id){
 return make("train","검의 주인을 넘으려면","당신은 "+label(id)+"의 주인에 대한 소문을 다시 읽습니다. 지금 찾아가면 검을 뽑기도 전에 끝날 것입니다. 상대가 어떻게 움직이는지 떠올리며 빈 마당에 서니, 부족한 것이 무엇인지 손끝이 먼저 압니다. 서두르지 말고 몸부터 만들어야 합니다.",[
  {title:"실전처럼 거칠게 수련한다",desc:"빠르게 강해지지만 몸이 상한다",run:()=>{const P=cur();P.combat=clamp(P.combat+6);sk("검술",3);P.health=Math.max(1,P.health-7);wait(1);log(label(id)+"의 주인을 넘기 위해 거칠게 수련함");}},
  {title:"기본기를 다시 다진다",desc:"검술이 늘지만 걸음이 더디다",run:()=>{const P=cur();P.combat=clamp(P.combat+3);sk("검술",5);wait(1);log(label(id)+"의 주인을 넘기 위해 기본기를 다짐");}},
  change()]);
}
function passage(){
 const dest=travelPlaces().find(x=>x.name==="드레스로자 왕도")||travelPlaces().find(x=>x.sea==="신세계");if(!dest)return null;
 return make("passage","무덤으로 가는 뱃길","흰수염의 무덤은 신세계의 어느 조용한 섬에 있다고 합니다. 때마침 항구에 신세계로 떠나는 배가 닻을 올리고 있습니다. 선장은 자리가 하나 남았다며, 돈이 모자라면 갑판 일을 도와도 좋다고 말했습니다. 배는 오래 기다려 주지 않습니다.",[
  {title:"신세계로 떠난다",desc:"무덤에 가까워지지만 여비가 든다",run:()=>{const P=cur();if(P.money>=500000)P.money-=500000;else{P.health=Math.max(1,P.health-4);log("갑판 일을 도와 여비를 대신함");}wait(0);arrive(dest);}},
  change(),later("신세계로 가는 배를 보냄")]);
}
const settled=P=>!!window.WorldMap?.isSettled?.(P);
function build(id){
 const P=cur(),need=missing(id,P);
 if(need.some(x=>/^나이|어른이|정상전쟁/.test(x)))return null;
 if(need.some(x=>/^전투력/.test(x)))return train(id);
 if(need.length)return settled(P)?null:passage();
 return SHOP_TEXT[id]?shop(id):id==="ryuma"?ryuma():id==="zoro"?zoro():null; // 무덤 사건은 murakumogiriScene이 낸다
}
function scene(){
 const P=cur();if(!free(P)||P.age<(P.flags.bladeQuest?.nextAge||0))return null;
 const id=target(P);return id?build(id):open(P).length?choose():null;
}
function restore(key){
 const k=key.slice(6);if(!free(cur()))return null;
 if(k==="choose")return choose();if(k==="passage")return passage();if(k==="train")return target()?train(target()):null;
 if(k.startsWith("shop_")&&SHOP_TEXT[k.slice(5)])return shop(k.slice(5));
 if(k==="ryuma")return ryuma();if(k.startsWith("zoro")){const s=zoro();return s?.key===key?s:null;}
 return null;
}

/* ── 회수 사건에서 얻은 명검: 상점에 있는 세 자루 가운데 아직 없는 것 ── */
function grant(){
 const id=["kikoku","shigure","yubashiri"].find(x=>!owned(x));
 if(!id){log("이미 가진 명검에는 미치지 못하는 이름 없는 검이었음");return null;}
 const n=HUNTS[id].blades[0];addAbility(n);log("칼집 안의 검은 "+n+"였음 (명검 "+count()+"/"+MEIKEN.length+"자루)");return n;
}

/* ── 꿈 달성 안내: 일곱 자루를 한 줄씩 ── */
function guide(){
 const P=cur();if(!on(P))return null;const t=target(P),rows=[];
 for(const [id,h] of Object.entries(HUNTS)){
  const w=SHOP_TEXT[id]&&price(id),need=missing(id,P);
  const how=w?"지출 → 무기에서 "+money(w.price)+", 또는 겨뤄서 얻기":h.where+(need.length?" ("+need.join(" · ")+")":" (지금 가능)");
  for(const b of h.blades)rows.push(P.abilities.includes(b)?"✔ "+b+" — 얻음":(id===t?"▶ ":"")+b+" — "+how);
 }
 const need=t&&missing(t,P),gap=(P.flags.bladeQuest?.nextAge||0)-P.age,tail=gap>0?" "+gap+"년 뒤에 이어집니다.":"";
 const next=!free(P)?"자유로운 몸이 되면 다시 명검을 쫓을 수 있습니다."
  :!t&&!open(P).length?"남은 검은 아직 때가 되지 않았습니다. 조건이 풀리면 다시 고를 수 있습니다.":!t?"'다음에 쫓을 명검' 사건에서 목표를 고르세요."+tail:
  "지금 쫓는 검은 "+label(t)+"입니다. "+(need.length?"먼저 채울 것: "+need.join(" · ")+"."+(t==="grave"&&settled(P)&&need.includes("신세계로 가기")?" 정착을 풀어야 떠날 수 있습니다.":""):"곧 검의 주인을 만납니다.")+tail;
 return {missing:rows,next,heading:"명검 "+count(P)+"/"+MEIKEN.length+"자루"};
}
window.BladeQuest={HUNTS,label,on,owned,target,missing,scene,build,choose,restore,grant,guide,count,zoroState};
})();
