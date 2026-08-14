import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HouseView from "@/houses/HouseView";
import { getHouseById, houses } from "@solar-microgrid/shared";

export function generateStaticParams() {
  return houses.map((house) => ({ houseId: house.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/houses/[houseId]">): Promise<Metadata> {
  const { houseId } = await params;
  const house = getHouseById(houseId);
  return { title: house ? `${house.ownerName} · Microgrid Solar` : "House not found" };
}

export default async function HousePage({ params }: PageProps<"/houses/[houseId]">) {
  const { houseId } = await params;
  const house = getHouseById(houseId);

  if (!house) notFound();

  return <HouseView key={house.id} house={house} />;
}
