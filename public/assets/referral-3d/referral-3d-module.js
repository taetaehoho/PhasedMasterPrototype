import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createPrintShader } from "./print-shader.js?v=20260730-exposure-3";

console.log("[referral3d] build: check-drift1 (diagonal shadow BL->TR: freq 0.6, depth 0.85, speed 0.12)");

const SURFACE_FOR_SCREEN = {
  s2: "refer-hero-envelope",
  r5: "first-pick-modal",
};

const SLOT_BY_SURFACE = {
  "modal-trophy": "scene-slot-modal",
  "refer-hero-envelope": "scene-slot-hero",
  "first-pick-modal": "scene-slot-pick",
};

const POSTER_BY_SURFACE = {
  "modal-trophy": "assets/referral-3d/reference/current-modal-trophy.png",
  "refer-hero-envelope": "assets/referral-3d/reference/current-refer-hero-envelope.png",
  "first-pick-modal": "assets/referral-3d/reference/current-first-pick-modal.png",
};

const FLAGS_BY_SURFACE = {
  "modal-trophy": { greenTintAmount: 1, envelopeFoldAmount: 0, pickRimAmount: 0 },
  "refer-hero-envelope": { greenTintAmount: 0, envelopeFoldAmount: 1, pickRimAmount: 0 },
  "first-pick-modal": { greenTintAmount: 0, envelopeFoldAmount: 0, pickRimAmount: 1 },
};
const DEFAULTS_URL = "assets/referral-3d/surface-defaults.json?v=20260717-check-light";

const FALLBACK_DEFAULTS = {
  assetBasePath: "/assets/referral-3d/models/",
  surfaces: {
    "modal-trophy": {
      label: "Modal trophy",
      model: "trophy.glb",
      render: {
        dotScale: 1.75,
        contrast: 1.2,
        rippleFrequency: 1.55,
        rippleContrast: 0.7,
        bloom: 0.18,
        chromaticAberration: 0.21,
      },
      camera: {
        focalLength: 70,
        position: [0, 0.25, 7.4],
        target: [0, 0.15, 0],
      },
      modelTransform: {
        x: 0,
        y: 0.02,
        scale: 0.85,
        tiltDegrees: -18,
        baseYawDegrees: 0,
        basePitchDegrees: 0,
      },
      spin: {
        x: 0,
        y: 0.52,
        z: 0,
      },
    },
    "refer-hero-envelope": {
      label: "Refer hero envelope",
      model: "envelope.glb",
      render: {
        dotScale: 3.1,
        contrast: 2.25,
        rippleFrequency: 1.55,
        rippleContrast: 0.7,
        bloom: 0.34,
        chromaticAberration: 0.01,
      },
      camera: {
        focalLength: 47,
        position: [0, 0.05, 6.1],
        target: [0, 0.02, 0],
      },
      modelTransform: {
        x: 0.02,
        y: 0,
        scale: 1.7,
        tiltDegrees: -7,
        baseYawDegrees: -17,
        basePitchDegrees: -18,
      },
      spin: {
        x: 0,
        y: 0,
        z: 0,
      },
    },
    "first-pick-modal": {
      label: "First pick modal",
      model: "check.glb",
      render: {
        dotScale: 1.75,
        contrast: 2.4,
        rippleFrequency: 0.6,
        rippleContrast: 0.7,
        bloom: 0.22,
        chromaticAberration: 0.12,
        sparkle: 0.7,
        levelsLow: 0.34,
        levelsHigh: 0.74,
        rippleDepth: 0.85,
        rippleSpeed: 0.12,
      },
      camera: {
        focalLength: 70,
        position: [0, 0.12, 7.2],
        target: [0, 0.02, 0],
      },
      modelTransform: {
        x: 0,
        y: 0.0,
        scale: 0.58,
        tiltDegrees: -18,
        baseYawDegrees: 0,
        basePitchDegrees: 0,
      },
      spin: {
        x: 0,
        y: 0.52,
        z: 0,
      },
    },
  },
};

const MATERIAL_BY_SURFACE = {
  "modal-trophy": new THREE.MeshPhysicalMaterial({
    color: 0xd7d4ca,
    metalness: 1,
    roughness: 0.22,
    clearcoat: 0.64,
    clearcoatRoughness: 0.24,
    envMapIntensity: 1.18,
  }),
  "refer-hero-envelope": new THREE.MeshStandardMaterial({
    color: 0xdedbd1,
    metalness: 0.04,
    roughness: 0.68,
    envMapIntensity: 0.45,
  }),
  "first-pick-modal": new THREE.MeshPhysicalMaterial({
    color: 0xf0e7d3,
    metalness: 0.12,
    roughness: 0.33,
    clearcoat: 0.22,
    clearcoatRoughness: 0.36,
    envMapIntensity: 0.06,
  }),
};

const ENVELOPE_SEAL_MATERIAL = new THREE.MeshStandardMaterial({
  color: 0x121212,
  metalness: 0,
  roughness: 0.98,
  envMapIntensity: 0.03,
});

// Uniform scale applied to the wax seal (both the body and the embossed mark)
// about the seal's own center, so it grows without drifting off the envelope.
const ENVELOPE_SEAL_SCALE = 1.5;

const ENVELOPE_SEAL_MARK_MATERIAL = new THREE.MeshStandardMaterial({
  color: 0xdedbd1,
  metalness: 0,
  roughness: 1,
  envMapIntensity: 0.02,
});

const state = {
  activeSurface: null,
  animationId: 0,
  defaults: null,
  dragBoost: 0,
  heroHoverX: 0,
  heroHoverY: 0,
  heroTargetX: 0,
  heroTargetY: 0,
  isDragging: false,
  lastFrameMs: 0,
  lastPointerX: 0,
  loaded: new Map(),
  modalSpinX: 0,
  modalSpinY: 0,
  modalSpinZ: 0,
  offscreen: false,
  pickYawOffset: 0,
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  surfaceObject: null,
  visible: !document.hidden,
};

const TROPHY_DRAG_MOMENTUM_MULTIPLIER = 0.085;
const TROPHY_DRAG_MOMENTUM_LIMIT = 14;
const TROPHY_DRAG_MOMENTUM_DECAY = 0.26;
const PICK_DRAG_YAW_MULTIPLIER = 0.008;
const PICK_DRAG_YAW_LIMIT = Math.PI * 0.5;
const HERO_HOVER_PITCH = 0.24;
const HERO_HOVER_YAW = 0.18;
const HERO_HOVER_FOLLOW = 7.5;
const FLOAT_AMOUNT = 0.018;

const canvas = document.getElementById("scene");
const sceneFrame = document.querySelector(".scene-frame");
const loader = document.getElementById("loader");
const loaderLabel = document.getElementById("loader-label");

let renderer;
let scene;
let camera;
let composer;
let printPass;
let pivot;
let inviteBounce;
let pickBoneRim;
let keyLight;
let inviteBounceBaseIntensity = 0;

function setLoader(message, visible) {
  if (loaderLabel && message) loaderLabel.textContent = message;
  if (loader) loader.classList.toggle("is-hidden", !visible);
}

function pixelRatioCap() {
  const isMobile = document.body.dataset.device === "mobile" || window.innerWidth < 768;
  // Supersample beyond the display DPR: the print pass re-thresholds the
  // silhouette after MSAA resolve, so rendering hotter and letting the browser
  // downscale is what actually smooths the envelope's straight paper edges.
  const cap = isMobile ? 2 : 3;
  return Math.min((window.devicePixelRatio || 1) * 1.5, cap);
}

function ensurePoster() {
  let poster = sceneFrame.querySelector(".referral-3d-poster");
  if (!poster) {
    poster = document.createElement("img");
    poster.className = "referral-3d-poster";
    poster.alt = "";
    poster.decoding = "async";
    poster.loading = "eager";
    sceneFrame.insertBefore(poster, canvas);
  }
  return poster;
}

function showPoster(surface, visible) {
  const poster = ensurePoster();
  poster.src = POSTER_BY_SURFACE[surface] || "";
  poster.hidden = !visible;
}

async function loadDefaults() {
  if (state.defaults) return state.defaults;
  if (window.location.protocol === "file:") {
    state.defaults = FALLBACK_DEFAULTS;
    return state.defaults;
  }
  try {
    const response = await fetch(DEFAULTS_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load surface defaults (${response.status})`);
    state.defaults = await response.json();
  } catch (error) {
    console.warn("Using bundled referral 3D defaults.", error);
    state.defaults = FALLBACK_DEFAULTS;
  }
  return state.defaults;
}

function usePosterOnly() {
  return window.location.protocol === "file:";
}

function shouldUsePosterOnly(surfaceKey) {
  return usePosterOnly();
}

function setupRenderer() {
  if (renderer) return;

  renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(pixelRatioCap());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.5;
  renderer.setClearColor(0x111215, 0);

  scene = new THREE.Scene();
  scene.background = null;

  camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  const key = new THREE.SpotLight(0xffffff, 3600, 15, Math.PI * 0.095, 0.32, 2.2);
  key.position.set(-4.8, 7.9, 6.4);
  key.target.position.set(-0.28, 0.72, 0.08);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.00015;
  scene.add(key, key.target);
  keyLight = key;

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

  pickBoneRim = new THREE.SpotLight(0xf2ead7, 0, 9, Math.PI * 0.09, 0.34, 2.0);
  pickBoneRim.position.set(-3.0, 2.2, 4.8);
  pickBoneRim.target.position.set(-0.22, 0.38, 0.05);
  scene.add(pickBoneRim, pickBoneRim.target);

  inviteBounce = new THREE.SpotLight(0x006d59, 3000, 11, Math.PI * 0.22, 0.45, 1.9);
  inviteBounce.position.set(2.7, -2.45, 5.2);
  inviteBounce.target.position.set(0.72, -0.78, 0.05);
  inviteBounceBaseIntensity = inviteBounce.intensity;
  scene.add(inviteBounce, inviteBounce.target);

  const softFill = new THREE.DirectionalLight(0xb9c1bd, 0.045);
  softFill.position.set(4, 5, 5);
  scene.add(softFill);
  scene.add(new THREE.AmbientLight(0xffffff, 0.004));

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
  pmrem.dispose();

  pivot = new THREE.Group();
  scene.add(pivot);

  const drawBuffer = renderer.getDrawingBufferSize(new THREE.Vector2());
  const composerTarget = new THREE.WebGLRenderTarget(drawBuffer.x, drawBuffer.y, {
    type: THREE.HalfFloatType,
    samples: 8,
  });
  composer = new EffectComposer(renderer, composerTarget);
  composer.addPass(new RenderPass(scene, camera));

  printPass = new ShaderPass(createPrintShader({ pixelRatio: renderer.getPixelRatio() }));
  composer.addPass(printPass);

  updateRenderSize();
  window.addEventListener("resize", updateRenderSize);
  document.addEventListener("visibilitychange", () => {
    state.visible = !document.hidden;
    scheduleFrame();
  });
}

function updateRenderSize() {
  if (!renderer || !sceneFrame) return;
  const rect = sceneFrame.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  renderer.setPixelRatio(pixelRatioCap());
  renderer.setSize(width, height, false);
  composer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  printPass.uniforms.resolution.value.set(width, height);
  printPass.uniforms.pixelRatio.value = renderer.getPixelRatio();
}

function applyMaterial(object, surfaceKey) {
  const material = MATERIAL_BY_SURFACE[surfaceKey];
  object.traverse((child) => {
    if (!child.isMesh) return;
    child.geometry.computeVertexNormals();
    child.castShadow = true;
    child.receiveShadow = true;
    if (surfaceKey !== "refer-hero-envelope") {
      child.material = material;
      return;
    }

    const materials = Array.isArray(child.material) ? child.material : [child.material];
    const envelopeMaterials = materials.map((childMaterial) => {
      const materialName = childMaterial?.name?.toLowerCase() || "";
      if (materialName.includes("svgmat")) return ENVELOPE_SEAL_MATERIAL;
      if (materialName.includes("material.001")) return ENVELOPE_SEAL_MARK_MATERIAL;
      return childMaterial;
    });
    child.material = Array.isArray(child.material) ? envelopeMaterials : envelopeMaterials[0];
  });
}

// Enlarge the wax seal about its own center. The seal is two sibling meshes
// (body → ENVELOPE_SEAL_MATERIAL, mark → ENVELOPE_SEAL_MARK_MATERIAL); scaling
// each about the shared center keeps the body and mark aligned as one unit.
function scaleEnvelopeSeal(object, factor) {
  if (!(factor > 0) || factor === 1) return;
  object.updateMatrixWorld(true);
  const sealRoots = object.children.filter((child) => {
    let isSeal = false;
    child.traverse((node) => {
      if (!node.isMesh) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      if (materials.includes(ENVELOPE_SEAL_MATERIAL) || materials.includes(ENVELOPE_SEAL_MARK_MATERIAL)) {
        isSeal = true;
      }
    });
    return isSeal;
  });
  if (!sealRoots.length) return;
  const box = new THREE.Box3();
  sealRoots.forEach((root) => box.expandByObject(root));
  const center = box.getCenter(new THREE.Vector3());
  sealRoots.forEach((root) => {
    root.position.sub(center).multiplyScalar(factor).add(center);
    root.scale.multiplyScalar(factor);
    root.updateMatrixWorld(true);
  });
}

function fitAndCenterModel(object) {
  object.rotation.set(0, 0, 0);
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
  const normalizedCenter = box.getCenter(new THREE.Vector3());
  object.position.x -= normalizedCenter.x;
  object.position.y -= normalizedCenter.y;
  object.position.z -= normalizedCenter.z;
  object.updateMatrixWorld(true);
}

async function loadSurface(surfaceKey, surface) {
  if (state.loaded.has(surfaceKey)) return state.loaded.get(surfaceKey).clone(true);
  const defaults = await loadDefaults();
  const modelUrl = `${defaults.assetBasePath.replace(/^\//, "")}${surface.model}`;
  const gltf = await new GLTFLoader().loadAsync(modelUrl);
  applyMaterial(gltf.scene, surfaceKey);
  if (surfaceKey === "refer-hero-envelope") {
    scaleEnvelopeSeal(gltf.scene, ENVELOPE_SEAL_SCALE);
  }
  fitAndCenterModel(gltf.scene);
  state.loaded.set(surfaceKey, gltf.scene);
  return gltf.scene.clone(true);
}

function applySurface(surfaceKey, surface) {
  const transform = surface.modelTransform;
  const cameraSpec = surface.camera;
  const flags = FLAGS_BY_SURFACE[surfaceKey];

  pivot.position.set(transform.x, transform.y, 0);
  pivot.scale.setScalar(transform.scale);
  pivot.rotation.set(
    THREE.MathUtils.degToRad(transform.basePitchDegrees || 0),
    THREE.MathUtils.degToRad(transform.baseYawDegrees || 0),
    THREE.MathUtils.degToRad(transform.tiltDegrees || 0),
  );

  camera.setFocalLength(cameraSpec.focalLength);
  camera.position.fromArray(cameraSpec.position);
  camera.lookAt(new THREE.Vector3().fromArray(cameraSpec.target));

  printPass.uniforms.dotScale.value = surface.render.dotScale;
  printPass.uniforms.contrast.value = surface.render.contrast;
  printPass.uniforms.rippleFrequency.value = surface.render.rippleFrequency;
  printPass.uniforms.rippleContrast.value = surface.render.rippleContrast;
  printPass.uniforms.bloomAmount.value = surface.render.bloom;
  printPass.uniforms.chromaAmount.value = surface.render.chromaticAberration;
  printPass.uniforms.sparkleAmount.value = surface.render.sparkle || 0;
  printPass.uniforms.pickLevelsLow.value = surface.render.levelsLow || 0;
  printPass.uniforms.pickLevelsHigh.value = surface.render.levelsHigh || 1;
  printPass.uniforms.pickRippleDepth.value = surface.render.rippleDepth || 0;
  printPass.uniforms.pickRippleSpeed.value = surface.render.rippleSpeed != null ? surface.render.rippleSpeed : 0.62;
  printPass.uniforms.ditherPattern.value = 4;
  printPass.uniforms.invertAmount.value = 0;
  printPass.uniforms.greenTintAmount.value = flags.greenTintAmount;
  printPass.uniforms.envelopeFoldAmount.value = flags.envelopeFoldAmount;
  printPass.uniforms.pickRimAmount.value = flags.pickRimAmount;
  printPass.uniforms.shadowLiftAmount.value = 0;
  if (inviteBounce) inviteBounce.intensity = surfaceKey === "modal-trophy" ? inviteBounceBaseIntensity : 0;
  if (pickBoneRim) pickBoneRim.intensity = surfaceKey === "first-pick-modal" ? 1600 : 0;
  // The shared 3600 key is aimed at the trophy but floods the check disc flat.
  // Kill it entirely for the check so pickBoneRim is the sole directional key
  // → bright lit side, near-black shadow side.
  if (keyLight) keyLight.intensity = surfaceKey === "first-pick-modal" ? 0 : 3600;
}

function moveFrame(surfaceKey) {
  const slot = document.getElementById(SLOT_BY_SURFACE[surfaceKey]);
  if (slot && sceneFrame.parentElement !== slot) slot.appendChild(sceneFrame);
  updateRenderSize();
}

function scheduleFrame() {
  if (!state.animationId && state.visible && !state.offscreen && renderer) {
    state.animationId = requestAnimationFrame(renderFrame);
  }
}

function renderFrame(timeMs) {
  state.animationId = 0;
  if (!renderer || !state.visible || state.offscreen || !state.activeSurface) return;

  const defaults = state.defaults;
  const surface = defaults.surfaces[state.activeSurface];
  const spin = surface.spin || { x: 0, y: 0, z: 0 };
  const transform = surface.modelTransform;
  const elapsed = timeMs / 1000;
  const deltaSeconds = state.lastFrameMs ? Math.min((timeMs - state.lastFrameMs) / 1000, 0.05) : 0.016;
  state.lastFrameMs = timeMs;

  if (!state.reducedMotion) {
    if (state.activeSurface === "modal-trophy") {
      state.modalSpinX += (spin.x || 0) * deltaSeconds;
      state.modalSpinY += ((spin.y || 0) + state.dragBoost) * deltaSeconds;
      state.modalSpinZ += (spin.z || 0) * deltaSeconds;
      state.dragBoost *= Math.exp(-deltaSeconds * TROPHY_DRAG_MOMENTUM_DECAY);
      pivot.rotation.set(
        THREE.MathUtils.degToRad(transform.basePitchDegrees || 0) + state.modalSpinX,
        THREE.MathUtils.degToRad(transform.baseYawDegrees || 0) + state.modalSpinY,
        THREE.MathUtils.degToRad(transform.tiltDegrees || 0) + state.modalSpinZ,
      );
    } else if (state.activeSurface === "first-pick-modal") {
      const swayFrequency = Math.max(0.2, Math.abs(spin.y || 0)) * 0.78;
      const pickSway = Math.sin(elapsed * swayFrequency) * 0.13;
      const pickPitch = Math.sin(elapsed * 0.42 + 0.8) * 0.025;
      pivot.rotation.set(
        THREE.MathUtils.degToRad(transform.basePitchDegrees || 0) + pickPitch,
        THREE.MathUtils.degToRad(transform.baseYawDegrees || 0) + state.pickYawOffset + pickSway,
        THREE.MathUtils.degToRad(transform.tiltDegrees || 0),
      );
    } else if (state.activeSurface === "refer-hero-envelope") {
      const follow = 1 - Math.exp(-deltaSeconds * HERO_HOVER_FOLLOW);
      state.heroHoverX = THREE.MathUtils.lerp(state.heroHoverX, state.heroTargetX, follow);
      state.heroHoverY = THREE.MathUtils.lerp(state.heroHoverY, state.heroTargetY, follow);
      pivot.rotation.set(
        THREE.MathUtils.degToRad(transform.basePitchDegrees || 0) + state.heroHoverX,
        THREE.MathUtils.degToRad(transform.baseYawDegrees || 0) + state.heroHoverY,
        THREE.MathUtils.degToRad(transform.tiltDegrees || 0) + Math.sin(elapsed * 0.45) * 0.035,
      );
    }
  }
  pivot.position.set(transform.x, transform.y + Math.sin(elapsed * 0.7) * FLOAT_AMOUNT, 0);

  printPass.uniforms.time.value = elapsed;
  printPass.uniforms.pickShimmerBoost.value = state.activeSurface === "first-pick-modal" && !state.reducedMotion ? 0.18 : 0;
  composer.render();
  state.animationId = requestAnimationFrame(renderFrame);
}

async function setSurface(surfaceKey) {
  const defaults = await loadDefaults();
  const surface = defaults.surfaces[surfaceKey];
  if (!surface) throw new Error(`Unknown referral 3D surface: ${surfaceKey}`);

  state.activeSurface = surfaceKey;
  state.isDragging = false;
  canvas.classList.remove("is-dragging");
  canvas.classList.toggle("is-draggable", surfaceKey === "modal-trophy");
  state.dragBoost = 0;
  state.heroHoverX = 0;
  state.heroHoverY = 0;
  state.heroTargetX = 0;
  state.heroTargetY = 0;
  state.lastFrameMs = 0;
  state.modalSpinX = 0;
  state.modalSpinY = 0;
  state.modalSpinZ = 0;
  state.pickYawOffset = 0;
  moveFrame(surfaceKey);
  showPoster(surfaceKey, true);

  if (shouldUsePosterOnly(surfaceKey)) {
    canvas.hidden = true;
    setLoader("", false);
    return;
  }

  canvas.hidden = false;
  setupRenderer();
  setLoader(`Loading ${surface.label.toLowerCase()}...`, true);
  applySurface(surfaceKey, surface);

  try {
    const object = await loadSurface(surfaceKey, surface);
    if (state.surfaceObject) pivot.remove(state.surfaceObject);
    state.surfaceObject = object;
    pivot.add(object);
    showPoster(surfaceKey, false);
    setLoader("", false);
    updateRenderSize();
    scheduleFrame();
  } catch (error) {
    console.error(error);
    canvas.hidden = true;
    showPoster(surfaceKey, true);
    setLoader("", false);
  }
}

function surfaceForScreen(screenId) {
  return SURFACE_FOR_SCREEN[screenId] || "modal-trophy";
}

if ("IntersectionObserver" in window && sceneFrame) {
  const observer = new IntersectionObserver((entries) => {
    state.offscreen = !entries.some((entry) => entry.isIntersecting);
    scheduleFrame();
  });
  observer.observe(sceneFrame);
}

function canDragActiveSurface() {
  return state.activeSurface === "modal-trophy";
}

function updateHeroHover(event) {
  if (state.activeSurface !== "refer-hero-envelope" || !sceneFrame) return;
  const rect = sceneFrame.getBoundingClientRect();
  const normalizedX = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
  const normalizedY = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
  state.heroTargetX = THREE.MathUtils.clamp(normalizedY * HERO_HOVER_PITCH, -HERO_HOVER_PITCH, HERO_HOVER_PITCH);
  state.heroTargetY = THREE.MathUtils.clamp(normalizedX * HERO_HOVER_YAW, -HERO_HOVER_YAW, HERO_HOVER_YAW);
}

canvas.addEventListener("pointerdown", (event) => {
  if (!canDragActiveSurface()) return;
  state.isDragging = true;
  state.lastPointerX = event.clientX;
  canvas.classList.add("is-dragging");
  canvas.setPointerCapture(event.pointerId);
  event.preventDefault();
});

canvas.addEventListener("pointermove", (event) => {
  updateHeroHover(event);
  if (!state.isDragging || !canDragActiveSurface()) return;
  const deltaX = event.clientX - state.lastPointerX;
  if (state.activeSurface === "modal-trophy") {
    state.dragBoost = THREE.MathUtils.clamp(
      state.dragBoost + deltaX * TROPHY_DRAG_MOMENTUM_MULTIPLIER,
      -TROPHY_DRAG_MOMENTUM_LIMIT,
      TROPHY_DRAG_MOMENTUM_LIMIT,
    );
  } else if (state.activeSurface === "first-pick-modal") {
    state.pickYawOffset = THREE.MathUtils.clamp(
      state.pickYawOffset + deltaX * PICK_DRAG_YAW_MULTIPLIER,
      -PICK_DRAG_YAW_LIMIT,
      PICK_DRAG_YAW_LIMIT,
    );
  }
  state.lastPointerX = event.clientX;
  event.preventDefault();
});

function endTrophyDrag() {
  state.isDragging = false;
  canvas.classList.remove("is-dragging");
}

canvas.addEventListener("pointerup", endTrophyDrag);
canvas.addEventListener("pointercancel", endTrophyDrag);
canvas.addEventListener("lostpointercapture", endTrophyDrag);
canvas.addEventListener("pointerleave", () => {
  state.heroTargetX = 0;
  state.heroTargetY = 0;
  endTrophyDrag();
});

function applyTune(next = {}) {
  const defaults = state.defaults;
  if (!defaults) return;
  const surface = defaults.surfaces[state.activeSurface];
  if (!surface) return;
  const transform = surface.modelTransform;
  const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : null);

  const pitch = num(next.pitch);
  if (pitch !== null) transform.basePitchDegrees = pitch;
  const yaw = num(next.yaw);
  if (yaw !== null) transform.baseYawDegrees = yaw;
  const roll = num(next.roll);
  if (roll !== null) transform.tiltDegrees = roll;

  const scale = num(next.scale);
  if (scale !== null) {
    transform.scale = scale;
    if (pivot) pivot.scale.setScalar(scale);
  }

  const dotScale = num(next.dotScale);
  if (dotScale !== null && printPass) {
    surface.render.dotScale = dotScale;
    printPass.uniforms.dotScale.value = dotScale;
  }

  const screenAngle = num(next.screenAngle);
  if (screenAngle !== null && printPass) {
    printPass.uniforms.screenAngle.value = screenAngle;
  }
  const screenJitter = num(next.screenJitter);
  if (screenJitter !== null && printPass) {
    printPass.uniforms.screenJitter.value = screenJitter;
  }

  const cameraDistance = num(next.cameraDistance);
  if (cameraDistance !== null && camera) {
    const pos = surface.camera.position;
    camera.position.set(pos[0], pos[1], cameraDistance);
    camera.updateProjectionMatrix();
  }

  scheduleFrame();
}

window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.data?.type !== "longshot:envelope-tune") return;
  applyTune(event.data.settings);
});

// External hover (from the parent page): { x, y } normalized to [-1, 1] over the
// banner, or { reset: true }. Reuses the built-in hero hover-follow so the
// envelope pivots toward the cursor even with pointer-events: none on the iframe.
window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.data?.type !== "longshot:envelope-hover") return;
  const s = event.data.settings;
  if (!s || s.reset) {
    state.heroTargetX = 0;
    state.heroTargetY = 0;
    scheduleFrame();
    return;
  }
  const x = THREE.MathUtils.clamp(Number(s.x) || 0, -1, 1);
  const y = THREE.MathUtils.clamp(Number(s.y) || 0, -1, 1);
  state.heroTargetX = THREE.MathUtils.clamp(y * HERO_HOVER_PITCH, -HERO_HOVER_PITCH, HERO_HOVER_PITCH);
  state.heroTargetY = THREE.MathUtils.clamp(x * HERO_HOVER_YAW, -HERO_HOVER_YAW, HERO_HOVER_YAW);
  scheduleFrame();
});

window.referral3d = {
  setSurface,
  surfaceForScreen,
  applyTune,
};

setSurface(surfaceForScreen(document.body.dataset.screen || "s1"));
