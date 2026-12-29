"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  adminRequestPasswordResetAction,
  adminSignInAction,
} from "@/lib/actions/admin";

export function AdminLoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);

    const formData = new FormData();
    formData.set("email", email);

    if (mode === "reset") {
      startTransition(async () => {
        const result = await adminRequestPasswordResetAction(formData);
        if (result.success) {
          setInfo(result.message);
        } else {
          setError(result.message);
        }
      });
      return;
    }

    formData.set("password", password);

    startTransition(async () => {
      const result = await adminSignInAction(formData);
      if (result.success) {
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="hero-wash flex min-h-screen flex-col items-center justify-center px-4 py-10"
    >
      <div className="flex w-full max-w-md flex-col gap-5 rounded-[32px] border-2 border-[#111111] bg-white p-6 shadow-[0_8px_24px_rgba(17,17,17,0.08)] md:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-deep-charcoal text-sun-gold">
            <MaterialIcon
              name={mode === "login" ? "verified_user" : "lock_reset"}
              className="text-[28px]"
            />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
              {mode === "login" ? "Pajkom Admin" : "Mot de passe oublié"}
            </h1>
            <p className="mt-1 text-sm text-surface-variant-text">
              {mode === "login"
                ? "Connectez-vous avec votre compte administrateur Supabase."
                : "Recevez un lien pour définir un nouveau mot de passe."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-email"
              className="text-sm font-medium text-[#111111]"
            >
              Adresse e-mail
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="bonjour@pajkom.com"
              className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] placeholder:text-muted-gray focus:border-deep-charcoal focus:bg-white"
            />
          </div>

          {mode === "login" ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="admin-password"
                  className="text-sm font-medium text-[#111111]"
                >
                  Mot de passe
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("reset");
                    setError(null);
                    setInfo(null);
                  }}
                  className="text-xs font-semibold text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
                >
                  Mot de passe oublié ?
                </button>
              </div>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] focus:border-deep-charcoal focus:bg-white"
              />
            </div>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="rounded-2xl border border-flag-red/30 bg-flag-red/5 px-4 py-2.5 text-sm font-medium text-flag-red"
            >
              {error}
            </p>
          ) : null}

          {info ? (
            <p
              role="status"
              className="rounded-2xl bg-sun-gold-soft px-4 py-3 text-sm font-medium text-charcoal-deep"
            >
              {info}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sun-gold text-base font-semibold text-charcoal-deep transition-transform hover:scale-[1.01] disabled:opacity-60"
          >
            {isPending ? (
              <>
                <MaterialIcon
                  name="progress_activity"
                  className="animate-spin text-[20px]"
                />
                <span>
                  {mode === "login" ? "Connexion..." : "Envoi en cours..."}
                </span>
              </>
            ) : (
              <span>
                {mode === "login"
                  ? "Se connecter"
                  : "Envoyer le lien de réinitialisation"}
              </span>
            )}
          </button>

          {mode === "reset" ? (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setInfo(null);
              }}
              className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-surface-variant-text hover:text-[#111111]"
            >
              Retour à la connexion
            </button>
          ) : null}
        </form>

        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center gap-1.5 text-sm font-medium text-surface-variant-text hover:text-[#111111]"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          <span>Retour à l&apos;annuaire</span>
        </Link>
      </div>
    </main>
  );
}
