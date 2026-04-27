# LANCER

## 三面図

![LANCER three-view weapon sheet](./mmr_lancer_three_view_weapon_sheet.png)

## 役割

精密DPS、カウンター射撃、中距離から長距離の主力火力。ライフルの長さと左腕シールドで、MMR内の射撃特化を読ませる。

## 3Dモデル仕様

- 対応モデル: `../../3D/models/mmr_lancer.glb`
- 体型: 標準MMRより縦に長い射撃姿勢。右肩を補強し、足首は安定感を強める。
- 主要モジュール: `rail_lance_right_hand_body_height`, `rail_lance_cyan_barrel_core`, `assault_shield_left_arm`, `reinforced_right_shoulder_plate`
- 素材: きれいめの白装甲、細い赤マーク、シアンの銃身コア、黒い関節。
- リグ想定: 精密姿勢では足首と膝をロックし、ライフルの発光が銃口へ走る。
- 当たり判定: `MMR_MED`。盾は見た目と別の軽量防御ボリュームをゲーム側で追加。

## 武装詳細

### Rail Lance

- ノード: `rail_lance_right_hand_body_height`
- ソケット: `socket_muzzle_primary`
- 役割: 高速貫通弾、精密姿勢、ピアスボルトの中核。
- ゲーム値: damage `14`, fireRate `4.7`, range `74`
- VFX: チャージラインが後端から銃口へ走り、発射時に細い白シアン線を残す。

### Counter-Fire Shield

- ノード: `assault_shield_left_arm`
- ソケット: `socket_counter_fire_edge`
- 役割: 反撃受付、短時間防御、カウンター射撃の起点。
- 形状: IRON WALLより軽量の角型盾。赤斜線は可読性マーク。
- VFX: カウンター成立時に盾の縁へシアン閃光。

## 実装メモ

- プレイヤー照準縮小時は銃身コアだけ輝度を上げる。
- 盾は被弾エフェクトを本体から分離するため、別コライダー化推奨。
- LOD2では長いライフルと盾の二点を必ず残す。

