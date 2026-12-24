"use client";
import { useActionState } from "react";
import { activate, login } from "../actions";
import { Icon } from "../ui";

export default function LoginForm({ setup }: { setup: boolean }) {
  const [error, action, pending] = useActionState(setup ? activate : login, "");
  return (
    <form action={action}>
      {setup && (
        <label>
          Kode aktivasi
          <input
            name="code"
            required
            type="password"
            autoComplete="one-time-code"
            maxLength={64}
          />
          <span className="field-note">
            Gunakan kode sekali pakai dari pemilik situs.
          </span>
        </label>
      )}
      <label>
        {setup ? "Kata sandi baru" : "Kata sandi"}
        <input
          name="password"
          type="password"
          maxLength={128}
          minLength={setup ? 12 : undefined}
          autoComplete={setup ? "new-password" : "current-password"}
          required
        />
        {setup && <span className="field-note">Minimal 12 karakter.</span>}
      </label>
      {setup && (
        <label>
          Konfirmasi kata sandi
          <input
            name="confirm"
            required
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
          />
        </label>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="cta" disabled={pending}>
        {pending ? "Memeriksa…" : setup ? "Aktifkan dan masuk" : "Masuk"}
        <Icon name="right" />
      </button>
    </form>
  );
}
