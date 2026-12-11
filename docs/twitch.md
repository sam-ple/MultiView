# Twitch — 仕様・制限事項・実装メモ

> v0.9: 現行の管理ツールは [admin/index.html](../admin/index.html)。旧 setup / collector、旧 `data/teams.json`、旧チャンネル項目への言及は過去の仕様・検証記録です。現行のデータ構成は [admin.md](./admin.md) を参照してください。

[README に戻る](../README.md) · [YouTube の仕様](./youtube.md)

2026年12月8日のREADME調査記録を整理（v0.6）。以下ではTwitch公式の要件と、MultiViewの実装・運用方針を区別します。公式埋め込みを使用していても、個々の配信の再生や規約適合が保証されるわけではありません。

## 埋め込み方式とURL

| URL形式 | v0.6の対応 |
| --- | --- |
| `https://www.twitch.tv/CHANNEL` | ライブ（チャンネル指定） |
| `https://www.twitch.tv/videos/VIDEO_ID` | VOD（動画指定） |
| Twitchクリップ・コレクション | 対象外 |

- `js/players/twitch.js` は公式の `https://player.twitch.tv/js/embed/v1.js` を必要時に読み込み、`Twitch.Player` を生成します。ライブは `channel`、VODは `video: "vVIDEO_ID"` を指定します。
- Twitch Helix API、Client ID、OAuthトークン、独自のバックエンドは使用しません。ライブ状態の検索や過去配信の自動取得も行いません。
- 公開環境はHTTPSを使用し、`parent: [location.hostname]` を指定します。例：`username.github.io`（スキームや `/MultiView/` は含めない）。別サイトのiframe内で運用する場合は、関連する親ドメインの指定を別途確認します。公式要件に反すると再生できない場合があります。ローカルHTTPは画面・JSON等の開発確認用とし、Twitch再生はHTTPSの公開先で検証します。

## プレイヤーサイズと画面配置

| 項目 | サイズ |
| --- | --- |
| Twitch公式の最低幅・高さ | 400 × 300 CSS px |
| MultiViewの16:9映像領域の最低目安 | 534 × 300 CSS px |
| MultiViewのカード最低幅（枠線込み） | 536 CSS px |
| 3列配置の最低幅（カード間10px込み） | 1628 CSS px |

- Twitchを含む表示では、映像領域を最低534×300pxとする設計です。左メニュー、操作バー、余白は別途必要です。YouTubeのみの場合は従来の最低カード幅358pxを使用します。
- 利用可能な領域が狭いときは列数を減らし、縦・横スクロールを許容します。スマホや小型ウィンドウで9画面を一度に見渡せるとは限りません。
- 公式プレイヤーの操作・ロゴ・広告を覆わず、独自の操作UIはプレイヤーの外側に配置する方針です。

## 再生・音量と同時視聴

- MultiViewは `autoplay: false`、`muted: true` を指定し、利用者の手動再生を基本とします。初期音量は50%（v0.7から。以前のコードは100%指定）で、ミュート解除までは無音です。音量変更とミュートは別々に扱います。
- Twitchの音量値0〜1をMultiViewの0〜100%へ変換し、YouTubeと共通の操作にしています。個別音量、個別ミュート、全ミュートを実装しています。
- v0.8ではメイン視点以外も下部に表示して再生状態を維持します。並べ替え・メイン視点の切替では既存のプレイヤーを保持します。実機での再生維持は要検証です。
- 最大9画面はアプリ側の上限であり、TwitchやYouTubeが同時再生数を保証するものではありません。端末、回線、広告、画質、ブラウザの自動再生制限等により再生状態は変わります。特にモバイルでは利用者による再生操作が必要です。

## ライブ終了後とVODの保存期間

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

## 管理者向けJSON設定

`admin/` で企画を選択し、配信URLを登録します。TwitchはチャンネルURLとVOD URLの両方を受け付けます。出力したJSONで `data/events/` の該当ファイルを更新します。例えば、じんたっちのシャークんの設定は次のとおりです。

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

## 時間指定（v0.7実装）・チャット（v0.8実装・実機未検証）

| 機能 | Twitch公式APIでの対応・方針 |
| --- | --- |
| 再生・一時停止 | `play()` / `pause()`。一括再生はブラウザ制限等を検証してから採用 |
| 再生位置の取得・時間移動 | VODのみ `getCurrentTime()` / `getDuration()` / `seek(seconds)` |
| ライブへの時間移動 | `seek()` はライブ非対応 |
| ライブチャット | チャンネル名と親ドメインによる公式チャット埋め込み |

- アーカイブでは `1:30:00`（5400秒）など、指定した再生位置へ全視点を移動するシンプルな操作を優先します。配信開始時刻や編集・広告・バッファリングの差があるため、同じゲーム場面や完全同期は保証しません。v0.7では準備済みで動画長が取得できるVODにのみ `seek()` を指示し、一時停止中は `pause()` も呼びます。状態維持・実際の移動は公開先で要確認です。ライブは除外します。手動一括時間移動はアーカイブと検証用企画に限定します。
- チャットは `https://www.twitch.tv/embed/CHANNEL/chat?parent=HOSTNAME` の公式方式をv0.8で採用します（チャンネルURLのライブのみ、メイン視点で任意に開く）。閲覧・投稿はTwitch側のログイン状態、チャット制限、ブラウザ設定、表示状態に従います。チャンネルチャットとVODのチャットリプレイは区別し、後者を同じURLで再現できるとは想定しません。
- 現行ViewerではYouTubeと同様にPCのライブ・開催予定・検証用企画のみチャットを許可し、アーカイブ・モバイル端末では非表示にします。独自の認証・チャットAPIは導入しません。アーカイブの自動同期はVODの公式 `SEEK` イベントと再生位置の取得を利用します。プログラムによる移動の再検知を抑制し、ライブや連続的なズレ補正は対象外です。

## 規約・プライバシーと公開前の確認

- Twitch公式の埋め込み要件およびDeveloper Services Agreementに従います。広告、操作機能、ブランド表示への干渉や、視聴数の人為的な操作、無断での映像保存・再配信は行いません。
- 開発者契約は、実質的な追加コンテンツやデータを提供せずTwitchの体験を複製するサイト等にも制限を設けています。MultiViewは企画別の複数視点整理・共通操作を付加価値とする設計ですが、それだけで規約適合を断定せず、一般公開前に最新条項を確認します。Twitchは埋め込み利用を制限・撤回できる点にも留意します。
- Twitch視点の追加時に外部サービスへ接続し、IPアドレス、ブラウザ情報、参照元等が送信される場合があります。CookieやログインはTwitch側の仕様に従います。MultiView独自のアカウント・視聴履歴保存はありません。現行の [privacy.html](../privacy.html) を参照し、公開地域に応じた同意要件等は別途確認します。
- 再生できない場合は公式サイトへのリンクを利用します。まず公開URLのHTTPS・parent、映像領域のサイズ、元動画の公開状態、ブラウザ制限を確認します。

## 実機確認チェックリスト

- [ ] GitHub PagesでTwitchのライブ・VODが再生できる
- [ ] YouTube 6視点とTwitch 3視点を同時に表示・手動再生できる
- [ ] 初期ミュート、個別音量、全ミュートが両サービスで機能する
- [ ] 拡大・復帰・並べ替え・削除で意図しない再生や音声が発生しない
- [ ] PC・スマホの表示領域が最小サイズ要件を満たし、操作できる
- [ ] オフライン・期限切れVOD・埋め込みエラー時に公式サイトへ移動できる
- [ ] 公開前の規約・プライバシー確認

## 公式参考資料

- [Embedding Twitch](https://dev.twitch.tv/docs/embed/) — HTTPS、parent、表示要件
- [Video & Clips](https://dev.twitch.tv/docs/embed/video-and-clips/) — サイズ、Player API、再生操作
- [Chat](https://dev.twitch.tv/docs/embed/chat/) / [Embedding Everything](https://dev.twitch.tv/docs/embed/everything/) — チャット埋め込み
- [Twitchのオンデマンドコンテンツ](https://help.twitch.tv/s/article/video-on-demand?language=ja) — 保存期間・保存設定
- [Twitch Developer Services Agreement](https://legal.twitch.com/legal/developer-agreement) — 開発者契約
- [Twitch利用規約](https://www.twitch.tv/p/ja-jp/legal/terms-of-service/) / [プライバシー通知](https://www.twitch.tv/p/ja-jp/legal/privacy-notice/)

## アーカイブ運用

通常のVOD保存期間は一般7日、アフィリエイト14日、パートナー・Prime・Turbo 60日。保存設定や公開設定にも依存する。ライブのチャンネルURLは終了後に対象VODへ自動変換されない。必要に応じて個別VOD URLへ手動変更する。期限切れの視聴は保証しない。

公式: https://help.twitch.tv/s/article/video-on-demand?language=ja
