/* 원작 사건으로 무너진 세력의 재기 소식.
 * - 세계의 소식(news)이 나온 해에서 wait년이 지나면 그해에 "세계의 소식 — ○○의 재기"가 하나씩 나오고,
 *   그 뒤로 그 세력(groups)이 다시 적으로 나온다. 소식 전에는 나오지 않는다(백수 해적단처럼 사라지거나, 빅맘 해적단처럼 쉬거나).
 * - 키는 comeback_<id>. canon_로 시작하지 않으므로 원작 소식의 간격(canonNewsGap)과 시대 진행에는 영향을 주지 않는다.
 * - 난수를 쓰지 않는다. 옛 저장의 올해(yearTune 4 미만)를 다시 만들 때는 예전 규칙을 따른다.
 * 상태: p.flags.canonComeback={id:소식을 들은 나이}. 자손에게는 태어나기 전 소식이 0으로 이어진다. */
(function(root){
"use strict";
const LIST=[
 {id:"krieg",afterRaftel:true,news:"crocodile",wait:2,groups:["크리크 해적단"],who:"돈 크리크",title:"돌아온 크리크 해적단",
  body:"이스트 블루에서 크게 패하고 함대를 잃었던 돈 크리크가 다시 모습을 드러냈습니다. 흩어졌던 부하들을 모으고 배를 새로 갖춘 크리크 해적단은 이스트 블루에서 약탈을 재개했습니다."},
 {id:"arlong",afterRaftel:true,news:"crocodile",wait:4,groups:["아론 일당"],self:["hachi"],who:"아론",title:"아론, 호송선에서 탈출",
  held:{title:"이스트 블루로 돌아온 아론",body:"성지 마리조아에 노예로 잡혀 있던 아론이 이스트 블루에 다시 나타났습니다. 아론 파크는 이미 무너졌지만, 아론은 남은 어인들을 모아 이스트 블루의 뱃길을 다시 노리고 있습니다."},
  body:"코노미 제도에서 쓰러져 해군에 붙잡혔던 아론이 호송선을 부수고 달아났습니다. 아론 파크는 이미 무너졌지만, 아론은 남은 어인들을 모아 이스트 블루의 뱃길을 다시 노리고 있습니다."},
 {id:"baroque",news:"marineford",wait:1,groups:["바로크 워크스"],self:["crocodile"],title:"크로커다일의 탈옥과 옛 부하들",
  body:"정상전쟁 때 임펠 다운을 빠져나온 크로커다일은 심복 미스터 1과 함께 자취를 감췄습니다. 최근 그랜드 라인 전반부에서 미스터 1이 바로크 워크스의 옛 부하들을 다시 모으고 있다는 목격담이 이어지고 있습니다."},
 {id:"whitebeard",news:"marineford",wait:2,groups:["흰수염 해적단"],title:"다시 모인 흰수염 해적단의 대장들",
  body:"선장을 잃고 흩어졌던 흰수염 해적단의 대장들이 다시 움직이기 시작했습니다. 마르코는 상처를 회복했고, 죠즈도 남은 선원들을 모았습니다. 예전만큼 크지는 않지만 신세계에서 흰수염의 깃발이 다시 보인다고 합니다."},
 {id:"cp9",news:"newera",wait:1,groups:[],navy:true,title:"사라졌던 CP9의 복귀",
  body:"에니에스 로비에서 패한 뒤 쫓기는 몸이 되었던 롭 루치와 카쿠가 세계정부로 돌아왔다는 소문이 돕니다. 상처를 회복한 두 사람은 이제 천룡인을 지키는 최고 기관 CP0의 흰옷을 입고 있다고 합니다."},
 {id:"donquixote",afterRaftel:true,news:"dressrosa",wait:2,groups:["돈키호테 패밀리"],self:["doflamingo"],title:"돈키호테 패밀리 간부들의 탈출",
  body:"드레스로자에서 붙잡혔던 간부 트레볼과 디아만테가 옮겨지던 중 달아났습니다. 도플라밍고는 여전히 임펠 다운에 갇혀 있지만, 두 간부는 숨어 지내던 잔당을 모아 신세계에서 어둠의 거래를 재개했습니다."},
 {id:"beasts",afterRaftel:true,news:"wano",wait:3,groups:["백수 해적단"],title:"백수 해적단의 재기",
  body:"와노쿠니에서 무너진 백수 해적단이 다시 깃발을 올렸습니다. '가뭄' 잭이 상처를 회복하고 흩어진 선원들을 모았으며, 킹과 퀸도 합류했다고 합니다. 카이도의 행방은 알 수 없지만, 남은 간부들은 신세계에서 약탈을 재개했습니다."},
 {id:"bigmom",afterRaftel:true,news:"wano",wait:2,groups:["빅맘 해적단"],pause:true,self:["katakuri","pudding"],title:"빅맘 해적단의 재정비",
  body:"와노쿠니에서 선장 빅맘을 잃은 빅맘 해적단이 혼란을 수습했습니다. 샬롯 카타쿠리와 형제들이 토트랜드의 함대를 다시 이끌고, 크래커도 전선에 복귀했습니다. 신세계에서 빅맘 해적단의 활동이 재개되었습니다."},
];
const BY=Object.fromEntries(LIST.map(x=>[x.id,x]));
const P=()=>typeof p!=="undefined"?p:null;
const tuned=()=>typeof yearTune==="undefined"||yearTune>=4;
const heard=(x,id)=>x?.canonSeen?.[id];
// 내가 그 세력의 사람이면 재기 소식도, 쉬는 기간도 두지 않는다.
const mine=(x,c)=>(c.self||[]).some(id=>root.CanonLife?.isSelf?.(x,id))||c.id==="bigmom"&&!!root.CharlotteFamily?.is?.(x);
// 내가 노예로 잡아 두었거나 장난감으로 만든 사람의 소식은 풀려날 때까지 미룬다.
const bound=(x,c)=>!!c.who&&(!!root.CelestialEvents?.holds?.(x,c.who)||!!root.FruitFinisher?.model?.isToy?.(x,root.CanonSD?.encounterId?.(c.who)));
const back=(x,id)=>x?.flags?.canonComeback?.[id]!==undefined;
const fallen=(x,id)=>!!BY[id]&&heard(x,BY[id].news)!==undefined&&!back(x,id);
/* 적 명단(canonFoeActive)에서 묻는다. true: 다시 활동 · false: 쉬는 중 · null: 원래 규칙대로 */
function active(x,foe){
 const c=LIST.find(q=>q.groups.includes(foe?.g));
 if(!c||!x||x.story||mine(x,c))return null;
 if(back(x,c.id))return true;
 return c.pause&&tuned()&&fallen(x,c.id)?false:null;
}
const free=x=>!!x&&x.health>0&&!x.story&&!x.flags?.storyMode&&!x.flags?.storyFinale?.completed&&!x.flags?.tokiFuture&&!x.flags?.impelDown&&!x.flags?.pendingDeath;
const freed=()=>{try{return !!worldFreed();}catch{return false;}};
const due=(x,c)=>fallen(x,c.id)&&(!c.afterRaftel||heard(x,"luffy_raftel")!==undefined)&&x.age>=6&&x.age-heard(x,c.news)>=c.wait&&!mine(x,c)&&!(c.navy&&freed())&&!bound(x,c);
function make(c){
 const t=c.held&&root.CelestialEvents?.wasHeld?.(P(),c.who)?c.held:c;
 return {key:"comeback_"+c.id,essential:true,title:"세계의 소식 — "+t.title,body:t.body,choices:null,
  callbackValid:()=>free(P())&&!back(P(),c.id)&&!bound(P(),c),
  effect:()=>{const x=P();if(!x||back(x,c.id))return;(x.flags.canonComeback||={})[c.id]=x.age;},
  summary:t.title};
}
function scene(){
 const x=P();
 if(!tuned()||!free(x))return null;
 const c=LIST.filter(q=>due(x,q)).pop(); // 한 해에 하나만, 밀린 소식은 최근 사건(목록 아래쪽)부터
 return c?make(c):null;
}
/* 자손에게 물려줄 기록: 태어나기 전에 나온 소식 */
const inherit=(x,birthAge)=>Object.fromEntries(Object.entries(x?.flags?.canonComeback||{}).filter(([,age])=>age<=birthAge).map(([id])=>[id,0]));
root.CanonComeback={LIST,active,back,fallen,scene,inherit};
})(typeof window!=="undefined"?window:globalThis);
