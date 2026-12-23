/* node tools/test-charlotte-family.cjs
 * 가정환경 '샬롯 패밀리'(charlotte-family.js): 출생지·종족·재산·가족, 글 규칙, 실제 한 해 생성으로 사건과 복원,
 * 와노쿠니 뒤의 어머니, 가족을 적으로 만나지 않는지, 원작 인물(카타쿠리·푸딩)을 실제 index.html에서 본다. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let browser;try{browser=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="warning"&&/Charlotte/.test(m.text()))errors.push(m.text());});
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const R=await page.evaluate(()=>{
  const o={text:[],err:[]};
  try{
   window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};
   const C=CharlotteFamily,el=id=>document.getElementById(id),F=C.FAMILY,KEY=s=>String(sceneKey(s));
   const start=(race="random",fam=F)=>{el("race").value=race;el("family").value=fam;updatePlaceOptions();for(let i=0;i<20;i++){begin();try{setAutoPlay(false);}catch{}stopClock?.();if(!p.flags.deathCause)break;}p.health=90;};
   // 1) 출생
   o.birth=[];for(let i=0;i<25;i++){start();o.birth.push([p.family,p.place.name,p.birthPlace.name,p.money,p.status,C.raceOk(p.race),/^샬롯 ./.test(p.name),p.parents,p.npcs.map(n=>n.name+":"+n.role).join()].join("|"));}
   el("race").value="random";el("family").value=F;updatePlaceOptions();o.ui=[el("birthplace").disabled,el("birthplace").options[0].textContent];
   o.races=["거인족","고대 거인족","루나리아족","버커니어족","삼안족","어인","인간"].map(r=>{el("family").value=F;el("race").value=r;updatePlaceOptions();return el("family").value===F;});
   start("어인");o.fish=[p.race,p.family,p.place.name];
   // 무작위: 홀케이크 아일랜드에서만 드물게
   el("race").value="인간";el("family").value="random";updatePlaceOptions();const opt=[...el("birthplace").options].find(q=>q.textContent.includes(C.HOME));let hit=0;
   for(let i=0;i<600;i++){el("birthplace").value=opt.value;begin();stopClock?.();if(p.family===F)hit++;}
   o.rand=hit;el("birthplace").value="random";
   o.stray=0;for(let i=0;i<300;i++){begin();stopClock?.();if(p.family===F&&p.place.name!==C.HOME)o.stray++;}
   o.canon=[];for(const id of ["katakuri","pudding"]){el("race").value="인간";el("family").value="random";updatePlaceOptions();CanonLife.setPending(id);begin();stopClock?.();p.age=8;o.canon.push([p.name,p.family,p.place.name,p.npcs.filter(n=>n.charlotte).map(n=>n.name).join(),C.offer()]);}
   // 2) 글과 선택지
   const U={h:5,hp:5,r:5,k:3,c:3,rel:4,m:1e9},dims=Object.keys(U),mems=new Set(),bad=(e,m)=>o.text.push(e.id+": "+m);
   for(const e of C.EV){
    if(e.title.length<4||e.title.length>14)bad(e,"제목 "+e.title.length);
    if(e.body.length<100||e.body.length>200)bad(e,"본문 "+e.body.length);
    if(!/니다\.$/.test(e.body)||/\([가-힣]\)|을\(를\)/.test(e.body))bad(e,"본문 문체");
    const L=Array.isArray(e.choices)?e.choices:[["","",e.choices]];
    for(const [t,d,f] of L){
     if(t&&(t.length<4||t.length>17||!/다$/.test(t)))bad(e,"선택지 "+t);
     if(d.length>25||/\d/.test(d))bad(e,"설명 "+d);
     if(!f.log||f.log.length>40||!f.mem||f.mem.length>20||mems.has(f.mem))bad(e,"기록 "+f.mem);
     mems.add(f.mem);
     if(t&&!dims.some(k=>f[k]<0))bad(e,"대가 없음 "+t);
     if(f.h<(e.kid?-8:-10))bad(e,"건강 "+t);
    }
    if(L.length>1)for(const a of L)for(const b of L)if(a!==b&&dims.every(k=>(a[2][k]||0)/U[k]>=(b[2][k]||0)/U[k]-.05))bad(e,"우위 "+a[0]+" > "+b[0]);
   }
   // 3) 어린 시절: 실제 한 해 생성
   const ids={};o.restore=0;o.outsider=[];
   for(let i=0;i<16;i++){start(i%4===3?"삼안족":"인간");const home=p.place;
    for(p.age=1;p.age<16;p.age++){p.health=90;p.place=home;p.sea=home.sea;buildYearScenes();
     for(const s of scenes)if(C.OUTSIDER.test(KEY(s)))o.outsider.push(KEY(s));
     const own=scenes.filter(s=>/^cft_/.test(KEY(s)));if(own.length>1)o.err.push("한 해 둘 이상");
     for(const s of own){const id=KEY(s).slice(4);ids[id]=(ids[id]||0)+1;const q=C.restore(KEY(s));if(!q||q.body!==s.body)o.err.push("복원 "+id);o.restore++;
      if(s.choices)s.choices[i%3].run();else s.effect();
      if(C.restore(KEY(s)))o.err.push("되풀이 "+id);}
    }}
   o.kid=ids;o.kidAll=C.EV.filter(e=>e.kid).map(e=>e.id);
   // 4) 어른
   const sc=seenCanon;let wano=false;seenCanon=id=>id==="wano"?wano:sc(id);
   try{
    o.adult=[];start("인간");p.flags.charlotte={done:{}};p.place=places.find(x=>x.name==="로그타운");p.sea=p.place.sea;p.status="민간인";p.job="상인";
    for(p.age=16;p.age<60;p.age++){p.health=90;wano=p.age>=22;C.sync();const s=C.offer();if(s){o.adult.push([p.age,s.key]);s.choices[0].run();}}
    o.wed=!!npcById(p.spouseId)?.alive;o.dad=p.npcs.filter(n=>n.charlotteFather).map(n=>n.role+n.title);o.mom=C.kin(p,"bigmom")?.job;
    wano=false;start("인간");p.age=25;p.job="해군";p.status="해군";o.navy=["isle","letter","council"].map(id=>C.ok(C.BY[id],p));
    // 5) 가족은 적이 아니다
    const names=["샬롯 카타쿠리","샬롯 크래커","빅맘","빅맘과 빅맘 해적단","마르코"];o.foe=names.map(n=>CanonSD.canEncounter(p,n));p.family="평범한 가정";o.foeOther=names.map(n=>CanonSD.canEncounter(p,n));
    // 6) 다른 집안·노예에게는 나오지 않는다
    o.no=[C.offer()];p.family=F;p.job="노예";o.no.push(C.offer());
    // 가족은 해가 지나도 무작위로 죽지 않고 원작 나이를 따른다
    start("인간");p.age=10;const k=C.kin(p,"katakuri");for(let i=0;i<30;i++)npcTickOnce();
    C.sync();o.age=[k.alive,k.age===canonYear()-1476,p.npcs.filter(n=>n.charlotte&&n.alive).length];
   }finally{seenCanon=sc;}
  }catch(e){o.fatal=e.stack;}
  return o;
 }).catch(e=>({fatal:String(e)}));
 await browser.close();
 if(process.argv.includes("--dump"))console.log(JSON.stringify(R,null,1));
 assert.ok(!R.fatal,R.fatal);assert.deepEqual(errors,[]);assert.deepEqual(R.text,[]);assert.deepEqual(R.err,[]);
 for(const b of R.birth)assert.equal(b,"샬롯 패밀리|홀케이크 아일랜드|홀케이크 아일랜드|9000|민간인|true|true|어머니와 함께|샬롯 링링:부모,샬롯 페로스페로:형제,샬롯 카타쿠리:형제,샬롯 스무디:형제");
 assert.deepEqual(R.ui,[true,"홀케이크 아일랜드 — 출생 고정"]);assert.deepEqual(R.races,[false,false,false,false,true,true,true]);
 assert.deepEqual(R.fish,["어인","샬롯 패밀리","홀케이크 아일랜드"]);assert.ok(R.rand>=10&&R.rand<=60,"무작위 "+R.rand);assert.equal(R.stray,0);
 assert.deepEqual(R.canon,[["샬롯 카타쿠리","샬롯 패밀리","홀케이크 아일랜드","샬롯 링링,샬롯 페로스페로,샬롯 스무디",null],["샬롯 푸딩","샬롯 패밀리","홀케이크 아일랜드","샬롯 링링,샬롯 페로스페로,샬롯 카타쿠리,샬롯 스무디",null]]);
 for(const id of R.kidAll)assert.ok(R.kid[id]>=12,id+" "+R.kid[id]);
 assert.deepEqual(R.outsider,[]);
 assert.deepEqual(R.adult.map(a=>a[1]),["cft_isle","cft_match","cft_dad","cft_missing","cft_council","cft_recipe"]);assert.equal(R.adult.find(a=>a[1]==="cft_missing")[0],22);
 assert.equal(R.wed,true);assert.deepEqual(R.dad,["부모아버지"]);assert.equal(R.mom,"행방을 알 수 없음");assert.deepEqual(R.navy,[false,true,false]);
 assert.deepEqual(R.foe,[false,false,false,false,true]);assert.deepEqual(R.foeOther,[true,true,true,true,true]);assert.deepEqual(R.no,[null,null]);assert.deepEqual(R.age,[true,true,4]);
 console.log("PASS charlotte family",JSON.stringify({rand:R.rand,kid:R.kid,adult:R.adult.map(a=>a.join(" "))}));
})().catch(e=>{console.error(e.message||e);process.exit(1);});
