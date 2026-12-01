import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nike Store — Man Shoes",
  description: "Minimalist sneaker catalog inspired by modern athletic design.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#111111]">
        {children}
      </body>
    </html>
  );
}
