/* 대불·성성·벌컥벌컥 열매와 호르몬호르몬 등급: 실제 게임에서 먹기, 전투 기술, 활용 사건, 옛 저장 */
const path=require("path"),assert=require("assert/strict");let chromium;
try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright 없음");process.exit(0);}
const WANT={"사람사람 열매 모델 대불":["B","동물계"],"성성 열매":["C","초인계"],"벌컥벌컥 열매":["D","초인계"]};
(async()=>{
 const b=await chromium.launch(),p=await b.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route(/^https?:/,r=>r.abort());await p.goto("file://"+path.resolve(__dirname,"../index.html"));await p.waitForTimeout(800);
 const out=await p.evaluate(names=>{
  window.confirm=()=>true;window.alert=()=>{};const o={};
  for(const f of names){
   begin();setAutoPlay(false);Object.assign(p,{age:30,status:"해적",job:"해적",health:100,combat:50,fruit:null});p.extraFruits=[];eatFirstFruit(f);
   const option=[...document.querySelectorAll("#charFruit option")].some(x=>x.value===f);
   p.flags.fruitChallengeAt=undefined;finished=false;awaiting=false;p.place=places.find(d=>d.sea==="이스트 블루"&&!INLAND.includes(d.name));
   const why=FruitUtility.challengeBlockReason(),s=FruitUtility.challengeScene();const m=p.fruitMastery||0;
   if(s){s.choices[0].outcome="success";s.choices[0].run();}
   o[f]={fruit:p.fruit,grade:fruitGrade(f),type:fruitType(f),option,why,title:s?.title,up:(p.fruitMastery||0)-m,skill:TAC_FRUIT[f],awake:TAC_AWAKENED_FRUIT[f],scene:!!fruitScene};
  }
  begin();p.fruit="호르몬호르몬 열매";p.fruitGrade="B";p.abilities=["호르몬호르몬 열매 [B]"];render();o.old=[p.fruitGrade,p.abilities[0]];
  return o;
 },Object.keys(WANT));
 for(const [f,[g,t]] of Object.entries(WANT)){const x=out[f];assert.equal(x.fruit,f);assert.equal(x.grade,g);assert.equal(x.type,t);assert(x.option,"출생 설정 "+f);assert(x.title,"활용 사건 "+f+" "+x.why);assert.equal(x.up,2);assert(x.skill&&x.awake,"전투 기술 "+f);}
 assert.deepEqual(out.old,["C","호르몬호르몬 열매 [C]"]);assert.deepEqual(errors,[]);
 await b.close();console.log("PASS: 새 열매 3종과 호르몬호르몬 C급");
})().catch(e=>{console.error(e);process.exit(1);});
