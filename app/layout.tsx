import type { Metadata } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { NotificationProvider } from "@/context/NotificationContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** The storefront typeface — it carries the marketplace weights up to 800. */
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Bquile chat support. The widget reads window.BquileChat on load, so the
 * config has to be in the document before the loader runs. Both values are
 * env-overridable — the api default is a dev address and must be pointed at
 * the hosted one before this ships.
 */
/**
 * Applies the saved theme before the first paint, so switching to dark never
 * flashes a white page. No stored choice means follow the system — which is
 * what everyone gets until they first use the navbar toggle.
 */
const THEME_INIT = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})();`;

const BQUILE_CONFIG = {
  key: process.env.NEXT_PUBLIC_BQUILE_KEY ?? "wc_PkjpVCZcEG1_FBRUGsd3UQ",
  api: process.env.NEXT_PUBLIC_BQUILE_API ?? "https://bquile-api.azurewebsites.net",
};

export const metadata: Metadata = {
  // metadataBase lets child pages use relative canonical/OG URLs.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Furry Friends — Pet Grooming & Food",
    template: "%s | Furry Friends",
  },
  description: "Grooming supplies and food for dogs, cats, and small pets.",
  applicationName: "Furry Friends",
  keywords: ["pet food", "dog food", "cat food", "pet grooming", "pet supplies", "pet toys"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Furry Friends",
    title: "Furry Friends — Pet Grooming & Food",
    description: "Grooming supplies and food for dogs, cats, and small pets.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Furry Friends — Pet Grooming & Food",
    description: "Grooming supplies and food for dogs, cats, and small pets.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${jakarta.variable} h-full antialiased`}
      // THEME_INIT stamps `.dark` on this element before React hydrates, so the
      // class it renders with and the class in the DOM legitimately differ.
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        {/* A raw tag, not next/script: `beforeInteractive` is queued through
            Next's loader and runs after first paint, which is exactly the flash
            this is meant to prevent. Inline script executes during parse. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />

        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              {/* Innermost of the four: the feed is per-user, so it needs auth
                  resolved above it, and nothing else depends on it. */}
              <NotificationProvider>
                <Navbar />
                <main className="flex flex-1 flex-col">{children}</main>
                <Footer />
              </NotificationProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>

        <Script id="bquile-chat-config" strategy="beforeInteractive">
          {`window.BquileChat = window.BquileChat || ${JSON.stringify(BQUILE_CONFIG)};`}
        </Script>
        <Script src="https://bquile.dev/widget/bquile-widget.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
