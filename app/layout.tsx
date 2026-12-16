import type { Metadata, Viewport } from "next";
import { Josefin_Sans, Newsreader } from "next/font/google";
import "./globals.css";

const display = Josefin_Sans({ subsets: ["latin", "vietnamese"], variable: "--font-display", display: "swap" });
const text = Newsreader({ subsets: ["latin", "vietnamese"], variable: "--font-text", display: "swap" });

const description =
  "Bo & Bun: Southeast Asian street food with a Vietnamese heart in Seminyak, Bali. Open daily, 11 am to midnight.";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  // Share images load from wherever the site is deployed; the canonical page stays on eatcompany.co.
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3014"),
  title: "Bo & Bun | Southeast Asian street food in Seminyak, Bali",
  description,
  alternates: { canonical: "https://eatcompany.co/boandbun" },
  openGraph: { title: "Bo & Bun, Seminyak", description, type: "website", images: ["/img/room-1920.webp"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#000000", viewportFit: "cover" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Bo & Bun",
  url: "https://eatcompany.co/boandbun",
  image: "https://eatcompany.co/media/venues/boandbun-hero.jpg",
  telephone: "+6285935493484",
  servesCuisine: ["Southeast Asian", "Vietnamese"],
  acceptsReservations: true,
  hasMap: "https://goo.gl/maps/JqHVeuR1k5r",
  openingHours: "Mo-Su 11:00-24:00",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Jl. Raya Basangkasa No. 26",
    addressLocality: "Seminyak",
    addressRegion: "Bali",
    postalCode: "80361",
    addressCountry: "ID",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${display.variable} ${text.variable}`} data-scroll-behavior="smooth">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
