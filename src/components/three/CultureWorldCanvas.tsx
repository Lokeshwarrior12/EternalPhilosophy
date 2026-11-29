import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { ThemeId } from '../../themes/themes';
import { THEMES } from '../../themes/themes';
import { useAppStore } from '../../store/useAppStore';
import { QUALITY_BUDGETS } from '../../themes/tokens';
import { detectSoftwareGl, hasWebGlSupport, useReducedMotion } from '../../hooks/useDeviceCapabilities';
import { StaticScenePoster } from './StaticScenePoster';
import {
  CLEAN_WORLD_IMAGE_URLS,
  createAtmosphereBackdropMesh,
  createBrushedMetalRoughnessTexture,
  createEngravedBandTexture,
  createGlowParticleTexture,
  createGroundShadowTexture,
  createRadialVignetteAlphaTexture,
  createStoneVeiningTexture,
  createStudioEnvironment,
  type TrackFn,
} from './sceneMaterials';

export type HeroSceneKind =
  | Exclude<ThemeId, 'cosmos'>
  | 'armillary'
  | 'flame-lotus'
  | 'atom'
  | 'polyhedra'
  | 'monolith'
  | 'scrolls'
  | 'neural'
  | 'scales'
  | 'circuit'
  | 'earth-weave'
  | 'organic-flow'
  | 'academy';

interface CultureWorldCanvasProps {
  kind: HeroSceneKind;
  themeId: ThemeId;
  accentColor?: string;
}

export function CultureWorldCanvas({
  kind,
  themeId,
  accentColor,
}: CultureWorldCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const qualityTier = useAppStore((s) => s.qualityTier);
  const canUseWebGl = !reducedMotion && hasWebGlSupport();

  useEffect(() => {
    if (!canUseWebGl) return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const budget = QUALITY_BUDGETS[isSoftwareGl ? 'low' : qualityTier];
    const theme = THEMES[themeId];
    const accentHex = accentColor ?? theme.palette.accent;

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 700;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme.palette.bg);
    scene.fog = new THREE.FogExp2(theme.palette.bg, theme.isLight ? 0.005 : 0.016);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 140);
    camera.position.set(0, 2.1, 13.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, budget.dprMax));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme.isLight ? 1.08 : 1.24;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];
    const track: TrackFn = (item) => {
      disposables.push(item);
      return item;
    };

    // PBR Environment Map reflections for stone, ceramic, bronze, gold & glass
    createStudioEnvironment(renderer, scene, track, theme.isLight ? 0.8 : 0.96);

    // Three-point architectural/museum lighting rig
    const hemi = new THREE.HemisphereLight(
      theme.isLight ? 0xfff8ea : 0xdbe3ff,
      theme.isLight ? 0x8e7d63 : 0x1b132b,
      theme.isLight ? 1.15 : 0.95
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(
      new THREE.Color(theme.isLight ? '#FFF1D4' : accentHex),
      theme.isLight ? 2.35 : 2.85
    );
    keyLight.position.set(9, 13, 10);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(
      new THREE.Color(theme.palette.accent2),
      theme.isLight ? 0.95 : 1.3
    );
    fillLight.position.set(-9, 5, 6);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(
      new THREE.Color(theme.palette.accent2),
      20,
      48
    );
    rimLight.position.set(-7, 4.5, -6);
    scene.add(rimLight);

    // Depth-layered atmospheric backdrop artwork behind focal sculpture
    const backdropImageUrl =
      kind === 'monolith' || kind === 'scales'
        ? CLEAN_WORLD_IMAGE_URLS['rome-art']
        : CLEAN_WORLD_IMAGE_URLS[themeId];
    const backdropOpacity = themeId === 'cosmos' ? 0.48 : theme.isLight ? 0.66 : 0.8;

    const backdropRig = createAtmosphereBackdropMesh({
      themeId,
      imageUrl: backdropImageUrl,
      opacity: backdropOpacity,
      width: 38,
      height: 24,
      zDepth: -11,
      yOffset: 0.35,
      tintHex: theme.isLight ? '#F3ECE0' : '#FFFFFF',
      renderer,
      track,
      onTextureReady: () => {
        renderer.render(scene, camera);
      },
    });
    scene.add(backdropRig.group);

    // Procedural PBR textures
    const brushedRoughness = createBrushedMetalRoughnessTexture(track);
    const engravedTex = createEngravedBandTexture(track, accentHex, '#3D2708');
    const stoneTex = createStoneVeiningTexture(
      track,
      theme.isLight ? '#DDD2BE' : kind === 'egypt' ? '#C9A970' : '#CFC5B3',
      theme.isLight ? '#826F53' : '#6B5535'
    );
    const glowTex = createGlowParticleTexture(track);
    const shadowTex = createGroundShadowTexture(track, theme.isLight ? '#5C5242' : '#020307');
    const radialAlphaTex = createRadialVignetteAlphaTexture(track);

    const accentColorObj = new THREE.Color(accentHex);
    const accent2ColorObj = new THREE.Color(theme.palette.accent2);

    const primaryMat = track(
      new THREE.MeshStandardMaterial({
        color: accentColorObj,
        roughnessMap: brushedRoughness,
        emissive: accentColorObj,
        emissiveIntensity: theme.isLight ? 0.14 : 0.28,
        metalness: 0.86,
        roughness: 0.26,
      })
    );

    const engravedMat = track(
      new THREE.MeshStandardMaterial({
        color: accentColorObj,
        map: engravedTex,
        roughnessMap: brushedRoughness,
        metalness: 0.88,
        roughness: 0.28,
        emissive: accentColorObj,
        emissiveIntensity: 0.2,
      })
    );

    const secondaryMat = track(
      new THREE.MeshStandardMaterial({
        color: theme.isLight ? 0xf7f2e8 : accent2ColorObj,
        roughnessMap: brushedRoughness,
        emissive: theme.isLight ? 0x2f6da8 : accent2ColorObj,
        emissiveIntensity: theme.isLight ? 0.05 : 0.2,
        metalness: theme.isLight ? 0.12 : 0.72,
        roughness: theme.isLight ? 0.48 : 0.28,
      })
    );

    const stoneMat = track(
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        roughness: 0.72,
        metalness: 0.05,
      })
    );

    const crystalMat = track(
      new THREE.MeshPhysicalMaterial({
        color: accent2ColorObj,
        roughness: 0.08,
        metalness: 0.0,
        ior: 1.5,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        transparent: true,
        opacity: isSoftwareGl ? 0.42 : 0.92,
        transmission: isSoftwareGl ? 0 : 0.76,
        thickness: 1.1,
      })
    );

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Helper for grounded contact shadow disc
    const addContactShadow = (y = -2.25, radius = 5.4) => {
      const shadowMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(radius * 2, radius * 2)),
        track(
          new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            opacity: theme.isLight ? 0.42 : 0.65,
            depthWrite: false,
          })
        )
      );
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = y;
      rootGroup.add(shadowMesh);
    };

    // Soft floating atmospheric dust motes (or sakura petals for Japan)
    const particleCount = isSoftwareGl ? 65 : Math.max(85, Math.round(210 * budget.particleFactor));
    const pPositions = new Float32Array(particleCount * 3);
    const pMeta: { angle: number; radius: number; y: number; speed: number }[] = [];
    for (let i = 0; i < particleCount; i++) {
      const angle = i * 2.39996;
      const radius = 3.1 + (i % 12) * 0.68;
      const y = ((i % 17) - 8) * 0.62;
      pMeta.push({ angle, radius, y, speed: 0.16 + (i % 5) * 0.07 });
      pPositions[i * 3] = Math.cos(angle) * radius;
      pPositions[i * 3 + 1] = y;
      pPositions[i * 3 + 2] = Math.sin(angle) * radius;
    }

    const pBufferGeo = track(new THREE.BufferGeometry());
    const pPosAttr = new THREE.BufferAttribute(pPositions, 3);
    pBufferGeo.setAttribute('position', pPosAttr);

    const pointsParticles = new THREE.Points(
      pBufferGeo,
      track(
        new THREE.PointsMaterial({
          size: kind === 'japan' ? 0.34 : 0.3,
          map: glowTex,
          color: kind === 'japan' ? 0xf7b2c4 : accentColorObj,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
          blending: theme.isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
        })
      )
    );
    scene.add(pointsParticles);

    const animatedMeshes: { mesh: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }[] = [];
    let shaderUniforms: { uTime: { value: number }; uPulse: { value: number } } | null = null;

    if (kind === 'india') {
      // Delicate golden Sri Yantra filigree framing the luminous painted mandala backdrop
      for (let i = 0; i < 6; i++) {
        const triRing = new THREE.Mesh(
          track(new THREE.TorusGeometry(3.65 - i * 0.44, 0.036, 10, 3)),
          i % 2 === 0 ? engravedMat : secondaryMat
        );
        triRing.rotation.z = i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
        triRing.position.z = (i - 2.5) * 0.22 - 0.6;
        rootGroup.add(triRing);
        animatedMeshes.push({ mesh: triRing, axis: 'z', speed: i % 2 === 0 ? 0.09 : -0.09 });
      }
      const binduGlass = new THREE.Mesh(track(new THREE.SphereGeometry(0.56, 24, 24)), crystalMat);
      binduGlass.position.z = -0.6;
      const binduCore = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.28, 0)), primaryMat);
      binduCore.position.z = -0.6;
      rootGroup.add(binduGlass, binduCore);

      const outerHalo = new THREE.Mesh(track(new THREE.TorusGeometry(4.35, 0.045, 18, 84)), engravedMat);
      outerHalo.position.z = -0.6;
      rootGroup.add(outerHalo);
      animatedMeshes.push({ mesh: outerHalo, axis: 'y', speed: 0.085 });

      for (let p = 0; p < 3; p++) {
        const orb = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.24 - p * 0.04, 20, 20)),
          p === 0 ? primaryMat : secondaryMat
        );
        const angle = (p * Math.PI * 2) / 3;
        orb.position.set(Math.cos(angle) * 4.35, Math.sin(angle) * 4.35, 0);
        outerHalo.add(orb);
      }
    } else if (kind === 'buddhist' || kind === 'flame-lotus') {
      // Lowered lotus cup & subtle water ripple rings so the meditating Buddha cave painting stays centerpiece
      const petalProfile = [
        new THREE.Vector2(0.05, 0),
        new THREE.Vector2(0.45, 0.4),
        new THREE.Vector2(0.62, 1.3),
        new THREE.Vector2(0.35, 2.05),
        new THREE.Vector2(0.0, 2.35),
      ];
      const petalGeo = track(new THREE.LatheGeometry(petalProfile, 14));
      for (let tier = 0; tier < 2; tier++) {
        const count = tier === 0 ? 8 : 6;
        const radius = tier === 0 ? 2.15 : 1.35;
        for (let i = 0; i < count; i++) {
          const petal = new THREE.Mesh(petalGeo, (i + tier) % 2 === 0 ? engravedMat : secondaryMat);
          const a = (i / count) * Math.PI * 2 + tier * 0.4;
          petal.position.set(Math.cos(a) * radius, -1.78 + tier * 0.16, Math.sin(a) * radius);
          petal.rotation.z = -Math.cos(a) * (tier === 0 ? 0.92 : 0.62);
          petal.rotation.x = Math.sin(a) * (tier === 0 ? 0.92 : 0.62);
          petal.scale.set(0.56, tier === 0 ? 0.72 : 0.56, 0.28);
          rootGroup.add(petal);
        }
      }

      const glassLotusCore = new THREE.Mesh(track(new THREE.SphereGeometry(0.56, 28, 28)), crystalMat);
      glassLotusCore.position.y = -1.05;
      const innerOcta = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.3, 0)), primaryMat);
      innerOcta.position.y = -1.05;
      rootGroup.add(glassLotusCore, innerOcta);
      animatedMeshes.push({ mesh: innerOcta, axis: 'y', speed: 0.22 });

      shaderUniforms = { uTime: { value: 0 }, uPulse: { value: 0 } };
      const waterGeo = track(new THREE.PlaneGeometry(18, 18, 56, 56));
      const waterMat = track(
        new THREE.ShaderMaterial({
          uniforms: shaderUniforms,
          transparent: true,
          vertexShader: `
            uniform float uTime;
            varying float vWave;
            varying float vDist;
            void main() {
              vec3 pos = position;
              float d = length(pos.xy);
              float wave = sin(d * 2.8 - uTime * 1.6) * 0.11 * exp(-d * 0.14);
              pos.z += wave;
              vWave = wave;
              vDist = d;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `,
          fragmentShader: `
            varying float vWave;
            varying float vDist;
            void main() {
              float alpha = smoothstep(9.0, 1.0, vDist) * (0.28 + clamp(vWave * 4.5, 0.0, 0.6));
              gl_FragColor = vec4(0.95, 0.68, 0.28, alpha);
            }
          `,
          wireframe: true,
        })
      );
      const water = new THREE.Mesh(waterGeo, waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.y = -2.18;
      rootGroup.add(water);
    } else if (kind === 'greece' || kind === 'armillary') {
      if (kind === 'greece') {
        addContactShadow(-2.55, 6.2);
        // Stepped marble stylobate + architrave + Doric columns with echinus & abacus capitals
        const baseRing = new THREE.Mesh(track(new THREE.CylinderGeometry(5.3, 5.6, 0.35, 48)), stoneMat);
        baseRing.position.set(0, -2.35, -0.8);
        const topEntablature = new THREE.Mesh(track(new THREE.TorusGeometry(4.8, 0.24, 12, 48)), stoneMat);
        topEntablature.rotation.x = Math.PI / 2;
        topEntablature.position.set(0, 1.95, -0.8);
        rootGroup.add(baseRing, topEntablature);

        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + 0.3;
          const cx = Math.cos(a) * 4.8;
          const cz = Math.sin(a) * 4.8 - 0.8;
          const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.3, 3.9, 18)), stoneMat);
          shaft.position.set(cx, -0.25, cz);
          const capital = new THREE.Mesh(track(new THREE.CylinderGeometry(0.38, 0.24, 0.22, 16)), stoneMat);
          capital.position.set(cx, 1.78, cz);
          const abacus = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.14, 0.76)), stoneMat);
          abacus.position.set(cx, 1.94, cz);
          rootGroup.add(shaft, capital, abacus);
        }
      }
      // Nested precision bronze/gold armillary gimbals + crystal sphere
      const coreCrystal = new THREE.Mesh(track(new THREE.SphereGeometry(0.75, 28, 28)), crystalMat);
      coreCrystal.position.z = -0.8;
      rootGroup.add(coreCrystal);
      for (let r = 0; r < 3; r++) {
        const ring = new THREE.Mesh(
          track(new THREE.TorusGeometry(2.5 - r * 0.48, 0.06, 18, 72)),
          r % 2 === 0 ? engravedMat : primaryMat
        );
        ring.rotation.set(r * 0.78, r * 0.62, 0);
        ring.position.z = -0.8;
        rootGroup.add(ring);
        animatedMeshes.push({
          mesh: ring,
          axis: r === 0 ? 'y' : r === 1 ? 'x' : 'z',
          speed: 0.22 - r * 0.04,
        });
      }
    } else if (kind === 'rome' || kind === 'monolith' || kind === 'scales') {
      addContactShadow(-2.45, 5.8);
      // Travertine portico columns + pediment lintel + Roman vexillum banner & bronze eagle finial
      const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(9.4, 0.38, 2.2)), stoneMat);
      plinth.position.set(0, -2.35, -1.2);
      const lintel = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 0.5, 2.0)), stoneMat);
      lintel.position.set(0, 2.1, -1.2);
      rootGroup.add(plinth, lintel);

      for (let i = -2; i <= 2; i++) {
        if (i === 0) continue;
        const pillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.33, 4.1, 18)), stoneMat);
        pillar.position.set(i * 1.9, -0.15, -1.2);
        const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.22, 0.84)), stoneMat);
        cap.position.set(i * 1.9, 1.85, -1.2);
        rootGroup.add(pillar, cap);
      }

      // Crossbar & bronze finial for the crimson vexillum standard
      const staff = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 5.4, 12)), engravedMat);
      staff.position.set(0, 0.4, 0.42);
      const crossbar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 3.6, 12)), engravedMat);
      crossbar.rotation.z = Math.PI / 2;
      crossbar.position.set(0, 2.32, 0.42);
      const eagleCrest = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.28, 0)), primaryMat);
      eagleCrest.position.set(0, 2.85, 0.42);
      rootGroup.add(staff, crossbar, eagleCrest);

      shaderUniforms = { uTime: { value: 0 }, uPulse: { value: 0 } };
      const bannerGeo = track(new THREE.PlaneGeometry(3.1, 4.1, 28, 28));
      const bannerMat = track(
        new THREE.ShaderMaterial({
          uniforms: shaderUniforms,
          side: THREE.DoubleSide,
          vertexShader: `
            uniform float uTime;
            varying vec2 vUv;
            varying float vShade;
            void main() {
              vUv = uv;
              vec3 pos = position;
              float wave = sin(pos.y * 2.2 + uTime * 2.2) * 0.22 * (1.0 - uv.y);
              pos.z += wave;
              vShade = wave;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `,
          fragmentShader: `
            varying vec2 vUv;
            varying float vShade;
            void main() {
              vec3 crimson = vec3(0.56, 0.09, 0.11);
              vec3 gold = vec3(0.85, 0.66, 0.24);
              float border = step(0.88, abs(vUv.x - 0.5) * 2.0) + step(0.92, 1.0 - vUv.y);
              vec3 col = mix(crimson, gold, clamp(border, 0.0, 1.0));
              col *= 0.88 + vShade * 0.85;
              gl_FragColor = vec4(col, 0.96);
            }
          `,
        })
      );
      const banner = new THREE.Mesh(bannerGeo, bannerMat);
      banner.position.set(0, 0.22, 0.42);
      rootGroup.add(banner);
    } else if (kind === 'egypt') {
      addContactShadow(-2.5, 6.2);
      // Soft feathered sandstone horizon base (no hard floating oval border)
      const desertBase = new THREE.Mesh(
        track(new THREE.PlaneGeometry(14, 14)),
        track(
          new THREE.MeshStandardMaterial({
            map: stoneTex,
            alphaMap: radialAlphaTex,
            transparent: true,
            roughness: 0.85,
            metalness: 0.04,
            depthWrite: false,
          })
        )
      );
      desertBase.rotation.x = -Math.PI / 2;
      desertBase.position.set(0, -2.45, -0.8);
      rootGroup.add(desertBase);

      const pyr1 = new THREE.Mesh(track(new THREE.ConeGeometry(2.5, 3.3, 4)), stoneMat);
      pyr1.position.set(-1.6, -0.85, -0.5);
      pyr1.rotation.y = Math.PI / 4;
      const cap1 = new THREE.Mesh(track(new THREE.ConeGeometry(0.55, 0.72, 4)), primaryMat);
      cap1.position.set(-1.6, 0.46, -0.5);
      cap1.rotation.y = Math.PI / 4;

      const pyr2 = new THREE.Mesh(track(new THREE.ConeGeometry(1.8, 2.4, 4)), stoneMat);
      pyr2.position.set(2.1, -1.28, -1.2);
      pyr2.rotation.y = Math.PI / 4;
      const cap2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.4, 0.54, 4)), primaryMat);
      cap2.position.set(2.1, -0.32, -1.2);
      cap2.rotation.y = Math.PI / 4;

      const sunDisc = new THREE.Mesh(track(new THREE.TorusGeometry(1.45, 0.075, 18, 56)), engravedMat);
      sunDisc.position.set(0, 1.7, 0.4);
      const innerSun = new THREE.Mesh(track(new THREE.SphereGeometry(0.66, 28, 28)), primaryMat);
      innerSun.position.set(0, 1.7, 0.4);
      rootGroup.add(pyr1, cap1, pyr2, cap2, sunDisc, innerSun);
      animatedMeshes.push({ mesh: sunDisc, axis: 'y', speed: 0.28 });
    } else if (kind === 'china' || kind === 'scrolls') {
      addContactShadow(-2.45, 5.2);
      // Curved sweeping pagoda eaves (LatheGeometry concave profile) + glowing warm silk lanterns
      const roofProfile = [
        new THREE.Vector2(0.0, 0.9),
        new THREE.Vector2(0.55, 0.55),
        new THREE.Vector2(1.4, 0.18),
        new THREE.Vector2(2.35, 0.04),
        new THREE.Vector2(2.55, 0.16),
      ];
      const roofGeo = track(new THREE.LatheGeometry(roofProfile, 8));
      for (let tier = 0; tier < 3; tier++) {
        const s = 1 - tier * 0.24;
        const roof = new THREE.Mesh(roofGeo, tier % 2 === 0 ? primaryMat : secondaryMat);
        roof.scale.setScalar(s);
        roof.position.y = -0.9 + tier * 1.18;
        const coreCol = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.95 * s, 1.0 * s, 0.85, 8)),
          stoneMat
        );
        coreCol.position.y = -1.35 + tier * 1.18;
        rootGroup.add(roof, coreCol);
        animatedMeshes.push({ mesh: roof, axis: 'y', speed: 0.09 });
      }
      const lanternGlass = track(
        new THREE.MeshStandardMaterial({
          color: 0xff8a3c,
          emissive: 0xf05c1c,
          emissiveIntensity: 1.15,
          roughness: 0.25,
          metalness: 0.1,
        })
      );
      for (let l = 0; l < 5; l++) {
        const lGroup = new THREE.Group();
        const globe = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 18, 18)), lanternGlass);
        globe.scale.set(0.85, 1.25, 0.85);
        const capTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 12)), primaryMat);
        capTop.position.y = 0.38;
        const capBot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.14, 0.08, 12)), primaryMat);
        capBot.position.y = -0.38;
        lGroup.add(globe, capTop, capBot);
        const a = (l / 5) * Math.PI * 2;
        lGroup.position.set(Math.cos(a) * 3.7, Math.sin(l) * 1.25, Math.sin(a) * 2.8);
        rootGroup.add(lGroup);
        animatedMeshes.push({ mesh: lGroup, axis: 'y', speed: 0.24 });
      }
    } else if (kind === 'japan') {
      addContactShadow(-2.55, 5.5);
      // Authentic Torii Gate: tapered pillars, stone kamebara pedestals, curved kasagi top lintel & gold Enso
      const vermilionLacquer = track(
        new THREE.MeshStandardMaterial({
          color: 0xd12e1d,
          emissive: 0x5c0e06,
          emissiveIntensity: 0.3,
          metalness: 0.25,
          roughness: 0.24,
        })
      );
      const darkBasalt = track(
        new THREE.MeshStandardMaterial({
          color: 0x1e1b1b,
          roughness: 0.78,
          metalness: 0.1,
        })
      );

      [-1.65, 1.65].forEach((px, idx) => {
        const pedestal = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.34, 0.55, 16)), darkBasalt);
        pedestal.position.set(px, -2.25, 0);
        const pillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.22, 4.1, 18)), vermilionLacquer);
        pillar.position.set(px, -0.05, 0);
        pillar.rotation.z = idx === 0 ? -0.045 : 0.045;
        rootGroup.add(pedestal, pillar);
      });

      // Curved kasagi upper lintel via QuadraticBezierCurve3 TubeGeometry
      const kasagiCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-2.75, 2.22, 0),
        new THREE.Vector3(0, 1.92, 0),
        new THREE.Vector3(2.75, 2.22, 0)
      );
      const kasagi = new THREE.Mesh(track(new THREE.TubeGeometry(kasagiCurve, 28, 0.15, 10, false)), darkBasalt);
      kasagi.scale.set(1, 1.25, 1.45);
      const shimaki = new THREE.Mesh(track(new THREE.BoxGeometry(4.7, 0.22, 0.28)), vermilionLacquer);
      shimaki.position.set(0, 1.86, 0);
      const nuki = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 0.18, 0.22)), vermilionLacquer);
      nuki.position.set(0, 1.18, 0);
      const gakuzuka = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.65, 0.24)), darkBasalt);
      gakuzuka.position.set(0, 1.52, 0);

      const enso = new THREE.Mesh(
        track(new THREE.TorusGeometry(3.25, 0.06, 18, 72, Math.PI * 1.76)),
        engravedMat
      );
      enso.position.z = -1.25;
      rootGroup.add(kasagi, shimaki, nuki, gakuzuka, enso);
      animatedMeshes.push({ mesh: enso, axis: 'z', speed: 0.07 });
    } else if (kind === 'islamic' || kind === 'polyhedra') {
      // Interlocking 8-fold Girih bronze/gold geometry + faceted turquoise physical crystal muqarnas core
      for (let i = 0; i < 4; i++) {
        const frame = new THREE.Mesh(
          track(new THREE.TorusGeometry(2.65, 0.055, 6, 4)),
          i % 2 === 0 ? engravedMat : secondaryMat
        );
        frame.rotation.z = (i * Math.PI) / 4;
        frame.position.z = (i - 1.5) * 0.2;
        rootGroup.add(frame);
        animatedMeshes.push({ mesh: frame, axis: 'z', speed: i % 2 === 0 ? 0.12 : -0.12 });
      }
      const crystalCore = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.18, 0)), crystalMat);
      const filigreeCage = new THREE.Mesh(
        track(new THREE.IcosahedronGeometry(1.32, 0)),
        track(new THREE.MeshBasicMaterial({ color: accentColorObj, wireframe: true, transparent: true, opacity: 0.6 }))
      );
      rootGroup.add(crystalCore, filigreeCage);
      animatedMeshes.push({ mesh: crystalCore, axis: 'y', speed: 0.18 });
      animatedMeshes.push({ mesh: filigreeCage, axis: 'y', speed: -0.18 });
    } else if (kind === 'africa' || kind === 'earth-weave') {
      addContactShadow(-2.15, 5.4);
      // Warm horizon sun + organic curved Acacia trunk & stepped flat-top canopy + brass/ochre drum resonance rings
      const sun = new THREE.Mesh(track(new THREE.SphereGeometry(2.25, 32, 32)), engravedMat);
      sun.position.set(0, 0.75, -2.8);
      const ripple1 = new THREE.Mesh(track(new THREE.TorusGeometry(2.45, 0.055, 14, 72)), primaryMat);
      ripple1.rotation.x = Math.PI / 2;
      ripple1.position.y = -1.65;
      const ripple2 = new THREE.Mesh(track(new THREE.TorusGeometry(3.65, 0.04, 14, 72)), secondaryMat);
      ripple2.rotation.x = Math.PI / 2;
      ripple2.position.y = -1.65;

      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1.7, 0),
        new THREE.Vector3(-0.18, -0.7, 0.1),
        new THREE.Vector3(0.08, 0.35, -0.05),
        new THREE.Vector3(0, 1.05, 0),
      ]);
      const trunk = new THREE.Mesh(track(new THREE.TubeGeometry(trunkCurve, 18, 0.16, 10, false)), stoneMat);
      const canopyTop = new THREE.Mesh(track(new THREE.CylinderGeometry(2.9, 1.15, 0.36, 20)), secondaryMat);
      canopyTop.position.set(0, 1.12, 0);
      const canopySub = new THREE.Mesh(track(new THREE.CylinderGeometry(1.9, 0.9, 0.24, 16)), primaryMat);
      canopySub.position.set(0.4, 1.38, 0.15);

      rootGroup.add(sun, ripple1, ripple2, trunk, canopyTop, canopySub);
      animatedMeshes.push({ mesh: ripple1, axis: 'z', speed: 0.16 });
      animatedMeshes.push({ mesh: ripple2, axis: 'z', speed: -0.12 });
    } else if (kind === 'atom') {
      // Optical crystal quantum shell + glowing nucleons + tilted brass/cyan orbital paths
      const shell = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 28, 28)), crystalMat);
      const nuc = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.48, 1)), engravedMat);
      rootGroup.add(shell, nuc);
      for (let i = 0; i < 3; i++) {
        const orbit = new THREE.Mesh(
          track(new THREE.TorusGeometry(2.9, 0.04, 14, 72)),
          i === 0 ? engravedMat : secondaryMat
        );
        orbit.rotation.set(Math.PI / 3, (i * Math.PI) / 3, 0);
        const electron = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 16, 16)), primaryMat);
        electron.position.set(2.9, 0, 0);
        orbit.add(electron);
        rootGroup.add(orbit);
        animatedMeshes.push({ mesh: orbit, axis: 'z', speed: 0.38 + i * 0.08 });
      }
    } else if (kind === 'neural' || kind === 'circuit' || kind === 'organic-flow' || kind === 'academy') {
      // Sculpted physical crystal inner core + interconnected constellation lattice + gimbal collar
      const wire = new THREE.Mesh(
        track(new THREE.IcosahedronGeometry(2.6, 1)),
        track(
          new THREE.MeshBasicMaterial({
            color: accentColorObj,
            wireframe: true,
            transparent: true,
            opacity: 0.4,
          })
        )
      );
      const crystal = new THREE.Mesh(track(new THREE.OctahedronGeometry(1.22, 0)), crystalMat);
      const inner = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.62, 0)), primaryMat);
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(3.5, 0.045, 16, 72)), engravedMat);
      ring.rotation.x = Math.PI / 2.4;
      rootGroup.add(wire, crystal, inner, ring);
      animatedMeshes.push({ mesh: wire, axis: 'y', speed: 0.14 });
      animatedMeshes.push({ mesh: crystal, axis: 'x', speed: -0.22 });
      animatedMeshes.push({ mesh: inner, axis: 'y', speed: 0.32 });
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.66;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.38;

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 700;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 90);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      if (shaderUniforms) {
        shaderUniforms.uTime.value = elapsed;
      }

      for (const item of animatedMeshes) {
        item.mesh.rotation[item.axis] += dt * item.speed;
      }

      if (kind === 'buddhist') {
        rimLight.intensity = 16 + Math.sin((elapsed * Math.PI * 2) / 6) * 5;
      }

      // Gentle parallax on curved atmospheric backdrop to follow OrbitControls camera offset
      backdropRig.group.position.x = -camera.position.x * 0.25;
      backdropRig.group.position.y = -(camera.position.y - 2.1) * 0.2;

      for (let i = 0; i < particleCount; i++) {
        const m = pMeta[i];
        const a = m.angle + elapsed * m.speed * 0.36;
        const yOff =
          kind === 'japan'
            ? ((m.y - elapsed * 0.42 + 6) % 12) - 6
            : m.y + Math.sin(elapsed + i) * 0.22;
        pPositions[i * 3] = Math.cos(a) * m.radius;
        pPositions[i * 3 + 1] = yOff;
        pPositions[i * 3 + 2] = Math.sin(a) * m.radius;
      }
      pPosAttr.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [canUseWebGl, kind, themeId, accentColor, qualityTier]);

  if (!canUseWebGl) {
    return <StaticScenePoster themeId={themeId} accentColor={accentColor} />;
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      data-cursor="drag"
      className="absolute inset-0 z-0"
    />
  );
}

export default CultureWorldCanvas;
