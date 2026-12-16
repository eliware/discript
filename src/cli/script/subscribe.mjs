export default function createEventSubscription({ runtime, eventHandlers, state, signal }) {
  return (eventName, handler) => {
    runtime.client.on(eventName, handler);
    const registration = [eventName, handler];
    eventHandlers.add(registration);
    state.handlerCount += 1;
    let active = true;
    const cancel = () => {
      if (!active) return false;
      active = false;
      runtime.client.off(eventName, handler);
      eventHandlers.delete(registration);
      state.handlerCount -= 1;
      signal?.removeEventListener("abort", cancel);
      return true;
    };
    signal?.addEventListener("abort", cancel, { once: true });
    return { event: eventName, registered: true, cancel };
  };
}
