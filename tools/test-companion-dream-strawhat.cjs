/* Run: node tools/test-companion-dream-strawhat.cjs — 루피 루트(모델 + 실제 index.html). 공통 엔진 검수는 test-companion-dream.cjs. */
"use strict";
const assert=require("node:assert/strict"),path=require("path"),D=require("../companion-dream.js");
const NEWS=["luffy_departure","crocodile","enies","sabaody","ace_exec","marineford","newera","return","dressrosa","totland","reverie","wano","egghead"];
const texts=new Map(),logsAll=new Set();
function fixture(over={},seen=1){
 let won=true;const logs=[],news=[],fights=[];
 const p={name:"루나",age:20,alive:true,health:80,combat:75,knowledge:80,happiness:60,relationship:50,money:0,status:"민간인",job:"어부",flags:{},npcs:[],dream:{id:D.ID,status:"진행"},canonSeen:Object.fromEntries(NEWS.slice(0,seen).map(n=>[n,20])),place:{name:"로그타운"},...structuredClone(over)};
 const route=D.createAdapter({player:()=>p,blockedTravel:()=>false,captainRank:()=>5,hasPlace:()=>true,ensureShip:n=>p.ship=n,suspendShip:()=>p.ship=null,arrive:n=>{p.place={name:n};return true;},join:(s,c)=>{p.status="해적";p.crew=c;p.ship=s;return true;},leave(){p.status="민간인";p.crew=null;},battle:(f,b)=>{fights.push([f,b]);return won;},standing(){},log:t=>{logs.push(t);logsAll.add(t);},achievement(){},news:t=>news.push(t)});
 const note=s=>{if(s)texts.set(s.title+"|"+s.body+s.choices.map(c=>c.title),s);return s;};
 const f={p,route,logs,news,fights,note,see:()=>note(route.scene()),set:v=>won=v,S:()=>p.flags.companionDream,
  offer(){route.scene().choices.find(c=>c.title==="밀짚모자 해적단").run();return f.see();},join(){f.offer().choices[0].run();return f;},
  hear(id){p.canonSeen[id]=p.age;route.syncWorld();return f;},next(){p.age++;p.health=Math.max(50,p.health);route.syncWorld({annual:true});return f.see();},
  at(step,o={}){Object.assign(f.S(),{step,nextAge:0,again:0,...o});return f.next();}};
 return f;
}
const open=(p,s)=>s.choices.filter(c=>!((c.req?.knowledge||0)>p.knowledge));
function run(pick,over={},gap=2,seen=1){
 const f=fixture(over,seen).join(),p=f.p,titles=[];
 for(let y=0,n=seen;y<90&&!D.done(p);y++){p.age++;if(y%gap===0&&n<NEWS.length)p.canonSeen[NEWS[n++]]=p.age;f.route.syncWorld({annual:true});f.note(f.route.daily());const s=f.see();if(!s)continue;
  assert(s.choices.length>=2&&s.choices.length<=5,s.title);assert.equal(f.route.restore(s.key).title,s.title);titles.push(s.title+"@"+p.place.name);
  const list=open(p,s);assert(list.length,s.title);list[pick(list.length,y)].run();
  const again=JSON.stringify(p);s.choices.forEach(c=>c.run());assert.equal(JSON.stringify(p),again,"두 번 실행됨 "+s.title);p.health=Math.max(40,p.health);p.happiness=Math.max(20,p.happiness);}
 return Object.assign(f,{titles});
}
const a=run(()=>0);assert(D.done(a.p));assert.deepEqual([...a.S().stones].sort(),["last","totland","wano","zou"]);
for(const t of ["사막의 왕국을 건 싸움@알바나","에니에스 로비의 종소리@에니에스 로비","샤본디에서 다시 모인 날@샤본디 제도","새장에 갇힌 드레스로자@드레스로자 왕도","과자의 성에서 훔칠 탁본@홀케이크 아일랜드","오니가시마의 붉은 돌@꽃의 도읍"])assert(a.titles.includes(t),t+"\n"+a.titles.join("\n"));
assert.equal(new Set(a.titles).size>=a.titles.length-6,true);
a.p.age+=4;a.route.syncWorld({annual:true});assert(/해적왕의 배/.test(a.note(a.route.daily()).body));assert(a.route.daily().choices.some(c=>/돌아본다/.test(c.title)));
for(let seed=1;seed<=60;seed++){let x=seed;const f=run(n=>{x=(x*1103515245+12345)&0x7fffffff;return (x>>8)%n;},{},1+seed%3);assert(f.S().step>=3);}
// 어느 시기에 합류해도, 소식이 몰려와도 끝까지 간다.
for(const seen of [1,2,3,8,9,10,11,12,13])for(const gap of [1,2,4])assert(D.done(run(()=>0,{},gap,seen).p),seen+"/"+gap);
// 늦은 합류: 지난 모험은 나오지 않고 탁본은 한 번에 이어받는다.
{const f=run(()=>0,{},1,13);assert(!f.titles.some(t=>/사막|종소리|새장|과자|오니가시마|조우에서|다시 모인/.test(t)));assert.equal(f.titles.filter(t=>/지난 항해/.test(t)).length,1);assert.equal(f.S().stones.length,4);}
// 예전 저장(known 없음)은 지난 소식을 되풀이하지 않고 이어진다.
{const f=fixture({},12).join();delete f.S().known;delete f.S().tales;const s=f.at(4,{stones:["zou"]});assert.equal(s.title,"지난 항해가 남긴 탁본");s.choices[0].run();assert.deepEqual(f.S().stones,["zou","totland","wano"]);assert.equal(f.S().step,6);}
{const f=fixture({},3).join();delete f.S().known;f.S().step=3;f.next();assert.equal(f.route.scene(),null);}
// 원작 개입으로 이미 겪은 싸움은 다시 나오지 않는다.
{const f=fixture({flags:{canonIntervention:{done:{alabasta:true,dress:true}}}}).join();f.at(2).choices[0].run();f.hear("crocodile");assert.equal(f.next(),null);}
// 떠난 뒤에는 앞으로의 항구로 다시 합류한다.
{const f=fixture().join();f.S().step=3;f.hear("crocodile");assert.equal(f.p.place.name,"알바나");f.p.status="민간인";f.p.crew=null;f.S().nextAge=0;assert(/모크 타운/.test(f.see().choices[0].title));}
// 흩어짐과 재집결
{const f=fixture({},3).join();f.S().step=3;f.hear("sabaody");assert(D.separated(f.p));const seen=[];for(let i=0;i<4;i++){const t=f.note(f.route.training());seen.push(t.title);t.choices[i%2].run();f.p.age++;f.route.syncWorld({annual:true});}assert.equal(seen[0],"샤본디에서 흩어진 날");assert.equal(new Set(seen).size,3);
 f.hear("return");assert.equal(f.next().title,"샤본디에서 다시 모인 날");assert.equal(f.p.ship,"사우전드 써니호");}
// 내가 일당이거나 동료가 죽었으면 그 이름이 나오지 않는다.
const SHORT={zoro:"조로",nami:"나미",usopp:"우솝",robin:"로빈",sanji:"상디",jinbe:"징베",brook:"브룩",franky:"프랑키"};
for(const [id,n] of Object.entries(SHORT))for(const dead of [false,true]){
 if(!dead&&["brook","franky"].includes(id))continue;
 const f=fixture(dead?{npcs:[{name:n,canonId:id,alive:false}]}:{flags:{canonLife:{id}}}).join(),p=f.p,re=new RegExp(n);
 for(let y=0,k=1;y<60&&!D.done(p);y++){p.age++;p.health=80;if(y%2===0&&k<NEWS.length)p.canonSeen[NEWS[k++]]=p.age;f.route.syncWorld({annual:true});assert(!D.roster(p).some(x=>x.canonId===id),id);for(const s of [f.note(f.route.daily()),f.see()])if(s)assert(!re.test(s.body+s.choices.map(c=>c.title)),id+" "+s.title+" "+s.body);f.route.scene()?.choices[0].run();}
 assert(D.done(p),id);}
// 루피와의 사이·시기에 따라 첫인사가 다르다.
{const hi=o=>fixture(o).offer().body;const all=[hi({}),hi({flags:{childhoodLuffy:"foosha"}}),hi({flags:{knewLuffy:true}}),hi({flags:{strawHat:"enemy"}}),hi({flags:{canonLife:{id:"ace"}}}),hi({flags:{canonLife:{id:"zoro"}}}),hi({npcs:[{name:"몽키 D. 루피",canonId:"luffy",alive:true,role:"배우자"}]}),fixture({place:{name:"엘바프"}},13).offer().body,fixture({},13).offer().body,fixture({flags:{childhoodLuffy:"foosha"}},13).offer().body];assert.equal(new Set(all).size,all.length);assert(/처음/.test(all[0])&&!all.slice(1,7).some(t=>/처음/.test(t)));}
// 고무고무 열매·루피 사망은 고를 때와 합류할 때의 판정이 같다.
const Me=require("../companion-dream-strawhat.js");for(const o of [{extraFruits:["고무고무 열매"]},{npcs:[{name:"몽키 D. 루피",canonId:"luffy",alive:false}]}]){const f=fixture(o);assert(!Me.eligible(f.p));assert(!f.route.scene().choices.some(c=>c.title==="밀짚모자 해적단"));}
// 지거나 물러나면 다음 글이 달라지고, 지식이 모자라면 잠긴다.
{const f=fixture().join();for(const step of [2,3,4,6,7]){if(step===3)f.hear("return"),f.S().tales={return:"won",dressrosa:"won"},f.hear("dressrosa");if(step===4)f.hear("totland");if(step===6)f.hear("wano").hear("egghead");
  f.set(false);const s=f.at(step,{trust:90,stones:step===7?["zou","totland","wano","last"]:[]});const b=s.body;assert(!s.choices.some(c=>/수련/.test(c.title)),s.title);s.choices.find(c=>!c.req).run();assert.equal(f.S().step,step,s.title);assert.notEqual(f.next().body,b,"같은 글 "+step);}
 f.p.combat=f.p.knowledge=20;const s=f.at(2),n=f.logs.length;s.choices[1].run();assert.equal(f.S().step,2);assert(f.logs.length>n&&s.choices[1].req.knowledge===35);f.at(6);f.at(7);}
for(const o of [{flags:{canonLife:{id:"vivi"}}},{family:"샬롯 패밀리"},{flags:{canonLife:{id:"robin"}}}])for(const pick of [()=>0,n=>Math.min(1,n-1)])run(pick,o);
// 글 규칙
const bad=[];for(const s of texts.values()){const t=s.title.replace(/^IF — |^다른 누군가의 꿈 — /g,""),b=s.body.split("\n\n")[0];
 if(s.key==="companion_dream_select")continue;
 if(t.length<4||t.length>18)bad.push("제목 "+s.title);if(b.length<100||b.length>200)bad.push("본문 "+b.length+" "+s.title);if(/원작|게임|IF|\d|\(|undefined/.test(b))bad.push("게임 설명 "+s.title);
 for(const c of s.choices){if(/다음 기회까지|작별/.test(c.title))continue;if(!/다$/.test(c.title)||c.title.length>18&&!/동료가 된다/.test(c.title))bad.push("선택지 "+c.title);if(c.desc.length>25||/\d/.test(c.desc))bad.push("설명 "+c.desc);}}
for(const l of logsAll)if(l.length>40)bad.push("기록 "+l);
assert.deepEqual([...new Set(bad)],[]);
console.log("PASS model: tales, clues, late join, old saves, separation, own/dead crewmates, greetings, losses, text ("+texts.size+" scenes)");
(async()=>{
 let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP browser");return;}
 const b=await chromium.launch(),g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));
 await g.goto("file://"+path.resolve(__dirname,"../index.html"));await g.waitForTimeout(800);
 const r=await g.evaluate(news=>{window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};const out=[],all=[],ok=(n,v)=>{if(!v)out.push(n);};
  for(const id of [null,"zoro"]){
   begin();try{setAutoPlay(false);if(tacOn)setTacOn(false);}catch{}
   Object.assign(p,{age:22,health:90,combat:95,knowledge:90,money:9e6,status:"민간인",job:"어부",fruit:null,extraFruits:[],abilities:[]});p.place=places.find(x=>x.name==="로그타운");p.sea=p.place.sea;p.npcs=[];p.flags=id?{canonLife:{v:1,id}}:{};p.dream={id:"someone_else",status:"진행"};p.canonSeen={luffy_departure:21};
   dreamScene().choices.find(c=>c.title==="밀짚모자 해적단").run();dreamScene().choices[0].run();ok("소속",p.crew==="밀짚모자 해적단");
   const titles=[];let n=0,k=1;const random=Math.random;Math.random=()=>0;
   while(!window.CompanionDream.done(p)&&n++<70){p.age++;p.health=90;p.combat=95;p.knowledge=90;p.happiness=60;if(n%2&&k<news.length)p.canonSeen[news[k++]]=p.age;companionDreamRoute.syncWorld({annual:true});const s=dreamScene();if(!s)continue;
    titles.push(s.title+"@"+p.place.name);ok("걸러짐 "+s.title,!!fitScene(s));if(id)ok("조로가 나옴 "+s.title,!/조로/.test(s.body+s.choices.map(c=>c.title)));s.choices.find(c=>!lockReason(c)).run();}
   Math.random=random;ok("완성 "+id,window.CompanionDream.done(p));ok("라프텔",p.place.name==="라프텔");
   p.age++;companionDreamRoute.syncWorld({annual:true});ok("귀항",p.place.name==="엘바프"&&!!p.vessel);ok("명단",window.CompanionDream.roster(p).length===(id?9:10));
   p.age+=3;ok("하루",!!fitScene(companionDreamRoute.daily()));render();all.push(titles);}
  return {out,all};},NEWS);
 await b.close();console.log(r.all[0].join(" → "));assert.deepEqual(r.out,[]);assert.deepEqual(errs,[]);console.log("PASS browser");
})().catch(e=>{console.error(e);process.exit(1);});
