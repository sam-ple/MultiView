# アクセス解析（GA4）— v0.9.2

2026-12-10 実装。MultiViewは無料・非商用・ログイン不要で運営し、有料化、独自広告、収益化は予定しない。アクセス解析は需要把握とUI改善のためだけに利用する。

## 実装・計測範囲

`js/analytics.js` の冒頭の `config` に集約した。Google Tag Managerコンテナは使用せず、GA4の測定ID `G-MLBLHG96WX` でGoogleタグを直接読み込む。測定IDは公開識別子であり、APIキーや認証情報ではない。

| URL | 動作 |
| --- | --- |
| `https://sam-ple.github.io/MultiView/` または `index.html` | 許可後のみ計測 |
| `https://sam-ple.github.io/MultiView/player.html?event=...` | 許可後のみ計測 |
| `privacy.html` | 設定変更だけ。GA4は読み込まない |
| `admin/`, `labs/`, `404.html` | 計測しない |
| Fork、別リポジトリ、別ドメイン、localhost、file: | 計測しない |

オリジンとパスの完全一致を確認する。通常のForkで本家の計測に混ざらない。意図的な測定IDの流用・偽装を防止する認証ではない。GA4側の集計でもホスト名・ページパスを確認すること。ホスト・パスの設定が一致しない場合は、同意UIも表示しない。

## 同意・プライバシー

- 初期状態は未選択（計測なし）。公式の企画一覧・視聴ページで小型の非モーダル選択欄を表示。許可・拒否は同等のボタン。操作は必須ではない。
- 許可をlocalStorageに保存できた場合に限りGoogleタグを読み込む。保存できない場合は計測しない。解析の同意は視聴・管理機能の条件ではない。
- Googleタグを許可前に読み込まない方式（基本の同意モード）。広告関連の同意は拒否のまま、解析用ストレージだけ許可する。Googleシグナル・広告パーソナライズはクライアント設定でも無効化する。
- [プライバシー](../privacy.html) で変更可能。同じオリジンの他タブにもstorageイベントで反映。拒否時は `ga-disable-...` で計測を停止し、専用GA Cookieを削除する。再許可は次のページ遷移で有効になる場合がある（視聴中のページを強制再読込しない）。送信済み・送信中のデータは取り消せない。
- Cookie名の接頭辞は `mv_analytics`、パスは `/MultiView/`、ホスト専用、最大90日（自動更新なし）を指定。他のサイト・埋め込みプレーヤーのCookieは削除しない。許可・拒否の選択はlocalStorageに保存され、変更またはブラウザデータの削除まで維持される。
- `page_location` として明示的に渡す値は公式ページパスと形式確認済みの `event` のみ。任意のクエリ、フラグメントは渡さない。`page_referrer` はオリジンのみを渡す。URL等に個人情報を入れない運用、GA4側のデータ除去設定も確認すること。実際のGoogleタグの通信は公開先で確認する必要がある。
- GA4はCookie等による識別や技術情報の処理を行うため、完全匿名とは表現しない。YouTube、Twitch、GitHub Pagesのデータ処理とは別。広告ブロッカーや拒否により欠測が生じる。

## 管理画面側（Google Analytics）の設定

設定値は運営者が確認・変更する。コードではGoogle側の管理設定を変更できない。

- アカウントの任意データ共有：4項目OFFを推奨。
- ウェブストリームの拡張計測：OFF（標準のページビューは計測される）。
- Googleシグナル・広告パーソナライズ：OFF。Google広告とのリンクや他の広告向け送信先を追加しない。
- データ保持：ユーザー/イベント単位の詳細データは2か月を推奨。新しいアクティビティによるリセットはOFFを推奨。通常の集計レポートには別の保持条件が適用される。
- タイムゾーン：日本。データ除去（メールアドレス・不要なクエリパラメータ）を確認。

## 確認方法

1. GitHub Pages公開後に公式サイトを開く（localhostでは意図的に計測されない）。別のブラウザプロファイルやシークレットウィンドウで、未選択の状態を確認。
2. 開発者ツールのNetworkを確認し、許可前・拒否後にMultiViewのGA4タグ `gtag/js?id=G-MLBLHG96WX` や当該測定IDの計測リクエストが発生しないことを確認。動画を追加しない状態でテストする（YouTube等の通信との混同を避ける）。
3. 許可後、GA4の「レポート → リアルタイム」で計測されるか確認。視聴ページも開く。必要ならTag Assistantで診断する。通常レポートには反映まで時間がかかる場合がある。
4. 「ページとスクリーン」または「探索」で「ページパス＋クエリ文字列」を利用して `player.html?event=...` を比較。必要ならホスト名で絞る。
5. プライバシーページで拒否に変更し、再度ページを開いて計測されないことを確認。ForkやAdmin・Labsでも計測されないことを確認する。

標準計測の範囲はページ閲覧、利用者の推計、端末、流入元、エンゲージメント等。選択視点数、メイン視点、チャット、時間指定、動画再生時間などの独自計測は未実装。ページ閲覧数は実際の動画視聴数ではない。任意同意のため、全利用者をカバーする数値ではない。

## Fork・再配布

コードの変更は不要。初期状態で本家以外は計測されない。完全無効化する場合は `config.enabled: false` にする。独自の解析を導入する場合は、`origin`・`basePath`（末尾 `/`）・`measurementId` を自分の公開先と測定IDに変更し、プライバシー説明も自分の運用に合わせて更新する。

## 公式資料

- [同意モード（基本・詳細）](https://support.google.com/analytics/answer/10000067?hl=ja)
- [Googleタグのプライバシー設定・停止方法](https://developers.google.com/tag-platform/security/guides/privacy?hl=ja)
- [Cookieの設定](https://developers.google.com/tag-platform/security/guides/customize-cookies?hl=ja)
- [GA4の構成パラメータ](https://developers.google.com/analytics/devguides/collection/ga4/reference/config?hl=ja)
- [ページビューの測定](https://developers.google.com/analytics/devguides/collection/ga4/views?hl=ja)
- [データ保持](https://support.google.com/analytics/answer/7667196?hl=ja)
- [個人を特定できる情報の送信防止](https://support.google.com/analytics/answer/6366371?hl=ja)

## 検証状況

JavaScript構文チェックと、URL制限、許可・拒否・保存失敗・設定変更・他タブ反映等18ケースのNode.js模擬テストに成功した。Googleへの実通信や実データのレポート反映、ブラウザごとのCookie挙動はGitHub Pages公開後に要確認。
