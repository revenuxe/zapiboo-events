import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Manrope, Sora } from "next/font/google";
import { Providers } from "./providers";
import { siteUrl, organizationSchema, websiteSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import "@/styles.css";
import "@/event-admin.css";
import "@/header.css";
import { homepageSearch } from "@/lib/service-search-content";

const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });
const sora = Sora({ subsets: ["latin"], display: "swap", variable: "--font-sora" });

// Public content can be prerendered; pages reading cookies or searchParams
// still opt into request-time rendering automatically.
export const runtime = "nodejs";
export const metadata: Metadata = {
  ...pageMetadata("/", homepageSearch.title, homepageSearch.description),
  metadataBase: new URL(siteUrl),
  authors: [{ name: "Zapiboo" }],
  icons: {
    icon: [{ url: "/favicon.ico?v=3138055745ba", type: "image/x-icon", sizes: "48x48 32x32 16x16" }],
    shortcut: "/favicon.ico?v=3138055745ba",
    apple: [{ url: "/apple-touch-icon.png?v=events20261206", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest?v=events20261206",
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#edf5ff" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${manrope.variable} ${sora.variable}`}>
      <body>
        <noscript>
          <style>
            {
              '[data-ssr-reveal], main [style*="opacity:0"], main [style*="opacity: 0"] { opacity: 1 !important; transform: none !important; }'
            }
          </style>
        </noscript>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <Providers initialUser={null}>{children}</Providers>
      </body>
    </html>
  );
}
