export default function createAssignPatternHandler({ scope, runtimeError }) {
  return async function assignPattern(pattern, value) {
    if (pattern.type === "Identifier") {
      scope.set(pattern.name, value);
      return;
    }
    if (pattern.type === "ArrayExpression") {
      const values = Array.isArray(value)
        ? value
        : value && typeof value[Symbol.iterator] === "function"
          ? [...value]
          : null;
      if (!values) throw runtimeError("Array destructuring expects an iterable value.");
      let index = 0;
      for (const element of pattern.elements) {
        if (element.type === "SpreadElement") {
          await assignPattern(element.argument, values.slice(index));
          index = values.length;
        } else {
          await assignPattern(element, values[index]);
          index += 1;
        }
      }
      return;
    }
    if (pattern.type === "ObjectExpression") {
      if (value === null || typeof value !== "object")
        throw runtimeError("Object destructuring expects an object value.");
      const consumed = new Set();
      for (const property of pattern.properties) {
        if (property.type === "SpreadProperty") {
          const rest = Object.fromEntries(
            Object.entries(value).filter(([key]) => !consumed.has(key)),
          );
          await assignPattern(property.argument, rest);
        } else {
          consumed.add(property.key);
          await assignPattern(property.value, value[property.key]);
        }
      }
      return;
    }
    throw runtimeError("Invalid destructuring pattern.");
  };
}
