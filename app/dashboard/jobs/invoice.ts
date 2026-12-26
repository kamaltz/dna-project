import { rp } from "../../lib/services";
import { whatsappUrl } from "../../whatsapp";
import { type Job, formatDate, invoiceNumber, payment } from "./model";

// A4 in points. Keep every stream ASCII so string offsets equal PDF byte offsets.
const width = 595,
  height = 842;
const ink = "0.04 0.09 0.22",
  blue = "0.12 0.29 0.95",
  muted = "0.3 0.37 0.49",
  light = "0.93 0.95 1";

function buildPdf(pages: string[]) {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count " +
      pages.length +
      " /Kids [" +
      pages.map((_, i) => 5 + i * 2 + " 0 R").join(" ") +
      "] >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];
  pages.forEach((stream, index) => {
    objects.push(
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " +
        width +
        " " +
        height +
        "] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " +
        (index * 2 + 6) +
        " 0 R >>",
    );
    objects.push(
      "<< /Length " + stream.length + " >>\nstream\n" + stream + "endstream",
    );
  });
  let pdf = "%PDF-1.4\n";
  const xref = ["0000000000 65535 f "];
  objects.forEach((object, index) => {
    xref.push(String(pdf.length).padStart(10, "0") + " 00000 n ");
    pdf += index + 1 + " 0 obj\n" + object + "\nendobj\n";
  });
  const offset = pdf.length;
  pdf +=
    "xref\n0 " +
    xref.length +
    "\n" +
    xref.join("\n") +
    "\ntrailer\n<< /Size " +
    xref.length +
    " /Root 1 0 R >>\nstartxref\n" +
    offset +
    "\n%%EOF";
  return new Blob([pdf], { type: "application/pdf" });
}

// Use the browser's font fallback for lines outside the standard PDF font.
function unicodeLine(
  value: string,
  font: string,
  x: number,
  y: number,
  w: number,
  size: number,
  color: string,
) {
  const canvas = document.createElement("canvas");
  const h = size * 1.6;
  canvas.width = Math.ceil(w * 3);
  canvas.height = Math.ceil(h * 3);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(3, 3);
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle =
    "rgb(" +
    color
      .split(" ")
      .map((n) => Math.round(Number(n) * 255))
      .join(",") +
    ")";
  ctx.font = font;
  ctx.fillText(value, 1, size * 1.2);
  const bytes = atob(canvas.toDataURL("image/jpeg", 0.97).split(",")[1]);
  const hex = Array.from(bytes, (c) =>
    c.charCodeAt(0).toString(16).padStart(2, "0"),
  ).join("");
  return (
    "q " +
    w +
    " 0 0 " +
    h +
    " " +
    (x - 1) +
    " " +
    (height - y - size * 0.4) +
    " cm\nBI /W " +
    canvas.width +
    " /H " +
    canvas.height +
    " /CS /RGB /BPC 8 /F [/AHx /DCT] ID\n" +
    hex +
    ">\nEI\nQ\n"
  );
}

export function downloadInvoice(job: Job) {
  const measure = document.createElement("canvas").getContext("2d")!;
  const pages: string[] = [];
  const number = invoiceNumber(job.id);
  let stream = "",
    y = 0;
  const font = (size: number, bold: boolean) =>
    (bold ? "bold " : "") + size + "px Arial, sans-serif";
  function rect(x: number, top: number, w: number, h: number, color: string) {
    stream +=
      color +
      " rg " +
      x +
      " " +
      (height - top - h) +
      " " +
      w +
      " " +
      h +
      " re f\n";
  }
  function text(
    value: string,
    x: number,
    top: number,
    size = 11,
    color = ink,
    bold = false,
    right = false,
  ) {
    measure.font = font(size, bold);
    const w = measure.measureText(value).width;
    if (right) x -= w;
    if (/[^\x20-\x7e]/.test(value)) {
      stream += unicodeLine(value, measure.font, x, top, w + 3, size, color);
      return;
    }
    const escaped = value.replace(/[()\\]/g, "\\$&");
    stream +=
      color +
      " rg BT /" +
      (bold ? "F2" : "F1") +
      " " +
      size +
      " Tf " +
      x +
      " " +
      (height - top) +
      " Td (" +
      escaped +
      ") Tj ET\n";
  }
  function newPage() {
    if (stream) pages.push(stream);
    stream = "";
    rect(0, 0, width, 8, blue);
    text("DNA Projects", 44, 60, 20, blue, true);
    text("INVOICE", 551, 60, 28, ink, true, true);
    text("Desain, pengembangan web & IT", 44, 81, 10, muted);
    text(number, 551, 81, 11, muted, true, true);
    rect(44, 104, 507, 1, light);
    rect(44, 777, 507, 1, light);
    text("DNA Projects   /   " + number, 44, 804, 10, muted, true);
    text("Halaman " + (pages.length + 1), 551, 804, 10, muted, false, true);
    y = 135;
  }
  function space(points: number) {
    if (y + points > 754) newPage();
  }
  function paragraph(value: string, size: number, bold = false) {
    measure.font = font(size, bold);
    const fits = (line: string) => measure.measureText(line).width <= 500;
    function line(value: string) {
      space(size + 6);
      text(value, 44, y, size, ink, bold);
      y += size + 6;
    }
    for (const part of value.split(/\r?\n/)) {
      let current = "";
      for (const word of part.trim().split(/\s+/)) {
        const next = current ? current + " " + word : word;
        if (fits(next)) {
          current = next;
          continue;
        }
        if (current) line(current);
        current = "";
        for (const letter of word) {
          if (!fits(current + letter)) {
            line(current);
            current = "";
          }
          current += letter;
        }
      }
      line(current);
    }
  }
  newPage();
  text("DITAGIHKAN KEPADA", 44, y, 9, muted, true);
  y += 24;
  paragraph(job.client, 16, true);
  y += 12;
  text("Tanggal invoice", 44, y, 10, muted);
  text("Deadline proyek", 306, y, 10, muted);
  text(formatDate(job.issued), 44, y + 18, 12, ink, true);
  text(formatDate(job.deadline), 306, y + 18, 12, ink, true);
  y += 45;
  rect(44, y, 507, 1, light);
  y += 28;
  text("RINCIAN PEKERJAAN", 44, y, 9, blue, true);
  y += 24;
  paragraph(job.title, 15, true);
  y += 6;
  paragraph(job.description, 11);
  y += 9;
  space(60);
  paragraph("Estimasi waktu - " + job.estimate, 11, true);
  space(202);
  y += 16;
  rect(44, y, 507, 1, light);
  text("Harga job", 44, y + 28);
  text(rp(job.price), 551, y + 28, 12, ink, true, true);
  text("Sudah dibayar", 44, y + 52);
  text(rp(job.paid), 551, y + 52, 12, ink, true, true);
  rect(44, y + 70, 507, 52, light);
  text("Sisa tagihan", 60, y + 102, 14, blue, true);
  text(rp(job.price - job.paid), 535, y + 103, 18, blue, true, true);
  text("Status pembayaran - " + payment(job), 44, y + 148, 11, ink, true);
  const contact = whatsappUrl("");
  const phone = contact ? " +" + new URL(contact).pathname.slice(1) : "";
  text(
    job.price === job.paid
      ? "Terima kasih. Pembayaran telah lunas."
      : "Silakan hubungi DNA Projects melalui WhatsApp" +
          phone +
          " untuk pembayaran.",
    44,
    y + 169,
    10,
    muted,
  );
  pages.push(stream);

  const url = URL.createObjectURL(buildPdf(pages));
  const link = document.createElement("a");
  link.download = number + ".pdf";
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
