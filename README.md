# MultiView

**複数の視点で、もっと楽しむ。**

YouTube・Twitchのライブやアーカイブを、企画ごとにまとめて視聴できる非公式Webアプリです。無料・ログイン不要。HTML・CSS・JavaScript・JSONだけで動作し、APIキーやバックエンドは不要です。ローカルではビルド不要、公式公開時のみGitHub Actionsでキャッシュ対策を自動処理します。

**[MultiViewを開く](https://sam-ple.github.io/MultiView/)** ｜ [管理画面](https://sam-ple.github.io/MultiView/admin/) ｜ [変更履歴](./CHANGELOG.md)

## 主な機能

- YouTube・Twitchを混在させて最大9視点を視聴
- 個別・チーム単位の視点追加／削除、ドラッグやボタンで並べ替え
- 自動・2・3・4列のレイアウト、左メニューの開閉
- メイン視点の小・中・大切替、PCのライブ系企画で対応する公式チャットの自動表示
- 個別音量・ミュート・全ミュート、アーカイブの一括時間移動・自動同期（初期ON・切替可）
- 使い方ガイド、公式配信ページへのリンク
- 管理画面から企画・参加者・配信URLを登録し、JSONを出力

## 使い方

1. 企画一覧から見たい企画を選択します。
2. 左メニューの＋／－で視点を選び、各動画を再生します。初期状態はミュート（音量50%）です。
3. 動画上部のボタンでメイン視点・並べ替えなどを操作できます。左メニューを閉じると視聴領域が広がります。

詳しい操作は視聴画面の「使い方」を参照してください。

## 自分の企画を作る・公開する

1. リポジトリをFork、またはZIPで取得します。
2. プロジェクトのルートで `python -m http.server 8000`（環境によっては `python3`）を実行し、[localhost:8000/admin/](http://localhost:8000/admin/) を開きます。
3. 管理画面で配信者・企画を登録し、配信URLを1人につき1つ設定。出力されたJSONを指定の `data/` 以下に配置します。
4. GitHubへPushし、リポジトリの Settings → Pages → Build and deployment → Source で `GitHub Actions` を選択します（初回のみ）。Actionsタブの `Deploy MultiView to GitHub Pages` → `Run workflow` → `main` で初回公開できます。以後はmainへのPushで自動公開します。

公開時は、JavaScript・CSS・共通UIの参照URLに内容ハッシュを付けます。変更されていないファイルのキャッシュは維持し、視聴中の強制リロードは行いません。詳細は [キャッシュ対策・公開手順](./docs/github-pages.md#自動公開とキャッシュ対策現行) を参照してください。

企画の追加・編集にHTMLやOGP画像の追加は不要です。企画ID・ファイル名は `YYYY-MM-DD-企画名`（半角英小文字・数字・ハイフン）を推奨します。常設の検証企画などは例外です。公開後は `player.html?event=<ID>` で視聴できます。管理画面はGitHubへ直接書き込みません。移設時のOGP設定などは [管理画面の詳細](./docs/admin.md)・[GitHub Pages](./docs/github-pages.md)・[OGP](./docs/ogp.md) を参照してください。

```text
MultiView/
├── index.html / player.html / player-ui.html
├── admin/       # 企画・配信者管理
├── data/        # creators.json・events.json・events/*.json
├── js/ / css/ / assets/
├── docs/ / labs/
├── .github/workflows/ / scripts/ / tests/  # 自動公開・検証
├── 404.html / privacy.html
└── README.md / CHANGELOG.md / LICENSE
```

## 注意事項・運営方針

最大9視点はアプリの上限であり、同時再生の可否は端末・回線・公式埋め込みの条件によります。チャットはPCのライブ・開催予定・検証用企画でのみ利用できます。アーカイブ・モバイル端末ではチャット欄と開閉ボタンを表示せず、チャット用iframeも生成しません。チャットリプレイは非対応です。実際のチャット表示・投稿は配信状態・ログインなどに依存します。時間移動の操作欄はアーカイブに限定します（LIVE CHECKでは手動一括移動のみ利用可能）。一括時間移動・自動同期は対応動画の再生経過時間を合わせる機能で、ゲーム進行の完全な同期ではありません。アーカイブの自動同期は初期ONで、どの視点の再生バーを操作しても他の再生済み視点に移動を指示します。OFFで個別操作でき、手動の一括時間移動は引き続き利用できます。未再生・準備中・範囲外の視点は対象外です。バッファリング中の視点は最大10秒待って再試行し、対象外・待機中の視点名と理由を画面下部に表示します。移動指示は実際の移動完了を保証しません。YouTubeでは再生位置の急変から推定するため、小さな移動や通信状況によって検知できない場合があります。連続的なズレ補正や再生・一時停止の連動は行いません。配信URLの自動取得は行いません。

公式MultiViewは無料・非商用の個人開発プロジェクトで、有料化・独自広告・収益化の予定はありません。アクセス解析は公式サイトのみ、同意後に有効となり、拒否しても全機能を利用できます。[プライバシー](https://sam-ple.github.io/MultiView/privacy.html) ｜ [解析・Fork時の設定](./docs/analytics.md)

大鉄千大会2026冬の観戦をきっかけに、UI・操作性への関心から独自に設計・開発を開始しました。MiLuNeの存在は当初から認識していましたが、後に調査した類似OSSを元にしたフォーク・コード流用ではありません。大会主催者、配信者、YouTube、Twitch等とは提携していません。[開発経緯・類似サービス調査](./docs/multiview-services.md)

## 技術資料・ライセンス

[YouTube](./docs/youtube.md) ｜ [Twitch](./docs/twitch.md) ｜ [管理画面](./docs/admin.md) ｜ [Live Lab](./labs/live-test.html) ｜ [CHANGELOG](./CHANGELOG.md)

本プロジェクトの権利を有する自作コード・付随文書は [MIT License](./LICENSE) の下で公開します。第三者の配信映像、チャット、名称・商標、ロゴ、画像等については、それぞれの権利者・サービスの利用条件が適用されます。公式サイトの非商用方針はMITライセンスによる再利用者への商用利用制限ではありません。
