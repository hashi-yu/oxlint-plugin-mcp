import type { Rule } from "eslint";
import type { Node } from "estree";

const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    schema: [],
    messages: { violation: "Add an expect or assert call to this test." },
  },
  create(context) {
    const tests: { node: Node; checked: boolean }[] = [];
    function enter(node: Rule.Node) {
      const call = node.parent;
      if (
        call?.type === "CallExpression" &&
        call.arguments[1] === node &&
        call.callee.type === "Identifier" &&
        /^(it|test)$/.test(call.callee.name)
      ) {
        tests.push({ node, checked: false });
      }
    }
    function exit(node: Rule.Node) {
      if (tests.at(-1)?.node === node && !tests.pop()?.checked)
        context.report({ node, messageId: "violation" });
    }
    return {
      ArrowFunctionExpression: enter,
      FunctionExpression: enter,
      "ArrowFunctionExpression:exit": exit,
      "FunctionExpression:exit": exit,
      CallExpression({ callee }) {
        const current = tests.at(-1);
        if (!current) return;
        let root = callee;
        while (root.type === "MemberExpression") root = root.object;
        if (
          root.type === "Identifier" &&
          (/^assert/.test(root.name) ||
            (root === callee && root.name === "expect"))
        ) {
          current.checked = true;
        }
      },
    };
  },
};

export default rule;
