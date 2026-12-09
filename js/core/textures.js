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
    } else if (kind === 'dusk'){
      x.fillStyle = lin(x,0,0,0,h,['#3d3a6b','#9a6f93','#e8a272','#f5c98a']); x.fillRect(0,0,w,h);
      x.fillStyle = 'rgba(255,214,160,.35)'; x.fillRect(0,h*.52,w,h*.1);
      for (let i=0;i<90;i++){ const bw = rnd(14,48), bh = rnd(h*.04,h*.26), px = rnd(w); x.fillStyle = `rgba(${52+rnd(0,26)|0},${46+rnd(0,22)|0},${74+rnd(0,26)|0},.9)`; x.fillRect(px,h*.78-bh,bw,bh);
        for (let k=0;k<bh/7;k++) for (let j=0;j<bw/7;j++) if (rnd()<.22){ x.fillStyle = `rgba(255,${210+rnd(0,40)|0},${140+rnd(0,60)|0},${rnd(.4,.9)})`; x.fillRect(px+2+j*7,h*.78-bh+3+k*7,3,3); } }
      x.fillStyle = lin(x,0,h*.76,0,h,['#4a3e62','#2b2640']); x.fillRect(0,h*.76,w,h*.24);
      for (let i=0;i<260;i++) blob(x,rnd(w),rnd(h*.76,h),rnd(3,9),rnd()<.5?'255,200,130':'255,230,190',rnd(.3,.8));
      blob(x,w*.5,h*.5,w*.35,'255,190,120',.35);
    } else {
      x.fillStyle = lin(x,0,0,0,h,['#9cc4e6','#dcebf3','#f6ead8']); x.fillRect(0,0,w,h);
      for (let i=0;i<50;i++){ const bw = rnd(26,70), bh = rnd(50,h*.55), px = rnd(w); x.fillStyle = `rgba(${130+rnd(0,40)|0},${150+rnd(0,40)|0},${175+rnd(0,35)|0},.55)`; x.fillRect(px,h*.8-bh,bw,bh); }
      for (let i=0;i<150;i++) blob(x, rnd(0,w), h*.82+rnd(-14,10), rnd(18,40), `${60+rnd(0,40)|0},${105+rnd(0,45)|0},${60+rnd(0,25)|0}`, .9);
      x.fillStyle = lin(x,0,h*.84,0,h,['#c9bca6','#a89b86']); x.fillRect(0,h*.84,w,h*.16);
    }
  });
}

/* ───────── 스위트룸 질감 ───────── */
/* 지그재그(셰브론) 러그 */
function chevronCanvas(a='#d8d0c1', b='#8c867b', c='#efe9de'){
  return canvas(512,512,(x,w,h)=>{ x.fillStyle = a; x.fillRect(0,0,w,h);
    const band = 64;
    for (let k=-1;k<9;k++){ x.fillStyle = k%3===0 ? b : k%3===1 ? c : a; x.beginPath();
      for (let i=0;i<=8;i++){ const px = i*64, py = k*band + (i%2 ? 32 : 0); i ? x.lineTo(px,py) : x.moveTo(px,py); }
      for (let i=8;i>=0;i--){ const px = i*64, py = k*band + band*.55 + (i%2 ? 32 : 0); x.lineTo(px,py); }
      x.closePath(); x.fill(); }
    for (let i=0;i<9000;i++){ x.fillStyle = rnd()<.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.07)'; x.fillRect(rnd(w),rnd(h),rnd(1,3),rnd(1,3)); } });
}
/* 거친 트위드 (회색·베이지) */
function tweedCanvas(base='#b3ada2'){
  return canvas(256,256,(x,w,h)=>{ x.fillStyle = base; x.fillRect(0,0,w,h);
    for (let i=0;i<7000;i++){ x.fillStyle = rnd()<.5?'rgba(255,255,255,.16)':'rgba(40,36,30,.22)'; x.fillRect(rnd(w),rnd(h),rnd(1,5),rnd(1,2)); }
    for (let i=0;i<500;i++){ x.fillStyle = 'rgba(70,64,56,.35)'; x.fillRect(rnd(w),rnd(h),rnd(2,6),rnd(1,3)); } });
}
/* 흑백 기하 무늬 쿠션 */
function geoPillowCanvas(){
  return canvas(256,256,(x,w,h)=>{ x.fillStyle = '#efece6'; x.fillRect(0,0,w,h); x.fillStyle = '#1b1a1a';
    for (let r=0;r<8;r++) for (let c=0;c<8;c++){ const px = c*32, py = r*32; if ((r+c)%2===0){ x.beginPath(); x.moveTo(px+16,py+3); x.lineTo(px+29,py+16); x.lineTo(px+16,py+29); x.lineTo(px+3,py+16); x.closePath(); x.fill(); } else { x.fillRect(px+13,py+13,6,6); } } });
}
/* 흰 대리석 바탕에 회색 마름모 모자이크 바닥 */
function mosaicCanvas(){
  return canvas(512,512,(x,w,h)=>{ x.fillStyle = '#f2f0ec'; x.fillRect(0,0,w,h);
    for (let i=0;i<2600;i++){ x.fillStyle = `rgba(150,146,150,${rnd(.02,.07)})`; x.fillRect(rnd(w),rnd(h),rnd(8,60),rnd(1,2)); }
    const s = 128;
    for (let r=0;r<4;r++) for (let c=0;c<4;c++){ const cx = c*s+s/2, cy = r*s+s/2;
      x.fillStyle = '#c4c0c0'; x.beginPath(); x.moveTo(cx,cy-s*.46); x.lineTo(cx+s*.46,cy); x.lineTo(cx,cy+s*.46); x.lineTo(cx-s*.46,cy); x.closePath(); x.fill();
      x.fillStyle = '#f2f0ec'; x.beginPath(); x.moveTo(cx,cy-s*.36); x.lineTo(cx+s*.36,cy); x.lineTo(cx,cy+s*.36); x.lineTo(cx-s*.36,cy); x.closePath(); x.fill();
      x.fillStyle = '#9b9798'; x.fillRect(cx-4,cy-4,8,8);
      x.fillStyle = '#b0acac'; for (const [dx,dy] of [[0,0],[1,0],[0,1],[1,1]]) x.fillRect(c*s+dx*s-5,r*s+dy*s-5,10,10); }
    x.strokeStyle = 'rgba(120,116,120,.35)'; x.lineWidth = 1; x.strokeRect(.5,.5,w-1,h-1); });
}
/* 욕조 둘레의 원형 모자이크 (그리스 문양 띠) */
function medallionCanvas(){
  return canvas(1024,1024,(x,w,h)=>{ const c = w/2;
    x.fillStyle = '#efede9'; x.fillRect(0,0,w,h);
    const ring = (r0,r1,col) => { x.fillStyle = col; x.beginPath(); x.arc(c,c,r1,0,TAU); x.arc(c,c,r0,0,TAU,true); x.fill(); };
    ring(470,500,'#b7b2b2'); ring(440,456,'#8d8789'); ring(396,424,'#c8c3c3');
    for (let i=0;i<72;i++){ const a = i/72*TAU; x.save(); x.translate(c,c); x.rotate(a); x.fillStyle = i%2 ? '#a39d9f' : '#d6d1d1'; x.fillRect(404,-9,16,18); x.restore(); }
    ring(330,342,'#9a9496');
    for (let i=0;i<36;i++){ const a = i/36*TAU; x.save(); x.translate(c,c); x.rotate(a); x.fillStyle = '#b9b4b4'; x.beginPath(); x.moveTo(345,0); x.lineTo(385,-14); x.lineTo(385,14); x.closePath(); x.fill(); x.restore(); }
    ring(250,258,'#c8c3c3');
    for (let i=0;i<2500;i++){ x.fillStyle = `rgba(150,146,150,${rnd(.03,.08)})`; x.fillRect(rnd(w),rnd(h),rnd(6,40),rnd(1,2)); } });
}
/* 침대 뒤 은박 벽화: 은빛 바탕에 벚나무 가지 */
function muralCanvas(){
  return canvas(1536,640,(x,w,h)=>{
    x.fillStyle = lin(x,0,0,w,h,['#cfcdc6','#e5e2da','#bdbab2']); x.fillRect(0,0,w,h);
    for (let i=0;i<2200;i++){ x.fillStyle = `rgba(${rnd()<.5?'255,255,255':'110,106,100'},${rnd(.03,.1)})`; x.fillRect(rnd(w),rnd(h),rnd(10,90),rnd(1,3)); }
    const branch = (x0,y0,ang,len,wd,d)=>{
      if (d<=0 || len<14) return; const x1 = x0+Math.cos(ang)*len, y1 = y0+Math.sin(ang)*len;
      x.strokeStyle = d>2 ? '#4a3626' : '#34261c'; x.lineWidth = wd; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0,y0); x.quadraticCurveTo((x0+x1)/2+rnd(-14,14),(y0+y1)/2+rnd(-14,14),x1,y1); x.stroke();
      if (d<=3) for (let k=0;k<5;k++){ x.fillStyle = rnd()<.7 ? '#1f2a3a' : '#32486a'; x.beginPath(); x.arc(x1+rnd(-18,18),y1+rnd(-18,18),rnd(3,7),0,TAU); x.fill(); }
      branch(x1,y1,ang+rnd(.2,.55),len*rnd(.66,.8),wd*.7,d-1); branch(x1,y1,ang-rnd(.2,.6),len*rnd(.62,.78),wd*.66,d-1); if (rnd()<.5) branch(x1,y1,ang+rnd(-.2,.2),len*.6,wd*.6,d-1);
    };
    seed = 7; branch(w*.98,h*.95,-PI*.78,190,16,6); branch(w*.7,h*1.02,-PI*.62,150,12,6); branch(w*.28,-8,PI*.42,150,10,5); branch(w*.02,h*.4,-.25,120,9,5);
  });
}
/* 다마스크 벽지(타일): 어두운 바탕 위 금빛 대칭 무늬. 두 가로줄이 반 칸씩 엇갈린다 */
function damaskCanvas(bg='#2b2125', fg='196,160,104'){
  return canvas(512,512,(x,w,h)=>{
    x.fillStyle = bg; x.fillRect(0,0,w,h);
    for (let i=0;i<1800;i++){ x.fillStyle = `rgba(255,235,200,${rnd(.01,.035)})`; x.fillRect(rnd(w),rnd(h),rnd(1,3),rnd(1,3)); }
    const motif = (cx,cy,s)=>{
      x.save(); x.translate(cx,cy); x.scale(s,s);
      for (const m of [1,-1]){
        x.save(); x.scale(m,1);
        x.strokeStyle = `rgba(${fg},.78)`; x.fillStyle = `rgba(${fg},.5)`; x.lineWidth = 3.2; x.lineCap = 'round';
        x.beginPath(); x.moveTo(0,-92); x.bezierCurveTo(46,-84,52,-40,22,-14); x.bezierCurveTo(54,6,40,52,0,84); x.stroke();
        x.beginPath(); x.moveTo(0,-58); x.bezierCurveTo(26,-52,30,-26,12,-10); x.stroke();
        x.beginPath(); x.ellipse(30,-52,10,17,.7,0,TAU); x.fill();
        x.beginPath(); x.ellipse(30,50,9,15,-.7,0,TAU); x.fill();
        x.beginPath(); x.arc(46,-4,5,0,TAU); x.fill();
        x.restore();
      }
      x.fillStyle = `rgba(${fg},.9)`;
      x.beginPath(); x.moveTo(0,-30); x.quadraticCurveTo(14,-8,0,18); x.quadraticCurveTo(-14,-8,0,-30); x.fill();
      x.beginPath(); x.arc(0,-98,5,0,TAU); x.fill(); x.beginPath(); x.arc(0,92,5,0,TAU); x.fill();
      x.restore();
    };
    for (const [cx,cy] of [[128,128],[384,384],[128,-128],[128,384],[384,-128],[384,128],[-128,128],[640,128],[-128,384],[640,384]]) motif(cx,cy,.9);
    x.strokeStyle = `rgba(${fg},.16)`; x.lineWidth = 1.5;
    for (const [a,b] of [[0,0],[256,256]]){ x.beginPath(); x.moveTo(a,b+256); x.lineTo(a+256,b); x.lineTo(a+512,b+256); x.lineTo(a+256,b+512); x.closePath(); x.stroke(); }
  });
}
/* 추상화 액자용 그림: 따뜻한 갈색·금·크림 색면과 붓질 (idx 로 네 가지) */
function abstractCanvas(idx=0){
  const pal = [['#3a2a22','#b08a55','#e8d9bd','#7a5a3c'],['#e9dcc3','#8a6a48','#2f2a28','#c9a56a'],['#4b3a2e','#d8c3a0','#9c7a52','#241d1a'],['#c8b08a','#5a4332','#efe4cf','#a38455']][idx%4];
  return canvas(512,384,(x,w,h)=>{
    x.fillStyle = pal[0]; x.fillRect(0,0,w,h);
    const g2 = x.createLinearGradient(0,0,w,h); g2.addColorStop(0,pal[1]+'cc'); g2.addColorStop(1,pal[2]+'00'); x.fillStyle = g2; x.fillRect(0,0,w,h);
    seed = 11+idx*13;
    for (let i=0;i<9;i++){ x.globalAlpha = rnd(.25,.7); x.fillStyle = pal[(i+1)%4]; x.beginPath(); x.ellipse(rnd(w),rnd(h),rnd(40,170),rnd(30,120),rnd(PI),0,TAU); x.fill(); }
    x.globalAlpha = 1;
    for (let i=0;i<5;i++){ x.strokeStyle = pal[(i+2)%4]; x.lineWidth = rnd(3,14); x.lineCap = 'round'; x.globalAlpha = rnd(.4,.85); x.beginPath(); x.moveTo(rnd(w),rnd(h)); x.bezierCurveTo(rnd(w),rnd(h),rnd(w),rnd(h),rnd(w),rnd(h)); x.stroke(); }
    x.globalAlpha = 1; x.strokeStyle = 'rgba(214,176,108,.9)'; x.lineWidth = 2.5; x.beginPath(); x.arc(w*(.3+.4*((idx*37)%10)/10),h*.45,h*.28,PI*.15,PI*1.4); x.stroke();
    for (let i=0;i<w*h/500;i++){ x.fillStyle = `rgba(255,240,215,${rnd(.02,.06)})`; x.fillRect(rnd(w),rnd(h),2,2); }
  });
}
