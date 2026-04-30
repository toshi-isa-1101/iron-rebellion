import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const canvas = document.querySelector("#gameCanvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050607);
scene.fog = new THREE.FogExp2(0x050607, 0.017);

const camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.1, 1000);
let lastFrameTime = performance.now();
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const aimPoint = new THREE.Vector3(0, 0, -1);
const tmpVec = new THREE.Vector3();
const tmpVec2 = new THREE.Vector3();
const cameraLookPoint = new THREE.Vector3();
const screenProbe = new THREE.Vector3();
const aimRayCenter = new THREE.Vector3();
const aimRayDelta = new THREE.Vector3();
const aimRayClosest = new THREE.Vector3();
const projectileAimPoint = new THREE.Vector3();
const projectileVelocity = new THREE.Vector3();
const projectileMuzzlePoint = new THREE.Vector3();
const meleeHitPoint = new THREE.Vector3();

const dynamicRoot = new THREE.Group();
const projectileRoot = new THREE.Group();
const effectRoot = new THREE.Group();
const objectiveRoot = new THREE.Group();
scene.add(dynamicRoot, projectileRoot, effectRoot, objectiveRoot);

const els = {
  menu: document.querySelector("#menu"),
  result: document.querySelector("#result"),
  roster: document.querySelector("#roster"),
  deploy: document.querySelector("#deployButton"),
  fullscreen: document.querySelector("#fullscreenButton"),
  retry: document.querySelector("#retryButton"),
  unitName: document.querySelector("#unitName"),
  unitRole: document.querySelector("#unitRole"),
  hpMeter: document.querySelector("#hpMeter"),
  enMeter: document.querySelector("#enMeter"),
  coreMeter: document.querySelector("#coreMeter"),
  abilityA: document.querySelector("#abilityA"),
  abilityB: document.querySelector("#abilityB"),
  abilityC: document.querySelector("#abilityC"),
  abilityD: document.querySelector("#abilityD"),
  abilityAName: document.querySelector("#abilityAName"),
  abilityBName: document.querySelector("#abilityBName"),
  abilityCName: document.querySelector("#abilityCName"),
  abilityDName: document.querySelector("#abilityDName"),
  abilityACost: document.querySelector("#abilityACost"),
  abilityBCost: document.querySelector("#abilityBCost"),
  abilityCCost: document.querySelector("#abilityCCost"),
  abilityDCost: document.querySelector("#abilityDCost"),
  wave: document.querySelector("#waveReadout"),
  score: document.querySelector("#scoreReadout"),
  fps: document.querySelector("#fpsReadout"),
  feed: document.querySelector("#feed"),
  bossPanel: document.querySelector("#bossPanel"),
  bossMeter: document.querySelector("#bossMeter"),
  bossPhase: document.querySelector("#bossPhase"),
  frontlineFill: document.querySelector("#frontlineFill"),
  frontlineValue: document.querySelector("#frontlineValue"),
  allyCount: document.querySelector("#allyCount"),
  enemyCount: document.querySelector("#enemyCount"),
  pointReadouts: [...document.querySelectorAll("[data-point]")],
  reticle: document.querySelector("#reticle"),
  lockReadout: document.querySelector("#lockReadout"),
  centerAlert: document.querySelector("#centerAlert"),
  resultKicker: document.querySelector("#resultKicker"),
  resultTitle: document.querySelector("#resultTitle"),
  resultText: document.querySelector("#resultText"),
};

const units = [
  {
    key: "WRAITH",
    className: "LMR",
    role: "索敵・撹乱・陽動",
    hp: 92,
    en: 135,
    regen: 20,
    speed: 30,
    armor: 0.08,
    stability: 0.2,
    radius: 1.35,
    damage: 8,
    knockbackForce: 0.12,
    fireDelay: 0.12,
    projectileSpeed: 64,
    color: 0x74d7e8,
    accent: 0xd94a38,
    abilityA: { key: "Q", name: "電子撹乱ポッド", cost: 34, cooldown: 8 },
    abilityB: { key: "E", name: "疑似ステルス", cost: 46, cooldown: 14 },
  },
  {
    key: "SPRINTER",
    className: "LMR",
    role: "高速撹乱・背面誘導",
    hp: 104,
    en: 120,
    regen: 18,
    speed: 36,
    armor: 0.05,
    stability: 0.16,
    radius: 1.45,
    damage: 7.5,
    knockbackForce: 0.08,
    fireDelay: 0.105,
    projectileSpeed: 58,
    color: 0xf0d26f,
    accent: 0xd94a38,
    abilityA: { key: "Q", name: "スライドステップ", cost: 24, cooldown: 4.5 },
    abilityB: { key: "E", name: "オーバーブースト", cost: 44, cooldown: 12 },
  },
  {
    key: "SCOUT-EYE",
    className: "LMR",
    role: "索敵・情報制圧",
    hp: 98,
    en: 132,
    regen: 21,
    speed: 27,
    armor: 0.04,
    stability: 0.14,
    radius: 1.55,
    damage: 7.5,
    knockbackForce: 0.1,
    fireDelay: 0.14,
    projectileSpeed: 66,
    color: 0x42d6b5,
    accent: 0x8da3ff,
    abilityA: { key: "Q", name: "ワイドスキャン", cost: 30, cooldown: 7 },
    abilityB: { key: "E", name: "制圧パルス", cost: 56, cooldown: 14 },
  },
  {
    key: "LANCER",
    className: "MMR",
    role: "中距離主力・汎用",
    hp: 132,
    en: 108,
    regen: 15,
    speed: 24,
    armor: 0.18,
    stability: 0.42,
    radius: 1.7,
    damage: 14,
    knockbackForce: 0.32,
    fireDelay: 0.21,
    projectileSpeed: 74,
    color: 0xf2f0e8,
    accent: 0xd94a38,
    abilityA: { key: "Q", name: "精密射撃姿勢", cost: 28, cooldown: 6 },
    abilityB: { key: "E", name: "カウンターファイア", cost: 48, cooldown: 12 },
  },
  {
    key: "IRON WALL",
    className: "HMR",
    role: "防衛・ライン形成",
    hp: 180,
    en: 98,
    regen: 12,
    speed: 18,
    armor: 0.28,
    stability: 0.72,
    radius: 2.15,
    damage: 12,
    knockbackForce: 0.55,
    fireDelay: 0.25,
    projectileSpeed: 56,
    color: 0xbfc4c0,
    accent: 0xe1a743,
    abilityA: { key: "Q", name: "シールドウォール", cost: 32, cooldown: 7 },
    abilityB: { key: "E", name: "ブルドーザーチャージ", cost: 52, cooldown: 13 },
  },
  {
    key: "SIEGE BREAKER",
    className: "HMR",
    role: "長距離破壊・対ボス",
    hp: 138,
    en: 114,
    regen: 13,
    speed: 20,
    armor: 0.22,
    stability: 0.58,
    radius: 1.9,
    damage: 20,
    knockbackForce: 0.42,
    fireDelay: 0.34,
    projectileSpeed: 86,
    color: 0xd0d5d2,
    accent: 0xd94a38,
    abilityA: { key: "Q", name: "レールチャージ", cost: 42, cooldown: 8.5 },
    abilityB: { key: "E", name: "フルブレイクショット", cost: 70, cooldown: 16 },
  },
];

const enemyTypes = {
  rusher: { name: "RUSHER", hp: 28, speed: 18, armor: 0.02, stability: 0.08, radius: 1.2, damage: 10, knockbackForce: 0.18, score: 22, color: 0xd94a38, ranged: false },
  spitter: { name: "SPITTER", hp: 34, speed: 10, armor: 0.04, stability: 0.12, radius: 1.3, damage: 11, knockbackForce: 0.12, score: 28, color: 0x92d962, ranged: true },
  guardian: { name: "GUARDIAN", hp: 84, speed: 8, armor: 0.28, stability: 0.52, radius: 1.8, damage: 13, knockbackForce: 0.26, score: 48, color: 0xe1a743, ranged: false },
  hunter: { name: "HUNTER", hp: 48, speed: 20, armor: 0.06, stability: 0.16, radius: 1.15, damage: 15, knockbackForce: 0.14, score: 42, color: 0xf26a55, ranged: true },
  observer: { name: "OBSERVER", hp: 42, speed: 9, armor: 0.08, stability: 0.24, radius: 1.25, damage: 8, knockbackForce: 0.1, score: 38, color: 0x38c7d8, ranged: true },
  crusher: { name: "CRUSHER", hp: 132, speed: 7, armor: 0.22, stability: 0.78, radius: 2.25, damage: 24, knockbackForce: 0.42, score: 76, color: 0xc6c1b8, ranged: false },
  node: { name: "SIEGE NODE", hp: 106, speed: 0, armor: 0.18, stability: 0.66, radius: 2.1, damage: 17, knockbackForce: 0.2, score: 74, color: 0xd99749, ranged: true },
};

const meleeProfiles = {
  WRAITH: { damage: 48, cooldown: 0.66, reach: 2.0, knockback: 0.34, stun: 0.16, color: 0x38c7d8 },
  SPRINTER: { damage: 62, cooldown: 0.58, reach: 2.0, knockback: 0.44, stun: 0.18, color: 0xe1a743 },
  "SCOUT-EYE": { damage: 38, cooldown: 0.72, reach: 2.0, knockback: 0.32, stun: 0.12, color: 0x8a6cff },
  LANCER: { damage: 54, cooldown: 0.74, reach: 2.0, knockback: 0.48, stun: 0.2, color: 0x38c7d8 },
  "IRON WALL": { damage: 105, cooldown: 1.0, reach: 2.0, knockback: 0.88, stun: 0.32, color: 0xe1a743 },
  "SIEGE BREAKER": { damage: 76, cooldown: 0.92, reach: 2.0, knockback: 0.62, stun: 0.24, color: 0xd94a38 },
};

const ironWallAbilities = {
  A: { key: "Q", name: "シールドウォール", cost: 32, resource: "en", cooldown: 18 },
  B: { key: "E", name: "ブルドーザーチャージ", cost: 28, resource: "en", cooldown: 14 },
  C: { key: "F", name: "アンカー展開", cost: 18, resource: "en", cooldown: 22 },
  D: { key: "X", name: "衝撃波スラム", cost: 24, resource: "core", cooldown: 26 },
};

const expandedAbilities = {
  WRAITH: {
    C: { key: "F", name: "ジャミングデコイ", cost: 28, resource: "en", cooldown: 10 },
    D: { key: "X", name: "コアハック", cost: 24, resource: "core", cooldown: 18 },
  },
  SPRINTER: {
    C: { key: "F", name: "クイックサイド", cost: 20, resource: "en", cooldown: 5 },
    D: { key: "X", name: "ソニックブレイク", cost: 24, resource: "core", cooldown: 15 },
  },
  "SCOUT-EYE": {
    C: { key: "F", name: "ターゲットビーコン", cost: 24, resource: "en", cooldown: 8 },
    D: { key: "X", name: "オーバーウォッチ", cost: 26, resource: "core", cooldown: 18 },
  },
  LANCER: {
    C: { key: "F", name: "スピアステップ", cost: 24, resource: "en", cooldown: 7 },
    D: { key: "X", name: "ピアスボルト", cost: 26, resource: "core", cooldown: 18 },
  },
  "SIEGE BREAKER": {
    C: { key: "F", name: "スタビライザー", cost: 30, resource: "en", cooldown: 9 },
    D: { key: "X", name: "ミサイルサルボ", cost: 28, resource: "core", cooldown: 20 },
  },
};

const keys = new Set();
const mouse = { x: 0, y: 0, screenX: window.innerWidth / 2, screenY: window.innerHeight / 2, active: false, fire: false };
const bounds = { x: 58, z: 40 };

const cameraRig = {
  yaw: Math.PI,
  pitch: -0.04,
  distance: 8.8,
  shoulder: 3.1,
  height: 3.55,
  lookHeight: 2.55,
  lookAhead: 18,
  lookShoulder: -1.25,
  sensitivity: 0.0028,
};

const game = {
  mode: "menu",
  ruleset: "linebreak",
  selected: 4,
  wave: 1,
  evolution: 0,
  score: 0,
  frontline: 0,
  colossusGauge: 0,
  clearTimer: 0,
  alertTimer: 0,
  alertText: "",
  feed: [],
  elapsed: 0,
  fpsClock: 0,
  fpsFrames: 0,
  fps: 60,
  shake: 0,
  lockOn: false,
  lockTarget: null,
};

const linebreakPoints = [
  { id: "A", name: "A", position: new THREE.Vector3(-10, 0, 12), radius: 9.5, capture: 42, owner: 1, mesh: null },
  { id: "B", name: "B", position: new THREE.Vector3(0, 0, 0), radius: 10.5, capture: 0, owner: 0, mesh: null },
  { id: "C", name: "C", position: new THREE.Vector3(12, 0, -13), radius: 9.5, capture: -42, owner: -1, mesh: null },
];

let player = null;
let allies = [];
let enemies = [];
let bullets = [];
let hazards = [];
let effects = [];
let decoys = [];
let shieldWalls = [];

const materials = {
  dark: new THREE.MeshStandardMaterial({ color: 0x15191c, metalness: 0.82, roughness: 0.42 }),
  armor: new THREE.MeshStandardMaterial({ color: 0xc7cbc9, metalness: 0.8, roughness: 0.36 }),
  red: new THREE.MeshStandardMaterial({ color: 0xd94a38, emissive: 0x250403, metalness: 0.72, roughness: 0.34 }),
  amber: new THREE.MeshStandardMaterial({ color: 0xe1a743, emissive: 0x302006, metalness: 0.55, roughness: 0.33 }),
  cyan: new THREE.MeshStandardMaterial({ color: 0x38c7d8, emissive: 0x083039, metalness: 0.35, roughness: 0.24 }),
  green: new THREE.MeshStandardMaterial({ color: 0x78d36d, emissive: 0x102807, metalness: 0.35, roughness: 0.32 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x111d23, emissive: 0x1a95a6, metalness: 0.2, roughness: 0.1 }),
};

const mechModelDefinitions = {
  WRAITH: {
    id: "lmr_wraith",
    modelRef: "ir-wraith-dedicated-v3-production-blockout",
    url: new URL("../designs/3D/models/lmr_wraith.glb", import.meta.url).href,
    scale: 1.36,
    muzzleSockets: ["socket_muzzle_primary"],
  },
  SPRINTER: {
    id: "lmr_sprinter",
    modelRef: "ir-sprinter-production-blockout",
    url: new URL("../designs/3D/models/lmr_sprinter.glb", import.meta.url).href,
    scale: 1.38,
    muzzleSockets: ["socket_muzzle_primary"],
  },
  "SCOUT-EYE": {
    id: "lmr_scout_eye",
    modelRef: "ir-scout-eye-production-blockout",
    url: new URL("../designs/3D/models/lmr_scout_eye.glb", import.meta.url).href,
    scale: 1.42,
    muzzleSockets: ["socket_muzzle_primary"],
  },
  LANCER: {
    id: "mmr_lancer",
    modelRef: "ir-lancer-production-blockout",
    url: new URL("../designs/3D/models/mmr_lancer.glb", import.meta.url).href,
    scale: 1.4,
    muzzleSockets: ["socket_muzzle_primary"],
  },
  "IRON WALL": {
    id: "hmr_iron_wall",
    modelRef: "ir-iron-wall-production-blockout",
    url: new URL("../designs/3D/models/hmr_iron_wall.glb", import.meta.url).href,
    scale: 1.52,
    muzzleSockets: ["socket_shock_pile_tip", "socket_shield_barrier_origin"],
  },
  "SIEGE BREAKER": {
    id: "hmr_siege_breaker",
    modelRef: "ir-siege-breaker-production-blockout",
    url: new URL("../designs/3D/models/hmr_siege_breaker.glb", import.meta.url).href,
    scale: 1.46,
    muzzleSockets: ["socket_railgun_muzzle"],
    railSockets: ["socket_railgun_muzzle"],
  },
};

const mechModelLoader = new GLTFLoader();
const mechModelCache = new Map();
const mechModelPromises = new Map();

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function choose(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function dist2(a, b) {
  const dx = a.position.x - b.position.x;
  const dz = a.position.z - b.position.z;
  return Math.hypot(dx, dz);
}

function distXZ(ax, az, bx, bz) {
  return Math.hypot(ax - bx, az - bz);
}

function distancePointToSegmentXZ(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq <= 0.0001) return distXZ(px, pz, ax, az);
  const t = clamp(((px - ax) * vx + (pz - az) * vz) / lenSq, 0, 1);
  return distXZ(px, pz, ax + vx * t, az + vz * t);
}

function angleXZ(from, to) {
  return Math.atan2(to.x - from.x, to.z - from.z);
}

function normalizeAngle(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function lerpAngle(from, to, amount) {
  return from + normalizeAngle(to - from) * clamp(amount, 0, 1);
}

function getCombatArmor(target, options = {}) {
  let armor = target.armor ?? target.unit?.armor ?? target.spec?.armor ?? 0;
  if (target.armorBroken > 0) armor *= 0.18;
  if (options.rail) armor *= 0.35;
  if (target.shield > 0) armor += target.unit?.key === "IRON WALL" ? 0.12 : 0.06;
  return clamp(armor, 0, 0.82);
}

function getCombatStability(target) {
  let stability = target.stability ?? target.unit?.stability ?? target.spec?.stability ?? 0;
  if (target.anchor > 0) stability = 1;
  if (target.shield > 0) stability += target.unit?.key === "IRON WALL" ? 0.18 : 0.08;
  if (target.armorBroken > 0) stability *= 0.72;
  return clamp(stability, 0, 0.96);
}

function armoredDamage(target, amount, options = {}) {
  return Math.max(1, amount * (1 - getCombatArmor(target, options)));
}

function normalizeDamageOptions(options) {
  if (typeof options === "boolean") return { rail: options };
  return options || {};
}

function applyStun(target, duration) {
  if (!duration || target.anchor > 0) return;
  const stacked = target.stun > 0 ? 0.58 : 1;
  const resisted = duration * stacked * (1 - getCombatStability(target) * 0.35);
  target.stun = Math.max(target.stun || 0, resisted);
}

function applyKnockback(target, sourceX, sourceZ, force, options = {}) {
  if (!force || target.anchor > 0) return;
  const p = target.group.position;
  let dx = options.directionX ?? p.x - sourceX;
  let dz = options.directionZ ?? p.z - sourceZ;
  const len = Math.hypot(dx, dz) || 1;
  dx /= len;
  dz /= len;
  const effectiveForce = force * (1 - getCombatStability(target));
  const impulse = effectiveForce * (options.impulseScale || 17);
  target.knockbackX = (target.knockbackX || 0) + dx * impulse;
  target.knockbackZ = (target.knockbackZ || 0) + dz * impulse;
  if (options.stun) applyStun(target, options.stun * Math.max(0.35, effectiveForce));
}

function updateKnockbackMotion(target, dt, margin = 0) {
  if (target.anchor > 0) {
    target.knockbackX = 0;
    target.knockbackZ = 0;
    return;
  }
  const vx = target.knockbackX || 0;
  const vz = target.knockbackZ || 0;
  if (Math.abs(vx) + Math.abs(vz) <= 0.02) {
    target.knockbackX = 0;
    target.knockbackZ = 0;
    return;
  }
  target.group.position.x += vx * dt;
  target.group.position.z += vz * dt;
  target.group.position.x = clamp(target.group.position.x, -bounds.x - margin, bounds.x + margin);
  target.group.position.z = clamp(target.group.position.z, -bounds.z - margin, bounds.z + margin);
  const decay = Math.pow(0.035, dt);
  target.knockbackX = vx * decay;
  target.knockbackZ = vz * decay;
}

function makeMat(color, emissive = 0x000000, roughness = 0.34) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive,
    metalness: 0.78,
    roughness,
  });
}

function addBox(parent, size, position, material, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addSphere(parent, radius, position, material, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCylinder(parent, radius, depth, position, material, rotation = [0, 0, 0], radial = 18) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, radial), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function disposeGroup(group) {
  while (group.children.length) {
    const child = group.children.pop();
    child.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
      if (node.material && !Object.values(materials).includes(node.material)) {
        if (Array.isArray(node.material)) node.material.forEach((mat) => mat.dispose());
        else node.material.dispose();
      }
    });
  }
}

function shouldHideModelNode(node) {
  const name = node.name || "";
  return name.startsWith("hitbox_") || name.startsWith("axis_") || name.startsWith("import_axis_marker");
}

function prepareMechModelTemplate(model) {
  model.traverse((node) => {
    if (shouldHideModelNode(node)) node.visible = false;
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });
}

function cloneMechModelMaterial(material) {
  if (Array.isArray(material)) return material.map((item) => item.clone());
  return material ? material.clone() : material;
}

function instantiateMechModel(unit, template) {
  const definition = mechModelDefinitions[unit.key];
  const model = template.clone(true);
  model.name = `${definition.id}_runtime_model`;
  model.userData.modelRef = definition.modelRef;
  model.scale.setScalar(definition.scale);

  model.traverse((node) => {
    if (shouldHideModelNode(node)) node.visible = false;
    if (node.isMesh) {
      if (node.geometry) node.geometry = node.geometry.clone();
      node.material = cloneMechModelMaterial(node.material);
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });

  model.updateMatrixWorld(true);
  const boundsBox = new THREE.Box3().setFromObject(model);
  if (Number.isFinite(boundsBox.min.y)) model.position.y -= boundsBox.min.y;
  return model;
}

function loadMechModelTemplate(unit) {
  const definition = mechModelDefinitions[unit.key];
  if (!definition) return null;
  if (mechModelCache.has(unit.key)) return Promise.resolve(mechModelCache.get(unit.key));
  if (mechModelPromises.has(unit.key)) return mechModelPromises.get(unit.key);

  const promise = new Promise((resolve, reject) => {
    mechModelLoader.load(
      definition.url,
      (gltf) => {
        const template = gltf.scene;
        template.name = `${definition.id}_template`;
        prepareMechModelTemplate(template);
        mechModelCache.set(unit.key, template);
        resolve(template);
      },
      undefined,
      (error) => {
        mechModelPromises.delete(unit.key);
        console.warn(`Failed to load mech model ${definition.id}`, error);
        reject(error);
      },
    );
  });
  mechModelPromises.set(unit.key, promise);
  return promise;
}

function mountLoadedMechModel(root, fallback, unit, template) {
  if (root.userData.disposed) return;
  const model = instantiateMechModel(unit, template);
  root.remove(fallback);
  disposeGroup(fallback);
  root.add(model);
  root.userData.modelLoaded = true;
}

function setMechSocketWorldPosition(target, group, unit, fallbackHeight, purpose = "primary") {
  const definition = unit ? mechModelDefinitions[unit.key] : null;
  const socketNames = purpose === "rail" ? definition?.railSockets || definition?.muzzleSockets : definition?.muzzleSockets;
  if (socketNames) {
    for (const socketName of socketNames) {
      const socket = group.getObjectByName(socketName);
      if (socket) {
        socket.getWorldPosition(target);
        return target;
      }
    }
  }
  return target.set(group.position.x, group.position.y + fallbackHeight, group.position.z);
}

function setupScene() {
  const hemi = new THREE.HemisphereLight(0xb7d8ff, 0x3d1e13, 1.35);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xe8f4ff, 2.5);
  key.position.set(-18, 38, 20);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -70;
  key.shadow.camera.right = 70;
  key.shadow.camera.top = 60;
  key.shadow.camera.bottom = -60;
  scene.add(key);

  const red = new THREE.PointLight(0xd94a38, 28, 72, 2);
  red.position.set(0, 8, -28);
  scene.add(red);

  const cyan = new THREE.PointLight(0x38c7d8, 18, 52, 2);
  cyan.position.set(-22, 6, 12);
  scene.add(cyan);

  const rim = new THREE.DirectionalLight(0x8bdcff, 1.15);
  rim.position.set(24, 18, -20);
  scene.add(rim);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 120, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0x10100f, metalness: 0.22, roughness: 0.72 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(150, 50, 0x543020, 0x22282b);
  grid.position.y = 0.02;
  scene.add(grid);

  for (let i = 0; i < 44; i += 1) {
    const x = rand(-72, 72);
    const z = rand(-48, 44);
    if (Math.abs(x) < 12 && Math.abs(z) < 12) continue;
    if (Math.abs(x) < 18 && z > 16) continue;
    const h = rand(2.4, 15);
    const w = rand(1.2, 4.4);
    const ruin = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, rand(1.2, 4)),
      new THREE.MeshStandardMaterial({ color: rand(0.09, 0.18) * 0xffffff, metalness: 0.5, roughness: 0.66 }),
    );
    ruin.position.set(x, h / 2 - 0.1, z);
    ruin.rotation.y = rand(-0.3, 0.3);
    ruin.castShadow = true;
    ruin.receiveShadow = true;
    scene.add(ruin);
  }

  const laneMat = new THREE.MeshBasicMaterial({ color: 0x38c7d8, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
  for (const x of [-22, 0, 22]) {
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 92), laneMat);
    lane.rotation.x = -Math.PI / 2;
    lane.position.set(x, 0.04, 0);
    scene.add(lane);
  }

  const frontLine = new THREE.Mesh(
    new THREE.PlaneGeometry(128, 0.42),
    new THREE.MeshBasicMaterial({ color: 0xe1a743, transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
  );
  frontLine.rotation.x = -Math.PI / 2;
  frontLine.position.set(0, 0.06, 0);
  frontLine.name = "frontline-marker";
  scene.add(frontLine);

  for (let i = 0; i < 18; i += 1) {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(rand(0.25, 0.55), rand(3, 8), 5),
      new THREE.MeshStandardMaterial({ color: 0x0b0f0e, emissive: 0x062816, metalness: 0.7, roughness: 0.28 }),
    );
    spike.position.set(rand(-70, 70), 1.6, rand(-48, 35));
    spike.rotation.z = rand(-0.16, 0.16);
    spike.castShadow = true;
    scene.add(spike);
  }
}

function createWraithMech(unit) {
  const root = new THREE.Group();
  root.userData.modelId = "ir-wraith-dedicated-v2";

  const armor = makeMat(0xd8d5ca, 0x000000, 0.41);
  const chippedRed = new THREE.MeshStandardMaterial({
    color: unit.accent,
    emissive: 0x2a0303,
    emissiveIntensity: 0.55,
    metalness: 0.64,
    roughness: 0.34,
  });
  const frame = makeMat(0x15191c, 0x000000, 0.29);
  const black = makeMat(0x070a0d, 0x000000, 0.52);
  const cyan = new THREE.MeshStandardMaterial({
    color: 0x68e7ff,
    emissive: 0x19a9c2,
    emissiveIntensity: 1.45,
    metalness: 0.28,
    roughness: 0.16,
  });
  const sensorGlass = new THREE.MeshStandardMaterial({
    color: 0x111d23,
    emissive: 0x36d8ee,
    emissiveIntensity: 1.1,
    metalness: 0.18,
    roughness: 0.08,
  });
  const membrane = new THREE.MeshStandardMaterial({
    color: 0x081015,
    emissive: 0x03202a,
    emissiveIntensity: 0.35,
    metalness: 0.42,
    roughness: 0.46,
    transparent: true,
    opacity: 0.46,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  addBox(root, [0.42, 2.15, 0.26], [0, 2.75, -0.14], frame, [0.03, 0, 0]);
  addCylinder(root, 0.055, 2.35, [0, 3.18, -0.42], cyan, [0.02, 0, 0], 10);

  addBox(root, [0.96, 1.15, 0.46], [0, 3.48, 0.05], armor, [0.1, 0, 0]);
  addBox(root, [0.62, 0.92, 0.52], [0, 3.42, 0.26], frame, [0.08, 0, 0]);
  addBox(root, [0.38, 0.72, 0.22], [-0.38, 3.55, 0.35], armor, [0.08, -0.24, -0.08]);
  addBox(root, [0.38, 0.72, 0.22], [0.38, 3.55, 0.35], armor, [0.08, 0.24, 0.08]);
  addBox(root, [1.42, 0.2, 0.36], [0, 4.03, 0.03], armor, [0.02, 0, 0]);
  addSphere(root, 0.18, [0, 3.61, 0.52], sensorGlass, [1.35, 0.66, 0.5]);
  addBox(root, [0.12, 0.76, 0.12], [-0.54, 3.43, 0.56], cyan, [0.08, 0, -0.1]);
  addBox(root, [0.12, 0.76, 0.12], [0.54, 3.43, 0.56], cyan, [0.08, 0, 0.1]);

  addBox(root, [0.42, 0.3, 0.66], [0, 4.62, 0.05], frame, [0.04, 0, 0]);
  addBox(root, [0.28, 0.17, 0.88], [0, 4.68, 0.42], armor, [0.06, 0, 0]);
  addSphere(root, 0.095, [0, 4.7, 0.86], sensorGlass, [1.95, 0.62, 0.58]);
  addCylinder(root, 0.03, 1.28, [-0.16, 5.16, -0.2], cyan, [0.24, 0.08, -0.12], 8);
  addCylinder(root, 0.03, 1.28, [0.16, 5.16, -0.2], cyan, [0.24, -0.08, 0.12], 8);

  for (let i = 0; i < 6; i += 1) {
    addBox(root, [0.2, 0.08, 0.14], [0, 2.5 + i * 0.29, -0.56], i % 2 ? cyan : black, [0, 0, 0]);
  }

  for (const side of [-1, 1]) {
    addBox(root, [0.76, 0.22, 0.42], [side * 0.76, 3.98, 0], armor, [0.08, side * 0.08, side * -0.16]);
    addSphere(root, 0.13, [side * 1.08, 4.04, 0.08], sensorGlass, [1, 0.74, 1]);
    addSphere(root, 0.14, [side * 1.16, 3.78, 0.02], frame, [1, 1, 1]);
    addBox(root, [0.23, 0.86, 0.23], [side * 1.2, 3.25, 0.1], frame, [0.1, 0, side * -0.2]);
    addBox(root, [0.2, 0.78, 0.2], [side * 1.08, 2.6, 0.2], armor, [0.04, 0, side * 0.14]);
    addSphere(root, 0.1, [side * 1.02, 2.18, 0.2], sensorGlass, [0.9, 0.9, 0.9]);

    addBox(root, [0.26, 1.46, 0.25], [side * 0.32, 1.92, 0.04], frame, [0.04, 0, side * 0.08]);
    addBox(root, [0.34, 0.54, 0.18], [side * 0.34, 2.35, 0.26], armor, [0.05, 0, side * 0.05]);
    addSphere(root, 0.12, [side * 0.34, 1.25, 0.24], sensorGlass, [0.85, 0.85, 0.85]);
    addCylinder(root, 0.035, 1.34, [side * 0.56, 1.58, -0.08], cyan, [0.1, 0, side * 0.1], 8);
    addBox(root, [0.24, 1.34, 0.23], [side * 0.42, 0.82, 0.04], black, [0.02, 0, side * -0.05]);
    addBox(root, [0.34, 0.84, 0.18], [side * 0.46, 0.86, -0.17], armor, [0.02, 0, side * -0.04]);
    addBox(root, [0.36, 0.18, 0.92], [side * 0.44, 0.14, 0.34], frame, [0, side * 0.02, 0]);
    addBox(root, [0.14, 0.12, 0.88], [side * 0.44, 0.23, -0.34], chippedRed, [0.08, 0, 0]);

    addBox(root, [0.08, 2.82, 0.72], [side * 0.62, 2.38, -0.88], membrane, [0.14, side * -0.18, side * 0.04]);
    addBox(root, [0.06, 2.36, 0.58], [side * 0.97, 2.2, -0.78], membrane, [0.24, side * -0.28, side * 0.08]);
    addBox(root, [0.035, 0.04, 0.72], [side * 0.76, 1.5, -1.18], cyan, [0.15, side * -0.18, 0]);
    addBox(root, [0.035, 0.04, 0.72], [side * 0.78, 2.16, -1.08], cyan, [0.15, side * -0.18, 0]);
    addBox(root, [0.035, 0.04, 0.68], [side * 0.8, 2.82, -0.98], cyan, [0.15, side * -0.18, 0]);
    addCylinder(root, 0.11, 0.86, [side * 0.48, 3.92, -0.7], cyan, [Math.PI / 2, 0, 0], 14);
  }

  addBox(root, [0.18, 0.18, 1.72], [0.9, 2.66, 1.03], chippedRed, [0.02, 0.04, 0.12]);
  addCylinder(root, 0.065, 1.55, [1.05, 2.67, 1.32], cyan, [Math.PI / 2, 0, 0], 12);
  addBox(root, [0.1, 0.1, 0.72], [-1.07, 2.24, 0.72], cyan, [0.18, -0.08, -0.22]);
  addBox(root, [0.58, 0.28, 0.36], [0, 2.28, 0], frame, [0.02, 0, 0]);
  addBox(root, [0.66, 0.16, 0.42], [0, 2.05, 0.1], armor, [0.03, 0, 0]);

  root.scale.set(0.96, 1.1, 0.96);
  root.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = !node.material.transparent;
      node.receiveShadow = true;
    }
  });
  return root;
}

function createProceduralMech(unit) {
  if (unit.key === "WRAITH") return createWraithMech(unit);

  const root = new THREE.Group();
  const armor = makeMat(unit.color, 0x000000);
  const accent = makeMat(unit.accent, unit.accent === 0xe1a743 ? 0x241702 : 0x260303);
  const dark = materials.dark;
  const scale = unit.className === "HMR" ? 1.18 : unit.className === "MMR" ? 1.05 : 0.92;

  addBox(root, [1.25 * scale, 1.8 * scale, 0.8 * scale], [0, 3.7 * scale, 0], armor);
  addBox(root, [1.55 * scale, 0.55 * scale, 0.68 * scale], [0, 4.72 * scale, 0.12], dark);
  addSphere(root, 0.32 * scale, [0, 4.85 * scale, 0.5 * scale], materials.glass, [1.2, 0.6, 0.8]);
  addBox(root, [2.3 * scale, 0.36 * scale, 0.62 * scale], [0, 4.15 * scale, 0], armor);
  addBox(root, [0.48 * scale, 1.38 * scale, 0.46 * scale], [-0.95 * scale, 3.26 * scale, 0.06], dark, [0.12, 0, 0.1]);
  addBox(root, [0.48 * scale, 1.38 * scale, 0.46 * scale], [0.95 * scale, 3.26 * scale, 0.06], dark, [0.12, 0, -0.1]);
  addBox(root, [0.56 * scale, 1.62 * scale, 0.58 * scale], [-0.46 * scale, 1.7 * scale, 0], armor, [0.03, 0, 0.08]);
  addBox(root, [0.56 * scale, 1.62 * scale, 0.58 * scale], [0.46 * scale, 1.7 * scale, 0], armor, [0.03, 0, -0.08]);
  addBox(root, [0.7 * scale, 0.35 * scale, 1.1 * scale], [-0.46 * scale, 0.5 * scale, 0.12], dark);
  addBox(root, [0.7 * scale, 0.35 * scale, 1.1 * scale], [0.46 * scale, 0.5 * scale, 0.12], dark);
  addBox(root, [0.18 * scale, 0.18 * scale, 2.6 * scale], [0.78 * scale, 3.18 * scale, 1.25 * scale], accent, [Math.PI / 2, 0, 0]);

  if (unit.key === "SPRINTER") {
    root.scale.set(0.92, 1.12, 0.88);
    addBox(root, [0.28, 0.34, 1.8], [-0.55, 0.9, -0.2], accent, [-0.4, 0, 0.05]);
    addBox(root, [0.28, 0.34, 1.8], [0.55, 0.9, -0.2], accent, [-0.4, 0, -0.05]);
    addCylinder(root, 0.18, 0.8, [-0.82, 3.3, -0.55], materials.cyan, [Math.PI / 2, 0, 0]);
    addCylinder(root, 0.18, 0.8, [0.82, 3.3, -0.55], materials.cyan, [Math.PI / 2, 0, 0]);
  }

  if (unit.key === "SCOUT-EYE") {
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      addSphere(root, 0.2, [Math.cos(a) * 1.3, 4.25 + Math.sin(i) * 0.16, Math.sin(a) * 0.7], materials.glass);
    }
    addBox(root, [2.8, 0.16, 0.18], [0, 4.95, -0.45], materials.cyan);
  }

  if (unit.key === "LANCER") {
    addBox(root, [0.16, 2.1, 1.35], [-1.22, 3.1, 0.3], accent, [0.04, 0.2, 0]);
    addBox(root, [0.22, 0.22, 3.25], [1.22, 3.18, 1.2], materials.cyan, [Math.PI / 2, 0, 0]);
  }

  if (unit.key === "IRON WALL") {
    root.scale.set(1.28, 1.08, 1.12);
    addBox(root, [2.0, 2.9, 0.28], [-1.55, 2.65, 0.7], accent, [0, 0.08, 0]);
    addBox(root, [1.45, 0.2, 2.4], [-1.55, 3.15, 0.82], materials.dark, [Math.PI / 2, 0, 0]);
  }

  if (unit.key === "SIEGE BREAKER") {
    addBox(root, [0.42, 0.42, 4.8], [0.95, 4.15, 1.8], accent);
    addBox(root, [0.72, 0.72, 0.78], [0.95, 4.15, 4.3], materials.dark);
    addCylinder(root, 0.28, 1.8, [-0.9, 4.45, -0.42], materials.cyan, [Math.PI / 2, 0, 0]);
  }

  return root;
}

function createMech(unit) {
  const definition = mechModelDefinitions[unit.key];
  if (!definition) return createProceduralMech(unit);

  const root = new THREE.Group();
  root.userData.modelId = definition.modelRef;
  root.userData.modelSource = definition.url;
  root.userData.modelLoaded = false;

  const fallback = createProceduralMech(unit);
  fallback.name = "procedural_fallback";
  root.add(fallback);

  const cachedTemplate = mechModelCache.get(unit.key);
  if (cachedTemplate) {
    mountLoadedMechModel(root, fallback, unit, cachedTemplate);
    return root;
  }

  const modelPromise = loadMechModelTemplate(unit);
  modelPromise?.then((template) => mountLoadedMechModel(root, fallback, unit, template)).catch(() => {});
  return root;
}

function createEnemyModel(typeKey) {
  const spec = enemyTypes[typeKey];
  const root = new THREE.Group();
  const mat = makeMat(spec.color, typeKey === "observer" ? 0x06333a : typeKey === "spitter" ? 0x143409 : 0x240503);
  const dark = materials.dark;

  if (typeKey === "rusher") {
    const body = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.4, 4), mat);
    body.rotation.x = Math.PI / 2;
    body.castShadow = true;
    root.add(body);
    addSphere(root, 0.22, [0, 0.15, 0.95], materials.red);
  } else if (typeKey === "spitter") {
    addSphere(root, 1.05, [0, 0.9, 0], mat, [1, 0.78, 1]);
    addCylinder(root, 0.18, 1.8, [0, 1.1, 1.05], materials.green, [Math.PI / 2, 0, 0]);
  } else if (typeKey === "guardian") {
    addBox(root, [2.1, 1.8, 1.5], [0, 1.2, 0], mat);
    addBox(root, [2.8, 0.22, 1.9], [0, 1.4, 0.72], dark);
  } else if (typeKey === "hunter") {
    addBox(root, [0.82, 0.9, 2.0], [0, 1.0, 0], mat, [0.1, 0, 0]);
    addBox(root, [2.1, 0.12, 0.24], [0, 1.45, -0.2], materials.red);
  } else if (typeKey === "observer") {
    addSphere(root, 0.85, [0, 1.2, 0], mat, [1, 0.7, 1]);
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2;
      addBox(root, [0.18, 0.18, 1.5], [Math.sin(a) * 1.05, 1.2, Math.cos(a) * 1.05], materials.cyan, [0, a, 0]);
    }
  } else if (typeKey === "crusher") {
    addBox(root, [2.6, 2.1, 2.6], [0, 1.35, 0], mat);
    addBox(root, [1.4, 1.2, 1.8], [0, 1.9, 1.1], materials.dark);
    addCylinder(root, 0.26, 2.0, [-1.0, 0.5, 0], materials.dark, [Math.PI / 2, 0, 0]);
    addCylinder(root, 0.26, 2.0, [1.0, 0.5, 0], materials.dark, [Math.PI / 2, 0, 0]);
  } else {
    addCylinder(root, 1.2, 1.2, [0, 0.8, 0], mat);
    addCylinder(root, 0.22, 3.2, [0, 1.8, 0], materials.amber, [Math.PI / 2, 0, 0]);
    addSphere(root, 0.36, [0, 1.8, 0], materials.red);
  }

  root.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });
  return root;
}

function createBossModel() {
  const root = new THREE.Group();
  const hull = makeMat(0x1a1e20, 0x250403, 0.42);
  const red = materials.red;
  const dark = materials.dark;
  addSphere(root, 3.9, [0, 3.2, 0], hull, [1.45, 0.58, 1.05]);
  addSphere(root, 0.9, [0, 3.25, 2.55], red, [1, 1, 0.55]);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const x = Math.sin(a) * 4.1;
    const z = Math.cos(a) * 3.1;
    addBox(root, [0.48, 0.7, 4.2], [x, 2.2, z], dark, [0.2, a, 0.15 * Math.sin(i)]);
    addBox(root, [0.64, 0.5, 2.4], [Math.sin(a) * 6.0, 0.55, Math.cos(a) * 4.9], hull, [0.03, a, 0]);
  }
  for (let i = -2; i <= 2; i += 1) {
    addCylinder(root, 0.24, 5.6, [i * 1.2, 4.4, -1.2], red, [Math.PI / 2, 0, 0]);
  }
  root.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });
  return root;
}

function resetLinebreakState() {
  game.frontline = 0;
  game.colossusGauge = 0;
  const starts = { A: 42, B: 0, C: -42 };
  for (const point of linebreakPoints) {
    point.capture = starts[point.id] || 0;
    point.owner = point.capture > 24 ? 1 : point.capture < -24 ? -1 : 0;
  }
  rebuildObjectiveMarkers();
}

function rebuildObjectiveMarkers() {
  disposeGroup(objectiveRoot);
  for (const point of linebreakPoints) {
    const group = new THREE.Group();
    group.position.copy(point.position);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(point.radius * 0.92, point.radius, 96),
      new THREE.MeshBasicMaterial({ color: 0x38c7d8, transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.09;
    group.add(ring);

    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.2, 0.2, 32),
      new THREE.MeshStandardMaterial({ color: 0x15191c, emissive: 0x083039, metalness: 0.7, roughness: 0.3 }),
    );
    core.position.y = 0.16;
    core.receiveShadow = true;
    group.add(core);

    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 5.5, 14),
      new THREE.MeshStandardMaterial({ color: 0xc7cbc9, emissive: 0x000000, metalness: 0.8, roughness: 0.28 }),
    );
    mast.position.y = 2.9;
    mast.castShadow = true;
    group.add(mast);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0x38c7d8, emissive: 0x38c7d8, emissiveIntensity: 1.2, metalness: 0.2, roughness: 0.14 }),
    );
    beacon.position.y = 5.8;
    group.add(beacon);

    const leftFlag = addBox(group, [0.1, 1.8, 1.9], [-0.95, 4.85, 0], materials.cyan, [0, 0, 0.12]);
    const rightFlag = addBox(group, [0.1, 1.8, 1.9], [0.95, 4.85, 0], materials.cyan, [0, 0, -0.12]);
    point.mesh = { group, ring, beacon, leftFlag, rightFlag };
    objectiveRoot.add(group);
  }
  updateObjectiveVisuals();
}

function updateObjectiveVisuals() {
  for (const point of linebreakPoints) {
    if (!point.mesh) continue;
    const color = point.owner > 0 ? 0x38c7d8 : point.owner < 0 ? 0xd94a38 : 0xe1a743;
    point.mesh.ring.material.color.setHex(color);
    point.mesh.beacon.material.color.setHex(color);
    point.mesh.beacon.material.emissive.setHex(color);
    point.mesh.leftFlag.material = point.owner > 0 ? materials.cyan : point.owner < 0 ? materials.red : materials.amber;
    point.mesh.rightFlag.material = point.mesh.leftFlag.material;
    point.mesh.group.rotation.y = Math.sin(game.elapsed * 0.8 + point.position.x) * 0.08;
  }
}

function createPlayer() {
  const unit = units[game.selected];
  const group = createMech(unit);
  group.position.set(0, 0, game.ruleset === "linebreak" ? 30 : 18);
  dynamicRoot.add(group);
  return {
    unit,
    group,
    hp: unit.hp,
    maxHp: unit.hp,
    en: unit.en,
    maxEn: unit.en,
    core: 28,
    radius: unit.radius,
    armor: unit.armor || 0,
    stability: unit.stability || 0,
    knockbackX: 0,
    knockbackZ: 0,
    fireTimer: 0,
    meleeTimer: 0,
    cooldownA: 0,
    cooldownB: 0,
    cooldownC: 0,
    cooldownD: 0,
    invuln: 0,
    shield: 0,
    anchor: 0,
    bulldozer: 0,
    bulldozerHits: new Set(),
    slamWindup: 0,
    stealth: 0,
    boost: 0,
    boostFxTimer: 0,
    jumpVelocity: 0,
    jumpLock: false,
    precision: 0,
    counter: 0,
    heat: 0,
  };
}

function selectUnit(index) {
  game.selected = index;
  if (player) {
    player.group.userData.disposed = true;
    dynamicRoot.remove(player.group);
    player.group.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
    });
  }
  player = createPlayer();
  renderRoster();
  updateHud();
}

function spawnEnemy(typeKey, x, z) {
  const spec = enemyTypes[typeKey];
  const scale = 1 + game.evolution * 0.12;
  const group = createEnemyModel(typeKey);
  group.position.set(x, 0, z);
  dynamicRoot.add(group);
  const enemy = {
    typeKey,
    spec,
    group,
    hp: spec.hp * scale,
    maxHp: spec.hp * scale,
    speed: spec.speed * (1 + game.evolution * 0.04),
    armor: spec.armor || 0,
    stability: spec.stability || 0,
    damage: spec.damage * scale,
    knockbackForce: spec.knockbackForce || 0.14,
    radius: spec.radius,
    knockbackX: 0,
    knockbackZ: 0,
    fireTimer: rand(0.5, 1.6),
    contactTimer: 0,
    stun: 0,
    slow: 0,
    marked: 0,
    armorBroken: 0,
    charge: 0,
    lane: 1,
  };
  enemies.push(enemy);
  return enemy;
}

function spawnAllyBot(unitIndex, x, z, lane) {
  const unit = units[unitIndex % units.length];
  const group = createMech(unit);
  group.position.set(x, 0, z);
  group.rotation.y = Math.PI;
  dynamicRoot.add(group);
  const ally = {
    unit,
    group,
    hp: unit.hp,
    maxHp: unit.hp,
    radius: unit.radius,
    armor: unit.armor || 0,
    stability: unit.stability || 0,
    knockbackX: 0,
    knockbackZ: 0,
    speed: unit.speed * 0.78,
    damage: unit.damage * 0.68,
    fireTimer: rand(0.2, 1.2),
    respawnTimer: 0,
    lane,
    objective: null,
  };
  allies.push(ally);
  return ally;
}

function spawnLinebreakArmies() {
  const laneXs = [-22, 0, 22];
  const allyPreset = [4, 3, 0, 1, 2, 5, 4, 3, 0, 1, 2, 5, 4, 3, 0];
  const enemyPreset = ["guardian", "rusher", "spitter", "hunter", "observer", "crusher", "rusher", "spitter", "guardian", "hunter", "observer", "rusher", "spitter", "guardian", "hunter", "crusher"];

  for (let i = 0; i < allyPreset.length; i += 1) {
    const lane = i % laneXs.length;
    spawnAllyBot(allyPreset[i], laneXs[lane] + rand(-3.2, 3.2), 18 + rand(-4, 4), lane);
  }

  for (let i = 0; i < enemyPreset.length; i += 1) {
    const lane = i % laneXs.length;
    const enemy = spawnEnemy(enemyPreset[i], laneXs[lane] + rand(-3.2, 3.2), -32 + rand(-4, 4));
    enemy.lane = lane;
    enemy.speed *= 0.86;
  }
}

function spawnFromEdge() {
  const side = Math.floor(Math.random() * 4);
  if (side === 0) return { x: rand(-bounds.x, bounds.x), z: -bounds.z - 5 };
  if (side === 1) return { x: bounds.x + 5, z: rand(-bounds.z, bounds.z) };
  if (side === 2) return { x: rand(-bounds.x, bounds.x), z: bounds.z + 5 };
  return { x: -bounds.x - 5, z: rand(-bounds.z, bounds.z) };
}

function spawnWave() {
  const plans = {
    1: ["rusher", "rusher", "rusher", "rusher", "spitter", "spitter"],
    2: ["rusher", "rusher", "spitter", "guardian", "hunter", "observer", "rusher"],
    3: ["rusher", "spitter", "guardian", "hunter", "hunter", "observer", "crusher"],
    4: ["guardian", "hunter", "observer", "crusher", "crusher", "node", "node"],
  };
  if (game.wave < 5) {
    for (const type of plans[game.wave]) {
      const p = spawnFromEdge();
      spawnEnemy(type, p.x, p.z);
    }
    alert(`WAVE ${game.wave} / ADAPTIVE ENEMY`);
  } else {
    spawnBoss();
    for (let i = 0; i < 6; i += 1) {
      const p = spawnFromEdge();
      spawnEnemy(i % 2 ? "spitter" : "rusher", p.x, p.z);
    }
    alert("COLOSSUS: ATLAS BREAKER");
  }
}

function spawnBoss() {
  const group = createBossModel();
  group.position.set(0, 0, -25);
  dynamicRoot.add(group);
  enemies.push({
    typeKey: "boss",
    spec: { name: "ATLAS BREAKER", score: 1200 },
    group,
    hp: 1200 + game.evolution * 120,
    maxHp: 1200 + game.evolution * 120,
    speed: 3.2,
    armor: 0.14,
    stability: 0.9,
    damage: 24,
    knockbackForce: 0.32,
    radius: 5.4,
    knockbackX: 0,
    knockbackZ: 0,
    fireTimer: 0.8,
    missileTimer: 2.4,
    addTimer: 6,
    contactTimer: 0,
    stun: 0,
    slow: 0,
    marked: 0,
    armorBroken: 0,
    phase: 1,
  });
}

function clearDynamic() {
  for (const child of dynamicRoot.children) child.userData.disposed = true;
  disposeGroup(dynamicRoot);
  disposeGroup(projectileRoot);
  disposeGroup(effectRoot);
  allies = [];
  enemies = [];
  bullets = [];
  hazards = [];
  effects = [];
  decoys = [];
  shieldWalls = [];
  game.lockTarget = null;
}

function startGame() {
  clearDynamic();
  resetLinebreakState();
  player = createPlayer();
  cameraRig.yaw = Math.PI;
  cameraRig.pitch = -0.04;
  game.lockOn = false;
  game.mode = "playing";
  game.wave = 1;
  game.evolution = 0;
  game.score = 0;
  game.frontline = 0;
  game.colossusGauge = 0;
  game.clearTimer = 0;
  game.elapsed = 0;
  game.feed = [];
  els.menu.classList.add("is-hidden");
  els.result.classList.add("is-hidden");
  setPlayingCursorState(true);
  requestAimPointerLock();
  feed("IRON REBELLION", "地表奪還作戦を開始");
  feed("LINEBREAK", "RIFT-01 / 16v16 bot sortie");
  spawnLinebreakArmies();
  updateCamera(0, true);
  updateMouseAim();
  updateHud();
}

function endGame(victory) {
  game.mode = victory ? "victory" : "defeat";
  setPlayingCursorState(false);
  if (game.ruleset === "linebreak") {
    els.resultKicker.textContent = victory ? "LINEBREAK WON" : "LINEBREAK LOST";
    els.resultTitle.textContent = victory ? "FRONTLINE SECURED" : "LINE COLLAPSED";
    els.resultText.textContent = `FRONTLINE ${Math.round(game.frontline)} / SALVAGE ${Math.round(game.score)} / COLOSSUS ${Math.round(game.colossusGauge)}%`;
    els.result.classList.remove("is-hidden");
    return;
  }
  els.resultKicker.textContent = victory ? "MISSION COMPLETE" : "MISSION FAILED";
  els.resultTitle.textContent = victory ? "ATLAS BREAKER撃破" : "機体大破";
  els.resultText.textContent = victory
    ? `SALVAGE ${Math.round(game.score)} / EVOLUTION ${game.evolution}。地表奪還の足場を確保した。`
    : `SALVAGE ${Math.round(game.score)} / WAVE ${game.wave}。敵は戦闘ログを回収し、次世代へ進化する。`;
  els.result.classList.remove("is-hidden");
}

function alert(text, seconds = 2.1) {
  game.alertText = text;
  game.alertTimer = seconds;
  els.centerAlert.textContent = text;
  els.centerAlert.classList.remove("is-hidden");
}

function feed(source, text) {
  game.feed.unshift({ source, text });
  game.feed = game.feed.slice(0, 5);
  els.feed.innerHTML = game.feed.map((item) => `<p><strong>${item.source}</strong> ${item.text}</p>`).join("");
}

function syncMouseScreen(x, y) {
  mouse.screenX = clamp(x, 0, window.innerWidth);
  mouse.screenY = clamp(y, 0, window.innerHeight);
  mouse.x = (mouse.screenX / window.innerWidth) * 2 - 1;
  mouse.y = -(mouse.screenY / window.innerHeight) * 2 + 1;
}

function centerAimCursor() {
  syncMouseScreen(window.innerWidth / 2, window.innerHeight / 2);
  mouse.active = true;
  updateReticlePosition();
}

function isPointerLocked() {
  return document.pointerLockElement === canvas;
}

function getAimScreen() {
  if (game.mode === "playing" && isPointerLocked()) {
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }
  return { x: mouse.screenX, y: mouse.screenY };
}

function syncAimRayFromReticle() {
  const pos = getAimScreen();
  mouse.x = (pos.x / window.innerWidth) * 2 - 1;
  mouse.y = -(pos.y / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
}

function updateReticlePosition() {
  if (!els.reticle) return;
  const pos = getAimScreen();
  els.reticle.style.setProperty("--aim-x", `${clamp(pos.x, 0, window.innerWidth)}px`);
  els.reticle.style.setProperty("--aim-y", `${clamp(pos.y, 0, window.innerHeight)}px`);
}

function setPlayingCursorState(active) {
  document.body.classList.toggle("is-playing", active);
  if (!active && isPointerLocked()) document.exitPointerLock?.();
  if (active) centerAimCursor();
}

function requestAimPointerLock() {
  if (game.mode !== "playing" || isPointerLocked() || !canvas.requestPointerLock) return;
  try {
    const lockRequest = canvas.requestPointerLock();
    lockRequest?.catch?.(() => {});
  } catch {
    // Browsers may deny pointer lock outside a direct user gesture; the reticle still follows the cursor.
  }
}

function makeProjectile(team, position, angle, speed, damage, radius, color, options = {}) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 8),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4, roughness: 0.2 }),
  );
  mesh.position.copy(position);
  mesh.castShadow = true;
  projectileRoot.add(mesh);
  const velocity = options.velocity ? options.velocity.clone() : new THREE.Vector3(Math.sin(angle) * speed, options.yVelocity || 0, Math.cos(angle) * speed);
  bullets.push({
    team,
    mesh,
    lastPosition: position.clone(),
    velocity,
    damage,
    radius,
    knockbackForce: options.knockbackForce ?? 0,
    ttl: options.ttl || 1.5,
    pierce: options.pierce || 0,
    blast: options.blast || 0,
    rail: !!options.rail,
  });
}

function makeRing(x, z, radius, color, ttl = 0.55) {
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(radius * 0.97, radius, 96), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.07, z);
  effectRoot.add(mesh);
  effects.push({ mesh, ttl, maxTtl: ttl, expand: 1.0 });
}

function makeParticleBurst(x, y, z, color, count = 18, power = 12) {
  for (let i = 0; i < count; i += 1) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.12),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 }),
    );
    mesh.position.set(x, y, z);
    effectRoot.add(mesh);
    effects.push({
      mesh,
      ttl: rand(0.35, 0.8),
      maxTtl: 0.8,
      velocity: new THREE.Vector3(rand(-power, power), rand(2, power), rand(-power, power)),
      gravity: true,
    });
  }
}

function createHazard(x, z, radius, delay, damage, color = 0xd94a38) {
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(radius * 0.92, radius, 96), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.08, z);
  effectRoot.add(mesh);
  hazards.push({ mesh, x, z, radius, delay, ttl: delay + 0.45, damage, color, done: false });
}

function useAbility(slot) {
  if (game.mode !== "playing") return;
  const unit = player.unit;
  const spec = getAbilitySpec(unit, slot);
  if (!spec) return;
  const cdKey = `cooldown${slot}`;
  if (player[cdKey] > 0) return;
  const resource = abilityResource(spec);
  if (resource === "en") {
    if (player.en < spec.cost) {
      alert("EN LOW", 0.75);
      return;
    }
    player.en -= spec.cost;
  } else if (resource === "core") {
    if (player.core < spec.cost) {
      alert("CORE CHARGING", 0.75);
      return;
    }
    player.core -= spec.cost;
  }
  player[cdKey] = spec.cooldown;
  castAbility(slot);
  updateHud();
}

function getAbilitySpec(unit, slot) {
  if (unit.key === "IRON WALL" && ironWallAbilities[slot]) return ironWallAbilities[slot];
  if (expandedAbilities[unit.key]?.[slot]) return expandedAbilities[unit.key][slot];
  if (slot === "A") return unit.abilityA;
  if (slot === "B") return unit.abilityB;
  return null;
}

function castAbility(slot) {
  if (player.unit.key === "IRON WALL") {
    if (slot === "A") deployShieldWall();
    else if (slot === "B") startBulldozerCharge();
    else if (slot === "C") deployAnchor();
    else if (slot === "D") queueShockwaveSlam();
    return;
  }
  if (slot === "C" || slot === "D") {
    castExpandedAbility(slot);
    return;
  }
  if (slot === "A") castTactical();
  if (slot === "B") castCore();
}

function castExpandedAbility(slot) {
  const key = player.unit.key;
  if (key === "WRAITH") {
    if (slot === "C") castWraithJammingDecoy();
    else castWraithCoreHack();
  } else if (key === "SPRINTER") {
    if (slot === "C") castSprinterQuickSide();
    else castSprinterSonicBreak();
  } else if (key === "SCOUT-EYE") {
    if (slot === "C") castScoutBeacon();
    else castScoutOverwatch();
  } else if (key === "LANCER") {
    if (slot === "C") castLancerSpearStep();
    else castLancerPierceBolt();
  } else if (key === "SIEGE BREAKER") {
    if (slot === "C") castSiegeStabilizer();
    else castSiegeMissileSalvo();
  }
}

function castTactical() {
  const key = player.unit.key;
  const p = player.group.position;
  if (key === "WRAITH") {
    pulseEnemies(p.x, p.z, 18, { damage: 12, knockback: 0.22, stun: 1.5, marked: 5 });
    player.stealth = Math.max(player.stealth, 2.8);
    makeRing(p.x, p.z, 18, 0x74d7e8);
    feed("WRAITH", "電子撹乱ポッドを展開");
  } else if (key === "SPRINTER") {
    dashPlayer(15);
    createDecoy(p.x, p.z);
    feed("SPRINTER", "高速回避で敵AIを攪乱");
  } else if (key === "SCOUT-EYE") {
    for (const enemy of enemies) enemy.marked = Math.max(enemy.marked, 8);
    player.core = clamp(player.core + 12, 0, 100);
    makeRing(p.x, p.z, 34, 0x42d6b5);
    feed("SCOUT-EYE", "全域スキャン完了");
  } else if (key === "LANCER") {
    player.precision = Math.max(player.precision, 5);
    fireRail(92, 2);
    feed("LANCER", "射撃姿勢を固定");
  } else if (key === "IRON WALL") {
    player.shield = Math.max(player.shield, 5);
    pulseEnemies(p.x, p.z, 13, { damage: 8, knockback: 0.35, slow: 3, stun: 0.45 });
    makeRing(p.x, p.z, 13, 0xe1a743);
    feed("IRON WALL", "正面装甲を展開");
  } else {
    fireRail(170, 4);
    for (const enemy of enemies) enemy.armorBroken = Math.max(enemy.armorBroken, 6);
    feed("SIEGE BREAKER", "レールチャージ射撃");
  }
}

function castCore() {
  const key = player.unit.key;
  const p = player.group.position;
  if (key === "WRAITH") {
    player.stealth = Math.max(player.stealth, 6);
    player.invuln = Math.max(player.invuln, 0.7);
    pulseEnemies(p.x, p.z, 24, { stun: 1.0, marked: 8 });
    feed("CORE", "疑似ステルスでロックを切断");
  } else if (key === "SPRINTER") {
    player.boost = Math.max(player.boost, 8);
    player.invuln = Math.max(player.invuln, 0.55);
    for (let i = 0; i < 3; i += 1) createDecoy(p.x + rand(-5, 5), p.z + rand(-5, 5));
    feed("CORE", "オーバーブースト開始");
  } else if (key === "SCOUT-EYE") {
    pulseEnemies(p.x, p.z, 30, { damage: 24, knockback: 0.3, stun: 2.2, slow: 5, marked: 10 });
    feed("CORE", "制圧パルスを照射");
  } else if (key === "LANCER") {
    player.counter = Math.max(player.counter, 7);
    player.shield = Math.max(player.shield, 3);
    feed("CORE", "カウンターシステム待機");
  } else if (key === "IRON WALL") {
    player.shield = Math.max(player.shield, 7);
    dashPlayer(10);
    pulseEnemies(p.x, p.z, 16, { damage: 36, knockback: 0.85, stun: 1.2, slow: 4 });
    feed("CORE", "ブルドーザーチャージ");
  } else {
    fireRail(360, 8);
    pulseEnemies(p.x, p.z, 28, { damage: 42, knockback: 0.32, marked: 8 });
    for (const enemy of enemies) enemy.armorBroken = Math.max(enemy.armorBroken, 10);
    feed("CORE", "フルブレイクショット");
  }
}

function pulseEnemies(x, z, radius, effect) {
  for (const enemy of enemies) {
    const d = distXZ(x, z, enemy.group.position.x, enemy.group.position.z);
    if (d <= radius + enemy.radius) {
      const falloff = clamp(1 - d / (radius + enemy.radius + 1), 0.15, 1);
      if (effect.damage) {
        damageEnemy(enemy, effect.damage * falloff, {
          knockbackForce: effect.knockback,
          sourceX: x,
          sourceZ: z,
          stun: effect.stun,
        });
      } else if (effect.knockback) {
        applyKnockback(enemy, x, z, effect.knockback, { stun: effect.stun });
      }
      if (effect.stun) applyStun(enemy, effect.stun * falloff);
      if (effect.slow) enemy.slow = Math.max(enemy.slow, effect.slow);
      if (effect.marked) enemy.marked = Math.max(enemy.marked, effect.marked);
      if (effect.armorBroken) enemy.armorBroken = Math.max(enemy.armorBroken, effect.armorBroken);
    }
  }
}

function getPriorityEnemy(maxDistance = 90) {
  if (game.lockTarget && game.lockTarget.hp > 0 && dist2(player.group, game.lockTarget.group) <= maxDistance) return game.lockTarget;
  return getNearestEnemy(maxDistance);
}

function sideDashPlayer(amount) {
  const direction = keys.has("KeyA") || keys.has("ArrowLeft") ? -1 : 1;
  const rightX = -Math.cos(cameraRig.yaw);
  const rightZ = Math.sin(cameraRig.yaw);
  player.group.position.x += rightX * direction * amount;
  player.group.position.z += rightZ * direction * amount;
  clampPlayer();
  player.invuln = Math.max(player.invuln, 0.28);
  makeParticleBurst(player.group.position.x, 0.9, player.group.position.z, player.unit.color, 18, 6);
}

function fireAngleProjectile(angle, damage, speed, radius, color, options = {}) {
  const muzzle = setMechSocketWorldPosition(projectileMuzzlePoint, player.group, player.unit, options.height || 3.0, options.socketPurpose || "primary");
  makeProjectile("player", muzzle, angle, speed, damage, radius, color, {
    knockbackForce: player.unit.knockbackForce ?? 0.1,
    ...options,
  });
}

function fireAtTarget(target, damage, speed, radius, color, options = {}) {
  const angle = angleXZ(player.group.position, target.group ? target.group.position : target);
  player.group.rotation.y = angle;
  fireAngleProjectile(angle, damage, speed, radius, color, options);
}

function castWraithJammingDecoy() {
  const p = player.group.position;
  createDecoy(p.x + rand(-4, 4), p.z + rand(-4, 4));
  createDecoy(p.x + rand(-5, 5), p.z + rand(-5, 5));
  player.stealth = Math.max(player.stealth, 2.4);
  pulseEnemies(p.x, p.z, 16, { marked: 4, slow: 2 });
  makeRing(p.x, p.z, 16, 0x74d7e8, 0.5);
  feed("WRAITH", "ジャミングデコイを散布");
}

function castWraithCoreHack() {
  const target = getPriorityEnemy(80);
  if (target) {
    target.marked = Math.max(target.marked, 10);
    target.armorBroken = Math.max(target.armorBroken, 8);
    applyStun(target, 0.45);
    damageEnemy(target, 20, {
      rail: true,
      knockbackForce: 0.28,
      sourceX: player.group.position.x,
      sourceZ: player.group.position.z,
    });
    makeRing(target.group.position.x, target.group.position.z, target.radius + 2, 0x74d7e8, 0.5);
  } else {
    pulseEnemies(player.group.position.x, player.group.position.z, 22, { marked: 6, armorBroken: 4 });
  }
  feed("WRAITH", "コアハックで弱点を露出");
}

function castSprinterQuickSide() {
  sideDashPlayer(14);
  createDecoy(player.group.position.x, player.group.position.z);
  feed("SPRINTER", "クイックサイドで射線を外した");
}

function castSprinterSonicBreak() {
  player.boost = Math.max(player.boost, 5);
  player.invuln = Math.max(player.invuln, 0.45);
  dashPlayer(18);
  pulseEnemies(player.group.position.x, player.group.position.z, 11, { damage: 16, knockback: 0.48, stun: 0.35 });
  makeRing(player.group.position.x, player.group.position.z, 11, 0xf0d26f, 0.45);
  feed("SPRINTER", "ソニックブレイク");
}

function castScoutBeacon() {
  const target = getPriorityEnemy(95);
  if (target) {
    target.marked = Math.max(target.marked, 12);
    target.armorBroken = Math.max(target.armorBroken, 5);
    makeRing(target.group.position.x, target.group.position.z, target.radius + 3, 0x42d6b5, 0.65);
    feed("SCOUT-EYE", `ビーコン照射: ${target.spec.name}`);
  } else {
    pulseEnemies(player.group.position.x, player.group.position.z, 30, { marked: 8 });
    feed("SCOUT-EYE", "ビーコン範囲照射");
  }
}

function castScoutOverwatch() {
  let fired = 0;
  for (const enemy of enemies) {
    if (enemy.marked > 0 && fired < 5) {
      fireAtTarget(enemy, 26, 92, 0.16, 0x42d6b5, { ttl: 1.0, pierce: 1, rail: true });
      applyStun(enemy, 0.35);
      fired += 1;
    }
  }
  if (fired === 0) pulseEnemies(player.group.position.x, player.group.position.z, 28, { damage: 12, knockback: 0.24, marked: 8, stun: 0.35 });
  makeRing(player.group.position.x, player.group.position.z, 28, 0x42d6b5, 0.5);
  feed("SCOUT-EYE", "オーバーウォッチ射撃");
}

function castLancerSpearStep() {
  dashPlayer(9);
  player.precision = Math.max(player.precision, 4);
  const target = getPriorityEnemy(88);
  if (target) fireAtTarget(target, 44, 96, 0.18, 0xd94a38, { ttl: 1.0, pierce: 1, rail: true });
  feed("LANCER", "スピアステップ");
}

function castLancerPierceBolt() {
  player.precision = Math.max(player.precision, 3);
  fireRail(220, 5);
  pulseEnemies(player.group.position.x, player.group.position.z, 20, { armorBroken: 6 });
  feed("LANCER", "ピアスボルト");
}

function castSiegeStabilizer() {
  player.anchor = Math.max(player.anchor, 2.2);
  player.precision = Math.max(player.precision, 5);
  player.shield = Math.max(player.shield, 2.2);
  makeRing(player.group.position.x, player.group.position.z, 6, 0xd94a38, 0.55);
  feed("SIEGE BREAKER", "スタビライザー展開");
}

function castSiegeMissileSalvo() {
  const base = player.group.rotation.y;
  for (let i = -3; i <= 3; i += 1) {
    fireAngleProjectile(base + i * 0.065, 34, 68 + Math.abs(i) * 4, 0.22, 0xd94a38, {
      ttl: 1.35,
      blast: 2.7,
      height: 3.3,
    });
  }
  game.shake = Math.max(game.shake, 0.35);
  feed("SIEGE BREAKER", "ミサイルサルボ");
}

function deployShieldWall() {
  const p = player.group.position;
  const angle = player.group.rotation.y;
  const forward = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle));
  const group = new THREE.Group();
  group.position.set(p.x + forward.x * 5.8, 0, p.z + forward.z * 5.8);
  group.rotation.y = angle;

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xe1a743,
    emissive: 0x3a2606,
    emissiveIntensity: 0.7,
    metalness: 0.62,
    roughness: 0.28,
    transparent: true,
    opacity: 0.78,
  });
  addBox(group, [8.2, 4.1, 0.34], [0, 2.1, 0], wallMat);
  addBox(group, [8.8, 0.18, 0.5], [0, 4.25, 0], materials.amber);
  addBox(group, [8.8, 0.18, 0.5], [0, 0.18, 0], materials.amber);
  addBox(group, [0.24, 4.2, 0.56], [-4.28, 2.08, 0], materials.amber);
  addBox(group, [0.24, 4.2, 0.56], [4.28, 2.08, 0], materials.amber);

  dynamicRoot.add(group);
  shieldWalls.push({
    group,
    hp: 2500,
    maxHp: 2500,
    ttl: 10,
    width: 8.8,
    depth: 1.0,
    angle,
  });
  makeRing(group.position.x, group.position.z, 5, 0xe1a743, 0.45);
  feed("IRON WALL", "シールドウォールを設置");
}

function startBulldozerCharge() {
  player.bulldozer = 0.9;
  player.bulldozerHits = new Set();
  player.invuln = Math.max(player.invuln, 0.45);
  player.shield = Math.max(player.shield, 1.1);
  game.shake = Math.max(game.shake, 0.18);
  feed("IRON WALL", "ブルドーザーチャージ");
}

function deployAnchor() {
  player.anchor = 6;
  player.shield = Math.max(player.shield, 6);
  player.invuln = Math.max(player.invuln, 0.35);
  makeRing(player.group.position.x, player.group.position.z, 6, 0xe1a743, 0.65);
  feed("IRON WALL", "アンカー展開 / KB無効");
}

function queueShockwaveSlam() {
  player.slamWindup = 0.4;
  player.anchor = Math.max(player.anchor, 0.4);
  makeRing(player.group.position.x, player.group.position.z, 5, 0xe1a743, 0.4);
  feed("IRON WALL", "衝撃波スラム予備動作");
}

function executeShockwaveSlam() {
  const p = player.group.position;
  pulseEnemies(p.x, p.z, 5.2, { damage: 8, knockback: 0.95, stun: 0.6 });
  makeRing(p.x, p.z, 7, 0xe1a743, 0.65);
  makeParticleBurst(p.x, 0.8, p.z, 0xe1a743, 42, 12);
  game.shake = Math.max(game.shake, 0.7);
  feed("IRON WALL", "衝撃波スラム");
}

function pointInShieldWall(x, z, radius = 0) {
  for (const wall of shieldWalls) {
    const dx = x - wall.group.position.x;
    const dz = z - wall.group.position.z;
    const sin = Math.sin(wall.angle);
    const cos = Math.cos(wall.angle);
    const localX = cos * dx - sin * dz;
    const localZ = sin * dx + cos * dz;
    if (Math.abs(localX) <= wall.width / 2 + radius && Math.abs(localZ) <= wall.depth / 2 + radius) return wall;
  }
  return null;
}

function updateShieldWalls(dt) {
  for (const wall of shieldWalls) {
    wall.ttl -= dt;
    const hpRatio = clamp(wall.hp / wall.maxHp, 0, 1);
    wall.group.scale.y = 0.82 + hpRatio * 0.18;
    wall.group.traverse((node) => {
      if (node.isMesh && node.material.transparent) node.material.opacity = 0.25 + hpRatio * 0.55;
    });
  }
  shieldWalls = shieldWalls.filter((wall) => {
    const alive = wall.ttl > 0 && wall.hp > 0;
    if (!alive) {
      makeParticleBurst(wall.group.position.x, 1.5, wall.group.position.z, 0xe1a743, 24, 8);
      dynamicRoot.remove(wall.group);
    }
    return alive;
  });
}

function createDecoy(x, z) {
  const mesh = createMech(units[1]);
  mesh.scale.setScalar(0.55);
  mesh.position.set(x, 0, z);
  mesh.traverse((node) => {
    if (node.isMesh) node.material = new THREE.MeshBasicMaterial({ color: 0xf0d26f, transparent: true, opacity: 0.35 });
  });
  dynamicRoot.add(mesh);
  decoys.push({ group: mesh, ttl: 4, radius: 1.6 });
}

function dashPlayer(amount) {
  const angle = player.group.rotation.y;
  player.group.position.x += Math.sin(angle) * amount;
  player.group.position.z += Math.cos(angle) * amount;
  clampPlayer();
  player.invuln = Math.max(player.invuln, 0.38);
  makeParticleBurst(player.group.position.x, 1.2, player.group.position.z, player.unit.color, 26, 8);
}

function applyBulldozerCollision(dt) {
  const p = player.group.position;
  const angle = player.group.rotation.y;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  for (const enemy of enemies) {
    const dx = enemy.group.position.x - p.x;
    const dz = enemy.group.position.z - p.z;
    const localX = cos * dx - sin * dz;
    const localZ = sin * dx + cos * dz;
    if (Math.abs(localX) <= 2.0 + enemy.radius && localZ > -0.8 && localZ < 4.8 + enemy.radius) {
      const shove = 1 - getCombatStability(enemy);
      enemy.group.position.x += sin * 15 * shove * dt;
      enemy.group.position.z += cos * 15 * shove * dt;
      applyStun(enemy, 0.3);
      if (!player.bulldozerHits.has(enemy)) {
        player.bulldozerHits.add(enemy);
        damageEnemy(enemy, 22, {
          knockbackForce: 1.0,
          sourceX: p.x,
          sourceZ: p.z,
          directionX: sin,
          directionZ: cos,
          stun: 0.3,
        });
        makeParticleBurst(enemy.group.position.x, 1.1, enemy.group.position.z, 0xe1a743, 12, 6);
      }
    }
  }
}

function fireRail(damage, pierce) {
  const p = player.group.position;
  const angle = player.group.rotation.y;
  const muzzle = setMechSocketWorldPosition(projectileMuzzlePoint, player.group, player.unit, 3.5, "rail");
  makeProjectile("player", muzzle, angle, 124, damage, 0.25, player.unit.accent, {
    ttl: 0.75,
    pierce,
    blast: 5.2,
    rail: true,
    knockbackForce: 0.62,
  });
  game.shake = Math.max(game.shake, 0.6);
  makeRing(p.x, p.z, 7, player.unit.accent, 0.4);
}

function updatePlayer(dt) {
  const unit = player.unit;
  const p = player.group.position;
  updateLockTarget();
  if (game.lockTarget) {
    cameraRig.yaw = lerpAngle(cameraRig.yaw, angleXZ(p, game.lockTarget.group.position), 1 - Math.pow(0.0001, dt));
  }

  const move = tmpVec.set(0, 0, 0);
  const forwardInput = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
  const strafeInput = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
  const forwardX = Math.sin(cameraRig.yaw);
  const forwardZ = Math.cos(cameraRig.yaw);
  const rightX = -Math.cos(cameraRig.yaw);
  const rightZ = Math.sin(cameraRig.yaw);
  move.x = forwardX * forwardInput + rightX * strafeInput;
  move.z = forwardZ * forwardInput + rightZ * strafeInput;
  if (move.lengthSq() > 0) move.normalize();
  const manualBoost = move.lengthSq() > 0 && (keys.has("ShiftLeft") || keys.has("ShiftRight")) && player.en > 4;
  const boost = (player.boost > 0 ? 1.45 : 1) * (manualBoost ? 1.68 : 1);
  const shieldDrag = player.shield > 0 && unit.key !== "IRON WALL" ? 0.9 : 1;
  if (player.bulldozer > 0) {
    const forwardX = Math.sin(player.group.rotation.y);
    const forwardZ = Math.cos(player.group.rotation.y);
    p.x += forwardX * 13.4 * dt;
    p.z += forwardZ * 13.4 * dt;
    applyBulldozerCollision(dt);
    if (player.boostFxTimer <= 0) {
      player.boostFxTimer = 0.055;
      makeParticleBurst(p.x - forwardX * 1.4, 0.8, p.z - forwardZ * 1.4, unit.accent, 8, 4);
    }
  } else if (player.anchor <= 0) {
    p.x += move.x * unit.speed * boost * shieldDrag * dt;
    p.z += move.z * unit.speed * boost * shieldDrag * dt;
  }
  updateKnockbackMotion(player, dt);
  clampPlayer();

  if (keys.has("Space") && p.y <= 0.02 && !player.jumpLock && player.en > 8) {
    player.jumpVelocity = unit.className === "LMR" ? 9.5 : unit.className === "MMR" ? 7.2 : 4.8;
    player.en -= unit.className === "HMR" ? 14 : 9;
    player.jumpLock = true;
    makeParticleBurst(p.x, 0.5, p.z, unit.color, 12, 4);
  }
  if (!keys.has("Space")) player.jumpLock = false;
  if (p.y > 0 || player.jumpVelocity > 0) {
    p.y += player.jumpVelocity * dt;
    player.jumpVelocity -= 22 * dt;
    if (p.y <= 0) {
      p.y = 0;
      player.jumpVelocity = 0;
    }
  }

  const aim = getAimTarget();
  if (aim) {
    player.group.rotation.y = lerpAngle(player.group.rotation.y, angleXZ(p, aim), 1 - Math.pow(0.0002, dt));
  }

  player.en = clamp(player.en + unit.regen * dt - (manualBoost ? 30 * dt : 0), 0, player.maxEn);
  player.boostFxTimer = Math.max(0, player.boostFxTimer - dt);
  if (manualBoost && player.boostFxTimer <= 0) {
    player.boostFxTimer = 0.06;
    makeParticleBurst(
      p.x - Math.sin(player.group.rotation.y) * 1.2,
      1.0,
      p.z - Math.cos(player.group.rotation.y) * 1.2,
      unit.accent,
      8,
      3.5,
    );
    game.shake = Math.max(game.shake, 0.08);
  }

  player.fireTimer -= dt;
  player.meleeTimer = Math.max(0, player.meleeTimer - dt);
  player.cooldownA = Math.max(0, player.cooldownA - dt);
  player.cooldownB = Math.max(0, player.cooldownB - dt);
  player.cooldownC = Math.max(0, player.cooldownC - dt);
  player.cooldownD = Math.max(0, player.cooldownD - dt);
  player.invuln = Math.max(0, player.invuln - dt);
  player.shield = Math.max(0, player.shield - dt);
  player.anchor = Math.max(0, player.anchor - dt);
  player.bulldozer = Math.max(0, player.bulldozer - dt);
  if (player.slamWindup > 0) {
    player.slamWindup -= dt;
    if (player.slamWindup <= 0) executeShockwaveSlam();
  }
  player.stealth = Math.max(0, player.stealth - dt);
  player.boost = Math.max(0, player.boost - dt);
  player.precision = Math.max(0, player.precision - dt);
  player.counter = Math.max(0, player.counter - dt);
  updateAutoMelee();

  if (mouse.fire && player.fireTimer <= 0) {
    shootPrimary(getAimTarget());
  }
}

function clampPlayer() {
  const p = player.group.position;
  p.x = clamp(p.x, -bounds.x, bounds.x);
  p.z = clamp(p.z, -bounds.z, bounds.z);
}

function getAimTarget() {
  if (game.lockTarget) return game.lockTarget.group.position;
  if (game.mode === "playing") return aimPoint;
  if (mouse.active) return aimPoint;
  const nearest = getNearestEnemy(90);
  return nearest ? nearest.group.position : tmpVec2.set(player.group.position.x, 0, player.group.position.z - 12);
}

function getNearestEnemy(maxDistance = Infinity) {
  let best = null;
  let bestDistance = maxDistance;
  for (const enemy of enemies) {
    const d = dist2(player.group, enemy.group);
    if (d < bestDistance) {
      best = enemy;
      bestDistance = d;
    }
  }
  return best;
}

function getNearestEnemyFrom(position, maxDistance = Infinity) {
  let best = null;
  let bestDistance = maxDistance;
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const d = distXZ(position.x, position.z, enemy.group.position.x, enemy.group.position.z);
    if (d < bestDistance) {
      best = enemy;
      bestDistance = d;
    }
  }
  return best;
}

function getNearestMeleeEnemy(maxGap = 2) {
  let best = null;
  let bestGap = maxGap;
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const centerDistance = distXZ(player.group.position.x, player.group.position.z, enemy.group.position.x, enemy.group.position.z);
    const surfaceGap = centerDistance - player.radius - enemy.radius;
    if (surfaceGap <= bestGap) {
      best = enemy;
      bestGap = surfaceGap;
    }
  }
  return best;
}

function makeMeleeArc(x, z, angle, reach, color) {
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.86, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, reach + 1.0), material);
  mesh.position.set(x + Math.sin(angle) * (reach * 0.5 + 0.35), 1.55, z + Math.cos(angle) * (reach * 0.5 + 0.35));
  mesh.rotation.set(0.26, angle, -0.32);
  effectRoot.add(mesh);
  effects.push({ mesh, ttl: 0.16, maxTtl: 0.16 });
}

function performAutoMelee(enemy) {
  const profile = meleeProfiles[player.unit.key] || meleeProfiles.LANCER;
  const p = player.group.position;
  const ep = enemy.group.position;
  const angle = angleXZ(p, ep);
  const damage = profile.damage * (player.precision > 0 ? 1.16 : 1);
  player.group.rotation.y = lerpAngle(player.group.rotation.y, angle, 0.82);
  meleeHitPoint.set((p.x + ep.x) * 0.5, 1.45, (p.z + ep.z) * 0.5);
  makeMeleeArc(p.x, p.z, angle, profile.reach + 1.1, profile.color);
  makeParticleBurst(meleeHitPoint.x, meleeHitPoint.y, meleeHitPoint.z, profile.color, player.unit.key === "IRON WALL" ? 22 : 13, player.unit.key === "IRON WALL" ? 9 : 5.6);
  makeRing(ep.x, ep.z, enemy.radius + profile.reach * 0.4, profile.color, 0.24);
  damageEnemy(enemy, damage, {
    knockbackForce: profile.knockback,
    sourceX: p.x,
    sourceZ: p.z,
    directionX: Math.sin(angle),
    directionZ: Math.cos(angle),
    stun: profile.stun,
  });
  enemy.contactTimer = Math.max(enemy.contactTimer, 0.22);
  player.meleeTimer = profile.cooldown;
  player.en = clamp(player.en - (player.unit.className === "HMR" ? 4 : 2.5), 0, player.maxEn);
  game.shake = Math.max(game.shake, player.unit.key === "IRON WALL" ? 0.32 : 0.18);
}

function updateAutoMelee() {
  if (player.meleeTimer > 0 || player.bulldozer > 0 || player.slamWindup > 0) return;
  const target = getNearestMeleeEnemy((meleeProfiles[player.unit.key] || meleeProfiles.LANCER).reach);
  if (target) performAutoMelee(target);
}

function getNearestFriendlyTarget(position, maxDistance = Infinity) {
  let best = player;
  let bestDistance = distXZ(position.x, position.z, player.group.position.x, player.group.position.z);
  for (const ally of allies) {
    if (ally.hp <= 0) continue;
    const d = distXZ(position.x, position.z, ally.group.position.x, ally.group.position.z);
    if (d < bestDistance && d < maxDistance) {
      best = ally;
      bestDistance = d;
    }
  }
  return bestDistance <= maxDistance ? best : player;
}

function getLinebreakObjective(team, lane = 1) {
  const laneX = [-22, 0, 22][lane] || 0;
  const ordered = team > 0 ? ["B", "C", "A"] : ["B", "A", "C"];
  const targetPoint = linebreakPoints.find((point) => ordered.includes(point.id) && point.owner !== team) || linebreakPoints[1];
  return tmpVec2.set(laneX, 0, targetPoint.position.z);
}

function fireBotProjectile(bot, target, color) {
  const p = bot.group.position;
  const tp = target.group ? target.group.position : target;
  const angle = angleXZ(p, tp);
  bot.group.rotation.y = lerpAngle(bot.group.rotation.y, angle, 0.3);
  const muzzle = setMechSocketWorldPosition(projectileMuzzlePoint, bot.group, bot.unit, 2.4);
  makeProjectile("player", muzzle, angle, bot.unit ? bot.unit.projectileSpeed * 0.82 : 48, bot.damage, 0.15, color, {
    ttl: 1.1,
    bot: true,
    knockbackForce: bot.unit?.knockbackForce ?? 0.1,
  });
}

function updateAllies(dt) {
  for (const ally of allies) {
    ally.fireTimer -= dt;
    const p = ally.group.position;
    const target = getNearestEnemyFrom(p, 45);
    const destination = target ? target.group.position : getLinebreakObjective(1, ally.lane);
    const angle = angleXZ(p, destination);
    const distance = distXZ(p.x, p.z, destination.x, destination.z);
    ally.group.rotation.y = lerpAngle(ally.group.rotation.y, angle, 1 - Math.pow(0.002, dt));
    if (distance > (target ? 18 : 4)) {
      p.x += Math.sin(angle) * ally.speed * dt;
      p.z += Math.cos(angle) * ally.speed * dt;
    }
    updateKnockbackMotion(ally, dt);
    p.x = clamp(p.x, -bounds.x, bounds.x);
    p.z = clamp(p.z, -bounds.z, bounds.z);
    if (target && ally.fireTimer <= 0) {
      fireBotProjectile(ally, target, ally.unit.color);
      ally.fireTimer = Math.max(0.35, ally.unit.fireDelay * rand(2.2, 3.4));
    }
  }

  allies = allies.filter((ally) => {
    const alive = ally.hp > 0;
    if (!alive) {
      dynamicRoot.remove(ally.group);
      makeParticleBurst(ally.group.position.x, 1.4, ally.group.position.z, ally.unit.color, 20, 8);
    }
    return alive;
  });
}

function updateLockTarget() {
  if (!game.lockOn || game.mode !== "playing") {
    game.lockTarget = null;
    return;
  }
  if (game.lockTarget && game.lockTarget.hp > 0 && dist2(player.group, game.lockTarget.group) < 92) return;
  game.lockTarget = findLockTarget();
}

function findLockTarget(maxDistance = 88) {
  let best = null;
  let bestScore = Infinity;
  let fallback = null;
  let fallbackDistance = maxDistance;
  const aimScreen = getAimScreen();
  const aimX = (aimScreen.x / window.innerWidth) * 2 - 1;
  const aimY = -(aimScreen.y / window.innerHeight) * 2 + 1;
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const distance = dist2(player.group, enemy.group);
    if (distance > maxDistance) continue;
    if (distance < fallbackDistance) {
      fallback = enemy;
      fallbackDistance = distance;
    }
    screenProbe.copy(enemy.group.position);
    screenProbe.y = enemy.typeKey === "boss" ? 3.2 : 1.8;
    screenProbe.project(camera);
    if (screenProbe.z < -1 || screenProbe.z > 1) continue;
    const screenDistance = Math.hypot(screenProbe.x - aimX, (screenProbe.y - aimY) * 1.15);
    if (screenDistance > 0.72) continue;
    const score = screenDistance + distance / 260;
    if (score < bestScore) {
      best = enemy;
      bestScore = score;
    }
  }
  return best || fallback;
}

function shootPrimary(target) {
  const unit = player.unit;
  const p = player.group.position;
  const damage = unit.damage * (player.precision > 0 ? 1.6 : 1);
  const muzzle = setMechSocketWorldPosition(projectileMuzzlePoint, player.group, unit, 3.25);
  projectileAimPoint.copy(target);
  if (projectileAimPoint.y < 0.8) projectileAimPoint.y = 2.2;
  projectileVelocity.copy(projectileAimPoint).sub(muzzle);
  if (projectileVelocity.lengthSq() < 0.001) {
    projectileVelocity.set(Math.sin(player.group.rotation.y), 0, Math.cos(player.group.rotation.y));
  } else {
    projectileVelocity.normalize();
  }
  const angle = Math.atan2(projectileVelocity.x, projectileVelocity.z);
  player.group.rotation.y = angle;
  makeProjectile("player", muzzle, angle, unit.projectileSpeed, damage, unit.key === "SIEGE BREAKER" ? 0.26 : 0.18, unit.color, {
    velocity: projectileVelocity.multiplyScalar(unit.projectileSpeed),
    ttl: unit.key === "SIEGE BREAKER" ? 1.2 : 0.9,
    blast: unit.key === "SIEGE BREAKER" ? 2.2 : 0,
    pierce: unit.key === "SIEGE BREAKER" ? 1 : 0,
    knockbackForce: unit.knockbackForce ?? 0.1,
  });
  player.fireTimer = unit.fireDelay * (player.precision > 0 ? 1.12 : 1);
}

function updateEnemies(dt) {
  for (const enemy of enemies) {
    enemy.stun = Math.max(0, enemy.stun - dt);
    enemy.slow = Math.max(0, enemy.slow - dt);
    enemy.marked = Math.max(0, enemy.marked - dt);
    enemy.armorBroken = Math.max(0, enemy.armorBroken - dt);
    enemy.contactTimer = Math.max(0, enemy.contactTimer - dt);
    enemy.fireTimer -= dt;
    updateKnockbackMotion(enemy, dt, 10);

    if (enemy.typeKey === "boss") {
      updateBoss(enemy, dt);
      continue;
    }

    if (enemy.stun <= 0) {
      const target = getEnemyTarget(enemy);
      const ep = enemy.group.position;
      const tp = target.group ? target.group.position : target;
      const ang = angleXZ(ep, tp);
      enemy.group.rotation.y = ang;
      const slowMul = enemy.slow > 0 ? 0.48 : 1;
      const distance = distXZ(ep.x, ep.z, tp.x, tp.z);

      if (enemy.typeKey === "spitter") {
        if (distance > 24) moveEnemy(enemy, ang, enemy.speed * slowMul, dt);
        if (distance < 14) moveEnemy(enemy, ang + Math.PI, enemy.speed * 0.7 * slowMul, dt);
        if (enemy.fireTimer <= 0) {
          enemyShoot(enemy, angleXZ(ep, tp), 42, enemy.damage, 0x92d962);
          enemy.fireTimer = rand(1.1, 1.8) / (1 + game.evolution * 0.08);
        }
      } else if (enemy.typeKey === "hunter") {
        moveEnemy(enemy, ang + Math.sin(game.elapsed * 2.2 + ep.x) * 0.5, enemy.speed * slowMul, dt);
        if (enemy.fireTimer <= 0 && distance < 34) {
          enemyShoot(enemy, angleXZ(ep, tp), 54, enemy.damage * 0.75, 0xf26a55);
          enemy.fireTimer = rand(0.85, 1.3);
        }
      } else if (enemy.typeKey === "observer") {
        if (distance > 18) moveEnemy(enemy, ang, enemy.speed * slowMul, dt);
        if (enemy.fireTimer <= 0) {
          createHazard(tp.x + rand(-8, 8), tp.z + rand(-8, 8), 4.5, 1.1, 14, 0x38c7d8);
          enemy.fireTimer = rand(4, 5.6);
        }
      } else if (enemy.typeKey === "node") {
        if (enemy.fireTimer <= 0) {
          for (let i = -1; i <= 1; i += 1) enemyShoot(enemy, angleXZ(ep, tp) + i * 0.16, 46, enemy.damage, 0xe1a743);
          enemy.fireTimer = rand(1.7, 2.4);
        }
      } else if (enemy.typeKey === "crusher") {
        moveEnemy(enemy, ang, enemy.speed * slowMul, dt);
        if (enemy.fireTimer <= 0 && distance < 36) {
          enemy.charge = 0.55;
          enemy.fireTimer = rand(3.2, 4.2);
        }
        if (enemy.charge > 0) {
          enemy.charge -= dt;
          moveEnemy(enemy, ang, 32 * slowMul, dt);
        }
      } else {
        moveEnemy(enemy, ang, enemy.speed * slowMul, dt);
      }
    }

    if (dist2(enemy.group, player.group) < enemy.radius + player.radius && enemy.contactTimer <= 0) {
      damagePlayer(enemy.damage, {
        knockbackForce: enemy.knockbackForce ?? 0.18,
        sourceX: enemy.group.position.x,
        sourceZ: enemy.group.position.z,
      });
      enemy.contactTimer = 0.65;
    }
    for (const ally of allies) {
      if (enemy.contactTimer <= 0 && dist2(enemy.group, ally.group) < enemy.radius + ally.radius) {
        damageAlly(ally, enemy.damage, {
          knockbackForce: enemy.knockbackForce ?? 0.18,
          sourceX: enemy.group.position.x,
          sourceZ: enemy.group.position.z,
        });
        enemy.contactTimer = 0.65;
        break;
      }
    }
  }

  enemies = enemies.filter((enemy) => {
    const alive = enemy.hp > 0;
    if (!alive) dynamicRoot.remove(enemy.group);
    return alive;
  });
}

function getEnemyTarget(enemy) {
  if (decoys.length && enemy.typeKey !== "boss") {
    let best = decoys[0];
    let bestDistance = dist2(enemy.group, best.group);
    for (const decoy of decoys) {
      const d = dist2(enemy.group, decoy.group);
      if (d < bestDistance) {
        best = decoy;
        bestDistance = d;
      }
    }
    return best;
  }
  if (player.stealth > 0 && enemy.typeKey !== "boss" && Math.random() < 0.62) {
    return tmpVec2.set(player.group.position.x + rand(-14, 14), 0, player.group.position.z + rand(-14, 14));
  }
  return getNearestFriendlyTarget(enemy.group.position, 72);
}

function moveEnemy(enemy, angle, speed, dt) {
  enemy.group.position.x += Math.sin(angle) * speed * dt;
  enemy.group.position.z += Math.cos(angle) * speed * dt;
  enemy.group.position.x = clamp(enemy.group.position.x, -bounds.x - 10, bounds.x + 10);
  enemy.group.position.z = clamp(enemy.group.position.z, -bounds.z - 10, bounds.z + 10);
}

function updateBoss(enemy, dt) {
  const hpRatio = enemy.hp / enemy.maxHp;
  const nextPhase = hpRatio < 0.34 ? 3 : hpRatio < 0.67 ? 2 : 1;
  if (enemy.phase !== nextPhase) {
    enemy.phase = nextPhase;
    alert(`ATLAS BREAKER / PHASE ${enemy.phase}`, 2.2);
    feed("COLOSSUS", enemy.phase === 2 ? "脚部破壊、砲塔を展開" : "中枢露出、総力戦へ移行");
  }

  enemy.group.position.x += (Math.sin(game.elapsed * 0.35) * 18 - enemy.group.position.x) * dt * 0.45;
  enemy.group.rotation.y = Math.sin(game.elapsed * 0.6) * 0.16;

  enemy.fireTimer -= dt;
  enemy.missileTimer -= dt;
  enemy.addTimer -= dt;

  if (enemy.fireTimer <= 0) {
    const base = angleXZ(enemy.group.position, player.group.position);
    const count = 2 + enemy.phase * 2;
    for (let i = 0; i < count; i += 1) {
      const offset = (i - (count - 1) / 2) * 0.1;
      enemyShoot(enemy, base + offset, 42 + enemy.phase * 5, enemy.damage, 0xd94a38, 0.34);
    }
    enemy.fireTimer = Math.max(0.46, 1.2 - enemy.phase * 0.18);
  }

  if (enemy.missileTimer <= 0) {
    for (let i = 0; i < 2 + enemy.phase; i += 1) {
      createHazard(
        clamp(player.group.position.x + rand(-14, 14), -bounds.x, bounds.x),
        clamp(player.group.position.z + rand(-10, 10), -bounds.z, bounds.z),
        rand(4.4, 6.5),
        rand(0.95, 1.35),
        20 + enemy.phase * 4,
      );
    }
    enemy.missileTimer = Math.max(1.6, 3.5 - enemy.phase * 0.46);
  }

  if (enemy.addTimer <= 0) {
    for (let i = 0; i < enemy.phase + 1; i += 1) {
      const p = spawnFromEdge();
      spawnEnemy(choose(["rusher", "spitter", "hunter", "observer"]), p.x, p.z);
    }
    enemy.addTimer = 8 - enemy.phase;
  }
}

function enemyShoot(enemy, angle, speed, damage, color, radius = 0.24) {
  const p = enemy.group.position;
  makeProjectile("enemy", new THREE.Vector3(p.x, enemy.typeKey === "boss" ? 3.4 : 1.6, p.z), angle, speed, damage, radius, color, {
    ttl: 2.4,
    knockbackForce: enemy.knockbackForce ?? 0.14,
  });
}

function updateBullets(dt) {
  for (const bullet of bullets) {
    bullet.lastPosition.copy(bullet.mesh.position);
    bullet.ttl -= dt;
    bullet.mesh.position.addScaledVector(bullet.velocity, dt);
    bullet.mesh.rotation.x += dt * 8;
    bullet.mesh.rotation.y += dt * 5;

    const hitWall = pointInShieldWall(bullet.mesh.position.x, bullet.mesh.position.z, bullet.radius);
    if (hitWall) {
      hitWall.hp -= bullet.damage * 16;
      bullet.ttl = 0;
      makeParticleBurst(bullet.mesh.position.x, bullet.mesh.position.y, bullet.mesh.position.z, 0xe1a743, 5, 3);
      continue;
    }

    if (bullet.team === "player") {
      const ax = bullet.lastPosition.x;
      const az = bullet.lastPosition.z;
      const bx = bullet.mesh.position.x;
      const bz = bullet.mesh.position.z;
      const bulletY = (bullet.lastPosition.y + bullet.mesh.position.y) * 0.5;
      for (const enemy of enemies) {
        const ep = enemy.group.position;
        const hitRadius = enemy.radius + bullet.radius + (bullet.rail ? 0.4 : 0.18);
        const targetY = enemy.typeKey === "boss" ? 3.2 : 2.0;
        if (distancePointToSegmentXZ(ep.x, ep.z, ax, az, bx, bz) <= hitRadius && Math.abs(bulletY - targetY) < 5.5) {
          if (bullet.blast) blastDamage(ep.x, ep.z, bullet.blast, bullet.damage * 0.65, bullet.mesh.material.color.getHex());
          damageEnemy(enemy, bullet.damage, {
            rail: bullet.rail,
            knockbackForce: bullet.knockbackForce,
            sourceX: ax,
            sourceZ: az,
            directionX: bullet.velocity.x,
            directionZ: bullet.velocity.z,
          });
          bullet.pierce -= 1;
          if (bullet.pierce < 0) {
            bullet.ttl = 0;
            break;
          }
        }
      }
    } else if (
      distancePointToSegmentXZ(
        player.group.position.x,
        player.group.position.z,
        bullet.lastPosition.x,
        bullet.lastPosition.z,
        bullet.mesh.position.x,
        bullet.mesh.position.z,
      ) <= player.radius + bullet.radius
    ) {
      damagePlayer(bullet.damage, {
        knockbackForce: bullet.knockbackForce,
        sourceX: bullet.lastPosition.x,
        sourceZ: bullet.lastPosition.z,
        directionX: bullet.velocity.x,
        directionZ: bullet.velocity.z,
      });
      bullet.ttl = 0;
    } else {
      for (const ally of allies) {
        if (
          distancePointToSegmentXZ(
            ally.group.position.x,
            ally.group.position.z,
            bullet.lastPosition.x,
            bullet.lastPosition.z,
            bullet.mesh.position.x,
            bullet.mesh.position.z,
          ) <= ally.radius + bullet.radius
        ) {
          damageAlly(ally, bullet.damage, {
            knockbackForce: bullet.knockbackForce,
            sourceX: bullet.lastPosition.x,
            sourceZ: bullet.lastPosition.z,
            directionX: bullet.velocity.x,
            directionZ: bullet.velocity.z,
          });
          bullet.ttl = 0;
          break;
        }
      }
    }
  }

  bullets = bullets.filter((bullet) => {
    const alive = bullet.ttl > 0 && Math.abs(bullet.mesh.position.x) < 90 && Math.abs(bullet.mesh.position.z) < 70;
    if (!alive) projectileRoot.remove(bullet.mesh);
    return alive;
  });
}

function blastDamage(x, z, radius, damage, color) {
  makeRing(x, z, radius, color, 0.45);
  for (const enemy of enemies) {
    const d = distXZ(x, z, enemy.group.position.x, enemy.group.position.z);
    if (d <= radius + enemy.radius) {
      const falloff = clamp(1 - d / (radius + enemy.radius + 1), 0.12, 1);
      damageEnemy(enemy, damage * falloff, {
        knockbackForce: 0.42 * falloff,
        sourceX: x,
        sourceZ: z,
      });
    }
  }
}

function updateHazards(dt) {
  for (const hazard of hazards) {
    hazard.delay -= dt;
    hazard.ttl -= dt;
    hazard.mesh.material.opacity = hazard.delay > 0 ? 0.2 + Math.sin(game.elapsed * 18) * 0.08 : 0.55;
    hazard.mesh.scale.setScalar(hazard.delay > 0 ? 1 - hazard.delay * 0.08 : 1 + Math.sin(game.elapsed * 15) * 0.05);
    if (!hazard.done && hazard.delay <= 0) {
      hazard.done = true;
      makeParticleBurst(hazard.x, 0.6, hazard.z, hazard.color, 28, 14);
      makeRing(hazard.x, hazard.z, hazard.radius, hazard.color, 0.5);
      game.shake = Math.max(game.shake, 0.55);
      if (distXZ(player.group.position.x, player.group.position.z, hazard.x, hazard.z) < hazard.radius + player.radius) {
        damagePlayer(hazard.damage, {
          knockbackForce: 0.36,
          sourceX: hazard.x,
          sourceZ: hazard.z,
        });
      }
    }
  }
  hazards = hazards.filter((hazard) => {
    const alive = hazard.ttl > 0;
    if (!alive) effectRoot.remove(hazard.mesh);
    return alive;
  });
}

function updateDecoys(dt) {
  for (const decoy of decoys) {
    decoy.ttl -= dt;
    decoy.group.rotation.y += dt * 1.8;
    decoy.group.position.y = Math.sin(game.elapsed * 8) * 0.12;
  }
  decoys = decoys.filter((decoy) => {
    const alive = decoy.ttl > 0;
    if (!alive) dynamicRoot.remove(decoy.group);
    return alive;
  });
}

function updateEffects(dt) {
  for (const effect of effects) {
    effect.ttl -= dt;
    if (effect.velocity) {
      effect.mesh.position.addScaledVector(effect.velocity, dt);
      if (effect.gravity) effect.velocity.y -= 20 * dt;
    }
    if (effect.expand) {
      const s = 1 + (1 - effect.ttl / effect.maxTtl) * effect.expand;
      effect.mesh.scale.setScalar(s);
    }
    if (effect.mesh.material) effect.mesh.material.opacity = clamp(effect.ttl / effect.maxTtl, 0, 1);
  }
  effects = effects.filter((effect) => {
    const alive = effect.ttl > 0;
    if (!alive) effectRoot.remove(effect.mesh);
    return alive;
  });
}

function damageEnemy(enemy, amount, options = {}) {
  const damageOptions = normalizeDamageOptions(options);
  let final = Math.max(1, amount);
  if (enemy.marked > 0) final *= 1.3;
  if (enemy.armorBroken > 0) final *= 1.18;
  final = armoredDamage(enemy, final, damageOptions);
  if (damageOptions.knockbackForce) {
    applyKnockback(enemy, damageOptions.sourceX ?? player.group.position.x, damageOptions.sourceZ ?? player.group.position.z, damageOptions.knockbackForce, {
      directionX: damageOptions.directionX,
      directionZ: damageOptions.directionZ,
      stun: damageOptions.stun,
    });
  }

  enemy.hp -= final;
  player.core = clamp(player.core + final * 0.035, 0, 100);
  if (enemy.marked > 0) makeRing(enemy.group.position.x, enemy.group.position.z, enemy.radius + 0.7, 0x42d6b5, 0.2);

  if (enemy.hp <= 0) {
    const ep = enemy.group.position;
    game.score += enemy.spec.score || 30;
    player.core = clamp(player.core + (enemy.typeKey === "boss" ? 45 : 8), 0, 100);
    player.en = clamp(player.en + 7, 0, player.maxEn);
    makeParticleBurst(ep.x, enemy.typeKey === "boss" ? 3 : 1.6, ep.z, enemy.typeKey === "boss" ? 0xd94a38 : enemy.spec.color, enemy.typeKey === "boss" ? 100 : 24, enemy.typeKey === "boss" ? 22 : 10);
    if (enemy.typeKey === "boss") {
      feed("COLOSSUS", "中枢反応消失");
      endGame(true);
    }
  }
}

function damagePlayer(amount, options = {}) {
  if (player.invuln > 0) return;
  const damageOptions = normalizeDamageOptions(options);
  let final = amount;
  if (player.shield > 0) final *= player.unit.key === "IRON WALL" ? 0.34 : 0.52;
  final = armoredDamage(player, final, damageOptions);
  if (player.stealth > 0 && Math.random() < 0.45) return;
  player.hp -= final;
  if (damageOptions.knockbackForce) {
    applyKnockback(player, damageOptions.sourceX ?? player.group.position.x, damageOptions.sourceZ ?? player.group.position.z, damageOptions.knockbackForce, {
      directionX: damageOptions.directionX,
      directionZ: damageOptions.directionZ,
    });
  }
  player.invuln = 0.18;
  game.shake = Math.max(game.shake, 0.45);
  if (player.counter > 0) {
    const target = getNearestEnemy(34);
    if (target) {
      const angle = angleXZ(player.group.position, target.group.position);
      makeProjectile("player", new THREE.Vector3(player.group.position.x, 3.2, player.group.position.z), angle, 82, final * 3.2, 0.2, 0xe1a743, {
        ttl: 0.7,
        pierce: 1,
        rail: true,
        knockbackForce: 0.45,
      });
    }
  }
  if (player.hp <= 0) {
    if (game.ruleset === "linebreak") respawnPlayer();
    else endGame(false);
  }
}

function damageAlly(ally, amount, options = {}) {
  const damageOptions = normalizeDamageOptions(options);
  const final = armoredDamage(ally, amount, damageOptions);
  ally.hp -= final;
  if (damageOptions.knockbackForce) {
    applyKnockback(ally, damageOptions.sourceX ?? ally.group.position.x, damageOptions.sourceZ ?? ally.group.position.z, damageOptions.knockbackForce, {
      directionX: damageOptions.directionX,
      directionZ: damageOptions.directionZ,
    });
  }
  return final;
}

function respawnPlayer() {
  player.hp = player.maxHp;
  player.en = player.maxEn;
  player.invuln = 2.2;
  player.group.position.set(0, 0, 32);
  player.group.rotation.y = Math.PI;
  cameraRig.yaw = Math.PI;
  cameraRig.pitch = -0.04;
  game.frontline = clamp(game.frontline - 4, -100, 100);
  feed("RESPAWN", "forward sortie / 12s MVP compression");
  makeRing(0, 32, 7, player.unit.color, 0.55);
}

function countUnitsInPoint(point) {
  let friendly = distXZ(player.group.position.x, player.group.position.z, point.position.x, point.position.z) <= point.radius ? 1 : 0;
  let hostile = 0;
  for (const ally of allies) {
    if (distXZ(ally.group.position.x, ally.group.position.z, point.position.x, point.position.z) <= point.radius) friendly += 1;
  }
  for (const enemy of enemies) {
    if (enemy.typeKey !== "boss" && distXZ(enemy.group.position.x, enemy.group.position.z, point.position.x, point.position.z) <= point.radius) hostile += 1;
  }
  return { friendly, hostile };
}

function maintainLinebreakArmies() {
  const laneXs = [-22, 0, 22];
  while (allies.length < 15) {
    const lane = allies.length % laneXs.length;
    const unitIndex = [4, 3, 0, 1, 2, 5][allies.length % 6];
    spawnAllyBot(unitIndex, laneXs[lane] + rand(-4, 4), 20 + rand(-3, 3), lane);
  }
  const livingEnemies = enemies.filter((enemy) => enemy.typeKey !== "boss").length;
  const enemyKeys = ["rusher", "spitter", "guardian", "hunter", "observer", "crusher"];
  for (let i = livingEnemies; i < 16; i += 1) {
    const lane = i % laneXs.length;
    const enemy = spawnEnemy(enemyKeys[i % enemyKeys.length], laneXs[lane] + rand(-4, 4), -34 + rand(-3, 3));
    enemy.lane = lane;
    enemy.speed *= 0.86;
  }
}

function updateLinebreak(dt) {
  maintainLinebreakArmies();
  let pointAdvantage = 0;
  let frontFriendly = 1;
  let frontHostile = 0;

  for (const point of linebreakPoints) {
    const counts = countUnitsInPoint(point);
    const friendlyPower = Math.min(counts.friendly, 6);
    const hostilePower = Math.min(counts.hostile, 6);
    point.capture = clamp(point.capture + (friendlyPower - hostilePower) * 6 * dt, -100, 100);
    point.owner = point.capture > 24 ? 1 : point.capture < -24 ? -1 : 0;
    pointAdvantage += point.owner;
    frontFriendly += counts.friendly;
    frontHostile += counts.hostile;
  }

  const peopleDelta = clamp(frontFriendly - frontHostile, -6, 6);
  const direction = pointAdvantage !== 0 ? Math.sign(pointAdvantage) : Math.sign(peopleDelta);
  const push = direction * 0.4 + pointAdvantage * 0.8 + peopleDelta * 0.08;
  game.frontline = clamp(game.frontline + push * dt, -100, 100);
  game.colossusGauge = clamp(game.colossusGauge + Math.max(0, push) * 0.2 * dt + linebreakPoints.filter((point) => point.owner > 0).length * 0.18 * dt, 0, 100);
  game.score += Math.max(0, push) * dt * 6 + linebreakPoints.filter((point) => point.owner > 0).length * dt;

  updateObjectiveVisuals();
  const frontLine = scene.getObjectByName("frontline-marker");
  if (frontLine) {
    frontLine.position.z = clamp(game.frontline * -0.32, -34, 34);
  }

  if (game.frontline >= 100) endGame(true);
  if (game.frontline <= -100) endGame(false);
}

function updateWave(dt) {
  if (game.mode !== "playing") return;
  if (game.ruleset === "linebreak") {
    updateLinebreak(dt);
    return;
  }
  if (enemies.length === 0 && game.clearTimer <= 0) {
    if (game.wave >= 5) {
      endGame(true);
      return;
    }
    game.clearTimer = 2.1;
    feed("ADAPTIVE WAR", "敵戦闘ログを検知");
    alert(`WAVE ${game.wave} CLEAR`);
  }
  if (game.clearTimer > 0) {
    game.clearTimer -= dt;
    if (game.clearTimer <= 0) {
      game.wave += 1;
      game.evolution += 1;
      player.hp = clamp(player.hp + player.maxHp * 0.28, 0, player.maxHp);
      player.en = player.maxEn;
      player.core = clamp(player.core + 22, 0, 100);
      spawnWave();
    }
  }
}

function updateCamera(dt, snap = false) {
  let desired;
  let look;
  if (game.mode === "menu") {
    desired = tmpVec.set(18 + Math.sin(game.elapsed * 0.18) * 8, 17, 28);
    look = tmpVec2.set(0, 2.5, 0);
    if (player) player.group.rotation.y += dt * 0.35;
  } else {
    const p = player.group.position;
    const forwardX = Math.sin(cameraRig.yaw);
    const forwardZ = Math.cos(cameraRig.yaw);
    const rightX = Math.cos(cameraRig.yaw);
    const rightZ = -Math.sin(cameraRig.yaw);
    const mobile = window.innerWidth < 700;
    const closeThreat = getNearestEnemy(9);
    const closeAmount = closeThreat ? clamp(1 - dist2(player.group, closeThreat.group) / 9, 0, 1) : 0;
    const frameScale = clamp((player.radius - 1.25) / 0.95, 0, 1);
    const distance = (mobile ? cameraRig.distance + 4.8 : cameraRig.distance) + frameScale * (mobile ? 1.8 : 1.25) + closeAmount * 0.9;
    const shoulder = (cameraRig.shoulder + frameScale * 0.85) * (mobile ? 0.78 : 1);
    const height = (mobile ? cameraRig.height + 1.15 : cameraRig.height) + frameScale * 0.45 + closeAmount * 0.45;
    desired = tmpVec.set(
      p.x - forwardX * distance + rightX * shoulder,
      p.y + height - Math.sin(cameraRig.pitch) * 1.15,
      p.z - forwardZ * distance + rightZ * shoulder,
    );
    if (game.shake > 0) {
      desired.x += rand(-game.shake, game.shake);
      desired.y += rand(-game.shake, game.shake) * 0.55;
      desired.z += rand(-game.shake, game.shake);
    }
    if (game.lockTarget && game.lockTarget.hp > 0) {
      const target = game.lockTarget.group.position;
      look = cameraLookPoint.set(target.x + rightX * cameraRig.lookShoulder * 0.25, target.y + (game.lockTarget.typeKey === "boss" ? 3.2 : 1.8), target.z + rightZ * cameraRig.lookShoulder * 0.25);
    } else {
      const lookShoulder = mobile ? cameraRig.lookShoulder * 0.5 : cameraRig.lookShoulder;
      const lookAhead = mobile ? cameraRig.lookAhead * 0.78 : cameraRig.lookAhead;
      look = cameraLookPoint.set(
        p.x + forwardX * lookAhead + rightX * lookShoulder,
        p.y + cameraRig.lookHeight + Math.sin(cameraRig.pitch) * 9.5,
        p.z + forwardZ * lookAhead + rightZ * lookShoulder,
      );
    }
  }
  if (snap) camera.position.copy(desired);
  else camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
  camera.lookAt(look);
  game.shake = Math.max(0, game.shake - dt * 1.4);
}

function updateMouseAim() {
  updateReticlePosition();
  if (game.mode === "playing") {
    if (game.lockTarget) {
      aimPoint.copy(game.lockTarget.group.position);
      aimPoint.y = game.lockTarget.typeKey === "boss" ? 3.2 : 1.8;
      return;
    }
    syncAimRayFromReticle();
    const rayTarget = getEnemyUnderAimRay();
    if (rayTarget) {
      aimPoint.copy(rayTarget.group.position);
      aimPoint.y = rayTarget.typeKey === "boss" ? 3.2 : 1.8;
      return;
    }
    if (!raycaster.ray.intersectPlane(groundPlane, aimPoint)) {
      aimPoint.copy(raycaster.ray.origin).addScaledVector(raycaster.ray.direction, 120);
    }
    aimPoint.x = clamp(aimPoint.x, -bounds.x, bounds.x);
    aimPoint.z = clamp(aimPoint.z, -bounds.z, bounds.z);
    return;
  }
  raycaster.setFromCamera(mouse, camera);
  raycaster.ray.intersectPlane(groundPlane, aimPoint);
  aimPoint.x = clamp(aimPoint.x, -bounds.x, bounds.x);
  aimPoint.z = clamp(aimPoint.z, -bounds.z, bounds.z);
}

function getEnemyUnderAimRay(maxDistance = 140) {
  let best = null;
  let bestDistance = maxDistance;
  const ray = raycaster.ray;
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    aimRayCenter.set(enemy.group.position.x, enemy.typeKey === "boss" ? 3.2 : 1.8, enemy.group.position.z);
    aimRayDelta.subVectors(aimRayCenter, ray.origin);
    const distanceAlongRay = aimRayDelta.dot(ray.direction);
    if (distanceAlongRay < 0 || distanceAlongRay > maxDistance) continue;
    aimRayClosest.copy(ray.origin).addScaledVector(ray.direction, distanceAlongRay);
    const aimMiss = aimRayClosest.distanceTo(aimRayCenter);
    if (aimMiss <= enemy.radius + 0.9 && distanceAlongRay < bestDistance) {
      best = enemy;
      bestDistance = distanceAlongRay;
    }
  }
  return best;
}

function updateHud() {
  const unit = units[game.selected];
  const abilityA = getAbilitySpec(unit, "A");
  const abilityB = getAbilitySpec(unit, "B");
  const abilityC = getAbilitySpec(unit, "C");
  const abilityD = getAbilitySpec(unit, "D");
  els.unitName.textContent = unit.key;
  els.unitRole.textContent = `${unit.className} / ${unit.role}`;
  els.abilityAName.textContent = abilityA ? abilityA.name : "-";
  els.abilityBName.textContent = abilityB ? abilityB.name : "-";
  els.abilityCName.textContent = abilityC ? abilityC.name : "-";
  els.abilityDName.textContent = abilityD ? abilityD.name : "-";
  els.wave.textContent = game.ruleset === "linebreak" ? "LINEBREAK" : `WAVE ${game.wave}`;
  els.score.textContent = `SALVAGE ${Math.round(game.score)}`;
  if (els.frontlineFill && els.frontlineValue) {
    const percent = (game.frontline + 100) / 2;
    els.frontlineFill.style.width = `${clamp(percent, 0, 100)}%`;
    els.frontlineFill.classList.toggle("is-enemy", game.frontline < -1);
    els.frontlineFill.classList.toggle("is-ally", game.frontline > 1);
    els.frontlineValue.textContent = `${game.frontline >= 0 ? "+" : ""}${Math.round(game.frontline)}`;
    els.allyCount.textContent = `${allies.length + 1}/16`;
    els.enemyCount.textContent = `${enemies.filter((enemy) => enemy.typeKey !== "boss").length}/16`;
    for (const pointEl of els.pointReadouts) {
      const point = linebreakPoints.find((item) => item.id === pointEl.dataset.point);
      if (!point) continue;
      pointEl.classList.toggle("is-ally", point.owner > 0);
      pointEl.classList.toggle("is-enemy", point.owner < 0);
      pointEl.classList.toggle("is-neutral", point.owner === 0);
      pointEl.querySelector("b").textContent = `${Math.round(Math.abs(point.capture))}%`;
    }
  }
  if (player) {
    els.hpMeter.style.width = `${clamp((player.hp / player.maxHp) * 100, 0, 100)}%`;
    els.enMeter.style.width = `${clamp((player.en / player.maxEn) * 100, 0, 100)}%`;
    els.coreMeter.style.width = `${clamp(player.core, 0, 100)}%`;
    updateAbilityButton(els.abilityA, els.abilityACost, player.cooldownA, canPayAbility(abilityA), abilityReadyText(abilityA), !!abilityA);
    updateAbilityButton(els.abilityB, els.abilityBCost, player.cooldownB, canPayAbility(abilityB), abilityReadyText(abilityB), !!abilityB);
    updateAbilityButton(els.abilityC, els.abilityCCost, player.cooldownC, canPayAbility(abilityC), abilityReadyText(abilityC), !!abilityC);
    updateAbilityButton(els.abilityD, els.abilityDCost, player.cooldownD, canPayAbility(abilityD), abilityReadyText(abilityD), !!abilityD);
  }

  const boss = enemies.find((enemy) => enemy.typeKey === "boss");
  if (boss) {
    els.bossMeter.style.width = `${clamp((boss.hp / boss.maxHp) * 100, 0, 100)}%`;
    els.bossPhase.textContent = `PHASE ${boss.phase} / CORE ${Math.max(0, Math.round((boss.hp / boss.maxHp) * 100))}%`;
  } else if (game.ruleset === "linebreak") {
    els.bossMeter.style.width = `${clamp(game.colossusGauge, 0, 100)}%`;
    els.bossPhase.textContent = game.colossusGauge >= 100 ? "COLOSSUS READY" : `COLOSSUS ${Math.round(game.colossusGauge)}%`;
  } else {
    els.bossMeter.style.width = "0%";
    els.bossPhase.textContent = game.wave < 5 ? "地下ノイズのみ検出" : "反応消失";
  }
  if (els.reticle && els.lockReadout) {
    const locked = !!game.lockTarget;
    els.reticle.classList.toggle("is-locked", locked);
    els.reticle.classList.toggle("is-searching", game.lockOn && !locked);
    els.lockReadout.textContent = locked ? `LOCK ${game.lockTarget.spec.name}` : game.lockOn ? "SEARCH" : "FREE AIM";
  }
}

function abilityResource(spec) {
  if (!spec) return "none";
  return spec.resource || (spec.key === "E" ? "core" : "en");
}

function canPayAbility(spec) {
  if (!spec) return false;
  const resource = abilityResource(spec);
  if (resource === "en") return player.en >= spec.cost;
  if (resource === "core") return player.core >= spec.cost;
  return true;
}

function abilityReadyText(spec) {
  if (!spec) return "LOCKED";
  const resource = abilityResource(spec);
  if (resource === "en") return `${spec.cost} EN`;
  if (resource === "core") return `${spec.cost} CORE`;
  return "READY";
}

function updateAbilityButton(button, costEl, cooldown, ready, readyText, available = true) {
  if (!button || !costEl) return;
  const cooling = cooldown > 0 || !ready || !available;
  button.classList.toggle("is-cooling", cooling);
  button.disabled = !available;
  costEl.textContent = !available ? "LOCKED" : cooldown > 0 ? `${cooldown.toFixed(1)}s` : ready ? readyText : "WAIT";
}

function renderRoster() {
  els.roster.innerHTML = units
    .map(
      (unit, index) => `<button type="button" data-unit="${index}" class="${index === game.selected ? "is-selected" : ""}">
        <strong>${unit.key}</strong><span>${unit.className} / ${unit.role}</span>
      </button>`,
    )
    .join("");
  for (const button of els.roster.querySelectorAll("button")) {
    button.addEventListener("click", () => selectUnit(Number(button.dataset.unit)));
  }
}

function animate() {
  const now = performance.now();
  const dt = Math.min((now - lastFrameTime) / 1000, 0.033);
  lastFrameTime = now;
  game.elapsed += dt;
  game.fpsClock += dt;
  game.fpsFrames += 1;
  if (game.fpsClock >= 0.5) {
    game.fps = Math.round(game.fpsFrames / game.fpsClock);
    game.fpsClock = 0;
    game.fpsFrames = 0;
    els.fps.textContent = `${game.fps} FPS`;
  }

  updateMouseAim();
  if (game.mode === "playing") {
    updatePlayer(dt);
    updateAllies(dt);
    updateDecoys(dt);
    updateEnemies(dt);
    updateBullets(dt);
    updateHazards(dt);
    updateEffects(dt);
    updateShieldWalls(dt);
    updateWave(dt);
    updateHud();
  } else {
    updateEffects(dt);
  }

  if (game.alertTimer > 0) {
    game.alertTimer -= dt;
    if (game.alertTimer <= 0) els.centerAlert.classList.add("is-hidden");
  }

  for (const enemy of enemies) {
    if (enemy.marked > 0) enemy.group.scale.setScalar(1 + Math.sin(game.elapsed * 10) * 0.025);
    else enemy.group.scale.lerp(tmpVec.set(1, 1, 1), 0.2);
  }

  updateCamera(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  if (isPointerLocked()) centerAimCursor();
  else updateReticlePosition();
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", (event) => {
  if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight", "Space", "KeyQ", "KeyE", "KeyF", "KeyX", "KeyR", "ShiftLeft", "ShiftRight"].includes(event.code)) {
    event.preventDefault();
  }
  keys.add(event.code);
  if (event.code === "KeyQ") useAbility("A");
  if (event.code === "KeyE") useAbility("B");
  if (event.code === "KeyF") useAbility("C");
  if (event.code === "KeyX") useAbility("D");
  if (event.code === "KeyR" && game.mode === "playing") game.lockOn = !game.lockOn;
  if (event.code === "Escape" && game.mode === "playing") {
    game.mode = "menu";
    els.menu.classList.remove("is-hidden");
    setPlayingCursorState(false);
  }
});
window.addEventListener("keyup", (event) => keys.delete(event.code));
window.addEventListener("pointermove", (event) => {
  if (game.mode === "playing" && isPointerLocked()) syncMouseScreen(window.innerWidth / 2, window.innerHeight / 2);
  else syncMouseScreen(event.clientX, event.clientY);
  mouse.active = true;
  if (game.mode === "playing") {
    const sensitivity = cameraRig.sensitivity * (event.pointerType === "touch" ? 0.45 : 1);
    cameraRig.yaw -= event.movementX * sensitivity;
    cameraRig.pitch = clamp(cameraRig.pitch - event.movementY * sensitivity * 0.8, -0.36, 0.26);
  }
  updateReticlePosition();
});
window.addEventListener("pointerdown", (event) => {
  mouse.active = true;
  if (event.target.closest("button")) return;
  if (event.button === 2) {
    event.preventDefault();
    if (game.mode === "playing") game.lockOn = !game.lockOn;
    return;
  }
  if (game.mode === "playing") requestAimPointerLock();
  if (event.button === 0) mouse.fire = true;
});
window.addEventListener("pointerup", (event) => {
  if (event.button === 0) mouse.fire = false;
});
document.addEventListener("pointerlockchange", () => {
  if (isPointerLocked()) centerAimCursor();
  else updateReticlePosition();
});
window.addEventListener("contextmenu", (event) => event.preventDefault());
window.addEventListener("blur", () => {
  keys.clear();
  mouse.fire = false;
});

els.deploy.addEventListener("click", startGame);
els.retry.addEventListener("click", startGame);
els.abilityA.addEventListener("click", () => useAbility("A"));
els.abilityB.addEventListener("click", () => useAbility("B"));
els.abilityC.addEventListener("click", () => useAbility("C"));
els.abilityD.addEventListener("click", () => useAbility("D"));
els.fullscreen.addEventListener("click", () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
});

setupScene();
resize();
renderRoster();
resetLinebreakState();
player = createPlayer();
updateHud();
feed("SYSTEM", "配信用3Dビルド待機");
requestAnimationFrame(animate);
