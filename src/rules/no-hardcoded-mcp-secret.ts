import type { Rule } from "eslint";
import { key, literal } from "./index.js";

function inConfig(node: Rule.Node) {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type === "ArrowFunctionExpression" || p.type === "FunctionExpression")
      return false;
    if (
      p.type === "Property" &&
      /^(headers|mcpServers?|mcpClient)$/i.test(key(p.key, p.computed) ?? "")
    )
      return true;
    if (
      p.type === "VariableDeclarator" &&
      p.id.type === "Identifier" &&
      /^(headers|mcp(?:Servers?|Client)?(?:Config|Options)?|(?:server|client)Config)$/i.test(
        p.id.name,
      )
    )
      return true;
    if (p.type === "NewExpression" || p.type === "CallExpression") {
      const c = p.callee;
      const name =
        c.type === "MemberExpression" ? key(c.property, c.computed) : key(c);
      if (/^(?:create)?(?:mcp)?(?:server|client)$|Transport$/i.test(name ?? ""))
        return true;
    }
  }
  return false;
}

const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      violation:
        "Load this credential from a secret store or environment variable.",
    },
  },
  create(context) {
    function check(node: Rule.Node) {
      if (
        /^(?:sk-|ghp_|Bearer\s+)[\w.+=/-]+$/i.test(literal(node) ?? "") &&
        inConfig(node)
      )
        context.report({ node, messageId: "violation" });
    }
    return { Literal: check, TemplateLiteral: check };
  },
};

export default rule;
