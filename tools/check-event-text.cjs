/* node tools/check-event-text.cjs [--report] */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const polish=require("../event-text-polish.js");
const tests=[
 ["조로이(가) 웃습니다.","조로가 웃습니다."],
 ["샹크스이(가) 웃습니다.","샹크스가 웃습니다."],
 ["로빈은(는) 돌아옵니다.","로빈은 돌아옵니다."],
 ["섬(으)로 향합니다.","섬으로 향합니다."],
 ["길(으)로 향합니다.","길로 향합니다."],
 ["할수 있습니다.","할 수 있습니다."],
 ["몇일 뒤 오랫만에 만났습니다.","며칠 뒤 오랜만에 만났습니다."],
 ["소리 전부터 깃발은 내려가 있었습니다.","대포 소리가 울리기 전부터 깃발은 내려가 있었습니다."],
 ["1,000 베리 · 건강 +2","1,000 베리 · 건강 +2"],
 ["원피스의 이름은 그대로입니다.","원피스의 이름은 그대로입니다."],
 ["CP0이(가) 나타났습니다.","CP0이(가) 나타났습니다."],
 ["방울 벤 자국을 고른다","방울 벤 자국을 고른다"]
];
for(const [before,after] of tests){
 assert.equal(polish.plain(before),after);
 assert.equal(polish.plain(after),after);
}
assert.equal(polish.html('<b title="할수 있습니다">조로이(가)</b>'),'<b title="할수 있습니다">조로가</b>');
assert.equal(polish.plain(null),null);
assert.equal(polish.issues("할수 있습니다.").length,1);
assert.equal(polish.issues("변경할 내용 없음").length,0);
const root=path.join(__dirname,"..");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
assert.ok(index.includes('src="event-text-polish.js?v=1"'));
assert.ok(index.includes("EventTextPolish.plain"));
assert.ok(index.includes("EventTextPolish.html"));
console.log("교정 테스트 통과: "+(tests.length*2+7)+"개");
if(process.argv.includes("--report")){
 const files=fs.readdirSync(root).filter(n=>n.endsWith(".js") && n!=="event-text-polish.js" && /event|story|route|dialogue|mission|intervention/i.test(n)).concat("index.html");
 let hits=0;
 for(const name of files){
   const lines=fs.readFileSync(path.join(root,name),"utf8").split(/\r?\n/);
   lines.forEach((line,i)=>{
     if(!/(?:body|result|resultText|desc|title|label|summary|log|win|lose)\s*:|^\s*n\(|\blog\(/.test(line))return;
     for(const issue of polish.issues(line)){
       hits++;
       console.log(name+":"+(i+1)+" ["+issue.id+"] "+(issue.id==="common"?line.trim().slice(0,180):issue.before));
     }
   });
 }
 console.log("표시 교정 후보 "+hits+"건 (원문 보존 정책상 이미 적용되는 항목도 포함; 수동 문맥 검토 필요)");
}
