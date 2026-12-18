// Native story route. Scene definitions are pure so reopening a save never grants rewards.
globalThis.ShanksStory=(()=>{
// Shared text for the native route and the old standalone save viewer.
const moves=['먼저 공격한다','상대의 칼을 흘려 반격한다','빈틈을 보이는 척 유인한다']
const cleanText=value=>String(value??'').replace(/\\+r\\+n|\\+n|\\+r/g,'\n')
function youth(h){
 return [
 [0,'웨스트 블루','태어난 날',null,'아기가 힘차게 울음을 터뜨렸다. 붉은 머리카락을 가진 이 아이의 이름은 샹크스. 아직 아무것도 모르는 작은 아이의 인생이 이제 막 시작되었다.',
 ['자신을 안아 준 사람의 손가락을 움켜쥔다','아이는 작은 손으로 손가락을 꼭 쥐었다.'],['품에 안겨 잠이 든다','울음을 그친 아이는 곧 깊이 잠들었다.']],
 [1,'갓 밸리를 떠난 배','보물상자 속의 아기','roger_young','갓 밸리에서 돌아온 로저 해적단은 배에 실어 온 상자 안에서 울음소리를 들었다. 로저가 조심스럽게 뚜껑을 열자 금은보화 대신 어린 샹크스가 들어 있었다.\n\n“레일리, 이 녀석을 어쩌면 좋지?”\n“이대로 내버려 둘 수는 없잖아. 데리고 가자고.”',
 ['로저의 콧수염을 잡아당긴다','샹크스가 콧수염을 잡자 로저는 아픈 척 소리를 질렀다. 선원들이 그 모습을 보고 웃음을 터뜨렸다.'],['로저의 품에서 눈을 감는다','로저는 잠든 샹크스를 조심스레 안고 선실로 향했다.']],
 [3,'로저 해적단 · 식당','나만의 자리','gaban','어느덧 배 위에서 걷고 말하는 법을 배웠다. 식사 시간이 되면 다른 선원들처럼 식탁에 앉고 싶었지만 아직 의자가 너무 높았다. 가반이 창고에서 튼튼한 나무 상자를 가져왔다.\n\n“이 위에 앉으면 너도 우리랑 같이 먹을 수 있겠지?”',
 ['가반과 함께 상자에 자리를 표시한다','가반이 상자 옆에 이름을 적어 주었다. 이제 식사 시간이 되면 자연스럽게 내 자리를 찾아간다.'],['상자를 내 물건을 보관하는 데도 쓴다','식사를 마친 뒤 빈 상자 안에 작은 그릇과 숟가락을 넣었다. 가반은 배가 흔들려도 물건이 쏟아지지 않도록 뚜껑을 고쳐 주었다.']],
 [6,'로저 해적단 · 갑판','견습 선원 두 명','buggy','버기와 함께 갑판 청소를 맡게 되었다. 그런데 버기가 대걸레를 내려놓고 망루로 달아났다.\n\n“난 저기서 섬이 보이는지 확인할 테니까 넌 청소해!”\n\n저 녀석도 나처럼 배가 처음 도착하는 섬을 보고 싶었던 모양이다.',
 ['청소와 망보기를 번갈아 하자고 제안한다','버기는 잠시 투덜거리다가 내려왔다. 둘은 서둘러 청소를 끝내고 차례대로 망루에 올라갔다.'],['버기를 따라 망루에 올라간다','버기와 함께 멀리 나타난 섬을 구경했다. 하지만 청소를 빼먹은 사실을 알아챈 레일리에게 둘 다 한소리 들었다.']],
 [8,'겨울섬 앞바다','첫 야간 당직','rayleigh','버기와 처음으로 야간 당직을 맡았다. 한밤중에 뱃전에서 규칙적으로 무언가 부딪치는 소리가 들렸다. 버기는 겁에 질려 내 소매를 잡았다.\n\n“샹크스, 저거 귀신 아니겠지?”',
 ['버기에게 등불을 들게 하고 소리의 원인을 살핀다','느슨해진 밧줄 끝의 쇠고리가 파도에 흔들리며 뱃전에 부딪치고 있었다. 버기와 함께 밧줄을 다시 고정하자 소리가 멎었다.'],['레일리를 불러 도움을 청한다','레일리는 풀린 밧줄을 발견하고 견습 둘에게 매듭을 단단히 묶는 법을 가르쳐 주었다.']],
 [9,'로저 해적단 · 아침 훈련','레일리의 가르침','rayleigh','레일리에게 목검을 휘둘렀지만 매번 쉽게 피하고 반격해 왔다. 힘이 부족해서라고 생각했는데, 레일리는 고개를 저었다.\n\n“검만 보지 마라. 상대의 몸이 어떻게 움직이는지 먼저 살펴봐.”',
 ['상대의 발과 자세에 집중한다','레일리가 움직이기 직전 체중을 옮기는 모습을 포착했다. 이번에는 반격을 피하고 자세를 유지할 수 있었다.'],['공격하는 척 상대의 반응을 살핀다','방심한 척 검을 내밀자 레일리가 반격하려 했다. 그 순간 검의 방향을 바꾸어 처음으로 그의 방어를 흔들었다.']],
 [10,'항구의 시장','밀짚모자를 고치는 날','roger','로저에게 받은 밀짚모자를 쓰고 심부름을 나갔다. 그런데 갑자기 불어온 바람에 모자가 날아가 나무 상자에 걸렸다. 겨우 되찾았지만 모자챙이 찢어져 버렸다.',
 ['서툴러도 직접 모자를 꿰맨다','몇 차례 실을 풀고 다시 꿰맨 끝에 모자를 고쳤다. 로저는 삐뚤빼뚤한 바느질을 보고도 잘했다며 웃었다.'],['로저에게 모자를 고쳐 달라고 부탁한다','로저는 빨간 실을 꺼내 찢어진 곳을 꿰매 주었다. 오래도록 쓰고 다닐 수 있도록 잘 챙기라고 당부했다.']],
 [12,'흰 수염 해적단과의 조우','적에서 잔치 손님으로','buggy','로저 해적단과 흰 수염 해적단의 싸움이 끝났다. 조금 전까지만 해도 서로에게 검을 휘두르던 해적들이 이제는 음식과 술을 나누고 있었다. 버기는 이해할 수 없다며 고개를 갸웃거렸다.',
 ['버기와 함께 선원들의 잔치에 참여한다','둘은 고기를 실컷 먹고 양쪽 해적단이 들려주는 항해 이야기를 들었다. 싸웠던 상대와도 친구가 될 수 있다는 사실이 신기했다.'],['흰 수염 해적단의 견습 선원들에게 인사한다','상대 배의 견습들과 인사를 나누고 음식을 교환했다. 언젠가 각자의 배를 타고 바다에서 마주칠 수 있겠다는 생각이 들었다.']],
 [13,'오로 잭슨호 · 마지막 항해','아직 이름이 없는 섬','roger','오뎅이 해독한 정보를 바탕으로 로저 해적단은 마지막 섬을 향한 길을 찾아냈다. 버기와 함께 항해일지를 들여다보니 아직 채워지지 않은 마지막 페이지가 눈에 띄었다.\n\n“샹크스, 마지막 섬에 먼저 내리는 사람 이름을 여기에 쓰자!”',
 ['버기와 내기를 한다','둘은 새끼손가락을 걸고 약속했다. 버기는 자기가 꼭 먼저 도착할 거라며 의욕을 보였다.'],['둘의 이름을 함께 적자고 한다','마지막 페이지에 샹크스와 버기의 이름을 적을 공간을 마련했다. 버기는 마지못해 동의했다.']],
 [13,'마지막 섬으로 떠나는 날','아픈 친구를 두고 갈 수 없다','buggy','마지막 섬으로 떠나기 직전 버기가 심한 열병에 걸렸다. 선원들은 출항할 채비를 하고 있었지만 버기는 침대에서 일어나지도 못했다.\n\n“샹크스, 나 때문에 남지 마. 넌 가도 된다고!”',
 ['버기 곁에 남아 훗날 자신의 배로 가겠다고 말한다','버기의 이마에 물수건을 올려 주었다. 지금 당장 마지막 섬을 보는 것보다 친구의 곁을 지키는 일이 더 중요했다.'],['항해일지를 보여 주며 함께 가기로 한 약속을 상기시킨다','버기는 비어 있는 마지막 페이지를 바라보다가 조용히 웃었다. 둘은 언젠가 다시 바다로 나갈 날을 기약했다.']],
 [14,'로저 해적단 · 귀환','로저의 귀환','roger','마지막 섬에 다녀온 동료들이 돌아왔다. 그들은 모험의 기억을 나누며 즐거워했지만 로저에게서는 평소와 다른 기색이 느껴졌다.\n\n둘만 남았을 때 조심스럽게 질문했다. 그의 대답을 듣자 눈물이 쏟아졌다.',
 ['로저 곁에 조금 더 머문다','로저는 아무 말 없이 곁에 있어 주었다. 그의 배에서 보낸 시간이 얼마나 소중했는지 새삼 깨달았다.'],['버기를 찾아간다','버기는 울고 있는 내 모습을 보고도 이유를 캐묻지 않았다. 말없이 옆자리를 비워 주었다.']],
 [14,'오로 잭슨호 · 해산','해적단과의 작별','gaban','로저 해적단의 해산이 결정되었다. 선원들이 차례로 떠나는 가운데 식당에 놓여 있던 오래된 나무 상자가 눈에 들어왔다. '+(h[2]?'뚜껑을 열자 어릴 적 쓰던 그릇과 숟가락이 그대로 남아 있었다.':'상자 옆에는 가반이 어린 시절에 적어 준 내 이름이 희미하게 남아 있었다.'),
 ['가반에게 상자를 보여 주며 고맙다고 말한다','가반은 어릴 때부터 참 많이 자랐다며 웃었다. 바다에서 다시 만나자는 인사를 나누었다.'],['상자에 견습 선원이었던 시절의 기억을 남긴다','이름 옆에 로저 해적단의 견습 선원이었다는 글자를 새겼다. 이제 각자의 항해를 시작할 때였다.']],
 [15,'로그 타운','로저가 남긴 시대','buggy','로저의 처형이 끝나자 광장에 모인 사람들은 바다로 나가겠다며 환호했다. 그러나 버기와 나는 선장을 잃었다는 슬픔에 한동안 자리를 떠나지 못했다.\n\n버기에게 함께 해적단을 만들자고 말했다. 마지막 섬에 바로 가기보다는 우리만의 모험을 하고 싶었다.',
 ['버기에게 첫 동료가 되어 달라고 부탁한다','버기는 스스로 선장이 될 거라며 제안을 거절했다. 결국 둘은 각자의 길을 가기로 했다.'],['항해일지를 건네며 언젠가 다시 만나자고 한다','버기는 일지를 내게 돌려주었다. 서로 다른 배를 타더라도 지난 약속까지 잊을 생각은 없었다.']],
 [17,'첫 동료를 찾아서','빨간 머리 해적단의 시작','beckman','로저 선장처럼 자유롭게 바다를 누비기 위해 나만의 해적단을 만들기로 했다. 항구에서 만난 벤 베크맨은 그 계획을 흥미롭게 들었다.\n\n“그래서 네가 만들 해적단은 어떤 곳이지?”',
 ['자유롭게 항해하며 동료를 지키는 해적단이라고 답한다','베크맨은 이야기를 다 듣고 내 제안을 받아들였다. 항해 물자와 모아 둔 50만 베리를 챙겨 새 배에 올랐다.']],
 [21,'어느 항구 마을 · 술집','마지막 남은 술 한 병','mihawk','항구의 술집에서 술을 한 병 더 주문했다. 공교롭게도 옆자리에 앉은 검은 모자의 사내도 같은 술을 찾고 있었다. 주인이 선반에 남은 마지막 병을 우리 사이에 내려놓았다.\n\n“손님, 남은 건 이것뿐입니다.”',
 ['누가 먼저 주문했는지 묻는다','사내는 자신이 먼저 주문했다고 잘라 말했다. 나는 웃으며 병을 바라보았다.'],['사내에게 술병을 양보한다','별일 아니라는 생각에 사내에게 병을 밀어 주었다. 주변 손님들이 갑자기 웃음을 터뜨렸다.']],
 [21,'술집 · 샹크스의 시점','웃음이 터진 이유','mihawk','주변 손님들이 갑자기 빨간 머리라며 소리치고 웃었다. '+(h[14]?'술병을 양보했을 뿐인데 왜 웃는지 알 수 없었다.':'술 한 병을 두고 다투는 모습이 우스웠던 모양이다.')+' 그런데 옆자리의 사내는 조금도 웃지 않았다. 그에게 술병을 건네려는 순간, 사내가 검을 뽑아 병을 두 동강 냈다.',
 ['왜 갑자기 검을 뽑았는지 살핀다','사내의 시선은 내 옆에 있던 작은 원숭이에게 향해 있었다.']],
 [21,'술집 · 미호크의 시점','매의 눈이 본 광경','mihawk','같은 순간, 검은 모자의 사내 미호크는 전혀 다른 광경을 보고 있었다. 술값을 내려던 그의 다리에 원숭이가 오줌을 누고 있었던 것이다.\n\n손님들이 빨간 머리라고 외치며 웃어댄 것도 그 원숭이 때문이었다. 미호크는 자신을 놀리는 것이라 여겼고, 샹크스가 내민 술병을 검으로 잘라 버렸다.',
 ['다시 샹크스의 시점으로 돌아간다','미호크는 원숭이 쪽으로 검을 돌렸다.']],
 [21,'술집 · 샹크스의 시점','검을 뽑은 두 사람','mihawk','미호크가 원숭이에게 검을 겨누었다. 웃어넘길 수 있는 장난이라고 생각했지만 더는 가만히 있을 수 없었다. 재빨리 검을 뽑아 그의 칼을 받아냈다.\n\n미호크 역시 내 검술에 관심을 보였다. 손님들을 다치게 하지 않도록 둘은 술집 밖으로 나왔다.',
 ['미호크에게 제대로 된 결투를 제안한다',h[5]?'레일리에게 배운 속임수를 떠올렸다. 상대가 반격을 노린다면 그 반응을 이용하자.':'레일리의 가르침을 떠올렸다. 미호크의 검뿐 아니라 발과 몸의 움직임을 함께 살피자.']]
 ]
}
function later(s,i){
 const m=s.notes,choice=(title,body,options,id)=>[title,body,options,id]
 switch(i){
 case 1:return choice('워터 세븐 · 뗏목을 고치는 아이','워터 세븐의 손질이 끝난 배를 보러 갔다가 조선소 뒤편에서 열한 살쯤 된 아이를 만났다. 미루는 버려진 판자를 묶어 작은 뗏목을 만들고 있었다. 물에 띄우자마자 밧줄이 느슨해져 판자들이 벌어졌다.\n\n“다들 해적은 무섭다고 하는데, 저는 바다 반대편에 뭐가 있는지 궁금해요. 선장이 되면 친구들이랑 같이 갈 거예요.”\n\n미루는 물에 젖은 종이를 펴 보였다. 가 보고 싶은 섬들과 동료를 모집할 자리까지 그려 놓은 지도였다.',[
 ['뗏목을 함께 고치며 항해의 기본을 알려 준다','미루는 밧줄을 다시 묶고 판자 사이로 물이 들어오는 곳을 찾아냈다. 함께 만든 뗏목은 잔잔한 물 위에서 무사히 떠 있었다.'],
 ['지도를 살펴보고 어떤 선장이 되고 싶은지 묻는다','미루는 친구가 다친다면 보물을 포기해도 좋다고 답했다. 항해를 준비하는 일부터 차근차근 시작하기로 했다.']])
 case 2:return choice('샤본디 제도 · 등대지기의 아들','샤본디 제도의 작은 등대 앞에서 열 살 된 렌이 목검을 휘두르고 있었다. 등대지기인 아버지를 도우면서도 틈만 나면 검을 연습한다고 했다. 내 이름을 알아본 렌은 목검을 내밀었다.\n\n“해적이 되면 강해져야 하잖아요. 저도 누구에게도 지지 않는 검사가 되고 싶어요.”\n\n그때 안개 속에서 어선의 종소리가 들려왔다. 렌의 아버지는 등대 위로 뛰어 올라갔지만 불빛이 희미했다. 렌은 목검을 쥔 채 어디로 가야 할지 망설였다.',[
 ['목검을 내려놓고 렌과 등대에 불을 밝힌다','렌과 함께 등잔을 정비하고 어선에 신호를 보냈다. 어부들이 무사히 돌아오자 렌은 검을 들어야 할 때와 내려놓아야 할 때가 있다는 것을 배웠다.'],
 ['렌에게 밧줄과 구조 장비를 준비하자고 한다','렌은 부두에서 아버지를 도와 구조용 밧줄을 챙겼다. 처음에는 서툴렀지만 마지막 어선이 들어올 때까지 자리를 지켰다.']])
 case 4:return choice('후샤 마을 · 선장의 자격','후샤 마을에 머물던 중 루피가 빈 술통 위로 올라섰다.\n\n“나도 해적단 선장이 될 거야! 나한테도 선장 일을 알려 줘!”\n\n동료를 이끌고 책임지는 일이 얼마나 중요한지 직접 깨닫게 해 주고 싶었다.',[
 ['루피에게 잔치 준비를 맡겨 본다','음식은 금방 동났지만 루피는 늦게 온 선원에게 자기 몫을 내밀었다. 동료를 챙기는 모습을 보니 웃음이 나왔다.'],
 [(s.lastDuelWon??s.w>0)?'미호크와의 결투에서 승리한 이야기를 들려준다':'미호크와 결투하며 배운 점을 이야기한다','루피는 누가 더 강한지도 궁금해했지만, 패배나 실수에도 다시 도전할 수 있다는 이야기를 듣고 눈을 반짝였다.']],'luffy')
 case 5:return choice('밀짚모자를 맡기는 날','루피를 구하다 왼팔을 잃은 뒤, 후샤 마을을 떠날 날이 찾아왔다. 루피는 당장 배에 타겠다는 대신 언젠가 자신만의 해적단을 만들겠다고 말했다.\n\n로저에게 받았던 밀짚모자를 벗었다. '+(s.youth[6]?'선장이 빨간 실로 꿰매 준 흔적':'어릴 적 직접 꿰매 놓은 흔적')+'을 한 번 어루만지고 루피의 머리에 씌워 주었다.',[
 ['훌륭한 동료를 모아 다시 만나자고 약속한다','루피는 반드시 멋진 동료들을 모으겠다고 다짐했다. 그 약속을 믿으며 배에 올랐다.'],
 ['루피가 선장이 된 배에 초대해 달라고 한다','루피는 자기 배가 생기면 꼭 초대하겠다고 외쳤다. 작은 마을이 멀어질 때까지 녀석은 부두에서 손을 흔들었다.']],'luffy')
 case 6:return choice('오랜 라이벌이 가져온 수배서','몇 해 동안 결투를 하지 않았던 미호크가 빨간 머리 해적단을 찾아왔다. 그는 검 대신 루피의 수배서를 내밀었다.\n\n“네가 그 팔을 잃으면서까지 구했다던 녀석인가?”\n“그래. 마침내 바다로 나왔구나.”\n\n한때 자주 겨루던 친구와 잔을 나누고 루피의 첫 모험 이야기를 들었다.',[
 ['미호크에게 술을 권하고 루피의 소식을 축하한다','미호크는 못 이기는 척 잔을 받았다. 어느덧 잔치가 벌어졌고 해적단 전체가 루피의 출항을 축하했다.'],
 ['미호크에게 앞으로 루피의 모험을 지켜보자고 말한다','미호크는 루피가 어떤 해적이 될지 두고 보겠다며 고개를 끄덕였다.']],'mihawk')
 case 7:return choice('바다로 나간 세 사람',(m[1]?'미루는 어린 시절 모래밭에서 그렸던 지도를 따라 자신만의 항로를 개척하고 있다. 그날 함께 모였던 아이들이 이제는 미루의 동료가 되었다.':'미루는 마침내 해적단을 만들어 선장이 되었다. 어린 시절 내가 하루 동안 선원이 되어 주었던 이야기가 동료들 사이에서 유명하다고 한다.')+'\n\n'+(m[2]?'렌은 동료들과 함께 폭풍에 휩쓸린 배를 구조했다는 소식을 전해 왔다.':'렌은 등대에서 배운 항해 지식을 활용해 동료들을 이끌고 험한 바다를 건너고 있다.')+'\n\n'+(m[5]?'루피의 소식까지 들으니 어린 시절 했던 초대 약속이 떠올랐다.':'루피 역시 자신의 동료들과 함께 모험을 이어가고 있다.')+'\n\n어렸던 아이들이 각자의 꿈을 따라 바다로 나아갔다. 곁에 있던 미호크가 그들의 이야기를 듣고 물었다.\n“그럼 넌 이제 뭘 할 생각이지?”',[
 ['미호크에게 다시 결투를 제안한다 · IF','한 팔을 잃은 뒤에도 검술을 계속 갈고닦아 왔다. 미호크는 잠시 고민하다가 오랜만의 결투를 받아들였다.'],
 ['결투 대신 새로운 세대의 항해를 응원한다','미호크와 잔을 부딪쳤다. 다음 시대를 살아갈 해적들의 모험이 이제 막 시작되었다.']],'mihawk')
 }
}
const duelTitles=['첫 번째 승부','새벽의 공방','마지막 공방']
const duelBodies=[
 '미호크와 사람이 없는 해안으로 나왔다. 가볍게 검을 맞대 보았을 뿐인데 강한 힘이 느껴졌다. 미호크가 자세를 낮추고 먼저 공격하려 한다.',
 '결투는 다음 날 새벽까지 이어졌다. 미호크는 어깨를 움직였지만 발은 움직이지 않았다. 그대로 공격할지, 반격을 유도하는 동작일지 판단해야 한다.',
 '사흘째가 되자 두 사람 모두 지쳐 갔다. 미호크는 칼날을 비스듬히 세우고 내 공격을 기다린다. 마지막까지 빈틈을 놓칠 수 없다.'
]
const duelResults=['서로의 칼이 부딪쳤다. 두 사람 모두 물러서지 않았다.','미호크의 빈틈을 파고들어 모자챙을 베었다. 이번 공방에서는 우위를 점했다.','미호크에게 움직임을 읽혔다. 간신히 공격을 피했지만 외투 자락이 잘려 나갔다.']
const stalemateText='사흘 동안 이어진 결투 끝에 두 사람은 검을 거두었다. 어느 쪽도 확실한 승리를 거두지 못했지만, 서로의 실력을 인정하게 되었다.\n\n“다음에 만나면 이번 승부를 마저 내자고.”\n미호크는 짧게 고개를 끄덕였다.\n\n그날 이후 바다에서 마주칠 때마다 서로의 검술을 겨루는 라이벌이 되었다.'
const rematchText='오랜만에 미호크와 바다 한가운데서 마주쳤다. 지금껏 수차례 검을 맞대면서 서로의 버릇을 익혔지만, 아직 끝내지 못한 경쟁이었다.\n\n“오늘은 승부를 내 보자고.”\n미호크가 검을 뽑아 들었다.'
const finalDuelText='왼팔을 잃었다는 이유로 미호크와의 결투는 오랫동안 중단되었다. 그러나 그동안에도 검술을 놓지 않았다. 나는 남은 오른팔로 검을 뽑았다.\n\n“예전과 다르다고 해서 이제 겨룰 수 없는 건 아니잖아.”\n미호크는 한동안 나를 바라보다가 흑도를 꺼내 들었다.'
function endingText(s,skipped=s.notes[7]===1,lastWon=s.lastDuelWon){
 const title=skipped?'새로운 시대를 향해':lastWon?'다시 이뤄 낸 승리':'끝나지 않은 경쟁'
 const result=skipped?'미호크에게 다시 칼을 겨누는 대신 각자의 길을 걷기로 했다. 이제는 바다로 나선 아이들의 모험을 응원하며 나 또한 동료들과 항해를 계속할 것이다.':lastWon?'오랜 공백을 딛고 미호크와의 재결투에서 승리했다. 한 팔을 잃은 뒤에도 계속된 수련이 결실을 맺었다. 서로의 실력을 인정하며 다음에 다시 겨루기로 했다.':'미호크와의 재결투에서 패배했다. 그렇다고 오랫동안 이어진 경쟁이 끝난 것은 아니다. 동료들과 항해하며 다시 검술을 단련하기로 했다.'
 return [title,result+'\n\n'+(s.notes[5]?'루피의 배에 초대받겠다는 오래전 약속도 아직 남아 있다. 언젠가 그 녀석의 배에서 함께 잔을 나눌 날을 기다린다.':'루피가 자신만의 동료들과 함께 바다를 누비는 모습을 다시 만날 날을 기다린다.')]
}
// Route ids are stable. v2 saves stored numeric offsets, so retain the previous table.
const oldRoute=[0,1,2,3,4,5,'train',6,7,8,9,10,11,12,13,'deck',14,15,16,17,'d0','d1','d2','draw','m','r','rest','fight','l','arm','hat','news','three','if','end']
const previousTimeline=[
 [0,0],[1,1],[2,3],[3,6],[4,8],[5,9],['train',9],[6,10],['rogerLesson',11],[7,12],[8,13],[9,13],[10,14],[11,14],[12,15],
 [13,17],['yasopp',18],['roux',19],['deck',19],['firstBounty',20],['griffon',20],[14,21],[15,21],[16,21],[17,21],
 ['d0',21],['d1',21],['d2',21],['draw',21],['m',22],['r',23],['redForce',23],['rest',24],['fight',25],
 ['l',27],['arm',27],['hat',27],['oneArm',28],['newCrew',29],['mentorVisit',30],['protect',31],['emperor',33],['mentorVoyage',34],['kamusari',35],['lateTrain',36],
 ['news',37],['whitebeard',37],['war',37],['youngNews',38],['three',39],['ifPrep',39],['if',39],['ifRetry',39],['ifRematch',39],['end',39]
]
const previousRoute=previousTimeline.map(x=>x[0])
const insertedAfter={
 m:[['mTrial',22]],r:[['rTrial',23]],mentorVisit:[['rReunion',30]],
 mentorVoyage:[['mDeparture',34],['rDeparture',35]],lateTrain:[['mLetter',36]],
 news:[['rLetter',37]],war:[['mFall',37]],youngNews:[['rFall',39]]
}
const revision4Timeline=previousTimeline.flatMap(row=>[row,...(insertedAfter[row[0]]||[])])
const revision4Route=revision4Timeline.map(x=>x[0])
// Add childhood encounters to the actual route, not the free-life event pool.
// All three meet the player as children; the intervening visits remain in chronological order.
const childhoodAfter={
 mTrial:[['mCargo',22],['mFlag',22]],
 rTrial:[['rBandage',23],['rMarket',23]],
 rest:[['mRevisit',24],['rRevisit',24]],
 fight:[['mPilot',26],['mGift',26],['rWatch',26],['rGift',26]],
 l:[['lInterview',27],['lMap',27],['lTraining',27],['lFair',27],['lFruit',27],['lRubber',27]]
}
const revision5Timeline=revision4Timeline.flatMap(row=>[row,...(childhoodAfter[row[0]]||[])])
const revision5Route=revision5Timeline.map(x=>x[0])
// Keep the old numeric cursor table for ongoing games. The new chapter begins
// with the aftermath of Marineford, then follows Shanks through the new era.
const postWarAfter={
 mFall:[['postGraves',37]],
 youngNews:[['postNewEra',38],['postTerritory',38],['postTraining',38]],
 rFall:[['postReturn',39],['postDressrosa',39],['postFlagReport',39],['postTotland',39],['postReverie',39],['postWano',39],['postOnePiece',39],['postGreenBull',39],['postCrossGuild',39],['postElbaf',39],['postKidScout',39],['postKidBattle',39],['postKidResult',39],['postEgghead',39],['postBarto',39],['postJustice',39],['postPursuit',39]]
}
const revision6Timeline=revision5Timeline.flatMap(row=>[row,...(postWarAfter[row[0]]||[])])
const revision6Route=revision6Timeline.map(x=>x[0])
const expandedAfter={
 oneArm:[['fruitOffer',29],['fruitPractice',29]],
 protect:[['formerEmperorIntro',33],['formerEmperorBattle',33]],
 whitebeard:[['warDecision',37],['warKaido',37],['warEarly',37],['warAkainu',37]],
 war:[['warAceAfter',37],['warKaidoAfter',37]]
}
const revision7Timeline=revision6Timeline.flatMap(row=>[row,...(expandedAfter[row[0]]||[])])
const revision7Route=revision7Timeline.map(x=>x[0])
const convoyAfter={
 rGift:[['convoyIntro',27],['convoyBattle',27],['gomuChoice',27],['gomuPractice',27]],
 kamusari:[['marineTraining',35]],
 postReturn:[['marineEncounter',39]]
}
const revision8Timeline=revision7Timeline.flatMap(row=>[row,...(convoyAfter[row[0]]||[])])
const revision8Route=revision8Timeline.map(x=>x[0])
const renownStages=['renownIntro','renownCavendish','renownVista','renownMihawk','renownShiryu','renownFujitora','renownLast','renownGate']
const renownInfo={
 renownCavendish:{foe:'캐번디시',sd:'cavendish',gain:14,rival:3,level:82,odds:.9,title:'백마의 검과 듀랜달',body:'검술에 자부심이 대단한 캐번디시가 공개 승부를 청했다. 전투를 구경하려는 신세계의 검사들이 부두에 모였다. 화려한 검술에 휘말리지 않고 그리폰으로 승부를 내자.',report:'미호크는 신세계의 이름난 검사를 제압했다.'},
 renownVista:{foe:'비스타',sd:'vista',gain:17,rival:4,level:93,odds:.84,title:'화검 비스타의 쌍검',body:'흰수염 해적단의 화검 비스타와 마주했다. 그가 내미는 두 자루의 검은 전쟁을 함께 겪었던 동료의 무게를 지니고 있었다. 서로의 검술만으로 우열을 가리기로 했다.',report:'미호크가 한 항구에서 열린 검술 승부에서 승리했다.'},
 renownShiryu:{foe:'시류',sd:'shiryu',gain:19,rival:4,level:99,odds:.79,title:'비의 시류가 건 도전장',body:'검은수염 해적단의 시류가 내 명성을 시험하겠다며 나섰다. 기습과 살기를 견문색으로 감지하며 그의 검을 상대해야 한다. 승부를 본 해적들이 결과를 신세계에 퍼뜨릴 것이다.',report:'미호크는 또 다른 도전을 받아 흑도의 위력을 증명했다.'},
 renownFujitora:{foe:'후지토라',sd:'fujitora',gain:22,rival:5,level:106,odds:.74,title:'중력도와 그리폰',body:'민간인이 없는 곳에서 후지토라와 대치했다. 그는 사람들을 다치게 하고 싶지 않다며 검의 승부로 끝낼 것을 제안했다. 해군 대장의 압도적인 검술을 넘어 명예를 증명하자.',report:'미호크의 검술이 새로운 항구에서도 화제가 되었다.'},
 renownLast:{foe:'실버즈 레일리',sd:'rayleigh',gain:22,rival:3,level:102,odds:.8,title:'마지막 기회 — 스승의 검',body:'명성이 충분하지 않다는 소식을 들은 레일리가 찾아왔다. 견습 선원 시절부터 가르쳐 온 샹크스의 검술을 마지막으로 시험해 보겠다고 했다. 이 공개 대련이 칭호전에 진입할 마지막 기회다.',report:'미호크 역시 이름난 도전자를 물리쳤다.'}
}
const raceCap=180,requiredFame=80,finalGain=25
const raceReady=r=>!!r&&r.player>=requiredFame&&r.wins>=2&&r.player+finalGain>r.rival
const raceBump=(r,side,gain)=>{r[side]=Math.min(raceCap,r[side]+gain)}
function startSwordRace(s){
 if(s.swordRace)return
 s.swordRace={player:42+Math.min(8,Math.max(0,s.w||0)*4),rival:68+Math.min(6,Math.max(0,s.loss||0)*3),wins:0,losses:0,history:[],status:'active'}
}
function raceRecord(r,name,outcome,player,rival){
 raceBump(r,'player',player);raceBump(r,'rival',rival)
 r.history.push({name,outcome,player,rival})
}
const revision9Timeline=revision8Timeline.flatMap(row=>row[0]==='three'?[row,...renownStages.map(k=>[k,39])]:[row])
const revision9Route=revision9Timeline.map(x=>x[0])
// Uta's childhood, the disaster, and the consequences stay in chronological
// order in both the ordinary and the Gomu-Gomu IF routes.
const utaAfter={
 deck:[['utaFound',19],['utaFamily',19]],
 redForce:[['utaSong',23]],
 fight:[['utaPromise',25]],
 lFair:[['utaLuffy',27],['utaElegia',27],['utaDisaster',27],['utaDecision',27],['utaAboard',27]],
 rReunion:[['utaLetter',30],['utaPractice',30]],
 kamusari:[['utaDream',35]],
 postTotland:[['utaConcert',39],['utaTruth',39],['utaTot',39],['utaAftermath',39],['utaFuture',39]]
}
const utaKeys=new Set(Object.values(utaAfter).flat().map(x=>x[0]))
const revision10Timeline=revision9Timeline.flatMap(row=>[row,...(utaAfter[row[0]]||[])])
const revision10Route=revision10Timeline.map(x=>x[0])
const finaleTimeline=[
 ['finalMemorial',40],['finalRayleigh',40],['finalBuggy',40],['finalReunion',40],
 ['finalThreat',40],['finalEnemy',40],['finalEnemyResult',40],['finalSacrifice',40],
 ['finalDuel',41],['finalDuelAfter',41],['finalMarineVoyage',41],['finalNavigation',41],['finalRaftel',41],
 ['finalFarewell',41]
]
const finalKeys=new Set(finaleTimeline.map(x=>x[0]))
const timeline=revision10Timeline.flatMap(row=>row[0]==='end'?[...finaleTimeline,['end',41]]:[row])
const route=timeline.map(x=>x[0]),ages=timeline.map(x=>x[1]),revision=11
const finalStart=route.indexOf('finalMemorial')
const gomuIF=s=>s?.worldState?.events?.shanksGomuIF===true
const skippedFuusha=new Set(['l','lInterview','lMap','lTraining','lFair','lFruit','lRubber','arm','hat','oneArm'])
const skippedMarinePirateScenes=new Set(['postBarto','postJustice'])
const formerEmperor='전 사황 바르가'
const excludedShanksFruits=['고무고무 열매']
const validShanksFruit=fruit=>typeof fruit==='string'&&!excludedShanksFruits.includes(fruit)&&!!globalThis.DevilFruits?.gradeOf?.[fruit]
const postWarKeys=new Set(Object.values(postWarAfter).flat().map(row=>row[0]))
const postWarStart=route.indexOf('postReturn')
const lateRivalKeys=new Set(['three','ifPrep','if','ifRetry','ifRematch','end'])
const fateSpec={m:{name:'미루',years:3,cause:'폭풍 속에서 동료를 지키다 조난으로 사망'},r:{name:'렌',years:4,cause:'해적의 습격으로부터 동료를 지키다 전사'}}
const deathSlot={mFall:'m',rFall:'r'}
const places={0:'이르시아 왕국',1:'갓 밸리',2:'신세계 근해',4:'드럼섬',6:'워터 세븐',7:'신세계 근해',9:'샤본디 제도',12:'로그타운',13:'로그타운',yasopp:'시롭 마을',roux:'오렌지 마을',firstBounty:'쉘즈 타운',14:'로그타운',m:'워터 세븐',mCargo:'워터 세븐',mFlag:'워터 세븐',mRevisit:'워터 세븐',mPilot:'워터 세븐',mGift:'워터 세븐',r:'샤본디 제도',rBandage:'샤본디 제도',rMarket:'샤본디 제도',rRevisit:'샤본디 제도',rWatch:'샤본디 제도',rGift:'샤본디 제도',convoyIntro:'로그타운',convoyBattle:'로그타운',gomuChoice:'로그타운',gomuPractice:'로그타운',marineTraining:'신세계 근해',marineEncounter:'신세계 근해',redForce:'워터 세븐',fight:'신세계 근해',l:'후샤 마을',lInterview:'후샤 마을',lMap:'후샤 마을',lTraining:'후샤 마을',lFair:'후샤 마을',lFruit:'후샤 마을',lRubber:'후샤 마을',oneArm:'신세계 근해',mentorVisit:'워터 세븐',rReunion:'샤본디 제도',mDeparture:'워터 세븐',rDeparture:'샤본디 제도',protect:'신세계 근해',mentorVoyage:'샤본디 제도',news:'신세계 근해',whitebeard:'모비 딕호 근해',war:'마린포드',fruitOffer:'신세계 근해',fruitPractice:'신세계 근해',formerEmperorIntro:'신세계 근해',formerEmperorBattle:'신세계 근해',warDecision:'신세계 근해',warKaido:'신세계 근해',warEarly:'마린포드',warAkainu:'마린포드',warAceAfter:'마린포드',warKaidoAfter:'신세계 근해',youngNews:'신세계 근해',postGraves:'신세계 근해',postNewEra:'신세계 근해',postTerritory:'신세계 근해',postTraining:'신세계 근해',postReturn:'신세계 근해',postDressrosa:'신세계 근해',postFlagReport:'신세계 근해',postTotland:'신세계 근해',postReverie:'신세계 근해',postWano:'신세계 근해',postOnePiece:'신세계 근해',postGreenBull:'신세계 근해',postCrossGuild:'신세계 근해',postElbaf:'엘바프',postKidScout:'엘바프 항구',postKidBattle:'엘바프 항구',postKidResult:'엘바프 항구',postEgghead:'신세계 근해',postBarto:'신세계 근해',postJustice:'신세계 근해',postPursuit:'신세계 근해',three:'엘바프'}
Object.assign(places,{finalMemorial:'샤본디 제도',finalRayleigh:'샤본디 제도',finalBuggy:'신세계 근해',finalReunion:'신세계 근해',finalThreat:'신세계 근해',finalEnemy:'신세계 근해',finalEnemyResult:'신세계 근해',finalSacrifice:'신세계 근해',finalDuel:'신세계 근해',finalDuelAfter:'신세계 근해',finalMarineVoyage:'신세계 근해',finalNavigation:'신세계 근해',finalRaftel:'라프텔'})
Object.assign(places,{utaFound:'신세계 근해',utaFamily:'신세계 근해',utaSong:'신세계 근해',utaPromise:'신세계 근해',utaLuffy:'후샤 마을',utaElegia:'에레지아',utaDisaster:'에레지아',utaDecision:'에레지아',utaAboard:'신세계 근해',utaLetter:'신세계 근해',utaPractice:'신세계 근해',utaDream:'신세계 근해',utaConcert:'에레지아',utaTruth:'에레지아',utaTot:'에레지아',utaAftermath:'에레지아',utaFuture:'신세계 근해'})
const roster={
 yasopp:['야솝','yasopp',26,78,'저격수'],roux:['럭키 루','roux',15,73,'요리사'],
 hongo:['혼고','hongo',28,70,'선의'],limejuice:['라임주스','limejuice',27,76,'전투원'],buildingSnake:['빌딩 스네이크','building_snake',30,72,'항해사'],bonk:['본크 펀치','bonk_punch',30,75,'음악가']
}
function createAdapter(A){
const clamp=(v,min=0,max=100)=>Math.max(min,Math.min(max,v))
const state=P=>P.story,active=P=>P.npcs.filter(x=>x.alive&&x.storyCrew&&!x.storyAway)
 function effects(P,e={}){const s=state(P);for(const [k,v] of Object.entries(e)){if(["unity","harald","loki","family","will"].includes(k)){s[k]=clamp(s[k]+v);continue;}if(k==="sword"){P.kid.skills.검술=clamp((P.kid.skills.검술||0)+v);continue;}if(k==="martial"){P.kid.skills.무투술=clamp((P.kid.skills.무투술||0)+v);continue;}if(["arm","obs","king"].includes(k)){const h={arm:"무장색",obs:"견문색",king:"패왕색"}[k];if(v>0&&!P.haki.includes(h))P.haki.push(h);P.hakiLv[h]=clamp((P.hakiLv[h]||0)+v);continue;}const key=k==="bond"?"relationship":k;P[key]=clamp((P[key]||0)+v,key==="health"?1:0,["money","bounty"].includes(key)?1e12:100);if(k==="bond")for(const x of active(P))x.rel=clamp(x.rel+v);if(k==="bounty")P.bountyIssued=true;}}
 function unlock(P){const add=x=>{if(!P.abilities.includes(x))P.abilities.push(x);};const sword=P.kid?.skills?.검술||0,h=P.hakiLv||{};if(sword>=20)add("비참격");if(sword>=35&&h.무장색>=20)add("무장색 검술");if(h.무장색>=40){P.flags.ryuo=true;add("무장색: 류오");}if(h.견문색>=40){P.flags.foresight=true;add("견문색: 미래 예지");}if(h.패왕색>=35&&sword>=35){P.flags.conqCoat=true;add("패휘감");add("패왕색 검격");}if(P.fruit&&sword>=35)add("열매 검술");}
function fixIdentity(P){Object.assign(P,{name:'샹크스',canonId:'shanks',race:'인간',gender:'남성'})}
 function initialize(P){P.flags||={};P.story={version:2,routeRevision:revision,duelScore:[0,0],mentors:{},sailors:0,mode:"shanks",index:0,attempts:0,w:0,loss:0,draw:0,notes:[],youth:[],ifHistory:[],worldState:{events:{},characters:{},companions:{}}};fixIdentity(P);P.flags.storyMode=true;P.flags.shanksStory=true;P.flags.rankingChallenge=false;P.flags.storySwordIF=false;P.flags.canonNewsPending={};P.flags.emperor=false;P.flags.bestSword=false;P.flags.conqCoat=false;P.flags.ryuo=false;P.flags.foresight=false;P.birthYear=1485;P.lifeBirthYear=1485;P.age=0;P.ageBand="아동기";P.family="출생의 비밀";P.parents="로저 해적단에서 성장";P.parentProfile={occupation:"미상",rank:"미상",wealth:"미상"};Object.assign(P,{status:"민간인",job:"아이",careerTrack:null,rankTitle:"",rankLevel:0,focus:"운동",health:90,happiness:65,knowledge:10,relationship:35,combat:1,money:0,bounty:0,bountyIssued:false,fruit:null,fruitCount:0,fruitMastery:0,npcs:[],haki:[],hakiLv:{"무장색":0,"견문색":0,"패왕색":0},abilities:[],canonSeen:{},crew:null,ship:null,vessel:null});P.kid||={skills:{},memories:[]};P.kid.skills||={};P.kid.skills.검술=0;P.kid.skills.무투술=0;A.place(P,places[0]);P.birthPlace=P.place;}
function valid(P){
 const s=P.story,len=s?.routeRevision===revision?route.length:s?.routeRevision===10?revision10Route.length:s?.routeRevision===9?revision9Route.length:s?.routeRevision===8?revision8Route.length:s?.routeRevision===7?revision7Route.length:s?.routeRevision===6?revision6Route.length:s?.routeRevision===5?revision5Route.length:s?.routeRevision===4?revision4Route.length:s?.routeRevision===3?previousRoute.length:oldRoute.length
 return s?.mode==='shanks'&&s.version===2&&P.canonId==='shanks'&&Number.isInteger(s.index)&&s.index>=0&&(s.index<len||s.index===len&&!!s.ending)&&Array.isArray(s.notes)&&Array.isArray(s.youth)&&Array.isArray(s.ifHistory)
}
const add=(P,x)=>{if(!P.abilities.includes(x))P.abilities.push(x)}
function bounty(P,value){P.bounty=Math.max(P.bounty||0,value);P.bountyIssued=true}
function hakiFloor(P,values){for(const [h,v] of Object.entries(values)){if(!P.haki.includes(h))P.haki.push(h);P.hakiLv[h]=Math.max(P.hakiLv[h]||0,v);add(P,h+' 패기')}unlock(P)}
function crewCount(P){
 if(P.vessel)P.vessel.crew=Math.min(P.vessel.cap,1+active(P).length+(P.story?.sailors||0)+(P.npcs.some(n=>n.shanksUta&&n.alive&&n.mapFollow)?1:0))
}
function vessel(P,name,type){
 A.ship(P,name)
 if(!P.vessel)return
 const spec=type==='갤리온'?{hull:150,maxHull:150,speed:3,cap:80}:type==='캐러벨'?{hull:70,maxHull:70,speed:3,cap:15}:type==='브리간틴'?{hull:100,maxHull:100,speed:4,cap:30}:{hull:40,maxHull:40,speed:2,cap:6}
 Object.assign(P.vessel,spec,{type,name});crewCount(P)
}
function join(P,name,canonId,age,power,job='해적'){
 if(!P.npcs.some(x=>x.canonId===canonId))A.join(P,name,{canonId,age,power,job})
 const member=P.npcs.find(x=>x.canonId===canonId);if(member)member.partyName=P.crew
 crewCount(P)
}
function enlist(P,key){join(P,...roster[key])}
function apprentice(P){P.status='해적';P.job='해적';P.careerTrack='해적';P.rankTitle='견습 선원';P.rankLevel=0;P.careerStartAge=6}
function mentor(P,key,amount,focus){
 const s=P.story||P.storyHistory;s.mentors||={};let n=P.npcs.find(x=>x.shanksMentor===key)
 if(!n){
  const names={m:'미루',r:'렌',l:'몽키 D. 루피'},age=key==='l'?7:key==='m'?11:10
  n=A.mentor?.(P,key,{name:names[key],age,role:'제자',job:'아이',rel:45,power:5})||{id:'shanks_mentor_'+key,name:names[key],age,role:'제자',job:'아이',rel:45,power:5,alive:true}
  if(!P.npcs.includes(n))P.npcs.push(n)
  n.shanksMentor=key;n.home=P.place.name;n.mapFollow=false;n.storyCrew=false;n.isCrewCompanion=false
  if(key==='l')n.canonId='luffy';else n.canonId=key==='m'?'miru':'ren'
 }
 const data=s.mentors[key]||={score:0,focus:'',launched:false}
 data.score+=amount;data.focus=focus||data.focus
 n.rel=clamp((n.rel||45)+amount*5);n.power=clamp((n.power||5)+amount*3)
 n.lastSeen=P.age
 return n
}
function setFate(P,s,key,launchAge){
 const spec=fateSpec[key],data=s.mentors?.[key],n=P.npcs.find(x=>x.shanksMentor===key)
 if(!spec||!data?.launched||!n?.alive)return
 data.launchAge??=launchAge;data.deathDue??=data.launchAge+spec.years
 // This persisted mark reserves the independently launched NPC for their story death,
 // including the free-life years of existing completed saves.
 n.shanksMentorFate={due:data.deathDue,cause:spec.cause}
}
function syncFates(P,s){
 for(const key of ['m','r'])if(s.mentors?.[key]?.launched)setFate(P,s,key,34)
}
function mentorResult(P,key,force=false){
 const s=P.story||P.storyHistory,data=s.mentors?.[key],n=P.npcs.find(x=>x.shanksMentor===key)
 if(!n||!data||!n.alive||data.launched)return
 data.launched=key==='l'||force||data.score>=4
 n.role=data.launched?'친구':'제자';n.job=data.launched?'해적':key==='r'?'등대지기':'항해사';n.aff=data.launched?'해적':'민간인';n.title=data.launched?'독립 해적':null
 n.home=key==='m'?'워터 세븐':key==='r'?'샤본디 제도':'후샤 마을'
 n.mapFollow=false;n.storyCrew=false;n.isCrewCompanion=false
 if(data.launched){data.launchAge=P.age;setFate(P,s,key,P.age);n.rank='선장'}
 A.companionGrowthNotice?.(n,data.launched?'자신의 동료들과 독립하여 바다로 나감':'아직 항구에서 자신의 꿈을 준비하고 있음')
}
function emperor(P){
 P.flags.emperor=true;P.rankTitle='선장';P.reputation=Math.max(P.reputation||0,85);P.infamy=Math.max(P.infamy||0,60)
 bounty(P,2500000000);A.emperor?.(P);A.achievement?.('사황');A.storyNews?.('붉은 머리 샹크스, 새로운 사황으로 불리다')
}
function repairOld(P){
 const s=P.story;if(s.routeRevision===revision)return
 P.flags.canonNewsPending||={};P.lifeBirthYear=1485
 if([3,4,5,6,7,8,9,10].includes(s.routeRevision)){
  const oldRevision=s.routeRevision,oldIndex=s.index,key=(oldRevision===10?revision10Route:oldRevision===9?revision9Route:oldRevision===8?revision8Route:oldRevision===7?revision7Route:oldRevision===6?revision6Route:oldRevision===5?revision5Route:oldRevision===4?revision4Route:previousRoute)[oldIndex],wasReady=s.ready===oldIndex
  s.index=key===undefined?route.length:route.indexOf(key);s.routeRevision=revision
  // If the old save already chose the final rivalry route, finish its duel
  // before entering the new-era chapter. Never replay the title challenge.
  if(oldRevision===8&&key==='ifPrep'&&!P.flags.bestSword){startSwordRace(s);s.index=route.indexOf('renownIntro');delete s.ready}
  else if(oldRevision===9&&key==='firstBounty'&&P.age<=19&&!postEvents(s).shanksUtaFound){s.index=route.indexOf('utaFound');delete s.ready}
  else if(oldRevision===9&&key==='lFruit'&&P.age<=27&&!postEvents(s).shanksUtaRoute){s.index=route.indexOf('utaElegia');delete s.ready}
  else if(key==='l'&&s.notes?.[4]===undefined&&!s.mentors?.l&&!P.fruit){s.index=route.indexOf('convoyIntro');delete s.ready}
  else if(oldRevision<7&&key==='emperor'&&!P.flags.emperor){s.index=route.indexOf('formerEmperorIntro');delete s.ready}
  else if(oldRevision<7&&key==='war'&&!P.flags.shanksWarEnded){s.index=route.indexOf('warDecision');delete s.ready}
  else if(oldRevision<7&&key==='newCrew'&&!P.fruit&&P.age<=29){s.index=route.indexOf('fruitOffer');delete s.ready}
  else if(oldRevision<6&&(key==='three'||key==='end'&&!s.ending)){s.index=postWarStart;delete s.ready;if(key==='end')s.postWarLegacyDuel=true}
  else if(key==='end'&&!s.ending){s.index=finalStart;delete s.ready}
  else{
   if(oldRevision<6&&lateRivalKeys.has(key)&&key!=='end')s.postWarLegacyDuel=true
   if(wasReady)s.ready=s.index;else delete s.ready
  }
  s.mentors||={};syncFates(P,s);return
 }
 const key=oldRoute[s.index];s.index=key===undefined?route.length:route.indexOf(key);s.routeRevision=revision;delete s.ready
 s.duelScore=[0,0];s.mentors={};s.sailors=0
 s.ifHistory=s.ifHistory.filter(x=>/^IF · /.test(x))
 if(P.age<9){P.haki=[];P.hakiLv={무장색:0,견문색:0,패왕색:0}}
 else if(P.age<17){P.haki=[];P.hakiLv={무장색:0,견문색:0,패왕색:0}}
 if(P.age>=6&&P.age<15)apprentice(P)
 if(P.age>=9&&P.age<17){add(P,'일반 검');P.flags.storySwordIF=true}
 if(P.crew==='로저 해적단'&&P.vessel){Object.assign(P.vessel,{type:'갤리온',maxHull:150,hull:Math.max(P.vessel.hull||0,150),speed:3,cap:80});s.sailors=18}
 if(P.crew==='빨간 머리 해적단'&&P.vessel){
  const large=P.age>=23;Object.assign(P.vessel,{type:large?'갤리온':'브리간틴',maxHull:large?150:100,hull:large?150:100,speed:large?3:4,cap:large?80:30});s.sailors=large?12:5
  if(P.age>=20){add(P,'그리폰');bounty(P,15000000)}
  else add(P,'강철 검')
  if(P.age>=21)bounty(P,150000000)
  if(P.age>=25)bounty(P,500000000)
  if(P.age>=33){emperor(P);hakiFloor(P,{무장색:70,견문색:70,패왕색:75});P.kid.skills.검술=Math.max(P.kid.skills.검술||0,75)}
  if(P.age>=35)add(P,'카무사리')
  if(P.age>=37)bounty(P,4048900000)
  if(s.notes[7]===0&&s.lastDuelWon&&key==='end'){P.flags.bestSword=true;A.achievement?.('세계 최강의 검사')}
 }
 if(P.age>=22&&s.notes[1]!==undefined){mentor(P,'m',2,'항해');P.npcs.find(x=>x.shanksMentor==='m').age=11+P.age-22}
 if(P.age>=23&&s.notes[2]!==undefined){mentor(P,'r',2,'검술');P.npcs.find(x=>x.shanksMentor==='r').age=10+P.age-23}
 if(P.age>=34){mentorResult(P,'m',true);mentorResult(P,'r',true);for(const key of ['m','r']){const d=s.mentors[key];if(d?.launched){d.launchAge=34;d.deathDue=34+fateSpec[key].years;setFate(P,s,key,34)}}}
 if(P.age>=27&&s.notes[4]!==undefined){mentor(P,'l',3,'동료');P.npcs.find(x=>x.shanksMentor==='l').age=7+P.age-27;if(P.age>=37)mentorResult(P,'l')}
 if(key==='l'&&s.notes?.[4]===undefined&&!P.fruit){s.index=route.indexOf('convoyIntro');delete s.ready}
 else if(key==='three'||key==='end'&&!s.ending){s.index=postWarStart;delete s.ready;if(key==='end')s.postWarLegacyDuel=true}
 else if(lateRivalKeys.has(key)&&key!=='end')s.postWarLegacyDuel=true
 crewCount(P);unlock(P)
}
function prepare(P){
 const s=P.story;if(!s)return
 repairOld(P)
 if(s.pendingBattleResult||s.ending)return
 ensureUtaPast(P,s)
 if(route[s.index]==='three'&&s.postWarLegacyDuel&&s.worldState?.events?.shanksPostWarCompleted)s.index=finalStart
 while(skipScene(P,s,route[s.index],ages[s.index]))s.index++
 // Save one draw as soon as the event is reached, including an older save
 // that was already displaying the event. Never reroll during scene rendering.
 if(route[s.index]==='fruitOffer'&&!validShanksFruit(s.fruitOfferFruit)){
  const fruit=(A.rollFruit||globalThis.DevilFruits.roll)(excludedShanksFruits)
  if(!validShanksFruit(fruit))throw Error('Invalid random Shanks fruit')
  s.fruitOfferFruit=fruit
 }
 if(s.ready===s.index)return
 const k=route[s.index],planned=ages[s.index];if(planned===undefined)return
 const age=k==='end'&&s.finale?.sacrificeCommitted?(s.finale.deathAge||P.age):finalKeys.has(k)||k==='end'?Math.max(P.age,planned):planned
 const delta=age-P.age
 for(const x of P.npcs)if(x.alive)x.age+=delta
 P.age=age;P.ageBand=age<13?'아동기':age<17?'청소년기':'성인기'
 if(places[k]&&P.place.name!==places[k])A.place(P,places[k])
 if(utaNpc(P))syncUta(P,s)
 if(k===1){P.crew='로저 해적단';s.sailors=18;vessel(P,'오로 잭슨호','갤리온')
 join(P,'골 D. 로저','roger',39,99,'선장');join(P,'실버즈 레일리','rayleigh',40,96,'부선장');join(P,'스코퍼 가반','gaban',40,94)}
 if(k===3){apprentice(P);join(P,'버기','buggy',6,6,'견습 선원')}
 if(k===5){add(P,'일반 검');P.flags.storySwordIF=true}
 if(k===12){for(const x of active(P)){x.storyAway=true;x.mapFollow=false;x.storyCrew=false;x.isCrewCompanion=false;x.partyName="";P.flags.crewCompanions=(P.flags.crewCompanions||[]).filter(id=>id!==x.id);if(x.canonId==='roger')x.alive=false}P.crew=null;P.status='민간인';P.rankTitle='';P.rankLevel=0;P.careerTrack=null;P.job='무직';s.sailors=0;A.ship(P,'없음')}
 if(delta>0){effects(P,{health:delta*4,combat:Math.min(delta,4)*(age<9?1:2),...(P.fruit?{fruitMastery:Math.min(8,delta*2)}:{}),...(age>=9?{sword:Math.min(delta,4)*2}:{})});if(age>=18)effects(P,{arm:Math.min(5,delta*2),obs:Math.min(5,delta*2),king:Math.min(5,delta*2)});unlock(P)}
 s.ready=s.index
}
function skipScene(P,s,k,age){
 const e=postEvents(s),marine=gomuIF(s),f=s.finale||{}
 if(finalKeys.has(k)&&f.sacrificeCommitted)return true
 if(k==='finalEnemy'||k==='finalEnemyResult')return f.protection!=='fight'
 if(k==='finalSacrifice')return f.protection!=='sacrifice'
 if(k==='finalDuel')return !f.enemyWon||!['rival','marineDuel'].includes(f.intent)
 if(k==='finalDuelAfter')return typeof f.luffyWon!=='boolean'
 if(k==='finalMarineVoyage')return !marine||!f.enemyWon
 if(k==='finalNavigation')return !(marine?f.marineVoyage:f.intent==='rival'&&f.luffyWon===true)
 if(k==='finalRaftel')return !f.chartPrepared
 if(k==='finalFarewell')return !!f.ending
 if(k==='utaLuffy')return marine
 if(['utaLetter','utaConcert','utaTruth','utaTot','utaAftermath'].includes(k))return e.shanksUtaRoute!=='elegia'
 if(['utaAboard','utaPractice','utaDream','utaFuture'].includes(k))return e.shanksUtaRoute!=='aboard'
 if(renownStages.includes(k)&&(!s.swordRace||k==='renownLast'&&raceReady(s.swordRace)))return true
 if(marine&&(skippedFuusha.has(k)||skippedMarinePirateScenes.has(k)||k==='fruitOffer'))return true
 if(['gomuPractice','marineTraining','marineEncounter'].includes(k))return !marine
 if(deathSlot[k])return !mentorDeathDue(P,deathSlot[k],age)
 if(k==='fruitOffer')return !!P.fruit||P.fruitCount>0
 if(k==='fruitPractice')return !P.fruit
 if(k==='warKaido')return e.shanksWarRoute!=='kaido'
 if(k==='warEarly'||k==='warAkainu'||k==='warKaidoAfter')return e.shanksWarRoute!=='direct'
 if(k==='warAceAfter')return e.shanksAceSaved!==true
 return false
}
function mentorDeathDue(P,key,age=P.age){
 const data=(P.story||P.storyHistory)?.mentors?.[key],n=P.npcs.find(x=>x.shanksMentor===key)
 return !!(data?.launched&&n?.alive&&Number.isFinite(data.deathDue)&&age>=data.deathDue&&!data.deathResolved)
}
function commitMentorDeath(P,key){
 if(!mentorDeathDue(P,key))return false
 const s=P.story||P.storyHistory,data=s.mentors[key],n=P.npcs.find(x=>x.shanksMentor===key),spec=fateSpec[key]
 if(A.mentorDeath)A.mentorDeath(P,n,spec.cause)
 else {n.alive=false;n.deathAge=n.age;n.deathCause=spec.cause}
 data.deathResolved=true;data.deathYear=P.age;if(n.shanksMentorFate)n.shanksMentorFate.resolved=true
 A.log?.(spec.name+'의 사망 소식을 들음')
 return true
}
function deathStory(key){
 return key==='m'?['미루가 남긴 항해일지','한 상선이 붉은 머리 해적단을 찾아왔다. 선원은 물에 젖은 항해일지를 내밀었다. 자신만의 해적단을 이끌고 출항했던 미루의 것이었다. 출항한 지 세 해째에 벌어진 일을 선원은 조심스레 들려주었다.\n\n미루의 배는 거센 폭풍으로 파손되었다. 그는 동료들을 구조선에 먼저 태웠지만 끝내 돌아오지 못했다. 살아남은 동료들은 미루가 마지막까지 선장으로 남았다고 전했다. 일지에는 어린 시절 함께 보았던 지도가 끼워져 있었다.']:
 ['렌의 마지막 당직','샤본디에서 보낸 편지가 도착했다. 렌이 바다에 나간 지 네 해째 되던 해의 일이 적혀 있었다. 낯선 해적단의 습격에 휘말렸을 때 렌은 동료들을 피신시킨 뒤 끝내 살아 돌아오지 못했다.\n\n렌의 동료가 그의 목검을 보내 왔다. 등대 앞에서 처음 만났던 날 들고 있던 검이었다. 편지 끝에는 그가 자신을 가르쳐 준 선장에게 언제나 고마워했다는 말이 적혀 있었다.']
}
function mentorFateText(P,key){
 const n=P.npcs.find(x=>x.shanksMentor===key),d=(P.story||P.storyHistory)?.mentors?.[key],name=key==='m'?'미루':key==='r'?'렌':'루피'
 if(d?.deathResolved||n&&!n.alive)return name+'의 마지막 항해를 기억하고 있다.'
 if(d?.launched)return name+'은(는) 자신만의 동료들과 항해하고 있다.'
 return n?name+'은(는) 아직 '+n.home+'에서 항해를 준비하고 있다.':name+'의 소식은 아직 들려오지 않았다.'
}
function postStoryMentorScenes(P){
 if(!P.flags?.storyFinale?.shanks||!P.storyHistory)return []
 syncFates(P,P.storyHistory)
 return ['m','r'].filter(key=>mentorDeathDue(P,key)).map(key=>{
  const [title,body]=deathStory(key),actual=()=>A.currentPlayer?.()||P
  const run=()=>{const player=actual();if(commitMentorDeath(player,key))player.happiness=clamp((player.happiness||0)-8)}
  return {key:'poststory_shanks_mentor_death_'+key,title,body,essential:true,sdPlayerId:'shanks',callbackValid:()=>mentorDeathDue(actual(),key),choices:[{title:'동료들과 함께 마지막 항해를 기억한다',desc:'제자의 사망 기록 · 행복 -8',run}]}
 })
}
const option=(title,outcome,effect,apply,desc)=>[title,outcome,effect,apply,desc]
const utaNpc=P=>P.npcs.find(n=>n.shanksUta===true||n.canonId==='uta')
function syncUta(P,s){
 const n=utaNpc(P);if(!n)return
 const e=postEvents(s),onboard=e.shanksUtaRoute!=='elegia'
 // Daughter/passenger, not a recruit used as a combatant. Track her separately
 // from the seven fixed fighting crew members.
 n.mapFollow=onboard;n.home=onboard?P.place.name:'에레지아';n.indep=!onboard&&n.age>=18
 n.storyCrew=false;n.isCrewCompanion=false;n.partyName=onboard?P.crew:null
 if(n.age>=16){n.job='가수';n.pathChosen=true;n.adultCrewEventShown=true}
 if(n.age>=5)n.fruit='노래노래 열매'
 s.worldState.characters||={}
 s.worldState.characters.uta={alive:n.alive!==false,age:n.age,fruit:n.fruit||null,location:n.home,relationship:'딸',aboard:onboard,career:n.age>=16?'가수':'아이'}
}
function adoptUta(P,s,quiet=false){
 let n=utaNpc(P)
 if(!n){
  const spec={name:'우타',age:Math.max(1,P.age-18),gender:'여성',race:'인간',role:'자녀',title:'딸',job:'아이',aff:'민간인',power:5,rel:65}
  n=A.relative?.(P,'uta',spec)||{...spec,id:'shanks_uta',alive:true}
  if(!P.npcs.includes(n))P.npcs.push(n)
  P.children=(P.children||0)+1
 }
 Object.assign(n,{canonId:'uta',shanksUta:true,storyRelative:true,role:'자녀',title:'딸',adopted:true,bloodRelative:false,pathChosen:true})
 const e=writePostEvents(s);e.shanksUtaFound=true
 e.shanksUtaControl??=10
 if(!quiet){A.companionGrowthNotice?.(n,'빨간 머리 해적단에서 샹크스의 딸로 자라게 됨');A.achievement?.('우타를 가족으로 맞이하다')}
 syncUta(P,s);crewCount(P);return n
}
function utaBond(P,s,rel,control=0,lesson=''){
 const n=utaNpc(P)||adoptUta(P,s,true),e=writePostEvents(s)
 n.rel=clamp((n.rel||0)+rel);e.shanksUtaControl=clamp((e.shanksUtaControl||0)+control)
 if(lesson)A.companionGrowthNotice?.(n,lesson)
 syncUta(P,s)
}
function utaDisaster(P,s,quiet=false){
 const e=writePostEvents(s);e.shanksElegiaDestroyed=true;P.flags.elegiaDisasterShown=true;delete P.flags.elegiaDisasterPending
 if(!quiet)A.storyNews?.('음악의 나라 에레지아가 하룻밤 사이에 폐허로 변했다')
}
function chooseUtaRoute(P,s,aboard,quiet=false){
 const e=writePostEvents(s),n=utaNpc(P)||adoptUta(P,s,true)
 if(e.shanksUtaRoute)return
 e.shanksUtaRoute=aboard?'aboard':'elegia';P.flags.shanksUtaIF=aboard
 if(aboard){
  e.shanksUtaTruth=true;n.rel=clamp((n.rel||0)+(quiet?0:10))
  if(!quiet){s.ifHistory.push('IF · 에레지아 이후에도 우타와 함께 항해');A.achievement?.('딸을 두고 가지 않다')}
 }else if(!quiet)n.rel=clamp((n.rel||0)-12)
 syncUta(P,s);crewCount(P)
}
function ensureUtaPast(P,s){
 // A numeric save from v9 or earlier may already be past the new childhood
 // nodes. Reconstruct only established history, never rewind age or pay rewards.
 if(s.index>route.indexOf('utaFound')&&!postEvents(s).shanksUtaFound)adoptUta(P,s,true)
 if(s.index>route.indexOf('utaDisaster')&&!postEvents(s).shanksElegiaDestroyed)utaDisaster(P,s,true)
 if(s.index>route.indexOf('utaDecision')&&!postEvents(s).shanksUtaRoute)chooseUtaRoute(P,s,false,true)
}
const utaOption=(title,outcome,effect,rel,control,lesson)=>option(title,outcome,effect,(P,s)=>utaBond(P,s,rel,control,lesson),'우타 친밀도 '+(rel>=0?'+':'')+rel+(control?' · 능력 제어 +'+control:''))
const utaExtra={
 utaFound:()=>['보물상자에서 발견한 아이','약탈선이 떠난 뒤 바다 위에 버려진 상자에서 울음소리가 들렸다. 뚜껑을 열자 빨간색과 흰색 머리카락을 가진 어린아이가 몸을 웅크리고 있었다. 오래전 로저 해적단이 나를 발견했을 때도 이런 모습이었을까. 아이에게는 우타라는 이름을 지어 주었다.',[
  option('우타를 내 딸로 받아들인다','베크맨은 웃으며 작은 담요를 건넸다. 이제 이 배는 우타의 집이 되었다.',{happiness:6,bond:3},(P,s)=>adoptUta(P,s),'우타 입양 · 가족 관계 추가'),
  option('선원들과 함께 우타를 키우기로 한다','선원들은 각자 무엇을 해야 할지 서툴렀지만, 모두 아이를 가족으로 맞았다.',{happiness:4,bond:5},(P,s)=>adoptUta(P,s),'우타 입양 · 가족 관계 추가')],'uta_child'],
 utaFamily:()=>['선장의 새로운 일과','배가 흔들릴 때마다 우타가 울음을 터뜨렸다. 야솝은 망루에서 내려와 장난감을 만들었고 럭키 루는 아이가 먹을 음식을 고민했다. 어린 시절의 내가 로저의 배에서 그랬던 것처럼, 이제 이 아이에게 배의 모든 사람이 가족이다.',[
  utaOption('우타를 안고 갑판을 걸으며 재운다','우타는 내 어깨에 얼굴을 묻고 잠들었다.',{happiness:5},5,0,'아버지와 선원들 품에서 자람'),
  utaOption('선원들과 함께 우타를 위한 자리를 마련한다','작은 침대와 장난감을 갖춘 선실을 만들었다.',{bond:4},4,0,'편안한 선실을 만들어 줌')],'uta_child'],
 utaSong:()=>['바다 위의 작은 음악가','어느 날 우타가 노래를 부르자 주변 선원들이 잠든 듯 움직임을 멈췄다. 노래노래 열매의 힘이었다. 우타는 사람들을 즐겁게 해 주고 싶었을 뿐이라고 말했다. 이 힘은 단순한 노래와는 다르다는 것을 함께 알아가야 했다.',[
  utaOption('우타가 노래할 때 곁에서 지켜본다','혼자서 무리하지 않도록 능력을 사용하는 규칙을 함께 정했다.',{knowledge:3},5,15,'노래노래 열매 제어 연습'),
  utaOption('선원들에게 평범한 음악을 함께 연주하게 한다','선원들이 박자를 맞추자 우타는 능력을 쓰지 않고도 즐거운 노래를 만들 수 있음을 배웠다.',{bond:4,happiness:3},7,8,'동료들과 합주')],'uta_child'],
 utaPromise:()=>['세상에서 가장 멋진 노래','우타는 항해 지도 위에 작은 음표를 그렸다. 언젠가 모든 바다에서 자기 노래를 들을 수 있게 하겠다는 꿈이었다. 선장이 되겠다는 아이들과는 다른 꿈이지만, 그 눈빛은 알고 있는 눈빛과 같았다.',[
  utaOption('꿈을 이루려면 우선 자신을 아껴야 한다고 말한다','우타는 아프거나 지칠 때에는 쉬겠다고 약속했다.',{relationship:4},7,10,'자신을 아끼겠다는 약속'),
  utaOption('세상 곳곳의 음악을 함께 들어 보자고 약속한다','우타는 지도에 다음 공연 장소를 그려 넣었다.',{happiness:5},9,4,'함께 음악을 찾아갈 약속')],'uta_child'],
 utaLuffy:()=>['후샤 마을의 두 꿈','루피는 우타가 배의 음악가라며 자랑하는 모습을 보고 자신도 해적단에 들어가겠다고 소리쳤다. 두 아이는 서로 먼저 꿈을 이룰 거라며 부두에서 경쟁했다.',[
  utaOption('두 아이에게 각자의 꿈을 소개하게 한다','루피는 해적왕을, 우타는 세상을 행복하게 만드는 가수를 꿈꾼다고 외쳤다.',{happiness:4,bond:2},5,0,'루피와 나눈 꿈'),
  utaOption('둘에게 힘보다 약속이 중요하다고 가르친다','두 아이는 투덜거리면서도 서로의 꿈을 응원하기로 했다.',{relationship:4},4,5,'루피와의 약속')],'uta_child'],
 utaElegia:()=>['음악의 나라 에레지아','우타가 그토록 기대했던 음악의 나라에 도착했다. 국왕 고든은 어린 우타의 재능을 알아보고 무대에 설 기회를 주었다. 궁전에는 오래된 악보가 보관되어 있었지만 그 중에는 평범한 음악으로 설명할 수 없는 것도 있었다.',[
  utaOption('공연을 앞둔 우타에게 격려를 전한다','우타는 한껏 긴장한 표정으로 무대에 올랐다.',{happiness:4},5,3,'에레지아에서의 공연'),
  utaOption('고든에게 우타의 능력을 함께 살펴 달라고 부탁한다','고든은 공연이 끝난 뒤 안전하게 능력을 다룰 방법을 의논하기로 했다.',{knowledge:3},3,8,'고든과 한 약속')],'uta_child'],
 utaDisaster:()=>['에레지아의 멸망','봉인된 악보에 이끌린 우타의 노래가 토트 무지카를 깨워 버렸다. 거대한 마왕이 음악의 도시를 집어삼켰고, 공연장과 거리는 폐허로 변했다. 선원들과 함께 우타를 구해 냈지만 에레지아는 이미 돌이킬 수 없는 피해를 입었다.\n\n정신을 잃은 우타는 자신이 무슨 일을 일으켰는지도 알지 못한다.',[
  option('쓰러진 우타와 살아남은 사람들을 구한다','마왕의 힘이 잦아든 뒤 선원들이 남은 사람들을 안전한 곳으로 옮겼다. 고든이 우타를 살폈다.',{happiness:-10,health:-8,bond:4},(P,s)=>utaDisaster(P,s),'에레지아 멸망 · 우타 생존')],'tot_musica'],
 utaDecision:()=>['IF — 우타를 두고 떠날 것인가','잔해 속에서 고든과 마주했다. 그는 우타가 음악을 포기하지 않도록 돌봐 주겠다고 약속했다. 어린 우타에게 재앙의 책임을 떠넘기고 싶지 않았다. 하지만 자신이 진실을 모른 채 눈을 떴을 때, 아버지마저 떠나 버렸다면 어떤 마음일까.\n\n우타에게 더 안전한 미래를 맡길지, 위험을 감수하더라도 함께 살아갈지 결정해야 한다.',[
  option('고든에게 우타를 맡기고 떠난다','내가 에레지아를 멸망시킨 것처럼 책임을 짊어졌다. 우타는 고든과 섬에 남았다.',{happiness:-8},(P,s)=>chooseUtaRoute(P,s,false),'원작 루트 · 우타는 에레지아에 남음'),
  option('우타를 딸로서 데리고 간다 · IF','우타를 혼자 두지 않기로 했다. 고든에게 사과하고 진실을 감당할 준비가 되면 함께 이야기하겠다고 약속했다. 우타와 함께 다시 출항했다.',{happiness:8,bond:5},(P,s)=>chooseUtaRoute(P,s,true),'IF · 우타 동행 · 이후 전용 사건 해금')],'uta_child'],
 utaAboard:()=>['IF — 다시 아버지의 배에서','우타가 선실에서 눈을 떴다. 무대가 어떻게 되었는지 물었고, 내 표정을 보자 불안해했다. 숨기거나 거짓말하지 않고, 힘을 통제하지 못한 일과 사람들이 입은 피해를 아이가 이해할 수 있는 말로 설명했다. 우타는 눈물을 흘리며 다시는 노래하지 않겠다고 말했다.',[
  utaOption('잘못을 기억하되 꿈까지 포기하지 말라고 말한다','우타는 자기가 할 수 있는 일부터 찾겠다고 했다.',{relationship:5,happiness:4},10,10,'에레지아의 진실과 책임을 함께 나눔'),
  utaOption('당분간 노래를 쉬고 곁에 있겠다고 약속한다','우타는 한동안 내 손을 잡고 놓지 않았다. 선원들이 일상을 되찾을 수 있도록 도왔다.',{health:5,happiness:5},12,5,'아버지와 함께 마음을 추스름')],'uta_child'],
 utaLetter:()=>['고든에게서 온 편지','고든에게서 편지가 도착했다. 우타는 여전히 노래를 좋아하지만 바다로 떠난 아버지를 이해하지 못한다고 했다. 편지를 몇 번이고 다시 읽었다.',[
  utaOption('고든에게 우타의 안부를 묻는 답장을 보낸다','고든이 우타의 음악을 계속 지켜 주기를 부탁했다.',{happiness:2},2,0,'고든에게 안부를 전함'),
  utaOption('우타가 사용할 악기와 생활 물자를 보낸다','선원들이 직접 구한 물자를 상선에 실었다.',{money:-150000,bond:3},4,0,'에레지아에 물자를 보냄')],'uta_child'],
 utaPractice:(P,s)=>['IF — 노래의 힘을 다루다','우타가 다시 한 음절씩 노래하기 시작했다. '+((postEvents(s).shanksUtaControl||0)>=35?'어릴 때 정해 둔 약속을 기억하며 스스로 힘을 멈추는 데 익숙해졌다.':'여전히 에레지아의 기억이 떠오를 때마다 노래를 멈췄다.')+' 선원들은 능력을 쓰지 않는 노래와 열매의 힘을 구분해 주었다.',[
  utaOption('우타와 안전한 능력 훈련을 한다','짧게 노래하고 스스로 의식을 되돌리는 연습을 반복했다.',{knowledge:4},7,18,'능력을 스스로 멈추는 훈련'),
  utaOption('선원들과 함께 평범한 공연을 연다','우타는 특별한 힘을 쓰지 않아도 사람들을 웃게 만들 수 있다는 것을 다시 깨달았다.',{bond:4,happiness:5},10,10,'평범한 음악을 되찾음')],'uta_child'],
 utaDream:()=>['IF — 우타의 새로운 꿈','이제 우타는 어린아이가 아니다. 해적의 습격으로 좌절한 사람들의 이야기를 듣고, 자신의 노래가 오히려 그들을 가둘 수도 있음을 고민했다. 그녀는 힘으로 행복을 강요하는 대신 자유롭게 들을 수 있는 음악을 만들고 싶다고 말했다.',[
  utaOption('우타의 부탁대로 구호선을 호위한다','구호선에서 우타가 부른 노래는 지친 사람들에게 위로가 되었다.',{reputation:5,bond:4},8,12,'구호 활동과 위로의 노래'),
  utaOption('우타의 첫 자작곡을 함께 완성한다','우타는 공연의 수익을 에레지아 복구에 쓰고 싶다고 했다.',{happiness:6,knowledge:3},10,8,'에레지아를 기억하는 자작곡')],'uta'],
 utaConcert:()=>['바다에 전해진 우타의 노래','전보벌레를 통해 우타의 공연 소식이 들려왔다. 고든이 전한 편지와 달리, 우타는 모두가 자신이 만든 세계에서 행복하게 살길 바라고 있었다. 노래를 강요하는 위험한 계획이라는 소식을 듣고 에레지아로 향했다.',[
  option('레드 포스호를 이끌고 우타에게 간다','선원들과 우타를 구할 방법을 의논했다.',{bond:4},(P,s)=>{writePostEvents(s).shanksUtaConcert=true},'우타 공연 개입')],'uta'],
 utaTruth:()=>['딸에게 전하는 진실','우타 앞에 나타나자 오랫동안 쌓인 원망이 한꺼번에 터져 나왔다. 에레지아의 재앙을 혼자 책임지려 했던 일이 오히려 우타에게 상처를 남겼음을 깨달았다. 지금이라도 숨겼던 진실을 말하고 그녀가 선택할 수 있도록 해야 한다.',[
  option('그날 무슨 일이 있었는지 솔직하게 전한다','우타는 말을 잇지 못했다. 고든과 선원들이 그날의 일을 증언했다.',{relationship:4},(P,s)=>{writePostEvents(s).shanksUtaTruth=true;utaBond(P,s,12,8,'에레지아의 진실을 알게 됨')},'우타 친밀도 +12 · 진실 공개'),
  option('먼저 관객들을 안전한 곳으로 옮기고 우타를 만난다','선원들과 관객들이 피해를 입지 않도록 준비했다. 고든이 우타에게 진실을 설명했다.',{bond:5},(P,s)=>{const e=writePostEvents(s);e.shanksUtaTruth=true;e.shanksUtaEvacuation=true;utaBond(P,s,5,4)},'구조 준비 · 전투 보정')],'uta'],
 utaTot:()=>['다시 나타난 토트 무지카','우타의 힘이 폭주하며 에레지아의 재앙을 일으켰던 마왕이 다시 나타났다. 노래의 세계에 있는 사람들과 현실의 선원들이 공격을 맞추어야 한다. 우타를 지키면서 마왕의 힘을 끊어 내자.',[
  option('동료들과 공격을 맞춰 토트 무지카와 싸운다','')],'tot_musica'],
 utaAftermath:(P,s)=>['공연이 끝난 뒤',postEvents(s).shanksUtaTotWon?'마왕이 물러났다. 우타는 힘을 너무 많이 사용해 쓰러졌지만, 혼고와 고든이 곁에서 간호하고 있다. 우타에게 앞으로 어떻게 살 것인지는 스스로 선택할 기회를 주고 싶었다.':'마왕의 힘을 끊어 내는 데 실패했다. 선원들이 관객의 대피를 도왔고, 우타는 의식을 잃은 채 고든과 혼고의 치료를 받기 시작했다.',[
  option('우타가 회복할 때까지 곁을 지킨다','이번에는 말없이 떠나지 않았다. 우타의 상태를 지켜보고 고든에게 치료를 부탁했다.',{happiness:3,bond:3},(P,s)=>{writePostEvents(s).shanksUtaConcertOutcome=postEvents(s).shanksUtaTotWon?'rescued':'recovering';utaBond(P,s,8,0,'다시 만난 아버지가 곁을 지켜 줌')},'우타 치료 및 회복 기록')],'uta'],
 utaFuture:(P,s)=>['IF — 자유롭게 울려 퍼지는 노래','우타는 해적단의 배와 작은 항구를 오가며 노래하고 있다. 에레지아의 기억을 잊지는 않았지만 그 일을 혼자 감추며 살지도 않았다.\n\n우타 친밀도 '+(utaNpc(P)?.rel||0)+' · 능력 제어 '+(postEvents(s).shanksUtaControl||0)+'/100\n\n우타는 이제 자신이 원하는 음악으로 새로운 시대를 맞이하려 한다.',[
  option('우타와 함께 세계를 여행하며 공연한다','빨간 머리 해적단의 음악가가 된 우타는 새로운 항구마다 노래를 들려주었다.',{happiness:8,reputation:5,bond:3},(P,s)=>{writePostEvents(s).shanksUtaPerformer='travel';utaBond(P,s,5,5,'자유로운 바다의 음악가');A.achievement?.('우타와 이어 가는 새로운 시대')},'우타 동행 유지 · 음악가의 꿈'),
  option('우타의 공연 수익으로 에레지아의 재건을 돕는다','우타는 음악으로 생긴 수익을 폐허가 된 고향의 복구에 보냈다. 우리 배는 그녀의 집으로 남았다.',{money:-200000,reputation:8,happiness:5},(P,s)=>{writePostEvents(s).shanksUtaPerformer='rebuild';utaBond(P,s,7,5,'에레지아 복구를 돕는 음악가');A.achievement?.('우타와 이어 가는 새로운 시대')},'우타 동행 유지 · 복구 지원 20만 베리')],'uta']
}
function childOption(key,id,title,outcome,effect,lesson,amount=1,after=null){
 const name=key==='m'?'미루':key==='r'?'렌':'루피'
 return option(title,outcome,effect,(P,s)=>{
  const d=s.mentors[key]
  if(d?.lessons?.[id])return
  const n=mentor(P,key,amount,lesson)
  const data=s.mentors[key];(data.lessons||={})[id]={lesson,age:P.age}
  A.companionGrowthNotice?.(n,'어린 시절 함께 배운 것: '+lesson)
  if(after)after(n,data)
 },name+(key==='l'?' 성장 +':' 준비 +')+amount+' · 친밀도 +'+amount*5)
}
function childhoodRecall(s,key,id,first,second,firstLesson){
 const lesson=s.mentors?.[key]?.lessons?.[id]?.lesson
 return lesson?'\n\n'+(lesson===firstLesson?first:second):''
}

// Original speculative final chapter. Persist the actual choices and outcomes,
// not a separate ending roll, so loading cannot change the conclusion.
const endingTitles={guide:'새로운 시대의 인도자',king:'붉은 머리의 해적왕',sword:'전설의 검사',uta:'아버지와 딸의 항해',justice:'정의와 자유',sacrifice:'새로운 시대에 바친 목숨'}
const endingArt={guide:'straw hat',king:'Red Hair Pirates',sword:'Mihawk',uta:'Uta',justice:'Marine Luffy',sacrifice:'Shanks'}
const finalData=s=>s.finale||{}
const finalSet=(s,k,v)=>{(s.finale||={})[k]=v}
const finalChoice=(title,outcome,effect,k,v,desc)=>option(title,outcome,effect,(P,s)=>finalSet(s,k,v),desc)
function rememberFinalLuffy(P,s){
 const marine=gomuIF(s),w=s.worldState.characters||=(Object.create(null))
 const n=P.npcs.find(x=>marine?x.shanksMarineLuffy:x.shanksMentor==='l')
 w.luffy={...(w.luffy||{}),alive:true,fruit:marine?null:'고무고무 열매',career:marine?'해군':'해적',location:P.place.name}
 if(n){n.rel=clamp((n.rel||0)+5);n.lastSeen=P.age}
}
function chooseReunion(P,s,intent,hat){
 finalSet(s,'intent',intent);rememberFinalLuffy(P,s)
 if(!gomuIF(s)&&hat!==undefined){P.flags.storyStrawHat=hat;s.worldState.characters.luffy.strawHat=!hat;finalSet(s,'hatReturned',hat)}
}
function commitFinalEnding(P,s,key){
 if(finalData(s).ending)return
 if(key==='king'&&!finalData(s).chartPrepared)return
 if(key==='sword'&&!P.flags.bestSword)return
 if(key==='uta'&&(postEvents(s).shanksUtaRoute!=='aboard'||!postEvents(s).shanksUtaPerformer||!utaNpc(P)?.alive))return
 if(key==='justice'&&!gomuIF(s))return
 if(key==='sacrifice'&&finalData(s).protection!=='sacrifice')return
 finalSet(s,'ending',key);writePostEvents(s).shanksFinalEnding=key
 A.achievement?.('샹크스 엔딩 — '+endingTitles[key])
 if(key==='king'){
  P.flags.raftel=true;P.flags.pirateKingAchieved=true;bounty(P,5600000000)
  A.king?.(P);A.achievement?.('붉은 머리의 해적왕')
  s.ifHistory.push('IF · 샹크스가 라프텔에 도달하여 해적왕 등극')
  s.worldState.characters.shanks={alive:true,career:'해적',title:'해적왕',location:'라프텔'}
 }else if(key==='sacrifice'){
  finalSet(s,'sacrificeCommitted',true);finalSet(s,'deathAge',P.age)
  s.worldState.characters.shanks={alive:false,deathCause:'루피를 지키기 위한 마지막 전투',location:P.place.name}
  s.worldState.characters.luffy={...(s.worldState.characters.luffy||{}),alive:true,rescuedByShanks:true,career:gomuIF(s)?'해군':'해적',fruit:gomuIF(s)?null:'고무고무 열매'}
  writePostEvents(s).shanksSacrificedForLuffy=true
  s.ifHistory.push('IF · 루피를 지키기 위해 샹크스가 희생됨')
  A.storyNews?.('붉은 머리 샹크스, 새로운 시대를 지키고 바다에서 별이 되다')
 }else{
  s.worldState.characters.shanks={alive:true,career:'해적',title:P.flags.bestSword?'세계 최강의 검사':'사황',location:P.place.name}
  if(key==='guide')A.storyNews?.('붉은 머리 샹크스, 다음 세대의 항해를 응원하다')
 }
}
function finalText(P,s){
 const f=finalData(s),e=postEvents(s),key=f.ending|| (gomuIF(s)?'justice':'guide')
 const t={
  guide:'루피는 마침내 어린 시절 자신이 내걸었던 꿈을 향해 스스로 나아갈 사람이 되었다. 더는 길을 정해 줄 필요가 없다. 두 해적단은 서로의 깃발을 바라보며 작별했다. 오래전 로저가 내게 던졌던 질문에 이제야 답할 수 있을 것 같다. 내가 원했던 바다는 내가 가진 바다가 아니라, 모두가 저마다의 꿈을 향해 떠날 수 있는 바다였다.',
  king:'마지막 섬에 첫발을 디뎠다. 버기의 병간호를 위해 로저의 배에서 남았던 날 이후 오랫동안 꿈꿔 온 순간이다. 숨겨진 보물과 역사의 진실을 동료들과 마주했다. 이번에는 빨간 머리 해적단의 이름으로 세상에 새로운 해적왕이 태어났다. 루피도 자신의 시대를 살아가기 위해 다시 돛을 올렸다.',
  sword:'미호크는 자신의 흑도를 거두고 승부의 결과를 인정했다. 술 한 병으로 시작된 두 사람의 경쟁은 수십 년을 지나 마침내 세계 최강의 검사라는 결실로 돌아왔다. 더 이상 서로의 자리를 증명할 필요는 없다. 둘은 오랜 친구로서 잔을 들었다.',
  uta:'우타는 자신과 같은 꿈을 가진 아이들이 모인 항구에서 마지막 공연을 열었다. 한때 에레지아에서 모든 것을 잃었던 어린 딸은 이제 사람들에게 선택할 자유를 주는 음악가가 되었다. 공연이 끝나자 우타는 레드 포스호로 돌아왔다. 그녀가 다시 나를 아버지라 부르는 순간, 오래전 내린 선택이 옳았음을 느꼈다.',
  justice:'해군의 제복을 입은 루피와 붉은 깃발을 단 샹크스. 서로 같은 길을 가지 않더라도 사람을 지키겠다는 뜻은 다르지 않았다. 둘은 각자의 정의를 지키며 다시 바다로 나아갔다. 어느 한쪽의 자유도 다른 사람의 삶을 빼앗지 않도록, 다음 시대는 그들의 손에 맡겨졌다.',
  sacrifice:'검은수염의 추격을 막아 동료들이 루피를 안전한 배로 옮길 시간을 벌었다. 마지막 힘을 다한 샹크스는 레드 포스호로 돌아왔지만 끝내 회복하지 못했다. 곁에 남은 루피에게 말했다. “네가 갈 바다는 네가 정해. 내가 너를 믿었듯, 너도 네 동료를 믿어.”\n\n바다가 고요해졌을 때 그리폰과 붉은 깃발만이 마지막 인사를 대신했다. 루피는 눈물을 닦고 자신의 길을 계속 걸어갔다. 샹크스가 지켜 낸 것은 보물이 아니라 아직 끝나지 않은 한 사람의 인생이었다.'
 }[key]
 let tail=''
 if(key!=='sacrifice'){
  if(f.hatReturned)tail+='\n\n루피가 돌려준 밀짚모자를 다시 손에 쥐었다. 로저에게 받았던 모자가 마침내 돌아왔다.'
  else if(!gomuIF(s))tail+='\n\n밀짚모자는 여전히 루피의 머리 위에 있었다. 그 약속은 더 이상 미완성의 약속이 아니었다.'
  if(key!=='uta'&&e.shanksUtaRoute==='aboard'&&utaNpc(P)?.alive)tail+='\n우타는 선원들과 함께 새 시대의 노래를 불렀다.'
  if(key!=='sword'&&P.flags.bestSword)tail+='\n미호크는 세계 최강의 검사로 인정받은 샹크스에게 마지막 축배를 건넸다.'
  if(e.shanksAceSaved)tail+='\n정상전쟁에서 지켜 낸 에이스의 안부도 전해졌다.'
 }else{
  if(e.shanksUtaRoute==='aboard'&&utaNpc(P)?.alive)tail+='\n\n우타는 아버지에게 배웠던 노래를 끝까지 기억하겠다고 했다. 베크맨과 선원들이 그녀 곁을 지켰다.'
  if(P.flags.bestSword)tail+='\n미호크는 그리폰 앞에 조용히 술잔을 내려놓았다.'
 }
 return {title:endingTitles[key],body:t+tail,art:endingArt[key],key}
}
const finalExtra={
 finalMemorial:(P,s)=>['오래전 떠나보낸 아이들','미루와 렌을 기억하는 작은 표지 앞에 항해일지와 목검을 놓았다. '+mentorFateText(P,'m')+' '+mentorFateText(P,'r')+'\n\n자신의 삶을 선택하라고 격려했던 아이들에게 마지막 항해의 이야기를 들려주고 싶었다. 로저의 배에서 배운 약속이 이제 내 배의 약속이 되었다.',[
  finalChoice('두 아이의 이름으로 마지막 항해를 준비한다','선원들과 잔을 올리고 그들이 남긴 꿈을 기억했다.',{happiness:4,bond:4},'memorial',true,'인연의 후일담 · 행복 +4')],'shanks'],
 finalRayleigh:()=>['스승에게 건네는 작별 인사','샤본디에서 레일리를 만났다. 그는 어린 견습 선원이 이제 사황이 되어 마지막 항해를 준비하는 모습을 한참 바라보았다. 로저의 시대는 이미 끝났다. 이번에는 자신의 이름으로 세상에 답할 차례라고 말했다.',[
  finalChoice('선장에게 배운 가르침을 끝까지 지키겠다고 말한다','레일리는 잔을 들어 앞으로의 항해를 축복했다.',{knowledge:4,health:6},'rayleigh','will','지식 +4 · 건강 +6'),
  finalChoice('마지막 항해를 앞두고 한 번 더 조언을 구한다','레일리는 답을 직접 가르쳐 주는 대신, 동료의 판단을 믿으라고 했다.',{sword:3,obs:3},'rayleigh','advice','검술 +3 · 견문색 +3')],'rayleigh'],
 finalBuggy:()=>['한때 함께했던 견습 선원','버기가 크로스 길드의 깃발을 내걸고 나타났다. 오래전 마지막 섬을 향한 항해가 시작될 때 아픈 버기 곁에 남았던 날이 떠올랐다. 이제 둘 모두 선장이 되었다.',[
  finalChoice('이번에는 각자의 배로 함께 마지막 바다까지 가자고 제안한다','버기는 자신이 먼저 보물을 찾을 것이라 으스댔지만, 적에게 방해받지 않도록 서로 돕기로 했다.',{bond:4,knowledge:3},'buggyAlliance',true,'버기와 한시적 항해 협력'),
  finalChoice('각자의 깃발 아래 승부하자고 약속한다','버기는 씩 웃으며 자신의 배로 돌아갔다.',{reputation:3},'buggyAlliance',false,'각자의 항해')],'buggy'],
 finalReunion:(P,s)=>gomuIF(s)?['해군 루피와 붉은 머리','해군 루피가 자신의 함선을 이끌고 찾아왔다. 한쪽은 해군, 다른 쪽은 해적이지만 서로가 지키고자 하는 것이 무엇인지 알고 있었다. 마지막 바다에서 각자의 정의를 어떻게 대할지 결정하자.',[
  option('루피의 정의를 존중하며 서로의 길을 응원한다','루피는 해군으로서 사람을 지키겠다고 약속했다.',{relationship:5},(P,s)=>chooseReunion(P,s,'marinePeace'),'정의와 자유 엔딩으로 이어짐'),
  option('정의와 자유를 걸고 한번 제대로 겨루자고 제안한다','루피는 안전한 곳에서 정정당당히 승부를 내자고 답했다.',{health:10},(P,s)=>chooseReunion(P,s,'marineDuel'),'해군 루피와 최종 결투 가능')],'luffy_marine']:
 ['마침내 돌아온 밀짚모자','오래전 후샤 마을에서 울던 아이는 이제 자신의 깃발 아래 동료들과 바다를 누비고 있었다. 루피는 내 앞에 서서 낡은 밀짚모자를 벗었다.\n\n“샹크스, 이제 약속한 때가 된 거지?”\n\n로저가 내게 맡겼던 모자를 바라보았다. 이번에는 누구의 꿈을 선택할 차례일까.',[
  option('루피에게 밀짚모자를 돌려받는다','루피는 모자를 건네며 자신만의 항해를 계속할 것이라 말했다.',{happiness:8},(P,s)=>chooseReunion(P,s,'guide',true),'밀짚모자 회수 · 루피의 꿈을 존중'),
  option('이제 그 모자는 너의 것이라고 말한다','루피는 모자를 다시 쓰고 환하게 웃었다.',{happiness:8,relationship:4},(P,s)=>chooseReunion(P,s,'guide',false),'밀짚모자 계승 · 루피의 꿈을 존중'),
  option('원피스를 두고 마지막 승부를 약속한다 · IF','루피는 자기 동료들과 당당히 경쟁하겠다고 외쳤다.',{health:15},(P,s)=>chooseReunion(P,s,'rival',false),'루피와의 결투 승리 시 해적왕 루트')],'luffy'],
 finalThreat:(P,s)=>['마지막 해전 — 검은수염의 그림자','재회를 끝내기도 전에 검은수염 해적단이 짙은 어둠과 함께 나타났다. 티치는 마지막 섬을 노리는 경쟁자들을 한꺼번에 제거하고 싶어 했다. 루피의 배는 동료들을 피신시키느라 위험에 놓였다.\n\n'+(gomuIF(s)?'해군 루피와 빨간 머리 해적단은 적이 아니라 같은 위기에 맞선 두 선장이었다.':'한때 흰수염에게 경고했던 바로 그 사내가 이번에는 루피의 앞길을 가로막고 있다.')+' 루피를 지킬 방법을 정해야 한다.',[
  finalChoice('루피와 힘을 합쳐 검은수염에게 맞선다','두 배가 서로의 퇴로를 지키며 전투를 준비했다.',{health:15,bond:4},'protection','fight','실제 최종 전투 · 승패에 따른 분기'),
  finalChoice('루피를 피신시키고 대신 검은수염을 막아선다 · 희생 엔딩','루피와 동료들을 안전한 곳으로 보내고 티치의 앞에 섰다.',{bond:5},'protection','sacrifice','샹크스가 사망하는 확정 엔딩 · 자유 인생 불가')],'teach'],
 finalEnemy:()=>['검은수염과의 최후의 격돌','티치가 어둠의 힘을 펼쳤다. 상처를 남겼던 오래전의 기억이 떠올랐지만 지금 지켜야 할 사람들은 달라졌다. 루피와 동료들이 퇴로를 열고 있다. 이번에는 검을 놓지 않는다.',[
  option('그리폰을 들고 검은수염과 싸운다','')],'teach'],
 finalEnemyResult:(P,s)=>finalData(s).enemyWon?['어둠을 물리친 두 깃발','검은수염의 함대가 물러났다. 루피와 동료들은 빨간 머리 해적단과 합류해 살아남은 사람들을 구조했다. 이제 방해 없이 두 사람이 나눴던 약속을 마무리할 수 있다.',[
  finalChoice('루피에게 마지막 결정을 맡긴다','서로의 생존을 확인하고 원래의 약속으로 돌아갔다.',{bond:4,happiness:5},'luffySafe',true,'루피 생존 · 마지막 약속 진행')],'luffy']:
 ['바다에 남은 선택','검은수염의 압도적인 힘에 밀렸다. 레드 포스호가 루피의 배를 구할 수 있는 짧은 시간을 벌었다. 무리해서 다시 싸우는 대신 함께 후퇴하거나, 마지막까지 남아 추격을 막을 수 있다.',[
  finalChoice('동료들과 루피를 데리고 안전한 곳으로 물러난다','베크맨의 지휘 아래 두 배는 추격을 벗어나 안전한 항로로 빠져나갔다.',{health:16,bond:3},'luffySafe',true,'루피 생존 · 원피스 경쟁 포기'),
  finalChoice('루피가 살아갈 시간을 남기기 위해 혼자 남는다 · 희생 엔딩','루피를 동료들의 배에 태우고 마지막으로 검을 들었다.',{bond:4},'protection','sacrifice','샹크스가 사망하는 확정 엔딩 · 자유 인생 불가')],'teach'],
 finalSacrifice:()=>['마지막으로 지켜 낸 약속','루피가 위험에서 벗어날 때까지 샹크스는 적의 앞을 막았다. 선원들이 돌아왔을 때 그는 이미 깊은 상처를 입고 있었다. 더 이상 자신의 꿈을 향해 나아갈 수 없음을 알고 루피의 손을 잡았다. 이제 마지막 인사를 할 시간이다.',[
  option('루피에게 앞으로의 시대를 맡기고 눈을 감는다','루피와 동료들은 안전하게 살아남았다. 붉은 머리의 시대는 그가 남긴 약속으로 막을 내렸다.',{},(P,s)=>commitFinalEnding(P,s,'sacrifice'),'최종 희생 엔딩 확정')],'shanks'],
 finalDuel:(P,s)=>gomuIF(s)?['정의와 자유의 마지막 승부','검은수염의 위기는 끝났다. 해군 루피는 자신의 정의를 검증해 보고 싶다고 했다. 능력자가 되지 않은 루피가 단련한 무투술과 패기에 맞서 정정당당히 승부하자.',[option('해군 루피와 마지막 결투를 한다','')],'luffy_marine']:
 ['두 선장의 마지막 승부','검은수염의 방해가 사라졌다. 루피는 자신과 동료들의 꿈을 걸고 샹크스와 마지막 승부를 겨룬다. 이긴 쪽이 해적왕의 길을 먼저 걷기로 약속했다.',[option('루피와 원피스를 건 최종 결투를 한다','')],'luffy'],
 finalDuelAfter:(P,s)=>['승부가 끝난 뒤',gomuIF(s)?(finalData(s).luffyWon?'샹크스가 승부에서 앞섰다. 루피는 다음에는 반드시 이기겠다며 자신의 정의를 계속 갈고닦기로 했다.':'해군 루피가 승리했다. 샹크스는 자신과 다른 길을 택한 젊은이의 실력을 인정했다.'):(finalData(s).luffyWon?'샹크스가 마지막 승부에서 승리했다. 루피는 약속을 지키겠다며 마지막 섬의 항로를 먼저 내주었다.':'루피가 마지막 승부에서 승리했다. 샹크스는 로저에게 이어받은 시대가 그에게도 이어졌음을 인정했다. 다가올 바다는 이제 루피의 것이다.'),[
  finalChoice('서로의 승부를 인정하고 악수를 나눈다','두 사람은 승패와 관계없이 서로의 모험을 응원했다.',{happiness:6,relationship:4},'duelAcknowledged',true,'승부 확정')],gomuIF(s)?'luffy_marine':'luffy'],
 finalMarineVoyage:()=>['자신의 길을 선택할 때','해군 루피는 함대로 돌아간다. 샹크스에게는 여전히 마지막 섬을 찾아갈 자유도, 동료들과 지금의 바다를 누빌 자유도 있다.',[
  finalChoice('해군 루피의 정의와 각자의 자유를 존중한다','두 사람은 서로 다른 길에서 사람들을 지키기로 했다.',{happiness:5},'marineVoyage',false,'정의와 자유 또는 다른 달성한 결말'),
  finalChoice('해적왕을 향해 마지막 섬까지 항해한다 · IF','해군 루피는 샹크스가 자신의 길을 결정할 수 있도록 항로를 막지 않았다.',{health:10},'marineVoyage',true,'라프텔 도달 루트')],'luffy_marine'],
 finalNavigation:(P,s)=>['네 개의 단서가 가리키는 곳',(postEvents(s).shanksKidPoneglyphs?'키드에게서 확보했던 로드 포네그리프 사본을 포함해':'엘바프에서 놓쳤던 탁본을 동료들의 정보망으로 다시 확보하고')+' 네 개의 탁본을 모았다. 오랫동안 모은 해독 기록과 새로운 시대의 항해 지식을 대조하자 마지막 섬의 위치가 드러났다. '+(finalData(s).buggyAlliance?'버기도 자신의 배로 이 항해에 함께한다.':'빨간 머리 해적단은 자신들의 힘으로 항해에 나선다.'),[
  finalChoice('로드 포네그리프의 좌표를 맞추고 출항한다','베크맨과 항해사가 새로운 항로를 마련했다.',{knowledge:8,bond:5},'chartPrepared',true,'로드 포네그리프 4개 · 라프텔 항로 확보')],'beckman'],
 finalRaftel:(P,s)=>['마지막 섬 — 라프텔','마침내 로저가 다녀온 섬의 해안에 발을 디뎠다. '+(finalData(s).buggyAlliance?'버기와 다시 마주했다. 오래전 함께 가기로 했던 약속도 마침내 지켰다.':'그날 함께 가지 못했던 버기의 얼굴이 잠시 떠올랐다.')+' 선원들과 오래전에 남겨진 역사의 흔적을 발견했다. 이제 빨간 머리 해적단의 항해에 자신의 답을 내릴 차례다.',[
  option('동료들과 함께 원피스를 발견한다','붉은 머리 샹크스가 새로운 해적왕으로 인정받았다.',{happiness:15,reputation:8,bond:5},(P,s)=>commitFinalEnding(P,s,'king'),'해적왕 달성 · 최종 현상금 56억 베리')],'shanks'],
 finalFarewell:(P,s)=>['어떤 이름으로 바다에 남을 것인가','마지막 해전과 재회를 끝냈다. 지금까지 걸어온 길에서 무엇을 가장 소중히 지켜 왔는지 생각했다. '+(P.flags.bestSword?'세계 최강의 검사 칭호를 손에 넣었다. ':'')+(postEvents(s).shanksUtaRoute==='aboard'?'우타는 선원들과 함께 새로운 음악을 만들고 있다. ':'')+'마지막으로 자신의 시대를 어떤 기억으로 남길지 정한다.',[
  option(gomuIF(s)?'해군 루피와 각자의 정의를 이어 간다':'루피가 열어 갈 새 시대를 응원한다','다음 세대의 선택을 존중하며 마지막 인사를 나누었다.',{},(P,s)=>commitFinalEnding(P,s,gomuIF(s)?'justice':'guide'),gomuIF(s)?'정의와 자유 엔딩':'새로운 시대의 인도자 엔딩'),
  ...(P.flags.bestSword?[option('미호크와 마지막 축배를 나눈다','오랜 라이벌이 서로의 검술과 삶을 축하했다.',{happiness:5},(P,s)=>commitFinalEnding(P,s,'sword'),'전설의 검사 엔딩')]:[]),
  ...(postEvents(s).shanksUtaRoute==='aboard'&&postEvents(s).shanksUtaPerformer&&utaNpc(P)?.alive?[option('우타와 마지막 공연을 연다','우타는 아버지를 위해 자신이 만든 노래를 불렀다.',{happiness:8},(P,s)=>commitFinalEnding(P,s,'uta'),'아버지와 딸의 항해 엔딩')]:[])],'shanks']
}
const extra={
 rogerLesson:()=>['로저가 보여 준 검격','선장이 검에 패기를 모으는 모습을 멀리서 지켜보았다. 레일리는 흉내부터 내기보다는 검을 쥐는 손과 발의 균형부터 익히라고 했다.',[
 option('기본 자세를 반복한다','레일리가 자세를 바로잡아 주었다.',{sword:6,combat:2},null,'검술 +6 · 전투력 +2'),
 option('패기가 어떻게 흐르는지 관찰한다','검에 힘이 모이는 순간을 기억해 두었다.',{knowledge:5},(P)=>hakiFloor(P,{견문색:5}),'지식 +5 · 견문색 입문')],'roger'],
 yasopp:()=>['시롭 마을의 명사수','먼 거리의 표적을 맞히는 야솝을 만났다. 새로운 바다에서 실력을 펼치고 싶다는 그는 무슨 일을 맡게 될지 물었다.',[
 option('저격수로 합류해 달라고 부탁한다','야솝이 자신의 총을 챙겨 배에 올랐다.',{relationship:4},P=>enlist(P,'yasopp'),'야솝 영입 · 관계 +4'),
 option('함께 항해 계획을 짜고 영입한다','야솝은 앞으로의 항로를 함께 검토한 뒤 동료가 되었다.',{knowledge:5},P=>enlist(P,'yasopp'),'야솝 영입 · 지식 +5')],'yasopp'],
 roux:()=>['럭키 루와 새 선원들','항구에서 만난 럭키 루는 요리 솜씨와 전투 실력을 갖추고 있었다. 마침 함께 일할 배를 찾는 선원들도 있었다.',[
 option('럭키 루와 선원 둘을 영입한다','럭키 루가 식량을 꾸리고 새 선원들과 함께 배에 올랐다.',{relationship:4},(P,s)=>{enlist(P,'roux');s.sailors+=2;crewCount(P)},'럭키 루 영입 · 선원 +2'),
 option('럭키 루에게 보급 관리를 맡긴다','럭키 루가 남은 식량을 정리한 뒤 해적단에 합류했다.',{knowledge:4},P=>{enlist(P,'roux');P.vessel.food=Math.min(100,P.vessel.food+20)},'럭키 루 영입 · 식량 +20')],'roux'],
 firstBounty:()=>['처음 붙은 수배서','얼마 전 동료들과 해군의 추격을 따돌린 일이 신문에 실렸다. 항구의 벽에는 처음으로 우리 해적단의 선장 이름이 적힌 수배서가 붙었다.',[
 option('동료들과 첫 수배서를 확인한다','처음 받은 현상금 1,500만 베리. 베크맨은 이제부터 해군의 추격이 거세질 것이라 일러 주었다.',{reputation:3,infamy:3},P=>bounty(P,15000000),'현상금 1,500만 베리 · 명성 +3')]],
 griffon:()=>['새로운 검, 그리폰','지금까지 쓰던 검은 연이은 항해와 수련으로 날이 많이 상했다. 항구의 무기상에서 손에 잘 맞는 긴 검을 발견했다. 베크맨은 제대로 된 무기를 마련할 때라고 말했다.',[
 option('그리폰을 받아 새 검으로 삼는다','그리폰을 검집에 넣었다. 이제부터 이 검으로 나만의 검술을 만들어 갈 것이다.',{sword:4},P=>add(P,'그리폰'),'그리폰 획득 · 검술 +4')]],
 redForce:()=>['레드 포스호의 첫 항해','새 동료들이 늘어나자 작은 배로는 신세계 항해를 감당하기 어려워졌다. 워터 세븐의 조선공들과 상의해 더 큰 선박을 마련했다.',[
 option('선체와 보급창을 튼튼하게 만든다','레드 포스호가 완성되었다. 항해 중 모은 전리품으로 건조비를 충당하고 남은 자금도 정산했다. 더 넓은 선실과 보급창이 생겨 새로운 선원들을 맞을 수 있게 되었다.',{knowledge:4},(P,s)=>{s.sailors+=10;vessel(P,'레드 포스호','갤리온');P.vessel.food=100;effects(P,{money:1800000})},'갤리온 레드 포스호 · 추가 선원 10명 · 식량 100 · 잔금 180만 베리'),
 option('전투 준비와 항해 인원을 보강한다','레드 포스호에 새 선원들이 합류했다. 전리품으로 건조비를 정산하고 남은 자금을 마련했다. 적의 추격을 뚫고 더 먼 바다로 갈 준비를 마쳤다.',{combat:4},(P,s)=>{s.sailors+=14;vessel(P,'레드 포스호','갤리온');effects(P,{money:1800000})},'갤리온 레드 포스호 · 추가 선원 14명 · 전투력 +4 · 잔금 180만 베리')]],
 oneArm:()=>['한 팔로 다시 익히는 검술','왼팔을 잃은 뒤에는 익숙하던 검술도 뜻대로 되지 않았다. 무게중심을 바꾸고, 그리폰을 휘두르는 새로운 방법을 찾아야 했다. 베크맨은 서두르지 말라고 조언했다.',[
 option('한 손 검술의 기본을 다시 익힌다','자세와 보법부터 다시 익혀 한 팔로도 힘을 전할 수 있게 되었다.',{sword:10,combat:4},null,'검술 +10 · 전투력 +4'),
 option('견문색으로 상대의 움직임을 먼저 읽는다','상대의 빈틈을 예측하고 필요한 순간에만 힘을 쓰는 법을 익혔다.',{obs:12,sword:5},null,'견문색 +12 · 검술 +5')],'beckman'],
 newCrew:()=>['신세계를 함께 누빌 간부들','더 먼 항해를 앞둔 배에 선의 혼고, 항해사 빌딩 스네이크와 전투원 라임주스, 음악가 본크 펀치가 합류할 뜻을 밝혔다. 각자의 역할을 분명히 정해 주기로 했다.',[
 option('항해와 의료 담당에게 장비를 우선 지원한다','새 간부들의 역할이 정해졌다. 선원들은 긴 항해를 준비했다.',{knowledge:5,health:8},(P,s)=>{for(const key of ['hongo','limejuice','buildingSnake','bonk'])enlist(P,key);s.sailors+=6;crewCount(P)},'간부 4명 · 선원 6명 영입 · 건강 +8'),
 option('전투 담당과 합동 훈련한다','새 간부들과 손발을 맞추며 배를 지키는 훈련을 했다.',{combat:5,bond:4},(P,s)=>{for(const key of ['hongo','limejuice','buildingSnake','bonk'])enlist(P,key);s.sailors+=6;crewCount(P)},'간부 4명 · 선원 6명 영입 · 전투력 +5')]],
 mTrial:()=>['미루의 첫 항해 연습','다음 날 미루는 조선소에서 만난 친구 둘을 데리고 나타났다. 만든 뗏목으로 운하를 따라 짧은 모험을 하고 싶다고 했다. 어제와 달리 무거운 짐을 한쪽에만 실어 뗏목이 기울어져 있었다.\n\n선장은 혼자 모든 것을 결정하는 사람이 아니다. 미루가 직접 친구들과 해결하도록 지켜보기로 했다.',[
 option('동료들이 각자 맡을 일을 정하도록 돕는다','친구들은 방향을 잡는 사람, 짐을 정리하는 사람을 나눴다. 미루는 모두의 의견을 듣고 뗏목을 출발시켰다.',{relationship:3},P=>mentor(P,'m',2,'협력'),'미루 준비 +2 · 친밀도 +10'),
 option('조류를 읽고 짐을 나누는 법을 가르친다','미루는 물살과 무게중심을 살펴보고 친구들과 짐을 옮겼다. 짧은 운하 항해를 무사히 마쳤다.',{knowledge:3},P=>mentor(P,'m',2,'항해'),'미루 준비 +2 · 친밀도 +10')]],
 rTrial:()=>['렌과 목검을 맞대다','어선이 돌아온 다음 날 렌이 목검 두 자루를 가져왔다. 조금 전까지도 등대 계단을 닦던 아이였다. 렌은 힘껏 검을 휘둘렀지만 발을 옮길 때마다 균형이 무너졌다.\n\n어린 시절 레일리에게 배웠던 기본 자세가 떠올랐다.',[
 option('검을 쥐는 법과 발의 위치부터 가르친다','렌은 몇 번이고 자세를 바로잡으며 검을 내려놓는 순간까지 연습했다.',{sword:2},P=>mentor(P,'r',2,'검술'),'렌 준비 +2 · 친밀도 +10'),
 option('상대의 공격을 피하고 동료를 지키는 법을 가르친다','렌은 무리하게 공격하기보다 주변을 살피고 피하는 법을 배웠다.',{relationship:3},P=>mentor(P,'r',2,'구조'),'렌 준비 +2 · 친밀도 +10')]],
 mCargo:()=>['미루의 첫 선장 일','운하를 돌고 돌아온 미루가 조선소에서 빌린 연장을 돌려주지 않았다는 사실을 깨달았다. 친구 하나는 미루가 선장이니 대신 가져다주면 된다고 했고, 또 한 명은 자신이 열심히 했는데 왜 같이 혼나야 하느냐고 투덜거렸다. 미루는 두 사람을 바라보다 내 쪽을 돌아보았다.',[
 childOption('m','mCargo','빌린 물건을 직접 돌려주고 사과하도록 한다','미루는 친구들과 연장을 정리해 주인에게 돌려주었다. 맡은 일을 끝내는 것까지가 항해라는 사실을 배웠다.',{relationship:2},'선장의 책임',2),
 childOption('m','mCargo','다음 항해를 위한 물품 목록을 함께 만든다','미루는 빌린 물건과 각자 맡은 일을 종이에 적었다. 친구들도 더 이상 누가 무엇을 맡았는지 다투지 않았다.',{knowledge:2},'보급 관리')]],
 mFlag:()=>['미루 해적단의 깃발','미루가 헌 천을 펼쳐 놓고 친구들과 자신들의 깃발을 그리고 있었다. 한 친구는 무엇이든 빼앗는 무서운 해적을 그리고 싶어 했고, 미루는 아직 이름도 정하지 못했다고 했다. 천 한쪽에는 자신들이 만든 작은 배 그림이 있었다.',[
 childOption('m','mFlag','동료들이 함께 정한 깃발이면 좋겠다고 말한다','미루는 친구들이 그린 그림을 하나씩 모아 깃발에 넣었다. 모두가 자신의 깃발이라 여기게 되었다.',{happiness:3},'동료의 깃발'),
 childOption('m','mFlag','어떤 해적이 되고 싶은지 먼저 정해 보라고 한다','미루는 도둑질보다 모험을 하고 싶다고 이야기했다. 친구들과 배의 이름도 함께 정했다.',{relationship:3},'나만의 해적단',2)]],
 mRevisit:(P,s)=>['열세 살이 된 미루','두 해 만에 워터 세븐에 들렀다. 미루는 이제 조선소 일을 조금씩 돕고 있었고, 손에 굳은살도 생겼다. 처음 만든 뗏목은 창고 한구석에 있었지만 친구들이 그린 깃발은 창문에 걸려 있었다. 미루는 아직 바다에 나갈 배는 없지만 직접 돈을 모으고 있다며 기록장을 내밀었다.',[
 childOption('m','mRevisit','어떤 장비가 필요한지 비용을 함께 계산한다','미루는 배를 사는 비용뿐 아니라 보급품과 수리비도 필요하다는 것을 알게 되었다.',{knowledge:3},'항해 예산',2),
 childOption('m','mRevisit','조선소 일을 배울 때 다치지 않도록 조언한다','미루와 친구들은 서로의 일을 확인하며 안전하게 일하는 방법을 익혔다.',{relationship:3},'선박 수리')]],
 mPilot:()=>['미루와 함께 떠난 짧은 항해','열다섯 살이 된 미루가 조선소에서 빌린 작은 배를 몰아 보겠다고 찾아왔다. 항구 안에서만 항해할 수 있도록 허락받았다고 한다. 친구들이 조타와 돛을 맡았고, 베크맨도 옆에서 지켜보기로 했다. 항구 입구에서 예상보다 거센 물살이 배를 옆으로 밀어냈다.',[
 childOption('m','mPilot','미루가 스스로 침착하게 방향을 잡도록 지켜본다','미루는 친구들에게 천천히 지시하고 배를 돌려 잔잔한 물로 돌아왔다. 처음으로 위험한 순간에 선장 역할을 해냈다.',{relationship:3},'침착한 지휘',2),
 childOption('m','mPilot','안전한 항구로 돌아오는 길부터 알려 준다','미루는 무리해서 전진하지 않고 쉴 곳을 찾았다. 친구들과 함께 다음 항해를 위한 항로를 다시 정했다.',{knowledge:3},'안전한 귀항')]],
 mGift:()=>['미루의 항해일지 첫 장','워터 세븐을 떠나기 전 미루에게 작은 빈 항해일지를 건넸다. 몇 년 더 준비한 뒤에는 자신의 배로 여행을 떠나겠다고 한다. 아직 첫 장은 비어 있었다. 미루는 무엇부터 적으면 좋을지 물었다.',[
 childOption('m','mGift','동료와 함께 돌아오겠다는 약속을 적어 준다','미루는 첫 장에 약속을 옮겨 적고 이름을 새겼다. 언젠가 그 약속이 지켜진 이야기를 들려주겠다고 했다.',{happiness:4},'귀항 약속',2),
 childOption('m','mGift','지금까지 함께 다녔던 항로표를 그려 준다','미루는 항로표를 일지에 끼우고 다음 장부터 자기 모험을 기록하겠다고 말했다.',{knowledge:3},'첫 항로표')]],
 rBandage:()=>['렌과 낡은 붕대','대련을 마치고 렌과 부두를 걷는데, 짐을 나르던 어부가 손을 다쳐 앉아 있었다. 렌은 목검을 내려놓고 뛰어갔지만 어떻게 도와야 할지 몰랐다. 로저 해적단에서 선원들이 다쳤을 때 서로 돕던 일이 떠올랐다.',[
 childOption('r','rBandage','깨끗한 천을 찾아 어른에게 도움을 요청하게 한다','렌은 어부에게 휴식할 곳을 마련하고 어른에게 도움을 청했다. 검술 외에도 배워야 할 일이 있다는 것을 알게 되었다.',{relationship:3},'동료 돌보기',2),
 childOption('r','rBandage','어부가 쓰던 짐을 대신 나르도록 한다','렌은 남은 짐을 옮겨 주고 어부가 무사히 집에 갈 수 있도록 도왔다.',{happiness:3},'작은 도움')]],
 rMarket:()=>['렌이 검을 뽑지 않은 날','시장에서 또래 아이가 렌의 목검을 빼앗아 장난을 쳤다. 렌은 화가 나서 주먹을 쥐었다. 그러나 곁에 있던 다른 아이가 겁을 먹고 울기 시작했다. 렌은 내게 정말 싸우는 것이 잘못된 일인지 물었다.',[
 childOption('r','rMarket','먼저 목검을 돌려 달라고 말해 보라고 한다','렌은 화를 가라앉히고 자신의 물건을 돌려 달라고 요구했다. 다툼이 커지지 않은 채 목검을 되찾았다.',{relationship:3},'힘을 쓰기 전의 말',2),
 childOption('r','rMarket','울고 있는 아이를 먼저 달래도록 한다','렌은 어린아이를 안심시키고 시장 사람들과 함께 문제를 해결했다.',{happiness:3},'주변을 살피기')]],
 rRevisit:()=>['열한 살이 된 렌','다시 샤본디에 들렀을 때 렌은 아버지가 등대의 일을 할 때마다 기록을 남기고 있었다. 틈틈이 목검도 연습하고 있었지만 이제는 힘껏 휘두르기만 하지 않았다. 렌은 지난 대련 이후 얼마나 나아졌는지 확인해 달라고 했다.',[
 childOption('r','rRevisit','기본 자세를 확인하며 가볍게 대련한다','렌은 공격을 맞히는 것보다 균형을 잃지 않는 데 집중했다. 이전보다 안정적인 움직임을 보였다.',{sword:2},'안정적인 검술',2),
 childOption('r','rRevisit','렌이 쓰는 등대 기록을 함께 살펴본다','풍향과 안개가 심해지는 시간을 적은 기록을 보며 항해에 도움이 되는 지식을 함께 쌓았다.',{knowledge:3},'바다 관측')]],
 rWatch:()=>['렌의 야간 당직','열세 살이 된 렌은 아버지를 도와 야간 당직도 맡고 있었다. 그날 밤 먼바다에서 방향을 잃은 배의 불빛이 보였다. 렌은 전처럼 혼자 뛰어나가려다가 멈춰 섰다. 먼저 주변 어른과 동료에게 역할을 나누어야 한다는 사실을 기억한 것이다.',[
 childOption('r','rWatch','렌에게 신호를 보내는 일을 맡기고 함께 지켜본다','렌은 약속된 신호를 반복해 배가 안전한 방향으로 움직이도록 도왔다. 아버지는 렌의 침착한 행동을 칭찬했다.',{knowledge:3},'당직과 신호',2),
 childOption('r','rWatch','렌과 구조를 돕는 동료들을 부두에서 기다린다','렌은 무사히 들어온 선원들을 맞아 따뜻한 음식을 나누었다. 돌아오는 사람을 맞는 일도 소중하다고 느꼈다.',{relationship:3},'구조 협력')]],
 rGift:()=>['등대 아래서 나눈 약속','샤본디를 떠날 준비를 하자 렌이 낡은 목검을 들고 찾아왔다. 언젠가는 등대를 떠나 자기 배를 타고 싶지만 아버지 혼자 남는 것이 걱정된다고 한다. 렌은 해적이 되더라도 언제든 이곳으로 돌아오겠다고 말했다.',[
 childOption('r','rGift','목검 손잡이에 등대에서 쓰던 끈을 묶어 준다','렌은 오래된 목검을 보관하며 자신이 돌아올 곳을 잊지 않겠다고 다짐했다.',{happiness:4},'등대의 끈',2),
 childOption('r','rGift','아버지와 쓰던 당직 노트에 약속을 남기게 한다','렌은 노트 마지막 장에 자신의 첫 출항 후 다시 돌아오겠다는 약속을 적었다.',{relationship:3},'당직 노트')]],
 lInterview:()=>['루피의 해적단 면접','후샤 마을의 술집에 들어서자 루피가 의자를 끌어다가 앞에 앉았다. 빨간 머리 해적단에 입단하기 위한 면접을 보겠다며, 자신은 고기를 많이 먹고 누구보다 오래 뛰어다닐 수 있다고 자랑했다. 베크맨은 웃음을 참으며 해적단에 그런 직책이 있는지 물었다.',[
 childOption('l','lInterview','해적이 되고 싶은 진짜 이유를 물어본다','루피는 모르는 섬을 찾아가고 마음 맞는 친구들을 만나고 싶다고 대답했다.',{happiness:3},'자유로운 항해',2),
 childOption('l','lInterview','어른이 되어 스스로 동료를 모아 보라고 한다','루피는 아직 승선할 수 없다는 말에 투덜거렸지만 자기 해적단을 만들겠다고 선언했다.',{relationship:3},'나의 동료')],'luffy'],
 lMap:()=>['루피의 엉터리 보물 지도','루피는 모래밭에 막대기로 바다를 그리더니 자신이 찾아갈 섬들을 표시했다. 지도에는 고기가 자라는 섬과 거대한 괴물이 사는 섬도 있었다. 아무리 봐도 실제 지도와는 거리가 멀었지만, 자신만의 모험을 꿈꾸는 표정만큼은 진지했다.',[
 childOption('l','lMap','먼저 동료들을 찾을 항로를 함께 그려 준다','루피는 맨 처음 함께 배를 탈 동료를 찾고 싶다며 출발점을 다시 표시했다.',{relationship:3},'동료를 찾는 항로',2),
 childOption('l','lMap','모르는 섬을 발견할 때마다 지도에 기록하자고 한다','루피는 바다의 빈 곳이 모험할 곳이라며 크게 웃었다. 지도를 술집 벽에 붙여 두기로 했다.',{happiness:3},'나만의 보물 지도')],'luffy'],
 lTraining:()=>['루피와 해적의 체력 단련','루피가 갑판에 올라 훈련하는 선원들을 따라 하고 싶다고 졸랐다. 몸집만 한 밧줄을 들고 이기겠다며 힘을 쓰다가 금세 바닥에 주저앉았다. 럭키 루는 힘을 키우려면 밥도 잘 먹고 잘 쉬어야 한다며 웃었다.',[
 childOption('l','lTraining','무리하지 않고 자세를 지키는 훈련을 함께 한다','루피는 쓰러져도 다시 일어나 작은 밧줄부터 들었다. 조금씩 끝까지 해내는 법을 익혔다.',{combat:2},'끝까지 해내기',2),
 childOption('l','lTraining','선원들과 달리기 시합을 하게 한다','루피는 꼴찌로 들어왔지만 모두와 함께 한 바퀴 더 뛰겠다고 했다.',{happiness:3},'함께 훈련하기')],'luffy'],
 lFair:()=>['루피와 마을의 작은 장터','후샤 마을의 장터에서 루피가 동네 아이들과 작은 놀이 대회를 열었다. 우승 상품은 빵 한 덩어리였다. 마지막 순서가 되자 어린아이가 자기 차례를 놓쳐 울고 있었는데, 루피는 아직 이겨야 한다며 고민하는 듯했다.',[
 childOption('l','lFair','늦은 아이도 한 번 참여하게 하자고 권한다','루피는 그 아이에게 자기 차례를 양보한 뒤, 상품은 모두 나누어 먹자고 했다.',{relationship:3},'함께 즐기는 모험',2),
 childOption('l','lFair','아이들이 정한 규칙을 먼저 물어본다','루피는 아이들과 다시 이야기해 모두가 참여할 수 있는 규칙을 정했다.',{knowledge:2},'선장의 약속')],'luffy'],
 lFruit:()=>['루피에게 생긴 수상한 능력','선원들이 잠시 술집을 비운 사이, 루피가 상자 안에 있던 기묘한 열매를 먹었다. 너무 맛이 없다며 투덜거리던 아이의 손이 갑자기 길게 늘어났다. 가져온 악마의 열매를 먹어 버렸다는 사실을 깨달았다.\\n\\n이제 루피는 바다에 빠지면 스스로 헤엄쳐 나올 수 없게 되었다.',[
 childOption('l','lFruit','악마의 열매가 무엇인지 설명하고 물에 들어가지 말라고 한다','루피는 능력이 신기하다면서도 해변에서는 조심하겠다고 대답했다.',{knowledge:2},'열매의 대가',2,(n,d)=>{n.fruit='고무고무 열매';n.fruitCount=1;d.fruitAccident=true}),
 childOption('l','lFruit','선원들과 루피가 다치지 않도록 살피기로 한다','루피에게 이제 바다에서는 특히 동료의 도움이 필요하다고 알려 주었다.',{relationship:3},'동료의 필요',2,(n,d)=>{n.fruit='고무고무 열매';n.fruitCount=1;d.fruitAccident=true})],'luffy'],
 lRubber:()=>['처음으로 늘어난 주먹','루피는 새로 생긴 고무 같은 몸이 재미있는지 술통을 향해 주먹을 뻗다가 엉뚱한 방향으로 넘어졌다. 몇 번을 시도해도 주먹이 뜻대로 움직이지 않자 얼굴을 찌푸렸다. 그러다가 다시 일어서며 이번에는 다를 것이라고 말했다.',[
 childOption('l','lRubber','사람이 없는 곳에서 천천히 조절하는 법을 연습시킨다','루피는 작은 표적부터 맞히며 자기 몸의 움직임을 익혔다. 아직 서툴렀지만 포기하지 않았다.',{relationship:3},'고무 능력 연습',2),
 childOption('l','lRubber','선원들과 함께 성공한 시도를 축하해 준다','루피는 처음 표적을 맞히자 모두에게 자랑했다. 다음에는 스스로 더 강해지겠다고 했다.',{happiness:3},'다시 도전하기')],'luffy'],
 mentorVisit:(P,s)=>['미루가 모은 동료들','오랜만에 워터 세븐을 찾았다. 부두에서 미루가 뛰어왔다. 이제 그는 조선소에서 일하고 남은 돈으로 항해에 필요한 장비를 마련하고 있었다. 어린 시절 뗏목을 함께 만들었던 친구들도 모여 있었다.\n\n미루는 십여 명의 해적을 거느리는 것보다 서로 믿을 수 있는 작은 해적단을 만들고 싶다고 했다. 그동안 적어 둔 항해 계획을 보여 주었다.'+childhoodRecall(s,'m','mGift','미루는 첫 장에 함께 정했던 귀항 약속을 적어 둔 일지를 꺼냈다.','미루는 어린 시절 우리가 함께 만든 항로표를 펼쳤다.','귀항 약속'),[
 option('항로를 함께 확인하고 보급 계획을 세운다','미루는 항구마다 필요한 식량과 물을 기록하고, 위험할 때 돌아올 곳을 정했다.',{knowledge:3},P=>mentor(P,'m',3,'항해'),'미루 준비 +3 · 친밀도 +15'),
 option('미루가 동료들에게 계획을 설명하게 한다','동료들과 의논한 끝에 미루는 의견이 갈릴 때 결정을 내리는 방법을 익혔다.',{relationship:4},P=>mentor(P,'m',3,'동료'),'미루 준비 +3 · 친밀도 +15')]],
 rReunion:(P,s)=>['어른이 되어 가는 렌','샤본디 제도에 들르자 렌이 등대 앞에서 기다리고 있었다. 목검 대신 실제 검을 들고 있었지만, 아버지의 등대 일은 여전히 거들고 있었다.\n\n“몇 명이 저랑 같이 배를 타겠다고 했어요. 그런데 다들 제가 강하다는 말만 믿고 따라오는 게 아닐까 걱정돼요.”\n\n렌은 검술만큼이나 동료에게 책임을 지는 일에 대해 고민하고 있었다.'+childhoodRecall(s,'r','rGift','렌은 목검 손잡이에 다시 묶은 등대의 끈을 보여 주었다.','렌은 어린 시절 함께 정리했던 당직 노트를 꺼냈다.','등대의 끈'),[
 option('함께 대련하며 힘을 조절하는 법을 가르친다','렌은 무리한 일격을 피하고 동료의 위치를 살피는 훈련을 했다.',{sword:3},P=>mentor(P,'r',3,'검술'),'렌 준비 +3 · 친밀도 +15'),
 option('등대에서 구조 훈련을 함께 한다','렌은 동료들에게 위험한 상황에서 서로를 구조하는 역할을 맡겼다.',{relationship:4},P=>mentor(P,'r',3,'구조'),'렌 준비 +3 · 친밀도 +15')]],
 protect:()=>['붉은 기를 올린 항구','신세계의 작은 항구가 해적들의 약탈로 어려움을 겪고 있다. 주민들은 우리가 떠난 뒤 다시 공격받을까 두려워하고 있었다.',[
 option('동료들과 항구를 지키고 보호를 약속한다','해적단의 붉은 깃발을 내걸자 약탈자들이 물러났다. 주민들은 안도했다.',{reputation:12,bond:5},P=>{P.flags.shanksProtectedPort=true;bounty(P,1200000000)},'현상금 12억 베리 · 명성 +12 · 동료 관계 +5'),
 option('주민의 피난과 복구를 돕는다','피난선을 호위하고 주민들이 항구를 다시 세울 수 있도록 도왔다.',{money:-800000,relationship:8,reputation:6},P=>{P.flags.shanksProtectedPort=true;bounty(P,900000000)},'현상금 9억 베리 · 관계 +8 · 80만 베리 지원')]],
 emperor:(P,s)=>['새로운 바다의 황제',postEvents(s).shanksFormerEmperorWon?'바르가의 패배 이후 그의 깃발을 걷어 낸 항구들이 빨간 머리 해적단의 보호를 받기 시작했다. 다른 세력도 새로운 세력 균형을 인정했다. 신문에 마침내 사황으로 불리는 이름이 실렸다.':'오랜 항해로 빨간 머리 해적단은 신세계의 강대한 세력으로 성장했다. 다른 해적단도 그 이름을 인정하고 있다.',[
  option('사황으로서 동료와 영역을 지키겠다고 선언한다','빨간 머리 해적단이 사황의 한 축으로 인정받았다.',{combat:5,bond:6},P=>{emperor(P);hakiFloor(P,{무장색:55,견문색:55,패왕색:65})},'사황 등극 · 현상금 25억 베리 · 패기 성장')]],
 mentorVoyage:()=>['두 사람의 편지','미루는 동료들과 배를 마련했다고 편지를 보냈다. 렌 역시 첫 항해를 앞두고 가족에게 인사를 준비하고 있다고 한다. 두 사람에게 출항 직전의 마지막 조언을 전할 때가 왔다.',[
 option('두 사람에게 항해 기록과 보급 목록을 보낸다','미루와 렌은 항해 계획을 최종 점검했다.',{knowledge:3},P=>{mentor(P,'m',1,'항해');mentor(P,'r',1,'항해')},'두 제자 준비 +1'),
 option('동료들의 의견을 끝까지 듣고 돌아올 곳을 잊지 말라고 전한다','두 사람은 동료들과 출항 약속을 나누었다.',{relationship:4},P=>{mentor(P,'m',1,'동료');mentor(P,'r',1,'동료')},'두 제자 준비 +1')]],
 mDeparture:(P,s)=>['미루의 출항','워터 세븐의 부두에 미루가 마련한 작은 해적선이 떠 있었다. 함께 뗏목을 만들었던 친구들이 배 위에서 손을 흔들었다. 미루는 어린 시절 그린 지도를 항해일지에 끼워 넣었다.\n\n“선장님! 이제 저도 제 배의 선장이에요. 꼭 다시 만나서 서로의 모험을 이야기해요.”',[
 option('첫 항해를 축하하고 무사히 돌아오라고 당부한다','미루는 새로 올린 깃발 아래에서 손을 흔들었다. 자신만의 동료들과 항해를 시작했다.',{happiness:4},P=>mentorResult(P,'m',true),'미루 해적단 출항 · 행복 +4'),
 option('동료들이 함께 돌아오는 것이 가장 중요하다고 말한다','미루는 친구들의 이름을 하나씩 부르며 항해를 시작했다.',{relationship:4},P=>mentorResult(P,'m',true),'미루 해적단 출항 · 관계 +4')]],
 rDeparture:()=>['렌의 출항','등대 아래 부두에서 렌이 아버지와 작별 인사를 나누고 있었다. 렌은 검과 오래된 목검을 배에 실었다. 주변에는 함께 항해할 동료들이 기다리고 있었다.\n\n“강한 검사만 되고 싶었는데, 이제는 동료들과 함께 바다를 건너고 싶어요. 돌아오면 선장님께 제 항해 이야기를 들려드릴게요.”',[
 option('검보다 동료를 소중히 여기라고 당부한다','렌은 아버지에게 마지막 인사를 건네고 동료들과 배에 올라 출항했다.',{relationship:4},P=>mentorResult(P,'r',true),'렌 해적단 출항 · 관계 +4'),
 option('등대 불빛을 기억하며 안전하게 돌아오라고 한다','렌은 등대 쪽을 바라보며 미소를 지었다. 마침내 자신만의 항해를 시작했다.',{happiness:4},P=>mentorResult(P,'r',true),'렌 해적단 출항 · 행복 +4')]],
 mLetter:(P,s)=>['바다에서 도착한 미루의 소식',s.mentors.m?.launched?'상선을 통해 미루의 편지를 받았다. 지도에 없던 작은 섬에 도착해 주민들과 음식을 나누었다고 했다. 배가 파손되었을 때도 동료들과 수리해 위기를 넘겼다며 제법 선장다운 답장을 보내 왔다.':'워터 세븐에서 미루가 항해를 준비하고 있다는 소식을 들었다.',[
 option('동료들과 소식을 나누고 답장을 보낸다','미루에게 무리하지 않고 한 항구씩 나아가라고 전했다.',{happiness:3},null,'행복 +3')]],
 rLetter:(P,s)=>['렌이 보낸 항해일지',s.mentors.r?.launched?'렌에게서 짧은 항해일지가 도착했다. 구조를 요청한 상선을 동료들과 도왔고, 그 일로 새 항구에서 환영을 받았다는 소식이었다. 등대 앞에서 가르쳤던 일이 생각났다.':'렌이 등대에서 동료들과 출항을 준비한다는 편지가 도착했다.',[
 option('언젠가 직접 이야기를 들려달라고 답장을 쓴다','렌의 소식을 항해일지에 남겼다.',{happiness:3},null,'행복 +3')]],
 mFall:()=>[...deathStory('m'),[
 option('미루의 항해일지를 동료들과 읽는다','작은 뗏목을 고치던 날부터 마지막 항해까지 기억했다.',{happiness:-8},P=>commitMentorDeath(P,'m'),'미루의 사망 기록 · 행복 -8'),
 option('살아 돌아온 동료들에게 미루의 이야기를 듣는다','동료들과 미루가 그렸던 지도를 보며 마지막 인사를 나눴다.',{happiness:-6,relationship:2},P=>commitMentorDeath(P,'m'),'미루의 사망 기록 · 행복 -6 · 관계 +2')]],
 rFall:()=>[...deathStory('r'),[
 option('렌의 목검을 등대에 돌려보내기로 한다','렌의 가족에게 그가 마지막까지 동료를 지키려 했다는 이야기를 전했다.',{happiness:-8},P=>commitMentorDeath(P,'r'),'렌의 사망 기록 · 행복 -8'),
 option('동료들과 렌의 마지막 항해를 추모한다','등대 앞에서 나눴던 약속을 기억하며 잔을 내려놓았다.',{happiness:-6,relationship:2},P=>commitMentorDeath(P,'r'),'렌의 사망 기록 · 행복 -6 · 관계 +2')]],
 kamusari:()=>['로저에게서 이어받은 검격','어린 시절 로저의 검격을 지켜보던 기억이 떠올랐다. 지금까지 갈고닦은 검술과 패왕색을 하나의 검격에 집중하며 반복해서 수련했다.',[
 option('패왕색을 그리폰에 집중해 검격을 완성한다','오랜 수련 끝에 카무사리를 자유롭게 사용할 수 있게 되었다.',{sword:7,combat:4},P=>{hakiFloor(P,{무장색:65,견문색:60,패왕색:75});P.kid.skills.검술=Math.max(80,P.kid.skills.검술||0);P.combat=Math.max(85,P.combat);add(P,'그리폰');add(P,'카무사리');A.achievement?.('카무사리 습득')},'카무사리 습득 · 검술 80 이상 · 패기 성장')],'roger'],
 lateTrain:(P,s)=>['사황의 수련','오랜 항해 동안 검술은 물론 패기의 사용법도 달라졌다. 미호크와 다시 겨룰 일이 생긴다면 무엇을 더 단련할까?',[
 option('그리폰의 연속 검격을 연습한다',gomuIF(s)?'그리폰과 고무의 반동을 조율하는 솜씨가 정교해졌다.':'한 손으로 연속 공격을 이어가는 솜씨가 정교해졌다.',{sword:8,combat:4},null,'검술 +8 · 전투력 +4'),
 option('세 가지 패기를 함께 단련한다','검에 패기를 집중하고 상대의 움직임을 예측하는 훈련을 마쳤다.',{arm:8,obs:8,king:8},null,'세 패기 +8'),
 option('동료들과 충분히 쉰다','선원들과 잔치를 열고 항해의 피로를 풀었다.',{health:18,bond:5},null,'건강 +18 · 동료 관계 +5'),
 ...(P.fruit?[option(P.fruit+' 능력을 검술과 함께 단련한다','그리폰과 열매 능력을 함께 사용하는 전투 방식을 익혔다.',{fruitMastery:10,sword:3},null,'열매 숙련도 +10 · 검술 +3')]:[])]],
 whitebeard:()=>['흰수염에게 전할 경고','에이스가 검은수염을 추적한다는 소식을 들었다. 흰수염의 배를 찾아가 오래전부터 우려하던 위험을 전했다. 두 선장은 의견이 달랐지만 서로의 뜻을 확인했다.',[
 option('동료를 잃지 않도록 추적을 멈추라고 설득한다','흰수염은 자신의 선원을 믿겠다고 답했다. 더 큰 충돌을 피하고 배로 돌아왔다.',{knowledge:4,relationship:3},null,'지식 +4 · 관계 +3'),
 option('다가올 충돌에 대비해 동료들을 정비한다','흰수염과 헤어진 뒤 베크맨에게 모든 선원의 상태를 점검하라고 했다.',{bond:5,health:5},null,'동료 관계 +5 · 건강 +5')],'whitebeard'],
 war:(P,s)=>{
  const e=postEvents(s),direct=e.shanksWarRoute==='direct',saved=e.shanksAceSaved===true,marine=gomuIF(s)
  return ['정상전쟁을 끝내기 위해',marine?(saved?'젊은 해군 루피가 동요하는 가운데 에이스는 흰수염 해적단의 구조선으로 탈출했다. 흰수염은 선원들을 보내고 최후를 맞았다. 해군과 해적들 모두 더 이상의 희생을 막아야 한다.':'흰수염과 에이스는 전장에서 최후를 맞았다. 해군 신병 루피는 형을 잃은 채 버티고 있었다. 전쟁을 멈추기 위해 남은 해적과 해군 사이에 섰다.'):direct?(saved?'에이스와 루피는 동료들의 도움으로 전장에서 벗어났다. 흰수염은 자신의 해적단을 떠나보내고 최후를 맞았다. 더 이상 누구도 희생되지 않도록 해군과 해적들을 멈춰 세워야 한다.':'아카이누를 막으려 했지만 끝내 에이스에게 닿지 못했다. 흰수염 역시 전장에서 최후를 맞았다. 남은 사람들만이라도 지켜야 한다.'):'카이도와의 충돌을 뒤로하고 마린포드에 도착했다. 에이스와 흰수염은 이미 돌이킬 수 없는 최후를 맞았다. 빨간 머리 해적단은 해군과 해적들에게 더 이상의 싸움을 멈추라고 요구했다.',[
   option('전쟁 중단을 요구하고 남은 사람들을 보호한다',saved?'에이스를 포함해 살아남은 이들이 전장을 떠날 수 있도록 퇴로를 확보했다. 정상전쟁은 막을 내렸다.':'전쟁은 막을 내렸다. 동료들과 함께 더 이상의 희생 없이 전장을 떠날 수 있도록 도왔다.',{reputation:10,bond:4},(P,s)=>{bounty(P,4048900000);const w=writePostEvents(s);w.shanksWarEnded=true;w.shanksAceSaved=saved;w.aceRescue=saved?'survived':direct?'failed':'canon';w.meraMeraOwner=saved?'ace':null;s.worldState.characters||={};Object.assign(s.worldState.characters,{ace:{alive:saved,rescuedAtMarineford:saved,location:saved?'흰수염 해적단 피난선':'마린포드'},whitebeard:{alive:false,deathCause:'정상전쟁'}});if(saved){P.flags.aceRescueOutcome='saved';P.flags.aceRescueAge=P.age;delete P.flags.aceDead}A.news?.(P,'marineford',saved?'IF — 에이스 생환과 빨간 머리 해적단의 중재로 정상전쟁이 막을 내리다':'붉은 머리 해적단의 중재로 정상전쟁이 막을 내리다');P.flags.shanksWarEnded=true},'현상금 40억 4,890만 베리 · 명성 +10')]]
 },
 youngNews:(P,s)=>['다시 돌아올 사람들에 대한 생각','동료들이 가져온 편지와 신문을 살폈다. '+mentorFateText(P,'m')+' '+mentorFateText(P,'r')+' 루피는 동료들과 다시 만나기 위해 준비하고 있다.\n\n어린 시절의 작은 약속이 누구에게나 같은 결말을 가져오는 것은 아니었다.',[
 option('바다에 나선 아이들이 무사하기를 바란다','동료들과 한동안 바다를 바라봤다.',{happiness:3},null,'행복 +3'),
 option('지금까지 받은 편지와 소식을 기록해 둔다','젊은 해적들이 남긴 이야기들을 항해일지에 모았다.',{knowledge:4},null,'지식 +4')]],
 ifRetry:()=>['한 번 더 겨룰 기회','이번 결투에서는 미호크를 꺾지 못했다. 미호크는 잠시 휴식을 취한 뒤 다시 겨룰 기회를 주겠다고 말했다. 마지막으로 도전할까?', [option('휴식 후 다시 한 번 도전한다','부족했던 자세를 돌아보고 다시 검을 들었다.',{health:20,sword:3},null,'건강 +20 · 검술 +3 · 재도전 1회'),option('이번 결투를 마무리한다','미호크와 악수를 나누고 각자의 항해를 이어가기로 했다.',{relationship:3},null,'재도전하지 않음')],'mihawk'],
 ifPrep:(P,s)=>['칭호를 건 승부 전날','미호크와 마지막 결투를 하기로 했다. 상대는 여전히 만만치 않다. 승부 전에 한 가지 준비를 선택할 수 있다.',[
 option(gomuIF(s)?'두 팔의 검술을 마지막으로 점검한다':'한 손 검술을 마지막으로 점검한다','발과 검을 맞추고 실전 감각을 되살렸다.',{sword:8,combat:3},null,'검술 +8 · 전투력 +3'),
 option('패기를 집중하는 연습을 한다','검에 패왕색을 집중하고 견문색의 감각을 다듬었다.',{arm:6,obs:6,king:6},null,'세 패기 +6'),
 option('충분히 휴식한 뒤 결투에 나선다','가라앉은 호흡과 회복된 체력으로 대결을 준비했다.',{health:25},null,'건강 +25')],'mihawk']
}

const postEvents=s=>s.worldState?.events||{}
function writePostEvents(s){s.worldState||={characters:{},companions:{}};return s.worldState.events||={}}
function postMark(key,value=true,newsId=null,headline=null){
 return (P,s)=>{writePostEvents(s)[key]=value;if(newsId)A.news?.(P,newsId,headline);else if(headline)A.storyNews?.(headline)}
}
function shanksEat(P,s,fruit){
 if(P.fruit||P.fruitCount>0||fruit!==s.fruitOfferFruit||!validShanksFruit(fruit))return
 A.fruit(P,fruit)
 P.flags.shanksFruitIF=true;writePostEvents(s).shanksFruit=fruit
 s.ifHistory.push('IF · '+fruit+' 섭취')
 s.note='악마의 열매를 먹었다. 정체는 '+fruit+'였다. 이제 바다에서 헤엄칠 수 없지만 새로운 능력을 얻었다.'
}
// A replaced milestone is consumed in this IF world without applying the
// original pirate-Luffy side effects or publishing its original headline.
function marineNews(key,value,canonId,headline){
 return (P,s)=>{
  writePostEvents(s)[key]=value
  if(canonId){P.canonSeen||={};P.canonSeen[canonId]=P.age;if(P.flags.canonNewsPending)delete P.flags.canonNewsPending[canonId]}
  if(headline)A.storyNews?.(headline)
 }
}
function eatStolenGomu(P,s){
 const e=writePostEvents(s)
 if(!e.shanksGomuTaken||e.shanksGomuOwner!=='cargo'||P.fruit||P.fruitCount)return
 A.fruit(P,'고무고무 열매')
 e.shanksGomuIF=true;e.shanksGomuOwner='shanks';e.shanksFruit='고무고무 열매';e.luffyMarine=true
 P.flags.shanksGomuIF=true;P.flags.shanksFruitIF=true;P.flags.shanksLuffyMarine=true;P.flags.shanksLostArm=false;P.flags.storyStrawHat=true
 s.worldState.characters||={}
 s.worldState.characters.luffy={alive:true,fruit:null,crew:null,career:'해군',affiliation:'해군',location:'이스트 블루',rank:'해군 입대를 준비 중'}
 s.worldState.characters.shanks={alive:true,fruit:'고무고무 열매'}
 s.ifHistory.push('IF · 샹크스가 고무고무 열매 섭취 — 루피의 해군 세계선')
}
function marineLuffy(P,s,rank,meet=false){
 s.worldState.characters||={}
 const l=s.worldState.characters.luffy||={}
 Object.assign(l,{alive:true,fruit:null,crew:null,career:'해군',affiliation:'해군',rank,location:'마린포드'})
 if(!meet)return
 let n=P.npcs.find(n=>n.canonId==='luffy')
 if(!n){
  const meta={name:'몽키 D. 루피',age:19,role:'지인',job:'해군',rel:45,power:72}
  n=A.mentor?.(P,'marine_luffy',meta)||{...meta,id:'marine_luffy',alive:true}
  if(!P.npcs.includes(n))P.npcs.push(n)
 }
 Object.assign(n,{canonId:'luffy',fruit:null,age:19,role:'지인',job:'해군',aff:'해군',title:'해군 '+rank,rank,home:'마린포드',mapFollow:false,storyCrew:false,isCrewCompanion:false,shanksMarineLuffy:true})
}
const marineExtra={
 marineTraining:()=>['IF — 해군이 되고 싶은 소년','이스트 블루에서 돌아온 상선의 선원들이 흥미로운 소문을 전했다. 해군 영웅 가프가 손자에게 해군 수련을 시키고 있다는 이야기였다. 열다섯 살의 루피는 특별한 해적과의 만남 대신 할아버지와 함께 정의의 길을 향하고 있었다. 그 이름은 아직 우리 해적단에는 낯설었다.',[
  option('해군 영웅의 훈련 이야기를 듣는다','가프가 새로운 세대를 키우고 있다는 소식을 기록했다.',{knowledge:3},(P,s)=>marineLuffy(P,s,'수련생'),'지식 +3 · 루피의 해군 진로 기록')],'garp'],
 news:()=>['IF — 해군 신병 몽키 D. 루피','신문에는 이스트 블루에서 활약한 젊은 해군 신병의 이름이 실렸다. 몽키 D. 루피. 가프의 손자인 그는 악마의 열매 없이 주먹과 체력으로 훈련하며 동료 해병을 지키고 있었다. 베크맨은 앞으로 눈여겨볼 신세대라고 말했다.',[
  option('새로운 해병의 소식을 기록한다','해군 안에서도 새로운 세대가 성장하고 있었다.',{knowledge:4},(P,s)=>{marineLuffy(P,s,'신병');marineNews('shanksMarineLuffyJoined',true,'luffy_departure','IF — 가프의 손자 몽키 D. 루피, 해군 입대')(P,s)},'루피 해군 입대 · 지식 +4'),
  option('그의 실력을 흥미롭게 살핀다','어떤 정의를 선택할지 아직은 알 수 없었다.',{relationship:2},(P,s)=>{marineLuffy(P,s,'신병');marineNews('shanksMarineLuffyJoined',true,'luffy_departure','IF — 가프의 손자 몽키 D. 루피, 해군 입대')(P,s)},'루피 해군 입대 · 관계 +2')],'luffy_marine'],
 warEarly:()=>['IF — 해군 형제의 엇갈린 전장','전쟁이 절정에 이르렀지만 에이스는 아직 살아 있었다. 가프의 손자이자 에이스의 동생인 해군 루피는 형의 처형을 눈앞에 두고 명령과 가족 사이에서 갈등하고 있었다. 흰수염 해적단이 그를 구하려는 사이 빨간 머리 해적단도 전장에 도착했다.',[
  option('에이스의 퇴로를 확보한다','동료들을 흰수염 해적단의 구조선으로 보내고 직접 아카이누 쪽으로 향했다.',{bond:5,health:8},postMark('shanksAcePlan','rescue'),'동료 관계 +5 · 건강 +8'),
  option('해군과 해적의 움직임을 살펴 에이스에게 다가간다','견문색으로 위험을 감지한 뒤 에이스의 앞길을 막는 아카이누에게 다가갔다.',{obs:5,king:3},postMark('shanksAcePlan','haki'),'견문색 +5 · 패왕색 +3')],'ace'],
 warAkainu:()=>['IF — 에이스의 목숨을 건 전투','에이스의 탈출을 막으려는 아카이누와 마주했다. 해군에 소속된 루피는 형이 살아서 나갈 수 있기를 바라면서도 전장을 지키라는 명령을 받고 있었다. 그리폰과 고무고무 열매의 힘으로 에이스의 퇴로를 확보하자.',[
  option('아카이누와 싸워 에이스를 구한다','',{},null,'승리 시 에이스 생존 · 패배 시 에이스 사망')],'akainu'],
 warAceAfter:()=>['IF — 살아남은 형, 해군이 된 동생','에이스가 흰수염 해적단의 구조선에 올랐다는 소식이 전해졌다. 루피는 해군의 길을 떠나지는 않았지만 형의 생존을 확인한 뒤 앞으로 누구를 지키기 위해 힘을 쓸지 고민하게 되었다. 에이스는 마르코와 함께 생존한 동료들을 돌보기로 했다.',[
  option('에이스가 동료들과 다시 일어서기를 바란다','에이스는 복수를 위해 혼자 떠나지 않고 동료들과 머물기로 했다.',{happiness:12,relationship:5},postMark('shanksAceTogether',true),'에이스 생존 확정 · 행복 +12 · 관계 +5')],'ace'],
 youngNews:(P,s)=>['IF — 전쟁이 끝난 뒤의 소식',mentorFateText(P,'m')+' '+mentorFateText(P,'r')+' '+(postEvents(s).shanksAceSaved?'에이스는 남은 흰수염 해적단을 돌보고 루피는 해군에서 다시 수련을 시작했다.':'형을 잃은 해군 루피는 가프 곁에서 다시 수련을 시작했다고 한다.')+' 각자의 선택이 다른 미래를 만들었다.',[
  option('동료들과 젊은 세대의 소식을 기록한다','지금까지 얻은 소식을 항해일지에 적었다.',{knowledge:4},null,'지식 +4'),
  option('아직 남은 모험에 집중한다','레드 포스호에서 동료들과 앞으로의 항해를 준비했다.',{bond:4},null,'동료 관계 +4')]],
 postGraves:(P,s)=>[postEvents(s).shanksAceSaved?'IF — 흰수염의 묘':'IF — 흰수염과 에이스의 묘',postEvents(s).shanksAceSaved?'마르코와 에이스는 흰수염의 묘 앞에서 아버지의 마지막 항해를 기억했다. 해군 루피는 같은 자리에 오지는 못했지만 형이 살아 있다는 소식을 들었다.':'흰수염 해적단과 함께 두 사람의 묘를 마련했다. 해군에 남은 루피는 형의 죽음으로 깊은 슬픔에 빠졌다고 전해졌다.',[
  option('마르코와 생존한 해적단을 돕는다','남은 동료들에게 필요한 물자를 건넸다.',{relationship:5},postMark('shanksMarcoHelped'),'관계 +5'),
  option('전사한 이들을 기억하며 묵념한다','동료들과 함께 고개를 숙였다.',{bond:5,happiness:-2},null,'동료 관계 +5 · 행복 -2')],'marco'],
 postReturn:(P,s)=>['IF · 2년 후 — 해군 대위 몽키 D. 루피','두 해의 수련을 마친 루피는 해군 대위로 승급했다. '+(postEvents(s).shanksAceSaved?'형을 살려 준 해적이 있다는 사실을 알게 된 그는 정부의 명령과 자신의 판단이 항상 같지는 않다고 생각했다.':'형의 죽음을 겪은 뒤 그는 약한 사람을 보호하는 해병이 되겠다고 다짐했다.')+' 가프와 코비가 그의 훈련을 도왔다고 한다.',[
  option('젊은 해군 장교의 소식에 관심을 가진다','베크맨과 해군의 새로운 전력이 어디에 배치되는지 살폈다.',{knowledge:5},(P,s)=>{marineLuffy(P,s,'대위');marineNews('shanksMarineLuffyPromoted',true,'return','IF — 몽키 D. 루피, 해군 대위로 승급')(P,s)},'루피 해군 대위 승급 · 지식 +5'),
  option('새로운 세대가 어떤 정의를 갖고 있을지 생각한다','해적과 해군 모두 새로운 시대를 맞고 있었다.',{relationship:4},(P,s)=>{marineLuffy(P,s,'대위');marineNews('shanksMarineLuffyPromoted',true,'return','IF — 몽키 D. 루피, 해군 대위로 승급')(P,s)},'루피 해군 대위 승급 · 관계 +4')],'luffy_marine'],
 marineEncounter:()=>['IF — 바다에서 마주한 해적과 해군','신세계의 작은 섬에서 해군 대위 루피가 주민들을 약탈하려던 해적들을 몰아낸 모습을 보았다. 루피는 빨간 머리 해적단의 깃발을 알아보고 다가왔다. 어린 시절의 약속은 없었고, 두 사람은 사황과 해군 장교라는 서로 다른 입장에서 처음으로 인사를 나누었다.',[
  option('주민을 구한 해병에게 악수를 청한다','루피는 해적이라도 사람들을 도운 일은 인정한다며 손을 내밀었다. 싸우지 않고 각자의 길로 향했다.',{relationship:6},(P,s)=>{marineLuffy(P,s,'대위',true);writePostEvents(s).shanksMarineMeeting='respect'},'해군 루피와 첫 만남 · 관계 +6'),
  option('민간인이 있는 곳에서는 싸우지 말자고 제안한다','루피는 아직 사황을 상대할 때가 아니라며 주민들의 안전을 먼저 확인했다. 양쪽 해적과 해군은 충돌을 피했다.',{knowledge:4,bond:3},(P,s)=>{marineLuffy(P,s,'대위',true);writePostEvents(s).shanksMarineMeeting='truce'},'해군 루피와 첫 만남 · 지식 +4 · 동료 관계 +3')],'luffy_marine'],
 postDressrosa:()=>['IF — 드레스로자에 잠입한 하트 해적단','트라팔가 로가 도플라밍고에게 도전했지만 밀짚모자 해적단의 도움은 존재하지 않았다. 로의 계획은 실패로 끝나고 도플라밍고는 여전히 나라를 지배했다. 해군은 불법 무기 거래에 대한 정보를 수집하고 있었다.',[
  option('지하 거래망의 움직임을 조사한다','도플라밍고의 영향권과 위험 항로를 확인했다.',{knowledge:5},marineNews('shanksDoffyFell',false,'dressrosa','IF — 하트 해적단의 드레스로자 계획 실패'),'지식 +5'),
  option('도플라밍고의 세력과 거리를 둔다','동료들에게 위험한 항로를 피해 항해하라고 지시했다.',{bond:4},marineNews('shanksDoffyFell',false,'dressrosa','IF — 하트 해적단의 드레스로자 계획 실패'),'동료 관계 +4')],'beckman'],
 postFlagReport:()=>['IF — 깃발과 해군의 정의','빨간 머리 해적단이 보호하던 항구에 해군이 조사차 접근했다. 주민들은 해적과 해군 어느 쪽에서도 피해를 입지 않기를 바랐다. 지난번 만났던 젊은 해병의 태도가 떠올랐다.',[
  option('주민들의 안전을 우선하라고 동료들에게 알린다','해군과 불필요하게 충돌하지 않고 항구를 지켰다.',{relationship:5},postMark('shanksMarinePort','safe'),'관계 +5'),
  option('해군의 움직임을 베크맨에게 확인하게 한다','배와 주민들의 안전을 위해 항로를 조정했다.',{knowledge:4},postMark('shanksMarinePort','watch'),'지식 +4')],'beckman'],
 postTotland:()=>['IF — 움직이는 빅맘의 세력','빅맘 해적단은 토트랜드에서 거대한 결혼식을 진행했다. 도전하는 신세대 해적들이 있었지만 황제의 세력은 여전히 견고했다. 우리에게도 그들의 움직임을 무시할 이유는 없었다.',[
  option('빅맘의 항로를 확인한다','신세계의 해적 세력이 어떻게 움직이는지 조사했다.',{knowledge:5},marineNews('shanksFifthEmperor',false,'totland','IF — 토트랜드에서 빅맘의 세력이 유지되다'),'지식 +5'),
  option('동료들과 보호 구역을 정비한다','빅맘의 움직임에 대비해 선원들과 경계 계획을 세웠다.',{bond:4},marineNews('shanksFifthEmperor',false,'totland','IF — 토트랜드에서 빅맘의 세력이 유지되다'),'동료 관계 +4')],'bigmom'],
 postWano:()=>['IF — 무너지지 않은 백수 해적단','키드와 로를 비롯한 신세대가 와노쿠니에서 카이도에게 도전했지만 승리를 거두지는 못했다. 카이도와 빅맘은 사황의 자리를 유지했다. 밀짚모자 해적단이 존재하지 않는 바다는 원래와 전혀 다른 균형을 이루고 있었다.',[
  option('카이도와 빅맘의 병력을 주시한다','새로운 세력의 움직임과 와노쿠니의 상황을 살폈다.',{knowledge:6},marineNews('shanksNewEmperors',false,'wano','IF — 카이도와 빅맘, 사황 지위 유지'),'지식 +6'),
  option('신세대 해적들이 다시 도전할 날을 기다린다','바다를 향한 경쟁은 아직 끝나지 않았다.',{happiness:4,bond:3},marineNews('shanksNewEmperors',false,'wano','IF — 카이도와 빅맘, 사황 지위 유지'),'행복 +4 · 동료 관계 +3')],'kaido'],
 postOnePiece:()=>['IF — 먼저 마지막 섬을 향해','원피스를 향한 경쟁은 여전히 치열했다. 로저가 찾은 마지막 섬을 자신의 배로 보고 싶다는 생각이 커져 갔다. 손에 넣은 고무고무 열매가 어떤 운명을 가졌는지 알 수 없지만, 우리의 항해는 그 힘만으로 정해지지 않을 것이다.',[
  option('원피스 쟁탈전에 뛰어들겠다고 선언한다','동료들이 환호하며 레드 포스호의 항로를 준비했다.',{bond:6,happiness:4},postMark('shanksOnePieceRace',true,null,'IF — 고무고무 능력자 샹크스, 원피스를 향해 출항'),'원피스 경쟁 시작 · 동료 관계 +6'),
  option('로드 포네그리프의 단서를 먼저 모은다','베크맨과 남은 항로를 검토하기로 했다.',{knowledge:5,bond:3},postMark('shanksOnePieceRace',true),'지식 +5 · 동료 관계 +3')],'beckman'],
 postGreenBull:()=>['IF — 와노쿠니 앞바다의 해군','카이도의 세력이 남아 있는 와노쿠니 외해에서 료쿠규가 이끄는 해군 함대가 주변 항로를 통제하고 있었다. 민간 상선들도 휘말릴 위험이 있었다. 전쟁이 더 커지기 전에 빨간 머리 해적단의 존재를 알리기로 했다.',[
  option('패왕색 패기로 함대에 경고한다','료쿠규는 사황과의 충돌을 피하며 함대를 물렸다.',{king:5,reputation:5},postMark('shanksGreenBullRetreated',true),'패왕색 +5 · 명성 +5'),
  option('동료들에게 상선의 퇴로를 확보하게 한다','민간 상선이 안전하게 빠져나간 뒤 패기를 펼쳤다.',{obs:4,bond:4},postMark('shanksGreenBullRetreated',true),'견문색 +4 · 동료 관계 +4')],'ryokugyu'],
 postCrossGuild:()=>['IF — 버기의 크로스 길드','칠무해 제도가 폐지된 뒤 버기, 크로커다일, 미호크의 크로스 길드가 모습을 드러냈다. 아직 사황의 자리는 비어 있지 않았지만, 해군에게 현상금을 건 이 조직은 무시할 수 없는 강대한 경쟁자가 되었다.',[
  option('버기의 이름을 보고 웃는다','견습 시절부터 이어지던 인연이 새로운 경쟁으로 이어졌다.',{happiness:4},postMark('shanksCrossGuild','buggy'),'행복 +4'),
  option('미호크의 움직임을 확인한다','크로스 길드의 활동을 조사했다.',{knowledge:5},postMark('shanksCrossGuild','mihawk'),'지식 +5')],'buggy'],
 postEgghead:()=>['IF — 에그헤드의 혼란','세계정부가 에그헤드로 함대를 보내고 해군에 소집 명령을 내렸다. 루피 역시 해군 장교로 구조와 대피 임무에 관여했다는 소식이 들려왔다. 밀짚모자 일당의 개입 없이 연구소는 다른 운명을 맞게 되었다.',[
  option('이 사건이 세계에 미칠 영향을 조사한다','정부가 감추려는 정보와 에그헤드의 상황을 살폈다.',{knowledge:6},marineNews('shanksEggheadNews',true,'egghead','IF — 에그헤드 포위와 해군의 혼란'),'지식 +6'),
  option('위험에 처한 상선들을 안전한 항로로 유도한다','동료들과 함께 민간인들이 위험을 피하도록 도왔다.',{bond:5},marineNews('shanksEggheadNews',true,'egghead','IF — 에그헤드 포위와 해군의 혼란'),'동료 관계 +5')],'beckman'],
 postPursuit:(P,s)=>['IF — 원피스를 향한 다른 경쟁자들','카이도, 빅맘, 검은수염, 크로스 길드와 빨간 머리 해적단이 서로의 움직임을 주시하고 있다. '+(postEvents(s).shanksKidPoneglyphs?'키드에게서 얻은 로드 포네그리프 사본도 항해 준비에 보탰다.':'엘바프에서 놓친 단서를 다시 찾아야 한다.')+' 해군이 된 루피 역시 바다의 새로운 세대를 이끄는 사람이 되었다. 이제 마지막 섬을 향해 자신의 길을 걸어갈 때다.',[
  option('로드 포네그리프 단서를 추적한다','동료들과 다음 항로를 정했다.',{knowledge:5},postMark('shanksPostWarCompleted',true),'지식 +5 · 고무고무 IF 신세계 완료'),
  option('고무고무 능력과 패기를 다시 점검한다','마지막 섬으로 가기 위해 그리폰과 능력의 조합을 단련했다.',{fruitMastery:8,bond:3},postMark('shanksPostWarCompleted',true),'열매 숙련도 +8 · 동료 관계 +3')],'beckman']
}

const expandedExtra={
 convoyIntro:()=>['세계정부 수송선의 비밀','후샤 마을에 들를 계획을 세우던 중, 세계정부의 수송선이 악마의 열매를 운반한다는 정보를 얻었다. CP 요원 후즈 후가 직접 호위를 맡고 있다는 사실까지 알아냈다. 베크맨은 수송선에서 정부가 지키려는 상자를 확보하자고 했다.',[
  option('레드 포스호를 이끌고 후즈 후의 수송선을 습격한다','동료들이 수송선의 호위 병력을 상대하는 사이 선장인 내가 후즈 후에게 접근했다.',{combat:3,bond:3},null,'전투력 +3 · 동료 관계 +3 · 수송선 습격')],'whos_who'],
 convoyBattle:(P,s)=>['세계정부 수송선 습격 — 후즈 후',(s.attempts>0?'후즈 후의 저항에 밀려 물러났지만, 동료들과 체력을 회복하고 수송선을 다시 따라잡았다.':'후즈 후가 세계정부의 상자를 지키기 위해 길을 가로막았다. 그는 뛰어난 체술을 갖춘 CP 요원이었다. 정부가 저토록 귀하게 지키는 물건을 빼앗으려면 그를 이겨야 한다.'),[
  option(s.attempts>0?'후즈 후에게 다시 도전한다':'후즈 후와 싸운다','',{},null,'승리 시 고무고무 열매 획득 · 패배 시 재도전')],'whos_who'],
 gomuChoice:(P,s)=>['빼앗은 고무고무 열매','수송선의 상자 안에는 기묘한 소용돌이 무늬의 보라색 과일이 들어 있었다. 세계정부는 이 열매를 비밀리에 운반하고 있었다. 동료들은 이것이 고무고무 열매라고 확인했다. 먹으면 헤엄칠 수 없게 되지만 특별한 힘을 얻게 된다. 이 열매를 어떻게 할까?',[
  option('먹지 않고 보관한 뒤 후샤 마을로 향한다','열매를 상자에 넣고 항해를 재개했다.',{},postMark('shanksGomuOwner','cargo'),'원작 루트 · 고무고무 열매 보관'),
  ...(!P.fruit&&!P.fruitCount?[option('IF · 내가 고무고무 열매를 먹는다','열매를 한입 베어 물자 몸이 고무처럼 늘어났다. 후샤 마을로 갈 계획을 취소하고 동료들과 새로운 항로를 정했다.',{},eatStolenGomu,'고무고무 열매 · 후샤 마을 방문 취소 · 루피 해군 IF')]:[])],'beckman'],
 gomuPractice:()=>['IF — 고무가 된 붉은 머리','고무고무 열매를 먹고 팔과 몸을 늘릴 수 있게 되었다. 레드 포스호 위에서 그리폰을 휘두르며 새로운 거리 감각을 익혔다. 후샤 마을 대신 다른 항구로 향하기로 했고, 로저에게서 받은 밀짚모자는 여전히 내 곁에 있었다.',[
  option('고무처럼 늘어나는 몸을 단련한다','몸의 반동을 조절하며 검으로 공격할 수 있는 거리를 넓혔다.',{fruitMastery:10,combat:4},null,'열매 숙련도 +10 · 전투력 +4'),
  option('고무와 그리폰의 조합을 연습한다','늘어나는 팔을 이용해 검격의 방향과 간격을 바꾸는 연습을 했다.',{fruitMastery:7,sword:6},null,'열매 숙련도 +7 · 검술 +6')],'beckman'],
 fruitOffer:(P,s)=>['IF — 바다에 남을 것인가, 힘을 얻을 것인가','신세계에서 침몰 직전의 상선을 도운 뒤 감사의 뜻으로 악마의 열매가 든 상자를 넘겨받았다. 안에는 기묘한 소용돌이 무늬의 정체를 알 수 없는 열매 하나가 들어 있었다. 악마의 열매를 먹으면 큰 힘을 얻는 대신 바다에서 스스로 헤엄칠 수 없다. 이미 한 팔을 잃은 해적에게는 무거운 결정이었다.',[
  option('열매를 먹지 않고 검과 패기로 싸운다','상자를 동료들에게 맡겼다. 지금까지 닦아 온 힘으로 바다를 건너기로 했다.',{sword:3},null,'원작 루트 · 검술 +3'),
  ...(!P.fruit&&!P.fruitCount&&validShanksFruit(s.fruitOfferFruit)?[option('IF · 정체를 알 수 없는 악마의 열매를 먹는다','열매의 힘이 몸 안에서 깨어났다.',{},(P,s)=>shanksEat(P,s,s.fruitOfferFruit),'랜덤 악마의 열매 획득 · 고무고무 제외 · 수영 불가')]:[])],'beckman'],
 fruitPractice:(P,s)=>[gomuIF(s)?'새로운 능력, 그리폰과 고무':'새로운 능력, 한 손의 검','열매의 힘을 얻은 뒤 처음으로 그리폰을 들었다. 베크맨은 검술과 열매 능력의 움직임이 서로 방해되지 않도록 연습해야 한다고 조언했다. 또 바다에 떨어지면 동료들의 구조가 필요하므로 구명 장비도 점검했다.',[
  option('열매 능력을 집중적으로 단련한다','반복해서 능력을 펼치며 힘을 원하는 때에 발동할 수 있게 되었다.',{fruitMastery:12,combat:3},null,'열매 숙련도 +12 · 전투력 +3'),
  option('그리폰과 능력을 함께 사용한다',gomuIF(s)?'고무처럼 늘어나는 몸과 검의 간격을 조절해 자신만의 전투법을 익혔다.':'한 손의 검술에 능력을 섞는 자신만의 전투법을 익혔다.',{fruitMastery:8,sword:6},null,'열매 숙련도 +8 · 검술 +6')],'beckman'],
 formerEmperorIntro:()=>['사라진 황제의 깃발','신세계에서 과거 사황으로 군림했던 해적 바르가가 세력을 다시 일으키고 있다. 그는 우리가 보호하던 항구에 나타나 자신의 옛 깃발을 걸고 통행세를 요구했다. 호칭을 잃었어도 오랫동안 신세계에서 싸워 온 강자였다. 베크맨은 녀석을 물리쳐야만 항구의 사람들을 지킬 수 있다고 말했다.',[
  option('그리폰과 패기를 정비하고 직접 맞선다','레드 포스호가 바르가의 함대 앞에 도착했다. 동료들은 주민을 대피시키고 선장의 승부를 지켜보기로 했다.',{combat:4,sword:4,health:12},postMark('shanksFormerPlan','challenge'),'전투력 +4 · 검술 +4 · 건강 +12'),
  option('베크맨과 먼저 바르가의 전력을 파악한다','바르가의 부하들과 싸우는 대신 선장끼리의 승부로 결정하도록 도전했다.',{obs:6,bond:5,health:12},postMark('shanksFormerPlan','scout'),'견문색 +6 · 동료 관계 +5 · 건강 +12')]],
 formerEmperorBattle:(P,s)=>['사황을 건 승부 — 전 사황 바르가',(s.attempts>0?'지난 공방에서 밀린 뒤 물러나 상처를 치료했다. 바르가는 여전히 항구를 장악하고 있다. 동료들과 실패한 공격을 돌아보고 다시 칼을 뽑았다.':'바르가가 거대한 검을 뽑아 들었다. 두 해적단의 선장은 항구의 운명을 걸고 승부를 가리기로 했다. 이 싸움에서 승리해야만 그의 세력을 물러나게 할 수 있다.'),[
  option(s.attempts>0?'바르가에게 다시 도전한다':'전 사황 바르가와 싸운다','',{},null,'승리해야 사황 등극 · 패배 시 재도전')]],
 warDecision:()=>['정상전쟁 발발 — 두 갈래의 항로','에이스의 공개 처형과 흰수염 해적단의 움직임이 전해졌다. 동시에 카이도가 흰수염을 노리고 마린포드 쪽으로 향한다는 보고가 들어왔다. 베크맨은 카이도를 막으면 정상전쟁에 늦을 수 있다며 결정을 기다렸다.',[
  option('카이도를 먼저 막고 마린포드로 향한다','카이도가 전쟁에 가세하지 못하도록 그의 함대를 찾아 나섰다.',{bond:4},postMark('shanksWarRoute','kaido'),'원작 루트 · 카이도와 전투'),
  option('IF · 카이도를 지나 곧바로 마린포드로 간다','카이도를 상대할 시간을 포기하고 전속력으로 마린포드로 향했다. 정상전쟁의 결말은 아직 정해지지 않았다.',{combat:3},(P,s)=>{writePostEvents(s).shanksWarRoute='direct';s.ifHistory.push('IF · 카이도를 막지 않고 마린포드로 직행')},'IF 루트 · 에이스 구출 기회')],'beckman'],
 warKaido:()=>['사황의 충돌 — 카이도를 막아라','백수 해적단의 함대와 마주쳤다. 카이도는 흰수염과 싸우겠다며 길을 비키라고 요구했다. 정상전쟁에 또 다른 사황이 들어가면 피해가 훨씬 커질 것이다. 그를 막고 나서 마린포드로 떠나야 한다.',[
  option('카이도와 맞서 싸운다','',{},null,'사황 전투 · 승패에 따라 결과 변화')],'kaido'],
 warEarly:()=>['IF — 아직 늦지 않았다','레드 포스호가 마린포드에 도착했다. 전쟁은 절정에 이르렀지만 에이스와 루피는 여전히 살아서 퇴각하려 하고 있었다. 흰수염은 마지막까지 자신의 해적단을 보내려 버티고 있었다. 베크맨이 배에서 두 형제의 퇴로를 확보하겠다고 말했다.',[
  option('루피와 에이스의 퇴로를 직접 연다','동료들에게 흰수염 해적단과 함께 퇴각할 준비를 지시하고 전장으로 향했다.',{bond:5,health:8},postMark('shanksAcePlan','rescue'),'동료 관계 +5 · 건강 +8 · 구출 지원'),
  option('해군의 움직임을 살핀 뒤 아카이누를 막는다','견문색으로 두 형제에게 접근하는 위험을 감지하고 앞을 가로막았다.',{obs:5,king:3},postMark('shanksAcePlan','haki'),'견문색 +5 · 패왕색 +3 · 구출 지원')],'ace'],
 warAkainu:()=>['IF — 아카이누와의 결전','아카이누는 에이스와 루피의 퇴각을 막으려 한다. 두 형제의 앞을 가로막은 해군 대장을 향해 그리폰을 뽑았다. 흰수염 해적단의 구조선이 도착할 때까지 버텨야 한다.',[
  option('아카이누와 싸워 두 형제를 구한다','',{},null,'승리하면 에이스 생존 · 패배하면 에이스 사망')],'akainu'],
 warAceAfter:()=>['IF — 돌아온 불꽃','전쟁이 끝난 뒤 에이스와 루피가 구조선에 올랐다는 소식을 받았다. 에이스는 아버지의 마지막 뜻을 따르겠다고 했다. 복수를 위해 혼자 검은수염을 찾아가지 않고 마르코와 함께 흰수염 해적단의 생존자들을 돌보기로 했다.',[
  option('두 형제가 살아서 다시 바다로 나가도록 격려한다','에이스는 목숨을 걸고 구해 준 것에 감사했다. 루피 역시 자신의 동료들과 재회할 준비를 시작했다.',{happiness:12,relationship:5},postMark('shanksAceTogether',true),'에이스 생존 확정 · 행복 +12 · 관계 +5')],'ace'],
 warKaidoAfter:()=>['IF — 돌아선 백수 해적단','카이도와 충돌하지 않은 결과, 백수 해적단은 한동안 흰수염을 추격할 항로에 남아 있었다. 하지만 흰수염이 죽고 전쟁이 끝났다는 소식이 도착하자 카이도는 목표를 잃고 신세계로 돌아갔다. 베크맨은 앞으로도 그 움직임을 주시하겠다고 했다.',[
  option('백수 해적단의 항로를 다시 확인한다','다른 사황의 움직임이 빨간 머리 해적단의 영역에 영향을 미치지 않도록 대비했다.',{knowledge:4},postMark('shanksKaidoReturned',true),'지식 +4 · 백수 해적단 추적')],'kaido']
}

const postWarExtra={
 postGraves:(P,s)=>[postEvents(s).shanksAceSaved?'흰수염의 묘':'흰수염과 에이스의 묘',postEvents(s).shanksAceSaved?'흰수염의 묘가 마련된 언덕에서 에이스와 마르코가 나란히 고개를 숙였다. 에이스는 자신을 구해 준 아버지와 동료들을 기억하며 남은 해적단을 지키겠다고 했다. 루피에게는 안전하다는 소식을 전했다.':'전쟁이 끝난 뒤 흰수염 해적단과 함께 두 사람의 묘를 마련했다. 바다를 바라보는 언덕에서 마르코가 마지막으로 고개를 숙였다. 루피는 이곳에 오지 못했다. 동료를 잃은 슬픔을 알기에 지금은 그 녀석이 살아 있는 것만으로 다행이라 생각했다.',[
  option('마르코에게 필요한 물자를 건넨다','남은 흰수염 해적단이 스스로 다시 일어설 수 있도록 식량과 약품을 나누었다.',{relationship:5,happiness:-3},postMark('shanksMarcoHelped'),'관계 +5 · 행복 -3'),
  option(postEvents(s).shanksAceSaved?'흰수염의 묘 앞에서 동료들과 묵념한다':'두 사람의 묘 앞에서 동료들과 묵념한다','오랫동안 바다를 함께 누볐던 이들을 기억하며 잔을 내려놓았다.',{bond:5,happiness:-2},null,'동료 관계 +5 · 행복 -2')],'marco'],
 postNewEra:()=>['흰수염의 빈자리','전쟁으로 바다의 균형이 무너졌다. 검은수염 해적단은 흰수염의 영역으로 세력을 넓혔고 이전보다 많은 해적이 섬들을 노리기 시작했다. 베크맨이 새로운 해군 본부의 위치와 검은수염의 항로를 표시한 지도를 가져왔다.',[
  option('검은수염의 움직임을 먼저 조사하게 한다','항로와 수배서를 모아 티치의 세력이 어디까지 커졌는지 확인했다.',{knowledge:6},postMark('shanksTeachIntel',true,'newera','신시대의 시작 — 검은수염의 세력 확장과 해군 본부 이전'),'지식 +6 · 검은수염 정보 확보'),
  option('위험에 처한 섬에 연락망을 만든다','선원들과 비상 연락망을 정비해 도움을 요청하는 섬에 빠르게 대응할 수 있게 했다.',{bond:6},postMark('shanksIslandNetwork',true,'newera','신시대의 시작 — 해군 본부 이전과 사황의 재편'),'동료 관계 +6 · 보호 연락망 구축')],'beckman'],
 postTerritory:(P,s)=>['사황의 깃발 아래',postEvents(s).shanksIslandNetwork?'새로 만든 연락망을 통해 신세계의 작은 항구가 약탈 위협을 받고 있다는 소식을 먼저 받았다. 어선 몇 척밖에 없는 섬이지만 빨간 머리 해적단의 깃발을 믿고 있다.':'신세계의 항구에서 상인들이 찾아왔다. 인근 해적들이 항구를 위협하고 있다며 빨간 머리 해적단에 도움을 청했다.',[
  option('물자를 지원하고 직접 항로를 지킨다','레드 포스호의 모습을 본 해적들이 물러났다. 항구는 다시 상선을 맞을 수 있었다.',{money:1000000,reputation:4,bond:3},postMark('shanksProtectedPort'),'보호 사례금 100만 베리 · 명성 +4 · 동료 관계 +3'),
  option('주민들과 함께 경비 계획을 세운다','비상시 주민이 안전하게 대피할 수 있는 길과 경비 교대 방법을 정리했다.',{knowledge:4,relationship:5},postMark('shanksProtectedPort'),'지식 +4 · 관계 +5')],'beckman'],
 postTraining:(P)=>['두 해 동안 갈고닦은 힘','루피와 그 동료들이 다시 모일 때까지 빨간 머리 해적단도 멈출 생각은 없었다. 베크맨과 야솝이 갑판 위에서 각자의 장점을 살린 합동 훈련을 준비했다.',[
  option('그리폰과 카무사리의 검격을 연마한다','짧은 순간에 패기를 집중해 검격을 더욱 날카롭게 다듬었다.',{sword:6,combat:4,king:4},postMark('shanksPostTraining','sword'),'검술 +6 · 전투력 +4 · 패왕색 +4'),
  option('넓은 바다의 기척을 읽는 훈련을 한다','동료들의 위치와 먼 곳의 위험을 동시에 감지하는 연습을 했다.',{obs:8,king:4},postMark('shanksPostTraining','haki'),'견문색 +8 · 패왕색 +4'),
  option('레드 포스호를 정비하고 동료들과 휴식한다','항해 중 생긴 손상을 고치고 선원들의 피로를 풀었다.',{health:20,bond:5},(P,s)=>{writePostEvents(s).shanksPostTraining='crew';if(P.vessel)P.vessel.hull=P.vessel.maxHull},'건강 +20 · 동료 관계 +5 · 선체 수리'),
  ...(P.fruit?[option('열매 능력과 패기의 조합을 연마한다','능력과 패기를 함께 사용하는 방법을 익혔다.',{fruitMastery:10,arm:3},postMark('shanksPostTraining','fruit'),'열매 숙련도 +10 · 무장색 +3')]:[])],'yasopp'],
 postReturn:(P,s)=>['2년 후 — 밀짚모자의 귀환','오랜 기다림 끝에 샤본디 제도에서 밀짚모자 일당이 다시 출항했다는 신문이 도착했다. '+(postEvents(s).shanksAceSaved?'두 해 전 구출한 에이스도 동생이 다시 바다로 나섰다는 소식에 기뻐했다.':'두 해 전 전쟁에서 형을 잃었던 아이가 마침내 자신의 동료들에게 돌아온 것이다.')+' 야솝도 우솝이 무사하다는 소식에 오래된 수배서를 꺼내 보았다.',[
  option('루피와 우솝의 귀환을 축하하는 잔치를 연다','야솝과 동료들이 밤늦도록 젊은 해적들의 귀환을 축하했다.',{happiness:6,bond:4},postMark('shanksLuffyReturned',true,'return','밀짚모자 해적단, 2년 만에 재집결하여 신세계로 향하다'),'행복 +6 · 동료 관계 +4'),
  option('그들이 스스로 신세계에 적응하도록 지켜본다','베크맨과 앞으로 밀짚모자 일당이 만날 세력들을 이야기했다.',{knowledge:5},postMark('shanksLuffyReturned',true,'return','밀짚모자 해적단, 2년 만에 재집결하여 신세계로 향하다'),'지식 +5')],'luffy'],
 postDressrosa:(P,s)=>['드레스로자를 뒤흔든 해적들','밀짚모자 일당과 트라팔가 로의 동맹이 도플라밍고를 쓰러뜨렸다는 소식이 도착했다. 지하 거래망에 얽힌 여러 해적이 혼란에 빠졌다. 베크맨은 다음에 어떤 세력이 움직일지 예측하고 있었다.'+(postEvents(s).shanksAceSaved?' 에이스가 살아 있어 이글이글 열매는 다른 사람에게 넘어가지 않았다. 세 형제가 다시 만났다는 소식도 전해졌다.':''),[
  option('도플라밍고의 몰락으로 바뀔 항로를 조사한다','새롭게 열린 거래 항로와 위험 지역을 파악했다.',{knowledge:5},postMark('shanksDoffyFell',true,'dressrosa','도플라밍고 체포 — 밀짚모자와 하트 해적단의 동맹'),'지식 +5'),
  option('루피가 만든 변화를 동료들과 이야기한다','작은 후샤 마을에서 만났던 아이가 이제 나라를 구하는 해적이 되었다.',{happiness:5,bond:2},postMark('shanksDoffyFell',true,'dressrosa','도플라밍고 체포 — 밀짚모자와 하트 해적단의 동맹'),'행복 +5 · 동료 관계 +2')],'beckman'],
 postFlagReport:()=>['불타 버린 붉은 깃발','보호하고 있던 섬에서 바르톨로메오라는 해적이 빨간 머리 해적단의 깃발을 불태우고 밀짚모자 해적단의 깃발을 걸었다고 보고해 왔다. 루피를 따르는 해적이라는 말에 잠시 웃음이 났지만, 주민들은 다음에 누가 자신들을 지켜 줄지 걱정하고 있었다.',[
  option('주민들에게 보호 약속이 여전히 유효하다고 알린다','동료들을 보내 깃발을 복구하고 피해 상황을 조사했다. 바르톨로메오가 다시 나타나면 직접 이야기하기로 했다.',{relationship:5},postMark('shanksBartoReport','residents'),'관계 +5 · 깃발 사건 추적'),
  option('바르톨로메오의 항로를 확인하라고 지시한다','베크맨이 그의 향후 항로를 알아보기로 했다. 사황의 이름으로 한 약속을 가볍게 넘길 수는 없었다.',{knowledge:4},postMark('shanksBartoReport','track'),'지식 +4 · 깃발 사건 추적')],'bartolomeo'],
 postTotland:()=>['다섯 번째 황제라는 이름','빅맘의 다과회가 소란에 휩싸인 뒤 밀짚모자 루피의 현상금은 15억 베리가 되었다. 신문은 녀석을 새로운 황제 후보라고 떠들었다. 베크맨은 이제 루피도 다른 황제들의 견제를 받게 될 것이라 말했다.',[
  option('루피가 어디까지 성장할지 기대한다','신문을 접고 웃었다. 오래전 약속에 조금 더 가까워진 기분이다.',{happiness:5},postMark('shanksFifthEmperor',true,'totland','밀짚모자 루피, 현상금 15억 베리'),'행복 +5'),
  option('새로운 경쟁자들의 세력을 비교한다','루피와 다른 신세대 해적들의 정보를 모아 두었다.',{knowledge:4},postMark('shanksFifthEmperor',true,'totland','밀짚모자 루피, 현상금 15억 베리'),'지식 +4')],'luffy'],
 postReverie:()=>['칠무해가 사라지는 날','세계회의에서 칠무해 제도가 폐지되었다. 미호크도 더 이상 해군의 추적을 받지 않을 이유가 없다. 예전처럼 혼자 바다를 떠돌지, 새로운 세력과 손잡을지 궁금해졌다.',[
  option('오랜 라이벌의 안부를 확인한다','그가 무사히 해군의 포위를 벗어났다는 정보를 들었다. 괜한 걱정이었다.',{relationship:3},postMark('shanksMihawkInquiry',true,'reverie','세계회의 — 왕하칠무해 제도 폐지'),'관계 +3'),
  option('해군이 재편하는 전력에 주목한다','해군이 기존 칠무해를 대신할 힘을 준비했다는 소문을 조사했다.',{knowledge:5},postMark('shanksMihawkInquiry',false,'reverie','세계회의 — 왕하칠무해 제도 폐지'),'지식 +5')],'mihawk'],
 postWano:()=>['와노쿠니 전쟁의 결말','카이도와 빅맘이 와노쿠니에서 패배했다. 새 사황 명단에는 루피와 버기라는 익숙한 이름이 나란히 올라 있었다. 어린 시절 오로 잭슨호에서 봤던 견습 선원과 후샤 마을의 꼬마가 나와 같은 이름으로 불리게 되었다.',[
  option('루피의 새 수배서를 바라본다','30억 베리가 적힌 수배서를 조심스럽게 접었다. 이제 녀석과 바다에서 대등하게 마주할 날이 가까워지고 있다.',{happiness:6},postMark('shanksNewEmperors',true,'wano','와노쿠니 전쟁 종결 — 루피와 버기, 새로운 사황 등극'),'행복 +6'),
  option('베크맨과 새 사황의 세력을 검토한다','카이도와 빅맘이 남긴 빈자리, 그리고 티치와 버기의 움직임을 비교했다.',{knowledge:6},postMark('shanksNewEmperors',true,'wano','와노쿠니 전쟁 종결 — 루피와 버기, 새로운 사황 등극'),'지식 +6')],'luffy'],
 postOnePiece:()=>['이제 우리도 마지막 섬을 향할 때','와노쿠니 근해에 도착했다. 동료들은 루피와 만나고 싶지 않느냐고 물었다. 하지만 오래전 헤어질 때의 약속은 단순히 잠시 얼굴을 보는 것이 아니었다. 이제 빨간 머리 해적단도 로저가 남긴 보물을 향해 움직일 때라고 생각했다.',[
  option('동료들에게 원피스를 향한 항해를 선언한다','선원들이 환호했다. 오랫동안 끝나지 않았던 선장의 모험을 우리의 항해로 이어가기로 했다.',{bond:6,happiness:4},postMark('shanksOnePieceRace',true,null,'빨간 머리 해적단, 마지막 보물을 향해 새로운 항해를 시작하다'),'원피스 경쟁 시작 · 동료 관계 +6 · 행복 +4'),
  option('루피와의 약속을 지키며 경쟁하겠다고 말한다','루피가 보물을 향하듯 우리 역시 우리의 길로 나아가기로 했다. 베크맨은 항해 준비를 지시했다.',{relationship:5,bond:4},postMark('shanksOnePieceRace',true),'원피스 경쟁 시작 · 관계 +5 · 동료 관계 +4')],'beckman'],
 postGreenBull:()=>['바다 건너 전해진 패왕색','와노쿠니 쪽에서 강한 기척이 느껴졌다. 해군 대장 료쿠규가 전쟁에서 회복 중인 사람들과 맞서고 있었다. 아직 상처가 낫지 않은 이들이 다시 싸워야 하는 것은 보고 싶지 않았다.',[
  option('먼 거리에서 패왕색 패기로 경고한다','바다를 넘어 전달된 패기에 료쿠규는 빨간 머리 해적단의 존재를 알아차렸다. 싸움을 확대하지 않고 물러났다.',{king:5,reputation:5},postMark('shanksGreenBullRetreated',true),'패왕색 +5 · 명성 +5'),
  option('동료들에게 방어 태세를 지시하고 패기를 펼친다','선원들이 주변을 경계하는 사이 료쿠규에게 압도적인 패기를 전했다. 그는 더 이상의 충돌을 피했다.',{obs:4,bond:4},postMark('shanksGreenBullRetreated',true),'견문색 +4 · 동료 관계 +4')],'ryokugyu'],
 postCrossGuild:()=>['버기가 사황이라고?','버기, 크로커다일, 미호크의 얼굴이 실린 크로스 길드의 전단이 도착했다. 버기가 사황으로 발표되고 해군에게 현상금까지 걸었다는 사실에 선원들은 한참 떠들었다. 로저의 배에서 보물 지도를 들고 뛰어다니던 친구가 새로운 경쟁자로 등장했다.',[
  option('버기의 새로운 항해를 흥미롭게 지켜본다','버기가 어떤 꿈을 꾸고 있든 각자의 바다에서 다시 만나게 될 것이라고 생각했다.',{happiness:4,relationship:3},postMark('shanksCrossGuild','buggy'),'행복 +4 · 관계 +3'),
  option('미호크가 있는 크로스 길드의 정보를 수집한다','크로스 길드의 세력과 미호크가 움직이는 이유를 조사했다. 마지막 섬으로 가는 경쟁은 더 치열해졌다.',{knowledge:5},postMark('shanksCrossGuild','mihawk'),'지식 +5')],'buggy'],
 postElbaf:()=>['거인들의 나라 엘바프','레드 포스호가 엘바프 항구에 닻을 내렸다. 거인 전사들과 오랜만에 술과 이야기를 나누었다. 나를 따라 바다로 나가고 싶어 하는 어린 거인도 있었지만, 아직은 나라 안에서 꿈을 키울 때라고 생각했다.',[
  option('어린 거인에게 모험과 책임에 대해 이야기한다','거인 아이는 힘을 자랑하기보다는 동료를 지키는 전사가 되겠다고 다짐했다.',{happiness:4,relationship:4},postMark('shanksElbafPromise',true),'행복 +4 · 관계 +4'),
  option('거인 전사들과 항구 주변의 바다를 점검한다','엘바프의 아군 선박과 보급 상황을 파악했다. 갑작스런 위험에도 대응할 수 있게 되었다.',{knowledge:4,bond:4},postMark('shanksElbafGuard',true),'지식 +4 · 동료 관계 +4')],'shanks'],
 postKidScout:(P,s)=>['엘바프에 도착한 키드 해적단','키드 해적단의 함선이 엘바프 바깥으로 접근했다. 키드는 강력한 자기력으로 무기를 준비하고 있었다. 견문색으로 가까운 미래를 살펴보니 힘이 약한 산하 해적단들이 공격에 휘말릴 위험이 있었다.',[
  option('산하 해적단을 먼저 물리고 키드를 상대한다','베크맨이 작은 함선들의 퇴로를 열었다. 이제 동료들에게 피해를 주지 않고 그와 대치할 수 있다.',{bond:4},postMark('shanksKidPlan','fleet'),'동료 관계 +4 · 다음 전투 유리'),
  option('키드의 공격이 닿기 전에 나선다','거인 전사들에게 항구의 방어를 맡기고 그리폰을 뽑았다.',{combat:3,obs:3},postMark('shanksKidPlan','strike'),'전투력 +3 · 견문색 +3')],'kid'],
 postKidBattle:()=>['엘바프 결전 — 유스타스 키드','키드가 거대한 무기를 들어 올린다. 아군의 배는 아직 멀리 벗어나지 못했다. 더 큰 피해가 생기기 전에 그를 막아야 한다. 그리폰에 패기를 집중하고 승부에 나선다.',[
  option('키드와 싸운다','',{},null,'전략 전투 · 승패에 따른 분기')],'kid'],
 postKidResult:(P,s)=>postEvents(s).shanksKidWon===true?
  ['카무사리 이후','키드 해적단은 싸울 힘을 잃었다. 키드의 동료들은 더 이상 싸우지 않겠다며 로드 포네그리프의 사본을 넘겼다. 거인 전사들의 도움으로 엘바프 앞바다의 위협은 사라졌다.',[
   option('사본을 확보하고 산하 해적단의 안전을 확인한다','선원들은 확보한 사본을 보관하고 작은 함선들이 안전하게 돌아오는지 확인했다.',{knowledge:5,bond:4},postMark('shanksKidAftermath','victory'),'로드 포네그리프 사본 확보 · 지식 +5 · 동료 관계 +4')],'kid']:
  ['IF — 지켜 낸 항구, 놓친 사본','키드와의 승부에서 밀렸지만 동료들과 거인 전사들이 항구를 지켜 냈다. 키드는 로드 포네그리프의 사본을 가진 채 떠났고 다음 항해의 계획에도 차질이 생겼다.',[
   option('레드 포스호의 손상부터 복구한다','선원들과 함께 긴급 수리를 마치고 다음 경쟁에 대비했다.',{health:10,bond:5},(P,s)=>{writePostEvents(s).shanksKidAftermath='defeat';if(P.vessel)P.vessel.hull=P.vessel.maxHull},'선체 수리 · 건강 +10 · 동료 관계 +5'),
   option('패배를 교훈 삼아 기술을 보완한다','키드의 거대한 무기에 대응하지 못한 부분을 복기하고 검술을 재정비했다.',{sword:5,combat:3},postMark('shanksKidAftermath','defeat'),'검술 +5 · 전투력 +3')],'beckman'],
 postEgghead:()=>['세계에 울려 퍼진 방송','에그헤드에서 전해진 베가펑크의 방송은 세계가 감추고 있던 과거에 관한 이야기였다. 바다를 향해 움직이는 모든 세력이 새로운 국면을 맞았다. 로저와 함께했던 마지막 항해가 떠올랐다.',[
  option('베크맨과 함께 방송을 기록한다','방송에서 확인한 단서들을 항해일지와 함께 정리했다.',{knowledge:6},postMark('shanksEggheadNews',true,'egghead','에그헤드 — 베가펑크의 방송과 흔들리는 세계'),'지식 +6'),
  option('동료들에게 흔들리지 말고 항해를 준비하라고 한다','레드 포스호의 선원들은 새로운 시대에도 함께 가기로 했다.',{bond:5},postMark('shanksEggheadNews',true,'egghead','에그헤드 — 베가펑크의 방송과 흔들리는 세계'),'동료 관계 +5')],'beckman'],
 postBarto:()=>['밀짚모자를 따르는 해적','깃발을 불태웠던 바르톨로메오 해적단을 마침내 붙잡았다. 바르톨로메오는 고개를 숙이면서도 루피에게는 아무 책임이 없다고 주장했다. 한 사람의 잘못 때문에 애써 쌓은 관계가 무너지는 일은 원치 않았다.',[
  option('루피를 배신하지 않을 사람인지 확인한다','바르톨로메오는 자기 책임을 피하기 위해 루피에게 피해를 주지는 않겠다고 답했다. 그 진심을 확인했다.',{knowledge:3},postMark('shanksBartoLoyalty',true),'지식 +3 · 충성심 확인'),
  option('섬 주민들에게 직접 사과하고 깃발을 돌려놓으라고 한다','바르톨로메오는 자신이 저지른 일을 책임지겠다며 고개를 숙였다.',{relationship:4},postMark('shanksBartoLoyalty',false),'관계 +4 · 사과 약속')],'bartolomeo'],
 postJustice:(P,s)=>['사황의 약속',postEvents(s).shanksBartoLoyalty?'바르톨로메오가 루피에게 충성을 다한다는 사실은 확인했다. 그러나 주민들을 보호하겠다는 우리 깃발 역시 단순한 장식은 아니다. 선원들과 그의 처분을 결정하기로 했다.':'바르톨로메오는 피해를 입힌 섬에 사과하기로 했다. 빨간 머리 해적단의 깃발이 다시는 가벼이 여겨지지 않도록 마지막 결정을 내려야 한다.',[
  option('바다에서 엄중한 경고를 내린다','바르톨로메오 일당이 떠난 뒤 야솝이 그들의 배를 향해 포격했다. 배는 침몰했지만 선원들의 생사는 확인되지 않았다.',{reputation:4},postMark('shanksBartoJudgment','canon'),'명성 +4 · 깃발 사건 종결'),
  option('IF · 사과를 조건으로 그들을 무사히 돌려보낸다','주민에 대한 보상을 약속받고 그들의 배를 보냈다. 루피의 이름을 방패로 삼지 말라고 당부했다.',{relationship:6},(P,s)=>{writePostEvents(s).shanksBartoJudgment='mercy';s.ifHistory.push('IF · 바르톨로메오 해적단을 무사히 돌려보냄')},'관계 +6 · 바르톨로메오 생존 IF')],'bartolomeo'],
 postPursuit:(P,s)=>['원피스를 향한 네 개의 깃발','검은수염, 버기, 루피, 그리고 빨간 머리. 네 해적단이 각자의 방식으로 마지막 보물을 향해 움직이고 있다. '+(postEvents(s).shanksKidPoneglyphs?'키드에게서 받은 사본을 비롯해 지금까지 모은 단서들을 검토했다.':'엘바프에서 놓친 단서를 다시 확보할 방법을 생각했다.')+' '+(postEvents(s).shanksTeachIntel?'두 해 전에 모아 둔 검은수염의 항로 정보도 이제 도움이 될 것이다.':'베크맨은 검은수염의 움직임을 계속 주시하자고 말했다.')+'\n\n로저의 배에서 보지 못한 마지막 섬을 이제 자신의 배로 찾아가고 싶다.',[
  option('로드 포네그리프의 단서부터 추적한다','동료들과 다음 항로를 검토했다. 마지막 섬을 향한 경쟁은 이제 시작이다.',{knowledge:5},postMark('shanksPostWarCompleted',true),'지식 +5 · 신세계 스토리 완료'),
  option('동료들과 먼저 다음 항해를 준비한다','레드 포스호가 다시 출항할 채비를 마쳤다. 경쟁자가 누구든 함께 갈 동료들이 있다.',{bond:5,health:5},postMark('shanksPostWarCompleted',true),'동료 관계 +5 · 건강 +5 · 신세계 스토리 완료')],'beckman']
}

function current(P){
 const s=P.story;if(!s||s.ending)return null
 const k=route[s.index],id='shanks_'+k
 let title,body,options,sdId,duel,battle,episode=P.crew||'샹크스의 항해'
 if(postWarKeys.has(k))episode=ages[s.index]<39?'정상전쟁 이후 · 2년의 준비':'2년 후 · 원피스 쟁탈전'
 if(typeof k==='number'){
  const row=youth(s.youth)[k];[,episode,title,sdId,body,...options]=row
 }else if(['train','deck','rest'].includes(k)){
  title='자유시간 · '+(k==='train'?'견습의 하루':'갑판 위의 하루')
  body=k==='train'?'레일리에게 배운 검술을 복습할 시간이 생겼다. 다음 항구에 도착하기 전 무엇을 할까?':k==='deck'?'새로운 동료들과 함께 항해하는 일에도 점차 익숙해졌다. 오늘 남은 시간은 어떻게 보낼까?':'다음 항구에 도착하기까지 시간이 남았다. 미호크와 다시 만날 날을 대비해 수련하거나 동료들과 시간을 보낼 수 있다.'
  options=[['검술 수련','검술 +6 · 전투력 +3',{sword:6,combat:3}],['동료들과 시간 보내기','동료 관계 +6 · 행복 +5',{bond:6,happiness:5}],['휴식','건강 +15',{health:15}]]
  if(k!=='train')options.push(['패기 수련','무장색 · 견문색 · 패왕색 +5',{arm:5,obs:5,king:5}])
 }else if(/^d\d$/.test(k)){
  const day=+k[1]
  title=day?'첫 결투 · 남은 공방':'첫 결투 · 사흘간의 승부'
  body=day?duelBodies[day]+'\n\n지금까지의 공방 점수 · 샹크스 '+s.duelScore[0]+' : '+s.duelScore[1]+' 미호크': '미호크와 사람이 없는 해안으로 나왔다. 서로의 검을 가볍게 맞댔지만 칼날 너머로 전해지는 힘이 만만치 않았다.\n\n사흘 동안 검술을 겨루기로 했다. 미호크가 흑도를 들어 올렸다.'
  sdId='mihawk';duel={kind:'first',rounds:3-day}
  options=[['미호크와 결투한다','']]
 }else if(k==='draw'){
  title='사흘간의 결투';sdId='mihawk'
  body='공방 결과 · 샹크스 '+s.duelScore[0]+' : '+s.duelScore[1]+' 미호크\n\n'+(s.duelScore[0]>s.duelScore[1]?'마지막까지 샹크스가 공방을 앞섰다. 미호크는 다음 결투에서 승부를 뒤집겠다고 했다.':s.duelScore[0]<s.duelScore[1]?'미호크가 공방에서 앞섰다. 이번 일을 계기로 부족한 검술을 더 단련하기로 했다.':'서로 우열을 가리지 못한 채 검을 거두었다.')+'\n\n정식 승부는 다음 기회로 미루고 서로를 라이벌로 인정했다.'
 }else if(renownStages.includes(k)){
  const race=s.swordRace,match=renownInfo[k]
  episode='IF · 세계 최강의 검사 경쟁'
  if(k==='renownIntro'){
   title='두 검사의 명성 경쟁';sdId='mihawk'
   body='미호크는 지금까지의 승부만으로 세계 최강의 검사 칭호를 정할 수 없다고 했다. 신세계에서 검으로 이름을 떨친 강자들과 겨루고, 서로의 승부가 세상에 알려지면 최종 결전을 치르기로 했다. 미호크 역시 별도의 도전을 계속 받는다. 명성 80 이상, 다른 검사 2명 이상 격파, 최종전 승리 시 미호크의 명성을 추월할 수 있어야 칭호전에 진입한다.'
   options=[['검사들의 도전을 받아들인다','명성 경쟁을 시작했다.',{health:15}]]
  }else if(match){
   title=match.title;body=match.body+'\n\n승리 시 검사 명성 +'+match.gain+' · 미호크의 별도 활약 +'+match.rival
   sdId=match.sd;battle={foe:match.foe,level:match.level,target:match.odds,maxChance:match.odds,nonlethal:true,powerAdjustment:8}
   options=[['그리폰을 들고 '+match.foe+'와 승부한다','']]
  }else if(k==='renownMihawk'){
   title='중간 결투 — 매의 눈';body='서로의 새로운 명성이 해적들 사이에 퍼졌다. 미호크가 직접 찾아와 중간 결투를 청했다. 이번에는 칭호를 걸지는 않는다. 전투 결과가 두 검사의 명성에 반영된다.\n\n승리: 샹크스 +15 · 미호크 +1 / 무승부: 각각 +4 / 패배: 미호크 +10'
   sdId='mihawk';duel={kind:'rival',rounds:1};options=[['미호크와 중간 결투를 한다','']]
  }else{
   title=raceReady(race)?'최종 결투의 자격':'칭호전에 닿지 못한 명성';sdId='mihawk'
   body=raceReady(race)?'수많은 검사들이 두 사람의 승부를 기다리고 있다. 미호크와 최후의 결투에서 승리하면 명성 경쟁에서도 그를 넘어 세계 최강의 검사로 인정받는다.':'마지막까지 최선을 다했지만 칭호전에 필요한 명성을 확보하지 못했다. 미호크의 칭호는 유지된다. 앞으로의 항해에서 다시 검술을 단련할 수 있다.'
   options=raceReady(race)?[['세계 최강의 검사 칭호전에 도전한다','마지막 결전을 준비한다.',{health:25}],['이제 경쟁을 마무리하고 항해를 이어간다','미호크가 칭호를 유지했다.']]:[['경쟁을 마치고 항해를 이어간다','미호크가 칭호를 유지했다.']]
  }
 }else if(k==='fight'||k==='if'||k==='ifRematch'){
  title=k==='fight'?'오랜 라이벌과의 재대결':k==='ifRematch'?'IF · 세계 최강의 검사 재도전':'IF · 세계 최강의 검사를 건 결투'
  body=k==='fight'?rematchText:(gomuIF(s)?'두 팔이 온전한 채로 고무고무 열매를 먹고 지금까지 검술을 단련해 왔다. 미호크는 능력자가 된 나와 제대로 된 검의 승부를 겨뤄 보고 싶다고 했다. 흑도와 그리폰을 맞대기로 했다.':finalDuelText)+'\n\n이번에는 세계 최강의 검사 칭호를 걸고 겨룬다. 승리하면 정식으로 그 칭호를 이어받는다.'
  sdId='mihawk';duel={kind:k==='fight'?'rival':k==='ifRematch'?'retry':'title',rounds:1}
  options=[['미호크와 결투한다','']]
 }else if(k==='arm'){
  title='후샤 마을 · 루피를 구하다';body='바다에 빠진 루피가 거센 파도에 휩쓸리고 있었다. 뒤이어 거대한 바다의 주인이 모습을 드러냈다. 망설이지 않고 바다에 뛰어들어 아이를 구했다.\n\n루피는 내 왼팔이 사라진 것을 보고 울음을 터뜨렸다. 오른팔로 녀석을 안아 주며 무사해서 다행이라고 말해 주었다.';sdId='luffy'
 }else if(k==='end'&&finalData(s).ending){
  const e=finalText(P,s);title=e.title;body=e.body;options=[option('엔딩 기록을 확인한다','')]
  sdId=e.key==='uta'?'uta':e.key==='sword'?'mihawk':e.key==='justice'?'luffy_marine':'shanks'
 }else if(k==='end'){
  const savedFinal=s.ifHistory.slice().reverse().find(entry=>typeof entry==='string'&&entry.startsWith('IF · ')&&/ · (승리|패배|무승부)$/.test(entry))
  const won=s.lastDuelWon??(savedFinal?.endsWith('승리')||(!savedFinal&&s.w>=2))
  ;[title,body]=endingText(s,s.notes[7]===1,won)
  if(s.notes[7]===0&&won&&P.flags.bestSword){title='세계 최강의 검사';body='오랜 수련 끝에 미호크를 넘어섰다. 미호크는 승부를 인정했고 세계 최강의 검사라는 칭호는 샹크스에게 돌아왔다.\n\n하지만 다음 세대의 모험을 향한 약속은 아직 끝나지 않았다.'}
  if(gomuIF(s)&&!(s.notes[7]===0&&won&&P.flags.bestSword))body=(s.notes[7]===1?'미호크와의 경쟁을 잠시 미루고 해적단의 항해에 집중하기로 했다.':won?'미호크와의 승부에서 우위를 점했다.':'미호크와의 승부는 아직 끝나지 않았다.')+'\n\n고무고무 열매와 그리폰을 지닌 채 바다를 누비는 샹크스. 해군으로 자란 몽키 D. 루피와는 서로 다른 길을 걷지만, 자신만의 정의를 찾는 모습이 인상에 남았다.'
  if(s.swordRace&&s.swordRace.status!=='champion'){
   title='끝나지 않은 경쟁';body='검사들과 겨루며 명성을 쌓았지만, 미호크에게서 세계 최강의 검사 칭호를 가져오지는 못했다. 두 검사의 경쟁은 아직 끝나지 않았다.'
  }
  if(s.swordRace)body+='\n\n최종 검사 명성 · 샹크스 '+s.swordRace.player+' / 미호크 '+s.swordRace.rival
  if(postEvents(s).shanksUtaRoute==='aboard')body+='\n\n우타는 이제 자신만의 음악을 만드는 가수로 성장했다. 에레지아의 기억을 함께 짊어진 딸과 빨간 머리 해적단은 새로운 바다로 향한다.'
  else if(postEvents(s).shanksUtaConcertOutcome)body+='\n\n에레지아에서 다시 만난 우타에게 이번에는 진실을 전했다. 고든과 함께 우타의 회복을 기다리기로 했다.'
  if(postEvents(s).shanksPostWarCompleted)body+='\n\n'+(gomuIF(s)?'새로운 세계선의 원피스 쟁탈전은 아직 끝나지 않았다. ':'와노쿠니에서 시작한 원피스 쟁탈전은 아직 끝나지 않았다. ')+(postEvents(s).shanksKidPoneglyphs?'엘바프에서 확보한 단서와 함께':'놓친 단서를 다시 찾기 위해')+' 빨간 머리 해적단의 항해는 계속된다.'
  options=[['빨간 머리 해적단과 자유 인생을 이어간다','']]
 }else if(finalExtra[k]){
  ;[title,body,options,sdId]=finalExtra[k](P,s);episode='IF 최종장 · 새로운 시대'
  if(k==='finalEnemy')battle={foe:'검은수염 해적단의 마샬 D. 티치',level:115,target:.58,maxChance:.82,nonlethal:true,powerAdjustment:8+(postEvents(s).shanksTeachIntel?6:0)+(finalData(s).buggyAlliance?3:0)}
  if(k==='finalDuel')battle={foe:gomuIF(s)?'해군 루피':'몽키 D. 루피',level:gomuIF(s)?107:118,target:gomuIF(s)?.67:.56,maxChance:.83,nonlethal:true,powerAdjustment:8}
 }else if(utaExtra[k]){
  ;[title,body,options,sdId]=utaExtra[k](P,s)
  episode=postEvents(s).shanksUtaRoute==='aboard'?'IF · 딸과 함께하는 항해':'샹크스와 우타'
  if(k==='utaTot')battle={foe:'토트 무지카',level:100,target:.72,maxChance:.9,nonlethal:true,powerAdjustment:8+(postEvents(s).shanksUtaEvacuation?10:0)}
 }else if(gomuIF(s)&&marineExtra[k]){
  ;[title,body,options,sdId]=marineExtra[k](P,s)
  if(k==='warAkainu')battle={foe:'해군 대장 아카이누',level:108,target:.64,maxChance:.85,nonlethal:true,powerAdjustment:postEvents(s).shanksAcePlan==='rescue'?12:7}
 }else if(expandedExtra[k]){
  ;[title,body,options,sdId]=expandedExtra[k](P,s)
  const e=postEvents(s)
  if(k==='convoyBattle')battle={foe:'후즈 후',level:64,target:.77,maxChance:.94,nonlethal:true,powerAdjustment:Math.min(28,(s.attempts||0)*7)+5}
  if(k==='formerEmperorBattle')battle={foe:formerEmperor,level:91,target:.69,maxChance:.92,nonlethal:true,powerAdjustment:Math.min(26,(s.attempts||0)*7)+(e.shanksFormerPlan==='scout'?8:4)}
  if(k==='warKaido')battle={foe:'카이도',level:113,target:.62,maxChance:.81,nonlethal:true,powerAdjustment:6}
  if(k==='warAkainu')battle={foe:'해군 대장 아카이누',level:108,target:.64,maxChance:.85,nonlethal:true,powerAdjustment:e.shanksAcePlan==='rescue'?12:7}
 }else if(postWarExtra[k]){
  ;[title,body,options,sdId]=postWarExtra[k](P,s)
  if(k==='postKidBattle')battle={foe:'유스타스 키드',level:89,target:.86,maxChance:.97,nonlethal:true,powerAdjustment:postEvents(s).shanksKidPlan==='fleet'?12:5}
 }else if(extra[k]){
  ;[title,body,options,sdId]=extra[k](P,s)
 }else{
  ;[title,body,options,sdId]=later(s,({m:1,r:2,l:4,hat:5,news:6,three:7})[k])
 }
 if(k==='hat')body+=childhoodRecall(s,'l','lMap','루피는 모래 위에 함께 그렸던 항로를 떠올리며 자신의 동료를 찾겠다고 했다.','루피는 함께 만든 보물 지도를 기억한다며 다음에는 더 멀리 가겠다고 말했다.','동료를 찾는 항로')
 if(k==='three'){
  title='남은 약속과 오랜 라이벌'
  body=mentorFateText(P,'m')+'\n'+mentorFateText(P,'r')+'\n'+(gomuIF(s)?'몽키 D. 루피는 해군 장교로 바다를 항해하고 있다.':mentorFateText(P,'l'))+'\n\n미호크가 다시 찾아왔다. 떠나간 아이들과 아직 바다를 달리는 아이들을 생각하며, 이제 그와의 경쟁에 어떤 결말을 내릴지 정해야 한다.'
  options[0]=['세계 최강의 검사 칭호에 도전한다 · IF','미호크는 이번만큼은 칭호를 걸고 승부하자고 말했다.']
 }
 if(s.swordRace&&['ifPrep','if','ifRetry','ifRematch'].includes(k)){
  episode='IF · 세계 최강의 검사 경쟁'
  if(k==='if'||k==='ifRematch')body+='\n\n승리 시 검사 명성 +'+finalGain+' · 패배 시 미호크 명성 +8 (무승부 시 양쪽 +3)'
  if(k==='ifRetry'&&!raceReady(s.swordRace)){title='미호크의 명성이 앞섰다';body='이번 결투 결과로 명성 차이가 벌어졌다. 더 이상 칭호전 자격을 충족하지 못했다.';options=[option('경쟁을 마치고 항해를 이어간다','미호크가 칭호를 유지했다.')]}
 }
 // Age-aware scene identities; the base NPC identities remain unchanged for saves.
 const storyAge=ages[s.index];
 if(sdId==='buggy'&&storyAge<16)sdId='buggy_child';
 if(storyAge<15&&sdId==='rayleigh')sdId='rayleigh_young';
 if(storyAge<15&&sdId==='gaban')sdId='gaban_young';
 if(sdId==='mihawk'&&storyAge<=21)sdId='mihawk_young';
 if(k==='formerEmperorIntro'||k==='formerEmperorBattle')sdId='varga';
 if(['m','mCargo','mFlag','mRevisit','mPilot','mGift','mDeparture','mFall'].includes(k))sdId='miru';
 if(['r','rBandage','rMarket','rRevisit','rWatch','rGift','rDeparture','rFall','rReunion'].includes(k))sdId='ren';
 if(duel)Object.assign(duel,{oneArm:!!P.flags.shanksLostArm,kamusari:P.abilities?.includes('카무사리'),sword:P.kid?.skills?.검술||0,combat:P.combat,haki:((P.hakiLv?.무장색||0)+(P.hakiLv?.견문색||0)+(P.hakiLv?.패왕색||0))/3,health:P.health})
 return {id,k,title,episode,body,options,sdId,duel,battle}
}
function advance(P,i=0){
 const s=P.story,n=current(P)
 if(!n||s.pendingBattleResult||P.health<=0||n.options&&!n.options[i])return false
 if(n.options?.[i]?.[2]?.money<0&&P.money< -n.options[i][2].money)return false
 const k=n.k,o=n.options?.[i]
 if(k==='emperor'&&!P.flags.emperor&&!postEvents(s).shanksFormerEmperorWon)return false
 // A duel must be played and confirmed before the shared story cursor can move.
 // Consume the one-use verdict before any persistent mutation.
 let verdict
 if(n.duel){
  verdict=A.shanksDuel?.(P,n.duel)
  if(!globalThis.ShanksDuel?.validResult(verdict,n.duel.rounds))return false
 }
 let battleWon
 if(n.battle)battleWon=!!A.battle(P,n.battle)
 s.note=o?.[1]||''
 if(n.battle){
  const e=writePostEvents(s)
  if(renownInfo[k]&&s.swordRace){
   const match=renownInfo[k],race=s.swordRace
   if(battleWon){race.wins++;effects(P,{sword:3,combat:2,reputation:2});raceRecord(race,match.foe,'승리',match.gain,match.rival)}
   else{race.losses++;P.health=Math.max(P.health,35);effects(P,{health:12,sword:1});raceRecord(race,match.foe,'패배',0,match.rival)}
   s.note=match.foe+'와의 승부 '+(battleWon?'승리 · 명성 +'+match.gain:'패배 · 명성 변동 없음')+'\n'+match.report+' · 미호크 명성 +'+match.rival
  }else if(k==='convoyBattle'){
   if(!battleWon){s.attempts=(s.attempts||0)+1;P.health=Math.max(P.health,65);effects(P,{combat:2,sword:2,health:10});s.note='후즈 후의 방어에 밀렸다. 레드 포스호를 정비해 수송선을 다시 추격하기로 했다.';A.log?.(s.note);unlock(P);return true}
   e.shanksGomuTaken=true;e.shanksGomuOwner='cargo';s.attempts=0;effects(P,{combat:3,knowledge:3});s.note='후즈 후를 제압하고 세계정부의 수송함에서 고무고무 열매를 빼앗았다.'
  }else if(k==='formerEmperorBattle'){
   if(!battleWon){
    s.attempts=(s.attempts||0)+1
    P.health=Math.max(P.health,65);effects(P,{combat:3,sword:3,health:10})
    s.note='전 사황 바르가에게 밀렸다. 동료들과 상처를 치료하고 다시 도전하기로 했다.';A.log?.(s.note);unlock(P);return true
   }
   e.shanksFormerEmperorWon=true;s.attempts=0;effects(P,{combat:5,sword:4,reputation:8});s.note='전 사황 바르가를 쓰러뜨렸다. 그의 세력은 항구에서 물러났다.'
   A.achievement?.('전 사황 바르가 격파')
  }else if(k==='warKaido'){
   e.shanksKaidoWon=battleWon
   if(battleWon){effects(P,{combat:4,sword:4,reputation:4});s.note='카이도를 물러나게 했다. 이제 마린포드로 향한다.'}
   else{P.health=Math.max(10,P.health);effects(P,{health:12,bond:3});s.note='카이도와의 격돌에서 밀렸다. 동료들이 백수 해적단의 항로를 막으면서 시간을 벌었다. 카이도는 긴 충돌을 피하기 위해 물러났지만 마린포드 도착은 늦어졌다.'}
  }else if(k==='warAkainu'){
   e.shanksAceSaved=battleWon
   if(battleWon){P.flags.aceRescueOutcome='saved';P.flags.aceRescueAge=P.age;delete P.flags.aceDead;effects(P,{combat:4,bond:5,happiness:8});s.ifHistory.push('IF · 정상전쟁에서 에이스 구출 성공');s.note=gomuIF(s)?'아카이누의 추격을 막아 에이스를 구조했다. 루피는 해군에 남았다.':'아카이누의 추격을 막아 에이스와 루피를 구조했다.';A.achievement?.('에이스를 구하다')}
   else{P.flags.aceRescueOutcome='failed';P.health=Math.max(10,P.health);effects(P,{health:8,happiness:-8});s.ifHistory.push('IF · 정상전쟁에서 에이스 구출 실패');s.note=gomuIF(s)?'아카이누를 막지 못해 에이스를 잃었다. 해군 루피는 형의 죽음을 마주했다.':'아카이누를 막지 못해 에이스를 잃었다. 동료들과 루피만이라도 보호했다.'}
  }else if(k==='finalEnemy'){
   finalSet(s,'enemyWon',battleWon);s.worldState.characters.teach={alive:true,retreated:battleWon}
   if(battleWon){effects(P,{combat:4,bond:6,reputation:5});s.note='검은수염 해적단을 물러나게 했다.';A.achievement?.('최종장 검은수염 격파')}
   else{P.health=Math.max(10,P.health);effects(P,{health:8,bond:3});s.note='검은수염에게 밀렸지만 동료들이 퇴로를 확보했다.'}
  }else if(k==='finalDuel'){
   finalSet(s,'luffyWon',battleWon);rememberFinalLuffy(P,s)
   s.worldState.characters.luffy.finalDuel=battleWon?'lost':'won'
   if(battleWon){effects(P,{combat:4,reputation:5});s.note='루피와의 마지막 결투에서 승리했다.';A.achievement?.('루피와의 마지막 결투 승리')}
   else{P.health=Math.max(10,P.health);effects(P,{health:10});s.note='루피가 마지막 결투에서 승리했다.'}
  }else if(k==='utaTot'){
   e.shanksUtaTotWon=battleWon
   if(battleWon){effects(P,{combat:3,bond:5,happiness:4});s.note='동료들과 두 세계의 공격을 맞춰 토트 무지카를 물리쳤다.';A.achievement?.('토트 무지카로부터 우타를 구하다')}
   else{P.health=Math.max(10,P.health);effects(P,{health:8,bond:3,happiness:-5});s.note='마왕을 쓰러뜨리지는 못했다. 동료들과 우타와 관객을 대피시키며 피해를 줄였다.'}
  }else if(k==='postKidBattle'){
   e.shanksKidWon=battleWon
   if(battleWon){effects(P,{combat:4,sword:3,reputation:5});e.shanksKidPoneglyphs=true;s.note='키드 해적단을 제압하고 엘바프의 우군을 지켰다.'}
   else{P.health=Math.max(10,P.health);if(P.vessel)P.vessel.hull=Math.max(1,(P.vessel.hull||1)-25);effects(P,{health:5,bond:3});s.ifHistory.push('IF · 엘바프에서 키드와의 결투에 패배');s.note='동료들이 퇴로를 확보했다. 피해를 수습했지만 키드는 포네그리프 사본을 가진 채 떠났다.'}
  }
 }
 if(n.duel&&n.duel.kind!=='first'){
  const winner=verdict.rounds[0].winner,won=winner==='player'
  s.lastDuelWon=won
  if(won)s.w++;else if(winner==='draw')s.draw++;else{s.loss++;P.health=Math.max(10,P.health)}
  s.note=n.title+' · '+(won?'승리':winner==='draw'?'무승부':'패배')
  if(k==='renownMihawk'&&s.swordRace){
   raceRecord(s.swordRace,'미호크 중간 결투',won?'승리':winner==='draw'?'무승부':'패배',won?15:winner==='draw'?4:0,won?1:winner==='draw'?4:10)
   s.note+=' · '+(won?'샹크스 명성 +15 / 미호크 +1':winner==='draw'?'각각 명성 +4':'미호크 명성 +10')
  }else if(k==='if'||k==='ifRematch'){
   const race=s.swordRace,qualified=!race||raceReady(race)
   if(race){raceRecord(race,'미호크 칭호전',won?'승리':winner==='draw'?'무승부':'패배',won?finalGain:winner==='draw'?3:0,won?0:winner==='draw'?3:8);s.note+=' · '+(won?'샹크스 명성 +'+finalGain:winner==='draw'?'각각 명성 +3':'미호크 명성 +8')}
   s.ifHistory.push(s.note)
   if(won&&qualified&&(!race||race.player>race.rival)){if(race)race.status='champion';P.flags.bestSword=true;A.achievement?.('세계 최강의 검사');A.storyNews?.('붉은 머리 샹크스, 세계 최강의 검사 칭호를 얻다')}
  }
  else {bounty(P,won?500000000:350000000);effects(P,won?{sword:5,reputation:5}:{sword:3})}
 }
 if(typeof k==='number'){
  s.youth[k]=i
  const youthGrowth={0:[{health:2},{happiness:2}],1:[{relationship:2},{health:3}],2:[{relationship:3},{knowledge:3}],3:[{relationship:4},{happiness:3,knowledge:1}],4:[{knowledge:3,relationship:2},{knowledge:5}],5:[{combat:5,sword:9,obs:3},{combat:4,sword:11}],6:[{knowledge:3},{relationship:4}],7:[{relationship:4,happiness:3},{knowledge:4}],8:[{happiness:3},{relationship:4}],9:[{relationship:5},{knowledge:3,relationship:3}],10:[{happiness:4},{relationship:4}],11:[{relationship:5},{knowledge:3}],12:[{relationship:3},{happiness:4}],14:[{knowledge:2},{relationship:2}]}
  if(youthGrowth[k])effects(P,youthGrowth[k][i]||{})
  if(k===6)P.flags.storyStrawHat=true
  if(k===13){A.rocksCareer(P);P.flags.ownCrew=true;P.flags.storySwordIF=true;P.crew='빨간 머리 해적단';s.sailors=1;vessel(P,'빨간 머리 해적단의 첫 배','캐러벨');join(P,'벤 베크맨','beckman',28,82,'부선장');add(P,'강철 검');effects(P,{combat:10,sword:10,money:500000});hakiFloor(P,{무장색:12,견문색:12,패왕색:12})}
 }else if(/^d\d$/.test(k)){
  for(const round of verdict.rounds){
   const winner=round.winner
   if(winner==='player')s.duelScore[0]++
   if(winner==='enemy')s.duelScore[1]++
   effects(P,winner==='player'?{sword:4,combat:3}:winner==='enemy'?{sword:2,health:-4}:{sword:2,combat:1})
  }
  s.note='사흘간의 공방 · 샹크스 '+s.duelScore[0]+' : '+s.duelScore[1]+' 미호크'
 }else if(k==='draw'){
  if(s.duelScore[0]>s.duelScore[1]){s.w++;effects(P,{sword:4,reputation:4})}
  else if(s.duelScore[1]>s.duelScore[0]){s.loss++;effects(P,{sword:4})}
  else{s.draw++;effects(P,{sword:3})}
  bounty(P,150000000)
 }else if(k==='arm')P.flags.shanksLostArm=true
 else if(k==='hat')P.flags.storyStrawHat=false
 if(k==='m')mentor(P,'m',i===0?2:1,i===0?'항해':'지도')
 if(k==='r')mentor(P,'r',i===0?2:1,i===0?'항해':'구조')
 if(k==='l')mentor(P,'l',2,i===0?'동료':'도전')
 if(k==='hat')mentor(P,'l',2,'약속')
 if(k==='lFruit'&&postEvents(s).shanksGomuTaken)writePostEvents(s).shanksGomuOwner='luffy'
 if(k==='news'&&!gomuIF(s)){if(s.mentors.l)mentorResult(P,'l');A.news?.(P,'luffy_departure','밀짚모자 루피가 바다로 나섰다')}
 const slot=({m:1,r:2,l:4,hat:5,news:6,three:7})[k]
 if(slot)s.notes[slot]=i
 if(k==='three'&&i===0){s.ifHistory.push('IF · 세계 최강의 검사 도전');startSwordRace(s)}
 
 if(o?.[2])effects(P,o[2])
 if(o?.[3])o[3](P,s)
 if(s.note)A.log?.(s.note)
 unlock(P)
 const race=s.swordRace
 const raceExit=k==='renownGate'&&(!raceReady(race)||i===1)||k==='ifRetry'&&race&&!raceReady(race)
 const rivalryDone=k==='three'&&i===1||raceExit||k==='if'&&s.lastDuelWon||k==='ifRetry'&&i===1||k==='ifRematch'
 if(rivalryDone&&race&&race.status!=='champion'){race.status='ended';s.ifHistory.push('IF · 검사 명성 경쟁 종료 — 샹크스 '+race.player+' / 미호크 '+race.rival)}
 if(rivalryDone)s.index=s.postWarLegacyDuel&&!postEvents(s).shanksPostWarCompleted?postWarStart:finalStart
 else s.index=/^d\d$/.test(k)?route.indexOf('draw'):s.index+1
 if(k==='postPursuit'&&s.postWarLegacyDuel)s.index=finalStart
 if(k!=='end')while(skipScene(P,s,route[s.index],ages[s.index]))s.index++
 if(k==='end'){s.ending=finalData(s).ending==='sacrifice'?'sacrifice':'adventure';s.title=n.title}
 return true
}
function summary(P){const s=P.story||P.storyHistory;return s?cleanText('미호크 결투 · '+s.w+'승 '+s.loss+'패 '+s.draw+'무'+(s.ifHistory.length?'\n'+s.ifHistory.join('\n'):'')+(s.swordRace?'\n검사 명성 · 샹크스 '+s.swordRace.player+' / 미호크 '+s.swordRace.rival:'')):''}
function choiceTrait(n,i){
 const e=n.options?.[i]?.[2]||{},title=n.options?.[i]?.[0]||''
 if(n.duel||n.battle||/^d\d$/.test(n.k)||e.combat>0||e.sword>0)return '용기'
 if(e.relationship>0||e.bond>0||['m','r','l','hat','mentorVisit','mentorVoyage','youngNews'].includes(n.k))return '선량'
 if(e.health>0||e.knowledge>0||/휴식|살핀다|관찰/.test(title))return '신중'
 if(n.k==='three'&&i===0||n.k==='emperor')return '야심'
 return null
}
function scene(P){
 prepare(P);const s=P.story,n=current(P);if(!n||s.pendingBattleResult)return null
 const index=s.index,attempts=s.attempts,run=i=>P.story===s&&s.index===index&&s.attempts===attempts&&advance(P,i)
 // Match the scene first; keep the existing world/character art as a fallback.
 const chapterArt={
  1:'treasure Shanks',whitebeard:'Whitebeard vs Shanks',
  3:'Shanks and Buggy',4:'Shanks and Buggy',5:'Child Shanks',6:'Child Shanks',7:'Shanks and Buggy',8:'Shanks and Buggy',9:'Shanks and Buggy',
  13:'Red Hair Pirates',14:'Shanks Mihawk First Meeting',15:'Shanks Mihawk First Meeting',16:'Shanks Mihawk First Meeting',17:'Shanks Mihawk First Meeting',
  redForce:'Red Hair Pirates',newCrew:'Red Hair Pirates',postOnePiece:'Red Hair Pirates'
 }
 const marine=gomuIF(s)
 const utaArt={utaFound:'child Uta',utaFamily:'child Uta',utaSong:'child Uta',utaPromise:'child Uta',utaLuffy:'child Uta',utaElegia:'Elegia',utaDisaster:'Tot Musica',utaDecision:'Elegia',utaAboard:'child Uta',utaLetter:'child Uta',utaPractice:'child Uta',utaDream:'Uta',utaConcert:'Film Red',utaTruth:'Uta',utaTot:'Tot Musica',utaAftermath:'Uta',utaFuture:'Uta'}
 const finaleArt={finalMemorial:'Red Hair Pirates',finalRayleigh:'Shanks',finalBuggy:'Shanks and Buggy',finalReunion:marine?'Marine Luffy':'straw hat',finalThreat:'Teach',finalEnemy:'Teach',finalEnemyResult:'Teach',finalSacrifice:'Shanks',finalDuel:marine?'Marine Luffy':'luffy',finalDuelAfter:marine?'Marine Luffy':'luffy',finalMarineVoyage:'Marine Luffy',finalNavigation:'Red Hair Pirates',finalRaftel:'Red Hair Pirates',finalFarewell:'Red Hair Pirates',end:finalData(s).ending&&endingArt[finalData(s).ending]}
 const sceneArt=finaleArt[n.k]||utaArt[n.k]|| (renownStages.includes(n.k)&&n.duel?'Mihawk':marine&&['postReturn','marineEncounter'].includes(n.k)?'Marine Luffy':!marine&&n.k==='war'?'Shanks Summit War':chapterArt[n.k])
 const art={convoyIntro:'navy',convoyBattle:'navy',gomuChoice:'Shanks',marineTraining:'navy',marineEncounter:'navy',arm:'Shanks Arm',hat:'straw hat',l:'luffy',1:'god valley',6:'straw hat',war:'Summit War',warDecision:'Summit War',warKaido:'Kaido',warEarly:'Ace Summit War',warAkainu:'Ace Summit War',warAceAfter:'Ace',warKaidoAfter:'Kaido',postGraves:'Summit War',postNewEra:'Teach',postReturn:'luffy',postWano:'Kaido',postOnePiece:'Shanks',postGreenBull:'Shanks',postCrossGuild:'Cross Guild',postKidScout:'Kid',postKidBattle:'Kid vs Shanks',postKidResult:'Kid vs Shanks',postPursuit:'Shanks'}
 // Regenerate old saved childhood outcomes from the recorded choice; don't
 // carry an obsolete sentence into a newly rewritten scene after resuming.
 const prior=route[s.index-1]
 const oldChoice=typeof prior==='number'?s.youth[prior]:undefined
 const oldOutcome=Number.isInteger(oldChoice)?youth(s.youth)[prior]?.[5+oldChoice]?.[1]:undefined
 const previous=cleanText(oldOutcome??s.note).trim()
 return {key:'story_'+n.id,essential:true,title:n.title,body:cleanText(n.body)+(previous?'\n\n지난 장면의 결과 — '+previous:''),
 tags:[sceneArt,n.k==='utaDecision'||n.k==='utaElegia'?'child Uta':n.k==='utaConcert'?'Uta':null,marine&&['news','postReturn','postDressrosa','postFlagReport','postTotland','postEgghead'].includes(n.k)?'navy':art[n.k],n.duel||n.battle?'battle':null,'island_'+P.place.name].filter(Boolean),
 swordRace:s.swordRace&&([...renownStages,'ifPrep','if','ifRetry','ifRematch','end'].includes(n.k))?{player:s.swordRace.player,rival:s.swordRace.rival,max:raceCap,wins:s.swordRace.wins,losses:s.swordRace.losses,qualified:raceReady(s.swordRace),status:s.swordRace.status,latest:s.swordRace.history.at(-1)||null}:null,
 sdPlayerId:'shanks',sdId:n.sdId,fruitAvatar:n.k==='gomuChoice'?'고무고무 열매':n.k==='fruitOffer'&&validShanksFruit(s.fruitOfferFruit)?{name:s.fruitOfferFruit,label:'발견한 열매 (정체 미확인)'}:['fruitPractice','gomuPractice'].includes(n.k)?P.fruit:null,sdFoe:n.duel?(n.sdId==='mihawk_young'?'mihawk_young':'mihawk'):n.battle?(renownInfo[n.k]?.sd||({formerEmperorBattle:'varga',convoyBattle:'whos_who',warKaido:'kaido',warAkainu:'akainu',finalEnemy:'teach',finalDuel:marine?'luffy_marine':'luffy',utaTot:'tot_musica',postKidBattle:'kid'})[n.k]||null):null,sdFoeName:n.duel?'미호크':n.battle?.foe||null,shanksDuel:n.duel,
 choices:n.options?.map(([title],i)=>({title,desc:n.battle?((A.odds?.(n.battle)||'전투')+(n.k==='formerEmperorBattle'?' · 승리 후 사황 등극 · 패배 시 재도전':n.k==='convoyBattle'?' · 승리 후 열매 획득 · 패배 시 재도전':' · 승패에 따라 분기')):n.duel?(n.duel.rounds>1?n.duel.rounds+'라운드 · ':'')+'실시간 결투 · 이동 / 공격 / 회피 / 필살기':n.options[i][4]||({m:['미루 준비 +2','미루 준비 +1'],r:['렌 준비 +2','렌 준비 +1'],l:['루피 친밀도 +10','루피 친밀도 +10'],hat:['루피 친밀도 +10','루피 친밀도 +10']}[n.k]?.[i])||(['train','deck','rest'].includes(n.k)?n.options[i][1]:''),req:n.options[i][2]?.money<0?{money:-n.options[i][2].money}:undefined,shanksTrait:choiceTrait(n,i),impact:[[n.duel?'실시간 결투':n.battle?'전략 전투':'스토리 진행',n.duel||n.battle?'risk':'big']],run:()=>run(i),_romancePriority:true}))||null,autoRun:n.options?undefined:()=>run(0)}
}
function restore(P){
 if(P.story){repairOld(P);fixIdentity(P);return}
 const s=P.storyHistory
 if(!P.flags?.storyFinale?.shanks||!s)return
 fixIdentity(P);if(s.routeRevision===revision)return
 const prior=s.routeRevision;s.routeRevision=revision;P.lifeBirthYear=1485
 P.flags.shanksStory=true;fixIdentity(P);s.mentors||={}
 if([3,4,5,6,7,8,9,10].includes(prior)){syncFates(P,s);return}
 // In the older route both characters sailed in the narrative but had no NPC record.
 for(const [key,slot,meetingAge] of [['m',1,22],['r',2,23]]){
  if(s.notes?.[slot]!==undefined&&!s.mentors[key]){
   const n=mentor(P,key,4,'항해');n.age=(key==='m'?11:10)+Math.max(0,P.age-meetingAge)
   mentorResult(P,key,true);const d=s.mentors[key];d.launchAge=34;d.deathDue=34+fateSpec[key].years;setFate(P,s,key,34)
  }
 }
 if(P.status==='해적'&&P.crew==='빨간 머리 해적단'){
  add(P,'그리폰');add(P,'카무사리');hakiFloor(P,{무장색:65,견문색:60,패왕색:75})
  P.kid.skills.검술=Math.max(80,P.kid.skills.검술||0);P.combat=Math.max(85,P.combat)
  emperor(P);bounty(P,4048900000)
  if(P.vessel?.name==='레드 포스호'&&P.vessel.type==='소형 범선')Object.assign(P.vessel,{type:'갤리온',hull:150,maxHull:150,speed:3,cap:80})
  const final=s.ifHistory?.findLast(x=>/^IF · .* · (승리|패배)$/.test(x))
  if(s.notes?.[7]===0&&(s.lastDuelWon??final?.endsWith('승리'))){P.flags.bestSword=true;A.achievement?.('세계 최강의 검사');s.title='세계 최강의 검사';P.flags.storyFinale.title=s.title;P.flags.endingTitle=s.title}
 }
}
function finishStory(P){
 const s=P.story;if(!s?.ending||s.pendingBattleResult||P.health<=0)return false
 P.storyHistory=s;P.flags.storyMode=false;P.flags.endingTitle=s.title
 const f=s.finale,terminal=f?.ending==='sacrifice',result=f?.ending?finalText(P,s):null
 P.flags.storyFinale={version:2,completed:true,terminal,shanks:true,ending:s.ending,title:s.title,settlement:P.place.name,
  ...(result?{shanksEnding:result.key,endingBody:result.body,endingArt:result.art,summaryPending:!terminal,endingAge:P.age,endingBounty:P.bounty,
   endingTitleFlags:{king:!!P.flags.pirateKingAchieved,emperor:!!P.flags.emperor,sword:!!P.flags.bestSword},
   endingUta:postEvents(s).shanksUtaRoute==='aboard'?'동행':postEvents(s).shanksUtaFound?'에레지아':'미확인',
   endingLuffy:gomuIF(s)?'해군':'해적',endingRival:{w:s.w,loss:s.loss,draw:s.draw}}:{})}
 delete P.story
 if(terminal){P.health=0;P.flags.shanksSacrificed=true;P.flags.deathCause={type:'스토리 엔딩 — 희생',detail:'루피의 앞길을 지키기 위해 마지막 전투에서 희생됨',unavoidable:true,noRevive:true};delete P.flags.pendingDeath}
 A.rocksFinish(P,terminal?'sacrifice':'free');return true
}
return {initialize,valid,restore,current,prepare,scene,advance,active,fixIdentity,finishStory,postStoryMentorScenes,ifSummary:summary,
 progress:P=>({episode:current(P)?.episode,region:P.place.sea,percent:Math.round(P.story.index*100/route.length),crew:active(P).length,changes:P.story.ifHistory.some(x=>x.startsWith('IF · '))?1:0}),
 resumePostWar:()=>false,clampGrowth:()=>{},fatalDefeat:()=>false,defeatInsight:()=>'',battleGrowth:P=>{effects(P,{combat:2,sword:2,...(P.fruit?{fruitMastery:1}:{})});return '전투력 +2 · 검술 +2'+(P.fruit?' · 열매 숙련도 +1':'')}}
}
return {createAdapter,text:{youth,later,moves,duelTitles,duelBodies,duelResults,stalemateText,rematchText,finalDuelText,endingText,cleanText}}
})()

