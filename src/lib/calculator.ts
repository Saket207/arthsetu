/** The logic of the calculator on the home page. Pure, so it is easy to test. */
export const CALCULATOR_KEYS = ["C", "7", "8", "9", "÷", "%", "4", "5", "6", "×", "+", "1", "2", "3", "=", "−", "0", "00", "."] as const;
export type CalculatorKey = (typeof CALCULATOR_KEYS)[number];

type Operator = "+" | "−" | "×" | "÷";

export type CalculatorState = {
  /** What the display shows, without commas: "4554". */
  shown: string;
  /** The number typed before the operator. */
  saved: number | null;
  operator: Operator | null;
  /** The next digit starts a new number. */
  startNew: boolean;
};

export const CALCULATOR_START: CalculatorState = { shown: "0", saved: null, operator: null, startNew: true };

const MAX_DIGITS = 9;
const isOperator = (key: CalculatorKey): key is Operator => key === "+" || key === "−" || key === "×" || key === "÷";

function work(a: number, operator: Operator, b: number): number {
  if (operator === "+") return a + b;
  if (operator === "−") return a - b;
  if (operator === "×") return a * b;
  return a / b;
}

/** Rounds away float noise like 0.30000000000000004, and says "Error" when there is no answer. */
function toShown(n: number): string {
  if (!Number.isFinite(n) || Math.abs(n) >= 10 ** MAX_DIGITS) return "Error";
  return String(Number(n.toFixed(2)));
}

/** "4554.5" -> "4,554.5" */
export function withCommas(shown: string): string {
  const [whole = "", decimals] = shown.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ",");
  return decimals === undefined ? grouped : `${grouped}.${decimals}`;
}

/** Presses one key. `printed` is the line for the paper, only when "=" gives an answer. */
export function pressKey(state: CalculatorState, key: CalculatorKey): { state: CalculatorState; printed?: string } {
  if (key === "C" || state.shown === "Error") {
    return { state: CALCULATOR_START };
  }
  if (key === "%") {
    return { state: { ...state, shown: toShown(Number(state.shown) / 100), startNew: true } };
  }
  if (isOperator(key) || key === "=") {
    const typed = Number(state.shown);
    // Pressing "+" and then "×" only changes the operator.
    const ready = state.operator !== null && state.saved !== null && !state.startNew;
    const shown = ready && state.operator && state.saved !== null ? toShown(work(state.saved, state.operator, typed)) : state.shown;
    if (isOperator(key)) {
      return { state: { shown, saved: Number(shown), operator: key, startNew: true } };
    }
    const printed = ready ? `${withCommas(String(state.saved))} ${state.operator} ${withCommas(state.shown)} = ${withCommas(shown)}` : undefined;
    return { state: { shown, saved: null, operator: null, startNew: true }, printed };
  }
  // A digit, "00" or "."
  const before = state.startNew ? "0" : state.shown;
  if (key === "." && before.includes(".")) return { state };
  const joined = key === "." ? `${before}.` : (before + key).replace(/^0+(?=\d)/, "");
  if (joined.replace(".", "").length > MAX_DIGITS) return { state };
  return { state: { ...state, shown: joined, startNew: false } };
}
