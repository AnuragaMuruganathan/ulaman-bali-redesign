import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { INTRO_SCRIPT } from "@/lib/intro";
import "./globals.css";

const americana = localFont({ src: "../public/fonts/Americana-BT.woff2", variable: "--serif", display: "swap", weight: "400" });
const basis = localFont({
  src: [
    { path: "../public/fonts/BasisGrotesquePro-Light.woff2", weight: "300" },
    { path: "../public/fonts/BasisGrotesquePro-Regular.woff2", weight: "400" },
    { path: "../public/fonts/BasisGrotesquePro-Bold.woff2", weight: "700" },
  ],
  variable: "--sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "ulamanbali.com"}`), // share images resolve on whichever domain serves the site
  title: "Ulaman Eco Luxury Resort, Bali",
  description: "An award-winning eco-luxury resort offering a unique hideaway experience among the rice fields and coconut trees of Tabanan, Bali.",
  icons: { icon: "/img/mark.svg" },
  openGraph: { title: "Ulaman Eco Luxury Resort, Bali", description: "Bamboo villas, riverside spa and jungle dining in Tabanan, Bali.", images: ["/img/og.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#CED5CE" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${americana.variable} ${basis.variable}`} data-scene="dawn" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
