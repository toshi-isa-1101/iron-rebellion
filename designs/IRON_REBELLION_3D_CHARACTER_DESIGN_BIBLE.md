# IRON REBELLION 3D Character Design Bible

このフォルダは、3D版の機体クオリティを上げるためのデザイン資料です。画像はAI生成のビジュアルボード、本文はゲーム実装向けの詳細設定です。

## Visual Boards

| File | 内容 | 想定用途 |
| --- | --- | --- |
| `visuals/ir_lmr_design_board.png` | WRAITH / SPRINTER / SCOUT-EYE / KNEE-HOPPER Mk-II | 軽量機体のシルエット、脚部、センサー配置 |
| `visuals/ir_mmr_design_board.png` | BASTION / LANCER / HARRIER / WATCHTOWER | 中量機体の標準体型、武装、支援装備 |
| `visuals/ir_hmr_design_board.png` | GOLIATH / HMR BASTION / SIEGE BREAKER / IRON WALL | 重量機体の質量感、盾、砲、脚部安定性 |
| `visuals/mech_invaders_regular_enemy_board.png` | RUSHER / SPITTER / GUARDIAN / HUNTER / OBSERVER / CRUSHER / SIEGE NODE | 通常敵の輪郭、サイズ差、発光コア |
| `visuals/colossus_boss_board_01.png` | ATLAS BREAKER / OBLIVION CORE / SKY TYRANT / ABYSS CRAWLER | COLOSSUS前半ボスの全体像と弱点 |
| `visuals/colossus_boss_board_02.png` | FORTRESS JUDGMENT / EVOLUTION MIRROR / NULL EMPEROR / LAST RECLAMATION | COLOSSUS後半ボスの全体像とフェーズ感 |

## Global Direction

- 人類側は「鹵獲・修復・量産現場感」。白系装甲、ガンメタルフレーム、赤い抵抗軍マーキング、シアンのセンサーを共通言語にする。
- MECH INVADERS側は「機械生命体」。黒鉄、腐食、赤いコア、毒性グリーン、ケーブル腱、昆虫/施設/兵器が混ざった輪郭を使う。
- 3Dモデルは配信用に遠目でも役割が読めることを優先する。細部は法線/ラフネス/エミッシブで補い、主要パーツの大きさでキャラ差を出す。
- 基本ポリゴン密度は、プレイヤー機体 25k-55k tris、通常敵 8k-28k tris、COLOSSUS 80k-180k tris を目安にする。
- 画面内での識別優先度は、シルエット、発光色、武器配置、移動モーション、装甲量の順。

## Shared Material Rules

- Human armor: off-white `#d8d5ca`, chipped red `#b64032`, dark gunmetal `#15191c`, cyan sensor glass `#38c7d8`.
- Enemy armor: blackened steel `#141618`, red core `#d93024`, toxic green sac `#78d36d`, cold cyan sensor `#38c7d8`.
- Shield/barrier emitters: amber `#e1a743`, transparent amber planes, noisy edge emissive.
- Damage pass: exposed dark frame, orange hot seams, flickering emissive.

## Playable LMR

### WRAITH

- Role: stealth scout, electronic warfare, battlefield disruption.
- Silhouette: extremely thin, long-legged, narrow shoulders, forward-leaning. The cloak-like membrane is not cloth; it is a thin segmented EW armor film.
- Major shapes: spear-like head, exposed spine, distributed chest/shoulder/leg sensors, twin rear membrane panels, small pulse rifle, emergency knife.
- Palette: dark inner frame, minimal off-white armor, cyan sensors, low red warning marks.
- 3D notes: keep torso small and legs 20-30% longer than standard. Use semi-transparent black material for membrane panels with subtle cyan scan lines.
- Animation: quiet gliding sprint, low recoil, quick shoulder sensor flicker, stealth shimmer.
- Gameplay readability: when active, outline becomes cyan and opacity drops. Jammed enemies receive cyan ring markers.

### SPRINTER

- Role: high-speed harassment, flanking, decoy creation.
- Silhouette: long runner legs, swept-back shoulders, calves with visible boosters, narrow waist.
- Major shapes: knee pistons, heel fins, forearm machine gun, needle launcher, small back thrusters.
- Palette: white/gunmetal with red racing marks and amber booster heat.
- 3D notes: emphasize leg mechanics and booster nozzles. Upper body should be compact to sell speed.
- Animation: skating dash, side-step blur, booster flare from calves and back.
- Gameplay readability: decoys use same model at 55% opacity with amber afterimages.

### SCOUT-EYE

- Role: sensor control, marking, enemy ability disruption.
- Silhouette: medium-small body dominated by one large chest eye and shoulder sensor pods.
- Major shapes: round chest optical core, boxy shoulder sensor heads, multiple small limb optics, compact rifle.
- Palette: off-white armor, cyan/blue sensor glass, small violet calibration lights.
- 3D notes: make the main eye a separate emissive mesh so scan pulses can animate radially.
- Animation: scanning head/torso rotation, sensor pods unfolding, wide ring pulse.
- Gameplay readability: marked targets receive floating cyan reticles and take increased damage.

### KNEE-HOPPER Mk-II

- Role: close assault, jump impact, armor break.
- Silhouette: squat aggressive posture, huge knees/hips, claw arms, crouched spring-loaded legs.
- Major shapes: oversized knee actuators, claw hands, compact shotgun in waist/torso, reinforced feet.
- Palette: chipped white armor, red knee panels, yellow hazard stripes near joints.
- 3D notes: center of mass low. Make legs visually spring-loaded with exposed pistons.
- Animation: charged crouch, arcing jump, heavy landing shockwave, claw combo.
- Gameplay readability: landing impact should use a dust ring and short stun VFX.

## Playable MMR

### BASTION

- Role: standard mainline unit, fire support, line sustain.
- Silhouette: balanced humanoid, thick but not bulky, recognizable as the resistance baseline.
- Major shapes: chest defense unit, medium rail rifle, shield mount, replaceable armor plates.
- Palette: cleanest resistance palette: white, gunmetal, red stripe, cyan optics.
- 3D notes: this is the template body for MMR variants. Modular shoulders, forearms, knees, and backpack hardpoints.
- Animation: stable rifle stance, controlled recoil, subtle shield projection.
- Gameplay readability: baseline movement and aiming reference for other units.

### LANCER

- Role: precision DPS, counter fire, flexible range.
- Silhouette: tall marksman stance, rifle-forward, angular shield on off-hand.
- Major shapes: long semi-auto beam rifle, assault shield, reinforced right shoulder, stable ankle plates.
- Palette: cleaner white armor, thin red marks, bright cyan barrel core.
- 3D notes: rifle should be nearly body height. Shield should read as functional but lighter than IRON WALL.
- Animation: stance lock, muzzle charge, counter shot from shield edge.
- Gameplay readability: precision mode narrows reticle and brightens rifle barrel.

### HARRIER

- Role: mobile striker, lateral movement, burst sniping.
- Silhouette: slim MMR with wing-like side boosters and narrow legs.
- Major shapes: long-range rail rifle, submachine gun, lateral booster pods, small wing armor panels.
- Palette: darker blue-gray accents, white armor, cyan booster vents.
- 3D notes: side boosters should be large enough to distinguish from LANCER at distance.
- Animation: strafing bursts, rapid shoulder twist, snap shot recoil.
- Gameplay readability: side boost leaves blue-white streaks.

### WATCHTOWER

- Role: scan, support artillery, drone marking.
- Silhouette: high vertical sensor mast, shoulder drone pods, heavy but stationary-feeling stance.
- Major shapes: back sensor tower, box missile/drone launchers, support cannon, wide optical array.
- Palette: off-white armor, amber sensor accents, cyan secondary optics.
- 3D notes: mast must stay readable even from top-down camera. Use emissive dots on mast and pods.
- Animation: mast deployment, drone pod opening, artillery target beam.
- Gameplay readability: artillery warning circles use amber outlines and delayed impact.

## Playable HMR

### GOLIATH

- Role: final defense line, positional wall, heavy suppression.
- Silhouette: super-heavy body, enormous shoulders/back, construction-machine legs.
- Major shapes: layered armor, oversized shield, heavy cannon points, scarred plating.
- Palette: soot-stained white, gunmetal, red worn marks, amber shield lights.
- 3D notes: should look built to be destroyed. Add cracks, patch plates, and asymmetrical repairs.
- Animation: slow braced walk, ground tremor, shield slam.
- Gameplay readability: when GOLIATH falls or anchors, the camera should shake more than other units.

### HMR BASTION

- Role: fortress defense, anchor, twin cannon burst.
- Silhouette: wall-like front, twin shoulder cannons, anchored legs.
- Major shapes: twin heavy cannons, front barrier emitters, leg anchors, gatling sub weapon.
- Palette: heavy white armor, red panels, amber barrier seams.
- 3D notes: cannons and anchors should be separate animated modules.
- Animation: anchor spikes drop, recoil lock, barrier unfolds as panels.
- Gameplay readability: anchored mode should visually prevent knockback and reduce incoming damage.

### SIEGE BREAKER

- Role: long-range boss/structure breaker.
- Silhouette: tall heavy frame carrying an absurd rail cannon backpack.
- Major shapes: giant rail cannon, stabilizer legs, missile pods, smoke launcher.
- Palette: gray-white armor, red barrel heat, cyan charge line.
- 3D notes: rail cannon should dominate the silhouette. Stabilizers unfold before charged fire.
- Animation: charge glow travels along barrel, stabilizer lock, heavy recoil.
- Gameplay readability: full break shots should create a straight red-white beam line and armor break debuff.

### IRON WALL

- Role: line control, shield wall, enemy pushback.
- Silhouette: broad rectangular defender, huge shield, short powerful legs.
- Major shapes: heavy shield, shock pile, front armor skirt, shoulder block armor.
- Palette: battered off-white, red shield panels, amber barrier emitters.
- 3D notes: shield can be reused as separate mesh for collision and VFX. Front face should be broad and flat.
- Animation: shield deploy, bulldozer charge, counter shock pulse.
- Gameplay readability: shielded state must be visible from stream view with an amber arc.

## Regular MECH INVADERS

### RUSHER

- Role: swarm pressure, melee contact.
- Silhouette: small predatory quadruped/raptor with forward spikes.
- Modeling: one red core eye, four fast legs, blade snout, low profile.
- VFX: red streak trail on lunge.
- Hitbox: capsule/low box, weak point at front core.

### SPITTER

- Role: ranged acid projectile, terrain control.
- Silhouette: low spider body with toxic green sac and forward nozzle.
- Modeling: translucent green sac, squat legs, acid cannon tube.
- VFX: green projectile arc, small puddle hazard.
- Hitbox: sphere/low capsule, weak point at sac.

### GUARDIAN

- Role: shielded front unit, protects swarm.
- Silhouette: medium block with vertical shield face.
- Modeling: shield plate covers most front, side limbs exposed.
- VFX: red core behind shield, shield flicker on damage.
- Hitbox: front armor reduced damage, rear/core full damage.

### HUNTER

- Role: flank attacker, fast ranged/melee hybrid.
- Silhouette: lean blade-armed predator with side fins.
- Modeling: long forearm blades, compact gun ports, angled head.
- VFX: red side slash trail, short muzzle flashes.
- Hitbox: narrow capsule; high speed but lower HP.

### OBSERVER

- Role: scout, target marking, anti-WATCHTOWER.
- Silhouette: floating orb/drone with many legs/antennae.
- Modeling: circular core, multiple optical eyes, hanging sensor tendrils.
- VFX: cyan scan cone, red mark laser.
- Hitbox: sphere, weak point central eye.

### CRUSHER

- Role: heavy melee demolition.
- Silhouette: huge clawed gorilla/crab machine, slow and wide.
- Modeling: massive foreclaws, broad torso, heavy leg pistons.
- VFX: red impact cracks, dust bursts.
- Hitbox: large capsule/box, armor weak to rail/armor-break.

### SIEGE NODE

- Role: fixed turret, long-range area denial.
- Silhouette: tripod turret with heavy cannon.
- Modeling: folding legs, rotating cannon, exposed underside core.
- VFX: amber-red cannon charge, shell warning rings.
- Hitbox: stationary cylinder; weak point under cannon body.

## COLOSSUS Bosses

### ATLAS BREAKER

- Type: ground-control multi-legged fortress.
- Silhouette: massive round body, many legs, siege cannons on back, exposed red front core.
- Weak points: front core, leg joints after damage threshold, top cannon modules.
- Phases: walking shelling, leg break/turret deployment, topple/core exposure.
- Implementation: boss mesh should be modular: hull, legs, cannons, core. Destroyed leg modules can swap material and disable movement.

### OBLIVION CORE

- Type: underground invasion fixed core.
- Silhouette: tower-like core rooted into the ground with satellite nodes.
- Weak points: surrounding nodes first, then central core.
- Phases: node destruction, defense activation, exposed core battle.
- Implementation: mostly stationary. Use terrain tendrils and spawning pylons to make the arena feel infected.

### SKY TYRANT

- Type: aerial fortress.
- Silhouette: broad hovering body, wing/reactor fins, underside laser arrays.
- Weak points: underside laser lenses, side reactors, crash-exposed core.
- Phases: high-altitude bombing, low sweep, crash into ground combat.
- Implementation: shadow on ground is critical for readability. Use altitude layers instead of full free-flight complexity.

### ABYSS CRAWLER

- Type: subterranean ambush.
- Silhouette: segmented crawler/mole, front drill/core, sensor antennae.
- Weak points: exposed head during attack, segment joints, full-body core in final phase.
- Phases: underground tracking, partial exposure, full emergence burst.
- Implementation: use ground ripple decals and dust geysers before surfacing.

### FORTRESS JUDGMENT

- Type: captured-fortress fusion.
- Silhouette: walking fortress made from human facility blocks.
- Weak points: outer defense gates, internal passage cores, final central liberation core.
- Phases: outer wall break, internal entry, central core release.
- Implementation: can be staged as arena/boss hybrid; parts of the boss are level geometry.

### EVOLUTION MIRROR

- Type: player-learning mimic.
- Silhouette: distorted resistance mecha, changes equipment mid-battle.
- Weak points: adaptation core exposed during overfitting.
- Phases: observation, mimic, over-adaptation/breakdown.
- Implementation: swap weapon modules based on player behavior counters; visual form should glitch and recombine.

### NULL EMPEROR

- Type: electromagnetic domination.
- Silhouette: central floating core with huge magnetic ring and EMP pylons.
- Weak points: pylons, ring emitters, central core after EMP storm.
- Phases: EMP storm, ability seal, core rampage.
- Implementation: temporarily disables UI/ability effects, not full input lock. Keep readable for stream audience.

### LAST RECLAMATION

- Type: final composite.
- Silhouette: asymmetrical body made from broken COLOSSUS parts and multiple cores.
- Weak points: active core changes per phase.
- Phases: swarm control, fortress battle, central destruction.
- Implementation: reuse modules from prior bosses with corrupted materials; phase swaps should visibly rearrange the body.

## Practical 3D Implementation Notes

- Break every character into modules: `core`, `torso`, `head/sensor`, `arms`, `legs`, `weapon`, `backpack`, `shield`, `VFX_emitters`.
- Store each module as separate mesh or group so damage, animation, and LOD swaps are easy.
- Give every playable unit a primary emissive socket for UI highlighting and a secondary socket for ability VFX.
- Enemy weak points should be actual child objects named `weak_core`, `weak_leg_*`, or `weak_node_*`.
- Collision should be simpler than visuals: humanoids use capsule + weapon ray; large enemies use 2-4 capsules; bosses use named modular hit spheres.
- For streaming, avoid tiny weak points as the only readable target. Weak points should be at least 4-6% of boss screen height in normal camera view.
- Texture plan: 2K for playable hero bodies, 1K for common enemy atlases, 4K for COLOSSUS hero texture sets.
- LOD plan: LOD0 hero, LOD1 50%, LOD2 silhouette shell with emissive only. For distant enemies, keep red core and outline first.
