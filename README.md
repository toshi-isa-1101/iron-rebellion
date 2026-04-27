# IRON REBELLION 3D

PC配信を想定したフルスクリーンWebGL版です。Three.jsで動きます。

## 起動

```powershell
npm install
npm run stream
```

表示されたローカルURLをブラウザで開いてください。配信時はブラウザをフルスクリーンにして、OBSなどでゲーム画面を取り込む想定です。

## ビルド

```powershell
npm run build
npm run preview
```

## 操作

- 移動: WASD / 矢印キー
- 照準: マウス
- 射撃: 自動射撃 / マウス長押し
- タクティカル: Q
- CORE: E / Space
- 機体選択: メニューの機体カード
- フルスクリーン: メニューの FULLSCREEN

## 実装内容

- 6種類のプレイアブル3Dメカ
- 進化ウェーブ制のMECH INVADERS
- 第5波のCOLOSSUS級 ATLAS BREAKER
- 配信用HUD、FPS/ウェーブ/スコア表示
- 16:9配信で見栄えするカメラとフルブリード3Dシーン
