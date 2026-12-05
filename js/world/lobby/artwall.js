'use strict';
/* 로비: 정면 벽. 콘크리트 벽 위에 흰 대리석 아치(초승달 모양)가 둘러 서고, 안쪽은 따뜻하게 빛나는 우드 슬랫 벽이다 */
const ARCH = { cx:-3.25, cy:1.95, rx:3.95, ry:2.4, depth:.95, z:-4.3 };      // 아치 바깥 타원의 중심·반지름, 앞뒤 두께, 벽에 닿는 면의 z

/* 초승달 단면: 바깥 타원 호와 안쪽 타원 호 사이 (양 끝은 뾰족하게 만나고, 바닥은 y=0 에서 자른다) */
function archOutline(){
  const { cx, cy, rx, ry } = ARCH, outer = [], inner = [], a0 = 262, a1 = 38, N = 72;
  for (let i=0;i<=N;i++){
    const u = i/N, a = lerp(a0,a1,u)*DEG, w = Math.pow(Math.sin(u*PI), .62);        // w: 가운데에서 두껍고 양 끝에서 0
    const ox = cx + rx*Math.cos(a), oy = cy + ry*Math.sin(a);
    const ix = cx + .45 + (rx-.75)*Math.cos(a), iy = cy - .1 + (ry-.5)*Math.sin(a);
    outer.push([ox, Math.max(oy,0)]); inner.push([lerp(ox,ix,w), Math.max(lerp(oy,iy,w),0)]);
  }
  return { outer, inner };
}
function buildArtWall(g){
  const { z:wz, depth } = ARCH;
  const B = new Batch();
  /* 콘크리트 뒷벽 (왼쪽 모서리부터 복도 입구 옆까지) */
  B.add(texBox(11.4,4.35,.22,1), M.concrete, -1.8,2.175,-4.41);
  /* 슬랫 벽: 어두운 뒷판 + 세로 목재 슬랫. 회색 그룹과 따뜻한 나무 그룹이 번갈아 이어진다 */
  const x0 = -4.5, x1 = 3.75, sy0 = 0, sy1 = 3.62;
  B.box(x1-x0, sy1, .06, M.slatBack, (x0+x1)/2, sy1/2, -4.27);
  const slatGeo = new THREE.BoxGeometry(.066, sy1-.08, .05);
  const tone = x => { const k = Math.floor((x - x0)/1.18); return k % 2 ? M.slatWood : M.slatGrey; };
  for (let x = x0+.07; x < x1-.04; x += .108) B.add(slatGeo, tone(x), x, (sy1-.08)/2+.04, -4.2);
  /* 슬랫 벽 위·아래 마감 */
  B.box(x1-x0+.1, .06, .12, M.blackMetal, (x0+x1)/2, sy1+.03, -4.2);
  B.box(x1-x0+.1, .07, .1, M.blackMetal, (x0+x1)/2, .035, -4.17);
  B.box(x1-x0, .018, .02, M.warm, (x0+x1)/2, .09, -4.13);
  B.box(x1-x0, .02, .03, M.warm, (x0+x1)/2, sy1-.03, -4.15);
  /* 복도 입구 쪽 끝 기둥 */
  B.box(.05,4.35,.34, M.brass, 3.925,2.175,-4.22);
  /* 천장과 만나는 선: 벽 위쪽의 검은 홈과 은은한 선 조명 */
  B.box(11.4,.05,.1, M.blackMetal, -1.8,4.2,-4.3);
  B.box(11.2,.012,.02, M.cool, -1.8,4.16,-4.24);
  B.flush(g, { receive:true });
  /* 슬랫 벽 위쪽을 따뜻하게 씻어 내리는 빛과, 아래에서 올라오는 빛 */
  for (const x of [-3.2,-1.4,.4,2.2]) decal(g, 1.9,3.0, additive('#ffb768', .24, washTex), x,2.0,-4.1, 0);
  decal(g, x1-x0, .9, additive('#ffc07a', .26, washTex), (x0+x1)/2, .45,-4.1, 0);

  /* ─ 흰 대리석 아치 ─ */
  const { outer, inner } = archOutline();
  const pts = [...outer, ...inner.slice().reverse()];
  const geo = new THREE.ExtrudeGeometry(shapeFrom(pts), { depth:depth-.16, bevelEnabled:true, bevelThickness:.08, bevelSize:.06, bevelSegments:4, curveSegments:12 });
  const arch = mesh(g, geo, M.marbleWhite, 0,0,wz+.08); arch.castShadow = true; arch.receiveShadow = true;
  /* 바깥 모서리를 따라 흐르는 가는 빛 줄 (앞면, 안쪽으로 조금 들어가게) */
  const rim = outer.filter((p,i)=> i > 6 && i < outer.length-9).map(p => V3(p[0]+ (p[0] < ARCH.cx+ARCH.rx*.2 ? .09 : .05), p[1] < .2 ? .2 : p[1]-.1, wz+depth-.015));
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim), 120, .016, 8, false);
  mesh(g, tube, M.warm);
  const tube2 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim.map(p => V3(p.x, p.y, p.z-.005))), 90, .05, 8, false);
  mesh(g, tube2, additive('#ffd9a0', .1));
  /* 바닥에 비치는 아치 아랫부분의 빛 */
  decal(g, 5.4, 1.5, additive('#ffcf95', .22, washTex), -4.3,.008,-3.2);
  /* 슬랫 벽 위의 로고. 베너 화면이 걸리면 그 위로 올리고, 없으면 벽 가운데에 둔다 */
  const short = liveBanners('slideBanners').length > 0;
  const logoY = short ? 2.86 : 2.3, logoH = .4, cx = 1.12;
  const w = wordmark(g, logoH, M.brass, .045); w.position.set(cx - w.userData.width/2, logoY, -4.165);
  label(g, 3.6,.2, (c2,W,H)=>text(c2,BRAND.sub,W/2,H/2,H*.5,'#e6d2a6',{f:F_EN,w:400,sp:H*.55}), cx, logoY-.17, -4.16, 0, 2048);
  if (!short) label(g, 3.8,.2, (c2,W,H)=>text(c2,BRAND.slogan,W/2,H/2,H*.55,'#d9c9aa',{f:F_SERIF,w:300,sp:H*.12}), cx, logoY-.45, -4.16, 0, 2048);
}

/* 로비 천장: 흰 천장에 매입 조명과 선 조명 */
function buildCanopy(g){
  const B = new Batch();
  const disc = new THREE.CircleGeometry(.07,28), ring = new THREE.TorusGeometry(.082,.012,8,30);
  for (const x of [-5.6,-3.7,-1.85,0,1.85,3.7,5.55]) for (const z of [-2.6,-.4,1.8,4.0,6.2]){
    B.add(disc, M.white, x, 4.325, z, PI/2); B.add(ring, M.blackMetal, x, 4.327, z, PI/2);
    decal(g,.7,.7, additive('#ffe5be',.34), x,4.31,z, PI/2);
  }
  /* 뒷벽·옆벽을 따라 도는 선 조명 홈 */
  B.box(.18,.04,13.6, M.blackMetal, -7.35,4.33,2.6); B.box(.02,.02,13.4, M.cool, -7.35,4.305,2.6);
  B.box(.14,.04,13.6, M.blackMetal, 6.9,4.33,2.6);
  B.box(14.4,.04,.16, M.blackMetal, -.2,4.33,-2.9); B.box(14.2,.02,.02, M.warm, -.2,4.308,-2.9);
  B.box(14.4,.04,.16, M.blackMetal, -.2,4.33,7.4);
  /* 아치와 같은 곡선을 따르는 천장 조명 띠 */
  B.flush(g);
  const cove = new THREE.TorusGeometry(1,.012,8,150); const c1 = mesh(g, cove, M.warm, -2.2,4.31,1.4); c1.scale.set(3.9,3.1,1); c1.rotation.x = PI/2;
  const c2 = mesh(g, new THREE.TorusGeometry(1,.008,8,150), M.cool, -2.2,4.312,1.4); c2.scale.set(3.55,2.75,1); c2.rotation.x = PI/2;
  decal(g, 9.2,7.6, additive('#ffe2b8',.07), -2.2,4.30,1.4, PI/2);
}
