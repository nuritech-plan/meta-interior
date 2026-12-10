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
      /* 바 뒤 벽: 위·옆이 없는 떠 있는 선반 둘 — 장식만 올린다 */
      for (const [sx,sw,kind] of [[bxc-2.6,3.3,0],[bxc+2.6,3.3,1]]){ B.add(texBox(sw,.045,.26,1), W, sx,1.82,z0+.15); B.box(sw,.012,.012, M.brass, sx,1.795,z0+.285);
        for (const bxx of [-.7,.7]) B.box(.025,.05,.1, M.blackMetal, sx+bxx*sw/1.4,1.78,z0+.07);
        for (let k=0;k<6;k++){ const x = sx-sw/2+.3+k*(sw-.6)/5, t = (k+kind)%4;
          if (t === 0){ put(B, cyl(.07,.055,.12,14), X.ceramic, x,1.905,z0+.15); for (let q=0;q<3;q++) put(B, cyl(.006,.006,.3+q*.05,4), X.potTerra, x+(q-1)*.025,2.08+q*.02,z0+.15, 0, 0, 0, (q-1)*.18); }
          else if (t === 1){ for (let q=0;q<3;q++) put(B, bxg(.2-q*.02,.035,.15), [X.velvetWine,X.velvetGreen,X.leather][(q+k)%3], x,1.86+q*.036,z0+.15); put(B, sph(.04,1,1,1,8), M.brass, x,1.995,z0+.15); }
          else if (t === 2){ put(B, cyl(.045,.04,.1,12), X.ceramicBlack, x,1.895,z0+.15); put(B, cyl(.045,.04,.1,12), X.lacquerWhite, x+.11,1.895,z0+.17); put(B, sph(.05,1,1,1,10), X.lacquerGreen, x-.1,1.9,z0+.15); }
          else { put(B, cyl(.09,.07,.16,14), X.potTerra, x,1.925,z0+.15); put(B, sph(.11,1,.8,1,10), X.lacquerGreen, x,2.07,z0+.15); } } }
      wash(g, bxc,1.9,z0+.3, 7.8,3.0, 0, '#ffb768', .3);
      for (let k=0;k<5;k++) kPendant(g, B, bx0+1+k*1.7, 2.3, bz+.1, h, 'dome', .17);
      /* 디지털 사이니지: 바 뒤 벽에 넷을 나란히 (천장 선조명·보를 가리지 않는 높이). 사진 슬라이드와 메뉴 슬라이드가 번갈아 나오고 유리 반사가 비친다 */
      const SW = 1.74, SH = 0.98, SY = 2.58;
      const rr = n => { const v = Math.sin(n*127.1)*43758.5453; return v - Math.floor(v); };
      const bokeh = (c2,x,y,w,h,k,c0,c1) => { const gr = c2.createLinearGradient(x,y,x+w,y+h); gr.addColorStop(0,c0); gr.addColorStop(1,c1); c2.fillStyle = gr; c2.fillRect(x,y,w,h);
        for (let i=0;i<16;i++){ const cx = x+rr(i+k*9)*w, cy = y+rr(i+k*9+3)*h*.8, r = (.04+rr(i+k*9+5)*.09)*h, g2 = c2.createRadialGradient(cx,cy,0,cx,cy,r); g2.addColorStop(0,'rgba(255,225,170,.35)'); g2.addColorStop(1,'rgba(255,225,170,0)'); c2.fillStyle = g2; c2.beginPath(); c2.arc(cx,cy,r,0,TAU); c2.fill(); } };
      const shadow = (c2,cx,cy,rx,ry) => { const g2 = c2.createRadialGradient(cx,cy,0,cx,cy,rx); g2.addColorStop(0,'rgba(0,0,0,.55)'); g2.addColorStop(1,'rgba(0,0,0,0)'); c2.save(); c2.translate(cx,cy); c2.scale(1,ry/rx); c2.translate(-cx,-cy); c2.fillStyle = g2; c2.beginPath(); c2.arc(cx,cy,rx,0,TAU); c2.fill(); c2.restore(); };
      const ell = (c2,cx,cy,rx,ry,fill,rot=0) => { c2.save(); c2.translate(cx,cy); c2.rotate(rot); c2.scale(1,ry/rx); c2.fillStyle = fill; c2.beginPath(); c2.arc(0,0,rx,0,TAU); c2.fill(); c2.restore(); };
      const lin = (c2,x0,y0,x1_,y1_,stops) => { const g2 = c2.createLinearGradient(x0,y0,x1_,y1_); stops.forEach(([o,c]) => g2.addColorStop(o,c)); return g2; };
      /* 제품 사진 (그림으로 그린 사진 느낌): 라떼, 아이스커피, 에이드, 크루아상+케이크 */
      const photo = (c2,kind,x,y,w,h) => { c2.save(); c2.beginPath(); c2.rect(x,y,w,h); c2.clip();
        bokeh(c2,x,y,w,h,kind.length, kind === 'ade' ? '#3a4a2a' : '#4a2f1c', kind === 'ade' ? '#14180e' : '#17100a');
        const cx = x+w*.5, cy = y+h*.56, r = Math.min(w,h)*.3;
        ell(c2,cx,y+h*.86,w*.46,h*.1,lin(c2,x,0,x+w,0,[[0,'#5b3b22'],[.5,'#7a5230'],[1,'#4a2e1a']]));
        if (kind === 'latte'){ shadow(c2,cx+r*.2,cy+r*1.15,r*1.8,r*.5); ell(c2,cx,cy+r*.95,r*1.65,r*.5,lin(c2,cx-r,0,cx+r,0,[[0,'#d8d4cc'],[.5,'#ffffff'],[1,'#c4c0b8']]));
          c2.fillStyle = lin(c2,cx-r,0,cx+r,0,[[0,'#cfcac2'],[.35,'#ffffff'],[1,'#b9b4ab']]); c2.beginPath(); c2.moveTo(cx-r,cy); c2.quadraticCurveTo(cx-r*.95,cy+r*1.05,cx,cy+r*1.08); c2.quadraticCurveTo(cx+r*.95,cy+r*1.05,cx+r,cy); c2.fill();
          ell(c2,cx,cy,r,r*.36,'#f4f1ea'); ell(c2,cx,cy+r*.02,r*.88,r*.31,lin(c2,cx,cy-r*.3,cx,cy+r*.3,[[0,'#5a3418'],[1,'#8b5a2e']]));
          for (let i=0;i<6;i++) ell(c2,cx,cy+r*.12-i*r*.045,r*(.5-i*.06),r*(.14-i*.012),'rgba(248,236,214,.92)'); ell(c2,cx,cy-r*.1,r*.05,r*.18,'rgba(60,34,16,.7)');
          c2.strokeStyle = '#e9e5dc'; c2.lineWidth = r*.16; c2.beginPath(); c2.arc(cx+r*1.02,cy+r*.42,r*.34,-1.3,1.3); c2.stroke(); ell(c2,cx-r*.55,cy+r*.5,r*.08,r*.4,'rgba(255,255,255,.5)',.2);
          for (let i=0;i<3;i++){ c2.strokeStyle = 'rgba(255,255,255,.18)'; c2.lineWidth = r*.05; c2.beginPath(); c2.moveTo(cx-r*.2+i*r*.2,cy-r*.5); c2.bezierCurveTo(cx-r*.4+i*r*.2,cy-r*.9,cx+r*.1+i*r*.2,cy-r*1.1,cx-r*.1+i*r*.2,cy-r*1.5); c2.stroke(); } }
        else if (kind === 'iced' || kind === 'ade'){ const gw = r*.95, gh = r*2.2, gx = cx-gw/2, gy = cy-gh*.5, liq = kind === 'iced' ? ['#8a5a34','#3b2012'] : ['#f2d24a','#d98a1a'];
          shadow(c2,cx+r*.3,cy+gh*.5,r*1.2,r*.3); c2.fillStyle = 'rgba(255,255,255,.12)'; c2.beginPath(); c2.roundRect(gx,gy,gw,gh,gw*.12); c2.fill();
          c2.fillStyle = lin(c2,0,gy+gh*.12,0,gy+gh,[[0,liq[0]],[1,liq[1]]]); c2.beginPath(); c2.roundRect(gx+gw*.06,gy+gh*.14,gw*.88,gh*.82,gw*.1); c2.fill();
          for (let i=0;i<6;i++){ c2.save(); c2.translate(gx+gw*(.25+rr(i+4)*.5),gy+gh*(.2+rr(i+8)*.55)); c2.rotate(rr(i)*1.2); c2.fillStyle = 'rgba(255,255,255,.4)'; c2.beginPath(); c2.roundRect(-gw*.16,-gw*.16,gw*.32,gw*.32,gw*.06); c2.fill(); c2.strokeStyle = 'rgba(255,255,255,.6)'; c2.lineWidth = 2; c2.stroke(); c2.restore(); }
          if (kind === 'ade'){ ell(c2,gx+gw*.9,gy+gh*.1,gw*.34,gw*.34,'#f6e36a'); ell(c2,gx+gw*.9,gy+gh*.1,gw*.27,gw*.27,'#f9f0a8'); }
          c2.strokeStyle = '#d6443a'; c2.lineWidth = gw*.07; c2.beginPath(); c2.moveTo(cx+gw*.1,gy+gh*.9); c2.lineTo(cx+gw*.34,gy-gh*.12); c2.stroke();
          c2.fillStyle = lin(c2,gx,0,gx+gw*.3,0,[[0,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]); c2.fillRect(gx+gw*.04,gy+gh*.05,gw*.22,gh*.88);
          for (let i=0;i<14;i++){ ell(c2,gx+rr(i)*gw,gy+gh*(.2+rr(i+2)*.7),2.4,3,'rgba(255,255,255,.35)'); } }
        else { shadow(c2,cx,cy+r*1.0,r*2.2,r*.45); ell(c2,cx,cy+r*.9,r*2.0,r*.62,lin(c2,cx-r*2,0,cx+r*2,0,[[0,'#cdc9c0'],[.5,'#f7f5ef'],[1,'#bdb9b0']]));
          for (let i=-5;i<=5;i++){ const t = i/5, ang = t*1.05, px = cx-r*.7+Math.sin(ang)*r*1.0, py = cy+r*.38-Math.cos(ang)*r*.5, sz = (1-Math.abs(t)*.55)*r*.5; ell(c2,px,py,sz,sz*.72,lin(c2,0,py-sz,0,py+sz,[[0,'#f0b24f'],[.55,'#c97b22'],[1,'#8f4f14']]),ang); ell(c2,px-sz*.15,py-sz*.28,sz*.55,sz*.14,'rgba(255,240,200,.5)',ang); }
          const kx = cx+r*.95, ky = cy+r*.5; c2.fillStyle = lin(c2,0,ky-r*.5,0,ky+r*.4,[[0,'#f4e3c0'],[.4,'#fff6e2'],[1,'#e8c898']]); c2.beginPath(); c2.moveTo(kx-r*.42,ky+r*.36); c2.lineTo(kx+r*.46,ky+r*.36); c2.lineTo(kx+r*.46,ky-r*.1); c2.lineTo(kx-r*.42,ky-r*.1); c2.fill();
          c2.fillStyle = '#6a2b1c'; c2.fillRect(kx-r*.42,ky+r*.12,r*.88,r*.08); c2.fillStyle = '#d83a46'; c2.fillRect(kx-r*.42,ky-r*.03,r*.88,r*.05);
          c2.fillStyle = lin(c2,0,ky-r*.5,0,ky-r*.1,[[0,'#fffaf0'],[1,'#f2dfb8']]); c2.beginPath(); c2.moveTo(kx-r*.42,ky-r*.1); c2.lineTo(kx-r*.2,ky-r*.4); c2.lineTo(kx+r*.68,ky-r*.4); c2.lineTo(kx+r*.46,ky-r*.1); c2.fill();
          for (let i=0;i<3;i++){ ell(c2,kx-r*.05+i*r*.28,ky-r*.28,r*.09,r*.09,'#d62b3c'); ell(c2,kx-r*.08+i*r*.28,ky-r*.31,r*.03,r*.03,'rgba(255,255,255,.7)'); } }
        c2.restore(); };
      const menus = [
        ['COFFEE','커피','latte','오늘의 라떼 5,000',[['Espresso','3,500'],['Americano','4,000'],['Latte','5,000'],['Flat White','5,000'],['Cappuccino','5,000']]],
        ['SPECIALTY','스페셜티','iced','콜드브루 5,500',[['Pour Over','6,500'],['Cold Brew','5,500'],['Mocha','5,500'],['Affogato','6,000'],['Einspanner','6,500']]],
        ['TEA & ADE','티 · 에이드','ade','레몬에이드 5,500',[['Earl Grey','5,000'],['Chamomile','5,000'],['Lemonade','5,500'],['Grapefruit Ade','6,000'],['Matcha Latte','6,000']]],
        ['BAKERY','베이커리','bake','갓 구운 크루아상 4,000',[['Baguette','4,500'],['Croissant','4,000'],['Cheesecake','7,000'],['Tiramisu','7,000'],['Scone','3,500']]]
      ];
      const slideHero = (c2,Wd,H,m) => { photo(c2,m[2],Wd*.36,0,Wd*.64,H); const gr = c2.createLinearGradient(Wd*.3,0,Wd*.62,0); gr.addColorStop(0,'#100c08'); gr.addColorStop(1,'rgba(16,12,8,0)'); c2.fillStyle = '#100c08'; c2.fillRect(0,0,Wd*.36,H); c2.fillStyle = gr; c2.fillRect(Wd*.3,0,Wd*.32,H);
        text(c2,m[0],Wd*.05,H*.3,H*.14,'#f0dca8',{f:F_EN,w:600,sp:H*.012,align:'left'}); text(c2,m[1],Wd*.05,H*.47,H*.1,'#cbb996',{align:'left'}); c2.fillStyle = '#c99a4a'; c2.fillRect(Wd*.05,H*.56,Wd*.12,3);
        text(c2,m[3],Wd*.05,H*.7,H*.075,'#efe6d0',{align:'left'}); text(c2,'NEW',Wd*.05,H*.86,H*.06,'#14100a',{f:F_EN,w:700,align:'left'}); };
      const slideMenu = (c2,Wd,H,m) => { c2.fillStyle = lin(c2,0,0,0,H,[[0,'#1d1710'],[1,'#0c0907']]); c2.fillRect(0,0,Wd,H); photo(c2,m[2],Wd*.7,H*.1,Wd*.3,H*.8); c2.fillStyle = lin(c2,Wd*.62,0,Wd*.74,0,[[0,'#150f0a'],[1,'rgba(21,15,10,0)']]); c2.fillRect(Wd*.62,H*.1,Wd*.12,H*.8);
        c2.fillStyle = '#c99a4a'; c2.fillRect(Wd*.06,H*.2,Wd*.6,2); text(c2,m[0],Wd*.06,H*.11,H*.1,'#e9d3a0',{f:F_EN,w:500,sp:H*.01,align:'left'}); text(c2,m[1],Wd*.66,H*.11,H*.07,'#b9a98a',{align:'right'});
        m[4].forEach(([n,pr],k) => { const y = H*.33+k*H*.125; text(c2,n,Wd*.06,y,H*.068,'#efe6d0',{align:'left'}); text(c2,pr,Wd*.66,y,H*.068,'#e0b968',{f:F_EN,align:'right'}); c2.fillStyle = 'rgba(233,211,160,.18)'; c2.fillRect(Wd*.06,y+H*.045,Wd*.6,1); }); };
      menus.forEach((m,i) => { const mx = bx0+1.0+i*(SW+.1)+(SW-1.74)/2, mz = z0+.075;
        B.box(SW+.08,SH+.08,.05, DK, mx,SY,z0+.04); B.box(SW+.1,.014,.06, M.brass, mx,SY+SH/2+.045,z0+.045); B.box(SW+.1,.014,.06, M.brass, mx,SY-SH/2-.045,z0+.045);
        const pxw = 960, pxh = Math.round(960*SH/SW), cA = canvas(pxw,pxh,(c2,Wd,H)=>slideHero(c2,Wd,H,m)), cB = canvas(pxw,pxh,(c2,Wd,H)=>slideMenu(c2,Wd,H,m)), tA = tex(cA), tB = tex(cB);
        const mat = basic({ map:tA }); mat.toneMapped = false; plane(g, SW,SH, mat, mx,SY,mz, 0,0,0);
        const matB = basic({ map:tB, transparent:true, opacity:0, depthWrite:false }); matB.toneMapped = false; plane(g, SW,SH, matB, mx,SY,mz+.002, 0,0,0);
        /* 반사: 비스듬한 빛줄기 + 위쪽 밝기 + 가장자리 어둡게 */
        label(g, SW,SH, (c2,Wd,H)=>{ const d = c2.createLinearGradient(0,H,Wd,0); d.addColorStop(0,'rgba(255,255,255,0)'); d.addColorStop(.38,'rgba(255,255,255,0)'); d.addColorStop(.46,'rgba(255,240,215,.13)'); d.addColorStop(.52,'rgba(255,240,215,.04)'); d.addColorStop(.6,'rgba(255,240,215,.1)'); d.addColorStop(.68,'rgba(255,255,255,0)'); c2.fillStyle = d; c2.fillRect(0,0,Wd,H);
          const v = c2.createLinearGradient(0,0,0,H); v.addColorStop(0,'rgba(255,235,205,.1)'); v.addColorStop(.35,'rgba(255,235,205,0)'); v.addColorStop(1,'rgba(0,0,0,.18)'); c2.fillStyle = v; c2.fillRect(0,0,Wd,H); c2.strokeStyle = 'rgba(255,255,255,.12)'; c2.lineWidth = 3; c2.strokeRect(1.5,1.5,Wd-3,H-3); }, mx,SY,mz+.004, 0, 512).renderOrder = 3;
        plane(g, SW,SH, glass, mx,SY,mz+.008, 0,0,0);
        wash(g, mx,SY-.9,z0+.6, SW+.5,1.6, 0, '#ffd9a8', .12);
        let t = i*3.5; tickers.push({ zone:I, fn:dt => { t += dt; const q = t % 24, e = k => k*k*(3-2*k);   /* 한 화면을 약 10초 보여주고 1.8초 동안 천천히 겹쳐 바뀐다 */
          matB.opacity = q < 10 ? 0 : q < 11.8 ? e((q-10)/1.8) : q < 22 ? 1 : e(1-(q-22)/2); } }); });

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

      /* ══════ 베이커리 쇼케이스 (북쪽 벽, 바 옆 ~ 입구 쪽, x -0.45 ~ 3.5): 참고 사진처럼 유리 칸마다 금빛 트레이를 계단식으로 놓고 종류별로 담는다 ══════ */
      { const bx = -.45, ex2 = 3.5, len = ex2-bx, cxm = (bx+ex2)/2, zc = z0+.62, zf = zc+.4, NB = 5, sw = len/NB, TA = .14;
        const trayM = X.brassBrushed, tagM = X.paper;
        const crumb = [X.potTerra, X.leather, X.velvetMustard, X.leatherCream, X.potTerra], dough = [X.leatherCream, X.velvetMustard, X.potTerra];
        /* 뒷면·밑받침·금속 틀 */
        B.add(texBox(len,1.6,.02,1), DK, cxm,1.65,z0+.03);
        B.add(texBox(len,.85,.8,1.4), X.tileDark, cxm,.425,zc); B.box(len+.04,.05,.84, DK, cxm,.87,zc); B.box(len,.02,.02, M.warm, cxm,.1,zf+.01);
        for (let i=0;i<=NB;i++){ const x = bx+i*sw; B.box(.05,1.55,.05, DK, x,1.62,zf); B.box(.05,1.55,.05, DK, x,1.62,zc-.4+.06); }
        B.box(len+.05,.04,.05, DK, cxm,2.4,zf); B.box(len+.05,.04,.05, DK, cxm,.9,zf); B.box(len+.05,.03,.8, glass, cxm,2.09,zc);
        for (const xe of [bx,ex2]) B.add(texBox(.008,1.5,.8,1), glass, xe,1.62,zc);
        for (let i=0;i<NB;i++) B.add(texBox(sw-.06,1.2,.008,1), glass, bx+(i+.5)*sw,1.45,zf);
        /* 윗 간판: 어두운 금속 띠에 불 들어오는 글자 */
        B.box(len+.12,.5,.94, M.slatGrey, cxm,2.62,zc+.02); B.box(len+.12,.02,.96, M.brass, cxm,2.88,zc+.02); B.box(len-.1,.02,.05, M.warm, cxm,2.35,zf-.1);
        label(g, len-.2,.4, (c2,Wd,H)=>{ c2.save(); c2.shadowColor = 'rgba(255,214,150,.9)'; c2.shadowBlur = H*.25; text(c2,'BAKERY',Wd*.3,H*.5,H*.6,'#fff3d6',{f:F_EN,w:600,sp:H*.1}); c2.restore(); text(c2,'매일 아침 구운 빵과 케이크',Wd*.74,H*.5,H*.26,'#ffe9bd',{sp:H*.04}); }, cxm,2.62,zf+.075, 0, 1536);
        pool(g, cxm,zf+.8, len,1.0, '#ffbf78', .3); wash(g, cxm,1.7,zf+.5, len+.4,2.4, 0, '#ffb768', .24);
        const secs = [['바게트','4,500'],['깜파뉴','6,000'],['크루아상','4,000'],['케이크','7,500'],['샌드위치','6,500']];
        secs.forEach(([nm,pr],si) => { const sx = bx+(si+.5)*sw;
          for (let t=0;t<3;t++){ const yT = .98+t*.37;
            put(B, bxg(sw-.12,.02,.52), trayM, sx,yT,zc, 0, TA); B.box(sw-.12,.035,.015, trayM, sx,yT-.045,zc+.255);
            B.box(sw-.1,.02,.03, M.warm, sx,yT+.34,zc+.12);
            for (let row=0;row<2;row++){ const zi = zc+.12-row*.2, yi = yT+.011 - (zi-zc)*Math.sin(TA);
              for (let x=sx-sw/2+.12, k=row+t; x<sx+sw/2-.1; k++){ const z = zi+((k*7)%5-2)*.012;
                if (si === 0){ put(B, cyl(.032,.028,.46,8), crumb[(k+row)%2 ? 0 : 1], x,yi+.04,z, 0, 0, 0, PI/2+((k%3)-1)*.06); put(B, cyl(.03,.026,.44,8), crumb[1], x,yi+.04,z+.07*0, 0, 0, 0, PI/2); x += .22; if (x > sx+sw/2-.28) break; }
                else if (si === 1){ put(B, sph(.11,1,.62,1,12), crumb[(k+t)%2 ? 0 : 1], x,yi+.07,z); for (let q=0;q<3;q++) put(B, bxg(.1,.006,.008), dough[0], x-.04+q*.04,yi+.12,z, 0, 0, .3*(q-1)); x += .25; }
                else if (si === 2){ for (let q=0;q<2;q++) put(B, sph(.062,1.6,.75,1,8), q ? crumb[0] : crumb[1], x,yi+.05+q*.035,z, (k%3)*.4, 0, .1*(q-.5)); x += .17; }
                else if (si === 3){ put(B, cyl(.1,.1,.012,18), tagM, x,yi+.008,z); put(B, cyl(.085,.085,.07,18), [X.lacquerWhite,X.velvetWine,X.velvetMustard,X.leather][(k+t)%4], x,yi+.05,z); put(B, sph(.03,1,.8,1,6), X.velvetWine, x,yi+.1,z); x += .22; }
                else { put(B, bxg(.17,.06,.11), dough[(k+t)%3], x,yi+.04,z); put(B, bxg(.17,.008,.11), X.potTerra, x,yi+.075,z); put(B, bxg(.17,.012,.11), X.lacquerGreen, x,yi+.065,z, 0); x += .2; } } }
            B.box(.2,.08,.01, tagM, sx,yT-.015,zc+.285, 0, TA*.4); }
          label(g, sw*.8,.12, (c2,Wd,H)=>{ c2.fillStyle = '#faf6ee'; c2.fillRect(0,0,Wd,H); text(c2,nm+'  '+pr+'원',Wd/2,H/2,H*.58,'#2a2018',{}); }, sx,.935,zf+.012, 0, 512); });
      }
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
