# OGP / Xカード

## 目的

SNSやメッセージアプリでMultiViewのリンクを共有した際、企画名・説明・横長画像を表示しやすくする。視聴側は従来どおり静的ファイルだけで動作する。APIキー・外部サービス・常駐バックエンドは不要。

## v0.9の共有URL（現行）

- トップ: https://sam-ple.github.io/MultiView/
- 大鉄千大会: https://sam-ple.github.io/MultiView/player.html?event=daitetsusen-2026-winter
- じんたっち: https://sam-ple.github.io/MultiView/player.html?event=jintatchi-2026-12-07

企画一覧は常に `player.html?event=<ID>` を使用する。共通HTMLには共通OGPを設定し、クエリによる個別カード生成は行わない。新規企画はJSONだけで追加できる。既存の `events/daitetsusen-2026-winter.html` と `events/jintatchi-2026-12-07.html` は過去の共有リンクと静的な企画別OGPの維持のため残す。

トップページの企画カードは `assets/ogp/<ID>.png` が存在すれば利用し、なければ共通画像へフォールバックする。画像を追加する必要はない。SNSカードとトップページの企画カードは別である。

## 実装・移設

- `player-ui.html` と共通JS/CSSをすべての視聴ページで使用する。旧専用ページも再生機能は共通。
- OGP画像は1200×630px。絶対HTTPS URLをメタタグに設定する。
- `sharePage` は現行の企画一覧JSONから廃止。新しい専用HTMLを生成しない。
- 他のGitHub Pagesへ移設する際は共通メタタグの絶対URLを変更する。補助コマンドは `python3 scripts/generate_ogp_pages.py --base-url https://ユーザー名.github.io/リポジトリ名/`。現在は `index.html` と `player.html` の共通タグのみ更新し、旧専用ページは変更しない。移設先で旧専用ページを使うならその絶対URLを別途変更する。

## 公開後の確認

- 共有URLを開き、実際に正しい企画の参加者が表示されること。
- HTMLソースの `og:title`、`og:image`、`twitter:card` が正しいこと。
- `og:image` のURLをログインなしで開けること。クローラーがページや画像にアクセス可能であること。
- Xの投稿画面や実際の共有先でプレビューを確認する。SNSのキャッシュ、表示方式、取得制限などにより更新が遅れたり、カードが表示されなかったりする場合がある。画像やタイトルの表示を保証するものではない。
- 画像を変更する場合、必要に応じて新しい画像ファイル名を使ってキャッシュと区別する（生成スクリプトの画像参照も更新）。

## 参考資料

- Open Graph protocol: https://ogp.me/
- Xカード（旧公式ドキュメントのURL。移転・提供終了の可能性あり）: https://developer.x.com/en/docs/x-for-websites/cards/overview/summary-card-with-large-image
- Xのクローラーと静的メタタグについての技術解説: https://opengraphplus.com/consumers/twitter/crawling

## 検証範囲

ローカルの静的HTMLと画像ファイルの整合性を確認する。GitHub Pages公開後のクローラー応答、Xのカード表示、キャッシュ反映は公開先での確認が必要。

実施済み：静的タグ・絶対URL・PNG寸法と容量・相対パス解決・企画JSONとリンクの対応・JS構文・生成スクリプトの再実行時の同一性を確認。Chromiumでのページ遷移は実行環境の管理ポリシー（ERR_BLOCKED_BY_ADMINISTRATOR）で遮断されたため、画面と実際のSNS表示は未検証。

## 共通UIの変更手順

- 画面の部品・並び順：`player-ui.html`。
- 見た目：`css/style.css`。
- 動作：`js/`。
- 参加者・色・配信URL：各企画JSON。
- 共有カード：静的なシェルのhead（必要な場合のみ任意の生成スクリプト）。

通常のUI変更にはPythonも専用HTMLの再生成も不要。共通UIファイルの取得は1ページ表示につき1回（ブラウザのキャッシュが利用される場合あり）。視聴にはHTTP(S)とJavaScriptが必要。

共通UI化の追加検証（2026-12-08）：旧画面と共通HTMLのDOM構造の一致、JS参照ID、3つの視聴URLの相対パス解決、既存OGPタグ保持、企画JSON不変、全JS構文、生成の再現性を確認。Chromiumのページ遷移は ERR_BLOCKED_BY_ADMINISTRATOR のため、実画面と配信再生は未検証。
