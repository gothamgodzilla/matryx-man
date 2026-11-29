import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const canvas = document.getElementById('webgl');
const loader = document.getElementById('loader');
const quoteEl = document.getElementById('quote');

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.00055);
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(26, window.innerWidth / window.innerHeight, 0.1, 2800);
camera.position.set(0, 28, 72);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: "high-performance",
  stencil: false,
  depth: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 3.6;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  4.8,
  0.22,
  0.12
);
composer.addPass(bloomPass);
const outputPass = new OutputPass();
composer.addPass(outputPass);

// Lighting – elevated hyper-real cinematic multi-rig
const ambient = new THREE.AmbientLight(0x080812, 0.008);
scene.add(ambient);

const key = new THREE.DirectionalLight(0xfff0d0, 10.5);
key.position.set(38, 62, 40);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 320;
key.shadow.bias = -0.00015;
scene.add(key);

const rim = new THREE.DirectionalLight(0x77aaff, 7.2);
rim.position.set(-42, 38, -35);
scene.add(rim);

const fill = new THREE.PointLight(0xff6600, 32.0, 260);
fill.position.set(0, 16, 0);
fill.castShadow = true;
scene.add(fill);

const accent = new THREE.PointLight(0xffee77, 18.0, 140);
accent.position.set(28, 34, 26);
scene.add(accent);

const cool = new THREE.PointLight(0x66ccff, 12.0, 150);
cool.position.set(-28, 28, -26);
scene.add(cool);

const surgeLight = new THREE.PointLight(0xff8800, 0, 240);
surgeLight.position.set(0, 22, 0);
scene.add(surgeLight);

// Ground with subtle emissive detail
const groundGeo = new THREE.PlaneGeometry(900, 900, 500, 500);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x010106,
  roughness: 0.995,
  metalness: 0.005,
  emissive: 0x0a0300,
  emissiveIntensity: 0.15
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -36;
ground.receiveShadow = true;
scene.add(ground);

// Primary particles – rising determination streams (700k)
const particleCount = 700000;
const positions = new Float32Array(particleCount * 3);
const colors = new Float32Array(particleCount * 3);
const sizes = new Float32Array(particleCount);
const velocities = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
  const i3 = i * 3;
  positions[i3] = (Math.random() - 0.5) * 320;
  positions[i3 + 1] = Math.random() * 170 - 42;
  positions[i3 + 2] = (Math.random() - 0.5) * 320;

  const t = Math.random();
  colors[i3] = 1.0;
  colors[i3 + 1] = 0.04 + t * 0.88;
  colors[i3 + 2] = 0.002 + t * 0.72;

  sizes[i] = 0.002 + Math.random() * 0.42;
  velocities[i] = 0.038 + Math.random() * 0.32;
}

const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

const particleMat = new THREE.PointsMaterial({
  size: 0.18,
  vertexColors: true,
  transparent: true,
  opacity: 0.992,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// Secondary denser core stream particles (450k)
const coreParticleCount = 450000;
const corePositions = new Float32Array(coreParticleCount * 3);
const coreColors = new Float32Array(coreParticleCount * 3);
const coreVelocities = new Float32Array(coreParticleCount);

for (let i = 0; i < coreParticleCount; i++) {
  const i3 = i * 3;
  const r = Math.random() * 20;
  const a = Math.random() * Math.PI * 2;
  corePositions[i3] = Math.cos(a) * r;
  corePositions[i3 + 1] = Math.random() * 85 - 32;
  corePositions[i3 + 2] = Math.sin(a) * r;

  coreColors[i3] = 1.0;
  coreColors[i3 + 1] = 0.28 + Math.random() * 0.72;
  coreColors[i3 + 2] = 0.015 + Math.random() * 0.55;

  coreVelocities[i] = 0.062 + Math.random() * 0.36;
}

const coreParticleGeo = new THREE.BufferGeometry();
coreParticleGeo.setAttribute('position', new THREE.BufferAttribute(corePositions, 3));
coreParticleGeo.setAttribute('color', new THREE.BufferAttribute(coreColors, 3));

const coreParticleMat = new THREE.PointsMaterial({
  size: 0.21,
  vertexColors: true,
  transparent: true,
  opacity: 0.96,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true
});
const coreParticles = new THREE.Points(coreParticleGeo, coreParticleMat);
scene.add(coreParticles);

// Tertiary atmospheric sparks (280k)
const atmParticleCount = 280000;
const atmPositions = new Float32Array(atmParticleCount * 3);
const atmColors = new Float32Array(atmParticleCount * 3);
const atmVelocities = new Float32Array(atmParticleCount);

for (let i = 0; i < atmParticleCount; i++) {
  const i3 = i * 3;
  atmPositions[i3] = (Math.random() - 0.5) * 420;
  atmPositions[i3 + 1] = Math.random() * 210 - 52;
  atmPositions[i3 + 2] = (Math.random() - 0.5) * 420;

  const t = Math.random();
  atmColors[i3] = 1.0;
  atmColors[i3 + 1] = 0.08 + t * 0.75;
  atmColors[i3 + 2] = 0.025 + t * 0.52;

  atmVelocities[i] = 0.014 + Math.random() * 0.18;
}

const atmParticleGeo = new THREE.BufferGeometry();
atmParticleGeo.setAttribute('position', new THREE.BufferAttribute(atmPositions, 3));
atmParticleGeo.setAttribute('color', new THREE.BufferAttribute(atmColors, 3));

const atmParticleMat = new THREE.PointsMaterial({
  size: 0.11,
  vertexColors: true,
  transparent: true,
  opacity: 0.68,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true
});
const atmParticles = new THREE.Points(atmParticleGeo, atmParticleMat);
scene.add(atmParticles);

// Quaternary ultra-dense micro-sparks (180k) near core
const microParticleCount = 180000;
const microPositions = new Float32Array(microParticleCount * 3);
const microColors = new Float32Array(microParticleCount * 3);
const microVelocities = new Float32Array(microParticleCount);

for (let i = 0; i < microParticleCount; i++) {
  const i3 = i * 3;
  const r = Math.random() * 11;
  const a = Math.random() * Math.PI * 2;
  microPositions[i3] = Math.cos(a) * r;
  microPositions[i3 + 1] = Math.random() * 52 - 18;
  microPositions[i3 + 2] = Math.sin(a) * r;

  microColors[i3] = 1.0;
  microColors[i3 + 1] = 0.38 + Math.random() * 0.62;
  microColors[i3 + 2] = 0.03 + Math.random() * 0.42;

  microVelocities[i] = 0.1 + Math.random() * 0.5;
}

const microParticleGeo = new THREE.BufferGeometry();
microParticleGeo.setAttribute('position', new THREE.BufferAttribute(microPositions, 3));
microParticleGeo.setAttribute('color', new THREE.BufferAttribute(microColors, 3));

const microParticleMat = new THREE.PointsMaterial({
  size: 0.145,
  vertexColors: true,
  transparent: true,
  opacity: 0.93,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true
});
const microParticles = new THREE.Points(microParticleGeo, microParticleMat);
scene.add(microParticles);

// Central ascending structure – determination spine + energy helix with elevated iridescence
const spineGroup = new THREE.Group();
const helixGroup = new THREE.Group();

for (let i = 0; i < 160; i++) {
  const geo = new THREE.CylinderGeometry(0.01 + Math.random()*0.2, 0.7, 1.7, 64);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xff5500,
    emissive: 0xff2800,
    emissiveIntensity: 3.6,
    metalness: 0.998,
    roughness: 0.008,
    clearcoat: 1.0,
    clearcoatRoughness: 0.002,
    transmission: 0.55,
    thickness: 1.2,
    ior: 1.72,
    iridescence: 0.999,
    iridescenceIOR: 1.58,
    iridescenceThicknessRange: [180, 720]
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = i * 1.12 - 28;
  mesh.rotation.z = Math.sin(i * 0.08) * 0.6;
  mesh.castShadow = true;
  spineGroup.add(mesh);
}

// Helix energy rings with elevated iridescence
for (let i = 0; i < 220; i++) {
  const angle = (i / 220) * Math.PI * 24;
  const y = (i / 220) * 82 - 28;
  const geo = new THREE.TorusGeometry(0.9 + i * 0.038, 0.032, 48, 80);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xfff0aa,
    emissive: 0xffbb00,
    emissiveIntensity: 4.0,
    metalness: 1.0,
    roughness: 0.002,
    clearcoat: 1.0,
    clearcoatRoughness: 0.002,
    iridescence: 1.0,
    iridescenceIOR: 1.5,
    iridescenceThicknessRange: [130, 680]
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(Math.cos(angle) * 4.2, y, Math.sin(angle) * 4.2);
  mesh.rotation.x = Math.PI / 2;
  mesh.rotation.z = angle;
  mesh.castShadow = true;
  helixGroup.add(mesh);
}

spineGroup.add(helixGroup);
scene.add(spineGroup);

// Base core – pulsing determination source with elevated iridescence
const coreGeo = new THREE.SphereGeometry(3.8, 160, 160);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0xff1800,
  emissive: 0xff0500,
  emissiveIntensity: 7.2,
  metalness: 0.88,
  roughness: 0.008,
  clearcoat: 1.0,
  clearcoatRoughness: 0.004,
  transmission: 0.48,
  iridescence: 0.99,
  iridescenceIOR: 1.6,
  iridescenceThicknessRange: [200, 800]
});
const core = new THREE.Mesh(coreGeo, coreMat);
core.position.y = -16;
core.castShadow = true;
scene.add(core);

// Additional floating energy orbs
const orbs = [];
for (let i = 0; i < 160; i++) {
  const geo = new THREE.SphereGeometry(0.03 + Math.random() * 0.68, 64, 64);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffee99,
    emissive: 0xffaa00,
    emissiveIntensity: 5.0,
    metalness: 0.99,
    roughness: 0.006,
    iridescence: 0.95,
    iridescenceIOR: 1.52,
    iridescenceThicknessRange: [100, 580]
  });
  const orb = new THREE.Mesh(geo, mat);
  orb.userData = {
    radius: 6.0 + Math.random() * 40,
    speed: 0.12 + Math.random() * 2.1,
    offset: Math.random() * Math.PI * 2,
    yBase: 1.0 + Math.random() * 48
  };
  scene.add(orb);
  orbs.push(orb);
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
  "Pt.21: denser multi-layer iridescent streams, multi-octave turbulence, stronger volumetric presence, unbreakable rise.",
  "Hyper-real PBR with elevated iridescence on Three.js r187. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.21 remaster: magnetic attraction, elevated density, multi-octave rise that cannot be counted out.",
  "Fully remastered. Hyper-realistic WebGL ascent. Underestimated determination becomes the architecture."
];
let quoteIndex = 0;

function updateQuote() {
  quoteEl.style.opacity = 0;
  setTimeout(() => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    quoteEl.textContent = quotes[quoteIndex];
    quoteEl.style.opacity = 1;
  }, 900);
}
setInterval(updateQuote, 6800);

let time = 0;
let mouseX = 0, mouseY = 0;
let mouseWorld = new THREE.Vector3();
let boost = 1.0;

const raycaster = new THREE.Raycaster();
const mouseNDC = new THREE.Vector2();

function triggerSurge() {
  boost = Math.min(boost + 1.8, 10.0);
  surgeLight.intensity = 75;
  setTimeout(() => {
    boost = Math.max(boost - 1.8, 1.0);
    surgeLight.intensity = 0;
  }, 5200);
}

window.addEventListener('mousemove', (e) => {
  mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  mouseNDC.x = mouseX;
  mouseNDC.y = -mouseY;
  raycaster.setFromCamera(mouseNDC, camera);
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  raycaster.ray.intersectPlane(plane, mouseWorld);
});

window.addEventListener('click', triggerSurge);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    triggerSurge();
  }
});

window.addEventListener('touchstart', (e) => {
  if (e.touches.length > 0) {
    const touch = e.touches[0];
    mouseX = (touch.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (touch.clientY / window.innerHeight - 0.5) * 2;
  }
  triggerSurge();
});

function animate() {
  requestAnimationFrame(animate);
  time += 0.016 * boost;

  // Animate primary particles with multi-octave turbulence
  const pos = particleGeo.attributes.position.array;
  const attractStrength = 0.062;
  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    pos[i3 + 1] += velocities[i] * boost;
    // Multi-octave turbulence
    pos[i3] += Math.sin(time * 0.58 + i * 0.0018) * 0.042 + Math.sin(time * 1.4 + i * 0.0038) * 0.018 + Math.sin(time * 2.8 + i * 0.007) * 0.008;
    pos[i3 + 2] += Math.cos(time * 0.48 + i * 0.0018) * 0.042 + Math.cos(time * 1.1 + i * 0.0032) * 0.02 + Math.cos(time * 2.2 + i * 0.006) * 0.009;

    const dx = mouseWorld.x - pos[i3];
    const dz = mouseWorld.z - pos[i3 + 2];
    const dist = Math.sqrt(dx * dx + dz * dz) + 0.1;
    if (dist < 90) {
      const falloff = Math.max(0, 1 - dist / 90);
      pos[i3] += (dx / dist) * attractStrength * boost * falloff * 1.2;
      pos[i3 + 2] += (dz / dist) * attractStrength * boost * falloff * 1.2;
    }

    if (pos[i3 + 1] > 105) {
      pos[i3 + 1] = -42;
      pos[i3] = (Math.random() - 0.5) * 320;
      pos[i3 + 2] = (Math.random() - 0.5) * 320;
    }
  }
  particleGeo.attributes.position.needsUpdate = true;

  // Animate core particles
  const cpos = coreParticleGeo.attributes.position.array;
  for (let i = 0; i < coreParticleCount; i++) {
    const i3 = i * 3;
    cpos[i3 + 1] += coreVelocities[i] * boost * 2.0;
    const swirl = time * 1.3 + i * 0.0065;
    cpos[i3] += Math.cos(swirl) * 0.078 + Math.cos(time * 2.6 + i * 0.009) * 0.025;
    cpos[i3 + 2] += Math.sin(swirl) * 0.078 + Math.sin(time * 2.2 + i * 0.008) * 0.022;

    if (cpos[i3 + 1] > 72) {
      const r = Math.random() * 20;
      const a = Math.random() * Math.PI * 2;
      cpos[i3] = Math.cos(a) * r;
      cpos[i3 + 1] = -32;
      cpos[i3 + 2] = Math.sin(a) * r;
    }
  }
  coreParticleGeo.attributes.position.needsUpdate = true;

  // Animate atmospheric particles
  const apos = atmParticleGeo.attributes.position.array;
  for (let i = 0; i < atmParticleCount; i++) {
    const i3 = i * 3;
    apos[i3 + 1] += atmVelocities[i] * boost * 1.0;
    apos[i3] += Math.sin(time * 0.26 + i * 0.0009) * 0.025;
    apos[i3 + 2] += Math.cos(time * 0.24 + i * 0.0011) * 0.025;

    if (apos[i3 + 1] > 140) {
      apos[i3 + 1] = -52;
      apos[i3] = (Math.random() - 0.5) * 420;
      apos[i3 + 2] = (Math.random() - 0.5) * 420;
    }
  }
  atmParticleGeo.attributes.position.needsUpdate = true;

  // Animate micro particles
  const mpos = microParticleGeo.attributes.position.array;
  for (let i = 0; i < microParticleCount; i++) {
    const i3 = i * 3;
    mpos[i3 + 1] += microVelocities[i] * boost * 2.6;
    const microSwirl = time * 1.6 + i * 0.012;
    mpos[i3] += Math.cos(microSwirl) * 0.055;
    mpos[i3 + 2] += Math.sin(microSwirl) * 0.055;

    if (mpos[i3 + 1] > 42) {
      const r = Math.random() * 11;
      const a = Math.random() * Math.PI * 2;
      mpos[i3] = Math.cos(a) * r;
      mpos[i3 + 1] = -18;
      mpos[i3 + 2] = Math.sin(a) * r;
    }
  }
  microParticleGeo.attributes.position.needsUpdate = true;

  // Spine and helix
  spineGroup.rotation.y = time * 0.24;
  spineGroup.position.y = Math.sin(time * 0.48) * 2.6;
  helixGroup.rotation.y = time * 0.58;

  // Core pulse
  const pulse = 1 + Math.sin(time * 3.2) * 0.78;
  core.scale.setScalar(pulse);
  coreMat.emissiveIntensity = 6.0 + Math.sin(time * 4.0) * 3.2;

  // Orbs
  orbs.forEach((orb, idx) => {
    const d = orb.userData;
    const a = time * d.speed + d.offset;
    orb.position.set(
      Math.cos(a) * d.radius,
      d.yBase + Math.sin(time * 1.15 + idx) * 5.5,
      Math.sin(a) * d.radius
    );
    orb.scale.setScalar(1 + Math.sin(time * 2.4 + idx) * 0.6);
  });

  // Camera cinematic drift + mouse influence
  camera.position.x = Math.sin(time * 0.055) * 16 + mouseX * 14.5;
  camera.position.y = 26 + Math.sin(time * 0.14) * 6.0 + mouseY * 7.0;
  camera.position.z = 70 + Math.cos(time * 0.045) * 14;
  camera.lookAt(0, 20, 0);

  // Dynamic lights
  fill.intensity = 24 + Math.sin(time * 2.5) * 6.0;
  accent.intensity = 11.0 + Math.sin(time * 2.0) * 4.0;
  accent.position.x = Math.sin(time * 1.0) * 32;
  accent.position.z = Math.cos(time * 1.0) * 32;
  cool.intensity = 6.5 + Math.sin(time * 1.3) * 2.6;
  surgeLight.intensity *= 0.82;

  composer.render();
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  bloomPass.setSize(window.innerWidth, window.innerHeight);
});

setTimeout(() => {
  loader.classList.add('hidden');
  animate();
}, 2600);
