import Link from "next/link";
import { logout } from "../actions";
import { requireAdmin } from "../lib/auth";
import { getSection, getServices, getWorks } from "../lib/store";
import { Brand, Icon } from "../ui";
import Editor from "./editor";

export const metadata = {
  title: "Dashboard · DNA Projects",
  robots: { index: false },
};

export default async function Dashboard() {
  await requireAdmin();
  const [services, works, about, contact] = await Promise.all([
    getServices(),
    getWorks(),
    getSection("about"),
    getSection("contact"),
  ]);
  return (
    <>
      <header className="site-header">
        <div className="wrap bar">
          <Brand />
          <div className="bar-actions">
            <Link className="quiet" href="/jasa">
              Katalog <Icon name="upRight" size={15} />
            </Link>
            <form action={logout}>
              <button className="secondary-action">Keluar</button>
            </form>
          </div>
        </div>
      </header>
      <main className="wrap portal dashboard">
        <span className="eyebrow">Admin dashboard</span>
        <div className="dashboard-heading">
          <h1>
            Kelola konten<span>.</span>
          </h1>
          <Link className="cta" href="/dashboard/jobs">
            Job &amp; invoice <Icon name="upRight" size={18} />
          </Link>
        </div>
        <Editor
          services={services}
          works={works}
          sections={{
            about,
            contact,
          }}
        />
      </main>
    </>
  );
}
