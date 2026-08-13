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
