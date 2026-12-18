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
  // Minimal DOM with actual change handlers and canvas preview. No external browser dependencies.
  class El {
    constructor(tag){this.tagName=tag;this.style={};this.children=[];this.attrs={};this.textContent="";this.value="";this.disabled=false;this.events={};}
    append(...children){this.children.push(...children);}
    setAttribute(k,v){this.attrs[k]=String(v);}
    get options(){return this.children.filter(x=>x.tagName==="option");}
    addEventListener(k,f){this.events[k]=f;}
  }
  const window={addEventListener(){}},box={getBoundingClientRect(){return {width:0,height:0};},style:{}};
  const document={getElementById(){return box;},createElement(tag){return tag==="canvas"?Object.assign(canvas(),{tagName:"canvas"}):new El(tag);},addEventListener(){}};
  new Function("window","document","MutationObserver","matchMedia","setInterval","showArtFor",source)(window,document,class{observe(){}},()=>({matches:true}),()=>{},()=>{});
  const A=window.CharacterAppearance,W=window.PlayerWeaponSD;
  const assert=require("node:assert/strict");
  const player=()=>({name:"검사",birthYear:1500,race:"인간",gender:"남성",age:25,health:100,status:"민간인",job:"민간인",flags:{},abilities:["엔마","화도 일문자","명도•슈스이","슈스이","라그니르(철뢰)","패왕색 패기","고무고무 열매"],money:10});
  const p=player(),original=p.abilities.slice();assert.equal(W.display(p),"auto");assert.equal(W.resolve(p),"화도 일문자");
  assert.deepEqual(W.owned(p),["엔마","화도 일문자","슈스이","라그니르 (철뢰)"]);
  const pixels=q=>Buffer.from(W.preview(q).getContext("2d").getImageData(0,0,32,44).data);
  const auto=pixels(p);
  assert.equal(W.equipDisplay(p,"요루"),false);assert.equal(W.equipDisplay(p,"패왕색 패기"),false);
  assert.equal(W.equipDisplay(p,"명도•슈스이"),true);assert.equal(W.resolve(p),"슈스이");const sword=pixels(p);
  assert.equal(W.equipDisplay(p,"라그니르"),true);assert.equal(W.resolve(p),"라그니르 (철뢰)");const hammer=pixels(p);
  assert.equal(W.equipDisplay(p,"none"),true);assert.equal(W.resolve(p),null);const empty=pixels(p);
  assert.ok(!sword.equals(hammer)&&!sword.equals(empty)&&!hammer.equals(empty)&&!auto.equals(empty));
  assert.deepEqual(p.abilities,original);assert.equal(p.money,10);assert.ok(A.initialAvailable(p),"weapon selection should not consume free appearance");
  const saved=JSON.parse(JSON.stringify(p));assert.equal(W.display(saved),"none");assert.equal(W.resolve(saved),null);
  assert.equal(W.equipDisplay(saved,"슈스이"),true);const reload=JSON.parse(JSON.stringify(saved));assert.equal(W.resolve(reload),"슈스이");
  reload.abilities=reload.abilities.filter(v=>v!=="슈스이"&&v!=="명도•슈스이");assert.equal(W.display(reload),"auto");assert.equal(W.resolve(reload),"화도 일문자");
  assert.equal(W.equipDisplay(p,"auto"),true);assert.equal(W.resolve(p),"화도 일문자");assert.equal(p.look.weaponDisplay,undefined);
  for(const name of W.names){const q=player();q.abilities=[name];assert.ok(W.owned(q).length===1,name);assert.equal(W.equipDisplay(q,name),true,name);assert.notEqual(W.resolve(q),null,name);assert.ok(!pixels(q).equals(pixels({...q,look:{...q.look,weaponDisplay:"none"}})),name+" visible");}
  const story={...player(),story:{mode:"shanks"},flags:{storyMode:true},look:{...p.look,weaponDisplay:"none"}};
  assert.equal(W.display(story),"auto");assert.equal(W.equipDisplay(story,"슈스이"),false);
  const form={...player(),fruit:"찰강찰강 열매",flags:{awakened:true}};
  // The stored cosmetic still resolves, but the existing special transformation hides it.
  assert.equal(W.equipDisplay(form,"슈스이"),true);assert.equal(W.resolve(form),"슈스이");
  // Confirming clothes afterward does not erase the equipped cosmetic or change combat inventory.
  assert.ok(A.equip(form,A.current(form),true));assert.equal(W.resolve(form),"슈스이");
  const q=player();let changes=0,allowed=true;const root=A.mount(q,{allowed:()=>allowed,paidAllowed:()=>true,changed:()=>changes++,shop:()=>{}});
  const walk=e=>[e,...(e.children||[]).flatMap(walk)];const elements=walk(root),select=elements.find(e=>e.attrs?.["aria-label"]==="손에 들 무기"),button=elements.find(e=>e.textContent==="무기 외형 적용 (무료)"),preview=elements.find(e=>e.tagName==="canvas");
  const readPreview=()=>Buffer.from(preview.getContext("2d").getImageData(0,0,32,44).data);
  assert.deepEqual(select.options.map(o=>o.value),["auto","none","엔마","화도 일문자","슈스이","라그니르 (철뢰)"]);
  assert.equal(button.disabled,true);const before=readPreview();select.value="라그니르 (철뢰)";root.events.change({target:select});
  assert.notEqual(readPreview().toString("base64"),before.toString("base64"));assert.equal(W.display(q),"auto");assert.equal(changes,0);assert.equal(button.disabled,false);
  button.onclick();assert.equal(W.display(q),"라그니르 (철뢰)");assert.equal(changes,1);
  allowed=false;select.value="none";root.events.change({target:select});assert.equal(button.disabled,true);button.onclick();assert.equal(W.display(q),"라그니르 (철뢰)");assert.equal(changes,1);
  allowed=true;select.value="요루";button.onclick();assert.equal(W.display(q),"라그니르 (철뢰)");assert.equal(changes,1);
  return "PASS: "+W.names.length+" displayed weapons, ownership and aliases, legacy auto, hidden weapon, persisted visual only, safe fallback, free customization independent, live DOM preview and confirm";
}
console.log(test(fs.readFileSync(path.join(__dirname,"../pixel-avatar.js"),"utf8")));
