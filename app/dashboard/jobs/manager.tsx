"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { rp } from "../../lib/services";
import { Icon } from "../../ui";
import { saveJob } from "./actions";
import {
  formatDate,
  invoiceNumber,
  maxPrice,
  payment,
  payments,
  stages,
  type Job,
} from "./model";

function JobEditor({
  job,
  today,
  close,
}: {
  job: Job | null;
  today: string;
  close: (saved: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [paymentStatus, setPayment] = useState(
    job ? payment(job) : payments[0],
  );
  const [price, setPrice] = useState(job?.price ?? 0);
  const [partial, setPartial] = useState(
    job && job.paid < job.price ? job.paid : 0,
  );
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      className="job-modal"
      ref={ref}
      aria-labelledby="job-heading"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) close(false);
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setError("");
          start(async () => {
            const message = await saveJob(data);
            if (message) setError(message);
            else close(true);
          });
        }}
      >
        <input type="hidden" name="id" value={job?.id ?? 0} />
        <input type="hidden" name="revision" value={job?.revision ?? 0} />
        <div className="job-line">
          <h2 id="job-heading">{job ? "Edit job" : "Tambah job"}</h2>
          {job && <span>{invoiceNumber(job.id)}</span>}
        </div>
        <fieldset disabled={pending}>
          <label>
            Judul job
            <input
              name="title"
              required
              maxLength={100}
              defaultValue={job?.title}
              placeholder="Nama proyek"
            />
          </label>
          <label>
            Klien
            <input
              name="client"
              required
              maxLength={100}
              defaultValue={job?.client}
              placeholder="Nama atau perusahaan"
            />
          </label>
          <label className="job-wide">
            Deskripsi pekerjaan
            <textarea
              name="description"
              rows={3}
              maxLength={3000}
              required
              defaultValue={job?.description}
              placeholder="Cakupan dan hasil kerja yang akan tercantum di invoice"
            />
          </label>
          <label>
            Estimasi waktu
            <input
              name="estimate"
              required
              maxLength={60}
              defaultValue={job?.estimate}
              placeholder="Misalnya 5 hari kerja"
            />
          </label>
          <label>
            Deadline
            <input
              name="deadline"
              type="date"
              required
              defaultValue={job?.deadline}
            />
          </label>
          <label>
            Status pekerjaan
            <select name="status" defaultValue={job?.status}>
              {stages.map((stage) => (
                <option key={stage}>{stage}</option>
              ))}
            </select>
          </label>
          <label>
            Tanggal invoice
            <input
              type="date"
              name="issued"
              required
              defaultValue={job?.issued ?? today}
            />
          </label>
          <label>
            Harga job (Rp)
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={maxPrice}
              name="price"
              required
              defaultValue={job?.price}
              onChange={(event) => setPrice(Number(event.target.value))}
            />
          </label>
          <label>
            Status pembayaran
            <select
              name="payment"
              value={paymentStatus}
              onChange={(event) => setPayment(event.target.value)}
            >
              {payments.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          {paymentStatus === "Sebagian" && (
            <label className="job-wide">
              Sudah dibayar (Rp)
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={Math.max(0, price - 1)}
                name="paid"
                required
                value={partial || ""}
                onChange={(event) => setPartial(Number(event.target.value))}
              />
            </label>
          )}
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <div className="job-line job-footer">
          <strong>
            Sisa tagihan{" "}
            {rp(
              paymentStatus === "Lunas"
                ? 0
                : Math.max(
                    0,
                    price - (paymentStatus === "Sebagian" ? partial : 0),
                  ),
            )}
          </strong>
          <div>
            <button
              type="button"
              disabled={pending}
              className="text-action"
              onClick={() => close(false)}
            >
              Batal
            </button>
            <button className="cta" disabled={pending}>
              {pending ? "Menyimpan…" : "Simpan job"}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}

export default function JobManager({
  jobs,
  today,
}: {
  jobs: Job[];
  today: string;
}) {
  const [editor, setEditor] = useState<Job | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("");
  const [bill, setBill] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const current = jobs.filter((job) => job.status !== "Dibatalkan");
  const ongoing = current.filter((job) => job.status !== "Selesai");
  const overdue = new Set(ongoing.filter((job) => job.deadline < today));
  const visible = jobs.filter(
    (job) =>
      (!stage || job.status === stage) &&
      (!bill || payment(job) === bill) &&
      [job.client, job.title, invoiceNumber(job.id)].some((text) =>
        text.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );
  function clear() {
    setQuery("");
    setStage("");
    setBill("");
  }
  function open(job: Job | "new") {
    setNotice("");
    setEditor(job);
  }
  async function download(job: Job) {
    setBusy(job.id);
    setNotice("");
    try {
      const { downloadInvoice } = await import("./invoice");
      downloadInvoice(job);
    } catch {
      setNotice("Invoice gagal dibuat. Coba unduh kembali.");
    } finally {
      setBusy(null);
    }
  }
  return (
    <>
      <div className="dashboard-heading">
        <h1>
          Job &amp; invoice<span>.</span>
        </h1>
        <button className="cta" onClick={() => open("new")}>
          + Tambah job
        </button>
      </div>
      <div className="job-stats">
        <div>
          <span>Job aktif</span>
          <strong>{ongoing.length}</strong>
          <small>{overdue.size} lewat deadline</small>
        </div>
        <div>
          <span>Pembayaran masuk</span>
          <strong>{rp(current.reduce((n, j) => n + j.paid, 0))}</strong>
          <small>
            {current.filter((j) => j.price === j.paid).length} job lunas
          </small>
        </div>
        <div>
          <span>Sisa tagihan</span>
          <strong>
            {rp(current.reduce((n, j) => n + j.price - j.paid, 0))}
          </strong>
          <small>
            {current.filter((j) => j.price !== j.paid).length} job belum lunas
          </small>
        </div>
      </div>
      {current.length !== jobs.length && (
        <p className="job-caption">
          Ringkasan tidak mencakup job yang dibatalkan.
        </p>
      )}
      <div className="job-filters">
        <input
          type="search"
          aria-label="Cari job"
          placeholder="Cari job, klien, atau nomor invoice"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Filter pekerjaan"
          value={stage}
          onChange={(e) => setStage(e.target.value)}
        >
          <option value="">Semua pekerjaan</option>
          {stages.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Filter pembayaran"
          value={bill}
          onChange={(e) => setBill(e.target.value)}
        >
          <option value="">Semua pembayaran</option>
          {payments.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {notice && <p role="status">{notice}</p>}
      <div className="job-list">
        {visible.map((job) => (
          <article key={job.id}>
            <div className="job-name">
              <small>
                {invoiceNumber(job.id)} · {job.client}
              </small>
              <h2>{job.title}</h2>
              <details>
                <summary>Deskripsi</summary>
                <p>{job.description}</p>
              </details>
            </div>
            <div>
              <small>Deadline · {job.estimate}</small>
              <strong className={overdue.has(job) ? "late" : ""}>
                {formatDate(job.deadline)}
                {overdue.has(job) && " · Terlambat"}
              </strong>
              <span className="job-tag" data-value={job.status}>
                {job.status}
              </span>
            </div>
            <div>
              <small>Harga job</small>
              <strong>{rp(job.price)}</strong>
              <span className="job-tag" data-value={payment(job)}>
                {payment(job)}
              </span>
              {payment(job) === "Sebagian" && (
                <small>Sisa {rp(job.price - job.paid)}</small>
              )}
            </div>
            <div className="job-actions">
              <button className="secondary-action" onClick={() => open(job)}>
                Edit job
              </button>
              {job.status !== "Dibatalkan" && (
                <button
                  type="button"
                  className="cta"
                  disabled={busy !== null}
                  onClick={() => download(job)}
                >
                  <Icon name="down" size={16} />
                  {busy === job.id ? "Menyiapkan…" : "Invoice PDF"}
                </button>
              )}
            </div>
          </article>
        ))}
        {!visible.length && (
          <div className="jobs-empty">
            <h2>
              {jobs.length ? "Tidak ada job yang cocok" : "Belum ada job"}
            </h2>
            {jobs.length ? (
              <button className="text-action" onClick={clear}>
                Reset filter
              </button>
            ) : (
              <p>
                Tambahkan job pertama untuk memantau deadline, mencatat
                pembayaran, dan membuat invoice PDF.
              </p>
            )}
          </div>
        )}
      </div>
      {editor && (
        <JobEditor
          job={editor === "new" ? null : editor}
          today={today}
          close={(saved) => {
            setEditor(null);
            if (saved) {
              clear();
              setNotice("Job tersimpan.");
            }
          }}
        />
      )}
    </>
  );
}
