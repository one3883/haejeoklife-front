const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const c=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const slice=(a,b)=>{const i=c.indexOf(a),j=c.indexOf(b,i);assert(i>=0&&j>i,a);return c.slice(i,j)};
const catalog=Array.from(slice("const places = [","];").matchAll(/sea:\s*"([^"]+)",\s*country:\s*"[^"]+",\s*name:\s*"([^"]+)"/g),m=>({sea:m[1],name:m[2]}));
const p={age:25,status:"해적",place:catalog[0],flags:{},vessel:{type:"소형 범선",name:"소형 범선",food:100,hull:100,maxHull:100,crew:2}};
const box={style:{},nodes:[],set innerHTML(v){this.svg=v;this.nodes=[]},get innerHTML(){return this.svg},contains(x){return this.nodes.includes(x)},appendChild(x){this.nodes.push(x)}};
const document={createElement(){return {style:{},remove(){box.nodes=box.nodes.filter(n=>n!==this)}}}};
const artSource=slice("      const W = 640,","      /* =========================================================== */\n\n      // 이무")+"\n"+slice("      function putArtImage(","      // 뉴스가 화면");
const art=new Function("p","places","sceneKey","$","showArt","document","imgFileFor","_imgFailed",artSource+";return {islandArt,islandSceneArt,artFor,showArtFor,ISLAND_ART};")(p,catalog,x=>x.key||x.title,()=>box,true,document,()=>null,new Set());
assert(catalog.length>=70);
for(const place of catalog){
 p.place=place;const svg=art.islandArt(place);
 assert(svg.startsWith("<svg")&&!/NaN|undefined/.test(svg),place.name);
 for(const status of ["해적","해군","민간인","혁명군","천룡인"]){
  p.status=status;
  assert.equal(art.artFor({key:"pe_test",title:"지역 사건"}).id,"island_"+place.name);
 }
}
p.place=catalog.find(x=>x.name==="후샤 마을");p.status="해적";
art.showArtFor({key:"special_test",specialPlace:"쿠라이가나 섬",title:"특수 섬"});
assert(box.svg.startsWith("<svg")&&box.nodes.length===0);
art.showArtFor({key:"special_test",specialPlace:"군함섬",title:"특수 섬"});
const im=box.nodes[0];assert(im&&im.style.visibility==="hidden"&&box.svg.startsWith("<svg"));
im.onerror();assert(box.nodes.length===0&&box.svg.startsWith("<svg"));
art.showArtFor({key:"arrive_2",islandPlace:"군함섬",title:"도착 제목 변경"});
assert.equal(box.nodes[0]?.src,"Warship%20Island.webp");
const im2=box.nodes[0];im2.onload();assert.equal(im2.style.visibility,"visible");
assert.equal(art.artFor({key:"fight_test",tags:["battle"]}).id,"battle");
const custom=art.ISLAND_ART["후샤 마을"];
art.ISLAND_ART["후샤 마을"]=()=>{throw Error("test fallback")};
assert(art.islandArt(p.place).startsWith("<svg"));art.ISLAND_ART["후샤 마을"]=custom;
const priority=new Function("p","sceneKey",slice("      function annualRepeatCooldown(","      // p.age는 인간")+";return {annualRepeatCooldown,progressionCooldown,progressionPriority};")(p,x=>x.key);
assert.equal(priority.progressionPriority({key:"voyage",major:false}),0);
assert.equal(priority.annualRepeatCooldown({key:"voyage",major:false}),5);
assert.equal(priority.progressionCooldown({key:"voyage",major:false}),null);
assert.equal(priority.progressionPriority({key:"voyage",major:true}),2);
assert.equal(priority.progressionCooldown({key:"voyage",major:true}),1);
const voyageSource=slice("      function voyagePlanEligible()","      // opt.safer:");
const math=Object.create(Math);let roll=0;math.random=()=>roll;
const voy=new Function("p","window","CrewPolicy","nextIslands","travelPlaces","seaDanger","Math",voyageSource+";return voyageScene;")(p,{WorldMap:{isSettled:()=>false},CompanionDream:require("../companion-dream.js")},{routeChoices(){},heat:()=>0,longRouteLock:()=>null},()=>[],()=>[],()=>1,math);
p.flags.lastVoyagePlan=21;roll=0;assert.equal(voy(),null);
p.flags.lastVoyagePlan=20;roll=.25;assert.equal(voy(),null);
roll=.24;const normal=voy();assert(normal&&!normal.keep&&normal.minCooldown===5);
console.log("voyage frequency and island art tests passed",catalog.length);

// New scene art: exact paths, tag priority, fallback and WebP encoding.
for(const [tags,file] of [
 [["The Dreams of Five People"],"assets/scene-five-dreams.webp"],[["luffy"],"assets/luffy.webp"],
 [["Kid"],"Kid.webp"],[["Eustass Kid"],"Kid.webp"],[["Kid vs Shanks","kid"],"Kid%20vs%20Shanks.webp"],
 [["Pirate King Kid","kid"],"Pirate%20King%20Kid.webp"],[["loki"],"Loki.webp"],
 [["Rocks Pirates","island_하치노스"],"Rocks%20Pirates.webp"],[["Rocks Family","island_갓 밸리"],"Rocks%20Family.webp"]
]){
 art.showArtFor({key:"story_test",title:"전용 장면",tags});
 assert.equal(box.nodes[0]?.src,file,tags.join(","));
 const data=fs.readFileSync(path.join(__dirname,"..",decodeURIComponent(file)));
 assert.equal(data.toString("ascii",0,4),"RIFF");assert.equal(data.toString("ascii",8,12),"WEBP");
}
art.showArtFor({key:"companion_dream_6",title:"결전",tags:["Kid vs Shanks","kid"]});
box.nodes[0].onerror();assert.equal(box.nodes[0]?.src,"Kid.webp");
const {elbaf,finale}=require("../story-final-data.js");
for(const id of ["eb_loki","eb_knights_arrive","eb_truth"])assert(elbaf.find(n=>n.id===id).tags.includes("loki"));
for(const id of ["eb_nidhogg","eb_coop","eb_if_depart","fw_loki_support","ep_loki"]){
 const node=[...elbaf,...finale].find(n=>n.id===id);
 assert(node&&!node.tags.some(t=>t.toLowerCase()==="loki"),id);
}
console.log("PASS: six optimized event images, case-insensitive mapping, priority, fallback and Loki scene isolation");
