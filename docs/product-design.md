# Brew Slider product design

## 目的

ハンドドリップの抽出条件と味の結果を記録し、次回どの変数をどう変えるべきかを1つだけ提案する。

狙いは「完璧なレシピを自動生成する」ことではなく、「毎回の試行を比較可能にして、改善方向を迷わない状態にする」ことだ。

## 対象範囲

### MVPで扱う

- 抽出方式: ハンドドリップのみ
- 抽出レシピの入力
- 味の評価入力
- 次回調整提案
- ローカルでの履歴表示

### MVPでは扱わない

- エスプレッソ、フレンチプレス、エアロプレス
- AIによる自由文解析
- ユーザーアカウント
- クラウド同期
- 豆ごとの詳細な在庫管理
- 器具別の高度な注湯レシピ最適化

## 基本方針

1回の提案で変更する変数は1つだけにする。

理由は、複数の変数を同時に変えると、次回の味の変化が何に起因したか分からなくなるからだ。たとえば苦味が強い時に「湯温を下げる」「粗く挽く」「抽出時間を短くする」を同時に行うと、改善しても再現性が残らない。

## 初期レシピ

### 標準プリセット

最初の入力負荷を下げるため、アプリはベストプラクティス寄りの初期値を提示する。

| 項目 | 初期値 | 調整範囲 |
| --- | ---: | ---: |
| 豆量 | 15 g | 10-30 g |
| 湯量 | 240 g | 150-500 g |
| 抽出比率 | 1:16 | 1:14-1:18 |
| 湯温 | 92 C | 80-96 C |
| 挽き目 | 中挽き | 細かい-粗い |
| 蒸らし湯量 | 30 g | 豆量の1.5-2.5倍 |
| 蒸らし時間 | 30 秒 | 20-45 秒 |
| 総抽出時間 | 2:45 | 2:15-3:30 |
| 本抽出の注湯回数 | 3 回 | 2-5 回 |

### 焙煎度別プリセット

| 焙煎度 | 湯温 | 抽出比率 | 挽き目 | 総抽出時間 |
| --- | ---: | ---: | --- | ---: |
| 浅煎り | 94 C | 1:16 | 中細挽き | 3:00 |
| 中煎り | 92 C | 1:16 | 中挽き | 2:45 |
| 深煎り | 88 C | 1:15 | 中粗挽き | 2:30 |

このプリセットは正解ではなく、最初の探索点として使う。

## 入力モデル

### Recipe

```ts
type RoastLevel = "light" | "medium" | "dark";
type GrindSize = "fine" | "mediumFine" | "medium" | "mediumCoarse" | "coarse";
type GrinderModel =
  | "generic"
  | "comandanteC40"
  | "timemoreC2C3"
  | "oneZpresso"
  | "hario"
  | "variaVS3"
  | "fellowOde";

type Recipe = {
  beanDoseGrams: number;
  waterGrams: number;
  waterTemperatureCelsius: number;
  grinderModel: GrinderModel;
  grindSize: GrindSize;
  grindSetting: number;
  bloomWaterGrams: number;
  bloomSeconds: number;
  totalBrewSeconds: number;
  pourCount: number;
  roastLevel: RoastLevel;
};
```

### TasteReport

味は自由文ではなく、最初はスライダーで取る。値は0-5で、0が弱い、5が強い。

```ts
type TasteReport = {
  acidity: number;
  bitterness: number;
  astringency: number;
  sweetness: number;
  body: number;
  overall: number;
};
```

### Recommendation

```ts
type Recommendation = {
  variable:
    | "waterTemperatureCelsius"
    | "grindSize"
    | "totalBrewSeconds"
    | "waterGrams"
    | "beanDoseGrams";
  direction: "increase" | "decrease" | "coarser" | "finer";
  amountLabel: string;
  reason: string;
};
```

## 調整ルール

### 優先順位

同時に複数の問題が出た場合は、次の順で提案する。

1. 渋み
2. 苦味
3. 酸味
4. 薄さ
5. 重さ
6. 甘さ不足

渋みを最優先にする理由は、過抽出や粉の細かさの影響が強く、飲みづらさに直結しやすいからだ。

### ルール例

| 条件 | 提案 | 理由 |
| --- | --- | --- |
| 渋み >= 4 | 挽き目を1段階粗くする | 渋みは細かすぎる挽き目や長すぎる抽出で出やすい |
| 苦味 >= 4 かつ 深煎り | 湯温を3 C下げる | 深煎りは高温で苦味が強く出やすい |
| 苦味 >= 4 | 総抽出時間を15秒短くする | 苦味は抽出後半で強くなりやすい |
| 酸味 >= 4 かつ 甘さ <= 2 | 挽き目を1段階細かくする | 酸味が強く甘さが弱い時は抽出不足の可能性が高い |
| 酸味 <= 1 かつ 苦味 <= 2 | 湯温を2 C上げる | 全体が平坦な時は抽出を少し強める |
| ボディ <= 1 かつ 総合 <= 3 | 湯量を10 g減らす | 薄い時は抽出比率を濃くする |
| ボディ >= 4 かつ 苦味 >= 3 | 湯量を10 g増やす | 重く苦い時は濃度を下げる |
| 甘さ <= 2 かつ 苦味 <= 2 かつ 酸味 <= 2 | 総抽出時間を15秒伸ばす | 味が出ていない時は抽出を少し進める |

### 変更量の制限

1回の提案で動かす量は小さくする。

| 変数 | 1回の変更量 |
| --- | ---: |
| 湯温 | 2-3 C |
| 挽き目 | 1段階 |
| 総抽出時間 | 15秒 |
| 湯量 | 10 g |
| 豆量 | 1 g |

## UI構成

### 画面1: レシピ入力

目的は「今どう淹れたか」を素早く入力すること。

- 焙煎度セグメント: 浅煎り / 中煎り / 深煎り
- 豆量ステッパー
- 湯量ステッパー
- 湯温スライダー
- グラインダー選択: 汎用 / Comandante C40 / Timemore C2/C3 / 1Zpresso / Hario / Varia VS3 / Fellow Ode
- 挽き目入力: 汎用は粒度カテゴリ、実機グラインダーは設定番号
- 蒸らし時間ステッパー
- 総抽出時間ステッパー
- 本抽出の注湯回数ステッパー
- プリセット適用ボタン

### 画面2: 味の評価

目的は「味の問題」を構造化して取ること。

- 酸味スライダー
- 苦味スライダー
- 渋みスライダー
- 甘さスライダー
- ボディスライダー
- 総合評価スライダー

### 画面3: 提案

目的は「次に何を変えるか」を迷わず示すこと。

- 変更対象
- 現在値
- 次回値
- 理由
- 変えない項目の明示

例:

```txt
次回は湯温だけを下げる

92 C -> 89 C

深煎りで苦味が強いため、抽出を少し弱める。
挽き目と抽出時間は今回は変えない。
```

### 画面4: 履歴

目的は「前回との差分」を追えるようにすること。

- 日時
- 焙煎度
- レシピ概要
- 味評価
- 提案内容
- 次回コピー

## 判定の例

### 深煎りで苦い

入力:

```ts
const recipe = {
  beanDoseGrams: 15,
  waterGrams: 225,
  waterTemperatureCelsius: 92,
  grindSize: "medium",
  bloomWaterGrams: 30,
  bloomSeconds: 30,
  totalBrewSeconds: 165,
  pourCount: 3,
  roastLevel: "dark",
};

const taste = {
  acidity: 1,
  bitterness: 5,
  astringency: 2,
  sweetness: 2,
  body: 4,
  overall: 2,
};
```

出力:

```ts
const recommendation = {
  variable: "waterTemperatureCelsius",
  direction: "decrease",
  amountLabel: "3 C",
  reason: "深煎りで苦味が強いため、湯温を下げて抽出を少し弱める。",
};
```

### 浅煎りで酸っぱい

入力:

```ts
const taste = {
  acidity: 5,
  bitterness: 1,
  astringency: 1,
  sweetness: 1,
  body: 2,
  overall: 2,
};
```

出力:

```ts
const recommendation = {
  variable: "grindSize",
  direction: "finer",
  amountLabel: "1段階",
  reason: "酸味が強く甘さが弱いため、抽出不足の可能性が高い。",
};
```

## 実装メモ

最初はフロントエンドだけで成立させる。

- 推奨値とルールは静的なTypeScriptモジュールに置く
- 履歴はlocalStorageに保存する
- 判定ロジックはUIから分離して単体テストする
- 入力コンポーネントは数値範囲を持つ controlled component にする

## テスト方針

判定ロジックはTDDで作る。

最低限、次のケースをテストする。

- 深煎りで苦味が強い時は湯温を下げる
- 渋みが強い時は苦味より渋みを優先する
- 酸味が強く甘さが弱い時は挽き目を細かくする
- 味が薄い時は湯量を減らす
- 提案は常に1変数だけを返す

UIテストはMVP完成後に追加する。
