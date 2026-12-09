'use strict';
/* 월드 배치도 (미터). 위에서 보면:
     로비 (x -16~8.6, z -4.4~21, 천장 8m) 뒤쪽 오른편으로 "쇼룸 갤러리" 복도(x 3.9~7.07)가 -z 쪽으로 길게 이어지고,
     복도 서쪽(왼쪽) 벽의 문마다 쇼룸이 하나씩 있다. 방 안쪽 크기는 x0~x1, z0~z1 (z 는 작을수록 안쪽).
   방 번호 = 구역 번호: 1 카페, 2 피부과, 3 레스토랑, 4 스위트 (0 은 로비) */
const WORLD = {
  lobby:{ x0:-16, x1:8.6, z0:-4.4, z1:21, h:8.0 },
  corr:{ x0:3.9, x1:7.07, z0:-4.4, z1:-77.0, h:3.5, cx:5.485 },
  rooms:[ null,
    { key:'cafe',       x0:-22.3, x1:3.7, z0:-17.4, z1:-5.2,  h:3.6, door:{ z:-11.3, w:1.9, h:2.75 } },
    { key:'clinic',     x0:-31.0, x1:3.7, z0:-38.0, z1:-18.2, h:4.2, door:{ z:-28.0, w:2.2, h:2.75 } },
    { key:'restaurant', x0:-25.0, x1:3.7, z0:-53.2, z1:-38.8, h:4.2, door:{ z:-46.0, w:2.0, h:2.9 } },
    { key:'suite',      x0:-17.3, x1:3.7, z0:-76.0, z1:-54.0, h:4.8, door:{ z:-65.0, w:2.4, h:3.1 } } ]
};
const DOOR = { w:2.4, h:5.4 };            // 로비 입구 유리문 한 짝의 폭과 높이
const HALL_KEYS = ['lobby','cafe','clinic','restaurant','suite'];
/* 방마다 짓는 함수를 등록한다. rooms/*.js 가 HALLS[i] = { stops, exit, enter, build } 로 채운다
     stops : 카메라 정차 지점 [{ name, cam:[x,z,yaw°], link:[[x,z,yaw]...] (이전 정차 지점에서 여기까지 가는 길, 첫 정차 지점은 비움) }]
     exit  : 마지막 정차 지점에서 방 문(x=3.0 근처, 동쪽을 보며)까지 가는 길
     enter : 문에서 첫 정차 지점까지 가는 길 */
const HALLS = [null,null,null,null,null];
