/* 키드 해적단 — 다른 누군가의 꿈 전용 프로필. 원작 이후의 전개는 IF로 구분한다. */
(function(root,factory){if(typeof module!=="undefined"&&module.exports)module.exports=factory(require("./companion-dream-core.js"));else root.CompanionDreamKid=factory(root.CompanionDreamCore);})(globalThis,function(Core){
"use strict";
return Core.define("kid",({state,news,clip})=>{
 const CREW="키드 해적단",SHIP="빅토리아 펑크호";
 const captainAlive=P=>!P.flags?.kidDead&&!(P.npcs||[]).some(n=>n.alive===false&&(n.canonId==="kid"||/^(?:유스타스 (?:캡틴 )?키드|키드)$/.test(n.name||"")));
 const magnet=P=>[P.fruit,...(P.extraFruits||[]),...(P.abilities||[])].some(f=>/^(?:자기자기|자력자력|자석자석) 열매/.test(String(f||"")));
 const livingIssues=P=>[...(!captainAlive(P)?["키드 생존 (사망했다면 진행 불가)"]:[]),...(magnet(P)?["자기자기 열매 능력 미보유"]:[])];
 const npc=(P,id,re)=>(P.npcs||[]).filter(n=>n.canonId===id||re.test(n.name||""));
 const SHANKS=/^(?:붉은 머리 |빨간 머리 )?샹크스$/,LAW=/^(?:트라팔가 (?:D\.? ?)?(?:워텔 )?로|로)$/;
 const shanksGone=P=>!!P.flags?.shanksDead||npc(P,"shanks",SHANKS).some(n=>n.alive===false);
 // 샹크스의 가족·연인은 그와 싸우지 않고 키드를 말리는 길만 열린다.
 const shanksKin=P=>!shanksGone(P)&&(P.flags?.canonLife?.id==="uta"||npc(P,"shanks",SHANKS).some(n=>/아버지|어머니|부모|배우자|연인|형제|아들|딸|친척|가족/.test(n.role||"")));
 const lawSelf=P=>P.flags?.canonLife?.id==="law";
 const lawGone=P=>!!P.flags?.lawDead||npc(P,"law",LAW).some(n=>n.alive===false);
 const charlotte=P=>P.family==="샬롯 패밀리"||["katakuri","pudding"].includes(P.flags?.canonLife?.id);
 const readyWorld=P=>news(P,"luffy_departure")&&(!news(P,"egghead")||!!state(P));
 const phase=P=>{
  if(news(P,"egghead")&&state(P)?.step>=7)return state(P).step===7?"zou":"final";
  if(news(P,"egghead")&&state(P)?.step>=6)return "elbaf";
  if(news(P,"wano"))return "wano";
  if(news(P,"totland")&&state(P)?.step>=5)return "captive";
  if(news(P,"return"))return "newworld";
  if(news(P,"sabaody"))return "sabaody";
  return "grandline";
 };
 const legs={grandline:["모크 타운","샤본디 제도"],sabaody:["샤본디 제도","어인섬"],newworld:["어인섬","프로덴스 왕국"],captive:["쿠리"],wano:["꽃의 도읍","쿠리"],elbaf:["엘바프 항구"],zou:["조우"],final:["프로덴스 왕국"]};
 const port=P=>legs[phase(P)][0];
 const crewDefs=[["kid","유스타스 키드","선장 · 자기 능력",23,96,null],["killer","킬러","전투원 · 쌍검",27,86,null],["heat","히트","전투원",null,57,null],["wire","와이어","전투원",null,55,null]];
 // Heat and Wire have no confirmed age in this profile. Use a gameplay adult age, not canon biography.
 crewDefs[2][3]=crewDefs[3][3]=24;
 const names=["키드 해적단 가입","빅토리아 펑크호의 역할","악명 높은 신예의 첫 임무","샤본디의 위기","빅맘의 로드 포네그리프","와노쿠니의 탁본","엘바프에서 살아남기 (IF)","조우의 단서 (IF)","마지막 로드 포네그리프 (IF)","키드를 해적왕으로 만들기 (IF)"];
 const gates={3:"sabaody",4:"return",6:"egghead",7:"egghead",8:"egghead",9:"egghead"};
 const newsNames={sabaody:"샤본디",return:"밀짚모자 해적단의 귀환",wano:"와노쿠니",egghead:"에그헤드"};
 const strength=P=>Math.max(P.combat||0,P.knowledge||0);
 const clues=s=>s.stones||[];
 const readyFinal=(P,s)=>strength(P)>=80&&s.trust>=75&&clues(s).length===4;
 function isCrewFoe(P,foe){
  const x=String(foe||"").trim().replace(/^키드 해적단의 /,"").replace(/^['‘]캡틴['’]\s*|^캡틴\s+|^['‘]살육무인['’]\s*|^살육 무인\s+/,"");
  return /^(?:키드|유스타스 (?:캡틴 )?키드|유스타스 키드와 키드 해적단|키드 해적단|킬러|히트|와이어)$/.test(x);
 }
 function stepMissing(P,s,step){
  const missing=[];
  // 5단계는 토트랜드 소식 뒤 키드 구출, 와노쿠니 소식 뒤 빅맘 결전과 탁본으로 나뉜다.
  if(step===5&&!news(P,"wano")&&(s.rescue||!news(P,"totland")))missing.push((news(P,"totland")?"와노쿠니":"토트랜드")+" 세계의 소식");
  if(step===6&&shanksKin(P)){if(s.trust<45)missing.push("키드를 말릴 신뢰 45 이상");}
  else if(step===6&&!(P.combat>=70&&s.trust>=50)&&!(P.knowledge>=55&&s.trust>=45))missing.push("샹크스전 준비: 전투력 70·신뢰 50 또는 지식 55·신뢰 45");
  if(step===8&&strength(P)<65)missing.push("전투력 또는 지식 65 이상");
  if(step===9){if(strength(P)<80)missing.push("전투력 또는 지식 80 이상");if(s.trust<75)missing.push("선장의 신뢰 "+s.trust+"/75");if(clues(s).length!==4)missing.push("로드 포네그리프 "+clues(s).length+"/4");}
  return missing;
 }
 return {
  crew:CREW,ending:"해적왕 키드의 동료",totalSteps:names.length,initialTrust:20,officerTrust:65,
  eligible:P=>captainAlive(P)&&!magnet(P)&&(!news(P,"egghead")||!!state(P)),
  living:P=>livingIssues(P).length===0,livingIssues,readyWorld,port,ship:()=>SHIP,phase,legs,crewDefs,
  ageOffset:P=>news(P,"return")?0:2, names,gates,newsNames,stepMissing,isCrewFoe,
  blockedScenes:/^(?:childhood_luffy_reunion$|fan_letter(?:_|$)|intervention_|sanji_meet$)/,
  warnings:["키드 생존 · 자기자기 열매 금지.","루피 출항 이후, 에그헤드 소식 전 선택."],
  requirements:["엘바프: 전투력 70·신뢰 50 또는 지식 55·신뢰 45 이상. 마지막 단서: 전투력 또는 지식 65 이상.","최종: 전투력 또는 지식 80 이상 · 신뢰 75 이상 · 탁본 4개 · 최종전 승리."],
  selectionHint:"키드 생존 · 자기자기 열매 금지 · 에그헤드 소식 전 선택",
  livingHint:"자유로운 신분·생존한 키드·원래 시대·키드의 능력과 중복되지 않음",
  worldHint:P=>news(P,"egghead")&&!state(P)?"에그헤드 소식 이후 신규 선택 불가":"밀짚모자 루피의 출항 소식",
  joinHint:P=>"전용 합류 사건에서 "+Core.ro(port(P))+" 가세요.",
  statusText:s=>"선장의 신뢰 "+s.trust+"/100 · 로드 포네그리프 "+clues(s).length+"/4",
  guidanceStatus:s=>"선장의 신뢰 "+s.trust+"/100 · 항로 단서 "+clues(s).length+"/4",
  onJoin:q=>{state(q).late=news(q,"wano");},
  joinScene:(p,dest,at)=>({tags:["Kid","Eustass Kid"],sdId:"kid",title:"다른 누군가의 꿈 — 캡틴 키드",
   body:(at?"붉은 머리의 청년이 쇳조각을 끌어당기며 당신을 바라봅니다. ":dest+"에 유스타스 키드의 배가 닿았다는 소식을 들었습니다. ")
    +(news(p,"wano")?"키드는 와노쿠니에서 사황 빅맘을 쓰러뜨린 해적으로 이름을 떨치고 있습니다. ":news(p,"newera")?"키드는 최악의 세대로 불리며 신세계의 강자들과 부딪치고 있습니다. ":"키드는 거친 싸움으로 악명을 쌓은 신예 해적입니다. ")
    +"그는 해적왕이 될 사람은 자신이며, 그 꿈을 비웃지 않는다면 태워 주겠다고 합니다.",
   accept:at?"키드의 동료가 된다":Core.ro(dest)+" 가서 키드의 동료가 된다",desc:"키드와 항해하고 지금 소속을 떠난다",decline:"이번에는 돌아선다",log:"유스타스 키드의 동료가 됨 — 키드 해적단"}),
  stepScene({p,s,step,make,later,task,reward,advance,delay,complete,A}){
   // 지거나 물러난 사건은 again에 적어 두고, 다음에는 달라진 말을 앞에 붙인다.
   const hold=(q,key=step)=>{state(q).again=key;delay(q);};
   const told=(key,text,body)=>(s.again===key?text+" ":"")+body;
   const hurt=(q,n)=>{q.health=Math.max(1,(q.health||0)-n);},sad=(q,n)=>{q.happiness=clip((q.happiness||0)-n);};
   const practice=task("킬러와 전력을 다져 둔다","힘은 붙지만 한 해가 늦어진다",q=>{reward(q,4,4,3);hold(q);});
   const retreat=(title,key=step)=>task(title,"몸은 지키지만 신뢰를 잃는다",q=>{reward(q,-2,2,2);A.log("맞서지 않고 물러나 다음 기회를 기다림");hold(q,key);});
   const wise=(title,desc,k,fn)=>({...task(title,desc,q=>{if((q.knowledge||0)<k){A.log("준비가 모자라 다음 기회로 미룸");hold(q);return;}fn(q);}),req:{knowledge:k}});
   const win=(q,foe,base,trust,token)=>{if(!A.battle(foe,base)){hold(q);return false;}if(!advance(q,step,trust,token))return false;A.standing(4);return true;};
   if(step===1)return make("빅토리아 펑크호의 새 얼굴","킬러가 신입 선원인 당신에게 배에서 맡을 일을 묻습니다. 키드는 갑판에 걸터앉아 쓸모없는 녀석은 필요 없다고 잘라 말합니다. 히트와 와이어도 일손을 멈추고 당신을 바라봅니다. 첫 대답이 이 배에서의 자리를 정할 것입니다.","killer",[
    task("킬러와 대련한다","전투를 맡지만 멍이 가시지 않는다",q=>{state(q).role="전투원";reward(q,0,5,0);advance(q,step,10);hurt(q,4);}),
    task("키드와 철제 장비를 고친다","정비를 맡지만 손을 데기 쉽다",q=>{state(q).role="정비 담당";reward(q,0,1,5);advance(q,step,10);hurt(q,3);}),
    task("와이어와 항로를 조사한다","항해를 맡지만 밤잠을 줄인다",q=>{state(q).role="항해 보조";reward(q,0,0,5);advance(q,step,10);sad(q,2);}),later]);
   if(step===2){
    const famed=news(p,"wano"),foe=famed?"키드의 이름을 노리는 해적":"보급선을 노리는 해적";
    return make(famed?"이름을 노리는 해적들":"빼앗길 뻔한 보급선",told(2,"지난번에 놓친 해적들이 다시 나타났습니다.",
     famed?"빅맘을 쓰러뜨린 키드의 목을 얻어 이름을 날리려는 해적단이 뱃길을 막습니다. 그들은 먼저 보급선부터 빼앗으려 합니다. 키드가 정면으로 맞서자 킬러도 무기를 꺼냅니다. 당신이 처음으로 맡은 싸움입니다."
     :"낯선 해적단이 빅토리아 펑크호를 뒤따르던 보급선을 빼앗으려 합니다. 키드가 정면으로 맞서자 킬러도 무기를 꺼냅니다. 보급선에는 겨울을 날 식량과 쇳덩이가 실려 있습니다. 당신이 처음으로 맡은 싸움입니다."),"kid",[
     task("키드와 함께 적을 물리친다","신뢰를 얻지만 다칠 수 있다",q=>win(q,foe,.12,12)),
     wise("보급선을 안전한 곳으로 돌린다","짐은 지키지만 공은 작다",40,q=>{if(advance(q,step,9))reward(q,0,0,2);}),retreat("짐을 버리고 물러난다")]);
   }
   if(step===3){
    const now=p.place?.name==="샤본디 제도"&&!news(p,"marineford");
    return make(now?"샤본디에 닥친 대장":"샤본디에서 얻은 교훈",told(3,"뒤쫓던 해군이 다시 거리를 좁혀 옵니다.",now
     ?"천룡인이 얻어맞은 사건으로 샤본디에 해군 대장이 상륙했습니다. 무법 지대에 병사들이 깔리고 해적들의 배가 하나씩 붙잡힙니다. 키드는 일당이 모두 살아서 섬을 빠져나갈 길을 찾으라고 합니다."
     :"킬러가 샤본디에서 해군 대장을 피해 달아났던 일을 들려줍니다. 그때 놓친 키드를 잡으려고 해군의 배가 아직도 뒤를 쫓습니다. 키드는 같은 꼴을 다시 당하지 않도록 빠져나갈 방법을 찾으라고 합니다."),"killer",[
     wise("동료를 모아 빠져나갈 길을 짠다","모두 무사하지만 밤을 새운다",40,q=>{if(advance(q,step,8)){reward(q,0,1,3);hurt(q,4);}}),
     task("킬러와 함께 추격대를 막는다","길은 열리지만 크게 다칠 수 있다",q=>win(q,"뒤쫓는 해군 추격대",.08,10)),retreat("흩어져 숨어 지낸다")]);
   }
   if(step===4){
    if(news(p,"wano"))return make("빅맘에게서 빼앗은 탁본",told(4,"지난번에 놓친 자들이 다시 돌아왔습니다.","키드가 예전에 빅맘의 배를 가라앉히고 빼앗은 붉은 돌의 탁본을 꺼냅니다. 빅맘이 쓰러진 뒤 갈 곳을 잃은 선원들이 이것을 되찾으려 배 둘레를 맴돕니다. 종이는 바닷바람에 삭아 글자가 흐려지고 있습니다."),"kid",[
     task("맴도는 선원들을 쫓아낸다","탁본은 지키지만 다칠 수 있다",q=>win(q,"탁본을 되찾으려는 빅맘 해적단",.02,11,"totland")),
     wise("흐려진 글자를 옮겨 적는다","단서는 남지만 눈이 상한다",45,q=>{if(advance(q,step,9,"totland")){reward(q,0,0,4);hurt(q,4);}}),practice]);
    return make("빅맘의 배에 실린 탁본",told(4,"지난번에 놓친 배를 다시 찾아냈습니다.","사황 빅맘의 배가 붉은 돌의 탁본을 싣고 지나간다는 소식이 들어옵니다. 라프텔로 가는 길을 가리키는 네 개의 단서 가운데 하나입니다. 키드는 사황이든 누구든 상관없다며 뱃머리를 돌립니다."+(charlotte(p)?" 그 배에는 당신의 형제들이 타고 있습니다.":"")),"kid",[
     task("키드와 빅맘의 배를 덮친다","탁본은 얻지만 사황의 원한을 산다",q=>win(q,"빅맘 해적단의 함대",-.02,12,"totland")),
     wise("짐꾼으로 숨어들어 베껴 온다","싸움은 피하지만 간이 졸아든다",50,q=>{if(advance(q,step,8,"totland")){reward(q,0,0,4);sad(q,5);}}),practice]);
   }
   if(step===5){
    if(!news(p,"wano")){
     if(!news(p,"totland")||s.rescue)return null;
     return make("채석장에 갇힌 선장",told("rescue","한 번 실패한 뒤로 감시가 더 삼엄해졌습니다.","사황 카이도에게 도전한 키드가 패해 와노쿠니 우동의 채석장에 갇힙니다. 해루석 수갑을 찬 그는 돌을 나르면서도 고개를 숙이지 않습니다. 당신은 쿠리에 몸을 숨기고 선장을 빼낼 방법을 찾습니다."),"kid",[
      task("간수들을 치고 키드를 빼낸다","선장은 구하지만 다칠 수 있다",q=>{if(!A.battle("우동의 간수들",.02)){hold(q,"rescue");return;}state(q).rescue="fight";reward(q,8,2,0);A.log("우동의 채석장에서 키드를 구해 냄");delay(q);}),
      {...task("식량 수레에 열쇠를 숨겨 보낸다","들키지 않지만 여러 밤을 새운다",q=>{if((q.knowledge||0)<55){hold(q,"rescue");return;}state(q).rescue="key";reward(q,6,0,3);hurt(q,6);A.log("몰래 열쇠를 건네 키드를 풀어 줌");delay(q);}),req:{knowledge:55}},
      retreat("때를 기다리며 숨어 지낸다","rescue")]);
    }
    // 와노쿠니 전쟁 때 이미 배에 있던 선원만 결전을 함께 치른다(late: 전쟁 뒤에 합류).
    if(!s.late&&!s.bigmom){
     const ally=lawSelf(p)?"키드와 당신이 사황 빅맘에게":lawGone(p)?"키드가 사황 빅맘에게":"키드와 로가 사황 빅맘에게";
     const end=(q,how,text)=>{state(q).bigmom=how;A.log(text);delay(q);};
     return make("빅맘과 맞붙은 밤","와노쿠니의 전쟁이 불타는 오니가시마로 번집니다. "+ally+" 맞서며 가진 힘을 모두 쏟아붓습니다. 무너지는 바닥 아래에는 다친 사무라이들이 갇혀 있습니다. "+(charlotte(p)?"당신은 어머니와 선장 사이에서 할 일을 골라야 합니다.":"당신은 이 싸움에서 할 일을 골라야 합니다."),"kid",[
      task("키드 곁에서 빅맘에게 맞선다","이름을 떨치지만 크게 다친다",q=>{const ok=A.battle("사황 빅맘",-.12);reward(q,ok?10:5,ok?4:2,0);hurt(q,8);if(ok)A.standing(5);end(q,ok?"won":"hurt",ok?"키드와 함께 사황 빅맘을 쓰러뜨림":"빅맘에게 밀려났지만 키드가 끝내 이김");}),
      task("다친 사무라이들을 옮긴다","목숨을 살리고 공은 놓친다",q=>{reward(q,4,0,2);q.relationship=clip((q.relationship||0)+5);end(q,"saved","오니가시마에서 다친 사무라이들을 살려 냄");})]);
    }
    const from=lawSelf(p)?"당신이 챙겨 둔 하트 해적단의 탁본을":lawGone(p)?"로가 남긴 하트 해적단의 탁본을":"로가 나눠 준 붉은 돌의 탁본을";
    return make("와노쿠니에서 이어지는 꿈","전쟁이 끝난 와노쿠니에 축제의 불빛이 오릅니다. 빅맘을 쓰러뜨린 키드는 "+from+" 펼쳐 놓고 다음 항로를 짚습니다. 배는 부서졌고 동료들의 상처도 깊습니다. 떠나기 전에 무엇부터 챙길지 정해야 합니다.","kid",[
     task("탁본부터 정리하고 배를 고친다","항로는 밝아지지만 몸이 고되다",q=>{if(advance(q,step,10,"wano")){reward(q,0,2,4);hurt(q,5);}}),
     task("동료들의 상처부터 돌본다","모두 회복하지만 배울 틈이 없다",q=>{if(advance(q,step,8,"wano")){q.health=clip((q.health||0)+8);sad(q,-3);}})]);
   }
   if(step===6){
    const gone=shanksGone(p),kin=shanksKin(p),fight=!kin&&p.combat>=70&&s.trust>=50,talk=kin?s.trust>=45:p.knowledge>=55&&s.trust>=45;
    const foe=gone?"빨간 머리 해적단":"샹크스와 빨간 머리 해적단";
    return make(gone?"IF — 엘바프, 남은 붉은 깃발":"IF — 엘바프, 붉은 머리와의 결전",told(6,"지난 도전에서 물러난 키드가 망가진 무기를 고쳐 다시 바다로 나섭니다.",
     (gone?"엘바프 앞바다에 선장을 잃은 빨간 머리 해적단이 여전히 버티고 있습니다. 키드는 그들이 지닌 탁본을 빼앗겠다며 무기를 끌어모읍니다.":"엘바프 앞바다에서 키드가 사황 샹크스의 선단을 겨누고 거대한 포를 만듭니다. 킬러는 이번 상대가 지금까지와는 다르다고 말합니다.")
     +(kin?" 샹크스는 당신에게 남이 아니기에 칼을 겨눌 수 없습니다.":"")
     +(fight||talk?" 한 번의 선택에 배와 동료들의 목숨이 걸려 있습니다.":" 하지만 당신은 아직 맞설 힘도, 키드를 말릴 만한 믿음도 모자랍니다.")),"kid",[
     ...(fight?[task(gone?"키드와 함께 선단에 맞선다":"키드와 함께 샹크스에게 맞선다","이기면 이름을 떨치나 지면 다친다",q=>{if(win(q,foe,gone?-.15:-.27,15)){state(q).elbafOutcome="victory";A.news(gone?"IF — 유스타스 키드가 엘바프 앞바다에서 선장 없는 빨간 머리 해적단을 무너뜨렸다.":"IF — 유스타스 키드가 엘바프 앞바다에서 사황 샹크스를 꺾었다. 바다의 세력이 흔들리기 시작했다.");}else reward(q,-5,2,0);})]:[]),
     ...(talk?[task("키드를 설득해 철수한다","모두 무사하지만 이름은 못 얻는다",q=>{if(advance(q,step,8)){state(q).elbafOutcome="retreat";A.log("키드를 말려 엘바프에서 싸우지 않고 물러남");}})]:[]),
     practice],["Kid vs Shanks","kid"]);
   }
   if(step===7){
    const beat=s.elbafOutcome==="victory";
    return make("IF — 조우로 향하는 새 길",told(7,"조우를 덮쳤던 해적들이 다시 몰려옵니다.",(beat?"엘바프에서 이긴 소문이 퍼지자 키드의 뒤를 쫓는 해적이 부쩍 늘었습니다.":"엘바프에서 싸움을 피한 덕에 배도 동료도 멀쩡하지만 키드는 며칠째 말이 없습니다.")
     +" 일당은 세 번째 탁본을 찾아 걸어 다니는 코끼리 섬 조우에 오릅니다. 마침 해적들이 밍크족의 마을을 덮치고, 킬러는 도와서 믿음을 얻자고 합니다."),"killer",[
     task("밍크족의 마을을 지킨다","믿음을 얻지만 다칠 수 있다",q=>win(q,"조우를 습격한 해적 연합",beat?-.12:-.07,10,"zou")),
     wise("다친 밍크족을 치료한다","기록을 얻지만 잠을 못 잔다",65,q=>{if(advance(q,step,9,"zou")){reward(q,0,0,3);hurt(q,5);}}),retreat("숲에 숨어 기회를 본다")]);
   }
   if(step===8){
    if(strength(p)<65)return make("IF — 화상 입은 남자를 찾아서","네 번째 붉은 돌은 몸에 화상을 입은 남자가 지킨다고 합니다. 그의 배에 다가간 자는 모두 소용돌이에 삼켜졌습니다. 킬러는 지금의 당신으로는 위험하다며 말립니다. 전투력이나 지식을 더 길러야 합니다.","killer",[practice,later]);
    return make("IF — 마지막 붉은 돌",told(8,"지난번에 밀려난 바다로 다시 나왔습니다.","프로덴스 왕국의 뱃사람들이 화상 입은 남자의 검은 배를 보았다고 말합니다. 소문을 따라간 바다에는 같은 탁본을 노리는 해적들이 먼저 와 있습니다. 소용돌이가 배들을 하나씩 끌어당기기 시작합니다."),"kid",[
     task("키드와 경쟁 선단을 돌파한다","탁본은 얻지만 다칠 수 있다",q=>win(q,"마지막 로드 포네그리프를 노리는 해적 연합",-.19,12,"last")),
     wise("소용돌이를 타고 앞질러 간다","싸움은 피하나 배가 크게 상한다",80,q=>{if(advance(q,step,8,"last"))hurt(q,10);}),retreat("소용돌이 밖으로 물러난다")]);
   }
   if(step===9){
    if(!readyFinal(p,s))return make("IF — 해적왕을 향한 마지막 준비","네 개의 탁본을 겹치자 마지막 섬의 자리가 드러납니다. 하지만 그 바다에는 가장 강한 해적들만 모여듭니다. 키드는 더는 동료를 잃지 않겠다며 당신이 힘을 기르고 일당의 믿음을 얻을 때까지 기다립니다.","kid",[practice,later]);
    return make("IF — 캡틴 키드, 해적왕이 되다",told(9,"지난번에 막혔던 뱃길로 다시 나섭니다.","네 개의 단서로 마지막 항로를 알아냈습니다. 키드와 킬러가 당신에게 함께 라프텔로 가자고 말합니다. 히트와 와이어도 돛줄을 잡고 당신의 대답을 기다립니다. "+(s.elbafOutcome==="victory"?"사황을 꺾은 소문에 겁먹은 배들이 길을 비키지만, 남은 해적 연합이 앞을 막아섭니다.":"원피스를 노리는 해적 연합이 앞을 막아섭니다.")),"kid",[
     task("키드와 최후의 항로를 돌파한다","꿈을 이루지만 목숨을 걸어야 한다",q=>{if(!A.battle("라프텔을 노리는 해적 연합",state(q).elbafOutcome==="victory"?-.28:-.32)){hold(q);return;}if(!A.arrive("라프텔")){hold(q);return;}if(advance(q,step,15)&&complete(q))A.news("IF — 유스타스 키드가 해적왕이 되었다. "+Core.eun(q.name)+" 그의 동료로 라프텔에 도달했다.");}),retreat("뱃머리를 돌려 물러난다")],["Pirate King Kid","kid"]);
   }
   return null;
  },
  dailyScene:p=>({title:SHIP+"에서 보내는 하루",body:state(p)?.completed?"해적왕의 배가 된 빅토리아 펑크호에 도전장이 끊이지 않습니다. 키드는 그것들을 쇳조각과 함께 구겨 던지고, 킬러와 동료들은 웃으며 돛을 손봅니다. 꿈을 이룬 뒤에도 갑판의 하루는 여전히 시끄럽습니다.":"갑판에는 쇳조각과 무기가 가득합니다. 키드가 엔진을 정비하는 동안 킬러와 동료들은 다음 항해를 준비합니다. 잠시 싸움이 없는 날이라 배 위에는 망치 소리와 웃음소리만 들립니다. 당신은 누구를 도울지 고릅니다.",tags:["Kid","Eustass Kid"],sdId:"kid"}),
  duties:({p,finish,choice,guarded,valid})=>{const cost=(q,k,n)=>{q[k]=k==="health"?Math.max(1,(q[k]||0)-n):clip((q[k]||0)-n);};return [
   choice("킬러와 쌍검 대련을 한다","강해지지만 멍이 든다",guarded(valid,q=>{finish(q,2,3,0);cost(q,"health",3);})),
   choice("키드와 기계 장비를 정비한다","배움이 크지만 손을 덴다",guarded(valid,q=>{finish(q,3,0,3);cost(q,"health",3);})),
   choice("히트와 보급품을 점검한다","몸은 쉬지만 배우는 것은 없다",guarded(valid,q=>{q.health=clip(q.health+6);finish(q,2,0,0);})),
   choice("와이어와 항해를 준비한다","고루 늘지만 쉴 틈이 없다",guarded(valid,q=>{finish(q,2,1,2);cost(q,"happiness",4);})),
   choice(state(p)?.completed?"키드와 지난 항해를 이야기한다":"키드와 해적왕의 꿈을 이야기한다","마음은 통하지만 수련을 거른다",guarded(valid,q=>finish(q,3,0,0)))
  ];}
 };
});
});
