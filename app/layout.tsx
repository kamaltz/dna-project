import "./style.css";
export const metadata = {
  title: "DNA Projects — Dena Kamal",
  description: "Portofolio desain, pengembangan web dan layanan IT Dena Kamal.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
