export default function shouldWaitForGatewayStart(limits) {
  return limits.remaining <= 0;
}
