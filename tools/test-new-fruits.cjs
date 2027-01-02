/* 대불·성성·벌컥벌컥 열매와 호르몬호르몬 등급: 실제 게임에서 먹기, 전투 기술, 활용 사건, 옛 저장 */
const path=require("path"),assert=require("assert/strict");let chromium;
try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright 없음");process.exit(0);}
const WANT={"사람사람 열매 모델 대불":["B","동물계"],"성성 열매":["C","초인계"],"벌컥벌컥 열매":["D","초인계"],"럭키럭키 열매":["A","초인계"],"개개 열매 모델 구미호":["B","동물계"]};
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
   const up=(p.fruitMastery||0)-m,app={};p.age=40;p.seenScenes={};for(let i=0;i<400&&!app.key;i++){const x=fruitScene();if(x&&/^fr_(luck|fox)_/.test(x.key)){app.key=x.key;app.body=x.body.length;const r=p.relationship,h=p.health;x.choices[0].run();app.ok=p.relationship===r+2&&p.health===h-3;}}
   const act=(aw)=>{p.flags.awakened=aw;const ab=tacAbilities(),st=tacNewState({foe:"해적",base:0,ch:.5},ab,1,tacRng(3),false);return tacBuildActions(st).find(a=>a.fruit===f||a.name===(aw?TAC_AWAKENED_FRUIT:TAC_FRUIT)[f][0]);};
   const A=act(false),B=act(true);p.flags.awakened=false;
   o[f]={app,A:A&&{weak:A.weakenFoe,crit:A.critNext,evade:A.evade,desc:A.desc},B:B&&{weak:B.weakenFoe,crit:B.critNext,evade:B.evade},fruit:p.fruit,grade:fruitGrade(f),type:fruitType(f),option,why,title:s?.title,up,skill:TAC_FRUIT[f],awake:TAC_AWAKENED_FRUIT[f],scene:!!fruitScene};
  }
  begin();p.fruit="호르몬호르몬 열매";p.fruitGrade="B";p.abilities=["호르몬호르몬 열매 [B]"];render();o.old=[p.fruitGrade,p.abilities[0]];
  // 예전에 저장된 해: 새 열매가 나오지 않고, 같은 난수면 예전과 같은 열매
  const R=Math.random,draw=t=>{const got=[];yearTune=t;for(let i=0;i<100;i++)for(let j=0;j<60;j++){const q=[(i+.5)/100,(j+.5)/60];Math.random=()=>q.shift();got.push(rollFruit());}return got;};
  const now=draw(20),old=draw(19);Math.random=R;yearTune=YEAR_TUNE;o.roll=["럭키럭키 열매","개개 열매 모델 구미호"].map(f=>[now.includes(f),old.includes(f)]);
  // 원작 능력자
  begin();p.fruit=null;p.extraFruits=[];p.npcs=[];(p.canonSeen||={}).dressrosa=1;
  o.foe=["바카라","카타리나 데본"].map(n=>NpcFruits.foe(n));p.fruit="럭키럭키 열매";o.mine=NpcFruits.foe("바카라");
  return o;
 },Object.keys(WANT));
 for(const [f,[g,t]] of Object.entries(WANT)){const x=out[f];assert.equal(x.fruit,f);assert.equal(x.grade,g);assert.equal(x.type,t);assert(x.option,"출생 설정 "+f);assert(x.title,"활용 사건 "+f+" "+x.why);assert.equal(x.up,2);assert(x.skill&&x.awake,"전투 기술 "+f);assert(x.A&&x.B,"전투 단추 "+f);if(/럭키|구미호/.test(f)){assert(x.app.ok&&x.app.body>=100&&x.app.body<=200,"열매 사건 "+f+JSON.stringify(x.app));}}
 const lu=out["럭키럭키 열매"],fx=out["개개 열매 모델 구미호"];console.log(lu.A,lu.B,fx.A,fx.B);
 assert.deepEqual([lu.A.weak,lu.A.crit,lu.B.weak,lu.B.crit],[.4,.3,.5,.45]);assert(fx.A.evade&&fx.B.evade);
 assert.deepEqual(out.roll,[[true,false],[true,false]]);assert.equal(out.foe[0].fruit,"럭키럭키 열매");assert.equal(out.foe[1].fruit,"개개 열매 모델 구미호");assert(out.foe[1].type);assert.equal(out.mine,null);
 assert.deepEqual(out.old,["C","호르몬호르몬 열매 [C]"]);assert.deepEqual(errors,[]);
 await b.close();console.log("PASS: 새 열매 5종과 호르몬호르몬 C급");
})().catch(e=>{console.error(e);process.exit(1);});
