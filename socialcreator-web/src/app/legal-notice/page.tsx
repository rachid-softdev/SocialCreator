import type { Metadata } from "next";
import { LegalDocument } from "../legal-document";

export const metadata: Metadata = {
  title: "Legal Notice",
  alternates: { canonical: "/legal-notice" },
};

export default function Page() {
  return <LegalDocument doc="legal-notice" locale="en" />;
}
