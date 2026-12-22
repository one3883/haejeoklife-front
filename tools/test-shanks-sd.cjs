/* Run: node tools/test-shanks-sd.cjs (no dependencies). Strict pixel-surface regression. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
class Canvas {
 constructor(){this.width=0;this.height=0;}
 setAttribute(){}
 getContext(){const s=this;const init=()=>s.pixels||(s.pixels=new Uint8Array(s.width*s.height*4));return {
 fillStyle:"#000000",globalAlpha:1,
 fillRect(x,y,w,h){const d=init(),v=parseInt(this.fillStyle.slice(1),16);for(let j=Math.max(0,y);j<Math.min(s.height,y+h);j++)for(let i=Math.max(0,x);i<Math.min(s.width,x+w);i++){const k=(j*s.width+i)*4;d[k]=v>>16;d[k+1]=v>>8&255;d[k+2]=v&255;d[k+3]=Math.round(this.globalAlpha*255);}},
 clearRect(){init().fill(0)},getImageData(){return {data:init().slice()}},putImageData(v){s.pixels=v.data.slice()},drawImage(c,x=0,y=0){const d=init(),src=c.pixels;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){const xx=x+i,yy=y+j,k=(j*c.width+i)*4;if(xx<0||yy<0||xx>=s.width||yy>=s.height||!src[k+3])continue;const a=(yy*s.width+xx)*4;d.set(src.slice(k,k+4),a);}}
 }; }
}
const ctx=vm.createContext({document:{createElement:()=>new Canvas()}});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../canon-sd.js"),"utf8"),ctx);const A=ctx.CanonSD;

const ids="beckman yasopp roux hongo limejuice building_snake bonk_punch miru ren varga shanks_baby shanks_child shanks_young buggy_child mihawk_young rayleigh_young gaban_young ace_child sabo_child".split(" ");
const hashes=new Set(),sheet=[];let frames=0,aliases=0;
assert.equal(ids.length,19);
for(const id of ids){
 const d=A.list.find(x=>x.id===id);assert.ok(d,id);
 for(const name of [d.name,...d.aliases,id]){assert.equal(A.resolve(name),id,name);aliases++;}
 const variants=A.variants(id);
 for(const v of variants)for(const blink of [false,true])for(const breath of [false,true]){
   const sp=A.render(id,blink,breath,v),c=sp.c;assert.ok(sp,id);assert.equal(A.render(id,blink,breath,v),sp);
   assert.equal(c.width,32);assert.equal(c.height,44);let filled=0;
   for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(c.pixels[(y*c.width+x)*4+3]>200){filled++;assert.ok(x>0&&x<c.width-1&&y>0&&y<c.height-1,id+" clipping");}
   assert.ok(filled>50,id+" empty");assert.ok(sp.headTop<43);
   if(!blink&&!breath){const hash=Buffer.from(c.pixels).toString("base64");assert.ok(!hashes.has(hash),id+" "+v+" duplicate");hashes.add(hash);sheet.push({id,variant:v,pixels:hash});}
   frames++;
 }
 if(d.move){assert.equal(A.effectFor(id,d.move),d.effect);const c=new Canvas();c.width=128;c.height=64;A.paintEffect(c.getContext("2d"),d.effect,.45,1);assert.ok(c.pixels.some((v,i)=>i%4===3&&v>0),id+" effect");}
}
for(const id of ids.slice(0,7))assert.equal(A.npcId({canonId:id,storyCrew:true,age:30}),id);
assert.equal(A.npcId({name:"미루",shanksMentor:"m"}),"miru");assert.equal(A.npcId({name:"렌",shanksMentor:"r"}),"ren");
assert.equal(A.npcId({name:"미루"}),null);assert.equal(A.npcId({name:"렌"}),null);
assert.equal(A.variantFor("miru","미루",11),"");assert.equal(A.variantFor("miru","미루",18),"grown");
assert.equal(A.variantFor("ren","렌",18),"grown");
for(const [base,age,want] of [["buggy",10,"buggy_child"],["ace",7,"ace_child"],["sabo",10,"sabo_child"],["mihawk",22,"mihawk_young"],["rayleigh",40,"rayleigh_young"],["gaban",40,"gaban_young"],["buggy",39,"buggy"],["rayleigh",78,"rayleigh"],["ace",20,"ace"]])assert.equal(A.npcId({canonId:base,age,storyCrew:true}),want);
for(const [age,flags,want] of [[0,{},"shanks_baby"],[1,{},"shanks_baby"],[8,{},"shanks_child"],[16,{},"shanks_child"],[17,{},"shanks_young"],[21,{},"shanks_young"],[27,{},"shanks_young"],[27,{shanksLostArm:true},"shanks"],[28,{shanksLostArm:true},"shanks"],[39,{shanksGomuIF:true},"shanks_young"],[39,{shanksLostArm:false},"shanks_young"],[41,{},"shanks"]])assert.equal(A.shanksPlayerId({age,flags}),want);
assert.equal(A.shanksPlayerId({age:41,storyHistory:{worldState:{events:{shanksGomuIF:true}}}}),"shanks_young");
assert.equal(A.resolve("검은수염"),"teach");assert.equal(A.resolve("blackbeard"),"teach");assert.equal(A.resolve("전 사황 바르가"),"varga");
const avatar=fs.readFileSync(path.join(__dirname,"../pixel-avatar.js"),"utf8");
const slice=(a,b)=>avatar.slice(avatar.indexOf(a),avatar.indexOf(b,avatar.indexOf(a)+a.length));
const actorCtx=vm.createContext({CanonSD:A,P:{name:"샹크스",age:1,flags:{shanksStory:true}},G:()=>null,playerLook:()=>({}),makeActor:a=>a,tierOf:()=>0,resolveWeapon:()=>null,awakeningCloud:()=>null,scenePlayerId:null,realAge:()=>1,bodyTypeOf:()=>"",outfitSelection:()=>"",famSig:()=>"",sceneCtx:"calm",sceneCanonId:null,cw:400});
vm.runInContext([slice("const storyLuffy=P=>","  window.inheritChildLook"),slice("function computeSig(P)","  function resize()")].join("\n"),actorCtx);
const act=()=>vm.runInContext("playerActor(P)",actorCtx);
assert.equal(act().canonId,"shanks_baby");actorCtx.P.age=10;assert.equal(act().canonId,"shanks_child");actorCtx.P.age=27;assert.equal(act().canonId,"shanks_young");const before=vm.runInContext("computeSig(P)",actorCtx);
actorCtx.P.flags.shanksLostArm=true;assert.equal(act().canonId,"shanks");assert.notEqual(vm.runInContext("computeSig(P)",actorCtx),before);
actorCtx.P.flags.shanksLostArm=false;actorCtx.P.age=41;actorCtx.P.flags.storyStrawHat=true;assert.equal(act().canonId,"shanks_young");assert.equal(act().canonVariant,"");
assert.equal(A.list.length,233);
for(const d of A.list){const sp=A.render(d.id,false,false,"");assert.ok(sp&&sp.c.pixels.some((v,i)=>i%4===3&&v>0),d.id);}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(sheet));
console.log("PASS:",ids.length,"new SDs,",frames,"animation frames,",hashes.size,"unique forms,",aliases,"aliases; all",A.list.length,"base sprites, age switching, IF and original-NPC safety");
