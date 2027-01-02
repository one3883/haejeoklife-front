/* 다른 바다 첫 방문 포격전: 미니게임 계산 + 실제 게임 화면 연결 */
const path=require("path"),fs=require("fs"),D=require("../cannon-duel.js");
let n=0;const ok=(v,m)=>{if(!v)throw Error("실패: "+m);n++;};
const SEAS=Object.keys(D.SEAS);
ok(SEAS.length===6&&new Set(SEAS.map(k=>D.SEAS[k].desc)).size===6&&new Set(SEAS.map(k=>D.SEAS[k].trait)).size===6,"바다 여섯 곳의 설명이 모두 다름");
ok(new Set(SEAS.map(k=>JSON.stringify([D.SEAS[k].amp,D.SEAS[k].wind,D.SEAS[k].rocks||0,!!D.SEAS[k].fog,!!D.SEAS[k].storm]))).size===6,"바다마다 맵이 다름");
// 조준한 대로 날아가고, 두 배가 번갈아 쏘며, 반드시 끝난다
function play(sea,seed,err,opts){
 const s=D.create({sea,nav:50,hull:100,...opts},seed);let guard=0;
 while(!s.done&&guard++<40){
  if(s.turn===0){const z=D.solve(s,0,[48,58]);ok(D.fire(s,0,z.a,Math.min(100,z.q+err))!==null,"발사");}else ok(D.foeTurn(s)!==null,"상대 발사");
  D.endTurn(s);
 }
 ok(s.done&&D.validResult(D.result(s)),"끝난 결과 "+sea);return s;
}
let good=0,bad=0;
for(const sea of SEAS)for(let i=1;i<=6;i++){good+=play(sea,i*991,0).won;bad+=play(sea,i*991,-30).won;}
ok(good>=30,"정확히 쏘면 대부분 이김 "+good+"/36");ok(bad<=8,"엉뚱하게 쏘면 대부분 짐 "+bad+"/36");
{const a=play("신세계",5,0),b=play("신세계",5,0);ok(JSON.stringify(D.result(a))===JSON.stringify(D.result(b))&&a.ships[1].hp===b.ships[1].hp,"같은 seed는 같은 결과");}
{const s=D.create({sea:"그랜드 라인 전반부",nav:0},3),y=D.height(s,200),w=s.wind;ok(D.height(s,200)===y,"조준 중에는 파도가 멈춤");
 ok(D.fire(s,1,45,60)===null&&!D.move(s,5000),"남의 차례·먼 이동 거부");
 const x=s.ships[0].x,f=s.fuel;ok(D.move(s,10)&&s.ships[0].x===x+10&&s.fuel===f-10,"이동력 소모");
 D.fire(s,0,45,20);ok(!D.move(s,10)||s.turn===0,"발사 뒤");D.endTurn(s);ok(D.height(s,200)!==y&&s.turn===1,"한 발 뒤 파도가 바뀜");ok(typeof w==="number","바람");}
{const s=D.create({sea:"이스트 블루"},8);ok(D.fire(s,0,60,55,"pierce")&&s.ammo.pierce===0,"관통탄 소모");D.endTurn(s);D.foeTurn(s);D.endTurn(s);ok(D.fire(s,0,60,55,"pierce")===null,"다 쓴 포탄은 못 씀");
 const t=D.create({sea:"이스트 블루"},8);const r=D.fire(t,0,70,45,"water");t.t++;ok(r.kind==="water"&&t.bumps.some(b=>b.h>50),"물기둥탄이 파도를 일으킴");}
{const s=D.create({sea:"노스 블루"},4),k=s.rocks[0];let r=null;for(let q=50;q<=100&&r?.kind!=="rock";q+=2)r=D.trace(s,0,18,q);ok(r.kind==="rock"&&k.hp===2,"빙산이 낮은 포탄을 막음");}
{const s=D.create({sea:"사우스 블루"},4),sign=Math.sign(s.wind);let same=true;for(let i=0;i<6&&!s.done;i++){s.turn?D.foeTurn(s):D.fire(s,0,45,20);D.endTurn(s);same=same&&Math.sign(s.wind)===sign;}ok(same,"무역풍은 한 방향");}
{const s=D.create({sea:"신세계"},4);s.bolt=s.ships[0].x;const hp=s.ships[0].hp;D.fire(s,0,45,20);D.endTurn(s);s.ships[1].shots=0;D.fire(s,1,80,20);D.endTurn(s);ok(s.struck.hit[0]&&hp-s.ships[0].hp>=14,"표시된 자리에 벼락");}
{const s=D.create({sea:"웨스트 블루",gunner:true,navigator:true},4);ok(D.useAid(s,"calm")&&s.wind===0&&!D.useAid(s,"calm")&&D.useAid(s,"scope")&&s.scope,"동료 도움은 한 번씩");D.forfeit(s);ok(!D.result(s).won&&D.validResult(D.result(s)),"물러나면 패배");}
ok(!D.validResult({won:true,quit:true,hull:50,sea:"신세계"})&&!D.validResult({won:true,hull:0,sea:"신세계"}),"앞뒤가 안 맞는 결과 거부");

// 배 개조: 하나만 적용되고 포격전에서 차이가 난다
{const mk=refit=>D.create({sea:"신세계",nav:40,hull:100,refit},7),n=mk(null),f=mk("fire"),a=mk("armor"),v=mk("speed");
 ok(f.ammo.pierce===3&&n.ammo.pierce===1&&f.ships[0].hp===100&&f.fuel===n.fuel,"화력형은 관통탄만");
 ok(a.ships[0].hp===135&&a.ammo.pierce===1&&a.fuel===n.fuel,"장갑형은 내구도만");ok(v.fuel===n.fuel+60&&v.ships[0].hp===100&&v.ammo.pierce===1,"기동형은 이동력만");
 const hit=s=>{const z=D.solve(s,0);s.bolt=null;return D.fire(s,0,z.a,z.q,"pierce");},x=hit(mk(null)),y=hit(mk("fire"));ok(x.kind==="hit"&&y.kind==="hit"&&x.dmg===30&&y.dmg===55,"관통탄 위력 "+x.dmg+"/"+y.dmg);
 ok(mk("nope").refit===null&&mk("toString").refit===null,"모르는 개조 무시");
 const know=(s,d)=>{s.foeKnown=2;s.fuel=200;s.moved=0;for(let i=0;i<d;i+=10)D.move(s,10);D.fire(s,0,45,20);D.endTurn(s);D.foeTurn(s);return s.foeKnown;};ok(know(mk("speed"),40)===3&&know(mk("speed"),120)<2,"크게 옮겨야 상대 조준이 흐트러짐");}

const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
for(const t of ["가장 평화로운 바다","혹독한 북쪽 바다","남쪽 바다의 무역선","변덕스러운 날씨"])ok(!html.includes('"'+t+'"'),"삭제한 사건 "+t);
ok(html.includes("sea_wb_mafia")&&html.includes("sea_gl_logpose")&&html.includes("sea_nw_tribute"),"다른 바다 사건은 그대로");

let chromium;try{({chromium}=require("playwright"));}catch{console.log("PASS(model only): 포격전 "+n+"개");process.exit(0);}
(async()=>{
 const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.resolve(__dirname,"../index.html"));await page.waitForTimeout(800);
 const setup=await page.evaluate(()=>{
  window.gtag=()=>{};window.confirm=()=>true;window.alert=()=>{};begin();try{setAutoPlay(false);}catch{}
  const spot=sea=>places.find(d=>d.sea===sea&&!d.storyOnly&&!d.special&&VisitHistory.seaOf(d));
  window.__set=(status,vessel,home="이스트 블루")=>{Object.assign(p,{age:30,status,job:status==="민간인"?"상인":status,health:100,combat:60,money:5000000,reputation:20,bounty:status==="해적"?50000000:0,npcs:[],vessel:vessel?makeVessel("캐러벨","테스트호"):null});
   p.flags.seaDuel=undefined;p.flags.ownCrew=status==="해적";p.place=spot(home);p.sea=home;p.birthPlace=p.place;p.visitedPlaces=[p.place.name];p.visitedSeas=[home];p.visitSeaByPlace={[p.place.name]:home};p.worldMap=undefined;p.saga&&(p.saga.trips=[]);
   scenes=[{key:"t0",title:"t",body:"t",choices:null}];sceneIndex=0;};
  window.__go=sea=>{arrive(spot(sea));return scenes.slice(1).map(s=>s.key).filter(k=>k?.startsWith("cnd_"));};
  const out={};
  for(const [name,st,v] of [["pirate","해적",true],["navy","해군",false],["rev","혁명군",false],["civShip","민간인",true],["civ","민간인",false]]){__set(st,v);out[name]=SeaDuel.ORDER.map(s=>{scenes.length=1;const r=__go(s).length;delete p.flags.seaDuel?.pending;if(r)p.flags.seaDuel.done[s]=1;return r;}).join("");}
  __set("해적",true);out.first=__go("신세계").length;scenes.length=1;const s=SeaDuel.duelScene(p);s.choices[1].run();scenes.length=1;p.place=spot("이스트 블루");p.sea="이스트 블루";markSea();out.again=__go("신세계").length;
  __set("해적",true);p.age=12;out.kid=__go("신세계").length;
  __set("해적",true);p.visitedSeas=undefined;p.visitedPlaces=undefined;scenes.length=1;markSea();out.old=scenes.length-1;
  // 문장 길이와 복원
  out.text=SeaDuel.ORDER.map((sea,i)=>{__set(i%2?"해군":"해적",i%2===0,sea==="이스트 블루"?"신세계":"이스트 블루");__go(sea);const d=scenes.find(s=>s.key?.startsWith("cnd_"));return {title:d.title,len:d.body.length,ch:d.choices.map(c=>[c.title,c.desc]),re:SeaDuel.restore(d.key)?.title===d.title,allowed:SpecialIslands?true:0};});
  // 져도 배와 목숨은 남는다
  __set("해적",true);p.vessel.hull=3;p.health=2;SeaDuel.settle(p,"신세계","self",false,0);out.lose={hull:p.vessel?.hull,health:p.health,re:(r=>SeaDuel.restore(r.key)?.body===r.body)(scenes.find(s=>s.key?.startsWith("cnd_result")))};
  return out;
 });
 const all="011111";
 ok(setup.pirate===all&&setup.navy===all&&setup.rev===all&&setup.civShip===all&&setup.civ==="000000","대상과 바다마다 한 번 "+JSON.stringify(setup));
 ok(setup.first===1&&setup.again===0&&setup.kid===0&&setup.old===0,"첫 방문만·아이 제외·옛 저장 "+JSON.stringify(setup));
 for(const t of setup.text)ok(t.re&&t.title.length<=14&&t.len<=260&&t.ch.length===3&&t.ch.every(c=>c[0].length<=16&&c[1].length<=30),"장면 문장 "+JSON.stringify(t));
 ok(setup.lose.hull===3&&setup.lose.health===1&&setup.lose.re,"패배해도 침몰·사망 없음 "+JSON.stringify(setup.lose));
 // 실제로 눌러서 한 판: 선택 → 설명 → 조준 → 발사 → 물러남 → 결과 장면
 await page.evaluate(()=>{__set("해적",true);__go("그랜드 라인 전반부");sceneIndex=scenes.findIndex(s=>s.key?.startsWith("cnd_"));awaiting=true;const s=scenes[sceneIndex];setEvent(s.title,s.body,s.choices,"올해의 사건");});
 await page.locator("#choices button",{hasText:"직접 포를 잡고 맞선다"}).click();
 const ov=page.locator("#cannonDuelOverlay");await ov.waitFor();
 ok((await ov.innerText()).includes("나침반도 듣지 않는"),"바다 설명이 보임");ok(await page.evaluate(()=>shopTimePaused()),"미니게임 중 시간 멈춤");
 await page.locator("#cannonDuelStart").click();
 const box=await ov.locator("> div").boundingBox();ok(box.x>=0&&box.x+box.width<=390&&box.height<=844,"휴대폰 화면에 들어감 "+JSON.stringify(box));
 const shot=ov.locator("button",{hasText:"꾹 눌러"});await shot.scrollIntoViewIfNeeded();const b=await shot.boundingBox();
 await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForTimeout(700);await page.mouse.up();
 await page.waitForFunction(()=>/당신 차례|항해를 계속/.test(document.getElementById("cannonDuelOverlay").innerText)&&/[2-8] \/ 8턴/.test(document.getElementById("cannonDuelOverlay").innerText),null,{timeout:25000});n++;
 await ov.locator("button",{hasText:"물러난다"}).click();await page.locator("#gameDialogOverlay button").last().click();await ov.locator("button",{hasText:"항해를 계속한다"}).click();await page.waitForTimeout(400);
 const after=await page.evaluate(()=>({gone:!document.getElementById("cannonDuelOverlay"),done:p.flags.seaDuel?.done?.["그랜드 라인 전반부"],pending:!!p.flags.seaDuel?.pending,title:document.getElementById("eventTitle").textContent}));
 ok(after.gone&&after.done===30&&!after.pending&&after.title.includes("상처 입은 배"),"패배 결과 장면 "+JSON.stringify(after));
 // 배 이름이 길어도 좁은 화면 밖으로 잘리지 않고, 발사 단추와 남은 체력이 보인다
 for(const [w,h] of [[360,640],[360,780],[412,915],[1280,720]]){
  await page.setViewportSize({width:w,height:h});
  await page.evaluate(()=>CannonDuel.open({sea:"신세계",foe:"무역선을 노리는 해적선",ship:"바다늑대 해적단의 아주 커다란 소형 범선",nav:50,hull:100,gunner:true,navigator:true,active:()=>true,onFinish(){}}));
  await page.locator("#cannonDuelStart").click();await page.waitForTimeout(150);
  const fit=await page.evaluate(()=>{const o=document.getElementById("cannonDuelOverlay"),out=[...o.querySelectorAll("*")].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<-.5||r.right>innerWidth+.5);}).length,fire=[...o.querySelectorAll("button")].find(b=>b.textContent.includes("꾹")).getBoundingClientRect(),hp=[...o.querySelectorAll("b")].filter(b=>/^(100|110)$/.test(b.textContent)&&b.scrollWidth<=b.clientWidth+1).length;return {out,side:o.scrollWidth>o.clientWidth,fire:fire.bottom<=innerHeight+.5,hp};});
  ok(!fit.out&&!fit.side&&fit.fire&&fit.hp===2,"화면 맞춤 "+w+"x"+h+" "+JSON.stringify(fit));
  await page.locator("#cannonDuelOverlay button",{hasText:"물러난다"}).click();await page.locator("#gameDialogOverlay button").last().click();await page.locator("#cannonDuelOverlay button",{hasText:"항해를 계속한다"}).click();
 }
 // 조선소 사건: 세 유형 중 하나, 한 번만, 예전 업그레이드 배도 가능
 const yard=await page.evaluate(()=>{const o={};const set=(up,refit)=>{__set("해적",true);p.place=places.find(d=>d.name==="워터 세븐");p.sea=p.place.sea;p.vessel.upgraded=up;if(refit)p.vessel.refit=refit;};
  for(const [i,id] of ["fire","armor","speed"].entries()){set(false);const s=shipUpgradeScene(),m=p.money;p.vessel.hull=5;s.choices[i].run();o[id]=[p.vessel.refit,p.vessel.upgraded,p.vessel.hull===p.vessel.maxHull,m>p.money,shipUpgradeScene()===null,!!JSON.parse(JSON.stringify(p.vessel)).refit];}
  set(false);const a=shipUpgradeScene();const c1=+a.choices[0].req.money;o.keep=(a.choices[3].run(),p.vessel.refit===undefined);set(true);const b=shipUpgradeScene();o.cheap=b.choices[0].req.money<c1&&b.choices.length===4;o.text=[a.title,a.body.length,a.choices.map(c=>c.title.length)];
  set(false);p.money=0;const z=shipUpgradeScene();o.poor=z.choices.map(c=>!!lockReason(c));z.choices[0].run();o.poorRefit=p.vessel.refit;return o;});
 for(const id of ["fire","armor","speed"])ok(yard[id][0]===id&&yard[id].slice(1).every(Boolean),"개조 "+id+" "+JSON.stringify(yard[id]));
 ok(yard.keep&&yard.cheap&&yard.poor.join()==="true,true,true,false"&&!yard.poorRefit,"미루기·예전 배·돈 부족 "+JSON.stringify(yard));
 // 태엽섬: 유형 개조만. 선체 보강은 나중에 워터 세븐에서 따로 받는다
 const clock=await page.evaluate(()=>{const at=n=>{p.place=places.find(d=>d.name===n);p.sea=p.place.sea;};__set("해적",true);at("태엽섬");p.vessel.hull=5;const v=p.vessel,o={},nav=()=>skv("항해술"),n0=nav(),a=shipUpgradeScene();o.cost=a.choices[0].req.money;o.n=a.choices.length;o.txt=/태엽 장인/.test(a.body)&&/더 큰 조선소/.test(a.body);
  a.choices[0].run();o.after=[v.refit,!!v.upgraded,v.hull,nav()===n0,shipUpgradeScene()===null];at("워터 세븐");const b=shipUpgradeScene();o.hull=[b.title,b.choices.length,b.choices[0].req.money>o.cost,/undefined|null/.test(b.body)];b.choices[0].run();o.end=[v.refit,v.upgraded,v.hull===v.maxHull,shipUpgradeScene()===null];
  __set("해적",true);p.vessel.upgraded=true;at("태엽섬");o.old=!!shipUpgradeScene();at("로그타운");o.other=shipUpgradeScene()===null;return o;});
 ok(clock.n===4&&clock.txt&&clock.after.join()==="fire,false,5,true,true","태엽섬 유형 개조만 "+JSON.stringify(clock));
 ok(clock.hull.join()==="남은 선체 보강,2,true,false"&&clock.end.join()==="fire,true,true,true"&&clock.old&&clock.other,"나중에 선체 보강 "+JSON.stringify(clock));
 const bad2=errors.filter(e=>!/kakao|gtag|Kakao|fetch|NetworkError/i.test(e));ok(!bad2.length,"페이지 오류 "+bad2.join(" | "));
 await browser.close();console.log("PASS: 다른 바다 포격전 "+n+"개");
})().catch(e=>{console.error(e);process.exit(1);});
