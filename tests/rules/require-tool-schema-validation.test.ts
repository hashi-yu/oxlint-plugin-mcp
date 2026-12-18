import { RuleTester } from "eslint";
import { RuleTester as RuleTester9 } from "eslint9";
import plugin from "../../dist/index.js";

const id = "require-tool-schema-validation";
for (const Tester of [RuleTester9, RuleTester]) {
  new Tester().run(id, plugin.rules[id], {
    valid: [
      "server.tool('a','why',{id:z.number()},fn)",
      "server.registerTool('a',{inputSchema:z.object({id:z.string()})},fn)",
    ],
    invalid: [
      "server.tool('x',{input:z.any()},fn)",
      "server.tool('a',fn)",
      "server.tool('x','why',{},fn)",
      "server.registerTool('b',{inputSchema:z.any()},fn)",
      "server.tool('x',z.unknown(),fn)",
      "server.tool('x',z.object({}),fn)",
    ].map((code) => ({ code, errors: [{ messageId: "violation" }] })),
  });
}
