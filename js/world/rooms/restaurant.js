'use strict';
/* 3번 쇼룸: 고급 이태리 레스토랑 — 와인빛 벽, 흑백 대리석 바닥, 월넛 웨인스코팅, 황동 샹들리에, 장작 오븐 오픈 키친 */
(() => {
  const I = 3, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z, HX0 = -12.3;   // HX0: 홀과 오픈 키친의 경계
  HALLS[I] = {
    en:'RISTORANTE', name:'이탈리안 레스토랑 쇼룸',
    stops:[
      { name:'다이닝 홀',        cam:[2.4, dz, 90] },
      { name:'와인 셀러 · 테이블', cam:[-4.5,-43.7, 0], link:[[2.4,dz,90],[0.6,-45.2,50],[-1.3,-43.9,25],[-4.5,-43.7,0]] },
      { name:'오픈 키친', cam:[-10.9,-46.0, 90], link:[[-4.5,-43.7,0],[-7.5,-43.8,60],[-10.5,-44.3,85],[-10.9,-46.0,90]] }
    ],
    exit:[[-9.5,-44.2,-70],[-4.5,-43.6,-80],[-.5,-44.6,-80],[1.8,-46,-85],[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.4,dz,90]],
    facade:{ mat:() => M.marbleDark, trim:() => M.gold, tag:'RISTORANTE', tagKr:'이탈리안 레스토랑' },
    build(g){
      const B = new Batch();
      roomShell(g, B, I, { floor:X.checker, floorTile:2.4, wall:X.plasterWine, ceil:X.plasterDark, base:M.walnutDark });
      /* 벽 아래 웨인스코팅과 황동 몰딩 (홀 구간만) */
      const hl = x1-HX0, hc = (x1+HX0)/2;
      B.add(texBox(hl,1.1,.1,2), M.walnutDark, hc,.55,z1-.05); B.add(texBox(hl,1.1,.1,2), M.walnutDark, hc,.55,z0+.05);
      B.box(hl,.03,.03, M.brass, hc,1.12,z1-.12); B.box(hl,.03,.03, M.brass, hc,1.12,z0+.12);
      /* 격자 천장 보 + 간접 조명 (홀) */
      for (let x=HX0+1.5; x<x1; x+=3.2) B.add(texBox(.2,.25,z1-z0,1), M.walnutDark, x, h-.125, (z0+z1)/2);
      for (let z=z0+1.4; z<z1; z+=3.6) B.add(texBox(hl,.25,.2,1), M.walnutDark, hc, h-.125, z);
      cove(g, B, I, M.warm, .15, h-.28);

      /* ══════ 오픈 키친 (x0 ~ HX0): 스테인리스 조리 기기 가득 ══════ */
      const KX1 = HX0-.2;                                    // 주방 쪽 패스 벽면
      const ST = X.steel, DK = M.blackMetal, CH = M.chrome, kc = (z0+z1)/2;
      floorPlane(g, x0, HX0-.2, z0, z1, .004, X.tileDark, true, 1.6).receiveShadow = true;
      B.add(texBox(HX0-.2-x0,.03,z1-z0,2), M.plaster, (x0+HX0-.2)/2,h-.015,kc);                 // 밝은 주방 천장
      for (const [a0,a1,za,zb,sd] of [[x0+.1,x0+.1,z0,z1,'x'],[x0,KX1,z0+.04,z0+.04,'n'],[x0,KX1,z1-.04,z1-.04,'s']]){
        if (sd === 'x') B.add(texBox(.04,2.7,z1-z0,1), X.tileWhite, x0+.02,1.35,kc); else B.add(texBox(KX1-x0,2.7,.04,1), X.tileWhite, (x0+KX1)/2,1.35,za+(sd==='n'?.0:0));
      }
      for (let x=x0+1.5; x<KX1-.5; x+=2.6) for (const z of [z0+2.2,kc,z1-2.2]){ B.box(.9,.03,.9, M.cool, x,h-.04,z); }
      pool(g, (x0+KX1)/2,kc, KX1-x0,z1-z0, '#eaf2ff', .22);
      /* 패스(카운터): 하부 장, 대리석 상판, 벽돌 기둥 둘, 위 보막이, 히트 램프 */
      B.add(texBox(.9,1.05,z1-z0,2), X.lacquerGreen, HX0-.05,.525,kc); B.add(texBox(1.0,.06,z1-z0,1), M.marbleWhite, HX0-.05,1.08,kc); B.box(1.02,.02,z1-z0, M.brass, HX0-.05,1.03,kc);
      for (const pz of [-50.0,-42.0]) B.add(texBox(.6,h,.6,1), X.brick, HX0-.05,h/2,pz);
      B.add(texBox(.5,h-3.0,z1-z0,1), X.brick, HX0-.05,(3.0+h)/2,kc); B.box(.54,.05,z1-z0, M.gold, HX0-.05,3.0,kc);
      B.box(.04,.04,z1-z0-.6, M.brass, HX0-.3,1.9,kc);
      for (let z=z0+.9; z<z1-.5; z+=1.15){ put(B, cyl(.008,.008,.3,6), M.brass, HX0-.3,1.75,z); put(B, cyl(.08,.04,.1,12), X.brassBrushed, HX0-.3,1.58,z); put(B, sph(.04,1,.8,1,8), X.glowBulb, HX0-.3,1.52,z); halo(g, HX0-.3,1.5,z, .5, '#ff9a4a', .3); }
      for (let z=z0+1.2; z<z1-.8; z+=1.8) put(B, bxg(.02,.1,.14), X.paper, HX0-.05,1.2,z);
      for (const z of [-48.9,-47.1,-45.6,-44.3,-43.0]) put(B, cyl(.12,.12,.02,18), X.ceramic, HX0+.05,1.12,z);
      /* 작은 도구들 */
      const knob = (L,x,y,z) => L(cyl(.018,.018,.03,8), CH, x,y,z, PI/2);
      const pot = (L,x,y,z,r=.16,hh=.3) => { L(cyl(r,r,hh,18), ST, x,y+hh/2,z); L(cyl(r+.005,r+.005,.025,18), ST, x,y+hh+.012,z); L(bxg(.07,.025,.03), DK, x+r+.03,y+hh*.7,z); L(bxg(.07,.025,.03), DK, x-r-.03,y+hh*.7,z); };
      const rangeUnit = (L, cx, w, d=.8, pots=true) => {
        L(bxg(w,.86,d), ST, cx,.43,0); L(bxg(w+.02,.04,d+.02), ST, cx,.88,0);
        const n = Math.max(2,Math.round(w/.55));
        for (let i=0;i<n;i++){ const bx = cx-w/2+(i+.5)*w/n; for (let j=0;j<2;j++){ const bz = (j-.5)*.36; L(new THREE.TorusGeometry(.1,.012,6,16), DK, bx,.915,bz, PI/2); L(cyl(.045,.045,.02,10), DK, bx,.905,bz); } knob(L,bx,.78,d/2+.015); if (pots && i % 2 === 0) pot(L,bx,.9,-.1,.15+(i%3)*.02,.26); }
        L(bxg(w-.1,.5,.02), DK, cx,.4,d/2+.006); L(cyl(.012,.012,w-.25,8), CH, cx,.68,d/2+.05, 0,0,PI/2);
      };
      const sinkUnit = (L, cx, w) => {
        L(bxg(w,.86,.7), ST, cx,.43,0); L(bxg(w+.02,.05,.72), ST, cx,.885,0); L(bxg(w*.4,.02,.5), DK, cx-w*.22,.915,0); L(bxg(w*.4,.02,.5), DK, cx+w*.22,.915,0);
        for (const sx of [-.22,.22]){ L(cyl(.012,.012,.4,8), CH, cx+w*sx,1.1,-.28); L(new THREE.TorusGeometry(.1,.012,6,12,PI), CH, cx+w*sx,1.3,-.18, 0,PI/2); }
        L(bxg(w+.02,.3,.04), ST, cx,1.05,-.34); for (const sx of [-.3,0,.3]) L(bxg(w*.28,.5,.02), DK, cx+w*sx,.4,.356);
      };
      const fridge = (L, cx, w=1.0) => { L(bxg(w,1.95,.78), ST, cx,.975,0); L(bxg(.012,1.9,.01), DK, cx,.975,.395); for (const sx of [-.4,.4]) L(cyl(.012,.012,.6,8), CH, cx+sx*w*.5,1.05,.43); L(bxg(w*.8,.14,.01), M.cool, cx,1.55,.395); };
      const rack = (L, cx, w=1.4, hh=1.9, d=.5) => {
        for (const sx of [-1,1]) for (const sz of [-1,1]) L(cyl(.018,.018,hh,6), CH, cx+sx*(w/2-.02),hh/2,sz*(d/2-.02));
        for (let r=0;r<5;r++){ const y = .25+r*(hh-.3)/4; L(bxg(w,.025,d), ST, cx,y,0);
          for (let k=0;k<3;k++){ const px = cx-w/2+.2+k*(w-.4)/2; if ((r+k)%3 === 0) L(bxg(.3,.15,.34), X.lacquerWhite, px,y+.09,0); else if ((r+k)%3 === 1) L(cyl(.11,.11,.22,14), ST, px,y+.13,0); else L(bxg(.26,.12,.3), DK, px,y+.07,0); } }
      };
      const hood = (cx,cz,w,d,y) => { put(B, bxg(w,.3,d), ST, cx,y,cz); put(B, bxg(w*.55,.9,d*.55), ST, cx,y+.55,cz); put(B, bxg(w*.28,h-y-.8,d*.28), ST, cx,y+.9+(h-y-.8)/2,cz); put(B, bxg(w-.1,.02,d-.1), M.warm, cx,y-.16,cz); pool(g, cx,cz, w+.6,d+.6, '#ffe3b8', .3); };
      /* 북쪽 벽 라인 (앞면이 남쪽) */
      const nz = z0+.45, Ln = frameOf(B, 0, nz, 0);
      fridge(Ln, -23.9,1.1); rangeUnit(Ln, -21.4,3.0); Ln(bxg(1.5,.86,.8), ST, -19.1,.43,0); Ln(bxg(1.5,.04,.8), DK, -19.1,.9,0); Ln(bxg(1.4,.12,.7), M.warm, -19.1,.93,0);
      for (const sx of [-.4,.4]){ Ln(bxg(.5,.7,.03), DK, -19.1+sx,.45,.4); Ln(cyl(.012,.012,.3,8), CH, -19.1+sx,.7,.43, 0,0,PI/2); }
      rangeUnit(Ln, -17.5,1.4,.8,false); for (const sx of [-.3,.3]){ Ln(bxg(.5,.35,.6), DK, -17.5+sx,.7,0); Ln(bxg(.5,.02,.6), CH, -17.5+sx,.9,0); }
      Ln(bxg(1.7,.86,.8), ST, -15.7,.43,0); Ln(bxg(1.74,.05,.82), ST, -15.7,.885,0); for (let k=0;k<4;k++) Ln(bxg(.35,.12,.3), X.lacquerWhite, -16.2+k*.35,.97,0);
      B.add(texBox(8.6,1.5,.03,1), ST, -19.1,1.65,z0+.04); hood(-20.3,z0+1.0,5.2,1.4,2.75);
      for (const [px,k] of [[-21.9,0],[-20.6,1],[-19.3,2]]) Ln(bxg(.9,.04,.3), ST, px,2.1,-.15), Ln(cyl(.06,.06,.1,12), ST, px-.2,2.18,-.1), Ln(cyl(.05,.05,.12,12), DK, px+.1,2.2,-.1);
      /* 남쪽 벽 라인 (앞면이 북쪽): 설거지, 식기, 선반 */
      const sz = z1-.45, Ls = frameOf(B, 0, sz, PI);
      sinkUnit(Ls, -23.4,2.0); sinkUnit(Ls, -20.9,1.6); Ls(bxg(1.2,.86,.8), ST, -18.8,.43,0); for (let k=0;k<3;k++) Ls(bxg(.32,.14,.32), X.lacquerWhite, -19.1+k*.3,.96,0);
      rack(Ls, -17.0,1.5); rack(Ls, -15.2,1.5); Ls(bxg(1.2,.86,.8), ST, -13.9,.43,0);
      B.add(texBox(9.6,1.2,.03,1), ST, -19.4,1.6,z1-.04); B.add(texBox(8,.04,.3,1), ST, -19.4,2.2,z1-.22); for (let k=0;k<10;k++) put(B, cyl(.12,.12,.04,16), X.ceramic, -22.2+k*.7,2.26,z1-.22);
      /* 서쪽 벽: 냉장실 문, 오븐, 선반 */
      const wx = x0+.45, Lw = frameOf(B, wx, 0, PI/2);
      for (const z of [-50.5,-42.0]){ Lw(bxg(1.4,2.2,.8), ST, z,1.1,0); Lw(bxg(.012,2.1,.01), DK, z,1.1,.405); Lw(cyl(.02,.02,.7,8), CH, z+.5,1.1,.46); Lw(bxg(.8,.1,.01), M.cool, z,1.9,.405); }
      Lw(bxg(1.4,1.1,.8), ST, -46.0,.55,0); Lw(bxg(1.2,.65,.02), DK, -46.0,.6,.41); halo(g, wx+.5,.6,-46.0, .9, '#ffb36a', .3, PI/2); Lw(bxg(1.3,.9,.7), ST, -46.0,1.55,0); Lw(bxg(1.1,.6,.02), DK, -46.0,1.55,.355);
      Lw(cyl(.015,.015,1.1,8), CH, -46.0,1.2,.44, 0,0,PI/2); rack(Lw, -48.6,1.5,1.9); rack(Lw, -43.4,1.5,1.9);
      /* 가운데 조리 아일랜드 (스테인리스 양면, 화구, 철판, 튀김기) + 후드 */
      const ix = -18.4, iz = kc, Li = frameOf(B, ix, iz, PI/2);        // 앞면이 +x(홀 쪽)
      Li(bxg(6.8,.86,1.3), ST, 0,.43,0); Li(bxg(6.84,.05,1.34), ST, 0,.885,0);
      for (let i=0;i<5;i++){ const bx = -2.6+i*.65; for (let j=0;j<2;j++){ Li(new THREE.TorusGeometry(.1,.012,6,16), DK, bx,.925,-.3+j*.0+(j?.28:0), PI/2); Li(cyl(.045,.045,.02,10), DK, bx,.915,-.3+(j?.28:0)); } knob(Li,bx,.78,.67); pot(Li,bx,.9,-.3,.15+(i%2)*.03,.26); }
      Li(bxg(1.2,.03,.9), DK, 1.2,.915,-.1); Li(bxg(1.2,.02,.9), DK, 1.2,.93,.0); for (const sx of [-.4,.4]) Li(cyl(.025,.025,.03,8), CH, 1.2+sx,.78,.67, PI/2);
      Li(bxg(.9,.03,.9), DK, 2.5,.915,-.1); Li(bxg(.8,.1,.8), CH, 2.5,.85,-.1);
      for (const sx of [-2.6,-1.3,0,1.3,2.6]){ Li(bxg(.5,.5,.02), DK, sx,.35,.665); Li(cyl(.012,.012,.3,8), CH, sx,.6,.72, 0,0,PI/2); }
      Li(bxg(6.6,.03,.3), ST, 0,1.45,-.48); for (let i=0;i<9;i++){ Li(cyl(.06+(i%3)*.01,.06+(i%3)*.01,.12,12), [CH,X.lacquerWhite,ST][i%3], -2.8+i*.7,1.52,-.48); }
      hood(ix,iz,6.8,1.7,2.85);
      /* 아일랜드 옆 스테인리스 작업대(패스 앞)와 믹서·도마 */
      const px = -14.4, Lp = frameOf(B, px, iz, PI/2);
      Lp(bxg(6.0,.07,.9), ST, 0,.92,0); for (const sx of [-2.9,2.9]) for (const sz2 of [-.4,.4]) Lp(cyl(.025,.025,.9,8), CH, sx,.45,sz2); Lp(bxg(5.8,.03,.8), ST, 0,.2,0);
      for (let k=0;k<4;k++){ Lp(bxg(.5,.025,.34), M.walnutDark, -2.2+k*1.3,.96,-.1); Lp(bxg(.4,.05,.26), X.lacquerWhite, -2.2+k*1.3,.99+.015,-.1); }
      Lp(bxg(.34,.5,.36), X.lacquerGreen, 1.8,1.2,.1); Lp(cyl(.17,.2,.3,16), CH, 1.8,1.3,.0); Lp(bxg(.1,.3,.1), CH, 1.8,1.4,-.12); Lp(cyl(.11,.14,.22,14), ST, 2.4,1.06,.15);
      for (let k=0;k<5;k++) Lp(cyl(.09,.09,.02,14), X.ceramic, -1.0+k*.28,1.0,.25);
      /* 천장에 매단 냄비 걸이 */
      for (const [rz,rx2] of [[iz-2.4,-18.4],[iz+2.4,-18.4]]){ B.box(.04,.04,6.4, M.blackMetal, rx2,3.0,iz); for (const zz of [-3.1,3.1]) put(B, bxg(.02,h-3.0,.02), M.blackMetal, rx2,(3.0+h)/2,iz+zz); break; }
      for (let k=0;k<9;k++){ const zz = iz-2.8+k*.7; put(B, cyl(.004,.004,.2,4), CH, -18.4,2.9,zz); put(B, cyl(.13+(k%3)*.02,.13+(k%3)*.02,.035,16), k%2 ? ST : DK, -18.4,2.8,zz); put(B, bxg(.2,.02,.03), DK, -18.4,2.8,zz+.2+(k%3)*.02); }
      pool(g, -19,kc, 9,12, '#f4f8ff', .2);
      kPlant(g, x0+.9,z0+.9, .8, 'ficus', X.potBlack); 
      /* ── 북쪽 벽: 와인 셀러 — 누운 병이 마름모 칸에 가득 든 월넛 장 셋, 그 위에 큰 액자 ── */
      const wineMats = [X.lacquerGreen, X.leatherBlack, X.velvetWine, X.lacquerGreen];
      const wineUnit = (cx, w, pi) => {
        const cz = z0+.3, W = M.walnutDark;
        B.box(w,.12,.5, W, cx,.06,cz); B.box(w,.1,.5, W, cx,2.65,cz); B.box(w+.06,.04,.56, M.brass, cx,2.72,cz); B.box(w+.06,.04,.56, M.brass, cx,.13,cz);
        for (const sx of [-1,1]) B.box(.06,2.7,.5, W, cx+sx*(w/2-.03),1.35,cz);
        B.box(w-.1,2.6,.03, M.blackMetal, cx,1.35,z0+.035);
        for (let r=0;r<8;r++){ const y = .3+r*.3; B.box(w-.1,.02,.46, W, cx,y-.15,cz);
          const n = Math.round((w-.3)/.17) - (r%2);
          for (let c=0;c<n;c++){ const x = cx-(n-1)*.085+c*.17; put(B, cyl(.05,.05,.38,10), wineMats[(c*3+r*5+pi)%4], x,y,z0+.27, 0, PI/2); put(B, cyl(.03,.03,.012,8), M.gold, x,y,z0+.466, 0, PI/2); } }
        plane(g, w-.1,2.6, M.glass, cx,1.35,z0+.52); wash(g, cx,1.5,z0+.6, w,3.0, 0, '#ffb35c', .3);
        B.box(1.0,.03,.08, M.brass, cx,3.0,z0+.2); kPaint(g, cx, 3.45, z0+.09, 0, 2.1, .9, pi+1);
      };
      [-9.4,-5.9,-2.4].forEach((wx,i) => wineUnit(wx, 3.3, i*2));
      kArt(g, I, 0, 1.2, 2.3, z0+.1, 0, 1.4, 1.0);
      /* ── 남쪽 벽: 유리문 진열장 둘 + 가운데 사이드보드와 갤러리 액자 ── */
      for (const vx of [-9.6,-.6]){ kShelf(g, B, vx, 0, z1-.2, 2.2, 2.7, .38, 4, M.walnutDark, ['cups','vases','bottles','cups'], PI); plane(g, 2.2,2.7, M.glass, vx,1.35,z1-.42, 0, PI); wash(g, vx,1.6,z1-.45, 2.2,2.8, PI, '#ffb35c', .3); B.box(2.3,.04,.44, M.brass, vx,2.74,z1-.2); }
      B.add(texBox(5.6,.85,.5,1), M.walnutDark, -5.1,.425,z1-.3); B.add(texBox(5.7,.05,.56,1), M.marbleWhite, -5.1,.875,z1-.3); B.box(5.4,.02,.02, M.warm, -5.1,.12,z1-.56);
      kTableLamp(g, B, -7.6,.9,z1-.3); kTableLamp(g, B, -2.6,.9,z1-.3);
      for (const dx of [-1.0,0,1.1]){ put(B, cyl(.07,.1,.26,14), M.glass, -5.1+dx,1.03,z1-.3); put(B, cyl(.04,.04,.14,10), X.velvetWine, -5.1+dx,.97,z1-.3); put(B, sph(.03,1,1,1,8), M.brass, -5.1+dx,1.2,z1-.3); }
      for (const [fx,i] of [[-7.3,1],[-2.9,3]]){ kPaint(g, fx, 2.35, z1-.09, PI, 1.5, 1.1, i); B.box(.8,.03,.08, M.brass, fx,3.0,z1-.17); halo(g, fx,2.95,z1-.3, .9, '#ffd8a0', .22); }
      kArt(g, I, 1, -5.1, 2.35, z1-.1, PI, 1.5, 1.1); B.box(.8,.03,.08, M.brass, -5.1,3.0,z1-.17); halo(g, -5.1,2.95,z1-.3, .9, '#ffd8a0', .22);
      kArt(g, I, 2, 1.6, 2.2, z1-.1, PI, 1.0, 1.4);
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
      for (const x of [-9.0,-6.0,-3.0]) table(x,-46,4);
      for (const x of [-9.0,-4.5,0.0]) for (const z of [-41.6,-50.4]) chand(x,z);
      for (const x of [-9.0,-6.0,-3.0]) chand(x,-46);
      kPlant(g, x1-.6,-39.8, 1.3, 'palm', X.potBlack); kPlant(g, x1-.6,-52.3, 1.3, 'ficus', X.potBlack); kPlant(g, -11.0,-40.0, 1.1, 'snake', X.potTerra);
      B.flush(g);
      label(g, 3.6,.4, (c2,W,H)=>{ text(c2,'RISTORANTE',W/2,H*.4,H*.42,'#e9d3a0',{f:F_EN,w:400,sp:H*.18}); text(c2,'정통 이탈리안 다이닝 인테리어',W/2,H*.86,H*.22,'#dccab4',{sp:H*.03}); }, -2.4,3.4,z1-.05, PI, 1536);
    }
  };
})();
