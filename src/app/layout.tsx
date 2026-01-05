import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://chegou-entrega.com"),
  title: "Chegou Entrega - Sistema de Gerenciamento de Entregas",
  description: "Sistema completo de gerenciamento de entregas em condomínios com suporte para administradores e moradores. Rastreie, confirme e gerencie suas entregas com facilidade.",
  keywords: ["entrega", "condomínio", "gerenciamento", "rastreamento", "QR code"],
  authors: [{ name: "Chegou Entrega", url: "https://chegou-entrega.com" }],
  creator: "Chegou Entrega",
  publisher: "Chegou Entrega",

  // Open Graph
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://chegou-entrega.com",
    siteName: "Chegou Entrega",
    title: "Chegou Entrega - Sistema de Gerenciamento de Entregas",
    description: "Sistema completo de gerenciamento de entregas em condomínios",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Chegou Entrega",
        type: "image/png",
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
    images: ["/og-image.png"],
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
    canonical: "https://chegou-entrega.com",
  },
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
