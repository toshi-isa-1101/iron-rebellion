# SIEGE BREAKER

## 三面図

![SIEGE BREAKER three-view weapon sheet](./hmr_siege_breaker_three_view_weapon_sheet.png)

## 役割

長距離構造物破壊、ボス/装甲破り。背負った巨大レールキャノンがシルエットを支配する。

## 3Dモデル仕様

- 対応モデル: `../../3D/models/hmr_siege_breaker.glb`
- 体型: HMRだがIRON WALLより縦長。背部キャノンと展開スタビライザーで砲撃姿勢を作る。
- 主要モジュール: `absurd_backpack_rail_cannon_upper_barrel`, `absurd_backpack_rail_cannon_lower_barrel`, `railgun_cyan_charge_strip`, `missile_pod_left/right`, `unfolded_stabilizer_left/right`
- 素材: 灰白装甲、黒い大型砲、シアンのチャージライン、赤熱バレル。
- リグ想定: 発射前にスタビライザーを開き、チャージ光を後方から銃口へ流す。
- 当たり判定: `HMR_LARGE`。背部砲は見た目上大きいが、プレイヤー機の被弾判定は胴体中心へ寄せる。

## 武装詳細

### Heavy Railgun

- ノード: `absurd_backpack_rail_cannon_upper_barrel`, `absurd_backpack_rail_cannon_lower_barrel`
- ソケット: `socket_railgun_muzzle`
- 役割: フルブレイクショット、装甲破壊、直線高威力ビーム。
- ゲーム値: damage `170` 基準、フルチャージ時 `360`, range `120`
- VFX: シアン帯が走るチャージ、赤白の直線ビーム、発射後に煙と熱ゆらぎ。

### Missile Pod

- ノード: `missile_pod_left`, `missile_pod_right`
- ソケット: `socket_missile_salvo_left`, `socket_missile_salvo_right`
- 役割: 範囲制圧、装甲破壊後の追撃。
- ゲーム値: volleyCount `7`, damage `34`, blastRadius `2.7`
- VFX: 小型赤熱チューブ、遅延警告円、着弾煙。

## 実装メモ

- レールキャノンは本体とは別LODで管理し、遠距離でも線状シルエットを保持。
- スタビライザー展開中は移動制限と精密状態を視覚で同期。
- 発射反動は胸部ではなく背部砲と脚部スタビライザーへ逃がす。

