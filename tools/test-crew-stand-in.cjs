/* node tools/test-crew-stand-in.cjs
 * 동료가 대신 싸우는 잡졸 습격(crew-stand-in.js): 등장 조건·신분별 종류, 승률 공식, 이김·크게 이김·짐, 부상 동안 지원 불가,
 * 쓰러진 동료 장면 세 갈래, 한 종류 한 번·간격, 저장 복원, 스토리 모드 제외, 글 길이 규칙을 실제 index.html에서 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const o={};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   const C=CrewStandIn;
   const setup=(status="해적",crew=[["비스타","5번대 대장 · 검사",84],["야솝","저격수",70],["로칸","요리사",30]])=>{
    begin();try{setAutoPlay(false);}catch{}stopClock?.();
    Object.assign(p,{age:30,status,job:status==="민간인"?"상인":status,health:100,reputation:0,combat:60,bounty:0,money:2e6,vessel:status==="해적"?{name:"테스트호"}:null});
    p.npcs=[];p.flags={ownCrew:status==="해적"};p.crew=status==="해적"?"시험 해적단":null;if(status==="해적")p.rankTitle="선장";
    const aff=["해적","해군","혁명군"].includes(status)?status:"민간인";
    for(const [name,job,power] of crew){const n=makeNpc({role:"동료",name,gender:"남성",age:30,aff,job,power,rel:65});n.name=name;n.power=power;registerCompanionNpc(n,"시험",true);WorldMap?.setFollowing?.(n,true);n.rel=65;}
    scenes=[];sceneIndex=0;
   };
   const rnd=(v,f)=>{const r=Math.random;Math.random=()=>v;try{return f();}finally{Math.random=r;}};
   const show=s=>{scenes=[s];sceneIndex=0;return s;};
   // 1) 신분별 종류
   o.kinds={};for(const st of ["해적","해군","혁명군","민간인"]){setup(st);o.kinds[st]=[C.crew(p).length,C.KINDS.filter(e=>C.raid(p,e.k)).map(e=>e.k)];}
   // 2) 승률: 전투력 차이·궁합·연속 부탁
   setup();const vista=p.npcs[0],yasopp=p.npcs[1],cook=p.npcs[2],E=k=>C.KINDS.find(e=>e.k===k);const d0=diff().odds;
   o.odds=[[vista,"pier",45],[vista,"alley",45],[yasopp,"deck",70],[cook,"pier",45]].map(([n,k,f])=>+(C.odds(p,n,E(k),f)-d0).toFixed(3));
   p.flags.crewStandIn={last:0,lastId:vista.id,done:{}};o.tired=+(C.odds(p,vista,E("pier"),45)-d0).toFixed(3);delete p.flags.crewStandIn;
   o.near=(()=>{const o=cook.power;cook.power=80;yasopp.power=79;const r=C.picks(p,E('pier'),45).map(q=>q.n.power);cook.power=o;yasopp.power=70;return [r.length,C.picks(p,E('pier'),45).length];})();
   // 3) 글 규칙
   o.text=C.KINDS.map(e=>[e.k,e.title.length,e.body.length,e.direct.length,e.away[0].length,e.away[1].length,/니다\./.test(e.body)]);
   // 4) 이김
   let s=show(C.raid(p,"alley"));o.titles=s.choices.map(c=>c.title);o.desc=s.choices[0].desc;o.again=C.raid(p,"alley").choices.map(c=>c.title);
   const m=p.money,pw=vista.power;rnd(.3,()=>s.choices.find(c=>c.title.startsWith("비스타")).run());
   const w=scenes[1];o.win=[w.key,w.title,w.choices,w.standIn.win,p.money>m,vista.rel,vista.power-pw,p.combat,C.raid(p,"alley"),C.offer(),C.restore(w.key)?.body===w.body];
   // 5) 크게 이김
   setup();s=show(C.raid(p,"pier"));rnd(0,()=>s.choices[0].run());o.great=scenes[1].title;
   // 6) 짐 → 부상·지원 불가 → 세 갈래
   o.fall=[];
   for(const pick of [1,2,0]){
    setup();s=show(C.raid(p,"pier"));const n=p.npcs.find(q=>s.choices[0].title.startsWith(q.name));rnd(.99,()=>s.choices[0].run());
    const f=scenes[1],before=[n.injuredUntil-p.age,canBattleSupport(n),C.injuredText(n)],re=C.restore(f.key);
    const ok=re&&JSON.stringify(re.choices.map(c=>c.title))===JSON.stringify(f.choices.map(c=>c.title));
    const mm=p.money;show(f);if(pick===0){const b=battle;battle=()=>true;try{f.choices[0].run();}finally{battle=b;}}else f.choices[pick].run();
    o.fall.push([f.title,...before,ok,n.alive,n.injuredUntil-p.age,n.rel,p.money<mm,!!p.flags.crewStandIn.fall,C.restore(f.key)]);
    p.age+=3;o.fall[o.fall.length-1].push(canBattleSupport(n));
   }
   // 7) 직접 싸우기·물러나기
   setup();s=show(C.raid(p,"bridge"));let arg;{const b=battle;battle=a=>{arg=a;a.win();return true;};try{s.choices[2].run();}finally{battle=b;}}o.direct=[arg.foe,arg.base>-.2&&arg.base<.3,p.reputation,p.flags.crewStandIn.done.bridge];
   setup();s=show(C.raid(p,"tavern"));const kn=p.knowledge;s.choices[3].run();o.away=[p.reputation,p.flags.crewStandIn.done.tavern,C.raid(p,"tavern"),p.knowledge-kn];
   // 8) 간격: 30년 동안 종류가 겹치지 않고 2년 이상 띄운다
   setup();o.years=[];for(p.age=20;p.age<=55;p.age++){for(const n of p.npcs){n.injuredUntil=0;n.lastSeen=p.age;n.rel=70;n.age=30;}const q=C.offer();if(q){o.years.push([p.age,q.key.split("_")[2]]);q.choices[3].run();}}
   // 9) 나오지 않아야 할 때
   setup();o.no=[];const none=f=>{const b=p;f();o.no.push(C.offer()===null&&C.raid(p,"pier")===null);};
   none(()=>{p.story={};});setup();none(()=>{p.flags.storyMode=true;});setup();none(()=>{p.age=15;});setup();none(()=>{p.npcs=[];});setup();none(()=>{for(const n of p.npcs)n.injuredUntil=p.age;});setup();none(()=>{p.flags.impelDown={};});setup();none(()=>{for(const n of p.npcs)n.role="친구";});
   // 10) 연출
   setup();s=C.raid(p,"pier");show(s);rnd(.3,()=>s.choices[0].run());showArtFor(scenes[1]);const box=document.getElementById("sceneArt");o.art=[box.querySelectorAll(".csi-actor canvas").length,box.classList.contains("csi-on")];showArtFor({title:"평범한 날",tags:[]});o.art.push(box.querySelectorAll(".csi-stage").length,box.classList.contains("csi-on"));
  }catch(e){o.err=e.stack;}
  return o;
 });
 await browser.close();
 if(R.err)throw new Error(R.err+"\n"+JSON.stringify(R));
 if(process.argv.includes("--dump"))console.log(JSON.stringify(R,null,1));
 assert.deepEqual(errors,[]);
 for(const k of Object.keys(R.kinds))assert(R.kinds[k][0]===3&&R.kinds[k][1].length>=5,k+JSON.stringify(R.kinds[k]));
 assert(!R.kinds["민간인"][1].some(k=>["alley","deck","patrol","revenge","anchor","hideout"].includes(k)));assert(!R.kinds["해군"][1].includes("patrol"));
 assert.equal(R.odds[0],.855);assert(R.odds[1]>=.93&&R.odds[1]<=.95,"궁합");assert.equal(R.odds[2],.6);assert.equal(R.odds[3],.364);assert.equal(R.tired,.735);
 for(const [k,t,b,d,a,ad,h] of R.text){assert(t>=4&&t<=14&&b>=90&&b<=200&&d<=16&&a<=16&&ad<=25&&h,k+JSON.stringify([t,b,d,a,ad]));}
 assert.deepEqual(R.near,[1,2],'전투력이 비슷한 동료는 함께 권하지 않음');
 assert.equal(R.titles.length,4);assert.deepEqual(R.titles,R.again);assert.match(R.desc,/예상 승률 \d+%/);
 assert.deepEqual(R.win.slice(0,4),["csi_result_30","자리를 지킨 비스타",null,true]);assert(R.win[4]&&R.win[5]===69&&R.win[6]===1&&R.win[7]===60);assert.deepEqual(R.win.slice(8),[null,null,true]);
 assert.match(R.great,/^압도한 /);
 for(const f of R.fall){assert.match(f[0],/^쓰러진 /);assert.equal(f[1],1);assert.equal(f[2],false);assert.match(f[3],/부상 치료 중/);assert.equal(f[4],true);assert.equal(f[5],true);assert.equal(f[9],false);assert.equal(f[10],null);assert.equal(f[11],true);}
 assert.deepEqual(R.fall.map(f=>f[6]),[1,2,1]);assert.equal(R.fall[0][8],true);assert(R.fall[1][7]<R.fall[0][7]&&R.fall[0][7]<R.fall[2][7]);
 assert.deepEqual(R.direct,["도적단",true,4,30]);assert.deepEqual(R.away,[-3,30,null,2]);
 assert(R.years.length>=6,JSON.stringify(R.years));assert.equal(new Set(R.years.map(y=>y[1])).size,R.years.length);for(let i=1;i<R.years.length;i++)assert(R.years[i][0]-R.years[i-1][0]>=2);
 assert(R.no.every(Boolean),JSON.stringify(R.no));assert.deepEqual(R.art,[4,true,0,false]);
 console.log("PASS: 동료 대신 싸우기 — 신분별 습격 "+R.text.length+"종, 승률·궁합·피로, 승리·부상·구출, 간격, 복원, 스토리 제외, 연출");
})().catch(e=>{console.error(e);process.exit(1);});
