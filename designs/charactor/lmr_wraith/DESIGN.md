# WRAITH

## 三面図

![WRAITH three-view weapon sheet](./lmr_wraith_three_view_weapon_sheet.png)

## 役割

ステルス偵察、電子戦、戦場撹乱。遠目でも細い長脚、透明EW膜、槍状頭部で判別できることを最優先にする。

## 3Dモデル仕様

- 対応モデル: `../../3D/models/lmr_wraith.glb`
- 体型: LMR最細フレーム。脚は標準より長く、胸部と骨盤は小さくまとめる。
- 主要モジュール: `core_torso_chassis`, `exposed_spine_stack`, `ew_membrane_left_outer`, `ew_membrane_right_outer`, `primary_chest_ew_core`
- 素材: 黒い内部フレーム、少量のオフホワイト外装、シアンセンサー、低彩度の赤警告マーク。
- リグ想定: 背面EW膜は左右独立で揺れ・透明度変化。胸部コアはスキャン時にシアン発光を強める。
- 当たり判定: `LMR_SMALL`。細身だがEW膜は基本的に被弾判定へ含めない。

## 武装詳細

### Pulse Rifle

- ノード: `pulse_rifle_right_hand`
- ソケット: `socket_muzzle_primary`
- 役割: 低反動の連射エネルギー弾。ステルス解除後の追撃用。
- ゲーム値: damage `8`, fireRate `8.3`, range `64`
- VFX: シアン短パルス、低輝度マズル、命中時に小さなリングノイズ。

### Emergency Knife

- ノード: `emergency_knife_left_forearm`
- 役割: 接近された時の緊急離脱、コアハック直後の処刑演出。
- 形状: ガンメタル基部、細い白装甲ブレード、赤いリリースマーク。
- VFX: 短いシアン残光。透明化中は刃先だけを薄く残す。

## 実装メモ

- `socket_ew_pulse_origin` からジャミングリングを発生。
- ステルス中は本体マテリアルの透明度を下げ、シアン輪郭だけ残す。
- LOD2でも背面膜のシルエットと胸部コアは残す。

