/* node tools/test-retirement-finances.cjs */
"use strict";
const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const src=html.slice(html.indexOf("      const RETIREMENT_INVESTMENTS ="),html.indexOf("      function annualDrift()"));
const p={age:65,job:"은퇴자",flags:{},health:80,happiness:50,relationship:50,combat:75,knowledge:50,money:0,kid:{skills:{검술:50}},assets:{},seenScenes:{},npcs:[]};
const t=new Function("p","money","ri","clamp","npcsBy","log",src+";return {retirementActive,retirementPension,investmentEligible,investmentIncome,investmentShopItems,retirementFocusOptions,retirementFocusEstimate,retirementIncomeScene};")(p,String,(a,b)=>a,v=>Math.max(0,Math.min(100,v)),f=>p.npcs.filter(n=>n.alive&&f(n)),()=>{});
const eq=assert.equal;
for(const [salary,want] of [[0,150000],[500000,150000],[1000000,300000],[3000000,900000],[5000000,1500000],[10000000,3000000],[20000000,3000000]]){p.lastAnnualSalary=salary;eq(t.retirementPension(),want);}
p.job="어부";eq(t.retirementPension(),0);eq(t.retirementIncomeScene(),null);p.job="은퇴자";
for(const item of t.investmentShopItems()){assert.ok(item.valid());item.buy();eq(item.valid(),false);}
eq(t.investmentIncome(),0);eq(t.investmentIncome(p,true),4950000);p.age++;eq(t.investmentIncome(),4950000);assert.ok(t.investmentShopItems().every(i=>i.owned));
p.flags.impelDown=true;eq(t.investmentIncome(),0);eq(t.retirementPension(),0);eq(t.investmentShopItems().length,0);eq(t.retirementIncomeScene(),null);delete p.flags.impelDown;
p.story=true;eq(t.investmentIncome(),0);eq(t.retirementPension(),0);delete p.story;
p.focus="소소한 돈벌이";eq(t.retirementFocusEstimate(),275000);t.retirementFocusOptions()[p.focus].effect();eq(p.money,150000);
p.focus="후배 양성";eq(t.retirementFocusEstimate(),400000);t.retirementFocusOptions()[p.focus].effect();eq(p.money,550000);
const ev=t.retirementIncomeScene();assert.ok(ev);const before=p.money;ev.choices[0].run();assert.ok(p.money>before);eq(t.retirementIncomeScene(),null);const after=p.money;ev.choices[0].run();eq(p.money,after);p.age+=2;assert.ok(t.retirementIncomeScene());p.job="어부";eq(t.retirementIncomeScene(),null);
assert.ok(html.includes("investment:investedIncome, retirementFocus:retirementFocusIncome"));
assert.ok(html.includes('row("투자 순수입"'));
assert.ok(html.includes("...investmentShopItems()"));
console.log("PASS retirement pension, investments, next-year payout, focus income, event cooldown and restrictions");
