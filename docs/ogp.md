# OGP / Xカード

## 目的

SNSやメッセージアプリでMultiViewのリンクを共有した際、企画名・説明・横長画像を表示しやすくする。視聴側は従来どおり静的ファイルだけで動作する。APIキー・外部サービス・常駐バックエンドは不要。

## 共有URL（現行公開先）

| ページ | URL |
| --- | --- |
| トップ | https://sam-ple.github.io/MultiView/ |
| 大鉄千大会2026冬 | https://sam-ple.github.io/MultiView/events/daitetsusen-2026-winter.html |
| じんたっち | https://sam-ple.github.io/MultiView/events/jintatchi-2026-12-07.html |

従来の `player.html?event=<ID>` も視聴可能。ただし、そのURLを直接共有すると共通カード用のHTMLが返るため、企画固有のカードにはならない。企画一覧からのリンクは専用ページがある企画のみ新URLになる。

## 実装

- Open Graphのタイトル・説明・画像・サイト名・ロケール・画像の寸法と代替テキスト、専用ページのURLをHTMLのheadに記載。
- X向けに `twitter:card=summary_large_image` とタイトル・説明・画像・代替テキストを記載。Xアカウントは指定されていないため `twitter:site` は設定しない。
- 画像は1200×630pxのPNG。独自のMultiViewデザインで、実際の動画・配信者画像・大会公式ロゴを使用していない。
- OGPの画像URLと専用ページのURLは絶対HTTPS URL。ブラウザ内のJavaScriptで後からメタタグを変更する方式には依存しない。
- `events/<ID>.html` は共通 `player.html` から生成した軽量HTMLシェルで、OGP・`base` と `data-event-id`、共通JS/CSSの参照だけを保持する。画面のHTMLは `player-ui.html` に一元化し、`js/main.js` が同一オリジンから取得して起動する。視聴ロジック・CSS・企画JSONも共通。個別ページが再生状態を固定したり自動再生したりすることはない。
- 通常の企画追加は従来どおり `data/events.json` と `data/events/<ID>.json` のみで可能。`sharePage: true` は専用ページを用意した企画にだけ付ける。ない場合は共通プレーヤーURLと共通カードを使用する。

## 企画別カードを増やす・他のリポジトリで使う

企画別OGPが不要なら、通常のJSON登録だけでよい。共通画像を標準とし、既存2企画の専用画像は保持する。新しい専用画像は任意。必要な場合は次の手順（任意の管理者向けツール、Python 3標準ライブラリのみ）。

1. `data/events.json` の対象企画に `"sharePage": true` を追加する。
2. 必要なら `assets/ogp/<ID>.png` を1200×630pxで作成する。未作成なら共通画像を使用する。
3. リポジトリのルートで `python3 scripts/generate_ogp_pages.py --base-url https://ユーザー名.github.io/リポジトリ名/` を実行する（実際の公開先URLを指定）。
4. 生成された `index.html`、`player.html`、`events/*.html`、更新した `data/events.json`、画像を同じ階層のまま公開する。

通常の配信URL・参加者・チームの編集では専用HTMLの再生成は不要。企画タイトル・説明など、静的OGP情報の変更時には該当ページを再生成する。通常のUI変更（`player-ui.html`・JS・CSS）は再生成不要。シェル自身のメタ情報や参照先を変更したときだけ生成し直す。別のGitHub Pagesに移した場合は絶対URLの再生成が必要（視聴機能自体は相対パスのためそのまま利用可能）。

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
