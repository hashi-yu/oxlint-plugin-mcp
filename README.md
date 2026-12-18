# oxlint-plugin-mcp

Check Model Context Protocol tool definitions and TypeScript tests with the same six rules in Oxlint and ESLint 9 or 10. The ESM package has no runtime dependencies.

## Oxlint

Install `npm install -D oxlint oxlint-plugin-mcp`. Add the plugin and rules to `.oxlintrc.json`.

```json
{
  "jsPlugins": [{ "name": "mcp", "specifier": "oxlint-plugin-mcp" }],
  "rules": {
    "mcp/require-tool-description": "error",
    "mcp/require-tool-schema-validation": "error",
    "mcp/require-tool-annotations": "warn",
    "mcp/no-unbounded-tool-string": "warn",
    "mcp/no-empty-test-assertion": "error",
    "mcp/no-hardcoded-mcp-secret": "error"
  }
}
```

Run `npx oxlint .` with a Node.js installation that supports JS plugins.

## ESLint flat config

Install `npm install -D eslint @typescript-eslint/parser typescript oxlint-plugin-mcp`. Add this entry to `eslint.config.mjs` and run `npx eslint .`.

```js
import mcp from "oxlint-plugin-mcp";
import parser from "@typescript-eslint/parser";

export default [{
  files: ["**/*.ts"],
  languageOptions: { parser },
  plugins: { mcp },
  rules: {
    "mcp/require-tool-description": "error",
    "mcp/require-tool-schema-validation": "error",
    "mcp/require-tool-annotations": "warn",
    "mcp/no-unbounded-tool-string": "warn",
    "mcp/no-empty-test-assertion": "error",
    "mcp/no-hardcoded-mcp-secret": "error"
  }
}];
```

## What the rules check

| Rule | Reported code |
| --- | --- |
| `require-tool-description` | A tool lacks a nonblank literal description. |
| `require-tool-schema-validation` | The input schema is missing, empty, or uses `z.any()` or `z.unknown()` at the root or in a direct field. This includes tools that intentionally take no arguments. |
| `require-tool-annotations` | A tool name starts with delete, remove, drop, write, exec, or run and neither `destructiveHint` nor `readOnlyHint` appears in its annotations. |
| `no-unbounded-tool-string` | An input contains `z.string()` without a chained `.max(n)` or `.enum(...)`. A separate `z.enum([...])` also passes. |
| `no-empty-test-assertion` | An inline callback passed to `it` or `test` contains no `expect(...)`, `assert*(...)`, or `assert.method(...)` call. |
| `no-hardcoded-mcp-secret` | A literal starting with `sk-`, `ghp_`, or `Bearer ` appears in headers, a recognized config variable, or a server, client, or transport call. |

For example, this registration passes all four tool checks.

```ts
server.registerTool("deleteFile", {
  description: "Delete a file by workspace path",
  inputSchema: { path: z.string().max(1024) },
  annotations: { destructiveHint: true }
}, handler);
```

The rules inspect syntax. They match member calls named `tool` or `registerTool` on any receiver and look for inline schemas using the name `z`. They skip referenced registration configs and do not resolve variables or imports. Assertion checks cannot prove that an assertion runs. The secret rule can flag sample tokens and headers outside MCP.

See [CONTRIBUTING.md](CONTRIBUTING.md) to add a rule.
