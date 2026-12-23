/* Run: node tools/test-companion-dream-blackbeard.cjs [스크린샷 폴더] — 검은수염 루트(모델 + 실제 index.html). */
"use strict";
const assert=require("node:assert/strict"),path=require("path"),D=require("../companion-dream.js"),Me=require("../companion-dream-blackbeard.js");
const NEWS=["luffy_departure","crocodile","enies","sabaody","ace_exec","marineford","newera","return","dressrosa","totland","reverie","wano","egghead"];
const texts=new Map();
function fixture(over={},pick=()=>0){
 let won=true;const logs=[],news=[],awards=[],moves=[],fights=[];
 const p={name:"테스트",age:20,alive:true,health:80,combat:75,knowledge:80,happiness:60,relationship:50,money:5e6,status:"민간인",job:"어부",flags:{},npcs:[],dream:{id:D.ID,status:"진행"},canonSeen:{luffy_departure:20},place:{name:"로그타운"},...over};
 const A={player:()=>p,blockedTravel:()=>false,captainRank:()=>5,hasPlace:()=>true,ensureShip:n=>{p.ship=n;},suspendShip:()=>{},arrive:n=>{moves.push(n);p.place={name:n};return true;},join:(s,c)=>{p.status="해적";p.crew=c;p.ship=s;return true;},leave:()=>{p.status="민간인";p.crew=null;},battle:(f,b)=>{fights.push([f,b]);return won;},standing:()=>{},log:t=>logs.push(t),achievement:t=>awards.push(t),news:t=>news.push(t)};
 const route=D.createAdapter(A);
 const note=s=>{if(s)texts.set(s.title+"|"+s.body,s);return s;};
 return {p,route,logs,news,awards,moves,fights,note,set:v=>won=v,select(){route.scene().choices.find(c=>c.title==="검은수염 해적단").run();}};
}
const open=(p,s)=>s.choices.filter(c=>!((c.req?.knowledge||0)>p.knowledge||(c.req?.combat||0)>p.combat||(c.req?.money||0)>p.money));
function run(pick,over={}){
 const f=fixture(over),p=f.p;f.select();f.note(f.route.scene()).choices[0].run();assert(Me.member(p));assert.equal(p.place.name,"모크 타운");
 for(let y=0,n=1;y<80&&!Me.done(p);y++){
  p.age++;if(y%2===0&&n<NEWS.length)p.canonSeen[NEWS[n++]]=p.age;
  f.route.syncWorld({annual:true});f.note(f.route.daily());
  const s=f.note(f.route.scene());if(!s)continue;
  assert(s.choices.length>=2&&s.choices.length<=5,s.title+s.choices.length);
  assert.equal(f.route.restore(s.key).title,s.title);
  const step=p.flags.companionDream.step,list=open(p,s);list[pick(list.length,y)].run();
  assert(p.flags.companionDream.step-step<=1);
  const again=JSON.stringify(p);s.choices.forEach(c=>c.run());assert.equal(JSON.stringify(p),again,"두 번 실행됨 "+s.title);
  p.health=Math.max(40,p.health);p.happiness=Math.max(20,Math.min(100,p.happiness));
 }
 return f;
}
const a=run(()=>0);assert(Me.done(a.p),JSON.stringify(a.p.flags.companionDream));
assert.equal(a.p.place.name,"하치노스");assert(a.news.some(t=>t.includes("세계의 왕")));assert(a.awards.includes("세계의 왕을 만든 자"));
const st=a.p.flags.companionDream;assert.equal(new Set(st.recruits).size,6);assert.equal(st.dev.length,3);assert.equal(D.roster(a.p).length,11);
for(const n of ["검은수염","'비의' 시류","쿠잔","검은수염과 검은수염 해적단"])assert(D.isCrewFoe(a.p,n),n);assert(!D.isCrewFoe(a.p,"루피"));
for(let seed=1;seed<=60;seed++){let x=seed;const f=run(n=>{x=(x*1103515245+12345)&0x7fffffff;return (x>>8)%n;});assert(f.p.flags.companionDream.step>=4);}
assert(run((n,y)=>Math.min(1,n-1)).p.flags.companionDream.step>=8);
// 질 때는 나아가지 않고, 예전 저장의 다른 해적단은 그대로다.
{const f=fixture();f.select();f.route.scene().choices[0].run();const p=f.p;for(const n of NEWS)p.canonSeen[n]=21;for(const step of [2,3,5,7,10,11,12,13]){const s=p.flags.companionDream;Object.assign(s,{step,trust:90,stones:["warp","giant","power"],raftel:"copy",dev:["harbor","fort","law"],nextAge:0});f.set(false);f.route.scene().choices[0].run();assert.equal(s.step,step);assert(!s.completed);p.age++;}
 // 놓아준 사람의 귀띔은 하치노스 방어에 힘이 된다.
 const s=p.flags.companionDream;s.nextAge=0;s.step=11;s.dev=["harbor","law","market"];f.route.scene().choices[0].run();const base=f.fights.at(-1)[1];p.age++;s.nextAge=0;s.mercy=true;f.note(f.route.scene()).choices[0].run();assert(f.fights.at(-1)[1]>base);
 s.step=13;s.nextAge=0;s.stones=[];p.age++;f.note(f.route.scene());assert(D.guidance(p).missing.some(t=>t.includes("빼앗은 열매 0/2")));
 p.combat=p.knowledge=40;s.step=12;f.note(f.route.scene());p.knowledge=80;s.step=13;s.stones=["warp","giant","power"];p.flags.imuDefeated=true;f.note(f.route.scene());}
const no=over=>{const f=fixture(over);const s=f.route.scene();return !s||!s.choices.some(c=>c.title==="검은수염 해적단");};
assert(no({fruit:"어둠어둠 열매"}));assert(no({extraFruits:["흔들흔들 열매"]}));assert(no({npcs:[{canonId:"ace",name:"포트거스 D. 에이스",role:"배우자",alive:true}]}));assert(no({status:"해군"}));assert(!no({}));
// 늦은 합류·되돌아온 사건·없는 사람·탁본·뇌물
{const f=fixture({canonSeen:Object.fromEntries(NEWS.map(n=>[n,20])),npcs:[{name:"쿠잔",canonId:"aokiji",alive:false,role:"친구"}]}),p=f.p,S=()=>p.flags.companionDream;f.select();
 const join=f.note(f.route.scene());assert(/사황/.test(join.body)&&!/허풍/.test(join.body));join.choices[0].run();
 const at=(step,o={})=>{Object.assign(S(),{step,nextAge:0,again:0,...o});p.age++;return f.note(f.route.scene());};
 for(const step of [1,2,3,4,5,6,7])assert(!/통나무배|허풍|천막|해군 정찰대/.test(at(step).title+f.route.scene().body));
 for(const step of [2,3,5,6,7,9,10,11,12,13]){at(step,{raftel:"copy",stones:["warp","giant"],dev:["harbor","fort","law"],trust:90});const b=f.route.scene().body;f.set(false);f.route.scene().choices[0].run();p.age++;assert.notEqual(f.note(f.route.scene()).body,b,"같은 글 "+step);}
 f.route.syncWorld({annual:true});for(const o of [{mercy:true},{mercy:false}])for(const again of [0,11])for(const garpDead of [false,true]){p.flags.garpDead=garpDead;const s=at(11,{...o,again,recruits:["shiryu"]});assert(!/쿠잔/.test(s.body+s.choices[0].title));assert.equal(/주먹/.test(s.body),!garpDead);assert(!s.choices.some(c=>/단련/.test(c.title)));}
 at(11,{mercy:false,spared:true,dev:[]});assert(!/귀띔/.test(f.route.scene().body));
 p.money=0;const seven=at(7);assert.equal(seven.choices[1].req.money,200000);seven.choices[1].run();assert.equal(S().step,7);p.money=200000;at(7).choices[1].run();assert.equal(S().step,8);assert.equal(p.money,0);
 const six=at(6,{stones:[],mercy:false,recruits:["shiryu"]});six.choices.find(c=>/놓아준다/.test(c.title)).run();assert.equal(S().freed,"clear");for(const step of [6,9]){const n=at(step);assert(!/모습을 감추는/.test(n.body));assert(n.choices.length>=2);}
 at(6,{stones:[],freed:"warp",recruits:["devon"]});p.fruit="병병 열매";assert(f.note(f.route.scene()).choices.length>=2,"사냥감 없음");p.fruit=null;
 p.knowledge=p.combat=95;const end=at(13,{stones:["heart","warp"],trust:90,dev:["harbor","fort","law"],raftel:null});assert(/라프텔/.test(end.title));end.choices[0].run();assert(/준비/.test(at(13).title));assert(!/왕좌를 앞둔/.test(at(13,{stones:["heart","warp","giant"]}).title));
 p.flags.imuDefeated=true;f.set(true);at(13).choices[0].run();assert(Me.done(p));assert(!f.news.some(t=>t.includes("무너지지 않은")));}
assert(no({flags:{canonLife:{id:"sabo"}}}));
// 글 규칙
const bad=[];for(const s of texts.values()){
 const t=s.title.replace(/^IF — /,"").replace(/^다른 누군가의 꿈 — /,""),b=s.body.split("\n\n")[0];
 if(t.length<4||t.length>14)bad.push("제목 "+s.title);if(b.length<100||b.length>200)bad.push("본문 "+b.length+" "+s.title);
 if(/[을이은와으]\([를가는과로]*\)/.test(b))bad.push("조사 "+s.title);
 for(const c of s.choices){if(/일당과 작별|다음 기회까지|이번에는 돌아선다/.test(c.title))continue;if(!/다$/.test(c.title)||c.title.length>17&&!/^모크|^샤본디|^어인섬|^하치노스로/.test(c.title))bad.push("선택지 "+c.title);if(c.desc.length>25||/\d/.test(c.desc))bad.push("설명 "+c.desc);}
}
for(const l of a.logs)if(l.length>40)bad.push("기록 "+l);
assert.deepEqual([...new Set(bad)],[]);
console.log("PASS model: route, losses, mercy, prison choices, base, limits, text ("+texts.size+" scenes)");
(async()=>{
 let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP browser");return;}
 const b=await chromium.launch(),g=await b.newPage({viewport:{width:1100,height:1000}}),errs=[];g.on("pageerror",e=>errs.push(e.message));
 await g.goto("file://"+path.resolve(__dirname,"../index.html"));await g.waitForTimeout(800);
 const r=await g.evaluate(news=>{window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};const out=[],ok=(n,v)=>{if(!v)out.push(n);};
  begin();try{setAutoPlay(false);if(tacOn)setTacOn(false);}catch{}
  Object.assign(p,{age:22,health:90,combat:95,knowledge:90,money:9e6,status:"민간인",job:"어부",fruit:null,extraFruits:[],abilities:[]});p.place=places.find(x=>x.name==="로그타운");p.sea=p.place.sea;p.flags={};p.npcs=(p.npcs||[]).filter(n=>n.canonId!=="ace");p.dream={id:"someone_else",status:"진행"};p.canonSeen={};for(const id of news)p.canonSeen[id]=21;
  const get=()=>dreamScene();const sel=get();ok("선택",sel?.key==="companion_dream_select");sel.choices.find(c=>c.title==="검은수염 해적단").run();
  get().choices[0].run();ok("소속",p.crew==="검은수염 해적단"&&p.status==="해적");
  const titles=[];let n=0;const random=Math.random;Math.random=()=>0;
  while(!window.CompanionDream.done(p)&&n++<40){p.age++;p.health=90;p.combat=95;p.knowledge=90;companionDreamRoute.syncWorld({annual:true});const s=get();if(!s)continue;
   titles.push(s.title);ok("걸러짐 "+s.title+"@"+p.place.name,!!fitScene(s));ok("잠금 "+s.title,s.choices.some(c=>!lockReason(c)));
   const d=companionDreamRoute.restore(s.key);ok("복원 "+s.title,d?.choices.map(c=>c.title).join()===s.choices.map(c=>c.title).join());
   s.choices.find(c=>!lockReason(c)).run();}
  Math.random=random;ok("완성",window.CompanionDream.done(p));ok("하치노스",p.place.name==="하치노스");ok("칭호",lifeTitleBadge()==="세계의 왕을 만든 자"||!!p.flags.emperor);
  ok("하루 "+fitScene(companionDreamRoute.daily()),!!fitScene(companionDreamRoute.daily()));
  ok("이정표",!travelPlaces().some(x=>x.name==="하치노스"));ok("명단",window.CompanionDream.roster(p).length===11);
  for(const n of window.CompanionDream.roster(p))ok("도트 "+n.name,!!CanonSD.render(CanonSD.npcId(n))&&CanonSD.resolve(n.name)===n.canonId);
  render();const done=JSON.parse(JSON.stringify(p));
  p.flags.companionDream.completed=false;p.flags.companionDream.step=13;p.flags.companionDream.nextAge=0;p.dream={id:"someone_else",status:"진행"};p.flags.companionDream.step=2;scenes=[get()];sceneIndex=0;showScene();ok("바나로 그림",/Banaro/.test(document.getElementById("sceneArt").innerHTML));
  p.flags.companionDream.step=10;scenes=[get()];sceneIndex=0;showScene();ok("위너 섬 그림",/Winner/.test(document.getElementById("sceneArt").innerHTML));
  return {out,titles,place:done.place.name};},NEWS);
 console.log(r.titles.join(" → "));await g.waitForTimeout(1200);
 if(process.argv[2])await g.screenshot({path:path.join(process.argv[2],"teach.png"),fullPage:false});
 await b.close();assert.deepEqual(r.out,[]);assert.deepEqual(errs,[]);console.log("PASS browser");
})().catch(e=>{console.error(e);process.exit(1);});
