/* Run: node tools/test-ranking-retry.cjs [스크린샷 폴더] — 등록에 실패한 랭킹 기록을 보관했다가 새로고침 뒤 다시 등록한다. */
"use strict";
const assert=require("node:assert/strict"),path=require("path"),{chromium}=require("playwright");
const KEY="haejeoklife_ranking_retry_v1";
(async()=>{
 const b=await chromium.launch(),g=await b.newPage({viewport:{width:390,height:844}}),errs=[],posts=[];g.on("pageerror",e=>errs.push(e.message));g.on("dialog",d=>d.accept());
 let mode="up";const cors={"access-control-allow-origin":"null","access-control-allow-credentials":"true","access-control-allow-headers":"content-type"};
 await g.route("https://api.haejeoklife.com/**",r=>{
  const q=r.request();if(q.method()==="OPTIONS")return r.fulfill({status:204,headers:cors});
  const json=(status,body)=>r.fulfill({status,headers:cors,contentType:"application/json",body:JSON.stringify(body)});
  if(q.method()!=="POST")return json(200,{totalCount:0,topRankings:[]});
  posts.push(q.postDataJSON());
  if(mode==="hang")return;
  return mode==="reject"?json(400,{message:"<b>허용되지 않은 꿈</b>"}):mode==="down"?json(503,{}):mode==="abort"?r.abort():json(200,{totalCount:1,topRankings:[],myRank:3,myAllTimeRank:44});});
 const ready=()=>g.waitForFunction(()=>document.getElementById("ranking-retry")&&typeof afterDeath==="function"&&window.CelestialEstate);
 const kept=()=>g.evaluate(k=>JSON.parse(localStorage.getItem(k)||"[]"),KEY),reload=async()=>{await g.reload();await ready();};
 const die=async(name,age)=>{await g.evaluate(([n,a])=>{begin();try{setAutoPlay(false);}catch{}p.flags.rankingChallenge=true;p.name=n;p.age=a;p.finalScore=LifeScore.result();finished=true;afterDeath({type:"노환"});},[name,age]);};
 const submit=()=>g.evaluate(()=>document.getElementById("ranking-form").requestSubmit());
 const said=(sel,re)=>g.waitForFunction(([s,t])=>new RegExp(t).test(document.querySelector(s)?.textContent||""),[sel,re]);
 const box=g.locator("#ranking-retry");
 await g.goto("file://"+path.resolve(__dirname,"../index.html"));await ready();assert(!await box.isVisible(),"보관한 기록이 없으면 보이지 않는다");

 // 성공하면 남지 않는다
 await die("하나",61);await submit();await said("#ranking-message","완료");assert.deepEqual(await kept(),[]);

 // 거절: 보관되고, 새로고침 뒤 같은 기록을 고친 이름으로 다시 보낸다
 await reload();mode="reject";await die("둘",62);await submit();await said("#ranking-message","허용되지 않은 꿈.*보관했습니다");
 await submit();await g.waitForFunction(()=>!document.getElementById("ranking-submit").disabled);
 let list=await kept();assert.equal(list.length,1,"같은 인생은 한 번만 보관한다");assert.equal(list[0].unsure,false);const sent=posts.at(-1);
 await reload();assert(await box.isVisible());assert.match(await box.innerText(),/등록하지 못한 기록 1개/);assert.doesNotMatch(await box.innerText(),/이미 등록되었을/);
 if(process.argv[2]){await box.scrollIntoViewIfNeeded();await g.screenshot({path:path.join(process.argv[2],"retry.png")});}
 await box.locator("button[type=submit]").click();await said("#ranking-retry","등록에 실패");assert.equal(await box.locator("b").count(),0,"서버 글은 태그로 쓰지 않는다");assert.equal((await kept()).length,1);
 mode="up";await box.locator("input").fill("새<이름");await box.locator("button[type=submit]").click();await said("#ranking-retry","완료.*오늘 3위.*역대 44위");
 assert.deepEqual(posts.at(-1),{...sent,nickname:"새이름"});assert.deepEqual(await kept(),[]);await reload();assert(!await box.isVisible());

 // 서버 오류·연결 끊김·답을 기다리다 닫음: 이미 등록됐을 수 있다고 알린다
 let age=63;
 for(const m of ["down","abort","hang"]){mode=m;const n=posts.length;await die("셋",age++);await submit();if(m==="hang")await g.waitForTimeout(300);else await said("#ranking-message","보관했습니다");assert.equal(posts.length,n+1);await reload();}
 list=await kept();assert.equal(list.length,3);assert(list.every(x=>x.unsure));assert.match(await box.innerText(),/이미 등록되었을 수/);assert.equal(await box.locator("form").count(),3);
 const n=posts.length;await g.waitForTimeout(300);assert.equal(posts.length,n,"저절로 다시 보내지 않는다");

 // 두 번 눌러도 한 번만 보내고, 그 기록만 사라진다
 mode="up";await g.evaluate(()=>{const f=document.querySelector("#ranking-retry form");f.requestSubmit();document.querySelector("#ranking-retry form").requestSubmit();});
 await said("#ranking-retry","완료");assert.equal(posts.length,n+1);assert.deepEqual((await kept()).map(x=>x.id),list.slice(1).map(x=>x.id));
 // 답을 못 받았던 기록은 나중에 거절돼도 주의를 남긴다
 mode="reject";await box.locator("button[type=submit]").first().click();await said("#ranking-retry","등록에 실패");assert((await kept())[0].unsure);
 // 지우기, 다른 창에서 이미 처리한 기록
 await box.locator("[data-retry-drop]").first().click();await g.locator("#gameDialogOverlay button").last().click();assert.equal((await kept()).length,1);
 await g.evaluate(k=>localStorage.removeItem(k),KEY);const c=posts.length;await box.locator("button[type=submit]").click();await said("#ranking-retry","이미 등록했거나 지운");assert.equal(posts.length,c);
 // 망가진 저장, 저장할 수 없는 기기
 for(const bad of ["{","{}","[null,1,{\"id\":\"a\"}]"]){await g.evaluate(([k,v])=>localStorage.setItem(k,v),[KEY,bad]);await reload();assert(!await box.isVisible());}
 await g.evaluate(k=>{localStorage.removeItem(k);const old=Storage.prototype.setItem;Storage.prototype.setItem=function(key){if(key===k)throw new Error("quota");return old.apply(this,arguments);};},KEY);
 await die("넷",70);await submit();await said("#ranking-message","등록에 실패");assert.doesNotMatch(await g.locator("#ranking-message").textContent(),/보관했습니다/);
 await b.close();assert.deepEqual(errs,[]);console.log("PASS ranking retry");
})().catch(e=>{console.error(e);process.exit(1);});
