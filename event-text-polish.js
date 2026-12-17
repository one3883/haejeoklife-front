/* 사건 텍스트 표시 전용 교정. 원본 데이터, 분기 조건, 난수, 선택 객체 및 저장 기록은 변경하지 않는다.
 * 개별 교정은 사건 ID를 주석용 메타데이터로 보존하고, 검수한 원문이 정확히 일치할 때만 적용한다.
 * 문맥을 추측하는 자동 변환이나 광범위한 시제 변경은 하지 않는다. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object" && module.exports) module.exports=api;
  else root.EventTextPolish=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const edits=[
  [
    "sd4602",
    "세탁병 론에게 오늘 안에 주인을 찾아야 휴가가 납니다.",
    "세탁병 론은 오늘 안에 단추의 주인을 찾아야 휴가를 받을 수 있습니다."
  ],
  [
    "sd0703",
    "토핀이 처음으로 아이에게 모델값을 받는 대신 줍니다.",
    "토핀은 처음으로 그림값을 받는 대신 아이에게 모델료를 건넵니다."
  ],
  [
    "sd2705",
    "밑세상에서 누가 살아 있는 뜻이라며 밧줄을 집습니다.",
    "아래 세계에 누군가 살아 있다는 뜻이라며 밧줄을 집어 듭니다."
  ],
  [
    "sd5905",
    "소리 전부터 깃발은 내려가 있었습니다.",
    "대포 소리가 울리기 전부터 깃발은 내려가 있었습니다."
  ],
  [
    "sd3304",
    "어른 고객이 나이 감춘 비결로 광고 계약을 청합니다.",
    "한 성인 손님이 나이를 감추는 비결을 홍보하고 싶다며 광고 계약을 제안합니다."
  ],
  [
    "sd0506",
    "논길 허수아비가 도장 아이들보다 좋은 허리띠를 맸습니다.",
    "논길에 세워진 허수아비가 도장 아이들보다 좋은 허리띠를 매고 있습니다."
  ],
  [
    "sd0905",
    "물 먹은 멍에에서 노란 물감이 묻어납니다. 가짜 모루를 칠해 바꿔치기한 도둑이 아니라 하비의 아픈 모루를 대신한 동생 당나귀였습니다.",
    "젖은 멍에를 닦자 노란 물감이 묻어 나옵니다. 알고 보니 짐을 나르던 당나귀는 모루가 아니었습니다. 하비가 병든 모루를 쉬게 하기 위해 동생 당나귀를 대신 보내고 있었던 것입니다."
  ],
  [
    "sd3003",
    "로로는 난민 가족의 합법 배표를 모으고 있었습니다. 0에 닿으면 누구의 한 자리로 할지 정해야 합니다.",
    "로로는 난민 가족이 정식으로 배에 탈 수 있도록 승선권을 마련하고 있었습니다. 발목에 적힌 숫자가 0이 되는 날에는 가족 중 누구에게 마지막 승선권을 줄지 결정해야 합니다."
  ],
  [
    "sd2004",
    "손님은 이기려던 게 아니다. 어머니 말이 반대편 끝에 닿게 일부러 길을 열어 줍니다.",
    "손님은 경기에서 이기는 것이 목적이 아니었습니다. 어머니의 이름이 새겨진 체스 말이 반대편 끝에 도달할 수 있도록 일부러 길을 열어 주었습니다."
  ],
  [
    "sd2303",
    "자기 어릴 적처럼 기다리던 아이도 먹습니다.",
    "어린 시절의 당신처럼 기다리던 아이들도 한 끼를 먹을 수 있게 되었습니다."
  ],
  [
    "imu",
    "세계의 지배자 이무는 이미 당신의 손에 진짜 모습까지 꺾였기 때문입니다.",
    "세계의 지배자 이무가 본모습을 드러내고도 당신에게 패배했기 때문입니다."
  ],
  [
    "sd2901",
    "수입 목줄이 현지에서도 다리를 얽습니다.",
    "다른 섬에 들어온 수입 목줄도 개의 다리에 얽히는 문제가 있습니다."
  ],
  [
    "sd3201",
    "되돌아온 사람이 예전 속도로 못 돕니다.",
    "돌아온 사람은 예전처럼 빠른 속도로 움직이며 다른 사람들을 도울 수 없습니다."
  ],
  [
    "sd3003",
    "로로에게 숫자 모양을 닦아 준다",
    "로로의 발목에 적힌 숫자를 닦아 준다"
  ],
  [
    "sd3003",
    "로로에게 숫자 모양을 닦아 줌",
    "로로의 발목에 적힌 숫자를 닦아 줌"
  ],
  [
    "sd4802",
    "겨울 장터에서 옛 어부가 넘어졌다는 희극을 팝니다.",
    "겨울 장터에서 옛 어부가 넘어졌던 일을 소재로 한 희극이 상품으로 팔리고 있습니다."
  ],
  [
    "sd2705",
    "아래서 울린 건 다른 방울입니다. 길 잃은 웨이버 손님이 구름 받침 아래에 매달려 신호 중이었습니다.",
    "아래에서 울린 것은 다른 방울이었습니다. 길을 잃은 웨이버 이용객이 구름 받침 아래에 매달려 방울을 울리며 구조 신호를 보내고 있었습니다."
  ],
  [
    "eb_loki",
    "샹크스와 거인들의 이야기를 차분히 들을 수 있었다.",
    "샹크스와 거인들의 이야기를 차분히 들을 수 있다."
  ],
  [
    "eb_feast",
    "일당은 그 어느 때보다 편하게 쉬었다.",
    "일당은 그 어느 때보다 편하게 쉰다."
  ],
  [
    "ff_clue",
    "나미가 놀랄 만큼 정확하게 항로를 잡고 프랑키는 남은 재료로 써니호를 정비했다.",
    "나미가 놀랄 만큼 정확하게 항로를 잡고 프랑키는 남은 재료로 써니호를 정비한다."
  ]
];
  const spelling=[
    [/어의없/g,"어이없"],[/오랫만/g,"오랜만"],[/왠만/g,"웬만"],
    [/역활/g,"역할"],[/설겆이/g,"설거지"],[/일일히/g,"일일이"],
    [/몇일/g,"며칠"],[/설레임/g,"설렘"],[/어떻해/g,"어떡해"],
    [/할수 (있|없)/g,"할 수 $1"],[/될수 (있|없)/g,"될 수 $1"],
    [/할려고/g,"하려고"],[/했을때/g,"했을 때"],[/할때/g,"할 때"],
    [/수 밖에 없/g,"수밖에 없"]
  ];
  const particles={"이(가)":["이","가"],"은(는)":["은","는"],"을(를)":["을","를"],"과(와)":["과","와"],"(으)로":["으로","로"]};
  const particlePattern=/([가-힣])(이\(가\)|은\(는\)|을\(를\)|과\(와\)|\(으\)로)/g;
  function plain(value){
    if(typeof value!=="string" || !value) return value;
    // Older saved events and double-escaped story data may contain literal slash-n
    // (or slash-r slash-n) instead of a line break. Normalize only display text.
    let out=value.replace(/\\+r\\+n|\\+n|\\+r/g,"\n");
    for(const [,before,after] of edits) if(out.includes(before)) out=out.split(before).join(after);
    for(const [pattern,replacement] of spelling) out=out.replace(pattern,replacement);
    return out.replace(particlePattern,(_,last,marker)=>{
      const final=(last.charCodeAt(0)-0xac00)%28;
      return last+particles[marker][final && !(marker==="(으)로" && final===8)?0:1];
    });
  }
  // 기존 선택지에 포함된 HTML 태그/속성은 손대지 않는다.
  function html(value){
    if(typeof value!=="string") return value;
    return value.split(/(<[^<>]*>)/g).map((part,i)=>i%2?part:plain(part)).join("");
  }
  function issues(value){
    if(typeof value!=="string") return [];
    const found=[];
    for(const [id,before,after] of edits) if(value.includes(before)) found.push({id,before,after});
    const corrected=plain(value);
    if(corrected!==value && !found.length) found.push({id:"common",before:value,after:corrected});
    return found;
  }
  return Object.freeze({plain,html,issues,editCount:edits.length});
});
