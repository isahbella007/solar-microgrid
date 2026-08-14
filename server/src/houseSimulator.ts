import mqtt from "mqtt";
import { tick, type CommandPayload, type HouseConfig, type HouseState, type TelemetryPayload } from "@solar-microgrid/shared";
import fs from 'fs';

export class HouseSimulator { 
    private config: HouseConfig; 
    private state: HouseState; 
    private mqttClient: mqtt.MqttClient; 
    private tickInterval: NodeJS.Timeout | null = null; 


    constructor(config: HouseConfig, mqttBrokerUrl: string) {
        this.config = config;

        // 1. Initialize state from config defaults
        this.state = {
            hour: config.initialHour ?? 12,
            soc: config.initialSoc ?? 100,
            cloud: 0.8,
            on: new Set(config.initialOn ?? []),
            cutoff: false,
            seq: 0,
        };

        // 2. Connect to MQTT Broker
        this.mqttClient = mqtt.connect(mqttBrokerUrl);
        this.setupMqtt();
    }

    private setupMqtt() {
        const commandTopic = `houses/${this.config.id}/command`;
        const telemetryTopic = `houses/${this.config.id}/telemetry`;

        this.mqttClient.on("connect", () => {
        console.log(`[${this.config.id}] Connected to MQTT broker`);
        
        // Subscribe to commands meant for this house
        this.mqttClient.subscribe(commandTopic, (err) => {
            if (!err) {
            console.log(`[${this.config.id}] Subscribed to commands at: ${commandTopic}`);
            }
        });

        // Start simulation loop (runs tick every 1000ms)
        this.startSimulation(telemetryTopic);
        });

        // Handle incoming appliance toggle commands
        this.mqttClient.on("message", (topic, message) => {
            if (topic === commandTopic) {
                this.handleCommand(message.toString());
            }
        });
    }

    private handleCommand(messageStr: string) {
    try {
      const payload: CommandPayload = JSON.parse(messageStr);
      const { applianceId, action } = payload;

      if (action === "ON") {
        this.state.on.add(applianceId);
        console.log(`[${this.config.id}] Turned ON appliance: ${applianceId}`);
      } else if (action === "OFF") {
        this.state.on.delete(applianceId);
        console.log(`[${this.config.id}] Turned OFF appliance: ${applianceId}`);
      }
    } catch (err) {
      console.error(`[${this.config.id}] Failed to parse incoming command payload`, err);
    }
  }

  private writeToFile(fileName: string, data: any) {
    try {
      // check if file exist
      if (fs.existsSync(fileName)) {
        // if file exist, append to it
        fs.appendFileSync(fileName, JSON.stringify(data) + '\n');
      } else {
        // if file not exist, create it
        fs.writeFileSync(fileName, JSON.stringify(data) + '\n');
      }
    } catch (err) {
      console.error(`[${this.config.id}] Failed to write to file`, err);
    }
  }

  private startSimulation(telemetryTopic: string) {
    // Run tick every second
    this.tickInterval = setInterval(() => {
      // Execute the tick function with current config and state
      const { state: nextState, reading } = tick(this.config, this.state);

      // console.log('the reading is => ', JSON.stringify(reading))
      // Update in-memory state for the next interval
      this.state = nextState;

      // Prepare payload (convert Set to Array for JSON transfer)
      const telemetryPayload: TelemetryPayload = {
        ...reading,
        timestamp: Date.now(),
        seq: nextState.seq++,
      };

      // Publish telemetry to the broker
      this.mqttClient.publish(telemetryTopic, JSON.stringify(telemetryPayload));

      // write to file if not exist 
      this.writeToFile('./data', telemetryPayload);
    }, 1000);
  }

  public stop() {
    if (this.tickInterval) clearInterval(this.tickInterval);
    this.mqttClient.end();
  }
}