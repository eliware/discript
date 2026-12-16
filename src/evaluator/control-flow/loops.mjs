export default async function evaluateLoops(
  statement,
  { evaluateExpression, evaluateStatement, BreakSignal, ContinueSignal, runtimeError, scope },
) {
  if (statement.type === "WhileStatement") {
    let iterations = 0;
    let result;
    while (await evaluateExpression(statement.test)) {
      if (++iterations > 10000)
        throw Object.assign(new Error("Loop exceeded the 10000 iteration limit."), {
          code: "LOOP_LIMIT",
          exitCode: 1,
        });
      try {
        for (const nested of statement.body) result = await evaluateStatement(nested);
      } catch (error) {
        if (error instanceof BreakSignal) break;
        if (error instanceof ContinueSignal) continue;
        throw error;
      }
    }
    return result;
  }
  if (statement.type === "ForInStatement") {
    const iterable = await evaluateExpression(statement.iterable);
    const values = Array.isArray(iterable)
      ? iterable
      : iterable?.values
        ? [...iterable.values()]
        : iterable && typeof iterable === "object"
          ? Object.values(iterable)
          : null;
    if (!values) throw runtimeError("The `for` collection must be an array or object.");
    if (values.length > 10000)
      throw Object.assign(new Error("Loop exceeded the 10000 item limit."), {
        code: "LOOP_LIMIT",
        exitCode: 1,
      });
    let result;
    for (const value of values) {
      scope.set(statement.binding, value);
      try {
        for (const nested of statement.body) result = await evaluateStatement(nested);
      } catch (error) {
        if (error instanceof BreakSignal) break;
        if (error instanceof ContinueSignal) continue;
        throw error;
      }
    }
    return result;
  }
}
