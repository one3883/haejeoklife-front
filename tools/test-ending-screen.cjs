/* 결과 화면: 다음 인생 버튼이 첫 화면에 보이는지, 백 세 잔치 뒤에 다른 사건이 이어지지 않는지 */
const assert=require("node:assert/strict"),path=require("node:path"),{chromium}=require("playwright");
(async()=>{
 const browser=await chromium.launch(),url="file://"+path.resolve(__dirname,"../index.html");
 const open=async(width,height)=>{const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on("pageerror",e=>errors.push(e.message));await page.route(/^https?:/,r=>r.abort());await page.goto(url);
  await page.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};
   window.start=()=>{do{document.getElementById("family").value="평범한 가정";document.getElementById("race").value="인간";begin();}while(p.status!=="민간인"||p.flags.deathCause);setAutoPlay(false);stopClock();};
   window.end=mode=>{start();p.age=60;p.job="어부";
    if(mode==="kid"){const k=makeNpc({role:"자녀",age:25,job:"어부",race:"인간"});Object.assign(k,{name:"루나",metAge:35,alive:true});if(!p.npcs.includes(k))p.npcs.push(k);}
    if(mode==="revive"){p.fruit="부활부활 열매";p.fruits=["부활부활 열매"];}
    p.health=0;p.flags.deathCause={type:"전투 사망",detail:"해적과의 전투",unavoidable:true};die();};});
  return {page,errors};};
 const screen=async([width,height])=>{const {page,errors}=await open(width,height);
  for(const [mode,main,extra] of [["plain","새로운 인생 시작하기",/^가지 않은 길/],["kid","새로운 인생 시작하기",/^자녀로 이어 살기/],["revive","부활하기 (1회 남음)",/^부활하지 않고/]]){
   await page.evaluate(m=>end(m),mode);await page.waitForTimeout(1200);
   const r=await page.evaluate(()=>{const q=[...document.querySelectorAll("#nextLife button")],m=q[0].getBoundingClientRect();return {labels:q.map(b=>b.textContent),top:m.top,bottom:m.bottom,h:innerHeight,wide:document.documentElement.scrollWidth<=innerWidth,order:[...document.querySelector("#choices").children].map(e=>e.id||"b")};});
   assert.equal(r.labels[0],main);assert.ok(r.labels.some(t=>extra.test(t)),r.labels.join());assert.ok(r.top>=0&&r.bottom<r.h*.6,`${width} ${mode} ${r.top}~${r.bottom}`);assert.ok(r.wide);
   if(mode!=="revive")assert.deepEqual(r.order.slice(0,2),["b","untakenRoads"]);
  }
  // 부활을 고르지 않으면 같은 자리에 새 인생 버튼이 나온다
  await page.click("#nextLife button:nth-child(2)");assert.equal(await page.textContent("#nextLife button"),"새로운 인생 시작하기");
  await Promise.all([page.waitForNavigation(),page.click("#nextLife button")]);
  assert.deepEqual(errors,[]);await page.close();};
 const century=async()=>{const {page,errors}=await open(900,800);
  const r=await page.evaluate(()=>{const out=[];
   for(let n=0;n<8;n++){start();p.age=99;p.health=95;p.job="어부";p.seenScenes={};
    const seen=[];let party=-1,guard=0;p.age=100;scenes=[];buildResumableYear();sceneIndex=0;
    // 잔치가 맨 앞에 와도 마지막으로 밀려야 한다
    const i=scenes.findIndex(s=>s?.key==="saga_centenary");if(i>0)scenes.unshift(...scenes.splice(i,1));const planned=scenes.length;
    showScene();
    while(!finished&&guard++<200){const x=scenes[sceneIndex];if(p.flags.pendingDeath){finishScene();continue;}p.health=Math.max(p.health,60);
     if(x&&seen.at(-1)!==x){seen.push(x);if(x.key==="saga_centenary")party=seen.length;}
     if(p.age!==100)break;delete p.flags.voyageStop;x?._skip;finishScene();}
    out.push({i,planned,party,total:seen.length,finished,age:p.age,cause:p.flags.deathCause?.type,after:seen.slice(party).map(s=>s.key)});}
   return out;});
  for(const x of r){assert.ok(x.i>=0,JSON.stringify(x));assert.equal(x.finished,true,JSON.stringify(x));assert.equal(x.age,100);assert.equal(x.party,x.total,"잔치 뒤 사건: "+JSON.stringify(x));assert.ok(x.total>1,JSON.stringify(x));}
  assert.deepEqual(errors,[]);await page.close();return r.map(x=>x.total);};
 const [, ,n]=await Promise.all([screen([1366,768]),screen([390,844]),century()]);
 await browser.close();console.log("PASS: 다음 인생 버튼 첫 화면 · 백 세 잔치가 마지막 사건 (100세 사건 수 "+n.join("/")+")");
})().catch(e=>{console.error(e);process.exit(1);});
