/* 해군 영웅의 길: 원작 강적 토벌 명령(nvh_hunt_*)과, 원수가 상대를 직접 고르는 토벌 명부(nvh_list·nvh_duel_*). 일반 모드 전용.
 * - 토벌 명령: 해군 영웅을 꿈꾸는 장교에게 2년 이상 간격으로 한 명씩. 지금 활동하는 인물이고 승산이 30% 이상일 때만 온다.
 *   이기거나 다른 선택을 하면 끝나고, 지면 3년 뒤 '다시 만난 ○○'로 한 번만 더 온다.
 * - 토벌 명부: 원수가 올해의 초점 단추로 연다. 싸우면 2년을 쉬고, 이긴 상대는 명부에서 지워진다. 진 상대에게는 몇 번이든 다시 도전한다.
 * - 이겨도 부하들이 데리고 달아난 것으로 쓴다. 원작 소식과 어긋나지 않게 하려는 것이다.
 * 장면을 고를 때 난수를 쓰지 않는다. YEAR_TUNE 13 이전에 저장된 해를 다시 만들 때는 토벌 명령을 넣지 않는다.
 * 상태: p.flags.navyHunts={done:{상대:나이},lost:{상대:나이},last,won:{상대:나이},duelAge,again:{상대:횟수}}. */
(function(root){
"use strict";
const P=()=>typeof p!=="undefined"?p:null;
const GAP=2,RETRY=3,REST=2,MIN_ODDS=.3,MIN_HEALTH=50;
const seen=id=>{try{return seenCanon(id);}catch{return false;}};
const tuned=()=>typeof yearTune==="undefined"||yearTune>=13;
const read=x=>x?.flags?.navyHunts||{};
const state=x=>{x.flags||={};const s=x.flags.navyHunts||={};for(const k of ["done","lost","won","again"])s[k]||={};return s;};
const free=x=>!!x&&x.health>0&&x.status==="해군"&&!x.story&&!/노예|수감|은퇴/.test(x.job||"")&&
 !["storyMode","impelDown","tokiFuture","pendingDeath","retired"].some(k=>x.flags?.[k])&&!x.flags?.storyFinale?.completed;
const chief=x=>free(x)&&x.rankTitle==="원수";
const listed=(crew,name)=>{try{return CANON_FOES.some(f=>f.k==="pirate"&&f.g===crew&&f.n.includes(name)&&canonFoeActive(f));}catch{return false;}};
const between=(a,b)=>()=>(!a||seen(a))&&(!b||!seen(b));

/* 상대: 전투 이름, 해적단, 전투 기본값(낮을수록 강함), 지금 활동하는가 */
const crewFoe=(name,crew,base,word=name)=>({name,crew,base,live:()=>listed(crew,word)});
const FOES={
 arlong:crewFoe("아론","아론 일당",.05),
 daz:crewFoe("미스터 1","바로크 워크스",-.08),
 kid:{name:"유스타스 키드",crew:"키드 해적단",base:-.16,live:between("sabaody","wano")},
 bege:{name:"카포네 벳지",crew:"파이어 탱크 해적단",base:-.14,live:between("sabaody","")},
 hody:{name:"호디 존스",crew:"신 어인 해적단",base:-.14,live:between("return","dressrosa")},
 trebol:crewFoe("트레볼","돈키호테 패밀리",-.15),
 diamante:crewFoe("디아만테","돈키호테 패밀리",-.16),
 lafitte:crewFoe("라피트","검은수염 해적단",-.17),
 jack:crewFoe("잭","백수 해적단",-.19),
 cracker:crewFoe("샬롯 크래커","빅맘 해적단",-.21,"크래커"),
 jozu:crewFoe("죠즈","흰수염 해적단",-.2),
 shiryu:crewFoe("시류","검은수염 해적단",-.24),
 marco:crewFoe("마르코","흰수염 해적단",-.27),
 queen:crewFoe("퀸","백수 해적단",-.26),
 king:crewFoe("킹","백수 해적단",-.28),
 katakuri:crewFoe("샬롯 카타쿠리","빅맘 해적단",-.28,"카타쿠리"),
 crocodile:{name:"크로커다일",crew:"크로스 길드",base:-.24,live:between("wano","")},
 hancock:{name:"핸콕",crew:"쿠자 해적단",base:-.25,live:between("reverie","")},
 mihawk:{name:"미호크",crew:"크로스 길드",base:-.31,live:between("wano","")},
 buggy:{name:"버기",crew:"크로스 길드",base:-.1,live:between("wano",""),emperor:true},
 whitebeard:{name:"흰수염",crew:"흰수염 해적단",base:-.33,live:between("","marineford"),emperor:true},
 bigmom:{name:"빅맘",crew:"빅맘 해적단",base:-.32,live:between("","wano"),emperor:true},
 kaido:{name:"카이도",crew:"백수 해적단",base:-.33,live:between("oden","wano"),emperor:true},
 shanks:{name:"샹크스",crew:"빨간 머리 해적단",base:-.33,live:()=>!P().flags?.shanksDead,emperor:true},
 teach:{name:"검은수염",crew:"검은수염 해적단",base:-.32,live:between("newera",""),emperor:true},
 luffy:{name:"루피",crew:"밀짚모자 해적단",base:-.32,live:()=>seen("wano")&&!P().flags?.luffyDefeated,emperor:true},
};
// 가족·연인·동료이거나 이미 숨진 사람은 토벌 대상이 아니다
const KIN=/원수|적대|라이벌/;
const tied=(x,id)=>(x.npcs||[]).some(n=>n&&[n.canonId,n.dialogueProfile,n.namedRecruit].includes(id)&&(n.alive===false||!KIN.test(n.role||"")));
const meets=(x,id)=>{
 const f=FOES[id];if(!f||tied(x,id))return false;
 try{return !!f.live()&&root.CanonSD?.canEncounter?.(x,f.name)!==false;}catch{return false;}
};
/* 화면에 적는 승률은 battle()이 쓰는 값과 같게 계산한다 */
// 사황에게도 해 볼 만하도록 결전에는 최소 승률을 둔다: 홀로 10%, 대장들과 20%
const floorOf=(id,alone)=>FOES[id].emperor||FOES[id].base<=-.27?(alone?.1:.2):null;
function odds(id,extra=0,min=null){
 const f=FOES[id],plus=extra+(root.FruitFinisher?.battleBonus?.(f.name)||0)+(root.FactionBoard?.support?.(P(),f.name)||0);
 return emperorWinChance(Math.max(min==null?0:Math.max(.05,min+diff().odds),Math.min(.97,winChance(f.base)+plus)),f.name);
}
const pct=(id,extra,min)=>" (예상 승률 "+Math.round(odds(id,extra,min)*100)+"%)";
const FIGHT=[["⚔ 전투","risk"],["▲ 평판","up"]],DEADLY=[...FIGHT,["☠ 목숨이 걸림","bad"]];

function apply(e){
 const x=P();
 if(e.h)x.health+=e.h;if(e.hp)x.happiness+=e.hp;if(e.k)x.knowledge+=e.k;if(e.r)x.reputation+=e.r;if(e.rel)x.relationship+=e.rel;if(e.g)gainStanding(e.g);
 if(e.mem)mem(e.mem);if(e.log)log(e.log);
}

/* ── 토벌 명령 ── t 제목 · b 본문 · c [선두 제목·설명, 다른 두 선택] ── */
const HUNTS={
 arlong:{t:"톱상어의 상납금",b:"이스트 블루의 마을들이 아론 일당에게 달마다 목숨값을 바치고 있습니다. 지부장은 뇌물을 받고 보고서를 숨겨 왔습니다. 당신의 군함이 다가가자 바다에서 톱니 같은 코가 솟아오릅니다.",
  c:[["아론에게 곧장 달려든다","마을을 구하지만 바다가 그의 편이다"],["빼앗긴 돈부터 찾아 준다","마을은 웃지만 아론은 달아난다",{rel:5,g:-2,mem:"상납금을 돌려받던 마을",log:"아론 일당이 빼앗은 상납금을 마을에 돌려줌"}],["뇌물 받은 지부장을 잡는다","군은 깨끗해지지만 미움을 산다",{g:4,rel:-4,log:"아론에게 뇌물을 받은 지부장을 체포함"}]]},
 daz:{t:"칼날이 된 사나이",b:"그랜드 라인의 항구에서 해군 셋이 맨손의 사내에게 베였습니다. 온몸이 날카로운 칼날로 변하는 바로크 워크스의 미스터 1입니다. 골목 끝에 선 그는 도망칠 생각이 조금도 없어 보입니다.",
  c:[["강철의 몸을 정면으로 친다","공이 크지만 스치기만 해도 베인다"],["골목의 주민을 먼저 빼낸다","주민은 살지만 그는 사라진다",{rel:4,h:-3,mem:"칼자국 난 골목의 아이들",log:"미스터 1이 날뛰는 골목에서 주민을 대피시킴"}],["조직의 암호를 추적한다","단서는 얻지만 공은 남에게 간다",{k:6,g:-2,log:"바로크 워크스의 암호를 추적함"}]]},
 kid:{t:"고철을 두른 선장",b:"초신성이라 불리는 유스타스 키드가 군함의 대포를 모조리 끌어당겨 거대한 팔을 만들었습니다. 쇠로 된 무기는 그의 앞에서 힘을 쓰지 못합니다. 부하들은 손에 쥔 칼을 불안하게 내려다봅니다.",
  c:[["쇠붙이를 버리고 맞선다","용감하지만 맨몸으로 버텨야 한다"],["나무배로 부하를 물린다","부하는 살지만 무기를 다 잃는다",{rel:5,g:-3,mem:"맨손으로 노를 젓던 밤",log:"키드에게 무기를 빼앗기고 부하를 살려 물러남"}],["능력의 빈틈을 기록한다","훗날 쓸모 있지만 겁쟁이라 불린다",{k:6,r:-4,log:"키드의 자력 능력을 관찰해 보고서로 남김"}]]},
 bege:{t:"걸어 다니는 요새",b:"카포네 벳지의 몸에서 작은 문이 열리더니 총을 든 병사들이 쏟아져 나왔습니다. 그는 몸속에 성 하나를 품고 다니는 해적입니다. 장을 보던 거리 한복판이 순식간에 싸움터로 바뀝니다.",
  c:[["성문이 열릴 때 뛰어든다","단숨에 끝내지만 총구 앞에 선다"],["거리를 막고 굶기기로 한다","피해는 적지만 상인들이 화낸다",{k:4,g:2,r:-4,log:"벳지가 있는 거리를 막아 물러나게 함"}],["협상 자리에 마주 앉는다","거리는 지키지만 군이 의심한다",{rel:5,g:-4,mem:"총을 내려놓은 식탁",log:"벳지와 협상해 거리에서 떠나게 함"}]]},
 hody:{t:"붉게 물든 바다",b:"인간을 미워하는 호디 존스가 바다 밑에서 군함의 밑바닥을 뜯고 있습니다. 그는 힘을 키우는 약을 한 움큼 삼켰고 눈빛이 이미 정상이 아닙니다. 물이 차오르는 배에서 부하들이 당신을 봅니다.",
  c:[["물속으로 유인해 싸운다","배를 지키지만 숨이 모자란다"],["구멍을 막고 배를 살린다","부하는 살지만 적은 달아난다",{rel:5,h:-3,mem:"함께 물을 퍼내던 갑판",log:"호디 존스에게 뚫린 군함을 부하들과 살려 냄"}],["빼앗은 약을 조사한다","비밀을 알지만 추격이 늦어진다",{k:6,g:-2,log:"호디 존스가 먹은 약의 정체를 조사함"}]]},
 trebol:{t:"끈적이는 덫",b:"돈키호테 패밀리의 트레볼이 무기 창고 입구에서 웃고 있습니다. 바닥은 온통 끈끈한 점액으로 덮였고, 먼저 들어간 병사들은 발이 묶였습니다. 작은 불씨 하나면 창고가 통째로 날아갑니다.",
  c:[["점액을 뚫고 파고든다","창고를 얻지만 폭발이 두렵다"],["묶인 병사들을 떼어 낸다","부하는 살지만 무기는 팔려 나간다",{rel:5,g:-2,mem:"군화를 벗고 달린 부두",log:"트레볼의 점액에 묶인 병사들을 구함"}],["창고를 통째로 태운다","무기는 막지만 증거도 사라진다",{g:4,k:-3,r:-2,log:"돈키호테 패밀리의 무기 창고를 불태움"}]]},
 diamante:{t:"펄럭이는 강철",b:"돈키호테 패밀리의 디아만테가 망토를 휘두르자 천이던 것이 강철이 되어 돛대를 잘랐습니다. 그는 영웅이라는 말을 들으면 더 크게 웃습니다. 항구의 구경꾼들은 달아날 때를 놓쳤습니다.",
  c:[["칼이 휘어지는 틈을 노린다","이름을 떨치지만 칼끝을 읽기 어렵다"],["쇠 비를 몸으로 막아 준다","구경꾼은 살지만 몸이 상한다",{r:5,h:-7,mem:"등 뒤에 숨은 구경꾼들",log:"디아만테의 쇠 비에서 구경꾼을 지킴"}],["치켜세워 시간을 번다","지원군은 오지만 자존심이 상한다",{k:4,g:2,hp:-5,log:"디아만테를 치켜세워 시간을 벎"}]]},
 lafitte:{t:"춤추는 보안관",b:"군사 회의장 창가에 지팡이를 든 사내가 소리 없이 내려앉았습니다. 검은수염 해적단의 항해사 라피트입니다. 보초들은 그의 말을 들은 뒤로 넋을 잃고 스스로 문을 열어 주고 있습니다.",
  c:[["귀를 막고 달려든다","홀리지 않지만 부하의 외침도 못 듣는다"],["홀린 보초들을 깨운다","부하는 돌아오지만 그는 날아간다",{rel:5,g:-2,mem:"뺨을 때려 깨운 보초들",log:"라피트에게 홀린 보초들을 깨움"}],["일부러 말을 들어 준다","속셈은 알지만 의심을 산다",{k:6,r:-3,log:"라피트의 제안을 들으며 속셈을 알아냄"}]]},
 jack:{t:"가뭄이 지나간 자리",b:"백수 해적단의 잭이 지나간 항구에는 성한 집이 한 채도 없습니다. 거대한 매머드가 된 그는 당신의 군함마저 코로 감아 올리려 합니다. 무너진 부두 밑에서는 아직 사람 목소리가 들립니다.",
  c:[["매머드의 머리로 뛰어오른다","재앙을 멈추지만 떨어지면 끝이다"],["무너진 부두를 파헤친다","사람은 살지만 잭은 떠난다",{r:4,h:-5,mem:"부두 밑에서 잡은 손",log:"잭이 부순 부두 밑에서 주민을 구함"}],["포격으로 바다에 묶는다","항구는 지키지만 포탄이 바닥난다",{g:4,k:2,hp:-4,log:"포격을 퍼부어 잭을 항구에서 떼어 놓음"}]]},
 cracker:{t:"끝없는 비스킷 병사",b:"샬롯 크래커의 비스킷 병사는 베어도 베어도 다시 만들어집니다. 진짜 크래커는 그 안에 숨어 당신을 비웃고 있습니다. 부하들의 팔은 이미 돌처럼 무거워졌고 하늘에는 비구름이 몰려옵니다.",
  c:[["병사를 뚫고 본체를 친다","빨리 끝내지만 사방이 적이다"],["비가 올 때까지 버틴다","병사는 녹지만 부하들이 지친다",{k:4,g:3,rel:-4,log:"비에 녹은 비스킷 병사들을 밀어냄"}],["부하들을 배로 돌려보낸다","모두 살지만 바다를 내준다",{rel:6,g:-4,mem:"과자 냄새가 나던 갑판",log:"크래커에게서 부하들을 모두 살려 돌아옴"}]]},
 jozu:{t:"다이아몬드 벽",b:"흰수염 해적단의 죠즈가 빙산만 한 바위를 들어 뱃길을 막았습니다. 온몸이 다이아몬드로 변한 그에게는 포탄도 튕겨 나옵니다. 그는 이 앞이 흰수염의 바다라며 조용히 돌아가라고 합니다.",
  c:[["다이아몬드에 주먹을 꽂는다","이름은 남지만 뼈가 성치 않다"],["깃발을 내리고 이야기한다","피는 안 흘리지만 군이 노한다",{rel:6,g:-4,mem:"바위 위에서 나눈 말",log:"죠즈와 싸우지 않고 뱃길을 열기로 약속함"}],["돌아가며 섬을 살핀다","바다를 알지만 겁쟁이라 불린다",{k:6,r:-3,log:"죠즈를 피해 흰수염의 바다를 정찰함"}]]},
 shiryu:{t:"배신한 간수장",b:"임펠 다운의 간수장이던 시류는 이제 검은수염의 부하입니다. 사라졌다 나타나는 칼에 옛 동료들이 하나씩 쓰러집니다. 살아남은 늙은 간수는 그를 데려와 달라며 당신의 소매를 붙잡습니다.",
  c:[["보이지 않는 칼과 겨룬다","원한을 갚지만 언제 베일지 모른다"],["다친 간수들을 업고 나온다","동료는 살지만 배신자는 떠난다",{rel:5,h:-5,mem:"등에 업힌 늙은 간수",log:"시류에게 쓰러진 간수들을 구해 냄"}],["밀가루를 뿌려 길을 막는다","모습은 드러나지만 놓치고 만다",{k:5,g:2,hp:-4,log:"밀가루로 시류의 모습을 드러내 물러나게 함"}]]},
 marco:{t:"꺼지지 않는 푸른 불",b:"푸른 불꽃의 새가 군함 위를 맴돕니다. 흰수염 해적단의 마르코는 베인 상처를 불꽃으로 바로 아물게 합니다. 그는 등 뒤에 있는 작은 섬만은 절대로 건드리지 말라고 낮은 목소리로 말합니다.",
  c:[["불사조의 날개를 붙잡는다","전설과 겨루지만 끝이 보이지 않는다"],["섬에 손대지 않기로 한다","약속은 지키지만 공을 버린다",{rel:6,hp:2,g:-5,mem:"푸른 불꽃이 지키던 섬",log:"마르코와 약속하고 작은 섬을 지나침"}],["섬의 의사 기록을 살핀다","진실을 알지만 의심을 산다",{k:6,g:-2,log:"마르코가 섬의 의사로 지낸 일을 알아냄"}]]},
 queen:{t:"역병의 노랫소리",b:"백수 해적단의 퀸이 노래를 부르며 독이 든 포탄을 쏘고 있습니다. 맞은 병사들은 열에 들떠 서로를 붙잡고, 붙잡힌 이도 곧 쓰러집니다. 군의관은 남은 해독제가 한 상자뿐이라고 합니다.",
  c:[["독 안개 속으로 돌격한다","근원을 끊지만 병이 옮을 수 있다"],["해독제를 병사에게 나눈다","부하는 살지만 섬을 내준다",{rel:6,g:-3,mem:"밤새 식힌 병사들의 이마",log:"퀸의 역병에 걸린 병사들을 먼저 살림"}],["포탄 하나를 빼돌린다","치료법을 얻지만 몸이 상한다",{k:6,h:-6,log:"퀸의 역병 포탄을 빼내 치료법을 찾음"}]]},
 king:{t:"하늘을 태우는 자",b:"검은 날개를 편 킹이 하늘에서 불덩이를 떨어뜨리고 있습니다. 백수 해적단에서 카이도 다음가는 사내입니다. 등에서 타오르는 불꽃이 꺼지지 않는 한 어떤 공격도 통하지 않는다고 합니다.",
  c:[["불꽃이 약해질 때를 친다","재앙을 꺾지만 먼저 타 버릴 수 있다"],["불타는 숲에 길을 낸다","주민은 살지만 옷과 살이 탄다",{r:5,h:-7,mem:"불길 사이로 난 좁은 길",log:"킹이 불태운 숲에서 주민의 길을 냄"}],["날개의 비밀을 묻는다","사연을 알지만 군이 의심한다",{k:6,g:-3,log:"킹의 잊힌 종족에 대해 알아냄"}]]},
 katakuri:{t:"앞을 보는 사나이",b:"샬롯 카타쿠리는 당신이 칼을 뽑기도 전에 몸을 비켰습니다. 조금 뒤의 일을 미리 본다는 소문은 사실이었습니다. 그는 동생들의 배가 떠날 때까지 한 걸음도 물러서지 않겠다고 합니다.",
  c:[["읽혀도 멈추지 않는다","한계를 넘지만 모든 수가 읽힌다"],["동생들의 배를 보내 준다","마음은 편하지만 명령을 어긴다",{rel:5,hp:3,g:-5,mem:"동생들을 등진 넓은 어깨",log:"카타쿠리의 동생들이 탄 배를 보내 줌"}],["눈을 감고 기척을 읽는다","배움은 크지만 여러 번 맞는다",{k:6,h:-7,log:"카타쿠리의 견문색을 몸으로 배움"}]]},
};
const hunter=x=>free(x)&&x.age>=18&&(x.rankLevel||0)>=3&&dreamActive("navy_hero");
const open=(x,id)=>hunter(x)&&!!HUNTS[id]&&read(x).done?.[id]===undefined&&meets(x,id);
const rematch=(x,id)=>read(x).lost?.[id]!==undefined;
function huntScene(id){
 const x0=P(),f=FOES[id],h=HUNTS[id],again=rematch(x0,id),ok=()=>open(P(),id)&&rematch(P(),id)===again;
 const close=()=>{const s=state(P());s.done[id]=P().age;s.last=P().age;};
 const fight=()=>{
  const x=P();if(!ok())return;
  if(battle({foe:f.name,base:f.base,loseHp:[12,26],death:{type:f.name+wa(f.name)+"의 토벌전",detail:"해군의 토벌 명령을 받고 "+f.crew+"의 "+f.name+eul(f.name)+" 쫓다가 싸움터에서 돌아오지 못했습니다."}})){
   close();gainStanding(4);x.reputation+=8;mem(f.name+eul(f.name)+" 꺾은 날");
   addNews("해군 "+x.rankTitle+" "+x.name+", "+f.crew+"의 "+f.name+" 격파");
   log(f.name+eul(f.name)+" 쓰러뜨렸으나 부하들이 데리고 달아남");
  }else{const s=state(x);s.last=x.age;if(again)s.done[id]=x.age;else s.lost[id]=x.age;log(f.name+"에게 패해 군함을 물림");}
 };
 const side=e=>()=>{if(!ok())return;close();apply(e);};
 const base={key:"nvh_hunt_"+id+(again?"_again":""),essential:true,major:true,cooldown:99,minAge:18,sdFoeName:f.name,randomFoe:f.name,callbackValid:ok};
 if(again)return {...base,title:"다시 만난 "+f.name.split(" ").pop(),
  body:"지난번 당신을 쓰러뜨린 "+f.crew+"의 "+f.name+ga(f.name)+" 다시 나타났습니다. 비가 오면 그날의 상처가 아직도 쑤십니다. 본부는 다른 장교를 보내도 좋다고 하지만, 부하들은 말없이 당신의 얼굴만 바라봅니다.",
  choices:[{title:f.name.split(" ").pop()+"에게 설욕한다",desc:"이번이 마지막 기회다"+pct(id),impact:FIGHT,_pe:{traits:["용기"]},run:fight},
   {title:"진 싸움을 부하에게 가르친다",desc:"부하는 자라지만 패배를 떠올린다",_pe:{traits:["선량"]},run:side({k:3,rel:4,hp:-4,mem:f.name.split(" ").pop()+"에게 진 싸움의 교훈",log:f.name+"에게 진 싸움을 부하들에게 가르침"})},
   {title:"다른 장교에게 넘긴다",desc:"몸은 편하지만 뒷말이 따른다",_pe:{traits:["신중"]},run:side({h:3,g:-3,log:f.name+" 토벌을 다른 장교에게 넘김"})}]};
 return {...base,title:h.t,body:h.b,choices:h.c.map(([title,desc,e],i)=>i?{title,desc,_pe:{traits:[e.rel>0||e.r>0?"선량":"신중"]},run:side(e)}
  :{title,desc:desc+pct(id),impact:FIGHT,_pe:{traits:["용기"]},run:fight})};
}
/* 올해의 토벌 명령: 설욕전이 먼저, 그다음은 지금 이길 만한 상대 가운데 강한 쪽 셋에서 하나 */
function offer(x=P()){
 if(!tuned()||!hunter(x)||x.health<40||x.age-(read(x).last??-9)<GAP)return null;
 const list=Object.keys(HUNTS).filter(id=>open(x,id)&&odds(id)>=MIN_ODDS&&x.age-(read(x).lost?.[id]??-9)>=RETRY);
 const back=list.find(id=>rematch(x,id));if(back)return huntScene(back);
 const top=list.filter(id=>!rematch(x,id)).sort((a,b)=>FOES[a].base-FOES[b].base||(a<b?-1:1)).slice(0,3);
 return top.length?huntScene(top[((x.birthYear||0)+x.age)%top.length]):null;
}

/* ── 원수의 토벌 명부 ── */
const TIERS={
 emperor:{pick:"사황의 이름을 펼친다",desc:"바다의 황제들. 목숨을 걸어야 한다",title:"사황의 쪽",
  body:"명부의 첫 쪽에는 바다의 황제라 불리는 이들의 이름이 적혀 있습니다. 해군이 오랫동안 함부로 건드리지 못한 이름들입니다. 참모들은 숨을 죽이고 당신의 손가락이 어디에 멈추는지 지켜봅니다.",of:id=>!!FOES[id].emperor},
 rival:{pick:"이름난 강자를 펼친다",desc:"따로 깃발을 세운 해적들",title:"이름난 강자의 쪽",
  body:"둘째 쪽에는 스스로 깃발을 세운 해적들의 이름이 있습니다. 한때 정부와 손잡았던 이도, 끝까지 고개를 숙이지 않은 이도 있습니다. 어느 이름을 짚든 내일 아침이면 군함이 떠납니다.",of:id=>["kid","bege","hody","crocodile","hancock","mihawk"].includes(id)},
 officer:{pick:"큰 해적단의 간부를 펼친다",desc:"사황과 큰 세력을 떠받치는 이들",title:"간부의 쪽",
  body:"셋째 쪽에는 큰 해적단을 떠받치는 간부들의 이름이 있습니다. 한 사람만 꺾어도 그 해적단의 바다가 흔들립니다. 부관은 이미 출항 명령서를 펴 놓고 빈칸에 들어갈 이름을 기다립니다.",of:id=>!TIERS.emperor.of(id)&&!TIERS.rival.of(id)},
};
const targets=(x,tier)=>Object.keys(FOES).filter(id=>(!tier||TIERS[tier].of(id))&&read(x).won?.[id]===undefined&&meets(x,id));
const resting=x=>Math.max(0,REST-(x.age-(read(x).duelAge??-9)));
/* 단추를 잠그는 까닭. 빈 문자열이면 열 수 있다 */
function blockReason(x=P()){
 if(!x||(typeof finished!=="undefined"&&finished)||!chief(x))return "해군 원수만 열 수 있습니다.";
 const r=resting(x);if(r)return r+"년 후 다시 출격할 수 있습니다.";
 if(x.health<MIN_HEALTH)return "건강이 "+MIN_HEALTH+" 이상이어야 출격할 수 있습니다.";
 if(!targets(x).length)return "지금은 명부에 남은 상대가 없습니다.";
 if((typeof awaiting!=="undefined"&&awaiting)||(typeof TAC!=="undefined"&&TAC.active))return "진행 중인 선택이나 전투를 먼저 마치세요.";
 return "";
}
const visible=(x=P())=>chief(x);
const ready=x=>chief(x)&&!resting(x);
const next=s=>{if(s)scenes.splice(sceneIndex+1,0,s);};
const shut=()=>({title:"명부를 덮는다",desc:"이번에는 출격하지 않는다",_keep:true,_noTrait:true,impact:[],run:()=>log("토벌 명부를 덮고 때를 기다리기로 함")});
function listScene(){
 const x=P();if(!ready(x))return null;
 const tiers=Object.keys(TIERS).filter(t=>targets(x,t).length);if(!tiers.length)return null;
 return {key:"nvh_list",title:"원수의 토벌 명부",essential:true,major:true,cooldown:0,minAge:18,callbackValid:()=>ready(P()),
  body:"원수의 책상 서랍에는 두꺼운 명부가 하나 들어 있습니다. 아직 바다를 떠도는 강자들의 이름과 마지막으로 보인 곳이 적혀 있습니다. 이제 누구의 허락도 필요 없습니다. 당신이 짚은 이름을 향해 군함이 떠납니다.",
  choices:[...tiers.map(t=>({title:TIERS[t].pick,desc:TIERS[t].desc,_keep:true,_noTrait:true,impact:[],run:()=>{if(ready(P()))next(tierScene(t));}})),shut()]};
}
function tierScene(t){
 const x=P(),T=TIERS[t];if(!T||!ready(x))return null;
 const ids=targets(x,t);if(!ids.length)return null;
 return {key:"nvh_tier_"+t,title:T.title,body:T.body,essential:true,major:true,cooldown:0,minAge:18,callbackValid:()=>ready(P()),
  choices:[...ids.map(id=>({title:FOES[id].name+"에게 도전한다",desc:FOES[id].crew+pct(id,0,floorOf(id,true))+(read(x).again?.[id]?" · 설욕전":""),_keep:true,_noTrait:true,impact:[],
   run:()=>{if(ready(P())&&meets(P(),id))next(duelScene(id));}})),shut()]};
}
const EVE={
 kaido:"용이 되어 하늘을 나는 카이도는 군함이 다가와도 술잔을 놓지 않습니다. 스스로 죽을 자리를 찾아다닌다는 사내의 눈에 오랜만에 흥미가 떠오릅니다.",
 bigmom:"과자 향이 나는 바람 너머로 빅맘의 노래가 들려옵니다. 구름과 불꽃이 그의 손짓에 따라 움직이고, 바다마저 숨을 죽입니다.",
 shanks:"빨간 머리의 샹크스는 한 팔로 칼자루를 짚은 채 뱃머리에 서 있습니다. 그가 내뿜는 기백에 앞줄의 병사 몇이 벌써 무릎을 꿇었습니다.",
 teach:"검은수염은 하늘이 떠나갈 듯 웃으며 양손을 펼칩니다. 한 손에는 모든 것을 삼키는 어둠이, 다른 손에는 세상을 흔드는 힘이 모입니다.",
 luffy:"밀짚모자를 쓴 루피가 뱃머리에서 환하게 웃습니다. 심장이 북처럼 울리는 소리가 여기까지 들리고, 그의 머리카락이 하얗게 물들기 시작합니다.",
 whitebeard:"흰수염은 의자에서 일어서며 거대한 무기를 바닥에 내리꽂습니다. 그 한 번에 바다가 기울고 군함들이 종잇조각처럼 흔들립니다.",
 buggy:"버기는 수많은 부하 뒤에서 큰소리를 치고 있습니다. 정작 무릎은 떨리는데, 부하들은 그것마저 여유라며 환호합니다.",
 mihawk:"미호크는 작은 배에 홀로 앉아 검은 칼을 무릎에 올려놓고 있습니다. 당신의 군함을 보고도 책장을 한 장 더 넘긴 뒤에야 일어섭니다.",
 crocodile:"크로커다일이 시가 연기를 뱉자 갑판 위로 모래가 흘러듭니다. 정부의 개는 이제 지긋지긋하다며 갈고리를 천천히 들어 올립니다.",
 hancock:"핸콕은 뱀 위에 앉아 턱을 높이 들고 당신을 내려다봅니다. 눈이 마주친 병사들은 벌써 돌이 되어 갑판에 굳어 있습니다.",
};
const PREP=" 해안은 이미 비웠고, 뒤에는 대장들의 함대가 늘어서 있습니다. 병사들은 홀로 나설지 함께 칠지 당신의 신호만 기다립니다.";
function reward(x,id,alone){
 const f=FOES[id],s=state(x),n=()=>Object.keys(s.won).filter(k=>FOES[k]?.emperor).length;
 s.won[id]=x.age;
 x.reputation+=alone?(f.emperor?20:12):(f.emperor?12:7);if(!alone)x.relationship+=5;
 gainStanding(4);shiftWorld("piratePower",-1);
 if(alone)mem("원수의 이름으로 꺾은 "+f.name);
 if(!alone&&x.flags.navyLastCommandVictoryAge!==x.age){x.flags.navyLastCommandVictoryAge=x.age;x.flags.navyCommandVictories=(x.flags.navyCommandVictories||0)+1;}
 addNews("해군 원수 "+x.name+", "+f.crew+"의 "+f.name+(alone?eul(f.name)+" 홀로 격파":" 함대전에서 격파"));
 log(f.name+eul(f.name)+" 쓰러뜨리고 토벌 명부에서 이름을 지움");
 if(f.emperor)achieve("사황 "+f.name+eul(f.name)+" 꺾은 원수");
 if(f.emperor&&n()===3){achieve("사황의 시대를 흔든 원수");if(!x.flags.epithet)x.flags.epithet="황제 사냥꾼";}
}
function duelScene(id){
 const f=FOES[id],ok=()=>ready(P())&&read(P()).won?.[id]===undefined&&meets(P(),id);
 if(!f||!ok())return null;
 const times=read(P()).again?.[id]||0;
 const fight=alone=>()=>{
  const x=P();if(!ok())return;
  const won=battle({foe:f.name,base:f.base,extra:alone?0:.15,minChance:floorOf(id,alone),loseHp:f.emperor?[18,34]:[14,28],
   death:{type:f.name+wa(f.name)+"의 결전",detail:"해군 원수로서 "+f.name+"에게 직접 도전했다가 치명상을 입었습니다. 병사들은 마지막까지 물러서지 않은 원수에게 경례를 올렸습니다."}});
  const s=state(x);s.duelAge=x.age;
  if(won)reward(x,id,alone);
  else{s.again[id]=times+1;x.reputation-=4;if(!alone)x.relationship-=4;log(f.name+"에게 패하고 본부로 물러남");}
 };
 const eve=EVE[id]||f.crew+"의 "+f.name+ga(f.name)+" 깃발 아래에서 당신을 기다리고 있습니다. 원수가 직접 왔다는 말에 부하들의 웃음이 뚝 그칩니다.";
 return {key:"nvh_duel_"+id,title:f.name+wa(f.name)+"의 결전",essential:true,major:true,cooldown:0,minAge:18,sdFoeName:f.name,randomFoe:f.name,callbackValid:ok,
  body:(times?"지난 패배를 갚을 날이 왔습니다. ":"")+eve+PREP,
  choices:[
   {title:"홀로 나아가 승부한다",desc:"이름은 크게 남지만 지켜 줄 이가 없다"+pct(id,0,floorOf(id,true)),_keep:true,impact:DEADLY,_pe:{traits:["용기"]},run:fight(true)},
   {title:"대장들과 함께 친다",desc:"승산은 높지만 영광과 책임을 나눈다"+pct(id,.15,floorOf(id,false)),_keep:true,impact:DEADLY,_pe:{traits:["신중"]},run:fight(false)},
   {title:"군함을 돌린다",desc:"목숨은 지키지만 병사들이 실망한다",_keep:true,_noTrait:true,impact:[["▼ 관계","down"],["▼ 명성","down"]],run:()=>{const x=P();if(!ok())return;x.relationship-=2;x.reputation-=2;log(f.name+" 앞에서 군함을 돌림");}}]};
}

function restore(key){
 const x=P(),k=String(key);let m;
 if(k==="nvh_list")return listScene();
 if((m=/^nvh_tier_(\w+)$/.exec(k)))return tierScene(m[1]);
 if((m=/^nvh_duel_(\w+)$/.exec(k)))return duelScene(m[1]);
 m=/^nvh_hunt_([a-z]+)(_again)?$/.exec(k);
 return m&&open(x,m[1])&&rematch(x,m[1])===!!m[2]?huntScene(m[1]):null;
}
/* 꿈과 평판 상자 한 줄 */
function summary(x=P()){
 const s=read(x),won=Object.keys(s.won||{}).map(id=>FOES[id]?.name).filter(Boolean);
 if(!chief(x)&&!won.length)return "";
 return "토벌 명부: "+(won.length?won.join(" · ")+" 격파":"아직 꺾은 상대 없음")+(chief(x)?" · 남은 상대 "+targets(x).length+"명":"");
}
if(typeof buildExtraScenes==="function"){
 const old=buildExtraScenes;
 buildExtraScenes=function(){const r=old.apply(this,arguments);try{const s=offer();if(s&&!scenes.some(q=>q?.key===s.key))scenes.push(s);}catch(e){console.warn("Navy hunts",e);}return r;};
}
root.NavyHunts={FOES,HUNTS,TIERS,EVE,odds,open,offer,huntScene,listScene,tierScene,duelScene,floorOf,targets,blockReason,visible,restore,summary};
})(globalThis);
