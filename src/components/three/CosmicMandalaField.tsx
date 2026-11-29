import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { KNOWLEDGE_DOMAINS } from '../../data/domains';
import { useAppStore } from '../../store/useAppStore';
import { MOTION_TOKENS, QUALITY_BUDGETS } from '../../themes/tokens';
import { detectSoftwareGl, hasWebGlSupport, useReducedMotion } from '../../hooks/useDeviceCapabilities';
import { StaticScenePoster } from './StaticScenePoster';
import {
  createBrushedMetalRoughnessTexture,
  createEngravedBandTexture,
  createStudioEnvironment,
  type TrackFn,
} from './sceneMaterials';

interface CosmicMandalaFieldProps {
  scrollRatio: number;
  onNavigate?: (path: string) => void;
}

interface RingEntry {
  id: string;
  slug: string;
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  baseTiltX: number;
  baseTiltY: number;
  baseSpeed: number;
  baseColor: number;
}

export function CosmicMandalaField({ scrollRatio, onNavigate }: CosmicMandalaFieldProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const qualityTier = useAppStore((s) => s.qualityTier);
  const stepDownQualityTier = useAppStore((s) => s.stepDownQualityTier);
  const hoveredDomainId = useAppStore((s) => s.hoveredDomainId);
  const heroCtaHovered = useAppStore((s) => s.heroCtaHovered);
  const observatoryLatitude = useAppStore((s) => s.observatoryLatitude);
  const setObservatoryLatitude = useAppStore((s) => s.setObservatoryLatitude);
  const diving = useAppStore((s) => s.diving);

  const hoveredRef = useRef<string | null>(null);
  hoveredRef.current = hoveredDomainId;
  const ctaHoveredRef = useRef(false);
  ctaHoveredRef.current = heroCtaHovered;
  const latRef = useRef<'default' | 'athens' | 'ujjain'>('default');
  latRef.current = observatoryLatitude;
  const divingRef = useRef(false);
  divingRef.current = diving;
  const scrollRef = useRef(0);
  scrollRef.current = scrollRatio;
  const onNavigateRef = useRef(onNavigate);
  onNavigateRef.current = onNavigate;

  const canUseWebGl = !reducedMotion && hasWebGlSupport();

  // Keyboard Easter egg: typing "athens" or "ujjain" shifts observatory coordinates & star sky
  useEffect(() => {
    let buffer = '';
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        buffer = '';
        setObservatoryLatitude('default');
        return;
      }
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        buffer = (buffer + e.key.toLowerCase()).slice(-10);
        if (buffer.endsWith('athens')) {
          setObservatoryLatitude('athens');
          buffer = '';
        } else if (buffer.endsWith('ujjain')) {
          setObservatoryLatitude('ujjain');
          buffer = '';
        } else if (buffer.endsWith('reset')) {
          setObservatoryLatitude('default');
          buffer = '';
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setObservatoryLatitude]);

  useEffect(() => {
    if (!canUseWebGl) return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const budget = QUALITY_BUDGETS[isSoftwareGl ? 'low' : qualityTier];
    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 800;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#080A12');
    scene.fog = new THREE.FogExp2('#080A12', 0.014);

    const baseFov = 42;
    const camera = new THREE.PerspectiveCamera(baseFov, width / height, 0.1, 200);
    camera.position.set(0, 1.4, 24.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, budget.dprMax));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];
    const track: TrackFn = (item) => {
      disposables.push(item);
      return item;
    };

    createStudioEnvironment(renderer, scene, track, 0.92);

    // Disciplined observatory lighting: 1 warm astronomical key, soft ambient, 1 cool verdigris rim
    const ambient = new THREE.AmbientLight(0xd4dce8, 0.62);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfbe2ad, 2.7);
    keyLight.position.set(12, 13, 16);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x63a8ad, 1.35);
    rimLight.position.set(-14, -6, -8);
    scene.add(rimLight);

    const engravedBrassTex = createEngravedBandTexture(track, '#D7AE5A', '#3D2A0D');
    const brushedRoughness = createBrushedMetalRoughnessTexture(track);

    const obsidianMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x161a28,
        roughnessMap: brushedRoughness,
        metalness: 0.72,
        roughness: 0.36,
      })
    );

    const brassFrameMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd7ae5a,
        map: engravedBrassTex,
        roughnessMap: brushedRoughness,
        metalness: 0.9,
        roughness: 0.24,
        emissive: 0x3b2a0b,
        emissiveIntensity: 0.14,
      })
    );

    const glassCoreMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xdbe6ef,
        metalness: 0.0,
        roughness: 0.08,
        ior: 1.5,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: isSoftwareGl ? 0.32 : 0.88,
        transmission: isSoftwareGl ? 0 : 0.75,
        thickness: 1.1,
      })
    );

    const innerSeedMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6c170,
        emissive: 0xd7ae5a,
        emissiveIntensity: 0.85,
        metalness: 0.65,
        roughness: 0.22,
      })
    );

    // Off-center Orrery-Armillary Group (right two-thirds on desktop, framed without clipping)
    const armillaryGroup = new THREE.Group();
    const isNarrow = width < 900;
    armillaryGroup.scale.setScalar(isNarrow ? 0.62 : 0.78);
    armillaryGroup.position.set(isNarrow ? 0 : 4.2, isNarrow ? 1.85 : -0.05, 0);
    scene.add(armillaryGroup);

    // Inner optical lens + octahedral brass seed + slender spindle
    const coreLens = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 28, 28)), glassCoreMat);
    const seedOcta = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.52, 0)), innerSeedMat);
    const axisSpindle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.024, 0.024, 19.6, 12)),
      brassFrameMat
    );
    axisSpindle.rotation.z = 0.41;
    armillaryGroup.add(coreLens, seedOcta, axisSpindle);

    // Outer calibrated meridian circle & collet degree markers
    const outerMeridian = new THREE.Mesh(
      track(new THREE.TorusGeometry(9.8, 0.042, 16, 144)),
      brassFrameMat
    );
    outerMeridian.rotation.y = Math.PI * 0.28;
    outerMeridian.rotation.z = 0.41;
    armillaryGroup.add(outerMeridian);

    const tickCount = 36;
    const tickGeo = track(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 6));
    const tickInstanced = new THREE.InstancedMesh(tickGeo, brassFrameMat, tickCount);
    const tickDummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      tickDummy.position.set(Math.cos(a) * 9.8, Math.sin(a) * 9.8, 0);
      tickDummy.rotation.set(0, 0, a + Math.PI / 2);
      tickDummy.updateMatrix();
      tickInstanced.setMatrixAt(i, tickDummy.matrix);
    }
    tickInstanced.instanceMatrix.needsUpdate = true;
    outerMeridian.add(tickInstanced);

    // 12 Individual Concentric Domain Armillary Rings (brushed brass & obsidian alternation)
    const ringEntries: RingEntry[] = [];
    const ringMeshes: THREE.Mesh[] = [];
    const constellationPts: THREE.Vector3[] = [];

    KNOWLEDGE_DOMAINS.forEach((d, idx) => {
      const radius = 2.4 + idx * 0.58;
      const tube = idx % 3 === 0 ? 0.055 : 0.036;
      const isBrassPrimary = idx % 2 === 0;
      const baseColor = isBrassPrimary ? 0xd7ae5a : 0x2a3144;

      const mat = track(
        new THREE.MeshStandardMaterial({
          color: baseColor,
          map: isBrassPrimary ? engravedBrassTex : null,
          roughnessMap: brushedRoughness,
          metalness: isBrassPrimary ? 0.88 : 0.78,
          roughness: isBrassPrimary ? 0.26 : 0.34,
          emissive: new THREE.Color(isBrassPrimary ? 0x3b2809 : 0x0c111d),
          emissiveIntensity: 0.12,
        })
      );

      const geo = track(new THREE.TorusGeometry(radius, tube, 14, 108));
      const mesh = new THREE.Mesh(geo, mat);

      const baseTiltX = Math.PI * 0.38 + Math.sin(idx * 0.95) * 0.28;
      const baseTiltY = Math.cos(idx * 1.15) * 0.34;
      mesh.rotation.x = baseTiltX;
      mesh.rotation.y = baseTiltY;
      mesh.userData = { domainId: d.id, domainSlug: d.slug };
      armillaryGroup.add(mesh);
      ringMeshes.push(mesh);

      // Small jewel node on each ring indicating domain longitude
      const nodeMesh = new THREE.Mesh(
        track(new THREE.OctahedronGeometry(0.11, 0)),
        obsidianMat
      );
      const nx = Math.cos(d.angleRad) * radius;
      const ny = Math.sin(d.angleRad) * radius;
      nodeMesh.position.set(nx, ny, 0);
      mesh.add(nodeMesh);

      constellationPts.push(new THREE.Vector3(nx * 0.85, ny * 0.45, Math.sin(idx) * 2.2));

      ringEntries.push({
        id: d.id,
        slug: d.slug,
        mesh,
        mat,
        baseTiltX,
        baseTiltY,
        baseSpeed: (idx % 2 === 0 ? 1 : -1) * (0.025 + (idx % 4) * 0.009),
        baseColor,
      });
    });

    // Shift+Hover Engraved Constellation Easter Egg Lines
    const constPositions = new Float32Array(constellationPts.length * 6);
    for (let i = 0; i < constellationPts.length; i++) {
      const a = constellationPts[i];
      const b = constellationPts[(i + 1) % constellationPts.length];
      constPositions[i * 6 + 0] = a.x;
      constPositions[i * 6 + 1] = a.y;
      constPositions[i * 6 + 2] = a.z;
      constPositions[i * 6 + 3] = b.x;
      constPositions[i * 6 + 4] = b.y;
      constPositions[i * 6 + 5] = b.z;
    }
    const constGeo = track(new THREE.BufferGeometry());
    constGeo.setAttribute('position', new THREE.BufferAttribute(constPositions, 3));
    const constMat = track(
      new THREE.LineBasicMaterial({
        color: 0xd7ae5a,
        transparent: true,
        opacity: 0,
      })
    );
    const constLines = new THREE.LineSegments(constGeo, constMat);
    armillaryGroup.add(constLines);

    // Sparse, accurate astronomical night sky (no dense particle cloud)
    const starCount = isSoftwareGl ? 320 : budget.starCount;
    const starGeo = track(new THREE.OctahedronGeometry(0.036, 0));
    const starMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 }));
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    const starColor = new THREE.Color();

    for (let i = 0; i < starCount; i++) {
      const dist = 24 + (i % 27) * 2.5;
      const theta = i * 2.3999632;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      dummy.position.set(
        dist * Math.sin(phi) * Math.cos(theta),
        dist * Math.cos(phi) * 0.75,
        dist * Math.sin(phi) * Math.sin(theta)
      );
      dummy.scale.setScalar(0.35 + ((i * 11) % 10) * 0.065);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);

      if (i % 9 === 0) starColor.set('#D7AE5A');
      else if (i % 13 === 0) starColor.set('#63A8AD');
      else starColor.set('#DCE2EC');
      stars.setColorAt(i, starColor);
    }
    stars.instanceMatrix.needsUpdate = true;
    if (stars.instanceColor) stars.instanceColor.needsUpdate = true;
    scene.add(stars);

    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    const shiftHeld = { current: false };
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onPointerMove = (e: PointerEvent) => {
      shiftHeld.current = e.shiftKey;
      const nx = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
      const ny = (e.clientY / (window.innerHeight || 1)) * 2 - 1;
      pointerTarget.x = nx * MOTION_TOKENS.pointerParallaxMaxUnits;
      pointerTarget.y = -ny * MOTION_TOKENS.pointerParallaxMaxUnits;
      pointerNdc.set(nx, -ny);
    };
    const onKeyTrack = (e: KeyboardEvent) => {
      shiftHeld.current = e.shiftKey;
    };

    // Click directly on a 3D ring on the hero canvas to open that domain
    const onWindowClick = (e: MouseEvent) => {
      if (scrollRef.current > 0.35) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, select, textarea, [role="button"]')) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(ringMeshes, false);
      if (hits.length > 0) {
        const slug = hits[0].object.userData?.domainSlug as string | undefined;
        if (slug && onNavigateRef.current) {
          onNavigateRef.current(`/domains/${slug}`);
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyTrack);
    window.addEventListener('keyup', onKeyTrack);
    window.addEventListener('click', onWindowClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth || 1280;
      const h = container.clientHeight || window.innerHeight || 800;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const narrow = w < 900;
      armillaryGroup.scale.setScalar(narrow ? 0.62 : 0.78);
      armillaryGroup.position.set(narrow ? 0 : 4.2, narrow ? 1.85 : -0.05, 0);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let lowFpsAccum = 0;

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

      if (!isSoftwareGl && dt > 0) {
        const fps = 1 / dt;
        if (fps < 40) {
          lowFpsAccum += dt;
          if (lowFpsAccum >= 3 && qualityTier !== 'low') {
            lowFpsAccum = 0;
            stepDownQualityTier();
          }
        } else {
          lowFpsAccum = Math.max(0, lowFpsAccum - dt);
        }
      }

      const pAlpha = 1 - Math.exp(-MOTION_TOKENS.pointerParallaxRate * dt);
      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * pAlpha;
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * pAlpha;

      const diveBoost = divingRef.current ? 1 : 0;
      const targetFov = baseFov * (1 + 0.14 * diveBoost);
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-5.0 * dt));
      camera.updateProjectionMatrix();

      const targetCamZ = 24.5 - scrollRef.current * 4.5 - diveBoost * 10.5;
      camera.position.x = pointerSmooth.x * 2.4;
      camera.position.y = 1.4 + pointerSmooth.y * 1.8 - scrollRef.current * 1.2;
      camera.position.z += (targetCamZ - camera.position.z) * (1 - Math.exp(-4.0 * dt));
      camera.lookAt(armillaryGroup.position.x * 0.2, 0, 0);

      // Weighty gimbal inertia & latitude sky shift
      const speedMult = divingRef.current ? 3.8 : 1;
      const latOffset =
        latRef.current === 'athens' ? 0.55 : latRef.current === 'ujjain' ? -0.62 : 0;
      armillaryGroup.rotation.y += dt * 0.052 * speedMult;
      armillaryGroup.rotation.x +=
        (pointerSmooth.y * 0.08 + latOffset * 0.16 - armillaryGroup.rotation.x) *
        (1 - Math.exp(-3.5 * dt));
      outerMeridian.rotation.z += dt * 0.022 * speedMult;
      seedOcta.rotation.y -= dt * 0.28 * speedMult;

      stars.rotation.y += dt * 0.009 * speedMult;
      stars.rotation.x += (latOffset * 0.35 - stars.rotation.x) * (1 - Math.exp(-2.8 * dt));

      // Ring alignment on primary hero button hover + domain hover glint
      const hoveredId = hoveredRef.current;
      const alignRings = ctaHoveredRef.current;
      const lerpAlpha = 1 - Math.exp(-6.5 * dt);

      for (const ring of ringEntries) {
        const isHovered = ring.id === hoveredId;
        const targetX = alignRings ? Math.PI * 0.42 : ring.baseTiltX;
        const targetY = alignRings ? 0 : ring.baseTiltY;
        ring.mesh.rotation.x += (targetX - ring.mesh.rotation.x) * lerpAlpha;
        ring.mesh.rotation.y += (targetY - ring.mesh.rotation.y) * lerpAlpha;
        ring.mesh.rotation.z += dt * ring.baseSpeed * (alignRings ? 2.1 : speedMult);

        const targetScale = isHovered ? 1.045 : 1.0;
        ring.mesh.scale.x += (targetScale - ring.mesh.scale.x) * lerpAlpha;
        ring.mesh.scale.y += (targetScale - ring.mesh.scale.y) * lerpAlpha;
        ring.mesh.scale.z += (targetScale - ring.mesh.scale.z) * lerpAlpha;

        const targetEmissive = isHovered ? 0.72 : alignRings ? 0.3 : 0.12;
        ring.mat.emissiveIntensity +=
          (targetEmissive - ring.mat.emissiveIntensity) * lerpAlpha;
        if (isHovered) {
          ring.mat.emissive.setHex(0xd7ae5a);
        } else {
          ring.mat.emissive.setHex(ring.baseColor === 0xd7ae5a ? 0x3b2809 : 0x0c111d);
        }
      }

      // Shift+hover engraved constellation Easter egg
      const targetConstOpacity = shiftHeld.current ? 0.45 : 0;
      constMat.opacity += (targetConstOpacity - constMat.opacity) * lerpAlpha;

      const dim = 1 - Math.min(0.6, scrollRef.current * 0.6);
      renderer.toneMappingExposure = 1.15 * dim;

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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyTrack);
      window.removeEventListener('keyup', onKeyTrack);
      window.removeEventListener('click', onWindowClick);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [canUseWebGl, qualityTier, stepDownQualityTier]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-500"
      style={{ opacity: Math.max(0.14, 1 - scrollRatio * 1.45) }}
    >
      {canUseWebGl ? (
        <div ref={mountRef} className="w-full h-full" />
      ) : (
        <StaticScenePoster themeId="cosmos" />
      )}
    </div>
  );
}

export default CosmicMandalaField;
