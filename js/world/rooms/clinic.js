'use strict';
/* 2번 쇼룸: VIP 전문 피부과 — 프라이빗하고 고급스러운 병원. 트래버틴, 오트밀 톤, 황동, 리넨.
   배치: 동쪽(문 쪽) 리셉션·라운지, 서쪽에 상담실 · 시술실 · VIP 회복실 · 원장실이 큰 방으로 나뉜다 */
(() => {
  const I = 2, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z, PX = -5.0, RC = -29.3;      // PX: 라운지와 진료 구역 사이 벽의 x
  const rooms = [ { n:'상담실', a:-23.2, b:-18.2, c:-20.7 }, { n:'시술실', a:-29.8, b:-23.4, c:-26.6 }, { n:'VIP 회복실', a:-34.2, b:-30.0, c:-32.1 }, { n:'원장실', a:-38.0, b:-34.4, c:-36.2 } ];
  HALLS[I] = {
    en:'PRIVATE DERMATOLOGY', name:'VIP 피부과 쇼룸',
    stops:[
      { name:'VIP 리셉션', cam:[2.5, dz, 90] },
      { name:'상담실', room:true, cam:[-6.4,-20.7, 90], link:[[2.5,dz,90],[0.4,-26.4,62],[-2.2,-23.0,35],[-3.7,-21.4,62],[-5.0,-20.7,90],[-6.4,-20.7,90]] },
      { name:'시술실', room:true, cam:[-6.4,-26.6, 90], link:[[-6.4,-20.7,90],[-5.2,-21.3,40],[-4.0,-22.2,-10],[-3.6,-24.0,-10],[-4.2,-25.8,40],[-5.4,-26.6,80],[-6.4,-26.6,90]] },
      { name:'VIP 회복실', room:true, cam:[-6.4,-32.1, 90], link:[[-6.4,-26.6,90],[-5.2,-27.3,40],[-4.0,-28.4,-10],[-3.8,-30.4,-10],[-4.4,-31.6,40],[-5.4,-32.1,80],[-6.4,-32.1,90]] }
    ],
    star:true,                                            // 방들이 라운지(리셉션)를 사이에 두고 따로 떨어져 있다: 방 사이는 라운지를 거쳐 간다
    from0:[null,null,[[2.5,dz,90],[0.6,-26.8,84],[-1.6,-26.6,90],[-3.8,-26.6,90],[-5.0,-26.6,90],[-6.4,-26.6,90]],[[2.5,dz,90],[0.6,-30.4,80],[-1.4,-32.2,90],[-3.8,-32.1,90],[-5.0,-32.1,90],[-6.4,-32.1,90]]],
    exit:[[-4.4,-31.6,40],[-3.4,-33.4,10],[-1.0,-33.0,-50],[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.5,dz,90]],
    facade:{ mat:() => X.travertine, trim:() => X.steel, tag:'DERMATOLOGY', tagKr:'VIP 피부과' },
    build(g){
      const B = new Batch();
      roomShell(g, B, I, { floor:X.porcelain, floorTile:2.4, wall:X.travertine, ceil:M.plaster, base:M.walnut });
      cove(g, B, I, M.cool, .2, h-.08);
      /* 라운지와 진료 구역 사이 벽 (방마다 문 하나) */
      partition(B, X.travertine, [PX,z0],[PX,z1], { t:.2, h, open:rooms.map(r => ({ c:r.c, w:1.5, h:2.5 })), frame:X.steel });
      for (const r of rooms) { B.box(1.7,.02,.3, M.cool, PX, 2.56, r.c); label(g, 1.4,.22, (c2,W,H)=>text(c2,r.n,W/2,H/2,H*.55,'#6a5a40',{sp:H*.15}), PX+.11, 2.78, r.c, PI/2); }
      /* 방 입구 이동 버튼: 라운지 쪽 벽에는 '들어가기', 방 안쪽 벽에는 '리셉션으로' */
      rooms.slice(0,3).forEach((r,k) => { const st = HALL_FIRST[I]+1+k, bz = r.c + [-1.5,1.65,-1.5][k];
        doorButton(g, I, PX+.115, 1.5, bz, PI/2, r.n+' 들어가기', st, [PX, r.c]);
        doorButton(g, I, PX-.115, 1.5, bz, -PI/2, '리셉션으로', HALL_FIRST[I], [PX, r.c]); });
      for (let i=0;i<rooms.length-1;i++) partition(B, X.travertine, [x0,rooms[i].a],[PX,rooms[i].a], { t:.16, h });
      /* 천장 다운라이트 */
      for (let x=-2.2; x<x1; x+=2.6) for (let z=z0+2; z<z1; z+=3.2) downlight(g, B, x, z, h, '#fff0d8', .26, .65);
      /* ── 리셉션 & 라운지 (x PX~x1) ── */
      B.add(texBox(.14,h-.8,3.8,1), X.walnut, PX+.17, h/2+.2, RC);                      // 리셉션 뒤 월넛 패널 (문 두 개 사이)
      B.add(texBox(.8,1.0,3.4,1), X.lacquerWhite, -2.7,.5,RC);                          // 데스크 몸통(세로 3.4m)
      B.add(new THREE.BoxGeometry(.9,.06,3.6), X.travertine, -2.7,1.03,RC);
      B.box(.02,.7,3.4, M.cool, -2.28,.45,RC); B.box(.03,.04,3.6, M.brass, -2.25,1.0,RC);
      pool(g, -2.0,RC, 1.2,4.0, '#fff0d8', .3);
      label(g, 3.2,.5, (c2,W,H)=>{ text(c2,'PRIVATE SKIN CLINIC',W/2,H*.38,H*.34,'#8a6f43',{f:F_EN,w:400,sp:H*.14}); text(c2,'VIP 전문 피부과',W/2,H*.82,H*.24,'#7a6a52',{sp:H*.1}); }, PX+.26, 2.0, RC, PI/2, 1536);
      wash(g, PX+.3,2.0,RC, 3.8,3.0, PI/2, '#fff0d8', .28);
      /* 라운지 소파 두 군데 */
      for (const zc of [-21.6,-34.4]){
        const zz = zc; B.add(texBox(3.6,.012,2.8,1.6), X.carpet, 1.0,.007,zz);
        kSofa(B, 1.0,zz-.9, 0, 2.8, .95, X.boucle, { back:.5 }); kArmchair(B, -.5,zz+.6, facing(-.5,zz+.6,1,zz), X.leatherCream); kArmchair(B, 2.5,zz+.6, facing(2.5,zz+.6,1,zz), X.leatherCream);
        kTable(B, 1.0,zz+.1, { r:.5, h:.38, top:X.travertine, base:M.brass }); pool(g, 1.0,zz, 3.8,3.0, '#ffe3bf', .3);
        kPendant(g, B, 1.0, 2.2, zz, h, 'ring', .5);
      }
      kPlant(g, 3.0,-19.3, 1.2, 'ficus'); kPlant(g, 3.0,-36.9, 1.2, 'palm');
      kArt(g, I, 0, 1.0, 1.9, z0+.1, 0, 1.5, 1.0); kArt(g, I, 1, 1.0, 1.9, z1-.1, PI, 1.5, 1.0);
      /* ── 상담실 ── */
      { const r = rooms[0], cz = r.c; B.add(texBox(10.0,.012,4.6,1.6), X.carpet, -10.2,.007,cz);
        kTableRect(B, -12.2,cz, 2.0,.9, PI/2, { top:M.walnut, leg:M.brass }); kChair(B,-11.2,cz, PI/2, { seat:X.leatherCream, frame:M.brass }); kChair(B,-13.2,cz-.0, -PI/2, { seat:X.leatherCream, frame:M.brass });
        kSofa(B, -9.0,r.a+.6+.0, 0, 2.4, .9, X.boucleGrey); kTable(B,-9.0,cz-1.1, { r:.4, h:.38, top:M.marbleWhite, base:M.brass });
        kShelf(g, B, -13.2, 0, r.b-.2, 4.0, 2.4, .35, 5, M.walnut, ['books','vases','books','cups','books'], PI);
        kPlant(g, -14.5, r.a+.5, 1.0, 'ficus'); kArt(g, I, 2, -10.2, 1.9, r.a+.12, 0, 1.4, .9);
        pool(g, -10.2,cz, 5,4, '#fff0d8', .3); kPendant(g, B, -10.5, 2.3, cz, h, 'ring', .6); }
      /* ── 시술실 ── */
      { const r = rooms[1], cz = r.c; B.add(texBox(10.0,.01,6.2,2.4), X.tileWhite, -10.2,.006,cz);
        const L = frameOf(B, -11.0, cz, PI/2);
        L(slb(.8,2.0,.22,.1,.04), X.leatherCream, 0,.62,0, -PI/2); L(slb(.7,.7,.12,.05,.03), X.leatherCream, 0,.72,-.9, -PI/2, 0, 0); L(cyl(.12,.16,.5,20), M.chrome, 0,.25,0); L(cyl(.3,.3,.04,24), M.chrome, 0,.02,0);
        pool(g, -11.0,cz, 3,3.5, '#ffffff', .4);
        const lamp = new THREE.Group(); lamp.position.set(-11.0,2.4,cz); g.add(lamp); mesh(lamp, cyl(.4,.4,.06,32), M.chrome); mesh(lamp, cyl(.34,.34,.01,32), M.white, 0,-.04,0); halo(g, -11.0,2.3,cz, 1.3, '#ffffff', .22);
        B.add(texBox(3.2,.9,.55,1), X.lacquerWhite, -13.0,.45,r.b-.35); B.add(texBox(3.3,.04,.6,1), M.marbleWhite, -13.0,.92,r.b-.35);
        kShelf(g, B, -13.0, 1.4, r.b-.2, 2.6, 1.0, .25, 2, X.lacquerWhite, ['bottles','cups'], PI);
        put(B, bxg(.5,.9,.5), X.steel, -8.5,.45,cz-1.8); put(B, bxg(.45,.35,.4), X.ceramic, -8.5,1.05,cz-1.8); put(B, cyl(.2,.2,.02,20), M.cool, -8.5,1.24,cz-1.8);
        put(B, bxg(.5,.9,.5), X.steel, -8.5,.45,cz+1.8); put(B, sph(.2,1,1.2,1), X.ceramic, -8.5,1.1,cz+1.8);
        kPlant(g, -14.4, r.a+.5, .9, 'palm'); pool(g,-10.2,cz,6,5,'#ffffff',.2); }
      /* ── VIP 회복실 ── */
      { const r = rooms[2], cz = r.c; B.add(texBox(10.0,.012,4.0,1.6), X.carpetGrey, -10.2,.007,cz);
        for (const zz of [cz-1.2, cz+1.2]){ const L = frameOf(B, -12.0, zz, PI/2); L(slb(.9,2.1,.3,.1,.04), X.leatherCream, 0,.35,0, -PI/2); L(slb(.85,.9,.22,.1,.04), X.leatherCream, -.0,.62,-.7, -.5);
          kTableRect(B,-10.8,zz, .5,.5, 0, { top:M.marbleWhite, leg:M.brass, h:.5 }); }
        kCurtain(B, -9.6, cz, PI/2, 3.4, .0, 2.6, X.linen);
        kSofa(B, -7.2,cz, -PI/2, 2.4, .9, X.velvetSand); kTable(B,-8.6,cz, { r:.4, h:.38, top:M.marbleWhite, base:M.brass });
        kWindow(g, x0+.2, 1.6, cz, 3.6, 1.6, PI/2, 'day'); kArt(g, I, 3, -10.2, 2.0, r.a+.12, 0, 1.2, .8);
        pool(g,-10.2,cz,5,3.6,'#ffe9cf',.3); kPendant(g, B, -10.2, 2.2, cz, h, 'globe', .22); kPlant(g, -14.4, r.b-.5, 1.0, 'ficus'); }
      /* ── 원장실 ── */
      { const r = rooms[3], cz = r.c; kTableRect(B,-13.6,cz, 2.2,.95, PI/2, { top:M.walnutDark, leg:M.blackMetal, h:.76 }); kArmchair(B,-14.7,cz, -PI/2, X.leatherBlack); kArmchair(B,-12.4,cz-.6, PI/2, X.leatherCream); kArmchair(B,-12.4,cz+.6, PI/2, X.leatherCream);
        kShelf(g, B, -9.0, 0, r.a+.2, 3.2, 2.3, .3, 5, M.walnutDark, ['books','books','vases','books','cups'], 0);
        pool(g,-12,cz,6,3.2,'#ffe3bf',.28); }
      kTableLamp(g, B, -2.7, 1.06, RC+1.2); kTableLamp(g, B, -2.7, 1.06, RC-1.2);
      B.flush(g);
    }
  };
})();
