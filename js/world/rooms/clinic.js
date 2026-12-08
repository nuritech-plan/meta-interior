'use strict';
/* 2번 쇼룸: VIP 프라이빗 스킨 스파 — 짙은 브라운 패브릭 벽, 다크 월넛 마루, 슬랫 벽, 돌 화장대와 거울, 브라운 시술 베드.
   배치: 동쪽(문 쪽) 좁고 긴 프라이빗 대기실(티·아로마·릴렉스 소파), 서쪽으로 상담실 · 시술실 · VIP 회복실 · 원장실 */
(() => {
  const I = 2, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z, PX = -1.2;      // PX: 대기실과 진료 구역 사이 벽의 x
  const rooms = [ { n:'상담실', a:-23.2, b:-18.2, c:-20.7 }, { n:'시술실', a:-29.8, b:-23.4, c:-26.6 }, { n:'VIP 회복실', a:-34.2, b:-30.0, c:-32.1 }, { n:'원장실', a:-38.0, b:-34.4, c:-36.2 } ];
  HALLS[I] = {
    en:'PRIVATE SKIN SPA', name:'VIP 피부과 쇼룸',
    stops:[
      { name:'프라이빗 대기실', cam:[2.5, dz, 90] },
      { name:'상담실', room:true, cam:[-2.6,-20.7, 90], link:[[2.5,dz,90],[1.4,-25.2,70],[0.9,-22.8,40],[0.1,-21.2,60],[-0.6,-20.7,90],[-1.4,-20.7,90],[-2.6,-20.7,90]] },
      { name:'시술실', room:true, cam:[-2.6,-26.6, 90], link:[[-2.6,-20.7,90],[-1.7,-21.1,50],[-.3,-22.2,-10],[0.4,-24.2,-10],[0.0,-25.9,40],[-1.0,-26.6,80],[-2.6,-26.6,90]] },
      { name:'VIP 회복실', room:true, cam:[-2.6,-32.1, 90], link:[[-2.6,-26.6,90],[-1.7,-27.3,60],[-.1,-28.6,-10],[0.4,-30.4,-10],[0.0,-31.7,40],[-1.0,-32.1,80],[-2.6,-32.1,90]] }
    ],
    star:true,                                            // 방들이 대기실을 사이에 두고 따로 떨어져 있다: 방 사이는 대기실을 거쳐 간다
    from0:[null,null,[[2.5,dz,90],[0.9,-27.2,80],[0.2,-26.6,90],[-1.0,-26.6,90],[-2.6,-26.6,90]],[[2.5,dz,90],[0.9,-29.8,80],[0.2,-32.1,90],[-1.0,-32.1,90],[-2.6,-32.1,90]]],
    exit:[[-1.6,-31.6,-50],[-.1,-30.4,-60],[1.2,-29.2,-80],[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.5,dz,90]],
    facade:{ mat:() => M.walnutDark, trim:() => M.brass, tag:'SKIN SPA', tagKr:'VIP 피부과' },
    build(g){
      const B = new Batch(), W = M.walnutDark, WL = M.walnut, LB = X.leatherBlack;
      roomShell(g, B, I, { floor:X.herringboneDark, floorTile:3, wall:X.suede, ceil:M.ceilDark, base:W });
      cove(g, B, I, M.warm, .2, h-.08);
      /* 대기실과 진료 구역 사이 벽 (방마다 문 하나) */
      partition(B, X.suede, [PX,z0],[PX,z1], { t:.2, h, open:rooms.map(r => ({ c:r.c, w:1.5, h:2.5 })), frame:M.brass });
      for (const r of rooms) { B.box(1.7,.02,.3, M.warm, PX, 2.56, r.c); label(g, 1.4,.22, (c2,Wd,H)=>text(c2,r.n,Wd/2,H/2,H*.55,'#ecd9ae',{sp:H*.15}), PX+.11, 2.78, r.c, PI/2); }
      rooms.slice(0,3).forEach((r,k) => { const st = HALL_FIRST[I]+1+k, bz = r.c + [-1.5,1.65,-1.5][k];
        doorButton(g, I, PX+.115, 1.5, bz, PI/2, r.n+' 들어가기', st, [PX, r.c]);
        doorButton(g, I, PX-.115, 1.5, bz, -PI/2, '대기실로', HALL_FIRST[I], [PX, r.c]); });
      for (let i=0;i<rooms.length-1;i++) partition(B, X.suede, [x0,rooms[i].a],[PX,rooms[i].a], { t:.16, h });
      /* 천장 다운라이트 */
      for (const x of [.6,2.4]) for (let z=z0+1.2; z<z1; z+=2.3) downlight(g, B, x, z, h, '#ffd9a8', .3, .6);
      for (const r of rooms) for (const x of [-9.6,-7.2,-4.8,-2.4]) for (const dzp of (r.b-r.a > 4.5 ? [-1.1,1.1] : [0])) downlight(g, B, x, r.c+dzp, h, '#ffd9a8', .3, .6);

      /* ── 도구 ── */
      const slatsX = (xf, side, za, zb, y0, y1, mat=W) => {                       // 세로 슬랫 벽 (벽면 x=xf, 방 쪽 side)
        B.box(.03,y1-y0,zb-za, M.blackMetal, xf+side*.015,(y0+y1)/2,(za+zb)/2);
        for (let z=za+.05; z<zb; z+=.1) B.box(.035,y1-y0,.05, mat, xf+side*.05,(y0+y1)/2,z);
        B.box(.02,.03,zb-za, M.warm, xf+side*.04,y1-.02,(za+zb)/2); B.box(.02,.03,zb-za, M.warm, xf+side*.04,y0+.02,(za+zb)/2);
      };
      const slatsZ = (zf, side, xa, xb, y0, y1, mat=W) => {                       // 가로로 긴 벽(벽면 z=zf)의 세로 슬랫
        B.box(xb-xa,y1-y0,.03, M.blackMetal, (xa+xb)/2,(y0+y1)/2,zf+side*.015);
        for (let x=xa+.05; x<xb; x+=.1) B.box(.05,y1-y0,.035, mat, x,(y0+y1)/2,zf+side*.05);
        B.box(xb-xa,.03,.02, M.warm, (xa+xb)/2,y1-.02,zf+side*.04); B.box(xb-xa,.03,.02, M.warm, (xa+xb)/2,y0+.02,zf+side*.04);
      };
      const bowl = (x,z,y=0) => { put(B, cyl(.3,.2,.1,26), WL, x,y+.05,z); put(B, cyl(.27,.27,.012,24), M.glass, x,y+.09,z); for (let k=0;k<9;k++){ const a = k/9*TAU, r = .06+((k*37)%10)/100*1.8; put(B, sph(.04,1,.8,1,8), k%3 ? X.linen : X.velvetWine, x+Math.cos(a)*r,y+.115,z+Math.sin(a)*r); } };
      const diffuser = (x,y,z) => { put(B, cyl(.04,.046,.14,12), M.glass, x,y+.07,z); put(B, cyl(.036,.036,.07,10), X.potTerra, x,y+.04,z); for (let k=0;k<5;k++) put(B, cyl(.003,.003,.26,4), WL, x+(k-2)*.012,y+.25,z+((k*7)%5-2)*.01, 0, (k-2)*.05, 0, (k-2)*.04); halo(g, x,y+.1,z, .3, '#ffd9a0', .3); };
      const teaSet = (x,y,z) => { put(B, bxg(.42,.02,.3), W, x,y+.01,z); put(B, sph(.075,1,.85,1,12), X.ceramicBlack, x-.08,y+.08,z); put(B, cyl(.012,.02,.09,8), X.ceramicBlack, x-.15,y+.09,z+.02, 0, 0, 0, -.9); put(B, sph(.015,1,1,1,6), M.brass, x-.08,y+.17,z); for (let k=0;k<3;k++) put(B, cyl(.03,.024,.045,10), X.ceramic, x+.06+k*.07,y+.04,z+.06-(k%2)*.1); put(B, cyl(.03,.03,.04,10), X.lacquerWhite, x+.13,y+.04,z-.08); put(B, sph(.012,1,1.6,1,6), X.glowBulb, x+.13,y+.08,z-.08); };
      const woodChair = (x, z, tx, tz) => { const L = frameOf(B, x, z, facing(x,z,tx,tz));
        L(bxg(.5,.07,.48), LB, 0,.45,0); for (const sx of [-1,1]) for (const sz of [-1,1]) L(cyl(.022,.018,.45,8), WL, sx*.22,.225,sz*.2);
        for (const s of [-1,1]){ L(bxg(.04,.04,.46), WL, s*.25,.66,0); L(cyl(.02,.02,.22,8), WL, s*.25,.55,.18); L(bxg(.04,.52,.04), WL, s*.24,.72,-.23); }
        L(bxg(.46,.36,.04), LB, 0,.74,-.22, -.1); L(bxg(.52,.04,.04), WL, 0,.99,-.24); };
      const bed = (x, z, yaw, mat=X.brownLinen) => { const L = frameOf(B, x, z, yaw);                       // 머리 -z, 발 +z
        L(bxg(.78,.42,1.9), W, 0,.23,0); L(slb(.9,2.1,.16,.07,.03), LB, 0,.54,0, -PI/2); L(slb(.96,1.55,.22,.09,.03), mat, 0,.6,.22, -PI/2); L(bxg(.99,.38,1.4), mat, 0,.36,.22);
        L(bxg(1.0,.03,.26), X.linen, 0,.725,-.1); L(slb(.5,.3,.1,.05,.02), X.linen, 0,.7,-.82, -PI/2); L(cyl(.1,.1,.5,14), X.linen, 0,.72,.0, 0,0,PI/2); };
      const vanity = (cx, w, zWall, side) => {                                                              // 돌 화장대 + 큰 거울 (zWall: 벽 면 z, side: 방 쪽 ±1)
        B.add(texBox(w,1.45,.04,1), X.mirror, cx,1.72,zWall+side*.04); B.box(w+.06,.03,.05, M.brass, cx,2.46,zWall+side*.04); B.box(w+.06,.03,.05, M.brass, cx,.98,zWall+side*.04);
        B.add(texBox(w,.06,.6,1), X.travertine, cx,.86,zWall+side*.3); B.add(texBox(w-.1,.78,.5,1), W, cx,.43,zWall+side*.27); B.box(w-.1,.02,.02, M.warm, cx,.84,zWall+side*.58);
        B.box(w-.1,.03,.03, M.warm, cx,.94,zWall+side*.06);
        halo(g, cx,.9,zWall+side*.4, w*.5, '#ffd9a0', .22, side>0 ? 0 : PI);
        for (let x=cx-w/2+.8; x<cx+w/2-.5; x+=1.5){ kStool(B, x, zWall+side*1.05, { seat:LB }); }
        for (let x=cx-w/2+.6; x<cx+w/2-.4; x+=1.4){ put(B, cyl(.03,.03,.14,10), [X.lacquerWhite,X.ceramicBlack,X.potTerra][((x*7)|0)%3 < 0 ? 0 : (Math.abs((x*7)|0))%3], x,.92+.07,zWall+side*.3); } };

      /* ══════ 프라이빗 대기실 (x PX~x1, 좁고 긴 방): 서쪽 통로(x<1)는 비워 둔다 ══════ */
      slatsX(PX+.1, 1, -31.1, -26.1, .1, 2.8);
      kArt(g, I, 0, PX+.22, 1.7, -28.6, PI/2, 1.5, 1.0);
      label(g, 3.4,.4, (c2,Wd,H)=>{ text(c2,'PRIVATE SKIN SPA',Wd/2,H*.4,H*.36,'#ecd9ae',{f:F_EN,w:400,sp:H*.14}); text(c2,'VIP 전문 피부과',Wd/2,H*.84,H*.24,'#d8c8a8',{sp:H*.1}); }, PX+.17, 2.4, -28.6, PI/2, 1536);
      wash(g, PX+.3,1.6,-28.6, 5.6,2.8, PI/2, '#ffd9a8', .3);
      /* 릴렉스 소파 자리 (남쪽) */
      B.add(texBox(3.6,.012,4.4,1.6), X.carpetGrey, 2.0,.008,-22.0);
      kSofa(B, 3.15,-22.0, -PI/2, 3.3, 1.05, X.boucle, { back:.5 });
      for (const dzp of [-1.1,0,1.1]) kPillow(B, 3.5,.68,-22.0+dzp, -PI/2, .44,.44, dzp ? X.brownLinen : X.velvetMustard, -.18);
      kTable(B, 1.9,-22.0, { r:.45, h:.4, top:M.marbleDark, base:M.brass }); teaSet(1.9,.4,-22.0); diffuser(2.15,.4,-21.65);
      woodChair(1.25,-20.4, 1.9,-22.0); woodChair(1.25,-23.6, 1.9,-22.0);
      kFloorLamp(g, B, 3.3,-19.1, 1.5); kFloorLamp(g, B, 3.3,-25.0, 1.5);
      kPendant(g, B, 2.0, 2.2, -22.0, h, 'ring', .5); pool(g, 2.0,-22.0, 4.2,4.6, '#ffc78a', .34);
      /* 티·아로마 바 (북쪽, 동쪽 벽) */
      B.add(texBox(.6,.95,4.0,1), W, 3.4,.475,-35.4); B.add(texBox(.7,.05,4.1,1), X.travertine, 3.38,.98,-35.4); B.box(.02,.02,3.8, M.warm, 3.08,.12,-35.4);
      kShelf(g, B, 3.5, 1.25, -35.4, 3.8, 1.7, .3, 3, W, ['cups','bottles','cups'], -PI/2); wash(g, 3.3,2.0,-35.4, 4,2.6, -PI/2, '#ffc78a', .26);
      for (const zz of [-36.8,-35.2,-33.9]) teaSet(3.4,1.005,zz);
      for (const zz of [-36.1,-34.6]) diffuser(3.45,1.005,zz);
      for (let k=0;k<3;k++) kStool(B, 2.65, -36.4+k*1.1, { seat:LB });
      kTable(B, 1.4,-35.4, { r:.38, h:.42, top:M.marbleDark, base:M.brass }); woodChair(0.9,-34.5, 1.4,-35.4); woodChair(0.9,-36.3, 1.4,-35.4); bowl(1.4,-35.4,.42);
      kPendant(g, B, 2.4, 2.1, -35.4, h, 'dome', .22); pool(g, 2.2,-35.4, 3.6,4.2, '#ffc78a', .32);
      /* 입구 쪽 장식 */
      bowl(3.0,-30.3,0); kPlant(g, 3.1,-31.4, 1.3, 'palm', X.potBlack); kPlant(g, 3.1,-25.8, 1.2, 'ficus', X.potBlack); kPlant(g, 3.1,-38.0+.5, 1.0, 'ficus', X.potBlack);
      diffuser(0.9,0,-31.0); put(B, cyl(.15,.18,.5,16), X.potBlack, 0.9,.25,-31.0);

      /* ══════ 상담실: 다크 월넛 데스크, 나무 의자, 소파 자리 ══════ */
      { const r = rooms[0], cz = r.c; B.add(texBox(8.0,.012,4.6,1.6), X.carpetGrey, -6.5,.008,cz);
        kTableRect(B, -8.3,cz, 2.2,.95, PI/2, { top:W, leg:M.blackMetal, h:.76 }); B.box(2.0,.01,.7, LB, -8.3,.77,cz);
        kArmchair(B, -9.6,cz, facing(-9.6,cz,-8.3,cz), X.leatherBlack); woodChair(-7.0,cz-.75, -8.3,cz); woodChair(-7.0,cz+.75, -8.3,cz);
        kTableLamp(g, B, -8.4,.78, cz-.7); put(B, bxg(.3,.03,.22), X.paper, -8.0,.78,cz+.2);
        kShelf(g, B, x0+.2, 0, cz, 4.0, 2.5, .34, 5, W, ['books','vases','books','cups','books'], PI/2);
        slatsZ(r.a+.08, 1, -10.5, -3.0, .1, 2.8, W); 
        kSofa(B, -5.2,r.b-.55, PI, 2.4, .9, X.boucleGrey); kTable(B, -5.2,r.b-1.8, { r:.35, h:.4, top:M.marbleDark, base:M.brass }); teaSet(-5.2,.4,r.b-1.8);
        kArt(g, I, 1, -5.2, 1.9, r.b-.1, PI, 1.4, .9); kPlant(g, -10.5, r.b-.6, 1.1, 'ficus', X.potBlack); kPlant(g, -10.5, r.a+.6, 1.0, 'palm', X.potBlack);
        pool(g, -8.0,cz, 5.5,4.2, '#ffd9a8', .32); kPendant(g, B, -8.3, 2.2, cz, h, 'ring', .55); }
      /* ══════ 시술실: 돌 화장대와 큰 거울, 브라운 시술 베드, 커튼 뒤 두 번째 베드 ══════ */
      { const r = rooms[1], cz = r.c; B.add(texBox(8.4,.012,5.4,1.6), X.carpetGrey, -6.4,.008,cz);
        vanity(-6.4, 7.8, r.a+.08, 1);
        bed(-5.6,cz+.3, PI/2); pool(g, -5.6,cz+.3, 3.6,3.8, '#ffd29a', .4);
        const lamp = new THREE.Group(); lamp.position.set(-5.6,2.7,cz+.3); g.add(lamp); mesh(lamp, cyl(.32,.32,.05,28), M.chrome); mesh(lamp, cyl(.27,.27,.01,28), M.white, 0,-.03,0); halo(g, -5.6,2.6,cz+.3, 1.1, '#ffe3bf', .22);
        woodChair(-4.0,r.b-.7, -4.6,cz+.3); woodChair(-5.4,r.b-.7, -5.0,cz+.3); kTable(B, -4.7,r.b-.55, { r:.26, h:.5, top:W, base:M.blackMetal }); bowl(-4.7,r.b-.55,.5);
        kCurtain(B, -8.5, cz+.2, PI/2, 5.0, 0, 2.7, X.brownLinenDark); bed(-9.8,cz+.4, PI/2, X.brownLinenDark);
        B.add(texBox(2.2,.8,.5,1), W, -2.8,.4,r.a+.4); for (let k=0;k<3;k++){ put(B, bxg(.4,.12,.3), X.linen, -3.3+k*.5,.86,r.a+.4); }
        kPlant(g, -10.5, r.b-.6, 1.1, 'palm', X.potBlack); kPlant(g, -2.0, r.b-.6, .9, 'ficus', X.potBlack);
        pool(g, -6.4,cz, 7,5, '#ffd9a8', .24); }
      /* ══════ VIP 회복실: 베드 둘, 가운데 티 테이블, 창가 벤치 ══════ */
      { const r = rooms[2], cz = r.c; B.add(texBox(8.0,.012,3.8,1.6), X.carpetGrey, -6.4,.008,cz);
        bed(-6.0,cz-1.0, PI/2, X.brownLinenDark); bed(-6.0,cz+1.0, PI/2, X.brownLinen);
        kTable(B, -6.3,cz, { r:.28, h:.5, top:W, base:M.brass }); teaSet(-6.3,.5,cz); diffuser(-6.2,.5,cz+.2);
        kWindow(g, x0+.06, 1.7, cz, 3.4, 1.5, PI/2, 'day'); kSofa(B, x0+.75,cz, PI/2, 3.0, .8, X.boucle, { back:.4 });
        slatsZ(r.b-.08, -1, -9.0, -2.4, .1, 2.8, W); kArt(g, I, 2, -5.0, 1.9, r.a+.12, 0, 1.2, .8);
        kFloorLamp(g, B, -9.2,r.a+.5, 1.5); kFloorLamp(g, B, -9.2,r.b-.5, 1.5); kPlant(g, -2.1, r.a+.6, 1.0, 'ficus', X.potBlack);
        kPendant(g, B, -6.3, 2.2, cz, h, 'globe', .22); pool(g, -6.4,cz, 7,3.6, '#ffd9a8', .3); }
      /* ══════ 원장실 ══════ */
      { const r = rooms[3], cz = r.c; B.add(texBox(7.0,.012,3.2,1.6), X.carpetGrey, -6.6,.008,cz);
        kTableRect(B, -7.6,cz, 2.2,.95, PI/2, { top:W, leg:M.blackMetal, h:.76 }); B.box(2.0,.01,.7, LB, -7.6,.77,cz);
        kArmchair(B, -8.9,cz, facing(-8.9,cz,-7.6,cz), X.leatherBlack); woodChair(-6.3,cz-.7, -7.6,cz); woodChair(-6.3,cz+.7, -7.6,cz);
        kTableLamp(g, B, -7.7,.78, cz+.7); kShelf(g, B, x0+.2, 0, cz, 3.2, 2.5, .34, 5, W, ['books','books','vases','books','cups'], PI/2);
        slatsZ(r.a+.0, 1, -6.5, -2.6, .1, 2.8, W); kSofa(B, -4.0,r.b-.5, PI, 2.0, .85, X.boucle); kArt(g, I, 3, -4.0, 1.9, r.b-.1, PI, 1.2, .8);
        kPlant(g, -10.5, r.b-.6, 1.0, 'palm', X.potBlack); pool(g, -7.4,cz, 6,3.4, '#ffd9a8', .3); kPendant(g, B, -7.6, 2.2, cz, h, 'ring', .5); }
      B.flush(g);
    }
  };
})();
