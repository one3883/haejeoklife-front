/* 사람이 아닌 전투 상대(짐승·해일)의 전용 도트. 원작 인물·해왕류·거대 사자·콜보산의 맹수·휴먼드릴은 canon-sd.js가 그린다.
 * 오른쪽을 보게 그린다(전투 화면이 상대를 좌우로 뒤집는다). 이름으로 고르고 난수를 쓰지 않는다. */
(function(root){
"use strict";
const W=60,H=44,INK="#202027",BONE="#f6f3df";
// [종류, 이름]
const RULES=[
 ["wave",/^거대한 해일$/],
 ["dino",/^(?:섬의 )?거대 생물$/],
 ["tiger",/^(?:.{1,8}의 |거대한 )?(?:맹수|호랑이|짐승)$/],
];
const kind=name=>{const n=String(name??"").trim().replace(/ \d+$/,"");return RULES.find(r=>r[1].test(n))?.[0]||null;};
const cache=new Map();
function paint(id){
 const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d",{willReadFrequently:true});
 const P=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
 const E=(x,y,rx,ry,col)=>{for(let j=-ry;j<=ry;j++){const a=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry+.6))));P(x-a,y+j,2*a+1,1,col);}};
 const L=(x,y,x2,y2,col,w=1)=>{const n=Math.max(Math.abs(x2-x),Math.abs(y2-y),1);for(let i=0;i<=n;i++)P(Math.round(x+(x2-x)*i/n),Math.round(y+(y2-y)*i/n),w,w,col);};
 const poly=(pts,col)=>{const ys=pts.map(p=>p[1]);for(let y=Math.min(...ys);y<=Math.max(...ys);y++){const hit=[];pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))hit.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));});hit.sort((a,b)=>a-b);for(let i=0;i+1<hit.length;i+=2)P(Math.round(hit[i]),y,Math.max(1,Math.round(hit[i+1]-hit[i])),1,col);}};
 // 지금까지 그린 모양의 바깥에 어두운 테두리를 두른다
 const outline=()=>{const d=g.getImageData(0,0,W,H).data,on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))P(x,y,1,1,INK);};
 const claws=(x,y)=>{for(let i=0;i<3;i++)P(x+i*2,y,1,1,BONE);};
 if(id==="tiger"){
  const A="#dd8a35",D="#b5662a",F="#f3dfb6";
  L(9,24,4,17,A,3);L(4,17,7,10,A,3);P(6,8,4,4,INK);
  P(13,30,5,10,D);P(33,30,5,10,D);
  E(24,25,15,7,A);E(37,24,7,8,A);E(24,30,12,2,F);
  P(9,28,6,8,A);P(9,35,5,5,A);P(38,28,6,8,A);P(39,34,5,6,A);
  P(9,39,7,2,F);P(39,39,7,2,F);
  E(46,18,8,7,A);P(39,9,4,4,A);P(48,9,4,4,A);P(40,10,2,2,F);P(49,10,2,2,F);
  E(50,22,5,3,F);P(47,25,7,3,F);outline();
  for(const x of [14,19,24,29])L(x,18,x+2,25,INK,2);L(34,17,36,23,INK,2);
  P(5,20,3,1,INK);P(4,15,3,1,INK);P(10,31,4,1,INK);P(10,34,4,1,INK);P(40,31,4,1,INK);P(40,35,4,1,INK);
  P(44,12,2,3,INK);P(47,12,1,2,INK);P(40,17,3,1,INK);P(40,20,3,1,INK);
  P(47,16,4,2,"#f5e04d");P(49,16,1,2,INK);P(46,15,5,1,INK);P(53,19,3,2,"#5a3030");
  P(47,23,8,3,"#8d2f33");P(48,23,1,2,BONE);P(53,23,1,3,BONE);P(50,25,1,1,BONE);claws(10,41);claws(40,41);
 }else if(id==="dino"){
  const A="#5f9a58",D="#437345",F="#cfdc9a";
  poly([[2,36],[4,31],[14,30],[20,20],[30,16],[36,22],[34,34],[20,37]],A);
  P(17,32,7,9,D);P(28,31,8,10,A);P(27,38,11,3,A);P(16,39,10,2,D);
  poly([[28,24],[33,10],[41,7],[43,14],[38,26]],A);
  poly([[34,3],[46,2],[56,8],[56,13],[44,14],[36,14]],A);poly([[41,15],[54,15],[52,19],[40,19]],A);
  L(36,24,41,27,A,2);P(41,27,3,2,A);poly([[30,20],[36,17],[36,32],[28,35]],F);outline();
  P(41,14,14,2,"#8d2f33");for(let x=43;x<55;x+=3)P(x,13,1,2,BONE);for(let x=42;x<53;x+=3)P(x,16,1,1,BONE);
  P(44,6,3,2,"#f5e04d");P(45,6,1,2,INK);P(43,5,5,1,INK);P(54,9,1,1,INK);
  for(const [x,y] of [[8,32],[14,28],[19,22],[25,18],[30,13]]){P(x,y-3,3,3,"#d97b42");P(x+1,y-4,1,1,"#d97b42");}
  for(const [x,y] of [[12,33],[19,27],[24,24],[22,31],[36,9]])P(x,y,2,2,D);claws(28,41);claws(17,41);P(43,29,1,1,BONE);
  for(let y=22;y<33;y+=3)P(30,y,5,1,"#a9b979");
 }else if(id==="wave"){
  const A="#2f7fb5",D="#1f5c8c",F="#eaf7fb",M="#6bbbdd";
  poly([[1,43],[2,26],[8,12],[20,3],[36,2],[48,9],[53,18],[50,24],[44,17],[36,15],[31,21],[33,31],[44,38],[58,43]],A);
  poly([[1,43],[3,32],[10,20],[18,16],[16,30],[24,43]],D);outline();
  L(8,16,20,7,M,2);L(20,7,35,6,M,2);L(35,6,47,13,M,2);L(12,26,20,13,M);L(20,34,24,14,M);L(26,38,28,17,M);
  for(const [x,y,r] of [[22,3,2],[30,2,2],[38,4,3],[45,8,3],[50,14,3],[52,20,2],[48,23,2]])E(x,y,r,r,F);
  for(const [x,y] of [[56,15],[55,24],[46,27],[41,20],[57,20],[14,6]])P(x,y,2,2,F);
  for(let x=26;x<58;x+=5)E(x,42,3,1,F);
 }
 return c;
}
function draw(name){
 const id=kind(name);if(!id)return null;
 if(!cache.has(id))cache.set(id,paint(id));
 const c=document.createElement("canvas");c.width=W;c.height=H;c.getContext("2d").drawImage(cache.get(id),0,0);return c;
}
root.BeastSD=Object.freeze({KINDS:RULES.map(r=>r[0]),kind,draw});
})(globalThis);
