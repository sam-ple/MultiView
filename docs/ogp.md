# OGP / Xカード

## 目的

SNSやメッセージアプリでMultiViewのリンクを共有した際、企画名・説明・横長画像を表示しやすくする。視聴側は従来どおり静的ファイルだけで動作する。APIキー・外部サービス・常駐バックエンドは不要。

## v0.9.1の共有URL（現行）

- トップ: https://sam-ple.github.io/MultiView/
- 大鉄千大会: https://sam-ple.github.io/MultiView/player.html?event=2026-12-16-daitetsusen
- じんたっち: https://sam-ple.github.io/MultiView/player.html?event=2026-12-07-jintatchi

企画一覧は常に `player.html?event=<ID>` を使用する。共通HTMLには共通OGPを設定し、クエリによる個別カード生成は行わない。新規企画はJSONだけで追加できる。旧 `events/<ID>.html` は廃止。GitHub Pagesの `404.html` が企画一覧を確認し、存在する企画なら新しいURLへのリンクを表示する。自動転送ではなく、旧URLはHTTP 404のまま。SNSの旧カード表示は保証しない。日付先頭の企画IDに移行した4企画の旧クエリURLは `js/event-ids.js` が新IDに置換する（ページ再読込なし）。旧企画別HTMLも同じ変換表を用いて案内する。

トップページの全企画カードは `assets/ogp/multiview.png` を直接利用する。個別画像へのアクセス・フォールバックは廃止。画像を追加する必要はない。SNSカードとトップページの企画カードは別である。

## 実装・移設

- `player.html` は `player-ui.html` と共通JS/CSSを使用する。
- OGP画像は1200×630px。絶対HTTPS URLをメタタグに設定する。
- `sharePage` は現行の企画一覧JSONから廃止。新しい専用HTMLを生成しない。
- 他のGitHub Pagesへ移設する際は `index.html` と `player.html` の共通メタタグ・canonical等の絶対URLを変更する。生成スクリプトは廃止。404ページはGitHub Pagesのプロジェクトパスとローカルルートを想定する。

## 公開後の確認

- 共有URLを開き、実際に正しい企画の参加者が表示されること。
- HTMLソースの `og:title`、`og:image`、`twitter:card` が正しいこと。
- `og:image` のURLをログインなしで開けること。クローラーがページや画像にアクセス可能であること。
- Xの投稿画面や実際の共有先でプレビューを確認する。SNSのキャッシュ、表示方式、取得制限などにより更新が遅れたり、カードが表示されなかったりする場合がある。画像やタイトルの表示を保証するものではない。
- 画像を変更する場合、必要に応じて新しい画像ファイル名を使ってキャッシュと区別する（HTMLのメタタグと `js/home.js` の画像参照も更新）。

## 参考資料

- Open Graph protocol: https://ogp.me/
- Xカード（旧公式ドキュメントのURL。移転・提供終了の可能性あり）: https://developer.x.com/en/docs/x-for-websites/cards/overview/summary-card-with-large-image
- Xのクローラーと静的メタタグについての技術解説: https://opengraphplus.com/consumers/twitter/crawling

## 検証範囲

ローカルの静的HTMLと画像ファイルの整合性を確認する。GitHub Pages公開後のクローラー応答、Xのカード表示、キャッシュ反映は公開先での確認が必要。

旧版で実施済み：静的タグ・絶対URL・PNG寸法と容量・相対パス解決・企画JSONとリンクの対応・JS構文・生成スクリプトの再実行時の同一性を確認。Chromiumでのページ遷移は実行環境の管理ポリシー（ERR_BLOCKED_BY_ADMINISTRATOR）で遮断されたため、画面と実際のSNS表示は未検証。

## 共通UIの変更手順

- 画面の部品・並び順：`player-ui.html`。
- 見た目：`css/style.css`。
- 動作：`js/`。
- 参加者・色・配信URL：各企画JSON。
- 共有カード：`index.html` と `player.html` のhead。

通常のUI変更にはPythonも専用HTMLの再生成も不要。共通UIファイルの取得は1ページ表示につき1回（ブラウザのキャッシュが利用される場合あり）。視聴にはHTTP(S)とJavaScriptが必要。

共通UI化の追加検証（2026-12-08）：旧画面と共通HTMLのDOM構造の一致、JS参照ID、3つの視聴URLの相対パス解決、既存OGPタグ保持、企画JSON不変、全JS構文、生成の再現性を確認。Chromiumのページ遷移は ERR_BLOCKED_BY_ADMINISTRATOR のため、実画面と配信再生は未検証。
