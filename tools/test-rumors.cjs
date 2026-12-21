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
/* 섬마다 다르게 퍼지는 소문 */
const checks=run(`
(()=>{
 let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++;};
 const start=lifeSaveClone(p);
 const at=n=>{p.place=places.find(x=>x.name===n);p.sea=p.place.sea;if(p.worldMap)p.worldMap.voyage=null;};
 function setup(){p=lifeSaveClone(start);p.age=20;p.health=80;p.job="상인";p.status="민간인";p.reputation=10;p.bounty=0;p.money=1000000;
  delete p.flags.rumors;at("후샤 마을");scenes=[];sceneIndex=0;awaiting=false;finished=false;window.WorldMap.restore(p);}
 const R=()=>p.flags.rumors;
 // 소문이 나올 때까지 해를 넘긴다(해시 판정). 그동안 스탯은 그대로라 새 소문거리는 생기지 않는다.
 function until(max=25){for(let i=0;i<max;i++){p.age++;const sc=Rumors.offer();if(sc)return sc;}return null;}
 const pick=(sc,t)=>{const c=sc.choices.find(c=>c.title.includes(t));if(!c)throw Error("no choice "+t+": "+sc.choices.map(c=>c.title));c.run();};

 // 1. 후샤 마을에서 명성이 오르면 영웅담으로 기록되고, 같은 바다의 다른 섬에서는 부풀려진다
 setup();check(!Rumors.offer(),"first year only snapshots");
 p.reputation+=6;at("시모츠키 마을");p.age=21;Rumors.offer();
 check(R().deeds.length===1&&R().deeds[0].kind==="hero"&&R().deeds[0].place==="후샤 마을","hero deed recorded: "+JSON.stringify(R().deeds));
 p.age=20;R().last=-99;let sc=until();
 check(sc&&sc.title==="부풀려진 영웅담","near hero: "+(sc&&sc.title));
 check(sc.body.startsWith("후샤 마을의 소문이 시모츠키 마을에도")&&sc.body.includes("폭풍을 멈추고"),sc.body);
 check(sc.choices.length===3,"three choices");
 check(Rumors.restore(sc.key).body===sc.body,"restore same");
 const money=p.money;{const mr=Math.random;Math.random=()=>.99;pick(sc,"즐기며");Math.random=mr;}check(p.money>money,"treated");
 check(R().mood["시모츠키 마을"]==="hero","mood stored");
 check(!R().pending,"pending cleared");
 // 2. 같은 섬은 8년, 전체는 3년 간격
 const age=p.age;p.age=age+1;check(!Rumors.offer(),"global gap");
 p.age=age+4;check(!Rumors.offer(),"island gap");

 // 3. 굳어진 평판: 그 섬에 남은 인식대로 퍼진다
 R().mood["시모츠키 마을"]="menace";R().heard={};R().last=-99;
 sc=until();check(sc&&sc.title==="굳어진 평판"&&sc.body.includes("이미 악당으로 통합니다"),sc&&sc.title+sc.body);
 check(sc.choices.some(c=>c.title==="오해를 풀려고 애쓴다"),"menace choices");
 const m2=p.money;pick(sc,"오해를 풀려고");check(p.money<m2&&R().mood["시모츠키 마을"]==="known","known after clearing");
 R().heard={};R().last=-99;sc=until();check(sc&&sc.title==="곧이 전해진 이야기","trusted: "+(sc&&sc.title));

 // 4. 그 섬에서는 사실대로
 setup();Rumors.offer();p.reputation+=6;p.age=21;Rumors.offer();p.age=20;R().last=-99;
 sc=until();check(sc&&sc.title==="섬이 기억하는 일"&&sc.body.includes("후샤 마을 사람들은"),sc&&sc.title);
 check(sc.choices.some(c=>c.title==="섬 일을 또 거든다"),"exact hero first choice");

 // 5. 먼 바다: 그대로 전해지거나 뒤집힌다 (섬마다 해시로 고정)
 const kinds=new Set();
 for(const far of ["드럼섬","나노하나","알바나","유바","모크 타운","드레스로자 왕도","홀케이크 아일랜드","오하라","플레반스","바테리라"]){
  setup();Rumors.offer();p.reputation+=6;at(far);p.age=21;Rumors.offer();p.age=20;R().last=-99;
  sc=until(30);if(!sc)continue;kinds.add(sc.title);
  if(sc.title==="의적이 된 소문")throw Error("hero cannot become 의적");
  if(sc.title==="뒤틀린 소문")check(sc.body.includes("괴물 이야기로 바뀌어")&&sc.choices.some(c=>c.title==="소문대로 겁을 준다"),"twisted menace");
 }
 check(kinds.has("먼 바다의 영웅담")&&kinds.has("뒤틀린 소문"),"far seas both versions: "+[...kinds]);

 // 6. 해적의 현상금이 뛰면 악명. 먼 바다에서 의적이 되기도 한다
 const pk=new Set();
 for(const far of ["드럼섬","나노하나","알바나","유바","모크 타운","드레스로자 왕도","홀케이크 아일랜드","오하라","플레반스","바테리라"]){
  setup();p.status="해적";p.bounty=10000000;Rumors.offer();p.bounty=60000000;at(far);p.age=21;Rumors.offer();
  check(R().deeds[0].kind==="menace"&&R().deeds[0].size===2,"pirate menace big");
  p.age=20;R().last=-99;sc=until(30);if(sc)pk.add(sc.title);
 }
 check(pk.has("의적이 된 소문")&&pk.has("먼 바다의 악명"),"pirate far versions: "+[...pk]);

 // 7. 어리거나 항해 중이면 나오지 않음, 노예는 나오지 않음
 setup();p.age=14;Rumors.offer();p.reputation+=6;p.age=15;at("시모츠키 마을");Rumors.offer();check(R().deeds.length===0,"no deeds under 16");
 setup();Rumors.offer();p.reputation+=6;p.age=21;at("시모츠키 마을");p.worldMap.voyage={from:"a",to:"b"};check(!Rumors.offer(),"not on voyage");

 // 8. 실제 연간 사건과 선택 버튼으로
 setup();Rumors.offer();p.reputation+=6;at("시모츠키 마을");p.age=20;R().last=-99;
 let found=null;for(let i=0;i<25&&!found;i++){p.age++;scenes=[];buildExtraScenes();found=scenes.find(s=>String(s.key).startsWith("rumor_"));}
 check(!!found,"rumor in annual scenes");
 scenes=[found];sceneIndex=0;showScene();
 check(document.getElementById("eventTitle").textContent.includes(found.title),"displayed");
 const btn=document.getElementById("choices").children.find(b=>(b.innerHTML||"").includes("말없이 웃어넘긴다"));check(!!btn,"button");btn.onclick();
 check(R().mood["시모츠키 마을"]==="hero"&&!R().pending,"clicked through");
 const txt=[...kinds,...pk].join("");check(!/\\(을\\)|\\(를\\)|\\(으\\)로|\\(이\\)|\\(가\\)/.test(txt),"no bracket josa");
 return count;
})()`,'checks');
console.log("rumor checks passed:",checks);
