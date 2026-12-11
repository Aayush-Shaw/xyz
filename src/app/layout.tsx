import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";

import { MotionConfig } from "motion/react";

import { BackgroundTexture } from "@/components/layout/BackgroundTexture";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthProvider } from "@/lib/auth/AuthProvider";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { THEME_INIT_SCRIPT } from "@/lib/theme/theme";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "XYZ Tech",
  description: "Monthly performance check-ins for XYZ Tech",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${manrope.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-canvas text-fg">
        <BackgroundTexture />
        <ThemeProvider>
          <MotionConfig reducedMotion="user">
            <AuthProvider>
              <ToastProvider>
                <div className="relative z-10 flex min-h-dvh flex-col">
                  {children}
                </div>
              </ToastProvider>
            </AuthProvider>
          </MotionConfig>
        </ThemeProvider>
      </body>
    </html>
  );
}
