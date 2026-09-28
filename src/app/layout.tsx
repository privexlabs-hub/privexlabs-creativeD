import type { Metadata, Viewport } from "next";
import "./globals.css";
import { THEME_BOOT, ThemeProvider } from "@/components/ce/Theme";
import { Header } from "@/components/ce/Header";

export const metadata: Metadata = {
  title: { default: "PrivexLabs Creative Engine", template: "%s · PrivexLabs Creative Engine" },
  description: "The rules, motion library, templates, campaigns and brand film for making PrivexLabs ads, social posts, videos and presentations — one system, every asset looks like us.",
  icons: { icon: [{ url: "/brand/favicon.svg", type: "image/svg+xml" }] },
};

export const viewport: Viewport = { themeColor: "#0E5A4A", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The boot script may switch data-theme before React hydrates; that difference is expected.
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} /></head>
      <body>
        <ThemeProvider>
          <Header />
          <main className="ce-main" id="ce-main">{children}</main>
          <footer className="ce-footer">
            <span className="px-label">PrivexLabs Creative Engine v1.0 · September 2026</span>
            <span className="px-label">Your data. Your AI. Your infrastructure.</span>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
