import type { Rule } from "eslint";
import { tool, hasHint } from "./index.js";

const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      violation: "Set destructiveHint or readOnlyHint for this tool.",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const info = tool(node);
        if (
          info &&
          /^(delete|remove|drop|write|exec|run)/i.test(info.name ?? "") &&
          !hasHint(info.annotations)
        ) {
          context.report({ node, messageId: "violation" });
        }
      },
    };
  },
};

export default rule;
