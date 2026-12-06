# META INTERIOR — 메타 오피스 (인테리어 회사 버전)

meta-nuritech 시스템(3D 스크롤 투어, 관리자 CMS, 안드로이드 리셉셔니스트, 배너, 음성, PWA)을 재사용하고 디자인을 새로 만든 버전입니다.

## 구성
- 로비(약 24×25m, 천장 8m): 화이트 마블 대형 아치 + 우드 슬랫 알코브 + 6.6m 마블 리셉션 + 황동 링 샹들리에 + 8m 통유리벽 + 라운지 4곳 (시안 2번)
- 방 입구 이동 버튼: 피부과(상담실·시술실·회복실), 스위트(침실·욕실)의 문 옆 황동 버튼을 누르면 해당 방으로 이동 (`doorButton`, js/world/rooms/kit.js)
- 쇼룸 4개 (모두 직사각형): 카페 / VIP 피부과(상담실·시술실·회복실·원장실) / 이탈리안 레스토랑 / 5성급 스위트(거실·침실·대형 욕실·샤워실·드레싱룸)
- 투어 정류장 13개 (`js/nav/paths.js`의 `STOPS`)

## 폴더
- `js/config.js` 브랜드(`BRAND`) / `js/world/layout.js` 방 배치
- `js/world/lobby/*` 로비, `js/world/rooms/*` 쇼룸 (`kit.js` = 공용 가구·벽 도구)
- `js/world/corridor.js` 복도, `js/nav/*` 이동, `js/engine/*` 조명·반사
- `admin/` 관리자, `data/content.json` 콘텐츠

## 회사명 바꾸기
`js/config.js`의 `BRAND`(현재 임시명 META INTERIOR)와 `index.html`, `admin/index.html`의 제목 문구를 수정하세요. 로고 글자는 M·A·O 등 `js/core/wordmark.js`에 정의된 글자만 지원합니다.

## 쇼룸 추가
`js/world/rooms/`에 새 파일을 만들어 `HALLS[n]`을 등록, `layout.js`(`WORLD.rooms`, `HALL_KEYS`), `paths.js`(`STOPS`, `SEGS`), `index.html` 스크립트 순서를 추가합니다.

## 관리자
기존 누리텍의 `admin/vault.json`은 보안상 포함하지 않았습니다. 새 저장소/토큰으로 관리자 금고를 새로 설정하세요.

## 이동·버튼
- 메뉴·상단 버튼·방 입구 버튼은 모두 중간 전시장을 거치지 않고 목적지로 바로 이동합니다 (`js/nav/paths.js`의 `route`). 로비로 돌아올 때도 직행합니다.
- 방 안(피부과 상담실·시술실·회복실, 스위트 침실·욕실·샤워)에서는 화면 아래 '방에서 나가기' 버튼이 나타납니다. 방 정차 지점은 `stops`의 `room:true` 로 지정합니다.
- 모든 장소의 '둘러보기' 버튼(우측 상단): 왼쪽으로 천천히 돌아 뒤쪽 왼편 → 오른쪽 뒤쪽 오른편 → 처음 보던 방향으로 복귀. 다시 누르거나 화면을 드래그하면 멈춥니다 (`Tour.startScan`).
