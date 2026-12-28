import "./style.css";
import "./showcase.css";
import localFont from "next/font/local";

const geist = localFont({
  src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  weight: "100 900",
  display: "swap",
});
export const metadata = {
  title: "DNA Project",
  description: "Portofolio desain, pengembangan web dan layanan IT DNA Project.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={geist.className}>{children}</body>
    </html>
  );
}
