import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orcabadger Developers LLP | Homes for the Next Generation",
  description: "Orcabadger Developers LLP creates peaceful, functional homes for Millennials and Gen Z designed for today’s ambition and tomorrow’s calm.",
  keywords: ["Orcabadger", "Orcabadger Developers", "Real Estate Pune", "Modern Homes", "Shared Ownership", "Eco-friendly living", "Millennial Homes"],
  authors: [{ name: "Orcabadger Developers LLP" }],
  creator: "Orcabadger Developers LLP",
  publisher: "Orcabadger Developers LLP",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: "Orcabadger Developers LLP | Homes for the Next Generation",
    description: "Orcabadger Developers LLP creates peaceful, functional homes for Millennials and Gen Z.",
    url: "https://orcabadger-developers.vercel.app",
    siteName: "Orcabadger Developers",
    images: [
      {
        url: "/new-ob-logo.png",
        width: 800,
        height: 600,
        alt: "Orcabadger Developers Logo",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Orcabadger Developers LLP | Homes for the Next Generation",
    description: "Orcabadger Developers LLP creates peaceful, functional homes for Millennials and Gen Z.",
    images: ["/new-ob-logo.png"],
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
