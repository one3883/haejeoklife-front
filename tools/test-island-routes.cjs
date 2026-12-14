const assert=require("node:assert/strict");
require("../island-routes.js");
const R=globalThis.IslandRoutes;
const all=[{"sea":"이스트 블루","name":"후샤 마을"},{"sea":"이스트 블루","name":"쉘즈 타운"},{"sea":"이스트 블루","name":"오렌지 마을"},{"sea":"이스트 블루","name":"시모츠키 마을"},{"sea":"이스트 블루","name":"시롭 마을"},{"sea":"이스트 블루","name":"코코야시 마을"},{"sea":"이스트 블루","name":"로그타운"},{"sea":"그랜드 라인 전반부","name":"드럼섬"},{"sea":"그랜드 라인 전반부","name":"나노하나"},{"sea":"그랜드 라인 전반부","name":"알바나"},{"sea":"그랜드 라인 전반부","name":"유바"},{"sea":"그랜드 라인 전반부","name":"모크 타운"},{"sea":"그랜드 라인 전반부","name":"롱 링 롱 랜드"},{"sea":"그랜드 라인 전반부","name":"워터 세븐"},{"sea":"그랜드 라인 전반부","name":"샤본디 제도"},{"sea":"그랜드 라인 전반부","name":"어인섬"},{"sea":"그랜드 라인 전반부","name":"엔젤 아일랜드"},{"sea":"신세계","name":"드레스로자 왕도"},{"sea":"신세계","name":"그린 비트"},{"sea":"신세계","name":"프로덴스 왕국"},{"sea":"신세계","name":"조우"},{"sea":"신세계","name":"홀케이크 아일랜드"},{"sea":"신세계","name":"쿠리"},{"sea":"신세계","name":"꽃의 도읍"},{"sea":"신세계","name":"엘바프"},{"sea":"신세계","name":"엘바프 항구"}];
all.push(...[{"sea":"이스트 블루","name":"발라티에"},{"sea":"그랜드 라인 전반부","name":"리버스 마운틴"},{"sea":"그랜드 라인 전반부","name":"위스키 피크"},{"sea":"그랜드 라인 전반부","name":"리틀 가든"},{"sea":"그랜드 라인 전반부","name":"스릴러 바크"},{"sea":"그랜드 라인 전반부","name":"에니에스 로비"},{"sea":"그랜드 라인 전반부","name":"마린포드"},{"sea":"그랜드 라인 전반부","name":"아마존 릴리"},{"sea":"신세계","name":"펑크 해저드"},{"sea":"신세계","name":"에그헤드"},{"sea":"웨스트 블루","name":"꽃의 나라"},{"sea":"노스 블루","name":"루브닐 왕국"},{"sea":"사우스 블루","name":"브리스 왕국"}]);
all.push({sea:"이스트 블루",name:"군함섬"});
const player = (n,vis=[])=>({place:all.find(x=>x.name===n),sea:all.find(x=>x.name===n).sea,age:25,status:"해적",flags:{},visitedPlaces:vis});
assert.equal(R.choices(player("후샤 마을"),all)[0].dest.name,"쉘즈 타운");
assert(!R.allowed(player("후샤 마을"),all,"드레스로자 왕도"));
assert(R.allowed(player("로그타운"),all,"리버스 마운틴"));
assert(!R.allowed(player("로그타운"),all,"드럼섬"));
assert.deepEqual(new Set(R.choices(player("리버스 마운틴"),all).map(x=>x.dest.name)),new Set(["로그타운","꽃의 나라","루브닐 왕국","브리스 왕국","위스키 피크"]));
for(const port of ["로그타운","꽃의 나라","루브닐 왕국","브리스 왕국"])assert(R.allowed(player(port),all,"리버스 마운틴"));
assert(R.allowed(player("위스키 피크"),all,"리틀 가든"));
assert(R.allowed(player("위스키 피크"),all,"리버스 마운틴"));
assert(R.allowed(player("리틀 가든"),all,"드럼섬"));
assert(R.allowed(player("시롭 마을"),all,"발라티에"));
assert(R.allowed(player("발라티에"),all,"코코야시 마을"));
assert(R.allowed(player("워터 세븐"),all,"에니에스 로비"));
assert(R.allowed(player("스릴러 바크"),all,"샤본디 제도"));
assert(R.allowed(player("샤본디 제도"),all,"마린포드"));
assert(R.allowed(player("샤본디 제도"),all,"아마존 릴리"));
assert(R.allowed(player("꽃의 도읍"),all,"에그헤드"));
assert(!R.alternate(player("리버스 마운틴"),all));
assert(R.allowed(player("샤본디 제도"),all,"어인섬"));
assert(R.allowed(player("어인섬"),all,"펑크 해저드"));
assert(R.allowed(player("펑크 해저드"),all,"드레스로자 왕도"));
assert(R.choices(player("쉘즈 타운",["후샤 마을"]),all).some(x=>x.kind==="back"&&x.dest.name==="후샤 마을"));
assert(R.choices(player("엘바프 항구"),all).length);
assert(R.edges(all).some(x=>x.to==="엔젤 아일랜드"&&x.from==="모크 타운"));
assert(!R.applies(player("엔젤 아일랜드")));
assert(!R.allowed(player("후샤 마을"),all,"엔젤 아일랜드"));
assert.equal(R.choices({...player("후샤 마을"),worldMap:{settlementLocked:true}},all).length,0);
assert(!R.applies({...player("후샤 마을"),story:{}}));
assert(!R.applies({...player("후샤 마을"),status:"해군"}));
assert(!R.applies({...player("후샤 마을"),status:"사이퍼 폴"}));
assert(R.alternate(player("드럼섬"),all));
assert(R.allowed(player("후샤 마을"),all,"군함섬"));
assert(R.allowed(player("군함섬"),all,"오렌지 마을"));
assert(R.edges(all).every(e=>![e.from,e.to].some(n=>["워십 아일랜드","군함섬 근해"].includes(n))));
const removedRouteCatalog=[...all,{sea:"그랜드 라인 전반부",name:"데드 엔드 레이스 항구"},{sea:"그랜드 라인 전반부",name:"기계 섬"}];
assert(R.allowed(player("드럼섬"),removedRouteCatalog,"데드 엔드 레이스 항구"));
assert(R.edges(removedRouteCatalog).every(e=>![e.from,e.to].includes("오마츠리성")));
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=name=>fs.readFileSync(path.join(__dirname,"..",name),"utf8");
const index=read("index.html");
assert(!/name:\s*"오마츠리성"/.test(index));
assert(!/\b[PX]\("오마츠리성"/.test(read("place-events.js")));
assert(!/SEED\("오마츠리성"/.test(read("seed-events.js")));
const migration=index.slice(index.indexOf("      function migrateRemovedOmatsuriPlace("),index.indexOf("      function reviveGame("));
const drum={sea:"그랜드 라인 전반부",country:"드럼 왕국",name:"드럼섬",canon:"본편",w:5};
const migrate=vm.runInNewContext(migration+"\n migrateRemovedOmatsuriPlace",{places:[drum]});
const former={sea:"그랜드 라인 전반부",country:"오마츠리 섬",name:"오마츠리성",canon:"극장판 6기",w:1};
const save={p:{place:{...former},birthPlace:{...former},visitedPlaces:["오마츠리성","드럼섬"],history:["오마츠리성에서 태어남"]},yearResume:{start:{place:{...former}}}};
migrate(save);
assert.equal(save.p.place.name,"드럼섬");
assert.equal(save.p.birthPlace.country,"드럼 왕국");
assert.equal(save.yearResume.start.place.name,"드럼섬");
assert.deepEqual(Array.from(save.p.visitedPlaces),["오마츠리성","드럼섬"]);
const historical={p:{place:{...drum,name:"위스키 피크"},visitedPlaces:["오마츠리성"],saga:{trips:["오마츠리성"]},worldMap:{route:[{from:"위스키 피크",to:"오마츠리성"},{from:"오마츠리성",to:"위스키 피크"}]}}};
migrate(historical);
assert.deepEqual(Array.from(historical.p.visitedPlaces),["오마츠리성"]);
assert.deepEqual(Array.from(historical.p.saga.trips),["오마츠리성"]);
assert.equal(historical.p.worldMap.route.length,0);
assert.equal(save.p.history[0],"오마츠리성에서 태어남");
// Every ordinary birthplace can travel backwards, even before visiting another island.
for(const [from,to] of [["쉘즈 타운","후샤 마을"],["오렌지 마을","쉘즈 타운"],["엘바프","에그헤드"],["에그헤드","꽃의 도읍"],["펑크 해저드","어인섬"],["어인섬","샤본디 제도"],["위스키 피크","리버스 마운틴"]]){
 assert(R.allowed(player(from),all,to),from+" -> "+to);
}
const fullCatalog=Array.from(index.slice(index.indexOf("const places = ["),index.indexOf("];",index.indexOf("const places = ["))).matchAll(/sea:\s*"([^"]+)",\s*country:\s*"[^"]+",\s*name:\s*"([^"]+)"/g),m=>({sea:m[1],name:m[2]}));
function reachable(from,goal){
 const queue=[from],visited=new Set(queue);
 while(queue.length){
  const n=queue.shift();if(n===goal)return true;
  const place=fullCatalog.find(x=>x.name===n);if(!place)continue;
  for(const {dest} of R.choices({place,sea:place.sea,age:25,status:"해적",flags:{},visitedPlaces:[]},fullCatalog)){
   if(!visited.has(dest.name)){visited.add(dest.name);queue.push(dest.name);}
  }
 }
 return false;
}
const ordinary=fullCatalog.filter(place=>R.applies({place,sea:place.sea,age:25,status:"해적",flags:{}}));
for(const {name} of ordinary){
 assert(reachable(name,"리버스 마운틴"),name+" -> hub");
 assert(reachable("리버스 마운틴",name),"hub -> "+name);
}
const elbaf=player("엘바프");
assert.deepEqual(R.passages(elbaf,all,()=>0).map(x=>x.name),["리버스 마운틴"]);
assert.deepEqual(R.passages(elbaf,all,()=>0.59).map(x=>x.name),["리버스 마운틴"]);
assert.notEqual(R.passages(elbaf,all,()=>0.6)[0].name,"리버스 마운틴");
for(let i=0;i<1000;i++){
 const offers=R.passages(elbaf,all,()=>i/1000);
 assert.equal(offers.length,1);
 assert(R.passageAllowed(elbaf,all,offers[0]));
}
const counts=new Map();
for(let i=0;i<1000;i++){
 const [d]=R.passages(elbaf,all,(()=>{let n=0;return ()=>n++===0?i/1000:(i%100)/100;})());
 counts.set(d.name,(counts.get(d.name)||0)+1);
}
assert.equal(counts.get("리버스 마운틴"),600);
assert([...counts].every(([n,c])=>n==="리버스 마운틴"||c<600));
assert.equal(R.passages(player("드럼섬"),all,()=>0)[0].name,"리버스 마운틴");
assert(!R.passageAllowed(player("로그타운"),all,"리버스 마운틴"));
assert(!R.passageAllowed(elbaf,all,"엘바프"));
assert(!R.passageAllowed(elbaf,all,"엔젤 아일랜드"));
assert(!R.allowed(elbaf,all,"로그타운"));
assert(R.passageAllowed(elbaf,all,"로그타운"));
for(const p of [{...elbaf,age:15},{...elbaf,story:{}},{...elbaf,status:"해군"},{...elbaf,worldMap:{settlementLocked:true}},{...elbaf,status:"사이퍼 폴"},{...elbaf,job:"노예"},{...elbaf,dream:{id:"pirate_king",status:"진행"},rankTitle:"선장",flags:{pirateKingSagaStage:5}},player("리버스 마운틴")])assert.equal(R.passages(p,all).length,0);
assert(R.passages(elbaf,all).every(x=>x.sea!==elbaf.sea));
assert(R.passages(player("드럼섬"),all,()=>0).length===1);
assert.equal(R.passagePrice,500000);
// A voyage reserved at year start must follow the actual port after an earlier move.
const voyageSource=index.slice(index.indexOf("      function voyagePlanEligible()"),index.indexOf("      // opt.safer:"));
assert(voyageSource.includes("function refreshQueuedVoyage"));
const moving=player("오렌지 마을");
moving.vessel={name:"소형 범선",type:"소형 범선",food:100,hull:100,maxHull:100,crew:2};
moving.flags.lastVoyagePlan=moving.age; // refreshing must not repeat the annual cooldown roll
const voyageApi=vm.runInNewContext(voyageSource+"\n({voyageScene,refreshQueuedVoyage})",{
 p:moving,window:{IslandRoutes:R,WorldMap:{isSettled:()=>false},RomanceRoute:{destination:()=>null}},
 CrewPolicy:{longRouteLock:()=>null,heat:()=>0,routeChoices:()=>{}},
 nextIslands:()=>R.choices(moving,all).map(r=>r.dest),travelPlaces:()=>all,seaDanger:()=>1
});
const oldPlan=voyageApi.voyageScene({refresh:true,passageName:"꽃의 나라"});
oldPlan._annualQueued=true;
moving.place=all.find(x=>x.name==="시롭 마을");
const oldSelf=oldPlan.choices.find(c=>c.title.startsWith("시롭 마을"));
assert(oldSelf&&oldSelf._lock());
const newPlan=voyageApi.refreshQueuedVoyage(oldPlan);
assert.equal(newPlan._voyageOrigin,"시롭 마을");
assert(newPlan._annualQueued);
assert(!newPlan.choices.some(c=>c.title.startsWith("시롭 마을")));
assert(newPlan.choices.some(c=>c.title.startsWith("발라티에")&&!c._lock()));
assert(newPlan.choices.filter(c=>c.title.startsWith("장거리 항로")).length<=1);
assert.equal(voyageApi.refreshQueuedVoyage(newPlan),newPlan);
const restoredPlan=voyageApi.voyageScene({refresh:true,passageName:newPlan._voyagePassage});
assert.equal(restoredPlan._voyagePassage,newPlan._voyagePassage);
moving.vessel=null;
assert.equal(voyageApi.refreshQueuedVoyage(newPlan),null);
console.log("island route tests passed");
