const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function node(id=''){
 const n={after(){},before(){},append(){},prepend(){},parentNode:{insertBefore(){},appendChild(){},removeChild(){}},insertAdjacentHTML(){},id,value:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[],addEventListener(){},removeEventListener(){},setAttribute(){},getAttribute(){return null},removeAttribute(){},appendChild(c){this.children.push(c);return c},removeChild(){},remove(){},replaceChildren(){this.children=[]},querySelector:()=>node(),querySelectorAll:()=>[],getBoundingClientRect:()=>({x:0,y:0,width:800,height:600,left:0,top:0}),getContext:()=>new Proxy({canvas:{width:800,height:600},measureText:()=>({width:10}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})}),get innerHTML(){return this._innerHTML||''},set innerHTML(v){this._innerHTML=v;this.children=[]},insertBefore(c,ref){const i=this.children.indexOf(ref);if(i<0)this.children.push(c);else this.children.splice(i,0,c);return c},textContent:'',options:[],focus(){},click(){},scrollIntoView(){},offsetWidth:800,offsetHeight:600};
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
/* 이런 사람이 있었다: 랭킹 1~3위 중 한 명, 한 인생에 한 번 */
const checks=run(`
(()=>{
 let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++;};
 const start=lifeSaveClone(p);
 const rows=[
  {nickname:"바다곰",title:"바다의 명의",bestCareer:"의사 견습 · 명성 있는 의사",age:68,causeOfDeath:"노환",lifeHeadline:"평생 겨뤄 온 라이벌과 화해했다.",bounty:0},
  {nickname:"<b>악당</b>",title:"",bestCareer:"해적 · 선장",age:41,causeOfDeath:"전사",lifeHeadline:"",bounty:350000000},
  {nickname:"셋째",title:"평범한 행복",bestCareer:"",raceAndJob:"인간 · 어부",age:80,causeOfDeath:"인생 종료",lifeHeadline:"",bounty:0},
  {nickname:"넷째",title:"4위",bestCareer:"",age:50}];
 function setup(age){p=lifeSaveClone(start);p.age=age;p.health=80;p.job="상인";p.status="민간인";
  p.place=places.find(x=>x.name==="후샤 마을");p.sea=p.place.sea;scenes=[];sceneIndex=0;awaiting=false;finished=false;window.WorldMap.restore(p);}
 const force=()=>{p.flags.rankingLegendRoll={age:p.age,value:0};};

 // 랭킹을 못 불러왔으면 나오지 않고 기회도 쓰지 않음
 setup(20);window.RankingTop={};force();
 check(!RankingLegend.offer(),"no rows no event");check(!p.flags.rankingLegend,"not consumed without rows");

 // 15세 이하에게는 나오지 않음
 window.RankingTop={today:rows.slice(0,3),"all-time":rows.slice(0,3)};
 setup(15);force();check(!RankingLegend.offer(),"too young");

 // 확률에 걸리지 않으면 안 나옴
 setup(20);p.flags.rankingLegendRoll={age:20,value:.99};check(!RankingLegend.offer(),"roll miss");

 // 1~3위 중에서만 고름
 const seen=new Set();
 for(let i=0;i<60;i++){setup(20);force();const sc=RankingLegend.offer();seen.add(p.flags.rankingLegend.who.nick);check(sc&&sc.key==="ranking_legend","offered");}
 check(!seen.has("넷째")&&seen.size===3,"only top 3: "+[...seen]);
 check(seen.has("b악당/b"),"nickname sanitized: "+[...seen]);

 // 실제 연간 사건으로 들어가고, 보여 주면 효과가 붙고 다시는 안 나옴
 setup(20);force();window.RankingTop={today:[rows[0]]};
 buildExtraScenes();const idx=scenes.findIndex(s=>s.key==="ranking_legend");check(idx>=0,"in annual scenes");
 const sc=scenes[idx];check(sc.title==="이런 사람이 있었다","title");
 check(sc.body.includes("주인공은 '바다의 명의'라 불린 명성 있는 의사 바다곰입니다")&&sc.body.includes("68세에 노환으로 세상을 떠났다고 합니다")&&sc.body.includes("평생 겨뤄 온 라이벌과 화해했다."),sc.body);
 check(!/\\(을\\)|\\(를\\)|\\(으\\)로|\\(이\\)|\\(가\\)/.test(sc.body),"no bracket josa");
 scenes=[sc];sceneIndex=0;showScene();
 check(p.flags.rankingLegend.shown===20,"marked shown");
 check(document.getElementById("eventTitle").textContent.includes("이런 사람이 있었다"),"displayed");
 force();check(!RankingLegend.offer(),"never twice same year");
 p.age=40;p.flags.rankingLegendRoll={age:40,value:0};window.RankingTop={today:rows};check(!RankingLegend.offer(),"never twice in life");

 // 고른 해에 못 보여 줬으면 다음 해에 같은 사람으로
 setup(30);force();window.RankingTop={today:[rows[1]]};RankingLegend.offer();
 p.age=31;window.RankingTop={today:[rows[2]]};const late=RankingLegend.offer();
 check(late&&late.body.includes("주인공은 선장 b악당/b입니다")&&late.body.includes("현상금은 350,000,000 베리였다고"),late&&late.body);
 check(RankingLegend.restore().body===late.body,"restore same person");

 // 칭호·사인 없을 때 문장
 setup(25);force();window.RankingTop={today:[rows[2]]};const plain=RankingLegend.offer();
 check(plain.body.includes("'평범한 행복'이라 불린 어부 셋째입니다")&&plain.body.includes("80세에 세상을 떠났다고")&&!plain.body.includes("인생 종료"),plain.body);
 return count;
})()`,'checks');
console.log("ranking legend checks passed:",checks);
