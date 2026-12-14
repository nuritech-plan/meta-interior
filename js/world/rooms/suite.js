'use strict';
/* 4번 쇼룸: 5성급 호텔 스위트룸 (참고 사진: 격자 우물천장과 아치창이 있는 대형 거실, 은박 벽화 침실, 대리석 욕실)
   배치(위에서): 동쪽(문 쪽) 큰 거실·다이닝 / 서쪽 위쪽 침실 / 서쪽 아래쪽(안쪽) 욕실 / 동쪽 안쪽 드레싱룸.
   거실 남쪽 벽은 아치창 다섯 개, 서쪽 벽은 책장과 TV 장. 천장 높이 4.8m */
(() => {
  const I = 4, R = WORLD.rooms[I], { x0,x1,z0,z1,h } = R, dz = R.door.z, WX = -7.0, BZ = -65.5, DZ = -70.2;
  const XW = -14.3, BS = -56.6, ZN = -73.8, BED_Z = -61.0;     // 침실·욕실 안쪽 벽: 서쪽 XW, 침실 남쪽 BS, 욕실 북쪽 ZN
  HALLS[I] = {
    en:'HOTEL SUITE', name:'5성급 스위트룸 쇼룸',
    stops:[
      { name:'스위트 거실', cam:[2.5, dz, 90] },
      { name:'위스키 바', cam:[-1.2,-56.65, -90] },
      { name:'침실', cam:[-7.15, BED_Z, 90] },
      { name:'욕실 · 욕조', room:true, cam:[-8.5,-67.2, 28] },
      { name:'드레싱룸', room:true, cam:[-2.0,-71.5, 0] }
    ],
    /* 정차 지점 사이 직행 길 (중간 지점을 거치지 않는다). 방은 모두 문 앞에서 바라본다 */
    direct(j,k){
      if (j >= k) return null;
      const T = [[2.4,-67.0,10],[1.7,-69.1,60],[-.2,-69.3,90],[-1.8,-69.4,30],[-2.0,-71.5,0]];            // 거실 동쪽 벽을 따라 드레싱룸 문으로
      const P = {
        '0_1':[[2.5,dz,90],[2.3,-63.0,150],[1.8,-60.6,175],[0.6,-58.9,-120],[-1.2,-56.65,-90]],
        '0_2':[[2.5,dz,90],[1.6,-61.0,62],[-.4,-58.3,72],[-4.0,-58.5,85],[-7.15,BED_Z,90]],
        '1_2':[[-1.2,-56.65,-90],[-2.3,-58.5,-30],[-3.0,-59.2,50],[-4.8,-60.2,85],[-7.15,BED_Z,90]],
        '2_3':[[-7.15,BED_Z,90],[-8.4,-62.4,40],[-8.5,-63.8,10],[-8.5,-65.4,0],[-8.5,-67.2,28]],
        '0_4':[[2.5,dz,90], ...T],
        '1_4':[[-1.2,-56.65,-90],[1.0,-58.6,-45],[2.3,-61.0,-10], ...T],
        '2_4':[[-7.15,BED_Z,90],[-5.4,-62.6,25],[-5.0,-67.0,10],[-3.0,-69.3,45],[-2.0,-70.4,0],[-2.0,-71.5,0]]
      };
      if (k === 4) return j === 3 ? join(rev(P['2_3']), P['2_4']) : P[j+'_4'];
      const out = []; let cur = j;
      while (cur < k){ const nx = cur === 0 ? (k === 1 ? 1 : 2) : cur+1; out.push(P[cur+'_'+nx]); cur = nx; }
      return out.length === 1 ? out[0] : join(...out);
    },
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

      /* 침실·욕실 벽 꾸밈 도구: 면 f 에서 방 쪽(side)으로 .04 두께 덮개를 붙인다 (ax 'x' = 면이 x 에 수직) */
      const OV = .04;
      const skin = (ax, f, side, a0, a1, mat, y0, y1, tile=1.2) => {
        if (a1-a0 < .01 || y1-y0 < .01) return;
        if (ax === 'x') B.add(texBox(OV,y1-y0,a1-a0,tile), mat, f+side*OV/2,(y0+y1)/2,(a0+a1)/2);
        else B.add(texBox(a1-a0,y1-y0,OV,tile), mat, (a0+a1)/2,(y0+y1)/2,f+side*OV/2);
      };
      const bar = (ax, f, side, a0, a1, y0, y1, mat, d=.05, off=OV) => {
        if (a1-a0 < .005 || y1-y0 < .005) return;
        if (ax === 'x') B.box(d,y1-y0,a1-a0, mat, f+side*(off+d/2),(y0+y1)/2,(a0+a1)/2);
        else B.box(a1-a0,y1-y0,d, mat, (a0+a1)/2,(y0+y1)/2,f+side*(off+d/2));
      };
      const gframe = (ax, f, side, a0, a1, y0, y1, w=.035) => {
        bar(ax,f,side,a0,a1,y0,y0+w, M.gold,.05); bar(ax,f,side,a0,a1,y1-w,y1, M.gold,.05);
        bar(ax,f,side,a0,a0+w,y0,y1, M.gold,.05); bar(ax,f,side,a1-w,a1,y0,y1, M.gold,.05);
        bar(ax,f,side,a0+w+.03,a1-w-.03,y0+w+.03,y1-w-.03, M.warm,.012, OV);
      };
      /* 벽 한 면: 아래는 판넬(wainscot), 위는 벽지, 금 레일과 크라운. gaps [[시작,끝,문높이]] 는 문 */
      const dress = (ax, f, side, a0, a1, o={}) => {
        const gaps = (o.gaps || []).slice().sort((p,q) => p[0]-q[0]); const spans = []; let cur = a0;
        for (const [g0,g1,gh] of gaps){ spans.push([cur,g0]); if (o.up) skin(ax,f,side,g0,g1,o.up,gh,h,o.upTile || 1.2); cur = g1; }
        spans.push([cur,a1]);
        for (const [s0,s1] of spans){
          if (s1-s0 < .02) continue;
          skin(ax,f,side,s0,s1,o.lo || M.walnutDark,0,1.05,o.loTile || 1);
          if (o.up) skin(ax,f,side,s0,s1,o.up,1.05,h,o.upTile || 1.2);
          bar(ax,f,side,s0,s1,1.05,1.1, M.gold,.07);
          bar(ax,f,side,s0,s1,.0,.1, M.brass,.05);
        }
        bar(ax,f,side,a0,a1,h-.09,h, M.gold,.09); bar(ax,f,side,a0,a1,h-.12,h-.09, M.warm,.03);
      };
      /* 벽 조명 (촛대형) */
      const sconce = (x, y, z, nx, nz) => {
        put(B, bxg(.03,.18,.07), M.brass, x,y,z);
        put(B, cyl(.04,.06,.14,14), X.shade, x+nx*.12,y+.1,z+nz*.12); put(B, sph(.022,1,1.5,1,8), X.glowBulb, x+nx*.12,y+.1,z+nz*.12);
        halo(g, x+nx*.12,y+.1,z+nz*.12, .8, '#ffd8a0', .26);
      };
      /* 크리스털 (반투명 한 묶음) */
      const C = new Batch(), dropG = new THREE.OctahedronGeometry(.04,0), beadG = new THREE.SphereGeometry(.014,8,6);
      const drop = (x,y,z,s=1) => put(C, dropG, X.crystal, x,y,z, 0,0,0,0, s,s*2.2,s);
      const bead = (x,y,z) => put(C, beadG, X.crystal, x,y,z);
      /* 화려한 다단 샹들리에: tiers [{r, dy(천장에서 내려온 거리), n(촛불 수)}] */
      const grand = (cx, cz, top, tiers) => {
        const last = tiers[tiers.length-1], bot = top - last.dy - .3;
        put(B, cyl(.34,.42,.06,32), M.brass, cx,top-.03,cz); put(B, cyl(.12,.12,.12,16), M.gold, cx,top-.12,cz);
        put(B, cyl(.035,.035,top-bot,10), M.brass, cx,(top+bot)/2,cz); put(B, sph(.11,1,1.6,1,14), M.gold, cx,bot,cz);
        for (const t of tiers){
          const y = top - t.dy, r = t.r;
          put(B, new THREE.TorusGeometry(r,.024,8,72), M.gold, cx,y,cz, 0, PI/2); put(B, new THREE.TorusGeometry(r*.8,.012,6,64), M.brass, cx,y-.07,cz, 0, PI/2);
          put(B, sph(.09,1,1.4,1,12), M.gold, cx,y+.5,cz);
          for (let i=0;i<t.n;i++){
            const a = i/t.n*TAU, a2 = (i+1)/t.n*TAU, px = cx+Math.cos(a)*r, pz = cz+Math.sin(a)*r;
            if (i % 2 === 0){ const arm = new THREE.CatmullRomCurve3([V3(cx,y+.5,cz), V3(cx+Math.cos(a)*r*.45,y+.68,cz+Math.sin(a)*r*.45), V3(px,y+.04,pz)]); B.add(new THREE.TubeGeometry(arm,14,.012,6,false), M.brass); }
            put(B, cyl(.04,.025,.04,10), M.gold, px,y+.02,pz); put(B, cyl(.016,.016,.12,8), X.ceramic, px,y+.1,pz); put(B, sph(.022,1,1.6,1,8), X.glowBulb, px,y+.19,pz);
            drop(px,y-.1,pz,1.3); drop(px,y-.3,pz,.9);
            const m = Math.max(4, Math.round(r*3.2));                                  // 구슬 늘어뜨림
            for (let k=1;k<=m;k++){ const u = k/(m+1), aa = lerp(a,a2,u), sag = Math.sin(PI*u)*(.16+r*.06);
              const bx = cx+Math.cos(aa)*r, bz = cz+Math.sin(aa)*r; bead(bx,y-.04-sag,bz); if (k === Math.ceil(m/2)) drop(bx,y-.04-sag-.12,bz,1.1); }
          }
        }
        for (let k=0;k<11;k++) drop(cx, bot-.08-k*.11, cz, 1.5-k*.1);                    // 가운데 폭포
        halo(g, cx, top-tiers[0].dy, cz, tiers[0].r*3.2, '#ffe3b0', .3); halo(g, cx, top-last.dy, cz, last.r*3, '#fff0d0', .26);
      };
      const candelabra = (x, z, hh=1.4) => {
        put(B, cyl(.16,.2,.05,20), M.gold, x,.025,z); put(B, cyl(.018,.03,hh,10), M.gold, x,hh/2,z);
        for (const s of [-1,0,1]){ const px = x+s*.2; put(B, cyl(.01,.01,.22,6), M.gold, px,hh+.0-s*s*.06,z); put(B, cyl(.03,.02,.04,8), M.gold, px,hh+.1-s*s*.06,z); put(B, cyl(.014,.014,.12,8), X.ceramic, px,hh+.17-s*s*.06,z); put(B, sph(.02,1,1.6,1,8), X.glowBulb, px,hh+.27-s*s*.06,z); }
        put(B, new THREE.TorusGeometry(.2,.01,6,20,PI), M.gold, x,hh+.0,z, 0, 0, PI);
        halo(g, x,hh+.2,z, .9, '#ffd8a0', .24);
      };

      /* 칸막이와 문 (문은 모두 높게). 침실 x XW~WX, 욕실 같은 폭 */
      partition(B, wall, [WX,z0],[WX,z1], { t:.2, h, open:[{ c:BED_Z, w:2.4, h:3.1 }], frame:M.brass });
      partition(B, X.plasterDark, [XW-.2,BZ],[WX,BZ], { t:.2, h, open:[{ c:-8.5, w:1.7, h:3.0 }], frame:M.brass });
      partition(B, X.plasterDark, [XW-.1,ZN-.2],[XW-.1,BS+.2], { t:.2, h });
      partition(B, X.plasterDark, [XW-.2,BS+.1],[WX,BS+.1], { t:.2, h });
      partition(B, wall, [WX,DZ],[x1,DZ], { t:.2, h, open:[{ c:-2.0, w:1.9, h:3.0 }], frame:M.brass });
      /* 방 입구 이동 버튼 (벽 덮개가 .04 두꺼워서 방 안쪽 버튼은 그만큼 띄운다) */
      doorButton(g, I, WX+.115, 1.5, BED_Z+2.0, PI/2, '침실 들어가기', HALL_FIRST[I]+2, [WX, BED_Z]);
      doorButton(g, I, WX-.19, 1.5, BED_Z+1.9, -PI/2, '거실로', HALL_FIRST[I], [WX, BED_Z]);
      doorButton(g, I, -0.7, 1.5, DZ+.19, 0, '드레싱룸 들어가기', HALL_FIRST[I]+4, [-2.0, DZ]);
      doorButton(g, I, -0.7, 1.5, DZ-.19, PI, '거실로', HALL_FIRST[I], [-2.0, DZ]);
      doorButton(g, I, -10.4, 1.5, BZ+.19, 0, '욕실 들어가기', HALL_FIRST[I]+3, [-8.5, BZ]);
      doorButton(g, I, -10.4, 1.5, BZ-.19, PI, '침실로', HALL_FIRST[I]+2, [-8.5, BZ]);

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
      kShelf(g, B, sx, 0, -63.0, 1.0, 3.7, .42, 7, M.walnutDark, ['vases','books','books','bottles'], PI/2);
      B.add(texBox(.12,3.7,3.8,1), M.walnutDark, WX+.12,1.85,-65.4);
      B.box(.06,2.0,3.5, M.black, WX+.2,2.15,-65.35); B.box(.02,1.92,3.42, X.ceramicBlack, WX+.235,2.15,-65.35);
      label(g, 3.4,1.9, (c2,Wd,H)=>{ const gr = c2.createLinearGradient(0,0,Wd,H); gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(.28,'rgba(255,255,255,.0)'); gr.addColorStop(.36,'rgba(255,255,255,.16)'); gr.addColorStop(.46,'rgba(255,255,255,0)'); gr.addColorStop(.62,'rgba(255,255,255,.07)'); gr.addColorStop(.7,'rgba(255,255,255,0)'); c2.fillStyle = gr; c2.fillRect(0,0,Wd,H); }, WX+.25,2.15,-65.35, PI/2, 512);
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
      kPlant(g, -6.3,-55.1, 1.2, 'palm');
      /* 다이닝: 대리석 상판 긴 식탁, 의자 여덟, 구슬 샹들리에 */
      kTableRect(B, -.2,-67.6, 3.4,1.1, 0, { h:.76, top:M.marbleWhite, leg:M.blackMetal });
      for (const cx of [-1.3,-.2,.9]){ kChair(B, cx,-68.62, 0, { seat:X.velvetSand, frame:M.blackMetal }); kChair(B, cx,-66.58, PI, { seat:X.velvetSand, frame:M.blackMetal }); }
      kChair(B, -2.05,-67.6, PI/2, { seat:X.velvetSand, frame:M.blackMetal }); kChair(B, 1.65,-67.6, -PI/2, { seat:X.velvetSand, frame:M.blackMetal });
      put(B, cyl(.08,.1,.28,16), X.ceramic, -.2,.9,-67.6); for (let i=0;i<9;i++){ const a = i/9*TAU, r = rnd(.03,.14); put(B, sph(.06,1,.8,1,10), X.linen, -.2+Math.cos(a)*r,1.08+rnd(0,.1),-67.6+Math.sin(a)*r); }
      put(B, cyl(.1,.1,.02,20), M.brass, -.2,h-.01,-67.6);
      for (let i=0;i<11;i++){ const a = i/11*TAU*1.7, r = .15+.5*((i*37)%10)/10, px = -.2+Math.cos(a)*r, pz = -67.6+Math.sin(a)*r*.6, py = h-1.0-((i*53)%10)/10*1.1;
        put(B, bxg(.006,h-py,.006), M.blackMetal, px,(h+py)/2,pz); mesh(g, sph(.12,1,1,1,18), X.glowBulb, px,py,pz); halo(g, px,py,pz, .42, '#ffd8a0', .28); }
      pool(g, -.2,-67.6, 4.6,3.2, '#ffd9a8', .26);
      /* ── 위스키 바 (동쪽 벽 창가 쪽): 병 진열장 + 가죽 상판 카운터 + 스툴 + 유리잔 걸이 ── */
      const wz0 = -58.4, wz1 = -54.9, wzc = (wz0+wz1)/2, wl = wz1-wz0;
      B.add(texBox(.58,.95,wl+.2,1), M.walnutDark, x1-.31,.475,wzc); B.add(texBox(.66,.05,wl+.26,1), M.marbleDark, x1-.31,.975,wzc); B.box(.68,.012,wl+.28, M.gold, x1-.31,.95,wzc);
      /* 병 진열장 (참고 사진처럼): 한 줄로 세우고, 병 사이는 병 한 개 폭보다 좁게 띄우고, 병 모양을 다양하게 */
      { const gl = (c,o={}) => std({ color:c, roughness:o.r === undefined ? .12 : o.r, metalness:o.m === undefined ? .1 : o.m, transparent:!!o.t, opacity:o.op === undefined ? 1 : o.op });
        const GM = { amber:gl('#9a4c14'), honey:gl('#c98a2a'), green:gl('#173a1c'), dark:gl('#150c0e'), burg:gl('#2c0a12'), clear:gl('#dfe9ea',{ t:1, op:.45, r:.05 }), blue:gl('#1d3a6e'), tea:gl('#6b3b16'), rose:gl('#b86a5a') };
        const LB = [gl('#efe6d0',{ r:.7, m:0 }), gl('#8a1c1c',{ r:.7, m:0 }), gl('#1b1b1b',{ r:.7, m:0 }), gl('#c9a238',{ r:.4, m:.5 }), gl('#1d3a6e',{ r:.7, m:0 }), gl('#2e5a3a',{ r:.7, m:0 })];
        const cap = gl('#141414',{ r:.4, m:.3 }), foil = [gl('#c9a238',{ r:.3, m:.6 }), gl('#7a1520',{ r:.4, m:.2 }), gl('#202020',{ r:.4, m:.2 })];
        const bz0 = wz0-.05, bz1 = wz1+.05, bx = x1-.24;
        let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
        /* 병 모양: 지름을 돌려준다 (다음 병과의 간격에 쓴다) */
        const bottle = (kind, z, y) => { const m = [GM.amber,GM.honey,GM.green,GM.dark,GM.burg,GM.tea,GM.blue,GM.rose][(rnd()*8)|0], lb = LB[(rnd()*LB.length)|0];
          if (kind === 0){ const r = .036+rnd()*.012, h = .17+rnd()*.05; put(B, cyl(r,r,h,14), m, bx,y+h/2,z); put(B, cyl(r*.45,r,.04,14), m, bx,y+h+.02,z); put(B, cyl(r*.4,r*.4,.07,10), m, bx,y+h+.075,z); put(B, cyl(r*.5,r*.5,.028,10), cap, bx,y+h+.125,z); put(B, cyl(r+.001,r+.001,h*.5,14), lb, bx,y+h*.45,z); return r*2; }
          if (kind === 1){ const r = .036, h = .2; put(B, cyl(r,r,h,14), m, bx,y+h/2,z); put(B, cyl(.012,r,.06,12), m, bx,y+h+.03,z); put(B, cyl(.012,.012,.09,10), m, bx,y+h+.1,z); put(B, cyl(.015,.015,.045,10), foil[(rnd()*3)|0], bx,y+h+.16,z); put(B, cyl(r+.001,r+.001,.09,14), lb, bx,y+.09,z); return r*2; }
          if (kind === 2){ const r = .04; put(B, cyl(r*.75,r,.2,14), m, bx,y+.1,z); put(B, cyl(.015,r*.75,.08,12), m, bx,y+.24,z); put(B, cyl(.015,.015,.07,10), m, bx,y+.315,z); put(B, cyl(.017,.017,.04,10), foil[(rnd()*3)|0], bx,y+.37,z); put(B, cyl(r*.78,r*.9,.08,14), lb, bx,y+.09,z); return r*2; }
          if (kind === 3){ const r = .03, h = .3; put(B, cyl(r,r,h,14), GM.clear, bx,y+h/2,z); put(B, cyl(r*.86,r*.86,h*.7,14), [GM.blue,GM.rose,GM.honey,GM.green][(rnd()*4)|0], bx,y+h*.37,z); put(B, cyl(.012,r,.05,10), GM.clear, bx,y+h+.025,z); put(B, cyl(.014,.014,.04,8), M.chrome, bx,y+h+.07,z); return r*2; }
          if (kind === 4){ const r = .075; put(B, sph(r,1,.82,1,14), m, bx,y+.07,z); put(B, cyl(.018,.04,.08,10), m, bx,y+.17,z); put(B, cyl(.016,.016,.05,8), cap, bx,y+.23,z); put(B, cyl(r*.9,r*.9,.07,14), lb, bx,y+.07,z); return r*2; }
          if (kind === 5){ const r = .06; put(B, sph(r,1,1.15,1,14), GM.clear, bx,y+.07,z); put(B, sph(r*.85,1,.8,1,12), GM.honey, bx,y+.055,z); put(B, cyl(.016,.03,.1,10), GM.clear, bx,y+.19,z); put(B, sph(.026,1,1,1,8), M.gold, bx,y+.27,z); return r*2; }
          if (kind === 6){ const r = .046, h = .34; put(B, cyl(r,r,h,14), lb, bx,y+h/2,z); put(B, cyl(r+.001,r+.001,.014,14), M.gold, bx,y+h-.01,z); put(B, cyl(r+.001,r+.001,.014,14), M.gold, bx,y+.01,z); return r*2; }
          const w = .085, h = .3; put(B, bxg(w,h,w), lb, bx,y+h/2,z); put(B, bxg(w+.002,.02,w+.002), M.gold, bx,y+h*.75,z); return w; };
        const planks = [1.15,1.55,1.95,2.35,2.75];
        for (const y of planks){ B.box(.4,.03,bz1-bz0, M.walnutDark, x1-.2,y,wzc); B.box(.01,.012,bz1-bz0-.06, M.warm, x1-.37,y-.03,wzc); }
        for (const zz of [bz0,bz1,bz0+(bz1-bz0)/3,bz0+(bz1-bz0)*2/3]) B.box(.4,1.62,.03, M.walnutDark, x1-.2,1.96,zz);
        B.box(.02,1.6,bz1-bz0, X.travertine, x1-.015,1.96,wzc);
        const kinds = [[0,0,1,2,0,3,4,0,5,1],[1,1,2,0,1,3,1,2,0,4],[2,3,0,1,5,0,3,2,4,0],[6,7,6,7,6,6,7,6,7,6]];
        [1.15+.03/2,1.55+.015,1.95+.015,2.35+.015].forEach((y,i) => { if (i === 0) return; const kd = kinds[i-1]; let z = bz0+.08, n = 0;
          while (z < bz1-.07){ const d = bottle(kd[n++ % kd.length] , z, y); z += d + .03 + rnd()*.025; } });
        { const kd = kinds[3]; let z = bz0+.08, n = 0; while (z < bz1-.07){ const d = bottle(kd[n++ % kd.length], z, 2.765); z += d + .04 + rnd()*.02; } }
        /* 맨 아래 칸: 유리잔 두 줄 (텀블러·와인잔) */
        for (let z=bz0+.1, k=0; z<bz1-.1; z+=.078, k++){ for (const dx of [-.05,.06]) { put(B, cyl(.034,.03,.085,12), M.glass, bx+dx,1.2,z); } }
        for (let z=bz0+.12, k=0; z<bz1-.1; z+=.1, k++) if (k%2){ put(B, cyl(.032,.032,.004,12), M.glass, bx+.14,1.168,z); put(B, cyl(.004,.004,.09,6), M.glass, bx+.14,1.213,z); put(B, sph(.04,1,1.25,1,10), M.glass, bx+.14,1.3,z); }
      }
      B.box(.03,2.5,wl, M.warm, x1-.04,2.35,wzc); wash(g, x1-.5,2.4,wzc, wl+1,3.2, -PI/2, '#ffb35c', .3);
      const amber2 = std({ color:'#9a4c14', roughness:.18, metalness:.05 });
      B.add(texBox(.7,.9,wl,1), M.walnutDark, 1.95,.45,wzc); for (let z=wz0+.12; z<wz1; z+=.2) B.box(.04,.82,.04, M.walnut, 1.58,.45,z);
      B.add(texBox(.8,.06,wl+.1,1), X.leather, 1.93,1.0,wzc); B.box(.84,.015,wl+.14, M.gold, 1.93,.97,wzc);
      B.box(.04,.04,wl, M.brass, 1.5,.2,wzc); for (const z of [wz0+.1,wz1-.1]) B.box(.04,.2,.04, M.brass, 1.5,.12,z);
      for (let k=0;k<4;k++){ const z = wz0+.45+k*.85; put(B, cyl(.2,.2,.04,20), X.leather, 1.1,.72,z); put(B, cyl(.2,.2,.03,20), M.gold, 1.1,.69,z); put(B, cyl(.02,.02,.66,8), M.blackMetal, 1.1,.36,z); put(B, cyl(.18,.18,.02,18), M.brass, 1.1,.01,z); put(B, new THREE.TorusGeometry(.16,.01,6,20), M.brass, 1.1,.3,z, 0, PI/2); }
      for (let k=0;k<5;k++){ const z = wz0+.25+k*.7; put(B, cyl(.03,.026,.08,10), X.ceramic, 1.95,1.05,z); put(B, cyl(.02,.02,.002,8), M.warm, 1.95,1.09,z); }
      put(B, cyl(.1,.1,.25,14), M.glass, 1.95,1.15,wzc-.4); put(B, cyl(.08,.1,.18,14), X.lacquerGreen, 1.95,1.12,wzc+.5); put(B, cyl(.12,.12,.2,14), M.chrome, 1.95,1.15,wzc+.05); put(B, cyl(.03,.03,.12,8), M.gold, 1.95,1.31,wzc+.05);
      B.box(.04,.04,wl, M.gold, 2.0,2.55,wzc); for (const z of [wz0+.1,wz1-.1]) B.box(.02,.7,.02, M.gold, 2.0,2.9,z);
      for (let k=0;k<12;k++){ const z = wz0+.2+k*(wl-.4)/11; put(B, cyl(.004,.004,.1,4), M.gold, 2.0,2.45,z); put(B, cyl(.035,.01,.1,10), M.glass, 2.0,2.36,z); }
      /* 잔: 와인잔·위스키 텀블러·디캔터를 카운터마다 줄지어 놓는다 */
      const wineGlass = (x,y,z) => { put(B, cyl(.032,.032,.004,12), M.glass, x,y+.002,z); put(B, cyl(.004,.004,.09,6), M.glass, x,y+.05,z); put(B, sph(.04,1,1.25,1,10), M.glass, x,y+.14,z); };
      const tumbler = (x,y,z,full) => { put(B, cyl(.034,.03,.085,12), M.glass, x,y+.043,z); if (full) put(B, cyl(.028,.026,.04,12), honeyGlass, x,y+.025,z); };
      const decanter = (x,y,z) => { put(B, sph(.09,1,.85,1,14), M.glass, x,y+.08,z); put(B, cyl(.02,.03,.16,10), M.glass, x,y+.22,z); put(B, sph(.026,1,1,1,8), M.gold, x,y+.32,z); put(B, sph(.075,1,.6,1,12), honeyGlass, x,y+.06,z); };
      const honeyGlass = std({ color:'#c98a2a', roughness:.2, metalness:.05 });
      for (let k=0;k<8;k++){ wineGlass(x1-.42, 1.0, wz0+.25+k*.1); tumbler(x1-.5, 1.0, wz0+.28+k*.1, k%3 === 0); }
      for (let k=0;k<5;k++) { wineGlass(x1-.24, 1.0, wz0+1.5+k*.11); tumbler(x1-.24, 1.0, wz0+2.2+k*.1, k%2); }
      decanter(x1-.45,1.0,wz1-.55); decanter(x1-.45,1.0,wz1-.9); put(B, cyl(.11,.09,.2,14), M.chrome, x1-.4,1.1,wz1-.25); put(B, cyl(.1,.1,.02,14), M.warm, x1-.4,1.2,wz1-.25);
      for (let k=0;k<4;k++){ const z = wz0+.45+k*.85+.42; tumbler(1.8,1.03,z,1); tumbler(1.9,1.03,z+.12,0); wineGlass(2.05,1.03,z-.1); wineGlass(2.05,1.03,z+.05); }
      decanter(1.95,1.03,wz0+.1+.15); put(B, cyl(.035,.03,.28,12), amber2, 1.65,1.17,wz1-.3); put(B, cyl(.014,.018,.07,8), amber2, 1.65,1.34,wz1-.3);
      kPendant(g, B, 2.0, 2.3, wz0+.6, h, 'cone', .17); kPendant(g, B, 2.0, 2.3, wzc, h, 'cone', .17); kPendant(g, B, 2.0, 2.3, wz1-.6, h, 'cone', .17);
      pool(g, 1.9,wzc, 2.6,wl+.8, '#ffb35c', .34);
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
      B.box(.03,2.2,.9, molding, x1-.02,1.7,-61.8);

      /* ════════ 침실 (x XW~WX, z BZ~BS) — 어두운 다마스크 벽, 은박 벽화, 크리스털 샹들리에 ════════ */
      const BX0 = XW, BX1 = WX-.1, BZ0 = BZ+.1, BZ1 = BS;
      dress('x', XW, 1, BZ0, BZ1, { up:X.damask });
      dress('z', BS, -1, XW, -13.3, { up:X.damask });
      dress('z', BS, -1, -8.0, BX1, { up:X.damask });
      skin('z', BS, -1, -13.3, -8.0, M.walnutDark, 0, 1.0, 1); skin('z', BS, -1, -13.3, -8.0, X.damask, 4.1, h, 1.2);
      bar('z', BS, -1, -13.3, -8.0, 1.0, 1.06, M.gold, .1); bar('z', BS, -1, -13.3, -8.0, h-.09, h, M.gold, .09);
      dress('x', WX-.1, -1, BZ0, BZ1, { up:X.damask, gaps:[[BED_Z-1.26, BED_Z+1.26, 3.16]] });
      dress('z', BZ+.1, 1, XW, BX1, { up:X.damask, gaps:[[-9.41,-7.59,3.1]] });
      /* 바닥: 카펫 둘 */
      B.add(texBox(6.6,.014,8.0,1.8), X.carpetGrey, -10.7,.009,-61.0);
      B.add(texBox(3.6,.016,4.2,1), X.chevronGrey, -12.2,.012,BED_Z);
      /* 머리맡: 베이지 가죽 + 은박 벽화(금 테두리) */
      B.add(texBox(.1,1.25,5.8,1), X.velvetSand, XW+.07,.625,BED_Z);
      plane(g, 5.8,2.5, X.mural, XW+.055,2.55,BED_Z, 0,PI/2,0);
      B.box(.05,.05,5.9, M.gold, XW+.07,1.28,BED_Z); B.box(.05,.05,5.9, M.gold, XW+.07,3.82,BED_Z);
      for (const s of [-1,1]) B.box(.05,2.57,.05, M.gold, XW+.07,2.55,BED_Z+s*2.95);
      B.box(.03,.03,5.8, M.warm, XW+.1,3.9,BED_Z); wash(g, XW+.2,2.5,BED_Z, 6.2,3.0, PI/2, '#ffe0b8', .3);
      /* 침대 (머리는 서쪽) */
      const Lb = frameOf(B, XW+1.55, BED_Z, PI/2);
      Lb(slb(2.2,2.5,.32,.05,.03), X.velvetSand, 0,.26,0, -PI/2);
      Lb(slb(2.0,2.3,.3,.1,.04), X.linen, 0,.57,.02, -PI/2);
      Lb(slb(2.06,1.7,.1,.07,.03), X.linen, 0,.74,.3, -PI/2);
      Lb(slb(2.1,.6,.07,.04,.02), X.tweedDark, 0,.79,.78, -PI/2);
      Lb(slb(2.5,1.25,.14,.05,.03), X.velvetSand, 0,.8,-1.28);
      for (const sxp of [-.55,.55]){ Lb(slb(.8,.5,.16,.08,.03), X.linen, sxp,.9,-.9, -.32); Lb(slb(.7,.4,.14,.07,.03), X.linen, sxp*.9,.96,-.65, -.4); }
      Lb(slb(.5,.4,.12,.06,.02), X.velvetMustard, -.35,.88,-.45, -.45); Lb(slb(.5,.4,.12,.06,.02), X.pillowGeo, .35,.88,-.45, -.45);
      /* 침대 발치 벤치 */
      const Lf = frameOf(B, -10.9, BED_Z, PI/2);
      Lf(slb(2.0,.5,.3,.07,.03), X.tweedDark, 0,.3,0, -PI/2); for (const sxp of [-.9,.9]) Lf(cyl(.02,.014,.14,8), M.gold, sxp,.07,0);
      /* 협탁과 램프, 머리맡 벽등 */
      for (const s of [-1,1]){
        const bz = BED_Z + s*1.65; B.add(texBox(.5,.5,.5,1), M.walnutDark, XW+.5,.25,bz); B.box(.52,.03,.52, M.brass, XW+.5,.5,bz); kTableLamp(g, B, XW+.5, .52, bz);
        sconce(XW+.04, 1.95, bz, 1, 0);
      }
      pool(g, -12.4,BED_Z, 5.4,5.0, '#ffd2a0', .3);
      /* 남쪽 큰 창 + 커튼 + 창가 휴식 */
      kWindow(g, -10.65, 2.55, BS-.06, 5.3, 3.1, PI, 'dusk', M.gold);
      kCurtain(B, -13.75, BS-.2, PI, 1.1, 0, 4.4, X.tweedDark); kCurtain(B, -7.55, BS-.2, PI, .9, 0, 4.4, X.tweedDark);
      B.box(5.5,.05,.2, M.gold, -10.65,1.0,BS-.1);
      kSofa(B, -10.65,BS-.5, facing(-10.65,BS-.5,-10.65,-61), 2.3, .85, X.tweed, { back:.45 });
      kTable(B, -10.65,-58.55, { r:.38, h:.5, top:X.lacquerWhite, base:M.brass });
      kArmchair(B, -13.0,-58.4, facing(-13.0,-58.4,-10.65,-58.55), X.leather); kArmchair(B, -8.55,-58.4, facing(-8.55,-58.4,-10.65,-58.55), X.leatherOrange);
      kPlant(g, -13.9,-57.2, 1.3, 'palm'); kFloorLamp(g, B, -7.6,-57.2, 1.6);
      /* 동쪽 벽: 책장 + 액자 */
      kShelf(g, B, WX-.14-.2, 0, -64.2, 2.2, 2.6, .38, 5, M.walnutDark, ['books','bottles','vase','books','cups'], -PI/2);
      B.add(texBox(.03,1.1,1.5,1), X.mirror, WX-.155,3.25,-58.0);
      bar('x', WX-.1, -1, -58.8, -57.2, 2.68, 2.76, M.gold, .05, .05); bar('x', WX-.1, -1, -58.8, -57.2, 3.74, 3.82, M.gold, .05, .05);
      bar('x', WX-.1, -1, -58.8, -58.72, 2.68, 3.82, M.gold, .05, .05); bar('x', WX-.1, -1, -57.28, -57.2, 2.68, 3.82, M.gold, .05, .05);
      gframe('x', WX-.1, -1, -63.0, -62.4, 3.3, 3.5);
      /* 북쪽 벽: 고풍스러운 어두운 원목 데스크 (가죽 상판, 서랍장 둘, 선반, 황동 손잡이) */
      const dzx = -12.15, dzz = BZ+.14+.5, dk = M.walnutDark;
      B.add(texBox(2.9,.012,2.0,1), X.velvetWine, dzx,.013,dzz+.5);
      B.add(texBox(2.1,.07,1.0,1), dk, dzx,.78,dzz); B.add(texBox(1.8,.012,.72,1), X.leatherBlack, dzx,.82,dzz);
      B.box(1.82,.005,.02, M.gold, dzx,.827,dzz-.37); B.box(1.82,.005,.02, M.gold, dzx,.827,dzz+.37); B.box(.02,.005,.74, M.gold, dzx-.9,.827,dzz); B.box(.02,.005,.74, M.gold, dzx+.9,.827,dzz);
      B.box(2.16,.045,1.06, M.walnut, dzx,.735,dzz); B.box(2.0,.12,.04, M.walnut, dzx,.68,dzz+.46);
      for (const s of [-1,1]){
        const px = dzx+s*.78;
        B.add(texBox(.5,.66,.9,1), dk, px,.37,dzz-.02);
        for (let k=0;k<3;k++){ B.box(.44,.18,.02, M.walnut, px,.18+k*.21,dzz+.44); B.box(.3,.03,.02, M.gold, px,.18+k*.21,dzz+.46); put(B, sph(.022,1,1,1,8), M.gold, px-.14,.18+k*.21,dzz+.46); put(B, sph(.022,1,1,1,8), M.gold, px+.14,.18+k*.21,dzz+.46); }
        for (const q of [-1,1]) for (const r of [-1,1]) put(B, sph(.045,1,1,1,10), dk, px+q*.22,.04,dzz-.02+r*.4);
      }
      B.box(1.0,.5,.03, dk, dzx,.4,dzz-.45);
      B.add(texBox(2.0,.06,.3,1), dk, dzx,1.1,dzz-.35); B.box(.03,.3,.3, dk, dzx-.97,.95,dzz-.35); B.box(.03,.3,.3, dk, dzx+.97,.95,dzz-.35);
      for (let k=-2;k<=2;k++) B.box(.02,.26,.28, dk, dzx+k*.33,.95,dzz-.35);
      B.box(2.04,.04,.34, M.walnut, dzx,1.13,dzz-.35);
      for (let k=0;k<5;k++) put(B, bxg(.05+(k%2)*.02,.2,.18), [X.leather,X.velvetGreen,X.velvetWine,X.paper,X.leatherCream][k], dzx-.82+k*.12,1.0,dzz-.32);
      kTableLamp(g, B, dzx-.72,.835,dzz+.1); kTableLamp(g, B, dzx+.72,.835,dzz+.1);
      put(B, sph(.15,1,1,1,16), X.leatherCream, dzx+.35,.99,dzz+.12); put(B, cyl(.012,.012,.1,8), M.gold, dzx+.35,.86,dzz+.12); put(B, cyl(.06,.07,.03,14), M.gold, dzx+.35,.84,dzz+.12);
      put(B, cyl(.035,.04,.05,12), X.ceramicBlack, dzx-.2,.86,dzz+.2); put(B, cyl(.004,.004,.2,4), M.gold, dzx-.17,.98,dzz+.2, 0, 0, 0, .5);
      for (let k=0;k<3;k++) put(B, bxg(.28,.04,.2), [X.leather,X.velvetGreen,X.velvetWine][k], dzx-.05,.845+k*.04,dzz+.05+(k-1)*.02);
      put(B, bxg(.34,.004,.24), X.paper, dzx-.1,.83,dzz+.28);
      kArt(g, I, 1, dzx, 2.55, BZ+.18, 0, 1.5, 1.0); gframe('z', BZ+.1, 1, dzx-.95, dzx+.95, 1.55, 3.6, .03);
      sconce(dzx-1.35, 2.2, BZ+.14, 0, 1); sconce(dzx+1.35, 2.2, BZ+.14, 0, 1);
      kArmchair(B, dzx, dzz+1.3, facing(dzx,dzz+1.3,dzx,BZ), X.leather, { leg:dk });
      /* 천장: 어두운 우물 + 금 테두리 + 샹들리에 */
      const cxb = -10.65, czb = -61.0;
      B.add(texBox(5.6,.03,6.6,1.2), X.damaskWine, cxb,h-.015,czb);
      for (const [w,d] of [[5.6,6.6],[5.9,6.9]]){ for (const s of [-1,1]){ B.box(w,.04,.05, M.gold, cxb,h-.04,czb+s*d/2); B.box(.05,.04,d, M.gold, cxb+s*w/2,h-.04,czb); } }
      B.box(5.4,.03,.08, M.warm, cxb,h-.06,czb-3.2); B.box(5.4,.03,.08, M.warm, cxb,h-.06,czb+3.2); B.box(.08,.03,6.4, M.warm, cxb-2.7,h-.06,czb); B.box(.08,.03,6.4, M.warm, cxb+2.7,h-.06,czb);
      put(B, new THREE.TorusGeometry(1.5,.025,6,64), M.gold, cxb,h-.045,czb, 0, PI/2); put(B, new THREE.TorusGeometry(1.1,.015,6,64), M.gold, cxb,h-.045,czb, 0, PI/2);
      decal(g, 6.4,7.4, additive('#ffd58f',.2,washTex), cxb,h-.1,czb, PI/2);
      grand(cxb, czb, h, [{ r:1.0, dy:1.35, n:10 }, { r:.58, dy:1.8, n:6 }]);
      for (const [x,z] of [[-13.0,-64.0],[-13.0,-58.2],[-8.4,-64.0],[-8.4,-58.2]]) downlight(g, B, x, z, h, '#fff4e0', .3, .8);

      /* ════════ 욕실 (x XW~WX, z ZN~BZ) — 검은 금빛 대리석, 모자이크 바닥, 크리스털 샹들리에 ════════ */
      const tx = -10.65, tz = -71.2;
      floorPlane(g, XW,BX1, ZN,BZ-.1, .004, X.mosaic, true, 1.6).receiveShadow = true;
      dress('x', XW, 1, ZN, BZ-.1, { up:X.marbleDarkGold, upTile:2.4, lo:M.marbleWhite, loTile:2.6 });
      dress('x', WX-.1, -1, ZN, BZ-.1, { up:X.marbleDarkGold, upTile:2.4, lo:M.marbleWhite, loTile:2.6 });
      dress('z', BZ-.1, -1, XW, BX1, { up:X.marbleDarkGold, upTile:2.4, lo:M.marbleWhite, loTile:2.6, gaps:[[-9.41,-7.59,3.1]] });
      /* 북쪽 벽: 금빛 아치 창 셋 (아치 위·옆은 검은 금빛 대리석) */
      const BW = { n:3, w:1.6, pitch:1.8, x:-12.45, sill:.55, spring:2.9 };
      plane(g, 5.6,4.3, basic({ map:tex(viewCanvas(1280,980,'day')) }), -10.65,2.7,ZN-.3, 0,0,0).material.toneMapped = false;
      B.add(texBox(-13.35-XW,h,.1,2.4), X.marbleDarkGold, (XW-13.35)/2,h/2,ZN-.05); B.add(texBox(BX1+8.0,h,.1,2.4), X.marbleDarkGold, (-8.0+BX1)/2,h/2,ZN-.05);
      B.add(texBox(5.4,BW.sill,.1,2.4), X.marbleDarkGold, -10.65,BW.sill/2,ZN-.05);
      dress('z', ZN, 1, XW, -13.35, { lo:M.marbleWhite, loTile:2.6 }); dress('z', ZN, 1, -8.0, BX1, { lo:M.marbleWhite, loTile:2.6 });
      for (let i=0;i<BW.n;i++){
        const cx = BW.x + i*BW.pitch;
        put(B, spandrel(BW.pitch, BW.w, BW.spring, h, .1), X.marbleDarkGold, cx,0,ZN-.08);
        put(B, archRing(BW.w/2, .08, BW.spring, .14), M.gold, cx,0,ZN-.06);
        for (const s of [-1,1]) B.box(.08,BW.spring-BW.sill,.14, M.gold, cx+s*(BW.w/2-.04),(BW.spring+BW.sill)/2,ZN+.01);
        B.box(BW.w,.06,.14, M.gold, cx,BW.sill,ZN+.01); B.box(.025,BW.spring+BW.w/2-BW.sill,.05, M.gold, cx,(BW.sill+BW.spring+BW.w/2)/2,ZN);
        for (let k=0;k<3;k++) B.box(BW.w-.1,.1,.07, X.linen, cx,BW.spring-.1-k*.14,ZN+.02);
      }
      for (let k=0;k<=BW.n;k++){ const bx = BW.x - BW.pitch/2 + k*BW.pitch; B.box(.2,BW.spring-BW.sill,.18, X.marbleDarkGold, bx,(BW.spring+BW.sill)/2,ZN+.03); }
      /* 천장: 금 틀 + 짙은 다마스크 판 + 금 링 */
      B.add(texBox(5.6,.03,6.4,1.2), X.damaskWine, tx,h-.015,-69.9);
      for (const [w,d] of [[5.6,6.4],[5.9,6.7]]){ for (const s of [-1,1]){ B.box(w,.04,.05, M.gold, tx,h-.04,-69.9+s*d/2); B.box(.05,.04,d, M.gold, tx+s*w/2,h-.04,-69.9); } }
      B.box(5.4,.03,.08, M.warm, tx,h-.06,-73.0); B.box(5.4,.03,.08, M.warm, tx,h-.06,-66.8); B.box(.08,.03,6.2, M.warm, tx-2.7,h-.06,-69.9); B.box(.08,.03,6.2, M.warm, tx+2.7,h-.06,-69.9);
      for (const r of [1.9,1.45,1.0]) put(B, new THREE.TorusGeometry(r,.022,6,72), M.gold, tx,h-.045,tz, 0, PI/2);
      decal(g, 6.4,7.2, additive('#ffd58f',.24,washTex), tx,h-.1,-69.9, PI/2);
      grand(tx, tz, h, [{ r:1.65, dy:1.0, n:14 }, { r:1.15, dy:1.5, n:10 }, { r:.65, dy:2.0, n:6 }]);
      /* 둥근 독립 욕조 + 원형 모자이크 + 바닥 수전 */
      mesh(g, new THREE.CylinderGeometry(2.5,2.5,.004,96), X.medallion, tx,.006,tz);
      const tub = mesh(g, loft([[.004,.02],[.006,.5],[.2,.74],[.45,.93],[.6,.99],[.645,.92],[.59,.85],[.5,.8],[.3,.64],[.2,.42],[.19,.01]], 64, 5), X.ceramic, tx,0,tz); tub.castShadow = true;
      mesh(g, cyl(.8,.8,.01,40), basic({ color:'#cfe9ef', transparent:true, opacity:.78 }), tx,.54,tz);
      put(B, cyl(.018,.018,.78,8), M.gold, tx,.39,tz-1.2); put(B, new THREE.TorusGeometry(.14,.014,6,18,PI), M.gold, tx,.78,tz-1.1, 0, PI/2); put(B, cyl(.04,.04,.03,12), M.gold, tx,.015,tz-1.2);
      contactShadow(g, tx,tz, 2.8,2.8, .4); pool(g, tx,tz, 5,5, '#ffe3b8', .28);
      /* 욕조 앞 누빔 벤치 + 수건, 협탁 */
      const bx = -12.2, bz = -69.7;
      B.add(roundedSlab(1.8,.9,.4,.1,.04), X.linen, bx,.34,bz, -PI/2);
      for (let i=0;i<4;i++) for (let j=0;j<3;j++) put(B, sph(.022,1,.6,1,8), M.gold, bx-.65+i*.43,.55,bz-.3+j*.3);
      for (const sxp of [-.8,.8]) for (const szp of [-.3,.3]) put(B, cyl(.025,.018,.14,8), M.gold, bx+sxp,.07,bz+szp);
      for (let k=0;k<3;k++) put(B, bxg(.42,.07,.3), k % 2 ? X.velvetSand : X.linen, bx-.4,.58+k*.07,bz+.1);
      contactShadow(g, bx,bz, 2.1,1.2, .4);
      B.add(texBox(.62,.72,.62,1.2), M.marbleWhite, -9.3,.36,tz-.9); put(B, cyl(.12,.12,.02,18), M.gold, -9.3,.73,tz-.9); put(B, cyl(.03,.03,.14,8), X.paper, -9.3,.82,tz-.9);
      candelabra(-12.1,-72.9,1.5); candelabra(-9.0,-73.1,1.5);
      /* 서쪽 벽: 이중 세면대 + 아치 거울 둘 + 벽등 */
      const vc = -71.3;
      B.add(texBox(.62,.1,4.4,1.2), M.marbleWhite, XW+.34,.9,vc); B.box(.62,.03,4.4, M.gold, XW+.34,.84,vc);
      for (const zl of [vc-2.1, vc+2.1]) for (const xl of [XW+.08,XW+.6]) B.box(.04,.84,.04, M.blackMetal, xl,.42,zl);
      B.box(.5,.03,4.2, M.blackMetal, XW+.34,.2,vc); B.box(.03,.64,4.2, M.blackMetal, XW+.62,.52,vc);
      for (const s of [-1,1]){
        const vz = vc+s*1.2;
        mesh(g, cyl(.24,.19,.14,28), X.ceramic, XW+.36,.98,vz); put(B, cyl(.015,.015,.3,8), M.gold, XW+.16,1.07,vz); put(B, new THREE.TorusGeometry(.09,.012,6,14,PI), M.gold, XW+.2,1.22,vz, 0, PI/2);
        mk(ext(archBody(1.2,2.4), .02), M.gold, XW+.07,1.0,vz, PI/2); mk(ext(archBody(1.08,2.28), .03), X.mirror, XW+.08,1.06,vz, PI/2);
        B.box(.04,1.5,.05, M.warm, XW+.1,2.1,vz-.78); B.box(.04,1.5,.05, M.warm, XW+.1,2.1,vz+.78);
        halo(g, XW+.2,2.2,vz, 1.0, '#fff0d8', .22, PI/2);
      }
      sconce(XW+.04, 2.0, vc, 1, 0); sconce(XW+.04, 2.0, vc-2.35, 1, 0); sconce(XW+.04, 2.0, vc+2.35, 1, 0);
      pool(g, XW+1.5,vc, 2.4,5.2, '#fff0d8', .3);
      /* 동쪽 벽: 넓은 화장대 (대리석 상판 3.8m, 서랍장 둘, 전구 거울, 벨벳 스툴) */
      const dc = -71.6, tcx = WX-.14-.28;
      B.add(texBox(.6,.06,3.8,1.2), M.marbleWhite, tcx,.77,dc); B.box(.62,.025,3.82, M.gold, tcx,.737,dc);
      for (const s of [-1,1]){ put(B, bxg(.52,.66,.95), X.lacquerWhite, tcx,.37,dc+s*1.4); for (let k=0;k<3;k++){ put(B, bxg(.012,.18,.82), M.gold, tcx-.265,.2+k*.21,dc+s*1.4); put(B, cyl(.014,.014,.03,8), M.gold, tcx-.28,.2+k*.21,dc+s*1.4, 0, 0,0,PI/2); } }
      put(B, bxg(.52,.1,1.85), X.lacquerWhite, tcx,.69,dc); for (const s of [-1,1]) for (const k of [-1,1]) B.box(.03,.7,.03, M.gold, tcx-.24,.35,dc+s*.92); 
      B.add(texBox(.03,1.35,3.3,1), X.mirror, WX-.155,1.95,dc);
      bar('x', WX-.1, -1, dc-1.72, dc+1.72, 1.24, 1.31, M.gold, .05, .05); bar('x', WX-.1, -1, dc-1.72, dc+1.72, 2.63, 2.7, M.gold, .05, .05);
      bar('x', WX-.1, -1, dc-1.72, dc-1.65, 1.24, 2.7, M.gold, .05, .05); bar('x', WX-.1, -1, dc+1.65, dc+1.72, 1.24, 2.7, M.gold, .05, .05);
      for (let k=0;k<=16;k++) put(B, sph(.027,1,1,1,8), X.glowBulb, WX-.2, 2.76, dc-1.65+k*3.3/16);
      for (let k=0;k<=5;k++) for (const s of [-1,1]) put(B, sph(.027,1,1,1,8), X.glowBulb, WX-.2, 1.3+k*.26, dc+s*1.7);
      halo(g, WX-.5,2.0,dc, 3.2, '#fff0d8', .26, -PI/2); pool(g, WX-1.2,dc, 2.6,4.6, '#fff0d8', .28);
      kTableLamp(g, B, tcx, .8, dc-1.55); kTableLamp(g, B, tcx, .8, dc+1.55);
      put(B, cyl(.2,.2,.015,24), M.gold, tcx,.8,dc); for (let k=0;k<6;k++) put(B, cyl(.026,.03,.12+(k%3)*.04,10), [X.ceramicBlack,X.potWhite,X.lacquerGreen,X.glowBulb,X.velvetWine,X.ceramic][k], tcx-.1+(k%3)*.1,.87+(k%3)*.02,dc-.4+Math.floor(k/3)*.5+(k%2)*.1);
      put(B, cyl(.27,.27,.1,26), X.velvetWine, WX-.14-.6-.45,.4,dc); put(B, cyl(.28,.28,.02,26), M.gold, WX-.14-.6-.45,.34,dc); for (let k=0;k<4;k++){ const a = k*PI/2+PI/4; put(B, cyl(.016,.012,.3,8), M.gold, WX-.14-.6-.45+Math.cos(a)*.2,.15,dc+Math.sin(a)*.2); }
      /* 수건 걸이 (금 사다리형) */
      const rz = -66.7;
      for (const s of [-1,1]) B.box(.03,1.5,.03, M.gold, WX-.19,1.2,rz+s*.3);
      for (let k=0;k<5;k++){ B.box(.03,.03,.6, M.gold, WX-.19,.65+k*.28,rz); if (k<4) put(B, bxg(.05,.24,.5), k % 2 ? X.linen : X.velvetSand, WX-.21,.8+k*.28,rz); }
      /* 북쪽·남쪽 장식: 액자와 콘솔 */
      kArt(g, I, 3, -10.4, 3.7, BZ-.18, PI, 1.2, .8);
      B.add(texBox(1.5,.08,.38,1.2), M.marbleWhite, -11.6,.82,BZ-.34); for (const s of [-1,1]) B.box(.04,.78,.04, M.gold, -11.6+s*.7,.4,BZ-.34+.15);
      gframe('z', BZ-.1, -1, XW+.25, XW+1.5, 3.2, 4.3);
      gframe('z', BZ-.1, -1, -13.0+.0, -11.7, 3.2, 4.3);
      /* 레인 샤워 부스 */
      const hx0 = XW, hx1 = XW+3.2, hz0 = -68.4, hz1 = BZ-.14;
      B.add(texBox(hx1-hx0,.012,hz0-hz1,2.4), X.tileDark, (hx0+hx1)/2,.012,(hz0+hz1)/2);
      B.add(texBox(.05,2.8,hz0-hz1,2.4), X.tileDark, hx0+.07,1.4,(hz0+hz1)/2);
      B.add(texBox(hx1-hx0,2.8,.05,2.4), X.tileDark, (hx0+hx1)/2,1.4,hz1-.03);
      plane(g, hx1-hx0,2.7, M.glass, (hx0+hx1)/2,1.35,hz0, 0,0,0); plane(g, hz0-hz1,2.7, M.glass, hx1,1.35,(hz0+hz1)/2, 0,-PI/2,0);
      B.box(.04,2.72,.04, M.gold, hx1,1.36,hz0); B.box(hx1-hx0+.04,.04,.04, M.gold, (hx0+hx1)/2,2.72,hz0);
      put(B, cyl(.012,.012,.5,8), M.gold, (hx0+hx1)/2,2.45,(hz0+hz1)/2); mesh(g, cyl(.22,.22,.02,28), M.chrome, (hx0+hx1)/2,2.68,(hz0+hz1)/2); halo(g, (hx0+hx1)/2,1.6,(hz0+hz1)/2, 1.2, '#cfe8ff', .12);
      B.add(texBox(.5,.45,2.0,1), M.marbleWhite, hx0+.35,.23,(hz0+hz1)/2);
      /* 샤워 설비: 큰 레인 헤드 둘, 서쪽 벽 샤워 기둥(핸드 샤워·온도 조절기), 뒷벽 바디 제트, 선반 니치 */
      const sxm = (hx0+hx1)/2, szm = (hz0+hz1)/2;
      for (const sxp of [-.7,.7]){ const px = sxm+sxp; put(B, cyl(.014,.014,.55,8), M.gold, px,2.5,hz1-.45); put(B, cyl(.014,.014,.45,8), M.gold, px,2.77,hz1-.23, 0, PI/2); mesh(g, cyl(.3,.3,.025,36), M.chrome, px,2.62,szm-.15); for (let k=0;k<12;k++){ const a2 = k/12*TAU; put(B, cyl(.012,.012,.012,6), M.black, px+Math.cos(a2)*.2,2.6,szm-.15+Math.sin(a2)*.2); } halo(g, px,1.7,szm-.15, 1.0, '#d6ecff', .1); }
      const rx = hx0+.1;
      put(B, cyl(.013,.013,1.7,8), M.gold, rx,1.45,szm+.35); put(B, cyl(.04,.04,.02,14), M.gold, rx,.6,szm+.35, 0, 0, 0, PI/2);
      put(B, bxg(.03,.3,.14), M.gold, rx-.02,1.1,szm-.15); for (const dy of [-.07,.07]) put(B, cyl(.035,.035,.04,14), M.chrome, rx,1.1+dy,szm-.15, 0, 0, 0, PI/2);
      put(B, bxg(.05,.05,.05), M.gold, rx+.03,1.5,szm+.35); put(B, cyl(.018,.018,.28,8), M.chrome, rx+.07,1.38,szm+.35);
      put(B, new THREE.TorusGeometry(.18,.01,6,18,PI*1.3), M.chrome, rx+.12,.9,szm+.15, 0, 0, PI/2); put(B, cyl(.03,.03,.012,10), M.chrome, rx+.1,1.4,szm+.4, 0, 0, 0, PI/2);
      for (const yy of [1.0,1.45,1.9]) for (const xx of [sxm-.5,sxm+.5]){ put(B, cyl(.055,.055,.03,16), M.chrome, xx,yy,hz1-.07, 0, PI/2); put(B, cyl(.03,.03,.03,12), M.black, xx,yy,hz1-.085, 0, PI/2); }
      B.add(texBox(.5,.5,.12,1), X.marbleDarkGold, sxm,1.55,hz1-.07); B.box(.5,.04,.14, M.gold, sxm,1.31,hz1-.07); B.box(.5,.04,.14, M.gold, sxm,1.79,hz1-.07); for (let k=0;k<3;k++) put(B, cyl(.035,.035,.18,10), [X.lacquerWhite,X.ceramicBlack,X.potTerra][k], sxm-.15+k*.15,1.42,hz1-.07);
      put(B, cyl(.1,.1,.01,18), M.chrome, sxm+.5,.014,szm+.2); B.box(.02,.9,.03, M.gold, hx1-.08,1.1,hz0-.02);
      B.box(.03,.03,.75, M.gold, hx1-.1,1.15,hz0-.375+.0);
      halo(g, sxm,1.0,szm, 1.8, '#e8f4ff', .14);
      for (const [x,z] of [[-13.2,-72.0],[-11.2,-72.6],[-8.4,-72.4],[-12.7,-67.2],[-9.0,-67.2]]) downlight(g, B, x, z, h, '#fff4e0', .3, .8);

      /* ════════ 드레싱룸 (x WX~x1, z z0~DZ) ════════ */
      B.add(texBox(10.7,.014,5.8,1.8), X.carpetGrey, -1.65,.009,-73.1);
      /* 시스템 행거: 북쪽·서쪽 벽을 따라 개방형 행거 + 선반. 옷은 천이 접힌 입체 형태로 만든다 */
      const ZR = z0+.38;
      const fabricBase = [X.velvetWine,X.velvetNavy,X.velvetGreen,X.leatherBlack,X.leatherCream,X.tweed,X.tweedDark,X.boucle,X.velvetSand,X.linen,X.velvetMustard,X.brownLinen,X.leather,X.chevron];
      const cloth = new Map(), clothMat = m => { if (!cloth.has(m)){ const c = m.clone(); c.side = THREE.DoubleSide; cloth.set(m, c); } return cloth.get(m); };
      const fab = n => clothMat(fabricBase[((n*5+3)%fabricBase.length+fabricBase.length)%fabricBase.length]);
      /* 천 통: rings = [높이, 반폭, 반두께] 위에서 아래로. fold 는 주름 깊이 */
      const loftCache = {};
      const loftG = (key, rings, fold, ph=0, seg=20) => { if (loftCache[key]) return loftCache[key];
        const pos = [], uv = [], idx = [];
        rings.forEach(([y,rx,rz],i) => { const v = i/(rings.length-1); for (let q=0;q<=seg;q++){ const a = q/seg*TAU, f = 1 + fold*v*Math.sin(a*7+ph+v*3)*(.6+.4*Math.sin(a*3+ph)); pos.push(Math.sin(a)*rx*f, y, Math.cos(a)*rz*f); uv.push(q/seg*2, v*2); } });
        for (let i=0;i<rings.length-1;i++) for (let q=0;q<seg;q++){ const a = i*(seg+1)+q, b2 = a+seg+1; idx.push(a,b2,a+1, a+1,b2,b2+1); }
        const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2)); g2.setIndex(idx); g2.computeVertexNormals(); return (loftCache[key] = g2); };
      const sleeveG = (len, r0, r1, ph) => loftG('s'+len+r0+r1+ph, [[0,r0,r0*.9],[-len*.35,(r0+r1)/2,(r0+r1)*.46],[-len*.7,r1*1.02,r1*.92],[-len,r1,r1*.9]], .08, ph, 12);
      const garment = (kind, x, ry, z, yaw, n, mat, sc=1) => {
        const L0 = frameOf(B, x, z, yaw), L = sc === 1 ? L0 : (geo,mt,lx,ly,lz,r1,r2,r3,sx=1,sy=1,sz=1) => L0(geo,mt,lx*sc,ry-(ry-ly)*sc,lz*sc,r1,r2,r3,sx*sc,sy*sc,sz*sc), m = mat || fab(n), m2 = fab(n+4), top = ry-.1, ph = n*1.7;
        L(cyl(.004,.004,.1,4), M.brass, 0,ry-.03,0); L(bxg(.2,.01,.012), M.brass, -.1,ry-.1,0, 0,0,.3); L(bxg(.2,.01,.012), M.brass, .1,ry-.1,0, 0,0,-.3);
        if (kind === 'coat'){ const len = 1.0+(n%3)*.06;
          L(loftG('coat'+len+ph, [[0,.06,.045],[-.03,.17,.07],[-.1,.205,.08],[-.3,.21,.085],[-len*.6,.225,.09],[-len,.27,.105]], .07, ph), m, 0,top,0);
          for (const s of [-1,1]) L(sleeveG(.78,.055,.045,ph), m, s*.215,top-.07,0, 0,0,s*.1); L(bxg(.16,.3,.012), m2, -.05,top-.17,.088, 0,0,.15); L(bxg(.16,.3,.012), m2, .05,top-.17,.088, 0,0,-.15); }
        else if (kind === 'jacket'){ L(loftG('jk'+ph, [[0,.06,.04],[-.03,.16,.065],[-.1,.19,.075],[-.4,.19,.075],[-.72,.21,.08]], .05, ph), m, 0,top,0);
          for (const s of [-1,1]) L(sleeveG(.62,.05,.042,ph), m, s*.2,top-.06,0, 0,0,s*.08); L(bxg(.12,.22,.012), m2, -.04,top-.13,.082, 0,0,.18); L(bxg(.12,.22,.012), m2, .04,top-.13,.082, 0,0,-.18); }
        else if (kind === 'shirt'){ L(loftG('sh'+ph, [[0,.05,.035],[-.02,.15,.05],[-.1,.17,.058],[-.35,.17,.058],[-.62,.18,.06]], .04, ph), m, 0,top,0);
          for (const s of [-1,1]) L(sleeveG(.5,.048,.038,ph), m, s*.19,top-.05,0, 0,0,s*.12); L(bxg(.14,.025,.05), X.lacquerWhite, 0,top-.012,.03); }
        else if (kind === 'robe'){ L(loftG('rb'+ph, [[0,.06,.045],[-.04,.18,.07],[-.22,.2,.085],[-.5,.215,.09],[-.8,.23,.1],[-1.15,.26,.11]], .09, ph), m, 0,top,0);
          for (const s of [-1,1]) L(sleeveG(.62,.075,.085,ph), m, s*.205,top-.06,0, 0,0,s*.14);
          for (const s of [-1,1]) L(cyl(.022,.022,.55,8), m2, s*.06,top-.3,.095, 0,0,-s*.14); L(cyl(.225,.225,.045,18), X.linen, 0,top-.5,0, 0,0,0, 1,1,.5); }
        else { const gown = kind === 'gown', len = gown ? 1.5 : 1.15+(n%3)*.07;
          L(loftG((gown ? 'gn' : 'dr')+len+ph, gown ? [[0,.05,.03],[-.03,.1,.05],[-.12,.13,.06],[-.3,.1,.055],[-.5,.17,.09],[-.9,.32,.15],[-len,.44,.22]] : [[0,.05,.03],[-.03,.1,.05],[-.12,.13,.06],[-.3,.105,.055],[-.45,.17,.08],[-len*.6,.25,.12],[-len,.32,.17]], gown ? .13 : .1, ph, 24), m, 0,top,0);
          for (const s of [-1,1]) L(cyl(.012,.012,.14,6), m, s*.06,top-.05,0); if (gown) L(cyl(.115,.115,.035,16), M.gold, 0,top-.33,0, 0,0,0, 1,1,.55); }
      };
      const railX = (xa,xb,y) => { put(B, cyl(.014,.014,xb-xa,8), M.brass, (xa+xb)/2,y,ZR, 0,0,0,PI/2); for (const xx of [xa,xb]) B.box(.03,.05,.3, M.brass, xx,y,z0+.2); };
      const railZ = (za,zb,y,xx) => { put(B, cyl(.014,.014,zb-za,8), M.brass, xx,y,(za+zb)/2, 0,PI/2); for (const zz of [za,zb]) B.box(.3,.05,.03, M.brass, WX+.2,y,zz); };
      B.add(texBox(10.55,3.4,.04,2), X.brownLinenDark, -1.65,1.8,z0+.04);
      for (const xx of [-6.8,-4.3,-1.7,.0,2.2,3.6]) B.box(.04,3.3,.05, M.brass, xx,1.7,z0+.1);
      B.box(10.5,.02,.04, M.warm, -1.65,3.28,z0+.1); B.box(.04,.02,5.6, M.warm, WX+.1,3.28,-73.0);
      const shoeShelf = (xa,xb,y,zz) => { B.box(xb-xa,.03,.4, M.walnut, (xa+xb)/2,y,zz); const nS = Math.floor((xb-xa)/.3); for (let k=0;k<nS;k++){ const x = xa+.2+k*.3; put(B, sph(.075,1.7,.55,1,8), [X.leatherBlack,X.leatherCream,X.leather,X.velvetWine,X.ceramicBlack][k%5], x,y+.05,zz+.02, .2*((k%3)-1)); } };
      const stack = (x,y,z,n,m) => { for (let q=0;q<n;q++) B.add(roundedSlab(.34,.3,.05,.04,.02), fabricBase[(m+q*3)%fabricBase.length], x,y+.03+q*.055,z, -PI/2); };
      const bag = (x,y,z,m) => { B.box(.3,.22,.14, m, x,y+.12,z); put(B, new THREE.TorusGeometry(.08,.01,6,14,PI), M.gold, x,y+.23,z); };
      /* S1: 긴 옷 (가운·코트·드레스) */
      railX(-6.75,-4.35,1.95); ['gown','coat','dress','coat','gown','dress'].forEach((k,n) => garment(k, -6.5+n*.4, 1.95, ZR, .6*(n%2 ? -1 : 1)*.5, n));
      shoeShelf(-6.75,-4.35,.2,z0+.3); for (const y of [2.4,2.85]){ B.box(2.4,.03,.4, M.walnut, -5.55,y,z0+.3); for (let k=0;k<4;k++){ if (y < 2.5) put(B, cyl(.15,.15,.18,16), [X.lacquerWhite,X.leatherCream,X.leatherBlack,X.velvetWine][k], -6.4+k*.55,y+.1,z0+.3); else bag(-6.4+k*.55,y,z0+.3,[X.leatherBlack,X.leatherOrange,X.leatherCream,X.leather][k]); } }
      /* S2: 위는 재킷, 아래는 셔츠 */
      railX(-4.25,-1.75,2.0); railX(-4.25,-1.75,1.0);
      for (let n=0;n<6;n++){ garment(n%3 === 1 ? 'coat' : 'jacket', -4.0+n*.4, 2.0, ZR, .3*(n%2 ? -1 : 1), n+3); garment('shirt', -4.0+n*.4, 1.0, ZR, .3*(n%2 ? 1 : -1), n+7); }
      B.box(2.4,.03,.4, M.walnut, -3.0,2.5,z0+.3); for (let k=0;k<4;k++) stack(-3.95+k*.62,2.53,z0+.3,2+k%3,k*2); shoeShelf(-4.25,-1.75,.2,z0+.3);
      /* S3: 선반 (니트, 가방, 상자) */
      [.3,.75,1.2,1.65,2.1,2.55].forEach((y,lv) => { B.box(1.6,.03,.4, M.walnut, -.85,y,z0+.3); for (let k=0;k<3;k++){ const x = -1.4+k*.55; if ((lv+k)%3 === 0) bag(x,y+.015,z0+.3,[X.leatherBlack,X.leatherOrange,X.leatherCream][(lv+k)%3]); else if ((lv+k)%3 === 1) stack(x,y+.015,z0+.3,3+(lv%3),lv*3+k); else { put(B, cyl(.16,.16,.2,16), fabricBase[(lv+k)%fabricBase.length], x,y+.12,z0+.3); put(B, cyl(.165,.165,.02,16), M.gold, x,y+.23,z0+.3); } } });
      /* S4: 가운과 드레스 */
      railX(.05,2.15,1.95); ['robe','dress','robe','gown','coat'].forEach((k,n) => garment(k, .3+n*.4, 1.95, ZR, .5*(n%2 ? -1 : 1)*.6, n+9));
      shoeShelf(.05,2.15,.2,z0+.3); B.box(2.1,.03,.4, M.walnut, 1.1,2.4,z0+.3); for (let k=0;k<4;k++) put(B, cyl(.15,.15,.18,16), fabricBase[(k+5)%fabricBase.length], .4+k*.5,2.5,z0+.3);
      B.add(roundedSlab(1.5,.7,.4,.15,.04), X.velvetSand, -2.0,.2,-73.3, -PI/2);
      for (const cx of [-5.5,-3.0,.2]) wash(g, cx,1.7,z0+.8, 2.8,3.0, 0, '#ffe3bf', .22); wash(g, WX+.8,1.7,-73.0, 5.6,3.0, PI/2, '#ffe3bf', .22);
      /* 서쪽 벽: 큰 거울 전시 — 짙은 스웨이드 벽에 호두나무 플루팅, 거울 뒤로 번지는 후광, 양옆 벽등. 다른 것은 걸지 않는다 */
      { const ZA = -75.85, ZB = -70.45, ZC = -73.1, zm = (ZA+ZB)/2;
        B.add(texBox(.05,3.4,ZB-ZA,2), X.suede, WX+.12,1.8,zm);
        for (let z=ZA+.05; z<ZB; z+=.12) if (Math.abs(z-ZC) > .98) B.box(.04,3.3,.07, M.walnutDark, WX+.15,1.75,z);
        B.box(.06,.04,ZB-ZA, M.gold, WX+.15,3.5,zm); B.box(.06,.04,ZB-ZA, M.gold, WX+.15,.12,zm); B.box(.03,.02,ZB-ZA, M.warm, WX+.16,3.4,zm);
        const outer = [[.05,1.10],[.30,1.02],[.44,.80],[.41,.45],[.31,.15],[.35,-.20],[.43,-.55],[.38,-.95],[.15,-1.10],[-.15,-1.08],[-.31,-.80],[-.29,-.40],[-.22,-.05],[-.31,.30],[-.41,.65],[-.31,.98]];
        const pts = new THREE.CatmullRomCurve3(outer.map(q => new THREE.Vector3(q[0],q[1],0)), true, 'catmullrom', .5).getPoints(96).map(v => new THREE.Vector2(v.x,v.y));
        const inner = pts.map(q => new THREE.Vector2(q.x*.86, q.y*.9)), shape = new THREE.Shape(pts); if (Array.isArray(shape.holes)) shape.holes.push(new THREE.Path(inner.slice().reverse()));
        const wood = std({ map:tex(woodCanvas(512,1024,'#8a5a36','#4a2a16','#b88a5e')), roughness:.45 });
        const my = 1.75, SX = 2.4, SY = 1.2, place = m => { m.position.set(WX+.18,my,ZC); m.rotation.y = PI/2; m.scale.set(SX,SY,1); return m; };
        const glassM = X.mirror.clone(); glassM.color.set('#8f9498'); glassM.envMapIntensity = .5;
        place(mesh(g, new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(q.x*1.075,q.y*1.055))), { depth:.03, bevelEnabled:true, bevelSize:.01, bevelThickness:.008, bevelSegments:1, curveSegments:1 }), M.walnutDark)).position.x = WX+.158;
        place(mesh(g, new THREE.ExtrudeGeometry(shape, { depth:.05, bevelEnabled:true, bevelSize:.012, bevelThickness:.012, bevelSegments:2, curveSegments:1 }), wood));
        const gl = place(mesh(g, new THREE.ShapeGeometry(new THREE.Shape(inner.map(q => new THREE.Vector2(q.x*1.02, q.y*1.01)))), glassM)); gl.position.x = WX+.22;
        for (const s2 of [-1,1]){ const sz = ZC+s2*1.55; B.box(.04,.5,.07, M.gold, WX+.2,2.3,sz); put(B, cyl(.06,.085,.26,16), X.shade, WX+.3,2.38,sz); put(B, sph(.03,1,1.4,1,8), X.glowBulb, WX+.3,2.38,sz); halo(g, WX+.34,2.38,sz, .85, '#ffd8a0', .3, PI/2); }
        wash(g, WX+.35,1.9,ZC, 3.8,3.6, PI/2, '#ffe3bf', .18); pool(g, WX+1.0,ZC, 2.2,3.6, '#ffe3bf', .18);
        /* 구석의 스탠딩 전신 거울: 벽에 기대 세웠다 (남서쪽 구석) */
        const Ls = frameOf(B, WX+.62, -70.92, facing(WX+.62,-70.92,-1.65,-73.1));
        Ls(slb(.84,2.06,.06,.1,.015), M.gold, 0,1.025,-.10, -.1); Ls(slb(.7,1.92,.02,.08,.006), glassM, 0,1.02,-.065, -.1);
        Ls(bxg(.62,.03,.1), M.gold, 0,.015,.0); halo(g, WX+.9,1.3,-70.8, 1.1, '#ffd9a8', .14, PI/2); }
      /* 동쪽 벽: 스타일러 전시 무대 — 어두운 스웨이드에 호두나무 플루팅, 스타일러마다 뒤에서 빛나는 황동 틀, 대리석 단 */
      { const ZA = -75.85, ZB = -70.4, zm = (ZA+ZB)/2;
        B.add(texBox(.06,3.4,ZB-ZA,2), X.suede, x1-.07,1.8,zm);
        for (let z=ZA+.05; z<ZB; z+=.12) B.box(.04,3.3,.07, M.walnutDark, x1-.1,1.75,z);
        B.box(.07,.04,ZB-ZA, M.gold, x1-.1,3.5,zm); B.box(.07,.04,ZB-ZA, M.gold, x1-.1,.12,zm); B.box(.03,.02,ZB-ZA, M.warm, x1-.13,3.4,zm);
        for (const z of [-74.4,-73.1,-71.8]){
          plane(g, 1.2,2.8, glowMat('#ffd3a0',.62), x1-.135,1.4,z, 0,-PI/2,0);
          for (const sg of [-1,1]) B.box(.05,2.84,.03, M.gold, x1-.14,1.42,z+sg*.6);
          B.box(.05,.03,1.23, M.gold, x1-.14,2.82,z); B.box(.05,.03,1.23, M.gold, x1-.14,.01,z);
          wash(g, x1-.24,1.5,z, 1.7,3.2, -PI/2, '#ffe3bf', .2); }
        label(g, 3.2,.3, (c2,Wd,H)=>text(c2,'CARE & STYLE',Wd/2,H/2,H*.5,'#e9d3a2',{f:F_EN,w:400,sp:H*.2}), x1-.15,3.24,-73.1, -PI/2, 1024);
        B.add(texBox(1.5,.04,4.9,1), M.marbleDark, x1-.9,.02,-73.1); B.box(.02,.045,4.9, M.gold, x1-1.66,.022,-73.1); B.box(.02,.01,4.9, M.warm, x1-1.675,.012,-73.1); }
      /* 스타일러 세 대 — 가운데 하나, 양쪽 하나씩, 가운데에 가깝게 붙여 둔다 — 가운데 하나, 양쪽 하나씩, 간격을 넉넉히. 검정 · 은색 · 짙은 갈색, 문을 열어 둔 모습 */
      { const K = 1.3, X0 = x1-.52, Ys = -PI/2, Wd = .62, Ht = 1.88, th = 1.3;      // K: 스타일러 크기 배율 (옷은 원래 크기 그대로 건다)
        const KS = L0 => (geo,mat,lx,ly,lz,r1=0,r2=0,r3=0,sx=1,sy=1,sz=1) => L0(geo,mat,lx*K,ly*K,lz*K,r1,r2,r3,sx*K,sy*K,sz*K);
        const white = X.lacquerWhite, pink = std({ color:'#d6a79c', roughness:.8 }), lav = std({ color:'#b3aed4', roughness:.8 });
        [{ z:-73.1, col:'#15161b', m:.5, r:.22 }, { z:-74.4, col:'#b9bdc4', m:.85, r:.3 }, { z:-71.8, col:'#3a2418', m:.3, r:.4 }].forEach((d,i) => {
          const body = std({ color:d.col, metalness:d.m, roughness:d.r, envMapIntensity:1.1 }), z = d.z, Lf = KS(frameOf(B, X0, z, Ys));
          Lf(bxg(.62,.1,.6), M.blackMetal, 0,.05,0);
          for (const s of [-1,1]){ Lf(bxg(.03,1.78,.6), body, s*.295,.99,0); Lf(bxg(.01,1.74,.56), white, s*.278,.99,0); }
          Lf(bxg(.62,.04,.6), body, 0,1.88,0); Lf(bxg(.56,1.74,.03), white, 0,.99,-.285); Lf(bxg(.56,.03,.56), white, 0,.12,0);
          Lf(bxg(.56,.34,.5), white, 0,.3,0); for (const dx of [-.18,0,.18]){ Lf(bxg(.16,.2,.01), X.linen, dx,.3,.255); Lf(bxg(.012,.1,.012), M.warm, dx,.3,.262); }
          Lf(bxg(.5,.015,.48), white, 0,.58,0); Lf(bxg(.46,.045,.14), M.blackMetal, 0,1.72,-.05); for (let k=0;k<5;k++) Lf(cyl(.008,.008,.06,6), M.blackMetal, -.17+k*.085,1.67,-.05);
          Lf(bxg(.5,.012,.05), M.warm, 0,1.8,.02);
          /* 옷은 옆으로 건다: 어깨선이 안쪽 깊이 방향이라 앞에서 보면 옆면만 보인다. 가운데 원피스 · 은색 밍크코트 · 갈색 신사 정장 */
          const gx = X0+.05*K, RY = 1.72*K, SC = 1.12;          // 옷은 스타일러 안쪽 폭(약 .73m)에 맞는 최대 크기로
          if (i === 0) garment('dress', gx, RY, z, 0, 3, clothMat(X.velvetWine), SC);
          else if (i === 1){ const mink = std({ color:'#5e4333', roughness:.97 }); mink.side = THREE.DoubleSide; garment('coat', gx, RY, z, 0, 5, mink, SC); }
          else { const suit = clothMat(X.tweedDark), Lt = frameOf(B, gx, z, 0); garment('jacket', gx, RY, z, 0, 7, suit, SC);
            for (const sx of [-1,1]) Lt(cyl(.09*SC,.08*SC,.95*SC,10), suit, sx*.09*SC,RY-.7*SC-.1,0); Lt(bxg(.34*SC,.03,.07*SC), M.brass, 0,RY-.2*SC-.05,0); }
          const hx = -.31, hz = .31, cxl = hx+.31*Math.cos(th), czl = hz+.31*Math.sin(th), wx = X0 - czl*K, wz3 = z + cxl*K, Ld = KS(frameOf(B, wx, wz3, Ys-th));
          Ld(bxg(.62,1.82,.04), body, 0,.98,0); Ld(bxg(.58,1.76,.012), white, 0,.98,-.027); Ld(bxg(.42,.46,.02), white, 0,1.3,-.04); Ld(bxg(.1,.15,.01), X.ceramicBlack, 0,1.3,-.052); Ld(bxg(.34,.05,.03), white, 0,.85,-.045);
          halo(g, X0-.6,1.5,z, 1.8, '#ffffff', .16); pool(g, X0-1.1,z, 2.0,2.0, '#ffe8c8', .14); });
      }
      pool(g, -2.2,-73.0, 4.6,3.6, '#ffe3bf', .3); kPendant(g, B, -2.2, h-1.6, -73.0, h, 'ring', .5);
      kArt(g, I, 2, 1.6, 2.2, DZ-.12, PI, 1.2, .8);
      B.flush(g);
    }
  };
})();
