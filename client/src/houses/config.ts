import type { HouseConfig } from "./types";

export const houses: HouseConfig[] = [
  {
    id: "musa",
    houseNumber: "House 001",
    ownerName: "Alhaji Musa's house",
    location: "Kazaure",
    spec: {
      inverter: "1.5 kVA / 24 V",
      array: 1000, // 4 x 250 W panels
      batteryWh: 2640, // 220 Ah @ 12 V
      cutoffSoc: 20,
      resetSoc: 30,
    },
    rooms: [
      {
        room: "Parlour",
        circuit: "C1",
        appliances: [
          { id: "p-lights", name: "Ceiling lights", w: 40 },
          { id: "p-fan", name: "Ceiling fan", w: 75 },
          { id: "p-tv", name: '43" TV', w: 85 },
          { id: "p-dec", name: "Decoder", w: 25 },
        ],
      },
      {
        room: "Bedroom",
        circuit: "C2",
        appliances: [
          { id: "b-bulb", name: "Bulb", w: 10 },
          { id: "b-fan", name: "Standing fan", w: 60 },
          { id: "b-ac", name: "1 HP AC", w: 750 },
        ],
      },
      {
        room: "Kitchen",
        circuit: "C3",
        appliances: [
          { id: "k-fridge", name: "Fridge", w: 150 },
          { id: "k-freezer", name: "Chest freezer", w: 200 },
          { id: "k-blender", name: "Blender", w: 400 },
        ],
      },
      {
        room: "Outside",
        circuit: "C4",
        appliances: [
          { id: "o-sec", name: "Security lights", w: 30 },
          { id: "o-pump", name: "Water pump", w: 750 },
        ],
      },
    ],
    initialOn: ["k-fridge", "o-sec"],
    initialSoc: 74,
    initialHour: 9.5,
  },
  {
    id: "amina",
    houseNumber: "House 002",
    ownerName: "Hajiya Amina's house",
    location: "Kazaure",
    spec: {
      inverter: "1 kVA / 12 V",
      array: 600, // 2 x 300 W panels
      batteryWh: 1320, // 110 Ah @ 12 V
      cutoffSoc: 25,
      resetSoc: 35,
    },
    rooms: [
      {
        room: "Parlour",
        circuit: "C1",
        appliances: [
          { id: "p-lights", name: "Ceiling lights", w: 30 },
          { id: "p-fan", name: "Ceiling fan", w: 75 },
          { id: "p-tv", name: '32" TV', w: 60 },
        ],
      },
      {
        room: "Bedroom",
        circuit: "C2",
        appliances: [
          { id: "b-bulb", name: "Bulb", w: 10 },
          { id: "b-fan", name: "Standing fan", w: 60 },
        ],
      },
      {
        room: "Shop front",
        circuit: "C3",
        appliances: [
          { id: "s-freezer", name: "Chest freezer", w: 200 },
          { id: "s-lights", name: "Display lights", w: 20 },
          { id: "s-charger", name: "Phone charging point", w: 15 },
        ],
      },
    ],
    initialOn: ["s-freezer"],
    initialSoc: 58,
    initialHour: 12,
  },
  {
    id: "ibrahim",
    houseNumber: "House 003",
    ownerName: "Malam Ibrahim's house",
    location: "Roni",
    spec: {
      inverter: "2 kVA / 24 V",
      array: 1400, // panels + a rooftop extension
      batteryWh: 4200, // 350 Ah @ 12 V, 2 batteries
      cutoffSoc: 20,
      resetSoc: 30,
    },
    rooms: [
      {
        room: "Parlour",
        circuit: "C1",
        appliances: [
          { id: "p-lights", name: "Ceiling lights", w: 40 },
          { id: "p-fan", name: "Ceiling fan", w: 75 },
          { id: "p-tv", name: '50" TV', w: 110 },
          { id: "p-dec", name: "Decoder", w: 25 },
        ],
      },
      {
        room: "Master bedroom",
        circuit: "C2",
        appliances: [
          { id: "mb-bulb", name: "Bulb", w: 10 },
          { id: "mb-ac", name: "1.5 HP AC", w: 1100 },
          { id: "mb-fan", name: "Standing fan", w: 60 },
        ],
      },
      {
        room: "Kitchen",
        circuit: "C3",
        appliances: [
          { id: "k-fridge", name: "Fridge", w: 150 },
          { id: "k-blender", name: "Blender", w: 400 },
        ],
      },
      {
        room: "Outside",
        circuit: "C4",
        appliances: [
          { id: "o-sec", name: "Security lights", w: 30 },
          { id: "o-pump", name: "Water pump", w: 750 },
          { id: "o-gate", name: "Gate motor", w: 200 },
        ],
      },
    ],
    initialOn: ["k-fridge", "o-sec", "p-dec"],
    initialSoc: 88,
    initialHour: 18,
  },
];

export function getHouseById(id: string): HouseConfig | undefined {
  return houses.find((house) => house.id === id);
}
