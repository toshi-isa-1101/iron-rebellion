# IRON REBELLION 3D Model Drop

`designs/3D/models` にはゲーム投入用のGLBモデルを配置しています。すべて `Y-up`、正面 `+Z`、単位はメートル相当の相対スケールです。

## Files

| ID | GLB | Source sheet |
| --- | --- | --- |
| `lmr_wraith` | `models/lmr_wraith.glb` | `../charactor/lmr_wraith/lmr_wraith_three_view_weapon_sheet.png` |
| `lmr_sprinter` | `models/lmr_sprinter.glb` | `../charactor/lmr_sprinter/lmr_sprinter_three_view_weapon_sheet.png` |
| `lmr_scout_eye` | `models/lmr_scout_eye.glb` | `../charactor/lmr_scout_eye/lmr_scout_eye_three_view_weapon_sheet.png` |
| `mmr_lancer` | `models/mmr_lancer.glb` | `../charactor/mmr_lancer/mmr_lancer_three_view_weapon_sheet.png` |
| `hmr_iron_wall` | `models/hmr_iron_wall.glb` | `../charactor/hmr_iron_wall/hmr_iron_wall_three_view_weapon_sheet.png` |
| `hmr_siege_breaker` | `models/hmr_siege_breaker.glb` | `../charactor/hmr_siege_breaker/hmr_siege_breaker_three_view_weapon_sheet.png` |

## Runtime Contract

- `socket_muzzle_primary`: 標準発射位置。機体ごとの特殊武器は `socket_railgun_muzzle`, `socket_shock_pile_tip` などを使用。
- `socket_vfx_core`: UIハイライト、被弾通知、コア発光の基準。
- `socket_camera_lock`: TPSカメラやロックオンUIの基準。
- `hitbox_body`: ゲーム側のカプセル/ボックス生成用ヒント。
- `hitbox_combat_readability`: 配信視点での見やすさを確保するための外接ボリューム。

## Regeneration

モデルは `source/generate_models.mjs` から再生成できます。

```powershell
node designs\3D\source\generate_models.mjs
```

このスクリプトはローカルに `three` があればそれを使い、なければ参照元プロジェクト `E:\Codex\IRON REBELLIION\node_modules\three` を使います。

