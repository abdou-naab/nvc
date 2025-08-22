import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import { Toaster } from "@/components/ui/sonner";
import Header from "@/components/Header";
import MW from "@/components/wrappers/mw";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "NVC",
  description: "Basic version control system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={` antialiased`}>
        <Providers>
          <div className="container mx-auto min-h-screen h-full grid grid-rows-[80px_1fr_auto] items-center sm:items-start justify-items-center gap-2">
            <MW>
              <Header />
            </MW>
            <MW className="h-full">
              {children}
              <Toaster />
            </MW>
            <MW>
              <Footer />
            </MW>
          </div>
        </Providers>
      </body>
    </html>
  );
}
