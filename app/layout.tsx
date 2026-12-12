import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Monster Client - Cosméticos & Download",
  description: "Painel oficial de cosméticos do Monster Client 1.8.9",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
