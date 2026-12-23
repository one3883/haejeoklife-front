/* 다른 누군가의 꿈 — 프로필 등록 및 호환 진입점. */
(function(root){
"use strict";
if(typeof module!=="undefined"&&module.exports)module.exports=require("./companion-dream-core.js").createRegistry([require("./companion-dream-strawhat.js"),require("./companion-dream-kid.js"),require("./companion-dream-blackbeard.js")]);
else root.CompanionDream=root.CompanionDreamCore.createRegistry([root.CompanionDreamStrawhat,root.CompanionDreamKid,root.CompanionDreamBlackbeard]);
})(globalThis);
