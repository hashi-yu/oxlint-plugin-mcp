import type { Rule } from "eslint";
import { tool, zod } from "./index.js";
import type { Node } from "estree";

function invalid(schema?: Node): boolean {
  if (
    !schema ||
    schema.type === "Literal" ||
    (schema.type === "Identifier" && schema.name === "undefined")
  )
    return true;
  if (schema.type === "ObjectExpression")
    return (
      !schema.properties.length ||
      schema.properties.some(
        (prop) => prop.type === "Property" && zod(prop.value, "any", "unknown"),
      )
    );
  if (schema.type !== "CallExpression") return false;
  if (zod(schema, "object")) return invalid(schema.arguments[0]);
  return zod(schema, "any", "unknown");
}

const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      violation: "Declare a non-empty input schema with concrete validators.",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const info = tool(node);
        if (info && invalid(info.schema)) {
          context.report({ node, messageId: "violation" });
        }
      },
    };
  },
};

export default rule;
