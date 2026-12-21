# みらい議会 Lite 草加市版

[公開サイト](https://mirai-gikai-saitama.github.io/soka/) ・ [検証と公開の履歴](https://github.com/mirai-gikai-saitama/soka/actions/workflows/pages.yml) ・ [Lite 入力仕様](https://github.com/mirai-gikai-lite/local-mirai-gikai/blob/9d9502d7ba4407b405967f269cea61c928956225/web/lite/README.md)

草加市議会の情報を紹介する非公式サイトです。UTF-8（BOMなし）の公開用データを [data](data) に保存します。ファイルと履歴は公開されるため、非公開資料や秘密情報は入れないでください。

## 更新するファイル

| 用途 | ファイル |
| --- | --- |
| 一般会計の当初予算（年度別・千円単位） | [data/budgets.json](data/budgets.json) |
| 会期をまたいだ議論の経過 | [data/themes.json](data/themes.json) |
| 録画をもとにした議会速報 | [data/flash.json](data/flash.json) |
| 会期・議案・解説・質問・答弁・委員会・賛否 | [data/sessions](data/sessions) の対象会期1ファイル |
| 議員名簿 | [data/members.json](data/members.json) |
| 会派 | [data/factions.json](data/factions.json) |
| サイト情報と更新日 | [data/site.json](data/site.json) |
| 自治体トップの風景画像・ロゴ | [hero.webp](data/hero.webp) ・ [logo.svg](data/logo.svg) |

トップの設定は site.json の home にあります。画像は草加市のMuse版で使用したもの、松と川のロゴは草加市版用の独自デザインです。公式の市章ではありません。
日程は会期ファイルの session.schedule と session.scheduleUrl、注目議案の順序は各議案の featureOrder、変更前後の比較は comparison で更新できます。[12月定例会の例](data/sessions/2026-12.json)を参照してください。
議決結果が出たら、比較カードの「改定案」などの文言も見直してください。新しい会期で日程や注目議案の指定を省略すると、開閉会日と通常の議案一覧が表示されます。

予算とテーマは任意です。各ファイルを省略するか空配列 `[]` にすると、次回ビルドでそのページと入口が消えます。
初期データは[草加市のMuse版](https://mirai-gikai-soka-shi.vercel.app/)から移しました。予算は令和5〜8年度、テーマの記録は令和8年9月定例会までです。
新しい当初予算では年度、総額、費目別金額と原資料を追記し、テーマに進展があれば該当する `steps` に会期IDと説明を加えます。集計・要約は自動生成されません。更新にCodexやAPIキーは不要です。

1. 原資料と照合し、対象会期のファイルを編集します。新しい定例会は `YYYY-MM.json`、臨時会は `YYYY-MM-rinjiN.json` を作成します。Nは臨時会の回次です。例は [2026年12月定例会](data/sessions/2026-12.json) と [2026年第2回臨時会](data/sessions/2026-11-rinji2.json) です。
2. 1ファイルに `session` を1件と、その会期に属する配列を置きます。会期IDにはファイル名の拡張子を除いて `soka-` を付けます。議案と質問の `council_session_id` はこのIDに合わせます。議案と解説・賛否、委員会と議題はそれぞれ同じファイルに置いてください。既存のIDとslugは変更せず、過去の議員や会派も参照が残る間は削除しません。
3. `data/site.json` の `updated` を更新日（YYYY-MM-DD）にします。リポジトリ直下の旧 `data.json` は使いません。
4. PRを作成し、Actions の Publish Soka で品質チェックを確認します。警告は対象IDから原資料を確認してください。取り下げなどで答弁がない場合に内容を補う必要はありません。入力エラーは修正して再度コミットします。
5. mainへの反映後、再検証・ビルド・公開が自動で実行されます。失敗時は公開中のページが維持されます。再配信は Run workflow で main を選びます。

会期の内容を戻すときは対象ファイルを動作していた版に戻し、新しいコミットを作ります。単一JSON形式に戻す場合は移行コミット全体を取り消し、移行後の追記分も戻し先に反映してください。Lite本体を更新するときは [配信設定](.github/workflows/pages.yml) の Lite の ref、site.json の sourceCodeUrl、このREADMEの入力仕様リンクを同じ検証済みコミットに揃えます。

## 議会速報

12月8日・9日・10日の委員会は、[みえるみらい草加市版の速報](https://mirai-gikai-soka-shi.vercel.app/flash/dec8.json)の録画版から発言要旨と進行メモを引き継ぎました。要確認の注記も残しています。公式会議録の公開後は内容を照合し、正式版に移した会議を flash.json から削除します。全件を外す場合は空配列にします。

## 質問の状況と要約の確認（2026年12月15日）

通告一覧は general_questions の source_url に残します。独立した答弁がない場合は、本会議の会議録で確認できた経緯を各項目の question_summary に、会議録を record_url に記録します。answer_summary は空文字にし、答弁者は記入しません。調査中の項目には outcome を付けず、品質チェックの警告を残します。

今回確認した16件の質問記録に含まれる23項目の内訳です。

- 取り下げ（withdrawn）12件。時間を理由に取り下げると発言した場合も含みます。
- 時間切れ（time_expired）10件。発言時間が終了し、質問に至らなかった項目です。
- 別の項目で質問（covered_elsewhere）1件。2025年9月の市長の政治姿勢については、財政・会計の再質問で扱われました。

同文だった議案・報告3組は、次の資料を基に6件の要約を修正しました。

- 2023年2月定例会の委第1号・第2号は、[3月23日の本会議録](http://www.soka-shigikai.jp/voices/cgi/voiweb.exe?ACT=200&KENSAKU=0&SORT=0&KTYP=0,1,2,3&KGTP=1&TITL_SUBT=%97%DF%98a%81@%82T%94N%81@%81@%82Q%8C%8E%81@%92%E8%97%E1%89%EF%81%7C03%8C%8E23%93%FA-07%8D%86&KGNO=774&FINO=2365&UNID=K_R05032300071)の提案理由と[議決結果](http://www.soka-shigikai.jp/voices/GikaiDoc/attach/Congress/Kg348_R050323kekka.pdf)を確認しました。
- 新田西部と新田駅西口の資金不足比率は、[2024年9月の議案書](http://www.soka-shigikai.jp/voices/GikaiDoc/attach/Congress/Kg401_gian.pdf#page=61)（PDFの61・63ページ）と[2026年9月の報告書](http://www.soka-shigikai.jp/voices/GikaiDoc/attach/Congress/Kg596_R0809_19-24houkoku.pdf#page=22)（PDFの22・23ページ）を確認しました。公表値の「－」をそのまま記載し、経営健全化基準の20.0％と区別しています。

## 県内の別の市町村に展開するとき

共通フッターのHTMLはLiteが生成します。自治体ごとのコピーや編集は不要です。

1. 新しいリポジトリに配信設定とデータの構成を用意します。草加市の名簿・会期・問い合わせ先を流用せず、新しい自治体の公開用データを用意します。
2. site.json の name、cityName、councilUrl、operator、contactUrl、dataSourceUrl、updated を変更します。dataSourceUrl は新しい自治体の公開リポジトリです。sourceCodeUrl は同じLiteを使う限り共通です。運営者の立場を補足する場合は operatorDisclosure に公開文を記載します。AIを使わない場合は usesAI を false にします。
3. pages.yml の GIKAI_URL を新しい公開先に変更します。ワークフロー名とREADMEの自治体名・リンクも確認してください。
4. 公開前に免責文、2つのソースリンク、自治体の公式サイトと連絡先、画像や利用規約を確認します。
