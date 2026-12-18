import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ESLint } from "eslint";
import { ESLint as ESLint9 } from "eslint9";
import parser from "@typescript-eslint/parser";
import plugin from "../dist/index.js";

const fixture = `
const server: McpServer = new McpServer({token: "sk-example"});
server.registerTool("deleteFile", {inputSchema: {name: z.string()}}, handler);
server.tool("read", "Read a file", {}, handler);
test("returns the file", async () => { await read(); });
`;

test("Oxlint and ESLint 9 and 10 report the same six diagnostics", async (t) => {
  const cwd = mkdtempSync(resolve("dist/compat-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const ids = Object.keys(plugin.rules)
    .map((name) => "mcp/" + name)
    .sort();
  assert.equal(ids.length, 6);
  const rules = Object.fromEntries(ids.map((id) => [id, "error"]));
  writeFileSync(resolve(cwd, "sample.ts"), fixture);
  writeFileSync(
    resolve(cwd, ".oxlintrc.json"),
    JSON.stringify({
      categories: { correctness: "off" },
      jsPlugins: [{ name: "mcp", specifier: resolve("dist/index.js") }],
      rules,
    }),
  );
  const result = spawnSync("oxlint", ["--format", "json", "sample.ts"], {
    cwd,
    encoding: "utf8",
  });
  assert.equal(result.status, 1, result.stderr + result.stdout);
  const { diagnostics } = JSON.parse(result.stdout);
  const actual = diagnostics
    .map(({ code }) => code.replace(/^mcp\((.+)\)$/, "mcp/$1"))
    .sort();
  assert.deepEqual(actual, ids);
  for (const Engine of [ESLint9, ESLint]) {
    const eslint = new Engine({
      cwd,
      overrideConfigFile: true,
      overrideConfig: [
        {
          files: ["**/*.ts"],
          languageOptions: { parser },
          plugins: { mcp: plugin },
          rules,
        },
      ],
    });
    const [file] = await eslint.lintFiles(["sample.ts"]);
    assert.deepEqual(file.messages.map((m) => m.ruleId).sort(), actual);
  }
});
