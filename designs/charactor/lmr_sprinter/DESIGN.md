# SPRINTER

## 三面図

![SPRINTER three-view weapon sheet](./lmr_sprinter_three_view_weapon_sheet.png)

## 役割

高速攪乱、側面攻撃、デコイ生成。走るための機体であることが一目で伝わる、長い脚とブースターの密度を重視する。

## 3Dモデル仕様

- 対応モデル: `../../3D/models/lmr_sprinter.glb`
- 体型: 細身の上半身、長いランナー脚、後方へ流れる肩装甲。
- 主要モジュール: `swept_shoulder_fin_left/right`, `calf_booster_*`, `heel_fin_*`
- 素材: オフホワイト装甲、黒フレーム、赤レーシングマーク、アンバーのブースター熱。
- リグ想定: ふくらはぎブースターと背部ノズルはダッシュ時に発光、脚はスケート気味に伸びる。
- 当たり判定: `LMR_SMALL`。高速移動用に視覚よりやや太いカプセルで安定させる。

## 武装詳細

### Burst SMG

- ノード: `burst_smg_right_forearm`
- ソケット: `socket_muzzle_primary`
- 役割: 側面から削る短中距離連射武器。
- ゲーム値: damage `6`, fireRate `12.5`, range `48`
- VFX: 小型アンバー熱ポート、短いマズルフラッシュ、横移動時の弾道ブレを軽く表現。

### Dash Blade

- ノード: `dash_blade_left_forearm`
- 役割: ダッシュ接触時の斬撃、ソニックブレイクの視覚コア。
- 形状: 細長い白装甲刃、黒い格納基部、赤いリリースマーク。
- VFX: ダッシュ軌跡に薄い赤橙の弧。デコイは55%透明で同じ刃を残す。

## 実装メモ

- `socket_booster_left/right` からアンバー噴射を出す。
- 回避系アビリティでは足首とふくらはぎノズルの発光を最優先で見せる。
- LOD2では肩フィン、脚、ブースター光だけでSPRINTERと分かる形にする。

