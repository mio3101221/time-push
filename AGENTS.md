# 時間の概念を表現する、ブラウザで動くアプリ

## 技術要件
- 言語は JavaScript を使う
- 表示はすべて PixiJS で描く。ほかの表示ライブラリは使わない
- PixiJS は CDN から、バージョンを固定して読み込む
- 現在時刻は毎フレーム Date から取得する。カウンタを足して時間を数えない
- ビルドツール（Vite など）は使わない。Live Server で index.html を開いて動くこと

## 構成
- index.html はルートに置く。CSS は css/、JS は js/ に置く
- JS は役割ごとにモジュールに分ける（main.js は組み立てだけ）
- 読み込みのパスは相対で書く（「/」で始めない）

## Git の進め方
- Gitflow に従う。main と develop に直接コミットしない
- feature は develop から作り、develop に戻す。マージは --no-ff で行う
- プルリクエストは作らない。マージは手元で行い、push する
- ブランチ名は feature/英小文字-ハイフン、release/1.0.0 の形にする
- リリースのタグは 1.0.0 の形で、main に付ける
- push するときは、タグも送る