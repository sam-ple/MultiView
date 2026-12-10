# 配信者チャンネル一覧（YouTube / Twitch）

MultiView — 企画をまたいで再利用するための配信者資料。

整理日: 2026-12-08（既存資料・ユーザー提供URLから整理。今回の新規Web調査はなし）

## v0.9の現行仕様

[統合管理画面](../admin/index.html) で配信者を登録・編集し、`data/creators.json` を出力する。現在のJSONは `id`、`name`、`youtube1`、`youtube2`、`twitch`、`x` の6項目。大元のURLだけを保存し、固定LIVEリンク・ハンドル・チャンネルIDは別項目として持たない。31名の旧リストにじんたっちの追加3名と検証用6視点を追加（40件）。未確認の候補は確認済みという意味ではない。詳しくは [creator-migration.md](./creator-migration.md)。以下は旧調査の記録。

## 管理方針（旧記録）

- チャンネルURLと、企画ごとの動画URL（YouTube動画ID・Twitch VOD ID）は区別する。
- チーム・色・所属は企画によって変わるため、この一覧では固定しない。
- 同一人物は既存の `id` を使って1行に統合する。名前やチャンネルの推測による自動統合はしない。
- チャンネル候補は本人の公式リンク等による確認が必要。空欄（—）は未確認であり、配信していないという意味ではない。
- 固定 YouTube `/live` URL は外部で視聴ページを開く用途のみ。動画ID取得・埋め込みには採用しない。
- Twitch チャンネルURLはライブ埋め込みにも使用可能。VOD URLとは別管理。
- 一覧は人間向け資料。機械処理用は [data/creators.json](../data/creators.json)。setup2.html はJSONを参照する。視聴側は企画JSONだけで動く。

## 配信者一覧（31名）

大鉄千大会の25名とじんたっちの9名を統合（重複3名）。神視点・公式配信の未定枠は除外。

| ID | 配信者 | YouTubeチャンネル（候補含む） | YouTube固定LIVE | Twitchチャンネル | X | 備考 |
|---|---|---|---|---|---|---|
| `dozle` | ドズル | [@dozle](https://www.youtube.com/@dozle) | [LIVE](https://www.youtube.com/@dozle/live) | — | [@kurakurachannel](https://x.com/kurakurachannel) | — |
| `tomo` | 赤髪のとも | [channel/UCEIMvzf3R9d3_2A3IAajvHg](https://www.youtube.com/channel/UCEIMvzf3R9d3_2A3IAajvHg) | [LIVE](https://www.youtube.com/channel/UCEIMvzf3R9d3_2A3IAajvHg/live) | — | [@tomo0723sw](https://x.com/tomo0723sw) | — |
| `donuku` | どぬく | [channel/UC96WCBstZCHkY5Y-f0yXb_Q](https://www.youtube.com/channel/UC96WCBstZCHkY5Y-f0yXb_Q) | [LIVE](https://www.youtube.com/channel/UC96WCBstZCHkY5Y-f0yXb_Q/live) | — | [@DnQ_cp](https://x.com/DnQ_cp) | — |
| `rosec` | ろぜっくぴん | [channel/UCWIuRhTlxLn9x1L7nMLZxVw](https://www.youtube.com/channel/UCWIuRhTlxLn9x1L7nMLZxVw) | [LIVE](https://www.youtube.com/channel/UCWIuRhTlxLn9x1L7nMLZxVw/live) | — | [@rosec_pin](https://x.com/rosec_pin) | — |
| `hinata` | 日向まる | [@MaruHinataa](https://www.youtube.com/@MaruHinataa) | [LIVE](https://www.youtube.com/@MaruHinataa/live) | — | [@Hinataa8_](https://x.com/Hinataa8_) | 固定URLはユーザー確認済み。別配信で動画ID埋め込み成功。 |
| `only` | おんりー | [@QnlyQ](https://www.youtube.com/@QnlyQ) | [LIVE](https://www.youtube.com/@QnlyQ/live) | — | [@QnlyQ](https://x.com/QnlyQ) | — |
| `aroma` | あろまほっと | [channel/UCgybC92vUKqJXK33fpMBD_w](https://www.youtube.com/channel/UCgybC92vUKqJXK33fpMBD_w) | [LIVE](https://www.youtube.com/channel/UCgybC92vUKqJXK33fpMBD_w/live) | — | [@aromahotExtreme](https://x.com/aromahotExtreme) | 個人チャンネル候補・当日の配信先未確定 |
| `eoheoh` | eoheoh | [channel/UCVOX6XT2vczMXaKKVBrCvbg](https://www.youtube.com/channel/UCVOX6XT2vczMXaKKVBrCvbg) | [LIVE](https://www.youtube.com/channel/UCVOX6XT2vczMXaKKVBrCvbg/live) | — | [@eoheoh_out](https://x.com/eoheoh_out) | 旧チャンネルも存在 |
| `tonton` | トントン | [channel/UC5a_yLHIlZDhemXTN1vKraQ](https://www.youtube.com/channel/UC5a_yLHIlZDhemXTN1vKraQ) | [LIVE](https://www.youtube.com/channel/UC5a_yLHIlZDhemXTN1vKraQ/live) | — | [@TonTon_mzyb](https://x.com/TonTon_mzyb) | Twitchも利用 |
| `noa` | のあ | [channel/UCadU7CHDiaTD-YJTsFx-MvQ](https://www.youtube.com/channel/UCadU7CHDiaTD-YJTsFx-MvQ) | [LIVE](https://www.youtube.com/channel/UCadU7CHDiaTD-YJTsFx-MvQ/live) | — | [@mumu_mumu09](https://x.com/mumu_mumu09) | — |
| `oraf` | おらふくん | [@ORAFKUN](https://www.youtube.com/@ORAFKUN) | [LIVE](https://www.youtube.com/@ORAFKUN/live) | — | [@yukiorajp](https://x.com/yukiorajp) | — |
| `fb777` | FB777 | [channel/UCyIBR1geALl-YdUor2TRggg](https://www.youtube.com/channel/UCyIBR1geALl-YdUor2TRggg) | [LIVE](https://www.youtube.com/channel/UCyIBR1geALl-YdUor2TRggg/live) | — | [@FB77777](https://x.com/FB77777) | 複数チャンネルあり |
| `torazo` | トラゾー | [channel/UC3aT6KnZ_LuewG3WRZn9O-A](https://www.youtube.com/channel/UC3aT6KnZ_LuewG3WRZn9O-A) | [LIVE](https://www.youtube.com/channel/UC3aT6KnZ_LuewG3WRZn9O-A/live) | — | [@torazo52nips79](https://x.com/torazo52nips79) | — |
| `shiruko` | しるこ | [channel/UCDX5PcGdh73bnrVMgdQ_DoA](https://www.youtube.com/channel/UCDX5PcGdh73bnrVMgdQ_DoA) | [LIVE](https://www.youtube.com/channel/UCDX5PcGdh73bnrVMgdQ_DoA/live) | — | [@bintrollZ](https://x.com/bintrollZ) | BinTRoLLのグループチャンネル候補 |
| `eto` | えと | [channel/UCnkcSSZaJR65oidklgCbr_Q](https://www.youtube.com/channel/UCnkcSSZaJR65oidklgCbr_Q) | [LIVE](https://www.youtube.com/channel/UCnkcSSZaJR65oidklgCbr_Q/live) | — | [@eto_cp](https://x.com/eto_cp) | — |
| `men` | おおはらMEN | [@ooharaMEN](https://www.youtube.com/@ooharaMEN) | [LIVE](https://www.youtube.com/@ooharaMEN/live) | — | [@oohara0013](https://x.com/oohara0013) | — |
| `utu` | 鬱先生 | [@maziyaba](https://www.youtube.com/@maziyaba) | [LIVE](https://www.youtube.com/@maziyaba/live) | [utu_twich（候補）](https://www.twitch.tv/utu_twich) | [@utu072](https://x.com/utu072) | グループYouTube候補。個人チャンネル未確認。Twitch URLも候補。 |
| `zuzu` | ズズ | [channel/UCGHaxlZ9ixHeGt7eRtxWUBA](https://www.youtube.com/channel/UCGHaxlZ9ixHeGt7eRtxWUBA) | [LIVE](https://www.youtube.com/channel/UCGHaxlZ9ixHeGt7eRtxWUBA/live) | — | [@zetyou2](https://x.com/zetyou2) | — |
| `gutitubo` | ぐちつぼ | [channel/UCXUSu88rDnrMVWoMTakt_7g](https://www.youtube.com/channel/UCXUSu88rDnrMVWoMTakt_7g) | [LIVE](https://www.youtube.com/channel/UCXUSu88rDnrMVWoMTakt_7g/live) | — | [@gutituvo](https://x.com/gutituvo) | — |
| `charlotte` | 島村シャルロット | [channel/UCYTz3uIgwVY3ZU-IQJS8r3A](https://www.youtube.com/channel/UCYTz3uIgwVY3ZU-IQJS8r3A) | [LIVE](https://www.youtube.com/channel/UCYTz3uIgwVY3ZU-IQJS8r3A/live) | — | [@Charlotte_Smmr](https://x.com/Charlotte_Smmr) | — |
| `bon` | ぼんじゅうる | [@bonj55](https://www.youtube.com/@bonj55) | [LIVE](https://www.youtube.com/@bonj55/live) | — | [@bonj5555](https://x.com/bonj5555) | — |
| `kikkun` | KIKKUN-MK-II | [channel/UCm9hOXGuWyYvkG1ip-aLieQ](https://www.youtube.com/channel/UCm9hOXGuWyYvkG1ip-aLieQ) | [LIVE](https://www.youtube.com/channel/UCm9hOXGuWyYvkG1ip-aLieQ/live) | — | [@KIKKUNmk2](https://x.com/KIKKUNmk2) | 旧チャンネルも存在 |
| `kome` | 米将軍 | [channel/UC_apF_oTeeGUT_81EVD1oRw](https://www.youtube.com/channel/UC_apF_oTeeGUT_81EVD1oRw) | [LIVE](https://www.youtube.com/channel/UC_apF_oTeeGUT_81EVD1oRw/live) | — | [@okome_show](https://x.com/okome_show) | — |
| `siva` | シヴァ | [channel/UC9HBwBir6RSzRJ4SZ7xhCVg](https://www.youtube.com/channel/UC9HBwBir6RSzRJ4SZ7xhCVg) | [LIVE](https://www.youtube.com/channel/UC9HBwBir6RSzRJ4SZ7xhCVg/live) | — | [@sivao1225](https://x.com/sivao1225) | — |
| `ritsuki` | 桜 凛月 | [channel/UCfQVs_KuXeNAlGa3fb8rlnQ](https://www.youtube.com/channel/UCfQVs_KuXeNAlGa3fb8rlnQ) | [LIVE](https://www.youtube.com/channel/UCfQVs_KuXeNAlGa3fb8rlnQ/live) | — | [@SAKURA_RITSUKI](https://x.com/SAKURA_RITSUKI) | — |
| `shoppi` | ショッピ | — | — | — | — | じんたっちの動画URLあり。チャンネルURLは未確認。 |
| `hyotaro` | ひょう太朗 | — | — | — | — | じんたっちの動画URLあり。チャンネルURLは未確認。 |
| `pict` | ぴくと | — | — | — | — | じんたっちの動画URLあり。チャンネルURLは未確認。 |
| `sharken` | シャークん | — | — | [sharkenwt](https://www.twitch.tv/sharkenwt) | — | ユーザー提供のTwitchチャンネル・VOD URLあり。 |
| `chino` | ちーの | — | — | [cinotmagopono](https://www.twitch.tv/cinotmagopono) | — | ユーザー提供のTwitchチャンネル・VOD URLあり。 |
| `zom` | ゾム | — | — | [zozomuzomu](https://www.twitch.tv/zozomuzomu) | — | ユーザー提供のTwitchチャンネル・VOD URLあり。 |

## チャンネルID・ハンドルの控え

現行JSONの値をそのまま記録。候補を含み、今回の再確認は行っていない。

| 配信者 | YouTube channel ID | YouTube handle | Twitch login |
|---|---|---|---|
| ドズル | — | @dozle | — |
| 赤髪のとも | UCEIMvzf3R9d3_2A3IAajvHg | — | — |
| どぬく | UC96WCBstZCHkY5Y-f0yXb_Q | — | — |
| ろぜっくぴん | UCWIuRhTlxLn9x1L7nMLZxVw | — | — |
| 日向まる | UChfW-zJZsd2_UXPkCy68W0Q | @MaruHinataa | — |
| おんりー | — | @QnlyQ | — |
| あろまほっと | UCgybC92vUKqJXK33fpMBD_w | — | — |
| eoheoh | UCVOX6XT2vczMXaKKVBrCvbg | — | — |
| トントン | UC5a_yLHIlZDhemXTN1vKraQ | — | — |
| のあ | UCadU7CHDiaTD-YJTsFx-MvQ | — | — |
| おらふくん | — | @ORAFKUN | — |
| FB777 | UCyIBR1geALl-YdUor2TRggg | — | — |
| トラゾー | UC3aT6KnZ_LuewG3WRZn9O-A | — | — |
| しるこ | UCDX5PcGdh73bnrVMgdQ_DoA | — | — |
| えと | UCnkcSSZaJR65oidklgCbr_Q | — | — |
| おおはらMEN | — | @ooharaMEN | — |
| 鬱先生 | — | @maziyaba | utu_twich（候補） |
| ズズ | UCGHaxlZ9ixHeGt7eRtxWUBA | — | — |
| ぐちつぼ | UCXUSu88rDnrMVWoMTakt_7g | — | — |
| 島村シャルロット | UCYTz3uIgwVY3ZU-IQJS8r3A | — | — |
| ぼんじゅうる | — | @bonj55 | — |
| KIKKUN-MK-II | UCm9hOXGuWyYvkG1ip-aLieQ | — | — |
| 米将軍 | UC_apF_oTeeGUT_81EVD1oRw | — | — |
| シヴァ | UC9HBwBir6RSzRJ4SZ7xhCVg | — | — |
| 桜 凛月 | UCfQVs_KuXeNAlGa3fb8rlnQ | — | — |
| ショッピ | — | — | — |
| ひょう太朗 | — | — | — |
| ぴくと | — | — | — |
| シャークん | — | — | sharkenwt |
| ちーの | — | — | cinotmagopono |
| ゾム | — | — | zozomuzomu |

## じんたっち（2026-12-07）の動画URL

配信者の固定チャンネルURLとは別の、当該企画の動画URL。ユーザー提供URLを登録した既存JSONから転記。現在の公開状態・再生可否は未確認。

| 配信者 | サービス | 動画URL |
|---|---|---|
| ぐちつぼ | YouTube | [動画](https://www.youtube.com/live/6x_xxx2AoP0) |
| 鬱先生 | YouTube | [動画](https://www.youtube.com/live/gNf9CGeB5CI) |
| ショッピ | YouTube | [動画](https://www.youtube.com/live/eqiFdNpy0Rg) |
| トントン | YouTube | [動画](https://www.youtube.com/live/8cI1q4s9rxQ) |
| ひょう太朗 | YouTube | [動画](https://www.youtube.com/live/8UT0OMSiQjQ) |
| ぴくと | YouTube | [動画](https://www.youtube.com/live/eYx3w0E6wq0) |
| シャークん | Twitch | [動画](https://www.twitch.tv/videos/2951908927) |
| ちーの | Twitch | [動画](https://www.twitch.tv/videos/2951909025) |
| ゾム | Twitch | [動画](https://www.twitch.tv/videos/2951908889) |

## 企画・技術資料との関係

- [channel.md](channel.md): 大鉄千大会のチーム別調査記録（既存資料、変更しない）。
- [youtube.md](youtube.md): YouTubeの公式仕様・検証記録。
- [twitch.md](twitch.md): Twitchの公式仕様・検証記録。
- [大鉄千大会JSON](../data/events/daitetsusen-2026-winter.json)
- [じんたっちJSON](../data/events/jintatchi-2026-12-07.json)

## setup2.html と配信者JSON（旧仕様の記録）

- `data/creators.json` は既存企画から抽出した31名。動画URL・チーム・色は含めない。
- `channelStatus` は資料上の確認状態であり、今回の新規調査ではない。`candidate`（候補）は自動照合に使わない。`unknown` はチャンネル未確認。`unverified` は既存資料由来・再確認なし。`partially-confirmed` は一部のみ確認済み。`user-provided` はユーザー提供。
- `sourceEvents` は出典の企画ID。`twitchChannelCandidate` は未確認候補で自動照合に使わない。
- oEmbedのチャンネルURLと完全一致する場合だけ登録済み配信者を候補表示する。照合は利用者が確認する。名前だけ・ハンドルとIDの推測では統合しない。
- 企画作成で追加した配信者は企画JSONに保存する。共通一覧は自動書き換えしない。

## 今後の更新候補

- 個別動画URLのoEmbed応答から取得した配信者名・author_urlを照合し、未確認のYouTubeチャンネルを補う。
- `@handle` と `channel/UC...` の一致は文字列だけでは判断しない。本人のチャンネル情報などで確認する。
- Twitch VOD URLからチャンネル名を推測しない。既知のチャンネルURL、または手動入力で補う。
- 機械処理用の `data/creators.json` と本資料を併せて管理する。企画JSON単体で動く構成を維持する。
