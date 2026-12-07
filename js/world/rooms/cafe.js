'use strict';
/* 1번 쇼룸: 커피숍 — 어둡고 아늑한 고급 카페. 앞쪽 홀(바·테이블)과 뒤쪽 소파 라운지(x0 ~ -10.3)로 나뉜다.
   짙은 초록 벽, 월넛, 황동, 벨벳, 따뜻한 펜던트, 줄지어 선 화분 */
(() => {
  const I = 1, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z, HX = -10.3;   // HX: 앞 홀과 뒤 라운지의 경계
  HALLS[I] = {
    en:'COFFEE & LOUNGE', name:'카페 쇼룸',
    stops:[
      { name:'카페 홀',   cam:[2.4, dz, 90] },
      { name:'바 카운터', cam:[-3.8,dz-.1, 6], link:[[2.4,dz,90],[0.3,dz,60],[-2.0,dz,25],[-3.8,dz-.1,6]] },
      { name:'소파 라운지', cam:[-11.0,dz, 90], link:[[-3.8,dz-.1,6],[-6.5,dz,60],[-9.2,dz,85],[-11.0,dz,90]] }
    ],
    exit:[[-6.0,dz,-60],[0.5,dz,-85],[3.1,dz,-90]],
    enter:[[3.9,dz,90],[2.4,dz,90]],
    facade:{ mat:() => X.plasterGreen, trim:() => M.brass, tag:'COFFEE', tagKr:'커피 라운지' },
    build(g){
      const B = new Batch();
      roomShell(g, B, I, { floor:X.herringbone, floorTile:3, wall:X.plasterGreen, ceil:M.ceilDark, base:M.walnutDark });
      const W = M.walnutDark, ST = X.steel, CH = M.chrome, DK = M.blackMetal, glass = M.glass;
      /* 서쪽 끝 벽: 벽돌 + 큰 거울 둘 */
      B.add(texBox(.1,h,z1-z0,1), X.brick, x0+.05, h/2, (z0+z1)/2);
      for (const mz of [-14.2,-8.4]){ B.add(texBox(.06,1.6,2.6,1), X.mirror, x0+.13, 1.7, mz); B.box(.04,1.68,2.68, M.brass, x0+.115,1.7,mz); }
      /* 천장: 월넛 보 */
      for (let x=x0+1.2; x<x1; x+=1.9) B.add(texBox(.16,.2,z1-z0,1), W, x, h-.1, (z0+z1)/2);
      cove(g, B, I, M.warm, .18, h-.22);
      for (let x=x0+2; x<x1-.5; x+=2.6) for (let z=z0+1.6; z<z1; z+=2.8) downlight(g, B, x, z, h-.2, '#ffd6a0', .26, .6);

      /* ══════ 카페 바 (북쪽 벽, 앞 홀): 에스프레소 머신, 그라인더, 블렌더, 케이크 쇼케이스 ══════ */
      const bz = z0+1.5, bx0 = -9.2, bx1 = -1.2, bw = bx1-bx0, bxc = (bx0+bx1)/2, top = 1.1;
      B.add(texBox(bw,1.0,.62,1.5), X.tileWhite, bxc,.5,bz); B.add(texBox(bw+.04,.1,.66,1), W, bxc,.05,bz);
      for (let x=bx0+.4; x<bx1; x+=.8) B.box(.02,.9,.02, M.brass, x,.5,bz+.32);
      B.add(texBox(bw+.12,.06,.82,1), M.walnut, bxc,1.07,bz+.05); B.box(bw+.14,.015,.84, M.brass, bxc,1.035,bz+.05);
      B.box(bw,.02,.02, M.warm, bxc,.12,bz+.33);
      B.box(bw,.04,.04, M.brass, bxc,.2,bz+.95);
      pool(g, bxc,bz+.7, bw, .9, '#ffbf78', .36);
      for (let k=0;k<7;k++) kStool(B, bx0+1.9+k*1.0, bz+1.0, { seat:X.leather });
      const L = frameOf(B, 0, bz+.05, 0);                         // 바 위 기기 (앞면이 +z, 손님 쪽)
      /* 케이크 쇼케이스 (왼쪽 끝) */
      const cx0 = bx0+1.15;
      L(bxg(2.1,.3,.6), X.lacquerWhite, cx0,top+.15,0); L(bxg(2.14,.03,.64), M.brass, cx0,top+.3,0);
      for (const [yy,hh] of [[top+.55,.04],[top+.82,.04]]) L(bxg(2.0,hh,.5), M.glass, cx0,yy,0);
      L(bxg(2.1,.02,.62), M.warm, cx0,top+.31,0);
      L(bxg(2.14,.03,.64), CH, cx0,top+1.1,0); for (const sx of [-1,1]) L(bxg(.03,.8,.03), CH, cx0+sx*1.06,top+.7,.3), L(bxg(.03,.8,.03), CH, cx0+sx*1.06,top+.7,-.3);
      L(bxg(2.1,.8,.01), glass, cx0,top+.7,.31); L(bxg(2.1,.8,.01), glass, cx0,top+.7,-.31); for (const sx of [-1,1]) L(bxg(.01,.8,.6), glass, cx0+sx*1.05,top+.7,0);
      const cakeMats = [X.lacquerWhite, X.leather, X.velvetWine, X.velvetMustard, X.leatherCream];
      for (let k=0;k<5;k++){ const px = cx0-.8+k*.4; L(cyl(.17,.17,.1,20), cakeMats[k], px,top+.37,.02); L(cyl(.175,.175,.012,20), M.gold, px,top+.31,.02); L(sph(.04,1,.8,1,8), cakeMats[(k+2)%5], px,top+.45,.02); }
      for (let k=0;k<5;k++){ const px = cx0-.8+k*.4; L(bxg(.24,.06,.16), cakeMats[(k+1)%5], px,top+.62,-.05); L(cyl(.04,.04,.015,10), X.velvetWine, px,top+.66,-.05); L(cyl(.035,.04,.05,10), cakeMats[k], px+.12,top+.89,.0); }
      for (let k=0;k<7;k++) L(cyl(.045,.04,.045,10), cakeMats[k%5], cx0-.9+k*.3,top+.9,.08);
      L(bxg(.5,.18,.01), X.paper, cx0,top+.27,.325);
      /* 계산대 */
      L(bxg(.38,.06,.3), DK, -6.5,top+.03,0); L(bxg(.3,.24,.03), DK, -6.5,top+.2,-.08); L(bxg(.26,.2,.01), X.glowBulb, -6.5,top+.2,-.062); L(bxg(.5,.22,.28), X.paper, -6.0,top+.11,.0); L(cyl(.06,.06,.12,14), glass, -6.0,top+.28,.0);
      /* 에스프레소 머신 (3그룹) */
      const ex = -4.9;
      L(bxg(1.3,.52,.6), ST, ex,top+.26+.04,0); L(bxg(1.34,.05,.64), M.brass, ex,top+.57,0); L(bxg(1.2,.06,.5), CH, ex,top+.63,0);
      L(bxg(1.3,.06,.5), DK, ex,top+.035,.05); for (let k=0;k<12;k++) L(bxg(.015,.012,.4), CH, ex-.55+k*.1,top+.075,.08);
      for (const sx of [-.4,0,.4]){ L(cyl(.05,.05,.07,14), CH, ex+sx,top+.28,.28); L(bxg(.04,.04,.18), DK, ex+sx,top+.27,.4); L(cyl(.04,.035,.07,12), X.ceramic, ex+sx,top+.14,.28); L(cyl(.012,.012,.12,8), CH, ex+sx,top+.35,.3); }
      for (const sx of [-.58,.58]){ L(cyl(.01,.01,.3,8), CH, ex+sx,top+.4,.3, 0,0,sx>0?-.5:.5); L(cyl(.02,.02,.04,8), DK, ex+sx*1.05,top+.28,.38); }
      L(cyl(.05,.05,.025,16), X.glowBulb, ex-.1,top+.48,.31, PI/2); L(cyl(.05,.05,.025,16), M.cool, ex+.1,top+.48,.31, PI/2);
      for (let k=0;k<8;k++) L(cyl(.04,.032,.06,10), X.ceramic, ex-.5+k*.14,top+.69,0);
      L(bxg(.5,.06,.4), ST, ex+.9,top+.03,0);                      // 넉박스
      /* 그라인더 둘 */
      for (const gx of [-3.7,-3.25]){ L(bxg(.2,.34,.24), DK, gx,top+.17,0); L(cyl(.075,.04,.28,14), M.glass, gx,top+.5,0); L(cyl(.065,.034,.2,14), X.leather, gx,top+.45,0); L(cyl(.02,.02,.06,8), CH, gx,top+.34,.16, PI/2); L(bxg(.1,.04,.08), CH, gx,top+.02,.13); }
      /* 블렌더·믹서 */
      for (const bxm of [-2.65,-2.2,-1.75]){ L(bxg(.2,.17,.2), DK, bxm,top+.085,0); L(cyl(.075,.055,.3,16), M.glass, bxm,top+.32,0); L(cyl(.06,.045,.14,14), bxm === -2.2 ? X.velvetWine : X.velvetMustard, bxm,top+.24,0); L(cyl(.08,.08,.03,16), DK, bxm,top+.48,0); L(sph(.012,1,1,1,6), CH, bxm,top+.5,0); }
      L(bxg(.3,.28,.3), X.lacquerGreen, -1.4,top+.14,-.1); L(cyl(.11,.14,.12,16), CH, -1.4,top+.33,-.1); L(bxg(.05,.15,.05), CH, -1.4,top+.4,-.18);
      /* 컵·접시 탑, 시럽, 주전자, 팁 통, 냅킨 */
      for (const [sx,n] of [[-7.7,5],[-7.4,4]]) for (let k=0;k<n;k++) L(cyl(.05,.04,.04,10), X.ceramic, sx,top+.02+k*.04,.18);
      for (let k=0;k<6;k++) L(cyl(.032,.032,.2,10), [X.velvetWine,X.velvetMustard,X.lacquerGreen,X.leather,X.potTerra,X.velvetNavy][k], -5.3+k*.09-1.1,top+.1,-.12);
      L(cyl(.1,.12,.12,16), CH, -2.9+.0,top+.06,.2); L(new THREE.TorusGeometry(.07,.01,6,12,PI), CH, -2.9,top+.2,.2); L(cyl(.012,.012,.14,6), CH, -2.9+.08,top+.15,.2, 0,0,-.6);
      L(cyl(.06,.06,.12,14), glass, -7.0,top+.06,.25); L(bxg(.12,.1,.08), CH, -7.1,top+.05,-.12);
      /* 뒤 조리대 (북쪽 벽): 냉장 쇼케이스, 제빙기, 필터 커피 머신, 선반 */
      const Lb = frameOf(B, 0, z0+.4, 0);
      Lb(bxg(9.2,.9,.55), ST, bxc,.45,0); Lb(bxg(9.3,.05,.6), M.marbleDark, bxc,.925,0);
      for (let k=0;k<5;k++){ Lb(bxg(1.1,.7,.02), M.glass, -8.4+k*1.2,.45,.285); Lb(bxg(1.1,.02,.02), CH, -8.4+k*1.2,.8,.29); for (let j=0;j<3;j++) Lb(cyl(.03,.03,.16,8), [X.lacquerGreen,X.velvetWine,X.ceramicBlack][j], -8.7+k*1.2+j*.3,.34,.1); }
      Lb(bxg(.6,.7,.5), CH, -2.4,1.3,-.02); Lb(bxg(.5,.5,.02), DK, -2.4,1.3,.24);
      for (const bx of [-6.9,-6.3]){ Lb(bxg(.28,.5,.34), DK, bx,1.2,0); Lb(cyl(.1,.09,.2,14), glass, bx,1.18,.2); Lb(cyl(.1,.1,.02,14), DK, bx,.98,.2); }
      Lb(bxg(1.0,.46,.4), DK, -4.2,1.15,0); Lb(bxg(.6,.1,.3), CH, -4.2,1.45,0); for (const sx of [-.2,.2]) Lb(cyl(.04,.035,.14,10), glass, -4.2+sx,.98,.12);
      for (let k=0;k<5;k++) Lb(cyl(.1,.09,.2,14), X.lacquerWhite, -8.9+k*.26,1.05,0);
      kShelf(g, B, bxc-2.5, 1.5, z0+.25, 3.4, 1.7, .3, 3, W, ['cups','bottles','cups']);
      kShelf(g, B, bxc+2.5, 1.5, z0+.25, 3.4, 1.7, .3, 3, W, ['bottles','cups','vases']);
      wash(g, bxc,1.9,z0+.3, 7.8,3.0, 0, '#ffb768', .3);
      for (let k=0;k<5;k++) kPendant(g, B, bx0+1+k*1.7, 2.3, bz+.1, h, 'dome', .17);
      /* 메뉴판: 칠판 셋 */
      for (const [mx,t] of [[-6.8,'COFFEE'],[-4.9,'ESPRESSO'],[-3.0,'SWEETS']]){ B.box(1.6,.9,.04, DK, mx,3.0,z0+.04); B.box(1.66,.06,.05, M.brass, mx,3.48,z0+.045); B.box(1.66,.06,.05, M.brass, mx,2.52,z0+.045); label(g, 1.5,.8, (c2,Wd,H)=>{ text(c2,t,Wd/2,H*.22,H*.18,'#efe6d0',{f:F_EN,w:500,sp:H*.04}); for (let k=0;k<4;k++){ text(c2,['Americano  4.0','Latte  5.0','Flat White  5.0','Mocha  5.5'][k],Wd*.3,H*.42+k*H*.15,H*.1,'#cfc6b4',{}); } }, mx,3.0,z0+.07, 0, 768); }

      /* ══════ 앞 홀: 테이블 (바 앞, 통로 z=-11.3 양쪽) + 벽 쪽 벨벳 벤치 ══════ */
      const cafeTable = (x, z, n, start, top2=M.marbleDark) => { kTable(B, x, z, { r:.4, h:.74, top:top2, base:M.brass }); chairsAround(B, x, z, .78, n, { seat:X.velvetWine }, start); pool(g, x,z, 1.9,1.9, '#ffc68a', .26); kPendant(g, B, x, 2.1, z, h, 'cone', .2); };
      for (const x of [-8.2,-5.4,-2.6]) cafeTable(x, -12.9, 2, PI/2);
      for (const x of [-8.2,-5.4,-2.6,.2]) cafeTable(x, -9.7, 2, PI/2, M.marbleWhite);
      const sz = z1-.5;
      B.add(texBox(7.8,.18,.62,1), X.velvetGreen, -5.9,.28,sz); B.add(texBox(7.8,.5,.16,1), X.velvetGreen, -5.9,.62,sz+.26); B.box(7.8,.12,.58, W, -5.9,.06,sz);
      for (const tx of [-8.0,-5.6,-3.2]){ kTable(B, tx, sz-1.05, { r:.36, top:M.marbleDark, base:M.brass }); chairsAround(B, tx, sz-1.05, .76, 1, { seat:X.velvetWine }, PI); pool(g, tx,sz-1.05, 1.8,1.8, '#ffc68a', .28); kPendant(g, B, tx, 2.05, sz-1.05, h, 'cone', .2); }
      kArt(g, I, 0, -7.6, 1.8, z1-.02, PI, 1.1, .75); kArt(g, I, 1, -4.0, 1.8, z1-.02, PI, 1.1, .75);
      /* 화분 줄: 홀과 라운지 사이 경계, 북쪽 벽 동쪽, 입구 양옆 */
      const potted = (x,z,i) => kPlant(g, x, z, .95+(i%3)*.12, ['ficus','palm','snake'][i%3], i%2 ? X.potBlack : X.potTerra);
      let pi = 0; for (const z of [-16.7,-15.6,-14.5,-13.4,-9.3,-8.2,-7.1,-6.0]) potted(HX+.2, z, pi++);
      for (const x of [.5,1.4,2.3,3.1]) potted(x, -16.8, pi++);
      for (const x of [-9.7,-9.0]) potted(x, -5.9, pi++);
      kPlant(g, 3.0,-6.0, 1.0, 'snake', X.potTerra);
      kWindow(g, 0.6, 1.7, z0+.04, 2.4, 1.9, 0, 'night');
      for (const wx of [-15.5,-12.0]) kWindow(g, wx, 1.7, z0+.04, 2.4, 1.9, 0, 'night');

      /* ══════ 뒤 라운지 (x0 ~ HX): 서로 다른 소파 공간들 ══════ */
      const rug = (x,z,w,d,m=X.carpetGrey) => B.add(texBox(w,.012,d,1.6), m, x,.008,z);
      /* A 독서 코너 (북서): 가죽 안락의자 둘 + 원탁 + 책장 */
      rug(-19.4,-15.2,5.0,3.0, X.chevronGrey);
      kArmchair(B, -21.2,-15.2, facing(-21.2,-15.2,-19.4,-15.2), X.leather); kArmchair(B, -17.6,-15.2, facing(-17.6,-15.2,-19.4,-15.2), X.leatherOrange);
      kTable(B, -19.4,-15.2, { r:.36, h:.46, top:M.brass, base:DK });
      kShelf(g, B, -19.4, 0, z0+.25, 4.2, 2.8, .34, 6, W, ['books','vases','books','books','cups','books']);
      kFloorLamp(g, B, -22.0,-16.7, 1.6); kPendant(g, B, -19.4, 2.2, -15.2, h, 'globe', .2); pool(g, -19.4,-15.2, 4.6,3.0, '#ffc68a', .3);
      /* B 큰 벨벳 소파 라운지 (가운데): 3면 소파 + 낮은 탁자 + 푸프 */
      rug(-17.4,-10.5,6.4,5.2);
      kSofa(B, -20.4,-10.5, PI/2, 3.4, 1.0, X.velvetNavy, { back:.5 });
      kSofa(B, -17.4,-12.2, 0, 2.8, .95, X.velvetGreen, { back:.45 }); kSofa(B, -17.4,-8.8, PI, 2.8, .95, X.leatherCream, { back:.45 });
      kTableRect(B, -17.4,-10.5, 1.5,.9, 0, { h:.4, top:M.marbleDark, leg:M.brass });
      for (const z of [-11.3,-9.7]){ B.add(roundedSlab(.6,.6,.36,.2,.04), X.velvetMustard, -14.5,.2,z, -PI/2); }
      for (const [dzp,mat] of [[-1.0,X.pillowGeo],[0,X.velvetMustard],[1.0,X.pillowGeo]]) kPillow(B, -20.05,.66,-10.5+dzp, PI/2, .44,.44, mat, -.18);
      kPendant(g, B, -17.4, 2.1, -10.5, h, 'ring', .6); pool(g, -17.4,-10.5, 6,4.6, '#ffb768', .3);
      kFloorLamp(g, B, -21.6,-13.2, 1.6); kFloorLamp(g, B, -21.6,-7.8, 1.6);
      /* C 구석 부스 (남서): 벨벳 벤치 + 테이블 둘 */
      B.add(texBox(5.8,.18,.62,1), X.leather, -19.2,.28,sz); B.add(texBox(5.8,.5,.16,1), X.leather, -19.2,.62,sz+.26); B.box(5.8,.12,.58, W, -19.2,.06,sz);
      for (const tx of [-20.6,-17.8]){ kTable(B, tx, sz-1.05, { r:.36, top:M.marbleWhite, base:M.brass }); chairsAround(B, tx, sz-1.05, .76, 1, { seat:X.velvetSand }, PI); pool(g, tx,sz-1.05, 1.8,1.8, '#ffc68a', .28); kPendant(g, B, tx, 2.05, sz-1.05, h, 'cone', .2); }
      /* D 마주 보는 낮은 소파 (북동): 대화 자리 */
      rug(-13.4,-14.3,3.6,4.2, X.chevron);
      kSofa(B, -13.4,-15.9, 0, 2.5, .9, X.tweed, { back:.42 }); kSofa(B, -13.4,-12.7, PI, 2.5, .9, X.tweedDark, { back:.42 });
      kTable(B, -13.4,-14.3, { r:.34, h:.42, top:M.marbleDark, base:M.brass }); kPendant(g, B, -13.4, 2.2, -14.3, h, 'dome', .2); pool(g, -13.4,-14.3, 3.4,3.4, '#ffc68a', .3);
      /* E 아늑한 구석 (남동): 러브시트 + 안락의자 + 낮은 탁자 */
      rug(-14.0,-7.6,3.8,2.8);
      kSofa(B, -14.0,-6.3, PI, 2.0, .9, X.velvetWine, { back:.42 }); kArmchair(B, -15.9,-8.0, facing(-15.9,-8.0,-14.0,-7.6), X.leather); kArmchair(B, -12.2,-8.0, facing(-12.2,-8.0,-14.0,-7.6), X.velvetSand);
      kTable(B, -14.0,-7.7, { r:.3, h:.4, top:M.brass, base:DK }); kFloorLamp(g, B, -12.1,-6.3, 1.6); pool(g, -14.0,-7.6, 3.6,2.6, '#ffc68a', .3);
      /* 서쪽 벽: 낮은 장식장 + 액자, 화분 줄 */
      B.add(texBox(.5,.7,3.0,1), W, x0+.35,.35,-11.3); B.add(texBox(.55,.04,3.1,1), M.marbleDark, x0+.35,.72,-11.3);
      kArt(g, I, 2, x0+.16, 1.9, -11.3, PI/2*3 - PI, 1.2, .8);
      let pj = 0; for (const z of [-16.6,-15.5,-6.2,-5.9]) kPlant(g, x0+.8, z, 1.1+(pj++%2)*.15, pj%2 ? 'palm' : 'ficus', X.potBlack);
      B.flush(g, { receive:false });
      /* 입구 쪽 안내 간판 */
      label(g, 3.6,.4, (c2,Wd,H)=>{ text(c2,'COFFEE & LOUNGE',Wd/2,H*.4,H*.38,'#e9d3a0',{f:F_EN,w:400,sp:H*.12}); text(c2,'아늑하고 고급스러운 카페 인테리어',Wd/2,H*.86,H*.22,'#cfc6b4',{sp:H*.03}); }, -9.2,3.0,z1-.03, PI, 1536);
    }
  };
})();
