'use strict';
/* 4번 쇼룸: 5성급 호텔 스위트룸 — 넓은 거실·다이닝, 침실, 드레싱룸, 대리석 욕실(독립 욕조·이중 세면대·레인 샤워 부스).
   배치: 동쪽(문 쪽) 거실, 서쪽 윗부분 침실, 서쪽 아랫부분(안쪽) 욕실, 동쪽 안쪽 드레싱룸 */
(() => {
  const I = 4, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z, WX = -7.0, BZ = -65.5, DZ = -70.2;
  const BED_Z = -59.7;
  HALLS[I] = {
    en:'HOTEL SUITE', name:'5성급 스위트룸 쇼룸',
    stops:[
      { name:'스위트 거실', cam:[2.5, dz, 90] },
      { name:'침실', room:true, cam:[-8.8, BED_Z, 90], link:[[2.5,dz,90],[-.5,-62.4,62],[-4.0,-60.4,80],[-7.0,BED_Z,90],[-8.8,BED_Z,90]] },
      { name:'욕실', room:true, cam:[-9.2,-67.6, 0],  link:[[-8.8,BED_Z,90],[-8.9,-61.6,35],[-8.6,-63.6,10],[-8.5,-65.4,0],[-9.2,-67.6,0]] },
      { name:'샤워 · 세면', room:true, cam:[-8.4,-72.0, 88], link:[[-9.2,-67.6,0],[-8.9,-69.6,40],[-8.4,-72.0,88]] }
    ],
    exit:[[-8.3,-69.5,40],[-8.3,-67.2,-10],[-8.4,-65.5,-45],[-8.8,-62.8,-70],[-8.0,-60.4,-85],[-6.0,-60.0,-90],[-3.0,-61.0,-90],[0.5,-63.4,-90],[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.5,dz,90]],
    facade:{ mat:() => M.walnutDark, trim:() => M.brass, tag:'GRAND SUITE', tagKr:'5성급 스위트' },
    build(g){
      const B = new Batch();
      roomShell(g, B, I, { floor:X.herringboneLight, floorTile:3, wall:X.plasterTaupe, ceil:M.plaster, base:M.walnutDark });
      cove(g, B, I, M.warm, .2, h-.08);
      /* 칸막이 */
      partition(B, X.travertine, [WX,z0],[WX,z1], { t:.2, h, open:[{ c:BED_Z, w:2.4, h:2.7 }], frame:M.brass });
      partition(B, X.travertine, [x0,BZ],[WX,BZ], { t:.2, h, open:[{ c:-8.5, w:1.7, h:2.6 }], frame:M.brass });
      /* 방 입구 이동 버튼 */
      doorButton(g, I, WX+.115, 1.5, BED_Z+2.0, PI/2, '침실 들어가기', HALL_FIRST[I]+1, [WX, BED_Z]);
      doorButton(g, I, WX-.115, 1.5, BED_Z-1.9, -PI/2, '거실로', HALL_FIRST[I], [WX, BED_Z]);
      doorButton(g, I, -10.4, 1.5, BZ+.115, 0, '욕실 들어가기', HALL_FIRST[I]+2, [-8.5, BZ]);
      doorButton(g, I, -10.4, 1.5, BZ-.115, PI, '침실로', HALL_FIRST[I]+1, [-8.5, BZ]);
      partition(B, X.plasterTaupe, [WX,DZ],[x1,DZ], { t:.2, h, open:[{ c:-2.0, w:1.9, h:2.6 }], frame:M.brass });
      /* ── 거실 (x WX~x1, z DZ~z1) ── */
      for (const x of [-4.6,-1.4,1.8]) for (const z of [-68,-64.4,-60.8,-57.2]) downlight(g, B, x, z, h, '#ffe8c8', .26, .65);
      B.add(texBox(6.6,.012,5.6,1.6), X.carpet, -2.0,.007,-65.2);
      kSofa(B, -2.0,-68.3, 0, 3.4, 1.0, X.boucle, { back:.5 }); kSofa(B, -2.0,-62.2, PI, 3.0, 1.0, X.velvetSand, { back:.5 });
      kArmchair(B, .8,-65.2, facing(.8,-65.2,-2,-65.2), X.leatherCream); kTable(B, -2.0,-65.2, { r:.7, h:.4, top:M.marbleWhite, base:M.brass }); kTable(B, -4.4,-68.0, { r:.28, h:.5, top:M.brass, base:M.blackMetal });
      pool(g, -2.0,-65.2, 6,5.2, '#ffd9a8', .3); kPendant(g, B, -2.0, h-1.3, -65.2, h, 'ring', .8);
      for (let k=0;k<8;k++){ const a = k/8*TAU; mesh(g, sph(.06,1,1,1,12), X.glowBulb, -2.0+Math.sin(a)*.8, h-1.3, -65.2+Math.cos(a)*.8); }
      /* 서쪽 벽: 월넛 슬랫 + 리니어 벽난로 + 벽걸이 TV */
      for (let z=-69.6; z<-61.6; z+=.12) B.add(bxg(.05,h-.6,.06), (Math.round((z+70)/1.2)%2)?M.walnut:M.walnutDark, WX+.15,(h-.6)/2+.1,z);
      B.add(texBox(.3,.5,3.0,1), M.concreteDark, WX+.28,.5,-65.6); halo(g, WX+.5,.5,-65.6, 1.2, '#ff9a4a', .45, PI/2); B.box(.02,.16,2.6, M.amber, WX+.46,.5,-65.6);
      B.box(.05,1.0,1.8, M.black, WX+.2,1.9,-65.6); B.box(.02,.9,1.7, X.ceramicBlack, WX+.24,1.9,-65.6);
      wash(g, WX+.3,2.0,-65.6, 7.0,3.2, PI/2, '#ffd9a8', .22);
      /* 남쪽 벽 창 (밤 도시) + 커튼 */
      kWindow(g, -1.6, 1.8, z1-.05, 6.4, 2.9, PI, 'night'); kCurtain(B, -5.1, z1-.2, PI, 1.4, .0, 3.4, X.linen); kCurtain(B, 1.9, z1-.2, PI, 1.4, .0, 3.4, X.linen);
      /* 다이닝: 둥근 식탁과 여섯 의자 */
      kTable(B, -1.6,-56.8, { r:.85, h:.76, top:M.walnut, base:M.brass }); chairsAround(B, -1.6,-56.8, 1.2, 6, { seat:X.velvetNavy, frame:M.brass }, 0); pool(g, -1.6,-56.8, 3.4,3.4, '#ffd9a8', .28);
      kArt(g, I, 0, -4.2, 2.0, DZ+.12, 0, 1.6, 1.05);
      kPlant(g, 3.0,-55.0, 1.3, 'ficus'); kPlant(g, 3.0,-69.0, 1.2, 'palm'); kPlant(g, WX+.8,-57.0, 1.0, 'snake');
      /* ── 침실 ── */
      B.add(texBox(10.0,.012,11.2,1.6), X.carpet, -12.2,.007,-59.7);
      B.add(texBox(.12,2.6,4.6,1), X.velvetSand, x0+.08,1.5,BED_Z); for (let k=-3;k<=3;k++) B.box(.02,2.6,.015, M.brass, x0+.16,1.5,BED_Z+k*.62);
      const Lb = frameOf(B, -14.4, BED_Z, PI/2);                                         // 침대 (머리는 서쪽)
      Lb(slb(2.0,2.3,.34,.06,.03), X.linen, 0,.3,0, -PI/2); Lb(slb(1.96,2.22,.2,.1,.04), X.linen, 0,.55,.0, -PI/2); Lb(slb(2.1,2.0,.1,.05,.03), X.velvetNavy, 0,.67,.55, -PI/2);
      Lb(slb(2.2,1.05,.14,.06,.03), X.velvetSand, 0,.78,-1.2);
      for (const sx of [-.5,.5]) { Lb(slb(.8,.5,.14,.07,.03), X.linen, sx,.8,-.9, -.3); Lb(slb(.7,.4,.12,.06,.03), X.velvetWine, sx*.8,.9,-.7, -.35); }
      Lb(slb(1.8,.5,.2,.06,.03), X.leatherCream, 0,.38,1.45, -PI/2);
      for (const s of [-1,1]){ const bz = BED_Z + s*1.55; put(B, bxg(.5,.5,.45), M.walnut, x0+.5,.25,bz); kTableLamp(g, B, x0+.5, .5, bz); }
      pool(g, -14.4,BED_Z, 5.4,4.4, '#ffd2a0', .3);
      kWindow(g, -10.8, 1.9, z1-.05, 4.6, 2.9, PI, 'night'); kCurtain(B, -13.6, z1-.2, PI, 1.4, 0, 3.4, X.linen); kCurtain(B, -8.0, z1-.2, PI, 1.4, 0, 3.4, X.linen);
      kArmchair(B, -10.8,-55.8, facing(-10.8,-55.8,-11.5,-59.7), X.velvetGreen); kTable(B, -12.0,-55.6, { r:.3, h:.5, top:M.brass, base:M.blackMetal });
      kArt(g, I, 1, -13.6, 2.0, BZ+.12, 0, 1.3, .85);
      kPlant(g, x0+.8,-64.4, 1.1, 'palm'); kPendant(g, B, -14.4, h-1.4, BED_Z-1.2, h, 'globe', .2); kPendant(g, B, -14.4, h-1.4, BED_Z+1.2, h, 'globe', .2);
      /* ── 욕실 (x0~WX, z z0~BZ) ── */
      B.add(texBox(10.3,.012,10.4,2.4), X.tileWhite, (x0+WX)/2,.007,(z0+BZ)/2);
      for (const z of [z0+.1]) B.add(texBox(10.3,h-.0,.04,2.4), X.tileWhite, (x0+WX)/2,h/2,z);
      for (let x=-16.4; x<-7.6; x+=2.2) for (let z=-75; z<-66.5; z+=2.2) downlight(g, B, x, z, h, '#fff4e0', .3, .7);
      /* 독립 욕조와 창 */
      const tub = mesh(g, loft([[0,.001,.001],[.04,.62,.34],[.3,.8,.44],[.55,.88,.5],[.6,.84,.46]]), X.ceramic, -12.2,0,-74.6); tub.scale.set(1,1,1);
      mesh(g, cyl(.8,.8,.01,32), basic({ color:'#bfe3ee', transparent:true, opacity:.8 }), -12.2,.56,-74.6).scale.set(1,1,.55);
      put(B, cyl(.02,.02,.9,8), M.brass, -13.2,.45,-75.1); put(B, new THREE.TorusGeometry(.12,.012,6,16,PI), M.brass, -13.2,.95,-75.0, 0, PI/2);
      kWindow(g, -12.2, 1.9, z0+.05, 4.0, 2.7, 0, 'night'); pool(g, -12.2,-74.4, 4,3, '#ffd9a8', .3);
      put(B, bxg(.5,.9,.5), X.travertine, -9.9,.45,-74.6); kTableLamp(g, B, -9.9,.9,-74.6);
      kPlant(g, -15.4,-75.0, 1.0, 'palm');
      /* 이중 세면대 (서쪽 벽) */
      B.add(texBox(.6,.85,4.8,1), M.walnutDark, x0+.4,.43,-71.4); B.add(texBox(.7,.05,4.9,1), M.marbleWhite, x0+.42,.88,-71.4);
      for (const s of [-1,1]){ const vz = -71.4+s*1.2; mesh(g, cyl(.22,.18,.12,28), X.ceramic, x0+.42,.95,vz); put(B, cyl(.015,.015,.3,8), M.brass, x0+.15,1.03,vz); halo(g, x0+.18,1.9,vz, .9, '#fff0d8', .28, PI/2);
        B.add(texBox(.04,1.3,1.1,1), X.mirror, x0+.08,1.75,vz); B.box(.05,1.34,.04, M.brass, x0+.08,1.75,vz-.58); B.box(.05,1.34,.04, M.brass, x0+.08,1.75,vz+.58); }
      pool(g, x0+1.4,-71.4, 2.2,5.4, '#fff0d8', .32);
      /* 레인 샤워 부스: 유리 + 어두운 대리석 타일 + 벤치 */
      const sx0 = x0, sx1 = x0+3.6, sz0 = -68.6, sz1 = BZ-.1;
      B.add(texBox(sx1-sx0,.012,sz0-sz1+.0 > 0 ? sz0-sz1 : sz1-sz0,2.4), X.tileDark, (sx0+sx1)/2,.012,(sz0+sz1)/2);
      partition(B, X.tileDark, [sx0,sz1+.1],[sx1,sz1+.1], { t:.06, h:2.6, tile:2.4 });
      B.add(texBox(.05,2.6,Math.abs(sz0-sz1),2.4), X.tileDark, sx0+.03,1.3,(sz0+sz1)/2);
      plane(g, 3.6,2.6, M.glass, (sx0+sx1)/2,1.3,sz0, 0,0,0); plane(g, Math.abs(sz0-sz1),2.6, M.glass, sx1,1.3,(sz0+sz1)/2, 0,-PI/2,0);
      B.box(.04,2.62,.04, M.brass, sx1,1.31,sz0); B.box(3.64,.04,.04, M.brass, (sx0+sx1)/2,2.62,sz0);
      put(B, cyl(.012,.012,.5,8), M.brass, (sx0+sx1)/2,2.35,(sz0+sz1)/2); const rain = mesh(g, cyl(.22,.22,.02,28), M.chrome, (sx0+sx1)/2,2.58,(sz0+sz1)/2); halo(g, (sx0+sx1)/2,1.5,(sz0+sz1)/2, 1.2, '#cfe8ff', .12);
      B.add(texBox(.5,.45,2.0,1), X.travertine, sx0+.3,.23,(sz0+sz1)/2);
      /* ── 드레싱룸 (x WX~x1, z z0~DZ) ── */
      B.add(texBox(10.7,.012,5.8,1.6), X.carpetGrey, -1.65,.007,-73.1);
      for (const [x,w] of [[-3.8,3.0],[-0.6,3.0]]){ B.add(texBox(w,2.5,.55,2), M.walnutDark, x,1.25,z0+.3); B.box(w-.1,.02,.02, M.warm, x,2.45,z0+.58); for (let k=1;k<4;k++) B.box(.012,2.4,.02, M.brass, x-w/2+k*w/4,1.25,z0+.59); wash(g, x,1.4,z0+.7, w,2.6, 0, '#ffe3bf', .2); }
      put(B, bxg(1.8,.85,.9), M.walnut, -2.2,.43,-73.0); put(B, bxg(1.9,.05,1.0), M.marbleWhite, -2.2,.88,-73.0);
      B.add(texBox(.04,2.0,1.6,1), X.mirror, x1-.06,1.3,-73.0);
      kArmchair(B, 2.0,-73.0, facing(2.0,-73.0,-2,-73), X.velvetWine); pool(g, -2.2,-73.0, 4.6,3.6, '#ffe3bf', .3); kPendant(g, B, -2.2, h-1.4, -73.0, h, 'ring', .45);
      /* 코너 장식 */
      kArt(g, I, 2, 1.6, 2.0, DZ-.12, PI, 1.2, .8); kArt(g, I, 3, -13.0, 1.9, BZ-.12, PI, 1.2, .8);
      B.flush(g);
      label(g, 3.2,.4, (c2,W,H)=>{ text(c2,'GRAND SUITE',W/2,H*.4,H*.42,'#e9d3a0',{f:F_EN,w:400,sp:H*.16}); text(c2,'5성급 호텔 스위트 인테리어',W/2,H*.86,H*.22,'#dccab4',{sp:H*.03}); }, 2.0,3.35,z1-.05, PI, 1536);
    }
  };
})();
