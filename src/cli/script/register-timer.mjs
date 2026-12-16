export default function createTimerRegistration({ timers, state, signal }) {
  return (delay, callback, repeating) => {
    const milliseconds = Number(delay);
    if (!Number.isInteger(milliseconds) || milliseconds < 1)
      throw Object.assign(new Error("Timer delay must be a positive integer in milliseconds."), {
        code: "INVALID_TIMER",
        exitCode: 2,
      });
    const timer = repeating
      ? setInterval(() => {
          if (!signal?.aborted) void callback();
        }, milliseconds)
      : setTimeout(() => {
          if (!signal?.aborted) void callback();
        }, milliseconds);
    timers.add(timer);
    let active = true;
    let registration;
    const cancel = () => {
      if (!active) return false;
      active = false;
      clearTimeout(timer);
      clearInterval(timer);
      timers.delete(timer);
      state.handlerCount -= 1;
      signal?.removeEventListener("abort", cancel);
      return true;
    };
    registration = {
      timer: repeating ? "interval" : "timeout",
      delay: milliseconds,
      registered: true,
      cancel,
    };
    signal?.addEventListener("abort", cancel, { once: true });
    return registration;
  };
}
