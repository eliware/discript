export default function createRangeMethodsGroup1Part3({ clock }) {
  return {
    range(start, end = null, step = 1) {
      const first = end === null ? 0 : Number(start);
      const last = end === null ? Number(start) : Number(end);
      const increment = Number(end === null ? step : step);
      if (
        !Number.isFinite(first) ||
        !Number.isFinite(last) ||
        !Number.isFinite(increment) ||
        increment === 0
      )
        throw Object.assign(new Error("range() expects finite numbers and a non-zero step."), {
          code: "INVALID_ARGUMENT",
          exitCode: 2,
        });
      const result = [];
      if ((increment > 0 && first >= last) || (increment < 0 && first <= last)) return result;
      for (let value = first; increment > 0 ? value < last : value > last; value += increment) {
        if (result.length >= 10000)
          throw Object.assign(new Error("range() exceeded the 10000 item limit."), {
            code: "LOOP_LIMIT",
            exitCode: 1,
          });
        result.push(value);
      }
      return result;
    },
    now() {
      return clock().toISOString();
    },
    race(...operations) {
      return Promise.race(operations);
    },
    allSettled(...operations) {
      return Promise.allSettled(operations);
    },
    timeout(operation, milliseconds) {
      const delay = Number(milliseconds);
      if (!Number.isInteger(delay) || delay < 1)
        return Promise.reject(
          Object.assign(new Error("timeout() requires a positive integer duration."), {
            code: "INVALID_ARGUMENT",
            exitCode: 2,
          }),
        );
      return Promise.race([
        operation,
        new Promise((_, reject) =>
          setTimeout(
            () =>
              reject(
                Object.assign(new Error(`Operation timed out after ${delay}ms.`), {
                  code: "OPERATION_TIMEOUT",
                  exitCode: 6,
                }),
              ),
            delay,
          ),
        ),
      ]);
    },
  };
}
