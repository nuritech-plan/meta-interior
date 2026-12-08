'use strict';
/* 로비: 정면 벽 (시안 2번). 거대한 흰 대리석 초승달 아치가 왼쪽 콘크리트 벽에서 쏟아져 내려와 바닥으로 흘러 들고,
   그 안쪽에 따뜻하게 빛나는 우드 슬랫 벽 알코브가 있다. 접수 카운터는 알코브 앞에 선다. 천장 높이 8m */
const LH = WORLD.lobby.h;
const ARCH = { cx:-5.6, cy:3.4, rx:7.6, ry:4.4, depth:1.7, z:-4.3 };      // 아치 바깥 타원의 중심·반지름, 앞뒤 두께, 벽에 닿는 면의 z
const SLAT = { x0:-5.6, x1:3.75, h:7.0 };                                // 슬랫 알코브의 가로 범위와 높이

/* 초승달 단면: 바깥 타원 호와 안쪽 타원 호 사이 (양 끝은 뾰족하게 만나고, 바닥은 y=0 에서 자른다) */
function archOutline(){
  const { cx, cy, rx, ry } = ARCH, outer = [], inner = [], a0 = 262, a1 = 38, N = 96;
  for (let i=0;i<=N;i++){
    const u = i/N, a = lerp(a0,a1,u)*DEG, w = Math.pow(Math.sin(u*PI), .6);        // w: 가운데에서 두껍고 양 끝에서 0
    const ox = cx + rx*Math.cos(a), oy = cy + ry*Math.sin(a);
    const ix = cx + .9 + (rx-1.5)*Math.cos(a), iy = cy - .2 + (ry-1.0)*Math.sin(a);
    outer.push([ox, Math.max(oy,0)]); inner.push([lerp(ox,ix,w), Math.max(lerp(oy,iy,w),0)]);
  }
  return { outer, inner };
}
function buildArtWall(g){
  const { z:wz, depth } = ARCH, { x0, x1, h:sy1 } = SLAT;
  const B = new Batch();
  /* 콘크리트 뒷벽: 왼쪽 모서리부터 슬랫 알코브 앞까지, 알코브 위쪽, 복도 입구 위, 복도 오른쪽 */
  B.add(texBox(10.6,LH,.22,1), M.concrete, -10.9,LH/2,-4.41);
  B.add(texBox(x1-x0,LH-sy1,.22,1), M.concreteDark, (x0+x1)/2,(sy1+LH)/2,-4.41);
  B.add(texBox(3.4,LH-3.5,.22,1), M.concrete, 5.5,(3.5+LH)/2,-4.41);
  B.add(texBox(1.6,LH,.22,1), M.concrete, 7.85,LH/2,-4.41);
  /* 슬랫 벽: 어두운 뒷판 + 세로 목재 슬랫. 회색 그룹과 따뜻한 나무 그룹이 번갈아 이어진다 */
  B.box(x1-x0, sy1, .06, M.slatBack, (x0+x1)/2, sy1/2, -4.27);
  const slatGeo = new THREE.BoxGeometry(.07, sy1-.1, .06);
  const tone = x => { const k = Math.floor((x - x0)/1.62); return k % 2 ? M.slatWood : M.slatGrey; };
  for (let x = x0+.07; x < x1-.04; x += .115) B.add(slatGeo, tone(x), x, (sy1-.1)/2+.05, -4.2);
  /* 슬랫 벽 위·아래 마감과 선 조명 */
  B.box(x1-x0+.1, .1, .16, M.blackMetal, (x0+x1)/2, sy1+.05, -4.2);
  B.box(x1-x0+.1, .09, .12, M.blackMetal, (x0+x1)/2, .045, -4.17);
  B.box(x1-x0, .02, .02, M.warm, (x0+x1)/2, .11, -4.13);
  B.box(x1-x0, .03, .04, M.warm, (x0+x1)/2, sy1-.05, -4.12);
  /* 복도 입구 쪽 끝 기둥 */
  B.box(.06,LH,.4, M.brass, 3.82,LH/2,-4.2);
  /* 천장과 만나는 선 */
  B.box(24,.07,.12, M.blackMetal, -3.8,LH-.12,-4.3);
  B.flush(g, { receive:true });
  /* 슬랫 벽을 따뜻하게 씻어 내리는 빛(위에서)과 올라오는 빛(아래에서) */
  for (let x=-4.2; x<3.6; x+=1.9) decal(g, 2.3,6.2, additive('#ffb768', .26, washTex), x,3.5,-4.1, 0);
  decal(g, x1-x0, 1.6, additive('#ffc07a', .3, washTex), (x0+x1)/2, .8,-4.1, 0);

  /* ─ 흰 대리석 아치 ─ */
  const { outer, inner } = archOutline();
  const pts = [...outer, ...inner.slice().reverse()];
  const geo = new THREE.ExtrudeGeometry(shapeFrom(pts), { depth:depth-.22, bevelEnabled:true, bevelThickness:.11, bevelSize:.08, bevelSegments:4, curveSegments:12 });
  const arch = mesh(g, geo, M.marbleWhite, 0,0,wz+.11); arch.castShadow = true; arch.receiveShadow = true;
  /* 바깥 모서리를 따라 흐르는 빛 줄 (앞면, 안쪽으로 조금 들어가게) */
  const rim = outer.filter((p,i)=> i > 8 && i < outer.length-12).map(p => V3(p[0]+ (p[0] < ARCH.cx ? .14 : .08), p[1] < .3 ? .3 : p[1]-.16, wz+depth-.02));
  mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim), 180, .03, 8, false), M.warm);
  const glow = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim.map(p => V3(p.x, p.y, p.z-.01))), 120, .11, 8, false);
  mesh(g, glow, additive('#ffd9a0', .1));
  /* 아치 안쪽 끝(알코브 쪽)의 빛 줄 */
  const rim2 = inner.filter((p,i)=> i > 14 && i < inner.length-14).map(p => V3(p[0]-.1, Math.max(p[1],.3)+.08, wz+depth-.02));
  mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim2), 140, .02, 8, false), M.warm);
  /* 아치가 바닥에 드리우는 빛 */
  decal(g, 11,3.4, additive('#ffcf95', .22, washTex), -6.4,.008,-2.2);
  decal(g, 8,2.2, additive('#ffcf95', .16, washTex), -1.2,.008,-3.1);
  /* 슬랫 벽 위의 로고. 베너 화면이 걸리면 그 위로 올리고, 없으면 벽 가운데에 둔다 */
  const short = liveBanners('slideBanners').length > 0;
  const logoY = short ? 4.15 : 3.5, logoH = .62, cx = (x0+x1)/2 + .6;
  const w = wordmark(g, logoH, M.brass, .06); w.position.set(cx - w.userData.width/2, logoY, -4.155);
  label(g, 6.2,.42, (c2,W,H)=>{ c2.fillStyle = 'rgba(22,15,9,.62)'; c2.fillRect(W*.04,H*.1,W*.92,H*.8); text(c2,BRAND.sub,W/2,H/2,H*.46,'#fff0cc',{f:F_EN,w:600,sp:H*.42}); }, cx, logoY-.3, -4.15, 0, 2048);
  if (!short) label(g, 4.6,.46, (c2,W,H)=>{ c2.fillStyle = 'rgba(22,15,9,.62)'; c2.fillRect(W*.04,H*.08,W*.92,H*.84); text(c2,BRAND.slogan,W/2,H/2,H*.5,'#fff0cc',{f:F_SERIF,w:500,sp:H*.1}); }, cx, logoY-.82, -4.15, 0, 2048);
}

/* 로비 천장: 8m 높이의 흰 천장. 아치 곡선을 따르는 큰 코브 조명, 매입 조명, 선 조명, 황동 링 샹들리에 */
function buildCanopy(g){
  const L = WORLD.lobby, B = new Batch(), y = L.h;
  const disc = new THREE.CircleGeometry(.1,28), ring = new THREE.TorusGeometry(.118,.014,8,30);
  for (let x=-14; x<=7.6; x+=3.6) for (let z=-2.4; z<L.z1-1; z+=4.2){
    B.add(disc, M.white, x, y-.015, z, PI/2); B.add(ring, M.blackMetal, x, y-.013, z, PI/2);
    decal(g,1.1,1.1, additive('#ffe5be',.3), x,y-.03,z, PI/2);
  }
  /* 벽을 따라 도는 선 조명 홈 */
  const D = L.z1-L.z0;
  B.box(.22,.05,D, M.blackMetal, L.x0+.12,y-.02,(L.z0+L.z1)/2); B.box(.025,.02,D, M.cool, L.x0+.12,y-.05,(L.z0+L.z1)/2);
  B.box(.2,.05,D, M.blackMetal, L.x1-.12,y-.02,(L.z0+L.z1)/2);
  B.box(L.x1-L.x0,.05,.2, M.blackMetal, (L.x0+L.x1)/2,y-.02,L.z0+.3); B.box(L.x1-L.x0,.025,.03, M.warm, (L.x0+L.x1)/2,y-.05,L.z0+.5);
  /* 길이 방향 선 조명 (복도 쪽으로 시선을 이끈다) */
  for (const x of [-11,-7,-3,1,5]){ B.box(.1,.04,D-2, M.blackMetal, x,y-.02,(L.z0+L.z1)/2+.5); B.box(.03,.02,D-2.2, M.warm, x,y-.045,(L.z0+L.z1)/2+.5); }
  B.flush(g);
  /* 아치와 같은 곡선을 따르는 천장 코브 (타원 두 겹) */
  const ell = (rx,rz,tube,mat) => { const m = mesh(g, new THREE.TorusGeometry(1,tube,8,160), mat, -3.4,y-.06,4.2); m.scale.set(rx,rz,1); m.rotation.x = PI/2; return m; };
  ell(10.5,8.4,.03,M.warm); ell(10.1,8.0,.02,M.cool);
  decal(g, 24,19, additive('#ffe2b8',.07), -3.4,y-.08,4.2, PI/2);
  /* 황동 링 샹들리에: 큰 링 둘과 수직으로 내려오는 빛 막대 */
  const cx = -1.2, cz = .8, cy = y-2.5;
  mesh(g, new THREE.TorusGeometry(2.8,.05,12,120), M.brass, cx,cy,cz).rotation.x = PI/2;
  mesh(g, new THREE.TorusGeometry(1.9,.04,12,100), M.brass, cx,cy-.45,cz).rotation.x = PI/2;
  mesh(g, new THREE.TorusGeometry(2.8,.016,8,120), M.warm, cx,cy-.05,cz).rotation.x = PI/2;
  mesh(g, new THREE.TorusGeometry(1.9,.013,8,100), M.warm, cx,cy-.5,cz).rotation.x = PI/2;
  const H = new Batch(), rod = new THREE.CylinderGeometry(.008,.008,1,6);
  for (let i=0;i<12;i++){ const a = i/12*TAU; const px = cx+Math.cos(a)*2.8, pz = cz+Math.sin(a)*2.8; H.add(new THREE.CylinderGeometry(.008,.008,y-cy,6), M.brass, px, (y+cy)/2, pz); }
  for (let i=0;i<40;i++){ const a = i/40*TAU, r = 1.9; H.add(new THREE.SphereGeometry(.055,10,8), M.warm, cx+Math.cos(a)*r, cy-.5-.09, cz+Math.sin(a)*r); }
  H.flush(g);
  halo(g, cx,cy-.1,cz, 4.4, "#ffdca8", .12, 0).rotation.x = PI/2;
  decal(g, 8,8, additive('#ffe0b0',.14,washTex), cx,.01,cz);
}
