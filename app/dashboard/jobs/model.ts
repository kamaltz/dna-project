export const stages = [
  "Menunggu",
  "Dikerjakan",
  "Revisi",
  "Selesai",
  "Dibatalkan",
];
export const payments = ["Belum dibayar", "Sebagian", "Lunas"];
export const maxPrice = 999_999_999_999;

export type Job = {
  id: number;
  revision: number;
  title: string;
  client: string;
  description: string;
  price: number;
  paid: number;
  status: string;
  estimate: string;
  deadline: string;
  issued: string;
};

export const invoiceNumber = (id: number) =>
  "INV-DNA-" + String(id).padStart(5, "0");
export const payment = ({ paid, price }: Job) =>
  paid === price ? "Lunas" : paid ? "Sebagian" : "Belum dibayar";
export const formatDate = (date: string) =>
  new Date(date + "T00:00:00Z").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const today = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
