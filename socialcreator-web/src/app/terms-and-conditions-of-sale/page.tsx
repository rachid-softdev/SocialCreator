import type { Metadata } from "next";
import { LegalDocument } from "../legal-document";

export const metadata: Metadata = {
  title: "Terms and Conditions of Sale",
  alternates: { canonical: "/terms-and-conditions-of-sale" },
};

export default function Page() {
  return <LegalDocument doc="terms-and-conditions-of-sale" locale="en" />;
}
