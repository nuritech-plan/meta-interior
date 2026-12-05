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

function buildLounge(g){
  const B = new Batch();
  /* 소파: 왼쪽 벽을 따라 놓은 보클레 소파와 대리석 사이드 테이블 */
  const soft = (w,h,d,r,x,y,z,ry=0,rx=0) => B.add(roundedSlab(w,h,d,r,.06), X.boucle, x,y,z, rx,ry,0);
  soft(2.4,.26,.9,.1, -6.55,.31,-.9, PI/2);
  for (const dz of [-.58,.58]){ soft(1.14,.17,.78,.07, -6.5,.5,-.9+dz, PI/2); soft(1.12,.5,.24,.1, -6.9,.78,-.9+dz, PI/2, 0); }
  for (const dz of [-1.31,1.31]) soft(.92,.46,.22,.1, -6.55,.5,-.9+dz, 0);
  for (const dz of [-1.1,1.1]) B.box(.7,.18,.05, M.blackMetal, -6.55,.09,-.9+dz);
  B.add(roundedSlab(.4,.4,.12,.09,.04), X.velvetWine, -6.66,.8,-1.75, 0,PI/2,.2);
  B.add(roundedSlab(.4,.4,.12,.09,.04), X.leatherCream, -6.66,.78,-.05, 0,PI/2,-.15);
  B.add(new THREE.CylinderGeometry(.38,.38,.035,48), M.marbleWhite, -5.2,.46,-.35);
  B.add(new THREE.CylinderGeometry(.035,.035,.44,16), M.brass, -5.2,.22,-.35);
  B.add(new THREE.CylinderGeometry(.24,.24,.02,40), M.brass, -5.2,.012,-.35);
  B.add(new THREE.CylinderGeometry(.05,.065,.14,24), M.black, -5.12,.55,-.42);
  /* 플로어 램프 */
  B.add(new THREE.CylinderGeometry(.015,.015,1.5,10), M.brass, -6.9,.75,-2.55); B.add(new THREE.CylinderGeometry(.14,.14,.02,24), M.brass, -6.9,.01,-2.55);
  B.flush(g, { cast:true, receive:true });
  mesh(g, new THREE.CylinderGeometry(.13,.2,.3,28,1,true), X.shade, -6.9,1.62,-2.55);
  decal(g, 1.7,1.7, additive('#ffcf95',.3), -6.9,.01,-2.55);
  contactShadow(g,-6.5,-.9,1.7,3.2,.5); contactShadow(g,-5.2,-.35,1.1,1.1,.45);
  for (const z of [-2.4,.7,3.8]) decal(g,1.5,3.4, additive('#ffcf95',.18,washTex), -7.35,2.2,z, 0, PI/2);
  oliveTree(g, 3.0, -3.1, 1.0);
  oliveTree(g, 6.2, 5.6, .9);
  /* 쇼룸 안내판: 복도 입구 위 */
  const sign = new THREE.Group(); sign.position.set(5.45, 3.78, -4.26); g.add(sign);
  mesh(sign, roundedSlab(2.3,.46,.05,.03), M.blackMetal);
  label(sign, 2.2,.42, (x,W,H)=>{ text(x,'SHOWROOM GALLERY',W*.46,H*.36,H*.27,'#ead6a8',{f:F_EN,w:500,sp:H*.08}); text(x,'쇼룸 갤러리',W*.46,H*.73,H*.22,'#cfc8bb'); text(x,'→',W*.92,H*.5,H*.5,'#ead6a8',{f:F_EN,w:300}); }, 0,0,.03);
}
