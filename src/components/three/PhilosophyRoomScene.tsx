import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createBrushedMetalRoughnessTexture,
  createEngravedBandTexture,
  createGlowParticleTexture,
  createGroundShadowTexture,
  createStoneVeiningTexture,
  createStudioEnvironment,
} from './sceneMaterials';
import {
  detectSoftwareGl,
  hasWebGlSupport,
  useReducedMotion,
} from '../../hooks/useDeviceCapabilities';
import { PHILOSOPHY_ROOM_COLLECTIONS } from '../../data/philosophyRoomCatalog';

interface PhilosophyRoomSceneProps {
  activeCollectionId: string | null;
  cameraResetNonce: number;
  onSelectCollection: (collectionId: string) => void;
  onSelectCenterSphere: () => void;
  onHoverLabelChange?: (label: string | null) => void;
  onFallbackRequested?: () => void;
}

function createGlassTabletTexture(
  code: string,
  glyph: string,
  title: string,
  subtitle: string,
  accentHex: string,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 512, 320);
    bg.addColorStop(0, 'rgba(13, 18, 38, 0.94)');
    bg.addColorStop(1, 'rgba(7, 10, 22, 0.96)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 320);

    // Subtle frame border
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 300);

    // Top badge
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`COLLECTION ${code}`, 34, 54);

    // Large symbolic motif
    ctx.font = 'bold 74px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(glyph, 474, 96);

    // Title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FAF7F0';
    ctx.font = '600 34px "Playfair Display", Georgia, serif';
    const words = title.split(' ');
    let line = '';
    let y = 148;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 436) {
        ctx.fillText(line, 34, y);
        line = w;
        y += 40;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 34, y);

    // Subtitle
    ctx.fillStyle = 'rgba(235, 232, 224, 0.78)';
    ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle.slice(0, 44), 34, 266);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return track(tex);
}

function createSculptedBustGroup(
  marbleMat: THREE.Material,
  brassMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const bust = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.44, 0.08),
    new THREE.Vector2(0.28, 0.18),
    new THREE.Vector2(0.54, 0.34),
    new THREE.Vector2(0.56, 0.56),
    new THREE.Vector2(0.22, 0.72),
    new THREE.Vector2(0.18, 0.88),
    new THREE.Vector2(0.28, 1.05),
    new THREE.Vector2(0.29, 1.24),
    new THREE.Vector2(0.21, 1.38),
    new THREE.Vector2(0.0, 1.43),
  ];
  const latheGeo = track(new THREE.LatheGeometry(profile, 24));
  const body = new THREE.Mesh(latheGeo, marbleMat);
  bust.add(body);

  // Sculptural brow & collar trim
  const collarGeo = track(new THREE.TorusGeometry(0.24, 0.032, 10, 24));
  const collar = new THREE.Mesh(collarGeo, brassMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.72;
  bust.add(collar);

  const haloGeo = track(new THREE.TorusGeometry(0.42, 0.018, 8, 32));
  const halo = new THREE.Mesh(haloGeo, brassMat);
  halo.position.set(0, 1.15, -0.08);
  bust.add(halo);

  return bust;
}

function createBookGroup(
  coverColor: string,
  brassMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const book = new THREE.Group();
  const coverMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(coverColor),
      roughness: 0.68,
      metalness: 0.14,
    })
  );
  const pageMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#EFE6D2'),
      roughness: 0.85,
      metalness: 0.02,
    })
  );

  const frontCover = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.92, 0.05)), coverMat);
  frontCover.position.z = 0.09;
  const backCover = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.92, 0.05)), coverMat);
  backCover.position.z = -0.09;
  const pages = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.86, 0.14)), pageMat);
  pages.position.x = 0.02;
  const spine = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.115, 0.92, 12, 1, false, 0, Math.PI)), coverMat);
  spine.rotation.y = Math.PI;
  spine.position.x = -0.34;
  const clasp = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.22, 0.21)), brassMat);
  clasp.position.x = 0.34;

  book.add(frontCover, backCover, pages, spine, clasp);
  return book;
}

export default function PhilosophyRoomScene({
  activeCollectionId,
  cameraResetNonce,
  onSelectCollection,
  onSelectCenterSphere,
  onHoverLabelChange,
  onFallbackRequested,
}: PhilosophyRoomSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const callbacksRef = useRef({
    onSelectCollection,
    onSelectCenterSphere,
    onHoverLabelChange,
    onFallbackRequested,
  });
  callbacksRef.current = {
    onSelectCollection,
    onSelectCenterSphere,
    onHoverLabelChange,
    onFallbackRequested,
  };

  const activeCollectionRef = useRef<string | null>(activeCollectionId);
  activeCollectionRef.current = activeCollectionId;

  const focusTargetRef = useRef<{
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
    active: boolean;
  }>({
    camPos: new THREE.Vector3(0, 6.4, 17.5),
    lookAt: new THREE.Vector3(0, 1.8, 0),
    active: false,
  });

  const stationPositionsRef = useRef<Map<string, THREE.Vector3>>(new Map());

  useEffect(() => {
    if (!activeCollectionId) {
      focusTargetRef.current = {
        camPos: new THREE.Vector3(0, 6.4, 17.5),
        lookAt: new THREE.Vector3(0, 1.8, 0),
        active: true,
      };
      return;
    }
    const pos = stationPositionsRef.current.get(activeCollectionId);
    if (pos) {
      const radial = pos.clone().setY(0).normalize();
      const camPos = pos.clone().addScaledVector(radial, -5.6);
      camPos.y = 3.5;
      const lookAt = pos.clone();
      lookAt.y = 2.25;
      focusTargetRef.current = { camPos, lookAt, active: true };
    }
  }, [activeCollectionId, cameraResetNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!hasWebGlSupport()) {
      callbacksRef.current.onFallbackRequested?.();
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
        alpha: false,
      });
    } catch {
      callbacksRef.current.onFallbackRequested?.();
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060813');
    scene.fog = new THREE.FogExp2('#060813', 0.021);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 140);
    camera.position.set(0, 6.4, 17.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 6;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.target.set(0, 1.8, 0);

    createStudioEnvironment(renderer, scene, track, 0.9);

    // Warm/cool museum lighting
    const hemi = new THREE.HemisphereLight('#92C5FF', '#12101A', 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFE5B4', 1.9);
    keyLight.position.set(9, 15, 11);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 42;
      keyLight.shadow.camera.left = -16;
      keyLight.shadow.camera.right = 16;
      keyLight.shadow.camera.top = 16;
      keyLight.shadow.camera.bottom = -16;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const coreLight = new THREE.PointLight('#EEC26A', 2.4, 24);
    coreLight.position.set(0, 2.8, 0);
    scene.add(coreLight);

    // Shared procedural PBR textures & materials
    const stoneTex = createStoneVeiningTexture(track, '#EAE2D2', '#B5A58B');
    const metalRoughTex = createBrushedMetalRoughnessTexture(track);
    const engravedTex = createEngravedBandTexture(track, '#E2B65A', '#47300A');
    const shadowTex = createGroundShadowTexture(track, '#000000');
    const glowTex = createGlowParticleTexture(track);

    const marbleMat = track(
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: new THREE.Color('#FFFFFF'),
        roughness: 0.72,
        metalness: 0.06,
      })
    );

    const darkObsidianMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#0E1326'),
        roughness: 0.34,
        metalness: 0.35,
      })
    );

    const brassMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#E8BA5D'),
        roughnessMap: metalRoughTex,
        roughness: 0.28,
        metalness: 0.88,
      })
    );

    const engravedRingMat = track(
      new THREE.MeshStandardMaterial({
        map: engravedTex,
        color: new THREE.Color('#FFFFFF'),
        roughness: 0.32,
        metalness: 0.82,
      })
    );

    // Museum floor & concentric brass inlay rings (offset >= 0.02 to prevent z-fighting)
    const floorMesh = new THREE.Mesh(
      track(new THREE.CircleGeometry(24, 64)),
      track(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color('#080C1B'),
          roughness: 0.56,
          metalness: 0.25,
        })
      )
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    [4.4, 8.6, 13.4].forEach((radius, idx) => {
      const ring = new THREE.Mesh(
        track(new THREE.RingGeometry(radius - 0.05, radius + 0.05, 72)),
        brassMat
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02 + idx * 0.005;
      scene.add(ring);
    });

    // 1. CENTRAL INTERACTIVE KNOWLEDGE SPHERE (Composite multi-part group)
    const centerSphereGroup = new THREE.Group();
    centerSphereGroup.userData = { kind: 'center' };

    const centerPedestal = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.5, 1.95, 0.65, 32)),
      darkObsidianMat
    );
    centerPedestal.position.y = 0.325;
    centerSphereGroup.add(centerPedestal);

    const centerCollar = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.62, 0.06, 12, 48)),
      brassMat
    );
    centerCollar.rotation.x = Math.PI / 2;
    centerCollar.position.y = 0.66;
    centerSphereGroup.add(centerCollar);

    const outerGlassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#DDF1FF'),
        roughness: 0.1,
        metalness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.72,
        transparent: true,
        opacity: isSoftwareGl ? 0.36 : 0.9,
        thickness: 1.2,
      })
    );
    const outerOrb = new THREE.Mesh(track(new THREE.SphereGeometry(1.42, 32, 32)), outerGlassMat);
    outerOrb.position.y = 2.65;
    centerSphereGroup.add(outerOrb);

    const innerSeedMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#EEC26A'),
        emissive: new THREE.Color('#DF9E38'),
        emissiveIntensity: 1.15,
        roughness: 0.2,
        metalness: 0.8,
      })
    );
    const innerSeed = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.62, 0)), innerSeedMat);
    innerSeed.position.y = 2.65;
    centerSphereGroup.add(innerSeed);

    const gimbal1 = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.82, 0.055, 14, 64)),
      engravedRingMat
    );
    gimbal1.position.y = 2.65;
    centerSphereGroup.add(gimbal1);

    const gimbal2 = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.15, 0.042, 14, 64)),
      brassMat
    );
    gimbal2.position.y = 2.65;
    gimbal2.rotation.x = Math.PI / 3;
    centerSphereGroup.add(gimbal2);

    scene.add(centerSphereGroup);

    // 2. EIGHT INTERACTIVE COLLECTION STATIONS (Pedestal + Bust/Artifact + Holographic Tablet)
    const interactables: THREE.Object3D[] = [outerOrb, innerSeed];
    const stationGroups: {
      id: string;
      group: THREE.Group;
      tablet: THREE.Mesh;
      bust: THREE.Group;
      haloColor: THREE.Color;
      baseY: number;
    }[] = [];

    const ringRadius = 9.6;
    PHILOSOPHY_ROOM_COLLECTIONS.forEach((col, i) => {
      const angle =
        (i / PHILOSOPHY_ROOM_COLLECTIONS.length) * Math.PI * 2 - Math.PI / 2 + Math.PI / 8;
      const sx = Math.cos(angle) * ringRadius;
      const sz = Math.sin(angle) * ringRadius;

      const station = new THREE.Group();
      station.position.set(sx, 0, sz);
      station.lookAt(0, 0, 0);
      station.userData = { kind: 'collection', collectionId: col.id, title: col.title };

      stationPositionsRef.current.set(col.id, new THREE.Vector3(sx, 0, sz));

      // Contact shadow disc
      const shadowDisc = new THREE.Mesh(
        track(new THREE.CircleGeometry(1.35, 24)),
        track(
          new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            opacity: 0.45,
            depthWrite: false,
          })
        )
      );
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = 0.025;
      station.add(shadowDisc);

      // Stepped stone pedestal
      const plinthBase = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.95, 1.12, 0.3, 24)),
        darkObsidianMat
      );
      plinthBase.position.y = 0.15;
      station.add(plinthBase);

      const plinthShaft = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.68, 0.78, 1.35, 20)),
        marbleMat
      );
      plinthShaft.position.y = 0.98;
      plinthShaft.castShadow = !isSoftwareGl;
      station.add(plinthShaft);

      const plinthCap = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.84, 0.72, 0.18, 24)),
        brassMat
      );
      plinthCap.position.y = 1.72;
      station.add(plinthCap);

      // Sculpted philosopher bust or sacred geometric ornament on top
      const bust = createSculptedBustGroup(marbleMat, brassMat, track);
      bust.position.y = 1.81;
      bust.scale.setScalar(0.78);
      station.add(bust);

      // Floating holographic glass tablet displaying collection title & glyph
      const tabletTex = createGlassTabletTexture(
        col.code,
        col.motifGlyph,
        col.title,
        col.subtitle,
        col.accentHex,
        track
      );
      const tabletMat = track(
        new THREE.MeshStandardMaterial({
          map: tabletTex,
          color: new THREE.Color('#FFFFFF'),
          emissiveMap: tabletTex,
          emissive: new THREE.Color('#FFFFFF'),
          emissiveIntensity: 0.48,
          roughness: 0.2,
          metalness: 0.1,
          transparent: true,
          opacity: 0.96,
          side: THREE.FrontSide,
        })
      );
      const tablet = new THREE.Mesh(track(new THREE.PlaneGeometry(2.35, 1.47)), tabletMat);
      tablet.position.set(0, 3.62, 0);
      tablet.rotation.y =
        Math.atan2(camera.position.x - sx, camera.position.z - sz) - station.rotation.y;
      tablet.userData = { kind: 'collection', collectionId: col.id, title: col.title };
      station.add(tablet);

      // Tag interactive parts for fast flat raycasting
      plinthShaft.userData = { kind: 'collection', collectionId: col.id, title: col.title };
      interactables.push(tablet, plinthShaft);

      scene.add(station);
      stationGroups.push({
        id: col.id,
        group: station,
        tablet,
        bust,
        haloColor: new THREE.Color(col.accentHex),
        baseY: 3.62,
      });
    });

    // 3. FLOATING MULTI-PART 3D BOOKS orbiting gracefully
    const bookColors = ['#6D232B', '#1C3F6E', '#2A5542', '#5B3A1D', '#37245C'];
    const floatingBooks: {
      group: THREE.Group;
      angle: number;
      radius: number;
      speed: number;
      baseY: number;
      phase: number;
    }[] = [];

    for (let b = 0; b < 14; b++) {
      const book = createBookGroup(bookColors[b % bookColors.length], brassMat, track);
      const radius = 5.4 + (b % 4) * 1.9;
      const angle = (b / 14) * Math.PI * 2;
      const baseY = 3.2 + (b % 5) * 0.75;
      book.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
      book.rotation.set(0.2 * (b % 3), angle + Math.PI / 2, 0.14);
      scene.add(book);
      floatingBooks.push({
        group: book,
        angle,
        radius,
        speed: 0.045 + (b % 3) * 0.015,
        baseY,
        phase: b * 0.85,
      });
    }

    // 4. STARLIGHT & GOLDEN DUST PARTICLES
    const particleCount = isSoftwareGl ? 180 : 520;
    const positions = new Float32Array(particleCount * 3);
    for (let p = 0; p < particleCount; p++) {
      const r = 3 + ((p * 37) % 220) / 10;
      const theta = p * 2.39996;
      const y = 0.6 + ((p * 19) % 100) / 10;
      positions[p * 3] = Math.cos(theta) * r;
      positions[p * 3 + 1] = y;
      positions[p * 3 + 2] = Math.sin(theta) * r;
    }
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = track(
      new THREE.PointsMaterial({
        size: 0.24,
        map: glowTex,
        color: new THREE.Color('#F3D38D'),
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting & mouse parallax state (reusing scratch vectors outside loop)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const mouseParallax = new THREE.Vector2(0, 0);
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      mouseParallax.set(nx * 0.45, ny * 0.22);

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData as { kind?: string; title?: string };
        renderer.domElement.style.cursor = 'pointer';
        callbacksRef.current.onHoverLabelChange?.(
          ud.kind === 'center' ? 'Universal Knowledge Sphere (Surprise Topic)' : ud.title || null
        );
      } else {
        renderer.domElement.style.cursor = 'grab';
        callbacksRef.current.onHoverLabelChange?.(null);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      focusTargetRef.current.active = false;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Drag orbit, not a click

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData as { kind?: string; collectionId?: string };
        if (ud.kind === 'center') {
          callbacksRef.current.onSelectCenterSphere();
        } else if (ud.kind === 'collection' && ud.collectionId) {
          callbacksRef.current.onSelectCollection(ud.collectionId);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!reducedMotion) {
        elapsed += dt;
        innerSeed.rotation.y += dt * 0.45;
        innerSeed.rotation.x += dt * 0.22;
        gimbal1.rotation.y += dt * 0.25;
        gimbal2.rotation.z -= dt * 0.18;
        particles.rotation.y += dt * 0.018;

        for (const fb of floatingBooks) {
          const curA = fb.angle + elapsed * fb.speed;
          fb.group.position.x = Math.cos(curA) * fb.radius;
          fb.group.position.z = Math.sin(curA) * fb.radius;
          fb.group.position.y = fb.baseY + Math.sin(elapsed * 1.1 + fb.phase) * 0.28;
          fb.group.rotation.y = -curA;
        }

        for (const st of stationGroups) {
          const isSelected = activeCollectionRef.current === st.id;
          st.tablet.position.y =
            st.baseY + Math.sin(elapsed * 1.3 + st.group.position.x) * 0.08 + (isSelected ? 0.15 : 0);
          st.tablet.scale.setScalar(isSelected ? 1.09 : 1.0);
          st.tablet.rotation.y =
            Math.atan2(
              camera.position.x - st.group.position.x,
              camera.position.z - st.group.position.z
            ) - st.group.rotation.y;
          st.bust.rotation.y = Math.sin(elapsed * 0.45 + st.group.position.z) * 0.14;
        }
      }

      if (focusTargetRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          focusTargetRef.current.camPos.x + mouseParallax.x,
          4.2,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          focusTargetRef.current.camPos.y + mouseParallax.y,
          4.2,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          focusTargetRef.current.camPos.z,
          4.2,
          dt
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          focusTargetRef.current.lookAt.x,
          4.6,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          focusTargetRef.current.lookAt.y,
          4.6,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          focusTargetRef.current.lookAt.z,
          4.6,
          dt
        );
        if (camera.position.distanceTo(focusTargetRef.current.camPos) < 0.08) {
          focusTargetRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        timerId = window.setTimeout(() => {
          rafId = window.requestAnimationFrame(tick);
        }, 42);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      data-testid="philosophy-room-canvas"
      className="absolute inset-0 w-full h-full"
      aria-label="Interactive 3D Philosophy Room museum stage"
    />
  );
}
