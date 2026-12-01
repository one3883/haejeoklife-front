/* Run: node tools/world-map-test.js */
require("../world-map.js");
const cases=globalThis.WorldMapModel.selfTest();
for(const name of cases) console.log("PASS",name);
console.log(cases.length+" world-map model tests passed");
