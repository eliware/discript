export default function reply(socket, value) {
  socket.write(`${JSON.stringify(value)}\n`);
}
