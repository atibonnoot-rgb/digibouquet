import type { Metadata } from "next";
import { Martian_Mono } from "next/font/google";
import "./globals.css";

const martianMono = Martian_Mono({
  variable: "--font-martian-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Vision Florist — send a digital flower bouquet",
  description: "Beautiful flowers delivered digitally.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${martianMono.variable} h-full`}>
      <body className="min-h-full bg-[#F9F9EE] text-black font-mono antialiased selection:bg-black selection:text-[#F9F9EE]">
        {children}
      </body>
    </html>
  );
}
