/* Island development: persistent 5–7 tile isometric construction board, six-turn planning. */
(function(root){
"use strict";
const SIZE=5,TURNS=6;
const TYPES={
 house:{name:"주택",cost:250000,p:2,s:0,a:4,pop:8,food:0,icon:"house",color:"#d5a26a",benefit:"수용 인구 +8"},
 market:{name:"시장",cost:550000,p:7,s:0,a:3,pop:0,food:0,icon:"market",color:"#cf8551",benefit:"세수 증가·무역 소식"},
 farm:{name:"농장",cost:300000,p:3,s:0,a:2,pop:0,food:12,icon:"farm",color:"#9eb64e",benefit:"식량 생산"},
 port:{name:"항구",cost:850000,p:8,s:2,a:3,pop:0,food:0,icon:"port",color:"#669fb8",benefit:"경제 및 교역 성장"},
 guard:{name:"방어시설",cost:450000,p:1,s:8,a:2,pop:0,food:0,icon:"tower",color:"#899aa9",benefit:"영토 방어력 +12"},
 training:{name:"훈련장",cost:400000,p:1,s:4,a:3,pop:0,food:0,icon:"training",color:"#b98b62",benefit:"현지 전투력 성장·영토 방어력 +6"},
 hospital:{name:"병원",cost:700000,p:2,s:3,a:7,pop:0,food:0,icon:"house",color:"#d2e0d9",benefit:"현지 연간 체력 회복"},
 school:{name:"학교",cost:500000,p:3,s:1,a:5,pop:0,food:0,icon:"house",color:"#e3c15e",benefit:"현지 연간 지식 성장"},
 shipyard:{name:"조선소",cost:1000000,p:8,s:2,a:3,pop:0,food:0,icon:"port",color:"#b89466",benefit:"자신의 영토에서 연간 선체 수리"},
 tavern:{name:"술집",cost:650000,p:4,s:0,a:5,pop:0,food:0,icon:"market",color:"#bf9163",tier:2,benefit:"선원 지원 사건"},
 fortress:{name:"요새",cost:1800000,p:1,s:12,a:3,pop:0,food:0,icon:"tower",color:"#778896",tier:2,benefit:"영토 방어력 +22"},
 tradeport:{name:"무역항",cost:2400000,p:12,s:3,a:5,pop:0,food:0,icon:"port",color:"#588c9e",tier:3,benefit:"연간 교역 수입 및 무역 사건"},
 palace:{name:"궁전",cost:5000000,p:6,s:5,a:10,pop:0,food:0,icon:"tower",color:"#d4b579",tier:4,benefit:"주민 평가 유지 및 통치 수입"}
};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const LEVELS=["작은 마을","번영하는 마을","무역 도시","해상 강국"];
const SKY_LEVELS=["작은 하늘 마을","번영하는 하늘 마을","공중 교역 도시","하늘의 대도시"];
function levelName(island,sky=false){return (sky?SKY_LEVELS:LEVELS)[tierOf(island)-1];}
const SKY_FACILITIES={port:"공중 선착장",tradeport:"공중 교역항",shipyard:"정비소"};
function facilityName(k,sky=false){return (sky&&SKY_FACILITIES[k])||TYPES[k]?.name||k;}
const sizeOf=tiles=>[25,36,49].includes(tiles?.length)?Math.sqrt(tiles.length):SIZE;
const coast=k=>["port","shipyard","tradeport"].includes(k);
const tierOf=island=>Math.max(1,Math.min(4,Math.floor(Number(island?.grid?.tier)||1)));
function neighbors(i,size=SIZE){const x=i%size,y=Math.floor(i/size);return [x>0?i-1:-1,x<size-1?i+1:-1,y>0?i-size:-1,y<size-1?i+size:-1].filter(n=>n>=0);}
function remap(i,from,to){return (Math.floor(i/from)+to-from)*to+i%from;}
function expand(tiles,to){const from=sizeOf(tiles),out=Array(to*to).fill(null);for(let i=0;i<tiles.length;i++)out[remap(i,from,to)]=tiles[i];return out;}
function stage(island,tiles){
 const s=score(tiles),count=tiles.filter(Boolean).length;let level=tierOf(island);
 if(!s.shortage){
  if(count>=5&&s.population>=8&&island.prosperity>=60)level=Math.max(level,2);
  if(count>=10&&s.population>=16&&island.prosperity>=75&&island.approval>=55)level=Math.max(level,3);
  if(count>=17&&s.population>=24&&island.prosperity>=90&&island.approval>=70&&island.security>=65)level=4;
 }
 return level;
}
function upgrade(island){const grid=island.grid;if(!grid||!Array.isArray(grid.tiles))return false;
 const before=tierOf(island),tier=stage(island,grid.tiles),size=Math.max(sizeOf(grid.tiles),Math.min(7,4+tier));
 if(size>sizeOf(grid.tiles))grid.tiles=expand(grid.tiles,size);
 grid.tier=tier;grid.v=2;return tier>before;
}
function unlocked(island,k){return own(TYPES,k)&&tierOf(island)>=(TYPES[k].tier||1);}
function counts(island){const out={};for(const k of Array.isArray(island?.grid?.tiles)?island.grid.tiles:Object.keys(island?.buildings||{})){if(own(TYPES,k))out[k]=(out[k]||0)+1;}return out;}
function requirements(island){return ["시설 5개 · 주민 8 · 경제 60 · 식량 충분","시설 10개 · 주민 16 · 경제 75 · 주민 평가 55 · 식량 충분","시설 17개 · 주민 24 · 경제 90 · 주민 평가 70 · 치안 65 · 식량 충분","최고 발전 단계"][tierOf(island)-1];}
function terrain(name,size=SIZE){
 let h=0;for(const c of String(name))h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;
 const t=Array(25).fill("land");
 for(let x=0;x<5;x++)t[20+x]="water";
 const candidates=[0,1,2,3,4,5,9,10,14];
 const first=h%candidates.length,second=(first+3+((h>>>8)%5))%candidates.length;
 t[candidates[first]]=t[candidates[second]]="mountain";
 if(size===SIZE)return t;
 const out=Array(size*size).fill("land");for(let x=0;x<size;x++)out[(size-1)*size+x]="water";
 for(let i=0;i<t.length;i++)if(t[i]==="mountain")out[remap(i,SIZE,size)]="mountain";
 return out;
}
function fits(t,i,k){return Number.isInteger(i)&&i>=0&&i<t.length&&own(TYPES,k)&&t[i]==="land"&&(!coast(k)||neighbors(i,sizeOf(t)).some(j=>t[j]==="water"));}
function layout(island,name){
 const old=island?.grid?.tiles,size=sizeOf(old),t=terrain(name,size);
 const tiles=Array(size*size).fill(null);
 if(Array.isArray(old))for(let i=0;i<tiles.length;i++)if(fits(t,i,old[i]))tiles[i]=old[i];
 // Import completed and pending legacy facilities exactly once, without charging or repeating effects.
 const legacy=new Set(Object.keys(island?.buildings||{}).filter(k=>own(TYPES,k)));
 if(own(TYPES,island?.project?.id))legacy.add(island.project.id);
 for(const k of [...legacy].sort((a,b)=>Number(coast(b))-Number(coast(a)))){
  if(tiles.includes(k))continue;
  const i=t.findIndex((_,i)=>!tiles[i]&&fits(t,i,k));
  if(i>=0)tiles[i]=k;
 }
 return {terrain:t,tiles};
}
function score(tiles){
 let population=0,food=0,market=0,guard=0,training=0,synergy=0;
 for(let i=0;i<tiles.length;i++){
  const k=tiles[i],b=TYPES[k];if(!b||!own(TYPES,k))continue;
  population+=b.pop;food+=b.food;if(k==="market")market++;if(k==="guard")guard++;if(k==="training")training++;
  for(const j of neighbors(i,sizeOf(tiles)).filter(j=>j>i)){
   const l=tiles[j],pair=[k,l].sort().join("/");
   if(pair==="farm/farm"){food+=3;synergy++;}
   if(pair==="house/market"||pair==="market/port"||pair==="port/shipyard"||pair==="guard/house"||pair==="guard/training"){synergy++;}
  }
 }
 return {population,food,market,guard,training,synergy,shortage:Math.max(0,population-food)};
}
function validate(island,name,commands,budget){
 if(!Array.isArray(commands)||commands.length!==TURNS||!Number.isFinite(budget)||budget<0)return null;
 const {terrain:t,tiles}=layout(island,name),before=score(tiles);
 let cost=0,p=0,s=0,a=0;const added=[];
 for(const cmd of commands){
  if(cmd===null)continue;
  if(!cmd||!unlocked(island,cmd.k)||!fits(t,cmd.i,cmd.k)||tiles[cmd.i])return null;
  const b=TYPES[cmd.k];cost+=b.cost;if(cost>budget)return null;
  tiles[cmd.i]=cmd.k;added.push({i:cmd.i,k:cmd.k});p+=b.p;s+=b.s;a+=b.a;
 }
 if(!added.length)return null;
 const after=score(tiles),bonus=Math.max(0,after.synergy-before.synergy);
 p+=bonus;s+=Math.floor(bonus/2);a+=bonus-Math.ceil(Math.max(0,after.shortage-before.shortage)/4);
 return {tiles,cost,added,effects:{prosperity:p,security:s,approval:a},stats:after};
}
function preview(island,name,commands,budget){
 const filled=[...commands];while(filled.length<TURNS)filled.push(null);
 return validate(island,name,filled,budget);
}
function mount(parent,{island,name,budget,enabled,commit,sky=false}){
 const base=layout(island,name),size=sizeOf(base.tiles),label=k=>facilityName(k,sky);let commands=[],selected=-1,type="house",done=false;
 const make=(p,tag,text,style)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(style)x.style.cssText=style;p.appendChild(x);return x;};
 const button=(p,label,fn,disabled=false)=>{const b=make(p,"button",label,"min-height:38px;padding:6px;white-space:normal");b.className="btn secondary";b.type="button";b.disabled=disabled;b.onclick=fn;return b;};
 const wrap=make(parent,"section",undefined,"border:1px solid #83969a66;border-radius:10px;padding:8px;background:#15282c;color:#f2ead5;overflow:hidden");
 const head=make(wrap,"div",undefined,"display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;font-size:13px");
 const status=make(head,"strong"),money=make(head,"span");
 const hint=make(wrap,"p","","font-size:12px;margin:6px 0");
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox",`0 0 ${size*88+40} ${size*46+110}`);svg.setAttribute("aria-label",`섬 건설 지도, ${size}행 ${size}열`);svg.style.cssText="display:block;width:100%;height:auto;max-height:42vh;background:#112127;border-radius:6px;touch-action:manipulation";wrap.appendChild(svg);
 const stats=make(wrap,"div",undefined,"font-size:12px;line-height:1.6;margin:6px 0");
 const palette=make(wrap,"div",undefined,"display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px");
 const buttons=make(wrap,"div",undefined,"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-top:8px");
 const detail=make(wrap,"p","","font-size:12px;min-height:2em");
 const fmt=n=>Math.round(n).toLocaleString()+" 베리";
 function node(p,tag,attrs){const x=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);p.appendChild(x);return x;}
 function poly(p,pts,fill,stroke="#172b2d"){return node(p,"polygon",{points:pts.map(q=>q.join(",")).join(" "),fill,stroke,"stroke-width":1.5,"stroke-linejoin":"round"});}
 const rect=(p,x,y,w,h,fill)=>node(p,"rect",{x,y,width:w,height:h,fill});
 function art(g,k,x,y){
  const b=TYPES[k];if(!b)return;
  if(b.icon==="farm"){poly(g,[[x-29,y],[x,y-14],[x+29,y],[x,y+14]],"#847746");for(let j=-2;j<=2;j++)poly(g,[[x+j*9-9,y-8+j*4],[x+j*9-5,y-10+j*4],[x+j*9+11,y-2+j*4],[x+j*9+7,y+j*4]],"#a9cf61","none");return;}
  if(b.icon==="training"){poly(g,[[x-28,y],[x,y-13],[x+28,y],[x,y+13]],"#bb9a70");for(let j=-1;j<=1;j++){rect(g,x+j*13-2,y-22,4,25,"#573b2b");rect(g,x+j*13-5,y-20,10,7,"#e2c796");}return;}
  if(b.icon==="port"){poly(g,[[x-27,y-1],[x,y-13],[x+29,y],[x,y+16]],"#bc905f");for(let j=-2;j<=2;j++)node(g,"line",{x1:x+j*10-8,y1:y-8+j*4,x2:x+j*10+9,y2:y+4+j*4,stroke:"#654f40","stroke-width":2});rect(g,x-3,y-30,5,30,"#e0d0ae");poly(g,[[x+2,y-29],[x+19,y-19],[x+2,y-18]],"#d4e4da");return;}
  const h=b.icon==="tower"?39:24,w=b.icon==="tower"?12:21;
  poly(g,[[x-w,y-5],[x,y+7],[x,y+7-h],[x-w,y-5-h]],b.color);
  poly(g,[[x,y+7],[x+w,y-5],[x+w,y-5-h],[x,y+7-h]],"#8a775f");
  poly(g,[[x-w-3,y-5-h],[x,y-18-h],[x+w+3,y-5-h],[x,y+10-h]],b.icon==="market"?"#b84c40":b.icon==="tower"?"#697d8b":"#bd664b");
  rect(g,x-11,y-9,6,10,"#3c3830");rect(g,x+6,y-15,5,6,"#f7d989");
  if(k==="hospital"){rect(g,x-5,y-h-9,10,4,"#fff");rect(g,x-2,y-h-12,4,10,"#fff");}
 }
 function draw(){
  const plan=preview(island,name,commands,budget),tiles=plan?.tiles||base.tiles,t=base.terrain,sp=plan?.stats||score(tiles);
  const remaining=budget-(plan?.cost||0),editable=enabled&&!done&&commands.length<TURNS;
  status.textContent=levelName(island,sky)+" · "+size+"×"+size+" · 건설 계획 "+Math.min(commands.length+1,TURNS)+"/"+TURNS+"턴 · 남은 행동 "+(TURNS-commands.length);
  money.textContent="남은 예산 "+fmt(remaining);
  hint.textContent=!enabled?"올해 행동 기회를 사용했거나 건설할 수 없는 섬입니다.":commands.length===TURNS?"계획이 끝났습니다. 확정하면 실제 재산과 섬 상태에 반영됩니다.":"건물 선택 → 빈 타일 선택 → 건설. 한 턴에 하나씩 배치할 수 있습니다.";
  svg.replaceChildren();
  for(let i=0;i<tiles.length;i++){
   const col=i%size,row=Math.floor(i/size),x=(size*88+40)/2+(col-row)*44,y=59+(col+row)*23;
   const g=node(svg,"g",{role:"button",tabindex:"0","aria-label":(row+1)+"행 "+(col+1)+"열 "+(tiles[i]?label(tiles[i]):t[i]==="land"?"빈 땅":t[i]==="water"?(sky?"구름":"바다"):"산"),"aria-pressed":String(selected===i)});
   g.style.cursor="pointer";
   const fill=t[i]==="water"?(sky?"#c4dce0":"#3d8195"):t[i]==="mountain"?"#62746a":(col+row)%2?"#6d8859":"#789663";
   poly(g,[[x-44,y],[x,y+23],[x,y+32],[x-44,y+9]],t[i]==="water"?(sky?"#99b9ca":"#25546b"):"#405a3e");
   poly(g,[[x,y+23],[x+44,y],[x+44,y+9],[x,y+32]],t[i]==="water"?(sky?"#abc8d4":"#2c657b"):"#344b37");
   poly(g,[[x-44,y],[x,y-23],[x+44,y],[x,y+23]],fill,selected===i?"#ffe08a":tiles[i]?"#32443a":"#4c6a50");
   if(t[i]==="mountain"){poly(g,[[x-24,y+5],[x-2,y-39],[x+24,y+5],[x,y+15]],"#77786d");poly(g,[[x-2,y-39],[x+24,y+5],[x,y+15]],"#505a56");poly(g,[[x-2,y-39],[x-11,y-20],[x+6,y-23]],"#d5d5bd","none");}
   if(t[i]==="water")node(g,"path",{d:"M"+(x-18)+" "+y+" l8 -4 8 4 8 -4 8 4",stroke:sky?"#f6fbf5":"#9bc8cb","stroke-width":2,fill:"none"});
   if(tiles[i])art(g,tiles[i],x,y);
   if(editable&&!tiles[i]&&fits(t,i,type))poly(g,[[x-40,y],[x,y-20],[x+40,y],[x,y+20]],"none",selected===i?"#ffe08a":"#a9c28b");
   if(selected===i)node(g,"polygon",{points:[[x-44,y],[x,y-23],[x+44,y],[x,y+23]].map(q=>q.join(",")).join(" "),fill:"none",stroke:"#ffe08a","stroke-width":3,"pointer-events":"none"});
   g.onclick=()=>{selected=i;draw();};g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();selected=i;draw();svg.children[i]?.focus();}};
  }
  const ef=plan?.effects||{prosperity:0,security:0,approval:0};
  stats.textContent="다음 단계: "+requirements(island)+" | 주민 "+sp.population+" · 식량 "+sp.food+" · 인접 보너스 "+sp.synergy+" · 경제 "+signed(ef.prosperity)+" / 치안 "+signed(ef.security)+" / 주민 평가 "+signed(ef.approval)+(sp.shortage?" · 식량 부족 "+sp.shortage:"");
  palette.replaceChildren();
  for(const [k,b] of Object.entries(TYPES)){
   const btt=button(palette,label(k)+" · "+(b.cost/10000)+"만"+(!unlocked(island,k)?" (단계 "+b.tier+")":""),()=>{type=k;draw();},!editable||remaining<b.cost||!unlocked(island,k));
   btt.style.fontSize="11px";btt.style.borderColor=type===k?"#f9d178":"#7c9290";btt.setAttribute("aria-pressed",String(type===k));btt.title=effectText(b);
  }
  detail.textContent=selected<0?label(type)+" — "+effectText(TYPES[type]):(tiles[selected]?label(tiles[selected])+(island?.project?.id===tiles[selected]?" (기존 공사 중)":" (배치됨)"):t[selected]==="mountain"?"산악 지형: 건설 불가":t[selected]==="water"?(sky?"구름: 건설 불가":"바다: 건설 불가"):!fits(t,selected,type)?(sky?"공중 선착장·정비소·교역항은 구름에 인접한 땅에만 건설할 수 있습니다.":"항구·조선소·무역항은 바다에 인접한 땅에만 건설할 수 있습니다."):label(type)+" 건설 가능 · "+effectText(TYPES[type]));
  buttons.replaceChildren();
  button(buttons,"건설하고 턴 종료",()=>{commands.push({i:selected,k:type});selected=-1;draw();},!editable||selected<0||!!tiles[selected]||!fits(t,selected,type)||remaining<TYPES[type].cost);
  button(buttons,"건설 없이 턴 넘기기",()=>{commands.push(null);selected=-1;draw();},!editable);
  button(buttons,"이전 턴 되돌리기",()=>{commands.pop();selected=-1;draw();},!enabled||done||!commands.length);
  const confirm=button(buttons,"계획 확정 · "+fmt(plan?.cost||0),()=>{if(done||commands.length!==TURNS||!plan)return;
   const text="이 배치에 "+fmt(plan.cost)+"을 사용하고 올해 행동을 완료할까요?",yes=()=>{if(done)return;done=true;if(!commit(commands.map(c=>c&&{...c}))){done=false;detail.textContent="현재 조건이 변경되어 건설할 수 없습니다.";}};
   if(root.GameDialog)root.GameDialog.ask(text,yes,"확정한다");else if(root.confirm(text))yes();
  },!enabled||done||commands.length!==TURNS||!plan);
  confirm.style.borderColor="#dbb36a";
 }
 function signed(n){return (n>=0?"+":"")+n;}
 function effectText(b){return "경제 +"+b.p+" · 치안 +"+b.s+" · 주민 평가 +"+b.a+(b.pop?" · 주민 +"+b.pop:"")+(b.food?" · 식량 +"+b.food:"")+(b.benefit?" · "+b.benefit:"");}
 draw();
}
root.IslandDevelopment={SIZE,TURNS,TYPES,LEVELS,levelName,facilityName,tierOf,stage,upgrade,counts,requirements,terrain,neighbors,fits,layout,score,validate,preview,mount};
if(typeof module!=="undefined"&&module.exports)module.exports=root.IslandDevelopment;
})(typeof window!=="undefined"?window:globalThis);
