import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { MotionProvider } from "@/components/shared/MotionProvider";
import "./globals.css";

// Corpo e interface
const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

// Títulos (h1/h2) — a voz da marca
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

// Dados: códigos, horários, status
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://chegouentrega.com.br"),
  title: "Chegou Entrega - Sistema de Gerenciamento de Entregas",
  description: "Sistema completo de gerenciamento de entregas em condomínios com suporte para administradores e moradores. Rastreie, confirme e gerencie suas entregas com facilidade.",
  keywords: ["entrega", "condomínio", "gerenciamento", "rastreamento", "QR code"],
  authors: [{ name: "Chegou Entrega", url: "https://chegouentrega.com.br" }],
  creator: "Chegou Entrega",
  publisher: "Chegou Entrega",

  // Open Graph
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://chegouentrega.com.br",
    siteName: "Chegou Entrega",
    title: "Chegou Entrega - Sistema de Gerenciamento de Entregas",
    description: "Sistema completo de gerenciamento de entregas em condomínios",
    images: [
      {
        url: "/logo.webp",
        width: 600,
        height: 220,
        alt: "Chegou Entrega",
        type: "image/webp",
      },
    ],
  },

  // Twitter
  twitter: {
    card: "summary_large_image",
    site: "@chegouEntrega",
    creator: "@chegouEntrega",
    title: "Chegou Entrega - Sistema de Gerenciamento de Entregas",
    description: "Sistema completo de gerenciamento de entregas em condomínios",
    images: ["/logo.webp"],
  },

  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Chegou Entrega",
  },
  formatDetection: {
    telephone: false,
  },
  icons: [
    {
      rel: "icon",
      url: "/favicon.ico",
    },
    {
      rel: "apple-touch-icon",
      url: "/icon-192x192.png",
      sizes: "192x192",
    },
    {
      rel: "apple-touch-icon",
      url: "/icon-512x512.png",
      sizes: "512x512",
    },
  ],
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
  alternates: {
    canonical: "https://chegouentrega.com.br",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${display.variable} ${mono.variable}`}>
      <body className={inter.className}>
        {/* Sem JavaScript o conteúdo revelado ao rolar precisa aparecer mesmo assim */}
        <noscript>
          <style>{`.ce-reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>

        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Pular para o conteúdo principal
        </a>

        <MotionProvider>
          <main id="main-content" role="main">
            {children}
          </main>
        </MotionProvider>
      </body>
    </html>
  );
}
