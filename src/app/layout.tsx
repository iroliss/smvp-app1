import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "相続手続 書類診断",
  description: "みずほ銀行の相続手続に必要な書類を診断します",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
