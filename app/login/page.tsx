import { redirect } from "next/navigation";
import { configured, hasActivationCode, isAdmin } from "../lib/auth";
import { Header, Icon } from "../ui";
import LoginForm from "./form";

export const metadata = {
  title: "Login admin · DNA Projects",
  robots: { index: false },
};

export default async function Login() {
  if (await isAdmin()) redirect("/dashboard");
  const ready = await configured();
  return (
    <>
      <Header section="login" />
      <main className="login-page">
        <section className="sheet login-box">
          <span className="service-icon">
            <Icon name="lock" size={24} />
          </span>
          <h1>
            {ready ? "Login admin" : "Aktivasi admin"}
            <span>.</span>
          </h1>
          <p>
            {ready
              ? "Kelola konten situs DNA Projects."
              : "Buat kata sandi untuk mengelola konten situs."}
          </p>
          {ready || (await hasActivationCode()) ? (
            <LoginForm setup={!ready} />
          ) : (
            <p className="notice">
              Akun belum disiapkan. Pemilik situs perlu menjalankan{" "}
              <code>npm run admin:setup</code> di terminal proyek untuk membuat
              kata sandi.
            </p>
          )}
          <a href="/jasa" className="quiet">
            <Icon name="left" size={16} />
            Kembali ke katalog
          </a>
        </section>
      </main>
    </>
  );
}
