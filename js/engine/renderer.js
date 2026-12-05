'use strict';
/* 렌더러, 카메라, 반사용 환경 */
let mirrorRT, mirrorCam, shadowSpot, lamps = [], hemi, reflectOn = !MOBILE, ratio;

function setupRenderer(){
  renderer = new THREE.WebGLRenderer({ canvas:$('#gl'), antialias:true, powerPreference:'high-performance' });
  ratio = Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 1.75);
  renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  MAXANI = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  scene = new THREE.Scene(); scene.background = new THREE.Color('#0b0a09');
  camera = new THREE.PerspectiveCamera(55, innerWidth/innerHeight, .08, 130); camera.rotation.order = 'YXZ';
}
function setupEnvironment(){
  /* 광택 재질에 비칠 스튜디오 환경: 따뜻한 벽과 긴 조명 패널 */
  const env = new THREE.Scene();
  const room = basic({ color:new THREE.Color(.2,.17,.145), side:THREE.BackSide }); mesh(env, new THREE.BoxGeometry(12,7,12), room);
  const panel = (w,h,col,x,y,z,rx,ry) => { const m = basic({ color:new THREE.Color(...col), side:THREE.DoubleSide }); plane(env,w,h,m,x,y,z,rx,ry,0); };
  panel(5,3,[2.6,2.35,2.0], 0,3.4,0, PI/2,0);
  panel(1,4.5,[3.2,3.0,2.8], -5.8,.5,2, 0,PI/2);
  panel(.8,4,[1.4,1.2,2.6], 5.8,.4,-2, 0,-PI/2);
  panel(6,2,[1.1,.95,.8], 0,.8,5.8, 0,PI);
  panel(8,.5,[1.8,1.35,.85], 0,2.2,-5.8, 0,0);
  panel(12,12,[.34,.29,.24], 0,-3.4,0, -PI/2,0);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .04).texture; pm.dispose();
}
