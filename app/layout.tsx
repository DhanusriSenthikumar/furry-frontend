import type { Metadata } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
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
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Navbar />
              <main className="flex flex-1 flex-col">{children}</main>
              <Footer />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
