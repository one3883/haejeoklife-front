const assert=require("node:assert/strict");
const {yesterdayKst,select,mount}=require("../update-news.js");
const now=Date.parse("2026-12-25T00:00:00Z");
const data={date:"2026-12-24",items:[{title:"첫",summary:"<tag>"}]};
assert.equal(yesterdayKst(Date.parse("2026-12-24T14:59:59Z")),"2026-12-23");
assert.equal(yesterdayKst(Date.parse("2026-12-24T15:00:00Z")),"2026-12-24");
assert.equal(select(data,now).length,1);
assert.deepEqual(select({...data,date:"2026-12-23"},now),[]);
assert.deepEqual(select({...data,date:"2026-12-25"},now),[]);
assert.deepEqual(select({...data,items:[null,{}, {title:"x".repeat(49),summary:"a"}]},now),[]);
assert.equal(select({...data,items:[...data.items,...data.items,...[1,2,3,4].map(n=>({title:String(n),summary:"a"}))]},now).length,3);
function dom(){
 const node=()=>({style:{},children:[],setAttribute(){},append(...x){this.children.push(...x)},insertBefore(x){this.children.unshift(x)}});
 const setup=node();return {setup,getElementById(id){return id==="setup"?setup:setup.children.find(x=>x.id===id)},createElement:node};
}
(async()=>{
 const d=dom();let requests=0;
 const request=async(url,opts)=>{requests++;assert.equal(url,"./update-news.json");assert.equal(opts.cache,"no-store");return {ok:true,json:async()=>data}};
 assert.equal(await mount(d,request,now),true);
 assert.equal(d.setup.children[0].id,"yesterdayUpdates");
 assert.equal(d.setup.children[0].children[1].children[0].children[1].textContent," — <tag>");
 assert.equal(await mount(d,request,now),false);assert.equal(requests,1);
 for(const req of [async()=>({ok:false}),async()=>{throw Error("offline")},async()=>({ok:true,json:async()=>({...data,date:"2026-12-23"})}),async()=>({ok:true,json:async()=>({...data,items:[]})})]){
  const x=dom();assert.equal(await mount(x,req,now),false);assert.equal(x.setup.children.length,0);
 }
 console.log("PASS: KST date boundaries, stale/empty/error handling, safe text, max 3, one request");
})().catch(e=>{console.error(e);process.exitCode=1});
