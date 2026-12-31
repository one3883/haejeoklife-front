// 사인 표시·해적의 복수·건강 경고 검수: node tools/test-death-cause.cjs [--shot 폴더]
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP playwright 없음");process.exit(0);}
const shot=process.argv[2]==="--shot"?process.argv[3]:null;
(async()=>{
 const b=await chromium.launch(),g=await b.newPage({viewport:{width:390,height:844}}),errs=[];
 g.on("pageerror",e=>errs.push(String(e)));g.on("dialog",d=>d.accept());
 await g.route(/^https?:/,r=>r.abort());
 await g.goto(pathToFileURL(path.join(__dirname,"..","index.html")).href);await g.waitForFunction(()=>window.LifeStakes&&window.DailyReward);
 await g.evaluate(()=>{
  window.life=(o={})=>{for(let i=0;i<20;i++){localStorage.removeItem(SAVE_KEY);finished=false;begin();stopClock();if(!finished&&!p.flags.pendingDeath)break;}
   Object.assign(p,{age:30,health:80,happiness:50,status:"민간인",job:"농부",money:5000000,fruit:null,extraFruits:[],race:"인간",place:places.find(x=>x.name==="후샤 마을")},o);
   p.flags={};scenes=[];sceneIndex=0;awaiting=false;lifeYearReplay=null;};
  window.play=s=>{scenes=[s];sceneIndex=0;showScene();stopClock();};
  window.pick=t=>{const e=[...document.querySelectorAll("#choices button")].find(x=>x.textContent.includes(t));if(!e)throw Error("선택지 없음 "+t);e.click();stopClock();};
  window.revenge=()=>{const m=callbackMemory();m.seeds={healed_pirate:{age:15,name:"토마",choice:1}};m.resolved={};const r=Math.random;try{Math.random=()=>0;return callbackScene();}finally{Math.random=r;}};
 });
 // 1. 선택으로 건강이 0이 되면 그 사건이 사인이다. 전투가 아닌데 무기나 패기를 덧붙이지 않는다
 const cause=await g.evaluate(()=>{const o=[];for(const title of ["무너지는 갱도","해적의 습격 연습"])for(const choices of [true,false]){life({health:5});
   play(choices?{key:"t_x",title,body:"본문",choices:[{title:"끝까지 버틴다",desc:"",run:()=>{p.health-=40;}}]}:{key:"t_x",title,body:"본문",choices:null,effect:()=>{p.health-=40;},summary:"다침"});
   if(choices)pick("끝까지");else finishScene();
   const c=p.flags.pendingDeath;const crisis=document.getElementById("scene").textContent;die();o.push({title,choices,type:c?.type,detail:c?.detail,crisis,end:document.getElementById("scene").textContent,finished});}return o;});
 for(const c of cause){assert.equal(c.type,`'${c.title}' 사건의 여파`);assert.ok(c.detail.includes(c.title));assert.equal(c.detail.includes("'끝까지 버틴다'를 고른 뒤"),c.choices);
  assert.doesNotMatch(c.detail,/패기|총|칼날|해루석/);assert.ok(c.crisis.includes("위기의 원인: "+c.type));assert.ok(c.end.includes(c.type)&&c.finished);}
 // 2. 사인을 직접 정한 사건은 그대로 두고, 회복한 뒤의 죽음에는 지난 사건을 쓰지 않는다
 const keep=await g.evaluate(()=>{life({health:5});play({key:"t_y",title:"독이 든 잔",body:"",choices:[{title:"마신다",desc:"",run:()=>{p.health=0;p.flags.deathCause={type:"악마의 열매",detail:"정해진 원인"};}}]});pick("마신다");const own=deathDetails().type;
  life({health:5});p.flags.fatalEvent={title:"옛 사건",pick:""};p.health=60;const healed=[...Array(60)].map(()=>deathDetails().type).some(t=>t.includes("옛 사건"));noteFatalEvent("다음 사건");const cleared=!p.flags.fatalEvent;
  life({health:0,status:"해적",job:"해적",age:25});const weak=[...new Set([...Array(200)].map(()=>deathDetails().type))];
  life({health:60,status:"해적",job:"해적",age:25});const roll=new Set([...Array(300)].map(()=>deathDetails().type)).size;
  return {own,healed,cleared,weak,roll};});
 assert.equal(keep.own,"악마의 열매");assert.equal(keep.healed,false);assert.ok(keep.cleared);assert.ok(keep.weak.every(t=>/^(병|질병|돌림병|노환)$/.test(t)),keep.weak.join());assert.ok(keep.roll>=4,"사망 추첨의 사인은 그대로");
 // 거인족처럼 나이 표기가 길어도 사건 제목만 남는다
 const giant=await g.evaluate(()=>{life({health:5,race:"거인족"});play({key:"t_z",title:"무너지는 갱도",body:"",choices:[{title:"버틴다",desc:"",run:()=>{p.health=0;}}]});pick("버틴다");return p.flags.pendingDeath?.type;});
 assert.equal(giant,"'무너지는 갱도' 사건의 여파");
 // 3. 새로고침해도 마지막 사건을 잊지 않는다. 도감에는 한 칸으로 모인다
 const saved=await g.evaluate(()=>{life({health:0});p.flags.fatalEvent={title:"무너지는 갱도",pick:""};const q=JSON.parse(JSON.stringify(p));p=q;return deathDetails();});
 assert.match(saved.type,/무너지는 갱도/);
 // 4. 해적의 복수: 선택지 셋, 어떤 건강에서도 이 사건만으로 죽지 않는다
 const rev=await g.evaluate(()=>{const o=[];for(const health of [1,8,10,20,30,90])for(const i of [0,1,2]){life({health});const s=revenge();const before={h:p.health,m:p.money,hp:p.happiness,c:p.combat,r:p.relationship};s.choices[i].run();normalize();
   o.push({key:s.key,title:s.title,body:s.body,i,health,after:p.health,dm:p.money-before.m,dh:p.happiness-before.hp,dc:p.combat-before.c,dr:p.relationship-before.r,again:s.callbackValid(),flags:Object.keys(p.flags).filter(k=>/^f_scar/.test(k)),log:p.history[0],n:s.choices.map(c=>[c.title,c.desc])});}
  life({money:0});const s=revenge();return {o,poor:s.choices.map(c=>!!lockReason(c))};});
 for(const r of rev.o){assert.equal(r.key,"callback_pay_healed_pirate");assert.equal(r.title,"해적의 복수");assert.equal(r.n.length,3);assert.ok(r.after>0);assert.equal(r.after,r.i===0?Math.min(r.health,Math.max(10,r.health-15)):r.health);assert.equal(r.again,false);assert.equal(r.flags.length,1);
  assert.ok(r.body.length>=100&&r.body.length<=200,"본문 "+r.body.length);for(const [t,d] of r.n){assert.ok(t.length>=4&&t.length<=16&&/다$/.test(t),t);assert.ok(d.length<=25,d);}
  if(r.i===0)assert.equal(r.dc,4);if(r.i===1)assert.ok(r.dm<0&&r.dh===-6);if(r.i===2)assert.ok(r.dm<0&&r.dr===5);}
 assert.deepEqual(rev.poor,[false,false,true]);
 // 다른 회수 사건의 선택지는 예전 그대로다
 const others=await g.evaluate(()=>{const out=[];for(const id of ["hungry_child","runaway_slave","old_map","tavern_tab"])for(const choice of [0,1]){for(const st of ["해적","해군","민간인"]){life({status:st,job:st==="민간인"?"농부":st,age:50});const m=callbackMemory();m.seeds={[id]:{age:8,name:"토마",choice}};m.resolved={};const r=Math.random;Math.random=()=>0;let s;try{s=callbackScene();}finally{Math.random=r;}if(s?.choices&&/pay/.test(s.key))for(const c of s.choices){if(typeof c.title!=="string"||typeof c.desc!=="string")out.push([id,choice,st]);c.run();}}}return out;});
 assert.deepEqual(others,[]);
 // 5. 건강 경고: 30 미만과 15 미만에만, 죽었거나 갇혔을 때는 없다
 const warn=await g.evaluate(()=>[100,30,29,15,14,1].map(h=>{life({health:h});render();const e=document.getElementById("healthWarn");return e.hidden?0:/위태/.test(e.textContent)?2:1;}));
 assert.deepEqual(warn,[0,0,1,1,2,2]);
 assert.deepEqual(await g.evaluate(()=>{life({health:10});p.flags.impelDown={level:1};const a=healthWarning();delete p.flags.impelDown;p.story={mode:"x"};const c=healthWarning();delete p.story;finished=true;const d=healthWarning();finished=false;return [a,c,d];}),["","",""]);
 // 6. 사망 추첨 확률은 바뀌지 않는다
 const risk=await g.evaluate(()=>{life();Object.assign(p,{age:25,relationship:50,npcs:[],traits:{},ship:null,sea:"이스트 블루",abilities:[],haki:[],difficulty:"normal"});return [100,55,20,10].map(h=>{p.health=h;return +(deathRisk()*100).toFixed(2);});});
 assert.deepEqual(risk,[0.12,0.15,2.65,8]);
 if(shot){await g.evaluate(()=>{life({health:20});play(revenge());render();document.getElementById("healthWarn").scrollIntoView({block:"start"});scrollBy(0,-120);});await g.screenshot({path:path.join(shot,"revenge.png")});
  await g.evaluate(()=>{life({health:5});play({key:"t_x",title:"무너지는 갱도",body:"본문",choices:[{title:"끝까지 버틴다",desc:"",run:()=>{p.health-=40;}}]});pick("끝까지");});await g.screenshot({path:path.join(shot,"crisis.png")});}
 assert.deepEqual(errs,[]);await b.close();console.log("PASS death cause");
})().catch(e=>{console.error(e);process.exit(1);});
