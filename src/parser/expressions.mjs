import createParsePrimaryHandler from "./expressions/parse-primary.mjs";
export default function createExpressionParser({
  peek,
  match,
  take,
  consume,
  syntaxError,
  precedence,
  parseBlock,
}) {
  function parseExpression() {
    let expression = parseBinary(0);
    if (match("?")) {
      const consequent = parseExpression();
      consume(":", "Expected `:` after the conditional expression.");
      expression = {
        type: "ConditionalExpression",
        test: expression,
        consequent,
        alternate: parseExpression(),
      };
    }
    return expression;
  }
  function parseBinary(minPrecedence) {
    let expression = parsePostfix();
    while (peek()?.type === "operator" && precedence(peek().value) >= minPrecedence) {
      const operator = take().value;
      const right = parseBinary(precedence(operator) + 1);
      expression = { type: "BinaryExpression", operator, left: expression, right };
    }
    return expression;
  }
  function parsePostfix() {
    let expression = parsePrimary();
    while (true) {
      if (match(".")) {
        const property = consume("identifier", "Expected a property name after `.`");
        expression = { type: "MemberExpression", object: expression, property: property.value };
        continue;
      }
      if (match("?.")) {
        if (match("("))
          expression = {
            type: "CallExpression",
            callee: expression,
            optional: true,
            arguments: parseArguments(),
          };
        else if (match("[")) {
          const property = parseExpression();
          consume("]", "Expected `]` after the optional index expression.");
          expression = { type: "IndexExpression", object: expression, property, optional: true };
        } else {
          const property = consume("identifier", "Expected a property name after `?.`");
          expression = {
            type: "MemberExpression",
            object: expression,
            property: property.value,
            optional: true,
          };
        }
        continue;
      }
      if (match("[")) {
        const property = parseExpression();
        consume("]", "Expected `]` after the index expression.");
        expression = { type: "IndexExpression", object: expression, property };
        continue;
      }
      if (match("(")) {
        expression = { type: "CallExpression", callee: expression, arguments: parseArguments() };
        continue;
      }
      break;
    }
    if (match("=>")) {
      if (expression.type !== "Identifier")
        throw syntaxError("Arrow callbacks require a single parameter name.");
      const body =
        peek()?.value === "{"
          ? { type: "BlockBody", body: parseBlock() }
          : { type: "ExpressionBody", body: parseExpression() };
      expression = { type: "ArrowExpression", parameter: expression.name, body };
    }
    return expression;
  }
  function parseArguments() {
    const args = [];
    if (!match(")")) {
      do args.push(parseExpression());
      while (match(","));
      consume(")", "Expected `)` after arguments.");
    }
    return args;
  }
  function parsePrimary(...args) {
    return createParsePrimaryHandler({
      peek,
      take,
      parsePostfix,
      match,
      parseBlock,
      parseExpression,
      consume,
      syntaxError,
    })(...args);
  }
  return { parseExpression, parseBinary };
}
