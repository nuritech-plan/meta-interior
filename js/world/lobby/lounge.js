'use strict';
/* 로비: 라운지, 화분, 쇼룸 안내판 */
function leafClump(B, geo, mat, cx,cy,cz, rx,ry, n){
  for (let i=0;i<n;i++){
    const a = rnd(TAU), c = rnd(-1,1), r = Math.pow(rnd(),.4), s = Math.sqrt(1-c*c);
    B.add(geo, mat, cx+Math.cos(a)*s*r*rx, cy+c*r*ry, cz+Math.sin(a)*s*r*rx, rnd(-1,1), rnd(TAU), rnd(-1,1));
  }
}
/* 흰 화분의 올리브나무 */
function oliveTree(g, x, z, k=1){
  const B = new Batch();
  mesh(g, loft([[0,.001],[.005,.2*k],[.2*k,.31*k],[.46*k,.33*k],[.6*k,.28*k],[.62*k,.25*k],[.56*k,.001]].map(r=>[r[0],r[1]]), 40), X.potWhite, x,0,z).castShadow = true;
  const bark = std({ color:'#6b553f', roughness:.95 });
  const L1 = std({ color:'#6f8458', roughness:.7, side:THREE.DoubleSide }), L2 = std({ color:'#8b9d72', roughness:.7, side:THREE.DoubleSide });
  const leaf = new THREE.CircleGeometry(.05*k,7); leaf.scale(1.5,.52,1);
  const tips = [[-.28,1.75,.05],[.26,1.95,-.08],[.02,2.3,.02],[.3,1.55,.15],[-.15,2.05,-.18]];
  tips.forEach(([dx,dy,dz],i)=>{
    const c = new THREE.CatmullRomCurve3([V3(x,.5*k,z), V3(x+dx*.15+rnd(-.05,.05),(.5+(dy-.5)*.45)*k,z+dz*.2), V3(x+dx*k,dy*k,z+dz*k)]);
    B.add(new THREE.TubeGeometry(c, 20, (.032-.003*i)*k, 7, false), bark);
    leafClump(B, leaf, i%2?L1:L2, x+dx*k, dy*k, z+dz*k, .36*k, .27*k, 190);
  });
  B.flush(g, { cast:true });
  contactShadow(g, x,z, 1.3*k,1.3*k, .55);
}

/* 로비 가구 한 세트: 러그 위에 소파 둘이 마주 보고, 안락의자와 대리석 테이블이 놓인다. (cx,cz) 중심, yaw 로 돌린다 */
function loungeSet(g, cx, cz, yaw, o={}){
  const sg = new THREE.Group(); sg.position.set(cx,0,cz); sg.rotation.y = yaw; g.add(sg);
  const B = new Batch(), w = o.w || 3.2, gap = o.gap || 2.2;
  B.add(texBox(w+3.4,.014,gap*2+1.8,1.6), X.carpet, 0,.008,0);
  kSofa(B, 0,-gap/2-.3, 0, w, 1.0, o.sofa || X.boucle, { back:.5 });
  kSofa(B, 0, gap/2+.3, PI, w, 1.0, o.sofa2 || X.boucle, { back:.5 });
  kArmchair(B, -w/2-.5,0, facing(-w/2-.5,0,0,0), o.chair || X.leatherCream);
  kArmchair(B,  w/2+.5,0, facing( w/2+.5,0,0,0), o.chair || X.leatherCream);
  kTable(B, 0,0, { r:.62, h:.4, top:M.marbleWhite, base:M.brass });
  kTable(B, w/2+1.2,-gap/2-.6, { r:.26, h:.52, top:M.marbleDark, base:M.brass });
  kPillow(B, -.9,.56,-gap/2-.55, 0, .46,.46, X.velvetWine, .1); kPillow(B, .9,.56,gap/2+.55, PI, .46,.46, X.leatherCream, .1);
  B.add(new THREE.CylinderGeometry(.05,.065,.14,24), M.black, .1,.47,.05);
  B.flush(sg, { cast:true, receive:true });
  contactShadow(sg, 0,0, w+2.2,gap*2+1.4, .45);
  pool(sg, 0,0, w+3,gap*2+1.6, '#ffcf95', .16);
}
function buildLounge(g){
  const L = WORLD.lobby, E = L.z1, H = L.h;
  /* 바닥 장식: 샹들리에 아래 검은 대리석 원형 상감과 황동 선, 접수 앞마당의 황동 선 */
  const cx = -1.2, cz = 4.8, B = new Batch();
  const disc = mesh(g, new THREE.CylinderGeometry(3.1,3.1,.003,96), M.marbleDark, cx,.0015,cz);
  for (const r of [3.1,2.9,1.7]){ const t = mesh(g, new THREE.TorusGeometry(r,.014,6,120), M.brass, cx,.004,cz); t.rotation.x = PI/2; }
  B.box(18,.006,.03, M.brass, -3.4,.003,.7); B.box(18,.006,.03, M.brass, -3.4,.003,-3.9);
  B.flush(g);
  /* 라운지 네 곳 */
  loungeSet(g, -11.2, 3.0, 0, { sofa:X.boucle });
  loungeSet(g, -11.2, 13.5, 0, { sofa:X.velvetWine, sofa2:X.boucle, chair:X.leatherCream });
  loungeSet(g, 3.6, 13.8, PI/2, { w:2.6, gap:1.8, sofa:X.boucle });
  /* 입구 쪽 긴 벤치 */
  const Bn = new Batch();
  for (const s of [-1,1]){ Bn.add(roundedSlab(3.4,1.0,.16,.06,.03), X.leatherCream, s*6.0-.4,.5,17.6, -PI/2); Bn.add(roundedSlab(3.2,.8,.1,.06,.03), M.marbleWhite, s*6.0-.4,.38,17.6, -PI/2); Bn.box(3.0,.28,.7, M.blackMetal, s*6.0-.4,.14,17.6); }
  Bn.flush(g, { cast:true, receive:true });
  /* 접수 앞 플로어 램프와 조각 같은 큰 꽃병 */
  const FB = new Batch();
  kFloorLamp(g, FB, -5.3,-3.2, 2.4, { color:'#ffd09a', op:.3 }); kFloorLamp(g, FB, 8.0,-3.2, 2.4, { color:'#ffd09a', op:.3 });
  FB.flush(g);
  /* 나무: 큰 올리브나무를 벽·유리창 쪽에 */
  oliveTree(g, 2.9,-3.3, 1.35);
  oliveTree(g, 7.6, 3.5, 1.8); oliveTree(g, 7.6, 10.5, 1.8); oliveTree(g, 7.6, 18, 1.8);
  oliveTree(g, -15.0, 8.2, 1.9); oliveTree(g, -15.0, 19, 1.8);
  /* 왼쪽 벽의 큰 벽감 (황동 틀 + 은은히 빛나는 안쪽) */
  for (const z of [8.2, 15.8, 0.8]){
    const nb = new Batch(), x = L.x0+.14;
    nb.box(.06,5.6,.12, M.brass, x,2.9,z-1.7); nb.box(.06,5.6,.12, M.brass, x,2.9,z+1.7); nb.box(.06,.12,3.52, M.brass, x,5.72,z); nb.box(.06,.12,3.52, M.brass, x,.1,z);
    nb.flush(g);
    plane(g, 3.3,5.5, glowMat('#6f5236',1), x+.01,2.9,z, 0,PI/2,0);
    wash(g, x+.1,2.9,z, 3.6,5.8, PI/2, '#ffcf95', .32);
  }
  for (const z of [-2.4,4.4,11.2,18.0]) wash(g, L.x0+.2,3.6,z, 3.8,7.0, PI/2, '#ffcf95', .12);
  /* 쇼룸 안내판: 복도 입구 위 */
  const sign = new THREE.Group(); sign.position.set(5.5, 4.9, -4.2); g.add(sign);
  mesh(sign, roundedSlab(4.6,.9,.08,.04), M.blackMetal);
  label(sign, 4.4,.84, (x,W,H2)=>{ text(x,'SHOWROOM GALLERY',W*.46,H2*.36,H2*.27,'#ead6a8',{f:F_EN,w:500,sp:H2*.08}); text(x,'쇼룸 갤러리',W*.46,H2*.73,H2*.22,'#cfc8bb'); text(x,'→',W*.92,H2*.5,H2*.5,'#ead6a8',{f:F_EN,w:300}); }, 0,0,.05);
  const sb = new Batch(); sb.box(3.4,.06,.2, M.brass, 5.5,3.52,-4.2); sb.flush(g);
  decal(g, 4.6,2.4, additive('#ffcf95',.2,washTex), 5.5,4.2,-4.1, 0);
}
