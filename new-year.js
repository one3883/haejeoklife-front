/* 2027 새해 한정 이벤트(일반 모드).
 * - 기간: 한국 시간 2026-12-31 00:00 ~ 2027-01-10 24:00. 한 해를 만들기 직전에 한 번 확인해 p.flags.newYear.open 에 나이를 적는다.
 *   사건은 시계가 아니라 이 표시만 보므로, 기간에 저장한 해를 기간 뒤에 불러와도 같은 사건이 복원된다.
 * - 해돋이 소원(nyr_sunrise)은 한 인생에 한 번. 6~10년 뒤 그때의 처지에 따라 이뤄지거나(good) 어긋난다(bad). 회수는 기간과 상관없다.
 * - 섬별 새해 잔치(nyr_feast_*)는 그 섬에 있을 때 섬마다 한 번.
 * - 새해 복장은 localStorage "haejeoklife_newyear_v1" = {costume} 에 따로 적는다. 출석 보상 기록(haejeoklife_daily_v1)은 읽지도 쓰지도 않는다.
 * 장면을 고를 때 난수를 쓰지 않는다. 상태: p.flags.newYear = {open, done:{사건:나이}, wish:{id,age,due}, back:{id,out,age}}. */
(function(root){
"use strict";
const START=Date.UTC(2026,11,30,15),END=Date.UTC(2027,0,10,15); // 한국 시간은 UTC+9
const KEY="haejeoklife_newyear_v1",COSTUME="newyear";
const inSeason=(t=Date.now())=>t>=START&&t<END;
const P=()=>typeof p!=="undefined"?p:null;
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const read=x=>x?.flags?.newYear||{};
const state=x=>{x.flags||={};const s=x.flags.newYear||={};s.done||={};return s;};
const seen=id=>{try{return !!seenCanon(id);}catch{return false;}};
const free=x=>!!x&&x.health>0&&!x.story&&!x.flags?.storyMode&&!x.flags?.storyFinale?.completed&&!x.flags?.impelDown&&!x.flags?.tokiFuture&&!x.flags?.pendingDeath&&
 !/노예|수감/.test(x.job||"")&&!/노예/.test(x.status||"");
function mark(x=P(),t=Date.now()){if(inSeason(t)&&free(x))state(x).open=x.age;}
const open=x=>read(x).open===x.age;

/* m: 연봉(어른) 또는 2천 베리(15세 이하)의 배수 */
const unit=x=>{if(x.age<16)return 2000;try{return Math.max(300000,Number(annualSalary())||0);}catch{return 600000;}};
const cost=(x,m)=>Math.round(unit(x)*m/100)*100;
function apply(e){
 const x=P();
 if(e.h)x.health+=e.h;if(e.hp)x.happiness+=e.hp;if(e.k)x.knowledge+=e.k;if(e.r)x.reputation+=e.r;if(e.rel)x.relationship+=e.rel;
 if(e.c)x.combat=clamp(x.combat+e.c);if(e.g)gainStanding(e.g);
 if(e.m)x.money=Math.max(0,x.money+cost(x,e.m));
 for(const [n,v] of Object.entries(e.s||{}))sk(n,v);
 if(e.f)x.flags[e.f]=true;
 if(e.mem)mem(e.mem);
 if(e.log)log(e.log);
}
/* 선택지: [제목, 설명, 효과, {chance, 효과}] — 효과의 t는 성향 */
// 게임은 run의 글자를 읽어 "결과가 갈림"을 표시하므로, 위험이 있는 선택지만 난수를 쓰는 함수로 만든다
const make=(list,ok,close)=>list.map(([title,desc,e,risk])=>{const go=()=>{const x=P();if(!ok(x))return false;close(x,e);apply(e);return true;};return {title,desc,_pe:{traits:e.t?[e.t]:null},
 ...(e.m<0?{_lock:()=>P().money<-cost(P(),e.m)?"돈이 모자랍니다.":""}:{}),
 run:risk?()=>{if(go()&&Math.random()<risk.chance)apply(risk.e);}:()=>{go();}};});
const wrap=(key,title,body,list,ok,close,more)=>({key,title,body,major:true,cooldown:99,minAge:13,callbackValid:()=>ok(P()),choices:make(list,ok,close),...more});

/* ── 1) 해돋이 소원 ── */
const SUNRISE={title:"새해 첫 해돋이",
 body:"새해 첫날 새벽, 아직 어두운 하늘 아래로 사람들이 하나둘 모여듭니다. 동쪽 끝이 붉게 물들자 모두 말을 멈추고 두 손을 모읍니다. 첫 빛이 닿는 동안 빈 소원은 언젠가 답을 듣는다고 합니다. 당신도 소원 하나를 고릅니다.",
 choices:[
  ["오래 건강하기를 빈다","찬물에 몸을 씻느라 춥다",{wish:"health",hp:4,h:-2,mem:"첫 빛에 빈 건강",log:"새해 첫 해돋이에 건강을 빎",t:"신중"}],
  ["큰돈을 벌기를 빈다","가진 동전을 내놓아야 한다",{wish:"money",m:-.03,hp:3,k:1,mem:"첫 빛에 던진 동전",log:"새해 첫 해돋이에 큰돈을 빎",t:"야심"}],
  ["좋은 동료를 빈다","속마음을 들켜 부끄럽다",{wish:"mates",rel:4,hp:-1,mem:"첫 빛 앞의 속마음",log:"새해 첫 해돋이에 좋은 동료를 빎",t:"선량"}],
  ["꿈을 이루기를 빈다","마음이 급해져 잠을 설친다",{wish:"dream",c:2,k:2,h:-3,mem:"첫 빛에 외친 꿈",log:"새해 첫 해돋이에 꿈을 빎",t:"용기"}]]};
const noSunrise=x=>/어인섬|라프텔|임펠다운/.test(x.place?.name||""); // 바다 밑이라 해가 뜨지 않거나, 함께 모일 사람이 없는 곳
const sunriseAge=x=>13+hash((x.name||"")+x.birthYear)%6;
const sunriseOk=x=>free(x)&&open(x)&&x.status!=="천룡인"&&!noSunrise(x)&&x.age>=sunriseAge(x)&&x.age<=65&&read(x).done?.sunrise===undefined;
const sunrise=()=>wrap("nyr_sunrise",SUNRISE.title,SUNRISE.body,SUNRISE.choices,sunriseOk,
 (x,e)=>{const s=state(x);s.done.sunrise=x.age;s.wish={id:e.wish,age:x.age,due:x.age+6+hash(e.wish+x.birthYear+x.age)%5};},{keep:true});

/* ── 2) 소원의 회수 ── */
const LEAD={해적:"해적 깃발 아래에서 또 한 번 새해를 맞습니다.",해군:"새해 첫 점호를 마치고 잠시 홀로 남았습니다.",혁명군:"은신처의 작은 창으로 새해 첫 빛이 듭니다."};
const lead=x=>LEAD[x.status]||"새해 첫 아침, 이웃들의 인사 소리에 잠을 깹니다.";
const friends=x=>(x.npcs||[]).filter(n=>n.alive!==false&&n.role==="동료"&&(n.rel||0)>=50).length;
const CAME={
 health:x=>x.health>=60,
 money:x=>x.money>=unit(x)*4,
 mates:x=>friends(x)>0||x.relationship>=85,
 dream:x=>x.dream?.status==="달성"||(x.completedDreams||[]).length>0||x.sideDream?.status==="달성"||(x.standing?.[x.status]||0)>=20,
};
const BACK={
 health_good:["약속을 지킨 몸","오래전 첫 해돋이에 건강을 빌던 새벽이 떠오릅니다. 그동안 여러 번 넘어졌지만 몸은 여전히 당신의 말을 잘 듣습니다. 숨을 크게 들이쉬자 하고 싶은 일부터 떠오릅니다.",[
  ["몸을 한계까지 단련한다","강해지지만 온몸이 쑤신다",{c:6,h:-6,log:"소원대로 건강한 몸을 한계까지 단련함",t:"용기"}],
  ["앓는 이웃을 돌보러 간다","고마움을 얻지만 고되다",{rel:6,s:{의술:3},h:-3,f:"f_nyr_health_shared",log:"소원대로 건강한 몸으로 앓는 이웃을 돌봄",t:"선량"}],
  ["하루를 통째로 쉰다","편안하지만 몸이 무뎌진다",{hp:7,h:4,c:-1,mem:"아무 일 없던 새해",log:"소원대로 건강한 새해를 느긋하게 보냄",t:"신중"}]]],
 health_bad:["어긋난 건강의 소원","오래전 첫 해돋이에 건강을 빌었지만 몸은 자주 앓고 낮은 언덕에서도 숨이 찹니다. 지나던 의사가 맥을 짚더니, 지금 고치지 않으면 더 나빠진다며 값비싼 약을 권합니다.",[
  ["값비싼 약을 산다","몸은 낫지만 주머니가 빈다",{m:-.2,h:14,log:"어긋난 소원 대신 약으로 몸을 고침",t:"신중"}],
  ["약초 다루는 법을 배운다","평생 쓰지만 당장은 아프다",{s:{의술:7},k:3,h:-4,f:"f_nyr_herb",log:"어긋난 소원을 계기로 약초를 배움",t:"용기"}],
  ["아픈 몸과 함께 웃는다","마음은 낫지만 몸은 그대로다",{hp:8,h:-2,mem:"숨차게 웃던 새해",log:"건강의 소원이 어긋났지만 웃어넘김",t:"선량"}]]],
 money_good:["동전이 돌아온 해","오래전 첫 해돋이에 내놓은 동전이 떠오릅니다. 그때와 달리 지금은 주머니가 두둑합니다. 소문을 들은 상인이 찾아와 큰 거래에 돈을 보태면 몇 배로 돌려주겠다고 합니다.",[
  ["큰 거래에 돈을 건다","크게 벌 수도 잃을 수도 있다",{m:.8,hp:-3,log:"소원대로 모은 돈을 큰 거래에 걸어 불림",t:"야심"},{chance:.4,e:{m:-1.3,log:"상인이 사라져 건 돈을 날림"}}],
  ["모은 돈으로 잔치를 연다","모두 기뻐하지만 돈이 든다",{m:-.25,rel:6,hp:4,mem:"온 동네가 먹은 새해",log:"소원대로 모은 돈으로 새해 잔치를 엶",t:"선량"}],
  ["돈의 쓰임을 공부한다","눈이 밝아지지만 머리가 아프다",{s:{장사:7},k:3,h:-2,log:"소원대로 모은 돈을 지키려고 장사를 배움",t:"신중"}]]],
 money_bad:["가벼운 주머니","오래전 첫 해돋이에 큰돈을 빌었지만 주머니는 그때보다 나을 것이 없습니다. 소원 따위는 없었다며 웃어넘기려는데, 이름을 밝히지 않은 사람이 위험한 심부름을 맡기겠다고 합니다.",[
  ["위험한 심부름을 맡는다","돈은 되지만 뒷말이 남는다",{m:.6,r:-4,hp:-2,log:"어긋난 소원 대신 위험한 심부름으로 돈을 벎",t:"야심"},{chance:.3,e:{h:-10,log:"심부름 길에 습격을 받아 다침"}}],
  ["땀 흘려 조금씩 번다","떳떳하지만 몸이 고되다",{m:.2,s:{제작:4},h:-4,f:"f_nyr_honest",log:"어긋난 소원 대신 땀으로 돈을 벎",t:"용기"}],
  ["빈 주머니를 털며 웃는다","마음은 가볍지만 형편은 같다",{hp:8,rel:2,m:-.02,mem:"빈 주머니의 새해",log:"큰돈의 소원이 어긋났지만 웃어넘김",t:"선량"}]]],
 mates_good:["곁에 남은 사람들","오래전 첫 해돋이에 좋은 동료를 빌던 새벽이 떠오릅니다. 지금 당신의 곁에는 이름을 부르면 돌아볼 사람이 있습니다. 누군가 그날 무엇을 빌었느냐고 묻자 모두의 눈이 당신에게 쏠립니다.",[
  ["그날의 소원을 털어놓는다","가까워지지만 놀림을 받는다",{rel:7,hp:4,r:-3,mem:"모두가 알게 된 소원",log:"이뤄진 소원을 곁의 사람들에게 털어놓음",t:"선량"}],
  ["모두의 짐을 대신 진다","믿음을 얻지만 몸이 고되다",{g:5,rel:3,h:-6,f:"f_nyr_mates_kept",log:"소원으로 얻은 사람들의 짐을 대신 짐",t:"용기"}],
  ["비밀이라며 웃고 넘긴다","재미있지만 조금 서운해한다",{hp:7,rel:-2,log:"이뤄진 소원을 비밀로 남겨 둠",t:"신중"}]]],
 mates_bad:["빈자리가 많은 아침","오래전 첫 해돋이에 좋은 동료를 빌었지만 새해 밥상에는 빈자리가 더 많습니다. 멀어진 얼굴이 하나씩 떠오릅니다. 창밖에서는 처음 보는 여행자가 혼자 언 손을 녹이고 있습니다.",[
  ["멀어진 이에게 편지를 쓴다","다시 이어지지만 마음이 아리다",{rel:7,hp:-4,mem:"새해에 부친 편지",log:"어긋난 소원 대신 멀어진 이에게 편지를 씀",t:"선량"}],
  ["여행자를 밥상에 부른다","말벗을 얻지만 믿을 수 없다",{rel:5,hp:4,m:-.02,f:"f_nyr_traveler",log:"빈자리에 낯선 여행자를 앉힘",t:"용기"},{chance:.25,e:{m:-.1,hp:-5,log:"여행자가 새벽에 돈을 챙겨 사라짐"}}],
  ["홀로 서는 법을 익힌다","단단해지지만 더 멀어진다",{c:5,k:3,rel:-5,log:"동료의 소원이 어긋나 홀로 서기로 함",t:"신중"}]]],
 dream_good:["소원이 닿은 자리","오래전 첫 해돋이에 꿈을 외치던 새벽이 떠오릅니다. 그때는 모두 웃었지만 이제 당신의 이름 앞에서 웃는 사람은 없습니다. 어린아이 하나가 다가와 꿈을 이루는 법을 묻습니다.",[
  ["더 큰 꿈을 말해 준다","이름은 퍼지지만 짐이 무겁다",{r:8,g:3,hp:-4,log:"꿈에 닿은 뒤 더 큰 꿈을 말함",t:"야심"}],
  ["넘어진 날들을 들려준다","아이는 배우지만 옛일이 아프다",{rel:6,k:4,hp:-3,f:"f_nyr_dream_told",log:"꿈을 묻는 아이에게 넘어진 날들을 들려줌",t:"선량"}],
  ["아이와 해돋이를 다시 본다","마음은 차지만 하루가 간다",{hp:8,c:-1,mem:"아이와 다시 본 첫 빛",log:"꿈을 묻는 아이와 해돋이를 다시 봄",t:"신중"}]]],
 dream_bad:["아직 먼 꿈","오래전 첫 해돋이에 꿈을 외쳤지만 꿈은 그때만큼이나 멀리 있습니다. 함께 해를 보던 사람들은 이제 그 이야기를 꺼내지 않습니다. 오늘도 해는 떠오르고, 당신은 다시 고릅니다.",[
  ["처음부터 다시 시작한다","실력은 늘지만 몸과 마음이 닳는다",{c:7,h:-5,hp:-3,f:"f_nyr_dream_again",log:"어긋난 소원 앞에서 처음부터 다시 시작함",t:"용기"}],
  ["꿈의 크기를 고쳐 본다","길은 보이지만 체면이 깎인다",{k:6,hp:4,r:-4,log:"어긋난 소원 앞에서 꿈을 고쳐 봄",t:"신중"}],
  ["다른 이의 꿈을 거든다","고마움을 얻지만 내 꿈은 멈춘다",{rel:7,hp:2,c:-2,mem:"남의 꿈을 민 새해",log:"제 꿈 대신 다른 이의 꿈을 거듦",t:"선량"}]]],
};
const backOk=id=>x=>free(x)&&x.age>=16&&read(x).wish?.id===id&&!read(x).back&&x.age>=read(x).wish.due;
function back(id,out){
 const d=BACK[id+"_"+out];if(!d)return null;
 return wrap("nyr_back_"+id+"_"+out,d[0],lead(P())+" "+d[1],d[2],backOk(id),x=>{state(x).back={id,out,age:x.age};},{essential:true});
}

/* ── 3) 섬별 새해 잔치 ── */
const sea=x=>["어인","인어"].includes(x.race);
const FEAST={
 wano:{at:x=>x.place?.country==="와노쿠니",pick:()=>seen("wano")?1:0,rows:[
  ["굶주린 골목의 새해","쇼군의 창고에는 쌀이 넘치지만 와노쿠니의 가난한 골목은 솥이 비어 있습니다. 그래도 사람들은 새해만은 함께 맞자며 묽은 죽을 나눕니다. 떡을 한 번도 못 먹어 본 아이가 떡은 어떤 맛이냐고 묻습니다.",[
   ["가진 돈으로 쌀을 산다","골목은 배부르지만 돈이 든다",{m:-.12,rel:6,r:3,mem:"골목에 돌린 첫 떡",log:"와노쿠니의 가난한 골목에 새해 쌀을 나눔",t:"선량"}],
   ["밤에 창고의 쌀을 꺼낸다","모두 먹이지만 들키면 다친다",{rel:4,c:4,f:"f_nyr_rice",log:"쇼군의 창고에서 새해 쌀을 꺼내 나눔",t:"용기"},{chance:.35,e:{h:-12,log:"창고를 지키던 무사에게 베임"}}],
   ["떡 맛을 이야기로 들려준다","아이는 웃지만 배는 고프다",{hp:5,k:2,rel:-1,mem:"말로 빚은 떡",log:"와노쿠니 아이에게 떡 맛을 이야기로 들려줌",t:"신중"}]]],
  ["떡메 소리 나는 새해","오랫동안 굶주렸던 와노쿠니의 골목마다 떡메 소리가 울립니다. 사람들은 되찾은 새해라며 지나가는 이도 붙잡아 앉힙니다. 마당 건너편에서는 무사들이 새해 첫 대련 상대를 찾고 있습니다.",[
   ["떡메를 잡고 거든다","솜씨를 배우지만 팔이 아프다",{rel:4,s:{요리:5},h:-4,mem:"골목에 울린 떡메",log:"와노쿠니의 새해 떡을 함께 침",t:"선량"}],
   ["무사와 첫 대련을 한다","검을 배우지만 다칠 수 있다",{c:5,r:2,f:"f_nyr_spar",log:"와노쿠니 무사와 새해 첫 대련을 함",t:"용기"},{chance:.3,e:{h:-10,log:"새해 첫 대련에서 크게 맞음"}}],
   ["상을 사서 함께 먹는다","즐겁지만 돈이 든다",{hp:7,rel:2,m:-.12,mem:"되찾은 새해의 상",log:"와노쿠니의 되찾은 새해를 상 앞에서 즐김",t:"신중"}]]]]},
 fish:{at:x=>x.place?.name==="어인섬",pick:x=>sea(x)?1:0,rows:[
  ["산호 등불의 새해","첫 해돋이가 보이지 않는 어인섬의 새해는 산호 등불 행렬로 시작합니다. 아이들이 등을 들고 광장을 돌고, 그 위로 빛나는 물고기 떼가 따라갑니다. 어른들은 뭍에서 온 당신을 끼워 줄지 망설입니다.",[
   ["행렬 끝에서 등을 든다","받아들여지지만 밤새 걷는다",{rel:6,hp:2,h:-4,mem:"행렬 끝의 산호 등불",log:"어인섬의 새해 행렬 끝에서 등을 듦",t:"선량"}],
   ["뭍의 새해 노래를 부른다","이름을 알리지만 싫어할 수 있다",{r:6,hp:4,f:"f_nyr_song",log:"어인섬 광장에서 뭍의 새해 노래를 부름",t:"용기"},{chance:.3,e:{rel:-6,hp:-5,log:"옛일을 떠올린 어른들이 등을 돌림"}}],
   ["등불 만드는 법을 묻는다","솜씨를 배우지만 재료값이 든다",{s:{제작:5},k:2,m:-.08,log:"어인섬의 산호 등불 만드는 법을 배움",t:"신중"}]]],
  ["뭍에서 온 손님의 등불","어인섬의 새해는 산호 등불 행렬로 시작합니다. 올해는 뭍에서 온 여행자들이 행렬 옆에 서서 등불을 부러운 듯 바라봅니다. 옛일을 잊지 못한 어른들이 고개를 젓고, 아이들은 당신의 눈치를 봅니다.",[
   ["여행자에게 등을 건넨다","벗을 얻지만 어른들이 언짢다",{rel:6,hp:3,r:-4,mem:"뭍 손님에게 건넨 등",log:"어인섬 새해에 뭍 여행자에게 등을 건넴",t:"선량"}],
   ["행렬의 맨 앞을 이끈다","이름을 알리지만 밤새 고되다",{r:6,g:3,h:-5,f:"f_nyr_lantern",log:"어인섬 새해 행렬의 맨 앞을 이끎",t:"용기"}],
   ["어른들의 옛일을 듣는다","깊이 알지만 마음이 무겁다",{k:6,hp:-4,rel:2,log:"어인섬 어른들에게 옛일을 들으며 새해를 맞음",t:"신중"}]]]]},
 elbaf:{at:x=>x.place?.country==="엘바프",pick:()=>0,rows:[
  ["꺼지면 안 되는 모닥불","엘바프의 거인들이 새해를 맞아 집채만 한 장작을 쌓고 밤새 불을 지킵니다. 아침까지 꺼지지 않으면 용감한 한 해가 온다고 합니다. 새벽에 눈보라가 몰아쳐 불길이 기울자 졸던 거인들이 벌떡 일어납니다.",[
   ["온몸으로 눈보라를 막는다","거인들이 인정하지만 몸이 언다",{c:4,r:4,h:-8,f:"f_nyr_bonfire",log:"엘바프의 새해 모닥불을 온몸으로 지킴",t:"용기"}],
   ["마른 장작을 사서 나른다","불은 살지만 값이 거인 몫이다",{rel:6,hp:2,m:-.15,mem:"집채만 한 모닥불",log:"엘바프의 새해 모닥불에 장작을 보탬",t:"선량"}],
   ["불씨만 등에 옮겨 둔다","슬기롭지만 겁쟁이라 놀린다",{k:5,s:{제작:2},r:-4,log:"엘바프의 새해 불씨를 등에 옮겨 지킴",t:"신중"}]]]]},
};
const feastOk=id=>x=>free(x)&&open(x)&&x.age>=13&&x.status!=="천룡인"&&!x.worldMap?.voyage&&!!FEAST[id].at(x)&&read(x).done?.[id]===undefined;
function feast(id){
 const x=P(),d=FEAST[id].rows[FEAST[id].pick(x)];
 return wrap("nyr_feast_"+id,d[0],d[1],d[2],feastOk(id),q=>{state(q).done[id]=q.age;},{keep:true});
}

function offer(x=P()){
 const out=[],w=read(x).wish;
 if(!free(x))return out;
 if(w&&backOk(w.id)(x))out.push(back(w.id,CAME[w.id](x)?"good":"bad"));
 for(const id of Object.keys(FEAST))if(feastOk(id)(x))out.push(feast(id));
 if(sunriseOk(x))out.push(sunrise());
 return out;
}
function restore(key){
 const x=P();key=String(key);let m;
 if(key==="nyr_sunrise")return sunriseOk(x)?sunrise():null;
 if((m=/^nyr_feast_(\w+)$/.exec(key)))return FEAST[m[1]]&&feastOk(m[1])(x)?feast(m[1]):null;
 if((m=/^nyr_back_([a-z]+)_(good|bad)$/.exec(key)))return backOk(m[1])(x)?back(m[1],m[2]):null;
 return null;
}

/* ── 4) 새해 복장 ── */
let memory=null; // 저장이 막힌 브라우저에서는 이번 방문 동안만 기억한다
const box=()=>{let d=memory;try{d=JSON.parse(localStorage.getItem(KEY)||"null")||memory;}catch{}return d&&typeof d==="object"?d:{};};
const owned=()=>box().costume===true;
const life=()=>{const x=P();return !!x&&!x.story&&typeof document!=="undefined"&&!document.getElementById("game")?.classList.contains("hidden");};
function grant(x=P()){if(x&&!x.story&&owned())root.CharacterAppearance?.grantLoot(x,COSTUME);}
function claim(t=Date.now()){
 if(!inSeason(t)||owned())return false;
 memory={...box(),costume:true};try{localStorage.setItem(KEY,JSON.stringify(memory));}catch{}
 if(life()){grant();try{saveGame(false);}catch{}}
 return true;
}

root.NewYear={START,END,SUNRISE,BACK,FEAST,CAME,inSeason,mark,offer,restore,owned,claim,grant,sunriseAge};

/* ── 연결 ── */
if(typeof buildResumableYear==="function"){
 const old=buildResumableYear;
 buildResumableYear=function(){try{mark();}catch(e){console.warn("New year",e);}return old.apply(this,arguments);};
}
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{for(const s of offer())if(!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){console.warn("New year",e);}return r;};
}
for(const fn of ["begin","loadGame"]){
 const old=root[fn];if(typeof old!=="function")continue;
 root[fn]=function(){const r=old.apply(this,arguments);try{if(life())grant();}catch(e){console.warn("New year",e);}return r;};
}

/* ── 화면: 기간에만 '새해 선물' 단추가 보인다 ── */
if(typeof document==="undefined"||typeof STORY_PAGE!=="undefined"&&STORY_PAGE)return;
const css=document.createElement("style");css.textContent=`
#newYearOverlay{position:fixed;inset:0;z-index:9998;background:rgba(4,20,33,.72);display:flex;align-items:center;justify-content:center;padding:12px}
.ny-box{max-width:420px;width:100%;max-height:90vh;max-height:90dvh;overflow:auto;box-sizing:border-box;text-align:center;word-break:keep-all}
.ny-box h2{margin:0 0 8px}.ny-box canvas{width:96px;height:132px;image-rendering:pixelated;background:#243142;border-radius:8px}
.ny-box .btn{width:100%;min-height:44px;margin-top:8px}`;
document.head.append(css);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const button=(text,run,cls="btn")=>{const b=el("button",text,cls);b.type="button";b.onclick=run;return b;};
const buttons=[];let last=null;
function refresh(){for(const b of buttons){b.hidden=!inSeason();b.classList.toggle("dr-dot",!owned());}}
const overlay=()=>document.getElementById("newYearOverlay");
function onKey(e){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();}}
function close(){overlay()?.remove();document.removeEventListener("keydown",onKey,true);refresh();last?.focus?.();last=null;}
function sprite(){
 const A=root.CharacterAppearance,q={name:"미리보기",age:25,gender:"남성",race:"인간",status:"민간인",job:"민간인",birthYear:1500,flags:{},npcs:[]};
 A.grantLoot(q,COSTUME);A.equipLoot(q,COSTUME);const c=root.PlayerWeaponSD.preview(q);c.setAttribute("aria-hidden","true");return c;
}
function show(){
 if(overlay())return;last=document.activeElement;
 const o=el("div");o.id="newYearOverlay";const b=el("section",null,"panel ny-box");b.setAttribute("role","dialog");b.setAttribute("aria-modal","true");b.setAttribute("aria-labelledby","nyTitle");
 const h=el("h2","🎍 새해 선물");h.id="nyTitle";
 const msg=el("p",owned()?"새해 하오리를 받았습니다. 캐릭터 커스터마이징에서 입을 수 있습니다.":"새해 하오리 한 벌을 드립니다. 한 번 받으면 기간이 끝난 뒤에도 모든 인생에서 입을 수 있습니다.");msg.setAttribute("role","status");
 const get=button(owned()?"받았습니다":"새해 하오리 받기",()=>{if(claim()||owned()){msg.textContent="새해 하오리를 받았습니다. 캐릭터 커스터마이징에서 입을 수 있습니다.";get.textContent="받았습니다";}else{msg.textContent="새해 선물 기간이 끝났습니다.";}get.disabled=true;refresh();});
 get.disabled=owned();
 b.append(h,sprite(),msg,el("p","2026년 12월 31일 ~ 2027년 1월 10일 · 출석 보상과 따로 드립니다. 이 기간에는 새해 해돋이와 와노쿠니·어인섬·엘바프의 새해 잔치도 만날 수 있습니다.","small muted"),get,button("닫기",close,"btn secondary"));
 o.append(b);o.addEventListener("click",e=>{if(e.target===o)close();});document.body.append(o);document.addEventListener("keydown",onKey,true);(get.disabled?b.lastChild:get).focus();
}
for(const id of ["rankingChallengeBtn","appearanceBioBtn"]){const at=document.getElementById(id);if(!at)continue;const b=button("🎍 새해 선물",show,"btn secondary");at.after(b);buttons.push(b);}
root.NewYear.show=show;root.NewYear.close=close;
refresh();
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
})(globalThis);
