import { RuleTester } from "eslint";
import { RuleTester as RuleTester9 } from "eslint9";
import plugin from "../../dist/index.js";

const id = "require-tool-annotations";
for (const Tester of [RuleTester9, RuleTester]) {
  new Tester().run(id, plugin.rules[id], {
    valid: [
      "server.tool('read',fn)",
      "server.tool('write',{}, {readOnlyHint:false},fn)",
      "server.registerTool('run',{annotations:{destructiveHint:true}},fn)",
    ],
    invalid: [
      "server.tool('deleteFile',fn)",
      "server.registerTool('remove',{annotations:{}},fn)",
      "server.tool('drop',{},fn)",
      "server.tool('execCmd','cmd',fn)",
    ].map((code) => ({ code, errors: [{ messageId: "violation" }] })),
  });
}
