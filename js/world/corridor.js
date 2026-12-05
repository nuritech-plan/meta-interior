'use strict';
/* 쇼룸 갤러리: 로비 뒤쪽 오른편에서 안쪽으로 길게 이어지는 복도.
   서쪽 벽(x≈3.8)이 각 쇼룸의 동쪽 벽을 겸하며, 쇼룸마다 문 하나와 간판이 있다 (문 위치·크기는 layout.js) */
function buildCorridor(g, teasers){
  const C = WORLD.corr, B = new Batch(), wx = 3.8, ex = C.x1 - .1, ch = C.h, zEnd = C.z1;
  /* 바닥: 짙은 석재 + 가운데 황동 선 */
  floorPlane(g, C.x0, C.x1, zEnd, C.z0, 0, X.tileDark, true, 2.4).receiveShadow = true;
  floorPlane(g, C.x0, C.x1, zEnd, C.z0, ch, M.ceilDark, false, 3);
  B.box(.03,.004,C.z0-zEnd, M.brass, C.cx,.003,(C.z0+zEnd)/2);
  /* 동쪽 벽: 월넛 패널 + 세로 빛 줄 + 황동 장식 */
  B.add(texBox(.14,ch,C.z0-zEnd,2), M.walnutDark, ex+.05,ch/2,(C.z0+zEnd)/2);
  for (let z=C.z0-1.2; z>zEnd+.6; z-=2.4){ B.box(.03,2.8,.02, M.warm, ex-.01,1.6,z); B.box(.03,2.9,.05, M.brass, ex-.02,1.5,z-.18); wash(g, ex-.04,1.6,z, 1.0,3.0, -PI/2, '#ffd9a8', .2); }
  B.box(.05,.05,C.z0-zEnd, M.brass, ex-.02,1.1,(C.z0+zEnd)/2);
  /* 천장: 양쪽 간접 조명과 다운라이트 */
  B.box(.03,.012,C.z0-zEnd, M.warm, C.x0+.25,ch-.05,(C.z0+zEnd)/2); B.box(.03,.012,C.z0-zEnd, M.warm, C.x1-.25,ch-.05,(C.z0+zEnd)/2);
  for (let z=C.z0-1.5; z>zEnd; z-=3.0) downlight(g, B, C.cx, z, ch, '#ffe0b0', .3, .8);
  /* 서쪽 벽: 방마다 자기 재질로, 문을 낸다. 방 사이는 어두운 석고 */
  const gap = (za, zb) => { if (zb < za) partition(B, X.plasterDark, [wx,za],[wx,zb], { t:.2, h:ch, tile:1 }); };
  let cur = C.z0;
  for (let i=1;i<=4;i++){
    const R = WORLD.rooms[i], H = HALLS[i], F = H.facade, d = R.door, hh = Math.max(R.h, ch);
    gap(cur, R.z1);
    partition(B, F.mat(), [wx,R.z1],[wx,R.z0], { t:.2, h:R.h, tile:F.mat() === M.walnutDark ? 2 : 1, open:[{ c:d.z, w:d.w, h:d.h }], frame:F.trim() });
    /* 문 위 간판 */
    label(g, 2.2,.44, (c2,W,Hh)=>{ text(c2,F.tag,W/2,Hh*.38,Hh*.34,'#ecd8a8',{f:F_EN,w:400,sp:Hh*.14}); text(c2,F.tagKr,W/2,Hh*.8,Hh*.24,'#d8cfc0',{sp:Hh*.1}); }, wx+.12, d.h+.3, d.z, PI/2, 1024);
    wash(g, wx+.2,1.6,d.z, 3.4,3.2, PI/2, '#ffd9a8', .24);
    pool(g, C.cx-.4,d.z, 2.6,3.4, '#ffd9a8', .28);
    /* 방이 멀어 숨겨졌을 때 문 안쪽이 비어 보이지 않도록 따뜻한 막을 둔다 */
    const t = plane(g, d.w,d.h, glowMat('#6a4a2c',1), wx-.5,d.h/2,d.z, 0,PI/2,0); teasers.push([i, t]);
    cur = R.z0;
  }
  gap(cur, zEnd);
  /* 복도 끝: 로고 */
  B.add(texBox(C.x1-C.x0,ch,.2,1), M.concreteDark, C.cx,ch/2,zEnd-.1);
  B.flush(g, { receive:true });
  const w = wordmark(g, .3, M.brass, .04); w.position.set(C.cx - w.userData.width/2, 1.7, zEnd+.02); w.rotation.y = 0;
  label(g, 2.8,.4, (c2,W,H)=>{ text(c2,BRAND.sub,W/2,H*.4,H*.3,'#e6d2a6',{f:F_EN,w:400,sp:H*.16}); text(c2,'상담 · 견적 문의',W/2,H*.82,H*.26,'#d8cfc0',{sp:H*.08}); }, C.cx, 1.25, zEnd+.03, 0, 1024);
}
