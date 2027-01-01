/* Run: node tools/canon-sd-expanded-test.js (no dependencies). Strict pixel-surface regression. */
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

// 뒤의 12명은 다시 그린 그림이다.
const ids="satori shiki hody mars doflamingo luffy_boundman nusjuro_bakotsu harald ochoku john silveraxe eris bege hawkins cavendish caribou ulti page_one whos_who sasaki black_maria lafitte van_auger trebol diamante jozu whitebeard_young kaido_young bigmom_young garp_young roger_young shakky teach_child loki_child roger_garp nezumi hina momousagi onigumo doberman gasparde shuraiya anaguma rocks luffy_marine hancock".split(" ");
assert.equal(new Set(ids).size,46);
const hashes=new Set();let frames=0,aliases=0;
for(const id of ids){
 const d=A.list.find(x=>x.id===id);assert.ok(d,id);
 for(const name of [d.name,...d.aliases]){assert.equal(A.resolve(name),id,name);aliases++;}
 for(const v of A.variants(id))for(const blink of [false,true])for(const breath of [false,true]){
   const sp=A.render(id,blink,breath,v);assert.ok(sp,id);assert.equal(A.render(id,blink,breath,v),sp);
   const c=sp.c;assert.equal(c.width,32);assert.equal(c.height,44);let filled=0;
   for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(c.pixels[(y*c.width+x)*4+3]>200){filled++;assert.ok(x>0&&x<c.width-1&&y>0&&y<c.height-1,id+" clipping");}
   assert.ok(filled>50,id+" empty");assert.ok(sp.headTop<43);
   if(!blink&&!breath){const hash=Buffer.from(c.pixels).toString("base64");assert.ok(!hashes.has(hash),id+" "+v+" duplicate");hashes.add(hash);}
   frames++;
 }
 assert.equal(A.effectFor(id,d.move),d.effect);
}
assert.equal(A.resolve("백수 해적단의 울티"),"ulti");
assert.equal(A.resolve("로저와 가프"),"roger_garp");
assert.equal(A.resolve("가스파데 해적단의 부하"),null);
assert.equal(A.resolve("검은수염 해적단의 반 오거"),"van_auger");
assert.equal(A.npcId({name:"에드워드 뉴게이트",canonId:"whitebeard",storyCrew:true,age:20}),"whitebeard_young");
assert.equal(A.npcId({name:"카이도",canonId:"kaido",storyCrew:true,age:15}),"kaido_young");
assert.equal(A.npcId({name:"샬롯 링링",canonId:"bigmom",storyCrew:true,age:21}),"bigmom_young");
assert.equal(A.npcId({name:"마샬 D. 티치",canonId:"teach",storyRelative:true,age:2}),"teach_child");
assert.equal(A.npcId({name:"마샬 D. 티치",canonId:"teach",storyRelative:true,age:20}),"teach");
assert.equal(A.npcId({name:"카이도",canonId:"kaido",age:35}),"kaido");
assert.equal(A.npcId({name:"카이도",canonId:"kaido",storyCrew:true,age:60}),"kaido");
assert.equal(A.npcId({name:"울티"}),null);
assert.equal(A.npcId({name:"몽키 D. 루피",canonId:"luffy",age:19,shanksMarineLuffy:true}),"luffy_marine");
assert.equal(A.npcId({name:"몽키 D. 루피",canonId:"luffy",age:19}),"luffy");
console.log("PASS: "+ids.length+" sprite IDs, "+frames+" frames, "+hashes.size+" unique forms, "+aliases+" aliases");
