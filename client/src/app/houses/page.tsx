import type { Metadata } from "next";
import HouseList from "@/houses/HouseList";
import { houses } from "@/houses/config";

export const metadata: Metadata = {
  title: "Houses · Microgrid Solar",
};

export default function HousesPage() {
  return <HouseList houses={houses} />;
}
