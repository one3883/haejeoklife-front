/* 이런 사람이 있었다: 랭킹 1~3위 중 한 사람의 인생을 옛이야기로 듣는 사건. 한 인생에 한 번.
 * 랭킹 화면(ranking.js)이 이미 받아 온 목록(window.RankingTop)을 쓴다. 목록이 없으면(오프라인 등) 나오지 않는다.
 * 고른 사람은 p.flags.rankingLegend에 저장해 두어, 저장·복원 뒤에도 같은 사람이 나온다. */
(function(root){
"use strict";
const KEY="ranking_legend",MIN_AGE=16,CHANCE=.05;
const int=v=>{const n=Number(v);return Number.isFinite(n)?Math.max(0,Math.floor(n)):0;};
const clean=(v,max)=>String(v??"").replace(/[\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim().slice(0,max);
const batchim=w=>{const c=String(w||"").trim().slice(-1).charCodeAt(0);return c>=0xac00&&c<=0xd7a3?(c-0xac00)%28:0;};
const josa=(w,yes,no)=>batchim(w)?yes:no;
const eul=w=>josa(w,"을","를"),ga=w=>josa(w,"이","가"),ro=w=>{const b=batchim(w);return b&&b!==8?"으로":"로";},ida=w=>josa(w,"이었","였");
const cash=x=>int(x).toLocaleString("ko-KR")+" 베리";
const P=()=>typeof p!=="undefined"?p:null;

function pool(){
 const t=root.RankingTop||{};
 const today=(Array.isArray(t.today)?t.today:[]).slice(0,3).filter(r=>r&&r.nickname);
 return today.length?today:(Array.isArray(t["all-time"])?t["all-time"]:[]).slice(0,3).filter(r=>r&&r.nickname);
}
function snapshot(r){
 return {nick:clean(r.nickname,12),title:clean(r.title,40),career:clean(r.bestCareer||r.raceAndJob,40),
  age:int(r.age),cause:clean(r.causeOfDeath,40),headline:clean(r.lifeHeadline,180),bounty:int(r.bounty)};
}
function free(x){
 return !!x&&!x.story&&!x.flags?.storyMode&&!x.flags?.storyFinale?.completed&&x.health>0&&!x.flags?.pendingDeath&&
  !x.flags?.impelDown&&!/노예|수감/.test(x.job||"")&&x.age>=MIN_AGE;
}
function body(x,w){
 const voyage=!!x.worldMap?.voyage,place=x.place?.name||"항구";
 const open=voyage?"항해 중인 밤, 갑판에서 늙은 선원 하나가 옛이야기를 꺼냅니다.":place+"의 술집 구석에서 나이 든 선원이 옛이야기를 꺼냅니다.";
 const job=w.career.split("·").pop().trim();
 const who=(w.title?"'"+w.title+"'"+josa(w.title,"이라","라")+" 불린 ":"")+(job?job+" "+w.nick:w.nick+josa(w.nick,"이라는","라는")+" 사람");
 let s=open+" 이야기의 주인공은 "+who+"입니다.";
 const end=w.cause&&w.cause!=="인생 종료"?w.cause+ro(w.cause)+" 세상을 떠났다":"세상을 떠났다";
 s+=" "+(w.age?w.age+"세에 ":"")+end+"고 합니다.";
 if(w.headline)s+=" \""+w.headline+"\" 사람들은 그 인생을 그렇게 기억한다고 합니다.";
 else if(w.bounty)s+=" 마지막 현상금은 "+cash(w.bounty)+ida(cash(w.bounty))+"다고 합니다.";
 return s;
}
function scene(x,w){
 return {key:KEY,title:"이런 사람이 있었다",body:body(x,w),choices:null,minAge:MIN_AGE,
  effect:()=>{const s=x.flags.rankingLegend;if(s)s.shown=x.age;x.knowledge=(Number(x.knowledge)||0)+1;x.happiness=(Number(x.happiness)||0)+2;},
  summary:"옛이야기로 "+w.nick+"의 인생을 들음"};
}
/* 해마다 한 번 굴린다(같은 해의 다시 부르기·복원에는 같은 값). */
function roll(x){
 let r=x.flags.rankingLegendRoll;
 if(r?.age!==x.age||!Number.isFinite(r.value)){r={age:x.age,value:Math.random()};x.flags.rankingLegendRoll=r;}
 return r.value<CHANCE;
}
function offer(){
 const x=P();if(!free(x))return null;
 x.flags||={};const s=x.flags.rankingLegend;
 if(s?.shown!=null)return null;
 if(s?.who)return s.age===x.age?scene(x,s.who):null;
 if(!roll(x))return null;
 const list=pool();if(!list.length)return null;
 const w=snapshot(list[Math.floor(Math.random()*list.length)]);if(!w.nick)return null;
 x.flags.rankingLegend={age:x.age,who:w,shown:null};
 return scene(x,w);
}
/* 이미 고른 해에 보여 주지 못했으면 이후 해에 같은 사람으로 다시 나온다. */
function restore(){
 const x=P(),s=x?.flags?.rankingLegend;
 return s?.who&&x?scene(x,s.who):null;
}
function catchUp(){
 const x=P(),s=x?.flags?.rankingLegend;
 if(!free(x)||!s?.who||s.shown!=null||s.age===x.age)return null;
 s.age=x.age;return scene(x,s.who);
}
const api={offer:()=>offer()||catchUp(),restore,KEY,_body:body};
root.RankingLegend=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
