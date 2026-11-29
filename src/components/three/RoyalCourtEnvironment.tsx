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
  createHistoricalThinkerRig,
  updateThinkerRigAnimation,
  type ThinkerRigHandle,
} from './historicalThinkers3D';
import {
  detectSoftwareGl,
  hasWebGlSupport,
  useReducedMotion,
} from '../../hooks/useDeviceCapabilities';
import { PALACE_ENVIRONMENTS, THINKER_ARCHETYPES } from '../../data/royalCourtData';
import type { PalaceThemeId, ThinkerArchetypeId } from '../../shared/types';

interface RoyalCourtEnvironmentProps {
  palaceTheme: PalaceThemeId;
  activeThinkerId: ThinkerArchetypeId | null;
  speakingThinkerIds: ThinkerArchetypeId[];
  sovereignTitle: string;
  cameraFocusMode: 'overview' | 'throne' | ThinkerArchetypeId;
  cameraResetNonce: number;
  onSelectThinker: (archetypeId: ThinkerArchetypeId) => void;
  onSelectThrone: () => void;
  onHoverLabelChange?: (label: string | null) => void;
  onFallbackRequested?: () => void;
}

const _speakerAimScratch = new THREE.Vector3();

// Symmetrical 4-Left / 4-Right council placement angled for 3/4 frontal visibility from entrance
const SYMMETRICAL_SEAT_COORDS: Record<ThinkerArchetypeId, { x: number; z: number; aimZ: number }> = {
  // LEFT COUNCIL WING (nearest to throne -> nearest to entrance)
  systems: { x: -5.8, z: -6.8, aimZ: -1.2 },      // India: Adi Shankaracharya
  investigator: { x: -8.2, z: -3.2, aimZ: 0.8 },  // Persia: Ibn Sina
  architect: { x: -8.6, z: 0.4, aimZ: 3.2 },      // Greece: Plato
  challenger: { x: -7.2, z: 3.8, aimZ: 6.4 },     // Rome: Seneca
  // RIGHT COUNCIL WING (exact mirror)
  storyteller: { x: 5.8, z: -6.8, aimZ: -1.2 },   // Egypt: Ptahhotep
  poet: { x: 8.2, z: -3.2, aimZ: 0.8 },           // China: Confucius
  questioner: { x: 8.6, z: 0.4, aimZ: 3.2 },      // Ethiopia: Zera Yacob
  synthesizer: { x: 7.2, z: 3.8, aimZ: 6.4 },     // Japan: Dōgen
};

const OVERVIEW_CAM = new THREE.Vector3(0, 4.9, 16.0);
const OVERVIEW_LOOK = new THREE.Vector3(0, 3.2, -7.8);

function createSeatNameplateTexture(
  kicker: string,
  title: string,
  subtitle: string,
  accentHex: string,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 224;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 560, 224);
    grad.addColorStop(0, 'rgba(13, 14, 24, 0.96)');
    grad.addColorStop(1, 'rgba(7, 8, 16, 0.98)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 560, 224);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 544, 208);

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 18px "IBM Plex Mono", monospace';
    let kickerText = kicker;
    while (ctx.measureText(kickerText).width > 504 && kickerText.length > 10) {
      kickerText = `${kickerText.slice(0, -4)}...`;
    }
    ctx.fillText(kickerText, 28, 46);

    ctx.fillStyle = '#FAF5EB';
    let titleSize = 33;
    ctx.font = `600 ${titleSize}px "Newsreader", Georgia, serif`;
    while (ctx.measureText(title).width > 504 && titleSize > 21) {
      titleSize -= 2;
      ctx.font = `600 ${titleSize}px "Newsreader", Georgia, serif`;
    }
    ctx.fillText(title, 28, 108);

    ctx.fillStyle = 'rgba(232, 226, 214, 0.84)';
    let subSize = 18;
    ctx.font = `400 ${subSize}px "Instrument Sans", sans-serif`;
    while (ctx.measureText(subtitle).width > 504 && subSize > 14) {
      subSize -= 1;
      ctx.font = `400 ${subSize}px "Instrument Sans", sans-serif`;
    }
    ctx.fillText(subtitle, 28, 162);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return track(tex);
}

/**
 * Generates the monumental Golden Tree of Knowledge architectural medallion CanvasTexture.
 */
function createTreeOfKnowledgeTexture(
  brassHex: string,
  backdropHex: string,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = 512;
    const cy = 512;

    // Deep dark bronze/obsidian disc backdrop with subtle radial warmth
    const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
    bgGrad.addColorStop(0, '#362717');
    bgGrad.addColorStop(0.55, backdropHex);
    bgGrad.addColorStop(1, '#120E0B');
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 506, 0, Math.PI * 2);
    ctx.fill();

    // Concentric carved golden astronomical & wisdom rings
    const rings = [488, 456, 424, 340, 230];
    rings.forEach((r, idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? brassHex : '#A87D36';
      ctx.lineWidth = idx === 0 ? 12 : idx === 1 ? 5 : 2.5;
      ctx.globalAlpha = idx < 2 ? 0.94 : 0.32;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Subtle radial sun rays behind canopy
    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = '#F7DC94';
    ctx.lineWidth = 3;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120);
      ctx.lineTo(cx + Math.cos(a) * 420, cy + Math.sin(a) * 420);
      ctx.stroke();
    }

    // Golden Tree Roots (extending downward symmetrically)
    ctx.globalAlpha = 0.94;
    ctx.strokeStyle = '#D9AE53';
    ctx.lineCap = 'round';
    const rootAngles = [-0.95, -0.58, -0.25, 0.25, 0.58, 0.95];
    rootAngles.forEach((ang, idx) => {
      ctx.lineWidth = idx === 2 || idx === 3 ? 16 : 10;
      ctx.beginPath();
      ctx.moveTo(cx, 665);
      ctx.quadraticCurveTo(
        cx + Math.sin(ang) * 95,
        740,
        cx + Math.sin(ang) * 210,
        820 - Math.abs(ang) * 45
      );
      ctx.stroke();
    });

    // Sculpted Golden Trunk with twin organic grain highlights
    const trunkGrad = ctx.createLinearGradient(cx - 48, 400, cx + 48, 700);
    trunkGrad.addColorStop(0, '#F0CA73');
    trunkGrad.addColorStop(0.5, '#C8963B');
    trunkGrad.addColorStop(1, '#936720');
    ctx.fillStyle = trunkGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 46, 685);
    ctx.quadraticCurveTo(cx - 26, 540, cx - 32, 420);
    ctx.lineTo(cx + 32, 420);
    ctx.quadraticCurveTo(cx + 26, 540, cx + 46, 685);
    ctx.closePath();
    ctx.fill();

    // Spreading Primary & Secondary Branches
    const drawBranch = (
      x1: number,
      y1: number,
      cx1: number,
      cy1: number,
      x2: number,
      y2: number,
      width: number
    ) => {
      ctx.strokeStyle = '#E2B659';
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx1, cy1, x2, y2);
      ctx.stroke();
    };

    const branches = [
      [cx, 455, cx - 95, 385, cx - 220, 315, 18],
      [cx, 455, cx + 95, 385, cx + 220, 315, 18],
      [cx, 430, cx - 70, 330, cx - 155, 225, 14],
      [cx, 430, cx + 70, 330, cx + 155, 225, 14],
      [cx, 420, cx - 20, 300, cx - 65, 175, 12],
      [cx, 420, cx + 20, 300, cx + 65, 175, 12],
      [cx, 420, cx, 290, cx, 155, 13],
      [cx - 125, 370, cx - 185, 395, cx - 260, 415, 10],
      [cx + 125, 370, cx + 185, 395, cx + 260, 415, 10],
    ];
    branches.forEach(([x1, y1, cx1, cy1, x2, y2, w]) => {
      drawBranch(x1, y1, cx1, cy1, x2, y2, w);
    });

    // Golden Leaf Canopy Cluster (crisp stylized leaves in concentric canopy halo)
    for (let i = 0; i < 190; i++) {
      const phi = i * 2.39996;
      const rad = Math.sqrt(i / 190) * 265;
      const lx = cx + Math.cos(phi) * rad * 1.08;
      const ly = 330 + Math.sin(phi) * rad * 0.82;
      if (Math.hypot(lx - cx, ly - 512) > 410) continue;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(phi + 0.5);
      ctx.fillStyle = i % 3 === 0 ? '#F9DF9B' : i % 2 === 0 ? '#DFB256' : '#B88933';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return track(tex);
}

/**
 * Generates the polished circular marble & antique gold geometric medallion assembly floor texture.
 */
function createPolishedMedallionFloorTexture(
  stoneHex: string,
  darkMarbleHex: string,
  brassHex: string,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = 512;
    const cy = 512;

    // Warm ivory & dark marble checkerboard/radial field
    ctx.fillStyle = stoneHex;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle stone marbling streaks across entire slab
    for (let i = 0; i < 120; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(130, 110, 82, 0.08)' : 'rgba(255, 250, 240, 0.14)';
      ctx.lineWidth = 1.5 + (i % 4);
      ctx.beginPath();
      const y = (i * 43) % 1024;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(340, y + ((i % 7) - 3) * 28, 680, y - ((i % 5) - 2) * 32, 1024, y);
      ctx.stroke();
    }

    // Alternating dark marble & ivory radial mosaic bands
    const bands: [number, string][] = [
      [486, darkMarbleHex],
      [452, stoneHex],
      [350, darkMarbleHex],
      [324, stoneHex],
      [212, darkMarbleHex],
      [182, stoneHex],
      [96, darkMarbleHex],
      [74, '#362319'],
    ];
    bands.forEach(([r, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Crisp 16-ray gold geometric compass star inlay
    ctx.strokeStyle = brassHex;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.lineWidth = i % 2 === 0 ? 4 : 2;
      ctx.globalAlpha = i % 2 === 0 ? 0.85 : 0.45;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 74, cy + Math.sin(a) * 74);
      ctx.lineTo(cx + Math.cos(a) * 486, cy + Math.sin(a) * 486);
      ctx.stroke();
    }

    // Concentric inlaid gold rings
    ctx.globalAlpha = 0.92;
    [486, 452, 350, 324, 212, 182, 96, 74].forEach((r) => {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Central golden rosette inlay
    ctx.fillStyle = brassHex;
    ctx.globalAlpha = 0.86;
    for (let p = 0; p < 12; p++) {
      const a = (p / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(22, 12, 62, 0);
      ctx.quadraticCurveTo(22, -12, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return track(tex);
}

/**
 * Generates crisp vertical civilizational banner textures using traditional emblems (zero gibberish text).
 */
function createCivilizationalBannerTexture(
  bgHex: string,
  goldHex: string,
  motif: 'om' | 'persian_star' | 'greek_laurel' | 'roman_crest' | 'egypt_ankh' | 'chinese_zhi' | 'ethiopian_cross' | 'zen_wheel',
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich woven fabric gradient
    const grad = ctx.createLinearGradient(0, 0, 256, 512);
    grad.addColorStop(0, bgHex);
    grad.addColorStop(1, '#120D0C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    // Ornate double gold border
    ctx.strokeStyle = goldHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 16, 228, 480);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(24, 26, 208, 460);

    const cx = 128;
    const cy = 228;
    ctx.strokeStyle = goldHex;
    ctx.fillStyle = goldHex;

    // Medallion ring behind symbol
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.stroke();

    if (motif === 'om') {
      ctx.font = 'bold 92px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ॐ', cx, cy + 4);
    } else if (motif === 'chinese_zhi') {
      ctx.font = 'bold 88px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('智', cx, cy + 4);
    } else if (motif === 'persian_star') {
      // 8-pointed Rub el Hizb star
      for (let r = 0; r < 2; r++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((r * Math.PI) / 4);
        ctx.lineWidth = 5;
        ctx.strokeRect(-42, -42, 84, 84);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === 'greek_laurel') {
      for (let s of [-1, 1]) {
        for (let k = 0; k < 7; k++) {
          const ang = -1.2 + k * 0.36;
          ctx.save();
          ctx.translate(cx + s * Math.cos(ang) * 44, cy - Math.sin(ang) * 44);
          ctx.rotate(s * (ang + 0.6));
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    } else if (motif === 'roman_crest') {
      // Stylized Roman imperial wreath + vertical standard
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0.3, Math.PI * 2 - 0.3);
      ctx.stroke();
      ctx.fillRect(cx - 5, cy - 52, 10, 104);
      ctx.fillRect(cx - 28, cy - 22, 56, 10);
    } else if (motif === 'egypt_ankh') {
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy - 24, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(cx - 5, cy - 2, 10, 56);
      ctx.fillRect(cx - 32, cy + 8, 64, 10);
    } else if (motif === 'ethiopian_cross') {
      ctx.fillRect(cx - 8, cy - 48, 16, 96);
      ctx.fillRect(cx - 48, cy - 8, 96, 16);
      for (const [dx, dy] of [
        [0, -48],
        [0, 48],
        [-48, 0],
        [48, 0],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Zen 8-spoked Dharma Wheel
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 8; s++) {
        const a = (s / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
        ctx.lineTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46);
        ctx.stroke();
      }
    }

    // Bottom triangular gold tassel trim
    ctx.fillStyle = goldHex;
    for (let x = 24; x < 232; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 472);
      ctx.lineTo(x + 13, 498);
      ctx.lineTo(x + 26, 472);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return track(tex);
}

function createRotundaColumn(
  stoneMat: THREE.Material,
  brassMat: THREE.Material,
  carpetMat: THREE.Material,
  themeId: PalaceThemeId,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const pillar = new THREE.Group();

  // Tall monumental stepped plinth (0 -> 1.1m)
  const base1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.55, 1.38)), stoneMat);
  base1.position.y = 0.275;
  const base2 = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 0.48, 1.12)), stoneMat);
  base2.position.y = 0.79;
  const goldCollarBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.56, 0.6, 0.16, 16)), brassMat);
  goldCollarBase.position.y = 1.1;
  pillar.add(base1, base2, goldCollarBase);

  if (themeId === 'vijayanagara') {
    // Harmonized Vijayanagara + Classical tall palace column (1.1 -> 11.4m)
    const lowerSquare = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 3.0, 0.84)), stoneMat);
    lowerSquare.position.y = 2.65;
    const midBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.52, 0.52, 0.36, 12)), brassMat);
    midBand.position.y = 4.32;
    const midFluted = new THREE.Mesh(track(new THREE.CylinderGeometry(0.44, 0.48, 4.4, 16)), stoneMat);
    midFluted.position.y = 6.7;
    const upperNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.5, 0.45, 0.6, 16)), brassMat);
    upperNeck.position.y = 9.2;
    const upperCapital = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 1.15, 1.18)), stoneMat);
    upperCapital.position.y = 10.08;
    const corbel = new THREE.Mesh(track(new THREE.BoxGeometry(1.85, 0.52, 1.05)), stoneMat);
    corbel.position.y = 10.92;
    const goldAbacus = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.2, 1.42)), brassMat);
    goldAbacus.position.y = 11.28;
    pillar.add(lowerSquare, midBand, midFluted, upperNeck, upperCapital, corbel, goldAbacus);
  } else if (themeId === 'persia') {
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.52, 8.8, 16)), stoneMat);
    shaft.position.y = 5.55;
    const tileBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.5, 0.5, 0.9, 16)), carpetMat);
    tileBand.position.y = 9.4;
    const muqarnas = new THREE.Mesh(track(new THREE.CylinderGeometry(0.88, 0.46, 1.1, 10)), brassMat);
    muqarnas.position.y = 10.45;
    const abacus = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.45, 1.42)), stoneMat);
    abacus.position.y = 11.2;
    pillar.add(shaft, tileBand, muqarnas, abacus);
  } else {
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.54, 9.0, 20)), stoneMat);
    shaft.position.y = 5.65;
    const neckRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.49, 0.06, 8, 24)), brassMat);
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.y = 10.15;
    const cap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.82, 0.47, 0.85, 16)), brassMat);
    cap.position.y = 10.6;
    const abacus = new THREE.Mesh(track(new THREE.BoxGeometry(1.45, 0.42, 1.45)), stoneMat);
    abacus.position.y = 11.22;
    pillar.add(shaft, neckRing, cap, abacus);
  }

  return pillar;
}

function createGrandChandelier(
  brassMat: THREE.Material,
  flameMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const ch = new THREE.Group();
  const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 3.8, 8)), brassMat);
  rod.position.y = 1.9;
  ch.add(rod);

  const rings = [
    { y: 0, r: 1.05, count: 10 },
    { y: 0.65, r: 0.65, count: 6 },
  ];
  rings.forEach(({ y, r, count }) => {
    const hoop = new THREE.Mesh(track(new THREE.TorusGeometry(r, 0.045, 8, 28)), brassMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = y;
    ch.add(hoop);

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const orb = new THREE.Mesh(track(new THREE.SphereGeometry(0.065, 8, 8)), flameMat);
      orb.position.set(Math.cos(a) * r, y + 0.11, Math.sin(a) * r);
      ch.add(orb);
    }
  });

  const finial = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.16, 0)), brassMat);
  finial.position.y = -0.35;
  ch.add(finial);
  return ch;
}

export default function RoyalCourtEnvironment({
  palaceTheme,
  activeThinkerId,
  speakingThinkerIds,
  sovereignTitle,
  cameraFocusMode,
  cameraResetNonce,
  onSelectThinker,
  onSelectThrone,
  onHoverLabelChange,
  onFallbackRequested,
}: RoyalCourtEnvironmentProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const callbacksRef = useRef({
    onSelectThinker,
    onSelectThrone,
    onHoverLabelChange,
    onFallbackRequested,
  });
  callbacksRef.current = {
    onSelectThinker,
    onSelectThrone,
    onHoverLabelChange,
    onFallbackRequested,
  };

  const activeThinkerRef = useRef<ThinkerArchetypeId | null>(activeThinkerId);
  activeThinkerRef.current = activeThinkerId;
  const speakingRef = useRef<Set<ThinkerArchetypeId>>(new Set(speakingThinkerIds));
  speakingRef.current = new Set(speakingThinkerIds);

  const seatWorldPositionsRef = useRef<Map<ThinkerArchetypeId, THREE.Vector3>>(new Map());
  const thronePosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 1.8, -10.8));

  const focusTargetRef = useRef<{
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
    active: boolean;
  }>({
    camPos: OVERVIEW_CAM.clone(),
    lookAt: OVERVIEW_LOOK.clone(),
    active: false,
  });

  useEffect(() => {
    if (cameraFocusMode === 'overview') {
      focusTargetRef.current = {
        camPos: OVERVIEW_CAM.clone(),
        lookAt: OVERVIEW_LOOK.clone(),
        active: true,
      };
      return;
    }
    if (cameraFocusMode === 'throne') {
      const t = thronePosRef.current;
      focusTargetRef.current = {
        camPos: new THREE.Vector3(0, 3.9, -2.6),
        lookAt: new THREE.Vector3(t.x, 3.6, t.z - 2.0),
        active: true,
      };
      return;
    }
    const pos = seatWorldPositionsRef.current.get(cameraFocusMode);
    if (pos) {
      const seatCfg = SYMMETRICAL_SEAT_COORDS[cameraFocusMode];
      const towardCenter = new THREE.Vector3(-pos.x, 0, seatCfg.aimZ - pos.z).normalize();
      // Gentle 18-degree 3/4 portrait angle so face, cultural desk, and nameplate all frame cleanly
      const sideRight = new THREE.Vector3(-towardCenter.z, 0, towardCenter.x);
      const portraitDir = towardCenter
        .clone()
        .multiplyScalar(0.95)
        .addScaledVector(sideRight, 0.31)
        .normalize();
      const camPos = pos.clone().addScaledVector(portraitDir, 3.48);
      camPos.y = 2.05;
      const lookAt = pos.clone().addScaledVector(sideRight, 0.08);
      lookAt.y = 1.5;
      focusTargetRef.current = { camPos, lookAt, active: true };
    }
  }, [cameraFocusMode, cameraResetNonce, palaceTheme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!hasWebGlSupport()) {
      callbacksRef.current.onFallbackRequested?.();
      return;
    }

    const theme =
      PALACE_ENVIRONMENTS.find((p) => p.id === palaceTheme) ?? PALACE_ENVIRONMENTS[0];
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
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = !isSoftwareGl;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Warm sunlit sky tone visible cleanly through the overhead circular glass dome
    const domeSkyColor =
      palaceTheme === 'greece'
        ? '#8BB2D9'
        : palaceTheme === 'persia'
        ? '#5F84AE'
        : '#D8C29D';
    scene.background = new THREE.Color(domeSkyColor);
    scene.fog = new THREE.FogExp2(domeSkyColor, 0.0042);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 180);
    camera.position.copy(OVERVIEW_CAM);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 28;
    controls.maxPolarAngle = Math.PI * 0.51;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.target.copy(OVERVIEW_LOOK);

    if (!reducedMotion) {
      focusTargetRef.current = {
        camPos: OVERVIEW_CAM.clone(),
        lookAt: OVERVIEW_LOOK.clone(),
        active: true,
      };
    }

    createStudioEnvironment(renderer, scene, track, 0.78);

    // Warm late-afternoon sunlit rotunda illumination (crisp highlights, rich architectural contrast)
    const hemi = new THREE.HemisphereLight('#FFF5E0', '#3D2B1F', 0.85);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight('#FFE5B8', 1.65);
    sunLight.position.set(11, 22, 12);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 56;
      sunLight.shadow.camera.left = -22;
      sunLight.shadow.camera.right = 22;
      sunLight.shadow.camera.top = 22;
      sunLight.shadow.camera.bottom = -22;
      sunLight.shadow.bias = -0.0005;
    }
    scene.add(sunLight);

    const domeAmbientFill = new THREE.PointLight('#FFF1D4', 0.92, 42);
    domeAmbientFill.position.set(0, 13.5, 0);
    scene.add(domeAmbientFill);

    const throneGlow = new THREE.PointLight(theme.palette.brassHex, 2.2, 24);
    throneGlow.position.set(0, 5.4, -10.5);
    scene.add(throneGlow);

    // Subtle portrait accent light following selected or speaking thinker
    const portraitAccentLight = new THREE.PointLight('#FFF2DC', 1.2, 7.5);
    portraitAccentLight.position.set(0, 2.8, 0);
    scene.add(portraitAccentLight);

    // Shared PBR textures & architectural materials
    const stoneTex = createStoneVeiningTexture(
      track,
      theme.palette.stoneHex,
      theme.palette.veinHex
    );
    const metalRoughTex = createBrushedMetalRoughnessTexture(track);
    const engravedTex = createEngravedBandTexture(
      track,
      theme.palette.brassHex,
      '#402B09'
    );
    const shadowTex = createGroundShadowTexture(track, '#000000');
    const glowTex = createGlowParticleTexture(track);

    const stoneMat = track(
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: new THREE.Color('#E3D7C3'),
        roughness: 0.72,
        metalness: 0.05,
      })
    );
    const warmWallMat = track(
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: new THREE.Color('#CAB89B'),
        roughness: 0.78,
        metalness: 0.04,
      })
    );
    const darkBronzeMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#271D15'),
        roughness: 0.42,
        metalness: 0.62,
      })
    );
    const carpetMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(
          palaceTheme === 'vijayanagara' || palaceTheme === 'rome' ? '#6D1820' : theme.palette.carpetHex
        ),
        roughness: 0.86,
        metalness: 0.04,
      })
    );
    const brassMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(theme.palette.brassHex),
        roughnessMap: metalRoughTex,
        roughness: 0.24,
        metalness: 0.88,
      })
    );
    const engravedMat = track(
      new THREE.MeshStandardMaterial({
        map: engravedTex,
        color: new THREE.Color('#FFFFFF'),
        roughness: 0.28,
        metalness: 0.84,
      })
    );

    // 1. ENORMOUS POLISHED CIRCULAR MEDALLION FLOOR & AXIAL CARPET RUNNER
    const floorTex = createPolishedMedallionFloorTexture(
      '#DDD0B9',
      theme.palette.floorHex === '#18110E' ? '#2B221D' : theme.palette.floorHex,
      theme.palette.brassHex,
      track
    );
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.26,
        metalness: 0.14,
      })
    );
    const floorMesh = new THREE.Mesh(track(new THREE.CircleGeometry(24, 72)), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // Axial burgundy & gold runner leading from entrance toward throne dais
    const carpet = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.036, 22.8)), carpetMat);
    carpet.position.set(0, 0.02, 4.4);
    carpet.receiveShadow = !isSoftwareGl;
    scene.add(carpet);

    const carpetTrimL = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.042, 22.8)), brassMat);
    carpetTrimL.position.set(-1.42, 0.022, 4.4);
    const carpetTrimR = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.042, 22.8)), brassMat);
    carpetTrimR.position.set(1.42, 0.022, 4.4);
    scene.add(carpetTrimL, carpetTrimR);

    // 2. MONUMENTAL ENCLOSING ROTUNDA COLONNADE, TWO-TIER GALLERIES & SUNLIT ARCHES
    const rotundaRadius = 20.4;
    const pillarCount = 16;

    // Enclosing stone rotunda drum behind columns with arched window openings & warm plaster glow
    const lowerWall = new THREE.Mesh(
      track(new THREE.CylinderGeometry(21.6, 21.6, 5.2, 48, 1, true)),
      warmWallMat
    );
    lowerWall.material.side = THREE.BackSide;
    lowerWall.position.y = 2.6;
    scene.add(lowerWall);

    // Two-Tier Curved Galleries / Balconies (Level 1: y = 4.9, Level 2: y = 8.4)
    const galleryLevels = [4.9, 8.4];
    galleryLevels.forEach((gy, gIdx) => {
      const deck = new THREE.Mesh(
        track(new THREE.RingGeometry(18.6, 21.6, 64)),
        stoneMat
      );
      deck.rotation.x = -Math.PI / 2;
      deck.position.y = gy;
      scene.add(deck);

      const parapet = new THREE.Mesh(
        track(new THREE.CylinderGeometry(18.7, 18.7, 0.95, 64, 1, true)),
        stoneMat
      );
      parapet.material.side = THREE.DoubleSide;
      parapet.position.y = gy + 0.48;
      scene.add(parapet);

      const rail = new THREE.Mesh(
        track(new THREE.TorusGeometry(18.7, 0.08, 8, 64)),
        brassMat
      );
      rail.rotation.x = Math.PI / 2;
      rail.position.y = gy + 0.98;
      scene.add(rail);

      // Restrained quiet scholar silhouettes seated/standing back in the upper galleries
      const silhouetteMat = track(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color('#2B2320'),
          roughness: 0.9,
          metalness: 0.04,
        })
      );
      for (let s = 0; s < 18; s++) {
        const ang = (s / 18) * Math.PI * 2;
        const sx = Math.cos(ang) * 19.6;
        const sz = Math.sin(ang) * 19.6;
        // Keep clear behind the monumental rear Tree of Knowledge wall & entrance axis
        if (Math.abs(sx) < 5.4 && sz < -12) continue;
        if (Math.abs(sx) < 4.5 && sz > 14) continue;
        if (gIdx === 1 && s % 2 === 1) continue;

        const fig = new THREE.Group();
        fig.position.set(sx, gy, sz);
        fig.lookAt(0, gy, 0);
        const body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.22, 1.05, 8)), silhouetteMat);
        body.position.y = 0.52;
        const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 8, 8)), silhouetteMat);
        head.position.y = 1.18;
        fig.add(body, head);
        scene.add(fig);
      }
    });

    // Sunlit Clerestory Windows framed cleanly in bronze mullion surrounds above Level 2 gallery
    const windowLightMat = track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FFF4DA'),
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
      })
    );
    for (let w = 0; w < 16; w++) {
      const a = ((w + 0.5) / 16) * Math.PI * 2;
      const wx = Math.cos(a) * 21.1;
      const wz = Math.sin(a) * 21.1;
      // Do not place window behind the Tree of Knowledge medallion
      if (Math.abs(wx) < 5.6 && wz < -13) continue;
      const winGroup = new THREE.Group();
      winGroup.position.set(wx, 10.1, wz);
      winGroup.lookAt(0, 10.1, 0);
      const frame = new THREE.Mesh(track(new THREE.BoxGeometry(3.45, 3.25, 0.18)), darkBronzeMat);
      frame.position.z = -0.06;
      const win = new THREE.Mesh(track(new THREE.PlaneGeometry(3.05, 2.85)), windowLightMat);
      win.position.z = 0.05;
      winGroup.add(frame, win);
      scene.add(winGroup);
    }

    // 16 Monumental Columns around the Rotunda Perimeter
    for (let p = 0; p < pillarCount; p++) {
      const angle = (p / pillarCount) * Math.PI * 2;
      const px = Math.cos(angle) * rotundaRadius;
      const pz = Math.sin(angle) * rotundaRadius;
      // Wide clear entrance aisle behind camera & clear focal bay behind Tree of Knowledge
      if (Math.abs(px) < 4.2 && pz > 14) continue;
      if (Math.abs(px) < 3.6 && pz < -15) continue;

      const col = createRotundaColumn(stoneMat, brassMat, carpetMat, palaceTheme, track);
      col.position.set(px, 0, pz);
      col.lookAt(0, 0, 0);
      scene.add(col);
    }

    // 3. MASSIVE CIRCULAR GOLDEN & GLASS DOME WITH ASTRONOMICAL RINGS & CHANDELIERS
    const upperDrumRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(rotundaRadius, 0.44, 12, 72)),
      stoneMat
    );
    upperDrumRing.rotation.x = Math.PI / 2;
    upperDrumRing.position.y = 11.45;
    scene.add(upperDrumRing);

    const goldDrumTrim = new THREE.Mesh(
      track(new THREE.TorusGeometry(rotundaRadius - 0.35, 0.14, 10, 72)),
      engravedMat
    );
    goldDrumTrim.rotation.x = Math.PI / 2;
    goldDrumTrim.position.y = 11.4;
    scene.add(goldDrumTrim);

    // Semi-transparent sunlit dome glass hemisphere
    const glassDomeMat = track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#FFF8EA'),
        transparent: true,
        opacity: 0.24,
        roughness: 0.12,
        metalness: 0.08,
        side: THREE.DoubleSide,
      })
    );
    const glassDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(20.6, 36, 18, 0, Math.PI * 2, 0.18, Math.PI * 0.34)),
      glassDomeMat
    );
    glassDome.scale.set(1, 0.32, 1);
    glassDome.position.y = 10.6;
    scene.add(glassDome);

    // 16 Radial Golden Arched Dome Ribs + Concentric Astronomical Rings
    for (let r = 0; r < 16; r++) {
      const a = (r / 16) * Math.PI * 2;
      const rib = new THREE.Mesh(
        track(new THREE.TorusGeometry(19.8, 0.13, 8, 24, Math.PI * 0.36)),
        brassMat
      );
      rib.position.set(0, 10.6, 0);
      rib.rotation.y = a;
      rib.scale.set(1, 0.32, 1);
      scene.add(rib);
    }

    [15.4, 10.2, 5.2].forEach((rad, idx) => {
      const astroRing = new THREE.Mesh(
        track(new THREE.TorusGeometry(rad, idx === 2 ? 0.24 : 0.12, 10, 64)),
        brassMat
      );
      astroRing.rotation.x = Math.PI / 2;
      astroRing.position.y = 11.6 + idx * 1.9;
      scene.add(astroRing);
    });

    // Central Ceiling Oculus Emblem
    const oculusDisc = new THREE.Mesh(
      track(new THREE.CylinderGeometry(3.2, 3.2, 0.18, 32)),
      track(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color('#FFF6DE'),
          transparent: true,
          opacity: 0.75,
        })
      )
    );
    oculusDisc.position.y = 16.5;
    scene.add(oculusDisc);

    // 4 Grand Suspended Golden Chandeliers around mid-rotunda perimeter
    const lanternGlowMat = track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FFE299'),
      })
    );
    const chandelierCoords: [number, number][] = [
      [-10.5, -7.2],
      [10.5, -7.2],
      [-11.2, 4.2],
      [11.2, 4.2],
    ];
    chandelierCoords.forEach(([cx, cz]) => {
      const ch = createGrandChandelier(brassMat, lanternGlowMat, track);
      ch.position.set(cx, 8.2, cz);
      scene.add(ch);
    });

    // 4. EIGHT SUSPENDED VERTICAL CIVILIZATIONAL BANNERS
    const bannerDefs: {
      bg: string;
      motif: 'om' | 'persian_star' | 'greek_laurel' | 'roman_crest' | 'egypt_ankh' | 'chinese_zhi' | 'ethiopian_cross' | 'zen_wheel';
      pos: [number, number];
    }[] = [
      // Left 4 bays
      { bg: '#6C1E1B', motif: 'om', pos: [-11.5, -13.5] },
      { bg: '#184438', motif: 'persian_star', pos: [-15.8, -6.8] },
      { bg: '#1B2D48', motif: 'greek_laurel', pos: [-16.6, 1.2] },
      { bg: '#5C1821', motif: 'roman_crest', pos: [-14.2, 9.0] },
      // Right 4 bays
      { bg: '#1B3A4D', motif: 'egypt_ankh', pos: [11.5, -13.5] },
      { bg: '#21293E', motif: 'chinese_zhi', pos: [15.8, -6.8] },
      { bg: '#4E2023', motif: 'ethiopian_cross', pos: [16.6, 1.2] },
      { bg: '#25322A', motif: 'zen_wheel', pos: [14.2, 9.0] },
    ];

    bannerDefs.forEach((b) => {
      const tex = createCivilizationalBannerTexture(b.bg, theme.palette.brassHex, b.motif, track);
      const bMat = track(
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.72,
          metalness: 0.14,
          side: THREE.DoubleSide,
        })
      );
      const bannerGroup = new THREE.Group();
      bannerGroup.position.set(b.pos[0], 7.4, b.pos[1]);
      bannerGroup.lookAt(0, 7.4, 0);

      const crossbar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.055, 2.0, 10)), brassMat);
      crossbar.rotation.z = Math.PI / 2;
      crossbar.position.y = 2.15;
      const cloth = new THREE.Mesh(track(new THREE.PlaneGeometry(1.72, 4.2)), bMat);
      cloth.position.y = 0;
      bannerGroup.add(crossbar, cloth);
      scene.add(bannerGroup);
    });

    // 5. MONUMENTAL REAR WALL GOLDEN TREE OF KNOWLEDGE MEDALLION & TWIN STATUES
    const treeBackdrop = new THREE.Mesh(
      track(new THREE.CylinderGeometry(4.35, 4.55, 0.55, 48)),
      darkBronzeMat
    );
    treeBackdrop.rotation.x = Math.PI / 2;
    treeBackdrop.position.set(0, 6.4, -17.6);
    scene.add(treeBackdrop);

    const treeOuterFrame = new THREE.Mesh(
      track(new THREE.TorusGeometry(4.25, 0.24, 14, 64)),
      brassMat
    );
    treeOuterFrame.position.set(0, 6.4, -17.32);
    scene.add(treeOuterFrame);

    const treeTex = createTreeOfKnowledgeTexture(theme.palette.brassHex, '#1E1610', track);
    const treeDisc = new THREE.Mesh(
      track(new THREE.CircleGeometry(4.05, 64)),
      track(
        new THREE.MeshStandardMaterial({
          map: treeTex,
          emissiveMap: treeTex,
          emissive: new THREE.Color('#D59B38'),
          emissiveIntensity: 0.22,
          roughness: 0.36,
          metalness: 0.55,
        })
      )
    );
    treeDisc.position.set(0, 6.4, -17.3);
    scene.add(treeDisc);

    // Architectural arch & marble sanctuary piers framing the Tree of Knowledge
    for (const side of [-1, 1]) {
      const pier = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 11.4, 1.3)), stoneMat);
      pier.position.set(side * 5.6, 5.7, -17.2);
      scene.add(pier);

      // Classical alabaster wisdom statue on marble-and-gold pedestal flanking the Throne
      const statGroup = new THREE.Group();
      statGroup.position.set(side * 5.2, 0, -13.6);
      statGroup.lookAt(0, 0, -6.0);
      const ped = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 1.45, 1.15)), stoneMat);
      ped.position.y = 0.725;
      const trim = new THREE.Mesh(track(new THREE.BoxGeometry(1.22, 0.14, 1.22)), brassMat);
      trim.position.y = 1.48;
      const robe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.38, 1.55, 14)), stoneMat);
      robe.position.y = 2.3;
      const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 12, 10)), stoneMat);
      head.position.y = 3.22;
      statGroup.add(ped, trim, robe, head);
      scene.add(statGroup);
    }

    // 6. UNOCCUPIED CENTRAL ROYAL THRONE (Deep Burgundy Tufted Velvet + Antique Gold)
    const throneGroup = new THREE.Group();
    throneGroup.position.set(0, 0, -10.8);
    thronePosRef.current.set(0, 1.8, -10.8);

    const daisStep1 = new THREE.Mesh(track(new THREE.CylinderGeometry(3.85, 4.15, 0.3, 12)), stoneMat);
    daisStep1.position.y = 0.15;
    const daisStep2 = new THREE.Mesh(track(new THREE.CylinderGeometry(3.05, 3.3, 0.3, 12)), stoneMat);
    daisStep2.position.y = 0.45;
    const daisStep3 = new THREE.Mesh(track(new THREE.CylinderGeometry(2.25, 2.42, 0.28, 12)), stoneMat);
    daisStep3.position.y = 0.74;
    const daisGoldRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.28, 0.06, 10, 48)), brassMat);
    daisGoldRing.rotation.x = Math.PI / 2;
    daisGoldRing.position.y = 0.9;

    const burgundyVelvetMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#66141C'),
        roughness: 0.88,
        metalness: 0.04,
      })
    );
    const throneBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.85, 0.62, 1.48)), brassMat);
    throneBase.position.set(0, 1.18, 0);
    const throneCushion = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.56, 0.22, 1.24)),
      burgundyVelvetMat
    );
    throneCushion.position.set(0, 1.58, 0.06);

    const throneGoldBackFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.82, 2.55, 0.24)),
      brassMat
    );
    throneGoldBackFrame.position.set(0, 2.75, -0.58);
    const throneBackVelvet = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.44, 2.15, 0.28)),
      burgundyVelvetMat
    );
    throneBackVelvet.position.set(0, 2.72, -0.56);

    const armL = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.56, 1.38)), brassMat);
    armL.position.set(-0.9, 1.82, 0.02);
    const armR = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.56, 1.38)), brassMat);
    armR.position.set(0.9, 1.82, 0.02);

    const crownArch = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.92, 0.09, 12, 32, Math.PI)),
      brassMat
    );
    crownArch.position.set(0, 4.02, -0.58);
    const sovereignOrb = new THREE.Mesh(
      track(new THREE.OctahedronGeometry(0.26, 0)),
      track(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(theme.palette.brassHex),
          emissive: new THREE.Color(theme.palette.brassHex),
          emissiveIntensity: 0.65,
          roughness: 0.2,
          metalness: 0.88,
        })
      )
    );
    sovereignOrb.position.set(0, 4.5, -0.58);

    // Twin ceremonial golden braziers flanking the Throne dais
    for (const side of [-1, 1]) {
      const stand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.28, 1.55, 12)), brassMat);
      stand.position.set(side * 2.8, 0.775, 0.55);
      const bowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.16, 0.2, 16)), brassMat);
      bowl.position.set(side * 2.8, 1.62, 0.55);
      const flame = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 10, 10)), lanternGlowMat);
      flame.scale.set(0.8, 1.45, 0.8);
      flame.position.set(side * 2.8, 1.8, 0.55);
      throneGroup.add(stand, bowl, flame);
    }

    const throneLabelTex = createSeatNameplateTexture(
      'ROYAL',
      sovereignTitle || 'Sovereign Throne',
      'Unoccupied Presiding Seat · Ask & Judge',
      theme.palette.brassHex,
      track
    );
    const throneLabelMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.48, 0.92)),
      track(
        new THREE.MeshStandardMaterial({
          map: throneLabelTex,
          emissiveMap: throneLabelTex,
          emissive: new THREE.Color('#FFFFFF'),
          emissiveIntensity: 0.45,
          transparent: true,
        })
      )
    );
    throneLabelMesh.position.set(0, 5.25, -0.36);

    throneGroup.add(
      daisStep1,
      daisStep2,
      daisStep3,
      daisGoldRing,
      throneBase,
      throneCushion,
      throneGoldBackFrame,
      throneBackVelvet,
      armL,
      armR,
      crownArch,
      sovereignOrb,
      throneLabelMesh
    );
    scene.add(throneGroup);

    const interactables: THREE.Object3D[] = [];
    [throneBase, throneGoldBackFrame, throneBackVelvet, throneCushion, throneLabelMesh].forEach(
      (mesh) => {
        mesh.userData = {
          kind: 'throne',
          title: `${sovereignTitle || 'Royal Throne'} (Unoccupied Sovereign Seat)`,
        };
        interactables.push(mesh);
      }
    );

    // 7. EIGHT HISTORICAL THINKERS IN SYMMETRICAL 4-LEFT / 4-RIGHT COUNCIL
    const seatRigList: ThinkerRigHandle[] = [];
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    THINKER_ARCHETYPES.forEach((arch) => {
      const seatCfg = SYMMETRICAL_SEAT_COORDS[arch.id];
      const hist = arch.historicalThinker;
      const plateTex = createSeatNameplateTexture(
        `${hist.civilization.split('(')[0].trim().toUpperCase()} · ${hist.dates}`,
        hist.displayName,
        `Seat ${arch.number} · ${arch.archetypeName}`,
        arch.accentHex,
        track
      );

      const rig = createHistoricalThinkerRig(
        arch,
        stoneMat,
        brassMat,
        carpetMat,
        shadowTex,
        plateTex,
        maxAnisotropy,
        track
      );

      rig.seatGroup.position.set(seatCfg.x, 0, seatCfg.z);
      // Pure Y-axis yaw keeps rotation.x/z = 0 so floating nameplate billboards cleanly
      rig.seatGroup.rotation.y = Math.atan2(-seatCfg.x, seatCfg.aimZ - seatCfg.z);
      seatWorldPositionsRef.current.set(arch.id, new THREE.Vector3(seatCfg.x, 0, seatCfg.z));

      const hoverTitle = `${hist.displayName} · ${hist.civilization} (${arch.number} ${arch.archetypeName})`;
      rig.seatGroup.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData = {
            kind: 'thinker',
            archetypeId: arch.id,
            title: hoverTitle,
          };
          interactables.push(child);
        }
      });

      scene.add(rig.seatGroup);
      seatRigList.push(rig);
    });

    // 8. SUBTLE WARM SUNLIGHT WASH & FLOATING GOLDEN DUST MOTES
    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FFE8BA'),
        transparent: true,
        opacity: 0.011,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    const centerBeam = new THREE.Mesh(
      track(new THREE.ConeGeometry(8.5, 16.5, 28, 1, true)),
      beamMat
    );
    centerBeam.position.set(0.6, 8.6, -4.5);
    centerBeam.rotation.z = -0.1;
    scene.add(centerBeam);

    const moteCount = isSoftwareGl ? 130 : 380;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const r = 2.0 + ((i * 41) % 150) / 10;
      const theta = i * 2.39996;
      const y = 0.8 + ((i * 29) % 105) / 10;
      motePositions[i * 3] = Math.cos(theta) * r;
      motePositions[i * 3 + 1] = y;
      motePositions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const moteGeo = track(new THREE.BufferGeometry());
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = track(
      new THREE.PointsMaterial({
        size: 0.22,
        map: glowTex,
        color: new THREE.Color('#FFE2A4'),
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const dustMotes = new THREE.Points(moteGeo, moteMat);
    scene.add(dustMotes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting & Smooth Orbit Interaction
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const mouseParallax = new THREE.Vector2(0, 0);
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      mouseParallax.set(nx * 0.35, ny * 0.16);

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData as { title?: string };
        renderer.domElement.style.cursor = 'pointer';
        callbacksRef.current.onHoverLabelChange?.(ud.title || null);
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
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData as { kind?: string; archetypeId?: ThinkerArchetypeId };
        if (ud.kind === 'throne') {
          callbacksRef.current.onSelectThrone();
        } else if (ud.kind === 'thinker' && ud.archetypeId) {
          callbacksRef.current.onSelectThinker(ud.archetypeId);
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

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync =
        typeof gl.fenceSync === 'function'
          ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
          : null;
      if (!sync) {
        timerId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!reducedMotion) {
        elapsed += dt;
        sovereignOrb.rotation.y += dt * 0.55;
        dustMotes.rotation.y += dt * 0.012;
      }

      const firstSpeakerId = speakingRef.current.values().next().value as
        | ThinkerArchetypeId
        | undefined;
      const speakerPos = firstSpeakerId
        ? seatWorldPositionsRef.current.get(firstSpeakerId) ?? null
        : null;

      if (speakerPos) {
        _speakerAimScratch.copy(speakerPos);
        portraitAccentLight.position.set(
          _speakerAimScratch.x * 0.74,
          2.6,
          _speakerAimScratch.z * 0.74
        );
        portraitAccentLight.intensity = 1.65;
      } else if (activeThinkerRef.current) {
        const selPos = seatWorldPositionsRef.current.get(activeThinkerRef.current);
        if (selPos) {
          portraitAccentLight.position.set(selPos.x * 0.74, 2.55, selPos.z * 0.74);
          portraitAccentLight.intensity = 1.35;
        }
      }

      for (const rig of seatRigList) {
        const isSelected = activeThinkerRef.current === rig.id;
        const isSpeaking = speakingRef.current.has(rig.id);
        updateThinkerRigAnimation(
          rig,
          camera,
          elapsed,
          dt,
          isSelected,
          isSpeaking,
          speakerPos,
          reducedMotion
        );
      }

      if (focusTargetRef.current.active) {
        if (isSoftwareGl || reducedMotion) {
          camera.position.set(
            focusTargetRef.current.camPos.x + mouseParallax.x,
            focusTargetRef.current.camPos.y + mouseParallax.y,
            focusTargetRef.current.camPos.z
          );
          controls.target.copy(focusTargetRef.current.lookAt);
          focusTargetRef.current.active = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            focusTargetRef.current.camPos.x + mouseParallax.x,
            5.5,
            dt
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            focusTargetRef.current.camPos.y + mouseParallax.y,
            5.5,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            focusTargetRef.current.camPos.z,
            5.5,
            dt
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            focusTargetRef.current.lookAt.x,
            5.8,
            dt
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            focusTargetRef.current.lookAt.y,
            5.8,
            dt
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            focusTargetRef.current.lookAt.z,
            5.8,
            dt
          );
          if (camera.position.distanceTo(focusTargetRef.current.camPos) < 0.08) {
            focusTargetRef.current.active = false;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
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
  }, [palaceTheme, sovereignTitle, reducedMotion]);

  return (
    <div
      ref={mountRef}
      data-testid="royal-court-canvas"
      className="absolute inset-0 w-full h-full"
      aria-label="Interactive 3D Grand Royal Court of Thinkers Rotunda"
    />
  );
}
