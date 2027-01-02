/* 게임 안 확인창과 알림창.
   브라우저 기본 확인창(confirm·alert)은 앱 속 브라우저나 "추가 대화상자 차단"에서 뜨지 않고 곧바로 "취소"가 되어,
   단추를 눌러도 아무 일도 일어나지 않는다. 되묻는 자리는 모두 이 창을 쓴다. */
(function(root){
"use strict";
const doc=root.document,ID="gameDialogOverlay";let now=null;
const isOpen=()=>!!now;
function close(fn){
 const d=now;if(!d)return;now=null;d.ov.remove();
 try{if(d.back?.isConnected)d.back.focus({preventScroll:true});}catch{}
 if(fn)fn();
}
function show(text,buttons){
 close();
 const ov=doc.createElement("div"),box=doc.createElement("div"),msg=doc.createElement("p"),row=doc.createElement("div");
 ov.id=ID;ov.style.cssText="position:fixed;inset:0;z-index:100010;background:#000a;display:flex;align-items:center;justify-content:center;padding:16px";
 box.setAttribute("role","alertdialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-describedby","gameDialogText");
 box.style.cssText="width:min(400px,100%);max-height:86vh;overflow:auto;padding:18px;border:1px solid var(--line,#8886);border-radius:14px;background:var(--panel,#252936);color:var(--ink,#eee);box-shadow:0 12px 40px #0008";
 msg.id="gameDialogText";msg.textContent=text;msg.style.cssText="margin:0 0 16px;font-size:15px;line-height:1.6;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere";
 row.style.cssText="display:flex;gap:8px";
 const made=buttons.map(([label,fn,main])=>{
  const b=doc.createElement("button");b.type="button";b.className=main?"btn":"btn secondary";b.textContent=label;
  b.style.cssText="flex:1;min-height:46px;margin:0";b.onclick=()=>close(fn);row.append(b);return b;
 });
 box.append(msg,row);ov.append(box);
 now={ov,back:doc.activeElement,made};
 doc.body.append(ov);made[made.length-1].focus({preventScroll:true});
}
// 예를 누르면 yes를 부른다. 취소하거나 Esc를 누르면 아무 일도 하지 않는다.
function ask(text,yes,label="확인"){show(text,[["취소",null,false],[label,yes,true]]);}
function tell(text){show(text,[["확인",null,true]]);}
// 창이 떠 있는 동안 자판이 뒤의 화면(미니게임·다른 창)으로 새지 않게 한다.
root.addEventListener("keydown",e=>{
 if(!now)return;e.stopImmediatePropagation();
 if(e.key==="Escape"){e.preventDefault();close();}
 else if(e.key==="Tab"){e.preventDefault();const m=now.made,i=m.indexOf(doc.activeElement);m[(i+(e.shiftKey?-1:1)+m.length)%m.length].focus();}
 else if(!now.made.includes(doc.activeElement))e.preventDefault();
},true);
root.GameDialog={ask,tell,isOpen};
})(window);
