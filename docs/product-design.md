# Brew Slider product design

## 目的

ハンドドリップの抽出条件と味の結果を記録し、次回どの変数をどう変えるべきかを1つだけ提案する。

狙いは「完璧なレシピを自動生成する」ことではなく、「毎回の試行を比較可能にして、改善方向を迷わない状態にする」ことだ。

## 対象範囲

### MVPで扱う

- 抽出方式: ハンドドリップのみ
- 抽出レシピの入力（豆メモ含む）
- 味の評価入力（チェックボックス）
- 次回調整提案（1変数のみ）
- 記録時に次回設定を自動適用
- ローカルでの履歴表示（日時・差分）
- 履歴のエクスポート / インポート
- 豆メモ別の調整トレース

### MVPでは扱わない

- エスプレッソ、フレンチプレス、エアロプレス
- AIによる自由文解析
- ユーザーアカウント
- クラウド同期
- 豆ごとの詳細な在庫管理
- 器具別の高度な注湯レシピ最適化

## 基本方針

1回の提案で変更する変数は1つだけにする。

記録時は提案値をレシピに反映し、味の入力をリセットする。問題がなければそのまま記録できる。

## 入力モデル

### Recipe

```ts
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
  beanNote: string;
};
```

### TasteReport

味はチェックボックスで取る。該当する問題だけオンにする。

```ts
type TasteReport = {
  tooSour: boolean;
  tooBitter: boolean;
  tooAstringent: boolean;
  tooWeak: boolean;
  tooHeavy: boolean;
  notSweet: boolean;
  flat: boolean;
  weakAroma: boolean;
  tooCool: boolean;
  fastDrawdown: boolean;
  slowDrawdown: boolean;
  muddy: boolean;
};
```

### BrewLog

```ts
type BrewLog = {
  id: string;
  recordedAt: string;
  recipe: Recipe;
  taste: TasteReport;
  recommendation: Recommendation | null;
};
```

## 調整ルールの優先順位

1. 渋み → 挽き目を粗く
2. 苦い + 重い → 湯量を増やす
3. 苦い + 深煎り → 湯温を下げる
4. 苦い → 総抽出時間を短く
5. 酸っぱい + 甘さ不足 → 挽き目を細かく
6. 落ちるのが速い / 遅い → 挽き目
7. 平坦 / ぬるい → 湯温を上げる
8. 薄い → 湯量を減らす
9. 雑味 → 注湯回数を減らす
10. 香りが弱い → 蒸らし湯量を増やす
11. 甘さ不足 → 総抽出時間を伸ばす

## UI構成

### レシピ入力

焙煎度プリセット、豆メモ、基本設定、挽き目、蒸らし、本抽出。

焙煎度プリセット切り替え時はグラインダー設定と豆メモを維持する。

### 味の評価

味（8項目）と抽出（4項目）のチェックボックス。

### 提案

- 変更対象と現在値 → 次回値
- 理由
- 変えない項目の一覧
- 「記録して次回設定を適用」ボタン（問題なしでも記録可能）

### 履歴

日時、レシピ概要、味評価、提案、前回比の差分、適用（nextValue 反映）、エクスポート / インポート。

### 調整トレース

豆メモごとに時系列で設定と提案を表示。

## 実装メモ

- 推奨値とルールは `src/recommendation.ts`
- 提案の適用は `src/applyRecommendation.ts`
- 履歴は localStorage（キー: `brew-slider.history`）
- UI はコンポーネント分割（`src/components/`）
- PWA manifest は `public/manifest.webmanifest`

## テスト方針

判定ロジックは `recommendation.test.ts` と `applyRecommendation.test.ts`。
UI は `App.test.tsx` で主要フローをカバー。
