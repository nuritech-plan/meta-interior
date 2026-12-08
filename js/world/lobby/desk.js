'use strict';
/* 로비: 접수 카운터 (흰 대리석 + 아래에서 비추는 선 조명) */
function prism(outline, y0, y1, uScale=1){
  const n = outline.length, pos=[], uv=[], idx=[]; let len = 0; const L=[0];
  for (let i=1;i<=n;i++){ const a = outline[i-1], b = outline[i%n]; len += Math.hypot(b[0]-a[0], b[1]-a[1]); L.push(len); }
  for (let j=0;j<2;j++) for (let i=0;i<=n;i++){ const p = outline[i%n]; pos.push(p[0], j?y1:y0, p[1]); uv.push(L[i]/uScale, (j?y1:y0)/uScale); }
  for (let i=0;i<n;i++){ const a=i, b=i+1, c=n+1+i+1, d=n+1+i; idx.push(a,b,c, a,c,d); }
  const sides = new THREE.BufferGeometry();
  sides.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); sides.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2)); sides.setIndex(idx); sides.computeVertexNormals();
  const cp=[], cu=[], ci=[]; let cx=0, cz=0; outline.forEach(p=>{cx+=p[0]/n; cz+=p[1]/n;});
  cp.push(cx,y1,cz); cu.push(cx/uScale,-cz/uScale);
  outline.forEach(p=>{ cp.push(p[0],y1,p[1]); cu.push(p[0]/uScale,-p[1]/uScale); });
  for (let i=0;i<n;i++) ci.push(0, 1+i, 1+(i+1)%n);
  const cap = new THREE.BufferGeometry();
  cap.setAttribute('position', new THREE.Float32BufferAttribute(cp,3)); cap.setAttribute('uv', new THREE.Float32BufferAttribute(cu,2)); cap.setIndex(ci); cap.computeVertexNormals();
  return [sides, cap];
}
const DESK = { L:3.3, h:.38, zs:x => -1.62 - .3*Math.pow(x/3.3,2) };
function deskOutline(h){
  const { L, zs } = DESK, o = [];
  for (let i=0;i<=40;i++){ const x = lerp(-L,L,i/40); o.push([x, zs(x)+h]); }
  for (let i=1;i<20;i++){ const a = (90 - i*9)*DEG; o.push([L+Math.cos(a)*h, zs(L)+Math.sin(a)*h]); }
  for (let i=0;i<=40;i++){ const x = lerp(L,-L,i/40); o.push([x, zs(x)-h]); }
  for (let i=1;i<20;i++){ const a = (-90 - i*9)*DEG; o.push([-L+Math.cos(a)*h, zs(-L)+Math.sin(a)*h]); }
  return o;
}
function buildDesk(g){
  const B = new Batch(), h = DESK.h;
  const layer = (off,y0,y1,mat,us=1) => prism(deskOutline(h+off), y0, y1, us).forEach(q => B.add(q, mat));
  layer(-.085, 0, .08, M.blackMetal);                 // 어두운 받침
  layer(-.066, .08, .1, M.warm);                      // 받침 위로 새어 나오는 빛 줄
  layer(-.02, .1, .96, M.marbleWhite);                // 몸통
  layer(-.012, .96, .98, M.warm);                     // 상판 아래 은은한 선 조명
  layer(.035, .98, 1.06, M.marbleWhite);              // 두꺼운 상판
  layer(.03, 1.06, 1.07, M.marbleWhite);
  /* 앞면에 세로로 새겨진 얇은 홈 (대리석 면을 나누는 그림자 선) */
  const groove = new THREE.BoxGeometry(.014,.74,.014);
  for (let x=-DESK.L+.3; x<=DESK.L-.2; x+=.62) if (Math.abs(x-1.4) > 1.0) B.add(groove, M.blackMetal, x, .54, DESK.zs(x)+h-.018);   // 로고 자리는 매끈하게 비운다
  B.flush(g, { cast:true, receive:true });

  /* 앞면 로고판 */
  const lx = 1.4, slope = -.44*lx/(DESK.L*DESK.L);
  { const px = 1.4, sl = -.44*px/(DESK.L*DESK.L), pl = new THREE.Group(); pl.position.set(px,.5,DESK.zs(px)+h-.014); pl.rotation.y = -Math.atan(sl); g.add(pl);
    mesh(pl, new THREE.BoxGeometry(1.9,.62,.012), M.marbleWhite, 0,0,0); mesh(pl, new THREE.BoxGeometry(1.96,.02,.016), M.brass, 0,.31,0); mesh(pl, new THREE.BoxGeometry(1.96,.02,.016), M.brass, 0,-.31,0); mesh(pl, new THREE.BoxGeometry(.02,.64,.016), M.brass, -.97,0,0); mesh(pl, new THREE.BoxGeometry(.02,.64,.016), M.brass, .97,0,0); }
  const lg = new THREE.Group(); lg.position.set(lx, .55, DESK.zs(lx)+h+.004); lg.rotation.y = -Math.atan(slope); g.add(lg);
  const w = wordmark(lg, .16, M.brass, .01); w.position.x = -w.userData.width/2;
  label(lg, 1.5,.1, (x,W,H)=>text(x,'RECEPTION',W/2,H/2,H*.56,'#8d6f43',{f:F_EN,w:500,sp:H*.45}), 0,-.14,.012);

  /* 소품: 백자 화병과 흰 꽃가지, 안내 책자 */
  const vx = 2.6, vz = DESK.zs(vx)-.03;
  mesh(g, loft([[1.071,.001],[1.072,.055],[1.11,.1],[1.18,.108],[1.24,.075],[1.28,.034],[1.31,.03],[1.33,.042],[1.331,.001]].map(r=>[r[0],r[1]]), 48), phy({ color:'#e8e1d6', roughness:.28, clearcoat:.8 }), vx,0,vz).castShadow = true;
  const bark = std({ color:'#5a4230', roughness:.9 }), petal = std({ color:'#fff4ee', roughness:.6, emissive:new THREE.Color('#fff0ea'), emissiveIntensity:.12 });
  const P = new Batch(), bud = new THREE.SphereGeometry(.017,10,8);
  [[-.2,.5,.03],[.14,.58,-.05],[.27,.34,.05],[-.05,.43,.08]].forEach(([dx,dy,dz])=>{
    const c = new THREE.CatmullRomCurve3([V3(vx,1.3,vz), V3(vx+dx*.25,1.3+dy*.5,vz+dz*.2), V3(vx+dx*.7,1.3+dy*.75,vz+dz), V3(vx+dx,1.3+dy,vz+dz)]);
    P.add(new THREE.TubeGeometry(c, 24, .0042, 6, false), bark);
    for (let i=0;i<11;i++){ const p = c.getPoint(rnd(.35,1)); P.add(bud, petal, p.x+rnd(-.028,.028), p.y+rnd(-.028,.028), p.z+rnd(-.028,.028)); }
  });
  for (let i=0;i<3;i++) P.box(.22,.008,.16, i===2?M.bronze:M.plaster, .35, 1.076+i*.009, DESK.zs(.35)+.05, .06*i-.1);
  P.flush(g, { cast:true });
  contactShadow(g, 0, -1.8, 8.8, 1.9, .5);
  decal(g, 8.8,1.1, additive('#ffcf8a',.4), 0,.009,-1.2);        // 카운터 아래에서 바닥으로 번지는 빛
}
