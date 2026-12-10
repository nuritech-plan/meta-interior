'use strict';
/* 조명: 정차 지점마다 점광원 4개의 위치·색·세기. 쇼룸은 카메라 위치와 방향에서 자동으로 배치하고, 로비는 직접 정한다.
   방의 분위기(밝기·색)를 바꾸려면 MOOD 를 고친다 */
const MOOD = [
  null,
  { exp:1.12, hemi:.62, c:['#ffb868','#ffc582','#ffb060','#ffd09a'], k:[15,9,9,7] },        // 카페: 낮고 따뜻하게
  { exp:1.0,  hemi:.5,  c:['#ffc890','#ffd2a0','#ffbf88','#ffd9b0'], k:[7,5,5,4] },            // 피부과: 어둡고 따뜻한 스파 조명
  { exp:1.1,  hemi:.58, c:['#ffb070','#ffc98a','#ffa860','#ffd8aa'], k:[16,9,9,7] },        // 레스토랑: 와인빛 촛불
  { exp:1.02, hemi:.85, c:['#ffe2bc','#fff0dc','#ffd9a8','#fff6ea'], k:[14,8,8,6] }         // 스위트: 은은하고 넉넉하게
];
const LOBBY_LIGHT = { exp:.98, hemi:1.05, spot:30, l:[[-1,6.4,1.5,'#fff0dc',60,26],[-5,4.2,-2.6,'#ffc98a',22,14],[3.2,4.2,-2.6,'#ffd8a8',26,14],[-9,3.4,6,'#fff0e2',16,13]] };
function stopLight(st){
  if (st.hall === 0) return LOBBY_LIGHT;
  const m = MOOD[st.hall], [x,z,yawDeg] = st.cam, yaw = yawDeg*DEG, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), at = (f,r,y,n) => [x+fx*f+rx*r, y, z+fz*f+rz*r, m.c[n], m.k[n], n ? 9 : 12];
  const d = st.dim || 1;                                                                // 벽 가까이에서 보는 지점: 빛을 문간 쪽에서 약하게 비춘다 (벽이 하얗게 날아가지 않게)
  const l = st.lt ? st.lt.map(q => [q[0],q[1],q[2],m.c[q[3]],q[4],q[5]]) : d < 1 ? [at(.6,0,3.0,0), at(2.4,2.0,2.8,1), at(2.4,-2.0,2.8,2), at(.4,0,2.2,3)] : [at(2.6,0,2.7,0), at(6,3.4,2.5,1), at(6,-3.4,2.5,2), at(9,0,2.3,3)]; if (!st.lt) l.forEach(q => q[4] *= d < 1 ? d*1.3 : 1);
  return { exp:m.exp, hemi:m.hemi*(d < 1 ? .85 : 1), spot:0, l };
}
const LIGHTS = STOPS.map(stopLight);
const tmpC = [];
function setupLights(){
  hemi = new THREE.HemisphereLight('#fff3e2', '#6a5444', 1.05); scene.add(hemi);
  const dir = new THREE.DirectionalLight('#fff2df', .3); dir.position.set(-3,6,5); scene.add(dir);
  shadowSpot = new THREE.SpotLight('#ffedd2', 30, 16, .62, .85, 1.6);
  shadowSpot.position.set(1.6,5.4,3.1); shadowSpot.target.position.set(-.6,.8,-2.5); shadowSpot.castShadow = true;
  shadowSpot.shadow.mapSize.set(MOBILE?1024:2048, MOBILE?1024:2048); shadowSpot.shadow.bias = -.0002; shadowSpot.shadow.normalBias = .012; shadowSpot.shadow.radius = 4;
  scene.add(shadowSpot, shadowSpot.target);
  for (let i=0;i<4;i++){ const p = new THREE.PointLight('#ffffff', 1, 8, 1.8); scene.add(p); lamps.push(p); tmpC.push(new THREE.Color()); }
}
function applyLights(light){
  const [ia, ib, k] = light, A = LIGHTS[ia], B = LIGHTS[ib];
  renderer.toneMappingExposure = lerp(A.exp,B.exp,k); hemi.intensity = lerp(A.hemi,B.hemi,k); shadowSpot.intensity = lerp(A.spot,B.spot,clamp(k*1.4,0,1));
  lamps.forEach((p,n)=>{ const a = A.l[n], b = B.l[n];
    p.position.set(lerp(a[0],b[0],k), lerp(a[1],b[1],k), lerp(a[2],b[2],k));
    p.color.set(a[3]).lerp(tmpC[n].set(b[3]),k); p.intensity = lerp(a[4],b[4],k); p.distance = lerp(a[5],b[5],k); });
}
