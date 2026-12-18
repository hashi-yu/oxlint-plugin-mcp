# Add a rule

Use Node.js 24 and pnpm 10. Run `pnpm install --lockfile=false` and `pnpm test` from the repository root.

1. Copy `src/rules/require-tool-description.ts` to `src/rules/<rule-name>.ts`. Keep the rule's message, logic, and default export in that file. Use type-only imports for ESLint and ESTree. Both engines support the node visitors and `context.report` used here.
2. For MCP checks, call `tool(node)` inside a visitor. It maps positional `.tool(name, description?, schema?, annotations?, handler)` and `.registerTool(name, config, handler)` calls to the same fields. Keep shared syntax helpers in `src/rules/index.ts`.
3. Import the new rule in `src/rules/index.ts` and add its kebab-case ID to the table returned by `getRules()`. Use the ID without the `mcp/` prefix.
4. Copy the matching RuleTester file to `tests/rules/<rule-name>.test.ts`. Change the ID and cover a valid example, a violation, and a similar expression that should pass.
5. Add one violation to the TypeScript fixture in `tests/oxlint-compat.test.ts`. Update the count and test title. Each enabled rule must fire exactly once.
6. Add the rule to both README configurations and explain what it checks. Run `pnpm test` to compile the plugin, run both ESLint versions, and compare their diagnostics with the Oxlint CLI.

Keep runtime dependencies out of the package. Use `npm pack` to inspect the ESM and declaration files before release.
