# SCOUT-EYE

## 三面図

![SCOUT-EYE three-view weapon sheet](./lmr_scout_eye_three_view_weapon_sheet.png)

## 役割

索敵、マーキング、敵アビリティ阻害。胸部の大型単眼と肩センサーポッドが最重要シルエット。

## 3Dモデル仕様

- 対応モデル: `../../3D/models/lmr_scout_eye.glb`
- 体型: LMRの中ではやや丸く、胴体に大型光学コアを持つ。
- 主要モジュール: `large_chest_eye_outer_ring`, `large_chest_eye_emissive_core`, `shoulder_sensor_pod_left/right`, `recon_drone_deployed_preview`
- 素材: オフホワイト装甲、シアン/ブルー光学ガラス、バイオレットの校正ライト。
- リグ想定: 胸部単眼は別メッシュとして径方向スキャンを流す。肩ポッドは展開・回転可能。
- 当たり判定: `LMR_SMALL`。胸部コアは視覚的弱点に見えるが、プレイヤー機なので被ダメ弱点化しない。

## 武装詳細

### Marker Carbine

- ノード: `marker_carbine_right_hand`
- ソケット: `socket_muzzle_primary`
- 役割: ダメージよりマーキング維持を重視する中距離カービン。
- ゲーム値: damage `7`, fireRate `7.2`, range `72`
- VFX: 命中時にシアンレティクル、マーキング対象へ細いスキャンライン。

### Recon Drone

- ノード: `recon_drone_deployed_preview`
- 役割: 偵察、ビーコン、オーバーウォッチの視覚起点。
- 形状: 丸いコア、左右ペタル、吊り下げセンサー。肩ポッドから射出する想定。
- VFX: シアン扇形スキャン、赤いマーキングレーザー。

## 実装メモ

- `socket_scan_origin` から広域スキャンリングを出す。
- 敵に付与するマーカーは胸部単眼の発光タイミングと同期。
- UI上のロック対象は `socket_camera_lock` ではなく胸部コア位置を優先してもよい。

