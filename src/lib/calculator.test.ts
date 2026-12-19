import { describe, expect, it } from "vitest";
import { CALCULATOR_START, type CalculatorKey, pressKey, withCommas } from "./calculator";

function type(keys: CalculatorKey[]) {
  let state = CALCULATOR_START;
  let printed: string | undefined;
  for (const key of keys) ({ state, printed } = pressKey(state, key));
  return { shown: state.shown, printed };
}

describe("home page calculator", () => {
  it("works out the example bill", () => {
    const r = type(["4", "5", "5", "4", "−", "3", "9", "9", "2", "="]);
    expect(r).toEqual({ shown: "562", printed: "4,554 − 3,992 = 562" });
  });

  it("carries a result into the next sum, and lets you change the operator", () => {
    expect(type(["8", "+", "2", "×", "5", "="]).shown).toBe("50");
    expect(type(["8", "+", "×", "5", "="]).shown).toBe("40");
  });

  it("handles decimals, percent, float noise and dividing by zero", () => {
    expect(type([".", "1", "+", ".", "2", "="]).shown).toBe("0.3");
    expect(type(["2", "0", "%"]).shown).toBe("0.2");
    expect(type(["5", "÷", "0", "="]).shown).toBe("Error");
    expect(type(["5", "÷", "0", "=", "C"]).shown).toBe("0");
  });

  it("adds commas", () => {
    expect(withCommas("1234567.5")).toBe("1,234,567.5");
  });
});
