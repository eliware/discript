export default function isRetryableGatewayError(error) {
  return (
    error?.code === "GATEWAY_STARTUP_LOCK_TIMEOUT" ||
    error?.code === "GATEWAY_SESSION_LIMIT" ||
    error?.code === "DISCORD_LOGIN_TIMEOUT" ||
    [4000, 4008, 4009].includes(error?.closeCode ?? error?.code)
  );
}

export { default as withGatewayRetry } from "./retry/with-gateway-retry.mjs";
