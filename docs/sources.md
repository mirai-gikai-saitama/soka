# 草加市議会 公式資料の置き場所と見方

このサイトのデータは、すべて草加市議会の公式資料から作成します。資料にない情報は推測で埋めず、確認できた範囲だけを記録します。

## 公式サイトの入口

- 草加市議会トップ: https://www.city.soka.saitama.jp/cont/s1102/010/010/01.html
- 議会サイト本体: http://www.soka-shigikai.jp/ （文字コードは Shift_JIS）
- 録画一覧: https://smart.discussvision.net/smart/tenant/soka/WebView/rd/council_1.html

## 会期の特定（KaigiID）

議会サイトの各ページは `KaigiID` で会期を指定します。令和5年2月定例会が `113`、令和8年12月定例会が `135` で、定例会・臨時会の順に1ずつ増えます。新しい会期は前回のID+1をまず確認してください。

## 資料ごとの置き場所

### 会期日程

- `http://www.soka-shigikai.jp/g07_Nittei_Kaigi.asp?KaigiID=<ID>`
- 開会・議案質疑・常任委員会・一般質問・閉会の日程が日ごとに載ります。会期ファイルの `session.schedule` はここから作ります。

### 議案・報告（議案書PDF）

- `http://www.soka-shigikai.jp/g07_gian_shosai.asp?KaigiID=<ID>`（審議案件概要）
- 「議案の概要」PDFと、議案・報告をまとめた議案書PDFが置かれます。補正予算など一部の議案は個別PDFも並びます。
- 個別PDFは `/voices/GikaiDoc/attach/Congress/Kg<番号>....pdf` 形式です。
- 議案の解説は議案書と概要PDFの両方を読んで書きます。金額は千円単位の表記をそのまま確認してください。
- 土地開発公社・アコスなどの事業報告は添付資料がPDF公開されていない場合があります。その場合は正式名称と手続きだけを記録し、中身は書きません。

### 議決結果・賛否

- `http://www.soka-shigikai.jp/g07_gian_sanpi.asp?KaigiID=<ID>`（本会議の議決結果）
- 議決結果PDFに、議案ごとの結果と議員別の賛否（○×表）が載ります。
- 結果の区別: 可決 `approved` / 認定 `certified` / 同意 `consented` / 承認 `ratified` / 答申 `advisory_response` / 否決 `rejected` / 採択 `adopted`。未確認・撤回は無理に当てはめません。
- 議員別賛否は、○×表の列と議員の対応を全件検証できた場合だけ登録します。改選前の議員は現在の名簿にいないため、過去分は列対応の検証が済むまで未収録です。

### 一般質問・代表質問

- 発言通告一覧: `http://www.soka-shigikai.jp/g07_Shitsumon.asp?kaigi=<ID>`
  - 質問日・発言順・質問項目が載ります。代表質問はこの一覧に載らないので、会議録で確認します（代表質問は2月定例会のみ）。
- 答弁は公式会議録で確認します。通告書から答弁を推測しません。
- 質問日（第何日か）と発言順は、カレンダーや配列順から推定せず、会議録冒頭の「議事日程（第○日）」と通告一覧で確認します。
- 取り下げ・時間切れ・別項目で質問した項目は、会議録で経緯を確認した場合だけ `outcome`（`withdrawn` / `time_expired` / `covered_elsewhere`）を付け、`answer_summary` は空文字にします。

### 会議録

- 本会議: `voices/g08v_viewh.asp`、委員会: `voices/g08v_views.asp`（議会サイトの会議録検索から入ります）
- 各日の会議録は冒頭に「議事日程（第○日）」があります。一般質問の答弁、委員会審査の内容はここが正本です。
- 市議会だよりのPDFはフォントの都合でテキストが壊れていることがあるため、答弁の確認には会議録を優先します。

### 委員会

- 常任委員会は総務文教・福祉子ども・建設環境の3つ。付託議案は議案書と日程表、審査結果は閉会日の委員長報告（会議録）で確認します。
- 予算・決算の特別委員会は2月・9月定例会に置かれます。

### 議員名簿・会派

- 議員一覧は議会サイトの議員紹介ページから。個別プロフィールは `g07_giinlistS.asp?SrchID=<ID>` 形式です。
- 名簿や会派が改定されても、過去データから参照されている議員・会派は削除しません。

### 予算

- 当初予算は2月定例会の議案書から、一般会計の総額と費目別金額を千円単位で `data/budgets.json` に記録し、費目合計と総額を照合します。

### 録画（速報用・オプション）

- 録画一覧: https://smart.discussvision.net/smart/tenant/soka/WebView/rd/council_1.html
- 公開状況は DiscussVision API で確認できます: `https://smart.discussvision.net/dvsapi/councilrd/all?tenant_id=15&council_id=<会期ID>`
  - 令和8年12月定例会は `council_id=102`。`movie_released` が `"2"` で公開済み、`"4"` は公開前です。
  - 一般質問は質問者ごとにプレイリストが分かれます。
- 速報は `data/flash.json` に会議単位で追加し、公式会議録の公開後に正式版へ移して速報から外します。録画・音声・逐語録はリポジトリに置きません。

## 更新の原則

- 編集対象は `data/` 配下の必要なJSONだけです。会期ごとに `data/sessions/YYYY-MM.json`（臨時会は `YYYY-MM-rinjiN.json`）を使います。
- 既存のIDとslugは変更しません。
- 変更があるときだけ `data/site.json` の `updated` を更新日にします。差分がなければ空のコミットやPRは作りません。
- PRを作成し、GitHub Actions「Publish Soka」の検証結果を確認してからマージします。
