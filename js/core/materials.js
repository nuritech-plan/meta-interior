'use strict';
/* 재질: 색과 광택을 바꾸려면 makeMaterials 를 고친다.
   M = 로비·복도에서 주로 쓰는 재질, X = 쇼룸(카페·병원·레스토랑·스위트)에서 함께 쓰는 마감재·가구 재질 */
const std = o => new THREE.MeshStandardMaterial(o);
const phy = o => new THREE.MeshPhysicalMaterial(o);
const basic = o => new THREE.MeshBasicMaterial(o);
const glowMat = (hex, k=1) => { const m = basic({ color: new THREE.Color(hex).multiplyScalar(k) }); m.toneMapped = false; return m; };
function additive(hex, opacity, map){ const m = basic({ color:hex, map:map||glowTex, transparent:true, opacity, depthWrite:false, blending:THREE.AdditiveBlending }); m.toneMapped = false; return m; }
const wrapRepeat = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const M = {}, X = {};
function makeMaterials(){
  /* ── 로비 ── */
  M.floorMarble = phy({ map:wrapRepeat(tex(marbleCanvas(1024,1024,'#f5f3ef','128,124,126',{n:11,width:9}))), roughness:.09, clearcoat:.55, clearcoatRoughness:.05, envMapIntensity:.95 });   // uv 는 미터/3 으로 깐다 (entrance.js 의 flat)
  M.marbleWhite = phy({ map:tex(marbleCanvas(1024,1024,'#f7f5f1','120,118,122',{n:9,width:8}),.38,.38), roughness:.1, clearcoat:.85, clearcoatRoughness:.05, envMapIntensity:.9 });
  M.marbleDark = phy({ map:tex(marbleCanvas(1024,1024,'#1c1a1d','190,184,176',{n:8,width:6}),.4,.4), roughness:.12, clearcoat:.7, clearcoatRoughness:.06, envMapIntensity:.7 });
  M.concrete = std({ map:tex(concreteCanvas(512,512,'#8e8c89'),.34,.34), roughness:.88, envMapIntensity:.3 });
  M.concreteDark = std({ map:tex(concreteCanvas(512,512,'#4d4b4a'),.34,.34), roughness:.85, envMapIntensity:.25 });
  M.slatGrey = std({ map:tex(woodCanvas(512,1024,'#77726c','#403d3a','#a09a92')), roughness:.62, envMapIntensity:.4 });
  M.slatWood = std({ map:tex(woodCanvas(512,1024,'#b98f60','#6a4a2c','#dcbd8e')), roughness:.5, envMapIntensity:.55 });
  M.slatBack = std({ color:'#241d18', roughness:.9, envMapIntensity:.1 });
  const oak = woodCanvas(512,1024,'#ab8a6a','#66503c','#d2bb9c');
  M.oak = std({ map:tex(oak), roughness:.52, envMapIntensity:.6 });
  M.oakDeep = std({ map:tex(woodCanvas(512,1024,'#6e4d34','#3a2417','#94704c'),3,1), roughness:.62, envMapIntensity:.35 });
  M.walnut = phy({ map:tex(woodCanvas(512,1024,'#80573a','#3d2414','#ab8059')), roughness:.34, clearcoat:.4 });
  M.walnutDark = phy({ map:tex(woodCanvas(512,1024,'#4a2f1f','#1f1209','#6f4b33')), roughness:.36, clearcoat:.45 });
  M.brass = std({ color:'#d4b57c', metalness:1, roughness:.22 });
  M.gold = std({ color:'#c9a24d', metalness:1, roughness:.2 });
  M.bronze = std({ color:'#4a3626', metalness:.88, roughness:.26 });
  M.chrome = std({ color:'#d3d6da', metalness:1, roughness:.14 });
  M.black = std({ color:'#121116', metalness:.5, roughness:.22 });
  M.blackMetal = std({ color:'#1b1a1c', metalness:.85, roughness:.3 });
  M.plaster = std({ color:'#f1ece3', roughness:.95, envMapIntensity:.3 });
  M.ceilDark = std({ color:'#171513', roughness:.95, envMapIntensity:.15 });
  M.glass = phy({ color:'#e2ecf0', transparent:true, opacity:.12, roughness:.04, metalness:0, envMapIntensity:1.6, depthWrite:false, side:THREE.DoubleSide });
  M.warm = glowMat('#ffd9a6', 1.25);
  M.cool = glowMat('#e6eeff', 1.1);
  M.white = glowMat('#fff6e8', 1.4);
  M.amber = glowMat('#ffb468', 1.3);
  /* 예전 이름 (안내판 등에서 쓴다) */
  M.charStone = M.concreteDark; M.ivory = M.marbleWhite; M.marble = M.marbleWhite;
}
/* 쇼룸 재질: 방마다 쓰는 마감과 가구. 색과 질감을 바꿀 때는 여기를 고친다 */
function makeInteriorMaterials(){
  const soft = (c,rx,ry,o={}) => std({ map:tex(c,rx,ry), roughness:.97, envMapIntensity:.2, ...o });
  X.boucle = soft(fabricCanvas('#ddd3c4'),3,2,{ roughness:.98 });
  X.boucleGrey = soft(fabricCanvas('#9d968c'),3,2);
  X.linen = soft(fabricCanvas('#efe8dc'),3,2);
  X.velvetGreen = soft(velvetCanvas('#1d4a3b'),2,2,{ roughness:.8, envMapIntensity:.35 });
  X.velvetWine = soft(velvetCanvas('#5a1d2b'),2,2,{ roughness:.8, envMapIntensity:.35 });
  X.velvetNavy = soft(velvetCanvas('#1f2c4d'),2,2,{ roughness:.8, envMapIntensity:.35 });
  X.velvetSand = soft(velvetCanvas('#b59f80'),2,2,{ roughness:.8, envMapIntensity:.35 });
  X.leather = phy({ map:tex(leatherCanvas('#4a2f22'),2,2), roughness:.5, clearcoat:.25, clearcoatRoughness:.4 });
  X.leatherBlack = phy({ map:tex(leatherCanvas('#1d1b1c'),2,2), roughness:.45, clearcoat:.3, clearcoatRoughness:.35 });
  X.leatherCream = phy({ map:tex(leatherCanvas('#d6c7b1'),2,2), roughness:.5, clearcoat:.25, clearcoatRoughness:.4 });
  X.carpet = soft(carpetCanvas('#cbc1b0','#b4a891'),1,1);                       // 메인 카펫: 면적 맞춰 uv 를 직접 준다
  X.chevron = soft(wrapRepeat(chevronCanvas()),1,1);
  X.chevronGrey = soft(wrapRepeat(chevronCanvas('#bdb6a8','#6f6a62','#d8d2c6')),1,1);
  X.tweed = soft(tweedCanvas('#b6b0a5'),2,2);
  X.tweedDark = soft(tweedCanvas('#6d675f'),2,2);
  X.pillowGeo = soft(geoPillowCanvas(),1,1);
  X.velvetMustard = soft(velvetCanvas('#c9a238'),2,2,{ roughness:.8, envMapIntensity:.35 });
  X.leatherOrange = phy({ map:tex(leatherCanvas('#a65a2c'),2,2), roughness:.42, clearcoat:.35, clearcoatRoughness:.35 });
  X.mosaic = phy({ map:wrapRepeat(tex(mosaicCanvas())), roughness:.12, clearcoat:.6, clearcoatRoughness:.06, envMapIntensity:.9 });
  X.medallion = phy({ map:tex(medallionCanvas()), roughness:.12, clearcoat:.6, clearcoatRoughness:.06, envMapIntensity:.9 });
  X.mural = phy({ map:tex(muralCanvas()), roughness:.32, metalness:.25, clearcoat:.2, envMapIntensity:.8 });
  X.suede = soft(velvetCanvas('#3d2b23'),2,2,{ roughness:.92, envMapIntensity:.25 });
  X.brownLinen = soft(velvetCanvas('#6e4529'),2,2,{ roughness:.9, envMapIntensity:.25 });
  X.brownLinenDark = soft(velvetCanvas('#4a2e1e'),2,2,{ roughness:.9, envMapIntensity:.25 });
  X.damask = std({ map:wrapRepeat(tex(damaskCanvas())), roughness:.78, metalness:.08, envMapIntensity:.4 });
  X.damaskWine = std({ map:wrapRepeat(tex(damaskCanvas('#3a1d28','206,164,100'))), roughness:.78, metalness:.08, envMapIntensity:.4 });
  X.marbleDarkGold = phy({ map:wrapRepeat(tex(marbleCanvas(1024,1024,'#2a2623','196,160,100',{n:9,width:7}))), roughness:.14, clearcoat:.65, clearcoatRoughness:.07, envMapIntensity:.8 });
  X.crystal = new THREE.MeshPhysicalMaterial({ color:'#f4fbff', transparent:true, opacity:.72, roughness:.04, metalness:.1, clearcoat:1, clearcoatRoughness:.02, envMapIntensity:1.6 });
  X.herringboneDark = std({ map:wrapRepeat(tex(parquetCanvas(1024,['#3a281c','#47301f','#2f2018','#503822'],8))), roughness:.34, metalness:.02, envMapIntensity:.65 });
  X.carpetGrey = soft(carpetCanvas('#7d7770','#5f5a54'),1,1);
  X.brick = std({ map:tex(brickCanvas(),.5,.5), roughness:.9, envMapIntensity:.2 });
  X.plasterWarm = std({ map:tex(plasterCanvas('#e3d6c3'),.4,.4), roughness:.92, envMapIntensity:.25 });
  X.plasterWhite = std({ map:tex(plasterCanvas('#f0ebe3'),.4,.4), roughness:.92, envMapIntensity:.3 });
  X.plasterDark = std({ map:tex(plasterCanvas('#3b322b'),.4,.4), roughness:.9, envMapIntensity:.2 });
  X.plasterGreen = std({ map:tex(plasterCanvas('#1f3d33'),.4,.4), roughness:.88, envMapIntensity:.25 });
  X.plasterWine = std({ map:tex(plasterCanvas('#4a1c26'),.4,.4), roughness:.88, envMapIntensity:.25 });
  X.plasterTaupe = std({ map:tex(plasterCanvas('#a89886'),.4,.4), roughness:.9, envMapIntensity:.25 });
  X.travertine = std({ map:tex(travertineCanvas(),.45,.45), roughness:.6, envMapIntensity:.4 });
  X.herringbone = std({ map:wrapRepeat(tex(parquetCanvas(1024,['#5a3d29','#6b4932','#4a3121','#7a5538'],8))), roughness:.38, metalness:.02, envMapIntensity:.6 });   // uv = 미터/3
  X.herringboneLight = std({ map:wrapRepeat(tex(parquetCanvas(1024,['#b49775','#c2a583','#a68966','#cdb08e'],8))), roughness:.42, envMapIntensity:.55 });
  X.plank = std({ map:wrapRepeat(tex(plankCanvas())), roughness:.45, envMapIntensity:.5 });
  X.checker = phy({ map:wrapRepeat(tex(checkerCanvas(1024,4))), roughness:.1, clearcoat:.6, clearcoatRoughness:.06, envMapIntensity:.8 });  // uv = 미터/2.4
  X.porcelain = phy({ map:wrapRepeat(tex(tileCanvas('#e4dccf','#c3b9a8',2,'150,138,122'))), roughness:.16, clearcoat:.4, clearcoatRoughness:.1, envMapIntensity:.8 });
  X.tileWhite = phy({ map:wrapRepeat(tex(tileCanvas('#f3f1ed','#cfcac2',2,'138,134,134'))), roughness:.12, clearcoat:.5, clearcoatRoughness:.08, envMapIntensity:.9 });
  X.tileDark = phy({ map:wrapRepeat(tex(tileCanvas('#2a282b','#121113',2,'190,184,176'))), roughness:.14, clearcoat:.5, clearcoatRoughness:.08, envMapIntensity:.7 });
  X.ceramic = phy({ color:'#f4f2ee', roughness:.12, clearcoat:1, clearcoatRoughness:.05 });
  X.ceramicBlack = phy({ color:'#161517', roughness:.14, clearcoat:1, clearcoatRoughness:.06 });
  X.lacquerWhite = phy({ color:'#ece8e1', roughness:.25, clearcoat:.7, clearcoatRoughness:.1 });
  X.lacquerGreen = phy({ color:'#173a30', roughness:.28, clearcoat:.7, clearcoatRoughness:.1 });
  X.mirror = std({ color:'#d9dde0', metalness:1, roughness:.04, envMapIntensity:1.4 });
  X.brassBrushed = std({ color:'#b8975c', metalness:1, roughness:.38 });
  X.steel = std({ color:'#a9acb1', metalness:.95, roughness:.3 });
  X.leaf = std({ color:'#4f7a46', roughness:.65, side:THREE.DoubleSide });
  X.leaf2 = std({ color:'#6c9159', roughness:.65, side:THREE.DoubleSide });
  X.leafDark = std({ color:'#2f5237', roughness:.65, side:THREE.DoubleSide });
  X.soil = std({ color:'#2b211a', roughness:1 });
  X.potWhite = phy({ color:'#ebe6dd', roughness:.3, clearcoat:.5 });
  X.potBlack = phy({ color:'#1a191b', roughness:.35, clearcoat:.4 });
  X.potTerra = std({ color:'#a2603f', roughness:.8 });
  X.shade = std({ color:'#f3e3c8', roughness:.9, emissive:new THREE.Color('#ffcf94'), emissiveIntensity:.55, side:THREE.DoubleSide });
  X.glowBulb = glowMat('#ffe2b0', 1.6);
  X.paper = std({ color:'#efe9dc', roughness:.9 });
  X.woodLight = std({ map:tex(woodCanvas(512,1024,'#c9ab82','#8a6a45','#e6cfa8')), roughness:.5, envMapIntensity:.5 });
}
