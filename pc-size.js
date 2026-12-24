/* 컴퓨터 화면 크기 단추(작게·보통·크게). 창 폭 1280px 이상에서만 보이고, 고른 크기는 기기에 기억한다(localStorage "haejeoklife_pcsize_v1").
 * 기본 배율 --pc-base는 index.html의 미디어 쿼리가 정하고, 여기서는 거기에 곱하는 --pc-size만 바꾼다. */
(()=>{
"use strict";
const KEY="haejeoklife_pcsize_v1",SIZES=[["small","작게",.9],["normal","보통",1],["large","크게",1.2]];
const buttons=new Map();
function read(){try{const v=localStorage.getItem(KEY);return SIZES.some(s=>s[0]===v)?v:"normal";}catch{return "normal";}}
function apply(id){
 const s=SIZES.find(x=>x[0]===id)||SIZES[1];
 document.documentElement.style.setProperty("--pc-size",s[2]);
 for(const [k,b] of buttons)b.setAttribute("aria-pressed",String(k===s[0]));
}
function pick(id){try{localStorage.setItem(KEY,id);}catch{}apply(id);}
const css=document.createElement("style");
css.textContent=`#pcSize{display:none}
@media (min-width:1280px){#pcSize{display:flex;justify-content:flex-end;align-items:center;gap:6px;margin:0 0 8px;font-size:13px;color:#0c2b45}
body.in-game #pcSize{margin-top:-6px;margin-bottom:-6px}
#pcSize button{font:inherit;line-height:1.3;padding:4px 12px;border-radius:999px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);cursor:pointer}
#pcSize button:hover{border-color:var(--sea)}
#pcSize button[aria-pressed=true]{background:var(--sea);border-color:var(--sea);color:#fff;font-weight:700}}`;
document.head.append(css);
const wrap=document.querySelector(".wrap");
if(wrap){
 const bar=document.createElement("div");bar.id="pcSize";bar.setAttribute("role","group");bar.setAttribute("aria-label","화면 크기");
 const t=document.createElement("span");t.textContent="화면 크기";bar.append(t);
 for(const [id,name] of SIZES){const b=document.createElement("button");b.type="button";b.textContent=name;b.addEventListener("click",()=>pick(id));buttons.set(id,b);bar.append(b);}
 wrap.prepend(bar);
}
apply(read());
})();
