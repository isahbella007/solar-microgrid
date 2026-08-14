import { Aedes } from "aedes";
import { createServer } from "aedes-server-factory";

export const MQTT_TCP_PORT = Number(process.env.MQTT_TCP_PORT ?? 1884);
export const MQTT_WS_PORT = Number(process.env.MQTT_WS_PORT ?? 8888);

export async function startBroker() {
  const aedes = new Aedes();
  // aedes only sets up its persistence layer (and flips `closed` to false)
  // inside listen() — without this, every CONNECT is silently dropped.
  await aedes.listen();

  const tcpServer = createServer(aedes);
  const wsServer = createServer(aedes, { ws: true });

  tcpServer.listen(MQTT_TCP_PORT, () => {
    console.log(`[broker] MQTT (TCP) listening on port ${MQTT_TCP_PORT}`);
  });
  wsServer.listen(MQTT_WS_PORT, () => {
    console.log(`[broker] MQTT (WebSocket) listening on port ${MQTT_WS_PORT}`);
  });

  aedes.on("client", (client) => {
    console.log(`[broker] client connected: ${client.id}`);
  });
  aedes.on("clientDisconnect", (client) => {
    console.log(`[broker] client disconnected: ${client.id}`);
  });
  aedes.on("clientError", (client, err) => {
    console.log(`[broker] clientError: ${client?.id}`, err);
  });
  aedes.on("connectionError", (client, err) => {
    console.log(`[broker] connectionError: ${client?.id}`, err);
  });

  return aedes;
}
