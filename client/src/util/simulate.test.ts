import { getHouseById } from "@/houses/config";
import { clock, tick, SIM_MINUTES_PER_TICK, type HouseState } from "./simulate";

const house = getHouseById("musa");
if (!house) throw new Error("musa house not found in config");

let state: HouseState = {
  hour: house.initialHour ?? 9.5,
  soc: house.initialSoc ?? 70,
  cloud: 1,
  on: new Set(house.initialOn ?? []),
  cutoff: false,
};

const TICKS_PER_DAY = (24 * 60) / SIM_MINUTES_PER_TICK;

console.log("time   panel   load    soc    curtailSoC  status   cloud");
console.log("-".repeat(42));

for (let i = 0; i < TICKS_PER_DAY; i++) {
  // turn on the ac by 9am and off it by 5pm
  if (Math.floor(state.hour) === 9) state.on.add("b-ac");
  if (Math.floor(state.hour) === 12) state.on.delete("b-ac");

  const { state: newState, reading } = tick(house, state);
  state = newState;

  console.log(
    `${clock(reading.hour)}  ${String(reading.panelW).padStart(5)}  ${String(reading.loadW).padStart(5)}  ${reading.soc.toFixed(0).padStart(3)}  ${reading.curtailedWh.toFixed(0).padStart(3)}  ${reading.cutoff ? "CUTOFF" : ""}  ${reading.cloud.toFixed(2).padStart(3)}`,
  );
}
