import type { Metadata } from "next";
import { Playfair, Poppins, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import SiteFrame from "@/components/SiteFrame";
const playfair = Playfair({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair",
  display: "swap",
});
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});
const sourceCode = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-source-code",
  display: "swap",
});
export const metadata: Metadata = {
  title: "GreenBasket",
  description:
    "Fresh groceries from trusted local stores, delivered across Bangladesh.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
      </head>
      <body
        className={`${playfair.variable} ${poppins.variable} ${sourceCode.variable} font-body antialiased`}
      >
        <Providers>
          <SiteFrame>{children}</SiteFrame>
        </Providers>
      </body>
    </html>
  );
}
