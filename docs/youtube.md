# YouTube — 仕様・制限事項・実装メモ

> v0.9: 現行の管理ツールは [admin/index.html](../admin/index.html)。旧 setup / collector、旧 `data/teams.json`、旧チャンネル項目への言及は過去の仕様・検証記録です。現行のデータ構成は [admin.md](./admin.md) を参照してください。

[README に戻る](../README.md) · [Twitch の仕様](./twitch.md)

2026年12月7日のREADME調査記録を基に、12月8日に時間指定・チャットの公式資料を追加確認して整理。対象はMultiView v0.7（v0.6以前の検証記録も含む）。公式要件、アプリ独自の設計方針、実機検証結果、未実装の候補を区別する。v0.2の直接URL再生は利用者環境で確認済み。音量管理・一時停止・混在再生は公開先で引き続き検証する。

## 同時視聴と自動再生

- 複数の動画を利用者が個別に再生して同時視聴することと、複数プレイヤーを自動再生することは区別する。
- YouTubeの公式要件では、同一ページ・画面で複数のプレイヤーを同時に自動再生させることは禁止されている。自動再生を行う場合にも表示範囲の条件がある。
- MultiViewでは `autoplay=0` を基本とし、各プレイヤーの再生ボタンを利用者が押す方式とする。チーム一括追加は画面の追加のみで、一括再生はしない。
- 最大9画面はMultiView独自の目標であり、YouTubeが9画面の同時再生を保証しているわけではない。実際の再生可能数はブラウザ・端末・回線などに依存する。

## プレイヤーのサイズ

| 項目 | サイズ |
| --- | --- |
| YouTubeの必須最小ビューポート | 200 × 200 CSS px |
| 16:9で高さ200pxを満たす最小の目安 | 356 × 200 CSS px（端数は切り上げ） |
| YouTube推奨の16:9サイズ | 480 × 270 CSS px |
| 3×3配置に必要な映像領域の目安 | 1068 × 600 CSS px以上（余白・操作バー・左メニューを除く） |

- 上記は映像プレイヤー自体のサイズであり、外側のカードや操作バーは含まない。標準操作ボタンが十分に表示できることも必要。
- 画面が狭い場合は、プレイヤーを規定サイズ未満に縮めず、列数を減らす・スクロールを許可するなどの方法を検討する。
- YouTubeのみの表示ではカード幅を最低358px（左右の枠線2pxを含む）とし、映像領域の高さ200px以上を確保する。狭い場合は横スクロールも許可する。

## ライブURLとAPIを使用しない理由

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
- 大会当日の個別ライブURLを `admin/` で登録し、`data/events/<ID>.json` の `url` を更新する。旧版では `data/teams.json` を使用していた。配信枠が変わった場合は更新が必要。未設定の参加者は再生できないダミー枠として扱う。
- 配信中・配信終了などの自動判定や検索は実装しない。YouTube Data APIは使用しないが、音量・再生状態などの操作にはAPIキー不要の公式 IFrame Player API を使用する。

## 埋め込み・操作・公開時の注意

- 配信者が埋め込みを許可していない動画、非公開動画、地域・年齢等の制限がある動画は再生できない場合がある。制限を回避せず、YouTube本体で開くリンクを用意する。
- YouTubeの広告・標準操作・ロゴ等を妨げない。削除、移動、拡大などの独自UIはプレイヤーの外側に置く。
- `Referer` を抑制しない。IFrame Player API利用時には `origin` も適切に設定し、GitHub Pagesで動作確認する。エラー101/150（埋め込み不可）、153（識別情報不足）等を考慮する。
- 映像を再配信・ダウンロードせず、公式プレイヤーで視聴する。再生数を人為的に増やす用途には使用しない。
- v0.8ではメイン視点以外も下部に表示し、再生状態を維持する。iframeはCSSで配置し直し、再生成や自動再生は行わない。実機での再生維持は要検証。
- 配信ごとの遅延差や画質、CPU/GPU・通信負荷があるため、完全な同期や9画面での安定再生は保証しない。
- YouTube対応の一般公開前に、最新の規約・ブランド表示・利用規約へのリンク・プライバシーポリシーと同意要件（埋め込みによるGoogle/YouTubeへのデータ送信を含む）を確認し、必要な対応を行う。

## Live Lab の検証記録

2026年12月7日・利用者環境での結果（[live-test.html](../labs/live-test.html)）。

| 方式 | 結果 | 採用方針 |
| --- | --- | --- |
| A: `/embed/VIDEO_ID` | 成功 | 採用 |
| B: `/embed/live_stream?channel=CHANNEL_ID` | 失敗 | 不採用 |
| C: 固定 `/@HANDLE/live` の直接iframe | 失敗 | 不採用 |

B・Cの結果は当該テスト条件での結果であり、すべての環境を調べたものではない。固定URLは公式サイトへの外部リンクとして利用する。一般利用者に動画URL入力を求めず、管理者が企画別JSONを更新する。

## oEmbed Lab の検証記録（2026年12月8日）

[oembed-test.html](../labs/oembed-test.html) を利用者のGitHub Pages環境で実行。YouTube Data APIキー、バックエンド、外部プロキシは使用していない。

- 実行時刻：2026-12-08T08:44:16.372Z（日本時間17:44:16.372）
- 実行元：`https://sam-ple.github.io`
- 対象：Lofi Girl（ライブ候補）
- エンドポイント：`https://www.youtube.com/oembed?url=...&format=json`

| 方式 | 入力URL | HTTP / 所要時間 | 結果 |
| --- | --- | --- | --- |
| A：個別動画URL | `https://www.youtube.com/live/4t4AQ15yj1M` | 200 / 72ms | 動画ID取得成功 |
| B：固定ハンドルLIVE URL | `https://www.youtube.com/@LofiGirl/live` | 404 / 61ms | Not Found |
| C：固定チャンネルLIVE URL | `https://www.youtube.com/channel/UCSJ4gkVC6NrvII8umztf0Ow/live` | 404 / 63ms | Not Found |

Aの取得内容（利用者提供の実測ログ）：

- 動画ID：`4t4AQ15yj1M`
- タイトル：christmas lofi radio 🎄 cozy ambience to relax to
- 配信者名：Lofi Girl
- 配信者URL：`https://www.youtube.com/@LofiGirl`

**確認できたこと：** この条件ではGitHub PagesからoEmbedへのクロスオリジン通信が成功し、個別動画URLから動画情報を取得できた。B・CはHTTP 404を読み取れており、CORSで応答が読めない場合とは異なる。固定URLから現在の動画IDを解決できなかった。ただし1チャンネルでの実測であり、すべての動画・環境への対応を保証しない。oEmbedは配信状態判定APIではない。

**今後の活用候補（未実装・未検証）：** setup.htmlで複数の個別動画URLをまとめて入力し、oEmbedの配信者情報で既存参加者との照合候補を表示する。チャンネルIDとハンドルの違い、同名・別名、取得失敗は手動確認する。自動上書きは行わない。新規企画JSON生成への活用も候補。通常視聴者にURL入力を必須にしない。

## RSS Lab の検証記録（2026年12月8日）

[rss-test.html](../labs/rss-test.html) はチャンネルフィードの直接取得と、確認済み動画IDの掲載有無を別々に調べる独立ページ。Google公式の[プッシュ通知の説明](https://developers.google.com/youtube/data/guides/push_notifications?hl=ja)に登場するチャンネルフィードURLとAtomの要素を参照する。プッシュ通知登録は行わない。

```text
https://www.youtube.com/feeds/videos.xml?channel_id=CHANNEL_ID
```

- APIキー・外部プロキシ・バックエンドなし。ブラウザから直接 `fetch` し、HTTPステータス、所要時間、Atomの `yt:videoId`、タイトル、公開・更新日時を表示する。
- 現在のライブを別タブで確認し、個別動画URLを入力して掲載有無を比較する。Lofi Girlの既知のIDは2026年12月8日のoEmbed検証値であり、現在も配信中とは限らない。
- 通信エラーはCORS、回線等を区別できない場合がある。RSSを別タブで開くか、取得できたXMLを手動で貼り付ける補助検証を用意する。手動解析成功は直接通信成功とは区別する。
- RSSにIDがあっても、現在ライブ中・予約・終了の判定はできない。掲載されない場合も反映遅延、フィード仕様等の可能性がある。最新1件を自動採用しない。
- チャンネルIDは既存調査の候補。RSS内のチャンネルIDが異なる場合は判定保留。
- 今回の実測結果を受け、通常版へのRSS直接取得の採用は見送る。スクレイピング、非公式プロキシ、YouTube Data APIの導入は行わない。

### 利用者環境での実測結果

- 実行時刻（報告ログ）：2026-12-08T08:59:50.492Z（日本時間17:59:50.492）
- 実行元：`https://sam-ple.github.io`
- 対象：Lofi Girl（ライブ候補）
- RSS：`https://www.youtube.com/feeds/videos.xml?channel_id=UCSJ4gkVC6NrvII8umztf0Ow`
- 比較入力：`https://www.youtube.com/live/4t4AQ15yj1M`（比較ID：`4t4AQ15yj1M`）

| 検証項目 | HTTP / 所要時間 | 結果 |
| --- | --- | --- |
| GitHub PagesからRSSを直接取得 | 取得不可 / 90ms | 通信エラー：`TypeError: Failed to fetch` |
| 手動XML解析 | 対象外 / 未計測 | XML解析失敗：`Error: YouTube Atomフィードとして解析できません` |
| ライブ中の動画IDの掲載有無 | — | 判定不能 |
| 予約枠・終了済み配信の掲載有無 | — | 未検証 |
| 反映速度・安定性 | — | 未検証 |

**確認できたこと：** この条件ではブラウザからRSSのレスポンスを取得できなかった。CORS・ネットワーク等の可能性があるが、HTTPステータスやレスポンスヘッダーを確認できていないため原因は断定しない。手動解析も成功していない。別タブでのRSS表示結果と貼り付けた入力内容は報告されていないため、RSS自体の有効性・ライブIDの掲載有無は判定しない。

### 3つのLabの結論と今後の方針

| 方式 | 実測結果 | MultiViewでの扱い |
| --- | --- | --- |
| 動画ID指定の公式埋め込み | 成功 | 採用済み |
| チャンネルID指定ライブ埋め込み | 失敗 | 不採用 |
| 固定LIVE URLの直接iframe | 失敗 | 外部リンクとして利用 |
| 個別動画URLのoEmbed | HTTP 200 | 管理用URL登録の改善候補 |
| 固定ハンドル・チャンネルLIVE URLのoEmbed | HTTP 404 | 不採用 |
| RSSのブラウザ直接取得 | 通信エラー | 採用見送り |
| RSSの手動XML解析 | 失敗 | 掲載内容は判定不能 |

現在の制約（無料・静的ファイル・APIキー不要・バックエンド不要）を維持したまま、固定LIVE URLから配信中の動画IDを安定して自動取得できる方法は、今回の検証範囲では確認できなかった。個別動画URLを取得して企画別JSONに登録する現行方式を維持する。

次の改善候補は `setup.html` のURL一括入力とoEmbedによる配信者情報の取得・照合。既知のじんたっち6本で先に検証し、照合できない場合は手動選択、取得に失敗した場合は従来の入力に戻せるようにする。oEmbedは動画URLを受け取る仕組みであり、配信中の動画を発見する機能ではない。Twitchは別途現行のURL入力方式を維持する。いずれも通常版には未実装。

## 音量・再生操作（開発用リファレンス）

| 操作 | IFrame Player API | v0.7 |
| --- | --- | --- |
| 再生・一時停止 | `playVideo()` / `pauseVideo()` | 個別再生。v0.8のメイン視点変更では停止しない。全体再生操作は未実装 |
| 音量 | `setVolume(0〜100)` / `getVolume()` | 個別音量実装済み |
| ミュート | `mute()` / `unMute()` / `isMuted()` | 個別・全ミュート実装済み |
| 再生位置・長さ | `getCurrentTime()` / `getDuration()` | 時間指定に使用 |
| 時間指定 | `seekTo(seconds, true)` | 全体表示中の準備済み視点に一括指示 |

初期音量は50%（v0.6までは100%）、初期ミュート。スライダー変更だけではミュートを解除しない。API呼び出しはプレイヤーの準備完了後に行う。

## 時間指定・アーカイブ（v0.7実装）

- ライブ終了後、同じ動画IDで公開アーカイブを視聴できる場合は、企画ページやURLを変更しない。非公開・削除・編集等によって利用できないことがある。
- 優先する機能は全視点を同じ経過時間に移動すること（例：`1:30:00` = 5400秒）。配信開始・編集・通信等の差があるため、実際のゲーム進行の完全一致は保証しない。アーカイブの再生バー操作による自動同期（初期ON、OFF切替可）は `getCurrentTime()` の急変を推定して行う。専用のシークイベントがないため小さな移動は検知できない場合があり、連続的な補正は行わない。手動一括移動はアーカイブと検証用企画でのみ表示する。個別に再生してから、再生中または一時停止中の動画にのみ移動指示を送る。バッファリング中は最大10秒待ち、再生中・一時停止中になれば指示を送る。動画長不明、範囲外、未準備の視点は除外し、視点名と理由を表示する。移動指示は完了を保証しない。
- `seekTo()` は一時停止状態では停止を維持するが、キュー済み等の状態から呼ぶと再生を開始し得る。未再生の複数プレイヤーへの一括シークは、自動再生要件を踏まえて設計・検証する。指定位置はキーフレーム等によりずれる場合がある。
- ライブの `getDuration()` は配信開始からの経過時間を返すため、アーカイブの動画長と同じ扱いにはしない。ライブのシークは配信側のDVR設定などに依存する。アーカイブを優先し、ライブ同期は必須としない。
- 一括再生は、明示的なボタン操作であっても公式要件・ブラウザ制限への適合を確認するまで採用を確定しない。全一時停止とは区別する。

## ライブチャット（v0.8実装・実機未検証）

公式のiframe方式：

```text
https://www.youtube.com/live_chat?v=VIDEO_ID&embed_domain=HOSTNAME
```

- `embed_domain` は表示先のホスト名（例：`username.github.io`）に一致させる。公式ヘルプではモバイルWebへの埋め込みは非対応。
- PCでメイン視点のチャットをボタン操作で1件だけ読み込む方式をv0.8で実装。投稿可否はログイン状態・Cookie設定・配信者のチャット制限等を実機確認する。独自ログインや投稿APIは導入しない。
- 現行Viewerではモバイル端末・アーカイブ企画のチャット欄とボタンを非表示とし、iframeも生成しない。公式動画ページへのリンクは各視点に残す。アーカイブのチャットリプレイや通常コメントを同じ方式で利用できるとは想定しない。

## 実機確認チェックリスト

- [ ] GitHub Pagesでライブ・アーカイブが再生できる（動画固有URLの方式自体は確認済み）
- [ ] 初期ミュート、個別音量、全ミュート、拡大・復帰・並べ替え・削除が動作する
- [ ] Twitchとの混在再生で規定サイズを維持できる
- [ ] 埋め込み不可・非公開等で公式ページへ誘導できる
- [ ] 時間指定実装時に再生状態と自動再生制限を確認する
- [ ] チャット実装時にPCでの閲覧・投稿とスマホでの代替導線を確認する
- [ ] 公開前に規約・ブランド・プライバシー要件を確認する

## 公式参考資料

- [YouTube API Services — Required Minimum Functionality](https://developers.google.com/youtube/terms/required-minimum-functionality?hl=ja) — サイズ、自動再生、プレイヤーの表示、識別情報
- [YouTube Embedded Players and Player Parameters](https://developers.google.com/youtube/player_parameters?hl=ja) — 埋め込みURL、パラメータ
- [YouTube IFrame Player API Reference](https://developers.google.com/youtube/iframe_api_reference?hl=ja) — プレイヤー操作、エラー
- [YouTube API Services — Developer Policies](https://developers.google.com/youtube/terms/developer-policies?hl=ja) — 利用条件、広告、プライバシー等
- [YouTube 利用規約](https://www.youtube.com/t/terms)
- [YouTube ヘルプ — ライブチャットの埋め込み](https://support.google.com/youtube/answer/2524549?co=GENIE.Platform%3DDesktop&hl=ja)
