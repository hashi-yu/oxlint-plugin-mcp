import { RuleTester } from "eslint";
import { RuleTester as RuleTester9 } from "eslint9";
import plugin from "../../dist/index.js";

const id = "no-empty-test-assertion";
for (const Tester of [RuleTester9, RuleTester]) {
  new Tester().run(id, plugin.rules[id], {
    valid: [
      "test('x',()=>expect(1).toBe(1))",
      "it('x',function(){assert.ok(x)})",
      "it('x',()=>assertEqual(a,b))",
      "test('x',fn)",
    ],
    invalid: [
      "test(expect(name),()=>{})",
      "it('x',()=>{})",
      "test('x',async()=>{await run()})",
      "test('outer',()=>it('inner',()=>assert(x)))",
    ].map((code) => ({ code, errors: [{ messageId: "violation" }] })),
  });
}
