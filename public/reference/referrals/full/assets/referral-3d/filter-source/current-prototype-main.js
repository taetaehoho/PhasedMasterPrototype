import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import './style.css';

const canvas = document.querySelector('#scene');
const ribbonCanvas = document.querySelector('#ribbon-art');
const sceneFrame = document.querySelector('.scene-frame');
const loaderEl = document.querySelector('#loader');
const loaderLabel = document.querySelector('#loader-label');
const surfaceSelect = document.querySelector('#surface-mode');
const modeSelect = document.querySelector('#render-mode');
const patternSelect = document.querySelector('#dither-pattern');
const invertToggle = document.querySelector('#invert-toggle');
const dotScaleInput = document.querySelector('#dot-scale');
const contrastInput = document.querySelector('#contrast');
const rippleFrequencyInput = document.querySelector('#ripple-frequency');
const rippleContrastInput = document.querySelector('#ripple-contrast');
const ribbonToggle = document.querySelector('#ribbon-toggle');
const rotateToggle = document.querySelector('#rotate-toggle');
const resetButton = document.querySelector('#reset');
const snapshotButton = document.querySelector('#snapshot');
const resetControlButton = document.querySelector('#reset-control');
const copyPngControlButton = document.querySelector('#copy-png-control');
const snapshotControlButton = document.querySelector('#snapshot-control');
const inviteLinkButton = document.querySelector('.invite-link');
const inviteLinkLabel = inviteLinkButton?.querySelector('.invite-link-label');
const inviteLinkIcon = inviteLinkButton?.querySelector('.invite-icon');
let exportObjectUrl = null;
const modelXInput = document.querySelector('#model-x');
const modelYInput = document.querySelector('#model-y');
const modelScaleInput = document.querySelector('#model-scale');
const modelTiltInput = document.querySelector('#model-tilt');
const xSpinInput = document.querySelector('#x-spin');
const ySpinInput = document.querySelector('#y-spin');
const zSpinInput = document.querySelector('#z-spin');
const lensLengthInput = document.querySelector('#lens-length');
const bloomAmountInput = document.querySelector('#bloom-amount');
const chromaAmountInput = document.querySelector('#chroma-amount');
const surfaces = {
  modal: document.querySelector('[data-surface="modal"]'),
  pick: document.querySelector('[data-surface="pick"]'),
  hero: document.querySelector('[data-surface="hero"]'),
};
const sceneSlots = {
  modal: document.querySelector('#scene-slot-modal'),
  pick: document.querySelector('#scene-slot-pick'),
  hero: document.querySelector('#scene-slot-hero'),
};
const dialogSurfaceColor = 0x111215;
const inviteGreen = 0x006d59;
const trophyTiltZ = 0;
const pickMaxYaw = THREE.MathUtils.degToRad(38);
const surfaceDefaults = {
  modal: {
    label: 'trophy',
    modelPath: 'models/trophy2.obj?v=20260714-full-stipple',
    cameraPosition: new THREE.Vector3(0, 0.25, 7.4),
    cameraTarget: new THREE.Vector3(0, 0.15, 0),
    modelX: 0,
    modelY: -0.08,
    modelScale: 0.5,
    modelTilt: -18,
    baseYaw: 0,
    basePitch: 0,
    xSpin: 0,
    ySpin: 0.52,
    zSpin: 0,
    lensLength: 70,
    dotScale: 1.75,
    contrast: 1.2,
    rippleFrequency: 1.55,
    rippleContrast: 0.7,
    pattern: '4',
    invert: false,
    bloom: 0.18,
    chroma: 0.21,
  },
  pick: {
    label: 'check',
    modelPath: 'models/check.glb?v=20260715-check-glb',
    cameraPosition: new THREE.Vector3(0, 0.12, 7.2),
    cameraTarget: new THREE.Vector3(0, 0.02, 0),
    modelX: 0,
    modelY: -0.08,
    modelScale: 0.5,
    modelTilt: -18,
    baseYaw: 0,
    basePitch: 0,
    xSpin: 0,
    ySpin: 0.52,
    zSpin: 0,
    lensLength: 70,
    dotScale: 1.75,
    contrast: 1.2,
    rippleFrequency: 1.55,
    rippleContrast: 0.7,
    pattern: '4',
    invert: false,
    bloom: 0.18,
    chroma: 0.21,
  },
  hero: {
    label: 'envelope',
    modelPath: 'models/envelope.glb?v=20260715-glb-clean-seams',
    cameraPosition: new THREE.Vector3(0, 0.05, 6.1),
    cameraTarget: new THREE.Vector3(0, 0.02, 0),
    modelX: 0.02,
    modelY: 0.00,
    modelScale: 0.58,
    modelTilt: -5,
    baseYaw: 0,
    basePitch: -3,
    xSpin: 0,
    ySpin: 0,
    zSpin: 0,
    lensLength: 47,
    dotScale: 2.5,
    contrast: 2.25,
    rippleFrequency: 1.55,
    rippleContrast: 0.7,
    pattern: '4',
    invert: false,
    bloom: 0.34,
    chroma: 0.01,
  },
};
const surfaceSettings = {
  modal: { ...surfaceDefaults.modal },
  pick: { ...surfaceDefaults.pick },
  hero: { ...surfaceDefaults.hero },
};
let activeSurface = surfaceSelect.value;

function isModalArtworkSurface(surfaceKey) {
  return surfaceKey === 'modal';
}

function isFreeSpinSurface(surfaceKey) {
  return surfaceKey === 'modal';
}

function getSurfaceGreenTint(surfaceKey) {
  if (surfaceKey === 'modal') return 1;
  return 0;
}

function getSurfaceShadowLift(surfaceKey) {
  return 0;
}

function getEffectiveInvertAmount() {
  return activeSurface === 'pick' ? 0 : (invertToggle.checked ? 1 : 0);
}

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5;
renderer.setClearColor(dialogSurfaceColor, 0);

const scene = new THREE.Scene();
scene.background = null;

function getSceneSize() {
  const bounds = sceneFrame.getBoundingClientRect();
  return {
    width: Math.max(1, Math.round(bounds.width)),
    height: Math.max(1, Math.round(bounds.height)),
  };
}

const initialSize = getSceneSize();
renderer.setSize(initialSize.width, initialSize.height, false);

const camera = new THREE.PerspectiveCamera(28, initialSize.width / initialSize.height, 0.1, 100);
camera.setFocalLength(surfaceDefaults[activeSurface].lensLength);
camera.position.copy(surfaceDefaults[activeSurface].cameraPosition);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 3.6;
controls.maxDistance = 13;
controls.minPolarAngle = Math.PI * 0.42;
controls.maxPolarAngle = Math.PI * 0.58;
controls.minAzimuthAngle = -Math.PI * 0.16;
controls.maxAzimuthAngle = Math.PI * 0.16;
controls.enableRotate = false;
controls.enableZoom = false;
controls.autoRotate = false;
controls.autoRotateSpeed = 0.1;
controls.target.copy(surfaceDefaults[activeSurface].cameraTarget);
controls.update();

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
pmrem.dispose();

const world = new THREE.Group();
scene.add(world);
const modelPivot = new THREE.Group();
modelPivot.rotation.z = trophyTiltZ;
modelPivot.position.x = surfaceDefaults[activeSurface].modelX;
modelPivot.position.y = surfaceDefaults[activeSurface].modelY;
world.add(modelPivot);

const trophyMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xd7d4ca,
  metalness: 1,
  roughness: 0.22,
  clearcoat: 0.64,
  clearcoatRoughness: 0.24,
  envMapIntensity: 1.18,
});
const pickMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xdedbd1,
  metalness: 0.12,
  roughness: 0.42,
  clearcoat: 0.22,
  clearcoatRoughness: 0.36,
  envMapIntensity: 0.82,
  emissive: 0x000000,
  emissiveIntensity: 0,
});
const envelopeMaterial = new THREE.MeshBasicMaterial({
  color: 0xdedbd1,
});
const envelopeGuideMaterial = new THREE.MeshBasicMaterial({
  color: 0x3b362d,
  transparent: true,
  opacity: 0.18,
  depthTest: false,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const envelopeGreenMaterial = new THREE.MeshBasicMaterial({
  color: 0x666d75,
  transparent: true,
  opacity: 1,
  depthTest: false,
  depthWrite: false,
});
const envelopeLogoMaterial = new THREE.MeshBasicMaterial({
  color: 0xdedbd1,
  transparent: true,
  opacity: 1,
  depthTest: false,
  depthWrite: false,
});
const envelopeLogoShadowMaterial = new THREE.MeshBasicMaterial({
  color: 0x171f26,
  transparent: true,
  opacity: 0.28,
  depthTest: false,
  depthWrite: false,
});
const envelopeLogoHighlightMaterial = new THREE.MeshBasicMaterial({
  color: 0x4f5b66,
  transparent: true,
  opacity: 0.36,
  depthTest: false,
  depthWrite: false,
});
const envelopeLogoRimMaterial = new THREE.MeshBasicMaterial({
  color: 0x3e4a54,
  transparent: true,
  opacity: 0.26,
  depthTest: false,
  depthWrite: false,
});
function createEnvelopeFoldTexture({ drawCreases = true } = {}) {
  const width = 1200;
  const height = 620;
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = width;
  textureCanvas.height = height;
  const ctx = textureCanvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  const drawSoftCrease = (fromX, fromY, toX, toY, alpha, widthScale = 1) => {
    ctx.filter = 'blur(2.2px)';
    ctx.strokeStyle = `rgba(54, 50, 42, ${alpha})`;
    ctx.lineCap = 'round';
    ctx.lineWidth = 5 * widthScale;
    ctx.beginPath();
    ctx.moveTo(width * fromX, height * fromY);
    ctx.lineTo(width * toX, height * toY);
    ctx.stroke();

    ctx.filter = 'blur(1.4px)';
    ctx.strokeStyle = `rgba(255, 252, 238, ${alpha * 0.42})`;
    ctx.lineWidth = 2.2 * widthScale;
    ctx.beginPath();
    ctx.moveTo(width * (fromX + 0.004), height * (fromY - 0.006));
    ctx.lineTo(width * (toX + 0.004), height * (toY - 0.006));
    ctx.stroke();
  };

  const drawUnderSeamOcclusion = (fromX, fromY, toX, toY, alpha, widthScale = 1) => {
    const x0 = width * fromX;
    const y0 = height * fromY;
    const x1 = width * toX;
    const y1 = height * toY;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const length = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / length;
    const ny = dx / length;

    ctx.filter = 'blur(7px)';
    const shadow = ctx.createLinearGradient(
      x0 + nx * 2,
      y0 + ny * 2,
      x0 - nx * 24 * widthScale,
      y0 - ny * 24 * widthScale,
    );
    shadow.addColorStop(0.00, `rgba(48, 43, 34, ${alpha})`);
    shadow.addColorStop(0.42, `rgba(48, 43, 34, ${alpha * 0.42})`);
    shadow.addColorStop(1.00, 'rgba(48, 43, 34, 0)');
    ctx.strokeStyle = shadow;
    ctx.lineCap = 'round';
    ctx.lineWidth = 22 * widthScale;
    ctx.beginPath();
    ctx.moveTo(x0 - nx * 6 * widthScale, y0 - ny * 6 * widthScale);
    ctx.lineTo(x1 - nx * 6 * widthScale, y1 - ny * 6 * widthScale);
    ctx.stroke();
    ctx.filter = 'none';
  };

  const drawFoldLip = (fromX, fromY, toX, toY, alpha, widthScale = 1) => {
    ctx.filter = 'blur(3.2px)';
    ctx.strokeStyle = `rgba(44, 39, 31, ${alpha})`;
    ctx.lineCap = 'round';
    ctx.lineWidth = 7 * widthScale;
    ctx.beginPath();
    ctx.moveTo(width * fromX, height * fromY);
    ctx.lineTo(width * toX, height * toY);
    ctx.stroke();

    ctx.filter = 'blur(1.4px)';
    ctx.strokeStyle = `rgba(255, 252, 239, ${alpha * 0.58})`;
    ctx.lineWidth = 2.4 * widthScale;
    ctx.beginPath();
    ctx.moveTo(width * fromX, height * (fromY - 0.006));
    ctx.lineTo(width * toX, height * (toY - 0.006));
    ctx.stroke();
    ctx.filter = 'none';
  };

  ctx.filter = 'blur(12px)';
  let gradient = ctx.createLinearGradient(0, height * 0.64, 0, height * 0.92);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(0.48, 'rgba(0, 0, 0, 0.08)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.18)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(width * 0.03, height * 0.75);
  ctx.lineTo(width * 0.50, height * 0.57);
  ctx.lineTo(width * 0.97, height * 0.77);
  ctx.lineTo(width * 0.92, height * 0.95);
  ctx.lineTo(width * 0.10, height * 0.95);
  ctx.closePath();
  ctx.fill();

  ctx.filter = 'blur(14px)';
  gradient = ctx.createLinearGradient(width * 0.48, height * 0.42, width * 0.48, height * 0.74);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(0.62, 'rgba(0, 0, 0, 0.16)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(width * 0.08, height * 0.76);
  ctx.lineTo(width * 0.50, height * 0.56);
  ctx.lineTo(width * 0.92, height * 0.77);
  ctx.lineTo(width * 0.50, height * 0.93);
  ctx.closePath();
  ctx.fill();

  ctx.filter = 'blur(28px)';
  gradient = ctx.createLinearGradient(width * 0.04, 0, width * 0.22, 0);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.055)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(width * 0.02, height * 0.16, width * 0.30, height * 0.74);

  gradient = ctx.createLinearGradient(width * 0.96, 0, width * 0.78, 0);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.045)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(width * 0.70, height * 0.14, width * 0.28, height * 0.76);

  ctx.filter = 'blur(14px)';
  gradient = ctx.createLinearGradient(width * 0.15, height * 0.18, width * 0.88, height * 0.34);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
  gradient.addColorStop(0.58, 'rgba(255, 255, 255, 0.02)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.045)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(width * 0.08, height * 0.18);
  ctx.lineTo(width * 0.50, height * 0.54);
  ctx.lineTo(width * 0.93, height * 0.18);
  ctx.closePath();
  ctx.fill();

  drawUnderSeamOcclusion(0.02, 0.18, 0.50, 0.58, 0.105, 0.82);
  drawUnderSeamOcclusion(0.98, 0.18, 0.50, 0.58, 0.098, 0.82);
  drawFoldLip(0.04, 0.80, 0.96, 0.80, 0.052, 0.78);
  drawFoldLip(0.08, 0.18, 0.92, 0.18, 0.030, 0.55);

  if (drawCreases) {
    drawSoftCrease(0.02, 0.80, 0.50, 0.58, 0.082, 0.78);
    drawSoftCrease(0.98, 0.80, 0.50, 0.58, 0.078, 0.78);
    drawSoftCrease(0.02, 0.18, 0.50, 0.58, 0.105, 0.9);
    drawSoftCrease(0.98, 0.18, 0.50, 0.58, 0.10, 0.9);
    drawSoftCrease(0.02, 0.80, 0.98, 0.80, 0.04, 0.5);
  }

  ctx.filter = 'blur(8px)';
  ctx.globalCompositeOperation = 'destination-out';
  gradient = ctx.createRadialGradient(
    width * 0.53,
    height * 0.50,
    width * 0.070,
    width * 0.53,
    height * 0.50,
    width * 0.22,
  );
  gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
  gradient.addColorStop(0.72, 'rgba(0, 0, 0, 0.98)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(width * 0.53, height * 0.50, width * 0.20, height * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';

  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createSealBackingTexture() {
  const size = 512;
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = size;
  textureCanvas.height = size;
  const ctx = textureCanvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  const center = size * 0.5;
  const outerRadius = size * 0.37;
  const innerRadius = size * 0.325;
  const points = 72;

  ctx.save();
  ctx.translate(center, center);
  ctx.beginPath();
  for (let index = 0; index <= points; index += 1) {
    const angle = (index / points) * Math.PI * 2 - Math.PI * 0.5;
    const scallop = (Math.sin(angle * 18) + 1) * 0.5;
    const radius = innerRadius + scallop * (outerRadius - innerRadius);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  ctx.fillStyle = '#626c77';
  ctx.fill();
  ctx.restore();

  ctx.filter = 'blur(6px)';
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(5, 9, 14, 0.10)';
  ctx.beginPath();
  ctx.arc(center - size * 0.08, center + size * 0.10, size * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';

  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createEnvelopeSeamDitherTexture() {
  const width = 1200;
  const height = 620;
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = width;
  textureCanvas.height = height;
  const ctx = textureCanvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  const hash = (value) => {
    const x = Math.sin(value * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };

  const drawDitheredSeam = (fromX, fromY, toX, toY, strength, spread, density = 1) => {
    const x0 = fromX * width;
    const y0 = fromY * height;
    const x1 = toX * width;
    const y1 = toY * height;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const length = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / length;
    const ny = dx / length;
    const step = 8.8 / density;
    const rows = Math.ceil(spread / 4.8);

    for (let along = 0; along <= length; along += step) {
      const t = along / length;
      const baseX = x0 + dx * t;
      const baseY = y0 + dy * t;
      const badgeDx = (baseX / width) - 0.53;
      const badgeDy = (baseY / height) - 0.50;
      const badgeDistance = Math.hypot(badgeDx * 1.44, badgeDy);
      const underSealFade = THREE.MathUtils.smoothstep(badgeDistance, 0.066, 0.138);
      const outerCornerFade = THREE.MathUtils.smoothstep(t, 0.055, 0.30)
        * (1 - THREE.MathUtils.smoothstep(t, 0.82, 0.97));

      for (let row = -rows; row <= rows; row += 1) {
        const rowHash = hash(along * 0.071 + row * 11.7);
        if (rowHash > 0.72 * density) continue;
        const offset = row * 3.9 + (hash(along * 0.11 + row * 2.9) - 0.5) * 3.0;
        const bandFalloff = 1 - Math.min(1, Math.abs(offset) / spread);
        const dotStrength = strength * bandFalloff * underSealFade * (0.54 + outerCornerFade * 0.34);
        if (dotStrength < 0.014) continue;

        const px = baseX + nx * offset + (hash(along * 0.19 + row) - 0.5) * 2.0;
        const py = baseY + ny * offset + (hash(along * 0.23 - row) - 0.5) * 2.0;
        const radius = 0.75 + bandFalloff * 1.05 + hash(along * 0.17 + row * 3.1) * 0.45;
        ctx.fillStyle = `rgba(38, 35, 28, ${dotStrength * 0.96})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.filter = 'blur(0.8px)';
    ctx.strokeStyle = `rgba(38, 35, 28, ${strength * 0.050})`;
    ctx.lineCap = 'round';
    ctx.lineWidth = spread * 0.07;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.filter = 'none';
  };

  const drawFoldHighlight = (fromX, fromY, toX, toY, alpha) => {
    ctx.filter = 'blur(1px)';
    ctx.strokeStyle = `rgba(255, 250, 231, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(width * (fromX + 0.004), height * (fromY - 0.006));
    ctx.lineTo(width * (toX + 0.004), height * (toY - 0.006));
    ctx.stroke();
    ctx.filter = 'none';
  };

  const eraseSealOverlap = () => {
    const centerX = width * 0.53;
    const centerY = height * 0.50;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.filter = 'blur(8px)';
    ctx.fillStyle = 'rgba(0, 0, 0, 1)';
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, width * 0.138, height * 0.202, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.filter = 'none';
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, width * 0.112, height * 0.172, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
  };

  drawDitheredSeam(0.02, 0.18, 0.50, 0.58, 0.48, 19, 1.42);
  drawDitheredSeam(0.98, 0.18, 0.50, 0.58, 0.46, 19, 1.42);
  drawDitheredSeam(0.02, 0.80, 0.50, 0.58, 0.24, 11, 0.86);
  drawDitheredSeam(0.98, 0.80, 0.50, 0.58, 0.23, 11, 0.86);
  drawDitheredSeam(0.02, 0.80, 0.98, 0.80, 0.08, 7, 0.70);

  drawFoldHighlight(0.02, 0.18, 0.50, 0.58, 0.012);
  drawFoldHighlight(0.98, 0.18, 0.50, 0.58, 0.010);
  eraseSealOverlap();

  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function addEnvelopeFoldOverlay(object) {
  object.updateMatrixWorld(true);
  const hasEnvelopeGuide = Boolean(object.userData.hasEnvelopeGuide);
  const worldBox = new THREE.Box3().setFromObject(object);
  const box = new THREE.Box3().setFromPoints([
    object.worldToLocal(worldBox.min.clone()),
    object.worldToLocal(worldBox.max.clone()),
  ]);
  const size = box.getSize(new THREE.Vector3());
  const faceWidth = size.x * 0.92;
  const faceHeight = size.y * 0.78;
  const frontZ = box.max.z + 0.024;

  const paperBase = new THREE.Mesh(
    new THREE.PlaneGeometry(faceWidth, faceHeight),
    new THREE.MeshBasicMaterial({
      color: 0xdedbd1,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  paperBase.name = 'Envelope clean paper face';
  paperBase.position.set(
    (box.min.x + box.max.x) * 0.5,
    (box.min.y + box.max.y) * 0.5 + size.y * 0.025,
    frontZ - 0.004,
  );
  paperBase.renderOrder = 0;
  object.add(paperBase);

  const uvToLocal = (u, v, zOffset = 0) => new THREE.Vector3(
    (u - 0.5) * faceWidth,
    (0.5 - v) * faceHeight + size.y * 0.025,
    frontZ + zOffset,
  );

  const createFoldPlane = (points, color, opacity, zOffset = 0.002) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setFromPoints(points.map(([u, v]) => uvToLocal(u, v, zOffset)));
    geometry.setIndex([0, 1, 2]);
    geometry.computeVertexNormals();
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = 3;
    return mesh;
  };

  const createCreaseSegment = ([fromU, fromV], [toU, toV], color, opacity, widthScale = 1) => {
    const from = uvToLocal(fromU, fromV, 0.012);
    const to = uvToLocal(toU, toV, 0.012);
    const direction = new THREE.Vector3().subVectors(to, from).normalize();
    const normal = new THREE.Vector3(-direction.y, direction.x, 0).multiplyScalar(faceHeight * 0.006 * widthScale);
    const geometry = new THREE.BufferGeometry();
    geometry.setFromPoints([
      from.clone().add(normal),
      to.clone().add(normal),
      to.clone().sub(normal),
      from.clone().sub(normal),
    ]);
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.computeVertexNormals();
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = 6;
    return mesh;
  };

  const createCreaseStrip = ([fromU, fromV], [toU, toV], color, opacity, widthScale = 1, fadeNearBadge = false) => {
    if (!fadeNearBadge) {
      return createCreaseSegment([fromU, fromV], [toU, toV], color, opacity, widthScale);
    }

    const group = new THREE.Group();
    group.renderOrder = 6;
    const segmentCount = 18;
    const badgeU = 0.53;
    const badgeV = 0.50;
    const fadeInner = faceHeight * 0.105;
    const fadeOuter = faceHeight * 0.215;

    for (let index = 0; index < segmentCount; index += 1) {
      const t0 = index / segmentCount;
      const t1 = (index + 1) / segmentCount;
      const tm = (t0 + t1) * 0.5;
      const midU = THREE.MathUtils.lerp(fromU, toU, tm);
      const midV = THREE.MathUtils.lerp(fromV, toV, tm);
      const dx = (midU - badgeU) * faceWidth;
      const dy = (midV - badgeV) * faceHeight;
      const distanceToBadge = Math.hypot(dx, dy);
      const fade = THREE.MathUtils.smoothstep(distanceToBadge, fadeInner, fadeOuter);
      const segmentOpacity = opacity * fade;
      if (segmentOpacity < 0.012) continue;
      group.add(createCreaseSegment(
        [THREE.MathUtils.lerp(fromU, toU, t0), THREE.MathUtils.lerp(fromV, toV, t0)],
        [THREE.MathUtils.lerp(fromU, toU, t1), THREE.MathUtils.lerp(fromV, toV, t1)],
        color,
        segmentOpacity,
        widthScale,
      ));
    }

    return group;
  };

  const foldGroup = new THREE.Group();
  foldGroup.name = 'Envelope flap shape shading';
  foldGroup.renderOrder = 3;
  foldGroup.add(createFoldPlane([[0.02, 0.80], [0.50, 0.58], [0.98, 0.80]], 0x756f5f, 0.026));
  foldGroup.add(createFoldPlane([[0.02, 0.18], [0.50, 0.58], [0.98, 0.18]], 0x514c41, 0.040, 0.004));
  foldGroup.add(createFoldPlane([[0.02, 0.18], [0.50, 0.58], [0.02, 0.82]], 0x5f594c, 0.026, 0.003));
  foldGroup.add(createFoldPlane([[0.98, 0.18], [0.50, 0.58], [0.98, 0.82]], 0xf7f0dc, 0.026, 0.005));
  object.add(foldGroup);

  const creaseGroup = new THREE.Group();
  creaseGroup.name = 'Envelope letter flap creases';
  creaseGroup.renderOrder = 6;
  creaseGroup.add(createCreaseStrip([0.015, 0.80], [0.50, 0.58], 0x403c32, 0.20, 0.52, true));
  creaseGroup.add(createCreaseStrip([0.985, 0.80], [0.50, 0.58], 0x403c32, 0.19, 0.52, true));
  creaseGroup.add(createCreaseStrip([0.015, 0.18], [0.50, 0.58], 0x343026, 0.24, 0.62, true));
  creaseGroup.add(createCreaseStrip([0.985, 0.18], [0.50, 0.58], 0x343026, 0.23, 0.62, true));
  creaseGroup.add(createCreaseStrip([0.015, 0.80], [0.985, 0.80], 0x5a5548, 0.10, 0.34));
  creaseGroup.visible = false;

  const seamDither = new THREE.Mesh(
    new THREE.PlaneGeometry(faceWidth * 0.99, faceHeight * 0.99),
    new THREE.MeshBasicMaterial({
      map: createEnvelopeSeamDitherTexture(),
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  seamDither.name = 'Envelope seam dither bands';
  seamDither.position.z = frontZ + 0.016;
  seamDither.renderOrder = 12;
  object.add(seamDither);

  const overlay = new THREE.Mesh(
    new THREE.PlaneGeometry(faceWidth * 0.99, faceHeight * 0.99),
    new THREE.MeshBasicMaterial({
      map: createEnvelopeFoldTexture({ drawCreases: false }),
      transparent: true,
      depthWrite: false,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );
  overlay.name = 'Envelope soft fold occlusion';
  overlay.position.z = frontZ;
  overlay.renderOrder = 4;
  object.add(overlay);

  object.traverse((child) => {
    if (child.isMesh && child.userData.isEnvelopePaper) child.visible = false;
  });
}

const models = {
  modal: null,
  pick: null,
  hero: null,
};
const loadingModels = new Set();
let activeModel = null;

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(8, 128),
  new THREE.MeshStandardMaterial({ color: dialogSurfaceColor, metalness: 0, roughness: 0.88 }),
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
floor.visible = false;
scene.add(floor);

const key = new THREE.SpotLight(0xffffff, 3600, 15, Math.PI * 0.095, 0.32, 2.2);
key.position.set(-4.8, 7.9, 6.4);
key.target.position.set(-0.28, 0.72, 0.08);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.00015;
scene.add(key, key.target);

const hardRim = new THREE.SpotLight(0xffffff, 520, 18, Math.PI * 0.065, 0.28, 2.0);
hardRim.position.set(5.8, 3.9, -5.8);
hardRim.target.position.set(0.12, 0.78, 0);
scene.add(hardRim, hardRim.target);

const stripGlint = new THREE.SpotLight(0xffffff, 430, 12, Math.PI * 0.048, 0.22, 2.1);
stripGlint.position.set(-1.6, 3.9, 5.3);
stripGlint.target.position.set(0.42, 0.82, 0);
scene.add(stripGlint, stripGlint.target);

const lipGlint = new THREE.SpotLight(0xffffff, 320, 10, Math.PI * 0.042, 0.2, 2.1);
lipGlint.position.set(3.2, 2.7, 4.8);
lipGlint.target.position.set(0.58, 0.92, -0.08);
scene.add(lipGlint, lipGlint.target);

const topRimGlint = new THREE.SpotLight(0xf9f3df, 520, 7, Math.PI * 0.034, 0.24, 2.25);
topRimGlint.position.set(-0.72, 3.35, 4.6);
topRimGlint.target.position.set(-0.08, 1.18, 0.04);
scene.add(topRimGlint, topRimGlint.target);

const pickBoneRim = new THREE.SpotLight(0xf2ead7, 0, 9, Math.PI * 0.09, 0.34, 2.0);
pickBoneRim.position.set(-3.0, 2.2, 4.8);
pickBoneRim.target.position.set(-0.22, 0.38, 0.05);
scene.add(pickBoneRim, pickBoneRim.target);

const inviteBounce = new THREE.SpotLight(inviteGreen, 3000, 11, Math.PI * 0.22, 0.45, 1.9);
inviteBounce.position.set(2.7, -2.45, 5.2);
inviteBounce.target.position.set(0.72, -0.78, 0.05);
scene.add(inviteBounce, inviteBounce.target);
const inviteBounceIntensity = inviteBounce.intensity;

const softFill = new THREE.DirectionalLight(0xb9c1bd, 0.045);
softFill.position.set(4, 5, 5);
scene.add(softFill);
scene.add(new THREE.AmbientLight(0xffffff, 0.004));

function drawRibbonArt() {
  if (!ribbonCanvas) return;

  const bounds = sceneFrame.getBoundingClientRect();
  const width = Math.max(1, Math.round(bounds.width));
  const height = Math.max(1, Math.round(bounds.height));
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  ribbonCanvas.width = Math.round(width * ratio);
  ribbonCanvas.height = Math.round(height * ratio);
  ribbonCanvas.style.width = `${width}px`;
  ribbonCanvas.style.height = `${height}px`;

  const ctx = ribbonCanvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const hash = (x, y) => {
    const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const smooth = (edge0, edge1, value) => {
    const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  ctx.fillStyle = '#f2efe7';

  const drawBand = ({ startX, endX, startY, endY, bow, widthScale, alphaScale }) => {
    const columns = 96;
    const rows = 28;
    for (let col = 0; col < columns; col += 1) {
      const u = col / (columns - 1);
      const centerX = width * THREE.MathUtils.lerp(startX, endX, u);
      const centerY = height * (THREE.MathUtils.lerp(startY, endY, u) + Math.sin(u * Math.PI) * bow);
      const bandWidth = height * widthScale * (0.55 + 0.45 * Math.sin(u * Math.PI));
      for (let row = 0; row < rows; row += 1) {
        const v = row / (rows - 1);
        const across = (v - 0.5) * 2;
        const seed = hash(col + startX * 100, row + endX * 100);
        if (seed < 0.1) continue;
        const edgeFade = 1 - Math.pow(Math.abs(across), 1.7);
        const endFade = smooth(0, 0.12, u) * (1 - smooth(0.9, 1, u) * 0.35);
        const x = centerX + across * width * 0.035 * Math.sin(u * Math.PI) + (seed - 0.5) * 3.4;
        const y = centerY + across * bandWidth + (hash(row, col) - 0.5) * 4.2;
        const radius = 0.6 + 1.35 * hash(col + 7, row + 11);
        ctx.globalAlpha = THREE.MathUtils.clamp(edgeFade * endFade * alphaScale * (0.5 + seed * 0.5), 0, 0.68);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  drawBand({ startX: 0.12, endX: 0.52, startY: 0.47, endY: 0.42, bow: 0.18, widthScale: 0.18, alphaScale: 0.8 });
  drawBand({ startX: 0.5, endX: 0.9, startY: 0.42, endY: 0.48, bow: -0.12, widthScale: 0.14, alphaScale: 0.56 });

  ctx.globalAlpha = 1;
}

function createParticleRibbon() {
  const group = new THREE.Group();
  const createBand = ({ startX, endX, startY, endY, bow, width, depth, phaseOffset, alpha, curl = 0 }) => {
    const segments = 120;
    const acrossSegments = 12;
    const positions = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= segments; i += 1) {
      const u = i / segments;
      const envelope = Math.pow(Math.sin(u * Math.PI), 0.66);
      const centerX = THREE.MathUtils.lerp(startX, endX, u);
      const centerY = THREE.MathUtils.lerp(startY, endY, u) + Math.sin(u * Math.PI) * bow;
      const centerZ = depth + Math.cos(u * Math.PI * 1.6 + phaseOffset) * 0.1;
      for (let j = 0; j <= acrossSegments; j += 1) {
        const v = j / acrossSegments;
        const across = (v - 0.5) * 2;
        const twist = Math.sin(u * Math.PI * 2.4 + across * 1.2 + phaseOffset);
        positions.push(
          centerX + across * curl * envelope + twist * 0.04,
          centerY + across * width * (0.34 + envelope * 0.5),
          centerZ + across * 0.12 + Math.sin(u * Math.PI * 2.8 + phaseOffset) * 0.07,
        );
        uvs.push(u, v);
      }
    }
    const row = acrossSegments + 1;
    for (let i = 0; i < segments; i += 1) {
      for (let j = 0; j < acrossSegments; j += 1) {
        const a = i * row + j;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: alpha },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vShade;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.y += sin(uv.x * 7.0 + uv.y * 2.5 + uTime * 0.34) * 0.01;
          p.z += cos(uv.x * 6.0 + uTime * 0.28) * 0.01;
          vShade = 0.78 + 0.22 * sin(uv.x * 10.0 + uv.y * 4.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uAlpha;
        varying vec2 vUv;
        varying float vShade;
        void main() {
          float endFade = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x) * 0.8);
          float edgeFade = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
          float weave = 0.9 + 0.1 * sin(vUv.x * 64.0 + vUv.y * 28.0);
          float alpha = endFade * edgeFade * uAlpha * weave;
          gl_FragColor = vec4(vec3(0.92 * vShade), alpha);
        }
      `,
    });
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
  };

  createBand({
    startX: 1.2,
    endX: 2.02,
    startY: 0.24,
    endY: 0.45,
    bow: -0.12,
    width: 0.13,
    depth: -2.45,
    phaseOffset: 0.2,
    alpha: 0.46,
    curl: 0.04,
  });

  createBand({
    startX: 2.38,
    endX: 3.25,
    startY: 0.45,
    endY: 0.24,
    bow: -0.08,
    width: 0.12,
    depth: -2.5,
    phaseOffset: 2.1,
    alpha: 0.4,
    curl: -0.04,
  });

  group.rotation.x = THREE.MathUtils.degToRad(0);
  group.rotation.y = THREE.MathUtils.degToRad(-5);
  group.rotation.z = THREE.MathUtils.degToRad(-2);
  group.position.set(0, 0.25, -0.12);
  modelPivot.add(group);
  return group;
}
const ribbon = new THREE.Group();
modelPivot.add(ribbon);
ribbon.visible = false;
if (ribbonCanvas) {
  ribbonCanvas.hidden = true;
}

const PrintShader = {
  uniforms: {
    tDiffuse: { value: null },
    resolution: { value: new THREE.Vector2(initialSize.width, initialSize.height) },
    pixelRatio: { value: renderer.getPixelRatio() },
    dotScale: { value: Number(dotScaleInput.value) },
    contrast: { value: Number(contrastInput.value) },
    rippleFrequency: { value: Number(rippleFrequencyInput.value) },
    rippleContrast: { value: Number(rippleContrastInput.value) },
    ditherPattern: { value: Number(patternSelect.value) },
    pointer: { value: new THREE.Vector2(-1000, -1000) },
    pointerStrength: { value: 0 },
    grain: { value: 0.08 },
    time: { value: 0 },
    bloomAmount: { value: Number(bloomAmountInput.value) },
    chromaAmount: { value: Number(chromaAmountInput.value) },
    greenTintAmount: { value: 1 },
    shadowLiftAmount: { value: 0 },
    pickRimAmount: { value: 0 },
    pickShimmerBoost: { value: 0 },
    envelopeFoldAmount: { value: 0 },
    invertAmount: { value: 0 },
    ink: { value: new THREE.Color(dialogSurfaceColor) },
    paper: { value: new THREE.Color(0xf2efe7) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec2 resolution;
    uniform float pixelRatio;
    uniform float dotScale;
    uniform float contrast;
    uniform float rippleFrequency;
    uniform float rippleContrast;
    uniform float ditherPattern;
    uniform vec2 pointer;
    uniform float pointerStrength;
    uniform float grain;
    uniform float time;
    uniform float bloomAmount;
    uniform float chromaAmount;
    uniform float greenTintAmount;
    uniform float shadowLiftAmount;
    uniform float pickRimAmount;
    uniform float pickShimmerBoost;
    uniform float envelopeFoldAmount;
    uniform float invertAmount;
    uniform vec3 ink;
    uniform vec3 paper;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float bayer8(vec2 p) {
      ivec2 q = ivec2(mod(floor(p), 8.0));
      int x = q.x;
      int y = q.y;
      int index = x + y * 8;
      float m[64];
      m[0]=0.;m[1]=48.;m[2]=12.;m[3]=60.;m[4]=3.;m[5]=51.;m[6]=15.;m[7]=63.;
      m[8]=32.;m[9]=16.;m[10]=44.;m[11]=28.;m[12]=35.;m[13]=19.;m[14]=47.;m[15]=31.;
      m[16]=8.;m[17]=56.;m[18]=4.;m[19]=52.;m[20]=11.;m[21]=59.;m[22]=7.;m[23]=55.;
      m[24]=40.;m[25]=24.;m[26]=36.;m[27]=20.;m[28]=43.;m[29]=27.;m[30]=39.;m[31]=23.;
      m[32]=2.;m[33]=50.;m[34]=14.;m[35]=62.;m[36]=1.;m[37]=49.;m[38]=13.;m[39]=61.;
      m[40]=34.;m[41]=18.;m[42]=46.;m[43]=30.;m[44]=33.;m[45]=17.;m[46]=45.;m[47]=29.;
      m[48]=10.;m[49]=58.;m[50]=6.;m[51]=54.;m[52]=9.;m[53]=57.;m[54]=5.;m[55]=53.;
      m[56]=42.;m[57]=26.;m[58]=38.;m[59]=22.;m[60]=41.;m[61]=25.;m[62]=37.;m[63]=21.;
      return (m[index] + 0.5) / 64.0;
    }

    vec2 rotate2d(vec2 p, float angle) {
      float s = sin(angle);
      float c = cos(angle);
      return mat2(c, -s, s, c) * p;
    }

    float lineScreen(vec2 p, float angle, float lum, float noise) {
      vec2 rotated = rotate2d(p, angle);
      float stripe = abs(fract(rotated.x) - 0.5) * 2.0;
      return step(1.0 - lum, stripe + noise);
    }

    float roundHalftone(vec2 p, float lum, float noise) {
      vec2 cell = fract(p * 0.66) - 0.5;
      float dotLum = smoothstep(0.04, 0.96, lum);
      float radius = mix(0.035, 0.505, dotLum);
      float dist = length(cell);
      float edge = 0.030 + fwidth(dist) * 0.80;
      return 1.0 - smoothstep(radius + noise * 0.075 - edge, radius + noise * 0.075 + edge, dist);
    }

    float ditherBit(vec2 pixel, float lum, float noise) {
      if (ditherPattern < 0.5) {
        float ordered = mix(bayer8(pixel), hash12(floor(pixel * 0.82)), 0.68);
        return step(ordered + noise * 1.65, lum);
      }
      if (ditherPattern < 1.5) {
        return step(hash12(pixel + floor(gl_FragCoord.xy * 0.17)) + noise * 0.5, lum);
      }
      if (ditherPattern < 2.5) {
        return lineScreen(pixel * 0.74, 0.72, lum, noise);
      }
      if (ditherPattern < 3.5) {
        float a = lineScreen(pixel * 0.78, 0.72, lum, noise);
        float b = lineScreen(pixel * 0.78, -0.72, lum * 0.92 + 0.04, noise);
        return min(a, b);
      }
      return roundHalftone(pixel, lum, noise);
    }

    vec2 cursorPush(vec2 fragCoord) {
      vec2 delta = fragCoord - pointer;
      float dist = length(delta);
      float falloff = (1.0 - smoothstep(0.0, 72.0 * pixelRatio, dist)) * pointerStrength;
      vec2 direction = dist > 0.001 ? delta / dist : vec2(0.0);
      return direction * falloff * 2.2 * pixelRatio;
    }

    float adjustedLuma(vec3 color) {
      float value = dot(color, vec3(0.2126, 0.7152, 0.0722));
      return clamp((value - 0.5) * contrast + 0.5, 0.0, 1.0);
    }

    float bloomLuma(vec2 uv) {
      vec2 texel = 1.0 / resolution;
      float bloom = 0.0;
      bloom += adjustedLuma(texture2D(tDiffuse, clamp(uv + texel * vec2(1.5, 0.0), vec2(0.001), vec2(0.999))).rgb);
      bloom += adjustedLuma(texture2D(tDiffuse, clamp(uv + texel * vec2(-1.5, 0.0), vec2(0.001), vec2(0.999))).rgb);
      bloom += adjustedLuma(texture2D(tDiffuse, clamp(uv + texel * vec2(0.0, 1.5), vec2(0.001), vec2(0.999))).rgb);
      bloom += adjustedLuma(texture2D(tDiffuse, clamp(uv + texel * vec2(0.0, -1.5), vec2(0.001), vec2(0.999))).rgb);
      bloom += adjustedLuma(texture2D(tDiffuse, clamp(uv + texel * vec2(2.4, 2.4), vec2(0.001), vec2(0.999))).rgb) * 0.55;
      bloom += adjustedLuma(texture2D(tDiffuse, clamp(uv + texel * vec2(-2.4, 2.4), vec2(0.001), vec2(0.999))).rgb) * 0.55;
      bloom += adjustedLuma(texture2D(tDiffuse, clamp(uv + texel * vec2(2.4, -2.4), vec2(0.001), vec2(0.999))).rgb) * 0.55;
      bloom += adjustedLuma(texture2D(tDiffuse, clamp(uv + texel * vec2(-2.4, -2.4), vec2(0.001), vec2(0.999))).rgb) * 0.55;
      return bloom / 6.2;
    }

    float rawAdjustedLuma(vec2 uv) {
      return adjustedLuma(texture2D(tDiffuse, clamp(uv, vec2(0.001), vec2(0.999))).rgb);
    }

    float objectMaskAt(vec2 uv) {
      vec4 maskSample = texture2D(tDiffuse, clamp(uv, vec2(0.001), vec2(0.999)));
      float maskBackground = 1.0 - smoothstep(0.0, 0.035, distance(maskSample.rgb, ink));
      return maskSample.a * (1.0 - maskBackground);
    }

    float objectEdgeStrength(vec2 uv) {
      vec2 texel = 1.0 / resolution;
      float center = objectMaskAt(uv);
      float horizontal = abs(objectMaskAt(uv + vec2(texel.x * 2.0, 0.0)) - objectMaskAt(uv - vec2(texel.x * 2.0, 0.0)));
      float vertical = abs(objectMaskAt(uv + vec2(0.0, texel.y * 2.0)) - objectMaskAt(uv - vec2(0.0, texel.y * 2.0)));
      float diagonalA = abs(objectMaskAt(uv + texel * 1.5) - objectMaskAt(uv - texel * 1.5));
      float diagonalB = abs(objectMaskAt(uv + vec2(texel.x * 1.5, -texel.y * 1.5)) - objectMaskAt(uv + vec2(-texel.x * 1.5, texel.y * 1.5)));
      float edge = max(max(horizontal, vertical), max(diagonalA, diagonalB));
      return smoothstep(0.02, 0.72, edge) * smoothstep(0.02, 0.30, center);
    }

    void main() {
      vec2 chromaDirection = normalize(vUv - vec2(0.5) + vec2(0.0001));
      vec4 baseSample = texture2D(tDiffuse, vUv);
      float chromaSilhouette = objectEdgeStrength(vUv);
      vec2 chromaOffset = chromaDirection * chromaAmount * 0.011 * chromaSilhouette;
      vec4 sampled = vec4(
        texture2D(tDiffuse, clamp(vUv + chromaOffset, vec2(0.001), vec2(0.999))).r,
        baseSample.g,
        texture2D(tDiffuse, clamp(vUv - chromaOffset, vec2(0.001), vec2(0.999))).b,
        baseSample.a
      );
      if (sampled.a < 0.01) {
        vec3 invertedField = vec3(0.00, 0.427, 0.349);
        gl_FragColor = vec4(mix(ink, invertedField, invertAmount), invertAmount);
        return;
      }

      vec3 color = sampled.rgb;
      vec2 screenUv = vUv;
      float rawBackgroundMatch = 1.0 - smoothstep(0.0, 0.035, distance(color, ink));
      float pickAlphaObject = pickRimAmount * sampled.a;
      vec2 pickZoneUv = (screenUv - vec2(0.5, 0.47)) * vec2(resolution.x / resolution.y, 1.0);
      vec2 pickLocalUv = pickZoneUv / 0.42;
      float pickCutoutZone = pickRimAmount * (1.0 - smoothstep(0.34, 0.47, length(pickZoneUv)));
      float backgroundMatch = rawBackgroundMatch * (1.0 - max(pickAlphaObject, pickCutoutZone));
      float lum = adjustedLuma(color);
      float bloom = smoothstep(0.40, 0.88, bloomLuma(vUv)) * bloomAmount * (1.0 - backgroundMatch);
      lum = clamp(lum + bloom * 0.68, 0.0, 1.0);
      float bottomRightBounce = smoothstep(0.42, 0.86, screenUv.x) * (1.0 - smoothstep(0.42, 0.82, screenUv.y));
      float greenReflection = smoothstep(0.025, 0.15, color.g - max(color.r, color.b)) * bottomRightBounce * (1.0 - backgroundMatch);
      float baseBounce = smoothstep(0.18, 0.76, screenUv.x) * (1.0 - smoothstep(0.18, 0.45, screenUv.y));
      float baseGreenReflection = smoothstep(0.20, 0.92, lum) * baseBounce * (1.0 - backgroundMatch);
      float footBounce = smoothstep(0.18, 0.72, screenUv.x) * (1.0 - smoothstep(0.04, 0.24, screenUv.y));
      float footGreenReflection = smoothstep(0.18, 0.82, lum) * footBounce * (1.0 - backgroundMatch);
      float greenSheen = smoothstep(0.34, 0.86, lum) * bottomRightBounce * (1.0 - backgroundMatch);
      float pickObject = pickAlphaObject;
      float pickOuterRim = pickObject * objectEdgeStrength(vUv);
      float pickBoneEdge = pickObject
        * smoothstep(0.44, 0.88, screenUv.y)
        * (0.35 + 0.65 * smoothstep(0.08, 0.52, pickOuterRim));
      float pickShadowBite = pickObject
        * (1.0 - smoothstep(0.36, 0.82, lum))
        * (0.42 + 0.58 * smoothstep(0.16, 0.78, pickOuterRim));
      lum = clamp(lum + pickBoneEdge * 0.34 - pickShadowBite * 0.14, 0.0, 1.0);
      float brandGreenObject = smoothstep(0.004, 0.055, color.g - max(color.r, color.b)) * smoothstep(0.035, 0.18, color.g) * (1.0 - backgroundMatch) * (1.0 - envelopeFoldAmount);
      float rawLum = dot(color, vec3(0.2126, 0.7152, 0.0722));
      float lightGreenObject = brandGreenObject * smoothstep(0.24, 0.32, rawLum);
      float darkGreenObject = brandGreenObject * (1.0 - lightGreenObject);
      float envelopeLogoDistance = distance(color, vec3(0.8706, 0.8588, 0.8196));
      float envelopeLogoObject = envelopeFoldAmount
        * (1.0 - backgroundMatch)
        * (1.0 - smoothstep(0.035, 0.220, envelopeLogoDistance))
        * smoothstep(0.46, 0.88, rawLum);
      float slateBadgeDistance = distance(color, vec3(0.4078, 0.4471, 0.4902));
      float slateBadgeObject = envelopeFoldAmount
        * (1.0 - backgroundMatch)
        * (1.0 - brandGreenObject)
        * (1.0 - envelopeLogoObject)
        * (1.0 - smoothstep(0.045, 0.210, slateBadgeDistance));
      vec2 pixel = gl_FragCoord.xy / max(dotScale * pixelRatio, 1.0);
      float paperNoise = (hash12(gl_FragCoord.xy * 0.73) - 0.5) * grain;
      float highlightTexture = smoothstep(0.80, 0.99, lum) * (1.0 - backgroundMatch);
      float lowContrastGuard = envelopeFoldAmount * (1.0 - smoothstep(1.10, 1.75, contrast));
      float envelopeFlatPaper = envelopeFoldAmount
        * (1.0 - backgroundMatch)
        * (1.0 - brandGreenObject)
        * (1.0 - slateBadgeObject)
        * (1.0 - envelopeLogoObject)
        * smoothstep(0.46, 0.74, rawLum);
      float envelopeProtectedPaper = envelopeFoldAmount
        * (1.0 - backgroundMatch)
        * (1.0 - brandGreenObject)
        * (1.0 - slateBadgeObject)
        * (1.0 - envelopeLogoObject)
        * smoothstep(0.32, 0.58, rawLum);
      float texturedLum = clamp(lum - highlightTexture * 0.055, 0.0, 1.0);
      texturedLum = clamp(texturedLum + envelopeFlatPaper * 0.66 + envelopeProtectedPaper * lowContrastGuard * 0.24, 0.0, 1.0);
      vec2 rippleCell = floor(pixel * 0.52);
      float rippleNoise = hash12(rippleCell);
      float rippleNoiseB = hash12(rippleCell * 0.73 + 19.7);
      float shimmerAxis = (screenUv.x + screenUv.y) * 0.7071;
      float rippleFreq = max(0.18, rippleFrequency);
      float rippleStrength = clamp(rippleContrast, 0.0, 1.4);
      float diagonalFlow = shimmerAxis * rippleFreq - time * 0.62;
      float primaryWave = 0.5 + 0.5 * sin((diagonalFlow + rippleNoise * 0.36) * 6.2831853);
      float secondaryWave = 0.5 + 0.5 * sin((diagonalFlow * 1.18 + screenUv.x * 0.72 - screenUv.y * 0.34 + rippleNoiseB * 0.70) * 6.2831853);
      float cellBreath = 0.5 + 0.5 * sin(time * 1.65 + rippleNoise * 6.2831853 + rippleNoiseB * 2.8);
      float shimmerPulse = smoothstep(0.24, 0.94, primaryWave * 0.58 + secondaryWave * 0.24 + cellBreath * 0.18);
      shimmerPulse *= 0.62 + 0.38 * smoothstep(0.08, 0.92, cellBreath);
      float cursorPickInfluence = pickObject
        * pointerStrength
        * (1.0 - smoothstep(0.0, 158.0 * pixelRatio, length(gl_FragCoord.xy - pointer)))
        * (0.58 + 0.42 * smoothstep(0.05, 0.48, pickOuterRim));
      float pickShimmer = pickObject
        * shimmerPulse
        * smoothstep(0.12, 0.70, lum)
        * (0.42 + 0.58 * smoothstep(0.02, 0.52, pickOuterRim));
      pickShimmer = clamp(pickShimmer * rippleStrength * (0.68 + pickShimmerBoost * 1.20), 0.0, 1.0);
      texturedLum = clamp(
        texturedLum
          - pickShimmer * (0.075 + pickShimmerBoost * 0.035)
          - cursorPickInfluence * (0.27 + rippleStrength * 0.12),
        0.0,
        1.0
      );
      float pickContrastSlider = smoothstep(1.02, 2.25, contrast);
      float pickContrastBoost = pickObject * pow(pickContrastSlider, 0.48);
      float pickScreenShadow = clamp(1.0 - screenUv.x * 0.82 - screenUv.y * 0.18, 0.0, 1.0);
      float pickLocalShadow = smoothstep(-0.62, 0.64, -pickLocalUv.x * 0.92 - pickLocalUv.y * 0.42);
      float pickLocalRimShadow = smoothstep(0.52, 1.02, length(pickLocalUv));
      float pickBroadShadow = smoothstep(-0.36, 0.54, -pickLocalUv.x * 0.74 - pickLocalUv.y * 0.30 + 0.08);
      float pickBroadLight = smoothstep(-0.18, 0.72, pickLocalUv.x * 0.62 + pickLocalUv.y * 0.24 + 0.14);
      float pickToneMap = clamp(
        pow(1.0 - rawLum, 0.66) * 0.30
          + pickLocalShadow * 0.72
          + pickBroadShadow * 0.42
          + pickLocalRimShadow * 0.18
          + smoothstep(0.08, 0.92, pickScreenShadow) * 0.13
          + hash12(floor(pixel * 0.30)) * 0.18,
        0.0,
        1.0
      );
      float pickDirectionalShadow = pickContrastBoost
        * smoothstep(0.10, 0.78, pickToneMap)
        * (0.58 + 0.42 * smoothstep(0.06, 0.58, pickOuterRim));
      float pickSurfaceBite = pickContrastBoost
        * smoothstep(0.12, 0.74, pickToneMap)
        * (0.70 + 0.30 * hash12(floor(pixel * 0.36)));
      texturedLum = clamp(
        texturedLum
          - pickDirectionalShadow * 0.62
          - pickSurfaceBite * 0.52,
        0.0,
        1.0
      );
      texturedLum = clamp(texturedLum - pickContrastBoost * pickBroadShadow * 0.20 + pickContrastBoost * pickBroadLight * 0.18, 0.0, 1.0);
      texturedLum = clamp((texturedLum - 0.5) * (1.0 + pickContrastBoost * 3.55) + 0.5, 0.0, 1.0);
      float bit = ditherBit(pixel, texturedLum, paperNoise);
      float pickDarkDotForce = pickContrastBoost
        * smoothstep(0.12, 0.78, pickToneMap)
        * (0.55 + 0.45 * smoothstep(0.04, 0.50, pickOuterRim));
      float pickShadowDotCoverage = clamp(pickDarkDotForce * 0.94 + pickContrastBoost * pickBroadShadow * 0.28, 0.0, 0.96);
      bit = mix(bit, 0.0, pickShadowDotCoverage);
      bit *= step(0.065 * highlightTexture * (1.0 - envelopeFlatPaper * 0.90), hash12(pixel * 2.31 + gl_FragCoord.yx * 0.031));
      bit = mix(bit, 1.0, envelopeFlatPaper * 0.94);
      bit = mix(bit, 1.0, envelopeProtectedPaper * lowContrastGuard * 0.72);
      bit = mix(bit, 1.0, slateBadgeObject * 0.58);
      bit = mix(bit, 1.0, envelopeLogoObject * 0.96);
      float preShimmerBit = bit;
      float pickShimmerReveal = pickShimmer * (0.38 + 0.62 * hash12(rippleCell * 1.31 + vec2(floor(time * 3.0), floor(time * 4.0))));
      pickShimmerReveal += cursorPickInfluence * (0.38 + rippleStrength * 0.18);
      bit = mix(bit, 0.0, pickShimmerReveal * (0.30 + pickShimmerBoost * 0.14));
      vec3 outColor = mix(ink, paper, bit);
      float pickPaperShade = pickContrastBoost
        * smoothstep(0.12, 0.76, pickToneMap)
        * bit
        * (0.70 + 0.30 * hash12(floor(pixel * 0.42) + 7.1));
      outColor = mix(outColor, vec3(0.17, 0.165, 0.155), pickPaperShade * 0.98);
      outColor = mix(outColor, vec3(0.00, 0.18, 0.15), (1.0 - bit) * (1.0 - backgroundMatch) * shadowLiftAmount);
      float fiber = (hash12(gl_FragCoord.xy * vec2(0.19, 0.47)) - 0.5) * 0.022;
      outColor += fiber * bit;
      float pickDarkShape = pickCutoutZone * (1.0 - smoothstep(0.12, 0.32, rawLum));
      outColor = mix(outColor, ink, pickObject * (1.0 - bit) * 0.96);
      outColor = mix(outColor, ink, pickShadowBite * (1.0 - bit) * 0.20);
      outColor = mix(outColor, ink, pickDarkShape * 0.62);
      outColor = mix(outColor, vec3(0.00, 0.36, 0.29), greenSheen * bit * 0.14 * greenTintAmount);
      outColor = mix(outColor, vec3(0.00, 0.36, 0.29), greenReflection * bit * 0.62 * greenTintAmount);
      outColor = mix(outColor, vec3(0.00, 0.40, 0.32), baseGreenReflection * bit * 0.34 * greenTintAmount);
      outColor = mix(outColor, vec3(0.00, 0.60, 0.43), footGreenReflection * bit * 0.34 * greenTintAmount);
      float envelopeGreenObject = 0.0;
      float reflectiveGreenFactor = 1.0 - envelopeFoldAmount;
      vec3 envelopeInkGreen = mix(vec3(0.00, 0.38, 0.31), vec3(0.00, 0.44, 0.36), smoothstep(0.14, 0.36, rawLum));
      outColor = mix(outColor, vec3(0.00, 0.36, 0.30), darkGreenObject * reflectiveGreenFactor * (0.92 + bit * 0.08));
      outColor = mix(outColor, vec3(0.00, 0.50, 0.41), lightGreenObject * reflectiveGreenFactor * (0.92 + bit * 0.06));
      outColor = mix(outColor, vec3(0.92, 0.88, 0.76), pickBoneEdge * bit * 0.42);
      outColor = mix(outColor, ink, pickShadowBite * (1.0 - bit) * 0.16);
      float pickShimmerInkDots = pickObject * pickShimmerReveal;
      float pickShimmerPaperDots = pickObject * preShimmerBit * pickShimmerReveal;
      outColor = mix(outColor, vec3(0.018, 0.021, 0.020), pickShimmerInkDots * (0.42 + pickShimmerBoost * 0.14));
      outColor = mix(outColor, vec3(0.20, 0.23, 0.22), pickShimmerPaperDots * (0.16 + pickShimmerBoost * 0.08));
      vec3 slateBadge = vec3(0.420, 0.445, 0.470);
      outColor = mix(outColor, slateBadge, slateBadgeObject);
      vec3 neutralLogo = vec3(0.825, 0.805, 0.745);
      outColor = mix(outColor, neutralLogo, envelopeLogoObject);
      vec2 foldUv = screenUv - vec2(0.5);
      float lowerArea = smoothstep(-0.36, -0.05, -foldUv.y);
      float flapBody = lowerArea * smoothstep(-0.50, -0.10, foldUv.y + foldUv.x * 0.12);
      float bottomPocket = smoothstep(-0.48, -0.24, -foldUv.y) * smoothstep(-0.58, 0.42, foldUv.x);
      float rightPocket = smoothstep(0.10, 0.48, foldUv.x) * smoothstep(-0.48, 0.02, -foldUv.y);
      float envelopeAo = (flapBody * 0.040 + bottomPocket * 0.024 + rightPocket * 0.030)
        * envelopeFoldAmount * (1.0 - backgroundMatch) * (1.0 - brandGreenObject) * (1.0 - slateBadgeObject) * (1.0 - envelopeLogoObject);
      outColor = mix(outColor, ink, envelopeAo);
      outColor = mix(outColor, paper, bloom * (0.28 + bit * 0.28));
      float fringeOffset = chromaAmount * 0.018;
      float chromaEdge = (
        objectMaskAt(vUv + chromaDirection * fringeOffset)
        - objectMaskAt(vUv - chromaDirection * fringeOffset)
      ) * chromaSilhouette;
      vec3 warmFringe = vec3(0.95, 0.08, 0.02) * max(chromaEdge, 0.0);
      vec3 coolFringe = vec3(0.02, 0.46, 0.95) * max(-chromaEdge, 0.0);
      outColor = clamp(outColor + (warmFringe + coolFringe) * chromaAmount * 0.95 * (1.0 - brandGreenObject * 0.72), 0.0, 1.0);
      vec3 invertedField = vec3(0.00, 0.427, 0.349);
      vec3 invertedShadow = vec3(0.00, 0.22, 0.18);
      vec3 invertedPaper = mix(invertedShadow, vec3(0.96, 0.94, 0.86), bit * 0.94);
      vec3 invertedColor = mix(invertedShadow, invertedPaper, 1.0 - backgroundMatch);
      invertedColor = mix(invertedColor, invertedField, backgroundMatch);
      invertedColor = mix(invertedColor, vec3(0.98, 0.96, 0.88), brandGreenObject * (0.35 + bit * 0.35));
      outColor = mix(outColor, invertedColor, invertAmount);
      outColor = mix(outColor, ink, backgroundMatch * (1.0 - invertAmount));
      outColor = mix(outColor, ink, pickObject * (1.0 - bit) * 0.96 * (1.0 - invertAmount));
      outColor = mix(outColor, ink, pickObject * (1.0 - smoothstep(0.10, 0.34, rawLum)) * 0.68 * (1.0 - invertAmount));
      outColor = mix(outColor, ink, pickDarkShape * 0.62 * (1.0 - invertAmount));
      float alpha = mix(1.0, 0.0, backgroundMatch * (1.0 - invertAmount));
      gl_FragColor = vec4(outColor, alpha);
    }
  `,
};

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const printPass = new ShaderPass(PrintShader);
printPass.enabled = modeSelect.value === 'print';
composer.addPass(printPass);

const pointer = new THREE.Vector2(-1000, -1000);
let pointerTargetStrength = 0;
let pointerStrength = 0;
let spinEnabled = rotateToggle.checked;
let modelX = Number(modelXInput.value);
let modelY = Number(modelYInput.value);
let modelScale = Number(modelScaleInput.value);
let modelTilt = THREE.MathUtils.degToRad(Number(modelTiltInput.value));
let xSpinVelocity = Number(xSpinInput.value);
let ySpinVelocity = Number(ySpinInput.value);
let zSpinVelocity = Number(zSpinInput.value);
let lensLength = Number(lensLengthInput.value);
let spinPhaseX = 0;
let spinPhaseY = 0;
let spinPhaseZ = 0;
let dragSpinBoost = 0;
let dragWobble = 0;
let isSpinDragging = false;
let lastDragX = 0;
let pickDragYaw = 0;
let pickShimmerBoost = 0;
let inviteLinkResetTimer = null;
const heroHoverTarget = new THREE.Vector2(0, 0);
const heroHoverTilt = new THREE.Vector2(0, 0);

function getControlSettings() {
  return {
    ...surfaceSettings[activeSurface],
    modelX: Number(modelXInput.value),
    modelY: Number(modelYInput.value),
    modelScale: Number(modelScaleInput.value),
    modelTilt: Number(modelTiltInput.value),
    xSpin: Number(xSpinInput.value),
    ySpin: Number(ySpinInput.value),
    zSpin: Number(zSpinInput.value),
    lensLength: Number(lensLengthInput.value),
    dotScale: Number(dotScaleInput.value),
    contrast: Number(contrastInput.value),
    rippleFrequency: Number(rippleFrequencyInput.value),
    rippleContrast: Number(rippleContrastInput.value),
    pattern: patternSelect.value,
    invert: invertToggle.checked,
    bloom: Number(bloomAmountInput.value),
    chroma: Number(chromaAmountInput.value),
  };
}

function saveActiveSurfaceSettings() {
  surfaceSettings[activeSurface] = getControlSettings();
}

function updateRenderSize() {
  const { width, height } = getSceneSize();
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  composer.setSize(width, height);
  printPass.uniforms.resolution.value.set(width, height);
  printPass.uniforms.pixelRatio.value = renderer.getPixelRatio();
  drawRibbonArt();
}

function applySurfaceSettings(settings, resetSpin = false) {
  patternSelect.value = settings.pattern;
  dotScaleInput.value = String(settings.dotScale);
  contrastInput.value = String(settings.contrast);
  rippleFrequencyInput.value = String(settings.rippleFrequency);
  rippleContrastInput.value = String(settings.rippleContrast);
  modelXInput.value = String(settings.modelX);
  modelYInput.value = String(settings.modelY);
  modelScaleInput.value = String(settings.modelScale);
  modelTiltInput.value = String(settings.modelTilt);
  xSpinInput.value = String(settings.xSpin);
  ySpinInput.value = String(settings.ySpin);
  zSpinInput.value = String(settings.zSpin);
  lensLengthInput.value = String(settings.lensLength);
  bloomAmountInput.value = String(settings.bloom);
  chromaAmountInput.value = String(settings.chroma);
  invertToggle.checked = Boolean(settings.invert);
  printPass.uniforms.ditherPattern.value = Number(settings.pattern);
  printPass.uniforms.dotScale.value = settings.dotScale;
  printPass.uniforms.contrast.value = settings.contrast;
  printPass.uniforms.rippleFrequency.value = settings.rippleFrequency;
  printPass.uniforms.rippleContrast.value = settings.rippleContrast;
  printPass.uniforms.bloomAmount.value = settings.bloom;
  printPass.uniforms.chromaAmount.value = settings.chroma;
  printPass.uniforms.invertAmount.value = getEffectiveInvertAmount();
  camera.position.copy(settings.cameraPosition);
  controls.target.copy(settings.cameraTarget);
  canvas.style.cursor = isModalArtworkSurface(activeSurface) ? 'ew-resize' : 'default';
  if (resetSpin) {
    spinPhaseX = 0;
    spinPhaseY = 0;
    spinPhaseZ = 0;
    dragSpinBoost = 0;
    pickDragYaw = 0;
    dragWobble = 0;
  }
  applyModelControlValues();
  controls.update();
}

function applyModelControlValues() {
  modelX = Number(modelXInput.value);
  modelY = Number(modelYInput.value);
  modelScale = Number(modelScaleInput.value);
  modelTilt = THREE.MathUtils.degToRad(Number(modelTiltInput.value));
  xSpinVelocity = Number(xSpinInput.value);
  ySpinVelocity = Number(ySpinInput.value);
  zSpinVelocity = Number(zSpinInput.value);
  lensLength = Number(lensLengthInput.value);
  camera.setFocalLength(lensLength);
  camera.updateProjectionMatrix();
}

function setInviteLinkCopied(isCopied) {
  if (!inviteLinkButton || !inviteLinkLabel || !inviteLinkIcon) return;
  inviteLinkButton.classList.toggle('is-copied', isCopied);
  inviteLinkLabel.textContent = isCopied ? 'Copied' : inviteLinkButton.dataset.copyText;
  inviteLinkIcon.classList.toggle('invite-icon-copy', !isCopied);
  inviteLinkIcon.classList.toggle('invite-icon-check', isCopied);
}

function getExportFilename() {
  if (activeSurface === 'hero') return 'longshot-envelope-hero.png';
  if (activeSurface === 'pick') return 'longshot-first-pick-check.png';
  return 'longshot-trophy-print.png';
}

function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:(.*?);base64/);
  const mimeType = mimeMatch?.[1] || 'image/png';
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mimeType });
}

function renderSceneOnce() {
  if (printPass.enabled) composer.render();
  else renderer.render(scene, camera);
}

function fitExportCameraToActiveModel() {
  if (!activeModel) return null;

  activeModel.updateMatrixWorld(true);
  modelPivot.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(activeModel);
  if (box.isEmpty()) return null;

  const restoreState = {
    cameraPosition: camera.position.clone(),
    controlsTarget: controls.target.clone(),
  };

  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const viewDirection = camera.position.clone().sub(controls.target).normalize();
  const verticalFov = THREE.MathUtils.degToRad(camera.fov);
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
  const requiredDistance = Math.max(
    size.y / (2 * Math.tan(verticalFov / 2)),
    size.x / (2 * Math.tan(horizontalFov / 2)),
  ) + size.z * 0.5;
  const padding = activeSurface === 'hero' ? 1.22 : 1.18;

  controls.target.copy(center);
  camera.position.copy(center).addScaledVector(viewDirection, requiredDistance * padding);
  camera.updateProjectionMatrix();
  controls.update();
  scene.updateMatrixWorld(true);

  return restoreState;
}

function restoreExportCamera(state) {
  if (!state) return;
  camera.position.copy(state.cameraPosition);
  controls.target.copy(state.controlsTarget);
  camera.updateProjectionMatrix();
  controls.update();
  scene.updateMatrixWorld(true);
}

function renderPngExport() {
  const exportCameraState = fitExportCameraToActiveModel();
  renderSceneOnce();
  const dataUrl = renderer.domElement.toDataURL('image/png');
  restoreExportCamera(exportCameraState);
  renderSceneOnce();
  return {
    dataUrl,
    blob: dataUrlToBlob(dataUrl),
  };
}

function updateExportFallback(dataUrl) {
  let fallbackLink = document.querySelector('.export-fallback-link');
  if (!fallbackLink) {
    fallbackLink = document.createElement('a');
    fallbackLink.className = 'export-fallback-link';
    fallbackLink.target = '_blank';
    fallbackLink.rel = 'noopener';
    snapshotControlButton.insertAdjacentElement('afterend', fallbackLink);
  }
  fallbackLink.href = dataUrl;
  fallbackLink.removeAttribute('download');
  fallbackLink.textContent = 'Open PNG';
}

function updateExportStatus(message) {
  let status = document.querySelector('.export-status');
  if (!status) {
    status = document.createElement('div');
    status.className = 'export-status';
    snapshotControlButton.insertAdjacentElement('afterend', status);
  }
  status.textContent = message;
}

async function savePngToOutputs(exportImage) {
  const response = await fetch('/__export-png', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: getExportFilename(),
      dataUrl: exportImage.dataUrl,
    }),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Could not save PNG.');
  }
  return result;
}

function showButtonFeedback(button, label, delay = 1200) {
  const originalLabel = button.textContent;
  button.textContent = label;
  window.setTimeout(() => {
    button.textContent = originalLabel;
  }, delay);
}

sceneFrame.addEventListener('pointermove', (event) => {
  const bounds = sceneFrame.getBoundingClientRect();
  pointer.set(
    THREE.MathUtils.clamp(event.clientX - bounds.left, 0, bounds.width),
    THREE.MathUtils.clamp(bounds.height - (event.clientY - bounds.top), 0, bounds.height),
  );
  pointerTargetStrength = activeSurface === 'pick' ? 0.58 : 0.16;
  if (activeSurface === 'hero') {
    const normalizedX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 2;
    const normalizedY = ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 2;
    heroHoverTarget.set(
      THREE.MathUtils.clamp(normalizedY * 0.24, -0.24, 0.24),
      THREE.MathUtils.clamp(normalizedX * 0.18, -0.18, 0.18),
    );
  }
  if (isSpinDragging && isModalArtworkSurface(activeSurface)) {
    const deltaX = event.clientX - lastDragX;
    lastDragX = event.clientX;
    if (activeSurface === 'pick') {
      pickDragYaw = THREE.MathUtils.clamp(pickDragYaw + deltaX * 0.008, -pickMaxYaw, pickMaxYaw);
    } else {
      dragSpinBoost = THREE.MathUtils.clamp(dragSpinBoost + deltaX * 0.085, -14, 14);
    }
    dragWobble = THREE.MathUtils.clamp(dragWobble + Math.abs(deltaX) * 0.0007, 0, 0.055);
  }
});

sceneFrame.addEventListener('pointerdown', (event) => {
  if (!isModalArtworkSurface(activeSurface)) return;
  isSpinDragging = true;
  lastDragX = event.clientX;
  sceneFrame.setPointerCapture?.(event.pointerId);
});

sceneFrame.addEventListener('pointerup', (event) => {
  isSpinDragging = false;
  sceneFrame.releasePointerCapture?.(event.pointerId);
});

sceneFrame.addEventListener('pointercancel', () => {
  isSpinDragging = false;
});

sceneFrame.addEventListener('pointerleave', () => {
  pointerTargetStrength = 0;
  isSpinDragging = false;
  heroHoverTarget.set(0, 0);
});

function fitAndCenterModel(object) {
  object.rotation.x = 0;
  object.rotation.y = 0;
  object.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  object.position.sub(center);
  object.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  object.scale.setScalar(2 / Math.max(size.x, size.y, size.z));
  object.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(object);
  const c = box.getCenter(new THREE.Vector3());
  object.position.x -= c.x;
  object.position.y -= c.y;
  object.position.z -= c.z;
  object.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(object);
  floor.position.y = box.min.y - 0.035;
  controls.target.copy(surfaceSettings[activeSurface].cameraTarget);
  controls.update();
}

function addPickCheckBacking(object) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.48, 0.02);
  shape.lineTo(-0.29, -0.26);
  shape.lineTo(0.58, 0.28);
  shape.lineTo(0.67, 0.13);
  shape.lineTo(-0.22, -0.42);
  shape.lineTo(-0.54, -0.06);
  shape.closePath();

  const check = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshBasicMaterial({
      color: 0x006d59,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  check.name = 'Pick check brand-green backing';
  check.rotation.x = Math.PI / 2;
  check.position.set(0.0, 0.12, -0.02);
  check.scale.setScalar(0.56);
  check.renderOrder = 20;
  object.add(check);
}

function applyModelMaterials(object, surfaceKey) {
  object.traverse((child) => {
    if (!child.isMesh) return;
    child.geometry.computeVertexNormals();
    child.castShadow = true;
    child.receiveShadow = true;

    if (surfaceKey === 'hero') {
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      const materialNames = materials.map((material) => material?.name?.toLowerCase() ?? '');
      const isEnvelopePaper = materialNames.some((name) => name.includes('material.002'));
      const isEnvelopeGuide = materialNames.some((name) => name.includes('material.004'));
      const isEnvelopeSeal = materialNames.some((name) => name.includes('svgmat'));
      const isEnvelopeLogo = materialNames.some((name) => name.includes('material.001'));
      const isEnvelopeMark = isEnvelopeSeal || isEnvelopeLogo;
      child.userData.isEnvelopePaper = isEnvelopePaper;
      child.userData.isEnvelopeGuide = isEnvelopeGuide;
      child.userData.isEnvelopeSeal = isEnvelopeSeal;
      child.userData.isEnvelopeLogo = isEnvelopeLogo;
      child.userData.isEnvelopeMark = isEnvelopeMark;
      if (isEnvelopeGuide) {
        child.visible = false;
      }
      child.renderOrder = isEnvelopeLogo ? 52 : (isEnvelopeSeal ? 48 : 0);
      const applyEnvelopeMaterial = (material) => {
        const name = material?.name?.toLowerCase() ?? '';
        if (name.includes('svgmat')) return envelopeGreenMaterial;
        if (name.includes('material.001')) return envelopeLogoMaterial;
        if (name.includes('material.004')) return envelopeGuideMaterial;
        return envelopeMaterial;
      };
      child.material = Array.isArray(child.material)
        ? child.material.map(applyEnvelopeMaterial)
        : applyEnvelopeMaterial(child.material);
    } else if (surfaceKey === 'pick') {
      child.material = pickMaterial;
    } else {
      child.material = trophyMaterial;
    }
  });
}

function updateActiveModelVisibility() {
  Object.entries(models).forEach(([surfaceKey, model]) => {
    if (model) model.visible = surfaceKey === activeSurface;
  });
  activeModel = models[activeSurface];
  loaderLabel.textContent = `Loading ${surfaceDefaults[activeSurface].label}...`;
  loaderEl.classList.toggle('is-hidden', Boolean(activeModel));
}

function loadSurfaceModel(surfaceKey) {
  if (models[surfaceKey] || loadingModels.has(surfaceKey)) return;
  loadingModels.add(surfaceKey);
  const surface = surfaceDefaults[surfaceKey];
  const modelUrl = new URL(surface.modelPath, document.baseURI).href;
  const isGlb = surface.modelPath.split('?')[0].endsWith('.glb');
  const loader = isGlb ? new GLTFLoader() : new OBJLoader();
  loader.load(
    modelUrl,
    (loaded) => {
      const object = isGlb ? loaded.scene : loaded;
      loadingModels.delete(surfaceKey);
      object.visible = surfaceKey === activeSurface;
      models[surfaceKey] = object;
      modelPivot.add(object);
      window.__camera = camera;
      window.__controls = controls;
      window.__models = models;
      window.__pivot = modelPivot;
      try {
        applyModelMaterials(object, surfaceKey);
        fitAndCenterModel(object);
        if (surfaceKey === 'hero') addEnvelopeFoldOverlay(object);
      } catch (error) {
        console.error(`Could not prepare ${surface.label}`, error);
      }
      if (surfaceKey === activeSurface) {
        activeModel = object;
        loaderEl.classList.add('is-hidden');
      }
    },
    (event) => {
      if (!event.total || surfaceKey !== activeSurface) return;
      loaderLabel.textContent = `Loading ${surface.label}... ${Math.round((event.loaded / event.total) * 100)}%`;
    },
    (error) => {
      loadingModels.delete(surfaceKey);
      console.error(error);
      if (surfaceKey === activeSurface) loaderLabel.textContent = `Could not load ${surface.label}`;
    },
  );
}

loadSurfaceModel(activeSurface);

function switchSurface(nextSurface) {
  if (nextSurface === activeSurface) return;
  saveActiveSurfaceSettings();
  activeSurface = nextSurface;
  surfaceSelect.value = activeSurface;
  Object.entries(surfaces).forEach(([surfaceKey, surfaceEl]) => {
    surfaceEl.classList.toggle('is-active', surfaceKey === activeSurface);
  });
  sceneSlots[activeSurface].appendChild(sceneFrame);
  updateActiveModelVisibility();
  loadSurfaceModel(activeSurface);
  applySurfaceSettings(surfaceSettings[activeSurface], true);
  window.requestAnimationFrame(updateRenderSize);
}

surfaceSelect.addEventListener('change', (event) => {
  switchSurface(event.target.value);
});

modeSelect.addEventListener('change', (event) => {
  printPass.enabled = event.target.value === 'print';
  renderer.toneMappingExposure = printPass.enabled ? 1.5 : 1.12;
});
dotScaleInput.addEventListener('input', (event) => { printPass.uniforms.dotScale.value = Number(event.target.value); });
contrastInput.addEventListener('input', (event) => { printPass.uniforms.contrast.value = Number(event.target.value); });
rippleFrequencyInput.addEventListener('input', (event) => { printPass.uniforms.rippleFrequency.value = Number(event.target.value); });
rippleContrastInput.addEventListener('input', (event) => { printPass.uniforms.rippleContrast.value = Number(event.target.value); });
patternSelect.addEventListener('change', (event) => { printPass.uniforms.ditherPattern.value = Number(event.target.value); });
invertToggle.addEventListener('change', () => { printPass.uniforms.invertAmount.value = getEffectiveInvertAmount(); });
bloomAmountInput.addEventListener('input', (event) => { printPass.uniforms.bloomAmount.value = Number(event.target.value); });
chromaAmountInput.addEventListener('input', (event) => { printPass.uniforms.chromaAmount.value = Number(event.target.value); });
modelXInput.addEventListener('input', applyModelControlValues);
modelYInput.addEventListener('input', applyModelControlValues);
modelScaleInput.addEventListener('input', applyModelControlValues);
modelTiltInput.addEventListener('input', applyModelControlValues);
xSpinInput.addEventListener('input', applyModelControlValues);
ySpinInput.addEventListener('input', applyModelControlValues);
zSpinInput.addEventListener('input', applyModelControlValues);
lensLengthInput.addEventListener('input', applyModelControlValues);
ribbonToggle.addEventListener('change', (event) => {
  ribbon.visible = false;
  if (ribbonCanvas) {
    ribbonCanvas.hidden = true;
  }
});
rotateToggle.addEventListener('change', (event) => {
  spinEnabled = event.target.checked;
  controls.autoRotate = false;
});
resetButton.addEventListener('click', () => {
  surfaceSettings[activeSurface] = { ...surfaceDefaults[activeSurface] };
  applySurfaceSettings(surfaceSettings[activeSurface], true);
  window.requestAnimationFrame(updateRenderSize);
});
resetControlButton.addEventListener('click', () => resetButton.click());
inviteLinkButton?.addEventListener('click', () => {
  const copyText = inviteLinkButton.dataset.copyText;
  navigator.clipboard?.writeText(copyText).catch(() => {});
  setInviteLinkCopied(true);
  if (inviteLinkResetTimer) window.clearTimeout(inviteLinkResetTimer);
  inviteLinkResetTimer = window.setTimeout(() => {
    setInviteLinkCopied(false);
    inviteLinkResetTimer = null;
  }, 1400);
});
snapshotButton.addEventListener('click', () => {
  const originalLabel = snapshotButton.textContent;
  navigator.clipboard?.writeText('https://longshot.example/referrals').catch(() => {});
  snapshotButton.textContent = 'Invite copied';
  window.setTimeout(() => {
    snapshotButton.textContent = originalLabel;
  }, 1400);
});
copyPngControlButton.addEventListener('click', async () => {
  const exportImage = renderPngExport();
  updateExportFallback(exportImage.dataUrl);

  try {
    if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
      throw new Error('Image clipboard is not available in this browser.');
    }
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': exportImage.blob }),
    ]);
    showButtonFeedback(copyPngControlButton, 'Copied');
  } catch (error) {
    console.warn(error);
    showButtonFeedback(copyPngControlButton, 'Open PNG below', 1700);
  }
});
snapshotControlButton.addEventListener('click', async () => {
  if (exportObjectUrl) {
    URL.revokeObjectURL(exportObjectUrl);
    exportObjectUrl = null;
  }

  const exportImage = renderPngExport();
  updateExportFallback(exportImage.dataUrl);
  try {
    const result = await savePngToOutputs(exportImage);
    updateExportStatus(`Saved to outputs/${result.filename}`);
    showButtonFeedback(snapshotControlButton, 'Saved');
  } catch (error) {
    console.warn(error);
    updateExportStatus('Could not save locally. Use Open PNG below.');
    showButtonFeedback(snapshotControlButton, 'Open PNG below');
  }
});

const clock = new THREE.Clock();
function animate() {
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  if (spinEnabled) {
    if (isFreeSpinSurface(activeSurface)) {
      spinPhaseX += xSpinVelocity * delta;
      spinPhaseY += ySpinVelocity * delta;
    }
    if (isFreeSpinSurface(activeSurface)) {
      spinPhaseZ += zSpinVelocity * delta;
    }
  }
  if (isFreeSpinSurface(activeSurface)) {
    spinPhaseY += dragSpinBoost * delta;
  }
  dragSpinBoost *= Math.exp(-delta * 0.26);
  dragWobble *= Math.exp(-delta * 2.8);
  pickShimmerBoost *= Math.exp(-delta * 1.9);
  const spinWobbleX = Math.sin(elapsed * 12.5) * dragWobble * 0.35;
  const spinWobbleZ = Math.sin(elapsed * 9.5 + 0.8) * dragWobble;
  const surfaceBasePitch = THREE.MathUtils.degToRad(surfaceSettings[activeSurface].basePitch ?? 0);
  const surfaceBaseYaw = THREE.MathUtils.degToRad(surfaceSettings[activeSurface].baseYaw ?? 0);
  const isModalArtwork = isModalArtworkSurface(activeSurface);
  const pickSafeYaw = activeSurface === 'pick'
    ? THREE.MathUtils.clamp(
      pickDragYaw + Math.sin(elapsed * Math.max(0.2, Math.abs(ySpinVelocity)) * 0.78) * 0.13,
      -pickMaxYaw,
      pickMaxYaw,
    )
    : 0;
  const pickSafePitch = activeSurface === 'pick'
    ? Math.sin(elapsed * 0.42 + 0.8) * 0.025
    : 0;
  const visibleSpinX = isFreeSpinSurface(activeSurface) ? spinPhaseX : 0;
  const visibleSpinY = isFreeSpinSurface(activeSurface) ? spinPhaseY : pickSafeYaw;
  const visibleWobbleX = isFreeSpinSurface(activeSurface) ? spinWobbleX : 0;
  const visibleWobbleZ = isFreeSpinSurface(activeSurface) ? spinWobbleZ : 0;
  const heroSealSafeSway = activeSurface === 'hero' ? Math.sin(elapsed * 0.45) * 0.035 : 0;
  if (activeSurface !== 'hero') heroHoverTarget.set(0, 0);
  heroHoverTilt.lerp(heroHoverTarget, 1 - Math.exp(-delta * 7.5));
  const heroHoverX = activeSurface === 'hero' ? heroHoverTilt.x : 0;
  const heroHoverY = activeSurface === 'hero' ? heroHoverTilt.y : 0;
  inviteBounce.intensity = activeSurface === 'modal' ? inviteBounceIntensity : 0;
  pickBoneRim.intensity = activeSurface === 'pick' ? 760 : 0;
  modelPivot.rotation.x = surfaceBasePitch + visibleSpinX + visibleWobbleX + heroHoverX + pickSafePitch;
  modelPivot.rotation.y = surfaceBaseYaw + visibleSpinY + heroHoverY;
  modelPivot.rotation.z = trophyTiltZ + modelTilt + spinPhaseZ + visibleWobbleZ + heroSealSafeSway;
  ribbon.traverse((child) => {
    if (child.material?.uniforms?.uTime) child.material.uniforms.uTime.value = elapsed;
  });
  modelPivot.position.x = modelX;
  const verticalBob = activeSurface === 'modal' ? 0.006 : 0.018;
  modelPivot.position.y = modelY + Math.sin(elapsed * 0.7) * verticalBob;
  modelPivot.scale.setScalar(modelScale);
  modelPivot.updateMatrixWorld(true);
  pointerStrength += (pointerTargetStrength - pointerStrength) * 0.06;
  printPass.uniforms.pointer.value.copy(pointer);
  printPass.uniforms.time.value = elapsed;
  printPass.uniforms.pointerStrength.value = pointerStrength;
  printPass.uniforms.greenTintAmount.value = getSurfaceGreenTint(activeSurface);
  printPass.uniforms.shadowLiftAmount.value = getSurfaceShadowLift(activeSurface);
  printPass.uniforms.pickRimAmount.value = activeSurface === 'pick' ? 1 : 0;
  printPass.uniforms.pickShimmerBoost.value = activeSurface === 'pick' ? pickShimmerBoost : 0;
  printPass.uniforms.envelopeFoldAmount.value = activeSurface === 'hero' ? 1 : 0;
  printPass.uniforms.invertAmount.value = getEffectiveInvertAmount();
  controls.update();
  if (printPass.enabled) composer.render();
  else renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

window.addEventListener('resize', () => {
  updateRenderSize();
});
