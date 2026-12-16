import { randomUUID } from "node:crypto";

export default function createRequestId() {
  return randomUUID();
}

export { default as executionSuccess } from "./result/execution/success.mjs";
export { default as executionFailure } from "./result/execution/failure.mjs";
export { default as isExecutionResult } from "./result/is-execution-result.mjs";
