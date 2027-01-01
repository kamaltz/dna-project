import "./style.css";
import "./showcase.css";
import localFont from "next/font/local";

const geist = localFont({
  src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  weight: "100 900",
  display: "swap",
});
export const metadata = {
  title: "DNA Projects — Dena Kamal D. | IT Generalist",
  description: "Portofolio Dena Kamal D., IT Generalist di Garut yang mengembangkan aplikasi web dan mobile, merancang antarmuka, serta menangani jaringan dan dukungan TI.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={geist.className}>{children}</body>
    </html>
  );
}
