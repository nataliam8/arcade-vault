import type { Metadata } from "next";
import { Courier_Prime, JetBrains_Mono, Press_Start_2P } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/app/context/auth";
import Nav from "@/app/components/nav";

// globals.css usa estas familias por su nombre real (--pixel y --mono), no por
// la variable: Turbopack añade a la variable un respaldo Arial que no se puede
// desactivar y que cambia glifos como "▲".
const pressStart2P = Press_Start_2P({
  variable: "--font-press-start-2p",
  weight: "400",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

// Solo es la fuente de respaldo de --mono, por eso no se precarga.
const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  weight: ["400", "700"],
  subsets: ["latin"],
  preload: false,
});

// Todas las páginas de este MVP son 'use client' con hooks dinámicos.
// La optimización con Server Components queda diferida al siguiente spec.
export const instant = false;

export const metadata: Metadata = {
  title: "Arcade Vault",
  description:
    "Plataforma para jugar online y competir por la mayor cantidad de puntos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${pressStart2P.variable} ${jetBrainsMono.variable} ${courierPrime.variable}`}
    >
      <body>
        <div className="av-bg" aria-hidden="true" />
        <div className="av-noise" aria-hidden="true" />
        <AuthProvider>
          <div id="root">
            <Nav />
            <main className="av-main">{children}</main>
            <footer className="av-footer">
              © 2026 ARCADE VAULT · HECHO CON PIXELES Y NEÓN · v2.6.0
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
