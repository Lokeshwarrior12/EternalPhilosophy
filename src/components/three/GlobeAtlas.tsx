import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Globe, List } from 'lucide-react';
import type { RegionWithCount } from '../../lib/api';
import { detectSoftwareGl, hasWebGlSupport } from '../../hooks/useDeviceCapabilities';

interface GlobeAtlasProps {
  regions: RegionWithCount[];
  selectedRegion: RegionWithCount | null;
  onSelectRegion: (region: RegionWithCount) => void;
}

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function createGraticuleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0D132B');
  grad.addColorStop(0.5, '#131B3A');
  grad.addColorStop(1, '#0B1024');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle continental/latitudinal celestial cartography lines
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.22)';
  ctx.lineWidth = 1;
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * 512;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }
  for (let lng = -180; lng <= 180; lng += 20) {
    const x = ((lng + 180) / 360) * 1024;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Equator highlight
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.48)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(1024, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function GlobeAtlas({ regions, selectedRegion, onSelectRegion }: GlobeAtlasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelectRegion);
  onSelectRef.current = onSelectRegion;

  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() =>
    hasWebGlSupport() ? '3d' : '2d'
  );

  useEffect(() => {
    if (viewMode !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#080912');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 2.5, 9.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0x8899cc, 0x161224, 0.9));
    const key = new THREE.DirectionalLight(0xffe1b0, 1.9);
    key.position.set(8, 10, 8);
    scene.add(key);

    // Composite Globe Assembly
    const globeGroup = new THREE.Group();
    const globeTex = createGraticuleTexture();
    globeTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const sphereGeo = new THREE.SphereGeometry(2.6, 48, 32);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: globeTex,
      roughness: 0.55,
      metalness: 0.25,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);

    const ringGeo = new THREE.TorusGeometry(2.92, 0.025, 12, 72);
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4a359,
      metalness: 0.9,
      roughness: 0.2,
    });
    const meridianRing = new THREE.Mesh(ringGeo, brassMat);
    const eqRing = new THREE.Mesh(ringGeo, brassMat);
    eqRing.rotation.x = Math.PI / 2;

    globeGroup.add(sphereMesh, meridianRing, eqRing);

    // Regional beacons
    const beaconBaseGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.25, 12);
    const beaconTipGeo = new THREE.OctahedronGeometry(0.11, 0);
    const hitGeo = new THREE.SphereGeometry(0.32, 8, 8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const interactables: THREE.Object3D[] = [];
    const beaconMats: THREE.Material[] = [];

    regions.forEach((region) => {
      const surfacePos = latLngToVec3(region.lat, region.lng, 2.62);
      const isSelected = selectedRegion?.id === region.id;
      const beaconGroup = new THREE.Group();
      beaconGroup.position.copy(surfacePos);
      beaconGroup.lookAt(surfacePos.clone().multiplyScalar(2));
      beaconGroup.rotateX(Math.PI / 2);

      const mat = new THREE.MeshPhysicalMaterial({
        color: isSelected ? 0xffe4a0 : 0x4ea89b,
        emissive: isSelected ? 0xd4a359 : 0x4ea89b,
        emissiveIntensity: isSelected ? 0.9 : 0.45,
        roughness: 0.2,
        metalness: 0.3,
      });
      beaconMats.push(mat);

      const stem = new THREE.Mesh(beaconBaseGeo, brassMat);
      stem.position.y = 0.12;
      const tip = new THREE.Mesh(beaconTipGeo, mat);
      tip.position.y = 0.32;
      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.y = 0.2;
      hit.userData.region = region;

      beaconGroup.add(stem, tip, hit);
      globeGroup.add(beaconGroup);
      interactables.push(hit);
    });

    scene.add(globeGroup);

    // Rotate camera toward selected region
    if (selectedRegion) {
      const targetPos = latLngToVec3(selectedRegion.lat, selectedRegion.lng, 8.0);
      camera.position.copy(targetPos);
      camera.lookAt(0, 0, 0);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 4.6;
    controls.maxDistance = 14;

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;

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

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onClick = (ev: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const picked = hits[0].object.userData.region as RegionWithCount | undefined;
        if (picked) onSelectRef.current(picked);
      }
    };
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('click', onClick);
      controls.dispose();
      envTex.dispose();
      globeTex.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      ringGeo.dispose();
      brassMat.dispose();
      beaconBaseGeo.dispose();
      beaconTipGeo.dispose();
      hitGeo.dispose();
      hitMat.dispose();
      beaconMats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [regions, selectedRegion?.id, viewMode]);

  return (
    <div className="relative rounded-xl border border-white/10 bg-[#080912] overflow-hidden min-h-[460px]">
      <div className="absolute top-3 right-3 z-10">
        <button
          type="button"
          onClick={() => setViewMode((m) => (m === '3d' ? '2d' : '3d'))}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-white/15 rounded-md bg-[#0B0E1D]/92 text-[#ECEBF4] hover:border-[#D4A359]/60 cursor-pointer"
        >
          {viewMode === '3d' ? (
            <>
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>2D Region List</span>
            </>
          ) : (
            <>
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>3D Globe</span>
            </>
          )}
        </button>
      </div>

      {viewMode === '3d' ? (
        <div ref={mountRef} data-testid="atlas-globe-canvas" className="w-full h-[460px]" />
      ) : (
        <div className="p-5 pt-14 grid grid-cols-1 sm:grid-cols-2 gap-3 h-[460px] overflow-y-auto">
          {regions.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectRegion(r)}
              className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                selectedRegion?.id === r.id
                  ? 'border-[#D4A359] bg-[#161B33]'
                  : 'border-white/10 bg-[#0F1224] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif-display text-lg font-semibold text-[#ECEBF4]">
                  {r.name}
                </span>
                <span className="font-mono-tabular text-xs text-[#D4A359]">
                  {r.count} entries
                </span>
              </div>
              <p className="text-xs text-[#9DA2BE] mt-1 leading-relaxed">{r.description}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
