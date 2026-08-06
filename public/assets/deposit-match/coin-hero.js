import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createPrintShader } from "/assets/referral-3d/print-shader.js?v=20260730-exposure-3";

const canvas = document.querySelector("#coin-scene");
const loader = document.querySelector("#coin-loader");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const composition = document.documentElement.dataset.coinMode === "trio" ? "trio" : "single";
const isTrio = composition === "trio";
canvas.setAttribute(
  "aria-label",
  isTrio ? "Three reflective Longshot deposit-match coins" : "Reflective Longshot deposit-match coin",
);

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5;
renderer.setClearColor(0xff00ff, 1);

const scene = new THREE.Scene();
scene.background = null;
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
camera.position.set(0, 0, isTrio ? 4.1 : 3.15);
const lightingRig = new THREE.Group();
lightingRig.rotation.order = "YXZ";
scene.add(lightingRig);

const environmentGenerator = new THREE.PMREMGenerator(renderer);
// Blur the environment map (higher sigma) so the coin reflects a soft, diffuse
// gradient of the room rather than a hard bright hotspot on the right.
scene.environment = environmentGenerator.fromScene(new RoomEnvironment(), 1.4).texture;
environmentGenerator.dispose();

const keyLight = new THREE.SpotLight(0xffffff, 3600, 15, Math.PI * 0.095, 0.32, 2.2);
keyLight.position.set(-4.8, 7.9, 6.4);
keyLight.target.position.set(-0.28, 0.72, 0.08);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.00015;
lightingRig.add(keyLight, keyLight.target);

const hardRim = new THREE.SpotLight(0xffffff, 520, 18, Math.PI * 0.065, 0.28, 2);
hardRim.position.set(5.8, 3.9, -5.8);
hardRim.target.position.set(0.12, 0.78, 0);
lightingRig.add(hardRim, hardRim.target);

const stripGlint = new THREE.SpotLight(0xffffff, 430, 12, Math.PI * 0.048, 0.22, 2.1);
stripGlint.position.set(-1.6, 3.9, 5.3);
stripGlint.target.position.set(0.42, 0.82, 0);
lightingRig.add(stripGlint, stripGlint.target);

const lipGlint = new THREE.SpotLight(0xffffff, 320, 10, Math.PI * 0.042, 0.2, 2.1);
lipGlint.position.set(3.2, 2.7, 4.8);
lipGlint.target.position.set(0.58, 0.92, -0.08);
lightingRig.add(lipGlint, lipGlint.target);

const topRimGlint = new THREE.SpotLight(0xf9f3df, 520, 7, Math.PI * 0.034, 0.24, 2.25);
topRimGlint.position.set(-0.72, 3.35, 4.6);
topRimGlint.target.position.set(-0.08, 1.18, 0.04);
lightingRig.add(topRimGlint, topRimGlint.target);

const logoRake = new THREE.SpotLight(0xffffff, 1800, 9, Math.PI * 0.085, 0.18, 2.1);
logoRake.position.set(-4.2, 0.25, 1.7);
logoRake.target.position.set(0.18, 0.02, 0);
logoRake.castShadow = true;
logoRake.shadow.mapSize.set(1024, 1024);
logoRake.shadow.bias = -0.00012;
lightingRig.add(logoRake, logoRake.target);

const greenBounce = new THREE.SpotLight(0x006d59, 3000, 11, Math.PI * 0.22, 0.45, 1.9);
greenBounce.position.set(2.7, -2.45, 5.2);
greenBounce.target.position.set(0.72, -0.78, 0.05);
lightingRig.add(greenBounce, greenBounce.target);

const greenRim = new THREE.SpotLight(0x00a884, 980, 9, Math.PI * 0.075, 0.2, 2.1);
greenRim.position.set(4.4, -0.35, 1.8);
greenRim.target.position.set(-0.12, 0.04, 0);
lightingRig.add(greenRim, greenRim.target);

const softFill = new THREE.DirectionalLight(0xb9c1bd, 0.045);
softFill.position.set(4, 5, 5);
lightingRig.add(softFill, softFill.target);
scene.add(new THREE.AmbientLight(0xffffff, 0.004));

const pivot = new THREE.Group();
scene.add(pivot);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const coinPrintShader = createPrintShader({ pixelRatio: renderer.getPixelRatio() });
coinPrintShader.fragmentShader = coinPrintShader.fragmentShader
  .replace(
    "vec4 baseSample = texture2D(tDiffuse, vUv);",
    `vec4 baseSample = texture2D(tDiffuse, vUv);
        float canvasKeyAlpha = smoothstep(
          0.04,
          0.30,
          distance(baseSample.rgb, vec3(1.0, 0.0, 1.0))
        );`,
  )
  .replace(
    "gl_FragColor = vec4(outColor, alpha);",
    "gl_FragColor = vec4(outColor, alpha * canvasKeyAlpha);",
  );

const printPass = new ShaderPass(coinPrintShader);
printPass.material.transparent = true;
printPass.material.blending = THREE.NoBlending;
printPass.uniforms.dotScale.value = 1.7;
printPass.uniforms.screenAngle.value = 1.28;
printPass.uniforms.screenJitter.value = 0.04;
printPass.uniforms.ditherAmount.value = 1;
printPass.uniforms.contrast.value = 1.2;
printPass.uniforms.rippleFrequency.value = 1.55;
printPass.uniforms.rippleContrast.value = 0.7;
printPass.uniforms.bloomAmount.value = 0.2;
printPass.uniforms.chromaAmount.value = 0.21;
printPass.uniforms.ditherPattern.value = 4;
printPass.uniforms.greenTintAmount.value = 1;
printPass.uniforms.envelopeFoldAmount.value = 0;
printPass.uniforms.pickRimAmount.value = 0;
printPass.uniforms.shadowLiftAmount.value = 0;
printPass.uniforms.detailAmount.value = 3.4;
composer.addPass(printPass);

const whiteLights = [
  [keyLight, 3600],
  [hardRim, 520],
  [stripGlint, 430],
  [lipGlint, 320],
  [topRimGlint, 520],
  [logoRake, 2900],
  [softFill, 0.045],
];
const greenLights = [
  [greenBounce, 3400],
  [greenRim, 1650],
];
// Accent "glint" lights that produce the sharp specular sparkles on the mirror
// face — scaled independently so a hotspot can be killed without dimming the
// main key/fill modeling lights.
const glintLights = new Set([hardRim, stripGlint, lipGlint, topRimGlint]);
const coinInstances = [];
const lightingSettings = {
  // Defaults chosen to reproduce the banner coin's shipped look so that
  // applyLighting() on init is a visual no-op — but leaves the rig in a
  // known, tunable state (azimuth/elevation rotate the whole light rig).
  azimuth: isTrio ? 27 : -180,
  elevation: isTrio ? 9 : 23,
  intensity: isTrio ? 1.13 : 1.33,
  contrast: isTrio ? 1.06 : 1,
  greenRim: 0.03,
  ditherAmount: 1,
  // Banner (single) values dialed in via the live tuner; trio keeps its own.
  dotSize: isTrio ? 2.4 : 1.7,
  glintScale: 1.56,
  horizontalSpread: 1,
  verticalSpacing: 1.12,
  tiltX: -0.2,
  tiltY: -0.24,
  coinScale: 1,
};

// Metal surface + tone. envReflection is the dominant "how bright is the plane"
// lever: a metal reflects the environment map, so lowering it drops the face to
// near-black and lets the spotlights carve out the highlights (dark-chrome look).
let coinMaterial = null;
let coinLogoMaterial = null;
const materialSettings = {
  // Banner (single) coin: values dialed in via the live tuner. The trio keeps
  // its own separately-tuned look.
  envReflection: isTrio ? 0.56 : 0.33,
  roughness: 0.09,
  exposure: isTrio ? 0.96 : 0.61,
  logoReflection: isTrio ? 1.71 : 2.11,
  logoRoughness: isTrio ? 0.32 : 0.37,
  environment: isTrio ? 0.19 : 0.06,
  // Degrees to spin the reflected room around vertical — moves the broad
  // reflection highlight left/right around the coin without touching the lights.
  envRotation: isTrio ? 0 : -51,
};

function applyMaterial(next = {}) {
  materialSettings.envReflection = clampNumber(next.envReflection, 0, 3, materialSettings.envReflection);
  materialSettings.roughness = clampNumber(next.roughness, 0.02, 1, materialSettings.roughness);
  materialSettings.exposure = clampNumber(next.exposure, 0.3, 2.5, materialSettings.exposure);
  materialSettings.logoReflection = clampNumber(next.logoReflection, 0, 3, materialSettings.logoReflection);
  materialSettings.logoRoughness = clampNumber(next.logoRoughness, 0.02, 1, materialSettings.logoRoughness);
  materialSettings.environment = clampNumber(next.environment, 0, 2, materialSettings.environment);
  materialSettings.envRotation = clampNumber(next.envRotation, -180, 180, materialSettings.envRotation);
  // Scene-wide HDRI reflection strength — kills the environment-map blobs that
  // per-material envMapIntensity can't (also governs the clearcoat reflection).
  scene.environmentIntensity = materialSettings.environment;
  // Spin the reflected room so the broad highlight can be aimed off the coin's
  // right edge without moving the spotlight rig (r163+ Scene.environmentRotation).
  scene.environmentRotation.set(0, THREE.MathUtils.degToRad(materialSettings.envRotation), 0);
  if (coinMaterial) {
    coinMaterial.envMapIntensity = materialSettings.envReflection;
    coinMaterial.roughness = materialSettings.roughness;
    coinMaterial.needsUpdate = true;
  }
  if (coinLogoMaterial) {
    coinLogoMaterial.envMapIntensity = materialSettings.logoReflection;
    coinLogoMaterial.roughness = materialSettings.logoRoughness;
    coinLogoMaterial.needsUpdate = true;
  }
  // Tone mapping is not applied inside the EffectComposer pipeline, so drive
  // exposure as a luminance multiplier in the print shader instead.
  printPass.uniforms.exposure.value = materialSettings.exposure;
  renderer.toneMappingExposure = materialSettings.exposure;
}

function applyCoinSpacing() {
  if (!isTrio) return;
  coinInstances.forEach((instance) => {
    instance.group.position.set(
      instance.basePosition.x * lightingSettings.horizontalSpread,
      instance.basePosition.y * lightingSettings.verticalSpacing,
      instance.basePosition.z,
    );
  });
}

function clampNumber(value, min, max, fallback) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? THREE.MathUtils.clamp(numeric, min, max) : fallback;
}

function applyLighting(next = {}) {
  lightingSettings.azimuth = clampNumber(next.azimuth, -180, 180, lightingSettings.azimuth);
  lightingSettings.elevation = clampNumber(next.elevation, -45, 45, lightingSettings.elevation);
  lightingSettings.intensity = clampNumber(next.intensity, 0.35, 1.8, lightingSettings.intensity);
  lightingSettings.contrast = clampNumber(next.contrast, 0.8, 2.2, lightingSettings.contrast);
  lightingSettings.greenRim = clampNumber(next.greenRim, 0, 1.5, lightingSettings.greenRim);
  lightingSettings.ditherAmount = clampNumber(next.ditherAmount, 0, 1, lightingSettings.ditherAmount);
  lightingSettings.dotSize = clampNumber(next.dotSize, 0.75, 3, lightingSettings.dotSize);
  lightingSettings.horizontalSpread = clampNumber(
    next.horizontalSpread,
    0.75,
    1.5,
    lightingSettings.horizontalSpread,
  );
  lightingSettings.verticalSpacing = clampNumber(
    next.verticalSpacing,
    0.75,
    1.5,
    lightingSettings.verticalSpacing,
  );
  lightingSettings.tiltX = clampNumber(next.tiltX, -1.2, 1.2, lightingSettings.tiltX);
  lightingSettings.tiltY = clampNumber(next.tiltY, -1.2, 1.2, lightingSettings.tiltY);
  lightingSettings.coinScale = clampNumber(next.coinScale, 0.4, 2.5, lightingSettings.coinScale);
  lightingSettings.glintScale = clampNumber(next.glintScale, 0, 2, lightingSettings.glintScale);
  pivot.scale.setScalar(lightingSettings.coinScale);

  lightingRig.rotation.y = THREE.MathUtils.degToRad(lightingSettings.azimuth);
  lightingRig.rotation.x = THREE.MathUtils.degToRad(lightingSettings.elevation);
  whiteLights.forEach(([light, baseIntensity]) => {
    const glint = glintLights.has(light) ? lightingSettings.glintScale : 1;
    light.intensity = baseIntensity * lightingSettings.intensity * glint;
  });
  greenLights.forEach(([light, baseIntensity]) => {
    light.intensity = baseIntensity * lightingSettings.intensity * lightingSettings.greenRim;
  });
  printPass.uniforms.contrast.value = lightingSettings.contrast;
  printPass.uniforms.greenTintAmount.value = Math.min(1, lightingSettings.greenRim * 0.75);
  printPass.uniforms.ditherAmount.value = lightingSettings.ditherAmount;
  printPass.uniforms.dotScale.value = lightingSettings.dotSize;
  applyCoinSpacing();
}

window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.data?.type !== "longshot:coin-lighting") return;
  applyLighting(event.data.settings);
});

// Pose-only channel (tilt / scale / dot size) that never re-applies lighting,
// so a tuner can nudge orientation without shifting the shipped light rig.
function applyPose(next = {}) {
  lightingSettings.tiltX = clampNumber(next.tiltX, -1.2, 1.2, lightingSettings.tiltX);
  lightingSettings.tiltY = clampNumber(next.tiltY, -1.2, 1.2, lightingSettings.tiltY);
  lightingSettings.coinScale = clampNumber(next.coinScale, 0.4, 2.5, lightingSettings.coinScale);
  pivot.scale.setScalar(lightingSettings.coinScale);
  if (next.dotSize !== undefined) {
    lightingSettings.dotSize = clampNumber(next.dotSize, 0.75, 3, lightingSettings.dotSize);
    printPass.uniforms.dotScale.value = lightingSettings.dotSize;
  }
  if (next.screenAngle !== undefined) {
    printPass.uniforms.screenAngle.value = clampNumber(next.screenAngle, -1.6, 1.6, printPass.uniforms.screenAngle.value);
  }
  if (next.screenJitter !== undefined) {
    printPass.uniforms.screenJitter.value = clampNumber(next.screenJitter, 0, 1, printPass.uniforms.screenJitter.value);
  }
  if (next.bloom !== undefined) {
    printPass.uniforms.bloomAmount.value = clampNumber(next.bloom, 0, 0.6, printPass.uniforms.bloomAmount.value);
  }
}

window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.data?.type !== "longshot:coin-pose") return;
  applyPose(event.data.settings);
});

window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.data?.type !== "longshot:coin-material") return;
  applyMaterial(event.data.settings);
});

applyLighting();

let coin = null;
let frame = 0;
const clock = new THREE.Clock();
const hoverTilt = new THREE.Vector2();

function updateHoverTilt(event) {
  const bounds = canvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  const y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
  hoverTilt.set(-y * 0.075, x * 0.105);
}

function clearHoverTilt() {
  hoverTilt.set(0, 0);
}

// External hover (from the parent page): { x, y } normalized to [-1, 1] over the
// banner, or { reset: true } to settle back to rest. Lets the coin follow the
// cursor across the whole banner even though the iframe has pointer-events: none.
window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.data?.type !== "longshot:coin-hover") return;
  const s = event.data.settings;
  if (!s || s.reset) {
    clearHoverTilt();
    return;
  }
  const x = clampNumber(s.x, -1, 1, 0);
  const y = clampNumber(s.y, -1, 1, 0);
  hoverTilt.set(-y * 0.075, x * 0.105);
});

function resize() {
  const width = Math.max(1, canvas.clientWidth);
  const height = Math.max(1, canvas.clientHeight);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height, false);
  composer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  printPass.uniforms.resolution.value.set(width, height);
  printPass.uniforms.pixelRatio.value = renderer.getPixelRatio();
}

function render() {
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  if (coin) {
    const idleOrbit = reduceMotion.matches ? 0 : Math.sin(elapsed * 0.18) * 0.025;
    const targetX = lightingSettings.tiltX + (reduceMotion.matches ? 0 : hoverTilt.x);
    const targetY = lightingSettings.tiltY + (reduceMotion.matches ? 0 : idleOrbit + hoverTilt.y);
    pivot.rotation.x = THREE.MathUtils.damp(pivot.rotation.x, targetX, 7, delta);
    pivot.rotation.y = THREE.MathUtils.damp(pivot.rotation.y, targetY, 7, delta);
    pivot.rotation.z = THREE.MathUtils.damp(pivot.rotation.z, 0, 7, delta);
    pivot.position.y = 0;
    if (isTrio && !reduceMotion.matches) {
      coinInstances.forEach((instance) => {
        const orbit = Math.sin(elapsed * 0.16 + instance.phase) * 0.035;
        const pitch = Math.cos(elapsed * 0.13 + instance.phase) * 0.018;
        instance.group.rotation.x = THREE.MathUtils.damp(
          instance.group.rotation.x,
          instance.rotation.x + pitch,
          5,
          delta,
        );
        instance.group.rotation.y = THREE.MathUtils.damp(
          instance.group.rotation.y,
          instance.rotation.y + orbit,
          5,
          delta,
        );
      });
    }
  }
  printPass.uniforms.time.value = 0;
  composer.render();
  frame = window.requestAnimationFrame(render);
}

new GLTFLoader().load(
  "/assets/deposit-match/coin.glb?v=20260729-1241",
  (gltf) => {
    const sourceCoin = gltf.scene;
    sourceCoin.rotation.x = Math.PI / 2;

    const material = new THREE.MeshPhysicalMaterial({
      color: 0xdedad0,
      metalness: 1,
      roughness: 0.17,
      clearcoat: 0.7,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.5,
      side: THREE.DoubleSide,
    });
    coinMaterial = material;

    // The logo gets its own material so it can read as a distinct finish
    // (matte relief) against the polished field instead of vanishing into it.
    const logoMaterial = material.clone();
    coinLogoMaterial = logoMaterial;
    applyMaterial();

    sourceCoin.traverse((child) => {
      if (!child.isMesh) return;
      child.geometry.computeVertexNormals();
      const isLogo = child.name.toLowerCase().includes("logo");
      child.material = isLogo ? logoMaterial : material;
      if (isLogo) {
        child.position.y += 0.045;
      }
      child.castShadow = true;
      child.receiveShadow = true;
    });

    const bounds = new THREE.Box3().setFromObject(sourceCoin);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const largestDimension = Math.max(size.x, size.y, size.z);
    const scale = largestDimension > 0 ? 1.78 / largestDimension : 1;
    sourceCoin.position.sub(center);
    sourceCoin.scale.set(scale, scale, -scale);

    const layouts = isTrio
      ? [
          { position: [-0.52, -0.58, 0.08], scale: 0.62, rotation: [0.18, -0.32, -0.26], phase: 0.3 },
          { position: [0.47, 0.05, -0.08], scale: 0.52, rotation: [-0.28, 0.42, 0.18], phase: 2.4 },
          { position: [-0.22, 0.72, -0.16], scale: 0.42, rotation: [0.35, -0.48, -0.15], phase: 4.5 },
        ]
      : [
          { position: [0, 0, 0], scale: 1, rotation: [0, 0, 0], phase: 0 },
        ];

    layouts.forEach((layout, index) => {
      const group = new THREE.Group();
      const instance = index === 0 ? sourceCoin : sourceCoin.clone(true);
      group.position.set(...layout.position);
      group.scale.setScalar(layout.scale);
      group.rotation.set(...layout.rotation);
      group.add(instance);
      pivot.add(group);
      coinInstances.push({
        group,
        basePosition: new THREE.Vector3(...layout.position),
        rotation: new THREE.Euler(...layout.rotation),
        phase: layout.phase,
      });
    });

    applyCoinSpacing();

    coin = sourceCoin;
    loader.classList.add("is-hidden");
  },
  undefined,
  () => loader.setAttribute("aria-label", "Deposit-match coin unavailable"),
);

resize();
// Apply the lighting rig once up front so its state is deterministic and can
// be driven live (previously the rig defaults were never applied on load).
applyLighting();
canvas.addEventListener("pointermove", updateHoverTilt, { passive: true });
canvas.addEventListener("pointerleave", clearHoverTilt, { passive: true });
window.addEventListener("resize", resize, { passive: true });
window.addEventListener("pagehide", () => window.cancelAnimationFrame(frame), { once: true });
render();
