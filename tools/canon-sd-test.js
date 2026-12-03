/* Run: node tools/canon-sd-test.js (no dependencies). Strict pixel-surface regression. */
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
assert.equal(A.list.length,35);
let frames=0,fxFrames=0,aliases=0;const sprites=new Set(),effects=new Set();
for(const d of A.list){
 for(const variant of A.variants(d.id))for(const blink of [false,true])for(const breath of [false,true]){
  const sp=A.render(d.id,blink,breath,variant),c=sp.c;frames++;let filled=0;
  assert.equal(A.render(d.id,blink,breath,variant),sp,"cache");
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(c.pixels[(y*c.width+x)*4+3]>200){filled++;assert.ok(x>0&&x<c.width-1&&y>0&&y<c.height-1,d.name+" clipping");}
  assert.ok(filled,d.name+" empty");
 }
 for(const variant of d.id==="seaking"?A.seaForms:[""]){const c=A.render(d.id,false,false,variant).c,fp=Buffer.from(c.pixels).toString("base64");assert.ok(!sprites.has(fp),d.name+" "+variant+" duplicate");sprites.add(fp);}
 for(const n of [d.name,...d.aliases]){assert.equal(A.resolve(n),d.id,n);aliases++;}
 for(const move of A.moves(d.id)){const effect=A.effectFor(d.id,move);assert.ok(effect,move);effects.add(effect);for(const dir of [-1,1])for(const t of [.15,.45,.8]){const c=new Canvas();c.width=128;c.height=64;A.paintEffect(c.getContext("2d"),effect,t,dir);assert.ok(c.pixels.some((v,i)=>i%4===3&&v>0),move);fxFrames++;}}
 for(const name of ["공격","강력한 공격","방어"])assert.equal(A.effectFor(d.id,name),null);
 console.log("PASS",d.name);
}
assert.equal(A.resolve("해군 대장"),null);assert.equal(A.resolve("조로의 제자"),null);assert.equal(A.npcId({name:"루피"}),null);assert.equal(A.npcId({name:"롤로노아 조로"}),"zoro");assert.equal(A.npcId({name:"상디",canonId:"sanji"}),"sanji");
assert.equal(A.effectFor("whitebeard","대기를 움켜쥔다"),null);
assert.equal(A.resolve("S-와니 (세라핌 크로커다일)"),"wani");
assert.equal(A.resolve("해군 본부의 '후지토라' 잇쇼 대장"),"fujitora");
assert.equal(A.resolve("빅맘 해적단의 샬롯 카타쿠리"),"katakuri");
assert.equal(A.npcId({name:"보아 핸콕",dialogueProfile:"hancock"}),"hancock");
assert.equal(A.npcId({name:"핸콕"}),null);
assert.equal(A.effectFor("wani","사블레스"),null);
assert.equal(A.effectFor("wani","독룡 히드라"),"hydra");
assert.equal(A.effectFor("moria","그림자 빼앗기"),"shadowcut");
assert.equal(A.effectFor("hancock","메로메로 멜로우"),"hearts");
assert.equal(A.effectFor("ryokugyu","숲의 흡수"),"vines");
assert.equal(A.effectFor("fujitora","중력도"),"gravity");
console.log({sprites:sprites.size,frames,fxFrames,aliases,effects:effects.size});
