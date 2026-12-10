# MultiView

<!-- folder-layout-v1 -->
## 現在のファイル配置

公開視聴URL・JSON形式・GitHub Pages の main / (root) 設定は変更しません。

- 管理ツール: [setup.html](./admin/setup.html) / [setup2.html](./admin/setup2.html) / [collector.html](./admin/collector.html)
- 技術検証: [live-test.html](./labs/live-test.html) / [oembed-test.html](./labs/oembed-test.html) / [rss-test.html](./labs/rss-test.html)
- 技術資料: [channel.md](./docs/channel.md) / [creators.md](./docs/creators.md) / [github-pages.md](./docs/github-pages.md) / [multiview-services.md](./docs/multiview-services.md) / [ogp.md](./docs/ogp.md) / [twitch.md](./docs/twitch.md) / [youtube.md](./docs/youtube.md)

以下の旧バージョン記録にあるルート直下の管理・検証ページ名は、当時の配置です。現在は上記リンクを使用してください。


## v0.8 — メイン視点・公式チャット・UI改善

- トップページは既存OGP画像の企画カードを使用し、一般利用者向けに視点数を表示。専用画像がなければ共通画像にフォールバック。
- 拡大ボタンでメイン視点を上部へ配置し、その他の視点は下部に残す。既存の動画iframeは再生成・移動・一時停止せず、CSSのサイズと順序のみ変更。全体表示に戻すにはEscまたは全体表示ボタン。個別音量・50%初期音量・初期ミュート・手動再生は維持。
- メイン視点のチャットボタンで公式チャットを1件だけ読み込む。閉じるか全体表示に戻ると破棄。メイン視点を直接切り替えると対象も切り替える。
- YouTube: 動画IDと現在のホスト名（embed_domain）を利用。モバイルWebでは公式ページへのリンクを提示。ライブ判定は行わず、配信終了後のチャットや投稿は保証しない。
- Twitch: チャンネルURL（ライブ）の場合だけチャンネル名とparentでチャットを埋め込む。VODではチャットリプレイ非対応の案内と公式動画へのリンクを表示。
- 全視点移動はメイン視点表示中も利用できる。再生状態・動画長等の従来の条件は維持。
- スマホの参加者選択を大きくし、狭い画面では16:9より縦長の領域を許容して公式最小サイズを確保する。Twitchは幅400px以上、高さ300px以上が必要なので狭い端末は横スクロールが残る。
- 既存JSON・OGP専用ページ・旧共有URLは変更なし。APIキー、バックエンド不要。
- 実機確認：ライブ中のチャット閲覧・投稿、視点切替時の再生維持、スマホ表示は公開先で要確認。環境のChromium管理ポリシーによりブラウザ遷移がブロックされたため、今回は構文・単体検証のみ。

## SNS共有（v0.7 OGP対応）

- トップ・大鉄千・じんたっちの共有カードを追加。企画一覧からは専用HTMLがある企画の個別URLを開きます。旧 `player.html?event=<ID>` も視聴可能です。
- 画像・メタタグは静的ファイルで提供。新しい企画は従来どおりJSONだけで追加できます。企画別カードは任意で追加できます。
- 視聴画面のHTMLは `player-ui.html` に一元化。すべての企画で共通のJS/CSSを使い、UI変更時の企画別HTML再生成は不要です。共有カードは共通画像を標準とし、企画専用画像は任意です。
- 詳細・共有URL・他のGitHub Pagesへの移設手順は [ogp.md](./docs/ogp.md) を参照。

## 企画作成ツール（試験版）

- [setup.html](./admin/setup.html)：従来どおり、既存企画のURLを更新。
- [setup2.html](./admin/setup2.html)：新規企画を作成。企画名・参加者・配信URL・任意のチーム名/色を設定し、`data/events/<ID>.json` と既存企画を保持した `data/events.json` を生成。両方をそれぞれのパスへ手動で配置してください。
- [creators.md](./docs/creators.md) / [data/creators.json](./data/creators.json)：既存2企画から抽出した31名の共通配信者資料。未確認候補を含む。プレーヤーはこの一覧に依存せず、企画JSON単体で視聴できます。
- YouTube URLの一括oEmbed取得は、利用者が実行したときのみ行います。候補は確認して個別または一括で追加してください。チャンネルURLの一致のみ登録済み候補に使用し、未確認の候補や名前だけで自動統合しません。Twitch VODの所有者は手動選択。失敗時も手動で登録できます。
- APIキー・バックエンド・GitHubへの自動書き込みは不要。チーム分け不要の場合は「参加者」1グループのまま。既存の視聴ページや企画JSONは変更しません。ローカルでsetup2.htmlを開く場合、JSON自動読込はブラウザによって制限されるためファイル読み込みを利用してください。視聴ページの利用はHTTP(S)配信環境を推奨（Twitchは公式HTTPS要件に従う）。

## 技術資料・仕様・制限事項

開発時・一般公開前に確認する技術資料。公式仕様、MultiViewの方針、実機検証、未実装機能を区別して記録します。

- [youtube.md](./docs/youtube.md) — YouTubeの埋め込み、固定ライブURL・oEmbed・RSS検証、サイズ、自動再生、音量、時間指定、チャット、規約
- [twitch.md](./docs/twitch.md) — Twitchの埋め込み、parent、サイズ、ライブとVOD、保存期限、時間指定、チャット、規約
- [github-pages.md](./docs/github-pages.md) — GitHub Pagesの容量・転送量・閲覧制限・負荷対策・運用方針
- [channel.md](./docs/channel.md) — 大鉄千大会の参加者・チャンネル調査記録

| 項目 | YouTube | Twitch |
| --- | --- | --- |
| 公式埋め込みAPI | IFrame Player API | Twitch.Player |
| APIキー | 不要 | 不要 |
| ライブ指定 | 動画固有ID | チャンネル名 |
| アーカイブへの移行 | 同じ動画IDで利用できる場合あり | チャンネルURLからVOD URLに更新 |
| 公式最小サイズ | 200×200 CSS px | 400×300 CSS px |
| MultiViewの16:9映像領域 | 最低356×200（狭い画面では縦長） | 最低534×300（狭い画面では400×300） |
| 音量APIの範囲 | 0〜100 | 0〜1 |
| 時間指定 | `seekTo(seconds, true)` | VODのみ `seek(seconds)` |
| ライブチャット（v0.8） | 動画ID + `embed_domain`、モバイルWeb非対応 | チャンネル名 + `parent` |
| 通常の過去配信の保存 | 公開・保存状態による | 原則7・14・60日（区分による） |

共通方針：初期ミュート・手動再生。広告や公式UIを妨げない。最大9視点はアプリ側の上限で、安定再生を保証しない。ライブとアーカイブは同じ企画ページを使い、高度な自動同期などは必要になってから検討する。

## 独立した技術検証（2026年12月8日）

- [oembed-test.html](./labs/oembed-test.html)：個別動画URLのoEmbed取得はGitHub Pages上で成功（HTTP 200）。固定ハンドル・チャンネルのLIVE URLはHTTP 404。詳細は [youtube.md](./docs/youtube.md#oembed-lab-の検証記録2026年12月8日)。
- [rss-test.html](./labs/rss-test.html)：GitHub Pagesからの直接取得は通信エラー（90ms）、手動XML解析も失敗。ライブIDの掲載有無は判定不能。通常版への採用は見送り。詳細は [youtube.md](./docs/youtube.md#rss-lab-の検証記録2026年12月8日)。
- 通常の視聴ページ・JSON・設定ツールは変更なし。無料・静的ファイルだけで利用可能な構成を維持する。

## v0.7 — 初期音量50%・全視点の時間指定

- YouTubeとTwitchの初期音量を50%に統一。初期ミュート・個別の手動再生は維持する。公式プレーヤーの状態によって反映は遅れる場合がある。
- 視聴ページの「再生時間」に `1:30:00`（時:分:秒）を入力し「全視点移動」を押すと、全体表示中の準備済み視点に一度だけ移動指示を送る。Enterでも操作できる。再生・一時停止は各動画の操作を使う。
- 先に各動画を個別に再生し、必要なら一時停止してから時間指定する。未準備、動画長不明、指定時間が動画長以上、Twitchライブ、YouTubeの再生・一時停止以外の状態は対象外。拡大時は全体表示に戻して操作する。移動指示数と対象外の理由を表示する（移動完了の確認ではない）。
- YouTubeは `seekTo`、Twitch VODは `seek` を利用。YouTubeライブはDVR等の条件によって動作が異なり、アーカイブとの確実な自動判別は行わない。完全なゲーム進行の同期・自動再生・継続的な同期補正は行わない。
- じんたっちの最新12名（YouTube 6、Twitch 6）を収録。最大9画面は維持する。既存の大鉄千JSON、設定ツール、配信者資料はそのまま。
- 公式APIの模擬テストと実機確認を区別する。公開先での音量反映・実動画の時間移動は要確認。

## v0.6 — YouTube / Twitch 混在対応

- じんたっち（2026-12-07）のYouTube 6視点にシャークん・ちーの・ゾムのTwitch VOD 3視点を追加。計9視点。大鉄千JSONは変更なし。
- Twitch公式インタラクティブ埋め込みを使用。VOD URLとチャンネルURL（ライブ）に対応。両者の自動切替・アーカイブ自動取得は行いません。VODは配信者の設定・保存期間により視聴不能になる場合があります。
- URLからサービスを自動判別し、個別音量・ミュート・全ミュート・拡大時の一時停止・並べ替えを共通化。初期ミュート、手動再生。
- Twitchの公式最小サイズ400×300pxに合わせ、Twitchを含む表示は16:9の動画領域を最低534×300pxにする（カード幅536px）。列数を減らし、狭い画面ではスクロール。9画面が常に1画面内に収まるわけではありません。
- HTTPSのGitHub Pagesで現在のホスト名をparentに指定。APIキー、バックエンド不要。setup.htmlも両サービスのURLに対応。
- 公式仕様: https://dev.twitch.tv/docs/embed/video-and-clips/ および https://dev.twitch.tv/docs/embed/ 。チャット・時間指定・一括再生は今後対応。
- 実配信の再生可否・音量制御は公開先で確認してください。


## v0.5 — 企画一覧・共通プレーヤー

- `index.html` は企画一覧。`player.html?event=daitetsusen-2026-winter` と `player.html?event=jintatchi-2026-12-07` は同じプレーヤーを利用します。
- `data/events.json` に企画ID・タイトルを登録し、`data/events/<ID>.json` に参加者を登録します。参加人数・追加配信枠・選択上限はJSONから計算し、同時表示は最大9画面です（参加枠が9未満ならその枠数）。追加配信枠はチームに `"kind": "extra"` を設定します。
- 大鉄千大会は25名と神視点・公式2枠。以前の日向まるのテスト動画は大会用ではないため公開企画JSONのURLから除外し、チャンネル情報は維持しました。じんたっちは提供済みの6本のURLを収録しています。アーカイブ公開状況は未確認です。
- `setup.html` で企画を切り替えてURLを編集し、企画別JSONを出力します。`data/events/` の同名ファイルに反映してください。旧 `data/teams.json` は互換用の旧データとして残していますが、新しい視聴ページ・設定画面では参照しません。
- ライブとアーカイブは同じページ・同じ動画URLを使用します。YouTube再生・個別音量・拡大・並べ替えなど既存機能を維持。Twitch、チャット、時間指定・一括再生は次以降の開発対象です。自動再生は行いません。
- GitHub Pagesにはこのフォルダの中身を同じ階層で配置してください。`player.html`、`js/events.js`、`js/home.js`、`data/events.json`、`data/events/` は新規ファイルです。

以下は過去バージョンの仕様・検証記録です。旧パス `data/teams.json` の記述は当時のものです。


大鉄千大会2026冬をきっかけに制作した、複数視点のライブ観戦を想定する非公式Webアプリです。

既に [MiLuNe（大鉄千大会2026冬）](https://milune-live.com/events/daitetsusen-2026-winter) という便利な観戦サービスが存在することは承知しています。それでも、マルチビューアのUI設計や画面配置、操作性に興味があり、自分でも一から作ってみたいと思い開発を始めました。

## v0.4 — Live Lab（独立した検証ページ）

通常版の v0.3 のコードと `teams.json` は変更していません。固定ライブURLの検証専用に [live-test.html](./labs/live-test.html) を追加しました。GitHub Pages の `/MultiView/live-test.html` を直接開いてください。既存リポジトリにはこのHTMLだけ追加しても動作します（チャンネル候補をHTMLに内蔵）。

- A：動画固有URLから `/embed/VIDEO_ID` を生成する公式方式（比較用）。
- B：`/embed/live_stream?channel=CHANNEL_ID` の旧来方式。現行の公式仕様では安定動作が保証されていないため、通常版には採用しない。
- C：チャンネル固定 `/live` ページを直接iframeに指定する参考実験。埋め込み拒否が想定され、回避はしない。
- 大会参加者の候補に加え、Lofi Girl（チャンネルID `UCSJ4gkVC6NrvII8umztf0Ow`）を比較用として登録。配信状態・個別URLが現在も有効かは利用者が確認する。複数のライブがある場合はBの選択先がAと異なる可能性もある。
- まず別タブでLIVE中であることを確認し、現在の動画URLをAで再生。その後Bを試す。配信終了・Aも再生不可なら判定保留。Cは参考。自動取得・自動再生は行わない。
- 同時に表示する検証iframeは1つ。切り替え・停止で破棄する。テストページの音量操作はYouTube標準操作を使用する。
- 当初は実機未確認。後日の検証結果（A成功、B・C失敗）は [youtube.md](./docs/youtube.md) に記録。

## v0.3 — Audio Preview

**YouTube直接URLの再生に、初期ミュート・個別音量・全ミュートを追加。YouTube Data APIは使用しません。**

- v0.2の直接URLによる再生はユーザー環境で確認済み。日向まるのテスト配信は終了済み（大会本番用ではなく、アーカイブの公開状況は未確認）。
- YouTube公式 IFrame Player API（APIキー不要）を最初の動画追加時に読み込む。`onReady` でミュートし、音量は初期100%。自動再生なし。
- 各視点のミュート解除・音量調整（0〜100%）・全ミュートに対応。スライダー操作だけではミュート解除しない。複数の音声ONも可能。公式操作で変更した音量・ミュートは約0.5秒間隔で取得する（反映に遅延あり）。
- 追加・削除・位置交換では既存iframeをDOM上に保持する。拡大中に隠れる視点は一時停止し、iframeと音量設定を保持。全体表示に戻しても自動再開しない。必要に応じて個別に再生ボタンを押す。
- チャンネル候補一覧は [channel.md](./docs/channel.md)。`data/teams.json` にチャンネルの外部リンクも登録。左メニューの ↗ または各カードの LIVE確認から固定ライブページを開ける。ライブ中かどうかは判定しない。
- 神視点・公式配信は各1枠（配信者・URL未定）。URL未設定の視点もレイアウト確認用に追加可能。
- プレイヤー接続エラーは操作バーに表示。再試行は視点の削除・再追加。YouTube本体で開くリンクも利用可能。
- 実際の音量操作、複数再生、拡大前後のプレイヤー状態は公開先で要検証。一般公開前の規約・プライバシー要件も確認する。

- 赤・黄・水色・ピンク・紫の5チーム、25名
- 個別の追加・削除、チーム一括追加（空き枠まで）、全削除
- 最大9画面、16:9を維持した自動レイアウト
- ドラッグ＆ドロップで位置交換、矢印ボタンでも入れ替え可能
- 1画面への拡大と全体表示への復帰（Esc）
- 左メニューの開閉（M）、チームの折りたたみ、参加者検索
- PC向けダークテーマ。狭い画面では列数を減らして縦スクロール

## 公開方法（GitHub Pages）

1. GitHubで `multiview` という空のリポジトリを作成します。
2. このフォルダの**中身**（`index.html`、`player.html`、`player-ui.html`、`setup.html`、`live-test.html`、`privacy.html`、`css`、`js`、`data`、各Markdownファイル）をリポジトリ直下にアップロードします。
3. **Settings → Pages → Build and deployment** を開き、Source を **Deploy from a branch**、Branch を **main / (root)** に設定して保存します。
4. 公開されたURL `https://<GitHubユーザー名>.github.io/MultiView/` を開きます。

HTML/CSS/JavaScriptのみ。ビルド、APIキー、バックエンド、データベースは不要です。

## ローカルで試す

プロジェクトのルートで、Pythonが入っている場合は以下を実行します。

```sh
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開きます。ES ModulesとJSONの読み込みを使用するため、`index.html` をダブルクリックする `file://` ではなくHTTP経由で開いてください。

## ファイル構成（整理後）

```text
MultiView/
├── index.html / player.html / player-ui.html / privacy.html
├── README.md
├── admin/
│   ├── setup.html
│   ├── setup2.html
│   └── collector.html
├── labs/
│   ├── live-test.html
│   ├── oembed-test.html
│   └── rss-test.html
├── docs/
│   ├── channel.md
│   ├── creators.md
│   ├── github-pages.md
│   ├── multiview-services.md
│   ├── ogp.md
│   ├── twitch.md
│   └── youtube.md
├── assets/ogp/
├── css/
├── data/
│   └── events/live-check.json  # 検証用企画データも維持
├── events/          # 既存の共有URLを維持
├── js/
├── scripts/
├── creators.json    # 旧ルートファイル（保留）
└── （その他の既存ファイルは維持）
```

## 配信URLの設定

現在は `data/events/<ID>.json` の各メンバーの `url` に配信URLを設定します。旧版の `data/teams.json` は新しいページから参照しません。配信枠が未定なら空文字 `""` のままにします。神視点・公式配信も同じ形式です。`channelUrl` / `channelLiveUrl` は外部リンク専用で、`url` とは独立して管理します。

```json
{"id":"hinata","name":"日向まる","x":"Hinataa8_","url":"https://www.youtube.com/watch?v=zBl7413ZHMI"}
```

GitHub Pagesでは変更を公開対象ブランチに反映すると再デプロイされます。テスト用URLは大会当日のURLに差し替えてください。

## 過去バージョンの開発予定（当時の記録）

- v0.3の実際の音量操作・複数画面の負荷・一時停止と再生維持を検証
- 固定 `/live` URLの実験ページで実機検証（通常版は非対応）
- Twitch対応
- MiLuNeでは大会前にも参加者の現在の配信が表示されたというユーザー確認あり。取得方法は未確認。MultiViewでは自動取得は実装しない。

## Disclaimer

本プロジェクトは個人による非公式ファンメイドツールです。大会主催者、参加者、YouTube、Twitch、MiLuNeとは提携していません。参加者情報は敬称略・順不同です。


## 配信URL登録ツール（setup.html）

管理者向けの補助ページです。v0.6では `setup.html` から企画を選択し、YouTubeの動画固有URLまたはTwitchのチャンネル・VOD URLを入力します。出力した企画別JSONでリポジトリの `data/events/` にある同名ファイルを置き換えて公開します。一般利用者には入力不要です。形式検証のみで、配信中かどうかは自動判定しません。ページ自体は公開され、認証やGitHub書き込み機能はありません。

Live Labの検証結果と採用方針は [youtube.md](./docs/youtube.md) を参照してください。
