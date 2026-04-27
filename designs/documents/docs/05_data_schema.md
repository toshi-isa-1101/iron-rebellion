# 05 Data Schema (MVP)

## 1. データ駆動方針
- 機体・武器・アビリティはJSONで定義
- バランス調整をコード変更無しで回す（Codexにも扱わせやすい）

## 2. スキーマ（MVP）

### 2.1 mech.json（例フィールド）
- id（string）
- class（LMR/MMR/HMR/COLOSSUS）
- stats
  - hp, armor, moveSpeed, boostSpeed, turnRate, stability
- hitboxPreset（string）
- weapons
  - primaryWeaponId, secondaryWeaponId
- abilities（array）
  - abilityId ×4
- visuals（MVPはモック可）
  - modelRef, iconRef, colorSlots

### 2.2 weapon.json
- id
- type（ballistic/energy/melee/explosive）
- damage, fireRate, range, reloadTime
- knockbackForce
- projectile（hitscan or projectile params）

### 2.3 ability.json
- id
- cooldown, duration
- targeting（self/ground/cone/aoe）
- radius / width / distance
- effects（damage / knockback / stun / shieldSpawn）
- vfx/sfx（MVPは参照のみ）

## 3. 初期プリセット（推奨）
- hitboxPreset：LMR_SMALL / MMR_MED / HMR_LARGE / COLOSSUS_XL
- stability目安（MVP）
  - LMR：0.15〜0.30
  - MMR：0.35〜0.50
  - HMR：0.60〜0.75
  - COLOSSUS：0.80〜0.90
