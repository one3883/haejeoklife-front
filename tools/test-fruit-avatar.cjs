/* node tools/test-fruit-avatar.cjs */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const A=require("../fruit-avatar.js");
const source=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const preview=fs.readFileSync(path.join(__dirname,"../fruit-preview.html"),"utf8");
const story=fs.readFileSync(path.join(__dirname,"../story-mode.js"),"utf8");
const match=source.match(/const FRUIT_GRADES = (\{[\s\S]*?\n\s*\});/);
assert(match,"game fruit catalog missing");
const grades=Object.fromEntries([...match[1].matchAll(/([SABC]):\s*\[([\s\S]*?)\]/g)].map(m=>[m[1],[...m[2].matchAll(/"([^"]+)"/g)].map(x=>x[1])]));
const names=Object.values(grades).flat();assert.equal(new Set(names).size,names.length);
const report=A.check(names);
for(const key of ["missing","extra","duplicates","duplicateSilhouettes","errors"])assert.deepEqual(report[key],[],key);
assert.equal(report.count,names.length+1);
assert.equal(A.width,32);assert.equal(A.height,44);
for(const [grade,fs] of Object.entries(grades))for(const f of fs)assert.equal(A.catalog().find(d=>d.name===f).grade,grade);
assert(A.has("스마일 (인조 열매)"));assert.equal(A.raster("unknown"),null);
let draws=0,copies=0;
const doc={createElement(tag){assert.equal(tag,"canvas");return {width:0,height:0,attrs:{},setAttribute(k,v){this.attrs[k]=v;},getContext(){const self=this;return {createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},putImageData(img){draws++;self.pixels=img.data.slice();},drawImage(src){copies++;self.pixels=src.pixels.slice();}};}};}};
for(const f of A.names){
 const first=A.render(f,doc),again=A.render(f,doc),copy=A.copy(f,doc);
 assert.equal(first,again,"cache "+f);assert(first!==copy);assert.deepEqual(copy.pixels,A.raster(f));assert.equal(copy.attrs["aria-label"],f);
 assert.equal(first.width,32);assert.equal(first.height,44);
}
assert.equal(draws,A.names.length);assert.equal(copies,A.names.length);
assert(source.includes('src="fruit-avatar.js?v=1"'));assert(source.includes('fruitAvatar:{name:fruit,label:'));assert(source.includes('fruitAvatar:name,'));
assert(source.includes('fruitAvatar:f,'));assert(source.includes('x.fruitAvatar||null'));assert(source.includes('ownedFruitPanel(52)'));
assert(source.includes('ownedFruitPanel(44)'));assert(source.includes('data-fruit-avatar='));assert(source.includes('획득 — '));
assert(story.includes('fruitAvatar:"고무고무 열매"'));assert(story.includes('fruitAvatar:"이글이글 열매"'));assert(story.includes('meta,x.fruitAvatar||null'));
assert(preview.includes('A.copy(d.name)'));assert(preview.includes('fetch("index.html"'));
console.log("PASS: "+names.length+" registered fruits + SMILE; unique RGBA and alpha silhouettes; transparency, cache and UI wiring checks");
