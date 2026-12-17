import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "ET2100 · Cấu trúc dữ liệu & Giải thuật | LajaOS",
  description:
    "Môi trường học tương tác C/C++ và trực quan hóa thuật toán môn ET2100 (HUST), powered by LajaOS.",
  icons: {
    icon: "/lajaos-logo.webp",
    shortcut: "/lajaos-logo.webp",
    apple: "/lajaos-logo.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-[#0D1117] text-[#E6EDF3] font-sans antialiased selection:bg-[#38BDF8]/25">
        {children}
      </body>
    </html>
  );
}
