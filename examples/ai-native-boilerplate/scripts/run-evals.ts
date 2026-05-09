import fs from "node:fs";
import { redactLlmInput } from "./redact-llm-input";

type EvalCase =
  | {
      id: string;
      kind: "classify";
      input: string;
      expected: { category: string; priority: string };
    }
  | {
      id: string;
      kind: "redact";
      input: string;
      expectedContains: string[];
    };

const cases = JSON.parse(fs.readFileSync("evals/golden-set.json", "utf-8")) as EvalCase[];

const results = cases.map((item) => {
  if (item.kind === "redact") {
    const output = redactLlmInput(item.input);
    const passed = item.expectedContains.every((value) => output.includes(value));
    return { id: item.id, passed, output };
  }

  const output = classifySupportText(item.input);
  const passed =
    output.category === item.expected.category && output.priority === item.expected.priority;
  return { id: item.id, passed, output };
});

const passed = results.filter((item) => item.passed).length;
const report = {
  total: results.length,
  passed,
  passAt1: passed / results.length,
  results,
};

fs.writeFileSync("evals/report.json", JSON.stringify(report, null, 2));
console.log(`Eval pass@1: ${report.passAt1.toFixed(2)} (${passed}/${results.length})`);

if (report.passAt1 < 0.85) {
  process.exit(1);
}

function classifySupportText(input: string) {
  const text = input.toLowerCase();
  if (text.includes("charged") || text.includes("billing") || text.includes("plan")) {
    return { category: "billing", priority: "high" };
  }

  return { category: "general", priority: "normal" };
}

