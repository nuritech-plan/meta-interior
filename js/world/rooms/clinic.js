'use strict';
/* 2번 쇼룸: VIP 프라이빗 스킨 스파 — 짙은 브라운 패브릭 벽, 다크 월넛 마루, 슬랫 벽, 돌 화장대와 거울, 브라운 시술 베드.
   배치: 동쪽에 아담한 로비(접수대·소파·샹들리에). 복도 입구는 로비 북서쪽 모서리에 있고 슬랫 가림벽 뒤라서 입구에서는 보이지 않는다.
   복도(z -33.6)는 서쪽으로 길게 이어진다. 복도 오른쪽(북)에는 혼자 쓰는 작은 대기실 여섯 칸, 왼쪽(남)에는 시술실 셋과 VIP 회복실. */
(() => {
  const I = 2, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z;
  const D = 2.0, ZNL = -35.0;                                                                   // 복도·시술실·대기실을 로비 쪽(남쪽)으로 D만큼 옮겨 대기실을 뒤로 깊게 만든다. ZNL = 로비 북쪽 벽
  const LX = -4.0, CZ = -33.6+D, ZN = -35.0+D, ZS = -32.2+D, RB = -24.6+D, LS = -22.0, SCR = -30.0;   // 로비 서쪽 벽 · 복도 중심 · 복도 북/남쪽 벽 · 방 뒷벽 · 로비 남쪽 벽 · 가림벽
  const PS = (-38.4 - ZN) / 3.4 * -1;                                 // 대기실 깊이 배율 (옛 깊이 3.4m 기준)
  const Pz = v => -38.4 + (v + 38.4) * PS;                            // 옛 대기실 z 좌표 → 깊어진 대기실 z 좌표 (뒷벽 기준으로 늘린다)   // 로비 서쪽 벽 · 복도 중심 · 복도 북/남쪽 벽 · 방 뒷벽 · 로비 남쪽 벽 · 가림벽
  const HH = h-.12, YC = .1+HH/2;                                   // 벽 덮개: 바닥 가까이부터 천장 바로 아래까지 (위에 어두운 띠가 남지 않게)
  const E = [-4.0, -10.7, -17.4, -24.1, x0];                        // 시술실 경계
  const rooms = [ { n:'시술실 A', c:-7.35 }, { n:'시술실 B', c:-14.05 }, { n:'시술실 C', c:-20.75 }, { n:'VIP 회복실', c:-27.55 } ];
  const PE = [-4.0, -9.0, -13.4, -17.8, -22.2, -26.6, x0];          // 대기실 칸 경계
  const pods = []; for (let i=0;i<6;i++) pods.push((PE[i]+PE[i+1])/2);
  /* 대기실마다 색 테마가 다르다 (분위기는 같은 브라운 스파) */
  /* 재질은 방을 지을 때(build) 만들어지므로, 색 테마는 그때 불러온다. 파일을 읽는 시점에 쓰면 모두 비어 있어 벽·소파가 하얗게 나온다 */
  const THEME_NM = ['샌드','포레스트','와인','미드나잇','앰버','차콜'];
  const makeThemes = () => [
    { nm:'샌드',     wall:X.brownLinen,   rug:X.carpetGrey,     sofa:X.velvetSand,   acc:X.velvetMustard, glow:'#ffd9a8' },
    { nm:'포레스트', wall:X.velvetGreen,  rug:X.brownLinenDark, sofa:X.leatherCream, acc:X.velvetSand,    glow:'#e6efc4' },
    { nm:'와인',     wall:X.velvetWine,   rug:X.carpetGrey,     sofa:X.leatherBlack, acc:X.velvetMustard, glow:'#ffc6a8' },
    { nm:'미드나잇', wall:X.velvetNavy,   rug:X.chevronGrey,    sofa:X.boucle,       acc:X.leatherCream,  glow:'#d4dcff' },
    { nm:'앰버',     wall:X.velvetMustard,rug:X.brownLinenDark, sofa:X.leather,      acc:X.leatherCream,  glow:'#ffcf8a' },
    { nm:'차콜',     wall:X.tweedDark,    rug:X.carpetGrey,     sofa:X.leatherBlack, acc:X.leatherOrange, glow:'#ffe0c8' }
  ];
  /* 관람 지점: 방·대기실마다 하나. 복도를 따라 동쪽에서 서쪽 순서로 (대기실은 복도 북쪽 가까이에서 북쪽을, 방은 남쪽 가까이에서 남쪽을 본다) */
  const spots = pods.map((c,k) => ({ x:c, name:'대기실 '+(k+1)+' · '+THEME_NM[k], cam:[c, CZ-.8, 0], lt:[[c,3.4,Pz(-36.5),0,5.0,9],[c,2.8,CZ,1,2.4,6],[c-.9,2.6,Pz(-37.2),2,2.2,6],[c+.9,2.6,Pz(-37.2),3,2.2,6]] }))
    .concat(rooms.map(r => ({ x:r.c, name:r.n, cam:[r.c, CZ+.4, 180], lt:[[r.c,3.4,-30.0+D,0,7.0,11],[r.c-1.9,3.0,-27.4+D,1,4.5,8],[r.c+1.9,3.0,-27.4+D,2,4.5,8],[r.c,3.0,CZ,3,2.5,7]] }))).sort((p,q) => q.x - p.x);
  HALLS[I] = {
    en:'PRIVATE SKIN SPA', name:'VIP 피부과 쇼룸',
    stops:[ { name:'피부과 로비', cam:[2.5, dz, 90] }, ...spots.map(p => ({ name:p.name, cam:p.cam, lt:p.lt })) ],
    /* 정차 지점 사이 직행 길: 로비에서는 가림벽을 돌아 복도로, 그다음은 복도(z -33.6)를 따라 걷는다 */
    direct(j,k){
      if (j >= k) return null;
      const S = this.stops, px = i => S[i].cam[0], yw = i => S[i].cam[2];
      if (j === 0) return [[2.5,dz,90],[1.3,-29.4,45],[.5,-31.6,45],[-1.7,CZ,90],[-5.6,CZ,90],[px(k)+1.2,CZ,90],S[k].cam];
      return [S[j].cam,[px(j)-1.0,CZ,90],[px(k)+1.0,CZ,90],S[k].cam];
    },
    exit:[[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.5,dz,90]],
    facade:{ mat:() => M.walnutDark, trim:() => M.brass, tag:'SKIN SPA', tagKr:'VIP 피부과' },
    build(g){
      const themes = makeThemes();
      /* 대기실·시술실 조명: 다른 파일(lights.js, paths.js)에 기대지 않고 여기서 직접 정한다 */
      { const COL = ['#ffc890','#ffd2a0','#ffbf88','#ffd9b0'], base = HALL_FIRST[I];
        HALLS[I].stops.forEach((st,j) => { const L = typeof LIGHTS !== 'undefined' && LIGHTS[base+j]; if (st.lt && L){ L.l = st.lt.map(q => [q[0],q[1],q[2],COL[q[3]],q[4],q[5]]); L.hemi = .5; L.exp = 1.0; } }); }
      const B = new Batch(), W = M.walnutDark, WL = M.walnut, LB = X.leatherBlack;
      roomShell(g, B, I, { floor:X.herringboneDark, floorTile:3, wall:X.suede, ceil:M.ceilDark, base:W });
      cove(g, B, I, M.warm, .2, h-.08);
      /* ── 벽 ── */
      partition(B, X.suede, [LX,ZNL],[LX,LS], { t:.2, h, open:[{ c:CZ, w:2.6, h:3.3 }], frame:M.brass });                               // 로비 서쪽 벽 (복도 입구)
      partition(B, X.suede, [LX,LS],[x1,LS], { t:.2, h });                                                                            // 로비 남쪽 벽
      partition(B, X.suede, [x0,ZN],[LX,ZN], { t:.2, h, open:pods.map(c => ({ c, w:2.6, h:h })) });
      partition(B, X.suede, [LX,ZNL],[x1,ZNL], { t:.2, h });                                                                          // 로비 북쪽 벽
      partition(B, X.suede, [LX,z0],[LX,ZNL], { t:.2, h });                                                                           // 첫 대기실 동쪽 벽                  // 복도 북쪽 = 1인 대기실 입구 (로비 북쪽 벽과 이어짐)
      partition(B, X.suede, [x0,ZS],[LX,ZS], { t:.2, h, open:rooms.map(r => ({ c:r.c, w:2.6, h:h })) });             // 복도 남쪽 = 방 문
      partition(B, X.suede, [x0,RB],[LX,RB], { t:.2, h });                                                                            // 방 뒷벽
      partition(B, X.suede, [LX,SCR],[-.2,SCR], { t:.2, h });                                                                         // 가림벽: 입구에서 복도 입구가 안 보인다
      for (let i=1;i<=3;i++) partition(B, X.suede, [E[i],ZS],[E[i],RB], { t:.16, h });
      for (let i=1;i<=5;i++) partition(B, X.suede, [PE[i],z0],[PE[i],ZN], { t:.16, h });
      B.box(.08,h,.32, M.brass, -.2,h/2,SCR);
      /* 문틀: 황동 기둥과 천장에 붙은 윗틀. 문 위를 가리는 벽은 없다 */
      for (const c of pods){ for (const sg of [-1,1]) B.box(.12,h,.26, M.brass, c+sg*1.36,h/2,ZN); B.box(2.84,.14,.26, M.brass, c,h-.07,ZN); }
      for (const r of rooms){ for (const sg of [-1,1]) B.box(.12,h,.26, M.brass, r.c+sg*1.36,h/2,ZS); B.box(2.84,.14,.26, M.brass, r.c,h-.07,ZS); }
      for (const r of rooms) label(g, 1.2,.22, (c2,Wd,H)=>text(c2,r.n,Wd/2,H/2,H*.55,'#ecd9ae',{sp:H*.12}), r.c+1.9, 1.7, ZS-.115, PI);   // 문 옆 이름판
      /* 조명 */
      for (let x=-29; x<-4.5; x+=2.4) downlight(g, B, x, CZ, h, '#ffd9a8', .3, .6);
      for (const x of [-2.6,-.4,1.8]) for (let z=-33.5; z<-22; z+=2.8) downlight(g, B, x, z, h, '#ffd9a8', .3, .65);
      for (const c of pods) for (const dx of [-1.0,1.0]) for (const zz of [z0+1.3, ZN-1.3]) downlight(g, B, c+dx, zz, h, '#ffd9a8', .26, .6);
      for (const r of rooms) for (const dx of [-1.9,0,1.9]) for (const zz of [-30.4+D,-27.0+D]) downlight(g, B, r.c+dx, zz, h, '#ffd9a8', .28, .6);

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


      /* ══════ 로비 (x -4 ~ 3.7, z -35 ~ -22): 접수대, 소파 두 자리, 화분, 액자, 샹들리에 ══════ */
      B.add(texBox(5.2,.012,4.6,1.6), X.carpetGrey, .6,.008,-24.2); B.add(texBox(5.2,.012,3.6,1.6), X.carpetGrey, 1.2,.008,-33.0);
      B.add(texBox(6.4,.012,2.4,1.6), X.brownLinenDark, -.2,.01,-28.0);
      /* 접수대 (서쪽 벽) */
      slatsX(LX+.1, 1, -30.2, -22.2, .1, h-.05); wash(g, LX+.5,1.8,-26.6, 8.0,3.4, PI/2, '#ffd9a8', .3);
      B.add(texBox(.7,1.05,5.4,1), W, -3.0,.525,-26.6); B.add(texBox(.82,.06,5.5,1), X.travertine, -2.95,1.08,-26.6); B.box(.02,.7,5.2, M.warm, -2.62,.55,-26.6); B.box(.03,.04,5.5, M.brass, -2.6,1.05,-26.6);
      label(g, 3.2,.5, (c2,Wd,H)=>{ text(c2,'PRIVATE SKIN SPA',Wd/2,H*.38,H*.34,'#ecd9ae',{f:F_EN,w:400,sp:H*.14}); text(c2,'VIP 전문 피부과',Wd/2,H*.84,H*.24,'#d8c8a8',{sp:H*.1}); }, LX+.18, 2.6, -26.6, PI/2, 1536);
      kTableLamp(g, B, -3.0,1.1,-28.4); kTableLamp(g, B, -3.0,1.1,-24.8); diffuser(-3.0,1.11,-26.6); bowl(-3.0,-25.7,1.1); pool(g, -2.2,-26.6, 2.4,6.0, '#ffe0b8', .3);
      /* 소파 자리: 남쪽 · 북쪽 알코브 (모두 가까이 모여 앉는다) */
      sofaSet(3.15,-24.2, -PI/2, 3.2, 1.7,-24.2, X.boucle, .55);
      kArmchair(B, .3,-25.6, facing(.3,-25.6,1.7,-24.2), X.velvetSand); kArmchair(B, .3,-22.9, facing(.3,-22.9,1.7,-24.2), X.leather);
      sofaSet(3.15,-33.0, -PI/2, 3.0, 1.8,-33.0, X.boucle, .55);
      kArmchair(B, .8,-34.2, facing(.8,-34.2,1.8,-33.0), X.leather);
      kChandelier(g, -.2,-27.0, h, [{ r:1.3, dy:.4, n:12 },{ r:.9, dy:.6, n:8 },{ r:.5, dy:.8, n:5 }], 6);
      kChandelier(g, 1.6,-24.2, h, [{ r:.8, dy:.4, n:10 },{ r:.5, dy:.6, n:6 }], 4);
      kChandelier(g, 1.8,-33.0, h, [{ r:.8, dy:.4, n:10 },{ r:.5, dy:.6, n:6 }], 4);
      pool(g, .8,-24.2, 5,4.4, '#ffc78a', .22); pool(g, 1.4,-33.0, 4.4,3.4, '#ffc78a', .22);
      /* 벽: 북·남 콘솔 + 액자 */
      for (const [wz,sd,ry,cx] of [[ZNL,1,0,-2.0],[LS,-1,PI,-2.1]]){
        B.add(texBox(2.4,.85,.45,1), W, cx,.425,wz+sd*.3); B.add(texBox(2.5,.05,.5,1), X.travertine, cx,.875,wz+sd*.3);
        put(B, cyl(.1,.07,.4,16), X.ceramic, cx-.6,1.1,wz+sd*.3); for (let k=0;k<7;k++){ const a = k/7*TAU; put(B, sph(.07,1,.9,1,8), k%2 ? X.linen : X.velvetWine, cx-.6+Math.cos(a)*.1,1.38+(k%3)*.03,wz+sd*.3+Math.sin(a)*.1); }
        kTableLamp(g, B, cx+.7,.9,wz+sd*.3); diffuser(cx,.9,wz+sd*.3);
        kPaint(g, 1.2, 2.3, wz+sd*.09, ry, 1.3, .95, wz < -30 ? 0 : 2);
      }
      kArt(g, I, 0, -1.0, 2.4, ZNL+.1, 0, 1.4, 1.0); kArt(g, I, 1, -1.0, 2.4, LS-.1, PI, 1.4, 1.0);
      kPaint(g, x1-.09, 2.5, -24.2, -PI/2, 1.6, 1.1, 2); kPaint(g, x1-.09, 2.5, -33.0, -PI/2, 1.4, 1.0, 1);
      for (const [px,pz,k,kind] of [[-3.3,-34.4,1.3,'palm'],[-3.4,-22.6,1.2,'ficus'],[-1.2,-30.2,1.3,'palm'],[3.2,-34.8,.9,'ficus'],[3.2,-22.5,.9,'palm']]) kPlant(g, px,pz, k, kind, X.potBlack);
      kFloorLamp(g, B, 3.2,-30.2, 1.5);
      sconce(LX+.12, 2.2, -22.9, 1, 0); sconce(x1-.12,2.5,-30.2,-1,0); sconce(x1-.12,2.5,-26.2,-1,0); sconce(x1-.12,2.5,-34.3,-1,0);

      /* ══════ 복도 (z -35 ~ -32.2): 러너, 벽등, 액자 ══════ */
      B.add(texBox(27.0,.012,2.0,1.6), X.brownLinenDark, -17.5,.01,CZ);
      for (const x of [-9.0,-13.4,-22.2,-26.6]) sconce(x, 2.3, ZN+.12, 0, 1);
      for (const x of [-10.7,-17.4,-24.1]) kPaint(g, x, 2.3, ZS-.1, PI, 1.4, .9, ((x*-7)|0)%4);
      slatsX(x0+.1, 1, CZ-1.3, CZ+1.3, .1, h-.05); kArt(g, I, 3, x0+.2, 1.9, CZ, PI/2, 1.1, 1.5);
      wash(g, x0+.6,1.9,CZ, 3.4,3.4, PI/2, '#ffd9a8', .3);
      for (const x of [-9.0,-17.8,-24.4,-29.8]) kChandelier(g, x, CZ, h, [{ r:.5, dy:.4, n:8 },{ r:.28, dy:.6, n:4 }], 3);
      pool(g, -17.5,CZ, 27,2.6, '#ffd9a8', .22);

      /* ══════ 1인 프라이빗 대기실 여섯 칸 (복도 북쪽, z -38 ~ -35): 혼자 조용히 쉬는 작은 방, 칸마다 색 테마와 가구 배치가 다르다 ══════ */
      pods.forEach((c,k) => {
        const T = themes[k], w = PE[k]-PE[k+1], zb = z0+.55;
        /* 벽 덮개(테마 색): 뒷벽 + 양옆 칸막이 */
        if (k !== 1) B.add(texBox(w-.2,HH,.05,1.6), T.wall, c,YC,z0+.03);
        B.add(texBox(.05,HH,ZN-z0-.1,1.6), T.wall, PE[k]-.1,YC,(z0+ZN)/2); B.add(texBox(.05,HH,ZN-z0-.1,1.6), T.wall, PE[k+1]+.1,YC,(z0+ZN)/2);
        B.box(w-.2,.03,.05, M.brass, c,h-.05,z0+.06); B.box(w-.2,.03,.05, M.brass, c,.12,z0+.06);
        B.add(texBox(w-.5,.012,ZN-z0-.9,1.6), T.rug, c,.01,(z0+ZN)/2-.2);
        kCurtain(B, c-1.0,ZN+.1, 0, .8, 0, 2.8, T.wall);
        pool(g, c,Pz(Pz(-36.5)), 3.6,3.8, T.glow, .12);
        if (k % 2 === 0) kChandelier(g, c, Pz(-36.4), h, [{ r:.4+.05*(k/2), dy:.3, n:6+k }], 2); else kPendant(g, B, c, 2.5, Pz(-36.5), h, ['globe','dome','cone'][(k-1)/2], .22);
        if (k === 0){                                                                           // 샌드: 벽 소파 + 협탁
          kSofa(B, c, zb, 0, 2.3, .95, T.sofa, { back:.5 }); kPillow(B, c-.5,.7,zb-.1, 0, .4,.4, T.acc, -.18); kPillow(B, c+.6,.7,zb-.1, 0, .4,.4, X.brownLinen, -.18);
          kTable(B, c+1.65,Pz(-37.0), { r:.26, h:.5, top:M.brass, base:DKX() }); teaSet(c+1.65,.5,Pz(-37.0)); diffuser(c+1.8,.5,Pz(-36.9));
          kFloorLamp(g, B, c-1.95,Pz(-37.5), 1.5, { color:T.glow }); kPlant(g, c+2.0,Pz(-35.7), .9, 'ficus', X.potBlack); kPaint(g, c, 2.5, z0+.09, 0, 1.3, .85, 0);
        } else if (k === 1){                                                                    // 포레스트: 창 + 마주 보는 안락의자 둘
          kWindow(g, c, 2.0, z0+.05, 2.2, 1.8, 0, 'night');
          kTable(B, c,Pz(-36.9), { r:.3, h:.46, top:M.brass, base:DKX() }); teaSet(c,.46,Pz(-36.9));
          kArmchair(B, c-1.35,Pz(-37.1), facing(c-1.35,Pz(-37.1),c,Pz(-36.7)), T.sofa); kArmchair(B, c+1.35,Pz(-37.1), facing(c+1.35,Pz(-37.1),c,Pz(-36.7)), T.sofa);
          kPlant(g, c-1.9,Pz(-35.7), 1.1, 'palm', X.potBlack); kPlant(g, c+1.9,Pz(-35.7), 1.0, 'ficus', X.potBlack);
        } else if (k === 2){                                                                    // 와인: 서쪽 벽 소파 + 맞은편 안락의자 + 작품
          kSofa(B, c-1.65,Pz(-36.5), PI/2, 2.2, .95, T.sofa, { back:.5 }); kPillow(B, c-1.5,.7,Pz(-36.0), PI/2, .4,.4, T.acc, -.18);
          kArmchair(B, c+1.5,Pz(-36.9), facing(c+1.5,Pz(-36.9),c-.3,Pz(-36.9)), X.velvetSand); kTable(B, c-.2,Pz(-36.9), { r:.28, h:.44, top:M.brass, base:DKX() }); teaSet(c-.2,.44,Pz(-36.9));
          kArt(g, I, 2, c, 2.5, z0+.1, 0, 1.4, 1.0); kFloorLamp(g, B, c+1.9,Pz(-37.6), 1.5, { color:T.glow }); kPlant(g, c-1.9,Pz(-35.6), .9, 'palm', X.potBlack);
        } else if (k === 3){                                                                    // 미드나잇: 긴 소파 + 스툴 둘
          kSofa(B, c, zb, 0, 3.2, .95, T.sofa, { back:.5 }); kPillow(B, c-1.0,.7,zb-.1, 0, .4,.4, T.acc, -.18); kPillow(B, c+1.0,.7,zb-.1, 0, .4,.4, X.velvetWine, -.18);
          kTable(B, c,Pz(-36.3), { r:.3, h:.4, top:M.marbleDark, base:M.brass }); teaSet(c,.4,Pz(-36.3)); kStool(B, c-.75,Pz(-36.25), { h:.42, seat:X.leatherBlack }); kStool(B, c+.75,Pz(-36.25), { h:.42, seat:X.leatherBlack });
          kPaint(g, c, 2.5, z0+.09, 0, 1.5, .85, 3); kPlant(g, c-1.9,Pz(-35.7), 1.0, 'snake', X.potBlack);
        } else if (k === 4){                                                                    // 앰버: ㄱ자 소파
          kSofa(B, c-.9,zb, 0, 2.0, .95, T.sofa, { back:.5 }); kSofa(B, c+1.7,Pz(-36.6), -PI/2, 1.8, .95, T.sofa, { back:.5 });
          kPillow(B, c-1.4,.7,zb-.1, 0, .4,.4, T.acc, -.18); kTable(B, c+.2,Pz(-36.5), { r:.3, h:.4, top:M.brass, base:DKX() }); teaSet(c+.2,.4,Pz(-36.5)); bowl(c-.4,Pz(-36.1),.0);
          kFloorLamp(g, B, c-1.95,Pz(-37.5), 1.5, { color:T.glow }); kPaint(g, c-.5, 2.5, z0+.09, 0, 1.3, .85, 1);
        } else {                                                                                // 차콜: 책장 사이 라운지 체어 + 오토만
          kShelf(g, B, c-1.45, 0, z0+.2, 1.2, 2.6, .3, 5, WL, ['books','vases'], 0); kShelf(g, B, c+1.45, 0, z0+.2, 1.2, 2.6, .3, 5, WL, ['books','cups'], 0);
          kArmchair(B, c,Pz(-37.05), 0, T.sofa); kTable(B, c,Pz(-36.0), { r:.28, h:.38, top:LB, base:M.brass });
          kFloorLamp(g, B, c+1.9,Pz(-35.7), 1.5, { color:T.glow }); kPlant(g, c-1.9,Pz(-35.7), 1.0, 'ficus', X.potBlack);
        }
      });

      /* ══════ 시술실 (복도 남쪽, z -32.2 ~ -24.6) ══════ */
      /* 방마다 색 테마가 다르다: 벽 덮개(뒷벽·앞벽·동쪽 벽), 침대 천, 러그 */
      const rth = [ { wall:X.velvetSand,  bed:X.brownLinenDark, rug:X.carpetGrey },
                    { wall:X.velvetGreen, bed:X.leatherCream,   rug:X.brownLinenDark },
                    { wall:X.velvetWine,  bed:X.leatherBlack,    rug:X.carpetGrey },
                    { wall:X.velvetNavy,  bed:X.velvetSand,      rug:X.chevronGrey } ];
      rooms.forEach((r,i) => { const T = rth[i], c = r.c, ww = E[i]-E[i+1];
        B.add(texBox(ww-.2,HH,.05,1.6), T.wall, c,YC,RB-.13); B.add(texBox(.05,HH,RB-ZS-.2,1.6), T.wall, E[i]-.14,YC,(ZS+RB)/2);
        for (const sg of [-1,1]) B.add(texBox((ww-2.6)/2-.1,HH,.05,1.6), T.wall, c+sg*(1.3+(ww-2.6)/4),YC,ZS+.13);
        B.box(ww-.2,.03,.05, M.brass, c,h-.05,RB-.14); B.box(ww-.2,.03,.05, M.brass, c,.12,RB-.14); });
      const OZ = -6.4+D, Z = v => v + OZ;
      const lampDisc = (x,z) => { const lamp = new THREE.Group(); lamp.position.set(x,2.9,z); g.add(lamp); mesh(lamp, cyl(.32,.32,.05,28), M.chrome); mesh(lamp, cyl(.27,.27,.01,28), M.white, 0,-.03,0); halo(g, x,2.8,z, 1.1, '#ffe3bf', .22); put(B, cyl(.012,.012,h-2.9,6), M.brass, x,(2.9+h)/2,z); };
      { const r = rooms[0], c = r.c; B.add(texBox(6.0,.012,5.6,1.6), rth[0].rug, c,.008,Z(-22.0));
        vanity(c, 5.4, RB, -1); bed(c+.3,Z(-22.4), PI/2, rth[0].bed); pool(g, c+.3,Z(-22.4), 3.6,3.8, '#ffd29a', .4); lampDisc(c+.3,Z(-22.4));
        woodChair(c+2.6,Z(-23.2), c+.3,Z(-22.4)); woodChair(c+2.6,Z(-21.6), c+.3,Z(-22.4)); kTable(B, c+3.0,Z(-22.4), { r:.26, h:.5, top:W, base:M.blackMetal }); bowl(c+3.0,Z(-22.4),.5);
        kPlant(g, c-2.9,Z(-24.4), 1.2, 'palm', X.potBlack); kPlant(g, c+3.0,Z(-19.2)-.5, 1.0, 'ficus', X.potBlack);
        slatsX(E[1]+.08, 1, Z(-25.2), Z(-18.4), .1, h-.05); kPaint(g, c-2.3, 2.5, ZS+.19, 0, 1.2, .85, 1); kPaint(g, c+2.3, 2.5, ZS+.19, 0, 1.2, .85, 1);
        pool(g, c,Z(-22.0), 6.4,6.0, '#ffd9a8', .24); kChandelier(g, c, Z(-21.0), h, [{ r:.55, dy:.4, n:8 },{ r:.3, dy:.6, n:4 }], 3); }
      { const r = rooms[1], c = r.c; B.add(texBox(6.0,.012,5.6,1.6), rth[1].rug, c,.008,Z(-22.0));
        vanity(c, 5.4, RB, -1); bed(c-.5,Z(-23.6), PI/2, rth[1].bed); bed(c-.5,Z(-21.2), PI/2, rth[1].bed); lampDisc(c-.5,Z(-22.4));
        kCurtain(B, c-1.6,Z(-22.4), PI/2, 3.8, 0, 2.8, rth[1].wall);
        woodChair(c+2.4,Z(-23.4), c-.5,Z(-23.0)); woodChair(c+2.4,Z(-21.4), c-.5,Z(-21.6)); kTable(B, c+2.9,Z(-22.4), { r:.26, h:.5, top:W, base:M.blackMetal }); teaSet(c+2.9,.5,Z(-22.4));
        kPlant(g, c+3.0,Z(-19.2)-.5, 1.1, 'palm', X.potBlack); kPlant(g, c-3.0,Z(-24.4), 1.0, 'ficus', X.potBlack); kPaint(g, c-2.3, 2.5, ZS+.19, 0, 1.2, .85, 3); kPaint(g, c+2.3, 2.5, ZS+.19, 0, 1.2, .85, 3);
        slatsX(E[2]+.08, 1, Z(-25.2), Z(-18.4), .1, h-.05);
        pool(g, c,Z(-22.0), 6.4,6.0, '#ffd9a8', .24); kChandelier(g, c, Z(-21.0), h, [{ r:.55, dy:.4, n:8 },{ r:.3, dy:.6, n:4 }], 3); }
      { const r = rooms[2], c = r.c; B.add(texBox(6.0,.012,5.6,1.6), rth[2].rug, c,.008,Z(-22.0));
        vanity(c, 5.4, RB, -1); bed(c+.4,Z(-22.4), PI/2, rth[2].bed); lampDisc(c+.4,Z(-22.4));
        woodChair(c-2.4,Z(-23.4), c+.4,Z(-22.4)); woodChair(c-2.4,Z(-21.4), c+.4,Z(-22.4)); kTable(B, c-2.9,Z(-22.4), { r:.26, h:.5, top:M.brass, base:M.blackMetal }); teaSet(c-2.9,.5,Z(-22.4));
        kPlant(g, c+3.0,Z(-19.2)-.5, 1.1, 'ficus', X.potBlack); kPlant(g, c-3.0,Z(-24.4), 1.0, 'palm', X.potBlack); kPaint(g, c-2.3, 2.5, ZS+.19, 0, 1.2, .85, 2); kPaint(g, c+2.3, 2.5, ZS+.19, 0, 1.2, .85, 2);
        slatsX(E[3]+.08, 1, Z(-25.2), Z(-18.4), .1, h-.05);
        pool(g, c,Z(-22.0), 6.4,6.0, '#ffd9a8', .24); kChandelier(g, c, Z(-21.0), h, [{ r:.55, dy:.4, n:8 },{ r:.3, dy:.6, n:4 }], 3); }
      { const r = rooms[3], c = r.c; B.add(texBox(6.8,.012,5.6,1.6), rth[3].rug, c,.008,Z(-22.0));
        bed(c+.5,Z(-23.4), PI/2, rth[3].bed); bed(c+.5,Z(-21.2), PI/2, rth[3].bed); kTable(B, c+.5,Z(-22.3), { r:.28, h:.5, top:W, base:M.brass }); teaSet(c+.5,.5,Z(-22.3)); diffuser(c+.7,.5,Z(-22.2));
        kWindow(g, x0+.06, 2.0, Z(-22.0), 4.6, 1.8, PI/2, 'day'); kSofa(B, x0+.8,Z(-22.0), PI/2, 3.6, .8, X.boucle, { back:.4 });
        slatsZ(RB, -1, c-3.0, c+3.0, .1, h-.05); kPaint(g, c-2.3, 2.5, ZS+.19, 0, 1.2, .85, 0); kPaint(g, c+2.3, 2.5, ZS+.19, 0, 1.2, .85, 0);
        kFloorLamp(g, B, c+3.1,Z(-24.5), 1.6); kFloorLamp(g, B, c+3.1,Z(-19.4)-.5, 1.6); kPlant(g, c+2.9,Z(-22.3), 1.2, 'ficus', X.potBlack);
        pool(g, c,Z(-22.0), 8,6, '#ffd9a8', .26); kChandelier(g, c, Z(-22.0), h, [{ r:.7, dy:.4, n:10 },{ r:.4, dy:.6, n:5 }], 4); }
      B.flush(g);
    }
  };
  function DKX(){ return M.blackMetal; }
})();
