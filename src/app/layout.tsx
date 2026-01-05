import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Chegou Entrega - Sistema de Gerenciamento de Entregas",
  description: "Sistema completo de gerenciamento de entregas em condomínios",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="absolute -top-full left-0 z-50 bg-blue-600 text-white px-4 py-2 text-sm font-bold focus:top-0 transition-all"
        >
          Pular para o conteúdo principal
        </a>

        <main id="main-content" role="main">
          {children}
        </main>
      </body>
    </html>
  );
}
