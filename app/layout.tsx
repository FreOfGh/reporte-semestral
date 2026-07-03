import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./modules/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fundación Centro Mariano de Alfabetización | Monitoreo Académico",
  description: "Panel de monitoreo académico de la Fundación CMA. Seguimiento de rendimiento estudiantil, análisis de asignaturas y alertas pedagógicas por institución educativa.",
  keywords: ["Fundación CMA", "alfabetización", "monitoreo académico", "educación", "Colombia", "rendimiento estudiantil"],
  authors: [{ name: "Fundación CMA" }],
  openGraph: {
    title: "Fundación Centro Mariano de Alfabetización",
    description: "Monitoreo académico y seguimiento de beneficiarios",
    type: "website",
    locale: "es_CO",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F1F8E9]">
        <Navbar />
        <main className="flex-1 w-full">
          {children}
        </main>
      </body>
    </html>
  );
}