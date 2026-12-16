export default function createRetryMethodsGroup1Part4() {
  return {
    async retry(callback, attempts = 3, delay = 0) {
      if (typeof callback !== "function")
        throw Object.assign(new Error("retry() expects a callback."), {
          code: "INVALID_ARGUMENT",
          exitCode: 2,
        });
      const count = Number(attempts);
      const wait = Number(delay);
      if (!Number.isInteger(count) || count < 1 || !Number.isInteger(wait) || wait < 0)
        throw Object.assign(
          new Error("retry() expects positive attempts and a non-negative delay."),
          { code: "INVALID_ARGUMENT", exitCode: 2 },
        );
      let lastError;
      for (let attempt = 1; attempt <= count; attempt += 1) {
        try {
          return await callback(attempt);
        } catch (error) {
          lastError = error;
          if (attempt < count && wait > 0)
            await new Promise((resolve) => setTimeout(resolve, wait));
        }
      }
      throw lastError;
    },
    async mapLimit(items, limit, callback) {
      if (!Array.isArray(items) || typeof callback !== "function")
        throw Object.assign(new Error("mapLimit() expects an array and callback."), {
          code: "INVALID_ARGUMENT",
          exitCode: 2,
        });
      const concurrency = Number(limit);
      if (!Number.isInteger(concurrency) || concurrency < 1)
        throw Object.assign(new Error("mapLimit() limit must be a positive integer."), {
          code: "INVALID_ARGUMENT",
          exitCode: 2,
        });
      const results = Array.from({ length: items.length });
      let next = 0;
      async function worker() {
        while (next < items.length) {
          const index = next++;
          results[index] = await callback(items[index]);
        }
      }
      await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
      return results;
    },
  };
}
