# みらい議会 Lite 草加市版

[公開サイト](https://mirai-gikai-saitama.github.io/soka/) ・ [公開履歴](https://github.com/mirai-gikai-saitama/soka/actions/workflows/pages.yml)

草加市議会の情報を紹介する非公式サイトです。表示用コードは [Lite](https://github.com/mirai-gikai-lite/local-mirai-gikai/tree/07ed4acdb4cc28bcdc5aab1daa94e406763f52a5/web/lite) から取得します。

## 更新手順

1. [入力仕様](https://github.com/mirai-gikai-lite/local-mirai-gikai/blob/07ed4acdb4cc28bcdc5aab1daa94e406763f52a5/web/lite/README.md) を確認し、[data.json](data.json) を編集します。過去の会期を残し、原資料と照合した公開用データを追加してください。ファイルと履歴は公開されます。下書きや秘密情報は入れないでください。
2. 初回掲載時は site.preparing を false にし、更新のたびに site.updated を YYYY-MM-DD で設定します。UTF-8（BOMなし）で保存し main に反映します。
3. Actions の Publish Soka で build と deploy の完了を確認します。入力エラー時は公開中のページが維持されます。直して再度コミットしてください。再配信は Run workflow から main を選びます。

復旧時は動作していた版の data.json を新しいコミットで戻します。Lite の更新時のみ [ワークフロー](.github/workflows/pages.yml) の ref と site.sourceCodeUrl、説明内のリンクを同じ検証済みコミットに揃えます。
