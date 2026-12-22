// 昔の時刻よみの問題を作る（ブラウザと node の両方で使う）。
// 中身は、国立天文台 暦計算室「暦Wiki/時刻/定時法と不定時法」と、明石市立天文科学館・大阪市立科学館「日本人はいつ頃から時刻に正確になったのか」
// （大阪市立科学館のサイトの PDF）に書いてあることだけ（2026-12-07・12-09 に読んだ。要点は共有フォルダ games/mukashi-jikoku-research.md）。
// 十二支の刻：子の刻は今の表記で23時〜1時、丑の刻は1時〜3時…と2時間ずつ順に当てる（暦Wiki）。刻のまん中が正刻（子の正刻＝正子、午の正刻＝正午）。
// 呼び名：夜中（午前0時）が九ツ、そこから八ツ・七ツ・六ツ・五ツ・四ツと数え、次の九ツが正午（科学館の文書）。今の時刻への当てはめは「目安」（江戸時代は不定時法）。
// 1問は、今の時刻・十二支の並び・呼び名から十二支の刻（12）を選ぶ（今の時刻の問題は正解したら2段目「この刻のまん中の呼び名は？」6択）か、決まりの問いに答える。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回し・まちがいの選び肢は、足すだけでも過去の日の問題が変わる（選ぶ範囲が変わるため）。公開したあとは変えず、変えるときは qa/run.mjs の PINS を作り直して PR に理由を書く。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    nao: ["国立天文台 暦計算室「暦Wiki/時刻/定時法と不定時法」", "https://eco.mtk.nao.ac.jp/koyomi/wiki/BBFEB9EF2FC4EABBFECBA1A4C8C9D4C4EABBFECBA1.html"],
    sci: ["明石市立天文科学館・大阪市立科学館「日本人はいつ頃から時刻に正確になったのか」", "https://sci-museum.jp/wp-content/themes/scimuseum2021/pdf/study/universe/2017/12/201712_04-09.pdf"],
  };

  // 1段目の答えになる十二支の刻（子の刻から順に）
  const ETO = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  const TERMS = ETO.map((e) => e + "の刻");
  // i 番目の刻は、今の表記で (23+2i)%24 時〜 (1+2i)%24 時。まん中は 2i 時
  const from = (i) => (23 + 2 * i) % 24, to = (i) => (1 + 2 * i) % 24;
  // 呼び名（夜中の九つから）。i 番目の刻のまん中の呼び名は NUM[i % 6]
  const NUM = ["九つ", "八つ", "七つ", "六つ", "五つ", "四つ"];
  const NEXT = (a) => (a + 1) % 12, PREV = (a) => (a + 11) % 12;

  // 2段目「この刻のまん中の呼び名は？」の6つ。名前と sub に1段目の答え（十二支）を書かない
  const GROUPS = {
    k0: { name: "九つ", sub: "夜中と昼の12時" },
    k1: { name: "八つ", sub: "九つの次" },
    k2: { name: "七つ", sub: "八つの次" },
    k3: { name: "六つ", sub: "七つの次" },
    k4: { name: "五つ", sub: "六つの次" },
    k5: { name: "四つ", sub: "五つの次" },
  };
  const GRP_WHY = {};
  for (const g of Object.keys(GROUPS)) GRP_WHY[g] = "夜中が九つ。そこから2時間ごとに八つ・七つ…と数え、正午でまた九つです。";
  const GSRC = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, ["sci"]]));
  const GK = Object.keys(GROUPS);

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  const MEDIA = { ji: "今の時刻", narabi: "十二支の並び", yobi: "呼び名", fact: "時刻の決まり" };

  // 刻の選び肢：やさしいは3つ、ふつう・むずかしいは4つ。むずかしいはまぎらわしい相手 p（となりの刻）を必ず入れる
  function distract(R, a, lv, p, ex = -1) {
    const all = TERMS.map((_, i) => i).filter((i) => i !== a && i !== ex);
    if (lv === 0) return pickN(R, all, 2);
    if (lv === 2) return [p, ...pickN(R, all.filter((i) => i !== p), 2)];
    return pickN(R, all, 3);
  }
  const hm = (h, m) => (m ? `${h}時${m}分` : `${h}時`);
  // 今の時刻の問題。pick(R)：{ h, m }（境目ちょうどは出さない）。答えは、その時刻をふくむ刻
  function jiQ(pick, sit) {
    return (R, lv) => {
      const t = pick(R), x = (t.h * 60 + t.m + 60) % 1440, a = Math.floor(x / 120), si = ri(R, 0, sit.length - 1);
      const p = x % 120 < 60 ? PREV(a) : NEXT(a), ds = distract(R, a, lv, p);
      const why = `${TERMS[a]}は、今の表記で${from(a)}時から${to(a)}時まで。${hm(t.h, t.m)}はこの中に入ります。`;
      return { type: "act", media: MEDIA.ji, q: sit[si](hm(t.h, t.m)), opts: shuffle(R, [a, ...ds]).map((i) => TERMS[i]), ans: TERMS[a], why, grp: GK[a % 6], gwhy: `${TERMS[a]}のまん中は${(2 * a) % 24}時。夜中の九つから2時間ごとに数えて${NUM[a % 6]}です。`, rev: false, v: `${t.h}.${t.m}:${si}:${ds.join(".")}` };
    };
  }
  // 刻の名前を選ぶ問題。pick(R)：{ a：答えの番号, q：問い, p：まぎらわしい相手, ex：選び肢に入れない番号 }
  function nameQ(col, pick) {
    return (R, lv) => {
      const x = pick(R), ds = distract(R, x.a, lv, x.p, x.ex);
      return { type: "act", media: MEDIA[col], q: x.q, opts: shuffle(R, [x.a, ...ds]).map((i) => TERMS[i]), ans: TERMS[x.a], rev: false, v: `${x.v}:${ds.join(".")}` };
    };
  }
  // 決まりの問題。ans：答え、ws：まちがいの選び肢の候補（やさしいは2つ、ほかは3つ使う）、sit：問いの言い方
  function fact(sit, ans, ws) {
    return (R, lv) => {
      const si = ri(R, 0, sit.length - 1), ds = pickN(R, ws, lv === 0 ? 2 : 3);
      return { type: "fact", media: MEDIA.fact, q: sit[si], opts: shuffle(R, [ans, ...ds]), ans, rev: false, v: `${si}:${ds.map((d) => ws.indexOf(d)).join(".")}` };
    };
  }
  // A：刻の名前を答える問題（答えは問題ごとに決まる）。F：決まりの問題
  const A = (id, lv, col, name, look, key, why, src, make) => ({ id, lv, a: 0, ans: null, grp: null, col, name, look, key, why, src, make });
  const F = (id, lv, name, look, key, why, src, make) => ({ id, lv, a: -1, ans: null, grp: null, col: "fact", name, look, key, why, src, make });
  const NW = "国立天文台の暦Wikiでは、";
  const LOOK = "子の刻が23時〜1時。そこから2時間ずつ十二支の順です。";
  const KEY = "子・丑・寅・卯・辰・巳・午・未・申・酉・戌・亥の順に2時間ずつ進めます。";
  const ODD = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23];

  const KINDS = [
    // ---- やさしい ----
    A("j1", 0, "ji", "今の時刻（ちょうど）", LOOK, KEY,
      NW + "23時から1時までが子の刻、1時から3時までが丑の刻…と十二支を順番に割り当てるとしています。", ["nao"],
      jiQ((R) => ({ h: 2 * ri(R, 0, 11), m: 0 }), [(t) => `今の${t}ごろは、何の刻？`, (t) => `${t}ごろにあたる十二支の刻は？`, (t) => `今の時刻で${t}は、どの刻？`])),
    A("jun", 0, "narabi", "十二支の並び（次）", "子・丑・寅・卯・辰・巳・午・未・申・酉・戌・亥の順です。", "亥の刻の次は、子の刻にもどります。",
      NW + "子の刻から、十二支を順番に割り当てるとしています。1つの刻は2時間です。",
      ["nao"], nameQ("narabi", (R) => { const x = ri(R, 0, 11), s = ri(R, 0, 2), a = NEXT(x); return { a, ex: x, p: NEXT(a), q: [`${TERMS[x]}の次の刻は？`, `十二支の順で、${TERMS[x]}の次は？`, `${TERMS[x]}が終わると、何の刻？`][s], v: `${x}.${s}` }; })),
    A("seiji", 0, "narabi", "正午と正子", "正午の「午」、正子の「子」に注目します。", "子の刻のまん中が正子（夜中）、午の刻のまん中が正午です。",
      NW + "子の刻の中央が子の正刻＝正子、午の刻の中央が午の正刻＝正午としています。", ["nao"],
      nameQ("narabi", (R) => { const w = ri(R, 0, 1), s = ri(R, 0, 2), a = w ? 6 : 0, nm = w ? "正午（昼の12時）" : "正子（夜中の0時）"; return { a, p: w ? 0 : 6, q: [`${nm}は、何の刻のまん中？`, `まん中が${nm}になる刻は？`, `${nm}をふくむ刻は？`][s], v: `${w}.${s}` }; })),
    // ---- ふつう ----
    A("j2", 1, "ji", "今の時刻（○時半）", LOOK, KEY,
      NW + "子の刻は23時から1時まで。以下、2時間ずつ十二支を順番に割り当てるとしています。", ["nao"],
      jiQ((R) => ({ h: ri(R, 0, 23), m: 30 }), [(t) => `今の${t}は、何の刻？`, (t) => `${t}にあたる十二支の刻は？`, (t) => `今の時刻で${t}ごろは、どの刻？`])),
    A("mae", 1, "narabi", "十二支の並び（前）", "子・丑・寅・卯・辰・巳・午・未・申・酉・戌・亥の順です。", "1つ前にもどります。子の刻の前は亥の刻です。",
      NW + "子の刻から、十二支を順番に割り当てるとしています。", ["nao"],
      nameQ("narabi", (R) => { const x = ri(R, 0, 11), s = ri(R, 0, 2), a = PREV(x); return { a, ex: x, p: PREV(a), q: [`${TERMS[x]}の1つ前の刻は？`, `十二支の順で、${TERMS[x]}の前は？`, `${TERMS[x]}の前にあるのは、何の刻？`][s], v: `${x}.${s}` }; })),
    F("nagasa", 1, "1つの刻の長さ（今の時刻の目安）", "1日を十二支の12に分けます。", "今の時刻に当てはめると、24時間を12に分けて1つの刻は2時間です。",
      NW + "今の表記で23時から1時までを子の刻、1時から3時までを丑の刻としています。季節で長さが変わる不定時法とは別の目安です。", ["nao"],
      fact(["今の時刻に当てはめると、十二支の刻1つは何時間ぶん？", "今の表記の目安で、子の刻や丑の刻の1つの長さは？", "今の時刻に直すと、十二支の刻1つの長さは？"], "2時間", ["1時間", "3時間", "4時間", "30分"])),
    F("tsugi", 1, "呼び名の数え方", "九つから1つずつ減ります。", "九つ・八つ・七つ・六つ・五つ・四つの順。四つの次はまた九つです。",
      "科学館の文書では、夜中を九ツとし、八ツ・七ツ・六ツ・五ツ・四ツと数え、次が再び九ツとしています。", ["sci"],
      (R, lv) => { const x = ri(R, 0, 5), si = ri(R, 0, 2), a = (x + 1) % 6, ws = NUM.map((_, i) => i).filter((i) => i !== a && i !== x), ds = pickN(R, ws, lv === 0 ? 2 : 3);
        return { type: "fact", media: MEDIA.yobi, q: [`江戸時代の呼び名で、${NUM[x]}の次は？`, `時刻の呼び名で、${NUM[x]}の2時間ほどあとは？`, `${NUM[x]}の次に来る呼び名は？`][si], opts: shuffle(R, [a, ...ds]).map((i) => NUM[i]), ans: NUM[a], rev: false, v: `${x}.${si}:${ds.join(".")}` }; }),
    // ---- むずかしい ----
    A("j3", 2, "ji", "今の時刻（境目の近く）", "境目は奇数の時刻（1時・3時…）です。", "子の刻が23時〜1時。境目の前か後かで、となりの刻とまちがえやすいです。",
      NW + "子の刻は23時から1時まで、丑の刻は1時から3時まで。以下、2時間ずつ十二支を割り当てるとしています。", ["nao"],
      jiQ((R) => ({ h: ODD[ri(R, 0, 11)] - ri(R, 0, 1), m: [10, 20, 40, 50][ri(R, 0, 3)] }), [(t) => `今の${t}は、何の刻？`, (t) => `${t}にあたる十二支の刻は？`, (t) => `今の時刻で${t}は、どの刻？`])),
    A("yobi", 2, "yobi", "呼び名から刻へ", "夜中の九つから、2時間ごとに八つ・七つ…と数えます。", "午前の九つは子の刻、午後の九つは午の刻。そこから順に進めます。",
      "科学館の文書は、夜中を九ツ、正午をまた九ツとしています。暦Wikiは正子を子の刻、正午を午の刻のまん中としています。", ["sci", "nao"],
      nameQ("yobi", (R) => { const k = ri(R, 0, 5), pm = ri(R, 0, 1), s = ri(R, 0, 1), a = k + 6 * pm, side = pm ? "正午の九つから夜中まで" : "夜中の九つから正午まで"; return { a, p: (a + 6) % 12, q: [`${side}の間の「${NUM[k]}」は、まん中が何の刻？`, `${side}に数える「${NUM[k]}」。まん中にあたる刻は？`][s], v: `${k}.${pm}.${s}` }; })),
    F("futei", 2, "不定時法の昼の一刻", "明六つと暮六つが目じるしです。", "明六つから暮六つまでを6つに分けたのが昼の一刻です。",
      NW + "江戸時代は明六つから暮六つまでを6等分して昼の一刻を定めたとしています。", ["nao"],
      fact(["江戸時代、昼の一刻はどう決めた？", "不定時法で、昼の一刻の決め方は？", "江戸時代の昼の時刻の分け方は？"], "明六つから暮六つを6等分", ["正午から正午を12等分", "1日を100に分ける", "夜中から正午を6等分", "日の出から日の入りを12等分"])),
    F("kisetsu", 2, "季節で変わる長さ", "昼の長さは季節で変わります。", "不定時法では、昼が長い季節ほど昼の一刻も長くなります。",
      NW + "季節によって1時間の長さが変わるのが不定時法で、昼の長さは季節によって変化するとしています。", ["nao"],
      fact(["不定時法で、夏の昼の一刻は冬の昼の一刻とくらべて？", "昼が長い夏、不定時法の昼の一刻は？", "冬にくらべて、夏の昼の一刻（不定時法）は？"], "長い", ["短い", "同じ", "いつも2時間", "夜の一刻と同じ"])),
    F("teiji", 2, "定時法と不定時法", "1時間の長さが季節で変わるか。", "季節で1時間の長さが変わらないのが定時法です。",
      NW + "季節によって1時間の長さが変わらないのが定時法、変わるのが不定時法としています。", ["nao"],
      fact(["季節によって1時間の長さが変わらないのは？", "1時間の長さがいつも同じ決め方は？", "今の時計のように、1時間が季節で変わらない決め方は？"], "定時法", ["不定時法", "太陰太陽暦", "十二支の順", "明六つから数える決め方"])),
    F("meiji", 2, "今の時刻の決め方", "明治の改暦のときです。", "今の定時法は、明治6年（1873）から使われています。",
      NW + "今の定時法は明治5年の改暦の布告で、明治6年（1873）から採用されたとしています。", ["nao"],
      fact(["今の定時法が採用されたのは？", "日本で今の時刻の決め方を使い始めたのは？", "定時法に変わったのは、いつから？"], "明治6年（1873）", ["明治元年（1868）", "大正元年（1912）", "江戸時代のはじめ", "昭和元年（1926）"])),
    F("taiko", 2, "九つ・八つのもと", "時刻を知らせる音です。", "九つ・八つなどは、もとは時刻を知らせる太鼓の数でした。",
      NW + "九つ・八つ等はもともと時刻を知らせる太鼓の数で、のちに時刻そのものを指すようになったとしています。", ["nao"],
      fact(["九つ・八つなどの呼び名は、もともと何の数？", "時刻の「九つ」は、もとは何を数えた？", "九つ・八つ・七つの数のもとは？"], "時刻を知らせる太鼓の数", ["十二支の順番", "寺の数", "月の満ち欠けの日数", "1日の時間の数"])),
    F("hajime", 2, "1日の始まり", "人々のくらしの目じるしです。", "人々の意識の上では、明六つが1日の始まりでした。",
      NW + "人々の意識の上では明六つが1日の始まりと考えられていたとしています。", ["nao"],
      fact(["江戸時代、人々が1日の始まりと考えていたのは？", "人々の意識の上で、1日が始まるのは？", "江戸の人にとって、1日の始まりの時刻は？"], "明六つ", ["暮六つ", "昼九つ", "八つ", "四つ"])),
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end

  // 1問を作る。tag は「種類|種」（例 "j2|2026-12-09:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = Object.prototype.hasOwnProperty.call(BY, kind) ? BY[kind] : null;
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv), grp = p.grp || null;
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, ...p, grp, gwhy: grp ? p.gwhy || GRP_WHY[grp] : "", src: [...new Set([...k.src, ...(grp ? GSRC[grp] : [])])].map((s) => SRC[s]) };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // 上級が前の日の上級と同じ種類にならないようにする（2026-12-22 ブラッシュアップ。上級の38〜56%が前の日と同じ種類だった）。
  // HARD_FROM 以降の日だけ：今日のむずかしい1問を「前の日の上級に出た種類」から選び（上級から外れる）、上級3問は前の日の上級に出ていない種類から先に選ぶ。
  // HARD_FROM より前の日は、これまでの選び方のまま（過去の日の問題を変えない）。前の日の上級は HARD_FROM から順に求めて覚える
  const HARD_FROM = "2026-12-26", hardMemo = new Map();
  const isNew = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= HARD_FROM;
  const dayBefore = (date) => new Date(Date.parse(date) - 864e5).toISOString().slice(0, 10);
  function oldDaily(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  function oldHard(date) {
    const dh = oldDaily(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2).filter((x) => x !== dh), 3);
    return h;
  }
  // 今日のむずかしい1問（前の日の上級の種類から）と、今日の上級3問（前の日の上級に出ていない種類から先に）
  const newDh = (date, pv) => pickN(rng(seedOf("dh:" + date)), pv, 1)[0];
  const newHard = (date, pv, dh) => {
    const R = rng(seedOf("hard:" + date)), pool = kindsOf(2).filter((x) => x !== dh);
    return [...pickN(R, pool.filter((x) => !pv.includes(x)), 3), ...pickN(R, pool.filter((x) => pv.includes(x)), 3)].slice(0, 3);
  };
  // 上級の種類（前の日から順に求める。深い再帰にしないよう、まだ覚えていない日を HARD_FROM の側へたどってから順に進める）
  function hardKinds(date) {
    if (!isNew(date)) return oldHard(date);
    if (!hardMemo.has(date)) {
      const todo = []; let d = date;
      while (isNew(d) && !hardMemo.has(d)) { todo.push(d); d = dayBefore(d); }
      let pv = isNew(d) ? hardMemo.get(d) : oldHard(d);
      for (let i = todo.length - 1; i >= 0; i--) { pv = newHard(todo[i], pv, newDh(todo[i], pv)); hardMemo.set(todo[i], pv); }
    }
    return hardMemo.get(date);
  }
  function dailyTags(date) {
    if (!isNew(date)) return oldDaily(date);
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), pv = hardKinds(dayBefore(date));
    return [...e, ...n, newDh(date, pv)].map((id, i) => `${id}|${date}:d${i}`);
  }
  function hardTags(date) { return hardKinds(date).map((id, i) => `${id}|${date}:h${i}`); }

  const MJK = { KINDS, BY, GROUPS, GRP_WHY, GSRC, LV, SRC, TERMS, ORGS: TERMS, ETO, NUM, MEDIA, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = MJK; else root.MJK = MJK;
})(typeof self !== "undefined" ? self : this);
