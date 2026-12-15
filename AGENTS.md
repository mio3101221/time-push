# 時間の概念を表現する、ブラウザで動くアプリ

## 技術要件
- 言語は JavaScript を使う
- 表示はすべて PixiJS で描く。ほかの表示ライブラリは使わない
- PixiJS は CDN から、バージョンを固定して読み込む
- 経過時間は、開始した瞬間の時刻との差で計算する。カウンタを足して時間を数えない
- ビルドツール（Vite など）は使わない。Live Server で index.html を開いて動くこと
- 画像は assets/images/ の背景透過 PNG を使い、PixiJS の Assets.load で読み込んで Sprite で表示する

## 構成
- index.html はルートに置く。CSS は css/、JS は js/ に置く
- JS は役割ごとにモジュールに分ける（main.js は組み立てだけ）
- `index.html` はアプリの起点、`css/style.css` はページと PixiJS キャンバスの表示設定を担当する
- `js/main.js` はステージを選び、共通シーンを起動する
- `js/config.js` は各画面の文字サイズ、色、位置の設定をまとめる
- `js/fitText.js` は表示枠の幅に合わせて文字サイズを調整する
- `js/createScene.js` は PixiJS アプリの初期化と共通タイトル表示を担当する
- `js/homeScreen.js` はホーム画面の描画、演出、ラウンド開始入力を担当する
- `js/rounds.js` は登録済みステージのラウンド進行、採点、評価画面を担当する
- `js/stages/index.js` はステージ番号と各ステージの生成処理を登録する
- `js/stages/stage1.js` はステージ1「将軍の草履」のルール、入力、描画を担当する
- `js/stages/stage2.js` はステージ2「お好み焼き」のルール、入力、描画を担当する
- `js/stages/stage3.js` はステージ3「卵」のルール、入力、描画を担当する
- ステージを追加するときは `js/stages/stageN.js` を作り、`js/stages/index.js` に登録する
- 読み込みのパスは相対で書く（「/」で始めない）
- 作業を始める前に、必ず spec.md を読み、今の実装と食い違っている点を確かめる

## Git の進め方
- Gitflow に従う。main と develop に直接コミットしない
- feature は develop から作り、develop に戻す。マージは --no-ff で行う
- プルリクエストは作らない。マージは手元で行い、push する
- ブランチ名は feature/英小文字-ハイフン、release/1.0.0 の形にする
- リリースのタグは 1.0.0 の形で、main に付ける
- push するときは、タグも送る