// Native story route. Scene definitions are pure so reopening a save never grants rewards.
globalThis.ShanksStory=(()=>{
const moves=['먼저 파고든다','칼을 흘려 반격한다','헛손질로 반격을 유도한다']
function youth(h){
const scenes=[
[0,'웨스트 블루','붉은 머리의 아기',null,'눈을 뜨면 천장이 천천히 기울었다. 요람 한쪽에 매달린 작은 방울이 굴러와 뺨에 닿았다. 바깥에서 누군가 내 이름을 불렀다.\n\n“샹크스.”',
['소리가 나는 쪽으로 손을 뻗는다','커다란 손가락 하나가 내 손에 꼭 잡혔다.'],['눈을 감고 파도 소리를 듣는다','파도가 한 번, 방울이 두 번. 어느새 잠이 들었다.']],
[1,'갓 밸리를 떠난 배','열어 보니, 아기였다','roger_young','보물상자 안에서 재채기 소리가 났다. 뚜껑을 열어 본 로저의 얼굴 위로 작은 두 손이 올라왔다.\n\n“레일리, 이 녀석 금화보다 무겁다!”\n“그럼 네가 밤새 안고 있어.”',
['로저의 콧수염을 잡아당긴다','선장이 비명을 질렀다. 그날 처음으로 갑판에 웃음소리가 돌아왔다.'],['로저의 가슴에 얼굴을 묻는다','로저는 내가 깰까 봐 아침까지 같은 자세로 앉아 있었다.']],
[3,'로저 해적단 · 식당','내 자리는 어디야?','gaban','키가 작아서 식탁 위가 안 보였다. 가반이 빈 나무 상자를 하나 끌고 왔다.\n“네가 우리 배에 타고 온 거다. 꽤 좋은 의자지?”\n뚜껑 안쪽엔 내 키를 잰 금이 두 줄 그어져 있었다.',
['올해 키도 재 달라고 한다','가반은 내 발뒤꿈치를 꾹 눌렀다. “까치발은 반칙이다.”'],['상자 안에 내 그릇을 챙겨 둔다','밤참을 숨겨 둔 선원들이 줄줄이 찾아왔다. 내게도 한 몫이 생겼다.']],
[6,'로저 해적단 · 갑판','견습 둘에 대걸레 하나','buggy','“난 망을 볼 테니까 네가 다 닦아.”\n버기가 벌써 돛대 중간까지 올라가 있었다. 저 위에선 오늘 처음으로 겨울섬이 보일 텐데.',
['절반씩 교대하자고 외친다','갑판 한가운데 선을 그었다. 버기는 내 차례가 되자 망원경을 아래로 내려보냈다.'],['대걸레를 들고 따라 올라간다','둘이 나란히 첫눈을 봤다. 내려오니 레일리가 대걸레를 하나 더 구해 놨다.']],
[8,'겨울섬 앞바다','첫 야간 당직','rayleigh','밤새 배 왼쪽에서 딱, 딱 소리가 났다. 버기는 물귀신이라며 내 소매를 붙들었다. 당직을 넘겨받을 레일리가 오기까지 한 시간이나 남았다.',
['버기에게 등불을 맡기고 뱃전을 살핀다','풀린 밧줄 끝에 쇠고리가 매달려 있었다. 버기가 비춰 준 덕에 묶을 수 있었다.'],['레일리를 깨우러 간다','레일리는 풀린 밧줄을 묶고 나서 내게 매듭을 세 번 풀었다 다시 묶게 했다.']],
[9,'로저 해적단 · 아침 훈련','레일리의 목검','rayleigh','열 번을 덤벼도 내 칼은 허공을 갈랐다. 레일리는 아직 아침 커피도 내려놓지 않았다.\n“샹크스, 내가 움직이기 전에 넌 벌써 눈을 감더구나.”',
['칼끝 대신 앞발을 본다','발뒤꿈치가 뜨자마자 비켜섰다. 처음으로 목검이 내 어깨를 스쳤을 뿐이었다.'],['일부러 어깨를 크게 움직여 본다','레일리가 먼저 검을 들었다. 빈틈을 찌르자 커피가 한 방울 튀었다.']],
[10,'항구의 시장','모자 안쪽의 바느질','roger','심부름을 마치고 돌아오던 길에 바람이 내 밀짚모자를 낚아챘다. 생선 좌판 밑에서 겨우 찾아냈지만 챙이 길게 찢어졌다. 선장에게 받은 건데.',
['서툴러도 직접 꿰맨다','한 땀마다 간격이 제멋대로였다. 로저가 모자를 뒤집어 보더니 자기 솜씨보다 낫다고 했다.'],['로저에게 들고 간다','로저는 빨간 실을 꺼냈다. 바로 옆에 똑같은 실로 기운 자국이 이미 세 군데나 있었다.']],
[12,'흰 수염 해적단과의 조우','사흘 만의 저녁밥','buggy','사흘을 싸운 두 해적단이 오늘은 한솥에 밥을 지었다. 버기는 상대 배의 견습 하나가 사흘 동안 한숨도 자지 않았다며 내 옆구리를 찔렀다.\n“그럼 넌 사흘 내내 걔만 봤냐?”',
['버기와 번갈아 망을 본다','내가 눈을 떴을 땐 버기도 옆에서 코를 골고 있었다. 우리 둘 위에 선장의 외투가 덮여 있었다.'],['상대 배에 빈 그릇 두 개를 들고 간다','돌아올 때는 양손에 고기가 수북했다. 버기는 어느 쪽이 내 몫인지부터 물었다.']],
[13,'오로 잭슨호 · 마지막 항해','항해일지의 빈칸','roger','오뎅이 베껴 온 글자 옆에 섬 이름이 하나씩 채워졌다. 버기와 나는 맨 마지막 칸에 누가 먼저 이름을 적을지 내기를 걸었다.\n“먼저 내린 놈이 쓰는 거다. 약속해!”',
['버기와 새끼손가락을 건다','버기가 잉크를 묻혀 찍었다. 내 손가락 자국도 그 옆에 남았다.'],['둘이 쓸 자리를 반씩 나눈다','한가운데 선을 긋자 버기가 자기 쪽이 좁다며 한참을 투덜댔다.']],
[13,'마지막 섬으로 떠나는 날','둘이 남은 항구','buggy','버기의 이마가 불덩이였다. 선장이 출항을 명령하자 녀석이 이불 속에서 내 가방을 밀어냈다.\n“가라니까. 나중에 네가 다 말해 주면 되잖아.”\n나는 가방을 풀고 물수건을 짰다.',
['“우리 배로 가면 되지.”','버기는 한참 말이 없었다. 그러더니 선장은 자기가 하겠다고 했다.'],['항해일지를 펴서 빈칸을 보여 준다','“내기는 아직 안 끝났어.” 버기는 일지를 베개 밑에 넣고서야 잠들었다.']],
[14,'로저 해적단 · 귀환','선장이 돌아온 날','roger','선원들은 마지막 섬에서 얼마나 웃었는지 앞다퉈 얘기했다. 나는 선장이 혼자가 될 때까지 기다렸다.\n\n오랫동안 묻고 싶었던 걸 물었다. 대답은 짧았다. 눈물이 멈추지 않아 모자를 푹 눌러썼다.',
['선장 곁에 조금 더 앉아 있는다','로저는 내가 진정될 때까지 난간에 기대 서 있었다.'],['버기가 기다리는 선실로 간다','버기는 아무것도 묻지 않고 침대 한쪽을 비워 줬다.']],
[14,'오로 잭슨호 · 해산','마지막으로 배에서 내릴 것','gaban','한 명씩 짐을 챙겨 배를 내렸다. 식당엔 오래된 상자가 하나 남았다. '+(h[2]?'뚜껑을 열자 어릴 적 쓰던 그릇이 굴러 나왔다.':'뚜껑 안쪽에 그어진 열세 개의 금. 맨 아래 두 줄은 내 무릎에도 못 미쳤다.'),
['가반에게 상자를 같이 들어 달라고 한다','가반이 웃었다. “처음엔 너까지 넣고 한 손으로 들었는데 말이야.”'],['상자에 내 이름을 새겨 둔다','그 아래에 가반이 작은 글씨로 덧붙였다. ‘로저 해적단 견습 선원.’']],
[15,'로그 타운','비가 쏟아진 광장','buggy','로저 선장의 처형이 끝났다. 사람들이 바다를 향해 뛰어가는 동안 버기와 나는 한참을 움직이지 못했다.\n“버기, 나랑 같이 가자. 마지막 섬은 지금 당장 갈 생각이 없어.”',
['버기에게 내 배의 첫 동료가 되어 달라고 한다','“내가 왜 네 부하냐!” 버기는 소매로 눈을 훔치며 골목 너머로 사라졌다.'],['둘이 쓰던 일지를 건넨다','“네가 갖고 있어. 먼저 도착했다고 혼자 써 버리면 죽는다.” 버기는 끝내 일지를 받지 않았다.']],
[17,'첫 동료를 찾아서','선장이라고 불린 날',null,'부두에 묶인 작은 배에 짐을 싣고 있는데 키 큰 남자가 다가왔다.\n“벤 베크맨이다. 선장은 어디 있지?”\n나는 뒤를 돌아봤다. 늘 그 자리에 서 있던 사람이 없었다.\n\n“……아, 그게 나구나.”',
['빈 자리를 가리키며 함께 타자고 한다','베크맨이 밧줄을 풀었다. 처음으로 내 명령에 배가 움직였다.']],
[21,'어느 항구 마을 · 술집','마지막 한 병','mihawk','쌀쌀한 바람이 문틈으로 훅 들어왔다. 해적들의 노랫소리에 묻힐까 봐 빈 병을 높이 들고 소리쳤다.\n\n“주인장, 이걸로 한 병 더!”\n\n바로 옆에서 검은 모자를 쓴 사내가 같은 술을 주문했다. 주인장이 선반을 더듬더니 우리 사이에 딱 한 병을 내려놨다.',
['“내가 조금 빨랐지?”','대답 대신 노란 눈이 나를 쏘아봤다.'],['웃으며 병을 양보한다','“자, 자네가 마셔.” 그런데 이 친구, 왜 이렇게 무섭게 노려봐?']],
[21,'샹크스의 기억','내가 양보하려고 했다니까?','mihawk','등 뒤에서 누가 “저거 빨간 머리 거잖아!” 하고 외쳤다. 술집이 떠나가라 웃음이 터졌다.\n\n남이 술 한 병 양보하겠다는데 뭐가 그리 웃긴지. 내가 웃으며 병을 건네자 검은 모자의 사내가 그대로 술병을 베어 버렸다!',
['“잠깐. 원숭이 얘기는 왜 빼지?”','미호크가 잔을 내려놓았다.']],
[21,'미호크의 기억 · 같은 순간','손님들이 가리킨 것','mihawk','내가 먼저 주문했다. 그 뒤에 잔뜩 취한 빨간 머리가 같은 술을 달라고 했지.\n\n술값을 내려는데 다리가 따뜻해지더군. 내려다보니 웬 원숭이가 내 다리에 오줌을 누고 있었다.\n\n“저거 빨간 머리 거잖아!”\n\n손님들이 가리킨 건 원숭이였다. 놈은 웃으면서 내게 술병을 내밀었지.',
['미호크의 다음 말을 듣는다','“술병부터 벴다. 다음은 그 원숭이 차례였지.”']],
[21,'술집 · 샹크스 시점','웃음이 멎은 순간','mihawk','두 동강 난 술병이 아직 바닥에 닿기도 전이었다. 검끝이 내 발치의 원숭이를 향했다.\n\n나는 웃음을 거두고 칼을 뽑았다. 맞부딪친 두 칼 사이로 술이 쏟아졌다.\n\n“……이제야 제대로 눈을 맞추는군, 빨간 머리.”',
['원숭이를 등 뒤로 밀어내고 칼을 맞댄다',h[5]?'레일리에게 써먹었던 헛동작이 떠올랐다. 반격을 기다린다면 먼저 속여 보자.':'레일리에게 배운 대로 앞발을 봤다. 먼저 들어오는 칼은 흘려서 받아친다.']]
]

return scenes
}
function later(s,i){
 const m=s.notes,drawn=1
 const choice=(title,body,options,id)=>[title,body,options,id]
 switch(i){
case 1:return choice('배 밑의 밀항자','배 밑에 작은 뗏목이 매달려 있었다. 항구에서 늘 혼자 놀던 미루였다.\n“난 선장이 될 거야. 근데 아무도 내 배에 안 타.”',[
['“그럼 내가 첫 선원이다.”','미루의 첫 명령은 내게 노를 저으라는 거였다. 녀석은 앞에서 물을 퍼냈다.'],
['“어디로 갈 건데?”','미루가 모래 위에 지도를 그렸다. 해가 질 때쯤 동네 아이가 셋이나 둘러앉았다.']])
case 2:return choice('등대지기의 아들','렌은 내 결투를 나무칼로 따라 했다. “나도 해적이 되면 매의 눈이랑 싸울 수 있어?”\n그때 안개 속에서 낚싯배의 종이 울렸다.',[
['함께 등대에 올라 뱃길을 비춘다','렌은 밤새 신호를 보냈다. “검 하나 안 뽑고 배 다섯 척을 움직였어!”'],
['나무칼로 계류 밧줄 푸는 법을 보여 준다','렌은 작은 배를 끌고 나가 아버지와 함께 낚싯배를 예인했다.']])
case 4:return choice('후샤 마을 · 선장의 자격','루피가 빈 술통 위에 올라가 외쳤다. “샹크스! 나도 선장이야. 명령해 봐!”\n“선장한테 누가 명령을 하냐?”\n녀석은 한참 고민하더니 술통에서 내려왔다.',[
['루피에게 오늘 잔치를 맡긴다','고기는 금방 동났다. 루피는 뒤늦게 온 선원에게 자기 접시를 내밀었다.'],
['미호크에게 진 이야기를 들려준다'.replace('진',s.w===2-drawn?'이긴':'진'),'루피는 승부보다 돌아오는 길에 둘이 무슨 얘기를 했는지 더 궁금해했다.']],'luffy')
case 5:return choice('빈 소매와 밀짚모자','왼팔을 잃은 뒤, 마을을 떠나는 날이 왔다. 루피는 오늘따라 배에 태워 달라는 말을 하지 않았다. 나는 모자를 벗었다. '+(s.youth[6]?'선장이 빨간 실로 기워 준 자리':'삐뚤빼뚤한 내 바느질 자국')+'를 엄지로 한 번 쓸고, 녀석의 머리에 눌러 줬다.',[
['“다음엔 네 동료들을 소개해 줘.”','루피는 손가락을 하나씩 접으며 함께 떠날 사람들을 꼽았다.'],
['“언젠가 네 배에 날 초대해라.”','“그때는 내가 선장이니까 내 말 들어야 돼!” 부두가 멀어져도 목소리가 들렸다.']],'luffy')
case 6:return choice('찾아오지 않는 남자','몇 해 만에 미호크가 찾아왔다. 검 대신 루피의 수배서를 내밀었다.\n“이 꼬마 때문에 네 왼팔을 걸었나?”\n“그런데 넌 왜 그 꼬마 소식을 들고 여기까지 왔지?”',[
['술잔을 건네고 함께 신문을 펼친다','다른 두 아이의 소식도 같은 면에 실려 있었다.'],
['“내가 뭘 걸었는지 직접 보러 가자.”','미호크는 못 이기는 척 내 배에 올랐다.']],'mihawk')
case 7:return choice('세 척의 해적선',(m[1]?'미루가 어릴 적 그린 항로를 개척했다. 첫 선원은 그날 모래밭에 앉았던 세 아이였다.':'미루의 배에는 신입이 하루 동안 선장을 맡는 전통이 생겼다. 내 이름이 첫 장에 적혀 있었다.')+'\n\n'+(m[2]?'렌의 해적단은 좌초한 배를 끌어내고 수고비로 잔치를 요구했다.':'렌은 등대 신호로 해군의 포위망에서 해적선 다섯 척을 빼냈다.')+'\n\n'+(m[5]?'루피가 보낸 초대장엔 배 그림과 큼지막한 내 자리만 있었다.':'루피의 동료들 수배서를 늘어놓으니 탁자가 비좁았다.')+'\n\n“셋 다 널 닮았군. 남의 계획을 망치는 데 소질이 있어.”',[
['“그럼 네 계획도 좀 망쳐 볼까?” · 재결투 IF','미호크가 천천히 자리에서 일어났다.'],
['검을 내려놓고 세 선장의 출항을 지켜본다','미호크는 술잔으로 내 잔을 툭 쳤다. “오늘 승부는 저 녀석들이 가져갔군.”']],'mihawk')

 }
}
const route=[0,1,2,3,4,5,'train',6,7,8,9,10,11,12,13,'deck',14,15,16,17,'d0','d1','d2','draw','m','r','rest','fight','l','arm','hat','news','three','if','end']
const ages=[0,1,3,6,8,9,9,10,12,13,13,14,14,15,17,19,21,21,21,21,21,21,21,21,22,23,24,25,27,27,27,37,39,39,39]
const places={0:'이르시아 왕국',1:'갓 밸리',2:'신세계 근해',4:'드럼섬',6:'워터 세븐',7:'신세계 근해',9:'샤본디 제도',12:'로그타운',13:'후샤 마을',14:'로그타운',m:'워터 세븐',r:'샤본디 제도',fight:'신세계 근해',l:'후샤 마을',news:'신세계 근해',three:'엘바프'}
function createAdapter(A){
const clamp=(v,min=0,max=100)=>Math.max(min,Math.min(max,v))
const state=P=>P.story,active=P=>P.npcs.filter(x=>x.alive&&x.storyCrew&&!x.storyAway)
 function effects(P,e={}){const s=state(P);for(const [k,v] of Object.entries(e)){if(["unity","harald","loki","family","will"].includes(k)){s[k]=clamp(s[k]+v);continue;}if(k==="sword"){P.kid.skills.검술=clamp((P.kid.skills.검술||0)+v);continue;}if(k==="martial"){P.kid.skills.무투술=clamp((P.kid.skills.무투술||0)+v);continue;}if(["arm","obs","king"].includes(k)){const h={arm:"무장색",obs:"견문색",king:"패왕색"}[k];P.hakiLv[h]=clamp((P.hakiLv[h]||0)+v);continue;}const key=k==="bond"?"relationship":k;P[key]=clamp((P[key]||0)+v,key==="health"?1:0,["money","bounty"].includes(key)?1e12:100);if(k==="bond")for(const x of active(P))x.rel=clamp(x.rel+v);if(k==="bounty")P.bountyIssued=true;}}
 function unlock(P){const add=x=>{if(!P.abilities.includes(x))P.abilities.push(x);};const sword=P.kid?.skills?.검술||0,h=P.hakiLv||{};if(sword>=20)add("비참격");if(sword>=35&&h.무장색>=20)add("무장색 검술");if(h.무장색>=40){P.flags.ryuo=true;add("무장색: 류오");}if(h.견문색>=40){P.flags.foresight=true;add("견문색: 미래 예지");}if(h.패왕색>=35&&sword>=35){P.flags.conqCoat=true;add("패휘감");add("패왕색 검격");}if(P.fruit&&sword>=35)add("열매 검술");}
function fixIdentity(P){Object.assign(P,{name:'샹크스',canonId:'shanks',race:'인간',gender:'남성'})}
 function initialize(P){P.flags||={};P.story={version:2,mode:"shanks",index:0,attempts:0,w:0,loss:0,draw:0,notes:[],youth:[],ifHistory:[],worldState:{events:{},characters:{},companions:{}}};fixIdentity(P);P.flags.storyMode=true;P.flags.shanksStory=true;P.flags.rankingChallenge=false;P.flags.storySwordIF=false;P.birthYear=1485;P.age=0;P.ageBand="아동기";P.family="출생의 비밀";P.parents="로저 해적단에서 성장";P.parentProfile={occupation:"미상",rank:"미상",wealth:"미상"};Object.assign(P,{status:"민간인",job:"아이",careerTrack:null,rankTitle:"",rankLevel:0,focus:"운동",health:90,happiness:65,knowledge:10,relationship:35,combat:1,money:0,bounty:0,bountyIssued:false,fruit:null,fruitCount:0,fruitMastery:0,npcs:[],haki:["무장색","견문색","패왕색"],hakiLv:{"무장색":0,"견문색":0,"패왕색":0},abilities:[],canonSeen:{},crew:null,ship:null,vessel:null});P.kid||={skills:{},memories:[]};P.kid.skills||={};P.kid.skills.검술=0;A.place(P,places[0]);P.birthPlace=P.place;}
function valid(P){const s=P.story;return s?.mode==='shanks'&&s.version===2&&P.canonId==='shanks'&&Number.isInteger(s.index)&&s.index>=0&&s.index<=route.length&&Array.isArray(s.notes)&&Array.isArray(s.youth)&&Array.isArray(s.ifHistory)}
function join(P,name,canonId,age,power,job='해적'){
 if(!P.npcs.some(x=>x.canonId===canonId))A.join(P,name,{canonId,age,power,job})
 const member=P.npcs.find(x=>x.canonId===canonId);if(member)member.partyName=P.crew
 if(P.vessel)P.vessel.crew=1+active(P).length
}
function prepare(P){
 const s=P.story;if(!s||s.pendingBattleResult||s.ending||s.ready===s.index)return
 const k=route[s.index],age=ages[s.index],delta=age-P.age
 for(const x of P.npcs)x.age+=delta
 P.age=age;P.ageBand=age<13?'아동기':age<17?'청소년기':'성인기'
 if(places[k]&&P.place.name!==places[k])A.place(P,places[k])
 if(k===1){P.crew='로저 해적단';A.ship(P,'오로 잭슨호');P.vessel.cap=30
 join(P,'골 D. 로저','roger',39,99,'선장');join(P,'실버즈 레일리','rayleigh',40,96,'부선장');join(P,'스코퍼 가반','gaban',40,94)}
 if(k===3){P.job='견습 선원';P.rankTitle='견습';join(P,'버기','buggy',6,6,'견습 선원')}
 if(k===12){for(const x of active(P)){x.storyAway=true;x.mapFollow=false;x.storyCrew=false;x.isCrewCompanion=false;x.partyName="";P.flags.crewCompanions=(P.flags.crewCompanions||[]).filter(id=>id!==x.id);if(x.canonId==='roger')x.alive=false}P.crew=null;P.rankTitle='';P.job='무직';A.ship(P,'없음')}
 if(k===13){A.rocksCareer(P);P.flags.ownCrew=true;P.flags.storySwordIF=true;P.crew='빨간 머리 해적단';A.ship(P,'레드 포스호');P.vessel.cap=30;join(P,'벤 베크맨','beckman',28,82,'부선장')}
 if(k==='deck'){join(P,'야솝','yasopp',27,78,'저격수');join(P,'럭키 루','roux',15,73,'전투원')}
 if(delta>0){effects(P,{health:delta*4,combat:Math.min(delta,4)*2,...(age>=9?{sword:Math.min(delta,4)*2}:{}),...(age>=17?{arm:4,obs:4,king:4}:{})});unlock(P)}
 s.ready=s.index
}

function current(P){
 const s=P.story;if(!s||s.ending)return null
 const k=route[s.index],id='shanks_'+k
 let title,body,options,sdId,battle,episode=P.crew||'샹크스의 항해'
 if(typeof k==='number'){
  const row=youth(s.youth)[k];[,episode,title,sdId,body,...options]=row
 }else if(['train','deck','rest'].includes(k)){
  title='자유시간 · '+(k==='train'?'견습의 하루':'갑판 위의 하루')
  body='다음 항구까지 바람이 잔잔하다. 남는 시간을 어떻게 쓸까?'
  options=[['검술 수련','검술 +6 · 전투력 +3',{sword:6,combat:3}],['동료들과 시간 보내기','동료 관계 +6 · 행복 +5',{bond:6,happiness:5}],['휴식','건강 +15',{health:15}]]
  if(k!=='train')options.push(['패기 수련','무장색 · 견문색 · 패왕색 +5',{arm:5,obs:5,king:5}])
 }else if(/^d\d$/.test(k)){
  const day=+k[1],enemy=[0,2,1][day]
  title='첫 결투 '+(day+1)+'일째 · '+['술집 문턱','항구의 새벽','세 번째 밤'][day]
  body=['손님들이 탁자를 치우기도 전에 검은 칼날이 눈앞까지 들어왔다. 미호크가 앞발에 힘을 싣는다.','밤새 싸우다 보니 어느새 부둣가였다. 어깨가 움직였다. 그런데 발은 그대로다.','검이 무겁다. 녀석도 숨이 거칠어졌다. 미호크가 칼날을 비스듬히 세운 채 나를 기다린다.'][day]
  sdId='mihawk'
  options=moves.map((m,j)=>{const result=(j-enemy+3)%3;return [m,['칼날이 맞물렸다. 한 치도 밀리지 않았다.','모자챙이 살짝 갈라졌다. 빈틈을 잡았다.','수를 읽혔다. 코트 자락이 날아갔다.'][result],{sword:2,combat:result===1?3:1}]})
 }else if(k==='draw'){
  title='사흘 밤낮, 그리고 빈 병';sdId='mihawk'
  body='나흘째 아침, 둘 다 칼을 거두었다. 끝내 승부는 나지 않았다.\n\n“다음에 만나면 마저 하자고. 술은 내가 사지.”\n“그땐 원숭이는 두고 와라.”\n\n그 뒤로 우리는 바다에서 마주칠 때마다 검을 뽑았다.'
 }else if(k==='fight'||k==='if'){
  title=k==='fight'?'무풍지대의 재대결':'IF · 다시 뽑은 흑도'
  body=k==='fight'?'“이번에도 사흘씩이나 걸릴까?” 미호크는 대답 대신 검을 세웠다. 내 마지막 수를 기억하는 눈이다.':'“한 팔로도 그때 그 수를 쓸 수 있나?” 나는 빈 소매를 묶었다. “이번엔 구경꾼도 많으니 제대로 해 봐.”'
  battle={foe:'미호크',level:k==='fight'?75:95,target:k==='fight'?.53:.46,nonlethal:true}
  options=[['미호크와 결투한다','']]
 }else if(k==='arm'){
  title='후샤 마을 · 바다에 빠진 아이';body='파도 사이로 루피의 손이 보였다. 아이를 끌어안고 돌아섰을 때, 내 왼쪽 소매가 물결을 따라 흔들렸다. 울음을 터뜨린 루피를 오른팔로 꼭 안았다.';sdId='luffy'
 }else if(k==='end'){
  title=s.notes[7]?'끝내 두지 않은 마지막 수':s.w>=2?'매의 눈이 쫓는 남자':'다음 결투의 약속'
  body=(s.notes[4]?'루피가 편지에 물었다. “그래서 이번엔 둘이 무슨 얘기 했어?”':'루피의 편지에는 잔치에 늦어도 내 몫은 남겨 두겠다고 쓰여 있었다.')+'\\n\\n답장을 쓰려는데 미호크가 펜을 가져갔다. “다음엔 나도 간다고 써라.”'
  options=[['빨간 머리 해적단과 자유 인생을 이어간다','']]
 }else{
  ;[title,body,options,sdId]=later(s,({m:1,r:2,l:4,hat:5,news:6,three:7})[k])
  if(k==='news')body+='\\n\\n“우리 둘이 싸우면 대개 내가 이겼지?”\\n“5승 5패다. 다음에 결판을 내려 했더니 넌 팔을 잃고 왔더군.”'
 }
 return {id,k,title,episode,body,options,sdId,battle}
}
function advance(P,i=0){
 const s=P.story,n=current(P)
 if(!n||s.pendingBattleResult||P.health<=0||n.options&&!n.options[i])return false
 const k=n.k,o=n.options?.[i]
 s.note=o?.[1]||''
 if(n.battle){
  const won=A.battle(P,n.battle)
  if(won)s.w++;else{s.loss++;P.health=Math.max(10,P.health)}
  s.note=n.title+(won?' · 승리':' · 패배');s.ifHistory.push(s.note)
 }
 if(typeof k==='number'){
  s.youth[k]=i
  if(k===5)effects(P,{combat:5,sword:9})
  if(k===6)P.flags.storyStrawHat=true
  if(k===13){effects(P,{combat:10,sword:10,arm:10,obs:10,king:10,money:500000});P.abilities.push('패왕색 패기')}
 }else if(k==='draw'){s.draw=1;s.ifHistory.push('첫 결투 · 무승부')}
 else if(k==='arm')P.flags.shanksLostArm=true
 else if(k==='hat')P.flags.storyStrawHat=false
 const slot=({m:1,r:2,l:4,hat:5,news:6,three:7})[k]
 if(slot){
  s.notes[slot]=i
  if([1,2,4,5].includes(slot))s.ifHistory.push(n.title+' · '+o[0])
 }
 if(o?.[2])effects(P,o[2])
 if(s.note)A.log?.(s.note)
 unlock(P)
 s.index+=k==='three'&&i===1?2:1
 if(k==='end'){s.ending='adventure';s.title=n.title}
 return true
}
function summary(P){const s=P.story||P.storyHistory;return s?'미호크 직접 대결 · '+s.w+'승 '+s.loss+'패 '+s.draw+'무'+(s.ifHistory.length?'\\n'+s.ifHistory.join('\\n'):''):''}
function scene(P){
 prepare(P);const s=P.story,n=current(P);if(!n||s.pendingBattleResult)return null
 const index=s.index,run=i=>P.story===s&&s.index===index&&advance(P,i)
 const art={arm:'Shanks Arm',hat:'straw hat',l:'luffy',1:'god valley',6:'straw hat'}
 return {key:'story_'+n.id,essential:true,title:n.title,body:(s.note?s.note+'\\n\\n':'')+n.body,
 tags:[art[n.k],n.battle?'battle':null,'island_'+P.place.name].filter(Boolean),
 sdPlayerId:'shanks',sdId:n.sdId,sdFoe:n.battle?'mihawk':null,sdFoeName:n.battle?.foe,
 choices:n.options?.map(([title],i)=>({title,desc:n.battle?A.odds?.(n.battle)||'':n.options[i][2]&&['train','deck','rest'].includes(n.k)?n.options[i][1]:'',impact:[[n.battle?'전략 전투':'스토리 진행',n.battle?'risk':'big']],run:()=>run(i),_romancePriority:true}))||null,autoRun:n.options?undefined:()=>run(0)}
}
function finishStory(P){
 const s=P.story;if(!s?.ending||s.pendingBattleResult||P.health<=0)return false
 P.storyHistory=s;P.flags.storyMode=false;P.flags.endingTitle=s.title
 P.flags.storyFinale={version:2,completed:true,terminal:false,shanks:true,ending:s.ending,title:s.title,settlement:P.place.name}
 delete P.story;A.rocksFinish(P,'free');return true
}
return {initialize,valid,current,prepare,scene,advance,active,fixIdentity,finishStory,ifSummary:summary,
 progress:P=>({episode:current(P)?.episode,region:P.place.sea,percent:Math.round(P.story.index*100/route.length),crew:active(P).length,changes:P.story.ifHistory.length}),
 resumePostWar:()=>false,clampGrowth:()=>{},fatalDefeat:()=>false,defeatInsight:()=>'',battleGrowth:P=>{effects(P,{combat:2,sword:2});return '전투력 +2 · 검술 +2'}}
}
return {createAdapter}
})()
