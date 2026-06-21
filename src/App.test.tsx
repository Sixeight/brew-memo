import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("深煎りの苦味に対して湯温を下げる提案を記録できる", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "深煎り" }));
    fireEvent.click(screen.getByLabelText("苦い"));

    expect((screen.getByLabelText("湯温") as HTMLInputElement).value).toBe(
      "88",
    );
    expect(
      screen.getByRole("status", { name: "88 C -> 85 C" }),
    ).toBeTruthy();
    expect(screen.getByText("次回は湯温だけを下げる")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "記録して次へ" }));

    const history = within(screen.getByLabelText("抽出履歴"));
    expect(history.getByText("深煎り / 15 g / 225 g")).toBeTruthy();
    expect(history.getByText("抽出結果: 苦い")).toBeTruthy();
    expect(history.getByText("湯温を3 C下げる")).toBeTruthy();
    expect((screen.getByLabelText("湯温") as HTMLInputElement).value).toBe("85");
    expect((screen.getByLabelText("苦い") as HTMLInputElement).checked).toBe(
      false,
    );
  });

  it("抽出履歴がある時は最新の内容を復元する", () => {
    localStorage.setItem(
      "brew-memo.history",
      JSON.stringify([
        {
          id: "latest",
          recordedAt: "2026-06-18T10:00:00.000Z",
          recipe: {
            beanDoseGrams: 18,
            waterGrams: 270,
            waterTemperatureCelsius: 90,
            grinderModel: "generic",
            grindSize: "mediumCoarse",
            grindSetting: 4,
            bloomWaterGrams: 40,
            bloomSeconds: 35,
            totalBrewSeconds: 175,
            pourCount: 5,
            roastLevel: "dark",
            beanNote: "",
          },
          taste: {
            tooSour: false,
            tooBitter: true,
            tooAstringent: false,
            tooHarsh: false,
            tooWeak: false,
            tooHeavy: false,
            notSweet: false,
            flat: false,
            weakAroma: false,
            tooCool: false,
            fastDrawdown: false,
            slowDrawdown: false,
            muddy: false,
            delicious: false,
          },
          recommendation: {
            variable: "waterTemperatureCelsius",
            direction: "decrease",
            currentValue: 90,
            nextValue: 87,
            amountLabel: "3 C",
            reason: "深煎りで苦味が出やすいため、湯温を下げて抽出を弱める。",
          },
        },
        {
          id: "older",
          recordedAt: "2026-06-17T10:00:00.000Z",
          recipe: {
            beanDoseGrams: 15,
            waterGrams: 240,
            waterTemperatureCelsius: 92,
            grinderModel: "generic",
            grindSize: "medium",
            grindSetting: 3,
            bloomWaterGrams: 30,
            bloomSeconds: 30,
            totalBrewSeconds: 165,
            pourCount: 3,
            roastLevel: "medium",
            beanNote: "",
          },
          taste: {
            tooSour: false,
            tooBitter: false,
            tooAstringent: false,
            tooHarsh: false,
            tooWeak: true,
            tooHeavy: false,
            notSweet: false,
            flat: false,
            weakAroma: false,
            tooCool: false,
            fastDrawdown: false,
            slowDrawdown: false,
            muddy: false,
            delicious: false,
          },
          recommendation: {
            variable: "waterGrams",
            direction: "decrease",
            currentValue: 240,
            nextValue: 230,
            amountLabel: "10 g",
            reason: "薄く感じるため、湯量を減らして抽出比率を上げる。",
          },
        },
      ]),
    );

    render(<App />);

    expect((screen.getByLabelText("豆量") as HTMLInputElement).value).toBe(
      "18",
    );
    expect((screen.getByLabelText("湯量") as HTMLInputElement).value).toBe(
      "270",
    );
    expect((screen.getByLabelText("湯温") as HTMLInputElement).value).toBe(
      "87",
    );
    expect(screen.getByText("抽出結果を入力してください")).toBeTruthy();
  });

  it("壊れた抽出履歴がある時は初期状態で表示する", () => {
    localStorage.setItem("brew-memo.history", "{");

    render(<App />);

    expect((screen.getByLabelText("豆量") as HTMLInputElement).value).toBe(
      "15",
    );
    expect((screen.getByLabelText("湯量") as HTMLInputElement).value).toBe(
      "240",
    );
    expect(screen.getByText("まだ記録はありません")).toBeTruthy();
  });

  it("抽出履歴から過去の内容を適用できる", () => {
    localStorage.setItem(
      "brew-memo.history",
      JSON.stringify([
        {
          id: "latest",
          recordedAt: "2026-06-18T10:00:00.000Z",
          recipe: {
            beanDoseGrams: 18,
            waterGrams: 270,
            waterTemperatureCelsius: 90,
            grinderModel: "generic",
            grindSize: "mediumCoarse",
            grindSetting: 4,
            bloomWaterGrams: 40,
            bloomSeconds: 35,
            totalBrewSeconds: 175,
            pourCount: 5,
            roastLevel: "dark",
            beanNote: "",
          },
          taste: {
            tooSour: false,
            tooBitter: true,
            tooAstringent: false,
            tooHarsh: false,
            tooWeak: false,
            tooHeavy: false,
            notSweet: false,
            flat: false,
            weakAroma: false,
            tooCool: false,
            fastDrawdown: false,
            slowDrawdown: false,
            muddy: false,
            delicious: false,
          },
          recommendation: {
            variable: "waterTemperatureCelsius",
            direction: "decrease",
            currentValue: 90,
            nextValue: 87,
            amountLabel: "3 C",
            reason: "深煎りで苦味が出やすいため、湯温を下げて抽出を弱める。",
          },
        },
        {
          id: "older",
          recordedAt: "2026-06-17T10:00:00.000Z",
          recipe: {
            beanDoseGrams: 15,
            waterGrams: 240,
            waterTemperatureCelsius: 92,
            grinderModel: "generic",
            grindSize: "medium",
            grindSetting: 3,
            bloomWaterGrams: 30,
            bloomSeconds: 30,
            totalBrewSeconds: 165,
            pourCount: 3,
            roastLevel: "medium",
            beanNote: "",
          },
          taste: {
            tooSour: false,
            tooBitter: false,
            tooAstringent: false,
            tooHarsh: false,
            tooWeak: true,
            tooHeavy: false,
            notSweet: false,
            flat: false,
            weakAroma: false,
            tooCool: false,
            fastDrawdown: false,
            slowDrawdown: false,
            muddy: false,
            delicious: false,
          },
          recommendation: {
            variable: "waterGrams",
            direction: "decrease",
            currentValue: 240,
            nextValue: 230,
            amountLabel: "10 g",
            reason: "薄く感じるため、湯量を減らして抽出比率を上げる。",
          },
        },
      ]),
    );

    render(<App />);

    const scrollTo = vi.fn();
    window.scrollTo = scrollTo;

    const history = within(screen.getByLabelText("抽出履歴"));
    fireEvent.click(
      history.getByRole("button", {
        name: "中煎り / 15 g / 240 gを適用",
      }),
    );

    expect((screen.getByLabelText("豆量") as HTMLInputElement).value).toBe(
      "15",
    );
    expect((screen.getByLabelText("湯量") as HTMLInputElement).value).toBe(
      "230",
    );
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(screen.getByLabelText("湯量").closest(".field-highlighted")).toBeTruthy();
  });

  it("抽出履歴を消去できる", () => {
    localStorage.setItem(
      "brew-memo.history",
      JSON.stringify([
        {
          id: "latest",
          recordedAt: "2026-06-18T10:00:00.000Z",
          recipe: {
            beanDoseGrams: 18,
            waterGrams: 270,
            waterTemperatureCelsius: 90,
            grinderModel: "generic",
            grindSize: "mediumCoarse",
            grindSetting: 4,
            bloomWaterGrams: 40,
            bloomSeconds: 35,
            totalBrewSeconds: 175,
            pourCount: 5,
            roastLevel: "dark",
            beanNote: "",
          },
          taste: {
            tooSour: false,
            tooBitter: true,
            tooAstringent: false,
            tooHarsh: false,
            tooWeak: false,
            tooHeavy: false,
            notSweet: false,
            flat: false,
            weakAroma: false,
            tooCool: false,
            fastDrawdown: false,
            slowDrawdown: false,
            muddy: false,
            delicious: false,
          },
          recommendation: {
            variable: "waterTemperatureCelsius",
            direction: "decrease",
            currentValue: 90,
            nextValue: 87,
            amountLabel: "3 C",
            reason: "深煎りで苦味が出やすいため、湯温を下げて抽出を弱める。",
          },
        },
      ]),
    );

    render(<App />);

    const history = within(screen.getByLabelText("抽出履歴"));
    fireEvent.click(history.getByLabelText("履歴の操作"));
    fireEvent.click(history.getByRole("menuitem", { name: "履歴を消去" }));

    expect(history.getByText("まだ記録はありません")).toBeTruthy();
    expect(history.queryByText("深煎り / 18 g / 270 g")).toBeNull();
    expect(localStorage.getItem("brew-memo.history")).toBeNull();
  });

  it("抽出結果は悪かったところだけ選ぶ", () => {
    render(<App />);

    expect(screen.queryByLabelText("苦味")).toBeNull();
    expect(screen.getByLabelText("苦い")).toBeTruthy();
    expect(screen.getByLabelText("酸っぱい")).toBeTruthy();
    expect(screen.getByLabelText("美味しい")).toBeTruthy();
    expect(screen.getByText("抽出結果を入力してください")).toBeTruthy();
    expect(
      screen.getByText("味や抽出の評価を選ぶと、次回の調整案が表示されます。"),
    ).toBeTruthy();
    expect(
      (screen.getByRole("button", {
        name: "記録して次へ",
      }) as HTMLButtonElement).disabled,
    ).toBe(true);

    fireEvent.click(screen.getByLabelText("酸っぱい"));
    fireEvent.click(screen.getByLabelText("甘さが足りない"));

    expect(screen.getByText("次回は挽き目だけを細かくする")).toBeTruthy();
    expect(
      (screen.getByRole("button", {
        name: "記録して次へ",
      }) as HTMLButtonElement).disabled,
    ).toBe(false);
  });

  it("美味しいを選ぶと調整不要として記録できる", () => {
    render(<App />);

    fireEvent.click(screen.getByLabelText("美味しい"));

    expect(screen.getByText("次回は変更不要")).toBeTruthy();
    expect(
      screen.getByText("美味しかった。この設定を記録して次回も使えます。"),
    ).toBeTruthy();
    expect(
      (screen.getByRole("button", {
        name: "記録して次へ",
      }) as HTMLButtonElement).disabled,
    ).toBe(false);
  });

  it("抽出プロセスの悪かったところも選べる", () => {
    render(<App />);

    expect(screen.getByLabelText("香りが弱い")).toBeTruthy();
    expect(screen.getByLabelText("ぬるい")).toBeTruthy();
    expect(screen.getByLabelText("落ちるのが速い")).toBeTruthy();
    expect(screen.getByLabelText("落ちるのが遅い")).toBeTruthy();
    expect(screen.getByLabelText("雑味がある")).toBeTruthy();

    fireEvent.click(screen.getByLabelText("香りが弱い"));

    expect(screen.getByText("次回は蒸らし湯量だけを上げる")).toBeTruthy();
    expect(screen.getByRole("status", { name: "30 g -> 35 g" })).toBeTruthy();
  });

  it("湯温を80 Cまで下げられる", () => {
    render(<App />);

    const waterTemperature = screen.getByLabelText("湯温") as HTMLInputElement;
    fireEvent.change(waterTemperature, {
      target: { value: "80" },
    });

    expect(waterTemperature.min).toBe("80");
    expect(waterTemperature.value).toBe("80");
  });

  it("抽出比率を基本設定に表示する", () => {
    const { container } = render(<App />);

    const basicGroup = screen.getByRole("group", { name: "基本設定" });
    expect(within(basicGroup).getByText("抽出比率")).toBeTruthy();
    expect(within(basicGroup).getByText("1:16")).toBeTruthy();
    expect(container.querySelector("header")?.textContent).not.toContain(
      "抽出比率",
    );
  });

  it("蒸らしと区別して本抽出の注湯回数を表示する", () => {
    render(<App />);

    expect(screen.getByLabelText("本抽出の注湯回数")).toBeTruthy();
  });

  it("本抽出の注湯回数に1投あたりの湯量を表示する", () => {
    render(<App />);

    expect(screen.getByText("1投あたり約70 g")).toBeTruthy();

    const pourCount = screen.getByLabelText("本抽出の注湯回数");
    fireEvent.change(pourCount, {
      target: { value: "5" },
    });
    fireEvent.blur(pourCount);

    expect(screen.getByText("1投あたり約42 g")).toBeTruthy();
  });

  it("本抽出では注湯回数を左、抽出時間を右に表示する", () => {
    render(<App />);

    const brewGroup = screen.getByRole("group", { name: "本抽出" });
    const pourCount = within(brewGroup).getByLabelText("本抽出の注湯回数");
    const totalBrewSeconds = within(brewGroup).getByLabelText(
      "抽出時間（蒸らし含む）",
    );

    expect(
      pourCount.compareDocumentPosition(totalBrewSeconds) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("抽出時間を分と秒でも表示する", () => {
    render(<App />);

    const totalBrewSeconds = screen.getByLabelText(
      "抽出時間（蒸らし含む）",
    ) as HTMLInputElement;

    expect(screen.getByText("2分45秒")).toBeTruthy();

    fireEvent.change(totalBrewSeconds, {
      target: { value: "180" },
    });
    fireEvent.blur(totalBrewSeconds);

    expect(screen.getByText("3分00秒")).toBeTruthy();
  });

  it("蒸らしと本抽出をグループ化し、挽き目の例を表示する", () => {
    render(<App />);

    expect(screen.getByRole("group", { name: "蒸らし" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "本抽出" })).toBeTruthy();
    expect(screen.getByText("グラニュー糖くらい")).toBeTruthy();
  });

  it("グラインダーを選択して挽き目を番号で指定できる", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText("グラインダー"), {
      target: { value: "fellowOde" },
    });

    expect(screen.getByText("Fellow Ode")).toBeTruthy();
    expect(screen.getByText("Varia VS3")).toBeTruthy();

    const grindSetting = screen.getByLabelText(
      "挽き目番号",
    ) as HTMLInputElement;
    fireEvent.change(grindSetting, {
      target: { value: "5" },
    });
    fireEvent.blur(grindSetting);

    expect(grindSetting.value).toBe("5");
    expect(screen.queryByText("目安: V60 4-6 / Kalita 5-7")).toBeNull();
  });
});
