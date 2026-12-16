import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Kasir Toko", template: "%s | Kasir Toko" },
  description: "Aplikasi kasir dan manajemen stok toko",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-[#F6F8F7] text-[#172B25]">{children}</body>
    </html>
  );
}
