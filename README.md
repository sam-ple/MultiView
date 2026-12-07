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

## YouTubeの仕様・制限事項（再生機能の実装前に確認）

以下は2026年12月7日に確認した公式仕様と、MultiViewの設計方針です。v0.1はレイアウト試作であり、実際のライブ再生は未検証です。

### 同時視聴と自動再生

- 複数の動画を利用者が個別に再生して同時視聴することと、複数プレイヤーを自動再生することは区別する。
- YouTubeの公式要件では、同一ページ・画面で複数のプレイヤーを同時に自動再生させることは禁止されている。自動再生を行う場合にも表示範囲の条件がある。
- MultiViewでは `autoplay=0` を基本とし、各プレイヤーの再生ボタンを利用者が押す方式とする。チーム一括追加は画面の追加のみで、一括再生はしない。
- 最大9画面はMultiView独自の目標であり、YouTubeが9画面の同時再生を保証しているわけではない。実際の再生可能数はブラウザ・端末・回線などに依存する。

### プレイヤーのサイズ

| 項目 | サイズ |
| --- | --- |
| YouTubeの必須最小ビューポート | 200 × 200 CSS px |
| 16:9で高さ200pxを満たす最小の目安 | 356 × 200 CSS px（端数は切り上げ） |
| YouTube推奨の16:9サイズ | 480 × 270 CSS px |
| 3×3配置に必要な映像領域の目安 | 1068 × 600 CSS px以上（余白・操作バー・左メニューを除く） |

- 上記は映像プレイヤー自体のサイズであり、外側のカードや操作バーは含まない。標準操作ボタンが十分に表示できることも必要。
- 画面が狭い場合は、プレイヤーを規定サイズ未満に縮めず、列数を減らす・スクロールを許可するなどの方法を検討する。
- v0.1のダミー枠はこの最小サイズを保証していないため、YouTube対応時にレイアウトを再検証する。

### ライブURLとAPIを使用しない理由

| URL形式 | 対応方針 |
| --- | --- |
| `https://www.youtube.com/watch?v=VIDEO_ID` | 対応予定 |
| `https://www.youtube.com/live/VIDEO_ID` | 対応予定 |
| `https://youtu.be/VIDEO_ID` | 対応予定 |
| `https://www.youtube.com/@HANDLE/live` | 対象外 |
| `https://www.youtube.com/channel/CHANNEL_ID/live` | 対象外 |

- 公式埋め込みは `https://www.youtube.com/embed/VIDEO_ID` を使用する。動画固有のURLから動画IDを取り出せば、YouTube Data APIのキーは不要。
- チャンネル固定の `/live` は視聴ページへの誘導用であり、URL自体に現在の動画IDが含まれない。GitHub Pages上のJavaScriptから別オリジンのページやリダイレクト先を自由に読み取ることはできず、公式の動画ID指定方式にそのまま渡せない。
- `embed/live_stream?channel=CHANNEL_ID` は現行の公式プレイヤー仕様で安定動作が保証された方式として確認できていないため採用しない。固定URLからのスクレイピングや非公式APIによる取得も行わない。
- 大会当日の個別ライブURLを `data/teams.json` の `url` に手動登録する。配信枠が変わった場合は更新が必要。未設定の参加者は再生できない状態として扱う。
- 配信中・配信終了などの自動判定や検索は実装しない。YouTube Data APIは使用しないが、音量・再生状態などの操作にはAPIキー不要の公式 IFrame Player API を使用する予定。

### 埋め込み・操作・公開時の注意

- 配信者が埋め込みを許可していない動画、非公開動画、地域・年齢等の制限がある動画は再生できない場合がある。制限を回避せず、YouTube本体で開くリンクを用意する。
- YouTubeの広告・標準操作・ロゴ等を妨げない。削除、移動、拡大などの独自UIはプレイヤーの外側に置く。
- `Referer` を抑制しない。IFrame Player API利用時には `origin` も適切に設定し、GitHub Pagesで動作確認する。エラー101/150（埋め込み不可）、153（識別情報不足）等を考慮する。
- 映像を再配信・ダウンロードせず、公式プレイヤーで視聴する。再生数を人為的に増やす用途には使用しない。
- 個別拡大で他の映像を非表示にする場合は、バックグラウンド再生にならないよう停止・一時停止を検討する。配置変更時には可能な限りプレイヤーを再生成しないが、再生維持は要検証。
- 配信ごとの遅延差や画質、CPU/GPU・通信負荷があるため、完全な同期や9画面での安定再生は保証しない。
- YouTube対応の一般公開前に、最新の規約・ブランド表示・利用規約へのリンク・プライバシーポリシーと同意要件（埋め込みによるGoogle/YouTubeへのデータ送信を含む）を確認し、必要な対応を行う。

### 公式参考資料

- [YouTube API Services — Required Minimum Functionality](https://developers.google.com/youtube/terms/required-minimum-functionality?hl=ja) — サイズ、自動再生、プレイヤーの表示、識別情報
- [YouTube Embedded Players and Player Parameters](https://developers.google.com/youtube/player_parameters?hl=ja) — 埋め込みURL、パラメータ
- [YouTube IFrame Player API Reference](https://developers.google.com/youtube/iframe_api_reference?hl=ja) — プレイヤー操作、エラー
- [YouTube API Services — Developer Policies](https://developers.google.com/youtube/terms/developer-policies?hl=ja) — 利用条件、広告、プライバシー等
- [YouTube 利用規約](https://www.youtube.com/t/terms)

## Disclaimer

本プロジェクトは個人による非公式ファンメイドツールです。大会主催者、参加者、YouTube、Twitch、MiLuNeとは提携していません。参加者情報は敬称略・順不同です。
