import type { Metadata, Viewport } from "next";
import { Gloock, Jost } from "next/font/google";
import { site } from "@/lib/content";
import "./globals.css";

const display = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
const sans = Jost({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const url = process.env.NEXT_PUBLIC_SITE_URL || "https://faso-keni-website.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: {
    type: "website",
    locale: "fr_CI",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [{ url: "/images/festival-accolade.webp", width: 1800, height: 1800, alt: "Participantes du Blakpa Festival 2026" }],
  },
  icons: { icon: "/favicon-32.png", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#12131f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: "ONG Faso Keni",
    slogan: site.tagline,
    description: site.description,
    url,
    telephone: site.phoneTel,
    founder: { "@type": "Person", name: "Mariam KONÉ Epse Kamara" },
    address: { "@type": "PostalAddress", addressCountry: "CI" },
    sameAs: [site.facebook],
  };
  return (
    <html lang="fr" className={`${display.variable} ${sans.variable}`}>
      <body>
        <a href="#contenu" className="skip">Aller au contenu</a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
