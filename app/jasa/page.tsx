import { connection } from "next/server";
import { getServices } from "../lib/store";
import Catalog from "./catalog";

export const metadata = { title: "Katalog jasa · DNA Projects" };

export default async function Services() {
  await connection();
  return (
    <Catalog
      services={(await getServices()).filter((item) => item.published)}
    />
  );
}
