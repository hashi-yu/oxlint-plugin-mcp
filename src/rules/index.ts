import type { Node, CallExpression } from "estree";
import description from "./require-tool-description.js";
import validation from "./require-tool-schema-validation.js";
import annotations from "./require-tool-annotations.js";
import strings from "./no-unbounded-tool-string.js";
import assertions from "./no-empty-test-assertion.js";
import secrets from "./no-hardcoded-mcp-secret.js";

export function getRules() {
  return {
    "require-tool-description": description,
    "require-tool-schema-validation": validation,
    "require-tool-annotations": annotations,
    "no-unbounded-tool-string": strings,
    "no-empty-test-assertion": assertions,
    "no-hardcoded-mcp-secret": secrets,
  };
}

export function literal(node?: Node) {
  if (node?.type === "Literal" && typeof node.value === "string")
    return node.value;
  if (node?.type === "TemplateLiteral" && !node.expressions.length)
    return node.quasis[0].value.cooked ?? undefined;
}

export function key(node: Node, computed = false) {
  return !computed && node.type === "Identifier" ? node.name : literal(node);
}

export function field(node: Node | undefined, name: string) {
  if (node?.type !== "ObjectExpression") return;
  for (const prop of node.properties) {
    if (prop.type === "Property" && key(prop.key, prop.computed) === name)
      return prop.value;
  }
}

export function tool(node: CallExpression) {
  const { callee, arguments: args } = node;
  if (callee.type !== "MemberExpression") return;
  const method = key(callee.property, callee.computed);
  const name = literal(args[0]);
  const config = args[1];
  if (method === "registerTool") {
    if (config && config.type !== "ObjectExpression") return;
    return {
      name,
      description: literal(field(config, "description")),
      schema: field(config, "inputSchema"),
      annotations: field(config, "annotations"),
    };
  }
  if (method !== "tool") return;
  const description = literal(config);
  const rest = args.slice(description === undefined ? 1 : 2, -1);
  const [schema, annotations] = rest;
  if (
    rest.length === 1 &&
    ["destructiveHint", "readOnlyHint", "idempotentHint", "openWorldHint"].some(
      (name) => field(schema, name)?.type === "Literal",
    )
  )
    return { name, description, annotations: schema, schema: undefined };
  return { name, description, schema, annotations };
}

export function hasHint(node?: Node) {
  return !!(field(node, "destructiveHint") || field(node, "readOnlyHint"));
}

export function zod(node: Node, ...names: string[]) {
  if (node.type !== "CallExpression" || node.callee.type !== "MemberExpression")
    return false;
  const { object, property, computed } = node.callee;
  return (
    object.type === "Identifier" &&
    object.name === "z" &&
    names.includes(key(property, computed) ?? "")
  );
}
