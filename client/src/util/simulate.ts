import { HouseConfig } from "@/houses/types";

export type HouseState = {
  hour: number; // 0-24, decimal (9.5 = 9:30am)
  soc: number; // battery percentage
  cloud: number; // 0.3 (heavy cloud) to 1.0 (clear)
  on: Set<string>; // appliance ids currently switched on
  cutoff: boolean; // is the controller currently protecting the battery?
};

export type Reading = {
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

export const PANEL_DERATE = 0.8;
export const SIM_MINUTES_PER_TICK = 10; // how much sim-time one tick advances
export const SUNRISE = 6;
export const SUNSET = 18;

export function panelOutput(hour: number, arrayW: number, cloud: number): number {
  if (hour < SUNRISE || hour > SUNSET) return 0;
  const fraction = Math.sin((Math.PI * (hour - SUNRISE)) / (SUNSET - SUNRISE));
  // 1.0 max at noon, 0 at sunrise/sunset
  const sun = fraction * fraction;
  return Math.round(arrayW * sun * cloud * PANEL_DERATE);
}

export function totalLoad(house: HouseConfig, on: Set<string>): number {
  return house.rooms
    .flatMap((r) => r.appliances)
    .filter((a) => on.has(a.id))
    .reduce((sum, a) => sum + a.w, 0);
}

export function driftCloud(cloud: number): number {
  const next = cloud + (Math.random() - 0.5) * 0.05;
  return Math.min(1, Math.max(0.3, next));
}

export function clock(hour: number): string {
  const h = Math.floor(hour);
  let m = Math.round((hour - h) * 60);
  let hh = h;
  if (m === 60) {
    m = 0;
    hh = (hh + 1) % 24;
  }
  return `${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function tick(house: HouseConfig, state: HouseState): { state: HouseState; reading: Reading } {
  const cloud = driftCloud(state.cloud);
  const panelW = panelOutput(state.hour, house.spec.array, cloud);

  const loadW = state.cutoff ? 0 : totalLoad(house, state.on);

  const netW = panelW - loadW;
  const hoursElapsed = SIM_MINUTES_PER_TICK / 60;
  const energyW = netW * hoursElapsed;

  // calculate total battery
  let soc = state.soc + (energyW / house.spec.batteryWh) * 100;
  soc = Math.max(0, soc);

  // if the soc has gone above the maximum allowed, get how much energy we are disregarding cos of battery
  let excessWh = 0;
  if (soc > 100) {
    excessWh = ((soc - 100) / 100) * house.spec.batteryWh;
    soc = 100;
  }

  const energyWh = (soc / 100) * house.spec.batteryWh;

  let cutoff = state.cutoff;
  if (soc <= house.spec.cutoffSoc) cutoff = true;
  if (soc >= house.spec.resetSoc) cutoff = false;

  return {
    state: {
      hour: (state.hour + hoursElapsed) % 24,
      soc,
      cloud,
      on: state.on,
      cutoff,
    },
    reading: {
      hour: (state.hour + hoursElapsed) % 24,
      panelW,
      loadW,
      netW,
      soc,
      storedWh: energyWh,
      curtailedWh: excessWh,
      cutoff,
      cloud,
    },
  };
}
