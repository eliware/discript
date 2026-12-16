export default function requestWithLimits(promise, config, timeout = config.client?.timeout) {
  const duration = Number(timeout);
  if (!Number.isFinite(duration) || duration <= 0) return promise;
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(
      () =>
        reject(
          Object.assign(new Error(`MCP request timed out after ${duration}ms.`), {
            code: "MCP_CLIENT_TIMEOUT",
            exitCode: 124,
          }),
        ),
      duration,
    );
  });
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}
