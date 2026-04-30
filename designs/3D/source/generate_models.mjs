import { mkdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

globalThis.FileReader ??= class {
  readAsDataURL(blob) {
    blob.arrayBuffer().then((arrayBuffer) => {
      const mime = blob.type || 'application/octet-stream';
      this.result = `data:${mime};base64,${Buffer.from(arrayBuffer).toString('base64')}`;
      this.onloadend?.();
    }).catch((error) => this.onerror?.(error));
  }

  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((arrayBuffer) => {
      this.result = arrayBuffer;
      this.onloadend?.();
    }).catch((error) => this.onerror?.(error));
  }
};

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '../../..');
const outputDir = path.join(projectRoot, 'designs', '3D', 'models');
const manifestPath = path.join(projectRoot, 'designs', '3D', 'manifest.json');

const THREE = await importModule(
  'three',
  'file:///E:/Codex/IRON%20REBELLIION/node_modules/three/build/three.module.js',
);
const { GLTFExporter } = await importModule(
  'three/examples/jsm/exporters/GLTFExporter.js',
  'file:///E:/Codex/IRON%20REBELLIION/node_modules/three/examples/jsm/exporters/GLTFExporter.js',
);

const DEG = Math.PI / 180;

const materialSpecs = {
  armorWhite: { color: 0xd8d5ca, roughness: 0.46, metalness: 0.45 },
  armorWhiteClean: { color: 0xe4e0d2, roughness: 0.42, metalness: 0.48 },
  armorGray: { color: 0x9ea0a0, roughness: 0.48, metalness: 0.55 },
  wornEdge: { color: 0xf0eadc, roughness: 0.52, metalness: 0.38 },
  darkScuff: { color: 0x2b2d2c, roughness: 0.62, metalness: 0.32 },
  rubberCable: { color: 0x050607, roughness: 0.5, metalness: 0.55 },
  warningAmber: { color: 0xffb447, emissive: 0xff8a24, emissiveIntensity: 1.15, roughness: 0.28, metalness: 0.18 },
  gunmetal: { color: 0x15191c, roughness: 0.36, metalness: 0.82 },
  blackJoint: { color: 0x07090a, roughness: 0.38, metalness: 0.86 },
  redMark: { color: 0xb64032, roughness: 0.5, metalness: 0.35 },
  cyanGlass: { color: 0x38c7d8, emissive: 0x38c7d8, emissiveIntensity: 2.2, roughness: 0.18, metalness: 0.1 },
  amberGlow: { color: 0xe1a743, emissive: 0xe1a743, emissiveIntensity: 1.9, roughness: 0.22, metalness: 0.2 },
  violetLight: { color: 0x8a6cff, emissive: 0x8a6cff, emissiveIntensity: 1.5, roughness: 0.2, metalness: 0.1 },
  redHeat: { color: 0xff4d32, emissive: 0xff2b18, emissiveIntensity: 1.6, roughness: 0.28, metalness: 0.2 },
  shieldAmber: {
    color: 0xe1a743,
    emissive: 0xe1a743,
    emissiveIntensity: 0.8,
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: 0.32,
    side: 'DoubleSide',
  },
  smokedMembrane: {
    color: 0x1f2a2d,
    emissive: 0x0a4048,
    emissiveIntensity: 0.55,
    roughness: 0.24,
    metalness: 0.15,
    transparent: true,
    opacity: 0.48,
    side: 'DoubleSide',
  },
  collisionHint: {
    color: 0x42d8ff,
    emissive: 0x155666,
    emissiveIntensity: 0.25,
    roughness: 0.8,
    metalness: 0.0,
    transparent: true,
    opacity: 0.12,
    wireframe: true,
  },
};

const characterSpecs = [
  {
    id: 'lmr_wraith',
    displayName: 'WRAITH',
    className: 'LMR',
    modelRef: 'ir-wraith-dedicated-v3-production-blockout',
    designSheet: 'designs/charactor/lmr_wraith/lmr_wraith_three_view_weapon_sheet.png',
    body: { profile: 'lmr', height: 3.35, shoulder: 0.78, chest: [0.62, 0.68, 0.36], pelvis: [0.42, 0.28, 0.3], leg: 1.32, arm: 0.95 },
    weapons: [
      { id: 'pulse_rifle', role: 'primary', mount: 'right_hand', gameplay: { damage: 8, fireRate: 8.3, range: 64 } },
      { id: 'emergency_knife', role: 'secondary', mount: 'left_forearm', gameplay: { damage: 48, fireRate: 1.4, range: 2.6 } },
    ],
    palette: ['dark inner frame', 'minimal off-white armor', 'cyan EW sensors', 'low red warning marks'],
    build(root, mats) {
      const body = addHumanoid(root, mats, this.body, { lean: -4 * DEG, shoulderAngle: -8 * DEG });
      addBox(body.head, 'spear_head_cowl', [0.32, 0.18, 0.5], [0, 0.02, 0.05], mats.armorWhite, [10 * DEG, 0, 0]);
      addCylinder(body.torso, 'exposed_spine_stack', 0.055, 0.88, [0, 0.02, -0.26], mats.blackJoint, 'y', [0, 0, 0], 16);
      addSensor(body.torso, 'primary_chest_ew_core', [0, 0.1, 0.21], 0.105, mats.cyanGlass);
      for (const side of [-1, 1]) {
        addPanel(root, side < 0 ? 'ew_membrane_left_outer' : 'ew_membrane_right_outer', [0.54, 1.82, 0.022], [side * 0.52, 1.35, -0.42], mats.smokedMembrane, [0, side * 14 * DEG, side * 9 * DEG]);
        addPanel(root, side < 0 ? 'ew_membrane_left_inner' : 'ew_membrane_right_inner', [0.42, 1.48, 0.018], [side * 0.28, 1.32, -0.5], mats.smokedMembrane, [0, side * 6 * DEG, side * 4 * DEG]);
        addCylinder(root, side < 0 ? 'membrane_cyan_trace_left' : 'membrane_cyan_trace_right', 0.012, 1.42, [side * 0.46, 1.34, -0.405], mats.cyanGlass, 'y', [0, 0, side * 9 * DEG], 8);
        addBladeFin(root, side < 0 ? 'forearm_knife_stowed_left' : 'forearm_knife_stowed_right', [side * 0.58, 1.56, 0.03], side, mats.gunmetal, mats.armorWhite);
      }
      addRifle(root, 'pulse_rifle_right_hand', [0.68, 1.15, 0.36], 0.96, mats, { slim: true, cyan: true });
      addKnife(root, 'emergency_knife_left_forearm', [-0.66, 1.22, 0.25], 0.56, mats);
      addSocket(root, 'socket_muzzle_primary', [0.68, 1.13, 0.92], { weapon: 'pulse_rifle' });
      addSocket(root, 'socket_ew_pulse_origin', [0, 1.82, 0.25], { vfx: 'cyan_jamming_ring' });
      addCollisionHints(root, 'LMR_SMALL', [0, 1.35, 0], [0.82, 2.75, 0.72], mats);
    },
  },
  {
    id: 'lmr_sprinter',
    displayName: 'SPRINTER',
    className: 'LMR',
    modelRef: 'ir-sprinter-production-blockout',
    designSheet: 'designs/charactor/lmr_sprinter/lmr_sprinter_three_view_weapon_sheet.png',
    body: { profile: 'lmr', height: 3.18, shoulder: 0.86, chest: [0.68, 0.62, 0.34], pelvis: [0.45, 0.28, 0.28], leg: 1.34, arm: 0.86 },
    weapons: [
      { id: 'burst_smg', role: 'primary', mount: 'right_forearm', gameplay: { damage: 6, fireRate: 12.5, range: 48 } },
      { id: 'dash_blade', role: 'secondary', mount: 'left_forearm', gameplay: { damage: 72, fireRate: 1.2, range: 3.2 } },
    ],
    palette: ['white/gunmetal armor', 'red racing marks', 'amber booster heat', 'cyan visor'],
    build(root, mats) {
      const body = addHumanoid(root, mats, this.body, { lean: -2 * DEG, shoulderAngle: -12 * DEG });
      addSensor(body.head, 'visor_cyan_split', [0, 0.03, 0.21], 0.075, mats.cyanGlass, [1.9, 0.32, 0.08]);
      for (const side of [-1, 1]) {
        addBox(root, side < 0 ? 'swept_shoulder_fin_left' : 'swept_shoulder_fin_right', [0.18, 0.42, 0.72], [side * 0.58, 2.45, -0.08], mats.armorWhite, [12 * DEG, side * 22 * DEG, side * 18 * DEG]);
        addCylinder(root, side < 0 ? 'calf_booster_left_upper' : 'calf_booster_right_upper', 0.095, 0.36, [side * 0.25, 0.76, -0.22], mats.gunmetal, 'z', [0, 0, 0], 18);
        addCylinder(root, side < 0 ? 'calf_booster_left_nozzle' : 'calf_booster_right_nozzle', 0.078, 0.12, [side * 0.25, 0.76, -0.43], mats.amberGlow, 'z', [0, 0, 0], 18);
        addBox(root, side < 0 ? 'heel_fin_left' : 'heel_fin_right', [0.16, 0.08, 0.54], [side * 0.22, 0.11, -0.22], mats.redMark, [0, side * 9 * DEG, 0]);
      }
      addRifle(root, 'burst_smg_right_forearm', [0.66, 1.22, 0.3], 0.72, mats, { short: true, amber: true });
      addKnife(root, 'dash_blade_left_forearm', [-0.64, 1.2, 0.28], 0.78, mats);
      addSocket(root, 'socket_muzzle_primary', [0.66, 1.2, 0.72], { weapon: 'burst_smg' });
      addSocket(root, 'socket_booster_left', [-0.25, 0.76, -0.52], { vfx: 'amber_boost_flare' });
      addSocket(root, 'socket_booster_right', [0.25, 0.76, -0.52], { vfx: 'amber_boost_flare' });
      addCollisionHints(root, 'LMR_SMALL', [0, 1.32, 0], [0.88, 2.62, 0.68], mats);
    },
  },
  {
    id: 'lmr_scout_eye',
    displayName: 'SCOUT-EYE',
    className: 'LMR',
    modelRef: 'ir-scout-eye-production-blockout',
    designSheet: 'designs/charactor/lmr_scout_eye/lmr_scout_eye_three_view_weapon_sheet.png',
    body: { profile: 'lmr', height: 3.0, shoulder: 0.98, chest: [0.78, 0.78, 0.42], pelvis: [0.48, 0.3, 0.32], leg: 1.08, arm: 0.82 },
    weapons: [
      { id: 'marker_carbine', role: 'primary', mount: 'right_hand', gameplay: { damage: 7, fireRate: 7.2, range: 72 } },
      { id: 'recon_drone', role: 'secondary', mount: 'shoulder_pod', gameplay: { damage: 0, fireRate: 0.5, range: 95 } },
    ],
    palette: ['off-white armor', 'large cyan optical core', 'violet calibration lights', 'gunmetal optics'],
    build(root, mats) {
      const body = addHumanoid(root, mats, this.body, { lean: 0, shoulderAngle: -4 * DEG });
      addCylinder(body.torso, 'large_chest_eye_outer_ring', 0.24, 0.045, [0, 0.08, 0.245], mats.gunmetal, 'z', [0, 0, 0], 32);
      addSensor(body.torso, 'large_chest_eye_emissive_core', [0, 0.08, 0.28], 0.18, mats.cyanGlass);
      for (const side of [-1, 1]) {
        addBox(root, side < 0 ? 'shoulder_sensor_pod_left' : 'shoulder_sensor_pod_right', [0.32, 0.28, 0.32], [side * 0.72, 2.42, 0.05], mats.armorWhite, [0, side * 5 * DEG, 0]);
        addSensor(root, side < 0 ? 'shoulder_sensor_lens_left' : 'shoulder_sensor_lens_right', [side * 0.72, 2.42, 0.23], 0.075, mats.cyanGlass);
        addSensor(root, side < 0 ? 'violet_wrist_calibrator_left' : 'violet_wrist_calibrator_right', [side * 0.58, 1.36, 0.16], 0.035, mats.violetLight);
      }
      addRifle(root, 'marker_carbine_right_hand', [0.64, 1.2, 0.34], 0.78, mats, { scope: true, cyan: true });
      addReconDrone(root, 'recon_drone_deployed_preview', [0.78, 1.02, 0.56], mats);
      addSocket(root, 'socket_muzzle_primary', [0.64, 1.18, 0.78], { weapon: 'marker_carbine' });
      addSocket(root, 'socket_scan_origin', [0, 1.86, 0.3], { vfx: 'wide_cyan_scan_pulse' });
      addCollisionHints(root, 'LMR_SMALL', [0, 1.32, 0], [1.0, 2.48, 0.76], mats);
    },
  },
  {
    id: 'mmr_lancer',
    displayName: 'LANCER',
    className: 'MMR',
    modelRef: 'ir-lancer-production-blockout',
    designSheet: 'designs/charactor/mmr_lancer/mmr_lancer_three_view_weapon_sheet.png',
    body: { profile: 'mmr', height: 3.34, shoulder: 1.12, chest: [0.9, 0.74, 0.5], pelvis: [0.58, 0.34, 0.36], leg: 1.18, arm: 0.94 },
    weapons: [
      { id: 'rail_lance', role: 'primary', mount: 'right_hand', gameplay: { damage: 14, fireRate: 4.7, range: 74 } },
      { id: 'counter_fire_shield', role: 'secondary', mount: 'left_arm', gameplay: { damage: 0, duration: 7, range: 0 } },
    ],
    palette: ['clean white armor', 'thin red marks', 'bright cyan rail core', 'functional assault shield'],
    build(root, mats) {
      const body = addHumanoid(root, mats, this.body, { lean: 0, shoulderAngle: -5 * DEG });
      addBox(body.rightShoulder, 'reinforced_right_shoulder_plate', [0.4, 0.28, 0.56], [0.07, 0.05, 0.03], mats.armorWhiteClean, [0, 0, -6 * DEG]);
      addRifle(root, 'rail_lance_right_hand_body_height', [0.76, 1.08, 0.36], 1.52, mats, { long: true, cyan: true });
      addCylinder(root, 'rail_lance_cyan_barrel_core', 0.026, 1.4, [0.76, 1.09, 0.78], mats.cyanGlass, 'z', [0, 0, 0], 12);
      addShield(root, 'assault_shield_left_arm', [-0.78, 1.42, 0.23], [0.38, 0.98, 0.12], mats, { redStripe: true });
      addSocket(root, 'socket_muzzle_primary', [0.76, 1.08, 1.2], { weapon: 'rail_lance' });
      addSocket(root, 'socket_counter_fire_edge', [-0.78, 1.45, 0.39], { vfx: 'cyan_counter_flash' });
      addCollisionHints(root, 'MMR_MED', [0, 1.42, 0], [1.14, 2.72, 0.82], mats);
    },
  },
  {
    id: 'hmr_iron_wall',
    displayName: 'IRON WALL',
    className: 'HMR',
    modelRef: 'ir-iron-wall-production-blockout',
    designSheet: 'designs/charactor/hmr_iron_wall/hmr_iron_wall_three_view_weapon_sheet.png',
    body: { profile: 'hmr', height: 3.28, shoulder: 1.48, chest: [1.18, 0.82, 0.62], pelvis: [0.78, 0.42, 0.48], leg: 1.02, arm: 0.96 },
    weapons: [
      { id: 'heavy_shield', role: 'primary', mount: 'left_arm', gameplay: { damage: 12, fireRate: 4, range: 56, knockbackForce: 0.55 } },
      { id: 'shock_pile', role: 'secondary', mount: 'right_arm', gameplay: { damage: 160, fireRate: 0.7, range: 5, knockbackForce: 1.0 } },
    ],
    palette: ['battered off-white armor', 'red shield panels', 'amber barrier emitters', 'broad gunmetal chassis'],
    build(root, mats) {
      const body = addHumanoid(root, mats, this.body, { lean: 0, shoulderAngle: -3 * DEG, heavy: true });
      addBox(body.torso, 'front_armor_skirt', [1.08, 0.5, 0.12], [0, -0.48, 0.29], mats.armorWhite, [4 * DEG, 0, 0]);
      addShield(root, 'heavy_shield_reusable_collision_mesh', [-0.86, 1.28, 0.34], [0.62, 1.72, 0.18], mats, { redStripe: true, amberEmitters: true });
      addCylinder(root, 'shock_pile_right_arm_driver', 0.115, 0.94, [0.86, 1.24, 0.36], mats.gunmetal, 'z', [0, 0, 0], 18);
      addCylinder(root, 'shock_pile_impact_tip', 0.075, 0.2, [0.86, 1.24, 0.92], mats.redHeat, 'z', [0, 0, 0], 16);
      addPanel(root, 'deployed_barrier_preview_plane', [1.08, 1.52, 0.018], [-1.02, 1.28, 0.52], mats.shieldAmber, [0, 0, 0]);
      addSocket(root, 'socket_shield_barrier_origin', [-1.02, 1.28, 0.58], { vfx: 'amber_shield_arc' });
      addSocket(root, 'socket_shock_pile_tip', [0.86, 1.24, 1.05], { weapon: 'shock_pile' });
      addCollisionHints(root, 'HMR_LARGE', [0, 1.34, 0], [1.52, 2.6, 1.02], mats);
    },
  },
  {
    id: 'hmr_siege_breaker',
    displayName: 'SIEGE BREAKER',
    className: 'HMR',
    modelRef: 'ir-siege-breaker-production-blockout',
    designSheet: 'designs/charactor/hmr_siege_breaker/hmr_siege_breaker_three_view_weapon_sheet.png',
    body: { profile: 'hmr', height: 3.48, shoulder: 1.32, chest: [1.0, 0.78, 0.54], pelvis: [0.66, 0.38, 0.42], leg: 1.18, arm: 0.9 },
    weapons: [
      { id: 'heavy_railgun', role: 'primary', mount: 'backpack', gameplay: { damage: 170, fireRate: 0.9, range: 120 } },
      { id: 'missile_pod', role: 'secondary', mount: 'shoulder_backpack', gameplay: { volleyCount: 7, damage: 34, blastRadius: 2.7 } },
    ],
    palette: ['gray-white armor', 'red barrel heat', 'cyan charge line', 'large black rail cannon'],
    build(root, mats) {
      const body = addHumanoid(root, mats, this.body, { lean: 1 * DEG, shoulderAngle: -4 * DEG, heavy: true });
      addBox(root, 'backpack_railgun_mount_block', [0.62, 0.58, 0.42], [0, 2.24, -0.38], mats.gunmetal, [0, 0, 0]);
      addCylinder(root, 'absurd_backpack_rail_cannon_upper_barrel', 0.105, 2.25, [0.17, 2.72, 0.15], mats.gunmetal, 'z', [-7 * DEG, 0, 0], 24);
      addCylinder(root, 'absurd_backpack_rail_cannon_lower_barrel', 0.085, 2.16, [-0.17, 2.58, 0.14], mats.gunmetal, 'z', [-7 * DEG, 0, 0], 24);
      addCylinder(root, 'railgun_cyan_charge_strip', 0.026, 2.05, [0, 2.66, 0.18], mats.cyanGlass, 'z', [-7 * DEG, 0, 0], 10);
      addBox(root, 'railgun_red_heat_jacket', [0.42, 0.16, 0.24], [0, 2.68, 1.12], mats.redHeat, [-7 * DEG, 0, 0]);
      for (const side of [-1, 1]) {
        addMissilePod(root, side < 0 ? 'missile_pod_left' : 'missile_pod_right', [side * 0.72, 2.22, -0.18], side, mats);
        addBox(root, side < 0 ? 'unfolded_stabilizer_left' : 'unfolded_stabilizer_right', [0.12, 1.28, 0.16], [side * 0.58, 0.78, -0.28], mats.gunmetal, [0, side * 8 * DEG, side * 12 * DEG]);
        addBox(root, side < 0 ? 'stabilizer_foot_pad_left' : 'stabilizer_foot_pad_right', [0.32, 0.08, 0.44], [side * 0.68, 0.16, -0.38], mats.armorGray, [0, side * 8 * DEG, 0]);
      }
      addRifle(root, 'sidearm_smoke_launcher_right', [0.76, 1.22, 0.32], 0.68, mats, { short: true, red: true });
      addSocket(root, 'socket_railgun_muzzle', [0, 2.42, 1.36], { weapon: 'heavy_railgun' });
      addSocket(root, 'socket_missile_salvo_left', [-0.72, 2.22, 0.12], { weapon: 'missile_pod' });
      addSocket(root, 'socket_missile_salvo_right', [0.72, 2.22, 0.12], { weapon: 'missile_pod' });
      addCollisionHints(root, 'HMR_LARGE', [0, 1.46, 0], [1.36, 2.86, 1.12], mats);
    },
  },
];

await mkdir(outputDir, { recursive: true });

const manifest = {
  schema: 'iron-rebellion-character-3d-manifest/v1',
  generatedAt: new Date().toISOString(),
  units: [],
  materialPalette: Object.fromEntries(Object.entries(materialSpecs).map(([name, spec]) => [name, spec.color ? `#${spec.color.toString(16).padStart(6, '0')}` : null])),
};

for (const spec of characterSpecs) {
  const mats = createMaterials();
  const root = new THREE.Group();
  root.name = spec.id;
  root.userData = {
    id: spec.id,
    displayName: spec.displayName,
    className: spec.className,
    modelRef: spec.modelRef,
    sourceDesignSheet: spec.designSheet,
    weapons: spec.weapons,
    palette: spec.palette,
    unitScale: 'meters-ish, Y-up, front +Z',
    rigContract: {
      root: spec.id,
      requiredSockets: ['socket_muzzle_primary or weapon-specific muzzle', 'socket_vfx_core', 'socket_camera_lock'],
      collisionNodes: ['hitbox_body', 'hitbox_combat_readability'],
      modulePolicy: 'Keep weapon, shield, backpack, weak/core sensors as separately named nodes for animation and damage swaps.',
    },
  };

  addAxisMarker(root, mats);
  spec.build(root, mats);
  addFinishDetailPass(root, spec, mats);
  addSocket(root, 'socket_vfx_core', [0, 1.78, 0.34], { vfx: 'unit_highlight_core' });
  addSocket(root, 'socket_camera_lock', [0, 1.92, 0.12], { camera: 'third_person_lock_target' });

  const scene = new THREE.Scene();
  scene.name = `${spec.id}_scene`;
  scene.add(root);

  const fileName = `${spec.id}.glb`;
  const outPath = path.join(outputDir, fileName);
  const glb = await exportGlb(scene);
  await writeFile(outPath, Buffer.from(glb));
  const size = await stat(outPath);

  manifest.units.push({
    id: spec.id,
    displayName: spec.displayName,
    className: spec.className,
    modelRef: spec.modelRef,
    glb: `designs/3D/models/${fileName}`,
    designSheet: spec.designSheet,
    weapons: spec.weapons,
    fileSizeBytes: size.size,
  });
}

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`Generated ${manifest.units.length} GLB models`);
for (const unit of manifest.units) {
  console.log(`${unit.id}: ${unit.glb} (${unit.fileSizeBytes} bytes)`);
}

async function importModule(primary, fallback) {
  try {
    return await import(primary);
  } catch {
    return import(fallback);
  }
}

function createMaterials() {
  return Object.fromEntries(Object.entries(materialSpecs).map(([name, spec]) => {
    const material = new THREE.MeshStandardMaterial({
      color: spec.color ?? 0xffffff,
      emissive: spec.emissive ?? 0x000000,
      emissiveIntensity: spec.emissiveIntensity ?? 0,
      roughness: spec.roughness ?? 0.45,
      metalness: spec.metalness ?? 0.5,
      transparent: spec.transparent ?? false,
      opacity: spec.opacity ?? 1,
      wireframe: spec.wireframe ?? false,
      side: spec.side === 'DoubleSide' ? THREE.DoubleSide : THREE.FrontSide,
    });
    material.name = name;
    return [name, material];
  }));
}

function exportGlb(scene) {
  const exporter = new GLTFExporter();
  return new Promise((resolve, reject) => {
    exporter.parse(scene, resolve, reject, {
      binary: true,
      trs: false,
      onlyVisible: false,
      includeCustomExtensions: true,
    });
  });
}

function addHumanoid(root, mats, body, options = {}) {
  const group = new THREE.Group();
  group.name = 'module_body_rig';
  group.rotation.x = options.lean ?? 0;
  root.add(group);

  const { shoulder, chest, pelvis, leg, arm } = body;
  const torso = addBox(group, 'core_torso_chassis', chest, [0, 1.88, 0], mats.gunmetal);
  addBox(group, 'front_chest_armor_plate', [chest[0] * 0.82, chest[1] * 0.78, 0.08], [0, 1.92, chest[2] / 2 + 0.045], mats.armorWhite, [4 * DEG, 0, 0]);
  addBox(group, 'left_chest_red_marking', [0.12, chest[1] * 0.55, 0.025], [-chest[0] * 0.26, 1.92, chest[2] / 2 + 0.095], mats.redMark, [4 * DEG, 0, -8 * DEG]);
  const pelvisNode = addBox(group, 'pelvis_drive_core', pelvis, [0, 1.3, 0], mats.gunmetal);
  addBox(group, 'pelvis_front_armor', [pelvis[0] * 0.86, pelvis[1] * 0.64, 0.08], [0, 1.28, pelvis[2] / 2 + 0.045], mats.armorWhite);
  const head = addBox(group, 'head_sensor_block', [chest[0] * 0.42, 0.28, 0.34], [0, 2.46, 0.06], mats.armorWhite, [-4 * DEG, 0, 0]);
  addSensor(head, 'head_cyan_optic', [0, 0.0, 0.19], 0.06, mats.cyanGlass, [1.6, 0.42, 0.08]);
  addCylinder(group, 'neck_actuator', 0.09, 0.26, [0, 2.27, 0], mats.blackJoint, 'y', [0, 0, 0], 16);

  const parts = { torso, pelvis: pelvisNode, head };

  for (const side of [-1, 1]) {
    const label = side < 0 ? 'left' : 'right';
    const sx = side * shoulder / 2;
    const hipX = side * pelvis[0] * 0.36;
    const shoulderAngle = (options.shoulderAngle ?? 0) * side;

    parts[`${label}Shoulder`] = addBox(group, `${label}_shoulder_armor_module`, [0.32, 0.28, 0.42], [sx, 2.1, 0.02], mats.armorWhite, [0, 0, shoulderAngle]);
    addSphere(group, `${label}_shoulder_ball_joint`, [side * (chest[0] * 0.56), 2.06, 0], 0.13, mats.blackJoint);
    addBox(group, `${label}_upper_arm_actuator`, [0.17, arm * 0.42, 0.2], [side * (shoulder * 0.52), 1.72, 0], mats.gunmetal, [0, 0, side * 4 * DEG]);
    addSphere(group, `${label}_elbow_rotor`, [side * (shoulder * 0.52), 1.46, 0], 0.11, mats.blackJoint);
    addBox(group, `${label}_forearm_weapon_mount`, [0.2, arm * 0.44, 0.24], [side * (shoulder * 0.5), 1.18, 0.03], mats.gunmetal, [0, 0, side * -4 * DEG]);
    addBox(group, `${label}_forearm_outer_armor`, [0.09, arm * 0.36, 0.29], [side * (shoulder * 0.58), 1.18, 0.06], mats.armorWhite, [0, 0, side * -3 * DEG]);
    addSphere(group, `${label}_wrist_gimbal`, [side * (shoulder * 0.5), 0.94, 0.05], 0.07, mats.blackJoint);

    addSphere(group, `${label}_hip_rotor`, [hipX, 1.14, 0], 0.14, mats.blackJoint);
    addBox(group, `${label}_thigh_frame`, [0.2, leg * 0.42, 0.24], [hipX, 0.88, 0], mats.gunmetal, [0, 0, side * -2 * DEG]);
    addBox(group, `${label}_thigh_armor_plate`, [0.24, leg * 0.32, 0.09], [hipX + side * 0.03, 0.9, 0.16], mats.armorWhite);
    addSphere(group, `${label}_knee_rotor`, [hipX, 0.55, 0.02], 0.13, mats.blackJoint);
    addBox(group, `${label}_shin_piston_pair`, [0.17, leg * 0.46, 0.19], [hipX, 0.28, 0], mats.gunmetal, [0, 0, side * 2 * DEG]);
    addBox(group, `${label}_shin_front_armor`, [0.24, leg * 0.34, 0.08], [hipX, 0.3, 0.16], mats.armorWhite);
    addSphere(group, `${label}_ankle_rotor`, [hipX, 0.05, 0.0], 0.09, mats.blackJoint);
    addBox(group, `${label}_foot_stabilizer`, [0.32, 0.12, 0.48], [hipX, -0.06, 0.12], mats.gunmetal);
    addBox(group, `${label}_toe_armor`, [0.28, 0.07, 0.26], [hipX, -0.02, 0.42], mats.armorWhite);

    if (options.heavy) {
      addBox(group, `${label}_ankle_side_armor`, [0.12, 0.22, 0.34], [hipX + side * 0.18, 0.1, 0.04], mats.armorGray);
      addBox(group, `${label}_shoulder_block_cap`, [0.42, 0.34, 0.5], [sx + side * 0.07, 2.18, -0.01], mats.armorGray);
    }
  }

  return parts;
}

function addAxisMarker(root, mats) {
  const marker = new THREE.Group();
  marker.name = 'import_axis_marker_y_up_front_positive_z';
  marker.userData = { note: 'Y-up. Character front faces +Z. Hidden-scale visual marker can be removed in DCC.' };
  marker.visible = false;
  addCylinder(marker, 'axis_y_up', 0.01, 0.4, [0, 0.2, 0], mats.cyanGlass, 'y');
  addCylinder(marker, 'axis_z_front', 0.01, 0.4, [0, 0.02, 0.2], mats.redMark, 'z');
  root.add(marker);
}

function addBox(parent, name, size, position, material, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  parent.add(mesh);
  return mesh;
}

function addPanel(parent, name, size, position, material, rotation = [0, 0, 0]) {
  return addBox(parent, name, size, position, material, rotation);
}

function addCylinder(parent, name, radius, length, position, material, axis = 'y', rotation = [0, 0, 0], segments = 16) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, segments), material);
  mesh.name = name;
  mesh.position.set(...position);
  orient(mesh, axis, rotation);
  parent.add(mesh);
  return mesh;
}

function addSphere(parent, name, position, radius, material, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 12), material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}

function addSensor(parent, name, position, radius, material, scale = [1, 1, 1]) {
  return addSphere(parent, name, position, radius, material, scale);
}

function orient(mesh, axis, rotation) {
  mesh.rotation.set(...rotation);
  if (axis === 'z') mesh.rotation.x += Math.PI / 2;
  if (axis === 'x') mesh.rotation.z += Math.PI / 2;
}

function addRifle(parent, name, position, length, mats, options = {}) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  group.userData = { module: 'weapon', detachable: true };
  parent.add(group);

  const bodyWidth = options.short ? 0.16 : 0.18;
  addBox(group, 'receiver_gunmetal', [bodyWidth, 0.16, length * 0.42], [0, 0, 0.08], mats.gunmetal);
  addBox(group, 'upper_armor_shell', [bodyWidth * 1.1, 0.08, length * 0.34], [0, 0.08, 0.05], mats.armorWhite);
  addCylinder(group, 'barrel_outer', options.long ? 0.044 : 0.036, length * 0.58, [0, 0.0, length * 0.39], mats.gunmetal, 'z', [0, 0, 0], 18);
  addCylinder(group, 'muzzle_brake', options.long ? 0.058 : 0.048, 0.12, [0, 0.0, length * 0.72], mats.blackJoint, 'z', [0, 0, 0], 18);
  addBox(group, 'grip_frame', [0.1, 0.3, 0.08], [0, -0.22, -length * 0.05], mats.blackJoint, [12 * DEG, 0, 0]);
  addBox(group, 'stock_or_power_cell', [bodyWidth * 1.15, 0.18, 0.2], [0, 0, -length * 0.22], mats.gunmetal);
  if (options.cyan) addCylinder(group, 'cyan_charge_core', 0.018, length * 0.48, [0, 0.095, length * 0.24], mats.cyanGlass, 'z', [0, 0, 0], 8);
  if (options.amber) addSensor(group, 'amber_heat_port', [0, 0.09, length * 0.16], 0.035, mats.amberGlow);
  if (options.red) addBox(group, 'red_heat_mark', [bodyWidth * 0.7, 0.03, 0.18], [0, 0.1, length * 0.12], mats.redHeat);
  if (options.scope) addBox(group, 'top_sensor_scope', [0.16, 0.1, 0.22], [0, 0.17, 0.0], mats.gunmetal);
  return group;
}

function addKnife(parent, name, position, length, mats) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  group.userData = { module: 'weapon', detachable: true };
  parent.add(group);
  addBox(group, 'knife_hilt', [0.12, 0.12, 0.24], [0, 0, 0], mats.gunmetal);
  addBox(group, 'segmented_blade_spine', [0.08, 0.04, length * 0.82], [0, 0, length * 0.36], mats.armorWhite, [0, 0, 0]);
  addCylinder(group, 'blade_cutting_edge', 0.018, length * 0.88, [0.065, 0, length * 0.38], mats.armorGray, 'z', [0, 0, 0], 6);
  addBox(group, 'red_release_mark', [0.08, 0.035, 0.09], [0, 0.06, 0.1], mats.redMark);
  return group;
}

function addBladeFin(parent, name, position, side, gunmetal, armor) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  parent.add(group);
  addBox(group, 'fin_mount', [0.06, 0.18, 0.1], [0, 0, 0], gunmetal);
  addBox(group, 'folded_blade_panel', [0.035, 0.52, 0.12], [side * 0.02, -0.15, 0.07], armor, [0, 0, side * 8 * DEG]);
}

function addShield(parent, name, position, size, mats, options = {}) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  group.userData = { module: 'shield', detachable: true, collisionCandidate: true };
  parent.add(group);
  addBox(group, 'shield_main_slab', size, [0, 0, 0], mats.armorWhite);
  addBox(group, 'shield_dark_inner_frame', [size[0] * 0.78, size[1] * 0.86, size[2] * 0.42], [0, 0, -size[2] * 0.42], mats.gunmetal);
  addBox(group, 'shield_top_bevel', [size[0] * 0.74, size[1] * 0.08, size[2] * 1.18], [0, size[1] * 0.5, 0], mats.armorGray, [0, 0, 0]);
  addBox(group, 'shield_bottom_bevel', [size[0] * 0.8, size[1] * 0.08, size[2] * 1.18], [0, -size[1] * 0.5, 0], mats.armorGray, [0, 0, 0]);
  if (options.redStripe) addBox(group, 'shield_red_diagonal_stripe', [size[0] * 0.18, size[1] * 0.82, 0.026], [0.06, 0, size[2] * 0.55], mats.redMark, [0, 0, -16 * DEG]);
  if (options.amberEmitters) {
    addSensor(group, 'shield_amber_emitter_upper', [0, size[1] * 0.28, size[2] * 0.62], 0.055, mats.amberGlow);
    addSensor(group, 'shield_amber_emitter_lower', [0, -size[1] * 0.28, size[2] * 0.62], 0.055, mats.amberGlow);
  }
  return group;
}

function addReconDrone(parent, name, position, mats) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  group.userData = { module: 'support_drone', detachable: true };
  parent.add(group);
  addSphere(group, 'drone_core_shell', [0, 0, 0], 0.18, mats.armorWhite, [1.15, 0.75, 1.15]);
  addSensor(group, 'drone_central_eye', [0, 0, 0.16], 0.07, mats.cyanGlass);
  for (const side of [-1, 1]) {
    addBox(group, side < 0 ? 'drone_left_petal' : 'drone_right_petal', [0.34, 0.06, 0.18], [side * 0.24, -0.04, 0.02], mats.armorWhite, [0, 0, side * 18 * DEG]);
    addCylinder(group, side < 0 ? 'drone_left_tendril' : 'drone_right_tendril', 0.014, 0.42, [side * 0.13, -0.22, -0.02], mats.gunmetal, 'y', [0, 0, side * 8 * DEG], 8);
  }
}

function addMissilePod(parent, name, position, side, mats) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  group.userData = { module: 'weapon', detachable: true };
  group.rotation.y = side * 6 * DEG;
  parent.add(group);
  addBox(group, 'pod_armored_box', [0.34, 0.34, 0.42], [0, 0, 0], mats.armorGray);
  for (const x of [-0.08, 0.08]) {
    for (const y of [-0.08, 0.08]) {
      addCylinder(group, `missile_tube_${x}_${y}`, 0.045, 0.08, [x, y, 0.24], mats.blackJoint, 'z', [0, 0, 0], 14);
      addSensor(group, `missile_status_light_${x}_${y}`, [x, y, 0.29], 0.018, mats.redHeat);
    }
  }
}

function addFinishDetailPass(root, spec, mats) {
  addSharedArmorFinish(root, spec, mats);
  if (spec.id === 'lmr_wraith') addWraithFinish(root, mats);
  if (spec.id === 'lmr_sprinter') addSprinterFinish(root, mats);
  if (spec.id === 'lmr_scout_eye') addScoutEyeFinish(root, mats);
  if (spec.id === 'mmr_lancer') addLancerFinish(root, mats);
  if (spec.id === 'hmr_iron_wall') addIronWallFinish(root, mats);
  if (spec.id === 'hmr_siege_breaker') addSiegeBreakerFinish(root, mats);
}

function addSharedArmorFinish(root, spec, mats) {
  const heavy = spec.className === 'HMR';
  const medium = spec.className === 'MMR';
  const torsoWidth = heavy ? 1.18 : medium ? 0.94 : 0.74;
  const legSpread = heavy ? 0.34 : medium ? 0.28 : 0.22;
  const chestZ = heavy ? 0.39 : 0.34;

  for (const side of [-1, 1]) {
    const label = side < 0 ? 'left' : 'right';
    addBox(root, `finish_${label}_upper_chest_layer`, [0.2, 0.24, 0.026], [side * torsoWidth * 0.28, 2.1, chestZ], mats.armorGray, [0, 0, side * 4 * DEG]);
    addBox(root, `finish_${label}_lower_chest_scuff`, [0.16, 0.034, 0.028], [side * torsoWidth * 0.18, 1.72, chestZ + 0.018], mats.wornEdge, [0, 0, side * 11 * DEG]);
    addBox(root, `finish_${label}_abdomen_shadow_vent`, [0.24, 0.035, 0.034], [side * torsoWidth * 0.18, 1.55, 0.31], mats.darkScuff);
    addBolt(root, `finish_${label}_chest_bolt_upper`, [side * torsoWidth * 0.42, 2.2, chestZ + 0.018], mats);
    addBolt(root, `finish_${label}_chest_bolt_lower`, [side * torsoWidth * 0.39, 1.76, chestZ + 0.018], mats);

    for (let i = 0; i < 3; i += 1) {
      addBox(root, `finish_${label}_thigh_panel_line_${i}`, [0.15, 0.022, 0.018], [side * legSpread, 0.95 - i * 0.14, 0.22], mats.darkScuff, [0, 0, side * 5 * DEG]);
      addBox(root, `finish_${label}_shin_worn_edge_${i}`, [0.11, 0.024, 0.018], [side * legSpread, 0.38 - i * 0.11, 0.22], mats.wornEdge, [0, 0, side * -8 * DEG]);
    }

    addTubeBetween(root, `finish_${label}_hip_power_cable`, [side * (legSpread + 0.08), 1.2, -0.08], [side * (legSpread + 0.08), 0.56, -0.03], 0.018, mats.rubberCable, 8);
    addTubeBetween(root, `finish_${label}_arm_signal_cable`, [side * torsoWidth * 0.54, 1.92, -0.08], [side * torsoWidth * 0.57, 1.14, -0.02], 0.015, mats.rubberCable, 8);
    addBox(root, `finish_${label}_foot_toe_dark_insert`, [0.19, 0.035, 0.16], [side * legSpread, 0.035, 0.55], mats.darkScuff);
    addBolt(root, `finish_${label}_ankle_bolt_outer`, [side * (legSpread + 0.1), 0.12, 0.22], mats);
  }

  addBox(root, 'finish_center_spine_shadow_slot', [0.12, 0.46, 0.03], [0, 1.9, -0.31], mats.darkScuff);
  addTubeBetween(root, 'finish_core_power_cable_left', [-0.12, 2.15, -0.24], [-0.24, 1.42, -0.12], 0.014, mats.rubberCable, 8);
  addTubeBetween(root, 'finish_core_power_cable_right', [0.12, 2.15, -0.24], [0.24, 1.42, -0.12], 0.014, mats.rubberCable, 8);
  addSensor(root, 'finish_back_status_light', [0, 2.08, -0.38], 0.035, mats.warningAmber, [1, 0.6, 0.5]);
}

function addWraithFinish(root, mats) {
  for (const side of [-1, 1]) {
    const label = side < 0 ? 'left' : 'right';
    for (let i = 0; i < 4; i += 1) {
      addBox(root, `wraith_${label}_membrane_segment_${i}`, [0.34 - i * 0.03, 0.018, 0.035], [side * (0.42 + i * 0.025), 1.88 - i * 0.28, -0.31 - i * 0.025], mats.gunmetal, [0, side * 11 * DEG, side * 6 * DEG]);
      addSensor(root, `wraith_${label}_micro_ew_node_${i}`, [side * (0.34 + i * 0.04), 2.08 - i * 0.32, -0.24], 0.026, mats.cyanGlass, [1, 0.55, 0.45]);
    }
    addTubeBetween(root, `wraith_${label}_cloak_edge_wire`, [side * 0.48, 2.1, -0.39], [side * 0.64, 0.68, -0.5], 0.011, mats.cyanGlass, 6);
  }
}

function addSprinterFinish(root, mats) {
  for (const side of [-1, 1]) {
    const label = side < 0 ? 'left' : 'right';
    addBox(root, `sprinter_${label}_calf_heat_shroud`, [0.18, 0.28, 0.04], [side * 0.25, 0.82, -0.49], mats.darkScuff, [8 * DEG, 0, side * 4 * DEG]);
    addSensor(root, `sprinter_${label}_ankle_warning_led`, [side * 0.2, 0.23, 0.32], 0.025, mats.warningAmber);
    addTubeBetween(root, `sprinter_${label}_booster_fuel_line`, [side * 0.28, 1.16, -0.18], [side * 0.25, 0.75, -0.42], 0.013, mats.rubberCable, 8);
    addBox(root, `sprinter_${label}_red_knee_hash`, [0.16, 0.035, 0.024], [side * 0.28, 0.6, 0.22], mats.redMark, [0, 0, side * 18 * DEG]);
  }
}

function addScoutEyeFinish(root, mats) {
  addCylinder(root, 'scout_eye_outer_lens_retainer', 0.285, 0.018, [0, 1.96, 0.322], mats.armorGray, 'z', [0, 0, 0], 36);
  addCylinder(root, 'scout_eye_inner_lens_retainer', 0.205, 0.02, [0, 1.96, 0.342], mats.darkScuff, 'z', [0, 0, 0], 36);
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    addSensor(root, `scout_eye_orbit_calibration_led_${i}`, [Math.sin(angle) * 0.34, 1.96 + Math.cos(angle) * 0.2, 0.36], 0.018, i % 2 ? mats.violetLight : mats.cyanGlass);
  }
  for (const side of [-1, 1]) {
    const label = side < 0 ? 'left' : 'right';
    addBox(root, `scout_eye_${label}_sensor_pod_side_plate`, [0.09, 0.22, 0.18], [side * 0.92, 2.42, 0.08], mats.armorGray, [0, side * 4 * DEG, 0]);
    addTubeBetween(root, `scout_eye_${label}_pod_data_cable`, [side * 0.66, 2.25, -0.08], [side * 0.8, 2.42, -0.06], 0.012, mats.rubberCable, 8);
  }
}

function addLancerFinish(root, mats) {
  for (let i = 0; i < 6; i += 1) {
    addBox(root, `lancer_rail_heat_sink_${i}`, [0.2, 0.035, 0.05], [0.76, 1.19, 0.48 + i * 0.105], i % 2 ? mats.gunmetal : mats.darkScuff);
  }
  addTubeBetween(root, 'lancer_rifle_power_cable', [0.58, 1.28, 0.04], [0.75, 1.1, 0.66], 0.018, mats.rubberCable, 8);
  for (const y of [1.04, 1.28, 1.52, 1.76]) {
    addBolt(root, `lancer_shield_bolt_${y}`, [-0.78, y, 0.51], mats);
  }
  addBox(root, 'lancer_shield_lower_scuffed_edge', [0.28, 0.035, 0.025], [-0.72, 0.95, 0.52], mats.wornEdge, [0, 0, -9 * DEG]);
}

function addIronWallFinish(root, mats) {
  for (const side of [-1, 1]) {
    addBox(root, `iron_wall_shield_deep_scratch_${side}`, [0.34, 0.026, 0.024], [-1.02 + side * 0.14, 1.58 + side * 0.28, 0.65], mats.wornEdge, [0, 0, side * 21 * DEG]);
    addBolt(root, `iron_wall_shield_corner_bolt_top_${side}`, [-1.26 + side * 0.18, 2.08, 0.65], mats);
    addBolt(root, `iron_wall_shield_corner_bolt_bottom_${side}`, [-1.26 + side * 0.18, 0.48, 0.65], mats);
  }
  for (let i = 0; i < 5; i += 1) {
    addBox(root, `iron_wall_front_skirt_plate_seam_${i}`, [0.11, 0.026, 0.02], [-0.44 + i * 0.22, 1.08, 0.36], mats.darkScuff);
  }
  addCylinder(root, 'iron_wall_shock_pile_inner_core_glow', 0.045, 0.24, [0.86, 1.24, 1.08], mats.warningAmber, 'z', [0, 0, 0], 16);
  addTubeBetween(root, 'iron_wall_shock_pile_hydraulic_line', [0.72, 1.48, 0.12], [0.86, 1.24, 0.8], 0.02, mats.rubberCable, 10);
}

function addSiegeBreakerFinish(root, mats) {
  for (let i = 0; i < 8; i += 1) {
    addBox(root, `siege_breaker_upper_barrel_cooling_fin_${i}`, [0.3, 0.028, 0.08], [0.17, 2.84, 0.08 + i * 0.22], mats.armorGray, [-7 * DEG, 0, 0]);
    addBox(root, `siege_breaker_lower_barrel_cooling_fin_${i}`, [0.24, 0.026, 0.07], [-0.17, 2.68, 0.06 + i * 0.21], mats.darkScuff, [-7 * DEG, 0, 0]);
  }
  addTubeBetween(root, 'siege_breaker_backpack_power_cable_left', [-0.28, 2.18, -0.56], [-0.1, 2.62, 0.72], 0.024, mats.rubberCable, 10);
  addTubeBetween(root, 'siege_breaker_backpack_power_cable_right', [0.28, 2.18, -0.56], [0.12, 2.76, 0.74], 0.024, mats.rubberCable, 10);
  for (const side of [-1, 1]) {
    const label = side < 0 ? 'left' : 'right';
    addCylinder(root, `siege_breaker_${label}_stabilizer_hydraulic_rod`, 0.022, 0.8, [side * 0.62, 0.56, -0.28], mats.wornEdge, 'y', [0, side * 8 * DEG, side * 10 * DEG], 10);
    addSensor(root, `siege_breaker_${label}_pod_ready_light`, [side * 0.72, 2.22, 0.18], 0.025, mats.warningAmber);
  }
}

function addBolt(parent, name, position, mats) {
  return addCylinder(parent, name, 0.026, 0.018, position, mats.darkScuff, 'z', [0, 0, 0], 10);
}

function addTubeBetween(parent, name, start, end, radius, material, segments = 8) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = b.clone().sub(a);
  const length = direction.length();
  if (length <= 0.001) return null;
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, segments), material);
  mesh.name = name;
  mesh.position.copy(a).addScaledVector(direction, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  parent.add(mesh);
  return mesh;
}

function addSocket(parent, name, position, userData) {
  const socket = new THREE.Group();
  socket.name = name;
  socket.position.set(...position);
  socket.userData = { socket: true, ...userData };
  parent.add(socket);
  return socket;
}

function addCollisionHints(root, preset, position, size, mats) {
  const body = addBox(root, 'hitbox_body', size, position, mats.collisionHint);
  body.userData = { collision: true, preset, type: 'capsule_hint_box', removeFromRenderBuild: true };
  const readability = addBox(root, 'hitbox_combat_readability', [size[0] * 1.12, size[1] * 1.04, size[2] * 1.14], [position[0], position[1], position[2]], mats.collisionHint);
  readability.userData = { collision: true, preset, type: 'screen_readability_volume', removeFromRenderBuild: true };
}
