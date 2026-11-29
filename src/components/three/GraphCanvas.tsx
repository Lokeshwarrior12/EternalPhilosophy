import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { List, Network, RotateCcw } from 'lucide-react';
import type { KnowledgeObject, Relationship, RelationshipClass } from '../../shared/types';
import { detectSoftwareGl, hasWebGlSupport } from '../../hooks/useDeviceCapabilities';

interface GraphCanvasProps {
  nodes: KnowledgeObject[];
  edges: Relationship[];
  activeClasses: RelationshipClass[];
  onToggleClass: (cls: RelationshipClass) => void;
  onOpenObject: (slug: string) => void;
}

const EDGE_COLORS: Record<RelationshipClass, string> = {
  influence: '#D4A359',
  similarity: '#4EA89B',
  disagreement: '#D97757',
};

const NODE_COLORS: Record<string, string> = {
  school: '#D4A359',
  thinker: '#E09F3E',
  text: '#C97B63',
  concept: '#8B7EC8',
  theory: '#4EA89B',
  tradition: '#7FA67B',
  practice: '#63A4C7',
};

function computeDeterministicLayout(
  nodes: KnowledgeObject[],
  edges: Relationship[]
): Map<string, THREE.Vector3> {
  const pos = new Map<string, THREE.Vector3>();
  const vel = new Map<string, THREE.Vector3>();

  nodes.forEach((n, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / Math.max(1, nodes.length));
    const theta = i * 2.39996;
    const r = 7.5;
    pos.set(
      n.slug,
      new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.75,
        r * Math.sin(phi) * Math.sin(theta)
      )
    );
    vel.set(n.slug, new THREE.Vector3());
  });

  // 70 deterministic relaxation steps
  const delta = new THREE.Vector3();
  for (let step = 0; step < 70; step++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i].slug;
        const b = nodes[j].slug;
        const pa = pos.get(a)!;
        const pb = pos.get(b)!;
        delta.subVectors(pa, pb);
        const distSq = Math.max(0.4, delta.lengthSq());
        const repulse = 2.6 / distSq;
        delta.normalize().multiplyScalar(repulse);
        vel.get(a)!.add(delta);
        vel.get(b)!.sub(delta);
      }
    }

    for (const edge of edges) {
      const pa = pos.get(edge.fromSlug);
      const pb = pos.get(edge.toSlug);
      if (!pa || !pb) continue;
      delta.subVectors(pb, pa);
      const dist = delta.length();
      const target = 4.2;
      const force = (dist - target) * 0.06;
      delta.normalize().multiplyScalar(force);
      vel.get(edge.fromSlug)!.add(delta);
      vel.get(edge.toSlug)!.sub(delta);
    }

    for (const n of nodes) {
      const p = pos.get(n.slug)!;
      const v = vel.get(n.slug)!;
      // Gentle centering pull
      v.addScaledVector(p, -0.015);
      p.addScaledVector(v, 0.25);
      v.multiplyScalar(0.5);
    }
  }

  return pos;
}

export function GraphCanvas({
  nodes,
  edges,
  activeClasses,
  onToggleClass,
  onOpenObject,
}: GraphCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() =>
    hasWebGlSupport() ? '3d' : '2d'
  );
  const [selectedNode, setSelectedNode] = useState<KnowledgeObject | null>(nodes[0] ?? null);
  const resetTriggerRef = useRef(0);
  const [resetTick, setResetTick] = useState(0);

  const layoutPositions = useMemo(() => computeDeterministicLayout(nodes, edges), [nodes, edges]);

  const connectedEdges = useMemo(() => {
    if (!selectedNode) return [];
    return edges.filter(
      (e) => e.fromSlug === selectedNode.slug || e.toSlug === selectedNode.slug
    );
  }, [edges, selectedNode]);

  useEffect(() => {
    if (viewMode !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#080912');
    scene.fog = new THREE.FogExp2('#080912', 0.014);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 150);
    camera.position.set(0, 5, 19);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0x9fb0df, 0x161224, 0.95));
    const key = new THREE.DirectionalLight(0xffe1b0, 1.8);
    key.position.set(10, 12, 10);
    scene.add(key);

    // Subtle ambient star dust
    const dustGeo = new THREE.OctahedronGeometry(0.05, 0);
    const dustMat = new THREE.MeshBasicMaterial({ color: 0x6c7399 });
    const dustCount = 100;
    const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < dustCount; i++) {
      const r = 14 + (i % 6) * 2.5;
      const th = i * 2.39996;
      const ph = Math.acos(1 - (2 * (i + 0.5)) / dustCount);
      dummy.position.set(
        r * Math.sin(ph) * Math.cos(th),
        r * Math.cos(ph),
        r * Math.sin(ph) * Math.sin(th)
      );
      dummy.updateMatrix();
      dustMesh.setMatrixAt(i, dummy.matrix);
    }
    dustMesh.instanceMatrix.needsUpdate = true;
    dustMesh.computeBoundingSphere();
    scene.add(dustMesh);

    // Graph nodes (composite sphere + orbital collar)
    const nodeGeo = new THREE.IcosahedronGeometry(0.42, 2);
    const collarGeo = new THREE.TorusGeometry(0.58, 0.02, 8, 24);
    const hitGeo = new THREE.SphereGeometry(0.85, 10, 10);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    const interactables: THREE.Object3D[] = [];
    const nodeGeosMats: THREE.Material[] = [];

    nodes.forEach((node) => {
      const p = layoutPositions.get(node.slug) ?? new THREE.Vector3();
      const group = new THREE.Group();
      group.position.copy(p);

      const hex = NODE_COLORS[node.type] ?? '#D4A359';
      const isSelected = selectedNode?.slug === node.slug;
      const mat = new THREE.MeshPhysicalMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: isSelected ? 0.85 : 0.35,
        roughness: 0.25,
        metalness: 0.3,
      });
      const collarMat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0xffffff : 0xd4a359,
        metalness: 0.8,
        roughness: 0.3,
      });
      nodeGeosMats.push(mat, collarMat);

      const mesh = new THREE.Mesh(nodeGeo, mat);
      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.rotation.x = Math.PI / 2;
      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.userData.node = node;

      group.add(mesh, collar, hit);
      scene.add(group);
      interactables.push(hit);
    });

    // Relationship edges grouped by class
    const edgeGeos: THREE.BufferGeometry[] = [];
    const edgeMats: THREE.Material[] = [];

    (['influence', 'similarity', 'disagreement'] as RelationshipClass[]).forEach((cls) => {
      const classEdges = edges.filter((e) => e.relationshipClass === cls);
      if (classEdges.length === 0) return;
      const pts: THREE.Vector3[] = [];
      for (const e of classEdges) {
        const a = layoutPositions.get(e.fromSlug);
        const b = layoutPositions.get(e.toSlug);
        if (a && b) pts.push(a.clone(), b.clone());
      }
      if (pts.length === 0) return;
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: EDGE_COLORS[cls],
        transparent: true,
        opacity: 0.65,
      });
      edgeGeos.push(geo);
      edgeMats.push(mat);
      scene.add(new THREE.LineSegments(geo, mat));
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 6;
    controls.maxDistance = 36;

    // On-demand render coalescing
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
        const picked = hits[0].object.userData.node as KnowledgeObject | undefined;
        if (picked) setSelectedNode(picked);
      }
    };
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1000;
      const h = container.clientHeight || 560;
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
      dustGeo.dispose();
      dustMat.dispose();
      nodeGeo.dispose();
      collarGeo.dispose();
      hitGeo.dispose();
      hitMat.dispose();
      nodeGeosMats.forEach((m) => m.dispose());
      edgeGeos.forEach((g) => g.dispose());
      edgeMats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [nodes, edges, layoutPositions, selectedNode?.slug, viewMode, resetTick]);

  return (
    <div className="space-y-4">
      {/* Filter & Mode Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F1224] border border-white/10 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#9DA2BE] mr-1">Relationship filter:</span>
          {(
            [
              { cls: 'influence' as const, label: 'Historical Influence', swatch: '#D4A359' },
              { cls: 'similarity' as const, label: 'Conceptual Similarity', swatch: '#4EA89B' },
              { cls: 'disagreement' as const, label: 'Genuine Disagreement', swatch: '#D97757' },
            ]
          ).map((item) => {
            const active = activeClasses.includes(item.cls);
            return (
              <button
                key={item.cls}
                type="button"
                onClick={() => onToggleClass(item.cls)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1A1F3C] border-[#D4A359]/60 text-[#ECEBF4]'
                    : 'bg-transparent border-white/10 text-[#9DA2BE] hover:text-[#ECEBF4]'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.swatch, opacity: active ? 1 : 0.35 }}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              resetTriggerRef.current += 1;
              setResetTick(resetTriggerRef.current);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-white/10 rounded-md text-[#C6CBE0] hover:border-white/25 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === '3d' ? '2d' : '3d'))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-white/15 rounded-md bg-[#161B33] text-[#ECEBF4] hover:border-[#D4A359]/60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {viewMode === '3d' ? (
              <>
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>2D Table View</span>
              </>
            ) : (
              <>
                <Network className="w-3.5 h-3.5" aria-hidden="true" />
                <span>3D Graph View</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split: Graph Viewport + Selected Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 relative min-h-[480px] lg:min-h-[540px] rounded-xl border border-white/10 overflow-hidden bg-[#080912]">
          {viewMode === '3d' ? (
            <div ref={mountRef} data-testid="graph-3d-canvas" className="w-full h-[540px]" />
          ) : (
            <div className="p-4 h-[540px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[#9DA2BE]">
                    <th className="py-2.5 pr-3 font-medium">From</th>
                    <th className="py-2.5 px-3 font-medium">Class</th>
                    <th className="py-2.5 px-3 font-medium">To</th>
                    <th className="py-2.5 pl-3 font-medium">Scholarly Justification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {edges.map((edge) => (
                    <tr key={edge.id} className="hover:bg-white/5">
                      <td className="py-2.5 pr-3">
                        <button
                          type="button"
                          onClick={() => onOpenObject(edge.fromSlug)}
                          className="text-[#ECEBF4] hover:text-[#D4A359] underline-offset-2 hover:underline cursor-pointer"
                        >
                          {edge.fromSlug.replace(/-/g, ' ')}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular text-[#D4A359]">
                        {edge.relationshipClass}
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => onOpenObject(edge.toSlug)}
                          className="text-[#ECEBF4] hover:text-[#D4A359] underline-offset-2 hover:underline cursor-pointer"
                        >
                          {edge.toSlug.replace(/-/g, ' ')}
                        </button>
                      </td>
                      <td className="py-2.5 pl-3 text-[#9DA2BE] leading-relaxed">
                        {edge.justification}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 bg-[#0F1224] border border-white/10 rounded-xl p-5 flex flex-col justify-between gap-4">
          {selectedNode ? (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-[#D4A359]">
                  {selectedNode.type.toUpperCase()} · {selectedNode.periodLabel}
                </p>
                <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4] mt-1">
                  {selectedNode.title}
                </h2>
                {selectedNode.titleNative && (
                  <p className="font-devanagari text-sm text-[#9DA2BE] mt-0.5">
                    {selectedNode.titleNative}
                  </p>
                )}
              </div>
              <p className="text-sm text-[#C6CBE0] leading-relaxed">{selectedNode.summary}</p>

              <div className="border-t border-white/10 pt-3">
                <p className="text-xs font-medium text-[#9DA2BE] mb-2">
                  Connected Edges ({connectedEdges.length})
                </p>
                <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {connectedEdges.map((edge) => {
                    const otherSlug =
                      edge.fromSlug === selectedNode.slug ? edge.toSlug : edge.fromSlug;
                    const other = nodes.find((n) => n.slug === otherSlug);
                    return (
                      <li key={edge.id} className="text-xs border border-white/8 rounded-lg p-2.5 bg-[#141830]">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <button
                            type="button"
                            onClick={() => other && setSelectedNode(other)}
                            className="font-medium text-[#ECEBF4] hover:text-[#D4A359] cursor-pointer text-left"
                          >
                            {other?.title ?? otherSlug}
                          </button>
                          <span className="font-mono-tabular text-[11px] text-[#9DA2BE]">
                            {edge.relationshipClass}
                          </span>
                        </div>
                        <p className="text-[#9DA2BE] leading-relaxed">{edge.justification}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenObject(selectedNode.slug)}
                className="w-full py-2.5 px-4 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] transition-colors cursor-pointer"
              >
                Open Full Scholarly Profile
              </button>
            </div>
          ) : (
            <p className="text-sm text-[#9DA2BE]">Select any node in the graph to inspect its connections.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
