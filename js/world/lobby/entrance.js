'use strict';
/* 로비: 입구 유리문(높이 5.4m), 바닥·벽·천장·통유리벽 */
function buildEntrance(g){
  const L = WORLD.lobby, E = L.z1, H = L.h, B = new Batch(), ow = DOOR.w*2 + .2, oh = DOOR.h + .35;    // 문 열린 폭·높이
  /* 입구 벽: 콘크리트 면 + 문 양옆의 높은 목재 슬랫 */
  const wl = L.x0, wr = L.x1, a = -ow/2 - .15, b = ow/2 + .15;
  B.add(texBox(a-wl,H,.24,1), M.concrete, (wl+a)/2,H/2,E); B.add(texBox(wr-b,H,.24,1), M.concrete, (b+wr)/2,H/2,E);
  B.add(texBox(b-a,H-oh,.24,1), M.concrete, 0,(oh+H)/2,E);
  for (const s of [-1,1]){
    B.box(.09,oh,.3, M.brass, s*(ow/2+.05),oh/2,E);
    for (let i=0;i<24;i++) B.add(new THREE.BoxGeometry(.08,H-.9,.07), (Math.floor(i/4)%2)?M.slatGrey:M.slatWood, s*(ow/2+.5+i*.125), (H-.9)/2+.05, E-.13);
    B.box(.025,H-1,.04, M.warm, s*(ow/2+.4),(H-1)/2,E-.18); B.box(.025,H-1,.04, M.warm, s*(ow/2+.5+24*.125),(H-1)/2,E-.18);
  }
  B.box(ow+.2,.09,.3, M.brass, 0,oh,E);
  B.box(ow,.02,.03, M.warm, 0,oh-.08,E-.15);
  B.box(ow,.006,.7, M.brass, 0,.003,E-.02);
  B.flush(g);
  /* 유리문 밖 풍경 (안에서 뒤돌아 볼 때) */
  const om = basic({ map:tex(viewCanvas(1536,288,'day')) }); om.toneMapped = false;
  plane(g, 70,13, om, 0,6,E+12, 0,PI,0);
  const w = wordmark(g, .6, M.brass, .06); w.position.set(-w.userData.width/2, oh+.8, E-.14);
  label(g, 4.2,.3, (x,W,H2)=>text(x,BRAND.kr,W/2,H2/2,H2*.56,'#e3d2ad',{sp:H2*.35}), 0,oh+.55,E-.14);
  for (const s of [-1,1]) decal(g, 3.6,7.2, additive('#ffc488',.22,washTex), s*(ow/2+1.8),3.8,E-.2, 0, PI);
  doors = [-1,1].map(s=>{
    const d = new THREE.Group(); d.position.set(s*DOOR.w/2, 0, E-.16); g.add(d);
    const dw = DOOR.w, dh = DOOR.h;
    plane(d, dw-.04,dh-.04, M.glass, 0,dh/2,0);
    const F = new Batch();
    F.box(dw+.04,.07,.06, M.brass, 0,dh-.03,0); F.box(dw+.04,.16,.06, M.brass, 0,.08,0);
    F.box(.05,dh,.06, M.brass, -dw/2,dh/2,0); F.box(.05,dh,.06, M.brass, dw/2,dh/2,0);
    F.add(new THREE.CylinderGeometry(.02,.02,1.6,16), M.brass, -s*(dw/2-.2),1.5,.1);
    F.flush(d);
    label(d, 1.8,.18, (x,W,H2)=>text(x, s<0?'WELCOME TO':BRAND.name.split(' ')[0], W/2,H2/2,H2*.6,'rgba(255,255,255,.75)',{f:F_EN,w:400,sp:H2*.4}), 0,1.9,.008);
    return { g:d, s };
  });
}

/* 로비 껍데기: 바닥, 왼쪽 콘크리트 벽, 오른쪽 통유리 벽, 천장 */
function buildShell(g){
  const L = WORLD.lobby, E = L.z1, H = L.h, D = E-L.z0, mz = (L.z0+E)/2;
  const flat = (x0,x1,z0,z1,y,mat,up,tile=3) => {
    const w = x1-x0, d = z1-z0, geo = new THREE.PlaneGeometry(w,d);
    const uv = geo.attributes.uv.array; for (let i=0;i<uv.length;i+=2){ uv[i] = uv[i]*w/tile + x0/tile; uv[i+1] = uv[i+1]*d/tile; }
    const m = mesh(g, geo, mat, (x0+x1)/2, y, (z0+z1)/2); m.rotation.x = up ? -PI/2 : PI/2; if (up) m.receiveShadow = true; return m;
  };
  flat(L.x0,L.x1,L.z0,E+8,0,M.floorMarble,true,3.6);
  flat(L.x0,L.x1,L.z0,E,H,M.plaster,false);
  const B = new Batch();
  /* 왼쪽 벽: 콘크리트 + 세로 홈 + 황동 줄 */
  B.add(texBox(.24,H,D+.2,1), M.concrete, L.x0,H/2,mz);
  for (let z=L.z0+1.5; z<E-1; z+=2.2) B.box(.03,H-.8,.04, M.blackMetal, L.x0+.13,(H-.8)/2+.2,z);
  B.box(.04,.05,D, M.brass, L.x0+.13,.15,mz); B.box(.04,.05,D, M.brass, L.x0+.13,4.2,mz);
  /* 오른쪽 통유리 벽: 가는 검은 프레임, 중간 가로대 */
  const gx = L.x1, y1 = H-.15;
  B.box(.14,.16,D, M.blackMetal, gx,.08,mz); B.box(.14,.14,D, M.blackMetal, gx,y1,mz); B.box(.1,.09,D, M.blackMetal, gx,4.3,mz);
  for (let z=L.z0+.05; z<=E+.05; z+=1.7) B.box(.1,y1,.08, M.blackMetal, gx,y1/2,z);
  B.add(texBox(.24,H,8.2,1), M.concrete, gx,H/2,E+4.1);                       // 문 밖 야외 담
  B.flush(g, { receive:true });
  /* 유리벽 밖 풍경과 유리 */
  const vm = basic({ map:tex(viewCanvas(1536,512,'day')) }); vm.toneMapped = false;
  plane(g, D+16,(D+16)/3, vm, gx+5.5,H*.5,mz, 0,-PI/2,0);
  plane(g, D,H-.3, M.glass, gx,(H-.3)/2+.1,mz, 0,PI/2,0);
  /* 유리벽으로 들어온 낮 빛이 바닥에 길게 번지는 모양 */
  for (let z=-1; z<E-2; z+=3.4) decal(g, 2.8,5.2, additive('#fff0d6',.2), gx-3.1,.007,z, -PI/2, 0, PI/2);
}
