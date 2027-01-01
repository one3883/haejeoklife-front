/* node tools/test-eternal-life.cjs
 * 불사의 삶(eternal-life.js): 글 길이, 1년씩 흐르는 시간, 120세 결투, 사람마다 다른 갈림길, 세 길의 모든 사건과 결말, 저장 복원, 예전 저장, 이무 본인. SHOT=폴더 */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const errs=[];
 const open=async()=>{const g=await(await b.newContext({viewport:{width:390,height:844}})).newPage();g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 await g.evaluate(()=>{setTacOn(false);
  window.T={
   start(age=100,level=3,who){clearSave();if(who)CanonLife.setPending(who);begin();setAutoPlay(false);stopClock();
    Object.assign(p,{age,status:"천룡인",health:100,combat:90,knowledge:70,relationship:60});p.place=MARIJOA;setCareer("천룡인","천룡인");HolyKnights.promote(p,level);p.fruit=null;p.extraFruits=[];
    for(const e of CANON_EVENTS)p.canonSeen[e.id]=30;p.flags.dreamAsked=true;if(p.flags.pendingDeath||p.flags.deathCause)window.BORN_DEAD=(window.BORN_DEAD||0)+1;delete p.flags.pendingDeath;delete p.flags.deathCause;scenes=[];sceneIndex=0;finished=false;$("setup").style.display="none";$("game").style.display="";},
   // 한 해를 실제 진행 함수로 보낸다. choose(장면)이 고를 선택지 번호를 준다
   year(choose,only){const log=[];newYear();if(only){scenes=scenes.filter(s=>/^etn_/.test(s?.key));sceneIndex=0;if(scenes.length)showScene();}let n=0;
    while(!finished&&n++<60){const s=scenes[sceneIndex];if(!s)break;
     log.push([p.age,s.key,s.title]);
     if(s.choices){const i=choose(s);const btn=[...document.querySelectorAll("#choices button")].find(x=>x.textContent.includes(s.choices[i].title));if(!btn)throw Error("단추 없음 "+s.key+" / "+s.choices[i].title);btn.click();}
     if(finished)break;
     if(typeof showResult==="function"&&scenes[sceneIndex]===s){finishScene();}
    }return log;},
  };
 });return g;};
 const [g,...more]=await Promise.all([0,1,2,3,4,5].map(open));
 const r=await g.evaluate(()=>{
  const E=EternalLife,o={text:[],dom:[],plain:0,all:0},CH=["hap","rel","know","rep","com","st","tr","prep"];
  const okT=(t,w)=>{if(t.length<4||t.length>14)o.text.push([w,"제목",t.length,t]);};
  const okB=(t,w)=>{if(t.length<100||t.length>200)o.text.push([w,"본문",t.length]);if((t.match(/"/g)||[]).length>2)o.text.push([w,"대사"]);};
  const val=(c,k)=>k==="pay"?-(c.e.pay||0):c.e[k]||0;
  const okC=(c,w)=>{o.all++;if(c.e.mem||c.e.mark||c.e.prep)o.plain++;
   if(!/다$/.test(c.title)||c.title.length<4||c.title.length>16)o.text.push([w,"선택지",c.title.length,c.title]);
   if(c.desc.length>25||/\d/.test(c.desc))o.text.push([w,"설명",c.desc.length,c.desc]);
   if(c.log.length>40||![10,16].includes((c.log.charCodeAt(c.log.length-1)-0xac00)%28))o.text.push([w,"기록",c.log]);
   if((c.e.mem||"").length>20)o.text.push([w,"추억",c.e.mem]);};
  const pair=(a,b,w)=>{okC(a,w);okC(b,w);const K=[...CH,"pay"];for(const [x,y] of [[a,b],[b,a]])if(K.every(k=>val(x,k)>=val(y,k)))o.dom.push([w,x.title]);
   if(![a,b].some(c=>K.some(k=>val(c,k)<0)))o.dom.push([w,"대가 없음"]);};
  for(const [k,d] of Object.entries(E.DECADE)){okT(d[0],k);okB(d[1],k);pair(d[2],d[3],k);}
  const titles=[];
  for(const [k,x] of Object.entries(E.R))for(const d of [x.start,...x.mid,x.final,x.gate,x.throne,x.free].filter(Boolean)){const w=k+"/"+d.id;okT(d.title,w);okB(d.body,w);for(const a of d.alt||[])okB(a[1],w+"+");if(d.a)pair(d.a,d.b,w);titles.push(d.title);}
  o.dup=titles.filter((t,i)=>titles.indexOf(t)!==i);
  // 갈림길의 나이와 이야기 길이는 사람마다 다르다
  const ages=[];for(let i=0;i<60;i++){const q={name:"사람"+i,gender:"남성",history:["a"+i],flags:{}};ages.push(E.state(q).cross);}
  o.cross=[Math.min(...ages),Math.max(...ages),new Set(ages).size];
  // 결투: 120세부터, 여러 해를 합친 확률
  o.duel=[nobleDuelAnnualChance(119),nobleDuelAnnualChance(120),nobleDuelAnnualChance(140),nobleDuelAnnualChance(140,10)];
  yearTune=13;o.duelOld=[nobleDuelAnnualChance(149),nobleDuelAnnualChance(150)];yearTune=YEAR_TUNE;
  // 100세 전에는 그대로
  T.start(150);EternalLife.state(p).cross=200;buildYearScenes();{const s=scenes.find(x=>/^etn_/.test(x.key));o.chips=[impactChips(s.choices[0]).length,impactChips(s.choices[1]).length];}
  T.start(98);newYear();o.y99=[p.age,scenes.some(s=>/^etn_/.test(s?.key))];
  return o;
 });
 console.log(JSON.stringify(r));
 assert.deepEqual(r.text,[]);assert.deepEqual(r.dom,[]);assert.deepEqual(r.dup,[]);
 assert.ok(r.plain/r.all>=.4,"지속 효과 "+r.plain+"/"+r.all);
 assert.ok(r.cross[0]>=125&&r.cross[1]<=170&&r.cross[2]>20);
 assert.equal(r.duel[0],0);assert.ok(r.duel[1]>0&&r.duel[3]>r.duel[2]*5);assert.equal(r.duelOld[0],0);assert.ok(r.duelOld[1]>0);
 assert.deepEqual(r.y99,[99,false]);assert.ok(r.chips.every(n=>n>=2),"효과 표시 "+r.chips);

 // 실제 진행: 길마다 여러 인생. 결투는 따로 보므로 막는다
 const play=part=>more[part].evaluate(part=>{
  const out=[],D=nobleDuelScene,B=battle;nobleDuelScene=()=>null;
  const ROUTES=["rest","rebel","stay"];
  for(let i=0;i<72;i++){if(i%5!==part)continue;
   const route=ROUTES[i%3],level=i%2?5:3,who=i>=66?"imu":undefined;
   T.start(100,level,who);p.name="시험"+i;p.age=EternalLife.state(p).cross-4-i%9;if(who){p.flags.cl_imuThrone=true;p.flags.cl_imuReign=60;}
   let flip=i>>1;const log=[];
   battle=function(a){return B.call(this,a);};
   const R=Math.random;let win=i%5!==4;
   const choose=s=>{
    if(s.key==="etn_cross"){const w={rest:"내려놓",rebel:"맞서",stay:"영원히"}[route];const k=s.choices.findIndex(c=>c.title.includes(w));return k<0?0:k;}
    if(s.key==="etn_rebel_throne")return i%12===10?1:0;
    flip=(flip*7+3)%11;return flip%Math.min(2,s.choices.length);};
   Math.random=()=>win?.001:.999;
   try{for(let y=0;y<40&&!finished;y++){if(p.flags.imuTrust)p.flags.imuTrust.value=80;log.push(...T.year(choose,true));}}finally{Math.random=R;}
   out.push({i,route,level,who,done:finished,age:p.age,title:endingTitle(p.flags.deathCause||{}),cause:p.flags.deathCause?.type,keys:log.map(x=>x[1]),ages:log.map(x=>x[0]),titles:log.filter(x=>/^etn_/.test(x[1])).map(x=>x[2]),text:$("scene").textContent.slice(0,400),head:$("eventTitle").textContent,got:p.flags.eternal.marks,prep:p.flags.eternal.prep});
  }
  nobleDuelScene=D;battle=B;return out;
 },part);
 const runs=(await Promise.all([0,1,2,3,4].map(play))).flat().sort((a,b)=>a.i-b.i);if(process.env.DUMP)console.log(JSON.stringify(runs.filter(x=>x.route==="rebel").slice(0,3),null,1));
 const seen=new Set(runs.flatMap(x=>x.keys)),want=await g.evaluate(()=>[...Object.keys(EternalLife.DECADE).map(k=>"etn_decade_"+k),...Object.entries(EternalLife.R).flatMap(([k,x])=>[x.start,...x.mid,x.final,x.gate,x.throne,x.free].filter(Boolean).map(d=>"etn_"+k+"_"+d.id)),"etn_rebel_form","etn_cross"]);
 for(const x of runs){
  assert.ok(x.done,"끝나지 않음 "+JSON.stringify(x));
  assert.equal(new Set(x.titles).size,x.titles.length,"같은 제목 "+x.titles);
  assert.ok(x.keys.filter(k=>!/^(?:etn_|battle_)/.test(k)).length===0,"다른 사건 "+x.keys);
  const at=x.keys.indexOf("etn_cross"),years=new Set(x.ages.slice(at+1)).size;
  assert.ok(at>=1&&x.ages[at]>=125&&x.ages[at]<=170,"갈림길 "+x.ages[at]);assert.ok(years>=3,"길이 "+years);
  x.years=years;x.cross=x.ages[at];
 }
 console.log(runs.map(x=>`${x.i} ${x.who||x.level} ${x.route} 갈림길${x.cross} ${x.years}해 → ${x.age}세 ${x.title} (${x.cause})`).join("\n"));
 const T=(f)=>new Set(runs.filter(f).map(x=>x.title));
 assert.deepEqual([...T(x=>x.route==="stay"&&!x.who)].sort(),["영원한 기사","영원한 오로성"]);
 assert.deepEqual([...T(x=>x.route==="rest"&&!x.who)].sort(),["영원을 내려놓은 기사","영원을 내려놓은 오로성"]);
 for(const t of ["영원의 사슬을 끊은 자","빈 왕좌에 맞선 기사"])assert.ok(T(x=>x.route==="rebel").has(t),t);
 const stay=runs.find(x=>x.title==="영원한 기사");assert.ok(!/사망/.test(stay.text)&&stay.head==="끝나지 않는 삶"||/끝나지 않는 삶/.test(stay.head),stay.head+stay.text);
 const missing=want.filter(k=>!seen.has(k));console.log("안 나온 사건:",missing);assert.ok(missing.length<=2,missing.join());

 // 예전 저장(180세, eternal 없음): 다음 해에 바로 갈림길. 저장 복원: 모든 단계에서 같은 장면
 const old=await g.evaluate(()=>{T.start(180);const D=nobleDuelScene;nobleDuelScene=()=>null;newYear();nobleDuelScene=D;return [p.age,scenes.map(s=>s.key)];});
 assert.equal(old[0],181);assert.equal(old[1][old[1].length-1],"etn_cross");
 const at=async(setup)=>{const a=await g.evaluate(f=>{eval(f);buildResumableYear();showScene();saveGame();return scenes.map(s=>[s.key,s.title,s.body]);},setup);
  await g.reload();const c=await g.evaluate(()=>{loadGame();stopClock();return [scenes.map(s=>[s.key,s.title,s.body]),$("eventTitle").textContent];});assert.deepEqual(c[0],a);assert.ok(c[1].includes(a[0][1])&&!/복구/.test(c[1]),c[1]);return a;};
 const S=`T.start(150,5);`;
 const boot=()=>g.evaluate(()=>{});
 const helper=await g.evaluate(()=>{const s={};for(const k in T)s[k]=T[k].toString();return s;});
 const inject=()=>g.evaluate(h=>{window.T={};for(const k in h)T[k]=eval("({"+h[k]+"})."+k);},helper);
 const marks=[];
 for(const extra of ["p.flags.eternal=null;delete p.flags.eternal;","EternalLife.state(p).cross=200;","Object.assign(EternalLife.state(p),{route:'rest',len:4,story:['begin'],marks:{open:150}});","Object.assign(EternalLife.state(p),{route:'rebel',len:3,story:['begin','archive','wound','shadow'],marks:{ally:150}});","Object.assign(EternalLife.state(p),{route:'rebel',len:1,phase:'form',story:['begin'],marks:{}});","Object.assign(EternalLife.state(p),{route:'stay',len:1,story:['begin','bell'],marks:{}});"]){
  await inject();marks.push((await at(S+extra)).find(x=>/^etn_/.test(x[0]||""))?.[0]);}
 console.log("복원",marks);assert.ok(marks.includes("etn_rebel_gate")&&marks.includes("etn_rebel_form")&&marks.includes("etn_stay_last"));
 // 13판에 저장된 해는 새 규칙이 끼어들지 않는다
 await inject();const legacy=await g.evaluate(()=>{T.start(150,5);yearTune=13;try{buildYearScenes();}finally{yearTune=YEAR_TUNE;}return scenes.some(s=>/^etn_/.test(s?.key));});assert.equal(legacy,false);
 // 100세가 넘어도 한 해에 한 살씩만 먹고, 보통 사건이 그대로 나온다. 영원의 사건은 몇 해에 하나씩 겹치지 않게 나온다
 const lives=await Promise.all(more.slice(0,5).map((g,n)=>g.evaluate(n=>{
  const D=nobleDuelScene,I=window.ImuTrust?.scene;nobleDuelScene=()=>null;const level=n%2?5:3;T.start(99,level,n===4?"imu":undefined);if(n===4)Object.assign(p.flags,{cl_imuThrone:true,cl_imuReign:60});
  p.name="긴삶"+n;EternalLife.state(p).cross=[125,140,155,170,133][n];const log=[],step=[],text=[];
  const choose=s=>{const bs=[...document.querySelectorAll("#choices button")];const ok=s.choices.findIndex(c=>bs.some(b=>!b.disabled&&b.textContent.includes(c.title)));return Math.max(0,ok);};
  // 보통 사건은 나온 것만 적고 고르지 않는다(신분이 바뀌거나 죽어 시험이 끊기지 않게). 영원의 사건은 실제로 고른다
  const cross=EternalLife.state(p).cross;
  while(!finished&&p.age<cross&&step.length<90){const a=p.age;p.health=100;if(p.flags.imuTrust){p.flags.imuTrust.value=80;p.flags.imuTrust.stage="normal";}
   newYear();if(p.age===a)throw Error("나이가 그대로 "+JSON.stringify([a,p.flags.pendingDeath,p.flags.deathCause,shopTimePaused(),window.BORN_DEAD]));step.push(p.age-a);log.push([p.age,scenes.map(s=>s?.key||s?.title)]);text.push(EternalLife.summary(p)+EternalLife.nextText(p));
   for(const s of scenes.filter(s=>/^etn_decade/.test(s?.key)))s.choices[0].run();
   scenes=[];sceneIndex=0;}
  nobleDuelScene=D;return {cross,age:p.age,step,log,text:text.join("")};},n)));
 for(const l of lives){const ev=l.log.flatMap(([a,k])=>k.filter(x=>/^etn_/.test(x)).map(k=>[a,k])),dec=ev.filter(x=>/decade/.test(x[1]));
  assert.ok(l.step.every(n=>n===1),"한 해에 한 살 "+l.step);assert.equal(l.age,l.cross);assert.equal(ev.at(-1)[1],"etn_cross");assert.equal(ev.filter(x=>x[1]==="etn_cross").length,1);
  assert.equal(new Set(dec.map(x=>x[1])).size,dec.length);assert.ok(dec.length>=7,"영원의 사건 "+dec.length);assert.ok(dec.every((x,i)=>!i||x[0]-dec[i-1][0]>=3));
  const plain=l.log.filter(([,k])=>k.some(x=>!/^etn_/.test(x))).length;assert.ok(plain>=l.log.length*.9,"보통 사건 "+plain+"/"+l.log.length);assert.equal(l.text,"");
  console.log("긴 삶",l.cross,l.step.length+"해","영원의 사건",dec.map(x=>x[0]).join(),"보통 사건이 나온 해",plain);}
 // 끝을 생각하면 다음 해에 갈림길. 소환이 걸린 해에는 영원의 사건이 끼어들지 않는다
 const early=await g.evaluate(()=>{const D=nobleDuelScene;nobleDuelScene=()=>null;T.start(110,3);EternalLife.state(p).cross=160;newYear();scenes.find(s=>/^etn_decade/.test(s?.key)).choices[2].run();newYear();nobleDuelScene=D;return [p.age,scenes.at(-1).key];});assert.deepEqual(early,[112,"etn_cross"]);
 const trust=await g.evaluate(()=>{T.start(110,3);EternalLife.state(p).cross=160;const d=ImuTrust.state(p);d.stage="summons";d.nextAge=111;d.value=20;d.lastYear=110;newYear();return [p.age,scenes[0].key,scenes.some(s=>/^etn_/.test(s?.key))];});assert.equal(trust[0],111);assert.match(trust[1],/^imu_trust_summons/);assert.equal(trust[2],false);
 // 10년씩 흐르던 때(14~17판)에 저장된 해는 그때의 사건 하나로 다시 만들고, 다음 해부터 1년씩 흐른다
 const ten=await g.evaluate(()=>{const D=nobleDuelScene;nobleDuelScene=()=>null;T.start(110,5);Object.assign(EternalLife.state(p),{cross:160,jump:10,lost:[],alive:[],seen:["left"]});yearTune=17;try{buildYearScenes();}finally{yearTune=YEAR_TUNE;}const k=scenes.map(s=>s.key);scenes=[];sceneIndex=0;newYear();nobleDuelScene=D;return [k.length,/^etn_decade_/.test(k[0]),p.age,nobleDuelAnnualChance(140,10)>nobleDuelAnnualChance(140)];});assert.deepEqual(ten,[1,true,111,true]);
 if(process.env.SHOT){for(const [n,f] of [["decade","EternalLife.state(p).cross=170;p.flags.eternal.jump=10;p.flags.eternal.lost=['오토','린']"],["cross","EternalLife.state(p).cross=130"],["rebel","Object.assign(EternalLife.state(p),{route:'rebel',len:3,prep:3,phase:'throne',story:['begin'],marks:{}})"]]){await g.evaluate(f=>{T.start(150,5);eval(f);buildResumableYear();showScene();document.querySelector("#eventTitle").scrollIntoView();},f);await g.waitForTimeout(400);await g.screenshot({path:path.join(process.env.SHOT,"etn-"+n+".png")});}}
 await b.close();assert.deepEqual(errs,[]);console.log("OK");
})().catch(e=>{console.error(e);process.exit(1);});
