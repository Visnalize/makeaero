import { GoogleAnalytics } from "@next/third-parties/google";
import { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AeroScene } from "@/components/aero-scene";
import { AeroHomeBanner } from "@/components/aero-home-banner";
import { bannerInitScript } from "@/lib/banner";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} - Frutiger Aero Style Generator`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Your go-to tools for creating authentic Frutiger Aero styles — buttons, orbs, glass windows, wallpapers, and profile pictures — fully customizable and filled with nostalgia.",
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bannerInitScript }} />
      </head>
      <body>
        <AeroScene />
        <AeroHomeBanner />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
      <GoogleAnalytics gaId="G-3JEWDHLT7J" />
    </html>
  );
}
