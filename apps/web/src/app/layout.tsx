import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShieldStack VaaS — Automated VAPT for Fintech",
  description: "Multi-tenant vulnerability assessment platform for African fintech startups",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
