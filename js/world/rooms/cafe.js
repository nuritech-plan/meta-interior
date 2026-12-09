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
      /* 바 왼쪽 끝: 케이크 돔과 컵 탑 (큰 빵장은 바 옆 전용 진열장) */
      const cx0 = bx0+1.15;
      for (const dx of [-.5,.5]){ L(cyl(.22,.24,.05,20), M.brass, cx0+dx,top+.025,0); L(cyl(.2,.2,.012,20), X.lacquerWhite, cx0+dx,top+.056,0); L(cyl(.17,.17,.08,18), X.leatherCream, cx0+dx,top+.1,0); L(sph(.2,1,.9,1,16), M.glass, cx0+dx,top+.15,0); L(sph(.02,1,1,1,6), M.brass, cx0+dx,top+.33,0); }
      for (let k=0;k<4;k++) L(cyl(.05,.04,.04,10), X.ceramic, cx0+1.0,top+.02+k*.04,.1);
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
      kShelf(g, B, bxc-2.5, 1.75, z0+.25, 3.4, .8, .3, 2, W, ['cups','bottles']);
      kShelf(g, B, bxc+2.5, 1.75, z0+.25, 3.4, .8, .3, 2, W, ['bottles','cups']);
      wash(g, bxc,1.9,z0+.3, 7.8,3.0, 0, '#ffb768', .3);
      for (let k=0;k<5;k++) kPendant(g, B, bx0+1+k*1.7, 2.3, bz+.1, h, 'dome', .17);
      /* 디스플레이 메뉴판: 바 뒤 벽에 넷을 쭉 나란히 (낮춘 선반 위) */
      const menus = [
        ['COFFEE','커피',[['Espresso','3.5'],['Americano','4.0'],['Latte','5.0'],['Flat White','5.0'],['Cappuccino','5.0']]],
        ['SPECIALTY','스페셜티',[['Pour Over','6.5'],['Cold Brew','5.5'],['Mocha','5.5'],['Affogato','6.0'],['Einspanner','6.5']]],
        ['TEA & ADE','티 · 에이드',[['Earl Grey','5.0'],['Chamomile','5.0'],['Lemonade','5.5'],['Grapefruit Ade','6.0'],['Matcha Latte','6.0']]],
        ['BAKERY','베이커리',[['Baguette','4.5'],['Croissant','4.0'],['Cheesecake','7.0'],['Tiramisu','7.0'],['Scone','3.5']]]
      ];
      menus.forEach(([ti,kr,items],i) => { const mx = bx0+1.05+i*2.0;
        B.box(1.9,.98,.05, DK, mx,3.1,z0+.04); B.box(1.94,.02,.06, M.brass, mx,3.6,z0+.045); B.box(1.94,.02,.06, M.brass, mx,2.6,z0+.045);
        label(g, 1.82,.9, (c2,Wd,H)=>{
          const gr = c2.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#1d1710'); gr.addColorStop(1,'#0e0b08'); c2.fillStyle = gr; c2.fillRect(0,0,Wd,H);
          c2.fillStyle = '#c99a4a'; c2.fillRect(Wd*.06,H*.2,Wd*.88,2);
          text(c2,ti,Wd*.06,H*.1,H*.11,'#e9d3a0',{f:F_EN,w:500,sp:H*.012,align:'left'}); text(c2,kr,Wd*.94,H*.1,H*.085,'#b9a98a',{align:'right'});
          items.forEach(([n,pr],k) => { const y = H*.32+k*H*.13; text(c2,n,Wd*.06,y,H*.078,'#efe6d0',{align:'left'}); text(c2,pr,Wd*.94,y,H*.078,'#e0b968',{f:F_EN,align:'right'}); c2.fillStyle = 'rgba(233,211,160,.16)'; c2.fillRect(Wd*.06,y+H*.05,Wd*.88,1); });
        }, mx,3.1,z0+.075, 0, 768); });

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
      for (const x of [-9.7,-9.0]) potted(x, -5.9, pi++);
      
      for (const wx of [-15.5,-12.0]) kWindow(g, wx, 1.7, z0+.04, 2.4, 1.9, 0, 'night');

      /* ══════ 베이커리 진열장 (바 옆 ~ 입구 쪽 북쪽 벽, x -0.5 ~ 3.5): 빵을 가득 진열한 큰 유리 빵장 ══════ */
      { const bx = -.45, ex2 = 3.5, len = ex2-bx, cxm = (bx+ex2)/2, zc = z0+.72, zf = zc+.4;
        B.add(texBox(len,.78,.8,1.4), W, cxm,.39,zc); B.add(texBox(len+.06,.04,.86,1), M.brass, cxm,.8,zc); B.box(len,.02,.02, M.warm, cxm,.1,zf+.01);
        for (let x=bx+.5; x<ex2-.2; x+=.9) B.box(.02,.6,.02, M.brass, x,.4,zf+.02);
        /* 유리 진열부: 세 단 선반 */
        B.box(len,.03,.78, CH, cxm,2.0,zc); B.box(len,.05,.8, W, cxm,2.07,zc);
        for (const xe of [bx,ex2]) B.box(.03,1.2,.78, CH, xe,1.4,zc);
        B.add(texBox(len,1.2,.01,1), glass, cxm,1.4,zf); B.add(texBox(len,1.2,.01,1), glass, cxm,1.4,zc-.4);
        for (let k=0;k<4;k++) B.box(len-.04,.015,.7, glass, cxm,.9+k*.3,zc);
        B.box(len-.1,.02,.03, M.warm, cxm,1.95,zf-.08); B.box(len-.1,.02,.03, M.warm, cxm,1.65,zf-.08);
        pool(g, cxm,zf+.9, len,1.0, '#ffbf78', .34);
        const crumb = [X.potTerra, X.leather, X.velvetMustard, X.leatherCream, X.potTerra], dough = [X.leatherCream, X.velvetMustard, X.potTerra];
        /* 종류별 구역: 바게트 · 식빵·둥근 빵 · 크루아상·페이스트리 · 케이크 · 샌드위치·쿠키 — 한 구역에는 한 종류만 모아 둔다 */
        const secs = ['바게트','깜파뉴','크루아상','케이크','샌드위치'], sw = (len-.1)/secs.length;
        secs.forEach((nm,si) => {
          const sx0 = bx+.05+si*sw, scx = sx0+sw/2;
          if (si) B.box(.02,1.2,.7, CH, sx0,1.4,zc);                                                   // 구역 칸막이
          label(g, sw*.8,.13, (c2,Wd,H)=>text(c2,nm,Wd/2,H/2,H*.62,'#f1e2c0',{sp:H*.1}), scx,.55,zf+.012, 0, 512);
          for (let sh=0; sh<4; sh++){ const y = .92+sh*.3;
            for (let x=sx0+.2, k=0; x<sx0+sw-.12; k++){
              const z = zc+((k*7)%5-2)*.03;
              if (si === 0){ put(B, cyl(.034,.03,.5,8), crumb[k%2 ? 0 : 1], x,y+.035,z-.12, 0, 0, 0, PI/2); put(B, cyl(.034,.03,.5,8), crumb[k%2 ? 1 : 0], x,y+.035,z+.1, 0, 0, 0, PI/2); x += .2; if (x > sx0+sw-.3) break; }
              else if (si === 1){ put(B, sph(.12,1,.62,1,12), crumb[(k+sh)%2 ? 0 : 1], x,y+.08,z); put(B, sph(.05,1,.3,1,8), dough[0], x,y+.13,z); x += .27; }
              else if (si === 2){ for (let q=0;q<2;q++) put(B, sph(.065,1.6,.75,1,8), q ? crumb[0] : crumb[1], x,y+.05,z+(q-.5)*.14, 0, .15*(q-.5)); x += .24; }
              else if (si === 3){ put(B, cyl(.13,.13,.015,18), M.brass, x,y+.01,z); put(B, cyl(.11,.11,.08,18), [X.lacquerWhite,X.velvetWine,X.velvetMustard][(k+sh)%3], x,y+.055,z); put(B, sph(.03,1,.8,1,6), X.velvetWine, x,y+.11,z); x += .27; }
              else { put(B, bxg(.2,.07,.14), dough[(k+sh)%3], x,y+.045,z); put(B, bxg(.2,.012,.14), X.paper, x,y+.01,z); x += .24; }
            } } });
      }
      /* 빵장 위 벽: 바구니 선반, 간판, 벽등 */
      for (const [yy,n] of [[2.35,9],[2.95,8]]){ B.add(texBox(4.2,.05,.34,1), W, 1.5,yy,z0+.2);
        for (let k=0;k<n;k++){ const x = -.2+k*.46; put(B, cyl(.12,.09,.12,14), X.rattan || X.potTerra, x,yy+.09,z0+.24); put(B, sph(.1,1,.55,1,10), k%2 ? X.leatherCream : X.potTerra, x,yy+.16,z0+.24); if (k%3 === 0) put(B, cyl(.028,.025,.5,8), X.potTerra, x+.12,yy+.34,z0+.2, 0, 0, 0, .12); } }
      label(g, 3.0,.5, (c2,Wd,H)=>{ text(c2,'BAKERY',Wd/2,H*.42,H*.5,'#e9d3a0',{f:F_EN,w:400,sp:H*.16}); text(c2,'매일 아침 구운 빵과 케이크',Wd/2,H*.9,H*.2,'#cfc6b4',{sp:H*.04}); }, 1.5,3.3,z0+.05, 0, 1280);
      wash(g, 1.5,2.4,z0+.4, 4.6,2.6, 0, '#ffb768', .3);
      /* 입구 왼쪽(남쪽) 코너: 원두·굿즈 진열대, 벤치, 우산꽂이, 큰 화분 */
      kShelf(g, B, x1-.28, 0, -6.9, 2.4, 2.5, .34, 5, W, ['bottles','cups','books','vases','cups'], -PI/2);
      B.add(texBox(.5,.5,1.8,1), X.velvetGreen, x1-.35,.25,-9.0); B.add(texBox(.2,.5,1.8,1), X.velvetGreen, x1-.12,.55,-9.0);
      for (const zp of [-9.5,-8.5]) kPillow(B, x1-.4,.62,zp, -PI/2, .4,.4, zp > -9.0 ? X.velvetMustard : X.velvetWine, -.18);
      put(B, cyl(.12,.1,.5,14), M.blackMetal, x1-.3,.25,-10.1); for (let k=0;k<3;k++) put(B, cyl(.012,.012,.8,6), X.leather, x1-.3+(k-1)*.03,.7,-10.1, 0, 0, 0, (k-1)*.08);
      kPlant(g, 2.5,-5.9, 1.5, 'palm', X.potBlack); kPlant(g, 1.6,-5.9, 1.2, 'ficus', X.potTerra);
      kPaint(g, x1-.09, 2.4, -9.2, -PI/2, 1.4, 1.0, 1); wash(g, x1-.5,1.6,-8.2, 5,2.6, -PI/2, '#ffbf78', .26);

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
