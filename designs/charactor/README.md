# IRON REBELLION Character Design Package

このフォルダは、3Dゲーム実装へ落とし込むためのキャラクター設計置き場です。フォルダ名は依頼指定に合わせて `charactor` のままにしています。

## 対象キャラクター

| ID | Name | Class | 三面図 / 武装シート | 設計書 | 3Dモデル |
| --- | --- | --- | --- | --- | --- |
| `lmr_wraith` | WRAITH | LMR | `lmr_wraith/lmr_wraith_three_view_weapon_sheet.png` | `lmr_wraith/DESIGN.md` | `../3D/models/lmr_wraith.glb` |
| `lmr_sprinter` | SPRINTER | LMR | `lmr_sprinter/lmr_sprinter_three_view_weapon_sheet.png` | `lmr_sprinter/DESIGN.md` | `../3D/models/lmr_sprinter.glb` |
| `lmr_scout_eye` | SCOUT-EYE | LMR | `lmr_scout_eye/lmr_scout_eye_three_view_weapon_sheet.png` | `lmr_scout_eye/DESIGN.md` | `../3D/models/lmr_scout_eye.glb` |
| `mmr_lancer` | LANCER | MMR | `mmr_lancer/mmr_lancer_three_view_weapon_sheet.png` | `mmr_lancer/DESIGN.md` | `../3D/models/mmr_lancer.glb` |
| `hmr_iron_wall` | IRON WALL | HMR | `hmr_iron_wall/hmr_iron_wall_three_view_weapon_sheet.png` | `hmr_iron_wall/DESIGN.md` | `../3D/models/hmr_iron_wall.glb` |
| `hmr_siege_breaker` | SIEGE BREAKER | HMR | `hmr_siege_breaker/hmr_siege_breaker_three_view_weapon_sheet.png` | `hmr_siege_breaker/DESIGN.md` | `../3D/models/hmr_siege_breaker.glb` |

## 共通3D方針

- 座標系は `Y-up`、機体正面は `+Z`。
- 各GLBは武装、盾、バックパック、VFXソケット、当たり判定ヒントを名前付きノードで分離。
- 共通素材はオフホワイト装甲 `#d8d5ca`、赤マーキング `#b64032`、ガンメタル `#15191c`、シアン発光 `#38c7d8`、アンバー発光 `#e1a743`。
- 実装時は `socket_*` ノードを弾発射、VFX、カメラロック、UIハイライトに接続する想定。
- `hitbox_*` ノードはゲーム側で見た目から分離して使うための寸法ヒント。

## 参照ボード

既存の生成デザインボードは `reference_boards/` に保存済みです。

- `reference_boards/ir_lmr_design_board.png`
- `reference_boards/ir_mmr_design_board.png`
- `reference_boards/ir_hmr_design_board.png`
- `reference_boards/mech_invaders_regular_enemy_board.png`
- `reference_boards/colossus_boss_board_01.png`
- `reference_boards/colossus_boss_board_02.png`

## 今回の3D化範囲

現在のMVP実装データに含まれている6プレイアブル機体を、先行して三面図化・GLB化しています。通常敵とCOLOSSUSボスは参照ボードを保存済みなので、同じ命名規約と `socket_*` / `hitbox_*` 契約で追加できます。
