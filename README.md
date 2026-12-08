# MultiView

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

通常版の v0.3 のコードと `teams.json` は変更していません。固定ライブURLの検証専用に [live-test.html](./live-test.html) を追加しました。GitHub Pages の `/multiview/live-test.html` を直接開いてください。既存リポジトリにはこのHTMLだけ追加しても動作します（チャンネル候補をHTMLに内蔵）。

- A：動画固有URLから `/embed/VIDEO_ID` を生成する公式方式（比較用）。
- B：`/embed/live_stream?channel=CHANNEL_ID` の旧来方式。現行の公式仕様では安定動作が保証されていないため、通常版には採用しない。
- C：チャンネル固定 `/live` ページを直接iframeに指定する参考実験。埋め込み拒否が想定され、回避はしない。
- 大会参加者の候補に加え、Lofi Girl（チャンネルID `UCSJ4gkVC6NrvII8umztf0Ow`）を比較用として登録。配信状態・個別URLが現在も有効かは利用者が確認する。複数のライブがある場合はBの選択先がAと異なる可能性もある。
- まず別タブでLIVE中であることを確認し、現在の動画URLをAで再生。その後Bを試す。配信終了・Aも再生不可なら判定保留。Cは参考。自動取得・自動再生は行わない。
- 同時に表示する検証iframeは1つ。切り替え・停止で破棄する。テストページの音量操作はYouTube標準操作を使用する。
- 実際のYouTube再生結果は未確認。成功した場合でも、非保証の方式を本番に採用するかは別途判断する。

## v0.3 — Audio Preview

**YouTube直接URLの再生に、初期ミュート・個別音量・全ミュートを追加。YouTube Data APIは使用しません。**

- v0.2の直接URLによる再生はユーザー環境で確認済み。日向まるのテスト配信は終了済み（大会本番用ではなく、アーカイブの公開状況は未確認）。
- YouTube公式 IFrame Player API（APIキー不要）を最初の動画追加時に読み込む。`onReady` でミュートし、音量は初期100%。自動再生なし。
- 各視点のミュート解除・音量調整（0〜100%）・全ミュートに対応。スライダー操作だけではミュート解除しない。複数の音声ONも可能。公式操作で変更した音量・ミュートは約0.5秒間隔で取得する（反映に遅延あり）。
- 追加・削除・位置交換では既存iframeをDOM上に保持する。拡大中に隠れる視点は一時停止し、iframeと音量設定を保持。全体表示に戻しても自動再開しない。必要に応じて個別に再生ボタンを押す。
- チャンネル候補一覧は [channel.md](./channel.md)。`data/teams.json` にチャンネルの外部リンクも登録。左メニューの ↗ または各カードの LIVE確認から固定ライブページを開ける。ライブ中かどうかは判定しない。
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
2. このフォルダの**中身**（`index.html`、`privacy.html`、`css`、`js`、`data`、`README.md`、`channel.md`）をリポジトリ直下にアップロードします。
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
├── channel.md
├── privacy.html
├── css/style.css
├── js/main.js
├── js/layout.js
├── js/players/youtube.js
└── data/teams.json
```

## 配信URLの設定

`data/teams.json` の各メンバーの `url` に動画固有のライブURLを設定します。配信枠が未定なら空文字 `""` のままにします。神視点・公式配信も同じ形式です。`channelUrl` / `channelLiveUrl` は外部リンク専用で、`url` とは独立して管理します。

```json
{"id":"hinata","name":"日向まる","x":"Hinataa8_","url":"https://www.youtube.com/watch?v=zBl7413ZHMI"}
```

GitHub Pagesでは変更を公開対象ブランチに反映すると再デプロイされます。テスト用URLは大会当日のURLに差し替えてください。

## 今後の予定（未実装）

- v0.3の実際の音量操作・複数画面の負荷・一時停止と再生維持を検証
- 固定 `/live` URLの実験ページで実機検証（通常版は非対応）
- Twitch対応
- MiLuNeでは大会前にも参加者の現在の配信が表示されたというユーザー確認あり。取得方法は未確認。MultiViewでは自動取得は実装しない。

## YouTubeの仕様・制限事項（再生機能の実装前に確認）

以下は2026年12月7日に確認した公式仕様と、MultiViewの設計方針です。v0.2の直接URLによる再生はユーザー環境で確認済み。v0.3の音量管理・一時停止は実プレイヤーで要検証です。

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
- v0.3ではカード幅を最低358px（左右の枠線2pxを含む）とし、映像領域の高さ200px以上を確保する。狭い場合は横スクロールも許可する。

### ライブURLとAPIを使用しない理由

| URL形式 | 対応方針 |
| --- | --- |
| `https://www.youtube.com/watch?v=VIDEO_ID` | 対応 |
| `https://www.youtube.com/live/VIDEO_ID` | 対応 |
| `https://youtu.be/VIDEO_ID` | 対応 |
| `https://www.youtube.com/@HANDLE/live` | 対象外 |
| `https://www.youtube.com/channel/CHANNEL_ID/live` | 対象外 |

- 公式埋め込みは `https://www.youtube.com/embed/VIDEO_ID` を使用する。動画固有のURLから動画IDを取り出せば、YouTube Data APIのキーは不要。
- チャンネル固定の `/live` は視聴ページへの誘導用であり、URL自体に現在の動画IDが含まれない。GitHub Pages上のJavaScriptから別オリジンのページやリダイレクト先を自由に読み取ることはできず、公式の動画ID指定方式にそのまま渡せない。
- `embed/live_stream?channel=CHANNEL_ID` は現行の公式プレイヤー仕様で安定動作が保証された方式として確認できていないため採用しない。固定URLからのスクレイピングや非公式APIによる取得も行わない。
- 大会当日の個別ライブURLを `data/teams.json` の `url` に手動登録する。配信枠が変わった場合は更新が必要。未設定の参加者は再生できないダミー枠として扱う。
- 配信中・配信終了などの自動判定や検索は実装しない。YouTube Data APIは使用しないが、音量・再生状態などの操作にはAPIキー不要の公式 IFrame Player API を使用する。

### 埋め込み・操作・公開時の注意

- 配信者が埋め込みを許可していない動画、非公開動画、地域・年齢等の制限がある動画は再生できない場合がある。制限を回避せず、YouTube本体で開くリンクを用意する。
- YouTubeの広告・標準操作・ロゴ等を妨げない。削除、移動、拡大などの独自UIはプレイヤーの外側に置く。
- `Referer` を抑制しない。IFrame Player API利用時には `origin` も適切に設定し、GitHub Pagesで動作確認する。エラー101/150（埋め込み不可）、153（識別情報不足）等を考慮する。
- 映像を再配信・ダウンロードせず、公式プレイヤーで視聴する。再生数を人為的に増やす用途には使用しない。
- 個別拡大で他の映像を非表示にする場合は、IFrame Player APIで一時停止し、iframeを保持する。非表示のプレイヤーでのバックグラウンド再生は行わず、復帰時に自動再開もしない。実際の停止・再生維持は要検証。
- 配信ごとの遅延差や画質、CPU/GPU・通信負荷があるため、完全な同期や9画面での安定再生は保証しない。
- YouTube対応の一般公開前に、最新の規約・ブランド表示・利用規約へのリンク・プライバシーポリシーと同意要件（埋め込みによるGoogle/YouTubeへのデータ送信を含む）を確認し、必要な対応を行う。

### 公式参考資料

- [YouTube API Services — Required Minimum Functionality](https://developers.google.com/youtube/terms/required-minimum-functionality?hl=ja) — サイズ、自動再生、プレイヤーの表示、識別情報
- [YouTube Embedded Players and Player Parameters](https://developers.google.com/youtube/player_parameters?hl=ja) — 埋め込みURL、パラメータ
- [YouTube IFrame Player API Reference](https://developers.google.com/youtube/iframe_api_reference?hl=ja) — プレイヤー操作、エラー
- [YouTube API Services — Developer Policies](https://developers.google.com/youtube/terms/developer-policies?hl=ja) — 利用条件、広告、プライバシー等
- [YouTube 利用規約](https://www.youtube.com/t/terms)

## Twitchの仕様・制限事項（v0.6）

2026年12月8日確認。以下ではTwitch公式の要件と、MultiViewの実装・運用方針を区別します。公式埋め込みを使用していても、個々の配信の再生や規約適合が保証されるわけではありません。

### 埋め込み方式とURL

| URL形式 | v0.6の対応 |
| --- | --- |
| `https://www.twitch.tv/CHANNEL` | ライブ（チャンネル指定） |
| `https://www.twitch.tv/videos/VIDEO_ID` | VOD（動画指定） |
| Twitchクリップ・コレクション | 対象外 |

- `js/players/twitch.js` は公式の `https://player.twitch.tv/js/embed/v1.js` を必要時に読み込み、`Twitch.Player` を生成します。ライブは `channel`、VODは `video: "vVIDEO_ID"` を指定します。
- Twitch Helix API、Client ID、OAuthトークン、独自のバックエンドは使用しません。ライブ状態の検索や過去配信の自動取得も行いません。
- 公開環境はHTTPSを使用し、`parent: [location.hostname]` を指定します。例：`username.github.io`（スキームや `/multiview/` は含めない）。別サイトのiframe内で運用する場合は、関連する親ドメインの指定を別途確認します。公式要件に反すると再生できない場合があります。ローカルHTTPは画面・JSON等の開発確認用とし、Twitch再生はHTTPSの公開先で検証します。

### プレイヤーサイズと画面配置

| 項目 | サイズ |
| --- | --- |
| Twitch公式の最低幅・高さ | 400 × 300 CSS px |
| MultiViewの16:9映像領域の最低目安 | 534 × 300 CSS px |
| MultiViewのカード最低幅（枠線込み） | 536 CSS px |
| 3列配置の最低幅（カード間10px込み） | 1628 CSS px |

- Twitchを含む表示では、映像領域を最低534×300pxとする設計です。左メニュー、操作バー、余白は別途必要です。YouTubeのみの場合は従来の最低カード幅358pxを使用します。
- 利用可能な領域が狭いときは列数を減らし、縦・横スクロールを許容します。スマホや小型ウィンドウで9画面を一度に見渡せるとは限りません。
- 公式プレイヤーの操作・ロゴ・広告を覆わず、独自の操作UIはプレイヤーの外側に配置する方針です。

### 再生・音量と同時視聴

- MultiViewは `autoplay: false`、`muted: true` を指定し、利用者の手動再生を基本とします。初期音量は100%で、ミュート解除までは無音です。音量変更とミュートは別々に扱います。
- Twitchの音量値0〜1をMultiViewの0〜100%へ変換し、YouTubeと共通の操作にしています。個別音量、個別ミュート、全ミュートを実装しています。
- 拡大表示で隠れる視点は一時停止する設計で、元の表示に戻しても自動再開しません。並べ替えでは既存のプレイヤーを保持します。実機での再生維持・停止動作は要検証です。
- 最大9画面はアプリ側の上限であり、TwitchやYouTubeが同時再生数を保証するものではありません。端末、回線、広告、画質、ブラウザの自動再生制限等により再生状態は変わります。特にモバイルでは利用者による再生操作が必要です。

### ライブ終了後とVODの保存期間

YouTubeでは同じ動画IDのままアーカイブを視聴できる場合がありますが、Twitchのチャンネル指定は特定の過去配信を指しません。配信終了後は管理者が該当VODのURLを企画JSONに登録します。LIVEとARCHIVEのページ自体は分けません。

Twitch公式ヘルプによる通常の過去配信の保存期間：

| 配信者・アカウントの区分 | 保存期間 |
| --- | --- |
| 一般 | 7日 |
| アフィリエイト | 14日 |
| パートナー、Prime、Turbo対象 | 60日 |

- 保存設定が無効ならVODが残らない場合があります。公開設定、削除、権利上の制限等によっても視聴できなくなります。上記は通常の過去配信の期限で、ハイライト等とは区別します。
- MultiViewは映像を保存しません。企画JSONを残してもVODが永続するわけではありません。視聴不能になった場合は配信者が公式に公開している代替アーカイブがあれば管理者が差し替えます。視聴制限は回避しません。
- じんたっちのTwitch 3本はユーザー提供URLを登録済みですが、各配信者の保存区分、実際の期限、公開状態は未確認です。

### 管理者向けJSON設定

`setup.html` で企画を選択し、配信URLを登録します。TwitchはチャンネルURLとVOD URLの両方を受け付けます。出力したJSONで `data/events/` の該当ファイルを更新します。例えば、じんたっちのシャークんの設定は次のとおりです。

```json
{
  "id": "sharken",
  "name": "シャークん",
  "url": "https://www.twitch.tv/videos/2951908927",
  "channelUrl": "https://www.twitch.tv/sharkenwt",
  "channelLiveUrl": "https://www.twitch.tv/sharkenwt",
  "twitchChannel": "sharkenwt"
}
```

`url` が再生対象、チャンネル情報は外部リンク等のための情報です。ライブ時には `url` にチャンネルURLを設定できます。URLの形式検査は公開状態や配信者本人の確認を意味しません。

### 今後の時間指定・チャット（v0.6では未実装）

| 機能 | Twitch公式APIでの対応・方針 |
| --- | --- |
| 再生・一時停止 | `play()` / `pause()`。一括再生はブラウザ制限等を検証してから採用 |
| 再生位置の取得・時間移動 | VODのみ `getCurrentTime()` / `getDuration()` / `seek(seconds)` |
| ライブへの時間移動 | `seek()` はライブ非対応 |
| ライブチャット | チャンネル名と親ドメインによる公式チャット埋め込み |

- アーカイブでは `1:30:00`（5400秒）など、指定した再生位置へ全視点を移動するシンプルな操作を優先します。配信開始時刻や編集・広告・バッファリングの差があるため、同じゲーム場面や完全同期は保証しません。
- チャットは `https://www.twitch.tv/embed/CHANNEL/chat?parent=HOSTNAME` の公式方式を候補とします。閲覧・投稿はTwitch側のログイン状態、チャット制限、ブラウザ設定、表示状態に従います。チャンネルチャットとVODのチャットリプレイは区別し、後者を同じURLで再現できるとは想定しません。
- 独自の認証・チャットAPI、高度な自動同期は現段階で導入しません。

### 規約・プライバシーと公開前の確認

- Twitch公式の埋め込み要件およびDeveloper Services Agreementに従います。広告、操作機能、ブランド表示への干渉や、視聴数の人為的な操作、無断での映像保存・再配信は行いません。
- 開発者契約は、実質的な追加コンテンツやデータを提供せずTwitchの体験を複製するサイト等にも制限を設けています。MultiViewは企画別の複数視点整理・共通操作を付加価値とする設計ですが、それだけで規約適合を断定せず、一般公開前に最新条項を確認します。Twitchは埋め込み利用を制限・撤回できる点にも留意します。
- Twitch視点の追加時に外部サービスへ接続し、IPアドレス、ブラウザ情報、参照元等が送信される場合があります。CookieやログインはTwitch側の仕様に従います。MultiView独自のアカウント・視聴履歴保存はありません。現行の [privacy.html](./privacy.html) を参照し、公開地域に応じた同意要件等は別途確認します。
- 再生できない場合は公式サイトへのリンクを利用します。まず公開URLのHTTPS・parent、映像領域のサイズ、元動画の公開状態、ブラウザ制限を確認します。

### 実機確認チェックリスト

- [ ] GitHub PagesでTwitchのライブ・VODが再生できる
- [ ] YouTube 6視点とTwitch 3視点を同時に表示・手動再生できる
- [ ] 初期ミュート、個別音量、全ミュートが両サービスで機能する
- [ ] 拡大・復帰・並べ替え・削除で意図しない再生や音声が発生しない
- [ ] PC・スマホの表示領域が最小サイズ要件を満たし、操作できる
- [ ] オフライン・期限切れVOD・埋め込みエラー時に公式サイトへ移動できる
- [ ] 公開前の規約・プライバシー確認

### 公式参考資料

- [Embedding Twitch](https://dev.twitch.tv/docs/embed/) — HTTPS、parent、表示要件
- [Video & Clips](https://dev.twitch.tv/docs/embed/video-and-clips/) — サイズ、Player API、再生操作
- [Chat](https://dev.twitch.tv/docs/embed/chat/) / [Embedding Everything](https://dev.twitch.tv/docs/embed/everything/) — チャット埋め込み
- [Twitchのオンデマンドコンテンツ](https://help.twitch.tv/s/article/video-on-demand?language=ja) — 保存期間・保存設定
- [Twitch Developer Services Agreement](https://legal.twitch.com/legal/developer-agreement) — 開発者契約
- [Twitch利用規約](https://www.twitch.tv/p/ja-jp/legal/terms-of-service/) / [プライバシー通知](https://www.twitch.tv/p/ja-jp/legal/privacy-notice/)

## Disclaimer

本プロジェクトは個人による非公式ファンメイドツールです。大会主催者、参加者、YouTube、Twitch、MiLuNeとは提携していません。参加者情報は敬称略・順不同です。


## 配信URL登録ツール（setup.html）

管理者向けの補助ページです。v0.6では `setup.html` から企画を選択し、YouTubeの動画固有URLまたはTwitchのチャンネル・VOD URLを入力します。出力した企画別JSONでリポジトリの `data/events/` にある同名ファイルを置き換えて公開します。一般利用者には入力不要です。形式検証のみで、配信中かどうかは自動判定しません。ページ自体は公開され、認証やGitHub書き込み機能はありません。

### Live Lab 検証結果（2026-12-07、利用者環境）

- A: 動画ID埋め込み 成功
- B: チャンネルIDによる live_stream 埋め込み 失敗
- C: 固定 /live 直接埋め込み 失敗

現段階では A のみを採用します。
