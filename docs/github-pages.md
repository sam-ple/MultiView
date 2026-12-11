# GitHub Pages — 仕様・制限事項・運用メモ

> v0.9: 現行の管理ツールは [admin/index.html](../admin/index.html)。旧 setup / collector、旧 `data/teams.json`、旧チャンネル項目への言及は過去の仕様・検証記録です。現行のデータ構成は [admin.md](./admin.md) を参照してください。

[README に戻る](../README.md) · [YouTube の仕様](./youtube.md) · [Twitch の仕様](./twitch.md)

確認日：2026-12-08。対象：MultiView v0.6（YouTube / Twitch 混在対応）。GitHub公式の制限、現行コードの確認結果、概算、今後の運用方針を区別して記録する。実際のアクセス集中試験・転送量計測は未実施。公式条件は変更される可能性があるため、公開規模や用途を変える前に末尾の資料を再確認する。

## 自動公開とキャッシュ対策（現行）

通常の閲覧URLや企画の共有URLは変更しません。`main` へのPushを契機に `.github/workflows/pages.yml` が `scripts/build_pages.py` を実行し、公開用の `_site/` を生成します。ソースコードへ識別子を書き戻す処理はありません。

### 初回設定

1. 更新ファイル（隠しフォルダ `.github/` を含む）をリポジトリへ反映してPushする。
2. GitHubの Settings → Pages → Build and deployment → Source を **GitHub Actions** に切り替える。既存のカスタムワークフローがあれば重複公開しないようにする。
3. Actions → Deploy MultiView to GitHub Pages → Run workflow（main）を実行する。初回に失敗した実行があっても、Source切替後に再実行できる。環境 `github-pages` のデプロイ許可はmainに設定する。
4. build / deploy が成功し、公開URLが従来どおり開けることを確認する。以降はmainへのPushだけで自動公開される。

### キャッシュの仕組み

- HTMLのCSS・JavaScript参照、JSのリテラル形式のimport、共通UIの取得URL、404の旧企画リンク用importに `?v=<SHA-256の先頭16桁>` を付与する。ハッシュは公開用の内容から計算し、依存先が変わると参照元にも変更が伝播する。
- 企画・配信者JSONは従来の `fetch(..., {cache:'no-cache'})` を維持する。JSONやドキュメントのみの更新ではJS・CSSのURLは変わらない。
- OGP画像、外部API、共有URL、アクセス解析の同意設定は変更しない。Service Worker、時刻を使った毎回のキャッシュ破棄、自動リロードは採用しない。
- GitHub Pagesの配信ヘッダーやCDNの反映時間は本処理で制御できない。古い入口HTMLを保持している場合やデプロイ直後は、最新版の取得まで遅延が生じることがある。視聴中のページは次回の通常アクセスまでそのままとする。
- 公開対象はルートのHTML、`admin/`、`assets/`、`css/`、`data/`、`docs/`、`js/`、`labs/`、README等。テストやビルド用ソースは公開用成果物に含めない。Jekyllは使わず、Markdownは静的ファイルとして配置する。今後新しい形式のimportやCSS内の別アセット参照、新しい公開用ディレクトリを追加する場合はビルド処理とテストを必要に応じて更新する。

### ローカル検証

従来の `python3 -m http.server 8000` でも開発可能。公開用の生成物を確認する場合は、空の出力先を指定して次のコマンドを実行する（既存の `_site` は別名を使うか、不要と確認してから削除する）。Python標準ライブラリのみ使用。

```bash
python3 -B -m unittest discover -s tests -p 'test_build_pages.py' -v
python3 -B scripts/build_pages.py --output _site
python3 -m http.server 8000 --directory _site
```

公式資料：[GitHub Pages サイトの発行ソースの構成](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)・[GitHub Pages でのカスタムワークフローの使用](https://docs.github.com/ja/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。以下の旧バージョンの試算・検証記録は当時の内容として残す。

## 1. GitHub Pages の公式仕様・制限

GitHub Pages は HTML / CSS / JavaScript などを配信する静的サイトホスティング。MultiView は公開リポジトリのプロジェクトサイトを想定し、サーバー側処理やデータベースを必要としない。

| 項目 | 公式の条件 |
| --- | --- |
| 公開サイトの容量 | 最大1GB |
| Pages ソースリポジトリの容量 | 推奨1GB以内 |
| 月間転送量 | 100GB（ソフトリミット） |
| ビルド回数 | 1時間10回（ソフトリミット）。独自の GitHub Actions ワークフローでビルド・公開する場合は、この回数制限の対象外 |
| デプロイ処理 | 10分を超えるとタイムアウト |
| 月間閲覧者数・同時接続数 | 公式の制限ページには具体的な人数上限の記載なし |
| 大量リクエスト | レート制限が適用される場合があり、HTTP 429 が返ることがある |
| サイト数 | ユーザー／組織サイトは各アカウント1つ。プロジェクトサイトは各リポジトリ1つ |

出典：[GitHub Pages limits][limits]、[What is GitHub Pages?][about]。

100GBは転送量の目安であり、そこまでは必ず利用できるという保証ではない。超過時は配信できなくなる場合や、GitHub Support から負荷削減・CDN利用・別サービスへの移行などの案内を受ける場合がある。同時接続数の具体的な上限が記載されていないことは、無制限の保証を意味しない。

## 2. MultiView の通信構造

```text
GitHub Pages ── HTML / CSS / JavaScript / JSON ──→ 利用者のブラウザ
                                                      ↕
                                             YouTube / Twitch
                                             動画・公式プレーヤー・チャット
```

- GitHub Pages はアプリ本体と企画データを配信する。動画を保存・中継しない。
- 動画を追加すると、ブラウザは各サービスの公式埋め込みに接続する。動画通信は GitHub Pages の転送量に含まれない。
- 長時間視聴や9視点の再生そのものが、GitHub Pages への継続的な動画リクエストになるわけではない。
- チャットは今後の機能。公式埋め込みを採用する場合、チャット通信も各サービスとの直接通信になる。
- 音量や再生位置などの操作はブラウザ内の処理と公式プレーヤーAPIを利用する。独自の中継サーバーは設けない。

## 3. v0.6 のファイル容量（実ファイルの確認）

基準：`multiview-v0.6-docs.zip`（本資料追加前）。ZIPの展開サイズと、各ページが参照する自サイトのファイルサイズを合計したもの。単位は1KB = 1,000バイト。

| 対象 | 合計バイト数 | 概算 |
| --- | ---: | ---: |
| プロジェクト全体 | 142,325 | 142KB |
| トップページ | 32,837 | 33KB |
| じんたっち視聴ページ | 49,294 | 49KB |

トップページには企画一覧JSONと現在の2企画分のJSONを含む。視聴ページにはHTML、CSS、関連JSモジュール、企画一覧JSON、じんたっちJSONを含む。外部の動画・プレーヤーAPI、HTTPヘッダー、ブラウザの追加リクエストは含めていない。トップページから視聴ページに進む場合は共通ファイルがキャッシュされることもある。これは実測ネットワーク転送量ではない。

## 4. 月間転送量の試算

余裕を見た仮定として、1回の利用（トップページと視聴ページの読み込み等）あたり100KBの自サイト転送が発生するとする。

`月間転送量(GB) = 月間利用回数 × 100(KB) ÷ 1,000,000`

| 月間利用回数 | 推定転送量 | 100GBに対する割合 |
| ---: | ---: | ---: |
| 1,000 | 0.1GB | 0.1% |
| 10,000 | 1GB | 1% |
| 50,000 | 5GB | 5% |
| 100,000 | 10GB | 10% |
| 500,000 | 50GB | 50% |
| 1,000,000 | 100GB | 100% |

利用回数はユニーク利用者数ではない。再訪問・再読み込み・キャッシュ・圧縮・追加ファイルにより変動する。100万回は単純計算上の値であり、実際の対応可能人数やアクセス集中時の処理能力を保証しない。例えば1,000人が大会開始時にアクセスし各100KBを取得すれば、合計は約100MBだが、その瞬間のリクエスト集中に対する耐性は別問題。

## 5. 利用者側の負荷

動画の同時再生では、ホスティングよりも端末・回線の負荷が大きくなる。以下は1視点あたり平均3Mbpsと仮定した動画データ量（通信の付加情報などは除外）。

| 視点数 | 合計ビットレート | 1時間の通信量 |
| ---: | ---: | ---: |
| 1 | 3Mbps | 1.35GB |
| 2 | 6Mbps | 2.70GB |
| 3 | 9Mbps | 4.05GB |
| 6 | 18Mbps | 8.10GB |
| 9 | 27Mbps | 12.15GB |

9視点を3時間視聴する場合は約36.45GB。実際には自動画質・配信設定・映像内容・停止時間で変化する。CPU/GPUの動画デコード、メモリ、発熱、電池消費にも注意する。最大9視点はアプリの上限であり、すべての端末での安定再生を保証しない。

## 6. 負荷対策と現行実装

### v0.6 で採用済みの設計（コード確認）

- 企画別JSONから人数を計算し、同時表示は最大9視点。
- 選択された視点だけを追加し、公式プレーヤーを接続する。動画は手動再生・初期ミュート。
- v0.8のメイン視点表示では他の視点も下部に残し、再生状態を維持する。利用者側の通信量・端末負荷は視点数に応じて増える。チャットは任意に開いた1件のみ読み込む。
- 音量状態の確認は約500ms間隔のブラウザ内処理。GitHub Pagesに500msごとにJSONを要求する処理ではない。
- トップページは各企画のJSONを読み込み、人数とURL登録数を表示する。現時点は2企画。
- 企画JSONの取得は `fetch(..., {cache:'no-cache'})`。キャッシュの再検証を要求する設定であり、常に全データを再取得するとは限らない。

### 今後も維持する方針

- 大容量の動画や画像をリポジトリに置かない。公式埋め込みを使う。
- 不要な定期通信や外部ライブラリを増やさない。ライブ状態の自動監視は現時点では実装しない。
- チャットを追加する場合は選択した1視点を基本とする。
- 企画数が大幅に増えたら、一覧用の人数情報を `events.json` に持たせるなどして、トップページで全企画JSONを読む構造の改善を検討する。現在は変更不要。
- 本番のURL更新は `admin/` で企画別JSONを作成し、可能な範囲でまとめてコミットする。頻繁なデプロイを避ける。

## 7. 公開・セキュリティ・利用条件

- GitHub Pages の公開URLは通常 `https://<owner>.github.io/MultiView/`。HTTPSを有効にし、混合コンテンツを避ける。Twitchの `parent` など埋め込み先の条件は [twitch.md](./twitch.md) を参照。
- 公開されるHTML、JavaScript、JSONには秘密情報、APIキー、アクセストークンなどを入れない。静的サイトのクライアント側コードに秘密を保持することはできない。
- `admin/` は認証付き管理画面ではなく、公開されてもよいJSON生成補助ツール。GitHubへの書き込み機能は持たない。
- GitHubはPages訪問時のIPアドレスをセキュリティ目的で記録・保存する旨を公式資料に記載している。MultiView独自のデータ収集とホスティング・外部埋め込み側のデータ処理を区別する。
- GitHub Pagesはオンラインビジネス、EC、商取引や商用SaaS提供を主目的とする用途の無料ホスティングとしては利用できない。機密情報を送信する取引にも利用しない。
- MultiViewは非公式・非商用の無料個人開発プロジェクトとして運用する。有料化は予定しておらず、独自広告・課金・寄付の導入計画もない。これは個別の規約適合を保証する判断ではない。広告等の情報は技術・利用条件の調査として第10節に記録する。

## 8. 運用時の確認と移行判断

- 公開後はブラウザの開発者ツール（Network）で、自サイトへのリクエストと外部サービスへのリクエストを分けて確認する。実測値を得られたら本資料に追記する。
- HTTP 429 が返る場合は過度な再試行を避け、不要な通信・更新頻度を点検する。GitHubからの制限や通知も確認する。
- GitHub Actionsを独自に追加する場合は、Pagesのビルド回数とは別にActionsの利用条件・割当も確認する。
- 現在の容量と概算からは、直ちに別ホスティングへ移す必要はないと考える。継続的な大量アクセスや制限通知、ホスティング要件の変更が生じた場合に再検討する。

## 9. 公式参考資料

- [GitHub Pages limits][limits] — 容量、転送量、ビルド回数、レート制限、用途
- [What is GitHub Pages?][about] — 静的ホスティング、サイト種別、IPアドレス記録
- [Securing your GitHub Pages site with HTTPS][https] — HTTPS、混合コンテンツ
- [GitHub Terms for Additional Products and Features][terms] — Pagesに関する利用条件
- [GitHub's plans][plans] — プラン別の利用可否

[limits]: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
[about]: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
[https]: https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
[terms]: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features
[plans]: https://docs.github.com/en/get-started/learning-about-github/githubs-plans


## 10. アクセス解析・広告等に関する調査（2026-12-09、当時の記録）

> 2026-12-10更新：v0.9.2で需要把握・UI改善目的の任意GA4解析を実装。現行仕様は [analytics.md](./analytics.md) を参照。以下は導入前の調査記録で、広告・有料化・収益化の予定は引き続きありません。

> **調査目的のみ。MultiViewの有料化・広告掲載・収益化を計画するものではない。**
>
> MultiViewは無料・非商用・独自ログイン不要で提供する方針。有料会員、機能課金、独自広告、寄付機能の導入予定はない。YouTube / Twitchの公式プレーヤー内の広告は配信サービス側のものであり、MultiViewは遮断・改変しない。

### 10.1 静的サイトでのアクセス解析

GitHub Pagesでも、ブラウザで動作する外部解析サービスのJavaScriptタグを利用することは技術的に可能。独自バックエンドは不要だが、外部サービスの設定・通信・プライバシー対応が発生する。以下は比較調査であり、導入決定ではない。

| 方法 | 費用 | 対象・特徴 | MultiViewでの注意点 |
| --- | --- | --- | --- |
| GitHub Insights / Traffic | 公開リポジトリで無料 | リポジトリの訪問・クローン等、直近14日 | Pagesの閲覧数とは別。企画別視聴状況は分からない |
| Google Analytics 4（標準版） | 基本無料 | ページ閲覧、流入元、端末、カスタムイベント等 | Cookie・識別子・外部送信・同意等の確認が必要。クエリ文字列を含む集計が可能 |
| Cloudflare Web Analytics | 無料 | CookieやlocalStorageを利用しないアクセス・性能計測 | DNS移行不要。クエリ文字列を記録しないため、共通player.htmlの企画別集計には不向き |

GA4では「ページパス＋クエリ文字列」で `player.html?event=jintatchi-2026-12-07` と `player.html?event=daitetsusen-2026-winter` を区別できる。Cloudflare Web Analyticsは現時点でクエリ文字列を記録しない。解析だけのために企画別HTMLを増やす必要はない。

### 10.2 需要・UI改善に役立つ指標（調査上の候補）

| 指標 | 知りたいこと |
| --- | --- |
| 企画別ページ閲覧数 | どの企画に需要があるか |
| 流入元 | Xなどでの共有がどの程度利用につながるか |
| 端末の種類 | PC・スマホのUI改善の優先度 |
| 選択視点数 | 最大9視点が必要か、6視点で十分か |
| メイン視点・チャット・時間指定の利用回数 | 各機能が実際に必要とされているか |
| 配信終了後の閲覧数 | アーカイブ用途の需要 |

後半の操作指標は自動的には取得できず、必要に応じて独自イベントを実装することになる。選択視点数は実際の同時再生数とは異なる。ページ閲覧や滞在時間は動画の視聴人数・視聴時間を直接表さない。広告ブロッカー、同意設定、重複アクセス等によって集計値に差が出る。収益計算や個人追跡は目的としない。

### 10.3 プライバシーと再利用性

- 現時点ではアクセス解析を導入しない（調査のみ）。
- 仮に需要調査として導入を検討する場合も、必要最小限の集計に限定し、広告向け機能・広告パーソナライズは使用しない。氏名、メール、チャット内容、認証情報等を送信しない。
- URLやイベントパラメータにも個人識別情報を含めない。利用地域の法令、サービス規約、Cookie・同意要件を確認し、プライバシーポリシーを事前に更新する。
- 配布用ZIP・フォークでは解析を初期無効にし、運営者の測定IDを他の利用者に強制しない。任意設定にする場合も、解析がなくてもすべての視聴機能が動く設計を維持する。
- GitHub、YouTube、Twitchの公式機能によるデータ処理と、MultiView独自の解析は別に扱う。

### 10.4 広告・課金等の技術と利用条件（参考情報のみ）

静的HTMLに広告タグを置くこと自体は技術的に可能。ただし、技術的可否と利用条件上の可否は異なる。

| 対象 | 確認した条件 |
| --- | --- |
| GitHub Pages | 商取引や商用SaaSを主目的とする無料ホスティングは禁止。広告はGitHub全体で一律禁止ではないが、用途・広告ポリシー等の制約を受ける |
| YouTube | YouTube APIデータを含むページでの広告・スポンサー・販促販売には、YouTube由来のデータを除いても販売を正当化できる十分な独立価値が必要。公式プレーヤーや広告の妨害は不可 |
| Twitch | 埋め込みと同じページに実質的な価値を持つ独自コンテンツまたはデータが必要となる広告条件がある。埋め込み自体の条件も遵守する |
| 広告配信サービス | AdSense等では別途利用条件・審査・サイト要件・プライバシー対応が必要 |
| 寄付・クラウドファンディング | GitHub Pagesの追加製品利用条件に、認められる収益化の例として記載がある。MultiViewで導入する予定はない |

複数視点や時間指定が独立価値の要件を満たすかは個別判断であり、本調査では認定・審査・規約適合の確認を行っていない。無料サービスであっても公式埋め込みの条件は適用される。

### 10.5 調査結果と採用方針

- 無料・非商用・独自ログイン不要という基本方針は変更しない。
- アクセス解析は需要把握やUI改善のための選択肢として記録するだけで、現時点では未導入。
- 独自広告、有料プラン、寄付、収益化は導入計画に含めない。
- 今回は資料の追記のみ。アプリのコード・設定・プライバシーポリシーは変更せず、実際の計測や広告掲載試験も実施していない。

### 10.6 追加参考資料（公式）

- [GitHub — Viewing traffic to a repository](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-traffic-to-a-repository)
- [GitHub Acceptable Use Policies](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies)
- [GitHub Terms for Additional Products and Features](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features)
- [Google Analytics — Explore playbook](https://support.google.com/analytics/answer/12664847)
- [Google Analytics — Safeguarding your data](https://support.google.com/analytics/answer/6004245)
- [Google Analytics — PIIの送信防止](https://support.google.com/analytics/answer/6366371)
- [Cloudflare Web Analytics — About](https://developers.cloudflare.com/web-analytics/about/)
- [Cloudflare Web Analytics — FAQs](https://developers.cloudflare.com/web-analytics/faq/)
- [YouTube API Services — Developer Policies](https://developers.google.com/youtube/terms/developer-policies)
- [Twitch Developer Services Agreement](https://legal.twitch.com/en/legal/developer-agreement/)

確認日：2026-12-09。各サービスの料金・機能・利用条件は変更される可能性がある。
