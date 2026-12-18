import { RuleTester } from "eslint";
import { RuleTester as RuleTester9 } from "eslint9";
import plugin from "../../dist/index.js";

const id = "no-unbounded-tool-string";
for (const Tester of [RuleTester9, RuleTester]) {
  new Tester().run(id, plugin.rules[id], {
    valid: [
      "z.string()",
      "server.tool('x',{a:z.string().min(1).max(3).optional(),b:z.enum(['a'])},fn)",
    ],
    invalid: [
      "server.tool('x',{a:z.string().min(1)},fn)",
      "server.registerTool('a',{inputSchema:z.object({a:z.array(z.string()).max(2)})},fn)",
    ].map((code) => ({ code, errors: [{ messageId: "violation" }] })),
  });
}
