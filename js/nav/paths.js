'use strict';
/* 동선: 정차 지점(STOPS) 사이를 잇는 길(route). 어느 지점에서 어느 지점으로 가든 중간의 다른 전시장·방을 거치지 않고 바로 간다.
   길 위의 한 점은 [x, z, 바라보는 방향(도)] 이고, 방향 0 은 안쪽(-z), 90 은 서쪽(-x), -90 은 동쪽, ±180 은 로비 쪽(+z)이다.
   가는 쪽을 바라보며 걷도록 되돌아오는 길은 방향이 반대로 돌아간다. */
const lobbyZ = () => innerWidth < innerHeight ? 8.2 : 7.0;
const CX = WORLD.corr.cx;
const STOPS = [{ hall:0, name:'로비', cam:[0,3.2,0], j:0 }];
const HALL_FIRST = [0];                                   // 구역(0~4)마다 첫 정차 지점 번호
for (let h=1; h<=4; h++){ HALL_FIRST[h] = STOPS.length; HALLS[h].stops.forEach((s,j) => STOPS.push({ hall:h, j, name:s.name, cam:s.cam, link:s.link, room:!!s.room, dim:s.dim, lt:s.lt })); }
const doorZ = h => WORLD.rooms[h].door.z;
const stopOf = (h,j) => STOPS[HALL_FIRST[h]+j];

/* 길 조각 다루기 */
const wrap180 = d => { d = ((d + 180) % 360 + 360) % 360 - 180; return d; };
function join(...lists){
  const out = [];
  for (const list of lists) for (const p of list){
    const q = out[out.length-1];
    if (q && Math.hypot(p[0]-q[0], p[1]-q[1]) < 1e-4){ q[2] = p[2]; continue; }
    out.push([p[0], p[1], p[2]]);
  }
  for (let i=1;i<out.length;i++) out[i][2] = out[i-1][2] + wrap180(out[i][2] - out[i-1][2]);      // 방향이 360°씩 튀지 않게 이어 붙인다
  return out;
}
/* 되돌아가는 길: 점 순서를 뒤집고, 걷는 방향을 바라보게 한다 (양 끝의 정차 지점 방향은 그대로 두고 사이에서만 돌린다) */
function rev(pts, free=false){
  const n = pts.length, q = pts.slice().reverse();
  return q.map((p,i) => {
    if (n < 3) return [p[0], p[1], p[2]];
    const a = q[Math.min(i,n-2)], b = q[Math.min(i,n-2)+1], face = Math.atan2(-(b[0]-a[0]), -(b[1]-a[1]))/DEG;
    const w = Math.min(clamp(i/1.2,0,1), free ? 1 : clamp((n-1-i)/1.2,0,1));
    return [p[0], p[1], p[2] + wrap180(face - p[2])*w];
  });
}
/* 한 전시장 안에서 정차 지점 j 에서 k 로 */
function hallLeg(h, j, k, free=false){
  const H = HALLS[h], at = i => stopOf(h,i);
  if (j === k) return [at(j).cam];
  if (H.direct){ const p = H.direct(Math.min(j,k), Math.max(j,k)); if (p) return j < k ? p : rev(p, free); }
  if (Math.abs(j-k) === 1) return j < k ? at(k).link : rev(at(j).link, free);
  if (H.star){
    if (j === 0 || k === 0){ const m = j === 0 ? k : j, p = (H.from0 && H.from0[m]) || at(m).link; return j === 0 ? p : rev(p, free); }
    return join(hallLeg(h,j,0,free), hallLeg(h,0,k));
  }
  if (k < j) return rev(hallLeg(h, k, j), free);
  const parts = []; for (let i=j; i !== k; i++) parts.push(hallLeg(h, i, i+1));
  return join(...parts);
}
const doorOut = (h, left, fromRoom) => { const c = stopOf(h,0).cam, z = doorZ(h), x = c[0]+.7;
  if (fromRoom) return left ? [[x,z,180],[3.5,z,270]] : [[x,z,-60],[3.5,z,-90]];
  return left ? [[c[0],z,c[2]],[x,z,180],[3.5,z,270]] : [[c[0],z,c[2]],[x,z,0],[3.5,z,-90]]; };
/* 복도: 문 a(z=za) 에서 나와 목표(문 zb, 또는 로비 쪽)까지 */
function corridorFrom(za, toLobby, zb){
  const deeper = !toLobby && zb < za, s = deeper ? -1 : 1;
  return [[4.5,za,-86],[CX,za+s*1.3,deeper ? -45 : -135],[CX,za+s*3.6,deeper ? -10 : -178]];
}
function corridorInto(zb, deeper){ return deeper ? [[CX,zb+3.2,6],[5.0,zb+1.1,50]] : [[CX,zb-3.2,-178],[5.0,zb-1.1,-215]]; }

const routes = new Map();
function route(a, b){
  const key = a*100+b+':'+lobbyZ(); if (routes.has(key)) return routes.get(key);
  const sa = STOPS[a], sb = STOPS[b], L = lobbyZ(); let P;
  if (sa.hall === sb.hall) P = hallLeg(sa.hall, sa.j, sb.j);
  else {
    const parts = [];
    if (sa.hall === 0) parts.push([[0,L,0],[2.4,2.15,-28],[4.75,.5,-20]]);
    else { const left = sb.hall < sa.hall;                   // 이전 전시관(로비 쪽)으로 갈 때는 왼쪽으로, 다음 전시관으로 갈 때는 오른쪽으로 돌아서 나간다
      parts.push(hallLeg(sa.hall, sa.j, 0, true), doorOut(sa.hall, left, !!sa.j)); }
    const za = sa.hall ? doorZ(sa.hall) : -3, zb = sb.hall ? doorZ(sb.hall) : -3;
    if (sb.hall === 0){
      parts.push(corridorFrom(za, true), [[CX,-6,-178],[CX,-3,-180],[3.4,-.2,-225],[1.6,3.0,-300],[0,L,-360]]);
    } else {
      const deeper = sa.hall === 0 || zb < za;
      if (sa.hall === 0) parts.push([[CX,-3,0],[CX,-6,0]]); else parts.push(corridorFrom(za, false, zb));
      parts.push(corridorInto(zb, deeper), HALLS[sb.hall].enter, ...(sb.j ? [hallLeg(sb.hall, 0, sb.j)] : []));
    }
    P = join(...parts);
  }
  const r = bake(P); routes.set(key, r); return r;
}
/* 길을 0.2m 간격으로 잘게 나누고, 방향(yaw)은 앞뒤 몇 미터에 걸쳐 부드럽게 섞는다 (문 앞에서 확 돌아가지 않도록). 양 끝 1.2m 안에서는 정차 지점 방향 그대로 */
function bake(P){
  const len = [0]; for (let k=1;k<P.length;k++) len.push(len[k-1]+Math.hypot(P[k][0]-P[k-1][0], P[k][1]-P[k-1][1]));
  const total = len[len.length-1], base = { pts:P, len }, N = Math.max(2, Math.ceil(total/.2)), raw = [];
  for (let i=0;i<=N;i++) raw.push(samplePath(base, i/N));
  const step = total/N, R = Math.ceil(5.4/Math.max(step,.05)), sig = 1.8/Math.max(step,.05), out = [];
  const smooth01 = u => { u = clamp(u,0,1); return u*u*(3-2*u); };
  for (let i=0;i<=N;i++){
    let sw = 0, sy = 0;
    for (let d=-R; d<=R; d++){ const j = clamp(i+d,0,N), w = Math.exp(-d*d/(2*sig*sig)); sw += w; sy += w*raw[j][2]; }
    const edge = Math.min(i*step, (N-i)*step), k = smooth01(edge/1.2);
    out.push([raw[i][0], raw[i][1], lerp(raw[i][2], sy/sw, k)]);
  }
  return { pts:P, len, total, samples:out };
}
function samplePath(path, k){
  const { pts, len } = path, s = k*len[len.length-1]; let i = 0; while (i < pts.length-2 && s > len[i+1]) i++;
  const t = clamp((s-len[i])/Math.max(len[i+1]-len[i],1e-6),0,1), p0 = pts[Math.max(i-1,0)], p1 = pts[i], p2 = pts[i+1], p3 = pts[Math.min(i+2,pts.length-1)];
  return [catmull(p0[0],p1[0],p2[0],p3[0],t), catmull(p0[1],p1[1],p2[1],p3[1],t), catmull(p0[2],p1[2],p2[2],p3[2],t)*DEG];
}
/* 멈춰 있을 때의 카메라 */
function poseAt(i){
  const s = STOPS[i], h = s.hall;
  return { x:s.cam[0], z: i === 0 ? lobbyZ() : s.cam[1], yaw:s.cam[2]*DEG, zf:h, light:[i,i,0], vis:[h] };
}
/* 이동 중 (trip: { from, to, route }) — e: 0~1 진행 */
function poseTrip(trip, e){
  const S = trip.route.samples, f = clamp(e,0,1)*(S.length-1), i = Math.min(Math.floor(f), S.length-2), t = f-i, p = [lerp(S[i][0],S[i+1][0],t), lerp(S[i][1],S[i+1][1],t), lerp(S[i][2],S[i+1][2],t)];
  const ha = STOPS[trip.from].hall, hb = STOPS[trip.to].hall, k = smooth(e);
  return { x:p[0], z:p[1], yaw:p[2], zf: ha === hb ? ha : lerp(ha,hb,k), light:[trip.from, trip.to, k], vis: ha === hb ? [ha] : [ha,hb] };
}
