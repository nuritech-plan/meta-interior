'use strict';
/* 동선: 정차 지점(STOPS) 사이의 길을 이어 붙인 것. 위치 값 s 는 정차 지점 번호(0 로비, 이동 중에는 소수).
   길 위의 한 점은 [x, z, 바라보는 방향(도)] 이고, 방향 0 은 안쪽(-z), 90 은 서쪽(-x), -90 은 동쪽이다. */
const lobbyZ = () => innerWidth < innerHeight ? 8.2 : 7.0;
const CX = WORLD.corr.cx;
const STOPS = [{ hall:0, name:'로비', cam:[0,3.2,0] }];
const HALL_FIRST = [0];                                   // 구역(0~4)마다 첫 정차 지점 번호
for (let h=1; h<=4; h++){ HALL_FIRST[h] = STOPS.length; HALLS[h].stops.forEach((s,j) => STOPS.push({ hall:h, name:s.name, cam:s.cam, link:s.link })); }
const doorZ = h => WORLD.rooms[h].door.z;
/* 정차 지점 i → i+1 로 가는 길 */
const SEGS = STOPS.slice(0,-1).map((a,i) => {
  const b = STOPS[i+1], P = [a.cam];
  if (a.hall === b.hall) P.push(...b.link.slice(1));
  else {
    if (a.hall === 0) P.push([2.4,2.15,-28],[4.75,.5,-20],[CX,-3.0,0],[CX,-6.0,0]);
    else {
      const za = doorZ(a.hall); P.push(...HALLS[a.hall].exit, [4.5,za,-86],[CX,za-1.3,-45],[CX,za-3.6,-10]);
    }
    const zb = doorZ(b.hall); P.push([CX,zb+3.2,6],[5.0,zb+1.1,50], ...HALLS[b.hall].enter);
  }
  const len = [0]; for (let k=1;k<P.length;k++) len.push(len[k-1]+Math.hypot(P[k][0]-P[k-1][0], P[k][1]-P[k-1][1]));
  return { pts:P, len };
});
function samplePath(path, k){
  const { pts, len } = path, s = k*len[len.length-1]; let i = 0; while (i < pts.length-2 && s > len[i+1]) i++;
  const t = clamp((s-len[i])/(len[i+1]-len[i]),0,1), p0 = pts[Math.max(i-1,0)], p1 = pts[i], p2 = pts[i+1], p3 = pts[Math.min(i+2,pts.length-1)];
  return [catmull(p0[0],p1[0],p2[0],p3[0],t), catmull(p0[1],p1[1],p2[1],p3[1],t), catmull(p0[2],p1[2],p2[2],p3[2],t)*DEG];
}
function pose(s){
  if (s <= 1e-6) return { x:0, z:lobbyZ(), yaw:0, zf:0, s:0 };
  const i = Math.min(Math.ceil(s)-1, SEGS.length-1), k = clamp(s-i,0,1), p = samplePath(SEGS[i], k);
  const dz = i === 0 ? (lobbyZ()-3.2)*(1-smooth(k*4)) : 0, ha = STOPS[i].hall, hb = STOPS[i+1].hall;
  return { x:p[0], z:p[1]+dz, yaw:p[2], zf: ha === hb ? ha : lerp(ha,hb,smooth(k)), s:i+k };
}
