const assert = require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const start=html.indexOf("      const SWORD_TRAINING = ["), end=html.indexOf("      function swordPathScene()",start);
assert.ok(start>=0 && end>start);
const model={age:15,dream:{id:"swordsman",status:"진행"},job:"어부",flags:{},health:80,happiness:50,combat:40,skill:0};
const logs=[];
const {swordTrainingScene}=Function("p","skv","sk","log",html.slice(start,end)+";return {swordTrainingScene};")(model,()=>model.skill,(_,n)=>model.skill=Math.min(100,model.skill+n),s=>logs.push(s));
const reset=(over={})=>Object.assign(model,{age:15,dream:{id:"swordsman",status:"진행"},job:"어부",story:null,flags:{},health:80,happiness:50,combat:40,skill:0},over);
const eq=assert.equal;
for(const over of [{age:14},{dream:{id:"doctor",status:"진행"}},{dream:{id:"swordsman",status:"달성"}},{job:"노예"},{flags:{impelDown:true}},{story:{}},{skill:100},{flags:{bestSword:true}}]){reset(over);eq(swordTrainingScene(),null);}
reset();let scene=swordTrainingScene();eq(scene.key,"dream_sword_training_stance");eq(model.flags.swordTrainingNext,undefined);scene.choices[0].run();eq(model.skill,5);eq(model.health,77);eq(model.combat,42);eq(model.flags.swordTrainingNext,17);eq(swordTrainingScene(),null);scene.choices[0].run();eq(model.skill,5);model.age=17;assert.ok(swordTrainingScene());
for(const [skill,id] of [[25,"steel"],[45,"waves"],[65,"duel"],[80,"master"]]){reset({skill});eq(swordTrainingScene().key,"dream_sword_training_"+id);}
reset({skill:97,combat:99});swordTrainingScene().choices[1].run();eq(model.skill,100);eq(model.combat,100);eq(model.health,71);
reset({skill:50,health:15});scene=swordTrainingScene();scene.choices[1].run();eq(model.skill,50);scene.choices[2].run();eq(model.health,19);eq(model.happiness,52);eq(model.skill,50);
reset({flags:{swordPathNext:30,swordDuelNext:35},age:28,skill:60});assert.ok(swordTrainingScene());
reset({age:20,skill:45});scene=swordTrainingScene();model.dream.id="doctor";eq(scene.callbackValid(),false);scene.choices[0].run();eq(model.skill,45);
assert.ok(html.includes('const training = swordTrainingScene();'));
console.log("Sword training regression checks passed");
