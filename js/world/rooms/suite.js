'use strict';
/* 4번 쇼룸: 5성급 호텔 스위트룸 (참고 사진: 격자 우물천장과 아치창이 있는 대형 거실, 은박 벽화 침실, 대리석 욕실)
   배치(위에서): 동쪽(문 쪽) 큰 거실·다이닝 / 서쪽 위쪽 침실 / 서쪽 아래쪽(안쪽) 욕실 / 동쪽 안쪽 드레싱룸.
   거실 남쪽 벽은 아치창 다섯 개, 서쪽 벽은 책장과 TV 장. 천장 높이 4.8m */
(() => {
  const I = 4, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z, WX = -7.0, BZ = -65.5, DZ = -70.2;
  const BED_Z = -59.7;
  HALLS[I] = {
    en:'HOTEL SUITE', name:'5성급 스위트룸 쇼룸',
    stops:[
      { name:'스위트 거실', cam:[2.5, dz, 90] },
      { name:'침실', room:true, cam:[-8.8, BED_Z, 90], link:[[2.5,dz,90],[1.6,-61.0,62],[-.4,-58.3,72],[-4.0,-58.3,85],[-6.0,-59.2,90],[-7.0,BED_Z,90],[-8.8,BED_Z,90]] },
      { name:'욕실', room:true, cam:[-9.2,-67.6, 0],  link:[[-8.8,BED_Z,90],[-8.9,-61.6,35],[-8.6,-63.6,10],[-8.5,-65.4,0],[-9.2,-67.6,0]] },
      { name:'샤워 · 세면', room:true, cam:[-8.4,-72.0, 88], link:[[-9.2,-67.6,0],[-8.9,-69.6,40],[-8.4,-72.0,88]] }
    ],
    exit:[[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.5,dz,90]],
    facade:{ mat:() => M.walnutDark, trim:() => M.brass, tag:'GRAND SUITE', tagKr:'5성급 스위트' },
    build(g){
      const B = new Batch(), lacq = X.lacquerWhite, wall = X.plasterWhite;
      roomShell(g, B, I, { floor:X.herringboneDark, floorTile:3, wall, ceil:M.plaster, base:M.walnutDark });
      cove(g, B, I, M.warm, .2, h-.08);
      /* 모양 만드는 도구: 아치(반원) 윗부분이 있는 판 */
      const mk = (geo, mat, x,y,z, ry=0) => { const m = mesh(g, geo, mat, x,y,z); m.rotation.y = ry; return m; };
      const ext = (pts, depth) => new THREE.ExtrudeGeometry(shapeFrom(pts), { depth, bevelEnabled:false });
      const arcPts = (cx, cy, r, a0, a1, n=18) => { const o = []; for (let i=0;i<=n;i++){ const a = lerp(a0,a1,i/n); o.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]); } return o; };
      /* 아치창 위쪽 벽(스팬드럴): 창 폭 w 의 반원 위 ~ 천장까지, 기둥 간격 pw */
      const spandrel = (pw, w, spring, top, depth) => ext([[-pw/2,spring],[-w/2,spring], ...arcPts(0,spring,w/2,PI,0).slice(1,-1), [w/2,spring],[pw/2,spring],[pw/2,top],[-pw/2,top]], depth);
      const archRing = (r, th, spring, depth) => ext([...arcPts(0,spring,r+th,0,PI), ...arcPts(0,spring,r,PI,0)], depth);
      const archBody = (w, hh) => { const r = w/2; return [[-r,0],[r,0],[r,hh-r], ...arcPts(0,hh-r,r,0,PI).slice(1,-1), [-r,hh-r]]; };
      const molding = std({ color:'#d6cfc2', roughness:.9 });
      const dusk = basic({ map:tex(viewCanvas(1536,656,'dusk')) }); dusk.toneMapped = false;

      /* 칸막이와 문 (문은 모두 높게) */
      partition(B, wall, [WX,z0],[WX,z1], { t:.2, h, open:[{ c:BED_Z, w:2.4, h:3.1 }], frame:M.brass });
      partition(B, wall, [x0,BZ],[WX,BZ], { t:.2, h, open:[{ c:-8.5, w:1.7, h:3.0 }], frame:M.brass });
      partition(B, wall, [WX,DZ],[x1,DZ], { t:.2, h, open:[{ c:-2.0, w:1.9, h:3.0 }], frame:M.brass });
      /* 방 입구 이동 버튼 */
      doorButton(g, I, WX+.115, 1.5, BED_Z+2.0, PI/2, '침실 들어가기', HALL_FIRST[I]+1, [WX, BED_Z]);
      doorButton(g, I, WX-.115, 1.5, BED_Z-1.9, -PI/2, '거실로', HALL_FIRST[I], [WX, BED_Z]);
      doorButton(g, I, -10.4, 1.5, BZ+.115, 0, '욕실 들어가기', HALL_FIRST[I]+2, [-8.5, BZ]);
      doorButton(g, I, -10.4, 1.5, BZ-.19, PI, '침실로', HALL_FIRST[I]+1, [-8.5, BZ]);

      /* ════════ 거실 (x WX~x1, z DZ~z1) ════════ */
      /* 격자 우물천장: 보 + 칸마다 가는 몰딩 */
      const XS = [WX,-4.8,-1.55,1.7,x1], ZS = [DZ,-66.8,-62.0,-57.2,z1];
      for (const z of ZS.slice(1,-1)) B.box(x1-WX, .4, .5, wall, (WX+x1)/2, h-.2, z);
      for (const x of XS.slice(1,-1)) B.box(.5, .4, z1-DZ, wall, x, h-.2, (DZ+z1)/2);
      for (const z of ZS.slice(1,-1)) B.box(x1-WX, .02, .04, M.warm, (WX+x1)/2, h-.41, z);
      for (let i=0;i<4;i++) for (let j=0;j<4;j++){
        const a = XS[i] + (i?.25:0) + .24, b = XS[i+1] - (i<3?.25:0) - .24, c = ZS[j] + (j?.25:0) + .24, d = ZS[j+1] - (j<3?.25:0) - .24, t = .05;
        B.box(b-a,.03,t, molding, (a+b)/2,h-.015,c); B.box(b-a,.03,t, molding, (a+b)/2,h-.015,d); B.box(t,.03,d-c, molding, a,h-.015,(c+d)/2); B.box(t,.03,d-c, molding, b,h-.015,(c+d)/2);
        if (i && i<3 && j && j<3) downlight(g, B, (a+b)/2, (c+d)/2, h-.01, '#ffe8c8', .3, .8);
      }
      /* 남쪽 벽: 아치창 다섯 개와 흰 기둥. 창 뒤로 해질녘 도시 */
      const WIN = { n:5, w:1.5, pitch:1.95, x:-5.9, sill:.5, spring:3.0 };
      plane(g, 10.3,4.4, dusk, -2.0,2.7,z1-.025, 0,PI,0);
      for (let i=0;i<WIN.n;i++){
        const cx = WIN.x + i*WIN.pitch, zz = z1-.17;
        put(B, spandrel(WIN.pitch, WIN.w, WIN.spring, h, .15), wall, cx,0,zz);
        put(B, archRing(WIN.w/2, .07, WIN.spring, .17), lacq, cx,0,z1-.18);
        for (const s of [-1,1]) B.box(.07,WIN.spring-WIN.sill,.17, lacq, cx+s*(WIN.w/2-.035), (WIN.spring+WIN.sill)/2, z1-.1);
        B.box(.035,WIN.spring+WIN.w/2-WIN.sill,.06, lacq, cx,(WIN.sill+WIN.spring+WIN.w/2)/2, z1-.1);
        B.box(WIN.w,.035,.06, lacq, cx,WIN.spring,z1-.1); B.box(WIN.w,.035,.06, lacq, cx,2.1,z1-.1);
        put(B, ext(arcPts(0,WIN.spring,WIN.w*.25,0,PI).concat(arcPts(0,WIN.spring,WIN.w*.25-.03,PI,0)), .05), lacq, cx,0,z1-.1);
        B.box(WIN.pitch,WIN.sill,.22, wall, cx,WIN.sill/2,z1-.11); B.box(WIN.w+.14,.045,.26, lacq, cx,WIN.sill+.0225,z1-.12);
      }
      for (let k=0;k<=WIN.n;k++){
        const bx = WIN.x - WIN.pitch/2 + k*WIN.pitch;
        B.box(.45,WIN.spring,.3, wall, bx,WIN.spring/2,z1-.17); B.box(.56,.14,.36, lacq, bx,.07,z1-.18); B.box(.56,.12,.36, lacq, bx,WIN.spring+.06,z1-.18);
      }
      B.box(10.0,.1,.3, lacq, -2.0,h-.05,z1-.16);
      pool(g, -2.0,z1-2.0, 9.6,3.6, '#ffb27a', .2); wash(g, -2.0,2.4,z1-.4, 9.6,3.2, PI, '#ffb98a', .16);
      /* 서쪽 벽: 호두나무 책장 + TV 장 + 낮은 장식장 */
      const sx = WX+.36;
      kShelf(g, B, sx, 0, -68.55, 2.8, 3.7, .42, 7, M.walnutDark, ['books','vases','books','cups'], PI/2);
      kShelf(g, B, sx, 0, -62.3, 2.2, 3.7, .42, 7, M.walnutDark, ['vases','books','books','bottles'], PI/2);
      B.add(texBox(.12,3.7,3.8,1), M.walnutDark, WX+.12,1.85,-65.4);
      B.box(.05,1.1,1.9, M.black, WX+.2,1.9,-65.4); B.box(.02,1.0,1.8, X.ceramicBlack, WX+.23,1.9,-65.4);
      B.add(texBox(.5,.6,3.4,1), M.walnutDark, WX+.35,.3,-65.4); B.box(.51,.025,3.4, M.brass, WX+.35,.61,-65.4);
      B.box(.02,.03,3.8, M.warm, WX+.2,3.66,-65.4); B.box(.02,.03,3.8, M.warm, WX+.2,.66,-65.4);
      wash(g, WX+.3,2.0,-65.4, 9.0,3.8, PI/2, '#ffd9a8', .24);
      /* 좌석: 러그 위에 트위드 소파(서쪽 TV 쪽을 봄), 검은 대리석 원탁, 주황 가죽 의자와 짠 의자 */
      B.add(texBox(5.4,.014,5.0,1.8), X.chevron, -2.4,.009,-63.0);
      kSofa(B, -.6,-63.0, -PI/2, 3.2, 1.0, X.tweed, { back:.5 });
      for (const [dzp,mat,sz] of [[-1.05,X.pillowGeo,.46],[-.4,X.velvetMustard,.44],[.4,X.velvetMustard,.44],[1.05,X.pillowGeo,.46]]) kPillow(B, -.28,.66,-63.0+dzp, -PI/2, sz,sz, mat, -.18);
      kTable(B, -3.0,-63.0, { r:.78, h:.42, top:M.marbleDark, base:M.brass });
      kArmchair(B, -3.0,-64.95, facing(-3.0,-64.95,-3.0,-63.0), X.tweedDark);
      kArmchair(B, -3.0,-61.05, facing(-3.0,-61.05,-3.0,-63.0), X.leatherOrange);
      /* 탁자 위 흰 작약 */
      put(B, cyl(.1,.14,.2,20), X.ceramicBlack, -3.0,.52,-63.0);
      for (let i=0;i<14;i++){ const a = i/14*TAU, r = rnd(.04,.2); put(B, sph(.07,1,.8,1,10), X.linen, -3.0+Math.cos(a)*r,.72+rnd(0,.12),-63.0+Math.sin(a)*r); }
      /* 소파 뒤 검은 콘솔 + 램프, 플로어 램프 */
      B.add(texBox(.45,.8,3.2,1), M.blackMetal, .45,.4,-63.0); B.box(.5,.03,3.24, M.gold, .45,.815,-63.0);
      kTableLamp(g, B, .45,.83,-64.3); kTableLamp(g, B, .45,.83,-61.7);
      kFloorLamp(g, B, .6,-60.2, 1.7); kFloorLamp(g, B, .6,-66.0, 1.7);
      /* 창가: 짠 의자 둘과 작은 대리석 탁자 */
      kArmchair(B, -4.9,-56.6, facing(-4.9,-56.6,-3.4,-56.0), X.tweed); kArmchair(B, -1.9,-56.6, facing(-1.9,-56.6,-3.4,-56.0), X.tweed);
      kTable(B, -3.45,-56.2, { r:.3, h:.5, top:M.marbleDark, base:M.brass });
      kPlant(g, 3.0,-55.1, 1.3, 'ficus'); kPlant(g, -6.3,-55.1, 1.2, 'palm');
      /* 다이닝: 대리석 상판 긴 식탁, 의자 여덟, 구슬 샹들리에 */
      kTableRect(B, -.2,-67.6, 3.4,1.1, 0, { h:.76, top:M.marbleWhite, leg:M.blackMetal });
      for (const cx of [-1.3,-.2,.9]){ kChair(B, cx,-68.62, 0, { seat:X.velvetSand, frame:M.blackMetal }); kChair(B, cx,-66.58, PI, { seat:X.velvetSand, frame:M.blackMetal }); }
      kChair(B, -2.05,-67.6, PI/2, { seat:X.velvetSand, frame:M.blackMetal }); kChair(B, 1.65,-67.6, -PI/2, { seat:X.velvetSand, frame:M.blackMetal });
      put(B, cyl(.08,.1,.28,16), X.ceramic, -.2,.9,-67.6); for (let i=0;i<9;i++){ const a = i/9*TAU, r = rnd(.03,.14); put(B, sph(.06,1,.8,1,10), X.linen, -.2+Math.cos(a)*r,1.08+rnd(0,.1),-67.6+Math.sin(a)*r); }
      put(B, cyl(.1,.1,.02,20), M.brass, -.2,h-.01,-67.6);
      for (let i=0;i<11;i++){ const a = i/11*TAU*1.7, r = .15+.5*((i*37)%10)/10, px = -.2+Math.cos(a)*r, pz = -67.6+Math.sin(a)*r*.6, py = h-1.0-((i*53)%10)/10*1.1;
        put(B, bxg(.006,h-py,.006), M.blackMetal, px,(h+py)/2,pz); mesh(g, sph(.12,1,1,1,18), X.glowBulb, px,py,pz); halo(g, px,py,pz, .42, '#ffd8a0', .28); }
      pool(g, -.2,-67.6, 4.6,3.2, '#ffd9a8', .26);
      /* 다이닝 뒤 바(back bar): 호두나무 진열장 + 대리석 상판 */
      B.add(texBox(3.8,.95,.6,1), M.walnutDark, 1.6,.475,DZ+.32); B.add(texBox(3.9,.05,.66,1), M.marbleWhite, 1.6,.975,DZ+.33);
      kShelf(g, B, 1.6, 1.15, DZ+.26, 3.8, 2.7, .4, 5, M.walnutDark, ['bottles','cups','vases'], 0);
      B.box(3.8,.02,.02, M.warm, 1.6,3.9,DZ+.18); wash(g, 1.6,2.4,DZ+.5, 4.2,3.2, 0, '#ffb35c', .26);
      /* 다이닝 옆 유리 격자 문 (흰 틀) */
      for (let k=0;k<=8;k++) B.box(.04,3.5,.08, lacq, -6.8+k*.425,1.85,DZ+.1);
      for (const y of [.1,1.0,1.9,2.8,3.6]) B.box(3.45,.04,.08, lacq, -5.1,y,DZ+.1);
      plane(g, 3.4,3.5, glowMat('#cdb592',.7), -5.1,1.85,DZ+.03); plane(g, 3.4,3.5, M.glass, -5.1,1.85,DZ+.08);
      /* 동쪽 벽 액자와 몰딩 */
      kArt(g, I, 0, x1-.04, 2.1, -60.0, -PI/2, 1.5, 1.0);
      for (const z of [-58.2,-61.8]) { B.box(.03,2.2,.9, molding, x1-.02,1.7,z); }

      /* ════════ 침실 (x0~WX, z BZ~z1) ════════ */
      B.add(texBox(9.4,.014,8.6,1.8), X.carpetGrey, -12.2,.009,-60.2);
      /* 머리맡: 베이지 가죽 벽 + 은박 벽화 */
      B.add(texBox(.1,1.25,5.8,1), X.velvetSand, x0+.07,.625,BED_Z);
      plane(g, 5.8,2.5, X.mural, x0+.04,2.55,BED_Z, 0,PI/2,0);
      B.box(.05,.04,5.8, M.brass, x0+.06,1.27,BED_Z); B.box(.03,.03,5.8, M.warm, x0+.1,3.8,BED_Z); wash(g, x0+.2,2.5,BED_Z, 6.2,3.0, PI/2, '#ffe0b8', .3);
      const Lb = frameOf(B, -15.75, BED_Z, PI/2);                                        // 침대 (머리는 서쪽)
      Lb(slb(2.2,2.5,.32,.05,.03), X.velvetSand, 0,.26,0, -PI/2);
      Lb(slb(2.0,2.3,.3,.1,.04), X.linen, 0,.57,.02, -PI/2);
      Lb(slb(2.06,1.7,.1,.07,.03), X.linen, 0,.74,.3, -PI/2);
      Lb(slb(2.1,.6,.07,.04,.02), X.tweedDark, 0,.79,.78, -PI/2);
      Lb(slb(2.5,1.25,.14,.05,.03), X.velvetSand, 0,.8,-1.28);
      for (const sxp of [-.55,.55]){ Lb(slb(.8,.5,.16,.08,.03), X.linen, sxp,.9,-.9, -.32); Lb(slb(.7,.4,.14,.07,.03), X.linen, sxp*.9,.96,-.65, -.4); }
      for (const s of [-1,1]){ const bz = BED_Z + s*1.65; B.add(texBox(.5,.5,.5,1), M.walnutDark, x0+.5,.25,bz); B.box(.52,.03,.52, M.brass, x0+.5,.5,bz); kTableLamp(g, B, x0+.5, .52, bz); }
      pool(g, -15.4,BED_Z, 5.8,5.0, '#ffd2a0', .3);
      /* 큰 창과 두꺼운 커튼 */
      kWindow(g, -12.2, 2.3, z1-.05, 8.6, 3.3, PI, 'dusk', M.blackMetal);
      kCurtain(B, -16.8, z1-.2, PI, 1.4, 0, 4.3, X.tweedDark); kCurtain(B, -7.7, z1-.2, PI, 1.4, 0, 4.3, X.tweedDark);
      /* 창가 휴식: 가죽 안락의자 + 흰 원탁 + 작은 소파 */
      kArmchair(B, -14.2,-56.2, facing(-14.2,-56.2,-12.4,-56.4), X.leather); kTable(B, -12.5,-56.3, { r:.45, h:.6, top:lacq, base:M.brass });
      kSofa(B, -9.6,-56.0, facing(-9.6,-56.0,-12,-56), 1.9, .9, X.tweed, { back:.45 });
      kArt(g, I, 1, -13.2, 2.4, BZ+.12, 0, 1.4, .95);
      kPlant(g, x0+.8,-55.2, 1.2, 'palm');

      /* ════════ 욕실 (x0~WX, z z0~BZ) — 흰 대리석, 모자이크 바닥, 둥근 욕조 ════════ */
      floorPlane(g, x0,WX, z0,BZ, .004, X.mosaic, true, 1.6).receiveShadow = true;
      /* 벽: 대리석 판 */
      B.add(texBox(.06,h,BZ-z0,2.6), M.marbleWhite, x0+.03,h/2,(z0+BZ)/2);
      B.add(texBox(.06,h,BZ-z0,2.6), M.marbleWhite, WX-.13,h/2,(z0+BZ)/2);
      B.add(texBox(-9.35-x0,h,.06,2.6), M.marbleWhite, (x0-9.35)/2,h/2,BZ-.13); B.add(texBox(WX+7.65,h,.06,2.6), M.marbleWhite, (-7.65+WX)/2,h/2,BZ-.13); B.add(texBox(1.7,h-3.0,.06,2.6), M.marbleWhite, -8.5,(3.0+h)/2,BZ-.13);
      B.box(.04,.18,BZ-z0, M.gold, x0+.08,.09,(z0+BZ)/2); B.box(.04,.05,BZ-z0, M.gold, x0+.08,3.3,(z0+BZ)/2);
      /* 북쪽 벽: 금빛 아치 창 셋 (아치 위는 대리석) */
      const BW = { n:3, w:1.8, pitch:2.0, x:-14.2, sill:.55, spring:2.9 };
      plane(g, 6.2,4.3, basic({ map:tex(viewCanvas(1280,880,'day')) }), -12.2,2.75,z0+.015, 0,0,0).material.toneMapped = false;
      B.add(texBox(-15.2-x0,h,.08,2.6), M.marbleWhite, (x0-15.2)/2,h/2,z0+.05); B.add(texBox(WX+9.2,h,.08,2.6), M.marbleWhite, (-9.2+WX)/2,h/2,z0+.05);
      for (let i=0;i<BW.n;i++){
        const cx = BW.x + i*BW.pitch;
        put(B, spandrel(BW.pitch, BW.w, BW.spring, h, .1), M.marbleWhite, cx,0,z0+.02);
        put(B, archRing(BW.w/2, .08, BW.spring, .14), M.gold, cx,0,z0+.02);
        for (const s of [-1,1]) B.box(.08,BW.spring-BW.sill,.14, M.gold, cx+s*(BW.w/2-.04),(BW.spring+BW.sill)/2,z0+.09);
        B.box(BW.w,.06,.14, M.gold, cx,BW.sill,z0+.09); B.box(.025,BW.spring+BW.w/2-BW.sill,.05, M.gold, cx,(BW.sill+BW.spring+BW.w/2)/2,z0+.08);
        for (let k=0;k<3;k++) B.box(BW.w-.1,.1,.07, X.linen, cx,BW.spring-.1-k*.14,z0+.09);
      }
      for (let k=0;k<=BW.n;k++){ const bx = BW.x - BW.pitch/2 + k*BW.pitch; B.box(.2,BW.spring-BW.sill,.18, M.marbleWhite, bx,(BW.spring+BW.sill)/2,z0+.1); }
      /* 천장: 금빛으로 빛나는 사각 우물천장과 크리스털 샹들리에 */
      const tx = -12.2, tz = -73.4;
      B.box(4.8,.04,.1, M.warm, tx,h-.08,tz-2.0); B.box(4.8,.04,.1, M.warm, tx,h-.08,tz+2.0); B.box(.1,.04,4.0, M.warm, tx-2.4,h-.08,tz); B.box(.1,.04,4.0, M.warm, tx+2.4,h-.08,tz);
      decal(g, 5.4,4.6, additive('#ffd58f',.2,washTex), tx,h-.1,tz, PI/2);
      const chand = (cx,cz,cy,r) => {
        put(B, cyl(.03,.03,h-cy,8), M.brass, cx,(h+cy)/2,cz); put(B, cyl(.2,.2,.04,24), M.brass, cx,h-.02,cz); put(B, sph(.12,1,1.4,1,14), M.brass, cx,cy,cz);
        for (let i=0;i<8;i++){ const a = i/8*TAU, px = cx+Math.cos(a)*r, pz = cz+Math.sin(a)*r, arm = new THREE.CatmullRomCurve3([V3(cx,cy,cz), V3(cx+Math.cos(a)*r*.55,cy-.08,cz+Math.sin(a)*r*.55), V3(px,cy+.14,pz)]);
          B.add(new THREE.TubeGeometry(arm, 10, .012, 6, false), M.brass); put(B, cyl(.03,.03,.1,10), X.ceramic, px,cy+.22,pz);
          mesh(g, sph(.045,1,1.5,1,10), X.glowBulb, px,cy+.31,pz); mesh(g, cyl(.04,.075,.12,14,1,true), X.shade, px,cy+.28,pz);
          mesh(g, sph(.05,1,1.3,1,10), new THREE.MeshStandardMaterial({ color:'#7fb89a', transparent:true, opacity:.6, roughness:.1 }), px,cy-.06-(i%2)*.08,pz); }
        halo(g, cx,cy+.2,cz, r*2.6, '#ffe0b0', .22); };
      chand(tx, tz, h-1.35, .95);
      /* 둥근 독립 욕조 + 원형 모자이크 + 바닥 수전 */
      mesh(g, new THREE.CylinderGeometry(2.7,2.7,.004,96), X.medallion, tx,.006,tz);
      const tub = mesh(g, loft([[.004,.02],[.006,.5],[.2,.74],[.45,.93],[.6,.99],[.645,.92],[.59,.85],[.5,.8],[.3,.64],[.2,.42],[.19,.01]], 64, 5), X.ceramic, tx,0,tz); tub.castShadow = true;
      mesh(g, cyl(.8,.8,.01,40), basic({ color:'#cfe9ef', transparent:true, opacity:.78 }), tx,.54,tz);
      put(B, cyl(.018,.018,.78,8), M.gold, tx,.39,tz-1.2); put(B, new THREE.TorusGeometry(.14,.014,6,18,PI), M.gold, tx,.78,tz-1.1, 0, PI/2); put(B, cyl(.04,.04,.03,12), M.gold, tx,.015,tz-1.2);
      contactShadow(g, tx,tz, 2.8,2.8, .4); pool(g, tx,tz, 5,5, '#ffe3b8', .28);
      /* 욕조 앞 흰 모듈 벤치(단추 누빔), 대리석 협탁 */
      const bz = tz+3.3;
      B.add(roundedSlab(2.8,1.05,.4,.1,.04), X.linen, tx,.34,bz, -PI/2);
      for (let i=0;i<6;i++) for (let j=0;j<3;j++) put(B, sph(.022,1,.6,1,8), M.gold, tx-1.15+i*.46,.55,bz-.3+j*.3);
      for (const sxp of [-1.15,1.15]) for (const szp of [-.4,.4]) put(B, cyl(.025,.018,.14,8), M.gold, tx+sxp,.07,bz+szp);
      contactShadow(g, tx,bz, 3.0,1.3, .4);
      B.add(texBox(.62,.72,.62,1.2), M.marbleWhite, -10.0,.36,tz-.6); put(B, cyl(.12,.12,.02,18), M.gold, -10.0,.73,tz-.6); put(B, cyl(.03,.03,.14,8), X.paper, -10.0,.82,tz-.6);
      kArmchair(B, -15.3,-74.5, facing(-15.3,-74.5,tx,tz), X.velvetWine); kPlant(g, -9.4,-75.3, .9, 'ficus'); kPlant(g, -15.8,-72.2, .8, 'ficus');
      /* 이중 세면대 (서쪽 벽): 대리석 상판, 검은·금 프레임 다리, 아치 거울 둘 */
      B.add(texBox(.62,.1,4.8,1.2), M.marbleWhite, x0+.34,.9,-71.4); B.box(.62,.03,4.8, M.gold, x0+.34,.84,-71.4);
      for (const zl of [-73.7,-69.1]) for (const xl of [x0+.08,x0+.6]) B.box(.04,.84,.04, M.blackMetal, xl,.42,zl);
      B.box(.5,.03,4.6, M.blackMetal, x0+.34,.2,-71.4); B.box(.03,.64,4.6, M.blackMetal, x0+.62,.52,-71.4);
      for (const s of [-1,1]){
        const vz = -71.4+s*1.2;
        mesh(g, cyl(.24,.19,.14,28), X.ceramic, x0+.36,.98,vz); put(B, cyl(.015,.015,.3,8), M.gold, x0+.16,1.07,vz); put(B, new THREE.TorusGeometry(.09,.012,6,14,PI), M.gold, x0+.2,1.22,vz, 0, PI/2);
        mk(ext(archBody(1.2,2.4), .02), M.gold, x0+.07,1.0,vz, PI/2); mk(ext(archBody(1.08,2.28), .03), X.mirror, x0+.08,1.06,vz, PI/2);
        B.box(.04,1.5,.05, M.warm, x0+.1,2.1,vz-.78); B.box(.04,1.5,.05, M.warm, x0+.1,2.1,vz+.78);
        halo(g, x0+.2,2.2,vz, 1.0, '#fff0d8', .22, PI/2);
      }
      pool(g, x0+1.5,-71.4, 2.4,5.6, '#fff0d8', .3);
      /* 레인 샤워 부스 */
      const hx0 = x0, hx1 = x0+3.6, hz0 = -68.6, hz1 = BZ-.1;
      B.add(texBox(hx1-hx0,.012,hz0-hz1,2.4), X.tileDark, (hx0+hx1)/2,.012,(hz0+hz1)/2);
      B.add(texBox(.05,2.8,hz0-hz1,2.4), X.tileDark, hx0+.06,1.4,(hz0+hz1)/2);
      B.add(texBox(hx1-hx0,2.8,.05,2.4), X.tileDark, (hx0+hx1)/2,1.4,hz1+.04);
      plane(g, hx1-hx0,2.7, M.glass, (hx0+hx1)/2,1.35,hz0, 0,0,0); plane(g, hz0-hz1,2.7, M.glass, hx1,1.35,(hz0+hz1)/2, 0,-PI/2,0);
      B.box(.04,2.72,.04, M.gold, hx1,1.36,hz0); B.box(hx1-hx0+.04,.04,.04, M.gold, (hx0+hx1)/2,2.72,hz0);
      put(B, cyl(.012,.012,.5,8), M.gold, (hx0+hx1)/2,2.45,(hz0+hz1)/2); mesh(g, cyl(.22,.22,.02,28), M.chrome, (hx0+hx1)/2,2.68,(hz0+hz1)/2); halo(g, (hx0+hx1)/2,1.6,(hz0+hz1)/2, 1.2, '#cfe8ff', .12);
      B.add(texBox(.5,.45,2.0,1), M.marbleWhite, hx0+.35,.23,(hz0+hz1)/2);
      for (let x=-16.4; x<-7.6; x+=2.4) for (let z=-75; z<-66.4; z+=2.4) if (Math.hypot(x-tx,z-tz) > 2.2) downlight(g, B, x, z, h, '#fff4e0', .3, .8);

      /* ════════ 드레싱룸 (x WX~x1, z z0~DZ) ════════ */
      B.add(texBox(10.7,.014,5.8,1.8), X.carpetGrey, -1.65,.009,-73.1);
      for (const [x,w] of [[-3.8,3.0],[-0.6,3.0]]){ B.add(texBox(w,3.2,.55,2), M.walnutDark, x,1.6,z0+.3); B.box(w-.1,.02,.02, M.warm, x,3.1,z0+.58); for (let k=1;k<4;k++) B.box(.012,3.1,.02, M.brass, x-w/2+k*w/4,1.6,z0+.59); wash(g, x,1.6,z0+.7, w,3.4, 0, '#ffe3bf', .2); }
      put(B, bxg(1.8,.85,.9), M.walnut, -2.2,.43,-73.0); put(B, bxg(1.9,.05,1.0), M.marbleWhite, -2.2,.88,-73.0);
      B.add(texBox(.04,2.4,1.6,1), X.mirror, x1-.06,1.5,-73.0);
      kArmchair(B, 2.0,-73.0, facing(2.0,-73.0,-2,-73), X.velvetWine); pool(g, -2.2,-73.0, 4.6,3.6, '#ffe3bf', .3); kPendant(g, B, -2.2, h-1.6, -73.0, h, 'ring', .5);
      kArt(g, I, 2, 1.6, 2.2, DZ-.12, PI, 1.2, .8); kArt(g, I, 3, -13.6, 2.3, BZ-.21, PI, 1.3, .85);
      B.flush(g);
    }
  };
})();
