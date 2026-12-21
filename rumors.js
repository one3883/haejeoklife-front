/* 섬마다 다르게 퍼지는 소문.
 * 1) 해마다 지난 1년 동안 머문 섬에서 명성·현상금·섬 평가가 크게 바뀌었으면 '영웅담' 또는 '악명'으로 기록한다.
 * 2) 다른 섬에 머물 때 가끔 그 이야기가 소문으로 먼저 와 있다. 그 섬에서는 사실대로, 같은 바다에서는 부풀려서,
 *    먼 바다에서는 일부가 뒤집혀(영웅 → 괴물, 악당 → 의적) 전해진다.
 * 3) 소문에 어떻게 대응했는지는 섬마다 남아(mood), 다음 소문이 그 섬에 퍼지는 방식을 바꾼다.
 * 상태: p.flags.rumors = {deeds, heard, mood, snap, last, pending}. 난수 대신 해시를 써서 연도 복원 때 결과가 같다. */
(function(root){
"use strict";
const MIN_AGE=16,GAP=3,ISLAND_GAP=8,CHANCE=.35,KEEP=12;
const num=x=>Number(x)||0;
const batchim=w=>{const c=String(w||"").trim().slice(-1).charCodeAt(0);return c>=0xac00&&c<=0xd7a3?(c-0xac00)%28:0;};
const josa=(w,yes,no)=>batchim(w)?yes:no;
const eul=w=>josa(w,"을","를"),ga=w=>josa(w,"이","가"),eun=w=>josa(w,"은","는"),ro=w=>{const b=batchim(w);return b&&b!==8?"으로":"로";};
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const roll=s=>hash(s)%1000/1000;
const P=()=>typeof p!=="undefined"?p:null;
const allPlaces=()=>typeof places!=="undefined"&&Array.isArray(places)?places:[];
const seaOf=name=>allPlaces().find(x=>x.name===name)?.sea||null;

const realIsland=x=>{const n=x?.place?.name||"";return !!n&&!x.worldMap?.voyage&&!/근해|먼 바다|환승|미상|리버스 마운틴|임펠다운|마리조아/.test(n);};
const free=x=>!!x&&!x.story&&!x.flags?.storyMode&&!x.flags?.storyFinale?.completed&&x.health>0&&!x.flags?.pendingDeath&&
 !x.flags?.impelDown&&!/노예|수감/.test(x.job||"")&&x.status!=="천룡인 소유 노예";
function state(x){x.flags||={};return x.flags.rumors||={deeds:[],heard:{},mood:{},snap:null,last:-99,pending:null};}
function islandScore(x,name){const i=x.flags?.islandActions?.islands?.[name];return i?num(i.prosperity)+num(i.security)+num(i.approval):null;}
function snapOf(x){return {age:x.age,place:x.place?.name||null,sea:x.place?.sea||seaOf(x.place?.name),rep:num(x.reputation),bounty:num(x.bounty),isl:islandScore(x,x.place?.name),status:x.status};}

/* 지난해 기록과 비교해 소문거리를 남긴다. 같은 나이에 두 번 불려도 한 번만 센다. */
function record(x){
 const s=state(x),a=s.snap;
 if(a&&a.age>=x.age)return null;
 let deed=null;
 if(a&&a.age>=MIN_AGE&&a.place&&!/근해|먼 바다|환승|미상/.test(a.place)){
  const rep=num(x.reputation)-a.rep,gain=num(x.bounty)-a.bounty;
  const isl=a.isl!=null&&islandScore(x,a.place)!=null?islandScore(x,a.place)-a.isl:0;
  let hero=Math.max(0,rep)+Math.max(0,isl)/3,menace=Math.max(0,-rep)+Math.max(0,-isl)/3;
  if(gain>0&&gain>=Math.max(5e6,a.bounty*.1))menace+=gain>=Math.max(3e7,a.bounty*.5)?8:4;
  const kind=menace>=3&&menace>=hero?"menace":hero>=3?"hero":null;
  if(kind){deed={place:a.place,sea:a.sea,kind,size:Math.max(hero,menace)>=8?2:1,age:a.age,status:a.status};s.deeds.push(deed);if(s.deeds.length>KEEP)s.deeds.shift();}
 }
 s.snap=snapOf(x);
 return deed;
}

const TITLE={exact:{hero:"섬이 기억하는 일",menace:"닫히는 문들"},near:{hero:"부풀려진 영웅담",menace:"앞서 도착한 악명"},
 far:{hero:"먼 바다의 영웅담",menace:"먼 바다의 악명"},twisted:{hero:"의적이 된 소문",menace:"뒤틀린 소문"},
 trusted:{hero:"곧이 전해진 이야기",menace:"곧이 전해진 이야기"},sticky:{hero:"굳어진 평판",menace:"굳어진 평판"}};
function body(v,belief,here,d){
 const o=d.place;
 if(v==="exact")return belief==="hero"
  ?here+" 사람들은 당신이 이 섬에서 한 일을 똑똑히 기억합니다. 시장 골목을 지나는데 과일 장수가 \"그때 고마웠어요\" 하며 바구니에 하나를 더 얹어 줍니다. 오래 머물수록 이런 인사가 늘어날 것 같습니다."
  :here+" 사람들은 당신을 알아보자 슬그머니 가게 문을 닫습니다. 당신이 이 섬에서 벌인 일을 아직 잊지 않은 모양입니다. 여관 주인은 방이 없다며 눈을 피합니다.";
 if(v==="near")return belief==="hero"
  ?o+"의 소문이 "+here+"에도 닿아 있습니다. 소문 속 당신은 맨손으로 폭풍을 멈추고 섬 하나를 구한 사람입니다. 술집 손님들이 힐끔거리며 당신에게 술을 한 잔씩 보내옵니다."
  :o+"의 소문이 "+here+"까지 번져 있습니다. 소문 속 당신은 웃으며 마을 하나를 쑥대밭으로 만든 사람입니다. 아이들이 당신을 보고 골목으로 숨고, 상인들은 값을 두 배로 부릅니다.";
 if(v==="far")return belief==="hero"
  ?"바다 건너 "+o+"의 이야기가 "+here+"에서는 전설처럼 불립니다. 노래 속 당신은 해왕류의 등을 타고 다니며 사람들을 구한다고 합니다. 부두 사람들이 당신 얼굴을 보고 노래 속 그 사람이냐고 묻습니다."
  :"바다 건너 "+o+"의 이야기가 "+here+"에서는 괴담처럼 돕니다. 이야기 속 당신은 밤마다 배를 삼키는 바다의 괴물입니다. 부두 사람들이 당신의 얼굴을 보고 수군거립니다.";
 if(v==="twisted")return belief==="menace"
  ?"먼 바다를 건너온 소문은 이상하게 뒤틀려 있습니다. "+o+"에서 당신이 사람들을 도왔다는 이야기가 "+here+"에서는 섬을 차지하려던 괴물 이야기로 바뀌어 있습니다. 부두 경비병이 당신을 오래 노려봅니다."
  :"먼 바다를 건너온 소문은 이상하게 미화되어 있습니다. "+o+"에서 당신이 벌인 소란이 "+here+"에서는 탐욕스러운 자들을 혼내 준 의적 이야기로 바뀌어 있습니다. 가난한 어부들이 당신에게 고개를 숙입니다.";
 if(v==="trusted")return "지난번 당신이 사정을 털어놓은 뒤로, "+here+" 사람들은 소문을 곧이듣지 않습니다. "+o+"의 이야기도 이곳에는 있는 그대로 전해져 있습니다. 사람들이 당신에게 직접 그때 일을 묻습니다.";
 return here+"에서 당신은 이미 "+(belief==="hero"?"영웅":"악당")+ro(belief==="hero"?"영웅":"악당")+" 통합니다. "+o+"에서 온 새 소문도 그 틀에 맞춰 퍼져 있습니다. 한 번 굳은 평판은 쉽게 바뀌지 않는 모양입니다.";
}
/* 이 섬에서 이 이야기가 어떤 모습으로 퍼져 있는지 */
function versionOf(s,here,hereSea,d){
 const m=s.mood[here];
 if(d.place===here)return {v:"exact",belief:d.kind};
 if(m==="known")return {v:"trusted",belief:d.kind};
 if(m==="hero"||m==="menace")return {v:"sticky",belief:m};
 if(d.sea&&hereSea&&d.sea===hereSea)return {v:"near",belief:d.kind};
 if(roll(here+"|"+d.place+"|"+d.age)<.4)return {v:"twisted",belief:d.kind==="hero"?"menace":"hero"};
 return {v:"far",belief:d.kind};
}
function salary(){try{return typeof annualSalary==="function"?Math.max(300000,num(annualSalary())):600000;}catch(e){return 600000;}}
function nudgeIsland(x,name,n){const i=x.flags?.islandActions?.islands?.[name];if(i)i.approval=Math.max(0,Math.min(100,num(i.approval)+n));}
const say=t=>{if(typeof log==="function")log(t);};

function build(x,pend){
 const s=state(x),{key,here,age,v,belief}=pend,d=s.deeds[pend.deed];
 if(!d)return null;
 const valid=()=>P()===x&&s.pending?.key===key&&x.place?.name===here&&x.age===age&&free(x);
 const sal=salary(),small=Math.max(10000,Math.round(sal*.03/1000)*1000);
 const close=(mood,line)=>{s.mood[here]=mood;s.heard[here]=age;s.last=age;s.pending=null;say(line);};
 const ch=(title,desc,run,risk)=>({title,desc,run:()=>{if(!valid())return;run();if(risk&&Math.random()<risk.chance)risk.run();}});
 const choices=belief==="hero"?[
  ch("소문을 바로잡는다","정직하지만 대접은 줄어든다",()=>{x.relationship+=2;x.happiness+=1;x.reputation-=1;nudgeIsland(x,here,3);close("known",here+"에서 부풀려진 소문을 바로잡음");}),
  ch("소문을 즐기며 대접받는다","배는 부르지만 들통날 수 있다",()=>{x.money+=small;x.happiness+=4;close("hero",here+"에서 영웅 대접을 받음");},
   {chance:.25,run:()=>{x.reputation-=4;x.happiness-=5;s.mood[here]="menace";say("부풀린 소문이 들통나 망신을 당함");}}),
  ch("말없이 웃어넘긴다","별일은 없지만 소문은 그대로 굳는다",()=>{x.happiness+=1;close("hero",here+"의 소문을 웃어넘김");})
 ]:[
  ch("오해를 풀려고 애쓴다","돈과 시간이 들지만 섬이 마음을 연다",()=>{x.money=Math.max(0,num(x.money)-small);x.relationship+=3;x.happiness-=1;nudgeIsland(x,here,4);close("known",here+" 사람들의 오해를 풀어 줌");}),
  ch("소문대로 겁을 준다","값은 깎이지만 적이 생긴다",()=>{x.money+=small;x.reputation-=2;if(x.status==="해적"&&typeof gainStanding==="function")gainStanding(2);nudgeIsland(x,here,-4);close("menace",here+"에서 소문대로 겁을 주어 값을 깎음");},
   {chance:.3,run:()=>{x.health-=6;say("앙심을 품은 주민들과 시비가 붙어 다침");}}),
  ch("조용히 지내다 떠난다","탈은 없지만 바가지를 쓴다",()=>{x.money=Math.max(0,num(x.money)-Math.round(small*1.5));x.happiness-=2;close("menace",here+"에서 바가지를 쓰며 조용히 지냄");})
 ];
 if(v==="exact"&&belief==="hero")choices[0]=ch("섬 일을 또 거든다","몸은 고되지만 섬이 더 가까워진다",()=>{x.health-=3;x.relationship+=3;nudgeIsland(x,here,3);close("known",here+"의 일을 다시 거듦");});
 return {key,title:TITLE[v][belief],body:body(v,belief,here,d),choices,minAge:MIN_AGE,callbackValid:valid,valid,islandPlace:here,tags:["rumor"]};
}

function offer(){
 const x=P();if(!x||x.story||x.flags?.storyMode)return null;
 const s=state(x);
 record(x);
 if(!free(x)||x.age<MIN_AGE||!realIsland(x))return null;
 const here=x.place.name,hereSea=x.place.sea||seaOf(here);
 if(s.pending?.age===x.age)return s.pending.here===here?build(x,s.pending):null;
 if(x.age-num(s.last)<GAP||(s.heard[here]!=null&&x.age-s.heard[here]<ISLAND_GAP))return null;
 const idx=s.deeds.map((d,i)=>[d,i]).filter(([d])=>d.age<x.age&&x.age-d.age<=20).sort((a,b)=>b[0].age-a[0].age||b[0].size-a[0].size)[0]?.[1];
 if(idx==null)return null;
 if(roll(here+"#"+x.age+"#"+(x.name||""))>=CHANCE)return null;
 const d=s.deeds[idx],{v,belief}=versionOf(s,here,hereSea,d);
 s.pending={key:"rumor_"+hash(here)+"_"+x.age,here,age:x.age,deed:idx,v,belief};
 return build(x,s.pending);
}
function restore(key){const x=P(),s=x?.flags?.rumors;return s?.pending?.key===key?build(x,s.pending):null;}
const api={offer,restore,record,_versionOf:versionOf,_body:body};
root.Rumors=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
