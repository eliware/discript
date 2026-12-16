import net from "node:net";

export default async function brokerEndpointIsActive(endpoint, timeout = 250) {
  return await new Promise((resolve) => {
    const socket = net.createConnection(endpoint);
    let settled = false;
    const finish = (active) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.destroy();
      resolve(active);
    };
    const timer = setTimeout(() => finish(false), timeout);
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
  });
}
