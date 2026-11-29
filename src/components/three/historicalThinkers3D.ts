import * as THREE from 'three';
import type { ThinkerArchetypeId, ThinkerArchetypeProfile } from '../../shared/types';
import type { TrackFn } from './sceneMaterials';

export interface ThinkerRigHandle {
  id: ThinkerArchetypeId;
  seatGroup: THREE.Group;
  lod: THREE.LOD;
  deskGroup: THREE.Group;
  haloMesh: THREE.Mesh;
  nameplate: THREE.Mesh;
  rimLightTargetY: number;
  // Articulated animation pivots (High LOD)
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  jawGroup: THREE.Group;
  eyePivotL: THREE.Group;
  eyePivotR: THREE.Group;
  lidUpperL: THREE.Mesh;
  lidUpperR: THREE.Mesh;
  upperArmL: THREE.Group;
  forearmL: THREE.Group;
  upperArmR: THREE.Group;
  forearmR: THREE.Group;
  // Rest poses so gestures animate cleanly around historical postures
  restPose: {
    torsoPitch: number;
    upperArmL: [number, number, number];
    forearmL: [number, number, number];
    upperArmR: [number, number, number];
    forearmR: [number, number, number];
    headPitch: number;
  };
  blinkPhaseOffset: number;
  gestureAmplitude: number;
}

interface ThinkerVisualSpec {
  skinHex: string;
  lipHex: string;
  irisHex: string;
  hairHex: string;
  primaryFabricHex: string;
  secondaryFabricHex: string;
  trimHex: string;
  woodHex: string;
  ageFactor: number; // 0.25 young adult -> 0.9 elder
  asymX: number;
  jawWidth: number;
  browStrength: number;
  shavedHead?: boolean;
  hasTripundra?: boolean;
  beardStyle: 'classical_full' | 'flowing_long' | 'neat_rounded' | 'clean_shaven' | 'trimmed_scholar';
  headwear: 'none' | 'zhou_topknot' | 'cropped_elder' | 'imamah_turban' | 'saffron_hood';
  poseStyle: 'chair_lean' | 'chair_upright' | 'monastic_still';
  weaveStyle: 'wool_twill' | 'hemp_cross' | 'cotton_tibeb' | 'pleated_linen' | 'silk_wool' | 'ochre_cotton' | 'toga_drape' | 'patchwork_kesa';
}

const THINKER_SPECS: Record<ThinkerArchetypeId, ThinkerVisualSpec> = {
  architect: {
    // Plato — Cream pleated chiton + deep royal indigo gold-bordered himation, curled grey hair & full beard
    skinHex: '#C69572',
    lipHex: '#9C6855',
    irisHex: '#4E3929',
    hairHex: '#B8B4AC',
    primaryFabricHex: '#DDD4BE',
    secondaryFabricHex: '#1D304A',
    trimHex: '#B5894A',
    woodHex: '#6F5036',
    ageFactor: 0.72,
    asymX: 0.015,
    jawWidth: 1.04,
    browStrength: 0.016,
    beardStyle: 'classical_full',
    headwear: 'none',
    poseStyle: 'chair_lean',
    weaveStyle: 'wool_twill',
  },
  poet: {
    // Confucius — Topknot with hairpin, greying beard, deep slate-indigo gold-bordered cross-collar shenyi over cream inner robe
    skinHex: '#D2A884',
    lipHex: '#A6725D',
    irisHex: '#2C2119',
    hairHex: '#7B7974',
    primaryFabricHex: '#1D283A',
    secondaryFabricHex: '#E5DEC9',
    trimHex: '#A47D44',
    woodHex: '#3B2216',
    ageFactor: 0.78,
    asymX: -0.014,
    jawWidth: 0.96,
    browStrength: 0.015,
    beardStyle: 'flowing_long',
    headwear: 'zhou_topknot',
    poseStyle: 'chair_upright',
    weaveStyle: 'hemp_cross',
  },
  questioner: {
    // Zera Yacob — Short dark curls & neat beard, cream shemma draped beneath burgundy-brown gold-trimmed mantle
    skinHex: '#634130',
    lipHex: '#4E3125',
    irisHex: '#241812',
    hairHex: '#25211F',
    primaryFabricHex: '#EDE4CF',
    secondaryFabricHex: '#4A2422',
    trimHex: '#BA8B3E',
    woodHex: '#3B281B',
    ageFactor: 0.6,
    asymX: 0.016,
    jawWidth: 0.95,
    browStrength: 0.014,
    beardStyle: 'neat_rounded',
    headwear: 'none',
    poseStyle: 'chair_lean',
    weaveStyle: 'cotton_tibeb',
  },
  storyteller: {
    // Ptahhotep — Close-cropped silver-black hair, clean-shaven face, white pleated linen robe + turquoise/gold usekh collar & sash
    skinHex: '#9A6344',
    lipHex: '#784834',
    irisHex: '#291D16',
    hairHex: '#48494D',
    primaryFabricHex: '#EFE9D8',
    secondaryFabricHex: '#E6DEC8',
    trimHex: '#286475',
    woodHex: '#8E6A42',
    ageFactor: 0.85,
    asymX: -0.016,
    jawWidth: 0.94,
    browStrength: 0.014,
    beardStyle: 'clean_shaven',
    headwear: 'cropped_elder',
    poseStyle: 'chair_upright',
    weaveStyle: 'pleated_linen',
  },
  investigator: {
    // Ibn Sina — Cream wrapped imamah turban, trimmed dark beard, emerald-teal gold-bordered outer robe over navy qaba & crimson sash
    skinHex: '#C79B78',
    lipHex: '#9D6A57',
    irisHex: '#332319',
    hairHex: '#2A211C',
    primaryFabricHex: '#1D3C34',
    secondaryFabricHex: '#ECE5D5',
    trimHex: '#6E2424',
    woodHex: '#4E3422',
    ageFactor: 0.5,
    asymX: 0.012,
    jawWidth: 0.97,
    browStrength: 0.015,
    beardStyle: 'trimmed_scholar',
    headwear: 'imamah_turban',
    poseStyle: 'chair_upright',
    weaveStyle: 'silk_wool',
  },
  systems: {
    // Adi Shankaracharya — Saffron-ochre cloth & hood drape, white 3-line vibhuti + bindi, double rudraksha mala, wooden danda staff
    skinHex: '#8A5A3E',
    lipHex: '#6E4230',
    irisHex: '#251812',
    hairHex: '#2B2420',
    primaryFabricHex: '#C6631D',
    secondaryFabricHex: '#9A3B14',
    trimHex: '#7A3D18',
    woodHex: '#6E4A2A',
    ageFactor: 0.25,
    asymX: -0.011,
    jawWidth: 0.9,
    browStrength: 0.01,
    shavedHead: true,
    hasTripundra: true,
    beardStyle: 'clean_shaven',
    headwear: 'saffron_hood',
    poseStyle: 'chair_upright',
    weaveStyle: 'ochre_cotton',
  },
  challenger: {
    // Seneca — Short wavy silver-grey hair & neat beard, cream tunica + imperial crimson gold-bordered Roman toga with brass brooch
    skinHex: '#C99B79',
    lipHex: '#9B6856',
    irisHex: '#48382C',
    hairHex: '#8A8780',
    primaryFabricHex: '#E8E0CE',
    secondaryFabricHex: '#751D1D',
    trimHex: '#B48844',
    woodHex: '#5E402B',
    ageFactor: 0.72,
    asymX: 0.015,
    jawWidth: 0.96,
    browStrength: 0.017,
    beardStyle: 'trimmed_scholar',
    headwear: 'none',
    poseStyle: 'chair_upright',
    weaveStyle: 'toga_drape',
  },
  synthesizer: {
    // Dōgen — Cleanly shaved Zen monk, dark charcoal patterned koromo + warm ochre-brown kesa with wooden ring, white tabi & zori
    skinHex: '#DBB79A',
    lipHex: '#AA7868',
    irisHex: '#241B16',
    hairHex: '#2E2B29',
    primaryFabricHex: '#262930',
    secondaryFabricHex: '#8E622A',
    trimHex: '#51402B',
    woodHex: '#402B1D',
    ageFactor: 0.52,
    asymX: -0.01,
    jawWidth: 0.93,
    browStrength: 0.01,
    shavedHead: true,
    beardStyle: 'clean_shaven',
    headwear: 'none',
    poseStyle: 'monastic_still',
    weaveStyle: 'patchwork_kesa',
  },
};

// Pre-allocated scratch math objects (zero GC allocations inside render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();

/**
 * Generates an organic, matte-realistic procedural skin CanvasTexture with pore mottling,
 * warm cheek/temple tonal shifts, and age lines.
 */
function createSkinMaterial(
  spec: ThinkerVisualSpec,
  maxAnisotropy: number,
  track: TrackFn
): THREE.MeshStandardMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const base = new THREE.Color(spec.skinHex);
    const warm = base.clone().offsetHSL(-0.015, 0.08, -0.04);
    const cool = base.clone().offsetHSL(0.01, -0.06, -0.08);
    ctx.fillStyle = `#${base.getHexString()}`;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle organic dermal mottling
    for (let i = 0; i < 650; i++) {
      const x = (i * 157) % 256;
      const y = (i * 211) % 256;
      ctx.fillStyle = i % 2 === 0 ? `#${warm.getHexString()}` : `#${cool.getHexString()}`;
      ctx.globalAlpha = 0.045 + (i % 4) * 0.015;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle cheek & nose bridge warmth (front +Z UV center band at u=0.25 -> x=64)
    ctx.globalAlpha = 0.14;
    const cheekGrad = ctx.createRadialGradient(64, 138, 8, 64, 138, 56);
    cheekGrad.addColorStop(0, `#${warm.getHexString()}`);
    cheekGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cheekGrad;
    ctx.fillRect(10, 70, 110, 130);

    // Age-calibrated brow creases
    if (spec.ageFactor > 0.45) {
      ctx.strokeStyle = `#${cool.getHexString()}`;
      ctx.globalAlpha = 0.12 * spec.ageFactor;
      ctx.lineWidth = 1.4;
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.moveTo(42, 86 + r * 6);
        ctx.quadraticCurveTo(64, 84 + r * 6, 86, 86 + r * 6);
        ctx.stroke();
      }
    }

    // Restrained matte ash tripundra + crimson tilak for Adi Shankaracharya (+Z forehead u=0.25 -> x=64)
    if (spec.hasTripundra) {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#ECE6DC';
      for (let line = 0; line < 3; line++) {
        ctx.fillRect(46, 82 + line * 5, 36, 2.5);
      }
      ctx.fillStyle = '#9D2D22';
      ctx.beginPath();
      ctx.arc(64, 98, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const map = track(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(4, maxAnisotropy);
  map.needsUpdate = true;

  return track(
    new THREE.MeshStandardMaterial({
      map,
      roughness: 0.74,
      metalness: 0.0,
    })
  );
}

/**
 * Generates realistic sclera + iris + limbal ring + pupil texture for human eyes.
 */
function createEyeMaterial(
  irisHex: string,
  maxAnisotropy: number,
  track: TrackFn
): THREE.MeshStandardMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Natural warm sclera
    ctx.fillStyle = '#EAE4D8';
    ctx.fillRect(0, 0, 128, 128);

    // Iris positioned centered on +Z face (Spherical UV center ~ u=0.5, v=0.5)
    const cx = 64;
    const cy = 64;
    const irisR = 23;

    const irisGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, irisR);
    irisGrad.addColorStop(0, irisHex);
    irisGrad.addColorStop(0.76, irisHex);
    irisGrad.addColorStop(1, '#1A1310');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Subtle specular catchlight
    ctx.fillStyle = 'rgba(255, 250, 240, 0.75)';
    ctx.beginPath();
    ctx.arc(cx - 5, cy - 5, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = track(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(4, maxAnisotropy);
  map.needsUpdate = true;

  return track(
    new THREE.MeshStandardMaterial({
      map,
      roughness: 0.24,
      metalness: 0.04,
    })
  );
}

/**
 * Generates civilization-authentic matte woven textile materials (zero plastic gloss).
 */
function createTextileMaterial(
  spec: ThinkerVisualSpec,
  useSecondary: boolean,
  maxAnisotropy: number,
  track: TrackFn
): THREE.MeshStandardMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const mainHex = useSecondary ? spec.secondaryFabricHex : spec.primaryFabricHex;

  if (ctx) {
    const base = new THREE.Color(mainHex);
    const dark = base.clone().offsetHSL(0, 0, -0.07);
    const light = base.clone().offsetHSL(0, 0, 0.05);
    ctx.fillStyle = `#${base.getHexString()}`;
    ctx.fillRect(0, 0, 256, 256);

    // Woven thread grid
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? `#${dark.getHexString()}` : `#${light.getHexString()}`;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(0, y, 256, 1.2);
    }
    for (let x = 0; x < 256; x += 4) {
      ctx.fillStyle = `#${dark.getHexString()}`;
      ctx.globalAlpha = 0.1;
      ctx.fillRect(x, 0, 1.2, 256);
    }

    if (spec.weaveStyle === 'pleated_linen') {
      // Crisp Old Kingdom vertical pleats on shendyt linen
      ctx.globalAlpha = 0.24;
      for (let x = 0; x < 256; x += 12) {
        ctx.fillStyle = `#${dark.getHexString()}`;
        ctx.fillRect(x, 0, 4, 256);
      }
    } else if (spec.weaveStyle === 'cotton_tibeb' && useSecondary) {
      // Restrained Ethiopian geometric tibeb border near lower hem
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = spec.trimHex;
      ctx.fillRect(0, 206, 256, 24);
      ctx.fillStyle = '#BA8B3E';
      ctx.fillRect(0, 212, 256, 4);
      ctx.fillRect(0, 224, 256, 4);
      for (let x = 0; x < 256; x += 16) {
        ctx.fillStyle = '#EAE3D2';
        ctx.fillRect(x + 4, 217, 6, 5);
      }
    } else if (spec.weaveStyle === 'patchwork_kesa' && useSecondary) {
      // Kamakura panel-stitched kesa patchwork seams
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = spec.trimHex;
      ctx.lineWidth = 3;
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * 64);
        ctx.lineTo(256, r * 64);
        ctx.stroke();
      }
      for (let c = 1; c <= 4; c++) {
        ctx.beginPath();
        ctx.moveTo(c * 52, 0);
        ctx.lineTo(c * 52, 256);
        ctx.stroke();
      }
    } else if (spec.weaveStyle === 'toga_drape' && !useSecondary) {
      // Narrow senatorial crimson clavus stripe
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = spec.trimHex;
      ctx.fillRect(114, 0, 14, 256);
    }
  }

  const map = track(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = Math.min(4, maxAnisotropy);
  map.needsUpdate = true;

  return track(
    new THREE.MeshStandardMaterial({
      map,
      roughness: 0.88,
      metalness: 0.02,
    })
  );
}

/**
 * Generates an anatomical sculpted cranium & face geometry with eye sockets,
 * cheekbone projection, tapered jaw, and realistic asymmetry.
 */
function createSculptedHeadGeometry(
  spec: ThinkerVisualSpec,
  track: TrackFn
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.132, 30, 24);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Slightly elongate vertically for human cranial proportion
    y *= 1.15;
    z *= 1.04;

    // Taper jaw & chin (lower hemisphere)
    if (y < 0) {
      const t = Math.min(1, -y / 0.15);
      const narrow = THREE.MathUtils.lerp(1.0, 0.66 * spec.jawWidth, t);
      x *= narrow;
      if (z > 0) z *= THREE.MathUtils.lerp(1.0, 0.94, t);
    } else {
      // Subtle temple narrowing above cheekbones
      const t = Math.min(1, y / 0.15);
      if (t > 0.2 && t < 0.72) {
        x *= 0.96;
      }
    }

    // Cheekbone projection
    if (z > 0.04 && y > -0.04 && y < 0.025 && Math.abs(x) > 0.045) {
      z += 0.012;
      x *= 1.03;
    }

    // Brow ridge & eye sockets
    if (z > 0.06 && y > 0.02 && y < 0.055 && Math.abs(x) < 0.085) {
      z += spec.browStrength;
    }
    const inLeftSocket = z > 0.06 && y > -0.012 && y < 0.026 && Math.abs(x - -0.044) < 0.028;
    const inRightSocket = z > 0.06 && y > -0.012 && y < 0.026 && Math.abs(x - 0.044) < 0.028;
    if (inLeftSocket || inRightSocket) {
      z -= 0.016;
    }

    // Subtle organic facial asymmetry
    if (z > 0.04) {
      x += spec.asymX * (y * 2.5);
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return track(geo);
}

function createWoodMaterial(hex: string, track: TrackFn): THREE.MeshStandardMaterial {
  return track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: 0.72,
      metalness: 0.05,
    })
  );
}

/**
 * Builds an articulated 5-digit stylized hand (palm + thumb + grouped fingers)
 * so hands never read as spheres or blocks.
 */
function createArticulatedHandGroup(
  skinMat: THREE.Material,
  gesturePose: 'open' | 'point' | 'mudra' | 'folded',
  side: -1 | 1,
  track: TrackFn
): THREE.Group {
  const hand = new THREE.Group();

  const palm = new THREE.Mesh(track(new THREE.BoxGeometry(0.062, 0.024, 0.078)), skinMat);
  palm.position.set(0, 0, 0.036);
  hand.add(palm);

  const thumb = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.009, 0.034, 4, 6)), skinMat);
  thumb.position.set(-side * 0.036, -0.004, 0.042);
  thumb.rotation.z = side * 0.65;
  thumb.rotation.x = 0.55;
  hand.add(thumb);

  for (let f = 0; f < 4; f++) {
    const fingerLen = f === 1 ? 0.052 : f === 3 ? 0.04 : 0.048;
    const finger = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.0075, fingerLen, 4, 6)),
      skinMat
    );
    const fx = -0.022 + f * 0.0145;
    finger.position.set(fx, -0.006, 0.095);
    finger.rotation.x = Math.PI / 2;

    if (gesturePose === 'point' && f > 0) {
      finger.rotation.x = Math.PI * 0.92;
      finger.position.set(fx, -0.02, 0.075);
    } else if (gesturePose === 'mudra' && f === 0) {
      finger.rotation.x = Math.PI * 0.72;
      finger.position.set(-side * 0.02, -0.014, 0.082);
    } else if (gesturePose === 'folded') {
      finger.rotation.x = Math.PI * 0.68;
      finger.position.set(fx, -0.012, 0.086);
    }
    hand.add(finger);
  }

  return hand;
}

/**
 * Builds the cultural chair/seat beneath the thinker on top of the plinth (y = 0.34).
 */
function createCulturalSeat(
  id: ThinkerArchetypeId,
  _spec: ThinkerVisualSpec,
  stoneMat: THREE.Material,
  brassMat: THREE.Material,
  carpetMat: THREE.Material,
  woodMat: THREE.Material,
  track: TrackFn
): THREE.Group {
  const seat = new THREE.Group();

  // All 8 thinkers sit on equally important carved royal council seats with subtle cultural motifs
  const isStoneSeat = id === 'architect' || id === 'storyteller' || id === 'challenger' || id === 'systems';
  const frameMat = isStoneSeat ? stoneMat : woodMat;
  const accentMat =
    id === 'investigator'
      ? createWoodMaterial('#246A73', track) // Persianate turquoise accent
      : id === 'questioner'
      ? createWoodMaterial('#6B2422', track) // Ethiopian deep red accent
      : id === 'storyteller'
      ? createWoodMaterial('#2B5D6B', track) // Egyptian lapis-turquoise accent
      : brassMat;

  const baseBlock = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 0.48, 0.88)), frameMat);
  baseBlock.position.set(0, 0.58, -0.02);
  const cushionMat =
    id === 'systems'
      ? createWoodMaterial('#8C4A22', track)
      : id === 'synthesizer'
      ? createWoodMaterial('#2E333B', track)
      : carpetMat;
  const cushion = new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 0.1, 0.76)), cushionMat);
  cushion.position.set(0, 0.87, 0.0);

  // Armrests with front bronze/stone finials
  for (const sx of [-0.51, 0.51]) {
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.22, 0.78)), frameMat);
    arm.position.set(sx, 0.98, 0.02);
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.05, 0.82)), brassMat);
    cap.position.set(sx, 1.1, 0.02);
    seat.add(arm, cap);
  }

  // Carved backrest + subtle cultural personal backdrop arch/stele
  const backrest = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.92, 0.14)), frameMat);
  backrest.position.set(0, 1.28, -0.38);
  const backInlay = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.68, 0.04)), accentMat);
  backInlay.position.set(0, 1.28, -0.31);
  const crestBar = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.09, 0.16)), brassMat);
  crestBar.position.set(0, 1.77, -0.38);
  seat.add(baseBlock, cushion, backrest, backInlay, crestBar);

  // Subtle cultural architectural motif integrated on seat crest (non-exaggerated)
  if (id === 'systems') {
    // Subtle lotus medallion & warm sandstone crest
    const lotusArc = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.04, 8, 20, Math.PI)), brassMat);
    lotusArc.position.set(0, 1.82, -0.38);
    seat.add(lotusArc);
  } else if (id === 'investigator') {
    // Persianate pointed iwan arch crest
    const iwanRing = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.14, 0)), accentMat);
    iwanRing.position.set(0, 1.92, -0.38);
    seat.add(iwanRing);
  } else if (id === 'architect') {
    // Fluted Greek columns flanking backrest
    for (const sx of [-0.52, 0.52]) {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.07, 1.05, 12)), stoneMat);
      col.position.set(sx, 1.32, -0.38);
      seat.add(col);
    }
  } else if (id === 'questioner') {
    // Subtle Ethiopian cross-inspired brass relief on backrest center
    const vBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.34, 0.05)), brassMat);
    vBar.position.set(0, 1.32, -0.29);
    const hBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.05, 0.05)), brassMat);
    hBar.position.set(0, 1.36, -0.29);
    seat.add(vBar, hBar);
  } else if (id === 'poet') {
    // Chinese lacquer top scroll ears
    for (const sx of [-0.58, 0.58]) {
      const ear = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 10)), brassMat);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(sx, 1.77, -0.38);
      seat.add(ear);
    }
  } else if (id === 'storyteller') {
    // Subtle Fifth Dynasty Egyptian cornice cavetto top
    const cornice = new THREE.Mesh(track(new THREE.BoxGeometry(1.24, 0.11, 0.2)), brassMat);
    cornice.position.set(0, 1.83, -0.38);
    seat.add(cornice);
  }

  return seat;
}

/**
 * Creates a painted CanvasTexture for historical manuscripts, bamboo slips,
 * astrolabe dials, Ge'ez parchment, or geometry slates.
 */
function createManuscriptTexture(
  kind: 'geometry' | 'bamboo' | 'geez' | 'hieratic' | 'canon' | 'palmsutra' | 'wax' | 'zen',
  track: TrackFn
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (kind === 'geometry') {
      ctx.fillStyle = '#3B4249';
      ctx.fillRect(0, 0, 256, 192);
      ctx.strokeStyle = '#E8DFC8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(96, 96, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(96, 44);
      ctx.lineTo(141, 122);
      ctx.lineTo(51, 122);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(160, 56, 62, 62);
    } else if (kind === 'bamboo') {
      ctx.fillStyle = '#B9985A';
      ctx.fillRect(0, 0, 256, 192);
      for (let x = 8; x < 252; x += 16) {
        ctx.strokeStyle = '#73582D';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, 12, 13, 168);
        ctx.fillStyle = '#2A2218';
        for (let y = 26; y < 164; y += 14) {
          ctx.fillRect(x + 4, y, 5, 8);
        }
      }
      ctx.fillStyle = '#6A4E2F';
      ctx.fillRect(0, 40, 256, 4);
      ctx.fillRect(0, 148, 256, 4);
    } else if (kind === 'geez') {
      ctx.fillStyle = '#E6D8B8';
      ctx.fillRect(0, 0, 256, 192);
      ctx.fillStyle = '#7A2E30';
      ctx.fillRect(20, 18, 216, 12);
      ctx.fillStyle = '#261D17';
      for (let row = 0; row < 9; row++) {
        ctx.fillRect(22, 42 + row * 14, 92, 4);
        ctx.fillRect(138, 42 + row * 14, 92, 4);
      }
    } else if (kind === 'hieratic') {
      ctx.fillStyle = '#DFC99B';
      ctx.fillRect(0, 0, 256, 192);
      ctx.fillStyle = '#9C2E24';
      ctx.fillRect(24, 22, 208, 8);
      ctx.fillStyle = '#1E1B16';
      for (let c = 0; c < 7; c++) {
        ctx.fillRect(24 + c * 30, 42, 18, 120);
      }
    } else if (kind === 'canon') {
      ctx.fillStyle = '#ECE1CB';
      ctx.fillRect(0, 0, 256, 192);
      ctx.strokeStyle = '#1E344D';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, 106, 164);
      ctx.strokeRect(134, 14, 106, 164);
      ctx.beginPath();
      ctx.arc(67, 82, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#2C231D';
      for (let r = 0; r < 8; r++) {
        ctx.fillRect(146, 30 + r * 16, 82, 3);
      }
    } else if (kind === 'palmsutra') {
      ctx.fillStyle = '#CAB486';
      ctx.fillRect(0, 0, 256, 192);
      ctx.fillStyle = '#3B281B';
      for (let r = 0; r < 6; r++) {
        ctx.fillRect(20, 32 + r * 22, 216, 3);
      }
      ctx.fillStyle = '#8F3E1E';
      ctx.beginPath();
      ctx.arc(70, 96, 6, 0, Math.PI * 2);
      ctx.arc(186, 96, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'wax') {
      ctx.fillStyle = '#2E261E';
      ctx.fillRect(0, 0, 256, 192);
      ctx.strokeStyle = '#8A623F';
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, 256, 192);
      ctx.fillStyle = '#9D8E75';
      for (let r = 0; r < 7; r++) {
        ctx.fillRect(24, 30 + r * 20, 198, 2);
      }
    } else {
      ctx.fillStyle = '#DFD7C4';
      ctx.fillRect(0, 0, 256, 192);
      ctx.fillStyle = '#1D1D22';
      for (let c = 0; c < 8; c++) {
        ctx.fillRect(228 - c * 24, 24, 6, 140);
      }
    }
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the thinker's dedicated desk and historically authentic scholarly objects.
 */
function createCulturalDeskAndObjects(
  id: ThinkerArchetypeId,
  spec: ThinkerVisualSpec,
  stoneMat: THREE.Material,
  brassMat: THREE.Material,
  woodMat: THREE.Material,
  track: TrackFn
): THREE.Group {
  const deskGroup = new THREE.Group();
  // Positioned forward-right of seated thinker within seat plinth footprint
  deskGroup.position.set(0.58, 0.34, 0.56);
  deskGroup.rotation.y = -0.35;

  const tableY = 0.62;
  const tableMat = id === 'architect' || id === 'storyteller' || id === 'challenger' ? stoneMat : woodMat;

  // Multi-part scholar lectern / table
  const top = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.045, 0.38)), tableMat);
  top.position.y = tableY;
  const legL = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, tableY, 0.28)), tableMat);
  legL.position.set(-0.22, tableY / 2, 0);
  const legR = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, tableY, 0.28)), tableMat);
  legR.position.set(0.22, tableY / 2, 0);
  const stretcher = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.05, 0.06)), tableMat);
  stretcher.position.set(0, tableY * 0.32, 0);
  deskGroup.add(top, legL, legR, stretcher);

  const surfaceY = tableY + 0.025;

  switch (id) {
    case 'architect': {
      // Plato: Geometry slate tablet + bronze compass-divider + papyrus basket
      const slateTex = createManuscriptTexture('geometry', track);
      const slate = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.32, 0.02, 0.24)),
        track(new THREE.MeshStandardMaterial({ map: slateTex, roughness: 0.8 }))
      );
      slate.position.set(-0.06, surfaceY + 0.01, 0);
      const divArm1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.003, 0.18, 6)), brassMat);
      divArm1.position.set(0.14, surfaceY + 0.012, 0.02);
      divArm1.rotation.z = Math.PI / 2;
      divArm1.rotation.y = 0.32;
      const divArm2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.003, 0.18, 6)), brassMat);
      divArm2.position.set(0.15, surfaceY + 0.012, -0.02);
      divArm2.rotation.z = Math.PI / 2;
      divArm2.rotation.y = -0.18;
      // Reed basket with scrolls beside table
      const basket = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.1, 0.08, 0.24, 12)),
        createWoodMaterial('#A38554', track)
      );
      basket.position.set(0.34, 0.12, -0.08);
      const scroll = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 10)),
        createWoodMaterial('#DFCFA9', track)
      );
      scroll.position.set(0.34, 0.24, -0.08);
      scroll.rotation.z = 0.15;
      deskGroup.add(slate, divArm1, divArm2, basket, scroll);
      break;
    }
    case 'poet': {
      // Confucius: Bound bamboo slips (jiandu) + inkstone + brush
      const bambooTex = createManuscriptTexture('bamboo', track);
      const jiandu = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.34, 0.022, 0.22)),
        track(new THREE.MeshStandardMaterial({ map: bambooTex, roughness: 0.78 }))
      );
      jiandu.position.set(-0.05, surfaceY + 0.012, 0);
      const inkstone = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.055, 0.06, 0.028, 12)),
        createWoodMaterial('#24272D', track)
      );
      inkstone.position.set(0.18, surfaceY + 0.014, -0.04);
      const brush = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.005, 0.2, 8)), woodMat);
      brush.position.set(0.18, surfaceY + 0.032, 0.07);
      brush.rotation.z = Math.PI / 2;
      deskGroup.add(jiandu, inkstone, brush);
      break;
    }
    case 'questioner': {
      // Zera Yacob: Hand-stitched Ge'ez parchment codex + reed kalam + leather satchel
      const geezTex = createManuscriptTexture('geez', track);
      const cover = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.3, 0.036, 0.24)),
        createWoodMaterial('#5C2C1E', track)
      );
      cover.position.set(-0.04, surfaceY + 0.018, 0);
      const page = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.27, 0.008, 0.21)),
        track(new THREE.MeshStandardMaterial({ map: geezTex, roughness: 0.84 }))
      );
      page.position.set(-0.04, surfaceY + 0.038, 0);
      const inkHorn = new THREE.Mesh(
        track(new THREE.ConeGeometry(0.026, 0.09, 10)),
        createWoodMaterial('#211B18', track)
      );
      inkHorn.position.set(0.18, surfaceY + 0.045, -0.04);
      const kalam = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.005, 0.004, 0.19, 6)),
        createWoodMaterial('#A7844C', track)
      );
      kalam.position.set(0.16, surfaceY + 0.01, 0.08);
      kalam.rotation.z = Math.PI / 2;
      deskGroup.add(cover, page, inkHorn, kalam);
      break;
    }
    case 'storyteller': {
      // Ptahhotep: Unrolled papyrus scroll + wooden scribe palette + alabaster jar
      const hierTex = createManuscriptTexture('hieratic', track);
      const scrollFlat = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.32, 0.01, 0.2)),
        track(new THREE.MeshStandardMaterial({ map: hierTex, roughness: 0.85 }))
      );
      scrollFlat.position.set(-0.04, surfaceY + 0.006, 0);
      const rollL = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 10)),
        createWoodMaterial('#D8BE8B', track)
      );
      rollL.rotation.x = Math.PI / 2;
      rollL.position.set(-0.2, surfaceY + 0.024, 0);
      const palette = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.016, 0.24)), woodMat);
      palette.position.set(0.17, surfaceY + 0.01, 0.03);
      const jar = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.034, 0.024, 0.09, 12)),
        createWoodMaterial('#EAE1CC', track)
      );
      jar.position.set(0.18, surfaceY + 0.045, -0.1);
      deskGroup.add(scrollFlat, rollL, palette, jar);
      break;
    }
    case 'investigator': {
      // Ibn Sina: Open Al-Qanun codex + pierced brass astrolabe + brass mortar
      const canonTex = createManuscriptTexture('canon', track);
      const codex = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.3, 0.034, 0.22)),
        track(new THREE.MeshStandardMaterial({ map: canonTex, roughness: 0.78 }))
      );
      codex.position.set(-0.08, surfaceY + 0.017, 0.02);
      const astroRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.09, 0.012, 8, 24)), brassMat);
      astroRing.position.set(0.17, surfaceY + 0.11, -0.02);
      astroRing.rotation.y = -0.3;
      const astroPlate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 0.008, 20)), brassMat);
      astroPlate.rotation.x = Math.PI / 2;
      astroPlate.rotation.z = -0.3;
      astroPlate.position.set(0.17, surfaceY + 0.11, -0.02);
      const mortar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.03, 0.08, 14)), brassMat);
      mortar.position.set(0.16, surfaceY + 0.04, 0.1);
      deskGroup.add(codex, astroRing, astroPlate, mortar);
      break;
    }
    case 'systems': {
      // Adi Shankaracharya: Bound palm-leaf pothi + copper kamandalu + bamboo danda staff
      const palmTex = createManuscriptTexture('palmsutra', track);
      const boardBottom = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.014, 0.11)), woodMat);
      boardBottom.position.set(-0.06, surfaceY + 0.008, 0);
      const palmLeaves = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.3, 0.028, 0.095)),
        track(new THREE.MeshStandardMaterial({ map: palmTex, roughness: 0.85 }))
      );
      palmLeaves.position.set(-0.06, surfaceY + 0.026, 0);
      const kamandalu = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.062, 14, 12)),
        createWoodMaterial('#A65A34', track)
      );
      kamandalu.position.set(0.17, surfaceY + 0.062, 0.02);
      const kamNeck = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.02, 0.028, 0.05, 10)),
        createWoodMaterial('#A65A34', track)
      );
      kamNeck.position.set(0.17, surfaceY + 0.12, 0.02);
      // Ascetic wooden danda staff standing beside seat
      const danda = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.014, 1.48, 10)), woodMat);
      danda.position.set(0.28, 0.74, -0.22);
      danda.rotation.z = 0.08;
      deskGroup.add(boardBottom, palmLeaves, kamandalu, kamNeck, danda);
      break;
    }
    case 'challenger': {
      // Seneca: Hinged Roman wax tabulae + bronze stylus + scroll capsa
      const waxTex = createManuscriptTexture('wax', track);
      const tabula1 = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.18, 0.016, 0.24)),
        track(new THREE.MeshStandardMaterial({ map: waxTex, roughness: 0.76 }))
      );
      tabula1.position.set(-0.12, surfaceY + 0.008, 0);
      const tabula2 = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.18, 0.016, 0.24)),
        track(new THREE.MeshStandardMaterial({ map: waxTex, roughness: 0.76 }))
      );
      tabula2.position.set(0.06, surfaceY + 0.026, 0);
      tabula2.rotation.z = 0.22;
      const stylus = new THREE.Mesh(track(new THREE.CylinderGeometry(0.005, 0.003, 0.18, 8)), brassMat);
      stylus.position.set(0.18, surfaceY + 0.01, 0.04);
      stylus.rotation.z = Math.PI / 2;
      const capsa = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.085, 0.085, 0.26, 14)),
        createWoodMaterial('#5C3524', track)
      );
      capsa.position.set(0.35, 0.13, -0.1);
      deskGroup.add(tabula1, tabula2, stylus, capsa);
      break;
    }
    case 'synthesizer':
    default: {
      // Dōgen: Folded Kamakura Shōbōgenzō fascicle + celadon bowl + juzu beads
      const zenTex = createManuscriptTexture('zen', track);
      const fascicle = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.24, 0.024, 0.18)),
        track(new THREE.MeshStandardMaterial({ map: zenTex, roughness: 0.82 }))
      );
      fascicle.position.set(-0.08, surfaceY + 0.012, 0);
      const bowl = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.056, 0.036, 0.065, 16)),
        createWoodMaterial('#7D9287', track)
      );
      bowl.position.set(0.15, surfaceY + 0.033, -0.02);
      const juzu = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.048, 0.009, 6, 16)),
        woodMat
      );
      juzu.rotation.x = Math.PI / 2;
      juzu.position.set(0.14, surfaceY + 0.012, 0.1);
      deskGroup.add(fascicle, bowl, juzu);
      break;
    }
  }

  return deskGroup;
}

/**
 * Builds both Detailed High-LOD and Lightweight Distance-LOD meshes for one Historical Thinker,
 * returning articulated bone pivots and pose baselines.
 */
export function createHistoricalThinkerRig(
  archetype: ThinkerArchetypeProfile,
  stoneMat: THREE.Material,
  brassMat: THREE.Material,
  carpetMat: THREE.Material,
  shadowTex: THREE.Texture,
  nameplateTex: THREE.Texture,
  maxAnisotropy: number,
  track: TrackFn
): ThinkerRigHandle {
  const id = archetype.id;
  const spec = THINKER_SPECS[id];
  const seatGroup = new THREE.Group();

  const skinMat = createSkinMaterial(spec, maxAnisotropy, track);
  const lipMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.lipHex),
      roughness: 0.72,
      metalness: 0.0,
    })
  );
  const eyeMat = createEyeMaterial(spec.irisHex, maxAnisotropy, track);
  const hairMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.hairHex),
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const primaryMat = createTextileMaterial(spec, false, maxAnisotropy, track);
  const secondaryMat = createTextileMaterial(spec, true, maxAnisotropy, track);
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.trimHex),
      roughness: 0.78,
      metalness: 0.08,
    })
  );
  const woodMat = createWoodMaterial(spec.woodHex, track);

  // 1. Ground contact shadow + luminous floor ring + stepped stone dais
  const shadowDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.5, 24)),
    track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      })
    )
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.025;
  seatGroup.add(shadowDisc);

  const haloMat = track(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(archetype.accentHex),
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    })
  );
  const haloMesh = new THREE.Mesh(track(new THREE.RingGeometry(1.22, 1.42, 36)), haloMat);
  haloMesh.rotation.x = -Math.PI / 2;
  haloMesh.position.y = 0.035;
  seatGroup.add(haloMesh);

  const plinth = new THREE.Mesh(track(new THREE.CylinderGeometry(1.16, 1.32, 0.34, 18)), stoneMat);
  plinth.position.y = 0.17;
  seatGroup.add(plinth);

  // Subtle plinth-top contact shadow grounding chair & desk onto carved stone dais
  const plinthShadow = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.05, 22)),
    track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    )
  );
  plinthShadow.rotation.x = -Math.PI / 2;
  plinthShadow.position.y = 0.345;
  seatGroup.add(plinthShadow);

  const culturalSeat = createCulturalSeat(id, spec, stoneMat, brassMat, carpetMat, woodMat, track);
  seatGroup.add(culturalSeat);

  // 2. THREE.LOD Character Assembly
  const lod = new THREE.LOD();
  const highGroup = new THREE.Group();
  const lowGroup = new THREE.Group();

  const seatBaseY = 0.9;
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, seatBaseY + 0.04, -0.04);

  // --- LOWER BODY & FOOTWEAR (All 8 thinkers on equally dignified elevated seats) ---
  {
    const skirtMat =
      id === 'architect' || id === 'storyteller' || id === 'poet' || id === 'systems' || id === 'investigator'
        ? primaryMat
        : id === 'challenger'
        ? primaryMat
        : primaryMat;
    const pelvis = new THREE.Mesh(track(new THREE.CylinderGeometry(0.185, 0.2, 0.18, 14)), skirtMat);
    pelvis.position.set(0, seatBaseY + 0.02, 0.0);
    highGroup.add(pelvis);

    const kneeY = seatBaseY + 0.02;
    const thighL = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.084, 0.28, 6, 10)), skirtMat);
    thighL.position.set(-0.125, kneeY, 0.16);
    thighL.rotation.x = Math.PI / 2;
    const thighR = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.084, 0.28, 6, 10)), skirtMat);
    thighR.position.set(0.125, kneeY, 0.16);
    thighR.rotation.x = Math.PI / 2;

    const shinL = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.068, 0.34, 6, 10)), skirtMat);
    shinL.position.set(-0.125, kneeY - 0.23, 0.3);
    const shinR = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.068, 0.34, 6, 10)), skirtMat);
    shinR.position.set(0.125, kneeY - 0.23, 0.3);

    const shoeMat =
      id === 'synthesizer'
        ? createWoodMaterial('#EDE8DC', track) // White tabi socks + straw zori soles
        : id === 'poet'
        ? createWoodMaterial('#1E1F24', track) // Dark Chinese cloth shoes
        : createWoodMaterial('#5B3A24', track); // Leather historical sandals
    const shoeL = new THREE.Mesh(track(new THREE.BoxGeometry(0.095, 0.048, 0.2)), shoeMat);
    shoeL.position.set(-0.125, 0.365, 0.35);
    const shoeR = new THREE.Mesh(track(new THREE.BoxGeometry(0.095, 0.048, 0.2)), shoeMat);
    shoeR.position.set(0.125, 0.365, 0.35);

    const drapeFront = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.19, 0.235, 0.5, 14, 1, false, -Math.PI * 0.48, Math.PI * 0.96)),
      id === 'challenger' ? secondaryMat : id === 'questioner' ? primaryMat : primaryMat
    );
    drapeFront.position.set(0, seatBaseY - 0.22, 0.17);
    highGroup.add(drapeFront);

    if (id === 'storyteller') {
      // Ptahhotep: Turquoise & gold vertical sash pendant tab over pleated white linen
      const tab = new THREE.Mesh(track(new THREE.BoxGeometry(0.095, 0.42, 0.032)), trimMat);
      tab.position.set(0, seatBaseY - 0.12, 0.27);
      const tabGold = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.42, 0.036)), brassMat);
      tabGold.position.set(0, seatBaseY - 0.12, 0.274);
      highGroup.add(tab, tabGold);
    }

    highGroup.add(thighL, thighR, shinL, shinR, shoeL, shoeR);
  }

  // --- TORSO & LAYERED CIVILIZATION GARMENTS (Matched strictly to uploaded references) ---
  const torsoBaseMat = id === 'systems' ? primaryMat : primaryMat;
  const chest = new THREE.Mesh(track(new THREE.CylinderGeometry(0.195, 0.17, 0.46, 16)), torsoBaseMat);
  chest.position.set(0, 0.24, 0);
  chest.scale.set(1.08, 1.0, 0.72);
  torsoGroup.add(chest);

  if (id === 'architect') {
    // Plato: Cream chiton + deep royal-indigo gold-bordered himation draped over left shoulder
    const himation = new THREE.Mesh(track(new THREE.TorusGeometry(0.225, 0.065, 8, 22)), secondaryMat);
    himation.position.set(-0.02, 0.26, 0.01);
    himation.rotation.set(0.22, 0.12, -0.58);
    himation.scale.set(1.06, 1.26, 0.85);
    const goldEdge = new THREE.Mesh(track(new THREE.TorusGeometry(0.228, 0.015, 6, 22)), brassMat);
    goldEdge.position.set(-0.01, 0.26, 0.03);
    goldEdge.rotation.set(0.22, 0.12, -0.58);
    goldEdge.scale.set(1.06, 1.26, 0.85);
    const shoulderFold = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.38, 0.18)), secondaryMat);
    shoulderFold.position.set(-0.14, 0.26, 0.02);
    shoulderFold.rotation.z = 0.12;
    torsoGroup.add(himation, goldEdge, shoulderFold);
  } else if (id === 'poet') {
    // Confucius: Deep indigo gold-trimmed cross-collar shenyi over cream inner robe
    const innerNeck = new THREE.Mesh(track(new THREE.TorusGeometry(0.095, 0.022, 6, 16)), secondaryMat);
    innerNeck.rotation.x = Math.PI / 2 + 0.28;
    innerNeck.position.set(0, 0.45, 0.02);
    const lapelR = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.32, 0.025)), trimMat);
    lapelR.position.set(0.02, 0.34, 0.13);
    lapelR.rotation.z = 0.42;
    const lapelL = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.32, 0.028)), trimMat);
    lapelL.position.set(-0.02, 0.34, 0.136);
    lapelL.rotation.z = -0.42;
    const dadaiSash = new THREE.Mesh(track(new THREE.CylinderGeometry(0.19, 0.19, 0.085, 16)), trimMat);
    dadaiSash.position.set(0, 0.07, 0);
    dadaiSash.scale.set(1.06, 1, 0.74);
    torsoGroup.add(innerNeck, lapelR, lapelL, dadaiSash);
  } else if (id === 'questioner') {
    // Zera Yacob: Cream cotton shemma + deep burgundy-brown gold-trimmed Ethiopian outer mantle
    const mantle = new THREE.Mesh(track(new THREE.TorusGeometry(0.228, 0.064, 8, 24)), secondaryMat);
    mantle.position.set(0, 0.27, 0.01);
    mantle.rotation.set(0.18, 0, 0.55);
    mantle.scale.set(1.06, 1.28, 0.84);
    const goldBorder = new THREE.Mesh(track(new THREE.TorusGeometry(0.23, 0.014, 6, 22)), brassMat);
    goldBorder.position.set(0, 0.27, 0.03);
    goldBorder.rotation.set(0.18, 0, 0.55);
    goldBorder.scale.set(1.06, 1.28, 0.84);
    torsoGroup.add(mantle, goldBorder);
  } else if (id === 'storyteller') {
    // Ptahhotep: Pleated white linen robe + ornate turquoise/gold usekh collar & waist belt
    const usekhOuter = new THREE.Mesh(track(new THREE.TorusGeometry(0.142, 0.034, 8, 22)), trimMat);
    usekhOuter.rotation.x = Math.PI / 2 + 0.25;
    usekhOuter.position.set(0, 0.43, 0.03);
    const usekhGold = new THREE.Mesh(track(new THREE.TorusGeometry(0.106, 0.02, 8, 20)), brassMat);
    usekhGold.rotation.x = Math.PI / 2 + 0.25;
    usekhGold.position.set(0, 0.45, 0.03);
    const waistBelt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.188, 0.188, 0.068, 16)), trimMat);
    waistBelt.position.set(0, 0.07, 0);
    waistBelt.scale.set(1.06, 1, 0.74);
    torsoGroup.add(usekhOuter, usekhGold, waistBelt);
  } else if (id === 'investigator') {
    // Ibn Sina: Deep emerald-teal outer jubbah over navy inner qaba & crimson-gold waist sash
    const innerQaba = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.44, 0.27)), createWoodMaterial('#1E2D44', track));
    innerQaba.position.set(0, 0.26, 0.012);
    const goldTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.44, 0.265)), brassMat);
    goldTrim.position.set(0, 0.26, 0.008);
    const crimsonSash = new THREE.Mesh(track(new THREE.CylinderGeometry(0.19, 0.19, 0.075, 16)), trimMat);
    crimsonSash.position.set(0, 0.07, 0);
    crimsonSash.scale.set(1.06, 1, 0.74);
    torsoGroup.add(goldTrim, innerQaba, crimsonSash);
  } else if (id === 'systems') {
    // Adi Shankaracharya: Saffron-ochre draped angavastram + double wooden rudraksha strand
    const angavastram = new THREE.Mesh(track(new THREE.TorusGeometry(0.215, 0.06, 8, 22)), secondaryMat);
    angavastram.position.set(-0.02, 0.27, 0.01);
    angavastram.rotation.set(0.15, 0, -0.58);
    angavastram.scale.set(1.05, 1.26, 0.82);
    const rudraksha1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.088, 0.011, 6, 18)), woodMat);
    rudraksha1.rotation.x = Math.PI / 2 + 0.38;
    rudraksha1.position.set(0, 0.43, 0.018);
    const rudraksha2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.114, 0.01, 6, 18)), woodMat);
    rudraksha2.rotation.x = Math.PI / 2 + 0.34;
    rudraksha2.position.set(0, 0.38, 0.02);
    torsoGroup.add(angavastram, rudraksha1, rudraksha2);
  } else if (id === 'challenger') {
    // Seneca: Cream Roman tunica + deep imperial crimson gold-bordered Roman toga pinned with brass brooch
    const togaSinus = new THREE.Mesh(track(new THREE.TorusGeometry(0.23, 0.066, 8, 24)), secondaryMat);
    togaSinus.position.set(-0.01, 0.24, 0.02);
    togaSinus.rotation.set(0.28, 0.15, -0.52);
    togaSinus.scale.set(1.08, 1.32, 0.85);
    const goldEdge = new THREE.Mesh(track(new THREE.TorusGeometry(0.232, 0.014, 6, 22)), brassMat);
    goldEdge.position.set(-0.01, 0.24, 0.035);
    goldEdge.rotation.set(0.28, 0.15, -0.52);
    goldEdge.scale.set(1.08, 1.32, 0.85);
    const fibula = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.026, 0.016, 12)), brassMat);
    fibula.rotation.x = Math.PI / 2;
    fibula.position.set(0.14, 0.42, 0.12);
    torsoGroup.add(togaSinus, goldEdge, fibula);
  } else {
    // Dōgen: Charcoal koromo + white inner collar + warm ochre-brown kesa with wooden ring
    const innerCollar = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.095, 0.022, 6, 16)),
      createWoodMaterial('#EDE8DC', track)
    );
    innerCollar.rotation.x = Math.PI / 2 + 0.28;
    innerCollar.position.set(0, 0.45, 0.02);
    const kesa = new THREE.Mesh(track(new THREE.TorusGeometry(0.225, 0.064, 8, 24)), secondaryMat);
    kesa.position.set(-0.02, 0.26, 0.01);
    kesa.rotation.set(0.2, 0, -0.56);
    kesa.scale.set(1.06, 1.28, 0.84);
    const kesaRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.028, 0.008, 6, 14)), woodMat);
    kesaRing.position.set(-0.13, 0.34, 0.13);
    torsoGroup.add(innerCollar, kesa, kesaRing);
  }

  // Neck
  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.056, 0.066, 0.12, 12)), skinMat);
  neck.position.set(0, 0.5, 0.01);
  torsoGroup.add(neck);

  // --- ANATOMICAL HEAD, FACE, EYES, EYELIDS & HISTORICAL GROOMING ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.64, 0.02);

  const cranium = new THREE.Mesh(createSculptedHeadGeometry(spec, track), skinMat);
  headGroup.add(cranium);

  // Sculpted Nose
  const noseBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.026, 0.058, 0.036)), skinMat);
  noseBridge.position.set(0, 0.004, 0.136);
  noseBridge.rotation.x = -0.18;
  const noseTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 10, 8)), skinMat);
  noseTip.position.set(0, -0.022, 0.148);
  headGroup.add(noseBridge, noseTip);

  // Ears (left & right with slight backward tilt)
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.024, 8, 8)), skinMat);
    ear.scale.set(0.45, 1.15, 0.72);
    ear.position.set(side * 0.128, 0.0, -0.006);
    ear.rotation.y = side * -0.25;
    headGroup.add(ear);
  }

  // Upper Lip & Brow Hair
  const upperLip = new THREE.Mesh(track(new THREE.BoxGeometry(0.048, 0.011, 0.018)), lipMat);
  upperLip.position.set(0, -0.054, 0.125);
  headGroup.add(upperLip);

  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(track(new THREE.BoxGeometry(0.036, 0.007, 0.012)), hairMat);
    brow.position.set(side * 0.042, 0.034, 0.132);
    brow.rotation.z = side * -0.08;
    headGroup.add(brow);
  }

  // Eyes (with tracking pivots & animated eyelids, calibrated for crisp close-up legibility)
  const eyeGeo = track(new THREE.SphereGeometry(0.0195, 14, 12));
  const lidGeo = track(new THREE.SphereGeometry(0.021, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56));

  const eyePivotL = new THREE.Group();
  eyePivotL.position.set(-0.042, 0.015, 0.112);
  const eyeMeshL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeMeshL.rotation.y = -Math.PI / 2;
  eyePivotL.add(eyeMeshL);
  const lidUpperL = new THREE.Mesh(lidGeo, skinMat);
  lidUpperL.position.copy(eyePivotL.position);
  lidUpperL.rotation.x = spec.shavedHead && id === 'synthesizer' ? -0.42 : -0.76;

  const eyePivotR = new THREE.Group();
  eyePivotR.position.set(0.042, 0.015, 0.112);
  const eyeMeshR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeMeshR.rotation.y = -Math.PI / 2;
  eyePivotR.add(eyeMeshR);
  const lidUpperR = new THREE.Mesh(lidGeo, skinMat);
  lidUpperR.position.copy(eyePivotR.position);
  lidUpperR.rotation.x = spec.shavedHead && id === 'synthesizer' ? -0.42 : -0.76;

  headGroup.add(eyePivotL, eyePivotR, lidUpperL, lidUpperR);

  // Speaking Jaw Pivot + Lower Lip + Beard
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.05, 0.02);
  const lowerLip = new THREE.Mesh(track(new THREE.BoxGeometry(0.042, 0.011, 0.02)), lipMat);
  lowerLip.position.set(0, -0.018, 0.102);
  const chin = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 10, 8)), skinMat);
  chin.scale.set(1.05, 0.78, 0.85);
  chin.position.set(0, -0.048, 0.068);
  jawGroup.add(lowerLip, chin);

  if (spec.beardStyle === 'classical_full') {
    const beard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.045, 0.115, 12)), hairMat);
    beard.position.set(0, -0.055, 0.052);
    const stache = new THREE.Mesh(track(new THREE.BoxGeometry(0.078, 0.018, 0.026)), hairMat);
    stache.position.set(0, -0.002, 0.104);
    jawGroup.add(beard, stache);
  } else if (spec.beardStyle === 'flowing_long') {
    const beard = new THREE.Mesh(track(new THREE.ConeGeometry(0.058, 0.19, 10)), hairMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, -0.1, 0.068);
    const stacheL = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.015, 0.02)), hairMat);
    stacheL.position.set(-0.026, -0.008, 0.106);
    stacheL.rotation.z = 0.32;
    const stacheR = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.015, 0.02)), hairMat);
    stacheR.position.set(0.026, -0.008, 0.106);
    stacheR.rotation.z = -0.32;
    jawGroup.add(beard, stacheL, stacheR);
  } else if (spec.beardStyle === 'neat_rounded' || spec.beardStyle === 'trimmed_scholar') {
    const beard = new THREE.Mesh(track(new THREE.SphereGeometry(0.066, 12, 10)), hairMat);
    beard.scale.set(0.96, 1.05, 0.84);
    beard.position.set(0, -0.048, 0.052);
    const stache = new THREE.Mesh(track(new THREE.BoxGeometry(0.066, 0.012, 0.02)), hairMat);
    stache.position.set(0, -0.002, 0.104);
    jawGroup.add(beard, stache);
  }
  headGroup.add(jawGroup);

  // Hair & Civilization Headwear (Strictly matched to uploaded reference portraits)
  if (spec.headwear === 'saffron_hood') {
    // Adi Shankaracharya: Saffron-ochre cotton hood draped over back & sides of shaved head leaving brow tripundra clear
    const hoodBack = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.154, 16, 14, Math.PI * 0.15, Math.PI * 1.7, 0, Math.PI * 0.72)),
      primaryMat
    );
    hoodBack.position.set(0, 0.018, -0.025);
    hoodBack.rotation.x = -0.25;
    headGroup.add(hoodBack);
  } else if (!spec.shavedHead) {
    if (spec.headwear === 'cropped_elder') {
      // Ptahhotep: Close-cropped silver-black hair
      const cropped = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.137, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        hairMat
      );
      cropped.rotation.x = -0.22;
      cropped.position.set(0, 0.018, -0.008);
      headGroup.add(cropped);
    } else if (spec.headwear === 'imamah_turban') {
      // Ibn Sina: Cream linen imamah turban wrapped cleanly
      const turbanMat = createTextileMaterial(spec, true, maxAnisotropy, track);
      const qalansuwa = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.128, 0.136, 0.08, 18)),
        turbanMat
      );
      qalansuwa.position.set(0, 0.1, -0.008);
      const wrap1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.132, 0.044, 10, 24)), turbanMat);
      wrap1.rotation.x = Math.PI / 2 + 0.14;
      wrap1.position.set(0, 0.08, -0.005);
      const wrap2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.124, 0.038, 10, 22)), turbanMat);
      wrap2.rotation.x = Math.PI / 2 - 0.16;
      wrap2.rotation.y = 0.25;
      wrap2.position.set(0, 0.115, -0.01);
      headGroup.add(qalansuwa, wrap1, wrap2);
    } else if (spec.headwear === 'zhou_topknot') {
      // Confucius: Gathered topknot with gold/jade hairpin over silver-streaked hair
      const hairBase = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.137, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)),
        hairMat
      );
      hairBase.rotation.x = -0.3;
      hairBase.position.set(0, 0.012, -0.012);
      const topknot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.042, 0.068, 12)), hairMat);
      topknot.position.set(0, 0.155, -0.02);
      const hairpin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6)), brassMat);
      hairpin.rotation.z = Math.PI / 2;
      hairpin.position.set(0, 0.165, -0.02);
      headGroup.add(hairBase, topknot, hairpin);
    } else if (id === 'architect' || id === 'challenger') {
      // Plato & Seneca: Curled/wavy silver-grey hair framing temples and crown
      const hairCap = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.14, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54)),
        hairMat
      );
      hairCap.rotation.x = -0.2;
      hairCap.position.set(0, 0.016, -0.01);
      headGroup.add(hairCap);
    } else {
      // Zera Yacob: Short textured Highland curls
      const curlCap = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.142, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)),
        hairMat
      );
      curlCap.rotation.x = -0.22;
      curlCap.position.set(0, 0.018, -0.01);
      headGroup.add(curlCap);
    }
  }

  torsoGroup.add(headGroup);

  // --- ARTICULATED ARMS, DELTOID CAPS, SLEEVE CUFFS & HANDS ---
  const bareRightArm = id === 'storyteller' || id === 'systems';
  const sleeveMatL =
    id === 'systems' ? secondaryMat : id === 'storyteller' ? skinMat : primaryMat;
  const sleeveMatR = bareRightArm ? skinMat : primaryMat;
  const hasLongForearmSleeve =
    id === 'poet' || id === 'questioner' || id === 'investigator' || id === 'synthesizer';

  // Anatomical shoulder trap/deltoid caps bridging torso cleanly
  for (const side of [-1, 1]) {
    const shCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.068, 12, 10)),
      side === -1 ? sleeveMatL : sleeveMatR
    );
    shCap.scale.set(1.05, 0.92, 0.95);
    shCap.position.set(side * 0.195, 0.43, 0);
    torsoGroup.add(shCap);
  }

  const upperArmL = new THREE.Group();
  upperArmL.position.set(-0.22, 0.42, 0);
  const uArmMeshL = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.052, 0.21, 6, 10)), sleeveMatL);
  uArmMeshL.position.set(0, -0.12, 0);
  upperArmL.add(uArmMeshL);

  const forearmL = new THREE.Group();
  forearmL.position.set(0, -0.24, 0);
  const fArmMeshL = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(hasLongForearmSleeve ? 0.054 : 0.042, 0.19, 6, 10)),
    hasLongForearmSleeve ? sleeveMatL : skinMat
  );
  fArmMeshL.position.set(0, -0.1, 0);
  const handL = createArticulatedHandGroup(skinMat, 'open', -1, track);
  handL.position.set(0, -0.22, 0);
  forearmL.add(fArmMeshL, handL);
  upperArmL.add(forearmL);

  const upperArmR = new THREE.Group();
  upperArmR.position.set(0.22, 0.42, 0);
  const uArmMeshR = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.052, 0.21, 6, 10)), sleeveMatR);
  uArmMeshR.position.set(0, -0.12, 0);
  upperArmR.add(uArmMeshR);

  const forearmR = new THREE.Group();
  forearmR.position.set(0, -0.24, 0);
  const fArmMeshR = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(hasLongForearmSleeve ? 0.054 : 0.042, 0.19, 6, 10)),
    hasLongForearmSleeve ? sleeveMatR : skinMat
  );
  fArmMeshR.position.set(0, -0.1, 0);
  const rightHandPose =
    id === 'questioner' || id === 'architect'
      ? 'point'
      : id === 'systems'
      ? 'mudra'
      : id === 'synthesizer'
      ? 'folded'
      : 'open';
  const handR = createArticulatedHandGroup(skinMat, rightHandPose, 1, track);
  handR.position.set(0, -0.22, 0);
  forearmR.add(fArmMeshR, handR);
  upperArmR.add(forearmR);

  torsoGroup.add(upperArmL, upperArmR);

  // Calibrate posture & arm angles per historical thinker
  const restPose = (() => {
    switch (id) {
      case 'systems':
        // Adi Shankaracharya: Padmasana calm chinmudra
        return {
          torsoPitch: 0.02,
          upperArmL: [-0.25, 0, -0.18] as [number, number, number],
          forearmL: [-0.88, 0.15, 0.12] as [number, number, number],
          upperArmR: [-0.36, 0, 0.2] as [number, number, number],
          forearmR: [-1.18, -0.2, -0.12] as [number, number, number],
          headPitch: 0.02,
        };
      case 'synthesizer':
        // Dōgen: Hands folded quietly near lap, slight calm downward gaze
        return {
          torsoPitch: 0.03,
          upperArmL: [-0.22, 0, -0.12] as [number, number, number],
          forearmL: [-1.15, 0.45, 0.15] as [number, number, number],
          upperArmR: [-0.22, 0, 0.12] as [number, number, number],
          forearmR: [-1.15, -0.45, -0.15] as [number, number, number],
          headPitch: 0.08,
        };
      case 'architect':
      case 'questioner':
        // Plato / Zera Yacob: Engaged forward lean + gesturing right forearm toward desk
        return {
          torsoPitch: 0.08,
          upperArmL: [-0.2, 0, -0.12] as [number, number, number],
          forearmL: [-1.05, 0.2, 0] as [number, number, number],
          upperArmR: [-0.42, -0.12, 0.18] as [number, number, number],
          forearmR: [-1.15, -0.22, 0] as [number, number, number],
          headPitch: 0.0,
        };
      default:
        // Confucius, Ptahhotep, Ibn Sina, Seneca: Upright dignified scholarly poise
        return {
          torsoPitch: 0.02,
          upperArmL: [-0.18, 0, -0.12] as [number, number, number],
          forearmL: [-1.05, 0.18, 0] as [number, number, number],
          upperArmR: [-0.3, -0.1, 0.15] as [number, number, number],
          forearmR: [-1.08, -0.15, 0] as [number, number, number],
          headPitch: 0.0,
        };
    }
  })();

  torsoGroup.rotation.x = restPose.torsoPitch;
  headGroup.rotation.x = restPose.headPitch;
  upperArmL.rotation.set(...restPose.upperArmL);
  forearmL.rotation.set(...restPose.forearmL);
  upperArmR.rotation.set(...restPose.upperArmR);
  forearmR.rotation.set(...restPose.forearmR);

  highGroup.add(torsoGroup);

  // --- SIMPLIFIED DISTANCE LOD (>= 13m) ---
  const lowBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.24, 0.72, 8)), primaryMat);
  lowBody.position.set(0, seatBaseY + 0.26, -0.02);
  const lowHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.132, 10, 8)), skinMat);
  lowHead.position.set(0, seatBaseY + 0.68, 0.01);
  lowGroup.add(lowBody, lowHead);

  lod.addLevel(highGroup, 0);
  lod.addLevel(lowGroup, 36.0);
  seatGroup.add(lod);

  // 3. Dedicated Cultural Desk & Objects
  const deskGroup = createCulturalDeskAndObjects(id, spec, stoneMat, brassMat, woodMat, track);
  seatGroup.add(deskGroup);

  // 4. Floating Two-Tiered Historical Nameplate calibrated cleanly above character's head
  const plateMat = track(
    new THREE.MeshStandardMaterial({
      map: nameplateTex,
      emissiveMap: nameplateTex,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
    })
  );
  const nameplate = new THREE.Mesh(track(new THREE.PlaneGeometry(1.88, 0.74)), plateMat);
  const nameplateY = 2.16;
  nameplate.position.set(0, nameplateY, 0);
  seatGroup.add(nameplate);

  return {
    id,
    seatGroup,
    lod,
    deskGroup,
    haloMesh,
    nameplate,
    rimLightTargetY: seatBaseY + 0.72,
    torsoGroup,
    headGroup,
    jawGroup,
    eyePivotL,
    eyePivotR,
    lidUpperL,
    lidUpperR,
    upperArmL,
    forearmL,
    upperArmR,
    forearmR,
    restPose,
    blinkPhaseOffset: archetype.seatPositionIndex * 0.71,
    gestureAmplitude: id === 'synthesizer' ? 0.45 : id === 'systems' ? 0.65 : 1.0,
  };
}

/**
 * Updates per-frame character animation without allocating any Vector3s:
 * idle breathing, natural blinking, smooth head/eye direction tracking toward the
 * active speaker or camera, jaw speaking articulation, and seated gesture cadence.
 */
export function updateThinkerRigAnimation(
  rig: ThinkerRigHandle,
  camera: THREE.Camera,
  elapsed: number,
  dt: number,
  isSelected: boolean,
  isSpeaking: boolean,
  speakerWorldPos: THREE.Vector3 | null,
  reducedMotion: boolean
): void {
  // Update LOD threshold against active camera
  rig.lod.update(camera);

  // Halo pulse
  const haloMat = rig.haloMesh.material as THREE.MeshBasicMaterial;
  haloMat.opacity = isSpeaking
    ? 0.52 + 0.32 * Math.sin(elapsed * 5.0)
    : isSelected
    ? 0.64
    : 0.22 + 0.06 * Math.sin(elapsed * 1.4 + rig.blinkPhaseOffset);
  rig.haloMesh.scale.setScalar(isSpeaking ? 1.1 : isSelected ? 1.06 : 1.0);

  // Keep nameplate billboard legible toward camera
  rig.nameplate.rotation.y =
    Math.atan2(
      camera.position.x - rig.seatGroup.position.x,
      camera.position.z - rig.seatGroup.position.z
    ) - rig.seatGroup.rotation.y;

  if (reducedMotion) return;

  // 1. Idle Breathing (all 8 thinkers sit at seatBaseY = 0.9 -> torso base 0.94)
  const breath = Math.sin(elapsed * 1.65 + rig.blinkPhaseOffset) * 0.008;
  rig.torsoGroup.position.y = 0.94 + breath;

  // 2. Natural Staggered Blinking (~every 4.2 seconds)
  const blinkCycle = (elapsed + rig.blinkPhaseOffset) % 4.3;
  const blinkClosed = blinkCycle < 0.14 ? Math.sin((blinkCycle / 0.14) * Math.PI) : 0;
  const baseLidX = rig.id === 'synthesizer' ? -0.45 : -0.78;
  const lidAngle = THREE.MathUtils.lerp(baseLidX, 0.28, blinkClosed);
  rig.lidUpperL.rotation.x = lidAngle;
  rig.lidUpperR.rotation.x = lidAngle;

  // 3. Head & Eye Tracking (toward active speaker if another seat speaks, or toward camera when selected/speaking)
  let targetHeadYaw = 0;
  let targetHeadPitch = rig.restPose.headPitch;

  if (isSelected || isSpeaking) {
    _vecA.copy(camera.position).sub(rig.seatGroup.position);
    const camAngleWorld = Math.atan2(_vecA.x, _vecA.z);
    targetHeadYaw = THREE.MathUtils.clamp(
      camAngleWorld - rig.seatGroup.rotation.y,
      -0.42,
      0.42
    );
    targetHeadPitch = rig.restPose.headPitch - 0.04;
  } else if (speakerWorldPos) {
    _vecB.copy(speakerWorldPos).sub(rig.seatGroup.position);
    if (_vecB.lengthSq() > 0.25) {
      const spkAngleWorld = Math.atan2(_vecB.x, _vecB.z);
      let relAngle = spkAngleWorld - rig.seatGroup.rotation.y;
      while (relAngle > Math.PI) relAngle -= Math.PI * 2;
      while (relAngle < -Math.PI) relAngle += Math.PI * 2;
      targetHeadYaw = THREE.MathUtils.clamp(relAngle * 0.55, -0.38, 0.38);
    }
  } else {
    // Gentle attentive listening micro-motion
    targetHeadYaw = Math.sin(elapsed * 0.45 + rig.blinkPhaseOffset) * 0.06;
  }

  // Micro-nod when another seat is speaking
  const listenNod =
    !isSpeaking && speakerWorldPos
      ? Math.sin(elapsed * 2.2 + rig.blinkPhaseOffset) * 0.028
      : 0;

  rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, targetHeadYaw, 3.6, dt);
  rig.headGroup.rotation.x = THREE.MathUtils.damp(
    rig.headGroup.rotation.x,
    targetHeadPitch + listenNod,
    3.6,
    dt
  );

  // Subtle iris direction alignment
  const eyeYaw = THREE.MathUtils.clamp(targetHeadYaw * 0.45, -0.22, 0.22);
  rig.eyePivotL.rotation.y = THREE.MathUtils.damp(rig.eyePivotL.rotation.y, eyeYaw, 5.0, dt);
  rig.eyePivotR.rotation.y = THREE.MathUtils.damp(rig.eyePivotR.rotation.y, eyeYaw, 5.0, dt);

  // 4. Speaking Jaw + Measured Historical Hand Gestures
  if (isSpeaking) {
    const speakWave = Math.abs(Math.sin(elapsed * 7.8 + rig.blinkPhaseOffset));
    rig.jawGroup.rotation.x = THREE.MathUtils.damp(rig.jawGroup.rotation.x, speakWave * 0.11, 10, dt);

    const gAmp = rig.gestureAmplitude;
    const armLift = Math.sin(elapsed * 2.8 + rig.blinkPhaseOffset) * 0.14 * gAmp;
    const forearmWave = Math.cos(elapsed * 3.4 + rig.blinkPhaseOffset) * 0.18 * gAmp;

    rig.upperArmR.rotation.x = THREE.MathUtils.damp(
      rig.upperArmR.rotation.x,
      rig.restPose.upperArmR[0] - 0.18 * gAmp + armLift,
      5.0,
      dt
    );
    rig.forearmR.rotation.x = THREE.MathUtils.damp(
      rig.forearmR.rotation.x,
      rig.restPose.forearmR[0] - 0.12 * gAmp + forearmWave,
      5.0,
      dt
    );
    rig.torsoGroup.rotation.x = THREE.MathUtils.damp(
      rig.torsoGroup.rotation.x,
      rig.restPose.torsoPitch + Math.sin(elapsed * 1.9) * 0.025 * gAmp,
      3.5,
      dt
    );
  } else {
    rig.jawGroup.rotation.x = THREE.MathUtils.damp(rig.jawGroup.rotation.x, 0, 8, dt);
    rig.upperArmR.rotation.x = THREE.MathUtils.damp(
      rig.upperArmR.rotation.x,
      rig.restPose.upperArmR[0],
      3.2,
      dt
    );
    rig.forearmR.rotation.x = THREE.MathUtils.damp(
      rig.forearmR.rotation.x,
      rig.restPose.forearmR[0],
      3.2,
      dt
    );
    rig.torsoGroup.rotation.x = THREE.MathUtils.damp(
      rig.torsoGroup.rotation.x,
      rig.restPose.torsoPitch + breath * 1.2,
      3.0,
      dt
    );
  }
}

export function getSeatWorldAimTarget(
  rig: ThinkerRigHandle,
  out: THREE.Vector3
): THREE.Vector3 {
  _vecC.copy(rig.seatGroup.position);
  _vecC.y = rig.rimLightTargetY;
  return out.copy(_vecC);
}
