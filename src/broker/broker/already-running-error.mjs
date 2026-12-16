export default function brokerAlreadyRunningError(endpoint) {
  return Object.assign(new Error(`Gateway broker is already running at ${endpoint}.`), {
    code: "BROKER_ALREADY_RUNNING",
    exitCode: 1,
  });
}
