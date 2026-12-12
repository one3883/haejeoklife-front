"use strict";
const assert=require("node:assert/strict"),F=require("../faction-enemies.js");
const cp={status:"사이퍼 폴",job:"사이퍼 폴"},pirate={status:"해적",job:"해적"};
for(const s of ["사이퍼 폴","해군","천룡인","신의 기사단","오로성"]){const p={status:s};assert.equal(F.enemyKind(p,"cp"),"pirate");assert.equal(F.enemyKind(p,"navy"),"pirate");assert(!F.normalEnemyAllowed(p,"CP0의 롭 루치"));assert(!F.normalEnemyAllowed(p,"해군 키자루"));assert(F.normalEnemyAllowed(p,"혁명군 비밀 공작조"));assert(F.normalEnemyAllowed(p,"사이퍼 폴 탈주 요원"));}
assert(F.servingCP(cp));assert(F.opposed("사이퍼 폴","혁명군"));assert(!F.opposed("사이퍼 폴","해군"));assert(F.normalEnemyAllowed(pirate,"CP0 카쿠"));assert.equal(F.interventionSide(cp,"CP9 블루노"),"government");assert.equal(F.interventionSide(cp,"해군 키자루"),"government");assert.equal(F.interventionSide(cp,"아론"),"neutral");
assert(F.routeConflict("고무고무 열매",0));assert(F.routeConflict("고무고무 열매",2));assert(!F.routeConflict("고무고무 열매",1));assert(F.routeConflict("얼음얼음 열매",2));assert(!F.routeConflict("얼음얼음 열매",0));
console.log("PASS: faction enemies and conflict rules");
