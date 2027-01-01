import { connection } from "next/server";
import { getServices } from "../lib/store";
import Catalog from "./catalog";

export const metadata = {
  title: "Katalog jasa · DNA Projects",
  description:
    "Temukan layanan desain, pengembangan web, dukungan TI, dan mentoring. Sesuaikan dengan budget dan diskusikan kebutuhan Anda melalui WhatsApp.",
};

export default async function Services() {
  await connection();
  return (
    <Catalog
      services={(await getServices()).filter((item) => item.published)}
    />
  );
}
