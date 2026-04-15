import type { Metadata } from "next";
import "./globals.css";
import { BottomNav } from "@/components/layout/BottomNav";

export const metadata: Metadata = {
  title: "Galactic Rift — Guerre de Cartes Galactique",
  description:
    "Jeu de cartes stratégique de combats galactiques. Planifiez secrètement vos ordres, contrôlez 3 théâtres de guerre, et dominez la galaxie.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--bg-deep)] text-[var(--text-primary)]">
        <div className="starfield" aria-hidden="true" />
        <main className="flex-1 relative z-10 pb-safe">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
