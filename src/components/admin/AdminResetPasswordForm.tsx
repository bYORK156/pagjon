"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { createClient } from "@/lib/supabase/client";

interface AdminResetPasswordFormProps {
  initialError?: string | null;
}

export function AdminResetPasswordForm({
  initialError = null,
}: AdminResetPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checkingSession, setCheckingSession] = useState(!initialError);
  const [hasSession, setHasSession] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(initialError);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (initialError) return;

    let cancelled = false;
    const supabase = createClient();

    async function hydrateRecoverySession() {
      try {
        // Support implicit-flow links sent directly from Supabase Dashboard (#access_token=...&type=recovery)
        const rawHash = window.location.hash.replace(/^#/, "");
        if (rawHash) {
          const hashParams = new URLSearchParams(rawHash);
          const hashError = hashParams.get("error_description");
          if (hashError) {
            if (!cancelled) {
              setError(
                "Le lien de réinitialisation est invalide ou expiré. Demandez un nouveau lien.",
              );
              setCheckingSession(false);
            }
            return;
          }

          const accessToken = hashParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token");
          if (accessToken && refreshToken) {
            const { data, error: sessionError } =
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });
            // Remove tokens from URL bar after consuming them
            window.history.replaceState(
              null,
              "",
              window.location.pathname + window.location.search,
            );
            if (!cancelled) {
              if (sessionError || !data.user) {
                setError(
                  "Ce lien de réinitialisation a expiré. Demandez un nouveau lien depuis /admin.",
                );
              } else {
                setHasSession(true);
                setUserEmail(data.user.email ?? null);
              }
              setCheckingSession(false);
            }
            return;
          }
        }

        // Otherwise check existing cookie session (from /auth/callback PKCE/OTP exchange)
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!cancelled) {
          if (user) {
            setHasSession(true);
            setUserEmail(user.email ?? null);
          } else {
            setError(
              "Aucune session de réinitialisation active. Cliquez sur le lien reçu par e-mail ou demandez un nouveau lien.",
            );
          }
          setCheckingSession(false);
        }
      } catch {
        if (!cancelled) {
          setError(
            "Impossible de vérifier le lien de réinitialisation. Merci de réessayer.",
          );
          setCheckingSession(false);
        }
      }
    }

    void hydrateRecoverySession();

    return () => {
      cancelled = true;
    };
  }, [initialError]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    startTransition(async () => {
      try {
        const supabase = createClient();
        const { data, error: updateError } = await supabase.auth.updateUser({
          password,
        });

        if (updateError) {
          setError(
            updateError.message ||
              "Impossible de mettre à jour le mot de passe.",
          );
          return;
        }

        const isAdmin = data.user?.app_metadata?.role === "admin";
        if (isAdmin) {
          setSuccess(
            "Mot de passe mis à jour ! Redirection vers le tableau de bord...",
          );
          setTimeout(() => {
            router.push("/admin");
            router.refresh();
          }, 900);
        } else {
          setSuccess(
            "Mot de passe mis à jour ! Note : votre compte n'a pas encore le rôle 'admin' dans app_metadata Supabase.",
          );
        }
      } catch {
        setError("Erreur réseau lors de la mise à jour du mot de passe.");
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
            <MaterialIcon name="lock_reset" className="text-[28px]" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
              Nouveau mot de passe
            </h1>
            <p className="mt-1 text-sm text-surface-variant-text">
              {userEmail
                ? `Compte : ${userEmail}`
                : "Définissez un nouveau mot de passe pour votre compte administrateur."}
            </p>
          </div>
        </div>

        {checkingSession ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm font-medium text-surface-variant-text">
            <MaterialIcon
              name="progress_activity"
              className="animate-spin text-[20px]"
            />
            <span>Vérification du lien...</span>
          </div>
        ) : hasSession && !success ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-password"
                className="text-sm font-medium text-[#111111]"
              >
                Nouveau mot de passe (min. 8 caractères)
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] focus:border-deep-charcoal focus:bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="confirm-password"
                className="text-sm font-medium text-[#111111]"
              >
                Confirmer le mot de passe
              </label>
              <input
                id="confirm-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] focus:border-deep-charcoal focus:bg-white"
              />
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-2xl border border-flag-red/30 bg-flag-red/5 px-4 py-2.5 text-sm font-medium text-flag-red"
              >
                {error}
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
                  <span>Enregistrement...</span>
                </>
              ) : (
                <span>Enregistrer le mot de passe</span>
              )}
            </button>
          </form>
        ) : null}

        {!hasSession && !checkingSession && error ? (
          <p
            role="alert"
            className="rounded-2xl border border-flag-red/30 bg-flag-red/5 px-4 py-3 text-sm font-medium text-flag-red"
          >
            {error}
          </p>
        ) : null}

        {success ? (
          <p
            role="status"
            className="rounded-2xl bg-sun-gold-soft px-4 py-3 text-sm font-semibold text-charcoal-deep"
          >
            {success}
          </p>
        ) : null}

        <Link
          href="/admin"
          className="inline-flex min-h-12 items-center justify-center gap-1.5 text-sm font-medium text-surface-variant-text hover:text-[#111111]"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          <span>Retour à la connexion admin</span>
        </Link>
      </div>
    </main>
  );
}
