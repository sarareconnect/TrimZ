import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Salon QR Consultation",
  description: "Personalised hairstyle recommendations via QR code",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-gray-100 antialiased">{children}</body>
    </html>
  );
}
