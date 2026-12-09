# AGENTS.md

昔の時刻よみ：今の時刻・十二支の並び・九つや八つの呼び名から、十二支の刻（子の刻〜亥の刻）を当てる1日5問の学習ゲーム。今の時刻から刻を当てたときは、正解のあとに「この刻のまん中の呼び名は？」（九つ〜四つの6つ）も選ぶ。不定時法・定時法など時刻の決まりの問題も出る。`index.html` と `data.js`（問題の種類）を GitHub Pages で公開する。

## 準備（最初に一度）

```bash
bash scripts/setup.sh   # Node.js（版は .nvmrc）を確かめ、検査の依存とブラウザを入れる。何度実行してもよい
```

Claude Code のクラウドセッションでは `.claude/settings.json` のフックが自動で実行する。

## push する前の確認

```bash
node qa/run.mjs   # 問題（15種類×3000問：選び肢・答えは1つ・答えと2段目が出典の表どおり・出典）・今日の5問と上級（3年分）・とことん・通しで遊ぶ・続きから・2段目・復習・幅320px・PWA・引き継ぎ・見やすさ（CI の QA と同じ）
```

## このリポジトリの決まり

- 中身は国立天文台 暦計算室「暦Wiki/時刻/定時法と不定時法」と、明石市立天文科学館・大阪市立科学館「日本人はいつ頃から時刻に正確になったのか」（URL は `data.js` の `SRC`）に書いてあることだけ（2026-12-07・12-09 に読んだ。要点は共有フォルダ games/mukashi-jikoku-research.md）。子の刻は今の23時〜1時、丑の刻は1時〜3時…と2時間ずつ十二支を当てる（暦Wiki）。呼び名は夜中が九つ、八つ・七つ・六つ・五つ・四つと数え、正午がまた九つ（科学館の文書）。種類を足すときも資料を読み、`qa/run.mjs` の表（`KOKU`・`YOBI`・`FACT`）にも足す。QA は data.js とは別に、表の範囲から答えを確かめる。
- 扱うのは十二支の刻と今の時刻の目安・正午と正子・呼び名の数え方・不定時法と定時法・太鼓の数・1日の始まり・明治6年の定時法だけ。季節ごとの一刻の分数・明六つの日の出前の分数は出典の文に無いので出さない（QA が見る）。世界の時刻（sekai-jikoku）・干支よみ・和暦よみ・改暦よみと重ねない。
- 言い方：遊び方と「このゲームについて」と README に、今の時刻への当てはめは目安で、江戸時代は不定時法で季節によって一刻の長さが変わったこと、資料で確かめることを置く（QA が見る）。
- 問題は2つの形。名前の問題（今の時刻・十二支の並び・正午と正子・呼び名）は十二支の刻12から選ぶ。今の時刻の問題だけ、正解したら2段目で「この刻のまん中の呼び名は？」（九つ〜四つ）を選ぶ。やさしいは選び肢3つ、ふつう・むずかしいは4つ（むずかしいはまぎらわしい相手を必ず入れる。境目の近くの時刻はとなりの刻、呼び名は午前と午後を取りちがえた刻）。並びの問題では問いの刻を選び肢に入れない。境目ちょうど（奇数の時ちょうど）は出さない。決まりの問題は答え1つとまちがい2〜3つで、2段目は無い。2回目のヒントはまちがいを消して2つにしぼり、要点（`key`）も見せる。
- ★はまちがい＋ヒントの数（0で★3・1で★2・2以上で★1）。上級はヒントなし。時間制限なし。
- 好きなだけ遊べる：チケット・ライフ・回数制限・🔒で開くモードを入れない（shared-workflows `routines/game-dev.md` F1〜F7。QA が見る）。とことん（`runs.e`）はまちがえても続き、「ここで降りる」で終わる。
- 1問を深くする：`depth.js` と `qa/depth-check.mjs` は shared-workflows `template/` の写しで、ここでは直さない。自信あり・2段目「この刻のまん中の呼び名は？」・復習（1→3→7日後）。記録 `mjk-v1`・文字 `mjk-fs`・復習 `mjk-depth`。
- 共有は遊ぶ人が押したときに開くリンクだけ。シェアの文に問題・答えを出さない。感想は Issue フォーム（`.github/ISSUE_TEMPLATE/feedback.yml`）を開くだけ。応援は Ko-fi へのただのリンクだけ。
- 外へ通信しない（CSP の `connect-src 'self'` を広げない）。見やすさ（`<!-- a11y:begin -->`〜`end`・`qa/a11y.mjs`）と引き継ぎ（`transfer.js`・`qa/transfer-check.mjs`）は shared-workflows `template/` の写しで、ここでは直さない。
- 画面の土台は六曜よみ（rokuyo-yomi）から写した（ひな形の部品は `node scripts/new-game.mjs` で入れた）。写し元の言葉が残っていないかを QA が見る。保存の読み直しは共通部品 GameStore（`<!-- store:begin -->`〜`end`。shared-workflows `template/store/store.js` の写しで、ここでは直さない）。
- PWA：画面のファイルを足したら `sw.js` の `SHELL` にも足し、中身を大きく変えたら `CACHE` の版を上げる。アイコンは `node tools/make-icons.cjs`、`og.png` は `node tools/make-og.cjs`。
- 公開リポジトリなので、個人情報・鍵を入れない。

## 公開

- GitHub Pages は `main` のルート（`/`）を公開する。PR の QA と Secret scan が ✅ になると `automerge.yml` が自動でマージする。止めたいときは下書きにするか、ラベル「自動マージしない」を付ける。
- `sw.js`・`manifest.webmanifest`・`data.js` を変える PR は自動ではマージされない（`hold_paths`）。CodeRabbit のレビューを読み、手でマージする直前に今の head へのレビューを読み直す。CodeRabbit は PR に `@coderabbitai review` とコメントして頼む。

## 共通のきまり

- PR の作り方・マージの仕方は satou-aaaaa/shared-workflows の `routines/pr.md`、全体のきまりは `routines/common.md` に従う。
- CI の部品は shared-workflows の共通部品を呼ぶ。リポジトリ側の .github/workflows には呼び出しと設定値だけを書く。
- Claude 以外の AI・人が作業するときは、shared-workflows の `routines/tool-map.md` と `routines/without-claude.md` を読む。
