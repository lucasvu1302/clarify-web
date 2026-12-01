// @vitest-environment node
import path from "node:path";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const webRoot = path.resolve(__dirname, "../..");

describe("lint gate for React islands (SPEC-CLARIFY-2026-11-30-003 R9.b)", () => {
  it("reports a missing effect dependency and a conditional hook", async () => {
    const eslint = new ESLint({ cwd: webRoot });
    const code = [
      'import { useEffect, useState } from "react";',
      "",
      "export function Probe({ value, on }: { readonly value: number; readonly on: boolean }) {",
      "  const [count, setCount] = useState(0);",
      "  useEffect(() => {",
      "    setCount(value);",
      "  }, []);",
      "  if (on) {",
      "    useEffect(() => {}, []);",
      "  }",
      "  return <span>{count}</span>;",
      "}",
      "",
    ].join("\n");

    const [result] = await eslint.lintText(code, {
      filePath: path.join(webRoot, "src/components/LintProbe.tsx"),
    });
    const rules = (result?.messages ?? []).map((message) => message.ruleId);

    expect(rules).toContain("react-hooks/exhaustive-deps");
    expect(rules).toContain("react-hooks/rules-of-hooks");
  }, 60_000);
});
