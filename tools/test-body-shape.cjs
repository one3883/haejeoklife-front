"use strict";
const fs=require("node:fs"),path=require("node:path");
function test(source){
  function check(v,msg){if(!v)throw Error(msg);}
  function canvas(){
    const c={width:32,height:44,style:{},setAttribute(){}};let pixels;
    const get=()=>{if(!pixels||pixels.length!==c.width*c.height*4)pixels=new Uint8ClampedArray(c.width*c.height*4);return pixels;};
    const g={globalAlpha:1,fillStyle:"#000",fillRect(x,y,w,h){for(let j=Math.max(0,Math.floor(y));j<Math.min(c.height,Math.ceil(y+h));j++)for(let i=Math.max(0,Math.floor(x));i<Math.min(c.width,Math.ceil(x+w));i++){const a=(j*c.width+i)*4;get()[a+3]=Math.round(255*this.globalAlpha);}},clearRect(x,y,w,h){for(let j=Math.max(0,y|0);j<Math.min(c.height,y+h);j++)for(let i=Math.max(0,x|0);i<Math.min(c.width,x+w);i++)get().fill(0,(j*c.width+i)*4,(j*c.width+i)*4+4);},getImageData(x,y,w,h){const data=new Uint8ClampedArray(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const xx=x+i,yy=y+j;if(xx>=0&&xx<c.width&&yy>=0&&yy<c.height)data.set(get().subarray((yy*c.width+xx)*4,(yy*c.width+xx)*4+4),(j*w+i)*4);}return {data};},putImageData(img){pixels=img.data.slice();},drawImage(src){pixels=src.getContext("2d").getImageData(0,0,src.width,src.height).data.slice();}};
    c.getContext=()=>g;return c;
  }
  const window={addEventListener(){}},box={getBoundingClientRect(){return {width:0,height:0};},style:{}};
  const document={getElementById(){return box;},createElement(tag){check(tag==="canvas","unexpected element "+tag);return canvas();},addEventListener(){}};
  new Function("window","document","MutationObserver","matchMedia","setInterval","showArtFor",source)(window,document,class{observe(){}},()=>({matches:true}),()=>{},()=>{});
  const A=window.CharacterAppearance, R=window.PlayerWeaponSD;
  const player=()=>({name:"테스트",birthYear:1500,race:"인간",gender:"남성",age:25,health:100,status:"민간인",job:"민간인",flags:{},abilities:[]});
  const p=player();check(A.bodyType(p.look)==="normal"&&A.canChangeBodyType(p),"legacy default");
  check(!A.changeBodyType(p,"normal")&&!A.changeBodyType(p,"invalid")&&A.canChangeBodyType(p),"no-op and invalid do not consume");
  const shapes=new Map();
  for(const type of Object.keys(A.bodyTypes)){
    const q=player();if(type!=="normal")check(A.changeBodyType(q,type),"change "+type);
    const c=R.preview(q);check(c.width===32&&c.height===44,"canvas dimensions");
    const d=c.getContext("2d").getImageData(0,0,32,44).data;
    const shape=Array.from(d).filter((_,i)=>i%4===3).map(a=>a>200?"1":"0").join("");
    check(![...shapes.values()].includes(shape),"duplicate silhouette: "+type);shapes.set(type,shape);
    if(type==="normal")continue;
    const saved=JSON.parse(JSON.stringify(q));check(A.bodyType(saved.look)===type&&!A.canChangeBodyType(saved),"saved lock");
    check(!A.changeBodyType(saved,"normal")&&!A.changeBodyType(saved,type==="tall"?"upper":"tall"),"second change denied");
    check(A.equip(saved,A.current(saved),true),"first customization remains available");
    check(A.bodyType(saved.look)===type&&!A.canChangeBodyType(saved),"first customization preserves body");
    check(A.purchase(saved,"hairStyle",(A.current(saved).hairStyle+1)%A.catalog.hairStyle.length),"hair purchase");
    check(A.bodyType(saved.look)===type&&!A.canChangeBodyType(saved),"shop preserves body");
  }
  const rowWidth=(type,y)=>shapes.get(type).slice(y*32,(y+1)*32).split("1").length-1;
  check(rowWidth("upper",28)>=rowWidth("upper",35)+6,"upper type has visibly tapered chest to waist");
  check(rowWidth("upper",39)<rowWidth("bulky",39),"upper type keeps slimmer legs");
  check(rowWidth("bulky",28)===rowWidth("bulky",32),"bulky torso remains broad");
  const existing=player();check(A.equip(existing,A.current(existing),true),"existing customized player");check(A.changeBodyType(existing,"upper"),"independent body change");
  check(!A.changeBodyType({...player(),flags:{storyMode:true}},"upper"),"canon story stays fixed");
  const baby=player();baby.age=0;const before=R.preview(baby).getContext("2d").getImageData(0,0,32,44).data.join(",");check(A.changeBodyType(baby,"upper"),"infant can choose");const after=R.preview(baby).getContext("2d").getImageData(0,0,32,44).data.join(",");check(before===after,"infant proportions unchanged");
  return "PASS: "+shapes.size+" distinct SD silhouettes; one-time lock, JSON reload, legacy/customized saves, wardrobe/hair, story and infant checks";
}
console.log(test(fs.readFileSync(path.join(__dirname,"../pixel-avatar.js"),"utf8")));
