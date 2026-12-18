import type { Rule } from "eslint";
import type { Node } from "estree";
import { key, tool, zod } from "./index.js";

const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      violation: "Bound this tool string with .max() or use z.enum().",
    },
  },
  create(context) {
    function inspect(node?: Node | null, bounded = false): void {
      if (node?.type === "ObjectExpression") {
        for (const prop of node.properties)
          if (prop.type === "Property") inspect(prop.value);
      } else if (node?.type === "ArrayExpression") {
        for (const element of node.elements) inspect(element);
      } else if (node?.type === "CallExpression") {
        if (!bounded && zod(node, "string"))
          context.report({ node, messageId: "violation" });
        const { callee } = node;
        if (callee.type === "MemberExpression") {
          const method = key(callee.property, callee.computed);
          inspect(
            callee.object,
            bounded ||
              (node.arguments.length > 0 &&
                (method === "max" || method === "enum")),
          );
        }
        for (const arg of node.arguments) inspect(arg);
      }
    }
    return {
      CallExpression(node) {
        inspect(tool(node)?.schema);
      },
    };
  },
};

export default rule;
