import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

// Copy PrintShader from filter-source/current-prototype-main.js.
// Search that file for: const PrintShader = {
import { PrintShader } from "./your-local-print-shader";

const SURFACE_SHADER_FLAGS = {
  "modal-trophy": {
    greenTintAmount: 1,
    envelopeFoldAmount: 0,
    pickRimAmount: 0,
  },
  "refer-hero-envelope": {
    greenTintAmount: 0,
    envelopeFoldAmount: 1,
    pickRimAmount: 0,
  },
  "first-pick-modal": {
    greenTintAmount: 0,
    envelopeFoldAmount: 0,
    pickRimAmount: 1,
  },
};

export async function mountReferral3d({
  canvas,
  surfaceKey,
  defaultsUrl = "/assets/referral-3d/surface-defaults.json",
  modelBaseUrl = "/assets/referral-3d/models/",
}) {
  const defaults = await fetch(defaultsUrl).then((response) => response.json());
  const surface = defaults.surfaces[surfaceKey];
  const flags = SURFACE_SHADER_FLAGS[surfaceKey];

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.setFocalLength(surface.camera.focalLength);
  camera.position.fromArray(surface.camera.position);

  const pivot = new THREE.Group();
  pivot.position.set(surface.modelTransform.x, surface.modelTransform.y, 0);
  pivot.rotation.set(
    THREE.MathUtils.degToRad(surface.modelTransform.basePitchDegrees),
    THREE.MathUtils.degToRad(surface.modelTransform.baseYawDegrees),
    THREE.MathUtils.degToRad(surface.modelTransform.tiltDegrees),
  );
  pivot.scale.setScalar(surface.modelTransform.scale);
  scene.add(pivot);

  const gltf = await new GLTFLoader().loadAsync(`${modelBaseUrl}${surface.model}`);
  pivot.add(gltf.scene);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const printPass = new ShaderPass(PrintShader);
  printPass.uniforms.dotScale.value = surface.render.dotScale;
  printPass.uniforms.contrast.value = surface.render.contrast;
  printPass.uniforms.rippleFrequency.value = surface.render.rippleFrequency;
  printPass.uniforms.rippleContrast.value = surface.render.rippleContrast;
  printPass.uniforms.ditherPattern.value = 4;
  printPass.uniforms.bloomAmount.value = surface.render.bloom;
  printPass.uniforms.chromaAmount.value = surface.render.chromaticAberration;
  printPass.uniforms.greenTintAmount.value = flags.greenTintAmount;
  printPass.uniforms.envelopeFoldAmount.value = flags.envelopeFoldAmount;
  printPass.uniforms.pickRimAmount.value = flags.pickRimAmount;
  composer.addPass(printPass);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    renderer.setSize(width, height, false);
    composer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    printPass.uniforms.resolution.value.set(width, height);
    printPass.uniforms.pixelRatio.value = renderer.getPixelRatio();
  }

  function frame(timeMs) {
    printPass.uniforms.time.value = timeMs / 1000;
    composer.render();
    requestAnimationFrame(frame);
  }

  resize();
  requestAnimationFrame(frame);

  return { renderer, scene, camera, pivot, composer, printPass, resize };
}
