import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0048);
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 5000);
camera.position.set(0, 22, 78);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('webgl'),
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 4.2;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  7.2,
  0.12,
  0.04
);
composer.addPass(bloomPass);
const outputPass = new OutputPass();
composer.addPass(outputPass);

// Lights - cinematic multi-rig
const ambient = new THREE.AmbientLight(0x080810, 0.04);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffc080, 5.1);
keyLight.position.set(40, 70, 25);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 280;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x3366ff, 1.9);
fillLight.position.set(-55, 35, -40);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xff4400, 22, 200, 2);
rimLight.position.set(0, 55, 0);
scene.add(rimLight);

const coreLight = new THREE.PointLight(0xffaa55, 32, 110, 1.3);
coreLight.position.set(0, 15, 0);
scene.add(coreLight);

const volumetricLight = new THREE.PointLight(0xff6600, 16, 150, 1.1);
volumetricLight.position.set(0, 35, 0);
scene.add(volumetricLight);

// Reflective Ground - enhanced
const groundGeo = new THREE.PlaneGeometry(300, 300);
const groundMat = new THREE.MeshPhysicalMaterial({
  color: 0x030303,
  metalness: 0.99,
  roughness: 0.03,
  clearcoat: 1,
  clearcoatRoughness: 0.005,
  reflectivity: 0.98,
  envMapIntensity: 1.2
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -14;
ground.receiveShadow = true;
scene.add(ground);

// Core - hyper real
const coreGeo = new THREE.IcosahedronGeometry(3.6, 10);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0xff4a00,
  emissive: 0xff2200,
  emissiveIntensity: 7.5,
  metalness: 0.05,
  roughness: 0.01,
  clearcoat: 1,
  clearcoatRoughness: 0.002,
  transmission: 0.95,
  thickness: 3.2,
  ior: 1.95,
  iridescence: 1,
  iridescenceIOR: 2.1,
  iridescenceThicknessMinimum: 280,
  iridescenceThicknessMaximum: 1300
});
const core = new THREE.Mesh(coreGeo, coreMat);
core.castShadow = true;
core.position.y = 3;
scene.add(core);

// Spine
const spineGeo = new THREE.CylinderGeometry(0.12, 0.62, 85, 72, 1, true);
const spineMat = new THREE.MeshPhysicalMaterial({
  color: 0xff8844,
  emissive: 0xff4400,
  emissiveIntensity: 5.2,
  metalness: 0.97,
  roughness: 0.03,
  clearcoat: 1,
  transmission: 0.72,
  ior: 1.88,
  iridescence: 1,
  iridescenceIOR: 2.0,
  iridescenceThicknessMinimum: 200,
  iridescenceThicknessMaximum: 1050
});
const spine = new THREE.Mesh(spineGeo, spineMat);
spine.position.y = 42;
spine.castShadow = true;
scene.add(spine);

// Energy Rings - denser
const rings = [];
for (let r = 0; r < 16; r++) {
  const ringGeo = new THREE.TorusGeometry(6 + r * 2.4, 0.07, 20, 160);
  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0xffbb66,
    emissive: 0xff5500,
    emissiveIntensity: 4.5,
    metalness: 0.92,
    roughness: 0.02,
    clearcoat: 1,
    transmission: 0.68,
    ior: 1.82,
    iridescence: 1,
    iridescenceIOR: 1.95
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.userData = { speed: 0.13 + r * 0.018, yOffset: r * 5.5 };
  scene.add(ring);
  rings.push(ring);
}

// Helices - more
const helices = [];
for (let h = 0; h < 18; h++) {
  const helixPoints = [];
  const radius = 5 + h * 1.6;
  for (let i = 0; i <= 420; i++) {
    const t = i / 420;
    const angle = t * Math.PI * 28 + h * 0.7;
    helixPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      t * 92 - 10,
      Math.sin(angle) * radius
    ));
  }
  const helixGeo = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixMat = new THREE.LineBasicMaterial({
    color: [0xffaa66, 0xff6600, 0xffccaa, 0xff8844, 0xffddbb, 0xff4422, 0xff9922, 0xffcc66, 0xff7733, 0xffbb55, 0xffaa33, 0xffee99, 0xff9955, 0xffddaa, 0xffbb33, 0xffcc77, 0xffaa44, 0xffeeaa][h % 18],
    transparent: true,
    opacity: 0.92
  });
  const helix = new THREE.Line(helixGeo, helixMat);
  scene.add(helix);
  helices.push(helix);
}

// Orbs
const orbs = [];
for (let i = 0; i < 96; i++) {
  const orbGeo = new THREE.SphereGeometry(0.18 + Math.random() * 0.85, 48, 48);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xffddaa,
    emissive: 0xff6600,
    emissiveIntensity: 4.1,
    metalness: 0.82,
    roughness: 0.022,
    clearcoat: 1,
    transmission: 0.78,
    ior: 1.86,
    iridescence: 1,
    iridescenceIOR: 1.98,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 950
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.userData = {
    radius: 5 + Math.random() * 68,
    speed: 0.018 + Math.random() * 3.4,
    offset: Math.random() * Math.PI * 2,
    yBase: 2 + Math.random() * 82
  };
  orb.castShadow = true;
  scene.add(orb);
  orbs.push(orb);
}

// Enhanced GPU Particle System - denser, better shaders
const particleVertexShader = `
  attribute float seed;
  attribute vec3 initialPos;
  attribute vec3 velocity;
  varying float vSeed;
  varying float vHeight;
  uniform float uTime;
  uniform float uSurge;
  uniform vec2 uMouse;
  uniform float uAttract;

  void main() {
    vSeed = seed;
    vec3 pos = initialPos;
    float t = uTime * 0.52 + seed * 0.001;

    float rise = velocity.y * (1.0 + uSurge * 1.9) * uTime * 12.5;
    pos.y = mod(initialPos.y + rise, 98.0) - 14.0;

    float turb = 0.022 + uSurge * 0.019;
    pos.x += sin(t * 1.05 + seed * 0.012 + pos.y * 0.04) * turb * 42.0;
    pos.z += cos(t * 0.85 + seed * 0.015 + pos.y * 0.038) * turb * 42.0;
    pos.x += sin(t * 2.2 + seed * 0.55) * turb * 22.0;
    pos.z += cos(t * 1.8 + seed * 0.48) * turb * 22.0;
    pos.x += sin(t * 4.1 + seed * 0.85) * turb * 11.0;
    pos.z += cos(t * 3.4 + seed * 0.72) * turb * 11.0;
    pos.x += sin(t * 6.2 + seed * 1.15) * turb * 5.0;
    pos.z += cos(t * 5.3 + seed * 1.0) * turb * 5.0;
    pos.x += sin(t * 9.0 + seed * 1.45) * turb * 2.4;
    pos.z += cos(t * 7.6 + seed * 1.3) * turb * 2.4;

    vec3 mouseWorld = vec3(uMouse.x * 58.0, uMouse.y * 48.0 + 35.0, 0.0);
    vec3 toMouse = mouseWorld - pos;
    float dist = length(toMouse) + 0.2;
    float attractStr = uAttract * (1.0 - smoothstep(0.0, 95.0, dist));
    pos += toMouse * attractStr * 1.25;

    vHeight = pos.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float sizePulse = 1.0 + sin(uTime * 1.15 + seed) * 0.65 + uSurge * 0.55;
    gl_PointSize = (22.0 * sizePulse) * (380.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const particleFragmentShader = `
  varying float vSeed;
  varying float vHeight;
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uSurge;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float glow = pow(1.0 - dist * 2.0, 4.2);
    float heightFade = smoothstep(-14.0, 86.0, vHeight);
    float pulse = 0.48 + 0.52 * sin(uTime * 2.3 + vSeed) + uSurge * 0.48;

    vec3 col = uColor * glow * pulse * (0.28 + heightFade * 0.95);
    col.r += sin(vSeed + uTime * 1.4) * 0.15;
    col.g += cos(vSeed * 1.6) * 0.12;
    col.b += sin(vSeed * 0.9 + uTime * 0.8) * 0.08;

    gl_FragColor = vec4(col, glow * 0.995);
  }
`;

const particleSystems = [];
const isMobile = window.innerWidth < 768;
const particleCounts = isMobile 
  ? [110000, 85000, 62000, 48000, 34000, 24000]
  : [680000, 540000, 420000, 320000, 250000, 200000];
const particleColors = [0xff5500, 0xffaa44, 0xffcc77, 0xff7700, 0xff4400, 0xffbb33];

function createParticleSystem(count, color, riseSpeed) {
  const geo = new THREE.BufferGeometry();
  const initialPos = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 72;
    const angle = Math.random() * Math.PI * 2;
    initialPos[i3] = Math.cos(angle) * radius;
    initialPos[i3 + 1] = Math.random() * 98 - 14;
    initialPos[i3 + 2] = Math.sin(angle) * radius;

    velocities[i3] = (Math.random() - 0.5) * 0.011;
    velocities[i3 + 1] = riseSpeed * (0.38 + Math.random() * 1.25);
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.011;

    seeds[i] = Math.random() * 3500;
  }

  geo.setAttribute('initialPos', new THREE.BufferAttribute(initialPos, 3));
  geo.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('position', new THREE.BufferAttribute(initialPos.slice(), 3));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSurge: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uAttract: { value: 0.022 },
      uColor: { value: new THREE.Color(color) }
    },
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);
  particleSystems.push(points);
}

createParticleSystem(particleCounts[0], particleColors[0], 0.32);
createParticleSystem(particleCounts[1], particleColors[1], 0.27);
createParticleSystem(particleCounts[2], particleColors[2], 0.36);
createParticleSystem(particleCounts[3], particleColors[3], 0.24);
createParticleSystem(particleCounts[4], particleColors[4], 0.4);
createParticleSystem(particleCounts[5], particleColors[5], 0.29);

const mouse = new THREE.Vector2(0, 0);
let isMouseDown = false;
let surge = 0;
const surgeDecay = 0.932;

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('pointerdown', () => { isMouseDown = true; triggerSurge(); });
window.addEventListener('pointerup', () => { isMouseDown = false; });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') triggerSurge(); });

function triggerSurge() {
  surge = Math.min(surge + 4.2, 11.0);
}

const quotes = [
  "The ones who were counted out write the rules that outlast the counters.",
  "Underestimated is not a verdict. It is fuel.",
  "Determination is the quiet refusal to become the story others wrote.",
  "They measured the odds. You measured the work.",
  "MatryxX: the architecture of becoming undeniable.",
  "What begins as overlooked sparks becomes an unstoppable rise.",
  "The underestimated write the code that outlasts the counters.",
  "Refuse the narrative. Build the ascent.",
  "Underestimated determination is the quiet engine that rewrites the board.",
  "Every dismissed spark is fuel for the next elevation.",
  "Quiet engines rewrite the visible skyline.",
  "The overlooked become the architecture.",
  "The mouse aligns the sparks. The click unleashes the surge.",
  "Pt.34: denser hyper-real GPU streams, intensified multi-octave turbulence, reflective metallic plane, elevated iridescent PBR, energy rings, unbreakable rise.",
  "Hyper-real PBR + fully shader-animated particles on Three.js r187. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.34 remaster: stronger magnetic attraction, refined custom glow shaders, denser GPU particles, energy rings, reflective ascent that cannot be counted out.",
  "Fully remastered. Hyper-realistic WebGL ascent. Underestimated determination becomes the architecture.",
  "Determination outlasts every underestimation. The rise continues. Pt.34."
];
let quoteIndex = 0;
const quoteEl = document.getElementById('quote');

function updateQuote() {
  quoteEl.style.opacity = 0;
  setTimeout(() => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    quoteEl.textContent = quotes[quoteIndex];
    quoteEl.style.opacity = 1;
  }, 900);
}
setInterval(updateQuote, 6800);

const clock = new THREE.Clock();
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  time += delta;

  const camRadius = 64 + Math.sin(time * 0.08) * 12;
  camera.position.x = Math.sin(time * 0.045 + mouse.x * 0.8) * camRadius;
  camera.position.z = Math.cos(time * 0.045 + mouse.x * 0.8) * camRadius;
  camera.position.y = 22 + mouse.y * 18 + Math.sin(time * 0.16) * 6;
  camera.lookAt(0, 32, 0);

  const pulse = 1 + Math.sin(time * 3.3) * 0.19 + surge * 0.17;
  core.scale.setScalar(pulse);
  core.rotation.y = time * 0.68;
  core.rotation.x = Math.sin(time * 0.95) * 0.42;

  spine.rotation.y = time * 0.31;

  rings.forEach((ring, i) => {
    ring.position.y = (time * ring.userData.speed * 10.5 + ring.userData.yOffset) % 92 - 8;
    ring.rotation.z = time * 0.26 + i * 0.3;
  });

  helices.forEach((h, i) => {
    h.rotation.y = time * (0.028 + i * 0.014);
  });

  orbs.forEach(orb => {
    const u = orb.userData;
    const angle = time * u.speed + u.offset;
    orb.position.x = Math.cos(angle) * u.radius;
    orb.position.z = Math.sin(angle) * u.radius;
    orb.position.y = u.yBase + Math.sin(time * 1.1 + u.offset) * 6.2;
  });

  const attract = isMouseDown ? 0.078 : 0.024;
  particleSystems.forEach(system => {
    system.material.uniforms.uTime.value = time;
    system.material.uniforms.uSurge.value = surge;
    system.material.uniforms.uMouse.value.copy(mouse);
    system.material.uniforms.uAttract.value = attract;
  });

  surge *= surgeDecay;
  if (surge < 0.002) surge = 0;

  coreLight.intensity = 32 + surge * 18 + Math.sin(time * 4.6) * 4.2;
  rimLight.intensity = 22 + surge * 13;
  volumetricLight.intensity = 16 + surge * 10 + Math.sin(time * 2.8) * 3.5;

  composer.render();
}

setTimeout(() => {
  document.getElementById('loader').classList.add('hidden');
}, 1200);

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});