/* 고친 .js 파일의 ?v= 버전을 index.html에서 함께 올렸는지 검사한다.
 * 올리지 않으면 예전 파일이 저장된 브라우저에서 새 화면과 옛 파일이 섞여 게임이 멈춘다.
 *   node tools/check-script-version.cjs [비교 기준=origin/main] */
const {execFileSync}=require("child_process"),fs=require("fs"),path=require("path");
const cwd=path.resolve(__dirname,".."),git=(...a)=>execFileSync("git",a,{cwd,encoding:"utf8",maxBuffer:1<<28});
let base=process.argv[2]||"origin/main";
try{base=git("merge-base",base,"HEAD").trim();}catch{console.error("실패: 비교할 커밋이 없습니다: "+base);process.exit(1);}
const versions=html=>new Map([...html.matchAll(/<script\b[^>]*\bsrc="([^"?:]+\.js)(\?[^"]*)?"/g)].map(m=>[m[1],m[2]||""]));
const now=versions(fs.readFileSync(path.join(cwd,"index.html"),"utf8")),old=versions(git("show",base+":index.html"));
const changed=git("diff","--name-only",base,"--","*.js").split("\n").filter(Boolean);
const bad=changed.filter(f=>now.has(f)&&old.has(f)&&now.get(f)===old.get(f));
if(bad.length){console.error("실패: index.html의 ?v= 버전을 올려 주세요\n"+bad.map(f=>" - "+f+now.get(f)).join("\n"));process.exit(1);}
console.log("PASS: 고친 스크립트 "+changed.filter(f=>now.has(f)).length+"개의 버전 확인");
