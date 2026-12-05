'use strict';
/* 로비: 입구 유리문, 바닥·벽·천장 */
function buildEntrance(g){
  const B = new Batch();
  /* 입구 벽: 콘크리트 면 + 문 양옆의 목재 슬랫 */
  B.add(texBox(5.8,4.35,.2,1), M.concrete, -4.6,2.175,9.52); B.add(texBox(5.8,4.35,.2,1), M.concrete, 4.6,2.175,9.52);
  B.add(texBox(3.4,1.33,.2,1), M.concrete, 0,3.685,9.52);
  for (const s of [-1,1]){
    B.box(.07,3.02,.26, M.brass, s*1.735,1.51,9.52);
    for (let i=0;i<9;i++) B.add(new THREE.BoxGeometry(.07,3.5,.06), (i%3===1)?M.slatGrey:M.slatWood, s*(2.05+i*.11), 1.75, 9.6);
    B.box(.018,3.4,.03, M.warm, s*1.9,1.7,9.63); B.box(.018,3.4,.03, M.warm, s*3.1,1.7,9.63);
  }
  B.box(3.54,.07,.26, M.brass, 0,3.05,9.52);
  B.box(3.1,.015,.02, M.warm, 0,3.12,9.64);
  B.box(3.4,.006,.55, M.brass, 0,.003,9.5);
  B.flush(g);
  /* 유리문 밖 풍경 (안에서 뒤돌아 볼 때) */
  const om = basic({ map:tex(viewCanvas(1536,288,'day')) }); om.toneMapped = false;
  plane(g, 24,4.5, om, 0,2.2,16.9, 0,PI,0);
  const w = wordmark(g, .26, M.brass, .03); w.position.set(-w.userData.width/2, 3.5, 9.635);
  label(g, 2.4,.18, (x,W,H)=>text(x,BRAND.kr,W/2,H/2,H*.56,'#e3d2ad',{sp:H*.35}), 0,3.31,9.63);
  for (const s of [-1,1]) decal(g, 1.8,3.8, additive('#ffc488',.22,washTex), s*2.5,2.1,9.69, 0);
  doors = [-1,1].map(s=>{
    const d = new THREE.Group(); d.position.set(s*.85, 0, 9.36); g.add(d);
    plane(d, 1.66,2.96, M.glass, 0,1.5,0);
    const F = new Batch();
    F.box(1.7,.05,.045, M.brass, 0,2.985,0); F.box(1.7,.09,.045, M.brass, 0,.047,0);
    F.box(.03,3.0,.045, M.brass, -.835,1.5,0); F.box(.03,3.0,.045, M.brass, .835,1.5,0);
    F.add(new THREE.CylinderGeometry(.016,.016,1.1,16), M.brass, -s*.7,1.35,.07);
    F.flush(d);
    label(d, 1.3,.14, (x,W,H)=>text(x, s<0?'WELCOME TO':BRAND.name.split(' ')[0], W/2,H/2,H*.6,'rgba(255,255,255,.75)',{f:F_EN,w:400,sp:H*.4}), 0,1.55,.006);
    return { g:d, s };
  });
}

/* 로비 껍데기: 바닥, 왼쪽 콘크리트 벽, 오른쪽 통유리 벽, 천장 */
function buildShell(g){
  const flat = (x0,x1,z0,z1,y,mat,up,tile=3) => {
    const w = x1-x0, d = z1-z0, geo = new THREE.PlaneGeometry(w,d);
    const uv = geo.attributes.uv.array; for (let i=0;i<uv.length;i+=2){ uv[i] = uv[i]*w/tile + x0/tile; uv[i+1] = uv[i+1]*d/tile; }
    const m = mesh(g, geo, mat, (x0+x1)/2, y, (z0+z1)/2); m.rotation.x = up ? -PI/2 : PI/2; if (up) m.receiveShadow = true; return m;
  };
  flat(-7.5,7,-4.4,17,0,M.floorMarble,true);
  flat(-7.5,7,-4.4,9.52,4.35,M.plaster,false);
  const B = new Batch();
  /* 왼쪽 벽: 콘크리트 + 세로 홈 */
  B.add(texBox(.2,4.35,21.4,1), M.concrete, -7.5,2.175,6.3);
  for (let z=-3.2; z<9.3; z+=1.55) B.box(.02,3.9,.03, M.blackMetal, -7.39,1.95,z);
  /* 오른쪽 통유리 벽 (로비 구간): 가는 검은 프레임 */
  const gx = 7.0, y1 = 4.2;
  B.box(.12,.14,13.9, M.blackMetal, gx,.07,2.55); B.box(.12,.12,13.9, M.blackMetal, gx,y1,2.55); B.box(.1,.08,13.9, M.blackMetal, gx,2.85,2.55);
  for (let z=-4.35; z<=9.55; z+=1.55) B.box(.08,y1,.07, M.blackMetal, gx,y1/2,z);
  B.add(texBox(.2,4.35,7.5,1), M.concrete, 7.07,2.175,13.3);                  // 문 밖 야외 담
  /* 정면 벽 위쪽 (복도 입구 위) */
  B.add(texBox(3.2,.9,.22,1), M.concrete, 5.45,3.9,-4.41);
  B.box(3.2,.05,.24, M.brass, 5.45,3.45,-4.41);
  B.flush(g, { receive:true });
  /* 유리벽 밖 풍경과 유리 */
  const vm = basic({ map:tex(viewCanvas(1536,512,'day')) }); vm.toneMapped = false;
  plane(g, 22,6.2, vm, 11.2,2.6,2.5, 0,-PI/2,0);
  plane(g, 13.9,4.1, M.glass, gx,2.1,2.55, 0,PI/2,0);
  /* 유리벽으로 들어온 낮 빛이 바닥에 길게 번지는 모양 */
  for (const z of [-2.8,.2,3.2,6.2]) decal(g, 2.6,1.7, additive('#fff0d6',.2), 5.4,.007,z, -PI/2, 0, PI/2);
}
