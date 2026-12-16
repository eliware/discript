export default function isExecutionResult(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.ok === "boolean" &&
    Number.isInteger(value.exitCode)
  );
}
