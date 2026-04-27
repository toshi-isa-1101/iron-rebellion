# IRON WALL

## 三面図

![IRON WALL three-view weapon sheet](./hmr_iron_wall_three_view_weapon_sheet.png)

## 役割

前線制御、盾壁、押し返し。巨大な盾と箱型の重装甲で、視聴者にも守備役だと一瞬で伝える。

## 3Dモデル仕様

- 対応モデル: `../../3D/models/hmr_iron_wall.glb`
- 体型: 短く強い脚、広い肩、前面に重心を置いたHMR防衛型。
- 主要モジュール: `heavy_shield_reusable_collision_mesh`, `deployed_barrier_preview_plane`, `shock_pile_right_arm_driver`, `front_armor_skirt`
- 素材: 傷ついたオフホワイト装甲、赤い盾パネル、アンバーのバリア発生器、厚い黒フレーム。
- リグ想定: 盾は本体から分離し、防御状態では前方へ展開。アンカー中は足首と膝を固定。
- 当たり判定: `HMR_LARGE`。盾面はゲーム側でダメージ軽減、背面と側面は通常判定。

## 武装詳細

### Heavy Shield

- ノード: `heavy_shield_reusable_collision_mesh`
- ソケット: `socket_shield_barrier_origin`
- 役割: 盾壁生成、ブルドーザーチャージ、防御可視化。
- ゲーム値: damage `12`, fireRate `4`, range `56`, knockbackForce `0.55`
- VFX: アンバー透明面、エッジノイズ、被弾時に盾面だけフリッカー。

### Shock Pile

- ノード: `shock_pile_right_arm_driver`
- ソケット: `socket_shock_pile_tip`
- 役割: 近距離衝撃、押し返し、ショックウェーブスラム。
- ゲーム値: damage `160`, fireRate `0.7`, range `5`, knockbackForce `1.0`
- VFX: 先端の赤熱、接地時の短いアンバー衝撃波。

## 実装メモ

- 盾面はゲーム内コリジョンとVFXを別管理にする。
- `deployed_barrier_preview_plane` は実装時の位置確認用。最終描画では専用シェーダーに置換推奨。
- LOD2でも盾の面積とアンバー発光は削らない。

