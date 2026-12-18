import { RuleTester } from "eslint";
import { RuleTester as RuleTester9 } from "eslint9";
import plugin from "../../dist/index.js";

const id = "require-tool-description";
for (const Tester of [RuleTester9, RuleTester]) {
  new Tester().run(id, plugin.rules[id], {
    valid: [
      "server.tool('a','why',fn)",
      "server.registerTool('b',{description:`read`},fn)",
      "other.run()",
    ],
    invalid: [
      "server.tool('a',{},fn)",
      "server.registerTool('x',{description:'  '},fn)",
      "server.tool('x',fn)",
    ].map((code) => ({ code, errors: [{ messageId: "violation" }] })),
  });
}
