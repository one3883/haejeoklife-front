const fs=require('node:fs');
const path=require('node:path');

function testElegiaEra(html,js){
  function take(c,a,b){const i=c.indexOf(a),j=c.indexOf(b,i+1);if(i<0||j<0)throw Error("missing "+a);return c.slice(i,j);}
  const era=take(html,"function elegiaRuined(","function elegiaDisasterEligible(");
  const pre=take(js,"const ELEGIA_PRE = {",'P("델타 섬",');
  const post=take(js,'X("에레지아", [','X("델타 섬",');
  const wrapper=take(js,'if (typeof PLACE_EVENTS === "object") {',"// 2-1) 반복 줄이기");
  const src=era+pre+post+wrapper+take(js,"window.restoreElegiaScene=function(key){","window.__PLACE_EVENTS_DATA = DATA;");
  const setup="\nlet p={age:25,place:{name:\"에레지아\"},canonSeen:{},flags:{},status:\"민간인\",job:\"상인\"};\nconst DATA={},P=(name,d)=>DATA[name]=d,X=(name,list)=>DATA[name].events.push(...list);\nconst GLOBAL={events:[{key:\"pe_global_test\"}],kid:[{key:\"pk_global_test\"}]};\nlet arrivingFirst=null,arriving=false;\nconst PLACE_EVENTS={\"에레지아\":()=>[]},window={};\nlet kidPlacePool=()=>[];\nconst sceneKey=s=>s.key,scene=(d,kind)=>({...d,kind}),fits=()=>true,fitsKid=()=>true,statusOk=()=>true;\n";
  const api=new Function(setup+src+"\nreturn {p,PLACE_EVENTS,kids:()=>kidPlacePool(),elegiaRuined,elegiaLocalAllowed,restore:window.restoreElegiaScene,setFirst:n=>arrivingFirst=n};")();
  let n=0;function check(v,msg){if(!v)throw Error(msg);n++;}
  const keys=()=>api.PLACE_EVENTS["에레지아"]().map(s=>s.key);
  check(!api.elegiaRuined(),"before news");
  check(keys().includes("elegia_pre_choir")&&keys().includes("pe_global_test"),"music plus common");
  check(!keys().some(k=>k.startsWith("pe_p57")||k.startsWith("elegia_post_")),"pre excludes ruins");
  check(api.restore("elegia_pre_choir")&&!api.restore("elegia_post_uta_record"),"restore before");
  api.setFirst("에레지아");check(keys().join(",")==="elegia_pre_first","first before");api.setFirst(null);
  api.p.age=10;check(api.kids().some(s=>s.key==="elegia_pre_kid")&&api.kids().some(s=>s.key==="pk_global_test"),"kids before");
  api.p.canonSeen.shanks_foosha=10;api.p.age=25;
  check(api.elegiaRuined(),"after news");
  check(keys().includes("elegia_post_uta_record")&&keys().includes("elegia_post_tot_musica")&&keys().includes("pe_p57_a"),"ruin events");
  check(!keys().some(k=>k.startsWith("elegia_pre_")||k==="pe_global_test"),"no ordinary local");
  check(api.restore("elegia_post_uta_record")&&!api.restore("elegia_pre_choir"),"restore after");
  api.setFirst("에레지아");check(keys().join(",")==="pf_p57","first after");api.setFirst(null);
  api.p.age=10;check(api.kids().some(s=>s.key==="pk_p57")&&!api.kids().some(s=>s.key==="pk_global_test"),"kids after");
  for(const k of ["pe_global_test","pk_global_test","sea_gl_weather","arr_harbor","isle_market","kid_p_example","sd5801","annual_extra_local_help","annual_extra_work","pl_elegia","elegia_pre_choir"])check(!api.elegiaLocalAllowed({key:k}),"blocked "+k);
  for(const k of ["elegia_post_uta_record","pe_p57_a","haki_learn","voyage","canon_gray","tragedy_elegia","fam_child_1"])check(api.elegiaLocalAllowed({key:k}),"allowed "+k);
  api.p.place.name="후샤 마을";check(!api.elegiaLocalAllowed({key:"elegia_post_uta_record"})&&api.elegiaLocalAllowed({key:"pe_global_test"}),"other island");
  api.p.place.name="에레지아";api.p.canonSeen={};api.p.flags.tokiFuture={version:1};check(api.elegiaRuined()&&keys().includes("elegia_post_uta_record"),"future ruins");
  return n;
}

const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
console.log('PASS: '+testElegiaEra(read('index.html'),read('place-events.js'))+' checks');
