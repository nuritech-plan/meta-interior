'use strict';
/* 눌러서 크게 보는 전시물(액자)과 슬라이드 화면 재질 */
function viewable(m, zone, cnv, title, desc){ m.userData.view = { cnv, title, desc }; m.userData.zone = zone; clickables.push(m); return m.userData.view; }

function slideMaterial(ta, tb, asp){
  const crop = asp > 16/9 ? new THREE.Vector2(1, (16/9)/asp) : new THREE.Vector2(asp/(16/9), 1);
  const m = new THREE.ShaderMaterial({
    uniforms:{ mapA:{value:ta}, mapB:{value:tb}, mixv:{value:0}, zoom:{value:1}, crop:{value:crop} },
    vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader:`uniform sampler2D mapA; uniform sampler2D mapB; uniform float mixv; uniform float zoom; uniform vec2 crop; varying vec2 vUv;
      void main(){
        float x = vUv.x + mixv; bool nextImg = x > 1.0;
        vec2 p = vec2(nextImg ? x - 1.0 : x, vUv.y);
        p = (p - 0.5) * crop / (nextImg ? 1.0 : zoom) + 0.5;
        vec4 c = nextImg ? texture2D(mapB, p) : texture2D(mapA, p);
        float sheen = smoothstep(0.35, 1.0, vUv.y + vUv.x * 0.35 - 0.2) * 0.035;
        gl_FragColor = vec4(c.rgb + sheen, 1.0);
        #include <colorspace_fragment>
      }`
  });
  return m;
}
function screenPlane(parent, cnv, w,h, x,y,z, rx=0){ const m = basic({ map:tex(cnv) }); m.toneMapped = false; return plane(parent,w,h,m,x,y,z,rx,0,0); }
