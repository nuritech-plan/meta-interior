'use strict';
/* 2번 쇼룸: VIP 프라이빗 스킨 스파 — 짙은 브라운 패브릭 벽, 다크 월넛 마루, 슬랫 벽, 돌 화장대와 거울, 브라운 시술 베드.
   배치(위에서): 동쪽 넓은 로비(소파·샹들리에·액자·접수대) → 서쪽으로 복도(z -27)가 길게 이어진다.
   복도 오른쪽(북)으로 프라이빗 대기실이 쭉 이어지고, 복도 왼쪽(남)에 시술실 A · 시술실 B · VIP 회복실이 있다. 방 관람점은 문 앞(복도)에 있다. */
(() => {
  const I = 2, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z;
  const LX = -8.2, CZ = -27.0, ZNW = -28.5, ZSW = -25.5;            // 로비 서쪽 벽 x, 복도 중심 z, 복도 북쪽·남쪽 벽 중심 z
  const rooms = [ { n:'시술실 A', c:-11.65, xa:-15.0 }, { n:'시술실 B', c:-18.6, xa:-22.0 }, { n:'VIP 회복실', c:-26.6, xa:x0 } ];
  const OPEN = [-14.0, -22.0, -27.8];                               // 복도 북쪽 벽의 대기실 열린 문
  HALLS[I] = {
    en:'PRIVATE SKIN SPA', name:'VIP 피부과 쇼룸',
    stops:[
      { name:'피부과 로비', cam:[2.5, dz, 90] },
      { name:'시술실 A', cam:[-11.65, CZ, 180] },
      { name:'프라이빗 대기실', cam:[-14.0, CZ, 0] },
      { name:'시술실 B', cam:[-18.6, CZ, 180] },
      { name:'VIP 회복실', cam:[-26.6, CZ, 180] }
    ],
    /* 정차 지점 사이 직행 길: 모두 복도(z -27)를 따라 걷는다 */
    direct(j,k){
      if (j >= k) return null;
      const S = this.stops, px = i => S[i].cam[0], yw = i => S[i].cam[2];
      if (j === 0) return [[2.5,dz,90],[-1.5,-27.7,90],[-6.0,-27.2,90],[-9.2,CZ,90],[px(k)+1.2,CZ,90],[px(k),CZ,yw(k)]];
      return [[px(j),CZ,yw(j)],[px(j)-1.0,CZ,90],[px(k)+1.0,CZ,90],[px(k),CZ,yw(k)]];
    },
    exit:[[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.5,dz,90]],
    facade:{ mat:() => M.walnutDark, trim:() => M.brass, tag:'SKIN SPA', tagKr:'VIP 피부과' },
    build(g){
      const B = new Batch(), W = M.walnutDark, WL = M.walnut, LB = X.leatherBlack;
      roomShell(g, B, I, { floor:X.herringboneDark, floorTile:3, wall:X.suede, ceil:M.ceilDark, base:W });
      cove(g, B, I, M.warm, .2, h-.08);
      /* ── 벽 ── */
      partition(B, X.suede, [LX,z0],[LX,z1], { t:.2, h, open:[{ c:CZ, w:2.8, h:3.3 }], frame:M.brass });                       // 로비 서쪽 벽 (복도 입구)
      partition(B, X.suede, [LX,ZNW],[x0,ZNW], { t:.2, h, open:[{ c:OPEN[0], w:3.4, h:3.0 },{ c:OPEN[1], w:3.4, h:3.0 },{ c:OPEN[2], w:3.0, h:3.0 }], frame:M.brass });   // 복도 북쪽 = 대기실 열린 문
      partition(B, X.suede, [LX,ZSW],[x0,ZSW], { t:.2, h, open:rooms.map(r => ({ c:r.c, w:2.6, h:2.8 })), frame:M.brass });     // 복도 남쪽 = 방 문
      for (const xx of [-15.1,-22.1]) partition(B, X.suede, [xx,ZSW],[xx,z1], { t:.16, h });
      for (const r of rooms){ B.box(2.8,.02,.3, M.warm, r.c, 2.86, ZSW+.1); label(g, 1.6,.26, (c2,Wd,H)=>text(c2,r.n,Wd/2,H/2,H*.55,'#ecd9ae',{sp:H*.15}), r.c, 3.4, ZSW-.115, PI); }
      label(g, 1.9,.26, (c2,Wd,H)=>text(c2,'프라이빗 대기실',Wd/2,H/2,H*.5,'#ecd9ae',{sp:H*.12}), -10.2, 3.2, ZNW+.115, 0);
      /* 조명 */
      for (let x=-30; x<-8.5; x+=2.4) downlight(g, B, x, CZ, h, '#ffd9a8', .3, .6);
      for (const x of [-3.5,-.5,2.3]) for (let z=z0+1.5; z<z1; z+=3.1) downlight(g, B, x, z, h, '#ffd9a8', .3, .65);
      for (let x=-29; x<-9; x+=3.0) for (const z of [-36.4,-32.8,-30.2]) downlight(g, B, x, z, h, '#ffd9a8', .28, .65);
      for (const r of rooms) for (const dx of [-1.9,0,1.9]) for (const zz of [-23.8,-20.2]) downlight(g, B, r.c+dx, zz, h, '#ffd9a8', .28, .6);

      /* ── 도구 ── */
      const slatsX = (xf, side, za, zb, y0, y1, mat=W) => {
        B.box(.03,y1-y0,zb-za, M.blackMetal, xf+side*.015,(y0+y1)/2,(za+zb)/2);
        for (let z=za+.05; z<zb; z+=.1) B.box(.035,y1-y0,.05, mat, xf+side*.05,(y0+y1)/2,z);
        B.box(.02,.03,zb-za, M.warm, xf+side*.04,y1-.02,(za+zb)/2); B.box(.02,.03,zb-za, M.warm, xf+side*.04,y0+.02,(za+zb)/2);
      };
      const slatsZ = (zf, side, xa, xb, y0, y1, mat=W) => {
        B.box(xb-xa,y1-y0,.03, M.blackMetal, (xa+xb)/2,(y0+y1)/2,zf+side*.015);
        for (let x=xa+.05; x<xb; x+=.1) B.box(.05,y1-y0,.035, mat, x,(y0+y1)/2,zf+side*.05);
        B.box(xb-xa,.03,.02, M.warm, (xa+xb)/2,y1-.02,zf+side*.04); B.box(xb-xa,.03,.02, M.warm, (xa+xb)/2,y0+.02,zf+side*.04);
      };
      const sconce = (x, y, z, nx, nz) => { put(B, bxg(.03,.18,.07), M.brass, x,y,z); put(B, cyl(.04,.06,.14,14), X.shade, x+nx*.12,y+.1,z+nz*.12); put(B, sph(.022,1,1.5,1,8), X.glowBulb, x+nx*.12,y+.1,z+nz*.12); halo(g, x+nx*.12,y+.1,z+nz*.12, .8, '#ffd8a0', .26); };
      const bowl = (x,z,y=0) => { put(B, cyl(.3,.2,.1,26), WL, x,y+.05,z); put(B, cyl(.27,.27,.012,24), M.glass, x,y+.09,z); for (let k=0;k<9;k++){ const a = k/9*TAU, r = .06+((k*37)%10)/100*1.8; put(B, sph(.04,1,.8,1,8), k%3 ? X.linen : X.velvetWine, x+Math.cos(a)*r,y+.115,z+Math.sin(a)*r); } };
      const diffuser = (x,y,z) => { put(B, cyl(.04,.046,.14,12), M.glass, x,y+.07,z); put(B, cyl(.036,.036,.07,10), X.potTerra, x,y+.04,z); for (let k=0;k<5;k++) put(B, cyl(.003,.003,.26,4), WL, x+(k-2)*.012,y+.25,z+((k*7)%5-2)*.01, 0, (k-2)*.05, 0, (k-2)*.04); halo(g, x,y+.1,z, .3, '#ffd9a0', .3); };
      const teaSet = (x,y,z) => { put(B, bxg(.42,.02,.3), W, x,y+.01,z); put(B, sph(.075,1,.85,1,12), X.ceramicBlack, x-.08,y+.08,z); put(B, cyl(.012,.02,.09,8), X.ceramicBlack, x-.15,y+.09,z+.02, 0, 0, 0, -.9); put(B, sph(.015,1,1,1,6), M.brass, x-.08,y+.17,z); for (let k=0;k<3;k++) put(B, cyl(.03,.024,.045,10), X.ceramic, x+.06+k*.07,y+.04,z+.06-(k%2)*.1); put(B, cyl(.03,.03,.04,10), X.lacquerWhite, x+.13,y+.04,z-.08); put(B, sph(.012,1,1.6,1,6), X.glowBulb, x+.13,y+.08,z-.08); };
      const woodChair = (x, z, tx, tz) => { const L = frameOf(B, x, z, facing(x,z,tx,tz));
        L(bxg(.5,.07,.48), LB, 0,.45,0); for (const sx of [-1,1]) for (const sz of [-1,1]) L(cyl(.022,.018,.45,8), WL, sx*.22,.225,sz*.2);
        for (const s of [-1,1]){ L(bxg(.04,.04,.46), WL, s*.25,.66,0); L(cyl(.02,.02,.22,8), WL, s*.25,.55,.18); L(bxg(.04,.52,.04), WL, s*.24,.72,-.23); }
        L(bxg(.46,.36,.04), LB, 0,.74,-.22, -.1); L(bxg(.52,.04,.04), WL, 0,.99,-.24); };
      const bed = (x, z, yaw, mat=X.brownLinen) => { const L = frameOf(B, x, z, yaw);
        L(bxg(.78,.42,1.9), W, 0,.23,0); L(slb(.9,2.1,.16,.07,.03), LB, 0,.54,0, -PI/2); L(slb(.96,1.55,.22,.09,.03), mat, 0,.6,.22, -PI/2); L(bxg(.99,.38,1.4), mat, 0,.36,.22);
        L(bxg(1.0,.03,.26), X.linen, 0,.725,-.1); L(slb(.5,.3,.1,.05,.02), X.linen, 0,.7,-.82, -PI/2); L(cyl(.1,.1,.5,14), X.linen, 0,.72,.0, 0,0,PI/2); };
      const vanity = (cx, w, zWall, side) => {
        B.add(texBox(w,1.5,.04,1), X.mirror, cx,1.75,zWall+side*.04); B.box(w+.06,.03,.05, M.brass, cx,2.52,zWall+side*.04); B.box(w+.06,.03,.05, M.brass, cx,.98,zWall+side*.04);
        B.add(texBox(w,.06,.6,1), X.travertine, cx,.86,zWall+side*.3); B.add(texBox(w-.1,.78,.5,1), W, cx,.43,zWall+side*.27); B.box(w-.1,.02,.02, M.warm, cx,.84,zWall+side*.58); B.box(w-.1,.03,.03, M.warm, cx,.94,zWall+side*.06);
        halo(g, cx,.9,zWall+side*.4, w*.5, '#ffd9a0', .22, side>0 ? 0 : PI);
        for (let x=cx-w/2+.8; x<cx+w/2-.5; x+=1.5) kStool(B, x, zWall+side*1.05, { seat:LB });
        for (let x=cx-w/2+.6; x<cx+w/2-.4; x+=1.4) put(B, cyl(.03,.03,.14,10), [X.lacquerWhite,X.ceramicBlack,X.potTerra][Math.abs((x*7)|0)%3], x,.99,zWall+side*.3); };
      const sofaSet = (sx, sz, yaw, len, tx, tz, mat, tableR=.5) => {                 // 소파 + 낮은 탁자 + 찻잔
        kSofa(B, sx, sz, yaw, len, 1.05, mat, { back:.5 }); kTable(B, tx, tz, { r:tableR, h:.4, top:M.marbleDark, base:M.brass }); teaSet(tx,.4,tz); diffuser(tx+.2,.4,tz-.15); };

      /* ══════ 로비 (x -8.1 ~ 3.7): 접수대, 안락한 소파 두 자리, 화분, 액자, 샹들리에 ══════ */
      B.add(texBox(8.0,.012,5.0,1.6), X.carpetGrey, 0.4,.008,-33.4); B.add(texBox(8.0,.012,5.0,1.6), X.carpetGrey, 0.4,.008,-22.6);
      B.add(texBox(8.0,.012,3.0,1.6), X.brownLinenDark, -2.0,.01,CZ-.3);                                         // 복도 쪽으로 이어지는 러너
      /* 접수대 (서쪽 벽 남쪽, 복도 입구 왼쪽) */
      slatsX(LX+.1, 1, -24.8, -18.6, .1, 3.4); wash(g, LX+.5,1.8,-21.7, 6.4,3.4, PI/2, '#ffd9a8', .3);
      B.add(texBox(.7,1.05,5.4,1), W, -7.2,.525,-21.7); B.add(texBox(.82,.06,5.5,1), X.travertine, -7.15,1.08,-21.7); B.box(.02,.7,5.2, M.warm, -6.82,.55,-21.7); B.box(.03,.04,5.5, M.brass, -6.8,1.05,-21.7);
      label(g, 3.2,.5, (c2,Wd,H)=>{ text(c2,'PRIVATE SKIN SPA',Wd/2,H*.38,H*.34,'#ecd9ae',{f:F_EN,w:400,sp:H*.14}); text(c2,'VIP 전문 피부과',Wd/2,H*.84,H*.24,'#d8c8a8',{sp:H*.1}); }, LX+.18, 2.6, -21.7, PI/2, 1536);
      kTableLamp(g, B, -7.2,1.1,-23.6); kTableLamp(g, B, -7.2,1.1,-19.8); diffuser(-7.2,1.11,-21.7); bowl(-7.2,-22.7,1.1); pool(g, -6.4,-21.7, 2.4,6.0, '#ffe0b8', .3);
      /* 소파 자리 북쪽 · 남쪽 */
      sofaSet(3.15,-33.4, -PI/2, 4.0, 1.5,-33.4, X.boucle, .6);
      kArmchair(B, -.9,-35.4, facing(-.9,-35.4,1.5,-33.4), X.leather); kArmchair(B, -.9,-31.4, facing(-.9,-31.4,1.5,-33.4), X.velvetSand); woodChair(1.5,-36.1,1.5,-33.4);
      sofaSet(3.15,-22.6, -PI/2, 3.8, 1.5,-22.6, X.boucle, .55);
      kArmchair(B, -.9,-24.2, facing(-.9,-24.2,1.5,-22.6), X.velvetSand); kArmchair(B, -.9,-21.0, facing(-.9,-21.0,1.5,-22.6), X.leather); woodChair(1.5,-19.7,1.5,-22.6);
      for (const [px,pz] of [[3.15,-36.0],[3.15,-30.9],[3.15,-25.2],[3.15,-19.4]]) kFloorLamp(g, B, px,pz, 1.5);
      kChandelier(g, 0.4,-33.4, h, [{ r:1.3, dy:.4, n:12 },{ r:.9, dy:.6, n:8 },{ r:.5, dy:.8, n:5 }], 6);
      kChandelier(g, 0.4,-22.6, h, [{ r:1.3, dy:.4, n:12 },{ r:.9, dy:.6, n:8 },{ r:.5, dy:.8, n:5 }], 6);
      kChandelier(g,-3.8,CZ-.5, h, [{ r:.9, dy:.4, n:10 },{ r:.55, dy:.6, n:6 }], 5);
      /* 벽: 북·남 콘솔 + 액자, 동쪽 벽 액자 */
      for (const [wz,sd,ry] of [[z0,1,0],[z1,-1,PI]]){
        B.add(texBox(3.4,.85,.45,1), W, -1.0,.425,wz+sd*.3); B.add(texBox(3.5,.05,.5,1), X.travertine, -1.0,.875,wz+sd*.3);
        put(B, cyl(.1,.07,.4,16), X.ceramic, -2.0,1.1,wz+sd*.3); for (let k=0;k<7;k++){ const a = k/7*TAU; put(B, sph(.07,1,.9,1,8), k%2 ? X.linen : X.velvetWine, -2.0+Math.cos(a)*.1,1.38+(k%3)*.03,wz+sd*.3+Math.sin(a)*.1); }
        kTableLamp(g, B, 0.1,.9,wz+sd*.3); diffuser(-1.0,.9,wz+sd*.3);
        kPaint(g, -3.7, 2.2, wz+sd*.09, ry, 1.4, 1.0, 0); kPaint(g, 2.0, 2.2, wz+sd*.09, ry, 1.4, 1.0, 2);
      }
      kArt(g, I, 0, -1.0, 2.4, z0+.1, 0, 1.6, 1.1); kArt(g, I, 1, -1.0, 2.4, z1-.1, PI, 1.6, 1.1);
      kPaint(g, x1-.09, 2.4, -35.0, -PI/2, 1.3, 1.0, 1); kPaint(g, x1-.09, 2.4, -21.0, -PI/2, 1.3, 1.0, 3);
      for (const [px,pz,k,kind] of [[3.0,-37.2,1.5,'palm'],[3.0,-19.0,1.5,'ficus'],[-7.0,-37.2,1.4,'ficus'],[-7.2,-29.3,1.2,'palm'],[3.1,-29.6,1.2,'ficus'],[3.1,-26.4,1.2,'palm'],[-7.2,-25.0,1.2,'ficus'],[-4.5,-37.2,1.1,'palm'],[-4.5,-19.0,1.1,'ficus']]) kPlant(g, px,pz, k, kind, X.potBlack);
      for (const z of [-37.5,-30.0,-24.6,-18.8]) sconce(LX-.0+.12, 2.2, z, 1, 0);
      sconce(x1-.12,2.5,-31.0,-1,0); sconce(x1-.12,2.5,-25.0,-1,0);

      /* ══════ 복도 (z -28.4 ~ -25.6): 러너, 벽등, 액자 ══════ */
      B.add(texBox(22.0,.012,2.0,1.6), X.brownLinenDark, -19.4,.01,CZ);
      for (const x of [-9.8,-16.4,-20.6]) { sconce(x, 2.3, ZSW-.12, 0, -1); }
      for (const x of [-9.5,-17.8,-25.0,-30.0]) sconce(x, 2.3, ZNW+.12, 0, 1);
      kPaint(g, -17.9, 2.2, ZSW-.1, PI, 1.2, .9, 3); kPaint(g, -24.0, 2.2, ZSW-.1, PI, 1.2, .9, 1);
      slatsX(x0+.1, 1, -28.4, -25.6, .1, 3.4); kArt(g, I, 3, x0+.2, 1.9, CZ, PI/2, 1.1, 1.5);
      wash(g, x0+.6,1.9,CZ, 3.4,3.4, PI/2, '#ffd9a8', .3);
      for (const x of [-12.0,-21.0,-29.5]) kChandelier(g, x, CZ, h, [{ r:.5, dy:.4, n:8 },{ r:.28, dy:.6, n:4 }], 3);
      pool(g, -19.4,CZ, 22,2.6, '#ffd9a8', .22);

      /* ══════ 프라이빗 대기실 (복도 북쪽, x -31 ~ -8.4, z -38 ~ -28.6) ══════ */
      B.add(texBox(6.0,.012,4.4,1.6), X.carpetGrey, -11.5,.008,-33.4); B.add(texBox(7.0,.012,4.6,1.6), X.brownLinenDark, -20.0,.008,-33.4); B.add(texBox(6.0,.012,4.4,1.6), X.carpetGrey, -27.0,.008,-33.4);
      /* 동쪽: 로비 벽 쪽 소파 */
      sofaSet(-9.0,-33.4, -PI/2, 3.6, -11.2,-33.4, X.velvetSand, .5);
      kArmchair(B, -12.9,-35.1, facing(-12.9,-35.1,-11.2,-33.4), X.leather); kArmchair(B, -12.9,-31.7, facing(-12.9,-31.7,-11.2,-33.4), X.leatherCream);
      /* 가운데: 큰 벨벳 소파 셋과 낮은 탁자 */
      kSofa(B, -20.0,-31.0, 0, 3.0, 1.0, X.boucle, { back:.5 }); kSofa(B, -20.0,-36.0, PI, 3.0, 1.0, X.velvetGreen, { back:.5 });
      kSofa(B, -23.3,-33.5, PI/2, 2.6, 1.0, X.leatherCream, { back:.5 }); kTableRect(B, -20.0,-33.5, 1.6,.9, 0, { h:.4, top:M.marbleDark, leg:M.brass }); teaSet(-20.4,.4,-33.5); diffuser(-19.5,.4,-33.5); bowl(-20.0,-33.5,.4);
      for (const dxp of [-.9,.9]) kPillow(B, -20.0+dxp,.7,-31.35, 0, .44,.44, dxp>0 ? X.brownLinen : X.velvetMustard, -.18);
      /* 서쪽: 책장 코너 */
      kShelf(g, B, x0+.3, 0, -33.4, 6.2, 3.1, .36, 6, W, ['books','vases','books','cups'], PI/2);
      kArmchair(B, -27.4,-35.2, facing(-27.4,-35.2,-27.4,-32.6), X.leather); kArmchair(B, -27.4,-31.4, facing(-27.4,-31.4,-27.4,-34.0), X.velvetSand); kTable(B, -27.4,-33.3, { r:.36, h:.46, top:M.brass, base:DKX() });
      /* 북쪽 벽: 티·아로마 바 + 액자 */
      B.add(texBox(7.0,.95,.62,1), W, -16.0,.475,z0+.5); B.add(texBox(7.1,.05,.72,1), X.travertine, -16.0,.98,z0+.5); B.box(6.8,.02,.02, M.warm, -16.0,.12,z0+.82);
      kShelf(g, B, -16.0, 1.3, z0+.22, 6.8, 2.0, .3, 3, W, ['cups','vases','cups'], 0); wash(g, -16.0,2.2,z0+.5, 7.4,3.0, 0, '#ffc78a', .26);
      for (let k=0;k<4;k++){ teaSet(-18.5+k*1.7,1.005,z0+.5); }
      for (const x of [-17.2,-15.0,-13.0]) diffuser(x,1.005,z0+.35);
      for (let k=0;k<5;k++) kStool(B, -18.6+k*1.2, -36.2, { seat:LB });
      kPaint(g, -9.7, 2.4, z0+.09, 0, 1.2, 1.5, 1); kPaint(g, -24.0, 2.4, z0+.09, 0, 1.6, 1.1, 2); kArt(g, I, 2, -28.5, 2.2, z0+.1, 0, 1.4, 1.0);
      for (const [px,pz,k,kind] of [[-9.0,-37.2,1.4,'palm'],[-9.0,-29.4,1.3,'ficus'],[-30.0,-37.3,1.5,'ficus'],[-30.0,-29.3,1.4,'palm'],[-15.5,-29.3,1.2,'palm'],[-24.0,-29.3,1.2,'ficus'],[-12.8,-37.3,1.1,'ficus']]) kPlant(g, px,pz, k, kind, X.potBlack);
      for (const [px,pz] of [[-11.9,-37.2],[-22.4,-29.6],[-25.4,-37.2]]) kFloorLamp(g, B, px,pz, 1.6);
      kChandelier(g, -11.2,-33.4, h, [{ r:.9, dy:.4, n:10 },{ r:.55, dy:.6, n:6 }], 5);
      kChandelier(g, -20.0,-33.5, h, [{ r:1.3, dy:.4, n:12 },{ r:.9, dy:.6, n:8 },{ r:.5, dy:.8, n:5 }], 6);
      kChandelier(g, -27.0,-33.4, h, [{ r:.9, dy:.4, n:10 },{ r:.55, dy:.6, n:6 }], 5);
      pool(g, -20.0,-33.4, 22,8.6, '#ffc78a', .2);

      /* ══════ 시술실 A (x -15 ~ -8.3) ══════ */
      { const r = rooms[0], c = r.c, zf = z1; B.add(texBox(6.0,.012,5.6,1.6), X.carpetGrey, c,.008,-22.0);
        vanity(c, 5.2, zf, -1); bed(c+.3,-22.4, PI/2); pool(g, c+.3,-22.4, 3.6,3.8, '#ffd29a', .4);
        const lamp = new THREE.Group(); lamp.position.set(c+.3,2.9,-22.4); g.add(lamp); mesh(lamp, cyl(.32,.32,.05,28), M.chrome); mesh(lamp, cyl(.27,.27,.01,28), M.white, 0,-.03,0); halo(g, c+.3,2.8,-22.4, 1.1, '#ffe3bf', .22);
        woodChair(c+2.6,-23.2, c+.3,-22.4); woodChair(c+2.6,-21.6, c+.3,-22.4); kTable(B, c+3.0,-22.4, { r:.26, h:.5, top:W, base:M.blackMetal }); bowl(c+3.0,-22.4,.5);
        kPlant(g, c-2.9,-24.4, 1.2, 'palm', X.potBlack); kPlant(g, c+3.0,-19.2, 1.0, 'ficus', X.potBlack);
        slatsX(r.xa+.08, 1, -25.2, -18.4, .1, 3.4); kPaint(g, c, 2.5, ZSW+.19, 0, 1.4, .9, 1);
        pool(g, c,-22.0, 6.4,6.0, '#ffd9a8', .24); kChandelier(g, c, -21.0, h, [{ r:.55, dy:.4, n:8 },{ r:.3, dy:.6, n:4 }], 3); }
      /* ══════ 시술실 B (x -22 ~ -15.2) ══════ */
      { const r = rooms[1], c = r.c; B.add(texBox(6.0,.012,5.6,1.6), X.carpetGrey, c,.008,-22.0);
        vanity(c, 5.2, z1, -1); bed(c-.5,-23.6, PI/2); bed(c-.5,-21.2, PI/2, X.brownLinenDark);
        kCurtain(B, c-1.6,-22.4, PI/2, 3.8, 0, 2.8, X.brownLinenDark);
        woodChair(c+2.4,-23.4, c-.5,-23.0); woodChair(c+2.4,-21.4, c-.5,-21.6); kTable(B, c+2.9,-22.4, { r:.26, h:.5, top:W, base:M.blackMetal }); teaSet(c+2.9,.5,-22.4);
        kPlant(g, c+3.0,-19.2, 1.1, 'palm', X.potBlack); kPlant(g, c-3.0,-24.4, 1.0, 'ficus', X.potBlack); kPaint(g, c, 2.5, ZSW+.19, 0, 1.4, .9, 3);
        pool(g, c,-22.0, 6.4,6.0, '#ffd9a8', .24); kChandelier(g, c, -21.0, h, [{ r:.55, dy:.4, n:8 },{ r:.3, dy:.6, n:4 }], 3); }
      /* ══════ VIP 회복실 (x -31 ~ -22.2) ══════ */
      { const r = rooms[2], c = r.c; B.add(texBox(7.4,.012,5.6,1.6), X.carpetGrey, c,.008,-22.0);
        bed(c+.5,-23.4, PI/2, X.brownLinenDark); bed(c+.5,-21.2, PI/2, X.brownLinen); kTable(B, c+.5,-22.3, { r:.28, h:.5, top:W, base:M.brass }); teaSet(c+.5,.5,-22.3); diffuser(c+.7,.5,-22.2);
        kWindow(g, x0+.06, 2.0, -22.0, 4.6, 1.8, PI/2, 'day'); kSofa(B, x0+.8,-22.0, PI/2, 3.6, .8, X.boucle, { back:.4 });
        slatsZ(z1, -1, c-3.0, c+3.0, .1, 3.4); kPaint(g, c, 2.5, ZSW+.19, 0, 1.4, .9, 0);
        kFloorLamp(g, B, c+3.4,-24.5, 1.6); kFloorLamp(g, B, c+3.4,-19.4, 1.6); kPlant(g, c+3.0,-22.3, 1.2, 'ficus', X.potBlack);
        pool(g, c,-22.0, 8,6, '#ffd9a8', .26); kChandelier(g, c, -22.0, h, [{ r:.7, dy:.4, n:10 },{ r:.4, dy:.6, n:5 }], 4); }
      B.flush(g);
    }
  };
  function DKX(){ return M.blackMetal; }
})();
