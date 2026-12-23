# 다른 누군가의 꿈 — 원작 해적단 추가 방법

## 파일 구조
- `companion-dream-core.js`: 가입/탈퇴, 신뢰 및 직급, 목표 진행/보상, 동료 명단 및 전투 지원, 항로 이동, 이산/재집결, 일상 사건 쿨다운, 사건 차단, 저장 복원 및 해적단 선택.
- `companion-dream-strawhat.js`: 밀짚모자 해적단의 선원, 선박, 원작 소식과 항로, 일상 대사/선택지, 로드 포네그리프/라프텔 IF, 합류 이미지.
- `companion-dream-kid.js`·`companion-dream-blackbeard.js`: 키드·검은수염 해적단 프로필.
- `companion-dream.js`: 등록 목록과 기존 공개 API.
- `index.html`: 공통 엔진 및 프로필 스크립트 순서, 게임 상태/전투/항해 연결.

## 새 해적단
1. 새 프로필 파일을 만들고 `Core.define("unique_id", helpers => ({...}))`으로 정의한다. 기존 밀짚모자 프로필 또는 테스트 전용 두 번째 프로필을 참고한다.
2. 필수 설정: `crew, ending, totalSteps, readyWorld, port, ship, phase, legs, crewDefs, gates, names, joinScene, stepScene, dailyScene, duties`. 선원 배열은 [canonId, 이름, 역할, 나이, 전투력, 등장 소식 ID 또는 null]. 선택 설정: `living, eligible, separated, trainingPlaces, trainingFallback, blockedScenes, rosterGate, isCrewFoe, initialTrust, officerTrust, dutyCooldown, stepMissing, worldHint, joinHint, extraScene(단계와 상관없이 한 번 나오는 장면의 id), guidanceStatus, statusText, onJoin, onYear(해마다 맞출 때 부름, 돌려준 문장을 기록)` 등.
3. 브라우저와 Node의 `companion-dream.js` 등록 목록에 추가하고, `index.html`에서 코어 다음/등록 파일 이전에 새 스크립트를 로드한다. 두 개 이상 등록하면 조건을 충족하는 해적단 선택 사건이 자동 표시된다.
4. `stepScene`에는 공통 `make, task, later, reward, advance, delay, complete` 헬퍼를 사용한다. `advance`의 선택적 단서 값은 기존 저장 호환용 `stones` 배열에 저장되며 새 해적단에서도 고유 목표 토큰으로 사용 가능하다. 개인의 해적왕/사황 달성 플래그를 설정하지 않는다.
5. 소속 적대 전투 차단은 프로필의 `isCrewFoe`, 해적단별 부적합한 사건 차단은 `blockedScenes`에 추가한다. 기존 특수 사건이 해당 해적단과 충돌할 경우 실제 게임의 직접 조건도 검토한다.

## 저장 호환
기존 `flags.companionDream` 및 `companion_dream_*` 사건 키는 유지한다. 새 저장은 `routeId`를 기록하며, 이전 저장에서 ID가 없으면 밀짚모자 루트로 복원한다. 탈퇴 후에는 같은 루트 재가입을 허용하고 진행도는 유지한다. 테스트용 해적단은 실제 등록 목록에 포함되지 않는다.

## 테스트
`node tools/test-companion-dream.cjs` — 기존 밀짚모자 루트와 복수 프로필 선택, 저장 복원, 선원/적대/칭호/일상 격리 테스트.
