const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function node(id=''){
 const n={after(){},before(){},append(){},prepend(){},parentNode:{insertBefore(){},appendChild(){},removeChild(){}},insertAdjacentHTML(){},id,value:'',style:{setProperty(){},removeProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[],addEventListener(){},removeEventListener(){},setAttribute(){},getAttribute(){return null},removeAttribute(){},appendChild(c){this.children.push(c);return c},removeChild(){},remove(){},replaceChildren(){this.children=[]},querySelector:()=>node(),querySelectorAll:()=>[],getBoundingClientRect:()=>({x:0,y:0,width:800,height:600,left:0,top:0}),getContext:()=>new Proxy({canvas:{width:800,height:600},measureText:()=>({width:10}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})}),innerHTML:'',textContent:'',options:[],focus(){},click(){},scrollIntoView(){},offsetWidth:800,offsetHeight:600};
 return n;
}
const els=new Map(),get=id=>{if(!els.has(id))els.set(id,node(id));return els.get(id)};
const doc={getElementById:get,createElement:node,createTextNode:s=>({textContent:s}),querySelector:()=>node(),querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},body:node('body'),head:node('head'),documentElement:node('html'),readyState:'loading'};
const mem={};const storage={getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=String(v),removeItem:k=>delete mem[k]};
const ctx={document:doc,localStorage:storage,sessionStorage:storage,console,location:new URL('https://example.com/index.html'),navigator:{userAgent:'Node VM'},URL,URLSearchParams,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},addEventListener(){},removeEventListener(){},scrollTo(){},scrollBy(){},innerWidth:800,innerHeight:600,devicePixelRatio:1,confirm:()=>true,alert(){},prompt:()=>'',Image:class{constructor(){this.complete=true;this.naturalWidth=800;this.naturalHeight=400}},MutationObserver:class{observe(){}disconnect(){}},ResizeObserver:class{observe(){}disconnect(){}},performance:{now:()=>0},matchMedia:()=>({matches:false,addEventListener(){}}),getComputedStyle:()=>({display:'block'}),fetch:async()=>({ok:true,json:async()=>({})})};
ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);
const deferred=[];
const run=(s,name)=>vm.runInContext(s,ctx,{filename:name});
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
 const attrs=m[1];if(attrs.includes("ld+json"))continue;const src=attrs.match(/src="([^"]+)"/)?.[1]?.split('?')[0];if(src&&/^https?:/.test(src))continue;
 const item=[src?fs.readFileSync(path.join(root,src),'utf8'):m[2],src||'inline'];if(attrs.includes('defer'))deferred.push(item);else run(...item);
}
for(const item of deferred)run(...item);
get('sea').value='random';get('birthplace').value='random';get('race').value='인간';get('family').value='평범한 가정';get('difficulty').value='normal';
run('begin()', 'begin');
run(`
var futureTestStart=lifeSaveClone(p);
function futureSetup(name,job,status,age=30){
 p=lifeSaveClone(futureTestStart);p.age=age;p.health=80;p.knowledge=30;p.happiness=50;p.combat=35;p.relationship=50;p.reputation=10;p.money=500000;
 p.place=places.find(x=>x.name===name);p.sea=p.place.sea;p.job=job;p.status=status;
 p.flags.tokiFuture=FutureTimeRoute.makeState(p,1525);p.flags.tokiFuture.arrivalShown=true;p.fruit="시간시간 열매";p.worldMap=null;
 p.dream=null;p.story=null;p.flags.retired=job==="은퇴자";window.WorldMap.restore(p);
 scenes=[];sceneIndex=0;awaiting=false;finished=false;
 return p;
}
`,'setup');
const checks=run(`
(()=>{
let count=0;
const check=(v,m)=>{if(!v)throw Error(m);count++;};
function setup(age=30,future=false){
 futureSetup("후샤 마을","상인","민간인",age);
 if(!future){delete p.flags.tokiFuture;p.fruit=null;}
 p.saga ||= {};p.saga.hobby=null;p.saga.hobbyLv=0;
 delete p.flags.beautyHobby;delete p.kid.skills.미모;
 p.focus="취미·여가";scenes=[];
 return p;
}
const B=BeautyHobby;
const birthValues = [B.value(p)];
for(let i=0;i<7;i++){begin();birthValues.push(B.value(p));}
check(birthValues.every(v=>Number.isInteger(v)&&v>=0&&v<=60),"newborn beauty range");
check(new Set(birthValues).size>1,"newborns differ");
// Verify all three weighted bands and both endpoints deterministically.
const realRandom=Math.random;
try{
 for(const [band,min,max] of [[0,0,20],[.59,0,20],[.60,21,40],[.89,21,40],[.90,41,60],[.999,41,60]]){
   for(const [roll,expected] of [[0,min],[.999, max]]){
     const rolls=[band,roll];Math.random=()=>rolls.shift();
     check(rollBirthBeauty()===expected,"weighted newborn band "+band+" / "+roll);
   }
 }
}finally{Math.random=realRandom;}
const savedBeauty=B.value(p);p=lifeSaveClone(p);K_();
check(B.value(p)===savedBeauty,"existing beauty is not rerolled");
setup();
check(B.value(p)===0,"old save defaults to zero");
renderKid();check(document.getElementById("kidBox").innerHTML.includes("미모"),"zero beauty visible");
sk("미모",50);check(B.value(p)===0,"no hobby cannot grow");
p.saga.hobby="요리";sk("미모",50);check(B.value(p)===0,"other hobby cannot grow");
let sc=B.offer();check(sc.key==="life_beauty_switch","switch offered to existing hobby");
sc.choices[1].run();check(p.saga.hobby==="요리"&&!sc.callbackValid()&&!B.offer(),"decline and no duplicate");
p.age+=6;sc=B.offer();sc.choices[0].run();
check(B.has(p)&&B.value(p)===5&&p.saga.hobbyLv===1,"choose beauty");
B.annualGrowth();B.annualGrowth();check(B.value(p)===6,"one focus growth per year");
p.age++;p.focus="훈련";B.annualGrowth();check(B.value(p)===6,"other focus doesn't grow");
let practice=B.restore("life_beauty_lesson");p.money=0;practice.choices[0].run();
check(B.value(p)===6&&p.money===0&&practice.callbackValid(),"can't afford lesson");
p.money=20000;practice.choices[0].run();practice.choices[0].run();
check(B.value(p)===18&&p.money===0&&!practice.callbackValid(),"paid lesson once");
p.age++;sk("미모",12);sc=B.offer();
check(sc.key==="life_beauty_compliment","30 milestone");
sc.choices[0].run();p.age++;check(B.offer().key!=="life_beauty_compliment","milestone once");
sk("미모",20);sc=B.offer();check(sc.key==="life_beauty_invitation","50 milestone");sc.choices[0].run();
const npc={age:25,gender:p.gender==="남성"?"여성":"남성",rel:60};
check(B.firstImpression(p,npc)===2&&npc.rel===62&&B.firstImpression(p,npc)===0,"adult first impression once");
check(B.firstImpression(p,{...npc,age:17,beautyImpression:false})===0,"minor NPC excluded");
const prev=p.age;p.age=17;check(B.firstImpression(p,{...npc,beautyImpression:false})===0,"minor player excluded");p.age=prev;
p.age++;sk("미모",20);sc=B.offer();check(sc.key==="life_beauty_model","70 model");sc.choices[0].run();
p.age++;sc=B.offer();check(sc.key==="life_beauty_admirer","70 note");sc.choices[0].run();
p.age++;sk("미모",20);sc=B.offer();check(sc.key==="life_beauty_contest","90 contest");
let saved=Math.random;Math.random=()=>0;sc.choices[0].run();Math.random=saved;
check(p.achievements.includes("스타일 경연 우승")&&p.money>=700000,"contest victory");
p.age++;sk("미모",8);let action=B.restore("life_beauty_styling");action.choices[0].run();
check(B.value(p)===100&&B.badge(p)==="미모의 아이콘"&&p.achievements.includes("미모의 아이콘"),"cap and achievement");
check(!KID_SKILLS.includes("미모"),"ranking stats unchanged");
const before=retirementMentorIncome();p.kid.skills.미모=0;
check(retirementMentorIncome()===before,"mentor expertise unchanged");
setup(11);p.saga.hobby="미용";sk("미모",100);
check(B.offer().key==="life_beauty_compliment","age neutral compliment");
B.offer().choices[0].run();p.age++;check(B.offer()===null,"adult milestone not offered to child");
setup();p.saga.hobby="미용";p.flags.impelDown=true;check(B.offer()===null,"no prison event");p.flags.impelDown=false;p.story={};check(B.offer()===null,"no story injection");
for (const future of [false,true]){
 setup(32,future);p.saga.hobby="미용";sk("미모",25);while(!B.annualOffer())p.birthYear++;buildResumableYear();
 const k=future?"toki_future_beauty_":"life_beauty_";
 const pending=scenes.filter(x=>String(sceneKey(x)).startsWith(k)&&sceneKey(x)!==k+"everyday");
 check(pending.length===1&&!!fitScene(pending[0]),"integrated one event "+future);
 sceneIndex=scenes.indexOf(pending[0]);const save=lifeYearSave();const latest=lifeSaveClone(p);
 p=latest;scenes=[];sceneIndex=0;
 check(restoreYearQueue(save,true),"queue restored "+future);
 const restored=scenes.find(x=>String(sceneKey(x)).startsWith(k)&&sceneKey(x)!==k+"everyday");
 check(!!restored&&restored.callbackValid(),"restored callback "+future);
 restored.choices[0].run();check(B.value(p)>25&&!restored.callbackValid(),"restored gain once "+future);
}
setup(18);
let pick;
for(let i=0;i<20&&!pick;i++){buildYearScenes();pick=scenes.find(x=>sceneKey(x)==="saga_hobby_pick");}
if(pick){check(pick.choices.some(c=>c.title==="미용"),"existing hobby picker always contains beauty");pick.choices.find(c=>c.title==="미용").run();check(B.has(p)&&B.value(p)===5,"actual hobby choice");}
else {check(B.offer()?.key==="life_beauty_switch"||scenes.some(x=>x.key==="life_beauty_switch"),"fallback hobby offer");}
// Ordinary styling works without a hobby, preserves it, and does not unlock hobby-only growth.
for (const future of [false,true]) {
 setup(12,future);p.saga.hobby="낚시";p.focus="훈련";
 const k=(future?"toki_future_":"life_")+"beauty_everyday";
 // 출생 연도에 따라 뽑기가 갈리므로 한 번은 나오는 인생을 고른다
 const anyOffer=()=>{for(let a=12;a<92;a++){p.age=a;if(B.offerCommon())return true;}return false;};
 while(!anyOffer())p.birthYear++;
 let offers=0,offeredAge=null;
 for(let age=12;age<92;age++){
   p.age=age;
   const chance=B.offerCommon();
   if(chance){offers++;if(offeredAge===null)offeredAge=age;
     check(B.offerCommon()?.key===k,"deterministic annual chance "+future);}
 }
 check(offers>0&&offers<15,"rare annual opportunity "+future+" "+offers);
 p.age=offeredAge;p.money=0;
 const ordinary=B.restore(k);
 check(ordinary&&ordinary.callbackValid(),"general event not gated by beauty hobby "+future);
 ordinary.choices[0].run();
 check(B.value(p)===0&&ordinary.callbackValid()&&p.money===0,"unaffordable choice is harmless "+future);
 ordinary.choices[1].run();ordinary.choices[1].run();
 check(B.value(p)===3&&p.saga.hobby==="낚시"&&!ordinary.callbackValid(),"free option grows once, hobby unchanged "+future);
 sk("미모",100);B.annualGrowth();
 check(B.value(p)===3,"ordinary event does not open general skill training "+future);
 p.age+=4;check(!B.restore(k),"5-year cooldown "+future);
 p.age++;p.saga.hobby=null;p.money=5000;
 const paid=B.restore(k);paid.choices[0].run();
 check(B.value(p)===8&&p.money===0&&!p.saga.hobby,"paid option for no hobby "+future);
 p.age+=5;const declined=B.restore(k);declined.choices.at(-1).run();
 check(B.value(p)===8&&!declined.callbackValid(),"decline consumes opportunity "+future);
 p.age+=5;p.saga.hobby="미용";p.kid.skills.미모=99;p.money=5000;
 const cap=B.restore(k);cap.choices[0].run();
 check(B.value(p)===100&&p.achievements.includes("미모의 아이콘"),"common event capped at 100 "+future);

 setup(12,future);p.saga.hobby="낚시";p.focus="훈련";
 while(!B.offerCommon()){p.age++;if(p.age>=92){p.age=12;p.birthYear++;}}
 check(p.age<92,"found seeded offer for actual queue "+future);
 buildResumableYear();
 const scene=scenes.find(x=>sceneKey(x)===k);
 check(!!scene&&!!fitScene(scene),"general event present in real annual queue "+future);
 sceneIndex=scenes.indexOf(scene);const save=lifeYearSave(),latest=lifeSaveClone(p);
 p=latest;scenes=[];sceneIndex=0;
 check(restoreYearQueue(save,true),"general event annual queue restored "+future);
 const restored=scenes.find(x=>sceneKey(x)===k);
 check(restored&&restored.callbackValid(),"common scene callback restored "+future);
 restored.choices[1].run();check(B.value(p)===3&&!restored.callbackValid(),"restored common event paid once "+future);
}
setup(11);check(!B.restore("life_beauty_everyday"),"under 12 excluded");
setup(25);p.flags.impelDown=true;check(!B.restore("life_beauty_everyday"),"prison excluded");
// 해마다 나오지 않고, 취미에 집중할 때 조금 더 자주 나온다
const rate=(focus,hobby)=>{let n=0,total=0;for(let y=0;y<60;y++)for(let a=20;a<60;a++){setup(a);p.birthYear=1400+y;p.focus=focus;p.saga.hobby=hobby;total++;if(B.annualOffer())n++;}return n/total;};
const work=rate("훈련","미용"),hobbyRate=rate("취미·여가","미용"),sw=rate("취미·여가","요리");
check(work>.15&&work<.25,"practice rate "+work);check(hobbyRate>.34&&hobbyRate<.46,"focused rate "+hobbyRate);check(sw>.1&&sw<.2,"switch rate "+sw);
setup(30);p.flags.beautyHobby={done:{},switchAge:20};check(!!B.offer()&&!B.annualOffer(),"declined hobby is not offered again within 15 years");
return count;
})()
`,'beauty checks');
console.log("PASS beauty hobby:",checks,"checks");
