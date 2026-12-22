const fs=require('node:fs');
const path=require('node:path');

function runTests(html) {
  const take=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<0)throw Error("missing "+a);return html.slice(i,j);};
  const src=take("const places = [","const $ = (id)")+
    take("const MARIJOA = {","function makeSlave()")+
    take("function birthAllowed(x)",'$("sea").addEventListener("change", updatePlaceOptions);');
  const api=new Function(src+"\nconst rand=a=>a[Math.floor(Math.random()*a.length)];const $=id=>els[id];let els;return {places,MARIJOA,raceBirthAllowed,raceBirthPlaces,randomBirthRace,resolveBirthPlace,recordedRaceBirthPlace,fixedBirthSetup,updatePlaceOptions,setEls:v=>els=v};")();
  const {places,MARIJOA,raceBirthAllowed,raceBirthPlaces,randomBirthRace,resolveBirthPlace,recordedRaceBirthPlace,fixedBirthSetup}=api;
  const expect=(yes,msg)=>{if(!yes)throw Error(msg);};
  const homes={"거인족":["엘바프","엘바프 항구"],"소인족":["그린 비트"],"밍크족":["조우"],"어인":["어인섬"],"인어":["어인섬"],"스카이피안":["엔젤 아일랜드"],"버커니어족":["성지 마리조아"],"고대 거인족":["엘바프"],"루나리아족":["꽃의 도읍","에비스 마을","쿠리","엘바프","엘바프 항구","홀케이크 아일랜드","엔젤 아일랜드","조우","뉴하프만 왕국","바르티고","메르베유","쿠라이가나 섬"]};
  const seas=["random","이스트 블루","웨스트 블루","노스 블루","사우스 블루","그랜드 라인 전반부","신세계"];
  let checks=0;
  function check(yes,msg){expect(yes,msg);checks++;}
  const rand=Math.random;
  try{
    for(let i=0;i<140;i++){
      Math.random=()=> (i+.5)/140;
      for(const [race,names] of Object.entries(homes)){
        for(const sea of seas){
          const place=resolveBirthPlace(sea,"random",race);
          check(names.includes(place?.name),race+" random invalid "+place?.name);
          const near=names.map(n=>places.find(x=>x.name===n)).some(x=>x?.sea===sea);if(near)check(place.sea===sea,race+" left selected sea");
          const wrong=places.findIndex(x=>!names.includes(x.name)&&x.sea===sea);
          if(wrong>=0)check(names.includes(resolveBirthPlace(sea,String(wrong),race)?.name),race+" bypass");
        }
        check(names.includes(recordedRaceBirthPlace(places[0],race)?.name),race+" legacy");
      }
      for(const sea of seas){
        const race=randomBirthRace(sea,null),place=resolveBirthPlace(sea,"random",race);
        check(raceBirthAllowed(place,race), "unrestricted random mismatch");
        check(sea==="random"||place.sea===sea, "selected sea mismatch");
      }
      for(const place of places.filter(x=>raceBirthAllowed(x,"인간"))){
        const race=randomBirthRace(place.sea,place);
        check(raceBirthAllowed(place,race),"explicit place random race");
        check(resolveBirthPlace(place.sea,String(places.indexOf(place)),race)===place,"explicit place moved");
      }
    }
  }finally{Math.random=rand;}
  function select(value,values){
    const e={value,options:values.map(value=>({value,disabled:false})),disabled:false};
    Object.defineProperty(e,"innerHTML",{set(v){this.options=[...v.matchAll(/<option value="([^"]+)">/g)].map(m=>({value:m[1]}));this.value=this.options[0]?.value||"";}});
    return e;
  }
  const els={sea:select("이스트 블루",seas),race:select("거인족",[]),birthplace:select(String(places.indexOf(places[0])),[]),family:select("평범한 가정",[]),raceBirthHint:{}};
  api.setEls(els);api.updatePlaceOptions();
  check(els.sea.value==="신세계"&&els.sea.disabled,"giant sea locked");
  check(els.birthplace.options.slice(1).map(o=>places[+o.value].name).sort().join(",")===homes["거인족"].slice().sort().join(","),"giant UI locations");
  els.race.value="밍크족";api.updatePlaceOptions();check(els.birthplace.options.length===2&&places[+els.birthplace.options[1].value].name==="조우","mink UI locations");
  els.race.value="버커니어족";api.updatePlaceOptions();check(els.sea.disabled&&els.birthplace.disabled,"buccaneer fixed");
  els.race.value="random";els.family.value="천룡인 가문";api.updatePlaceOptions();check(els.sea.disabled&&els.birthplace.disabled,"noble fixed");
  els.race.value="소인족";api.updatePlaceOptions();check(els.family.value==="random"&&!els.birthplace.disabled&&els.birthplace.options.length===2,"incompatible family reset");
  els.race.value="인간";els.sea.value="이스트 블루";api.updatePlaceOptions();check(!els.sea.disabled&&els.birthplace.options.length>2,"human unlocked");
  check(fixedBirthSetup("버커니어족","평범한 가정")&&MARIJOA.name==="성지 마리조아","fixed exception");
  return checks;
}

console.log('PASS: '+runTests(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'))+' checks');
