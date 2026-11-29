import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Compass, List, RotateCcw } from 'lucide-react';
import type { Domain } from '../../shared/types';
import { detectSoftwareGl, hasWebGlSupport, useReducedMotion } from '../../hooks/useDeviceCapabilities';

interface UniverseSceneProps {
  domains: Domain[];
  onSelectDomain: (domain: Domain) => void;
}

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();

export function UniverseScene({ domains, onSelectDomain }: UniverseSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelectDomain);
  onSelectRef.current = onSelectDomain;

  const reducedMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() =>
    hasWebGlSupport() ? '3d' : '2d'
  );
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activeDomain, setActiveDomain] = useState<Domain | null>(domains[0] ?? null);
  const [hoveredDomain, setHoveredDomain] = useState<Domain | null>(null);
  const [isOrbitPaused, setIsOrbitPaused] = useState(false);

  const cameraTargetRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(0, 7.5, 22),
    lookAt: new THREE.Vector3(0, 0, 0),
  });
  const pausedRef = useRef(false);
  pausedRef.current = isOrbitPaused || reducedMotion;

  const domainPositionsRef = useRef<Map<string, THREE.Vector3>>(new Map());

  const focusDomainIn3D = (domain: Domain) => {
    setActiveDomain(domain);
    const pos = domainPositionsRef.current.get(domain.id);
    if (pos) {
      const dir = pos.clone().normalize();
      cameraTargetRef.current.pos.copy(pos).addScaledVector(dir, 5.5).add(new THREE.Vector3(0, 2.2, 4.5));
      cameraTargetRef.current.lookAt.copy(pos);
      cameraTargetRef.current.active = true;
    }
  };

  const resetCamera = () => {
    cameraTargetRef.current.pos.set(0, 8.5, 23);
    cameraTargetRef.current.lookAt.set(0, 0, 0);
    cameraTargetRef.current.active = true;
    setActiveDomain(domains[0] ?? null);
  };

  useEffect(() => {
    if (viewMode !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 1024;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#080912');
    scene.fog = new THREE.FogExp2('#080912', 0.017);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 160);
    camera.position.set(0, 8.5, 23);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = false;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-point warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0x8899cc, 0x161224, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe1b0, 2.2);
    keyLight.position.set(12, 16, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4ea89b, 1.3);
    rimLight.position.set(-14, -6, -12);
    scene.add(rimLight);

    // Composite 7-part Celestial Astrolabe Core at (0,0,0)
    const astrolabeGroup = new THREE.Group();
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4a359,
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.4,
    });
    const darkBronzeMat = new THREE.MeshStandardMaterial({
      color: 0x3b3248,
      metalness: 0.65,
      roughness: 0.48,
    });
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe6b3,
      emissive: 0xd4a359,
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.1,
    });

    const outerRingGeo = new THREE.TorusGeometry(2.15, 0.045, 16, 64);
    const midRingGeo = new THREE.TorusGeometry(1.65, 0.035, 16, 64);
    const innerRingGeo = new THREE.TorusGeometry(1.15, 0.03, 16, 56);
    const axleGeo = new THREE.CylinderGeometry(0.03, 0.03, 4.5, 12);
    const coreCrystalGeo = new THREE.OctahedronGeometry(0.62, 0);
    const finialGeo = new THREE.ConeGeometry(0.11, 0.34, 8);

    const outerRing = new THREE.Mesh(outerRingGeo, brassMat);
    outerRing.rotation.x = Math.PI / 5;
    const midRing = new THREE.Mesh(midRingGeo, darkBronzeMat);
    midRing.rotation.y = Math.PI / 3;
    const innerRing = new THREE.Mesh(innerRingGeo, brassMat);
    innerRing.rotation.z = Math.PI / 4;
    const axisSpindle = new THREE.Mesh(axleGeo, darkBronzeMat);
    const coreCrystal = new THREE.Mesh(coreCrystalGeo, crystalMat);
    const topFinial = new THREE.Mesh(finialGeo, brassMat);
    topFinial.position.y = 2.35;
    const botFinial = new THREE.Mesh(finialGeo, brassMat);
    botFinial.position.y = -2.35;
    botFinial.rotation.x = Math.PI;

    astrolabeGroup.add(outerRing, midRing, innerRing, axisSpindle, coreCrystal, topFinial, botFinial);
    scene.add(astrolabeGroup);

    // Instanced cosmic starfield
    const starCount = 220;
    const starGeo = new THREE.IcosahedronGeometry(0.055, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const starsMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    const starColor = new THREE.Color();

    for (let i = 0; i < starCount; i++) {
      const r = 14 + (i % 9) * 3.2;
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      dummy.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.65,
        r * Math.sin(phi) * Math.sin(theta)
      );
      const scale = 0.55 + ((i * 7) % 10) * 0.1;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      starsMesh.setMatrixAt(i, dummy.matrix);

      if (i % 5 === 0) starColor.set('#D4A359');
      else if (i % 7 === 0) starColor.set('#4EA89B');
      else starColor.set('#B9C0E0');
      starsMesh.setColorAt(i, starColor);
    }
    starsMesh.instanceMatrix.needsUpdate = true;
    if (starsMesh.instanceColor) starsMesh.instanceColor.needsUpdate = true;
    starsMesh.computeBoundingSphere();
    scene.add(starsMesh);

    // Domain constellation nodes + orbital rings
    const interactables: THREE.Object3D[] = [];
    const domainNodeGroups: { domain: Domain; group: THREE.Group; angle: number }[] = [];
    const orbitRingGeoCache: THREE.BufferGeometry[] = [];
    const nodeCoreGeo = new THREE.IcosahedronGeometry(0.38, 1);
    const nodeHaloGeo = new THREE.TorusGeometry(0.62, 0.025, 12, 36);
    const hitProxyGeo = new THREE.SphereGeometry(0.95, 12, 12);
    const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });

    domains.forEach((domain, idx) => {
      const orbitRadius = 3.8 + idx * 1.18;
      const tilt = domain.orbitTilt;

      // Orbit ring
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 72; s++) {
        const a = (s / 72) * Math.PI * 2;
        const x = Math.cos(a) * orbitRadius;
        const z = Math.sin(a) * orbitRadius;
        const y = Math.sin(a) * orbitRadius * Math.sin(tilt);
        pts.push(new THREE.Vector3(x, y, z));
      }
      const ringGeo = new THREE.BufferGeometry().setFromPoints(pts);
      orbitRingGeoCache.push(ringGeo);
      const ringMat = new THREE.LineBasicMaterial({
        color: domain.accentHex,
        transparent: true,
        opacity: 0.24,
      });
      scene.add(new THREE.Line(ringGeo, ringMat));

      // Composite 3-part node cluster
      const nodeGroup = new THREE.Group();
      const angle = idx * 0.78 + 0.4;
      const x = Math.cos(angle) * orbitRadius;
      const z = Math.sin(angle) * orbitRadius;
      const y = Math.sin(angle) * orbitRadius * Math.sin(tilt);
      nodeGroup.position.set(x, y, z);
      domainPositionsRef.current.set(domain.id, nodeGroup.position.clone());

      const coreMat = new THREE.MeshPhysicalMaterial({
        color: domain.accentHex,
        emissive: domain.accentHex,
        emissiveIntensity: 0.42,
        roughness: 0.2,
        metalness: 0.35,
      });
      const haloMat = new THREE.MeshStandardMaterial({
        color: 0xd4a359,
        metalness: 0.85,
        roughness: 0.28,
      });

      const coreMesh = new THREE.Mesh(nodeCoreGeo, coreMat);
      const haloMesh = new THREE.Mesh(nodeHaloGeo, haloMat);
      haloMesh.rotation.x = Math.PI / 2.4;
      const hitMesh = new THREE.Mesh(hitProxyGeo, hitProxyMat);
      hitMesh.userData.domain = domain;

      nodeGroup.add(coreMesh, haloMesh, hitMesh);
      scene.add(nodeGroup);
      interactables.push(hitMesh);
      domainNodeGroups.push({ domain, group: nodeGroup, angle });
    });

    // Light threads connecting neighboring domains
    const threadPoints: THREE.Vector3[] = [];
    for (let i = 0; i < domainNodeGroups.length; i++) {
      const a = domainNodeGroups[i].group.position;
      const b = domainNodeGroups[(i + 1) % domainNodeGroups.length].group.position;
      const c = domainNodeGroups[(i + 3) % domainNodeGroups.length].group.position;
      threadPoints.push(a.clone(), b.clone(), a.clone(), c.clone());
    }
    const threadGeo = new THREE.BufferGeometry().setFromPoints(threadPoints);
    const threadMat = new THREE.LineBasicMaterial({
      color: 0xd4a359,
      transparent: true,
      opacity: 0.16,
    });
    const threads = new THREE.LineSegments(threadGeo, threadMat);
    scene.add(threads);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6;
    controls.maxDistance = 42;
    controls.addEventListener('start', () => {
      cameraTargetRef.current.active = false;
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let lastHoverCheck = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const d = hits[0].object.userData.domain as Domain | undefined;
        setHoveredDomain(d ?? null);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredDomain(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onClick = (ev: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const d = hits[0].object.userData.domain as Domain | undefined;
        if (d) {
          focusDomainIn3D(d);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1024;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current) {
        outerRing.rotation.z += dt * 0.16;
        midRing.rotation.x += dt * 0.22;
        innerRing.rotation.y += dt * 0.28;
        coreCrystal.rotation.y -= dt * 0.35;

        domainNodeGroups.forEach((entry, idx) => {
          entry.group.rotation.y += dt * (0.25 + idx * 0.02);
        });
      }

      if (cameraTargetRef.current.active) {
        const lambda = 4.2;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          cameraTargetRef.current.pos.x,
          lambda,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          cameraTargetRef.current.pos.y,
          lambda,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          cameraTargetRef.current.pos.z,
          lambda,
          dt
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          cameraTargetRef.current.lookAt.x,
          lambda,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          cameraTargetRef.current.lookAt.y,
          lambda,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          cameraTargetRef.current.lookAt.z,
          lambda,
          dt
        );

        _vec3A.copy(camera.position);
        _vec3B.copy(cameraTargetRef.current.pos);
        if (_vec3A.distanceToSquared(_vec3B) < 0.02) {
          cameraTargetRef.current.active = false;
        }
      }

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
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      controls.dispose();
      envTex.dispose();
      outerRingGeo.dispose();
      midRingGeo.dispose();
      innerRingGeo.dispose();
      axleGeo.dispose();
      coreCrystalGeo.dispose();
      finialGeo.dispose();
      starGeo.dispose();
      starMat.dispose();
      nodeCoreGeo.dispose();
      nodeHaloGeo.dispose();
      hitProxyGeo.dispose();
      hitProxyMat.dispose();
      threadGeo.dispose();
      threadMat.dispose();
      orbitRingGeoCache.forEach((g) => g.dispose());
      brassMat.dispose();
      darkBronzeMat.dispose();
      crystalMat.dispose();
      renderer.dispose();
    };
  }, [domains, viewMode]);

  return (
    <section
      aria-label="Living Cosmos of Thought 3D Knowledge Universe"
      className="relative w-full h-[540px] lg:h-[620px] rounded-xl border border-white/10 overflow-hidden bg-[#080912]"
    >
      {/* Top-left subtle header & 2D/3D switcher */}
      <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-10 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-4 pointer-events-none">
        <div className="pointer-events-auto bg-[#0B0E1D]/92 border border-white/10 rounded-lg px-3.5 py-2 sm:px-4 sm:py-2.5 w-full sm:w-auto sm:max-w-md">
          <p className="text-xs text-[#D4A359] font-medium">
            {hoveredDomain
              ? `Constellation: ${hoveredDomain.name}`
              : activeDomain
                ? `Selected Domain: ${activeDomain.name}`
                : 'Ten Knowledge Galaxies · 45 Master Libraries'}
          </p>
          <p className="text-xs text-[#9DA2BE] mt-0.5 line-clamp-1">
            {(hoveredDomain ?? activeDomain)?.description ??
              'Drag to orbit, scroll to zoom, or select a constellation below.'}
          </p>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2 shrink-0">
          {activeDomain && (
            <button
              type="button"
              onClick={() => onSelectRef.current(activeDomain)}
              className="px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-medium bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open {activeDomain.name}
            </button>
          )}
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === '3d' ? '2d' : '3d'))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 text-xs font-medium bg-[#0B0E1D]/92 text-[#ECEBF4] border border-white/15 rounded-lg hover:border-[#D4A359]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {viewMode === '3d' ? (
              <>
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>2D List View</span>
              </>
            ) : (
              <>
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>3D Cosmos View</span>
              </>
            )}
          </button>
        </div>
      </div>

      {viewMode === '3d' ? (
        <>
          <div
            ref={mountRef}
            data-testid="universe-3d-canvas"
            className="w-full h-full"
          />

          {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(920px,94%)] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              aria-expanded={!dockCollapsed}
              className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 text-xs text-[#9DA2BE] bg-[#0B0E1D]/92 border border-white/10 rounded-md hover:text-[#ECEBF4] transition-colors cursor-pointer"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show Cosmos Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div className="w-full bg-[#0B0E1D]/92 border border-white/12 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 overflow-x-auto">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {domains.slice(0, 6).map((d) => {
                    const selected = activeDomain?.id === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => focusDomainIn3D(d)}
                        className={`px-2.5 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selected
                            ? 'bg-[#D4A359] text-[#080912] font-semibold'
                            : 'text-[#C6CBE0] hover:bg-white/10'
                        }`}
                      >
                        {d.name}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1.5 shrink-0 border-l border-white/10 pl-2">
                  <button
                    type="button"
                    onClick={() => setIsOrbitPaused((p) => !p)}
                    className="px-2.5 py-1.5 text-xs text-[#C6CBE0] hover:bg-white/10 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isOrbitPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={resetCamera}
                    aria-label="Reset camera"
                    className="p-1.5 text-[#C6CBE0] hover:bg-white/10 rounded-md cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div
          data-testid="universe-2d-fallback"
          className="w-full h-full pt-20 pb-6 px-6 overflow-y-auto bg-[#0B0E1D]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {domains.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectRef.current(d)}
                className="text-left p-4 rounded-lg border border-white/10 bg-[#12162A] hover:border-[#D4A359]/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif-display text-lg font-semibold text-[#ECEBF4]">
                    {d.name}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: d.accentHex }}
                    aria-hidden="true"
                  />
                </div>
                <p className="text-xs text-[#9DA2BE] mt-1.5 leading-relaxed">{d.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
