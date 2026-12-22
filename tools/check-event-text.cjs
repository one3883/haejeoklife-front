/* node tools/check-event-text.cjs [--report] */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const polish=require("../event-text-polish.js");
const tests=[
 ["첫 문장\\n\\n둘째 문장","첫 문장\n\n둘째 문장"],
 ["첫 문장\\\\n둘째 문장","첫 문장\n둘째 문장"],
 ["첫 문장\\r\\n둘째 문장","첫 문장\n둘째 문장"],
 ["첫 문장\\\\r\\\\n둘째 문장","첫 문장\n둘째 문장"],
 ["첫 문장\n둘째 문장","첫 문장\n둘째 문장"],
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
assert.equal(polish.html('<b title="\\n">첫 문장\\n둘째 문장</b>'),'<b title="\\n">첫 문장\n둘째 문장</b>');
assert.equal(polish.plain(null),null);
assert.equal(polish.issues("할수 있습니다.").length,1);
assert.equal(polish.issues("변경할 내용 없음").length,0);
const root=path.join(__dirname,"..");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
assert.ok(index.includes('src="event-text-polish.js?v=2"'));
assert.ok(index.includes("EventTextPolish.plain"));
assert.ok(index.includes("EventTextPolish.html"));
assert.ok(index.includes('src="shanks-story.js?v=shanksAges1"'));
assert.ok(index.includes('$("storyIFHistory").textContent = EventTextPolish.plain(meta.ifSummary || "");'));

const {detect,extract,localScripts,audit}=require("./event-text-audit.cjs");
let assertions=tests.length*2+7;
const check=(value)=>{assert.ok(value);assertions++;};
const has=(s,f,rule,kind)=>detect(s,f).some(x=>x.rule===rule&&(!kind||x.kind===kind));
check(has("그녀는 그 일을 할수있습니다.","body","spacing-full","suspect"));
check(has("패왕색 패기가 발현했습니다.","body","grammar-haki","suspect"));
check(has("CP0이(가) 나타났습니다.","body","unresolved-particle","suspect"));
check(has("방울 벤 자국을 고른다","title","ambiguous-action","review"));
check(has("로키와 거인들에게 작별을 고한다. 써니호는 순조롭게 출항한다. 로키에게 함께할지 물어본다.","body","sequence","review"));
check(has("그는 떠났습니다. 나는 기다린다.","body","mixed-register","review"));
check(has("그는 돌아왔습니다. 나는 기다립니다.","body","mixed-tense","review"));
check(has("시간을 들여 경험을 쌓는다","desc","generic-description","review"));
check(has("할수있습니다. 소리 전부터 깃발은 내려가 있었습니다.","body","spacing-full","suspect"));
check(has("할수있습니다. 소리 전부터 깃발은 내려가 있었습니다.","body","curated:sd5905","known"));
check(detect('<b title="할수 있습니다">정상 문장</b>',"body").length===0);
check(detect("로빈이 등장했습니다.","body").length===0);
const fixture='// body: "잘못된 할수있습니다."\n'+
 'const obj={"body":\n "그 일을 할수있습니다.", desc: "시간을 들여 경험을 쌓는다"};\n'+
 'const v = {body: '+String.fromCharCode(96)+'로빈이(가) 등장합니다. \${name}이(가) 나타납니다.'+String.fromCharCode(96)+'};\n'+
 'n("s",0,"장면","패왕색 패기가 발현했습니다.");\n'+
 '/* "할수있습니다." */ const pattern=/["\u0027]/g; const next={result:"방울 벤 자국을 고른다"};';
const extracted=extract("fixture.js",fixture);
check(extracted.some(x=>x.line===3&&x.field==="body"&&x.text.includes("할수있습니다")));
check(extracted.every(x=>!x.text.includes("잘못된")));
check(extracted.some(x=>x.dynamic&&x.field==="body"));
check(extracted.some(x=>x.field==="body"&&x.text.includes("발현했습니다")));
check(extracted.some(x=>x.field==="result"&&x.text.includes("방울 벤")));
check(extracted.filter(x=>x.text==="할수있습니다.").length===0);
check(extract("fixture.html",'<script type="application/ld+json">{"body":"할수있습니다."}</script>\n<script>\nconst a={body:"할수있습니다."};</script>')[0].line===3);
check(localScripts('<script src="cipher-pol.js?v=1"></script><script src="seed-sequels.js"></script><script src="https://x/a.js"></script>').length===2);
const fixtureReport=audit({"fixture.js":fixture},true);
check(fixtureReport.counts.suspect>=2&&fixtureReport.counts.review>=2);
check(fixtureReport.inventory.length===extracted.length);
check(fixtureReport.findings.every(x=>x.file==="fixture.js"&&x.line>0));
check(audit({"fixture.js":'const a={title:"제안을 거절한다",desc:"그 자리를 떠난다",result:"당신은 제안을 받아들였습니다."};'}).findings.some(x=>x.rule==="choice-result"));
check(!audit({"fixture.js":'const a={title:"제안을 거절한다",result:"당신은 제안을 거절했습니다."};'}).findings.some(x=>x.rule==="choice-result"));
check(audit({"fixture.js":'const a={body:"소리 전부터 깃발은 내려가 있었습니다."};'}).counts.known===1);
console.log("교정 및 신규 오류 검사 테스트 통과: "+assertions+"개");
const args=process.argv.slice(2);
if(args.includes("--report")||args.includes("--json")||args.includes("--inventory")){
 const sources={"index.html":index};
 const ignored=new Set(["event-text-polish.js"]);
 const missing=[];
 // All locally loaded scripts, plus root JS not yet linked and local scripts in other root HTML pages.
 const rootEntries=fs.readdirSync(root,{withFileTypes:true});
 const queue=new Set(localScripts(index));
 for(const entry of rootEntries){
   if(!entry.isFile())continue;
   if(/\.m?js$/i.test(entry.name))queue.add(entry.name);
   if(/\.html?$/i.test(entry.name)&&entry.name!=="index.html"){
     const html=fs.readFileSync(path.join(root,entry.name),"utf8");
     for(const script of localScripts(html))queue.add(script);
     sources[entry.name]=html;
   }
 }
 for(const name of [...queue].sort()){
   if(ignored.has(name))continue;
   const resolved=path.resolve(root,name);
   if(!resolved.startsWith(path.resolve(root)+path.sep)){missing.push(name);continue;}
   try{sources[name]=fs.readFileSync(resolved,"utf8");}catch(e){missing.push(name);}
 }
 const report=audit(sources,args.includes("--inventory"));
 report.missingFiles=missing;
 const fileArg=args.indexOf("--json");
 const dest=fileArg>=0&&args[fileArg+1]&&!args[fileArg+1].startsWith("--")?args[fileArg+1]:"event-text-report.json";
 fs.writeFileSync(path.resolve(root,dest),JSON.stringify(report,null,2)+"\n");
 console.log("파일 "+report.files.length+"개 / 한글 문자열 "+report.files.reduce((n,f)=>n+f.strings,0)+"개");
 console.log("등록 교정 "+report.counts.known+" / 신규 의심 "+report.counts.suspect+" / 문맥 검토 "+report.counts.review+" / 교정 충돌 "+report.counts.conflict);
 console.log("미확인 파일 "+missing.length+" / 분류되지 않은 문자열 "+report.files.reduce((n,f)=>n+f.unclassified,0)+" / 닫히지 않은 문자열 후보 "+report.files.reduce((n,f)=>n+f.unclosed,0));
 console.log("보고서: "+dest+" (의심/문맥 항목은 오탐 가능, 자동 수정 없음)");
 if(missing.length||report.counts.conflict)process.exitCode=1;
}
