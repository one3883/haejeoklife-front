/* Run: node tools/test-ranking-maintenance.cjs [스크린샷 폴더] — 랭킹 서버가 멈추면 점검 안내, 돌아오면 목록. */
"use strict";
const assert=require("node:assert/strict"),path=require("path"),{chromium}=require("playwright");
(async()=>{
 const b=await chromium.launch(),g=await b.newPage({viewport:{width:390,height:844}}),errs=[];g.on("pageerror",e=>errs.push(e.message));
 let mode="down";const cors={"access-control-allow-origin":"null","access-control-allow-credentials":"true","access-control-allow-headers":"content-type"};
 await g.route("https://api.haejeoklife.com/**",r=>mode==="abort"?r.abort():r.request().method()==="OPTIONS"?r.fulfill({status:204,headers:cors}):mode==="down"?r.fulfill({status:530,headers:cors,body:"error code: 1033"}):r.fulfill({status:200,headers:cors,contentType:"application/json",body:JSON.stringify({totalCount:1,topRankings:[{rank:1,nickname:"루나",age:70,totalScore:900}]})}));
 await g.goto("file://"+path.resolve(__dirname,"../index.html"));
 const home=g.locator("#ranking-home"),note=home.locator(".ranking-maintenance"),boards=home.locator(".ranking-boards"),again=async m=>{mode=m;await home.locator(".ranking-refresh").click();await g.waitForTimeout(400);};
 await note.waitFor({state:"visible"});assert(/랭킹 점검 중/.test(await note.innerText()));assert(!await boards.isVisible());
 if(process.argv[2]){await home.scrollIntoViewIfNeeded();await home.screenshot({path:path.join(process.argv[2],"ranking.png")});}
 await again("abort");assert(await note.isVisible());
 await again("up");assert(!await note.isVisible());assert(/루나/.test(await boards.innerText()));
 await again("down");assert(await note.isVisible());assert(/루나/.test(await boards.innerText()),"이미 받은 목록은 남긴다");
 await g.evaluate(()=>{begin();try{setAutoPlay(false);}catch{}p.flags.rankingChallenge=true;p.name="루나";finished=true;afterDeath({type:"노환"});});
 await g.evaluate(()=>document.getElementById("ranking-form").requestSubmit());await g.waitForTimeout(500);
 assert(/랭킹 점검 중/.test(await g.locator("#ranking-message").textContent()));assert(await g.evaluate(()=>!document.getElementById("ranking-submit").disabled));
 await b.close();assert.deepEqual(errs,[]);console.log("PASS ranking maintenance");
})().catch(e=>{console.error(e);process.exit(1);});
