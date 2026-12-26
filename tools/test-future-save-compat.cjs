const fs=require('node:fs');
const path=require('node:path');

function runFutureSaveTests(html) {
  function slice(a,b){const i=html.indexOf(a),j=html.indexOf(b,i+1);if(i<0||j<0)throw Error("source markers missing: "+a);return html.slice(i,j);}
  const src=slice("function lifeSaveClone(value)","function buildResumableYear()")+
    slice("function mergeResumeState(target","function restoreResumePlayer(data)")+
    slice("function resumeSceneFromDescriptor(x,d)","// 특수 연쇄 사건 또는 업데이트");
  const harness=new Function("latest","start","rolls","pending","draws","candidates","partial",src+"\n  let p=latest,scenes=[],sceneIndex=0,lifeYearReplay=null,lifeResumeRestoring=false,yearTune=3,yearSortMode='native',yearSortCalls=0;const YEAR_TUNE=3;\n  const console={warn(){}};\n  const window={FutureTimeRoute:{active:q=>q?.flags?.tokiFuture?.version===1}};\n  const places=[],MARIJOA={};\n  const sceneKey=s=>s.key||s.title;\n  const shipCrewFull=()=>false,relinkPlaces=()=>{},restoreModYearly=()=>{},$=()=>({innerHTML:\"\"});\n  const EventTextPolish={html:s=>s};\n  const realAge=()=>p.age;\n  const fitScene=s=>s.valid===false?null:s;\n  const annualCandidate=s=>!!fitScene(s);\n  function buildYearScenes(){for(let i=0;i<draws;i++)Math.random();p.money+=200;if(p.flags.tokiFuture)p.flags.tokiFuture.eventMixCursor=3;scenes=candidates.map(s=>({...s,choices:s.choices?.map(c=>({...c}))||null}));}\n  const ok=restoreYearQueue({v:1,age:latest.age,start,rolls,pending},partial);\n  return {ok,p,keys:scenes.map(sceneKey),queue:scenes,replay:lifeYearReplay};\n");
  function check(cond,msg){if(!cond)throw Error(msg);}
  const initial=()=>({age:24,money:100,health:80,history:[],eventArchive:[],seenScenes:{},flags:{tokiFuture:{version:1,seen:{}}},npcs:[]});
  const latest=()=>({...initial(),money:3450000,combat:67,job:"해군",eventArchive:[{age:24,t:"24세 — Done"}],seenScenes:{done:24},npcs:[{id:"n1",alive:true,rel:87}]});
  const scene=(key,title,valid=true)=>({key,title,body:"body",choices:[{title:"go",run(){}}],valid});
  const d=(key,title,extra={})=>({key,title,body:"body",choices:["go"],...extra});
  const done=scene("done","Done"), good=scene("good","Good"), bad=scene("bad","Bad",false), replacement=scene("replacement","Replacement");
  const cases=[];
  function run(name,start,p,rolls,pending,draws,pool,partial,verify){
    const out=harness(p,start,rolls,pending,draws,pool,partial);
    verify(out);cases.push(name);
  }
  run("unchanged exact replay",initial(),latest(),[.1,.2],[d("good","Good")],2,[good],false,o=>{check(o.ok,"strict");check(o.p.money===3450000,"money");});
  run("short old recipe, strict refusal",initial(),latest(),[.1],[d("good","Good")],2,[good],false,o=>{check(!o.ok&&o.p.money===3450000,"strict drift");});
  run("short old recipe, future migration",initial(),latest(),[.1],[d("good","Good"),d("removed","Removed")],2,[good,done,bad,replacement],true,o=>{
    check(o.ok,"migration");check(o.keys.join(",")==="good,replacement","safe replacement, no duplicate");check(o.p.money===3450000&&o.p.combat===67&&o.p.npcs[0].rel===87&&o.p.job==="해군","player progress");
    check(o.replay.rolls.length===2,"new draws persisted");
    const again=harness(o.p,o.replay.start,o.replay.rolls,[d("good","Good"),d("replacement","Replacement")],2,[good,replacement],false);
    check(again.ok,"migrated save can reload");
  });
  run("long old recipe",initial(),latest(),[.1,.2,.3],[d("good","Good")],1,[good],true,o=>{check(o.ok&&o.replay.rolls.length===1,"unused draws trimmed");});
  run("displayed automatic event not repeated",initial(),latest(),[.1],[d("already","Already",{choices:null,counted:true,applied:true})],2,[good],true,o=>{check(o.ok&&o.queue[0]._resumeDisplayed&&o.queue[0].applied&&!o.queue[0].effect,"history only");});
  run("invalid queued event replaced",initial(),latest(),[.1],[d("bad","Bad")],2,[bad,replacement],true,o=>{check(o.ok&&o.keys.join(",")==="replacement","invalid choice not revived");});
  const normal=latest();delete normal.flags.tokiFuture;const normalStart=initial();delete normalStart.flags.tokiFuture;
  run("ordinary save retains strict random replay",normalStart,normal,[.1],[d("good","Good")],2,[good],true,o=>{check(!o.ok,"ordinary strict");});
  return cases;
}

const cases=runFutureSaveTests(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'));
console.log('PASS: '+cases.join(' | '));
