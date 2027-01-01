/* node tools/test-gain-text.cjs
 * 선택지에 적힌 "지식 +4"와 실제로 오르는 값이 같은지: 값마다 비교, 실제 사건의 단추, 올해의 초점, 최대치, 다른 인물의 수치, 노년 사건의 음수 명성 */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
let chromium;try{({chromium}=require("playwright"));}catch{console.log("SKIP: playwright is not installed");process.exit(0);}
(async()=>{
 let b;try{b=await chromium.launch();}catch{console.log("SKIP: no browser");process.exit(0);}
 const g=await b.newPage(),errs=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());await g.route(/^https?:/,r=>r.abort());await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const r=await g.evaluate(()=>{
  setTacOn(false);const o={bad:[],n:0,text:{}};
  const life=()=>{clearSave();begin();setAutoPlay(false);stopClock();delete p.flags.pendingDeath;delete p.flags.deathCause;Object.assign(p,{age:30,status:"민간인",health:60,combat:40,happiness:50,relationship:50});setCareer("학자");scenes=[];sceneIndex=0;finished=false;$("setup").style.display="none";$("game").style.display="";};
  const put=(k,v)=>{p[k]=v;p[k==="knowledge"?"_pk":"_pr"]=v;};
  life();
  const KO={knowledge:"지식",reputation:"명성",happiness:"행복",relationship:"관계",combat:"전투력",health:"건강"};
  const DESC=()=>document.querySelector("#choices small").childNodes[0].textContent;
  // 실제 단추를 눌러 화면의 표시와 '지난 선택'의 수치를 비교한다
  const press=(k,v,n,cl)=>{for(const [x,y] of Object.entries({health:60,happiness:50,relationship:50,combat:40}))p[x]=y;put("knowledge",30);put("reputation",5);if(k==="knowledge"||k==="reputation")put(k,v);else p[k]=v;
   scenes=[{key:"gain_test",title:"수치 시험",body:"시험입니다.",essential:true,choices:[{title:"시험해 본다",desc:KO[k]+" +"+n,_noTrait:true,run:k==="knowledge"?cl?()=>{p.knowledge=clamp(p.knowledge+n);}:()=>{p.knowledge+=n;}:()=>{p[k]+=n;}}]}];sceneIndex=0;showScene();
   const shown=DESC();document.querySelector("#choices button").click();const got=($("lastResult").textContent.match(new RegExp(KO[k]+" (\\+\\d+|소폭 상승)"))||[])[0]||KO[k]+" 최대";o.n++;if(shown!==got)o.bad.push([k,v,n,shown,got]);return shown;};
  for(const k of ["knowledge","reputation"])for(const v of k==="knowledge"?[0,20,50,75,96,100]:[-40,0,20,48,90])for(const n of [1,2,3,4,5,8,15]){press(k,v,n);if(k==="knowledge")press(k,v,n,true);}
  for(const k of ["happiness","relationship","combat","health"])for(const v of [50,97,100])for(const n of [2,5])press(k,v,n);
  put("knowledge",50);put("reputation",0);p.relationship=100;p.kid.skills.검술=100;p.health=60;
  const T=(s,c)=>gainText(s,c);
  o.text={four:T("지식 +4"),mix:T("새 항로 탐색 · 지식 +4 · 행복 +3 · 제안한 동료 친밀도 +5"),npc:T("동료 관계 +5"),raw:T("행복 +6 · 관계 +6",{_rawGain:["관계"]}),max:T("관계 +6 · 검술 +3"),pct:T("건강 +5% · 지식 2 · 돈 -3"),minus:T("건강 -3 · 명성 +1"),paren:T("(행복 +3 · 명성 +10)")};
  p.status="사이퍼 폴";p.job="사이퍼 폴";updateFocusUI();o.focus=[focusOptions()["첩보 훈련"]?.desc,[...document.querySelectorAll("#focusChoices button")].find(x=>x.textContent.includes("첩보 훈련"))?.querySelector("small").textContent,document.querySelector('#focusMiniPc [title*="지식"]')?.title];
  // 노년 사건: 명성이 음수여도 적힌 만큼만
  life();p.age=60;put("reputation",-20);const s=ElderEvents.restore("eld_ev_crossroads");if(s){s.choices[0].run();o.elder=p.reputation;}
  return o;
 });
 console.log(JSON.stringify(r));assert.deepEqual(r.bad,[]);assert.ok(r.n>=90);
 assert.deepEqual(r.text,{four:"지식 +1",mix:"새 항로 탐색 · 지식 +1 · 행복 +3 · 제안한 동료 친밀도 +5",npc:"동료 관계 +5",raw:"행복 +6 · 관계 +6",max:"관계 최대 · 검술 최대",pct:"건강 +5% · 지식 2 · 돈 -3",minus:"건강 -3 · 명성 소폭 상승",paren:"(행복 +3 · 명성 +4)"});
 assert.deepEqual(r.focus.slice(0,2),["지식 +3","지식 +1"]);
 assert.equal(r.elder,-18);
 await b.close();assert.deepEqual(errs,[]);console.log("OK");
})().catch(e=>{console.error(e);process.exit(1);});
