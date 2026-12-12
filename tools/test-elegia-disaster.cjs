const fs=require('node:fs');
const path=require('node:path');

function testElegia(html){
  const take=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);if(i<0||j<0)throw Error("missing "+a);return html.slice(i,j);};
  const src=take("function elegiaDisasterEligible(","function canonNewsText(")+take("function canReviveLife(","// Keep the death decision");
  const h=new Function("player",src+"\nlet p=player,scenes=[{key:\"news\"}],sceneIndex=0;\nconst seenCanon=id=>p.canonSeen[id]!==undefined;\nconst CANON_PERSONAL={},window={};\nreturn {p,queue:scenes,scene:elegiaDestructionScene,apply:applyCanonMilestone,revive:()=>canReviveLife()};\n");
  const initial=(name="에레지아")=>({age:10,place:{name},health:100,flags:{canonNewsPending:{}},canonSeen:{},fruit:"부활부활 열매"});
  const red={id:"shanks_foosha"},other={id:"gray"};
  let n=0;function check(v,msg){if(!v)throw Error(msg);n++;}
  const local=h(initial());check(!local.scene(),"before news blocked");
  local.apply(red);check(local.p.canonSeen.shanks_foosha===10,"news applied");
  check(local.queue.length===2&&local.queue[1].key==="tragedy_elegia","queued after news");
  check(local.queue[1].choices===null,"no choices");
  check(local.p.health===100,"not dead before scene");
  const saved=h(JSON.parse(JSON.stringify(local.p)));check(!!saved.scene(),"restore pending");
  saved.scene().effect();check(saved.p.health===0&&saved.p.flags.deathCause.unavoidable,"forced death");
  check(!saved.revive(),"no resurrection");check(!saved.scene(),"no repeat");
  local.apply(red);check(local.queue.length===2,"news replay no duplicate");
  const away=h(initial("후샤 마을"));away.apply(red);check(away.queue.length===1&&!away.scene(),"other island excluded");
  away.p.place.name="에레지아";check(!away.scene(),"late visit excluded");
  const past=h({...initial(),canonSeen:{shanks_foosha:10}});check(!past.scene(),"historical news not retroactive");
  const different=h(initial());different.apply(other);check(!different.scene()&&different.queue.length===1,"wrong news excluded");
  for(const patch of [{story:{}},{flags:{canonNewsPending:{},tokiFuture:{version:1}}},{flags:{canonNewsPending:{},impelDown:true}},{worldMap:{voyage:{to:"에레지아"}}}]){
    const x=h({...initial(),...patch});x.apply(red);check(x.queue.length===1&&!x.scene(),"wrong mode or transit");
  }
  const moved=h(initial());moved.apply(red);moved.p.place.name="워터 세븐";check(!moved.scene(),"revalidate location");
  const aged=h(initial());aged.apply(red);aged.p.age++;check(!aged.scene(),"next year excluded");
  return n;
}

console.log('PASS: '+testElegia(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'))+' checks');
