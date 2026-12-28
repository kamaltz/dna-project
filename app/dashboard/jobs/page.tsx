import Link from "next/link";
import { logout } from "../../actions";
import { requireAdmin } from "../../lib/auth";
import { database } from "../../lib/database.mjs";
import { Brand } from "../../ui";
import { today, type Job } from "./model";
import JobManager from "./manager";
import "./jobs.css";

export const metadata = {
  title: "Job & invoice · DNA Projects",
  robots: { index: false },
};

export default async function Jobs() {
  await requireAdmin();
  const jobs = (
    await database()
      .prepare("SELECT * FROM jobs ORDER BY deadline, id DESC")
      .all()
  ).map((row) => ({ ...row })) as Job[];
  return (
    <>
      <header className="site-header">
        <div className="wrap bar">
          <Brand />
          <div className="bar-actions">
            <Link className="quiet" href="/dashboard">
              Konten
            </Link>
            <form action={logout}>
              <button className="secondary-action">Keluar</button>
            </form>
          </div>
        </div>
      </header>
      <main className="wrap portal job-studio">
        <span className="eyebrow">Admin dashboard</span>
        <JobManager jobs={jobs} today={today()} />
      </main>
    </>
  );
}
