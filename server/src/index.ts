import { houses } from "@solar-microgrid/shared";
import { startBroker, MQTT_TCP_PORT } from "./broker";
import { HouseSimulator } from "./houseSimulator";

async function main() {
  await startBroker();

  const mqttBrokerUrl = `mqtt://localhost:${MQTT_TCP_PORT}`;
  const simulators = houses.map((house) => new HouseSimulator(house, mqttBrokerUrl));

  process.on("SIGINT", () => {
    simulators.forEach((sim) => sim.stop());
    process.exit(0);
  });
}

main();
