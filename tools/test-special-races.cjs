/* node tools/test-special-races.cjs
 * 특수 종족(special-races.js): 무작위 출생 확률, 출생지·가정, 글 길이와 선택지 규칙, 전용 어린 시절의 비율,
 * 세 번째 눈·추격·연구소·킹, 어른 사건, 저장 복원, 자녀로 이어 살기, 종족 기술과 도트 외형을 실제 index.html에서 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="warning"&&/Special race/.test(m.text()))errors.push(m.text());});
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const o={};
  try{
  window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
  const S=SpecialRaces,[G,T,L]=S.RACES,$$=id=>document.getElementById(id);
  const rnd=(v,f)=>{const r=Math.random;Math.random=()=>v;try{return f();}finally{Math.random=r;}};
  const born=race=>{for(let i=0;i<20;i++){$$("race").value=race;$$("race").dispatchEvent(new Event("change"));$$("family").value="random";begin();try{setAutoPlay(false);}catch{}stopClock?.();if(p.alive&&!finished&&!p.flags.deathCause)return p;}throw Error("not born "+race);};
  // 1) 무작위 출생 확률
  const cnt={};const N=60000;for(let i=0;i<N;i++){const r=randomBirthRace("random",null);cnt[r]=(cnt[r]||0)+1;}
  o.rate=S.RACES.map(r=>(cnt[r]||0)/N);
  o.sea=["이스트 블루","신세계"].map(s=>{const f=new Set();for(let i=0;i<8000;i++){const r=randomBirthRace(s,null);if(S.RACES.includes(r))f.add(r);}return [...f].sort();});
  // 2) 출생
  o.birth={};for(const r of S.RACES){const a=[];for(let i=0;i<25;i++){born(r);a.push([p.race,p.place.name,p.family,p.parentProfile.wealth,p.combat,p.health,p.money]);}o.birth[r]=a;}
  born(G);o.scale=[lifeScale(G),lifeScale(T),lifeScale(L),realAge(10)];
  // 3) 글과 선택지
  const eul=/\([가-힣]\)|을\(를\)|이\(가\)|은\(는\)/;
  o.text=[];const bad=(e,m)=>o.text.push(e.id+": "+m);
  const U={h:5,hp:5,r:5,k:3,c:3,rel:4,m:1e9},dims=Object.keys(U);
  const ids=new Set(),mems=new Set();
  for(const e of S.EV){
   if(ids.has(e.id))bad(e,"번호 겹침");ids.add(e.id);
   if(e.title.length<4||e.title.length>14)bad(e,"제목 "+e.title.length);
   if(e.body.length<100||e.body.length>200)bad(e,"본문 "+e.body.length);
   if(!/(니다|니까)[.?]?$/.test(e.body))bad(e,"본문 끝");
   if(eul.test(e.body))bad(e,"괄호 조사");
   if(e.alt&&(e.alt[1].length<100||e.alt[1].length>200||!/(니다|니까)[.?]?$/.test(e.alt[1])||eul.test(e.alt[1])))bad(e,"바꾼 본문 "+e.alt[1].length);
   const effs=f=>{let r=[];if(f.chase)r=[f.chase.win];else if(f.odds){const b=battle;battle=()=>true;battle=b;}else if(f.run){}else r=[f];return r;};
   const list=Array.isArray(e.choices)?e.choices:[["","",e.choices]];
   for(const [t,d,f] of list){
    if(t&&(t.length<4||t.length>17||!/다$/.test(t)))bad(e,"선택지 "+t);
    if(d&&(d.length>25||/\d/.test(d)))bad(e,"설명 "+d.length+" "+d);
    for(const x of effs(f)){if(!x.log||x.log.length>40)bad(e,"기록");if(!x.mem||x.mem.length>20)bad(e,"추억 "+x.mem);if(mems.has(x.mem))bad(e,"추억 겹침 "+x.mem);mems.add(x.mem);
     if(t&&!dims.some(k=>x[k]<0))bad(e,"대가 없음 "+t);
     if(x.h<-10)bad(e,"건강 "+x.h);}
   }
   const plain=list.filter(c=>!c[2].chase&&!c[2].odds&&!c[2].run);
   for(const a of plain)for(const b of plain)if(a!==b&&dims.every(k=>(a[2][k]||0)/U[k]>=(b[2][k]||0)/U[k]-.05))bad(e,"우위 "+a[0]+" > "+b[0]);
  }
  // 4) 어린 시절: 실제 한 해 생성으로 전용 사건 비율·연구소·복원
  const KEY=s=>String(sceneKey(s));
  o.child={};o.err=[];
  for(const r of S.RACES){
   const st={own:0,all:0,empty:0,lives:0,ids:{},labs:0,labYears:0,labForeign:0,opened:0,king:0,place:0,bad:{},restore:0,restoreBad:[],moves:0,dead:0};
   for(let i=0;i<30;i++){
    born(r);st.lives++;
    for(p.age=1;p.age<16;p.age++){
     p.health=Math.max(p.health,60);if(p.age===8)p.canonSeen.oden??=8;if(p.age===10)p.canonSeen.shanks_foosha??=10;
     buildYearScenes();const list=scenes.slice();sceneIndex=0;
     const lab=!!p.flags.srace.lab;if(lab)st.labYears++;
     const own=list.filter(s=>/^srace_/.test(KEY(s))).length;st.own+=own;st.all+=list.length;if(!list.length)st.empty++;
     if(p.age===15&&fitScene(comingOfAge())&&!list.some(s=>KEY(s)==="어른이 되기 전"))o.err.push("진로 없음 "+r);
     for(const s of list)if(!/^srace_/.test(KEY(s))){st.bad[KEY(s)]=(st.bad[KEY(s)]||0)+1;if(lab&&!/canon_|npc_death/.test(KEY(s)))st.labForeign++;}
     for(const s of list){if(!/^srace_/.test(KEY(s))){if(s.choices&&/^kid_dream$|학교/.test(KEY(s))){scenes=[s];sceneIndex=0;s.choices[0].run();}continue;}
      if(s.callbackValid&&!s.callbackValid())continue;
      const q=S.restore(KEY(s));st.restore++;if(!q||q.title!==s.title||q.body!==s.body||JSON.stringify((q.choices||[]).map(c=>c.title))!==JSON.stringify((s.choices||[]).map(c=>c.title)))st.restoreBad.push(KEY(s));
      scenes=[s];sceneIndex=0;const id=KEY(s).slice(6);st.ids[id]=(st.ids[id]||0)+1;
      const before=!!p.flags.srace.lab;
      if(s.choices)s.choices[Math.floor(Math.random()*s.choices.length)].run();else s.effect();
      if(!before&&p.flags.srace.lab)st.labs++;
     }
    }
    if(p.flags.srace.lab)o.err.push("아직 연구소 "+r);
    if(p.place.name==="펑크 해저드")o.err.push("연구소에 남음");
    if(p.flags.srace.eye)st.opened++;if(p.flags.srace.king)st.king++;if(p.abilities.includes(S.ABILITY[r]))st.moves++;
   }
   o.child[r]=st;
  }
  // 5) 추격에서 짐 → 연구소 → 해마다 → 탈출
  born(L);p.age=8;p.flags.srace.done={};let s=S.scene(S.BY.l_lantern);scenes=[s];sceneIndex=0;rnd(.99,()=>s.choices[0].run());o.glass=[scenes[1]?.key,!!scenes[1]?.callbackValid(),!!S.restore("srace_lab_glass")];
  o.lab=[p.place.name,!!p.flags.srace.lab,S.kidPicks(p).map(e=>e.id)];
  const flow=[];while(p.flags.srace.lab&&p.age<16){p.age++;for(const e of S.kidPicks(p)){flow.push(p.age+e.id);const q=S.scene(e);scenes=[q];sceneIndex=0;rnd(.99,()=>q.choices[0].run());}}
  o.flow=flow;o.out=[p.place.name,p.age,!!p.flags.srace.lab,S.kidPicks(p).map(e=>e.id).includes("l_home"),p.birthPlace.name];
  o.tags=S.EV.filter(e=>e.kid).map(e=>[e.race,e.lab!==undefined,(S.scene(e).tags||[]).join()]);
  born(L);p.age=13;s=S.scene(S.BY.l_dogs);scenes=[s];sceneIndex=0;rnd(.99,()=>s.choices[1].run());o.teen=[!!p.flags.srace.lab,p.place.name===p.birthPlace.name];
  // 6) 어른 사건
  o.adult={};
  for(const r of S.RACES){
   born(r);p.flags.srace.done={};const seenIds=[];let ages=[];const oc=seenCanon,cf=canonFoeActive,bt=battle;
   seenCanon=()=>true;battle=a=>{a.win();return true;};
   try{canonFoeActive=()=>true;for(p.age=16;p.age<80;p.age++){p.health=90;p.job="상인";p.status="민간인";const q=S.offer();if(!q)continue;seenIds.push(q.key.slice(6));ages.push(p.age);scenes=[q];sceneIndex=0;if(!S.restore(q.key))o.err.push("복원 "+q.key);q.choices[0].run();}}
   finally{seenCanon=oc;canonFoeActive=cf;battle=bt;}
   o.adult[r]=[seenIds,Math.min(...ages.slice(1).map((a,i)=>a-ages[i])),p.abilities.includes(S.ABILITY[r])];
  }
  // 어른이 잡히면 연구소 장면이 바로 뒤에 온다
  born(L);p.age=25;p.job="상인";{const bt=battle;battle=a=>{a.lose();return true;};try{s=S.scene(S.BY.l2_report);scenes=[s];sceneIndex=0;s.choices[0].run();}finally{battle=bt;}}
  o.adultLab=[scenes[1]?.key,!!scenes[1]?.callbackValid(),!!S.restore("srace_l2_lab")];
  // 킹
  born(L);p.age=13;{const cf=canonFoeActive;canonFoeActive=()=>true;try{s=S.scene(S.BY.l_king);scenes=[s];sceneIndex=0;s.choices[1].run();}finally{canonFoeActive=cf;}}
  o.king=[s.sdId,p.npcs.filter(n=>n.name==="킹").map(n=>[n.race,n.power,n.rel>55]),window.CanonSD.npcId(p.npcs.find(n=>n.name==="킹"))];
  // 7) 나오지 않아야 할 때
  o.no=[];for(const f of [()=>{p.race="인간";},()=>{p.job="노예";},()=>{p.flags.storyMode=true;},()=>{p.age=15;},()=>{p.flags.impelDown={};}]){born(L);p.age=30;p.job="상인";f();o.no.push(S.offer());}
  // 8) 이어 살기: 종족과 가정
  o.legacy=[];for(const r of S.RACES){const L2={parent:{race:r,name:"부모",gender:"여성",status:"해적",job:"해적",money:5e6,deathAge:60,title:""},child:{name:"아이",gender:"남성",birthYear:1520,bornPlace:"후샤 마을",turnsAtDeath:20,ageAtDeath:20},siblings:[]};
   for(let i=0;i<10;i++){pendingLegacy=JSON.parse(JSON.stringify(L2));begin();if(!p.flags.deathCause)break;}stopClock?.();o.legacy.push([p.race,p.place.name,p.family]);}
  // 9) 전투와 외형
  o.fight=S.RACES.map(r=>{born(r);const a=racePower(),d=raceDamageFactor();addAbility(S.ABILITY[r]);return [a,racePower()-a,d];});
  // 10) 루나리아족은 해군·사이퍼 폴이 될 수 없다(다른 종족은 그대로)
  const grown=(r,f)=>{born(r);p.flags.srace.done={};p.age=30;p.job="상인";p.status="민간인";p.combat=60;p.knowledge=60;f?.();};
  const place=n=>{p.place=places.find(x=>x.name===n);p.sea=p.place.sea;};
  const locked=t=>/해군이 될 수 없음/.test(lockReason({title:t})||"");
  o.gov={};for(const r of [L,T]){const a=o.gov[r]=[];grown(r);
   a.push(["해군에 지원한다","해군에 입대한다","해군에 들어간다 (소령)","해군 학교에 지원한다","독립 해군에 지원한다","추천서를 들고 해군에 입대한다","어릴 적 꿈대로 해군 학교에 간다"].every(locked),["해적단에 합류한다","해군에 신고한다"].some(locked));
   a.push(adultDreamIds().includes("navy_hero"));p.age=12;a.push(kidDreamScene().choices.some(c=>/해군/.test(c.title)));
   grown(r);setCareer("해군","해군");a.push(p.status);grown(r);setCareer("사이퍼 폴","사이퍼 폴");a.push(p.status);grown(r);setCareer("의사","민간인");a.push(p.job);}
  // 11) 사는 곳·겪은 일·신분에 맞는 사건과 글
  const can=id=>S.ok(S.BY[id],p),body=id=>S.scene(S.BY[id],true).body;o.fit={};
  grown(L);o.fit.lab=[/^다시/.test(body("l2_lab")),(p.flags.srace.labbed=9,/^다시/.test(body("l2_lab")))];
  grown(L,()=>place("꽃의 도읍"));o.fit.report=[/드나들지 못하는/.test(body("l2_report"))];place("로그타운");o.fit.report.push(/드나들지 못하는/.test(body("l2_report")));p.status="해군";o.fit.report.push(can("l2_report"));
  o.fit.ape=["쿠라이가나 섬","꽃의 도읍","엔젤 아일랜드"].map(n=>{grown(L);p.age=7;place(n);return [can("l_ape"),can("l_sword")];});
  grown(G);o.fit.pier=[/엘바프/.test(body("a2_pier")),can("a2_pier")];place("유바");o.fit.pier.push(can("a2_pier"));place("로그타운");p.status="해군";o.fit.pier.push(can("a2_blood"));
  grown(G);p.age=7;S.BY.a_break.choices[0][2].fn();o.fit.friend=p.npcs.filter(n=>n.role==="친구").pop().age===realAge();
  grown(T,()=>place("로그타운"));p.flags.srace.eye=12;p.age=50;o.fit.eye=[can("t2_stone")];p.flags.srace.eyeShut=50;o.fit.eye.push(can("t2_stone"),can("t2_captain"),can("t2_gov"),can("t2_late"));
  grown(T);p.age=11;p.flags.srace.eye=11;o.fit.after=[can("t_scrawl"),can("t_awake")];
  {const w=worldFreed;try{worldFreed=()=>true;grown(T);p.flags.srace.eye=12;o.fit.freed=[can("t2_auction")];p.age=14;o.fit.freed.push(can("t_suits"));grown(L);p.age=10;o.fit.freed.push(can("l_ship"),can("l_lantern"));}finally{worldFreed=w;}}
  }catch(e){o.fatal=e.stack;}
  return o;
 }).catch(e=>({fatal:String(e)}));
 if(process.argv.includes("--dump"))console.log(JSON.stringify(R,null,1));
 assert.ok(!R.fatal,R.fatal);assert.deepEqual(errors,[]);assert.deepEqual(R.text,[]);assert.deepEqual(R.err,[]);
 const OUTSIDE=["꽃의 도읍","에비스 마을","쿠리","엘바프","엘바프 항구","홀케이크 아일랜드","엔젤 아일랜드","조우","뉴하프만 왕국","바르티고","메르베유","쿠라이가나 섬"];
 for(const x of R.rate)assert.ok(x>.0015&&x<.005,"출생 확률 "+R.rate);
 assert.deepEqual(R.sea,[["삼안족"],["고대 거인족","루나리아족","삼안족"]]);
 for(const [r,a] of Object.entries(R.birth))for(const b of a){assert.equal(b[0],r);
  if(r==="고대 거인족"){assert.equal(b[1],"엘바프");assert.equal(b[2],"왕족");assert.ok(b[4]>=24&&b[4]<=34&&b[6]>20000);}
  if(r==="루나리아족"){assert.ok(OUTSIDE.includes(b[1]),b[1]);assert.equal(b[2],"숨어 사는 가정");assert.ok(b[4]>=14&&b[4]<=24&&b[5]>=82);}
  if(r==="삼안족")assert.ok(b[1]!=="쿠라이가나 섬"&&b[1]!=="성지 마리조아");}
 assert.deepEqual(R.scale,[3,1,1,30]);
 for(const [r,c] of Object.entries(R.child)){const min={"고대 거인족":.75,"삼안족":.6,"루나리아족":.75}[r];
  console.log(r,"전용",(c.own/c.all*100).toFixed(0)+"%","한 해",(c.all/c.lives/15).toFixed(2)+"건","빈 해",(c.empty/c.lives).toFixed(1),"연구소",c.labs,"개안",c.opened,"킹",c.king,"종족 기술",c.moves+"/"+c.lives,JSON.stringify(c.bad));
  assert.ok(c.own/c.all>=min,r+" 전용 비율 "+c.own/c.all);assert.deepEqual(c.restoreBad,[]);assert.ok(c.empty/c.lives<1.5,r+" 빈 해");assert.equal(c.labForeign,0);}
 assert.equal(R.child["삼안족"].opened,30);assert.ok(R.child["루나리아족"].labs>=3);assert.ok(R.child["루나리아족"].king>=20);assert.ok(R.child["고대 거인족"].moves>=25);
 assert.equal(R.lab[0],"펑크 해저드");assert.equal(R.lab[1],true);assert.ok(R.lab[2].length>0&&R.lab[2].every(x=>/^lab_/.test(x)));
 assert.equal(R.out[0],R.out[4]);assert.ok(OUTSIDE.includes(R.out[0]));assert.equal(R.out[2],false);assert.ok(R.out[1]===11);assert.ok(R.flow.some(x=>/lab_fire/.test(x)));assert.equal(R.out[3],true);
 assert.deepEqual(R.glass,["srace_lab_glass",true,true]);assert.deepEqual(R.flow.map(x=>x.replace(/^\d+/,"")),["lab_test","lab_child","lab_kind","lab_break","lab_fire"]);
 for(const [r,lab,t] of R.tags)assert.equal(t,r==="루나리아족"&&!lab?"Outskirts":r==="고대 거인족"?"Aurust Castle":"",r);
 assert.deepEqual(R.teen,[false,true]);
 for(const [r,a] of Object.entries(R.adult)){assert.ok(a[0].length>=6,r+a[0]);assert.equal(new Set(a[0]).size,a[0].length);assert.ok(a[1]>=2);assert.equal(a[2],r!=="고대 거인족",r+" 어른 기술");}
 assert.deepEqual(R.adultLab,["srace_l2_lab",true,true]);
 assert.equal(R.king[0],"king");assert.deepEqual(R.king[1],[["루나리아족",92,true]]);assert.equal(R.king[2],"king");
 assert.deepEqual(R.no,[null,null,null,null,null]);
 assert.deepEqual(R.legacy.map(a=>a[0]),["고대 거인족","삼안족","루나리아족"]);assert.deepEqual(R.legacy[0].slice(1),["엘바프","왕족"]);assert.ok(OUTSIDE.includes(R.legacy[2][1]));assert.equal(R.legacy[2][2],"숨어 사는 가정");
 assert.deepEqual(R.fight,[[7,2,.92],[1,3,1],[5,3,.85]]);
 assert.deepEqual(R.gov,{"루나리아족":[true,false,false,false,"민간인","민간인","의사"],"삼안족":[false,false,true,true,"해군","사이퍼 폴","의사"]});
 assert.deepEqual(R.fit,{lab:[false,true],report:[true,false,false],ape:[[true,false],[false,true],[false,true]],pier:[true,true,false,false],friend:true,eye:[true,false,false,false,false],after:[false,false],freed:[false,false,false,false]});
 console.log("PASS special races");await browser.close();
})().catch(e=>{console.error(e.message||e);process.exit(1);});
