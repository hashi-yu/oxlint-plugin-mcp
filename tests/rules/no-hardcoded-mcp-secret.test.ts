import { RuleTester } from "eslint";
import { RuleTester as RuleTester9 } from "eslint9";
import plugin from "../../dist/index.js";

const id = "no-hardcoded-mcp-secret";
for (const Tester of [RuleTester9, RuleTester]) {
  new Tester().run(id, plugin.rules[id], {
    valid: [
      "const key='sk-example'",
      "new Client({token:process.env.TOKEN})",
      "const headers={Authorization:`Bearer ${token}`}",
    ],
    invalid: [
      "new McpServer({apiKey:'sk-test-key'})",
      "new Client({token:'ghp_fake'})",
      "fetch(url,{headers:{Authorization:'Bearer example'}})",
    ].map((code) => ({ code, errors: [{ messageId: "violation" }] })),
  });
}
