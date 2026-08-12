import type { Metadata } from "next";
import { Victor_Mono } from "next/font/google";
import "./globals.css";

const victorMono = Victor_Mono({
  variable: "--font-victor-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "HH GOA 2026 Frame Lab",
  description:
    "Turn your photo into a branded HH GOA 2026 PFP frame, Builder ID card, or squad frame in seconds. Download & share to X with #FrameInGoa.",
  openGraph: {
    title: "HH GOA 2026 Frame Lab",
    description: "Build your #FrameInGoa graphic — solo or with your squad.",
  },
  twitter: {
    card: "summary_large_image",
    title: "HH GOA 2026 Frame Lab",
    description: "Build your #FrameInGoa graphic — solo or with your squad.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${victorMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#063A20] text-[#FFFBE8]">{children}</body>
    </html>
  );
}
