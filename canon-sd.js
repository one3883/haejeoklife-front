(function canonSD(){
"use strict";
const D=[
["luffy","루피",["몽키 D. 루피","밀짚모자 루피","루피와 밀짚모자 해적단"],"고무고무 피스톨","rubber"],
["zoro","조로",["롤로노아 조로","삼도류 검사 롤로노아 조로"],"삼도류 참격","triple"],
["shanks","샹크스",["붉은 머리 샹크스","빨간 머리 샹크스","샹크스와 빨간 머리 해적단","사황 붉은 머리 샹크스"],"패왕색을 두른 일격","haki"],
["kaido","카이도",["백수의 카이도","카이도와 백수 해적단"],"뇌명팔괘","clubthunder"],
["bigmom","빅맘",["빅 맘","샬롯 링링","링링","빅맘과 빅맘 해적단"],"프로메테우스","fire"],
["teach","검은수염",["검은 수염","마샬 D. 티치","마셜 D. 티치","티치","검은수염 해적단","검은수염 해적단의 마샬 D. 티치"],"흡인 — 블랙 홀","dark"],
["mihawk","미호크",["쥬라큘 미호크","쥬라큘·미호크","세계 최강의 검사 쥬라큘 미호크","세계 최강의 검사 미호크","매의 눈 미호크"],"흑도 요루의 참격","greatslash"],
["crocodile","크로커다일",["사 크로커다일","사막의 왕 크로커다일"],"사블레스","sand"],
["akainu","아카이누",["사카즈키","사카즈키(아카이누)","해군 본부의 아카이누 대장 부대","해군 대장 아카이누","아카이누 대장","해군 원수 아카이누"],"명구 — 마그마 주먹","magma"],
["kizaru","키자루",["볼사리노","볼사리노(키자루)","해군 키자루","키자루 대장"],"빛의 연탄","laser"],
["arlong","아론",["톱상어 아론"],"키리바치 톱날 검","saw"],
["imu","이무",["변신한 이무","변신한 이무와 신의 기사단"],"그림자 잠식","shadow"],
["ace","에이스",["포트거스 D. 에이스","이글이글 열매 능력자 포트거스 D. 에이스","불주먹 에이스"],"불주먹","fire"],
["whitebeard","흰수염",["흰 수염","에드워드 뉴게이트","뉴게이트","흔들흔들 열매 능력자 에드워드 뉴게이트"],"진동 — 해진","quake"],
["law","트라팔가 로",["트라팔가 D. 워텔 로","수술수술 열매 능력자 트라팔가 로","죽음의 외과의 트라팔가 로","로"],"룸 — 감마 나이프","room"],
["sanji","상디",["검은다리 상디","빈스모크 상디","검은 다리 상디"],"디아블 잠브","kick"],
["garp","가프",["몽키 D. 가프","해군 영웅 몽키 D. 가프","해군 영웅 가프"],"주먹 뼈 충돌","shock"],
["kuma","쿠마",["바솔로뮤 쿠마","폭군 바솔로뮤 쿠마"],"우르수스 쇼크","paw"],
["lucci","롭 루치",["루치","CP0 롭 루치","CP9 롭 루치"],"지건","finger"],
["jack","잭",["가뭄 잭","가뭄의 잭","백수 해적단 대간판 가뭄의 잭"],"쌍검 참격","dual"],
["ryuma","좀비 류마",["류마","시모츠키 류마","검호 류마"],"슈스이 참격","slash"],
["daz","다즈 보네스",["다즈 보니스","강철 인간 다즈 보네스","Mr. 1","Mr.1","미스터 1"],"스파스파 팔 칼날","blade"],
["aokiji","아오키지",["쿠잔","쿠잔(아오키지)","아오키지 대장","해군 대장 아오키지"],"아이스 타임","ice"],
["doflamingo","도플라밍고",["돈키호테 도플라밍고","천야차 도플라밍고"],"새장 — 조여드는 실","thread"]
];
const normalize=v=>String(v??"").normalize("NFKC").toLowerCase().replace(/[.'’‘"“”·・\s()[\]_-]/g,"");
const ids=new Map(),aliases=new Map();
for(const [id,name,alt,move,effect] of D){const d=Object.freeze({id,name,aliases:Object.freeze(alt),move,effect});ids.set(id,d);for(const a of [name,...alt])aliases.set(normalize(a),id);}
function resolve(name){
 const n=normalize(name);if(!n)return null;
 if(aliases.has(n))return aliases.get(n);
 // Only recognized titles, never arbitrary substring matches or generic crew names.
 const title=/^(?:왕하칠무해|칠무해|해군본부의|해군본부|해군영웅|해군대장|해군원수|해군중장|해군|사황|선장|대장|중장|원수|cp[09]|세계최강의검사|삼도류검사|밀짚모자|붉은머리|빨간머리|죽음의외과의|검은다리|불주먹|톱상어|가뭄의|백수의|천야차|폭군|강철인간)/;
 let short=n;for(let i=0;i<4;i++)short=short.replace(title,"");
 short=short.replace(/(?:대장|중장|원수|선장|대장부대)$/,"");
 return aliases.get(short)||null;
}
function npcId(n){
 if(!n)return null;
 const explicit=String(n.canonId||n.canonicalId||n.dialogueProfile||"").toLowerCase();
 if(ids.has(explicit))return explicit;
 const id=resolve(n.canonName||n.name);
 if(!id)return null;
 if(n.dialogueCanonical||n.canonical||n.isCanon||n.canonName||n.canonId||n.canonicalId)return id;
 // Full names are reliable in existing named NPC records; don't hijack random short names.
 const full=normalize(n.name);
 return full.length>=5&&ids.get(id).aliases.some(a=>normalize(a)===full&&normalize(a).length>=5)?id:null;
}
const W=32,H=44,INK="#202027",SK="#edbc94",SH="#b97959",WHITE="#f6f3df",GOLD="#e9b747",BLACK="#27262e";
const cache=new Map();
function render(id,blink=false,breath=false,variant=""){
 if(!ids.has(id))return null;
 const key=[id,+blink,+breath,variant].join("|");if(cache.has(key))return cache.get(key);
 const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 const P=(x,y,w,h,col)=>{if(!col||w<=0||h<=0)return;if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||y<1||x+w>31||y+h>43)throw Error(id+" pixel bounds: "+[x,y,w,h]);g.fillStyle=col;g.fillRect(x,y,w,h);};
 const R=(x,y,w,h,col,edge=INK)=>{P(x,y,w,h,edge);if(w>2&&h>2)P(x+1,y+1,w-2,h-2,col);};
 const L=(x,y,x2,y2,col,width=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){P(x,y,width,width,col);if(x===x2&&y===y2)break;let v=2*e;if(v>=dy){e+=dy;x+=sx;}if(v<=dx){e+=dx;y+=sy;}}};
 const large=["kaido","bigmom","whitebeard","kuma","jack"].includes(id),wide=large||id==="teach"||id==="garp"||id==="daz";
 const cx=16,head=(large?12:19)-(breath?1:0),body=head+8,bt=35,tw=large?20:wide?16:12,tx=cx-tw/2,arm=large?3:2,skin=id==="arlong"?"#78a8cf":id==="ryuma"?"#d3d3b5":SK;
 const shirt={luffy:"#cf3d39",zoro:"#326145",shanks:WHITE,kaido:skin,bigmom:"#e882b2",teach:"#a83e37",mihawk:"#382831",crocodile:"#254c43",akainu:"#b72d37",kizaru:"#e7c04f",arlong:"#dfc365",imu:"#15121e",ace:skin,whitebeard:skin,law:"#30323b",sanji:"#262b37",garp:"#a3c6d9",kuma:"#252831",lucci:variant==="cp9"?"#252630":WHITE,jack:"#8f6b4b",ryuma:"#e8e4dd",daz:"#37564c",aokiji:"#5782a9",doflamingo:"#be536a"}[id];
 const pants={luffy:"#3876bc",zoro:"#212c2e",shanks:"#7f7565",kaido:"#4c405f",bigmom:"#ba4e84",teach:"#51413b",mihawk:"#34333d",crocodile:"#353c38",akainu:"#a12530",kizaru:"#d5a735",ace:"#292b33",whitebeard:"#e8e3d9",sanji:"#252b37",lucci:variant==="cp9"?"#252630":WHITE,aokiji:"#e4e5dd",doflamingo:"#bd6070"}[id]||"#383743";
 const hair={luffy:BLACK,zoro:"#4b984e",shanks:"#b62e39",kaido:"#201d26",bigmom:"#e78dbb",teach:"#252029",mihawk:BLACK,crocodile:BLACK,akainu:"#22252b",kizaru:"#352a23",arlong:"#252e3d",imu:"#15121e",ace:BLACK,whitebeard:"#f4f1df",law:BLACK,sanji:"#ebc94b",garp:"#d7d8d5",kuma:BLACK,lucci:variant==="leopard"?"#c79a49":BLACK,jack:"#e1b54d",ryuma:"#bcbfbb",daz:skin,aokiji:"#272b37",doflamingo:"#ebc74c"}[id];
 const coat=(col,edge="#8e9299",end=40)=>{P(tx-1,body,tw+2,2,edge);R(tx-2,body+1,4,end-body-1,col,edge);R(tx+tw-2,body+1,4,end-body-1,col,edge);};
 const sword=(x,y,dx,dy,col="#d9e3e5",handle="#523732")=>{L(x,y,x+dx,y+dy,INK,2);L(x,y,x+dx,y+dy,col);P(x-1,y-1,4,2,GOLD);P(x,y+1,2,3,handle);};
 const face=()=>{R(11,head,10,8,skin);P(12,head+1,8,1,SH);P(12,head+4,2,blink?1:2,INK);P(18,head+4,2,blink?1:2,INK);P(15,head+6,2,1,SH);};
 const hairBase=()=>{P(10,head-2,12,3,hair);P(10,head+1,2,3,hair);P(20,head+1,2,2,hair);P(12,head-3,8,1,hair);};
 const hat=(col,band,wide=14)=>{const x=16-wide/2;R(11,head-5,10,5,col);P(x,head-1,wide,2,INK);P(x+1,head-1,wide-2,1,col);P(12,head-2,8,1,band);};
 const navy=()=>{coat(WHITE,"#a4a9ae");P(tx-2,body,4,2,GOLD);P(tx+tw-2,body,4,2,GOLD);P(tx-1,body+2,2,2,"#b9823f");P(tx+tw-1,body+2,2,2,"#b9823f");};
 const legs=()=>{const lw=large?6:wide?5:4;R(16-lw-1,bt,lw,7,pants);R(17,bt,lw,7,pants);P(15-lw,41,lw+1,1,INK);P(17,41,lw+1,1,INK);};
 if(id==="kaido"){P(9,head-2,14,24,hair);P(7,head+3,3,23,hair);P(22,head+3,3,23,hair);}
 if(id==="bigmom"){R(7,head-4,18,23,"#e885b6","#a64c87");}
 if(id==="shanks")coat("#25252c","#171822",42);
 if(id==="mihawk")coat("#742d46","#3a2334",42);
 if(id==="crocodile")coat("#66503a","#352c28",42);
 if(["akainu","kizaru","garp","whitebeard"].includes(id))navy();
 if(id==="doflamingo"){for(let i=0;i<8;i++){P(5+i%2,body-2+i*2,5,4,i%2?"#f38db7":"#d95894");P(22-i%2,body-2+i*2,5,4,i%2?"#d95894":"#f38db7");}P(8,body,16,2,"#f9a6c6");}
 if(id==="imu"){
  // Tall crown and flowing, almost featureless silhouette.
  P(11,5,2,10,"#24202d");P(15,2,2,14,"#24202d");P(19,5,2,10,"#24202d");P(10,11,12,4,"#24202d");
  R(11,14,10,10,"#14111d","#3b2e46");P(13,18,2,1,"#fa4451");P(18,18,2,1,"#fa4451");P(14,19,1,1,"#f8878a");P(18,19,1,1,"#f8878a");
  for(let y=24;y<42;y++){const h=Math.min(13,5+Math.floor((y-24)/2));P(16-h,y,2*h,1,y%4===0?"#272032":"#17131f");}
  P(9,27,2,13,"#2f263a");P(21,29,2,12,"#2f263a");
 }else{
  legs();
  R(tx,body,tw,bt-body,shirt);
  const sleeves=["sanji","akainu","kizaru","law","lucci","aokiji","crocodile","mihawk","kuma","daz","jack","ryuma","doflamingo"].includes(id);
  const drawArm=(x)=>{R(x,body+2,arm,Math.max(4,bt-body-2),sleeves?shirt:skin);P(x,bt-3,arm,2,skin);};
  drawArm(tx-arm);if(id!=="shanks")drawArm(tx+tw);
  if(["akainu","kizaru","garp","whitebeard"].includes(id)){P(tx,body+1,2,bt-body+3,WHITE);P(tx+tw-2,body+1,2,bt-body+3,WHITE);}
  face();if(id!=="daz")hairBase();
  switch(id){
   case "luffy":
    hat("#e5c477","#bd302f",16);P(12,head+6,2,1,"#915749");P(12,body+1,2,9,"#b52b2d");P(18,body+1,2,9,"#b52b2d");P(14,body+1,4,8,skin);L(14,body+4,17,body+7,"#a66052");P(11,34,10,2,"#d8b24c");P(11,39,4,2,skin);P(17,39,4,2,skin);P(11,41,4,1,"#a07b41");P(17,41,4,1,"#a07b41");break;
   case "zoro":
    for(let i=0;i<4;i++)P(11+i*3,head-3+(i%2),2,2,"#62b355");
    L(19,head+2,19,head+6,"#b87970");P(18,head+4,2,1,INK);P(10,head+5,1,3,GOLD);P(12,body+1,8,1,"#b5c3a9");P(11,32,10,2,"#852e3c");P(12,34,8,1,"#d1bd62");
    sword(7,32,-3,-8,"#dae5d9","#d9e1d2");sword(24,32,5,-9,"#b7c2d0","#3f3c51");P(9,head+6,14,1,"#d8e0e2");P(19,head+5,2,2,GOLD);P(21,head+6,4,1,"#3d3c4e");break;
   case "shanks":
    P(10,head-2,5,3,"#b62e39");P(18,head-2,4,3,"#b62e39");for(let i=0;i<3;i++)L(18+i,head+2,18+i,head+5,"#982e39");
    P(12,body+2,8,6,skin);P(11,body,2,8,WHITE);P(19,body,2,7,WHITE);P(22,body,3,bt-body-1,"#25252c");P(11,34,10,2,"#a92e37");sword(7,34,-3,-13,"#d9d7c3","#934336");break;
   case "kaido":
    L(10,head-1,5,head-7,"#eadcc2",2);L(20,head-1,25,head-7,"#eadcc2",2);P(4,head-8,2,2,"#e3d2b6");P(26,head-8,2,2,"#e3d2b6");
    P(10,head+6,3,3,BLACK);P(19,head+6,3,3,BLACK);P(14,head+7,4,4,BLACK);P(8,body+2,5,3,"#743749");P(7,body+5,4,2,"#9b4853");P(9,body+7,3,3,"#743749");P(13,body+4,6,1,SH);P(12,body+8,8,1,SH);P(7,33,18,3,"#765099");P(11,33,10,1,"#d6c0a6");
    R(26,7,4,18,"#544d56");P(25,8,1,2,"#a5a8ae");P(25,13,1,2,"#a5a8ae");P(30,11,1,2,"#a5a8ae");P(30,17,1,2,"#a5a8ae");P(27,25,2,7,"#49372f");break;
   case "bigmom":
    R(9,head-6,14,6,"#a74482");P(11,head-5,10,1,"#f0b74e");P(14,head-4,4,2,WHITE);P(15,head-3,2,1,INK);P(8,head+2,3,6,"#ef9ec8");P(21,head+2,3,6,"#ef9ec8");P(12,head+5,2,1,"#b82e56");P(18,head+5,2,1,"#b82e56");P(13,head+6,6,2,"#9e2850");P(14,head+6,4,1,WHITE);
    for(let y=body+1;y<41;y++){const half=Math.min(12,9+Math.floor((y-body)/7));P(16-half,y,half*2,1,y%6===0?"#bd4b85":"#e882b2");if(y%4===1)for(let x=8;x<=24;x+=5)P(x,y,2,2,"#f8c4d9");}
    sword(27,33,1,-18,"#ece7d0","#6c2949");P(26,15,4,3,"#edc555");P(27,16,2,1,INK);break;
   case "teach":
    hat("#27252b","#dbb24d",18);P(13,head-5,6,2,WHITE);P(15,head-4,2,1,INK);P(10,head+5,3,5,BLACK);P(19,head+5,3,5,BLACK);P(12,head+7,8,4,BLACK);P(12,head+10,2,2,BLACK);P(18,head+10,2,2,BLACK);P(13,head+6,6,1,"#f1e1b6");P(15,head+6,1,1,INK);P(13,body+4,6,6,skin);P(10,body+3,2,7,"#a83e37");P(20,body,2,10,"#a83e37");P(11,32,10,2,GOLD);P(8,32,2,2,GOLD);P(22,32,2,2,GOLD);break;
   case "mihawk":
    hat("#211e25","#a42d46",22);L(21,head-4,26,head-9,WHITE,2);P(13,head+4,2,1,GOLD);P(18,head+4,2,1,GOLD);P(14,head+6,4,2,BLACK);
    P(13,body+1,6,7,skin);P(15,body+2,2,7,GOLD);P(13,body+4,6,1,GOLD);for(let i=0;i<4;i++){P(10,body+i*2,1,1,"#e7a2b5");P(21,body+i*2,1,1,"#e7a2b5");}
    L(26,34,28,4,INK,2);L(26,34,28,4,"#56535d");P(23,31,7,2,GOLD);P(26,33,2,5,"#543e42");P(27,6,2,1,"#b7b9c0");break;
   case "crocodile":
    P(11,head-3,10,3,"#22212a");P(11,head+1,2,2,"#22212a");L(12,head+5,20,head+5,"#ac5d56");P(12,head+6,4,1,"#855547");P(11,head+6,2,1,"#e2dac4");P(10,head+6,1,1,"#d98844");
    P(8,body,5,3,"#d3b58c");P(19,body,5,3,"#d3b58c");P(13,body+2,6,2,"#d2b15a");P(23,30,3,5,GOLD);P(25,28,3,2,GOLD);P(27,30,2,3,GOLD);P(25,33,2,1,GOLD);break;
   case "akainu":hat(WHITE,"#263a54",14);P(13,head-4,6,1,"#2d6290");P(14,body+1,4,3,"#f1a08b");P(15,body+3,2,5,"#771c30");P(13,body+3,2,2,"#e7a6aa");break;
   case "kizaru":P(12,head+3,3,2,"#694e38");P(17,head+3,3,2,"#694e38");P(15,head+3,2,1,"#694e38");for(let x=13;x<=19;x+=2)P(x,body+1,1,bt-body-2,"#a97d32");P(15,body+1,2,4,"#eee7dc");P(15,body+3,1,4,"#655445");break;
   case "arlong":
    P(12,head-5,5,4,"#405d79");P(14,head-7,2,3,"#405d79");P(10,head+5,12,3,"#354d68");P(10,head+5,6,2,"#78a8cf");P(6,head+4,9,2,"#93c5e3");for(let i=0;i<4;i++)P(6+i*2,head+6,1,1,"#e7eef2");for(let i=0;i<4;i++)P(13+i*2,head+7,1,1,WHITE);
    for(let i=0;i<5;i++)P(11+i*2,body+2+i%2*3,1,2,"#355a6b");P(19,body+4,4,3,"#5686b0");R(26,12,3,20,"#b6c6cf");for(let y=12;y<30;y+=3)P(29,y,2,1,"#c5d3d7");P(26,32,2,4,"#745439");break;
   case "ace":
    hat("#e2943b","#ae402f",18);P(12,head-4,3,2,"#56a0d1");P(17,head-4,3,2,"#56a0d1");P(12,head-3,1,1,INK);P(18,head-3,1,1,INK);P(12,head+5,1,1,"#a66b55");P(19,head+5,1,1,"#a66b55");for(let x=12;x<=19;x+=2)P(x,body+1+(x===12||x===18?0:1),2,2,"#ac2c3f");P(8,body+2,2,5,"#66504e");P(11,34,10,2,"#d18c45");P(12,38,3,3,skin);P(18,38,3,3,skin);break;
   case "whitebeard":
    P(10,head-3,12,3,"#342f34");P(7,head+3,2,2,WHITE);P(9,head+5,3,2,WHITE);P(12,head+6,8,2,WHITE);P(20,head+5,3,2,WHITE);P(23,head+3,2,2,WHITE);P(13,head+8,6,1,WHITE);P(13,body+5,6,1,SH);P(11,body+10,10,1,SH);P(7,34,18,2,"#a8343c");
    P(27,9,2,31,"#8e6b44");P(25,3,5,3,"#e3e6dc");P(24,5,6,3,"#e3e6dc");P(25,8,3,2,"#a8b5b7");P(29,3,1,3,WHITE);break;
   case "law":
    hat("#edebd9","#424147",16);for(const [x,y] of [[12,head-4],[16,head-4],[19,head-3],[10,head-1],[20,head-1]])P(x,y,2,1,"#41434a");P(14,head+6,4,2,BLACK);P(15,body+3,2,4,GOLD);P(13,body+4,6,1,GOLD);P(8,32,2,1,"#463943");P(22,32,2,1,"#463943");sword(25,33,3,-21,"#bec4ce","#a13c4c");for(let y=17;y<29;y+=3)P(28,y,1,1,"#e1d7c9");break;
   case "sanji":
    P(11,head-3,10,3,"#ebc94b");P(18,head,4,6,"#e9c648");P(17,head+1,2,4,"#e9c648");P(12,head+2,3,1,"#75532b");P(14,head+1,1,1,"#75532b");P(12,head+3,1,1,"#75532b");P(14,head+6,3,1,"#a17254");P(14,body+1,4,4,"#dae9ec");P(15,body+2,2,6,"#3f5c82");P(12,body+3,2,1,"#434652");P(18,body+3,2,1,"#434652");break;
   case "garp":
    P(11,head-3,10,3,"#d9dddc");P(10,head+5,3,3,"#e7e9e3");P(19,head+5,3,3,"#e7e9e3");P(13,head+7,6,2,"#e7e9e3");P(14,body+1,4,5,WHITE);P(15,body+2,2,5,"#38719a");P(7,30,4,4,skin);P(21,30,4,4,skin);break;
   case "kuma":
    R(10,head-4,12,5,"#ece9dc");R(8,head-6,4,4,"#ece9dc");R(20,head-6,4,4,"#ece9dc");P(10,head-4,2,1,BLACK);P(20,head-4,2,1,BLACK);P(12,head+3,3,2,"#d9e5e9");P(17,head+3,3,2,"#d9e5e9");P(15,head+3,2,1,BLACK);P(13,body+3,6,7,WHITE);P(15,body+1,2,11,WHITE);P(10,body+5,12,2,WHITE);R(21,29,7,9,"#67428d");P(23,30,2,5,GOLD);P(22,32,5,1,GOLD);P(26,35,1,2,WHITE);break;
   case "lucci":
    if(variant==="leopard"){P(10,head-5,3,3,"#c79a49");P(19,head-5,3,3,"#c79a49");P(11,head+1,10,6,"#c79a49");P(13,head+4,2,1,INK);P(18,head+4,2,1,INK);P(14,head+6,4,2,"#e7d2a1");for(let y=body+1;y<35;y+=3){P(12,y,2,1,"#ad813a");P(18,y+1,2,1,"#ad813a");}P(22,33,4,2,"#c79a49");P(25,31,2,3,"#c79a49");}
    else{P(11,head-3,10,3,BLACK);P(14,head+6,4,3,BLACK);P(16,head+5,1,1,BLACK);}
    P(14,body+1,4,2,variant==="cp9"?WHITE:"#34343e");P(15,body+3,2,5,"#983b44");R(22,body-4,5,5,"#eeeade","#747981");P(25,body-5,3,2,"#eeeade");P(27,body-4,1,1,"#b35d36");P(24,body,1,2,"#c38c4e");break;
   case "jack":
    L(10,head-1,4,head-6,"#e5d4b4",2);L(21,head-1,26,head-6,"#e5d4b4",2);P(8,head+1,3,15,"#d5ab4b");P(21,head+1,3,15,"#d5ab4b");R(11,head+5,10,5,"#a2a4a8","#4d515a");for(let x=12;x<=19;x+=2)P(x,head+6,1,3,"#595e65");P(7,body,4,2,"#776047");P(21,body,4,2,"#776047");P(13,body+4,6,3,skin);sword(4,34,-2,-14,"#c6d3d6","#625449");sword(27,34,2,-14,"#c6d3d6","#625449");break;
   case "ryuma":
    for(let y=head+1;y<head+8;y+=2){P(11,y,10,1,"#a4a797");}P(12,head+4,2,2,INK);P(18,head+4,2,2,INK);P(15,head+6,2,1,INK);P(12,body+1,7,2,"#4e5356");P(14,body+2,2,7,"#6e7171");P(11,33,10,2,"#65566e");P(18,body+4,4,3,INK);P(19,body+5,1,1,WHITE);P(21,body+5,1,1,WHITE);P(19,body+7,2,1,INK);sword(25,33,3,-15,"#51495d","#932c42");P(27,18,2,1,"#b24054");break;
   case "daz":
    P(11,head-2,10,3,skin);P(12,head+2,8,1,"#b27a5e");P(12,body+1,8,2,"#c6b989");P(10,body+4,12,1,"#a39b73");P(10,32,12,2,"#c7b785");L(7,30,2,20,"#c4d0d7",2);L(24,30,29,20,"#c4d0d7",2);P(5,28,3,3,"#e6e8e4");P(24,28,3,3,"#e6e8e4");break;
   case "aokiji":
    for(let x=10;x<=21;x+=3){P(x,head-4+(x%2),3,3,"#272b37");}P(10,head-1,2,3,"#272b37");P(20,head-1,2,3,"#272b37");R(11,head-3,10,3,"#79a1a7","#33434b");P(14,body+1,4,4,"#e9e9e0");P(15,body+2,2,6,"#324d6c");P(12,body+6,8,1,"#35546c");break;
   case "doflamingo":
    for(let x=11;x<=20;x+=2)P(x,head-4+(x%3),2,3,"#f1ce51");P(10,head+3,12,1,"#f6e4df");P(11,head+4,4,2,"#be2e44");P(17,head+4,4,2,"#be2e44");P(15,head+4,2,1,"#f6e4df");P(13,head+6,6,1,WHITE);P(14,body+1,4,8,skin);P(12,body,2,8,"#f0e6dc");P(18,body,2,8,"#f0e6dc");for(let i=0;i<4;i++)P(11+i*3,37+i%2,1,3,"#edd9ce");break;
  }
 }
 // Same 1-pixel soft outline as the existing procedural engine.
 const img=g.getImageData(0,0,W,H),data=img.data,solid=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&data[(y*W+x)*4+3]>200,mark=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(data[(y*W+x)*4+3]===0&&(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)))mark.push((y*W+x)*4);
 for(const i of mark){data[i]=18;data[i+1]=20;data[i+2]=28;data[i+3]=110;}g.putImageData(img,0,0);
 const result={c,headTop:id==="imu"?2:head-3,hw:10,tw,aw:arm};if(cache.size>=128)cache.clear();cache.set(key,result);return result;
}
function copy(id,variant=""){const sp=render(id,false,false,variant);if(!sp)return null;const c=document.createElement("canvas");c.width=W;c.height=H;c.getContext("2d").drawImage(sp.c,0,0);c.setAttribute("aria-label",ids.get(id).name);return c;}
function variantFor(id,name){return id==="lucci"&&/CP9/i.test(String(name))?"cp9":"";}
const rules={
 luffy:[[/고무고무|바즈랑건|니카|개틀링|피스톨/,"rubber"]],
 zoro:[[/삼도류|귀기|아수라|오니기리/,"triple"]],
 shanks:[[/패왕색|카무사리|신피/,"haki"],[/신속의 검/,"slash"]],
 kaido:[[/뇌명팔괘|뇌격/,"clubthunder"],[/곤봉|철퇴/,"club"],[/열식|불꽃 숨결/,"fire"]],
 bigmom:[[/프로메테우스|불꽃/,"fire"],[/제우스|헤라|번개/,"thunder"],[/나폴레옹|위국/,"greatslash"]],
 teach:[[/진동|해진/,"quake"],[/블랙 홀|블랙홀|어둠|흡인/,"dark"]],
 mihawk:[[/요루|참격|검격/,"greatslash"]],
 crocodile:[[/사블레스|모래|침식윤회/,"sand"]],
 akainu:[[/명구|마그마|용암|대분화/,"magma"]],
 kizaru:[[/빛의 연탄|레이저|팔척경|섬광/,"laser"]],
 arlong:[[/키리바치|톱날|톱검/,"saw"]],
 imu:[[/흑전|그림자|검은 불꽃|대재앙|세계의 지배|변신한 이무/,"shadow"]],
 ace:[[/불주먹|불꽃|염제|이글이글/,"fire"]],
 whitebeard:[[/진동|해진/,"quake"],[/총운|무라쿠모기리/,"slash"]],
 law:[[/룸|room|감마 나이프|K룸|샴블즈/i,"room"],[/키코쿠|참격/,"slash"]],
 sanji:[[/디아블|이프리트|불꽃 발차기/,"kick"]],
 garp:[[/주먹 뼈|갤럭시|충격파/,"shock"]],
 kuma:[[/우르수스|파동|발바닥|압력포/,"paw"]],
 lucci:[[/표범|수형 변신|인수형/,"leopard"],[/지건|육왕총/,"finger"]],
 jack:[[/쌍검|쌍도/,"dual"]],
 ryuma:[[/슈스이|참격|검술/,"slash"]],
 daz:[[/스파스파|싹둑|칼날/,"blade"]],
 aokiji:[[/아이스|빙결|얼음|냉기/,"ice"]],
 doflamingo:[[/새장|실실|스레드|실 공격|오버히트/,"thread"]]
};
function effectFor(id,action){const a=String(action?.name||action||"");return (rules[id]||[]).find(([re])=>re.test(a))?.[1]||null;}
const extraSamples={kaido:["곤봉 휘두르기","열식 — 불꽃 숨결"],bigmom:["제우스 — 천상의 번개"],teach:["진동 — 해진"],shanks:["신속의 검"],whitebeard:["총운 휘두르기"],lucci:["표범 변신"]};
function moves(id){const d=ids.get(id);return d?[d.move,...(extraSamples[id]||[])]:[];}
function paintEffect(ctx,type,t,dir=1){
 // 128x64 logical pixels. All effects are local pixel primitives, no network or RNG.
 const x0=dir===1?28:99,x1=dir===1?99:28,mid=64,y=35,life=Math.max(0,Math.min(1,t)),fade=Math.min(1,(1-life)*3);
 ctx.clearRect(0,0,128,64);ctx.globalAlpha=fade;
 const P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
 const L=(x,y,x2,y2,c,w=1)=>{let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;for(;;){P(x,y,w,w,c);if(x===x2&&y===y2)break;const a=2*e;if(a>=dy){e+=dy;x+=sx;}if(a<=dx){e+=dx;y+=sy;}}};
 const ring=(cx,cy,rx,ry,col,w=1)=>{for(let i=0;i<64;i++){const a=i*Math.PI/32;P(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,w,w,col);}};
 const projectile=(col,core,sz=9)=>{const x=x0+(x1-x0)*Math.min(1,life*1.7);for(let i=0;i<10;i++){const xx=x-dir*i*3,yy=y+Math.sin(i*2.4+life*12)*5;P(xx,yy,Math.max(2,sz-i/2|0),Math.max(2,sz-i/2|0),col);}P(x-3,y-3,7,7,core);};
 const slash=(col,wide=2,count=1)=>{for(let k=0;k<count;k++){const dy=(k-(count-1)/2)*8;for(let i=0;i<34;i++){const xx=x0+(x1-x0)*i/33,yy=y+dy-Math.sin(i/33*Math.PI)*18+i/33*10;P(xx,yy,wide,wide,col);if(wide>2)P(xx,yy+1,1,1,"#f4f8e9");}}};
 const lightning=(col,core)=>{for(let k=0;k<4;k++){let x=mid+(k-1.5)*12,yy=6;for(let i=0;i<5;i++){const nx=x+(i%2?9:-6)*dir,ny=yy+9;L(x,yy,nx,ny,col,3);L(x,yy,nx,ny,core);x=nx;yy=ny;}}};
 switch(type){
 case "rubber":{const x=Math.round(x0+(x1-x0)*Math.sin(Math.PI*Math.min(1,life*1.2)));L(x0,y,x,y-5,"#a86b53",5);L(x0,y-1,x,y-6,"#edbc94",4);P(x-4,y-10,10,10,"#dca17c");P(x-2,y-9,6,3,"#f7d1a4");break;}
 case "triple":slash("#b6f8d5",3,3);break;
 case "dual":slash("#d3edff",3,2);break;
 case "slash":slash("#dce7ed",3);break;
 case "greatslash":slash("#80f5bb",6);ring(x1,y,12+life*12,19,"#bcffe5",2);break;
 case "saw":slash("#d7e5e8",4);for(let i=0;i<9;i++)P(mid-18+i*4,y-9+(i%2)*3,3,4,"#c1d0d5");break;
 case "blade":for(let i=0;i<5;i++){L(x0,y-9+i*4,x1,y-14+i*6,"#b9d5e3",2);L(x0,y-9+i*4,x1,y-14+i*6,"#f5ffff");}break;
 case "haki":lightning("#19141f","#f44151");ring(mid,y,12+life*28,8+life*19,"#ad253d",2);break;
 case "clubthunder":L(x0,y-14,x1,y+4,"#514752",7);L(x0,y-14,x1,y+4,"#a596ab",2);lightning("#7752c6","#ffef9e");P(x1-5,y-4,10,8,"#fff9cb");break;
 case "thunder":lightning("#7752c6","#ffef9e");P(x1-5,y-4,10,8,"#fff9cb");break;
 case "club":L(x0,y-15,x1,y+4,"#524654",7);L(x0,y-15,x1,y+4,"#9c899b",2);ring(x1,y,10,8,"#f0dcc1",2);break;
 case "fire":projectile("#f26329","#ffed89",12);break;
 case "magma":projectile("#a51e26","#ffb338",14);for(let i=0;i<6;i++)P(x1-10+i*4,48+(i%2)*3,4,3,"#ff6924");break;
 case "laser":L(x0,y-6,x1,y-6,"#f7c942",7);L(x0,y-4,x1,y-4,"#fffde0",3);ring(x1,y,10+life*8,12,"#fff19d",2);break;
 case "dark":case "shadow":for(let k=0;k<5;k++)for(let i=0;i<25;i++){const a=i*.29+k*1.26+life*5,r=2+i*.8;P(x1+Math.cos(a)*r,y+Math.sin(a)*r*.8,3,3,type==="shadow"?"#3e294d":"#24202e");}ring(x1,y,19,14,"#8462a7");break;
 case "sand":for(let i=0;i<70;i++){const x=x0+(x1-x0)*((i*37%100)/100),yy=y+Math.sin(i*1.7+life*14)*(7+i%15);P(x,yy,2+(i%3),2,i%3?"#d7ac6a":"#f7e0a4");}break;
 case "quake":for(let k=0;k<7;k++){const a=k*Math.PI*2/7;let x=x1,y0=y;for(let j=1;j<=4;j++){const nx=Math.round(x1+Math.cos(a)*j*7+(j%2)*3),ny=Math.round(y+Math.sin(a)*j*6);L(x,y0,nx,ny,"#a7ddf0",3);L(x,y0,nx,ny,"#f9ffff");x=nx;y0=ny;}}break;
 case "room":ring(mid,y,48,26,"#6ee5ff",2);ring(mid,y,46,24,"#c8fbff");slash("#b8f8ff",2);break;
 case "kick":L(x0,y+15,x1,y-7,"#e95029",5);projectile("#f47528","#ffe48a",7);break;
 case "shock":for(let k=0;k<3;k++)ring(x1,y,8+life*20+k*5,5+life*12+k*3,"#eff7ee",2);L(x0,y,x1,y,"#d6bd83",5);break;
 case "paw":{const x=x0+(x1-x0)*Math.min(1,life*1.6);ring(x,y+5,10,8,"#f6e5db",3);for(let i=0;i<4;i++)ring(x-9+i*6,y-7-(i%2)*3,3,4,"#fff6ed",2);break;}
 case "finger":L(x0,y-5,x1,y-5,"#e9c09c",2);ring(x1,y-5,8,6,"#f4e8d2",2);break;
 case "leopard":ring(x0,y,15,22,"#e7b44f",3);for(let i=0;i<12;i++)P(x0+Math.cos(i)*15,y+Math.sin(i)*20,3,3,"#654127");break;
 case "ice":for(let i=0;i<11;i++){const xx=x0+(x1-x0)*i/10,hh=7+i%4*5;L(Math.round(xx),y+8,Math.round(xx)+dir*3,y+8-hh,"#9fe8fa",4);L(Math.round(xx),y+8,Math.round(xx)+dir*3,y+8-hh,"#e7ffff");}break;
 case "thread":for(let i=0;i<10;i++)L(x0,y-18+i*4,x1,y+18-i*4,i%2?"#f3e8ee":"#e4a7cd");break;
 default:break;
 }
 ctx.globalAlpha=1;
}
function playEffect(host,type,dir=1){
 if(!type||!host)return;
 const c=document.createElement("canvas");c.width=128;c.height=64;c.className="canon-sd-fx";c.setAttribute("aria-hidden","true");
 c.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:4";
 host.append(c);const g=c.getContext("2d"),reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(reduced){paintEffect(g,type,.45,dir);setTimeout(()=>c.remove(),280);return;}
 const start=performance.now();function frame(now){if(!c.isConnected)return;const t=(now-start)/420;if(t>=1){c.remove();return;}paintEffect(g,type,t,dir);requestAnimationFrame(frame);}requestAnimationFrame(frame);
}
globalThis.CanonSD=Object.freeze({list:Object.freeze([...ids.values()]),resolve,npcId,render,copy,variantFor,effectFor,moves,paintEffect,playEffect,width:W,height:H});
})();
