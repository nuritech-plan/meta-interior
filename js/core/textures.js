'use strict';
/* 캔버스로 그리는 질감 (대리석, 나무, 직물, 빛) */
/* ───────── 캔버스 텍스처 ───────── */
function canvas(w,h,draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'),w,h); return c; }
function tex(c, rx=1, ry=1){
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI;
  if (rx !== 1 || ry !== 1){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx,ry); }
  return t;
}
const F_KR = '"IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
const F_EN = '"Jost","IBM Plex Sans KR",sans-serif';
const F_SERIF = '"Noto Serif KR","Noto Serif CJK KR",serif';
function text(x, str, px, py, size, color, o={}){
  x.save(); x.fillStyle = color; x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
  x.font = `${o.w || 400} ${size}px ${o.f || F_KR}`;
  const sp = o.sp || 0;
  if (!sp){ x.fillText(str, px, py, o.max); }
  else {
    const chars = [...str], ws = chars.map(ch => x.measureText(ch).width);
    const total = ws.reduce((a,b)=>a+b,0) + sp*(chars.length-1);
    let cx = x.textAlign === 'center' ? px - total/2 : x.textAlign === 'right' ? px - total : px;
    x.textAlign = 'left';
    chars.forEach((ch,i)=>{ x.fillText(ch,cx,py); cx += ws[i] + sp; });
  }
  x.restore();
}
function rrect(x, px, py, w, h, r, fill){ x.beginPath(); x.moveTo(px+r,py); x.arcTo(px+w,py,px+w,py+h,r); x.arcTo(px+w,py+h,px,py+h,r); x.arcTo(px,py+h,px,py,r); x.arcTo(px,py,px+w,py,r); x.closePath(); if (fill){ x.fillStyle = fill; x.fill(); } }
function lin(x, x0,y0,x1,y1, stops){ const g = x.createLinearGradient(x0,y0,x1,y1); stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s)); return g; }
function blob(x, px, py, r, rgb, a){ const g = x.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,`rgba(${rgb},${a})`); g.addColorStop(1,`rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(px-r,py-r,r*2,r*2); }

function veins(x, w, h, n, rgb, alpha, width){
  for (let i=0;i<n;i++){
    let px = rnd(-w*.2,w), py = rnd(h), a = rnd(.25,.85) * (rnd() < .5 ? -1 : 1);
    const lw = rnd(.4,1) * width;
    x.lineCap = 'round';
    for (let s=0; s<70; s++){
      const nx = px + Math.cos(a)*w/48, ny = py + Math.sin(a)*w/48;
      x.strokeStyle = `rgba(${rgb},${alpha*rnd(.35,1)})`; x.lineWidth = lw*rnd(.3,1.4);
      x.beginPath(); x.moveTo(px,py); x.quadraticCurveTo((px+nx)/2+rnd(-6,6),(py+ny)/2+rnd(-6,6),nx,ny); x.stroke();
      if (rnd() < .07){ x.lineWidth = lw*.25; x.beginPath(); x.moveTo(nx,ny); x.lineTo(nx+rnd(-60,60),ny+rnd(-60,60)); x.stroke(); }
      px = nx; py = ny; a += rnd(-.32,.32);
    }
  }
}
function marbleCanvas(w,h,base,rgb,o={}){
  return canvas(w,h,x=>{
    x.fillStyle = base; x.fillRect(0,0,w,h);
    for (let i=0;i<90;i++) blob(x,rnd(w),rnd(h),rnd(w*.04,w*.22),rnd()<.5?rgb:'255,255,255',rnd(.03,.09));
    x.save(); x.shadowColor = `rgba(${rgb},.5)`; x.shadowBlur = 14; veins(x,w,h,o.n||7,rgb,.16,o.width||9); x.restore();
    veins(x,w,h,o.n||7,rgb,.30,1.8);
    for (let i=0;i<w*h/260;i++){ x.fillStyle = `rgba(${rgb},${rnd(.02,.1)})`; x.fillRect(rnd(w),rnd(h),1.4,1.4); }
  });
}
function woodCanvas(w,h,base,dark,light){
  return canvas(w,h,x=>{
    x.fillStyle = base; x.fillRect(0,0,w,h);
    for (let i=0;i<w*.9;i++){
      const px = rnd(w), amp = rnd(1,7), ph = rnd(TAU), fq = rnd(.003,.012);
      x.strokeStyle = rnd()<.62 ? dark : light; x.globalAlpha = rnd(.05,.3); x.lineWidth = rnd(.5,3.2);
      x.beginPath();
      for (let py=0; py<=h; py+=16){ const qx = px + Math.sin(py*fq+ph)*amp; py ? x.lineTo(qx,py) : x.moveTo(qx,py); }
      x.stroke();
    }
    x.globalAlpha = .16; x.fillStyle = dark;
    for (let i=0;i<w*h/180;i++) x.fillRect(rnd(w),rnd(h),1,rnd(2,7));
    x.globalAlpha = 1;
  });
}
function floorCanvas(base,rgb,grout){
  return canvas(1024,1024,x=>{
    x.drawImage(marbleCanvas(1024,1024,base,rgb,{n:6,width:12}),0,0);
    x.fillStyle = grout; for (const p of [0,512]){ x.fillRect(p,0,2,1024); x.fillRect(0,p,1024,2); }
  });
}
function fabricCanvas(base){ return canvas(256,256,(x,w,h)=>{ x.fillStyle = base; x.fillRect(0,0,w,h);
  for (let i=0;i<9000;i++){ x.fillStyle = rnd()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.09)'; const s = rnd(1,3.4); x.fillRect(rnd(w),rnd(h),s,s); } }); }

let glowTex, shadowTex, washTex;
function makeFxTextures(){
  glowTex = tex(canvas(256,256,x=>blob(x,128,128,128,'255,255,255',1)));
  shadowTex = tex(canvas(256,256,x=>{ blob(x,128,128,128,'0,0,0',.75); blob(x,128,128,80,'0,0,0',.4); }));
  washTex = tex(canvas(256,512,x=>{ x.save(); x.translate(128,0); x.scale(1,3.6); blob(x,0,0,128,'255,255,255',1); x.restore(); }));
}

/* ───────── 인테리어용 질감 (콘크리트, 헤링본 마루, 트래버틴, 체커 대리석, 가죽, 카펫, 벽돌) ───────── */
function concreteCanvas(w=512,h=512,base='#8f8d8a'){
  return canvas(w,h,x=>{
    x.fillStyle = base; x.fillRect(0,0,w,h);
    for (let i=0;i<70;i++) blob(x,rnd(w),rnd(h),rnd(w*.05,w*.3),rnd()<.5?'60,58,56':'210,208,204',rnd(.04,.12));
    for (let i=0;i<w*h/90;i++){ x.fillStyle = rnd()<.5?`rgba(255,255,255,${rnd(.02,.08)})`:`rgba(0,0,0,${rnd(.03,.1)})`; x.fillRect(rnd(w),rnd(h),rnd(1,2.4),rnd(1,2.4)); }
    x.strokeStyle = 'rgba(0,0,0,.1)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0,h/2); x.lineTo(w,h/2); x.moveTo(w/2,0); x.lineTo(w/2,h); x.stroke();
  });
}
/* 헤링본 마루: 한 장이 가로 2칸×세로 1칸 판자를 ㄱ자로 엇갈려 놓은 무늬 (size 는 한 변 픽셀, n 은 한 변의 줄 수) */
function parquetCanvas(size=1024, tones=['#5a3d29','#6b4932','#4a3121','#7a5538'], n=8){
  return canvas(size,size,x=>{
    const u = size/n; x.fillStyle = '#1b120c'; x.fillRect(0,0,size,size);
    const plank = (px,py,w,h) => {
      x.fillStyle = tones[(rnd()*tones.length)|0]; x.fillRect(px+1,py+1,w-2,h-2);
      const horiz = w > h;
      for (let i=0;i<10;i++){ x.strokeStyle = rnd()<.5?'rgba(0,0,0,.2)':'rgba(255,230,200,.1)'; x.lineWidth = rnd(.6,1.6); x.beginPath();
        if (horiz){ const yy = py+rnd(2,h-2); x.moveTo(px+1,yy); x.lineTo(px+w-1,yy+rnd(-1.5,1.5)); } else { const xx = px+rnd(2,w-2); x.moveTo(xx,py+1); x.lineTo(xx+rnd(-1.5,1.5),py+h-1); } x.stroke(); }
      x.fillStyle = lin(x,px,py,px+w,py+h,['rgba(255,255,255,.07)','rgba(0,0,0,.1)']); x.fillRect(px+1,py+1,w-2,h-2);
    };
    for (let r=0;r<n;r++) for (let c=0;c<n;c++){
      const px = c*u, py = r*u;
      if ((r+c)%2===0){ plank(px,py,u,u/2); plank(px,py+u/2,u,u/2); } else { plank(px,py,u/2,u); plank(px+u/2,py,u/2,u); }
    }
  });
}
/* 넓은 판재 마루 (가로결) */
function plankCanvas(w=1024,h=1024,tones=['#9a7a58','#a78766','#8c6d4d','#b39373'],rows=8){
  return canvas(w,h,x=>{
    const rh = h/rows; x.fillStyle = '#2a1d12'; x.fillRect(0,0,w,h);
    for (let r=0;r<rows;r++){ let px = -rnd(w*.5);
      while (px < w){ const len = rnd(w*.45,w*.9); x.fillStyle = tones[(rnd()*tones.length)|0]; x.fillRect(px+1,r*rh+1,len-2,rh-2);
        for (let i=0;i<9;i++){ x.strokeStyle = rnd()<.5?'rgba(60,35,15,.22)':'rgba(255,235,205,.12)'; x.lineWidth = rnd(.5,1.6); const yy = r*rh+rnd(3,rh-3); x.beginPath(); x.moveTo(px+1,yy); x.lineTo(px+len-1,yy+rnd(-2,2)); x.stroke(); }
        px += len; } }
    x.fillStyle = lin(x,0,0,0,h,['rgba(255,255,255,.04)','rgba(0,0,0,.08)']); x.fillRect(0,0,w,h);
  });
}
/* 트래버틴: 가로로 길게 결이 흐르는 따뜻한 돌 */
function travertineCanvas(w=1024,h=512,base='#d9ccb4',vein='150,128,98'){
  return canvas(w,h,x=>{
    x.fillStyle = base; x.fillRect(0,0,w,h);
    for (let i=0;i<150;i++){ const py = rnd(h), th = rnd(1,5); x.fillStyle = `rgba(${vein},${rnd(.03,.13)})`; x.fillRect(rnd(-w*.2,w*.6),py,rnd(w*.2,w*.9),th); }
    for (let i=0;i<w*h/160;i++){ x.fillStyle = `rgba(${vein},${rnd(.05,.2)})`; x.fillRect(rnd(w),rnd(h),rnd(1,4),rnd(.6,1.4)); }
    for (let i=0;i<40;i++) blob(x,rnd(w),rnd(h),rnd(20,90),'255,250,240',rnd(.03,.09));
  });
}
/* 체커 대리석: 흰 대리석과 검은 대리석을 번갈아 (한 변 n칸) */
function checkerCanvas(size=1024, n=4, light='#efe9de', dark='#1b1a1d'){
  return canvas(size,size,x=>{
    const u = size/n, a = marbleCanvas(512,512,light,'120,112,104',{n:5,width:8}), b = marbleCanvas(512,512,dark,'170,165,160',{n:6,width:7});
    for (let r=0;r<n;r++) for (let c=0;c<n;c++) x.drawImage((r+c)%2?b:a, c*u, r*u, u, u);
    x.fillStyle = '#b79a5e'; for (let i=0;i<=n;i++){ x.fillRect(i*u-1.5,0,3,size); x.fillRect(0,i*u-1.5,size,3); }
  });
}
function leatherCanvas(base='#4a2f22'){
  return canvas(256,256,(x,w,h)=>{ x.fillStyle = base; x.fillRect(0,0,w,h);
    for (let i=0;i<5200;i++){ x.fillStyle = rnd()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.12)'; const s = rnd(1,3); x.fillRect(rnd(w),rnd(h),s,s*rnd(.5,1.6)); }
    for (let i=0;i<22;i++) blob(x,rnd(w),rnd(h),rnd(30,70),'255,235,210',.05); });
}
function velvetCanvas(base='#1f4a3c'){
  return canvas(256,256,(x,w,h)=>{ x.fillStyle = base; x.fillRect(0,0,w,h);
    for (let i=0;i<260;i++){ x.strokeStyle = rnd()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.08)'; x.lineWidth = rnd(2,9); x.beginPath(); const px = rnd(w), py = rnd(h); x.moveTo(px,py); x.lineTo(px+rnd(-30,30),py+rnd(-30,30)); x.stroke(); }
    for (let i=0;i<4000;i++){ x.fillStyle = rnd()<.5?'rgba(255,255,255,.04)':'rgba(0,0,0,.07)'; x.fillRect(rnd(w),rnd(h),1.6,1.6); } });
}
function carpetCanvas(base='#c9bfae', line='#b3a791'){
  return canvas(512,512,(x,w,h)=>{ x.fillStyle = base; x.fillRect(0,0,w,h);
    for (let i=0;i<14000;i++){ x.fillStyle = rnd()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.07)'; x.fillRect(rnd(w),rnd(h),rnd(1,3),rnd(1,3)); }
    x.strokeStyle = line; x.lineWidth = 3; x.strokeRect(34,34,w-68,h-68); x.lineWidth = 1.2; x.strokeRect(46,46,w-92,h-92); });
}
function brickCanvas(base='#4a3329', mortar='#1c1511'){
  return canvas(512,512,(x,w,h)=>{ x.fillStyle = mortar; x.fillRect(0,0,w,h); const bh = h/12, bw = w/4;
    for (let r=0;r<12;r++) for (let c=-1;c<4;c++){ const px = c*bw + (r%2?bw/2:0); x.fillStyle = `rgb(${74+rnd(-14,16)|0},${51+rnd(-10,12)|0},${41+rnd(-8,10)|0})`; x.fillRect(px+2,r*bh+2,bw-4,bh-4);
      for (let i=0;i<30;i++){ x.fillStyle = rnd()<.5?'rgba(255,255,255,.04)':'rgba(0,0,0,.12)'; x.fillRect(px+rnd(bw),r*bh+rnd(bh),rnd(1,4),rnd(1,3)); } } });
}
/* 큰 판 타일 (한 변 n칸, 줄눈) */
function tileCanvas(base,grout,n=2,veinRgb='140,130,120'){
  return canvas(1024,1024,x=>{ x.drawImage(marbleCanvas(1024,1024,base,veinRgb,{n:5,width:9}),0,0); x.fillStyle = grout; const u = 1024/n; for (let i=0;i<n;i++){ x.fillRect(i*u,0,3,1024); x.fillRect(0,i*u,1024,3); } });
}
/* 나무 슬랫·살짝 거친 석고 벽 */
function plasterCanvas(base='#e6dccd',n=1){
  return canvas(512,512,(x,w,h)=>{ x.fillStyle = base; x.fillRect(0,0,w,h);
    for (let i=0;i<60;i++) blob(x,rnd(w),rnd(h),rnd(40,160),rnd()<.5?'255,255,255':'90,70,50',rnd(.02,.06));
    for (let i=0;i<9000;i++){ x.fillStyle = rnd()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)'; x.fillRect(rnd(w),rnd(h),1.5,1.5); } });
}
/* 창밖 풍경: 밤 도시 (kind 'night') 또는 낮 (kind 'day') */
function viewCanvas(w=1024,h=512,kind='night'){
  return canvas(w,h,x=>{
    if (kind === 'night'){
      x.fillStyle = lin(x,0,0,0,h,['#0b1020','#1d2740','#3a3a52']); x.fillRect(0,0,w,h);
      for (let i=0;i<60;i++){ const bw = rnd(26,80), bh = rnd(h*.2,h*.7), px = rnd(w); x.fillStyle = `rgba(${14+rnd(0,12)|0},${18+rnd(0,12)|0},${30+rnd(0,16)|0},.92)`; x.fillRect(px,h-bh,bw,bh);
        for (let k=0;k<bh/9;k++) for (let j=0;j<bw/9;j++) if (rnd()<.3){ x.fillStyle = `rgba(255,${200+rnd(0,40)|0},${130+rnd(0,60)|0},${rnd(.3,.9)})`; x.fillRect(px+3+j*9,h-bh+4+k*9,4,5); } }
      for (let i=0;i<70;i++) blob(x,rnd(w),rnd(h*.45,h*.95),rnd(8,26),rnd()<.5?'255,196,120':'255,226,180',rnd(.2,.5));
    } else {
      x.fillStyle = lin(x,0,0,0,h,['#9cc4e6','#dcebf3','#f6ead8']); x.fillRect(0,0,w,h);
      for (let i=0;i<50;i++){ const bw = rnd(26,70), bh = rnd(50,h*.55), px = rnd(w); x.fillStyle = `rgba(${130+rnd(0,40)|0},${150+rnd(0,40)|0},${175+rnd(0,35)|0},.55)`; x.fillRect(px,h*.8-bh,bw,bh); }
      for (let i=0;i<150;i++) blob(x, rnd(0,w), h*.82+rnd(-14,10), rnd(18,40), `${60+rnd(0,40)|0},${105+rnd(0,45)|0},${60+rnd(0,25)|0}`, .9);
      x.fillStyle = lin(x,0,h*.84,0,h,['#c9bca6','#a89b86']); x.fillRect(0,h*.84,w,h*.16);
    }
  });
}
