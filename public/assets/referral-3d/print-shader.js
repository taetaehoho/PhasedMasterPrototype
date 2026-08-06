import * as THREE from "three";

export function createPrintShader({ width = 1, height = 1, pixelRatio = 1 } = {}) {
  return {
    uniforms: {
      tDiffuse: { value: null },
      resolution: { value: new THREE.Vector2(width, height) },
      pixelRatio: { value: pixelRatio },
      dotScale: { value: 1.75 },
      screenAngle: { value: 0.26 },
      screenJitter: { value: 0.12 },
      exposure: { value: 1 },
      ditherAmount: { value: 1 },
      contrast: { value: 1.2 },
      rippleFrequency: { value: 1.55 },
      rippleContrast: { value: 0.7 },
      ditherPattern: { value: 4 },
      pointer: { value: new THREE.Vector2(-1000, -1000) },
      pointerStrength: { value: 0 },
      grain: { value: 0.08 },
      time: { value: 0 },
      bloomAmount: { value: 0.18 },
      chromaAmount: { value: 0.21 },
      greenTintAmount: { value: 1 },
      shadowLiftAmount: { value: 0 },
      detailAmount: { value: 0 },
      pickRimAmount: { value: 0 },
      pickShimmerBoost: { value: 0 },
      sparkleAmount: { value: 0 },
      pickLevelsLow: { value: 0.0 },
      pickLevelsHigh: { value: 1.0 },
      pickRippleDepth: { value: 0.0 },
      pickRippleSpeed: { value: 0.62 },
      envelopeFoldAmount: { value: 0 },
      invertAmount: { value: 0 },
      ink: { value: new THREE.Color(0x111215) },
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
      uniform float screenAngle;
      uniform float screenJitter;
      uniform float exposure;
      uniform float ditherAmount;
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
      uniform float detailAmount;
      uniform float pickRimAmount;
      uniform float pickShimmerBoost;
      uniform float sparkleAmount;
      uniform float pickLevelsLow;
      uniform float pickLevelsHigh;
      uniform float pickRippleDepth;
      uniform float pickRippleSpeed;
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
        // Rotate the halftone screen off-axis so the dots read as a printed
        // grain instead of a horizontal/vertical screen-door grid.
        vec2 rp = rotate2d(p, screenAngle) * 0.66;
        vec2 cellId = floor(rp);
        // Per-cell jitter nudges each dot off the perfect lattice for a more
        // organic, hand-printed scatter (0 = perfectly regular).
        vec2 jitter = (vec2(hash12(cellId), hash12(cellId + 17.3)) - 0.5) * screenJitter;
        vec2 cell = fract(rp) - 0.5 + jitter;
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
        vec2 detailTexel = 1.0 / resolution;
        float detailAverage = (
          adjustedLuma(texture2D(tDiffuse, clamp(vUv + vec2(detailTexel.x, 0.0), vec2(0.001), vec2(0.999))).rgb)
          + adjustedLuma(texture2D(tDiffuse, clamp(vUv - vec2(detailTexel.x, 0.0), vec2(0.001), vec2(0.999))).rgb)
          + adjustedLuma(texture2D(tDiffuse, clamp(vUv + vec2(0.0, detailTexel.y), vec2(0.001), vec2(0.999))).rgb)
          + adjustedLuma(texture2D(tDiffuse, clamp(vUv - vec2(0.0, detailTexel.y), vec2(0.001), vec2(0.999))).rgb)
        ) * 0.25;
        lum = clamp(lum + (lum - detailAverage) * detailAmount, 0.0, 1.0);
        lum = clamp(lum * exposure, 0.0, 1.0);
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
        float pickShimmer = pickObject
          * shimmerPulse
          * smoothstep(0.12, 0.70, lum)
          * (0.42 + 0.58 * smoothstep(0.02, 0.52, pickOuterRim));
        pickShimmer = clamp(pickShimmer * rippleStrength * (0.68 + pickShimmerBoost * 1.20), 0.0, 1.0);
        texturedLum = clamp(texturedLum - pickShimmer * (0.075 + pickShimmerBoost * 0.035), 0.0, 1.0);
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
        texturedLum = clamp(texturedLum - pickDirectionalShadow * 0.62 - pickSurfaceBite * 0.52, 0.0, 1.0);
        texturedLum = clamp(texturedLum - pickContrastBoost * pickBroadShadow * 0.20 + pickContrastBoost * pickBroadLight * 0.18, 0.0, 1.0);
        texturedLum = clamp((texturedLum - 0.5) * (1.0 + pickContrastBoost * 3.55) + 0.5, 0.0, 1.0);
        // Diagonal looping ripple (check only): a moving diagonal sine wave drives the
        // halftone so bright/dark bands sweep across the disc and loop over time. The disc
        // is flat and can't be shaded by 3D light, so the range is painted in 2D here.
        // Depth (band strength) and frequency (band count) are tunable via surface-defaults.json.
        // Use the raw frequency (not the 0.18-clamped rippleFreq) so frequency 0 gives a
        // perfectly uniform whole-disc pulse rather than a residual diagonal band.
        float pickRippleWave = 0.5 + 0.5 * sin((shimmerAxis * rippleFrequency - time * pickRippleSpeed) * 6.2831853);
        texturedLum = clamp(texturedLum + (pickRippleWave - 0.5) * pickRippleDepth * pickObject, 0.0, 1.0);
        // Levels crush (check only): remap [low, high] -> [0, 1] so values below the
        // black point go to pure ink and above the white point blow to paper. Driven
        // from surface-defaults.json so the black/white points are tunable live.
        float pickLeveled = clamp((texturedLum - pickLevelsLow) / max(pickLevelsHigh - pickLevelsLow, 0.001), 0.0, 1.0);
        texturedLum = mix(texturedLum, pickLeveled, pickObject);
        float bit = ditherBit(pixel, texturedLum, paperNoise);
        bit = mix(texturedLum, bit, clamp(ditherAmount, 0.0, 1.0));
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
        float reflectiveGreenFactor = 1.0 - envelopeFoldAmount;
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
        // Sparkle: lift the brightest lit dots (~top 5% by luminance) toward white.
        // Spatial hash scatters the glints so it reads sparkly, not as a bright blob.
        float sparkleField = smoothstep(0.93, 1.0, lum) * bit * (1.0 - backgroundMatch);
        float sparkleGlint = clamp(sparkleField * (0.6 + 0.4 * hash12(floor(pixel * 0.5) + 4.7)) * sparkleAmount, 0.0, 1.0);
        outColor = mix(outColor, vec3(1.0), sparkleGlint * (1.0 - invertAmount));
        float alpha = mix(1.0, 0.0, backgroundMatch * (1.0 - invertAmount));
        gl_FragColor = vec4(outColor, alpha);
      }
    `,
  };
}
