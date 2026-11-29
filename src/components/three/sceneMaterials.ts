import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ThemeId } from '../../themes/themes';

export type TrackFn = <T extends { dispose: () => void }>(item: T) => T;

/**
 * Verified, watermark-free user artwork assets mapped to worlds.
 * Note: Stock-watermarked attachments are strictly excluded.
 */
export const CLEAN_WORLD_IMAGE_URLS: Partial<Record<ThemeId | 'rome-art', string>> = {
  cosmos: '/assets/aistudio/image_b24e8050.png',
  india: '/assets/aistudio/image_a6fabe12.png',
  buddhist: '/assets/aistudio/image_0c33541e.png',
  greece: '/assets/aistudio/image_7625127c.png',
  rome: '/assets/aistudio/image_c2ddf50c.png',
  'rome-art': '/assets/aistudio/image_fdbe8e08.png',
  egypt: '/assets/aistudio/image_488c6655.png',
  china: '/assets/aistudio/image_fb946f44.png',
  islamic: '/assets/aistudio/image_31118aab.png',
  africa: '/assets/aistudio/image_0d984983.png',
};

/**
 * Generates an original painterly canvas backdrop for Buddhist World
 * (moonlit Bodhi sanctuary reflection on still midnight water, zero watermarks).
 */
export function createBuddhistBackdropCanvas(width = 1024, height = 640): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#040B29');
  bg.addColorStop(0.54, '#0D1E63');
  bg.addColorStop(0.62, '#1A3488');
  bg.addColorStop(1, '#03081C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Warm sanctuary halo behind horizon
  const halo = ctx.createRadialGradient(
    width * 0.5,
    height * 0.44,
    14,
    width * 0.5,
    height * 0.44,
    width * 0.36
  );
  halo.addColorStop(0, 'rgba(255, 214, 118, 0.55)');
  halo.addColorStop(0.35, 'rgba(242, 163, 58, 0.24)');
  halo.addColorStop(1, 'rgba(13, 30, 99, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  // Subtle distant Bodhi silhouette canopy (left/right framing)
  ctx.fillStyle = 'rgba(4, 10, 36, 0.72)';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.62);
  ctx.quadraticCurveTo(width * 0.18, height * 0.22, width * 0.38, height * 0.36);
  ctx.quadraticCurveTo(width * 0.5, height * 0.14, width * 0.66, height * 0.34);
  ctx.quadraticCurveTo(width * 0.85, height * 0.24, width, height * 0.58);
  ctx.lineTo(width, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.globalAlpha = 0.28;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Still water horizon shimmer & concentric golden reflections
  const horizonY = height * 0.62;
  ctx.fillStyle = 'rgba(3, 8, 26, 0.78)';
  ctx.fillRect(0, horizonY, width, height - horizonY);

  for (let i = 0; i < 18; i++) {
    const y = horizonY + 10 + i * 11;
    const spread = 120 - i * 4;
    ctx.strokeStyle = `rgba(255, 200, 90, ${0.26 - i * 0.012})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width * 0.5 - spread, y);
    ctx.lineTo(width * 0.5 + spread, y);
    ctx.stroke();
  }

  // Luminous golden floating firefly motes
  for (let i = 0; i < 65; i++) {
    const px = ((i * 193) % width);
    const py = ((i * 97) % (height * 0.75));
    const r = 1 + (i % 3) * 0.9;
    const g = ctx.createRadialGradient(px, py, 0, px, py, r * 5);
    g.addColorStop(0, 'rgba(255, 220, 140, 0.85)');
    g.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r * 5, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

/**
 * Generates an original Japanese sumi-e & dawn horizon canvas backdrop
 * (layered misty peaks, vermilion sun disc glow, soft sakura drift, zero watermarks).
 */
export function createJapanBackdropCanvas(width = 1024, height = 640): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#120809');
  sky.addColorStop(0.5, '#331211');
  sky.addColorStop(0.75, '#1D0C0B');
  sky.addColorStop(1, '#080607');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Soft parchment sumi texture wash
  const sunGlow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.42,
    20,
    width * 0.5,
    height * 0.42,
    width * 0.4
  );
  sunGlow.addColorStop(0, 'rgba(255, 220, 185, 0.65)');
  sunGlow.addColorStop(0.32, 'rgba(217, 48, 31, 0.45)');
  sunGlow.addColorStop(0.7, 'rgba(130, 24, 16, 0.14)');
  sunGlow.addColorStop(1, 'rgba(12, 10, 10, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, width, height);

  // Clean crimson solar disc
  ctx.fillStyle = 'rgba(226, 62, 38, 0.72)';
  ctx.beginPath();
  ctx.arc(width * 0.5, height * 0.4, height * 0.19, 0, Math.PI * 2);
  ctx.fill();

  // Layered misty mountain silhouettes
  const layers = [
    { y: 0.64, peak: 0.45, color: 'rgba(28, 15, 16, 0.62)' },
    { y: 0.72, peak: 0.54, color: 'rgba(18, 10, 11, 0.8)' },
    { y: 0.82, peak: 0.68, color: 'rgba(9, 6, 7, 0.94)' },
  ];
  layers.forEach((layer, idx) => {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height * layer.y);
    ctx.quadraticCurveTo(
      width * (0.28 + idx * 0.1),
      height * layer.peak,
      width * 0.52,
      height * (layer.y + 0.04)
    );
    ctx.quadraticCurveTo(
      width * (0.78 - idx * 0.08),
      height * (layer.peak + 0.05),
      width,
      height * (layer.y - 0.02)
    );
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  });

  // Gentle drifting sakura highlights
  for (let i = 0; i < 42; i++) {
    const px = (i * 211) % width;
    const py = (i * 139) % (height * 0.78);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(i * 0.6);
    ctx.fillStyle = 'rgba(247, 192, 206, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return canvas;
}

/**
 * Generates an environment map using RoomEnvironment + PMREMGenerator
 * so metallic gold, bronze, marble, and glass surfaces reflect realistic light.
 */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  track: TrackFn,
  intensity = 0.85
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const renderTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = renderTarget.texture;
  scene.environmentIntensity = intensity;
  roomEnv.dispose();
  pmrem.dispose();
  track(renderTarget);
  return renderTarget.texture;
}

/**
 * Procedural radial soft particle sprite (dust motes, star halos, warm sparks).
 */
export function createGlowParticleTexture(track: TrackFn): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 245, 224, 0.78)');
    grad.addColorStop(0.65, 'rgba(255, 230, 180, 0.16)');
    grad.addColorStop(1, 'rgba(255, 230, 180, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return track(tex);
}

/**
 * Procedural astronomical degree markings & engraved compass ticks for armillary rings.
 */
export function createEngravedBandTexture(
  track: TrackFn,
  baseHex = '#D7A84E',
  inkHex = '#5B3F12'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 1024, 128);

    // Horizontal bevel border lines
    ctx.fillStyle = inkHex;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, 14, 1024, 4);
    ctx.fillRect(0, 110, 1024, 4);

    // 72 degree ticks along ring circumference
    for (let i = 0; i < 72; i++) {
      const x = (i / 72) * 1024;
      const isMajor = i % 6 === 0;
      const isMid = i % 3 === 0;
      const tickH = isMajor ? 46 : isMid ? 30 : 18;
      ctx.globalAlpha = isMajor ? 0.85 : 0.48;
      ctx.fillRect(x, 64 - tickH / 2, isMajor ? 3 : 1.5, tickH);

      if (isMajor) {
        ctx.beginPath();
        ctx.arc(x, 28, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  tex.needsUpdate = true;
  return track(tex);
}

/**
 * Subtle anisotropic brushed metal roughness map so metallic curves catch realistic streaks.
 */
export function createBrushedMetalRoughnessTexture(track: TrackFn): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#555555';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = 64 + ((y * 37) % 72);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.needsUpdate = true;
  return track(tex);
}

/**
 * Natural veined marble / sandstone / travertine texture for pillars and stone plinths.
 */
export function createStoneVeiningTexture(
  track: TrackFn,
  baseHex = '#ECE4D4',
  veinHex = '#C2B49A'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle stone grain speckles
    for (let i = 0; i < 900; i++) {
      const x = (i * 173) % 512;
      const y = (i * 251) % 512;
      ctx.fillStyle = veinHex;
      ctx.globalAlpha = 0.08 + (i % 5) * 0.025;
      ctx.fillRect(x, y, 2 + (i % 3), 1.5);
    }

    // Flowing organic mineral veins
    ctx.strokeStyle = veinHex;
    for (let v = 0; v < 9; v++) {
      ctx.globalAlpha = 0.18 + (v % 3) * 0.06;
      ctx.lineWidth = 1.2 + (v % 2);
      ctx.beginPath();
      let px = 0;
      let py = 45 + v * 52;
      ctx.moveTo(px, py);
      for (let s = 1; s <= 12; s++) {
        px = (s / 12) * 512;
        py += Math.sin(s * 0.9 + v * 1.4) * 14;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return track(tex);
}

THREE.Cache.enabled = true;

/**
 * Soft wide-elliptical vignette alpha mask so 3D background art shows full composition
 * while all four perimeter edges dissolve strictly to 0.0 into scene fog.
 */
export function createRadialVignetteAlphaTexture(track: TrackFn): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 512, 512);

    const grad = ctx.createRadialGradient(256, 256, 155, 256, 256, 252);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.64, '#F5F5F5');
    grad.addColorStop(0.88, '#7A7A7A');
    grad.addColorStop(1, '#000000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Soft outer border feathering guarantees zero rectangular edge seam without dimming mid-ground
    const hFade = ctx.createLinearGradient(0, 0, 512, 0);
    hFade.addColorStop(0, 'rgba(0,0,0,1)');
    hFade.addColorStop(0.08, 'rgba(0,0,0,0)');
    hFade.addColorStop(0.92, 'rgba(0,0,0,0)');
    hFade.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = hFade;
    ctx.fillRect(0, 0, 512, 512);

    const vFade = ctx.createLinearGradient(0, 0, 0, 512);
    vFade.addColorStop(0, 'rgba(0,0,0,1)');
    vFade.addColorStop(0.07, 'rgba(0,0,0,0)');
    vFade.addColorStop(0.93, 'rgba(0,0,0,0)');
    vFade.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = vFade;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return track(tex);
}

/**
 * Soft circular ground ambient occlusion / contact shadow texture.
 */
export function createGroundShadowTexture(
  track: TrackFn,
  colorHex = '#000000'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const c = new THREE.Color(colorHex);
    const r = Math.round(c.r * 255);
    const g = Math.round(c.g * 255);
    const b = Math.round(c.b * 255);
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.65)`);
    grad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.28)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return track(tex);
}

interface AtmosphereBackdropOptions {
  themeId: ThemeId;
  imageUrl?: string;
  opacity: number;
  width?: number;
  height?: number;
  zDepth?: number;
  yOffset?: number;
  tintHex?: string;
  renderer: THREE.WebGLRenderer;
  track: TrackFn;
  onTextureReady?: () => void;
}

/**
 * Creates a gently curved, vignette-feathered atmospheric 3D backdrop plane
 * that integrates authentic cultural/cosmic imagery seamlessly into the 3D space.
 */
export function createAtmosphereBackdropMesh({
  themeId,
  imageUrl,
  opacity,
  width = 30,
  height = 18.5,
  zDepth = -16,
  yOffset = 0.6,
  tintHex = '#FFFFFF',
  renderer,
  track,
  onTextureReady,
}: AtmosphereBackdropOptions): {
  group: THREE.Group;
  material: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const alphaMap = createRadialVignetteAlphaTexture(track);

  // Gently curved horizontal cyclorama plane so camera parallax reveals real curvature
  const geo = track(new THREE.PlaneGeometry(width, height, 28, 8));
  const posAttr = geo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const normX = x / (width * 0.5);
    const curveZ = normX * normX * 2.4;
    posAttr.setZ(i, curveZ);
  }
  geo.computeVertexNormals();

  let initialTexture: THREE.Texture | null = null;
  if (themeId === 'japan') {
    const tex = track(new THREE.CanvasTexture(createJapanBackdropCanvas()));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    tex.needsUpdate = true;
    initialTexture = tex;
  }

  const mat = track(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(tintHex),
      map: initialTexture,
      alphaMap,
      transparent: true,
      opacity: initialTexture ? opacity : 0.0,
      depthWrite: false,
      fog: false,
    })
  );

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, yOffset, zDepth);
  group.add(mesh);

  const urlToLoad = imageUrl ?? CLEAN_WORLD_IMAGE_URLS[themeId];
  if (urlToLoad && themeId !== 'japan') {
    const loader = new THREE.TextureLoader();
    loader.load(
      urlToLoad,
      (loadedTex) => {
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        loadedTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        loadedTex.needsUpdate = true;
        track(loadedTex);
        mat.map = loadedTex;
        mat.opacity = opacity;
        mat.needsUpdate = true;
        onTextureReady?.();
      },
      undefined,
      () => {
        // Fallback gracefully to procedural atmosphere without throwing
      }
    );
  }

  return { group, material: mat };
}
