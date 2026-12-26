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
p.flags.lastVoyagePlan=p.age-3;roll=0;assert.equal(voy(),null);
p.flags.lastVoyagePlan=p.age-4;roll=.35;assert.equal(voy(),null);
roll=.34;const normal=voy();assert(normal&&!normal.keep&&normal.minCooldown===4);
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

// Previously uploaded but unconnected art: test actual renderer, aliases and scene generators.
const fn=name=>slice("      function "+name+"(", "\n      }")+"\n      }";
const expectArt=(scene,file)=>{
 assert(scene,"scene must exist");art.showArtFor(scene);
 assert.equal(box.nodes[0]?.src,file,scene.key||scene.id||scene.title);
 const data=fs.readFileSync(path.join(__dirname,"..",decodeURIComponent(file)));
 assert.equal(data.toString("ascii",0,4),"RIFF");assert.equal(data.toString("ascii",8,12),"WEBP");
};
const levelyFile="Levely.webp",teachFile="assets/scene-teach.webp",guildFile="Cross%20Guild.webp";
for(const tags of [["Levely"],["reverie"],["pe_p66_b"],["Levely","Marijoa","battle"]])
 expectArt({key:"art_levely",tags},levelyFile);
box.nodes[0].onerror();assert.equal(box.nodes[0]?.src,"Marijoa.jpg");
for(const tag of ["Teach","blackbeard","Blackbeard"])
 expectArt({key:"art_teach",tags:[tag,"battle"]},teachFile);
expectArt({key:"art_cross",tags:["Cross Guild","buggy"]},guildFile);
for(const id of ["ff_blackbeard_meet","ff_fleet_battle","ff_darkness","ff_teach"])
 expectArt(finale.find(n=>n.id===id),teachFile);
expectArt(finale.find(n=>n.id==="ff_cross"),guildFile);
art.showArtFor(finale.find(n=>n.id==="ff_croc"));assert.equal(box.nodes[0]?.src,"Crocodile.jpg"); // distinct opponent art kept

const newsScene=new Function("p","window","canonNewsText",fn("canonNewsScene")+";return canonNewsScene;")(p,{},ev=>ev);
expectArt(newsScene({id:"reverie",title:"세계회의",body:""}),levelyFile);
assert.deepEqual(newsScene({id:"marineford",title:"test",body:""}).tags,["Summit War"]);
assert.equal(newsScene({id:"wano",title:"test",body:""}).tags,undefined);
const revoScene=new Function("p","worldFreed",fn("revoReverieScene")+";return revoReverieScene;")(p,()=>false);
p.status="혁명군";expectArt(revoScene(),levelyFile);p.status="해적";assert.equal(revoScene(),null);
const randomScene=new Function("p","BANNED_TITLES","seenCanon","annualCandidate","rand",fn("randomScene")+";return randomScene;")(p,new Set(),()=>true,()=>true,pool=>pool.find(x=>x.id==="reverie"));
expectArt(randomScene(p.age),levelyFile);
const cel=new Function("p","standing","celestialMajorScene","npcsBy","rand","pickMajorFirst",fn("celestialJobScene")+";return celestialJobScene;")(p,()=>0,()=>null,()=>[],a=>a[0],a=>a);
p.status="천룡인";p.rankLevel=0;const celEvents=cel();
for(const key of ["cel_politics","cel_reverie_watch"])expectArt(celEvents.find(s=>s.key===key),levelyFile);
p.status="민간인";p.job="왕";p.flags.nationStage=1;p.flags.nation="테스트 왕국";
const nationScene=new Function("p",fn("nationSagaScene")+";return nationSagaScene;")(p);
expectArt(nationScene(),levelyFile);
const placeData=fs.readFileSync(path.join(__dirname,"..","place-events.js"),"utf8");
assert.match(placeData,/key: "pe_p66_b",[\s\S]{0,100}title: "세계회의 철의 손님들"/);
assert(placeData.includes("tags: [d.key]"));
console.log("PASS: Levely news, revolution, noble, king and local event art; Teach and Cross Guild scene art");

// New scene illustrations must win over the generic image and exist on disk.
for(const name of ["Child Shanks","Shanks and Buggy","Shanks Mihawk First Meeting","Red Hair Pirates","Shanks Summit War","Marine Luffy","treasure Shanks","Whitebeard vs Shanks"]){
 const file=encodeURIComponent(name)+".webp";
 expectArt({key:"story_shanks_test",tags:[name,"navy","battle"]},file);
 assert.equal(fs.existsSync(path.join(__dirname,"..",name+".png")),false,name);
}
console.log("PASS: eight Shanks scene illustration paths and fallback priority");
