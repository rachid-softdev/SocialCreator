import type { Metadata } from "next";
import { CGUConsentForm } from "@/components/auth/cgu-consent-form";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LegalDocument } from "../legal-document";

export const metadata: Metadata = {
  title: "Terms of Use",
  alternates: { canonical: "/terms-of-use" },
};

export default async function Page() {
  const session = await auth();
  let needsConsent = false;

  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { cguAccepted: true },
    });
    needsConsent = !user?.cguAccepted;
  }

  return (
    <>
      {needsConsent ? (
        <section className="min-h-screen bg-canvas flex items-center justify-center p-8">
          <div className="w-full max-w-2xl">
            <div className="text-center mb-8">
              <h1 className="text-display-md font-display text-ink mb-2">
                Accept Terms to Continue
              </h1>
              <p className="text-body text-muted">
                Please review and accept our Terms of Use to use SocialCreator.
              </p>
            </div>

            <div className="bg-surface-card border border-hairline-strong rounded-xl p-6">
              <CGUConsentForm />
            </div>
          </div>
        </section>
      ) : null}
      <LegalDocument doc="terms-of-use" locale="en" />
    </>
  );
}
