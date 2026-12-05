'use strict';
/* 입체 글자. 쓸 수 있는 글자: M E T A I N R U C O H (BRAND.mark 의 글자가 여기에 없으면 건너뛴다) */
/* ───────── 글자: 입체 레터 ───────── */
function arcPts(cx,cy,r,a0,a1,n=24){ const o=[]; for (let i=0;i<=n;i++){ const a = lerp(a0,a1,i/n)*DEG; o.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]); } return o; }
function glyph(ch){
  const s = .135;
  switch (ch){
    case 'N': { const w=.82; return { w, p:[[0,0],[s,0],[s,.75],[w-s*1.18,0],[w,0],[w,1],[w-s,1],[w-s,.25],[s*1.18,1],[0,1]] }; }
    case 'U': { const w=.80; return { w, p:[[0,1],...arcPts(.4,.4,.4,180,360),[w,1],[w-s,1],...arcPts(.4,.4,.4-s,360,180),[s,1]] }; }
    case 'R': return { w:.74, p:[[0,0],[s,0],[s,.44],[.37,.44],[.575,0],[.735,0],[.535,.455],...arcPts(.46,.72,.28,-68,90),[0,1]], hole:[[s,.575],[.46,.575],...arcPts(.46,.72,.145,-90,90),[s,.865]] };
    case 'I': return { w:s, p:[[0,0],[s,0],[s,1],[0,1]] };
    case 'T': { const w=.74, a=w/2-s/2, b=w/2+s/2; return { w, p:[[0,1-s],[a,1-s],[a,0],[b,0],[b,1-s],[w,1-s],[w,1],[0,1]] }; }
    case 'E': { const w=.62; return { w, p:[[0,0],[w,0],[w,s],[s,s],[s,.5-s/2],[w*.9,.5-s/2],[w*.9,.5+s/2],[s,.5+s/2],[s,1-s],[w,1-s],[w,1],[0,1]] }; }
    case 'C': return { w:.87, p:[...arcPts(.5,.5,.5,42,318,48),...arcPts(.5,.5,.5-s,318,42,48)] };
    case 'M': { const w=1.0; return { w, parts:[ [[0,0],[s,0],[s,1],[0,1]], [[w-s,0],[w,0],[w,1],[w-s,1]], [[0,1],[s*1.3,1],[w/2+s*.62,.08],[w/2-s*.62,.08]], [[w,1],[w-s*1.3,1],[w/2-s*.62,.08],[w/2+s*.62,.08]] ] }; }
    case 'A': { const w=.92; return { w, parts:[ [[0,0],[s*1.15,0],[w/2+s*.3,1],[w/2-s*.85,1]], [[w,0],[w-s*1.15,0],[w/2-s*.3,1],[w/2+s*.85,1]], [[w*.2,.2],[w*.8,.2],[w*.8,.2+s*.8],[w*.2,.2+s*.8]] ] }; }
    case 'O': return { w:.92, p:[...arcPts(.46,.5,.5,0,360,56)], hole:[...arcPts(.46,.5,.5-s,360,0,56)], ellipse:true };
    default: { const w=.76; return { w, p:[[0,0],[s,0],[s,.5-s/2],[w-s,.5-s/2],[w-s,0],[w,0],[w,1],[w-s,1],[w-s,.5+s/2],[s,.5+s/2],[s,1],[0,1]] }; }
  }
}
function wordmark(parent, H, mat, depth, o={}){
  const g = new THREE.Group(); parent.add(g);
  const gap = o.gap === undefined ? .27 : o.gap; let x = 0; const B = new Batch();
  for (const ch of (o.text || BRAND.mark)){
    const q = glyph(ch), polys = q.parts || [q.p];
    polys.forEach((p, k) => {
      const sh = shapeFrom(p);
      if (k === 0 && q.hole){ const h = new THREE.Path(); q.hole.forEach((pt,i)=> i ? h.lineTo(pt[0],pt[1]) : h.moveTo(pt[0],pt[1])); h.closePath(); sh.holes.push(h); }
      const eg = new THREE.ExtrudeGeometry(sh, { depth:depth/H, bevelEnabled:true, bevelThickness:.016, bevelSize:.007, bevelSegments:2 });
      eg.scale(H,H,H); B.add(eg, mat, x*H, 0, 0);
    });
    x += q.w + gap;
  }
  B.flush(g, { cast:true });
  g.userData.width = (x - gap) * H; return g;
}
