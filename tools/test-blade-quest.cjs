/* node tools/test-blade-quest.cjs
 * 꿈 '모든 명검 모으기': 목표를 고르고, 조건이 차면 운 없이 만나고, 모자라면 수련·뱃길, 일곱 자루를 한 줄씩 안내, 회수 사건의 명검도 셈, 조로와 못 싸울 때의 길, 글 규칙, 저장·복원. SHOT=폴더 */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage({viewport:{width:390,height:844}}),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 await g.evaluate(()=>{window.Q=BladeQuest;window.start=(o={})=>{clearSave();do{begin();}while(p.status==="천룡인"||/노예/.test(p.job||""));setAutoPlay(false);stopClock();Object.assign(p,{age:25,health:90,happiness:50,combat:40,money:0,status:"민간인",job:"모험가",careerTrack:null,story:null,npcs:[]},o);p.abilities=(o.abilities||[]).slice();p.flags.pendingDeath=null;p.place=places.find(x=>x.name==="로그타운");p.sea=p.place.sea;p.dream={id:"blades",since:16,status:"진행"};p.sideDream=null;scenes=[];sceneIndex=0;};
  window.win=(v,f)=>{const o=battle;let c;battle=x=>{c=x;return v;};try{f();}finally{battle=o;}return c;};window.aim=id=>{p.flags.bladeQuest={target:id,nextAge:0};};
  window.news=()=>{const o=canonNewsApplied;canonNewsApplied=x=>x==="marineford"||o(x);return()=>{canonNewsApplied=o;};};});
 const r=await g.evaluate(()=>{
  const o={},K=s=>s?.key||null;
  start();let s=Q.scene();o.first=[K(s),s.choices.map(c=>c.title),Q.guide()];o.graveLock=s.choices.find(c=>c._blade==="grave")._lock();
  s.choices.find(c=>c._blade==="kikoku").run();o.gap=K(Q.scene());p.age++;s=Q.scene();o.shop=K(s);
  // 돈으로 산다
  p.money=2500000;s.choices[0].run();o.buy=[p.money,p.abilities.includes("키코쿠"),Q.target(),DREAMS.blades.count(),p.abilities.length];p.age++;o.again=K(Q.scene());
  // 겨뤄 얻는다 · 지면 다시
  start();aim("shigure");o.lose=[win(false,()=>Q.scene().choices[1].run()).nonFatal,p.abilities.length,K(Q.scene())];p.age+=2;o.retry=K(Q.scene());win(true,()=>Q.scene().choices[1].run());o.won=p.abilities.slice();
  // 모자라면 수련, 채우면 바로 만난다(난수 없음)
  start();aim("ryuma");s=Q.scene();o.train=[K(s),p.combat];s.choices[0].run();o.train.push(p.combat);p.combat=60;p.age++;const R=Math.random;Math.random=()=>.999;o.sure=K(Q.scene());Math.random=R;win(true,()=>Q.scene().choices[0].run());o.shusui=p.abilities.includes("명도•슈스이");
  // 목표 바꾸기
  start();aim("ryuma");scenes=[Q.scene()];sceneIndex=0;scenes[0].choices.at(-1).run();o.change=[Q.target(),K(scenes[1])];
  // 조로의 네 가지 사정
  const Z=ZoroRoute,save={...Z},C=CanonLife.isSelf;o.zoro={};
  for(const [k,duel,bond,age,self] of [["duel",true,false,25],["bond",false,true,25],["gone",false,false,25],["young",false,false,15],["self",false,false,25,true]]){start({combat:80});aim("zoro");Z.canChallenge=()=>duel;Z.protectedBond=()=>bond;Z.age=()=>age;CanonLife.isSelf=(P,id)=>!!self&&id==="zoro";s=Q.scene();o.zoro[k]=[K(s)];if(s){win(true,()=>s.choices[0].run());o.zoro[k].push(p.abilities.includes("엔마")&&p.abilities.includes("화도 일문자"));o.text=(o.text||[]).concat([[s.key,s.title,s.body,s.choices.map(c=>[c.title,c.desc])]]);}}
  Object.assign(Z,save);CanonLife.isSelf=C;
  // 무덤: 뱃길 → 신세계에서 반드시
  start();const undo=news();aim("grave");s=Q.scene();o.pass=K(s);s.choices[0].run();o.sea=p.sea;Math.random=()=>.999;p.flags.murakumogiriDreamShown=true;s=murakumogiriScene();o.grave=[K(s),s?.essential,K(Q.scene())];Math.random=R;s.choices[0].run();o.graveWon=p.abilities.includes("무라쿠모기리");
  o.text=o.text.concat(["choose","passage"].map(k=>{start();return Q[k==="choose"?"choose":"restore"]("blade_"+k);}).map(s=>[s.key,s.title,s.body,s.choices.map(c=>[c.title,c.desc])]));undo();
  for(const [id,c] of [["kikoku",40],["shigure",40],["yubashiri",40],["ryuma",40],["ryuma",70]]){start({combat:c});aim(id);s=Q.scene();o.text.push([s.key,s.title,s.body,s.choices.map(c=>[c.title,c.desc])]);}
  start({abilities:MEIKEN.filter(x=>x!=="무라쿠모기리")});o.waiting=[K(Q.scene()),Q.guide().next];
  // 못 하는 때
  start();p.job="노예";o.slave=K(Q.scene());start();p.dream.id="rich";o.other=[K(Q.scene()),Q.guide()];
  // 회수 사건
  start();o.grant=[Q.grant(),Q.grant(),Q.grant(),Q.grant(),DREAMS.blades.count()];
  // 실제 수집: 해마다 고르고 이기면 일곱 자루
  start({age:20,combat:90,money:1e8});const un=news();p.place=places.find(x=>x.name==="드레스로자 왕도");p.sea="신세계";Z.canChallenge=()=>true;Z.protectedBond=()=>false;Z.age=()=>25;let y=0;for(;y<40&&!DREAMS.blades.done();y++,p.age++){const x=Q.target()==="grave"?murakumogiriScene():bladeScene();if(x)win(true,()=>x.choices.find(c=>!c._lock?.()).run());}o.years=y;o.end=[DREAMS.blades.count(),K(dreamScene())];un();Object.assign(Z,save);
  start({combat:60,abilities:["키코쿠"]});aim("ryuma");render();o.panel=$("dreamBox").textContent;
  o.major=[SideDream.arrange([{key:"side_dream_offer"},{key:"blade_ryuma"}]).length,SideDream.arrange([{key:"side_dream_offer"},{key:"blade_choose"}]).length];
  return o;
 });
 if(process.env.SHOT){await g.evaluate(()=>$("dreamBox").scrollIntoView({block:"start"}));await g.screenshot({path:path.join(process.env.SHOT,"blade-panel.png")});}
 const y=await g.evaluate(()=>{start({combat:60});aim("ryuma");buildResumableYear();const k=scenes.map(s=>String(sceneKey(s)));sceneIndex=k.indexOf("blade_ryuma");render();saveGame();return sceneIndex;});
 await g.reload();await g.waitForTimeout(300);
 const z=await g.evaluate(()=>{loadGame();stopClock();const s=scenes[sceneIndex];return [s?.key,s?.choices?.length,BladeQuest.target()];});
 // 회수 사건 자료: 얻는 선택과 놓치는 위험
 const src=require("fs").readFileSync(path.resolve(__dirname,"../callback-events.js"),"utf8");
 await b.close();if(process.env.DUMP)console.log(JSON.stringify(r,null,1));
 assert.equal(r.first[0],"blade_choose");assert.equal(r.first[1].length,7);assert.equal(r.first[2].missing.length,7);assert.match(r.graveLock,/정상전쟁/);assert.equal(r.gap,null);assert.equal(r.shop,"blade_shop_kikoku");
 assert.deepEqual(r.buy,[500000,true,null,"1/7자루",1]);assert.equal(r.again,"blade_choose");assert.deepEqual(r.lose,[true,0,null]);assert.equal(r.retry,"blade_shop_shigure");assert.deepEqual(r.won,["시구레"]);
 assert.deepEqual(r.train,["blade_train",40,46]);assert.equal(r.sure,"blade_ryuma");assert.equal(r.shusui,true);assert.deepEqual(r.change,[null,"blade_choose"]);
 assert.deepEqual(r.zoro,{duel:["blade_zoro",true],bond:["blade_zoro_bond",true],gone:["blade_zoro_gone",true],young:[null],self:["blade_zoro_self",true]});
 assert.equal(r.pass,"blade_passage");assert.equal(r.sea,"신세계");assert.deepEqual(r.grave,["sword_murakumogiri_grave",true,null]);assert.equal(r.graveWon,true);
 assert.equal(r.waiting[0],null);assert.match(r.waiting[1],/아직 때가/); assert.equal(r.slave,null);assert.deepEqual(r.other,[null,null]);assert.deepEqual(r.grant,["키코쿠","시구레","유바시리",null,"3/7자루"]);
 assert.deepEqual(r.end,["7/7자루","dream_done"]);assert.ok(r.years<=20,String(r.years));
 assert.match(r.panel,/1\/7자루/);assert.match(r.panel,/✔ 키코쿠/);assert.match(r.panel,/▶ 명도•슈스이/);assert.match(r.panel,/지금 쫓는 검은 슈스이/);assert.deepEqual(r.major,[1,2]);
 for(const [k,t,body,cs] of r.text){assert.ok(t.length>=4&&t.length<=14,k+t);assert.ok(body.length>=100&&body.length<=200,k+" "+body.length);for(const [a,d] of cs){assert.ok(a.length>=4&&a.length<=16&&/다$/.test(a),a);assert.ok(d.replace(/ \(예상 승률.*\)/,"").length<=25,d);}}
 assert.ok(y>=0);assert.deepEqual(z,["blade_ryuma",3,"ryuma"]);assert.equal((src.match(/blade: true/g)||[]).length,14);assert.equal((src.match(/bladeLost: true/g)||[]).length,5);
 assert.deepEqual(errs,[]);console.log("blade quest OK "+r.years+"년");
})().catch(e=>{console.error(e);process.exit(1);});
