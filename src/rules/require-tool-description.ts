import type { Rule } from "eslint";
import { tool } from "./index.js";

const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    schema: [],
    messages: { violation: "Give the tool a non-empty description." },
  },
  create(context) {
    return {
      CallExpression(node) {
        const info = tool(node);
        if (info && !info.description?.trim()) {
          context.report({ node, messageId: "violation" });
        }
      },
    };
  },
};

export default rule;
