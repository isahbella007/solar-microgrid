export type Appliance = {
  id: string;
  name: string;
  w: number;
};

export type Room = {
  room: string;
  circuit: string;
  appliances: Appliance[];
};

export type HouseSpec = {
  inverter: string;
  array: number; // W, total panel array rating
  batteryWh: number;
  cutoffSoc: number; // charge controller low cutoff
  resetSoc: number; // reconnects above this
};

export type HouseConfig = {
  id: string; // slug used in the URL, e.g. "musa"
  houseNumber: string; // e.g. "House 001"
  ownerName: string;
  location: string;
  spec: HouseSpec;
  rooms: Room[];
  initialOn?: string[];
  initialSoc?: number;
  initialHour?: number;
};

export type HouseState = {
  hour: number; // 0-24, decimal (9.5 = 9:30am)
  soc: number; // battery percentage
  cloud: number; // 0.3 (heavy cloud) to 1.0 (clear)
  on: Set<string>; // appliance ids currently switched on
  cutoff: boolean; // is the controller currently protecting the battery?
  seq: number;
};

export type Reading = {
  houseId: string;
  hour: number;
  panelW: number;
  loadW: number;
  netW: number;
  soc: number;
  storedWh: number;
  curtailedWh: number;
  cutoff: boolean;
  cloud: number;
};

export type CommandPayload = {
  applianceId: string; // The unique ID of the appliance (e.g., "b-ac" or "p-lights")
  action: "ON" | "OFF"; // What the user wants to do with it
};

export type TelemetryPayload = Reading & {
  timestamp: number;
};
