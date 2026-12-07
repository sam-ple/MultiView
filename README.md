# MultiView

大鉄千大会2026冬をきっかけに制作した、複数視点のライブ観戦を想定する非公式Webアプリです。

既に [MiLuNe（大鉄千大会2026冬）](https://milune-live.com/events/daitetsusen-2026-winter) という便利な観戦サービスが存在することは承知しています。それでも、マルチビューアのUI設計や画面配置、操作性に興味があり、自分でも一から作ってみたいと思い開発を始めました。

## v0.1 — Layout Preview

**現時点ではレイアウトの試作のみです。ライブ映像の再生・配信状況の取得は行いません。**

- 赤・黄・水色・ピンク・紫の5チーム、25名
- 個別の追加・削除、チーム一括追加（空き枠まで）、全削除
- 最大9画面、16:9を維持した自動レイアウト
- ドラッグ＆ドロップで位置交換、矢印ボタンでも入れ替え可能
- 1画面への拡大と全体表示への復帰（Esc）
- 左メニューの開閉（M）、チームの折りたたみ、参加者検索
- PC向けダークテーマ。狭い画面では列数を減らして縦スクロール

## 公開方法（GitHub Pages）

1. GitHubで `multiview` という空のリポジトリを作成します。
2. このフォルダの**中身**（`index.html`、`css`、`js`、`data`、`README.md`）をリポジトリ直下にアップロードします。
3. **Settings → Pages → Build and deployment** を開き、Source を **Deploy from a branch**、Branch を **main / (root)** に設定して保存します。
4. 公開されたURL `https://<GitHubユーザー名>.github.io/multiview/` を開きます。

HTML/CSS/JavaScriptのみ。ビルド、APIキー、バックエンド、データベースは不要です。

## ローカルで試す

プロジェクトのルートで、Pythonが入っている場合は以下を実行します。

```sh
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開きます。ES ModulesとJSONの読み込みを使用するため、`index.html` をダブルクリックする `file://` ではなくHTTP経由で開いてください。

## ファイル構成

```text
multiview/
├── index.html
├── README.md
├── css/style.css
├── js/main.js
├── js/layout.js
└── data/teams.json
```

## 今後の予定（未実装）

- `data/teams.json` の `url` に大会ライブの直接URLを登録し、YouTube公式埋め込みプレイヤーを追加
- `watch?v=...`、`/live/動画ID`、`youtu.be/動画ID` に対応予定。チャンネル固定の `/@handle/live` は対象外
- YouTube Data APIによるライブ検索や状態の自動判定は行わない
- プレイヤーを再生成せず配置変更する構造を活用し、実際の再生維持を検証
- YouTube対応が安定した後にTwitch対応を検討

## Disclaimer

本プロジェクトは個人による非公式ファンメイドツールです。大会主催者、参加者、YouTube、Twitch、MiLuNeとは提携していません。参加者情報は敬称略・順不同です。
