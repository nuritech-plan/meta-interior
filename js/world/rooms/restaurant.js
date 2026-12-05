'use strict';
/* 3번 쇼룸: 고급 이태리 레스토랑 — 와인빛 벽, 흑백 대리석 바닥, 월넛 웨인스코팅, 황동 샹들리에, 장작 오븐 오픈 키친 */
(() => {
  const I = 3, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z;
  HALLS[I] = {
    en:'RISTORANTE', name:'이탈리안 레스토랑 쇼룸',
    stops:[
      { name:'다이닝 홀',        cam:[2.4, dz, 90] },
      { name:'와인 셀러 · 테이블', cam:[-5.0,-44.4, 0], link:[[2.4,dz,90],[0.0,-45.8,62],[-2.8,-45.0,26],[-5.0,-44.4,0]] }
    ],
    exit:[[-4.0,-45.2,-40],[0.5,-46,-80],[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.4,dz,90]],
    facade:{ mat:() => M.marbleDark, trim:() => M.gold, tag:'RISTORANTE', tagKr:'이탈리안 레스토랑' },
    build(g){
      const B = new Batch();
      roomShell(g, B, I, { floor:X.checker, floorTile:2.4, wall:X.plasterWine, ceil:X.plasterDark, base:M.walnutDark });
      /* 벽 아래 웨인스코팅과 황동 몰딩 */
      const wain = (a,b) => partition(B, M.walnutDark, a, b, { t:.1, h:1.1 });
      B.add(texBox(.1,1.1,z1-z0,2), M.walnutDark, x0+.05,.55,(z0+z1)/2); B.add(texBox(x1-x0,1.1,.1,2), M.walnutDark, (x0+x1)/2,.55,z1-.05); B.add(texBox(x1-x0,1.1,.1,2), M.walnutDark, (x0+x1)/2,.55,z0+.05);
      B.box(.03,.03,z1-z0, M.brass, x0+.12,1.12,(z0+z1)/2); B.box(x1-x0,.03,.03, M.brass, (x0+x1)/2,1.12,z1-.12); B.box(x1-x0,.03,.03, M.brass, (x0+x1)/2,1.12,z0+.12);
      /* 격자 천장 보 + 간접 조명 */
      for (let x=x0+1.5; x<x1; x+=3.2) B.add(texBox(.2,.25,z1-z0,1), M.walnutDark, x, h-.125, (z0+z1)/2);
      for (let z=z0+1.4; z<z1; z+=3.6) B.add(texBox(x1-x0,.25,.2,1), M.walnutDark, (x0+x1)/2, h-.125, z);
      cove(g, B, I, M.warm, .15, h-.28);
      /* ── 서쪽: 장작 오븐 오픈 키친 ── */
      const kz = -46;
      B.add(texBox(2.4,1.0,2.8,1), X.brick, x0+1.4,.5,kz);
      B.add(texBox(1.6,1.0,2.4,.6), X.brick, x0+1.0,1.5,kz);
      mesh(g, new THREE.SphereGeometry(1.15,28,14,0,TAU,0,PI/2), X.brick, x0+1.6,1.0,kz).scale.set(1,1,1.2);
      halo(g, x0+2.7,1.35,kz, 1.0, '#ff8a3a', .5, PI/2); halo(g, x0+2.7,1.35,kz, .55, '#ffc46b', .55, PI/2);
      B.add(texBox(.9,.08,3.2,1), M.marbleWhite, x0+3.1,1.0,kz); B.add(texBox(.9,.95,3.2,2), X.lacquerGreen, x0+3.1,.5,kz);
      B.box(.9,1.0,.05, M.cool, x0+3.1,.96,kz-1.6);
      put(B, bxg(1.4,.9,2.4), X.brassBrushed, x0+1.2,h-1.2,kz); put(B, bxg(.4,1.4,.4), X.brassBrushed, x0+1.2,h-.6,kz);
      pool(g, x0+3.6,kz, 2.4,4.2, '#ffb36a', .35); wash(g, x0+.2,2.0,kz, 6,3.4, PI/2, '#ff9c4a', .2);
      for (let k=0;k<4;k++) kStool(B, x0+4.0, kz-1.2+k*.8, { seat:X.leatherBlack });
      /* ── 북쪽: 와인 셀러 (유리 진열장) ── */
      for (const wx of [-9.4,-5.9,-2.4]){ kShelf(g, B, wx, 0, z0+.2, 3.2, 3.1, .35, 8, M.walnutDark, ['bottles'], 0); wash(g, wx,1.6,z0+.45, 3.2,3.2, 0, '#ffb35c', .3); plane(g, 3.2,3.1, M.glass, wx,1.55,z0+.42); }
      kArt(g, I, 0, 0.9, 2.0, z0+.1, 0, 1.1, .75);
      /* ── 남쪽: 가죽 벤치와 황동 거울 ── */
      B.add(texBox(10.4,.2,.6,1), X.leather, -4.4,.3,z1-.4); B.add(texBox(10.4,.6,.14,1), X.leather, -4.4,.7,z1-.2); B.box(10.4,.14,.56, M.walnutDark, -4.4,.07,z1-.4);
      for (const mx of [-8.4,-4.4,-0.4]){ B.add(texBox(2.0,2.2,.05,1), X.mirror, mx,2.0,z1-.07); B.box(2.1,.05,.07, M.brass, mx,3.12,z1-.08); B.box(2.1,.05,.07, M.brass, mx,.88,z1-.08); B.box(.05,2.3,.07, M.brass, mx-1.02,2.0,z1-.08); B.box(.05,2.3,.07, M.brass, mx+1.02,2.0,z1-.08); }
      kArt(g, I, 1, -6.4, 2.0, z1-.02, PI, 1.0, .7); kArt(g, I, 2, -2.4, 2.0, z1-.02, PI, 1.0, .7);
      /* ── 테이블: 흰 식탁보, 의자, 촛불, 샹들리에 ── */
      const table = (x,z,n) => {
        put(B, cyl(.55,.7,.72,32), X.linen, x,.36,z); put(B, cyl(.56,.56,.02,32), X.linen, x,.73,z);
        for (let k=0;k<n;k++){ const a = k/n*TAU+PI/4; put(B, cyl(.13,.1,.015,20), X.ceramic, x+Math.sin(a)*.3,.745,z+Math.cos(a)*.3); put(B, cyl(.03,.026,.14,10), X.ceramic, x+Math.sin(a)*.2,.8,z+Math.cos(a)*.2+.1); }
        put(B, cyl(.018,.018,.12,8), X.paper, x,.8,z); halo(g, x,.9,z, .35, '#ffc27a', .55);
        chairsAround(B, x, z, .88, n, { seat:X.leatherBlack, frame:M.brass }, PI/n);
        pool(g, x,z, 2.4,2.4, '#ffbf78', .28);
      };
      const chand = (x,z) => { kPendant(g, B, x, h-1.5, z, h, 'ring', .42); for (let k=0;k<6;k++){ const a = k/6*TAU; mesh(g, sph(.07,1,1,1,12), X.glowBulb, x+Math.sin(a)*.42,h-1.5,z+Math.cos(a)*.42); } };
      for (const x of [-9.0,-6.0,-3.0,0.0]){ table(x,-41.6,4); table(x,-50.4,4); }
      table(0.8,-44.0,2); table(0.8,-48.0,2);
      for (const x of [-9.0,-4.5,0.0]) for (const z of [-41.6,-50.4]) chand(x,z);
      chand(-6.0,-46);
      kPlant(g, x1-.6,-39.8, 1.3, 'palm', X.potBlack); kPlant(g, x1-.6,-52.3, 1.3, 'ficus', X.potBlack); kPlant(g, -11.0,-40.0, 1.1, 'snake', X.potTerra);
      B.flush(g);
      label(g, 3.6,.4, (c2,W,H)=>{ text(c2,'RISTORANTE',W/2,H*.4,H*.42,'#e9d3a0',{f:F_EN,w:400,sp:H*.18}); text(c2,'정통 이탈리안 다이닝 인테리어',W/2,H*.86,H*.22,'#dccab4',{sp:H*.03}); }, -2.4,3.4,z1-.05, PI, 1536);
    }
  };
})();
