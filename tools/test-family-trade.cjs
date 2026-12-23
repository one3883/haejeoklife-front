/* node tools/test-family-trade.cjs
 * 가업 잇기(family-trade.js): "어른이 되기 전"의 선택지가 집안에 맞는지, 직업·고향·가족 관계·대가, 5년 뒤 갈림길과 복원,
 * 물려받을 일이 없는 집안과 원작 인물 제외, 빅맘 해적단의 승진 상한을 실제 index.html에서 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="warning"&&/Family trade/.test(m.text()))errors.push(m.text());});
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const o={jobs:{},none:{},fork:[],text:[]};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   const F=FamilyTrade,el=id=>document.getElementById(id),titles=Object.values(F.T).map(t=>t.title);
   const start=(fam,occ)=>{el("race").value="인간";el("family").value=fam;updatePlaceOptions();for(let i=0;i<20;i++){begin();try{setAutoPlay(false);}catch{}stopClock?.();if(!p.flags.deathCause&&p.status==="민간인"&&p.family===fam)break;}
    p.health=90;p.happiness=60;p.relationship=50;p.age=15;if(occ)p.parentProfile={...p.parentProfile,occupation:occ};};
   const pickOf=()=>comingOfAge().choices.filter(c=>titles.includes(c.title));
   const cases=[["농가"],["어부 가정"],["상인 가문"],["평범한 가정","상점 직원"],["평범한 가정","어부"],["평범한 가정","숙련공"],["넉넉한 가정","상점 주인"],["넉넉한 가정","선박 기술자"],["넉넉한 가정","의사"],["해군 가족"],["해적 가족"],["샬롯 패밀리"]];
   const texts=(k,t,b,cs)=>{if(t.length<4||t.length>14)o.text.push(k+" 제목 "+t.length);if(b.length<100||b.length>200)o.text.push(k+" 본문 "+b.length);for(const c of cs){if(c.title.length<4||c.title.length>17||!/다$/.test(c.title))o.text.push(k+" 선택지 "+c.title);if(c.desc.length>25||/\d/.test(c.desc))o.text.push(k+" 설명 "+c.desc);}};
   for(const [fam,occ] of cases){
    const id=fam+(occ?"/"+occ:"");
    start(fam,occ);p.place=places.find(x=>x.name==="로그타운");p.sea=p.place.sea; // 다른 섬에서 자란 뒤 물려받으면 고향으로
    const c=pickOf(),before={hp:p.happiness,rel:p.relationship,sk:{...p.kid?.skills}},kinRel=p.npcs.filter(n=>n.role==="부모").map(n=>n.rel);
    const lock=lockReason(c[0]);c[0].run();
    o.jobs[id]=[c.length,c[0].title,p.job,p.status,p.place===p.birthPlace||(["오하라","플레반스"].includes(p.birthPlace.name)&&p.place.name==="로그타운"),lock||null,p.happiness-before.hp,p.relationship-before.rel>0,p.npcs.filter(n=>n.role==="부모").every((n,i)=>n.rel>=kinRel[i]),comingOfAge().choices.filter(q=>titles.includes(q.title)).length];
    if(fam==="샬롯 패밀리")o.crew=[p.crew,!!p.vessel,p.bounty];
    // 갈림길: 세 선택지 모두
    const snap={job:p.job,status:p.status,crew:p.crew};
    for(let i=0;i<3;i++){
     if(i){start(fam,occ);pickOf()[0].run();}
     p.age=19;const early=!!F.fork();p.age=20;p.health=90;p.money=5e6;scenes=[];buildExtraScenes();const list=scenes.filter(s=>s?.key==="ftr_fork"),s=list[0];
     if(!s){o.fork.push([id,i,"없음"]);continue;}
     texts(id,s.title,s.body,s.choices);
     const st=()=>[p.health,p.happiness,p.knowledge,p.relationship,p.money,p.standing?.[standingKey()]||0,p.combat,p.reputation],a=st(),q=F.restore("ftr_fork"),lk=lockReason(s.choices[i])||null;
     const fit=!!fitScene(s);s.choices[i].run();const b=st();
     o.fork.push([id,i,early,list.length,q.body===s.body&&fit&&!lk,b.some((v,k)=>v<a[k]),b.some((v,k)=>v>a[k]),!!F.fork(),p.job]);
    }}
   // 많이 도운 아이는 덜 아쉽다
   o.help=[0,2,4].map(n=>{start("농가");p.flags.familyWorkYears=n;p.history=[];delete p.flags.familyHelpYears;delete p.flags.f_school_family_work;const h=p.happiness;pickOf()[0].run();return p.happiness-h;});
   start("농가");p.age=14;p.focus="가족·가업 돕기";focusOptions()[p.focus].effect();o.focus=p.flags.familyHelpYears;
   for(const fam of ["고아원","가난한 가정","귀족 가문","왕족"]){start(fam);o.none[fam]=pickOf().length;}
   el("race").value="인간";el("family").value="random";CanonLife.setPending("zoro");begin();stopClock?.();p.age=15;p.family="농가";o.none.canon=pickOf().length;
   // 어머니의 해적단에서는 선장으로 승진하지 않는다
   start("샬롯 패밀리");pickOf()[0].run();p.age=45;p.careerStartAge=15;p.rankLevel=2;p.flags.rankPromotionAge=16;p.combat=100;p.knowledge=100;p.standing={...p.standing,[standingKey()]:100};
   const a=promotionReady();p.rankLevel=3;const b=promotionReady();p.crew="붉은 돛단배";o.cap=[a,b,promotionReady()];
   // 직업이 바뀌었으면 갈림길이 없다
   start("농가");pickOf()[0].run();p.age=20;setCareer("선원","민간인");o.changed=F.fork();
   // 실제 15세 한 해에 나온다
   o.year=0;for(let i=0;i<40;i++){start("어부 가정");buildYearScenes();if(scenes.some(s=>s?.title==="어른이 되기 전"&&s.choices.some(c=>c.title===F.T.fish.title)))o.year++;}
  }catch(e){o.fatal=e.stack;}
  return o;
 }).catch(e=>({fatal:String(e)}));
 await browser.close();
 if(process.argv.includes("--dump"))console.log(JSON.stringify(R));
 assert.ok(!R.fatal,R.fatal);assert.deepEqual(errors,[]);assert.deepEqual([...new Set(R.text)],[]);
 const want={"농가":"농부","어부 가정":"어부","상인 가문":"상인","평범한 가정/상점 직원":"상점 점원","평범한 가정/어부":"어부","평범한 가정/숙련공":"조선공","넉넉한 가정/상점 주인":"상점 점원","넉넉한 가정/선박 기술자":"조선공","넉넉한 가정/의사":"의사 견습","해군 가족":"해군 후보생","해적 가족":"해적","샬롯 패밀리":"해적"};
 for(const [k,job] of Object.entries(want)){const v=R.jobs[k];assert.equal(v[0],1,k);assert.equal(v[2],job,k);assert.equal(v[5],null,k);assert.ok(v[6]<0&&v[7]&&v[8],k+" "+v);assert.equal(v[9],0,k);if(v[3]==="민간인")assert.equal(v[4],true,k+" 고향");}
 assert.deepEqual(R.crew,["빅맘 해적단",true,0]);
 assert.equal(R.fork.length,36);for(const f of R.fork)assert.deepEqual(f.slice(2,8),[false,1,true,true,true,false],f.join());
 assert.deepEqual(R.help,[-8,-5,-3]);assert.equal(R.focus,1);for(const [k,n] of Object.entries(R.none))assert.equal(n,0,k);
 assert.deepEqual(R.cap,[true,false,true]);assert.equal(R.changed,null);assert.equal(R.year,40);
 console.log("PASS family trade",JSON.stringify(Object.fromEntries(Object.entries(R.jobs).map(([k,v])=>[k,v[1]]))));
})().catch(e=>{console.error(e.message||e);process.exit(1);});
