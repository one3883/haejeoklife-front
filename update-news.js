/* 어제의 업데이트: 전날(KST) 주요 업데이트만 새 인생 시작 화면에 표시한다. */
(function(root){
"use strict";
function yesterdayKst(now=Date.now()){
  return new Date(Number(now)+9*3600000-86400000).toISOString().slice(0,10);
}
function select(data,now=Date.now()){
  if(!data||data.date!==yesterdayKst(now)||!Array.isArray(data.items))return [];
  const names=new Set(),items=[];
  for(const item of data.items){
    if(!item||typeof item.title!=="string"||typeof item.summary!=="string")continue;
    const title=item.title.trim(),summary=item.summary.trim();
    if(!title||!summary||title.length>48||summary.length>100||names.has(title))continue;
    names.add(title);items.push({title,summary});
    if(items.length===3)break;
  }
  return items;
}
async function mount(doc,read,now=Date.now()){
  const setup=doc.getElementById("setup");
  if(!setup||doc.getElementById("yesterdayUpdates"))return false;
  let data,items;
  try{
    const res=await read("./update-news.json",{cache:"no-store",credentials:"same-origin"});
    if(!res.ok)return false;
    data=await res.json();items=select(data,now);
  }catch{return false;}
  if(!items.length||doc.getElementById("yesterdayUpdates"))return false;
  const box=doc.createElement("aside");box.id="yesterdayUpdates";
  box.setAttribute("aria-label","어제의 업데이트");
  box.style.cssText="box-sizing:border-box;margin:0 0 12px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:rgba(255,255,255,.035);font-size:13px;line-height:1.45;overflow-wrap:anywhere";
  const heading=doc.createElement("strong");
  heading.style.cssText="display:block;color:var(--gold);margin-bottom:4px";
  heading.textContent="📢 어제의 업데이트 · "+data.date.slice(5).replace("-",".");
  box.append(heading);
  const list=doc.createElement("ul");list.style.cssText="margin:0;padding-left:18px;display:grid;gap:3px";
  for(const item of items){
    const row=doc.createElement("li"),label=doc.createElement("b"),summary=doc.createElement("span");
    label.textContent=item.title;summary.textContent=" — "+item.summary;
    row.append(label,summary);list.append(row);
  }
  box.append(list);setup.insertBefore(box,setup.firstChild);
  return true;
}
const api={yesterdayKst,select,mount};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else if(root.document&&typeof root.fetch==="function")mount(root.document,root.fetch.bind(root)).catch(()=>{});
})(typeof globalThis!=="undefined"?globalThis:this);
