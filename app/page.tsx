import { connection } from "next/server";
import Home from "./home";
import { Process, ProjectQuestions } from "./chapters";
import { getSection, getWorks } from "./lib/store";

function excerpt(text: string) {
  if (text.length <= 340) return text;
  const sample = text.slice(0, 337);
  const end = sample.lastIndexOf(". ");
  return end > 160
    ? sample.slice(0, end + 1)
    : sample.replace(/\s+\S*$/, "") + "…";
}

export default async function Page() {
  await connection();
  const [works, about, contact] = await Promise.all([
    getWorks(),
    getSection("about"),
    getSection("contact"),
  ]);
  return (
    <Home
      processSection={<Process />}
      questions={<ProjectQuestions />}
      works={works
        .filter((work) => work.published)
        .map(
          ({
            id,
            name,
            category,
            summary,
            image,
            approach,
            details,
            tags,
          }) => ({
            tags,
            id,
            name,
            category,
            summary,
            image,
            note: excerpt(approach?.trim() || details?.trim() || ""),
          }),
        )}
      sections={{ about, contact }}
    />
  );
}
