import type { Metadata } from "next";
import { AdminResetPasswordForm } from "@/components/admin/AdminResetPasswordForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Réinitialiser le mot de passe — Administration",
  description: "Définir un nouveau mot de passe administrateur Pajkom.",
  robots: { index: false, follow: false },
};

interface ResetPasswordPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const initialError =
    params.error === "invalid_link"
      ? "Ce lien de réinitialisation est invalide ou a expiré. Demandez un nouveau lien depuis la page /admin."
      : null;

  return <AdminResetPasswordForm initialError={initialError} />;
}
