'use strict';
/* 바닥 반사: 방마다 바닥 위에 반투명 거울 판을 깔고, 한 장의 반사 그림을 함께 쓴다. 반사 세기(strength)는 바닥 재질에 맞춘다 */
const FloorFx = {
  list:[], enabled:true, saved:[],
  hide(){ this.saved = this.list.map(p => p.visible); this.list.forEach(p => p.visible = false); },
  restore(){ this.list.forEach((p,i) => p.visible = this.enabled && this.saved[i]); },
  off(){ this.enabled = false; this.list.forEach(p => p.visible = false); }
};
let mirrorUni = null;
function setupReflection(){
  mirrorRT = new THREE.WebGLRenderTarget(512,512,{ type:THREE.HalfFloatType });
  mirrorCam = new THREE.PerspectiveCamera();
  mirrorUni = { map:{ value:mirrorRT.texture }, texM:{ value:new THREE.Matrix4() } };
  const vs = `uniform mat4 texM; varying vec4 vP; varying vec3 vW;
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vP = texM * w; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const fs = `uniform sampler2D map; uniform float strength; varying vec4 vP; varying vec3 vW;
      void main(){
        vec2 uv = vP.xy / vP.w;
        float g = sin(vW.x*37.0+sin(vW.z*23.0))*sin(vW.z*41.0)*0.0006;
        vec3 c = vec3(0.0);
        for (int i=-2;i<=2;i++) for (int j=-2;j<=2;j++) c += texture2D(map, uv + vec2(float(i)*0.0022+g, float(j)*0.0042)).rgb;
        c /= 25.0;
        vec3 v = normalize(cameraPosition - vW);
        float f = mix(0.13, 0.62, pow(1.0 - clamp(v.y,0.0,1.0), 2.6)) * strength;
        gl_FragColor = vec4(c, f);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
  const add = (parent, x0,x1,z0,z1, strength) => {
    const m = new THREE.ShaderMaterial({ uniforms:{ map:mirrorUni.map, texM:mirrorUni.texM, strength:{ value:strength } }, vertexShader:vs, fragmentShader:fs, transparent:true, depthWrite:false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1-x0, z1-z0), m); p.rotation.x = -PI/2; p.position.set((x0+x1)/2,.0025,(z0+z1)/2); p.renderOrder = 1; parent.add(p); FloorFx.list.push(p); return p;
  };
  const L = WORLD.lobby, C = WORLD.corr;
  add(scene, L.x0,L.x1, L.z0,L.z1+8, 1.0);
  add(scene, C.x0,C.x1, C.z1,C.z0, .55);
  const mood = [0,.42,.7,.62,.5];
  for (let i=1;i<=4;i++){ const R = WORLD.rooms[i]; add(zones[i][0], R.x0,R.x1, R.z0,R.z1, mood[i]); }
}
const mv = { look:null, tgt:null, up:null };
function renderMirror(){
  if (!mv.look){ mv.look = V3(); mv.tgt = V3(); mv.up = V3(); }
  camera.updateMatrixWorld();
  const e = camera.matrixWorld.elements;
  const fwd = V3(-e[8],-e[9],-e[10]), up = V3(e[4],e[5],e[6]), p = V3(e[12],e[13],e[14]);
  mirrorCam.position.set(p.x,-p.y,p.z);
  mirrorCam.up.set(up.x,-up.y,up.z);
  mirrorCam.lookAt(p.x+fwd.x, -(p.y+fwd.y), p.z+fwd.z);
  mirrorCam.updateMatrixWorld();
  mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
  mirrorCam.projectionMatrix.elements[8] *= -1;   // 거울 카메라는 좌우가 바뀌므로 화면 밀림도 반대로
  mirrorCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  mirrorUni.texM.value.set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
  FloorFx.hide(); const vis = reflectHidden.map(o=>o.visible); reflectHidden.forEach(o=>o.visible=false);
  renderer.setRenderTarget(mirrorRT); renderer.render(scene, mirrorCam); renderer.setRenderTarget(null);
  FloorFx.restore(); reflectHidden.forEach((o,i)=>o.visible=vis[i]);
}
