import evaluateLoops from "./loops.mjs";
export default function createEvaluateStatement({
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
}) {
  return async function evaluateStatement(statement) {
    if (statement.type === "FunctionDeclaration") {
      const closure = createClosure(statement, {
        scope,
        scopeContext,
        createChildScope,
        evaluateBlock,
      });
      scope.set(statement.name, closure);
      return closure;
    }
    if (statement.type === "ImportStatement") {
      const load = scope.get("importScript");
      if (typeof load !== "function")
        throw runtimeError("Script imports are unavailable in this execution mode.");
      const imported = await load(statement.path, scope, baseDir, Boolean(statement.alias));
      if (statement.alias) scope.set(statement.alias, imported);
      return imported;
    }
    if (statement.type === "ExportStatement") {
      const value = await evaluateStatement(statement.declaration);
      const moduleExports = scope.get("exports");
      if (!moduleExports || typeof moduleExports !== "object")
        throw runtimeError("Exports are unavailable in this execution mode.");
      const name = statement.declaration.name ?? statement.declaration.target?.name;
      if (!name) throw runtimeError("Only named declarations can be exported.");
      moduleExports[name] = await evaluateExpression({ type: "Identifier", name });
      return value;
    }
    if (statement.type === "ReturnStatement")
      throw new ReturnSignal(
        statement.value === null ? undefined : await evaluateExpression(statement.value),
      );
    if (statement.type === "BreakStatement") throw new BreakSignal();
    if (statement.type === "ContinueStatement") throw new ContinueSignal();
    if (statement.type === "ThrowStatement")
      throw new ScriptThrow(await evaluateExpression(statement.value));
    if (statement.type === "DeferStatement") {
      const defer = scope.get("defer");
      if (typeof defer !== "function")
        throw runtimeError("Deferred cleanup is unavailable in this execution mode.");
      return defer(await evaluateExpression(statement.value));
    }
    if (statement.type === "Assignment") {
      const value = await evaluateExpression(statement.value);
      const operator = statement.operator ?? "=";
      if (operator === "=") {
        if (statement.name) scope.set(statement.name, value);
        else await assignTarget(statement.target, value);
      } else {
        const current = statement.name
          ? await evaluateExpression({ type: "Identifier", name: statement.name })
          : await evaluateExpression(statement.target);
        await assignTarget(
          statement.name ? { type: "IdentifierTarget", name: statement.name } : statement.target,
          applyAssignmentOperator(operator, current, value),
        );
        return statement.name
          ? await evaluateExpression({ type: "Identifier", name: statement.name })
          : evaluateExpression(statement.target);
      }
      return value;
    }
    if (statement.type === "DestructuringAssignment") {
      const value = await evaluateExpression(statement.value);
      await assignPattern(statement.pattern, value);
      return value;
    }
    if (statement.type === "ExpressionStatement") return evaluateExpression(statement.expression);
    if (statement.type === "EventStatement") {
      const register = scope.get("on");
      if (typeof register !== "function")
        throw runtimeError("Event handlers are unavailable in this execution mode.");
      return register(statement.event, async (payload) => {
        scope.set("event", payload);
        return evaluateBlock(statement.body);
      });
    }
    if (statement.type === "EveryStatement" || statement.type === "AfterStatement") {
      const register = scope.get(statement.type === "EveryStatement" ? "every" : "after");
      if (typeof register !== "function")
        throw runtimeError("Timer declarations are unavailable in this execution mode.");
      const delay = await evaluateExpression(statement.delay);
      return register(delay, async () => evaluateBlock(statement.body));
    }
    if (statement.type === "IfStatement") {
      const branch = (await evaluateExpression(statement.test))
        ? statement.consequent
        : statement.alternate;
      if (branch?.type === "IfStatement") return evaluateStatement(branch);
      let result;
      for (const nested of branch ?? []) result = await evaluateStatement(nested);
      return result;
    }
    if (statement.type === "WhileStatement" || statement.type === "ForInStatement")
      return evaluateLoops(statement, {
        evaluateExpression,
        evaluateStatement,
        BreakSignal,
        ContinueSignal,
        runtimeError,
        scope,
      });
    throw runtimeError(`Unsupported statement: ${statement.type}`);
  };
}
