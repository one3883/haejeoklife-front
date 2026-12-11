/* Static Korean event text audit. No game data is executed or modified. */
"use strict";
const polish=require("../event-text-polish.js");
const fields=new Set(["body","title","desc","result","resultText","label","summary","log","win","lose","text","message","line","prompt","dialogue","description","memory"]);
const rules=[
 ["spacing-full",/([할될볼갈올줄알읽쓸먹])수(있|없)/g,"$1 수 $2","의존 명사 띄어쓰기"],
 ["spacing-part",/([볼갈올쓸먹])수 (있|없)/g,"$1 수 $2","의존 명사 띄어쓰기"],
 ["spacing-time",/([했됐왔갔있었없었을낼볼갈올])때(?=[는에가도을\s.,!?]|$)/g,"$1 때","시간 표현 띄어쓰기"],
 ["negative-auxiliary",/((?:지|하지|읽지|보지|떠올리지는)) 못 합니다/g,"$1 못합니다","보조 용언 띄어쓰기 검토"],
 ["spacing-dependent",/할것(?=[이은을도처럼과에\s.,!?]|$)/g,"할 것","의존 명사 띄어쓰기"],
 ["spacing-dependent",/([할될갈올볼])뿐(?=[이은을만\s.,!?]|$)/g,"$1 뿐","의존 명사 띄어쓰기"],
 ["grammar-haki",/패기가 발현했습니다/g,"패기가 발현되었습니다","주술 호응"],
 ["grammar-common",/([가-힣]+)이 되어졌습니다/g,"$1이 되었습니다","이중 피동"],
 ["typo",/됬(?=[다었습어]|$)/g,"됐","맞춤법"],
 ["typo",/됄(?=[ \s가-힣]|$)/g,"될","맞춤법"],
 ["typo",/뒷쳐지/g,"뒤처지","맞춤법"],
 ["typo",/구지(?= |$)/g,"굳이","맞춤법"],
 ["typo",/어떻해/g,"어떡해","맞춤법"],
 ["duplicate-word",/(^|[\s])((?:당신은|당신이|다시|이미|그리고|하지만|그런데|함께|그는|그녀는))\s+\2(?=\s|[.,!?]|$)/g,"$1$2","중복 표현"]
];
function detect(text,field){
 if(typeof text!=="string"||!/[가-힣]/.test(text))return [];
 const out=[];
 const add=(kind,rule,message,suggestion=null)=>{if(!out.some(x=>x.kind===kind&&x.rule===rule&&x.suggestion===suggestion))out.push({kind,rule,message,suggestion});};
 const corrected=polish.html(text);
 if(corrected!==text){
   const ids=[...new Set(polish.issues(text).filter(x=>x.id!=="common"&&text.includes(x.before)).map(x=>x.id))];
   add("known",ids.length?"curated:"+ids.join(","):"runtime","현재 게임에서 표시 교정되는 문장",corrected);
   if(polish.html(corrected)!==corrected)add("conflict","idempotence","교정 재적용 시 문장이 달라짐",polish.html(corrected));
 }
 // Newly suspected issues are tested AFTER current display corrections.
 const clean=corrected.replace(/<[^<>]*>/g,"");
 for(const [id,re,replacement,message] of rules){
   const suggestion=clean.replace(re,replacement);
   if(suggestion!==clean)add("suspect",id,message,suggestion);
 }
 if(/(?:이\(가\)|가\(이\)|은\(는\)|는\(은\)|을\(를\)|를\(을\)|과\(와\)|와\(과\)|\(으\)로)/.test(clean)){
   if(/\$\{[^}]*\}/.test(clean)||/^['"\s]*(?:이\(가\)|은\(는\)|을\(를\)|과\(와\)|\(으\)로)/.test(clean))add("review","dynamic-particle","동적 값의 끝 글자가 한글이 아닐 때 조사 표기가 남을 수 있음");
   else add("suspect","unresolved-particle","교정 후에도 조사 후보 표기가 남음");
 }
 if(/(?:방울 벤 자국을 고른다|방울 벤 자국을 고름)/.test(clean))add("review","ambiguous-action","무엇을 어떻게 하는 선택인지 원문 맥락 검토 필요");
 // Context/style clues only, not grammatical verdicts. Remove quoted speech.
 const narrative=clean.replace(/["“][^"”]*["”]|[‘][^’]*[’]/g,"");
 if(["body","result","resultText","text","win","lose","unknown"].includes(field)){
   const formal=/(?:습니다|습니까|입니다|입니까|세요)[.!?]/.test(narrative);
   const plain=/(?:한다|된다|있다|없다|했다|었다|았다|였다|[가-힣][ㄴ는]다|[간온린난친낸본쓴쉰진친]다)[.!?]/.test(narrative);
   if(formal&&plain)add("review","mixed-register","인용문 외의 존댓말과 서술체 혼용 가능성");
   const past=/(?:했습니다|됐습니다|였습니다|었습니다|았습니다|왔습니다|갔습니다|봤습니다|했습니다|했다|됐다|었다|았다|였다|왔다|갔다|봤다)[.!?]/.test(narrative);
   const present=/(?:합니다|됩니다|있습니다|없습니다|입니다|립니다|납니다|한다|된다|있다|없다|린다|난다)[.!?]/.test(narrative);
   if(past&&present)add("review","mixed-tense","과거·현재 시제의 전환이 자연스러운지 확인 (정상일 수 있음)");
   if(/(?:작별을 고한다|작별하고)[\s\S]{0,170}(?:출항한다|떠난다)[\s\S]{0,90}(?:함께할지|승선을|동료가 될지)/.test(narrative))add("review","sequence","작별·출항 뒤 승선 제안의 순서 확인");
 }
 if(field==="desc"&&/^(?:시간을 들여 경험을 쌓는다|상대와의 인연을 돌본다|품을 들여 즐거움을 나눈다|수고를 들여 사정을 알아본다)[.!]?$/.test(clean))add("review","generic-description","구체적인 선택의 내용이나 결과를 설명하는지 확인");
 return out;
}
// Conservative lexical scan: quote/template tokens across lines; comments and common regex literals skipped.
// No eval, no dependency, not a full JS parser. All Korean literals are inventoried, including unclassified UI strings.
function extractJS(code,startLine=1){
 const tokens=[];let i=0,line=startLine,last="",recent=[];
 function advance(end){for(;i<end;i++)if(code[i]==="\n")line++;}
 function quoted(at,q){
   let j=at+1;
   for(;j<code.length;j++){
     if(code[j]==="\\"){j++;continue;}
     if(code[j]===q)return j+1;
     if(q!=="\x60"&&code[j]==="\n")return j;
     if(q==="\x60"&&code[j]==="$"&&code[j+1]==="{"){
       j+=2;let depth=1;
       while(j<code.length&&depth){
         const x=code[j];
         if(x==="'"||x==='"'||x==="\x60"){j=quoted(j,x);continue;}
         if(x==="/"&&code[j+1]==="/"){const e=code.indexOf("\n",j+2);j=e<0?code.length:e;continue;}
         if(x==="/"&&code[j+1]==="*"){const e=code.indexOf("*/",j+2);j=e<0?code.length:e+2;continue;}
         if(x==="{")depth++;
         if(x==="}")depth--;
         j++;
       }
       j--; 
     }
   }
   return code.length;
 }
 function push(v){recent.push(v);if(recent.length>10)recent.shift();last=v;}
 while(i<code.length){
   const c=code[i],n=code[i+1];
   if(/\s/.test(c)){advance(i+1);continue;}
   if(c==="/"&&n==="/"){const e=code.indexOf("\n",i+2);advance(e<0?code.length:e);continue;}
   if(c==="/"&&n==="*"){const e=code.indexOf("*/",i+2);advance(e<0?code.length:e+2);continue;}
   if(c==="/"&&(!last||/^(?:[=(,:[!;?{}]|return|case|=>|\|\||&&)$/.test(last))){
     let j=i+1,cls=false,closed=false;
     for(;j<code.length&&code[j]!=="\n";j++){
       if(code[j]==="\\"){j++;continue;}
       if(code[j]==="[")cls=true;
       if(code[j]==="]")cls=false;
       if(code[j]==="/"&&!cls){j++;while(/[a-z]/i.test(code[j]||""))j++;closed=true;break;}
     }
     if(closed){advance(j);push("regex");continue;}
   }
   if(c==="'"||c==='"'||c==="\x60"){
     const from=line,end=quoted(i,c);
     const closed=code[end-1]===c&&end>i+1;
     const raw=code.slice(i+1,closed?end-1:end);
     const value=raw.replace(/\\n/g,"\n").replace(/\\r/g,"\r").replace(/\\(['"\\])/g,"$1");
     const prev=recent[recent.length-1],prev2=recent[recent.length-2];
     let field=(prev===":"||prev==="=")&&fields.has(prev2)?prev2:"unknown";
     if(prev==="("&&fields.has(prev2))field=prev2;
     if(prev===":"&&/^(?:key|id)$/.test(prev2))field="identifier";
     // n(id, chapter, title, body) positional story data.
     const tail=recent.join(" ");
     if(field==="unknown"&&/(?:^| )n \( @str , (?:\d+|@str) ,$/.test(tail))field="title";
     if(field==="unknown"&&/(?:^| )n \( @str , (?:\d+|@str) , @str ,$/.test(tail))field="body";
     if(/[가-힣]/.test(value)&&field!=="identifier")tokens.push({line:from,field,text:value,dynamic:c==="\x60"&&raw.includes("\${"),closed});
     // Quoted object property name is recognized too.
     push(fields.has(raw)||raw==="key"||raw==="id"?raw:"@str");advance(Math.max(i+1,end));continue;
   }
   const word=code.slice(i).match(/^(?:[A-Za-z_$][\w$]*|\d+|=>|\|\||&&)/);
   if(word){push(word[0]);advance(i+word[0].length);continue;}
   push(c);advance(i+1);
 }
 return tokens;
}
function extract(file,source){
 if(!/\.html?$/i.test(file))return extractJS(source);
 const out=[];let line=1,last=0;
 for(const m of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
   line+=(source.slice(last,m.index).match(/\n/g)||[]).length;
   last=m.index;
   if(/\bsrc\s*=|application\/(?:ld\+)?json/i.test(m[1]))continue;
   const open=m[0].indexOf(">")+1;
   out.push(...extractJS(m[2],line+(m[0].slice(0,open).match(/\n/g)||[]).length));
 }
 return out;
}
function localScripts(html){
 return [...new Set([...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1].split(/[?#]/)[0]).filter(s=>! /^(?:[a-z]+:|\/\/|\/)/i.test(s)&&/\.m?js$/i.test(s)))];
}
function choiceResultClue(items,i){
 const item=items[i];if(item.field!=="result"&&item.field!=="resultText")return null;
 let choice=null;
 for(let j=i-1;j>=0&&item.line-items[j].line<=5;j--){
   if(["body","result","resultText","win","lose"].includes(items[j].field))break;
   if(["title","label"].includes(items[j].field)){choice=items[j];break;}
 }
 if(!choice)return null;
 const refused=/^(?:제안|권유|요청|부탁|초대)(?:을|를)?\s*거절한다[.!]?$/.test(choice.text);
 const accepted=/^(?:제안|권유|요청|부탁|초대)(?:을|를)?\s*받아들인다[.!]?$/.test(choice.text);
 if((refused&&/^당신은 (?:그 |상대의 )?(?:제안|권유|요청|부탁|초대)(?:을|를)? 받아들였/.test(item.text))||(accepted&&/^당신은 (?:그 |상대의 )?(?:제안|권유|요청|부탁|초대)(?:을|를)? 거절했/.test(item.text)))return {kind:"review",rule:"choice-result",message:"근접 선택지와 결과의 수락·거절 방향이 반대인지 검토",suggestion:null};
 return null;
}
function audit(sources,inventory=false){
 const report={version:2,files:[],byRule:{},counts:{known:0,suspect:0,review:0,conflict:0},findings:[],...(inventory?{inventory:[]}:{})};
 for(const [file,source] of Object.entries(sources)){
   const items=extract(file,source);
   const f={file,strings:items.length,dynamic:0,unclassified:0,unclosed:0,known:0,suspect:0,review:0,conflict:0};
   for(let i=0;i<items.length;i++){
     const x=items[i];
     if(x.dynamic)f.dynamic++;
     if(x.field==="unknown")f.unclassified++;
     if(!x.closed)f.unclosed++;
     if(inventory)report.inventory.push({file,...x});
     const findings=detect(x.text,x.field);const clue=choiceResultClue(items,i);if(clue)findings.push(clue);
     for(const finding of findings){
       f[finding.kind]++;report.counts[finding.kind]++;
       const ruleKey=finding.kind+":"+finding.rule;report.byRule[ruleKey]=(report.byRule[ruleKey]||0)+1;
       // Neighbouring extracted strings are clues, not guaranteed to belong to the same event.
       report.findings.push({file,line:x.line,field:x.field,original:x.text,...finding,
         nearby:items.slice(Math.max(0,i-2),i+3).filter(y=>y!==x&&Math.abs(y.line-x.line)<=15).map(y=>({line:y.line,field:y.field,text:y.text}))});
     }
   }
   report.files.push(f);
 }
 const priority={conflict:0,suspect:1,review:2,known:3};
 report.findings.sort((a,b)=>priority[a.kind]-priority[b.kind]||Number(a.rule==="generic-description")-Number(b.rule==="generic-description")||a.file.localeCompare(b.file)||a.line-b.line);
 return report;
}
module.exports={detect,extract,localScripts,audit};
