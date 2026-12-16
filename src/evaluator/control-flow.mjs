import createEvaluateStatement from "./control-flow/evaluate-statement.mjs";
import createAssignPatternHandler from "./control-flow/assign-pattern.mjs";
import { BreakSignal, ContinueSignal, ScriptThrow } from "./errors.mjs";

export default function createStatementEvaluator({
  scope,
  scopeContext,
  createChildScope,
  evaluateBlock,
  evaluateExpression,
  runtimeError,
  ReturnSignal,
  createClosure,
  baseDir,
}) {
  return createEvaluateStatement({
    createClosure,
    scope,
    scopeContext,
    createChildScope,
    evaluateBlock,
    runtimeError,
    baseDir,
    evaluateExpression,
    ReturnSignal,
    BreakSignal,
    ContinueSignal,
    ScriptThrow,
    assignTarget,
    applyAssignmentOperator,
    assignPattern,
  });

  async function assignTarget(target, value) {
    if (target.type === "IdentifierTarget") {
      scope.set(target.name, value);
      return;
    }
    const object = await evaluateExpression(target.object);
    if (object === null || object === undefined)
      throw runtimeError("Cannot assign a property on a null value.");
    const property =
      target.type === "IndexExpression"
        ? await evaluateExpression(target.property)
        : target.property;
    object[property] = value;
  }

  function assignPattern(...args) {
    return createAssignPatternHandler({ scope, runtimeError })(...args);
  }

  function applyAssignmentOperator(operator, left, right) {
    if (operator === "+=") return left + right;
    if (operator === "-=") return left - right;
    if (operator === "*=") return left * right;
    if (operator === "/=") return left / right;
    if (operator === "%=") return left % right;
    throw runtimeError(`Unsupported assignment operator: ${operator}`);
  }
}
