import { connection } from "next/server";
import Home from "./home";
import { getSection, getWorks } from "./lib/store";

export default async function Page() {
  await connection();
  return (
    <Home
      works={getWorks().filter((work) => work.published)}
      sections={{ about: getSection("about"), contact: getSection("contact") }}
    />
  );
}
