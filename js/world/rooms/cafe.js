'use strict';
/* 1번 쇼룸: 커피숍 — 어둡고 아늑한 고급 카페. 짙은 초록 벽, 월넛, 황동, 벨벳, 따뜻한 펜던트 */
(() => {
  const I = 1, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z;
  HALLS[I] = {
    en:'COFFEE & LOUNGE', name:'카페 쇼룸',
    stops:[
      { name:'카페 홀',   cam:[2.4, dz, 90] },
      { name:'바 카운터', cam:[-3.6,-7.3, 4], link:[[2.4,dz,90],[0.2,-9.6,66],[-2.4,-8.3,30],[-3.6,-7.3,4]] }
    ],
    exit:[[-1.0,-8.4,-40],[1.6,-10.2,-82],[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.4,dz,90]],
    facade:{ mat:() => X.plasterGreen, trim:() => M.brass, tag:'COFFEE', tagKr:'커피 라운지' },
    build(g){
      const B = new Batch();
      roomShell(g, B, I, { floor:X.herringbone, floorTile:3, wall:X.plasterGreen, ceil:M.ceilDark, base:M.walnutDark });
      /* 서쪽 끝 벽: 벽돌 + 큰 거울 + 벨벳 벤치 라운지 */
      B.add(texBox(.1,h,z1-z0,1), X.brick, x0+.05, h/2, (z0+z1)/2);
      B.add(texBox(.06,1.2,3.2,1), X.mirror, x0+.13, 1.6, -9.6);
      B.box(.04,1.28,3.28, M.brass, x0+.115,1.6,-9.6);
      /* 천장: 월넛 보 */
      for (let x=x0+1.2; x<x1; x+=1.9) B.add(texBox(.16,.2,z1-z0,1), M.walnutDark, x, h-.1, (z0+z1)/2);
      cove(g, B, I, M.warm, .18, h-.22);
      for (let x=x0+2; x<x1-.5; x+=2.6) for (let z=z0+1.6; z<z1; z+=2.8) downlight(g, B, x, z, h-.2, '#ffd6a0', .26, .6);
      /* ── 바 카운터 (북쪽 벽, z0 쪽): 월넛 + 대리석 상판, 뒷벽 선반 ── */
      const bz = z0+1.5, bx0 = -9.2, bx1 = -1.2, bw = bx1-bx0, bxc = (bx0+bx1)/2;
      B.add(texBox(bw,1.05,.62,2), M.walnutDark, bxc,.525,bz);
      for (let x=bx0+.2; x<bx1; x+=.22) B.box(.05,.98,.04, M.walnut, x,.5,bz+.33);
      B.add(texBox(bw+.1,.05,.8,1), M.marbleDark, bxc,1.075,bz+.04);
      B.box(bw+.12,.015,.84, M.brass, bxc,1.045,bz+.04);
      B.box(bw,.02,.02, M.warm, bxc,.09,bz+.33);
      pool(g, bxc,bz+.7, bw, .9, '#ffbf78', .36);
      for (let k=0;k<7;k++) kStool(B, bx0+.7+k*1.1, bz+1.0, { seat:X.leather });
      /* 뒷벽 선반과 커피 장비 */
      kShelf(g, B, bxc-2.5, 1.0, z0+.25, 3.4, 2.1, .3, 4, M.walnutDark, ['cups','bottles','books','cups']);
      kShelf(g, B, bxc+2.5, 1.0, z0+.25, 3.4, 2.1, .3, 4, M.walnutDark, ['bottles','cups','vases','books']);
      B.add(texBox(1.9,.9,.5,1), X.lacquerGreen, bxc, .45+1.0-.45+.0, z0+.3);
      put(B, bxg(.9,.5,.5), M.brass, bxc-.1,1.45+.0,z0+.35); put(B, bxg(.9,.04,.5), M.blackMetal, bxc-.1,1.2,z0+.35);
      put(B, cyl(.07,.07,.3,16), M.chrome, bxc-.35,1.15+.3,bz+.0); put(B, cyl(.07,.07,.3,16), M.chrome, bxc+.15,1.15+.3,bz+.0);
      wash(g, bxc,1.8,z0+.3, 7.4,3.0, 0, '#ffb768', .3);
      for (let k=0;k<5;k++) kPendant(g, B, bx0+1+k*1.55, 2.25, bz+.1, h, 'dome', .17);
      /* ── 남쪽 벽: 벨벳 벤치 + 원탁 ── */
      const sz = z1-.5;
      B.add(texBox(8.4,.18,.62,1), X.velvetGreen, -3.4,.28,sz); B.add(texBox(8.4,.5,.16,1), X.velvetGreen, -3.4,.62,sz+.26);
      B.box(8.4,.12,.58, M.walnutDark, -3.4,.06,sz);
      for (let k=0;k<4;k++){ const tx = -6.4+k*2.2; kTable(B, tx, sz-1.05, { r:.38, top:M.marbleDark, base:M.brass }); chairsAround(B, tx, sz-1.05, .78, 1, { seat:X.velvetWine }, PI); pool(g, tx,sz-1.05, 1.9,1.9, '#ffc68a', .3); kPendant(g, B, tx, 2.05, sz-1.05, h, 'cone', .22); }
      kArt(g, I, 0, -6.4, 1.8, z1-.02, PI, 1.1, .75); kArt(g, I, 1, -3.4, 1.8, z1-.02, PI, 1.1, .75);
      /* ── 중앙: 소파 라운지와 낮은 테이블, 러그 ── */
      const rugM = X.carpetGrey;
      B.add(texBox(4.4,.012,3.6,1.6), rugM, -1.0,.007,-12.8);
      kSofa(B, -1.0,-14.6, 0, 3.0, 1.0, X.velvetNavy, { back:.5 }); kArmchair(B, -3.0,-12.7, facing(-3.0,-12.7,-1,-12.8), X.leather); kArmchair(B, 1.0,-12.7, facing(1.0,-12.7,-1,-12.8), X.leather);
      kTable(B, -1.0,-12.8, { r:.55, h:.4, top:M.marbleDark, base:M.brass });
      pool(g, -1.0,-13.2, 4.2,3.4, '#ffb768', .32); kPendant(g, B, -1.0, 2.1, -12.8, h, 'ring', .55);
      /* ── 서쪽: 라운지 의자와 키 큰 화분 ── */
      kSofa(B, x0+1.2,-13.5, PI/2, 2.6, .95, X.leather, { back:.5 }); kTable(B, x0+2.6,-13.5, { r:.32, h:.42, top:M.brass, base:M.blackMetal });
      kPlant(g, x0+.8,-7.3, 1.25, 'palm', X.potBlack); kPlant(g, x0+.8,-16.4, 1.15, 'ficus', X.potBlack);
      kPlant(g, 3.0,-16.5, 1.0, 'snake', X.potTerra); kPlant(g, 3.0,-6.0, 1.0, 'snake', X.potTerra);
      kArt(g, I, 2, x0+.16, 1.75, -7.2, PI/2*3 - PI, 1.0, .7);
      /* 북쪽 벽 창: 밤 도시 풍경 (남쪽 벽 가까운 벽에도) */
      kWindow(g, 0.6, 1.7, z0+.04, 2.4, 1.9, 0, 'night'); kWindow(g, -9.9+3.2, 1.7, z0+.04, 0.01, 0.01, 0, 'night').visible = false;
      B.flush(g, { receive:false });
      /* 입구 쪽 안내 간판 */
      label(g, 3.6,.4, (c2,W,H)=>{ text(c2,'COFFEE & LOUNGE',W/2,H*.4,H*.38,'#e9d3a0',{f:F_EN,w:400,sp:H*.12}); text(c2,'아늑하고 고급스러운 카페 인테리어',W/2,H*.86,H*.22,'#cfc6b4',{sp:H*.03}); }, -3.4,3.0,z1-.03, PI, 1536);
    }
  };
})();
