'use strict';
/* 동작 설정. 쇼룸 설명·인사말·알림 같은 "내용"은 관리 페이지(admin/)에서 data/content.json 에 저장한다.
   회사 이름은 아래 BRAND 한 곳만 바꾸면 3D 간판·상단 버튼·로딩 화면(index.html 의 글자는 따로)에 반영된다 */
const BRAND = {
  name:'META INTERIOR',            // 영문 이름 (로딩·안내판)
  kr:'메타 인테리어',               // 한글 이름
  mark:'META',                     // 로비 벽에 입체 글자로 달리는 로고 (M E T A I N R O 만 쓸 수 있다: core/wordmark.js)
  sub:'INTERIOR DESIGN STUDIO',
  slogan:'공간이 브랜드가 됩니다'
};
const CONFIG = {
  contentUrl: 'data/content.json',
  scroll: { wheel:500, touch:.38 },          // 다음 칸으로 넘어가는 데 필요한 양 (휠은 px, 터치는 화면 높이 비율)
  performance: { liteFps:45, lowFps:30 }     // 평균 초당 화면 수가 이보다 낮으면 단계적으로 가볍게 (engine/performance.js)
};
