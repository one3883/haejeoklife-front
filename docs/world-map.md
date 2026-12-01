# 세계지도 / 위치 상태

## 사용 방법
게임의 세계지도 버튼에서 현재 위치, 거주지, 항해 목적지, 가족 및 동료, 방문 기록을 확인한다.
지도는 이동 자체를 수행하지 않는다. 같은 해역의 기존 이동 후보만 지정하며, 다음 조건에 맞는 이동 사건에서 기존 선택지와 함께 제공한다. 비용, 연령, 항로, 수감 및 사건 조건은 그대로 적용한다.
지도는 열려 있는 동안 기존 시간을 일시정지하고, 닫을 때 이전 상태로 복원한다.

## 상태
- 기존 p.place, p.birthPlace, p.sea, p.vessel, p.visitedPlaces, p.flags.impelDown을 재사용.
- p.worldMap: v, residence, settledAt, lastPlace, route, voyage, drift, preferred, partial, reunionAt, lastCrew, lastStatus, interruptedVoyage.
- NPC: 기존 n.home, n.role, n.aff, n.partyName, n.isCrewCompanion, n.alive를 재사용. mapFollow(동행), mapLink(변경 감지), mapEverCompanion(과거 동료 목록 유지)만 추가.
- 구버전: 확인된 방문 장소는 보존한다. 과거 이동 순서와 거주지가 기록되지 않았다면 연결선을 만들거나 거주지를 추정하지 않는다. 기존 저장 방식상 진행 중 사건 큐는 복구되지 않으므로, 저장 당시 항해는 중단으로 표시한다.
- 표류는 기존 게임이 난파 직후 실제 섬으로 이동시키므로 '표류 후 도착'으로 표기한다. 항해 중 선박 아이콘은 경로를 나타내는 도식이며 실시간 해상 좌표가 아니다.
- 핸콕 잔류/동행은 기존 dialogue.travel 결정과 연동. 해군 및 수감자는 자유 동행 대상에서 제외.
- NPC의 독립 생활 시뮬레이션은 추가하지 않았다.

## 지도 원본 교체
이번 작업에는 원본 이미지가 첨부되지 않았고 저장소에도 존재하지 않아 해역별 임시 도식을 사용한다. 도식의 점은 지리적 거리를 뜻하지 않는다.
원본을 assets/world-map.webp 등으로 저장하고 world-map-artwork.js에 다음 형식으로 실제 이미지 크기와 모든 장소의 백분율 좌표를 지정한다.
```js
window.WorldMapArtwork = {
  src: "assets/world-map.webp",
  width: 2000, // 실제 이미지 픽셀 크기로 변경
  height: 1000,
  points: {
    // 각 실제 지도상의 위치를 [x%, y%] 형식으로 입력
  }
};
```
모든 표시 장소 좌표가 유효할 때만 원본 지도를 활성화한다. 하늘섬/어인섬/성지/수감 시설/라프텔은 특수 마커를 사용한다.

## 테스트
`node tools/world-map-test.js` : 순수 상태 모델 16개 회귀 테스트. 브라우저에서 직접 터치·확대·이벤트 플레이 검수는 별도로 진행해야 한다.
