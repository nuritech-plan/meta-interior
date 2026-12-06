'use strict';
/* 쇼룸 공통 도구 상자.
   - 방(rooms/cafe.js 등)은 이 도구로 벽·바닥·가구·조명을 짓는다.
   - 가구 함수는 모두 (B, x, z, yaw, …) 꼴: B 는 Batch(같은 재질끼리 한 덩어리로 합쳐 그린다), x·z 는 바닥 위 위치,
     yaw 는 가구가 바라보는 방향(라디안, 0 이면 +z 쪽을 본다). facing(x,z, 보고 싶은 곳 x,z) 로 구할 수 있다.
   - 수치는 모두 미터. 바닥은 y=0, 천장 높이는 방마다 WORLD.rooms[i].h */
const facing = (x,z,tx,tz) => Math.atan2(tx-x, tz-z);
const _up = V3(0,1,0);
/* 조각 하나를 (x,y,z) 에 놓는다. yaw 는 전체 방향, rx·ry·rz 는 조각 자체의 기울임 */
function put(B, geo, mat, x,y,z, yaw=0, rx=0, ry=0, rz=0, sx=1, sy=1, sz=1){
  const q = new THREE.Quaternion().setFromAxisAngle(_up, yaw).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)));
  B.addMatrix(geo, mat, new THREE.Matrix4().compose(V3(x,y,z), q, V3(sx,sy,sz)));
}
/* 가구 하나의 기준틀: L(geo, mat, 앞뒤좌우 오프셋 lx, 높이 ly, 앞쪽 lz, rx, ry, rz) 로 조각을 붙이면 가구 방향(yaw)에 맞춰 놓인다 */
function frameOf(B, x, z, yaw){
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return (geo, mat, lx,ly,lz, rx=0, ry=0, rz=0, sx=1, sy=1, sz=1) => put(B, geo, mat, x + lx*c + lz*s, ly, z - lx*s + lz*c, yaw, rx, ry, rz, sx, sy, sz);
}
const GEO = {};                                                         // 자주 쓰는 도형을 한 번만 만든다
const cyl = (r0,r1,h,seg=20) => { const k = `c${r0}_${r1}_${h}_${seg}`; return GEO[k] || (GEO[k] = new THREE.CylinderGeometry(r0,r1,h,seg)); };
const bxg = (w,h,d) => { const k = `b${w}_${h}_${d}`; return GEO[k] || (GEO[k] = new THREE.BoxGeometry(w,h,d)); };
const slb = (w,h,d,r,bv=.012) => { const k = `s${w}_${h}_${d}_${r}_${bv}`; return GEO[k] || (GEO[k] = roundedSlab(w,h,d,r,bv)); };
const sph = (r,sx=1,sy=1,sz=1,seg=18) => { const k = `p${r}_${sx}_${sy}_${sz}_${seg}`; if (!GEO[k]){ const g = new THREE.SphereGeometry(r,seg,Math.round(seg*.7)); g.scale(sx,sy,sz); GEO[k] = g; } return GEO[k]; };

/* 같은 모양의 빛 재질은 하나만 만든다 */
const _addCache = new Map();
function addMat(hex, op, map){ const k = `${hex}|${op}|${map ? 'w' : 'g'}`; if (!_addCache.has(k)) _addCache.set(k, additive(hex, op, map)); return _addCache.get(k); }
/* 바닥에 번지는 빛 웅덩이 / 벽면을 씻는 빛 / 허공의 빛 번짐 */
const pool = (g, x,z, w,d, color='#ffcf95', op=.3, y=.009) => decal(g, w,d, addMat(color,op), x,y,z);
const wash = (g, x,y,z, w,h, ry, color='#ffcf95', op=.25) => decal(g, w,h, addMat(color,op,washTex), x,y,z, 0, ry);
const halo = (g, x,y,z, r, color='#ffdca8', op=.3, ry=0) => { const m = plane(g, r*2, r*2, addMat(color,op), x,y,z, 0, ry, 0); m.renderOrder = 2; return m; };

/* 방 입구 이동 버튼: 벽에 붙는 황동 원형 버튼 + 이름표. 누르면 stop(정차 지점 번호)으로 걸어간다.
   ry: 버튼이 바라보는 방향(벽의 법선), zone: 방 번호 */
function doorButton(g, zone, x,y,z, ry, name, stop, target){
  /* 화살표: 문(target=[x,z]) 쪽을 가리킨다. 버튼 그림의 오른쪽 방향은 월드의 (cos ry, -sin ry) */
  const arrow = ((target[0]-x)*Math.cos(ry) - (target[1]-z)*Math.sin(ry)) >= 0 ? '→' : '←';
  const b = new THREE.Group(); b.position.set(x,y,z); b.rotation.y = ry; g.add(b);
  mesh(b, new THREE.CircleGeometry(.27,44), M.blackMetal, 0,0,.012);
  const ring = mesh(b, new THREE.TorusGeometry(.27,.02,8,56), M.brass, 0,0,.016);
  label(b, .5,.5, (c,W,H)=>text(c,arrow,W/2,H*.5,H*.62,'#ffe3b0',{f:F_EN,w:300}), 0,0,.02, 0, 256);
  mesh(b, slb(1.42,.3,.03,.05,.01), M.blackMetal, 0,-.44,.012);
  label(b, 1.34,.26, (c,W,H)=>text(c,name,W/2,H/2,H*.52,'#f1e2c0',{sp:H*.08}), 0,-.44,.03, 0, 512);
  const glow = plane(b, 1.5,1.5, additive('#ffd6a0',.34), 0,-.1,.006); glow.renderOrder = 2;
  const hit = plane(b, 1.5,1.3, basic({}), 0,-.2,.04); hit.visible = false;
  hit.userData.act = 'go'; hit.userData.stop = stop; hit.userData.zone = zone; clickables.push(hit);
  let t = rnd(3); tickers.push({ zone, fn:dt => { t += dt; glow.material.opacity = .26 + .14*Math.sin(t*2.6); } });
  return b;
}
/* 바닥·천장 면 (질감은 미터/tile 로 깐다) */
function floorPlane(parent, x0,x1, z0,z1, y, mat, up=true, tile=3){
  const w = x1-x0, d = z1-z0, geo = new THREE.PlaneGeometry(w,d), uv = geo.attributes.uv.array;
  for (let i=0;i<uv.length;i+=2){ uv[i] = uv[i]*w/tile + x0/tile; uv[i+1] = uv[i+1]*d/tile + z0/tile; }
  const m = mesh(parent, geo, mat, (x0+x1)/2, y, (z0+z1)/2); m.rotation.x = up ? -PI/2 : PI/2; return m;
}
/* 벽 한 장. a·b 는 [x,z] 두 끝 (x 나 z 가 같아야 한다 = 가로·세로 벽만).
   o: t 두께, h 높이, y0 시작 높이, tile 질감 크기(m), open [{c:문 가운데 좌표, w:폭, h:높이}], frame 문틀 재질 */
function partition(B, mat, a, b, o={}){
  const t = o.t === undefined ? .16 : o.t, h = o.h === undefined ? 3.4 : o.h, y0 = o.y0 || 0, tile = o.tile || 1;
  const alongX = Math.abs(a[1]-b[1]) < 1e-6;
  const p0 = alongX ? Math.min(a[0],b[0]) : Math.min(a[1],b[1]), p1 = alongX ? Math.max(a[0],b[0]) : Math.max(a[1],b[1]), c = alongX ? a[1] : a[0];
  const seg = (s0,s1,yy0,yy1) => {
    if (s1-s0 < .002 || yy1-yy0 < .002) return; const len = s1-s0, hh = yy1-yy0;
    if (alongX) B.add(texBox(len,hh,t,tile), mat, (s0+s1)/2,(yy0+yy1)/2,c); else B.add(texBox(t,hh,len,tile), mat, c,(yy0+yy1)/2,(s0+s1)/2);
  };
  const box = (s0,s1,yy0,yy1,mm,tt) => { if (alongX) B.box(s1-s0,yy1-yy0,tt, mm, (s0+s1)/2,(yy0+yy1)/2,c); else B.box(tt,yy1-yy0,s1-s0, mm, c,(yy0+yy1)/2,(s0+s1)/2); };
  let cur = p0;
  for (const op of (o.open || []).slice().sort((u,v)=>u.c-v.c)){
    const s0 = op.c-op.w/2, s1 = op.c+op.w/2, oh = op.h === undefined ? 2.4 : op.h;
    seg(cur,s0,y0,y0+h); seg(s0,s1,y0+oh,y0+h);
    if (o.frame){ box(s0-.03,s0+.02,y0,y0+oh+.04,o.frame,t+.04); box(s1-.02,s1+.03,y0,y0+oh+.04,o.frame,t+.04); box(s0-.03,s1+.03,y0+oh-.02,y0+oh+.04,o.frame,t+.04); }
    cur = s1;
  }
  seg(cur,p1,y0,y0+h);
}
/* 방 껍데기: 바닥·천장과 서·북·남쪽 벽. 동쪽 벽은 복도 쪽 벽(corridor.js)이 맡는다.
   m: floor, floorTile, wall, ceil, wallTile(기본 1), base(걸레받이 재질, 선택) */
function roomShell(g, B, i, m){
  const R = WORLD.rooms[i], { x0,x1,z0,z1,h } = R, t = .2;
  floorPlane(g, x0,x1, z0,z1, 0, m.floor, true, m.floorTile || 3).receiveShadow = true;
  floorPlane(g, x0,x1, z0,z1, h, m.ceil, false, m.ceilTile || 3);
  const wt = m.wallTile || 1;
  partition(B, m.wall, [x0-t/2,z0-t],[x0-t/2,z1+t], { t, h, tile:wt });
  partition(B, m.wall, [x0,z0-t/2],[x1,z0-t/2], { t, h, tile:wt });
  partition(B, m.wall, [x0,z1+t/2],[x1,z1+t/2], { t, h, tile:wt });
  if (m.base){
    B.box(.05,.1,z1-z0, m.base, x0+.025,.05,(z0+z1)/2); B.box(x1-x0,.1,.05, m.base, (x0+x1)/2,.05,z0+.025); B.box(x1-x0,.1,.05, m.base, (x0+x1)/2,.05,z1-.025);
  }
  return R;
}
/* 천장 둘레의 간접 조명 홈 (벽에서 d 만큼 안쪽, 가는 빛 줄) */
function cove(g, B, i, color=M.warm, d=.22, y=null){
  const { x0,x1,z0,z1,h } = WORLD.rooms[i], yy = (y === null ? h-.06 : y), e = .012;
  B.box(x1-x0-d*2, e, .03, color, (x0+x1)/2, yy, z0+d); B.box(x1-x0-d*2, e, .03, color, (x0+x1)/2, yy, z1-d);
  B.box(.03, e, z1-z0-d*2, color, x0+d, yy, (z0+z1)/2); B.box(.03, e, z1-z0-d*2, color, x1-d, yy, (z0+z1)/2);
}
/* 천장 매입 조명 한 점 */
const _dsc = new THREE.CircleGeometry(.06,22), _rng = new THREE.TorusGeometry(.07,.01,8,24);
function downlight(g, B, x, z, h, color='#ffe3bd', op=.3, size=.7){
  B.add(_dsc, M.white, x, h-.004, z, PI/2); B.add(_rng, M.blackMetal, x, h-.003, z, PI/2);
  decal(g, size,size, addMat(color,op), x, h-.012, z, PI/2);
}

/* ───────── 가구와 소품 ───────── */
/* 의자: 둥근 등받이 벨벳 의자. o: seat(방석·등받이 재질), frame(다리 재질), h(앉는 높이) */
function kChair(B, x, z, yaw, o={}){
  const L = frameOf(B,x,z,yaw), seat = o.seat || X.velvetGreen, fr = o.frame || M.brass, h = o.h || .46;
  L(slb(.46,.46,.07,.12,.02), seat, 0,h,0, -PI/2);
  L(slb(.46,.34,.06,.12,.02), seat, 0,h+.27,-.2, -.12);
  for (const sx of [-1,1]) for (const sz of [-1,1]) L(cyl(.011,.008,h-.03,8), fr, sx*.19,(h-.03)/2,sz*.19);
  for (const sx of [-1,1]) L(cyl(.009,.009,.3,8), fr, sx*.19,h+.1,-.2);
}
/* 의자 여러 개를 원탁 둘레에 */
function chairsAround(B, cx, cz, r, n, o={}, start=0){
  for (let k=0;k<n;k++){ const a = start + k/n*TAU; kChair(B, cx+Math.sin(a)*r, cz+Math.cos(a)*r, a+PI, o); }
}
/* 원탁: r 반지름, h 높이, top 상판 재질, base 기둥 재질 */
function kTable(B, x, z, o={}){
  const r = o.r || .4, h = o.h || .74, top = o.top || M.marbleWhite, base = o.base || M.brass;
  put(B, cyl(r,r,.035,40), top, x,h-.0175,z); put(B, cyl(r+.004,r+.004,.008,40), base, x,h-.04,z);
  put(B, cyl(.035,.045,h-.06,16), base, x,(h-.06)/2+.0,z); put(B, cyl(r*.55,r*.6,.025,32), base, x,.0125,z);
}
/* 사각 탁자 (다리 네 개) */
function kTableRect(B, x, z, w, d, yaw, o={}){
  const L = frameOf(B,x,z,yaw), h = o.h || .74, top = o.top || M.walnut, leg = o.leg || M.brass;
  L(slb(w,d,.04,.02,.008), top, 0,h-.02,0, -PI/2); 
  for (const sx of [-1,1]) for (const sz of [-1,1]) L(cyl(.02,.016,h-.04,10), leg, sx*(w/2-.07),(h-.04)/2,sz*(d/2-.07));
}
/* 소파: w 길이, d 깊이, mat 천. o: arm(팔걸이 폭, 0 이면 없음), back(등받이 높이) */
function kSofa(B, x, z, yaw, w, d, mat, o={}){
  const L = frameOf(B,x,z,yaw), arm = o.arm === undefined ? .2 : o.arm, bk = o.back || .42, leg = o.leg || M.blackMetal;
  L(slb(w,d,.2,.06,.03), mat, 0,.25,0, -PI/2);                                   // 받침
  const n = Math.max(1, Math.round((w-arm*2)/.8)), cw = (w-arm*2)/n;
  for (let k=0;k<n;k++){ const cx = -w/2+arm+cw*(k+.5); L(slb(cw-.015,d-.2,.14,.07,.03), mat, cx,.42,.08, -PI/2); L(slb(cw-.015,bk,.2,.08,.03), mat, cx,.4+bk/2,-d/2+.13, -.14); }
  if (arm > 0) for (const s of [-1,1]) L(slb(arm,d,.24,.07,.03), mat, s*(w/2-arm/2),.5,0, -PI/2);
  for (const sx of [-1,1]) for (const sz of [-1,1]) L(cyl(.02,.014,.13,8), leg, sx*(w/2-.1),.065,sz*(d/2-.1));
}
function kArmchair(B, x, z, yaw, mat, o={}){
  const L = frameOf(B,x,z,yaw), leg = o.leg || M.brass;
  L(slb(.82,.78,.22,.1,.03), mat, 0,.3,0, -PI/2); L(slb(.62,.62,.14,.08,.03), mat, 0,.46,.06, -PI/2);
  L(slb(.78,.5,.2,.1,.03), mat, 0,.68,-.3, -.15);
  for (const s of [-1,1]) L(slb(.14,.7,.26,.06,.02), mat, s*.34,.5,0, -PI/2);
  for (const sx of [-1,1]) for (const sz of [-1,1]) L(cyl(.016,.011,.15,8), leg, sx*.32,.075,sz*.3);
}
/* 바 스툴 */
function kStool(B, x, z, o={}){
  const h = o.h || .68, seat = o.seat || X.leather, fr = o.frame || M.brass;
  put(B, cyl(.19,.18,.07,28), seat, x,h,z); put(B, cyl(.012,.012,h-.03,8), fr, x,(h-.03)/2,z);
  put(B, cyl(.17,.17,.012,24), fr, x,.006,z); put(B, new THREE.TorusGeometry(.15,.008,6,24), fr, x,h*.38,z, 0, PI/2);
}
/* 보조 조명 (스탠드): 바닥형 */
function kFloorLamp(g, B, x, z, h=1.5, o={}){
  put(B, cyl(.15,.15,.02,24), M.brass, x,.01,z); put(B, cyl(.012,.012,h,8), M.brass, x,h/2,z);
  mesh(g, cyl(.13,.2,.3,26), X.shade, x,h+.05,z).geometry.computeBoundingSphere();
  pool(g, x,z, 1.6,1.6, o.color || '#ffd09a', o.op || .26);
}
/* 테이블 위 작은 램프 */
function kTableLamp(g, B, x, y, z, o={}){
  put(B, cyl(.045,.055,.1,16), o.base || M.brass, x,y+.05,z); put(B, cyl(.008,.008,.16,6), M.brass, x,y+.18,z);
  mesh(g, cyl(.07,.1,.14,22), X.shade, x,y+.27,z); halo(g, x,y+.27,z, .22, '#ffd7a0', .22);
}
/* 천장에 매달린 등: kind 'dome'(황동 돔) 'globe'(유리구) 'cone'(긴 원뿔) 'ring'(수평 링) */
function kPendant(g, B, x, y, z, ceilH, kind='dome', r=.2){
  put(B, bxg(.006,ceilH-y,.006), M.blackMetal, x,(ceilH+y)/2,z);
  if (kind === 'globe'){ mesh(g, sph(r,1,1,1,22), X.glowBulb, x,y,z); halo(g, x,y,z, r*3.2, '#ffd8a0', .3); }
  else if (kind === 'ring'){ const m = mesh(g, new THREE.TorusGeometry(r,.012,8,48), M.warm, x,y,z); m.rotation.x = PI/2; halo(g, x,y-.05,z, r*2.4, '#ffd8a0', .2); }
  else if (kind === 'cone'){ mesh(g, cyl(r*.18,r,r*1.1,30), X.brassBrushed, x,y,z); mesh(g, cyl(r*.9,r*.9,.01,28), M.warm, x,y-r*.55,z); halo(g, x,y-r*.3,z, r*3.2, '#ffd8a0', .3); }
  else { mesh(g, new THREE.SphereGeometry(r,26,12,0,TAU,0,PI/2), X.brassBrushed, x,y,z); mesh(g, cyl(r*.55,r*.55,.01,24), M.warm, x,y-.005,z); halo(g, x,y-.12,z, r*3.4, '#ffd8a0', .3); }
}
/* 화분 식물. kind 'ficus' 둥근 큰 잎, 'palm' 가는 잎 다발, 'snake' 뻣뻣한 잎 */
function kPlant(g, x, z, k=1, kind='ficus', pot){
  const B = new Batch(), potMat = pot || X.potWhite;
  mesh(g, loft([[0,.001],[.003,.15*k],[.28*k,.2*k],[.44*k,.23*k],[.46*k,.21*k],[.44*k,.16*k]].map(r=>[r[0],r[1]]), 28), potMat, x,0,z);
  put(B, cyl(.18*k,.18*k,.01,18), X.soil, x,.455*k,z);
  const leaf = new THREE.CircleGeometry(.07*k,7); leaf.scale(1.35,.7,1);
  if (kind === 'snake'){
    const blade = new THREE.BoxGeometry(.06*k,1,.012*k); blade.translate(0,.5,0);
    for (let i=0;i<16;i++){ const a = rnd(TAU), r = rnd(.02,.14)*k, hh = rnd(.5,1.15)*k; put(B, blade, X.leafDark, x+Math.cos(a)*r,.45*k,z+Math.sin(a)*r, a, rnd(-.12,.12), 0, rnd(-.1,.1), 1,hh,1); }
  } else {
    const tips = kind === 'palm' ? [[-.5,1.7,.1],[.45,1.9,-.2],[.05,2.15,.0],[.35,1.45,.4],[-.3,1.5,-.35],[-.1,1.8,.45]] : [[-.28,1.45,.05],[.26,1.65,-.08],[.02,1.95,.02],[.3,1.25,.15],[-.15,1.7,-.18]];
    tips.forEach(([dx,dy,dz],i)=>{
      const c = new THREE.CatmullRomCurve3([V3(x,.45*k,z), V3(x+dx*.2*k,(.45+(dy-.45)*.5)*k,z+dz*.2*k), V3(x+dx*k,dy*k,z+dz*k)]);
      B.add(new THREE.TubeGeometry(c, 14, .016*k, 6, false), M.bronze);
      leafClump(B, leaf, kind === 'palm' ? X.leaf2 : (i%2 ? X.leaf : X.leaf2), x+dx*k, dy*k, z+dz*k, (kind==='palm'?.5:.34)*k, (kind==='palm'?.2:.26)*k, kind==='palm'?60:90);
    });
  }
  B.flush(g, { cast:false });
  contactShadow(g, x,z, 1.1*k,1.1*k, .5);
}
/* 책·소품이 놓인 선반. w·h·d 크기, rows 칸 수, wood 재질. items: 'books' | 'bottles' | 'cups' | 'vases' 중 칸마다 하나 */
function kShelf(g, B, x, y, z, w, h, d, rows, wood, items=[], yaw=0){
  const L = frameOf(B,x,z,yaw);
  L(bxg(.03,h,d), wood, -w/2,y+h/2,0); L(bxg(.03,h,d), wood, w/2,y+h/2,0); L(bxg(w,h,.012), M.slatBack, 0,y+h/2,-d/2+.006);
  for (let r=0;r<=rows;r++) L(bxg(w,.025,d), wood, 0, y+.0125+r*(h-.025)/rows, 0);
  for (let r=0;r<rows;r++){
    const by = y + .025 + r*(h-.025)/rows, kind = items[r % Math.max(items.length,1)], gap = (h-.025)/rows;
    if (!kind) continue;
    let px = -w/2+.08;
    while (px < w/2-.08){
      if (kind === 'books'){ const bw = rnd(.025,.05), bh = rnd(.16,Math.min(.3,gap-.04)); L(bxg(bw,bh,d*.7), [X.leather,X.velvetGreen,X.velvetWine,X.paper,X.velvetNavy,X.leatherCream][(rnd()*6)|0], px+bw/2,by+bh/2,0); px += bw+.004; }
      else if (kind === 'bottles'){ const bh = rnd(.2,Math.min(.32,gap-.05)); L(cyl(.032,.034,bh,12), [X.lacquerGreen,X.ceramicBlack,X.velvetWine,X.glowBulb][(rnd()*4)|0], px,by+bh/2,0); L(cyl(.012,.014,.07,8), M.black, px,by+bh+.03,0); px += .09; }
      else if (kind === 'cups'){ L(cyl(.04,.032,.055,14), X.ceramic, px,by+.028,0); L(cyl(.04,.032,.055,14), X.ceramicBlack, px+.09,by+.028,0); px += .2; }
      else { const vh = rnd(.14,.26); L(cyl(.05,.07,vh,14), [X.potWhite,X.potTerra,X.potBlack][(rnd()*3)|0], px,by+vh/2,0); px += rnd(.18,.3); }
    }
  }
}
/* 커튼: w 폭의 주름 천 (벽에 붙여 y0~y1 높이). yaw 로 방향, 천이 향하는 쪽이 +z(로컬) */
function kCurtain(B, x, z, yaw, w, y0, y1, mat){
  const L = frameOf(B,x,z,yaw), n = Math.round(w/.09);
  for (let i=0;i<n;i++){ const px = -w/2+(i+.5)*w/n; L(bxg(w/n*.92,y1-y0,.03+(i%2)*.035), mat, px,(y0+y1)/2,(i%2)*.018); }
  L(bxg(w+.1,.03,.06), M.brass, 0,y1+.02,-.02);
}
/* 이불·쿠션 같은 부드러운 덩어리 */
function kPillow(B, x, y, z, yaw, w, h, mat, tilt=0){ put(B, slb(w,h,.12,.05,.03), mat, x,y,z, yaw, tilt, 0, 0); }
/* 창처럼 보이는 빛 패널 (밤 도시 / 낮 풍경). ry: 바라보는 방향(0 이면 +z) */
function kWindow(g, x, y, z, w, h, ry, kind='night', frameMat){
  const c = viewCanvas(1024,Math.max(256,Math.round(1024*h/w)),kind), m = basic({ map:tex(c) }); m.toneMapped = false;
  const wg = new THREE.Group(); wg.position.set(x,y,z); wg.rotation.y = ry; g.add(wg);
  plane(wg, w,h, m, 0,0,0);
  const F = new Batch(), fm = frameMat || M.blackMetal, t = .05;
  F.box(w+t*2,t,.07, fm, 0,h/2+t/2,.02); F.box(w+t*2,t,.07, fm, 0,-h/2-t/2,.02); F.box(t,h,.07, fm, -w/2-t/2,0,.02); F.box(t,h,.07, fm, w/2+t/2,0,.02);
  const bars = Math.max(1, Math.round(w/1.1)); for (let i=1;i<bars;i++) F.box(.03,h,.05, fm, -w/2+i*w/bars,0,.02);
  F.flush(wg);
  return wg;
}

/* ───────── 걸어 두는 사진(눌러서 크게 보는 액자) ─────────
   hall 번호와 slot(0~3)으로 관리 페이지의 내용(CONTENT.frames)과 이어진다. 사진을 등록하지 않았으면 예시 그림을 보여 준다 */
function kArt(g, hall, slot, x, y, z, ry, w=1.2, h=.8){
  const key = HALL_KEYS[hall], item = CONTENT.frames[key][slot];
  const f = new THREE.Group(); f.position.set(x,y,z); f.rotation.y = ry; g.add(f);
  const fb = (w+.07)/(h+.07);
  mesh(f, slb(w+.07,h+.07,.04,.01,.006), M.brass, 0,0,0);
  const c = interiorArt(hall, slot, 960, Math.round(960*h/w)), s = screenPlane(f, c, w,h, 0,0,.0215);
  useImage(item.image, c, s.material.map);
  wash(f, 0,0,.03, w*2.4,h*2.4, 0, '#ffd9a8', .12);
  viewable(s, hall, c, item.title, item.desc + (item.image ? '' : ' (이미지는 예시 그림입니다)'));
  return f;
}
/* 예시 그림: 쇼룸 색감으로 그린 단순한 인테리어 투시도 */
const ART_PAL = [null,
  { wall:['#2c2a24','#1a1815'], floor:['#4a3322','#2a1c12'], accent:'#c9a24d', soft:'#1d4a3b' },
  { wall:['#efe9de','#d9d1c2'], floor:['#cdbfa8','#b0a38b'], accent:'#8a7a5c', soft:'#cfc1ab' },
  { wall:['#4a1c26','#2a0f16'], floor:['#1c1b1e','#cfc7b8'], accent:'#d6b36a', soft:'#6b2a38' },
  { wall:['#cdbfae','#a99a86'], floor:['#7a5a3d','#4a3322'], accent:'#c8a56c', soft:'#efe8dc' } ];
function interiorArt(hall, slot, W=960, H=600){
  const P = ART_PAL[hall];
  return canvas(W,H,(x)=>{
    const hy = H*.58, vx = W*(.45 + slot*.04);
    x.fillStyle = lin(x,0,0,0,hy,P.wall); x.fillRect(0,0,W,hy);
    x.fillStyle = lin(x,0,hy,0,H,P.floor); x.fillRect(0,hy,W,H-hy);
    x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.moveTo(0,0); x.lineTo(W*.16,H*.08); x.lineTo(W*.16,hy+H*.02); x.lineTo(0,H*.8); x.fill();
    x.beginPath(); x.moveTo(W,0); x.lineTo(W*.86,H*.08); x.lineTo(W*.86,hy+H*.02); x.lineTo(W,H*.8); x.fill();
    blob(x,vx,H*.3,W*.4,'255,214,150',.35);
    const kind = (hall*3 + slot) % 4;
    x.fillStyle = P.soft;
    if (kind === 0){ rrect(x,W*.28,hy-H*.14,W*.44,H*.17,H*.04,P.soft); rrect(x,W*.26,hy-H*.2,W*.48,H*.1,H*.04,P.soft); }
    else if (kind === 1){ for (let k=0;k<3;k++){ x.fillStyle = P.soft; x.beginPath(); x.ellipse(W*(.32+k*.18),hy+H*.1,W*.07,H*.03,0,0,TAU); x.fill(); x.fillStyle = P.accent; x.fillRect(W*(.32+k*.18)-3,hy-H*.1,6,H*.2); } }
    else if (kind === 2){ rrect(x,W*.34,hy-H*.34,W*.32,H*.3,H*.02,'rgba(255,230,190,.28)'); x.strokeStyle = P.accent; x.lineWidth = 5; x.strokeRect(W*.34,hy-H*.34,W*.32,H*.3); rrect(x,W*.3,hy-H*.1,W*.4,H*.12,H*.03,P.soft); }
    else { for (let k=0;k<4;k++){ x.fillStyle = k%2?P.accent:P.soft; x.fillRect(W*(.2+k*.15),hy-H*(.2+k*.03),W*.07,H*(.2+k*.03)); } }
    for (let k=0;k<3;k++){ blob(x,W*(.25+k*.25),H*.12,W*.07,'255,226,170',.7); }
    x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0,H-26,W,26);
    text(x,['INTERIOR','DESIGN','STUDIO'][slot%3]+' · '+['CAFE','CLINIC','RISTORANTE','SUITE'][hall-1],W/2,H-13,16,'rgba(255,240,215,.75)',{f:F_EN,sp:5});
  });
}
