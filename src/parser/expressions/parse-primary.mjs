export default function createParsePrimaryHandler({
  peek,
  take,
  parsePostfix,
  match,
  parseBlock,
  parseExpression,
  consume,
  syntaxError,
}) {
  return function parsePrimary() {
    const token = peek();
    if (token?.type === "operator" && (token.value === "!" || token.value === "-")) {
      take();
      return { type: "UnaryExpression", operator: token.value, argument: parsePostfix() };
    }
    if (match("(")) {
      if (match(")") && match("=>")) {
        const body =
          peek()?.value === "{"
            ? { type: "BlockBody", body: parseBlock() }
            : { type: "ExpressionBody", body: parseExpression() };
        return { type: "ArrowExpression", parameter: null, body };
      }
      const expression = parseExpression();
      consume(")", "Expected `)` after grouped expression.");
      return expression;
    }
    if (token?.type === "identifier" && token.value === "await") {
      take();
      return { type: "AwaitExpression", argument: parsePostfix() };
    }
    if (token?.type === "identifier" && token.value === "try") {
      take();
      const body = parseBlock();
      if (peek()?.type !== "identifier" || peek().value !== "catch")
        throw syntaxError("Expected `catch` after `try` block.");
      take();
      consume("(", "Expected `(` after `catch`.");
      const binding = consume("identifier", "Expected a catch variable.");
      consume(")", "Expected `)` after catch variable.");
      const handler = parseBlock();
      const finalizer =
        peek()?.type === "identifier" && peek().value === "finally" ? (take(), parseBlock()) : null;
      return { type: "TryExpression", body, binding: binding.value, handler, finalizer };
    }
    if (token?.type === "string" || token?.type === "number") {
      take();
      return { type: "Literal", value: token.value };
    }
    if (token?.type === "identifier") {
      take();
      if (token.value === "true" || token.value === "false")
        return { type: "Literal", value: token.value === "true" };
      if (token.value === "null") return { type: "Literal", value: null };
      return { type: "Identifier", name: token.value };
    }
    if (match("[")) {
      const elements = [];
      if (!match("]")) {
        do
          elements.push(
            match("...")
              ? { type: "SpreadElement", argument: parseExpression() }
              : parseExpression(),
          );
        while (match(","));
        consume("]", "Expected `]` after array elements.");
      }
      return { type: "ArrayExpression", elements };
    }
    if (match("{")) {
      const properties = [];
      if (!match("}")) {
        do {
          if (match("..."))
            properties.push({ type: "SpreadProperty", argument: parseExpression() });
          else {
            const key = consume("identifier", "Expected an object property name.");
            const value = match(":") ? parseExpression() : { type: "Identifier", name: key.value };
            properties.push({ type: "Property", key: key.value, value });
          }
        } while (match(","));
        consume("}", "Expected `}` after object properties.");
      }
      return { type: "ObjectExpression", properties };
    }
    throw syntaxError("Expected an expression.");
  };
}
