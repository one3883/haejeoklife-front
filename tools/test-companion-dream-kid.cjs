/* Run: node tools/test-companion-dream-kid.cjs — 키드 루트(모델 + 실제 index.html)와 엔딩 뒤 라프텔에서 돌아오기. */
"use strict";
const assert=require("node:assert/strict"),path=require("path"),D=require("../companion-dream.js");
const NEWS=["luffy_departure","crocodile","enies","sabaody","ace_exec","marineford","newera","return","dressrosa","totland","reverie","wano","egghead"];
const texts=new Map(),logsAll=new Set();
function fixture(over={},seen=1){
 let won=true;const logs=[],news=[],fights=[];
 const p={name:"루나",age:20,alive:true,health:80,combat:75,knowledge:80,happiness:60,relationship:50,money:0,status:"민간인",job:"어부",flags:{},npcs:[],dream:{id:D.ID,status:"진행"},canonSeen:Object.fromEntries(NEWS.slice(0,seen).map(n=>[n,20])),place:{name:"로그타운"},...over};
 const route=D.createAdapter({player:()=>p,blockedTravel:()=>false,captainRank:()=>5,hasPlace:()=>true,ensureShip:n=>p.ship=n,suspendShip(){},arrive:n=>{p.place={name:n};return true;},join:(s,c)=>{p.status="해적";p.crew=c;p.ship=s;return true;},leave(){},battle:(f,b)=>{fights.push([f,b]);return won;},standing(){},log:t=>{logs.push(t);logsAll.add(t);},achievement(){},news:t=>news.push(t)});
 const see=()=>{const s=route.scene();if(s)texts.set(s.title+"|"+s.body,s);return s;};
 const f={p,route,logs,news,fights,see,set:v=>won=v,S:()=>p.flags.companionDream,
  join(){route.scene().choices.find(c=>c.title==="키드 해적단").run();see().choices[0].run();return f;},
  at(step,o={}){Object.assign(f.S(),{step,nextAge:0,again:0,...o});p.age++;route.syncWorld({annual:true});return see();}};
 return f;
}
const open=(p,s)=>s.choices.filter(c=>!((c.req?.knowledge||0)>p.knowledge));
function run(pick,over={}){
 const f=fixture(over).join(),p=f.p;
 for(let y=0,n=1;y<90&&!D.done(p);y++){p.age++;if(y%2===0&&n<NEWS.length)p.canonSeen[NEWS[n++]]=p.age;f.route.syncWorld({annual:true});const s=f.see();if(!s)continue;
  assert(s.choices.length>=2&&s.choices.length<=5,s.title);assert.equal(f.route.restore(s.key).title,s.title);
  const list=open(p,s);assert(list.length,s.title);list[pick(list.length,y)].run();
  const again=JSON.stringify(p);s.choices.forEach(c=>c.run());assert.equal(JSON.stringify(p),again,"두 번 실행됨 "+s.title);p.health=Math.max(40,p.health);}
 return f;
}
const a=run(()=>0);assert(D.done(a.p));assert.equal(a.p.place.name,"라프텔");assert(a.S().rescue&&a.S().bigmom);
assert(a.news.some(t=>/샹크스를 꺾었다/.test(t)));assert(a.news.some(t=>/루나는 그의/.test(t)));
a.route.syncWorld();assert.equal(a.p.place.name,"라프텔");a.p.age++;a.route.syncWorld({annual:true});assert.equal(a.p.place.name,"프로덴스 왕국");a.p.age+=3;assert(/해적왕의 배/.test(a.route.daily().body));assert(a.route.daily().choices.some(c=>/지난 항해/.test(c.title)));
for(let seed=1;seed<=60;seed++){let x=seed;assert(run(n=>{x=(x*1103515245+12345)&0x7fffffff;return (x>>8)%n;}).S().step>=3);}
// 늦은 합류: 신예라 부르지 않고, 함께 치르지 않은 전쟁은 나오지 않는다.
{const f=fixture({},12).join();assert(f.S().late);assert(![...texts.keys()].some(t=>/신예/.test(t)&&/와노쿠니에서/.test(t)));assert.equal(f.at(2).title,"이름을 노리는 해적들");assert(!/상륙했습니다/.test(f.at(3).body));assert(/예전에/.test(f.at(4).body));assert.equal(f.at(5).title,"와노쿠니에서 이어지는 꿈");}
{const f=fixture({},7).join();f.p.place={name:"샤본디 제도"};assert(!/상륙했습니다/.test(f.at(3).body));}
// 토트랜드 뒤 구출은 한 번, 전쟁은 와노쿠니 소식 뒤
{const f=fixture({},10).join();assert.notEqual(f.p.place.name,"꽃의 도읍");const s=f.at(5);assert.equal(s.title,"채석장에 갇힌 선장");assert.equal(f.p.place.name,"쿠리");f.set(false);s.choices[0].run();f.p.age++;assert(/삼엄/.test(f.see().body));f.set(true);f.see().choices[0].run();f.p.age++;assert.equal(f.see(),null);assert(D.guidance(f.p).missing.some(t=>/와노쿠니/.test(t)));
 f.p.canonSeen.wano=30;f.route.syncWorld({annual:true});assert.equal(f.p.place.name,"꽃의 도읍");f.set(false);f.see().choices[0].run();f.p.age++;assert.equal(f.see().title,"와노쿠니에서 이어지는 꿈");}
// 로로 살기·죽은 로·샬롯 패밀리
for(const [o,war,rub] of [[{flags:{canonLife:{id:"law"}}},/키드와 당신/,/당신이 챙겨/],[{npcs:[{name:"트라팔가 로",canonId:"law",alive:false}]},/키드가 사황/,/로가 남긴/],[{family:"샬롯 패밀리"},/어머니/,/나눠 준/]]){const f=fixture(o,11).join();f.at(4);f.p.canonSeen.wano=20;assert(war.test(f.at(5,{late:false,bigmom:0}).body));assert(rub.test(f.at(5,{bigmom:"won"}).body));}
// 샹크스: 죽었거나 가족이거나, 지고 난 뒤
{const go=o=>{const f=fixture({combat:90,...o},12).join();f.p.canonSeen.egghead=20;return f;};
 let f=go({npcs:[{name:"샹크스",canonId:"shanks",alive:false}]});let s=f.at(6,{trust:90});assert(!/샹크스/.test(s.body+s.choices[0].title));s.choices[0].run();assert.equal(f.fights.at(-1)[0],"빨간 머리 해적단");
 for(const o of [{npcs:[{name:"샹크스",canonId:"shanks",alive:true,role:"아버지"}]},{flags:{canonLife:{id:"uta"}}}]){f=go({...o,knowledge:10});s=f.at(6,{trust:90});assert(!s.choices.some(c=>/맞선다/.test(c.title)));s.choices.find(c=>/철수/.test(c.title)).run();assert.equal(f.S().step,7);assert(!f.news.length);f.at(6,{trust:20});assert(D.guidance(f.p).missing.some(t=>/신뢰 45/.test(t)));}
 f=go({});s=f.at(6,{trust:90});f.set(false);s.choices[0].run();f.p.age++;assert(/지난 도전/.test(f.see().body));
 f.p.combat=f.p.knowledge=30;f.at(6,{trust:20});f.p.combat=f.p.knowledge=90;
 const w=f.at(7,{elbafOutcome:"victory"}).body,r=f.at(7,{elbafOutcome:"retreat"}).body;assert.notEqual(w,r);
 for(const step of [2,3,4,7,8,9])for(const elbafOutcome of ["victory","retreat"]){s=f.at(step,{elbafOutcome,trust:90,stones:step<8?[]:["totland","wano","zou","last"]});const b=s.body;f.set(false);s.choices.find(c=>!c.req&&!/단련/.test(c.title)).run();assert.equal(f.S().step,step);f.p.age++;assert.notEqual(f.see().body,b,"같은 글 "+step);}
 assert.equal(f.at(8).title&&f.p.place.name,"프로덴스 왕국");f.p.combat=f.p.knowledge=40;f.at(8);f.at(9);
 // 지식이 모자란 채 부르면 넘어가지 않고 기록을 남긴다.
 f.p.knowledge=10;const n=f.logs.length;f.at(2).choices[1].run();assert.equal(f.S().step,2);assert(f.logs.length>n);}
// 글 규칙
const bad=[];for(const s of texts.values()){const t=s.title.replace(/^IF — |^다른 누군가의 꿈 — /g,""),b=s.body.split("\n\n")[0];
 if(t.length<4||t.length>16)bad.push("제목 "+s.title);if(b.length<100||b.length>200)bad.push("본문 "+b.length+" "+s.title);if(/원작|게임|IF|\d|\(/.test(b))bad.push("게임 설명 "+s.title);
 for(const c of s.choices){if(/다음 기회까지/.test(c.title)||s.key==="companion_dream_select")continue;if(!/다$/.test(c.title)||c.title.length>17&&!/동료가 된다/.test(c.title))bad.push("선택지 "+c.title);if(c.desc.length>25||/\d/.test(c.desc))bad.push("설명 "+c.desc);}}
for(const l of logsAll)if(l.length>40)bad.push("기록 "+l);
assert.deepEqual([...new Set(bad)],[]);
console.log("PASS model: route, late join, rescue, war, Law, Shanks, losses, text ("+texts.size+" scenes)");
(async()=>{
 let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP browser");return;}
 const b=await chromium.launch(),g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));
 await g.goto("file://"+path.resolve(__dirname,"../index.html"));await g.waitForTimeout(800);
 const r=await g.evaluate(news=>{window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};const out=[],all={},ok=(n,v)=>{if(!v)out.push(n);};
  for(const [crew,home] of [["키드 해적단","프로덴스 왕국"],["밀짚모자 해적단","엘바프"]]){
   begin();try{setAutoPlay(false);if(tacOn)setTacOn(false);}catch{}
   Object.assign(p,{age:22,health:90,combat:95,knowledge:90,money:9e6,status:"민간인",job:"어부",fruit:null,extraFruits:[],abilities:[]});p.place=places.find(x=>x.name==="로그타운");p.sea=p.place.sea;p.flags={};p.dream={id:"someone_else",status:"진행"};p.canonSeen={};
   const late=crew!=="키드 해적단";for(const id of late?news:news.slice(0,1))p.canonSeen[id]=21;
   dreamScene().choices.find(c=>c.title===crew).run();dreamScene().choices[0].run();ok("소속 "+crew,p.crew===crew);
   const titles=all[crew]=[];let n=0,k=1;const random=Math.random;Math.random=()=>0;
   while(!window.CompanionDream.done(p)&&n++<60){p.age++;p.health=90;p.combat=95;p.knowledge=90;if(!late&&k<news.length)p.canonSeen[news[k++]]=p.age;companionDreamRoute.syncWorld({annual:true});const s=dreamScene();if(!s)continue;
    titles.push(s.title);ok("걸러짐 "+s.title,!!fitScene(s));s.choices.find(c=>!lockReason(c)).run();}
   Math.random=random;ok("완성 "+crew,window.CompanionDream.done(p));ok("라프텔 "+crew,p.place.name==="라프텔");
   p.age++;companionDreamRoute.syncWorld({annual:true});ok("귀항 "+crew+" "+p.place.name,p.place.name===home&&!!p.vessel);
   p.age+=3;ok("하루 "+crew,!!fitScene(companionDreamRoute.daily()));render();}
  return {out,all};},NEWS);
 await b.close();for(const [c,t] of Object.entries(r.all))console.log(c+": "+t.join(" → "));
 assert.deepEqual(r.out,[]);assert.deepEqual(errs,[]);console.log("PASS browser");
})().catch(e=>{console.error(e);process.exit(1);});
