import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import "./globals.css";

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-source-sans-3",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://northlight.example"),
  title: "Northlight AI Series | Role-Based AI Learning Plans",
  description:
    "Structured, role-based AI learning plans for professionals in engineering, analytics, leadership, finance, security, and healthcare.",
  alternates: {
    canonical: "https://northlight.example/ai-series",
  },
  openGraph: {
    title: "Northlight AI Series | Role-Based AI Learning Plans",
    description:
      "Structured, role-based AI learning plans built for working professionals applying AI to daily deliverables.",
    url: "https://northlight.example/ai-series",
    siteName: "Northlight",
    images: [
      {
        url: "/og-northlight.svg",
        width: 1200,
        height: 630,
        alt: "Northlight Role-Based AI Learning Plans",
      },
    ],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sourceSans3.variable}>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[8px] focus:bg-[var(--surface)] focus:text-[var(--primary)] focus:font-semibold"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
